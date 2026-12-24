"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import {
  capitalize,
  domainFromUrl,
  fetchYieldscopeRates,
  flattenOffers,
  formatObservedDate,
  formatRatePercent,
  platformBadgeColor,
  platformBySlug,
  type YieldscopeOffer,
  type YieldscopePayload,
  type YieldscopePlatform,
} from "@/lib/yieldscope-rates";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

type SafetyGrade = "A" | "B" | "C" | "D" | "F";

interface SwingItem {
  delta: string;
  label: string;
  range: string;
}

interface SwingCardData {
  id: string;
  title: string;
  direction: "up" | "down";
  items: SwingItem[];
}

interface PlatformRow {
  slug: string;
  name: string;
  domain: string;
  badgeColor: string;
  grade: SafetyGrade;
  highestRate: string;
  highestCoin: string;
  usdt: { rate: string; change?: string; negative?: boolean };
  btc: { rate: string; change?: string; negative?: boolean };
  eth: { rate: string; change?: string; negative?: boolean };
}

const FALLBACK_SWING_CARDS: SwingCardData[] = [
  {
    id: "rises-30d",
    title: "BIGGEST RISES, 30 DAYS",
    direction: "up",
    items: [
      { delta: "+4.4pp", label: "ZK · Bitget Earn", range: "1.0% → 5.38%" },
      { delta: "+3.4pp", label: "KITE · Bitget Earn", range: "1.0% → 4.44%" },
      { delta: "+2.9pp", label: "TRUMP · Bitget Earn", range: "1.0% → 3.89%" },
      { delta: "+2.4pp", label: "USDC · Bitget Earn", range: "1.34% → 3.78%" },
      { delta: "+2.2pp", label: "GMX · Bitget Earn", range: "0.5% → 2.74%" },
    ],
  },
  {
    id: "falls-30d",
    title: "BIGGEST FALLS, 30 DAYS",
    direction: "down",
    items: [
      { delta: "-54.0pp", label: "BEAM · Bitget Earn", range: "55% → 1.0%" },
      { delta: "-42.9pp", label: "ALLO · Bitget Earn", range: "43.9% → 1.0%" },
      { delta: "-24.0pp", label: "DGAI · Bitget Earn", range: "25% → 1.0%" },
      { delta: "-18.8pp", label: "LUNC · Bitget Earn", range: "20% → 1.25%" },
      { delta: "-17.0pp", label: "XTZ · Bitget Earn", range: "18% → 1.05%" },
    ],
  },
  {
    id: "rises-record",
    title: "BIGGEST RISES, WHOLE RECORD",
    direction: "up",
    items: [
      { delta: "+16.6pp", label: "SOSO · Bitvavo Staking", range: "0.33% → 16.9%" },
      { delta: "+6.0pp", label: "0 · Bitvavo Staking", range: "0.01% → 6.06%" },
      { delta: "+5.8pp", label: "SENT · Bitget Earn", range: "1.0% → 6.83%" },
      { delta: "+5.0pp", label: "CKB · Bitvavo Staking", range: "0.70% → 5.74%" },
      { delta: "+4.8pp", label: "VSN · Bitvavo Staking", range: "0.37% → 5.13%" },
    ],
  },
  {
    id: "falls-record",
    title: "BIGGEST FALLS, WHOLE RECORD",
    direction: "down",
    items: [
      { delta: "-48.7pp", label: "SUN · Bitget Earn", range: "49.7% → 1.0%" },
      { delta: "-35.0pp", label: "NIGHT · Bitget Earn", range: "36% → 1.0%" },
      { delta: "-29.0pp", label: "CROSS · Bitget Earn", range: "30% → 1.02%" },
      { delta: "-28.0pp", label: "ARX · Bitget Earn", range: "29% → 1.0%" },
      { delta: "-19.9pp", label: "STABLE · Bitget Earn", range: "21% → 1.03%" },
    ],
  },
  {
    id: "jumps-7d",
    title: "BIGGEST JUMPS (7D)",
    direction: "up",
    items: [
      { delta: "+4.1pp", label: "ZK · Bitget Earn", range: "1.28% → 5.38%" },
      { delta: "+2.6pp", label: "JST · Bitget Earn", range: "3.26% → 5.86%" },
      { delta: "+2.5pp", label: "MON · Backpack Exchange", range: "0.71% → 3.22%" },
      { delta: "+1.7pp", label: "COW · Bitget Earn", range: "1.0% → 2.68%" },
      { delta: "+1.0pp", label: "USDC · Bitget Earn", range: "2.77% → 3.78%" },
    ],
  },
  {
    id: "drops-7d",
    title: "BIGGEST DROPS (7D)",
    direction: "down",
    items: [
      { delta: "-42.0pp", label: "ALGO · Bitget Earn", range: "43% → 1.0%" },
      { delta: "-26.7pp", label: "NMR · Bitget Earn", range: "27.9% → 1.24%" },
      { delta: "-21.2pp", label: "0 · Bitget Earn", range: "22.2% → 1.0%" },
      { delta: "-13.1pp", label: "AXL · Bitget Earn", range: "15.6% → 2.51%" },
      { delta: "-6.0pp", label: "STABLE · Bitget Earn", range: "7.06% → 1.03%" },
    ],
  },
];

const FALLBACK_PLATFORM_ROWS: PlatformRow[] = [
  {
    slug: "bingx",
    name: "BingX Earn",
    domain: "bingx.com",
    badgeColor: "#2563eb",
    grade: "A",
    highestRate: "2.8%",
    highestCoin: "USDT",
    usdt: { rate: "2.8%", change: "+0" },
    btc: { rate: "0.1%", change: "+0" },
    eth: { rate: "0.3%", change: "+0" },
  },
  {
    slug: "bitvavo",
    name: "Bitvavo Staking",
    domain: "bitvavo.com",
    badgeColor: "#1d4ed8",
    grade: "A",
    highestRate: "16.9%",
    highestCoin: "SOSO",
    usdt: { rate: "—" },
    btc: { rate: "0.01%", change: "+0" },
    eth: { rate: "—" },
  },
  {
    slug: "kraken",
    name: "Kraken Earn",
    domain: "kraken.com",
    badgeColor: "#6366f1",
    grade: "B",
    highestRate: "4.5%",
    highestCoin: "USDT",
    usdt: { rate: "4.5%", change: "+0" },
    btc: { rate: "0.1%", change: "+0" },
    eth: { rate: "—" },
  },
  {
    slug: "toobit",
    name: "Toobit",
    domain: "toobit.com",
    badgeColor: "#3b82f6",
    grade: "B",
    highestRate: "10%",
    highestCoin: "KITE",
    usdt: { rate: "3.55%", change: "+0" },
    btc: { rate: "0.15%", change: "+0" },
    eth: { rate: "1.5%", change: "+0" },
  },
  {
    slug: "bitget",
    name: "Bitget Earn",
    domain: "bitget.com",
    badgeColor: "#14b8a6",
    grade: "B",
    highestRate: "6.83%",
    highestCoin: "SENT",
    usdt: { rate: "2.26%", change: "-0.1", negative: true },
    btc: { rate: "0.12%", change: "+0" },
    eth: { rate: "1.3%", change: "+0" },
  },
  {
    slug: "nexo",
    name: "Nexo",
    domain: "nexo.com",
    badgeColor: "#2563eb",
    grade: "B",
    highestRate: "8.0%",
    highestCoin: "DOT",
    usdt: { rate: "—" },
    btc: { rate: "1.2%" },
    eth: { rate: "2.8%" },
  },
  {
    slug: "mexc",
    name: "MEXC Earn",
    domain: "mexc.com",
    badgeColor: "#0ea5e9",
    grade: "C",
    highestRate: "10%",
    highestCoin: "TRX",
    usdt: { rate: "1.8%", change: "+0" },
    btc: { rate: "0.1%", change: "+0" },
    eth: { rate: "1.8%", change: "+0" },
  },
  {
    slug: "htx",
    name: "HTX",
    domain: "htx.com",
    badgeColor: "#2563eb",
    grade: "C",
    highestRate: "20%",
    highestCoin: "MINA",
    usdt: { rate: "—" },
    btc: { rate: "1.5%", change: "+0" },
    eth: { rate: "—" },
  },
];

const BOARD_SLUGS = [
  "bingx",
  "bitvavo",
  "kraken",
  "toobit",
  "bitget",
  "nexo",
  "mexc",
  "htx",
] as const;

const DISPLAY_NAMES: Record<string, string> = {
  bingx: "BingX Earn",
  bitvavo: "Bitvavo Staking",
  kraken: "Kraken Earn",
  toobit: "Toobit",
  bitget: "Bitget Earn",
  nexo: "Nexo",
  mexc: "MEXC Earn",
  htx: "HTX",
};

const BOARD_BADGE_COLORS: Record<string, string> = {
  bingx: "#2563eb",
  bitvavo: "#1d4ed8",
  kraken: "#6366f1",
  toobit: "#3b82f6",
  bitget: "#14b8a6",
  nexo: "#2563eb",
  mexc: "#0ea5e9",
  htx: "#2563eb",
};

const CARD_ASSETS = ["USDT", "BTC", "ETH", "USDC", "XRP", "SOL"] as const;

function toSafetyGrade(grade: string | null | undefined): SafetyGrade {
  const g = (grade ?? "").toUpperCase();
  return g === "A" || g === "B" || g === "C" || g === "D" || g === "F"
    ? g
    : "C";
}

function platformOffers(platform: YieldscopePlatform) {
  return flattenOffers({ platforms: [platform] } as YieldscopePayload);
}

function pickAssetOffer(
  offers: YieldscopeOffer[],
  asset: string
): YieldscopeOffer | null {
  const flexibleScore = (offer: YieldscopeOffer) =>
    offer.type === "flexible" || offer.lockDays === 0 ? 1 : 0;
  return (
    offers
      .filter((offer) => offer.asset === asset)
      .sort(
        (a, b) =>
          flexibleScore(b) - flexibleScore(a) ||
          b.ratePercent - a.ratePercent
      )[0] ?? null
  );
}

function rateCell(offer: YieldscopeOffer | null) {
  return { rate: offer ? `${formatRatePercent(offer.ratePercent)}%` : "—" };
}

function buildPlatformRows(payload: YieldscopePayload | null): PlatformRow[] {
  if (!payload) return [];
  const rows: PlatformRow[] = [];
  for (const slug of BOARD_SLUGS) {
    const platform = platformBySlug(payload, slug);
    if (!platform) continue;
    const offers = platformOffers(platform);
    const highest = offers[0] ?? null;
    rows.push({
      slug,
      name: DISPLAY_NAMES[slug] ?? platform.name,
      domain: domainFromUrl(platform.url) ?? `${slug}.com`,
      badgeColor: BOARD_BADGE_COLORS[slug] ?? platformBadgeColor(slug),
      grade: toSafetyGrade(platform.grade),
      highestRate: highest
        ? `${formatRatePercent(highest.ratePercent)}%`
        : "—",
      highestCoin: highest?.asset ?? "—",
      usdt: rateCell(pickAssetOffer(offers, "USDT")),
      btc: rateCell(pickAssetOffer(offers, "BTC")),
      eth: rateCell(pickAssetOffer(offers, "ETH")),
    });
  }
  return rows;
}

function buildSwingCards(payload: YieldscopePayload | null): SwingCardData[] {
  if (!payload) return [];
  return CARD_ASSETS.map((asset) => {
    const offers = flattenOffers(payload, asset).slice(0, 5);
    return {
      id: asset.toLowerCase(),
      title: `${asset} · TOP RATES`,
      direction: "up" as const,
      items: offers.map((offer) => ({
        delta: `${formatRatePercent(offer.ratePercent)}%`,
        label: offer.platformName,
        range: `${offer.rateBasis?.toUpperCase() ?? "RATE"} · ${capitalize(
          offer.type
        )}${offer.platformGrade ? ` · ${offer.platformGrade}` : ""}`,
      })),
    };
  }).filter((card) => card.items.length > 0);
}

const GRADE_STYLES: Record<SafetyGrade, string> = {
  A: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/40 dark:bg-[#22c55e]/10 dark:text-[#22c55e]",
  B: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-300",
  C: "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:border-orange-400/40 dark:bg-orange-400/10 dark:text-orange-300",
  D: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:border-rose-400/40 dark:bg-rose-400/10 dark:text-rose-300",
  F: "border-red-500/40 bg-red-500/10 text-red-600 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-400",
};

function PlatformLogo({ platform }: { platform: PlatformRow }) {
  // Stage 0: /PLATFORM_LOGOS/<slug>.png -> Stage 1: Google favicon -> Stage 2: Monogram
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (stage === 2) {
    return (
      <span
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white"
        style={{ backgroundColor: platform.badgeColor }}
      >
        {platform.name.slice(0, 1).toUpperCase()}
      </span>
    );
  }

  const src =
    stage === 0
      ? `/PLATFORM_LOGOS/${platform.slug}.png`
      : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(platform.domain)}&sz=128`;

  return (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md border border-neutral-200 bg-white dark:border-white/[0.12] dark:bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={platform.name}
        className="h-3.5 w-3.5 object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
}

function RateCell({
  data,
}: {
  data: { rate: string; change?: string; negative?: boolean };
}) {
  if (data.rate === "—") {
    return <span className="text-neutral-400 dark:text-[#6b7280]">—</span>;
  }
  return (
    <div className="inline-flex items-baseline gap-1.5">
      <span
        className={`${plexMono.className} text-[12.5px] font-medium text-neutral-900 dark:text-[#e5e7eb]`}
      >
        {data.rate}
      </span>
      {data.change && (
        <span
          className={`${plexMono.className} text-[10px] ${
            data.negative
              ? "text-rose-500"
              : "text-neutral-400 dark:text-[#6b7280]"
          }`}
        >
          {data.change}
        </span>
      )}
    </div>
  );
}

export default function WeeklyRatesPage() {
  const [ratesPayload, setRatesPayload] =
    useState<YieldscopePayload | null>(null);
  const [loadingRates, setLoadingRates] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchYieldscopeRates()
      .then((payload) => {
        if (!cancelled) setRatesPayload(payload);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingRates(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const platformRows = useMemo(() => {
    const live = buildPlatformRows(ratesPayload);
    return live.length > 0 ? live : FALLBACK_PLATFORM_ROWS;
  }, [ratesPayload]);

  const swingCards = useMemo(() => {
    const live = buildSwingCards(ratesPayload);
    return live.length > 0 ? live : FALLBACK_SWING_CARDS;
  }, [ratesPayload]);

  const bestUsdt = useMemo(() => {
    const offers = flattenOffers(ratesPayload, "USDT");
    return {
      best: offers[0] ?? null,
      safe:
        offers.find((offer) =>
          ["A", "B"].includes((offer.platformGrade ?? "").toUpperCase())
        ) ?? null,
    };
  }, [ratesPayload]);

  const generatedLabel = formatObservedDate(ratesPayload?.generated_at);

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Header ============ */}
        <section className="max-w-2xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>
              Weekly Board · Rates as of{" "}
              {loadingRates ? "…" : generatedLabel}
            </span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-3 text-[44px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[54px]`}
          >
            Crypto earn rates this week
          </h1>

          <p className="mt-3 text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Current top published earn rates by asset, with USDT, BTC and ETH
            side by side and each platform graded A–F on safety. Powered by
            YieldScope rate snapshots; promotional offers are excluded.
          </p>
        </section>

        {/* ============ 6 Swing Cards Grid ============ */}
        <section className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2">
          {swingCards.map((card) => {
            const isUp = card.direction === "up";
            return (
              <article
                key={card.id}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <div
                  className={`${plexMono.className} mb-3 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                    isUp
                      ? "text-emerald-600 dark:text-[#22c55e]"
                      : "text-rose-500"
                  }`}
                >
                  <span>{isUp ? "▲" : "▼"}</span>
                  <span>{card.title}</span>
                </div>

                <ul className="divide-y divide-neutral-200/70 dark:divide-white/[0.05]">
                  {card.items.map((item, idx) => (
                    <li
                      key={`${card.id}-${idx}`}
                      className="grid grid-cols-12 items-center gap-2 py-2 text-[12px]"
                    >
                      <span
                        className={`${plexMono.className} col-span-3 font-semibold sm:col-span-2 ${
                          isUp
                            ? "text-emerald-600 dark:text-[#22c55e]"
                            : "text-rose-500"
                        }`}
                      >
                        {item.delta}
                      </span>
                      <span className="col-span-5 truncate font-medium text-neutral-900 dark:text-[#e5e7eb] sm:col-span-6">
                        {item.label}
                      </span>
                      <span
                        className={`${plexMono.className} col-span-4 text-right text-[11px] text-neutral-500 dark:text-[#8b929a]`}
                      >
                        {item.range}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>

        {/* ============ Platform by Platform Table ============ */}
        <section className="mt-14">
          <p
            className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            The Board
          </p>
          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            Platform by platform
          </h2>

          <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3 text-[12px] leading-relaxed text-neutral-600 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#9ca3af]">
            <strong className="font-semibold text-neutral-950 dark:text-white">
              How to read it:
            </strong>{" "}
            Safety is YieldScope&apos;s A–F grade. Highest rate is the top
            published yield on the platform right now; promotional offers are
            excluded. USDT, BTC and ETH prefer flexible quotes, then the best
            published rate.
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left">
                <thead>
                  <tr
                    className={`${plexMono.className} border-b border-neutral-200 text-[10px] uppercase tracking-[0.08em] text-neutral-500 dark:border-white/[0.08] dark:text-[#8b929a]`}
                  >
                    <th className="px-4 py-3 font-medium">Platform</th>
                    <th className="px-4 py-3 text-center font-medium">Safety</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Highest rate (any coin)
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      USDT
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      BTC
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      ETH
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-[13px] dark:divide-white/[0.06]">
                  {platformRows.map((row) => (
                    <tr
                      key={row.slug}
                      className="transition hover:bg-neutral-50 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <PlatformLogo platform={row} />
                          <span className="font-semibold text-neutral-950 dark:text-white">
                            {row.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={`${plexMono.className} inline-flex rounded border px-1.5 py-0.5 text-[10px] font-semibold ${GRADE_STYLES[row.grade]}`}
                        >
                          {row.grade}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span
                          className={`${plexMono.className} font-semibold text-emerald-600 dark:text-[#22c55e]`}
                        >
                          {row.highestRate}
                        </span>{" "}
                        <span className="text-[11px] text-neutral-500 dark:text-[#8b929a]">
                          {row.highestCoin}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <RateCell data={row.usdt} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <RateCell data={row.btc} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <RateCell data={row.eth} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-3 text-[11.5px] text-neutral-500 dark:text-[#7c848d]">
            Rates are YieldScope snapshots with APR/APY basis shown on the
            calculator. Promotional rows are excluded; verify lock terms and
            eligibility before depositing.
          </p>
        </section>

        {/* ============ This Week in Three Answers ============ */}
        <section className="mt-10 rounded-xl border border-neutral-200 bg-neutral-50/70 p-6 dark:border-white/[0.08] dark:bg-[#101314]">
          <h2
            className={`${instrumentSerif.className} text-[28px] leading-tight text-neutral-950 dark:text-white`}
          >
            This week in three answers
          </h2>

          <div className="mt-5 space-y-5 text-[13px] leading-relaxed">
            <div>
              <h3 className="font-semibold text-neutral-950 dark:text-white">
                How often do crypto earn rates change?
              </h3>
              <p className="mt-1 text-neutral-600 dark:text-[#9ca3af]">
                YieldScope publishes {ratesPayload?.count?.rates ?? "—"} rates
                across {ratesPayload?.count?.platforms ?? "—"} platforms and{" "}
                {Object.keys(ratesPayload?.asset_ranks ?? {}).length} assets in
                this snapshot, generated {generatedLabel}. Rates are annual
                snapshots with explicit APR/APY basis; check verification status
                and terms before earning.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-neutral-950 dark:text-white">
                Where is the best USDT rate this week, and how safe is it?
              </h3>
              <p className="mt-1 text-neutral-600 dark:text-[#9ca3af]">
                The highest published USDT rate right now is{" "}
                {bestUsdt.best
                  ? `${formatRatePercent(bestUsdt.best.ratePercent)}% on ${bestUsdt.best.platformName}`
                  : "not available"}
                {bestUsdt.best?.platformGrade
                  ? ` (grade ${bestUsdt.best.platformGrade})`
                  : ""}
                .{" "}
                {bestUsdt.safe &&
                bestUsdt.best &&
                bestUsdt.safe.id !== bestUsdt.best.id
                  ? `Among A/B platforms, the best is ${formatRatePercent(bestUsdt.safe.ratePercent)}% on ${bestUsdt.safe.platformName} (grade ${bestUsdt.safe.platformGrade ?? "—"}). `
                  : ""}
                A higher rate usually comes with more risk, so compare the
                grade, not just the number. Not financial advice.
              </p>
            </div>
          </div>
        </section>

        {/* ============ Bottom Links ============ */}
        <div className="mt-5 flex flex-wrap items-center gap-5 text-[12.5px] font-medium">
          <Link
            href="/landing-page/earn"
            className="text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            See all platforms (45) →
          </Link>
          <Link
            href="/landing-page/earn"
            className="text-neutral-600 transition hover:text-neutral-950 dark:text-[#9ca3af] dark:hover:text-white"
          >
            Methodology →
          </Link>
        </div>
      </div>
    </main>
  );
}