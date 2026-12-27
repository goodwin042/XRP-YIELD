"use client";

import { useEffect, useRef, useState } from "react";

const CARD =
  "relative overflow-hidden rounded-3xl border border-border bg-card dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const WS_URL = "wss://ws-feed.exchange.coinbase.com";
const CANDLES_URL = "https://api.exchange.coinbase.com/products/XRP-USD/candles?granularity=900";
const GECKO_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=ripple&vs_currencies=usd&include_24hr_change=true";
const REFRESH_MS = 2000;

type Quote = {
  price: number;
  change: number | null;
  high: number | null;
  low: number | null;
  volume: number | null;
};

const usd = (n: number | null) => (n === null ? "—" : `$${n.toFixed(4)}`);
const compact = (n: number | null) =>
  n === null
    ? "—"
    : new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(n);

function useXrpQuote() {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [live, setLive] = useState(false);
  const [direction, setDirection] = useState<"up" | "down" | null>(null);
  const latest = useRef<Quote | null>(null);
  const lastMessage = useRef(0);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let retry: ReturnType<typeof setTimeout>;
    let stopped = false;
    let previous: number | null = null;

    const connect = () => {
      socket = new WebSocket(WS_URL);
      lastMessage.current = Date.now();

      socket.onopen = () =>
        socket?.send(
          JSON.stringify({
            type: "subscribe",
            product_ids: ["XRP-USD"],
            channels: ["ticker", "heartbeat"],
          })
        );

      socket.onmessage = (event) => {
        const d = JSON.parse(event.data);
        if (d.type !== "ticker" && d.type !== "heartbeat") return;
        lastMessage.current = Date.now();
        if (d.type !== "ticker") return;

        const price = Number(d.price);
        const open = Number(d.open_24h);
        latest.current = {
          price,
          change: open ? ((price - open) / open) * 100 : null,
          high: Number(d.high_24h),
          low: Number(d.low_24h),
          volume: Number(d.volume_24h),
        };
        // show the first price immediately
        setQuote((q) => q ?? latest.current);
      };

      socket.onclose = () => {
        if (!stopped) retry = setTimeout(connect, 3000);
      };
    };

    // push the newest price to the screen every 2 seconds
    const flush = setInterval(() => {
      const fresh = Date.now() - lastMessage.current < 10_000;
      const next = latest.current;
      setLive(fresh && next !== null);
      if (!fresh && socket?.readyState === WebSocket.OPEN) socket.close();
      if (!next) return;
      setDirection(
        previous === null || next.price === previous ? null : next.price > previous ? "up" : "down"
      );
      previous = next.price;
      setQuote(next);
    }, REFRESH_MS);

    // CoinGecko backup, only used while the stream is down
    const backup = async () => {
      if (Date.now() - lastMessage.current < 10_000 && latest.current) return;
      try {
        const data = await (await fetch(GECKO_URL)).json();
        const price = data?.ripple?.usd;
        if (stopped || typeof price !== "number") return;
        latest.current = {
          high: null,
          low: null,
          volume: null,
          ...latest.current,
          price,
          change: data.ripple.usd_24h_change ?? null,
        };
        setQuote(latest.current);
      } catch {
        // keep the last known price
      }
    };
    const backupFirst = setTimeout(backup, 4000);
    const backupLoop = setInterval(backup, 60_000);

    connect();
    return () => {
      stopped = true;
      clearInterval(flush);
      clearInterval(backupLoop);
      clearTimeout(backupFirst);
      clearTimeout(retry);
      socket?.close();
    };
  }, []);

  return { quote, live, direction };
}

/** Last 24 hours of 15-minute closing prices */
function useHistory() {
  const [closes, setCloses] = useState<number[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const rows = await (await fetch(CANDLES_URL)).json();
        // rows are newest first: [time, low, high, open, close, volume]
        if (Array.isArray(rows)) setCloses(rows.slice(0, 96).map((r) => r[4]).reverse());
      } catch {
        // the card still works without the chart
      }
    };
    load();
    const id = setInterval(load, 5 * 60_000);
    return () => clearInterval(id);
  }, []);

  return closes;
}

function Sparkline({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return <div className="h-full w-full rounded-lg bg-muted/40" />;
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const path = values
    .map((v, i) => `${i ? "L" : "M"}${(i / (values.length - 1)) * 100},${38 - ((v - min) / span) * 36}`)
    .join(" ");

  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
      <path d={`${path} L100,40 L0,40 Z`} fill={color} opacity="0.1" />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function LiveXrpPrice() {
  const { quote, live } = useXrpQuote();
  const history = useHistory();
  const up = (quote?.change ?? 0) >= 0;
  const color = up ? "#22c55e" : "#f87171";
  const flash = "text-black dark:text-white";

  return (
    <section className={`${CARD} rounded-2xl sm:rounded-2xl`}>
      <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:gap-8">
        {/* Coin and price */}
        <div className="flex items-center justify-between gap-4 lg:shrink-0 lg:justify-start lg:gap-8">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="" className="h-9 w-9 rounded-full" />
            <div>
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${live ? "bg-emerald-500 motion-safe:animate-pulse" : "bg-amber-500"}`}
                />
                {live ? "Live" : quote ? "Reconnecting" : "Connecting"}
              </p>
              <p className="text-sm font-bold">XRP / USD</p>
            </div>
          </div>

          <div className="text-right lg:min-w-[120px]">
            <p className="text-xs font-semibold tabular-nums" style={{ color }}>
              {quote?.change != null ? `${up ? "+" : ""}${quote.change.toFixed(2)}% 24h` : "—"}
            </p>
            <p className={`text-2xl font-extrabold tabular-nums transition-colors duration-500 ${flash}`}>
              {usd(quote?.price ?? null)}
            </p>
          </div>
        </div>

        {/* 24h chart */}
        <div className="h-10 min-w-0 lg:flex-1">
          <Sparkline values={history} color={color} />
        </div>

        {/* Stats */}
        <dl className="flex justify-between gap-4 border-t border-border pt-3 lg:shrink-0 lg:gap-8 lg:border-t-0 lg:pt-0">
          {[
            ["24h High", usd(quote?.high ?? null)],
            ["24h Low", usd(quote?.low ?? null)],
            ["24h Volume", `${compact(quote?.volume ?? null)} XRP`],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-[11px] text-muted-foreground">{label}</dt>
              <dd className="text-xs font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}