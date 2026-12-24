"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { Loader2 } from "lucide-react";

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

type CategoryKey =
  | "Lending"
  | "DEX"
  | "Liquid Staking"
  | "RWA"
  | "Yield Aggregators"
  | "Other";

interface TreemapItem {
  id: string;
  name: string;
  value: number;
  category: CategoryKey;
  share: number;
  url?: string;
}

interface RectNode extends TreemapItem {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LlamaProtocol {
  slug: string;
  name: string;
  tvl: number | null;
  category?: string;
}

interface LlamaChain {
  name: string;
  tvl: number;
}

const CATEGORY_COLORS: Record<
  CategoryKey,
  { bg: string; border: string; dot: string }
> = {
  Lending: {
    bg: "#166534",
    border: "#22c55e",
    dot: "#22c55e",
  },
  DEX: {
    bg: "#312e81",
    border: "#818cf8",
    dot: "#818cf8",
  },
  "Liquid Staking": {
    bg: "#854d0e",
    border: "#eab308",
    dot: "#eab308",
  },
  RWA: {
    bg: "#831843",
    border: "#ec4899",
    dot: "#ec4899",
  },
  "Yield Aggregators": {
    bg: "#075985",
    border: "#38bdf8",
    dot: "#38bdf8",
  },
  Other: {
    bg: "#374151",
    border: "#9ca3af",
    dot: "#6b7280",
  },
};

const LEGEND_CATEGORIES: CategoryKey[] = [
  "Lending",
  "DEX",
  "Liquid Staking",
  "RWA",
  "Yield Aggregators",
  "Other",
];

function mapProtocolCategory(raw?: string): CategoryKey {
  if (!raw) return "Other";
  const c = raw.toLowerCase();
  if (c.includes("lending") || c.includes("borrow") || c.includes("cdp")) {
    return "Lending";
  }
  if (c.includes("dex")) return "DEX";
  if (c.includes("liquid staking") || c.includes("restaking")) {
    return "Liquid Staking";
  }
  if (c.includes("rwa") || c.includes("treasury")) return "RWA";
  if (c.includes("yield") || c.includes("aggregator")) {
    return "Yield Aggregators";
  }
  return "Other";
}

function mapChainCategory(name: string): CategoryKey {
  const n = name.toLowerCase();
  if (n === "ethereum") return "Liquid Staking";
  if (n === "base" || n === "tron" || n === "arbitrum" || n === "robinhood") {
    return "Lending";
  }
  if (n === "aptos" || n === "avalanche" || n === "stellar") return "RWA";
  if (n === "solana" || n === "bsc") return "Other";
  return "Lending";
}

function formatCompactUsd(val: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: val >= 1_000_000_000 ? 1 : 0,
  }).format(val);
}

/**
 * Simple recursive slice-and-dice / binary split treemap layout
 * that produces clean proportional rectangles across any viewport aspect ratio.
 */
function buildTreemap(
  items: TreemapItem[],
  x: number,
  y: number,
  w: number,
  h: number
): RectNode[] {
  if (items.length === 0) return [];
  if (items.length === 1) {
    return [{ ...items[0], x, y, w, h }];
  }

  const total = items.reduce((sum, i) => sum + i.value, 0);
  if (total <= 0) return [];

  let acc = 0;
  let splitIdx = 1;
  for (let i = 0; i < items.length; i++) {
    acc += items[i].value;
    if (acc >= total / 2) {
      splitIdx = Math.max(1, Math.min(items.length - 1, i + 1));
      break;
    }
  }

  const first = items.slice(0, splitIdx);
  const second = items.slice(splitIdx);
  const firstRatio = first.reduce((s, i) => s + i.value, 0) / total;

  if (w >= h) {
    const w1 = w * firstRatio;
    return [
      ...buildTreemap(first, x, y, w1, h),
      ...buildTreemap(second, x + w1, y, w - w1, h),
    ];
  } else {
    const h1 = h * firstRatio;
    return [
      ...buildTreemap(first, x, y, w, h1),
      ...buildTreemap(second, x, y + h1, w, h - h1),
    ];
  }
}

function TreemapLegend() {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {LEGEND_CATEGORIES.map((cat) => (
        <span
          key={cat}
          className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[10.5px] font-medium text-neutral-700 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#9ca3af]"
        >
          <span
            className="h-2 w-2 rounded-sm"
            style={{ backgroundColor: CATEGORY_COLORS[cat].dot }}
          />
          {cat}
        </span>
      ))}
    </div>
  );
}

export default function DefiLandscapePage() {
  const router = useRouter();
  const [protocols, setProtocols] = useState<TreemapItem[]>([]);
  const [chains, setChains] = useState<TreemapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState<TreemapItem | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      try {
        setLoading(true);
        const [protoRes, chainRes] = await Promise.all([
          fetch("https://api.llama.fi/protocols"),
          fetch("https://api.llama.fi/v2/chains"),
        ]);

        if (!cancelled && protoRes.ok) {
          const raw: LlamaProtocol[] = await protoRes.json();
          const top40 = raw
            .filter((p) => (p.tvl ?? 0) >= 100_000_000)
            .sort((a, b) => (b.tvl ?? 0) - (a.tvl ?? 0))
            .slice(0, 40);
          const totalTvl = top40.reduce((s, p) => s + (p.tvl ?? 0), 0);

          setProtocols(
            top40.map((p) => ({
              id: p.slug,
              name: p.name,
              value: p.tvl ?? 0,
              category: mapProtocolCategory(p.category),
              share: totalTvl > 0 ? ((p.tvl ?? 0) / totalTvl) * 100 : 0,
              url: `/rates/defi`,
            }))
          );
        }

        if (!cancelled && chainRes.ok) {
          const rawChains: LlamaChain[] = await chainRes.json();
          const top16 = rawChains
            .filter((c) => c.tvl > 0)
            .sort((a, b) => b.tvl - a.tvl)
            .slice(0, 16);
          const totalChainTvl = top16.reduce((s, c) => s + c.tvl, 0);

          setChains(
            top16.map((c) => ({
              id: c.name.toLowerCase(),
              name: c.name,
              value: c.tvl,
              category: mapChainCategory(c.name),
              share: totalChainTvl > 0 ? (c.tvl / totalChainTvl) * 100 : 0,
              url: `/rates/defi`,
            }))
          );
        }
      } catch {
        // leave empty on network failure
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const protocolTotal = useMemo(
    () => protocols.reduce((s, p) => s + p.value, 0),
    [protocols]
  );
  const chainTotal = useMemo(
    () => chains.reduce((s, c) => s + c.value, 0),
    [chains]
  );

  const protocolRects = useMemo(
    () => buildTreemap(protocols, 0, 0, 100, 100),
    [protocols]
  );
  const chainRects = useMemo(
    () => buildTreemap(chains, 0, 0, 100, 100),
    [chains]
  );

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Hero ============ */}
        <section className="max-w-2xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>DeFi Landscape</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[42px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[52px]`}
          >
            Who dominates DeFi right now
          </h1>

          <p className="mt-3 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            The map shows every DeFi protocol we track — block size is
            proportional to TVL. Color indicates category (lending / DEX /
            liquid staking / RWA). Click a block to open one of the
            protocol&apos;s pools.
          </p>
        </section>

        {/* ============ Floating Hover Readout ============ */}
        {hovered && (
          <div
            className={`${plexMono.className} fixed bottom-5 right-5 z-40 rounded-lg border border-emerald-500/40 bg-white/95 px-3.5 py-2 text-[11.5px] shadow-lg backdrop-blur dark:border-[#22c55e]/40 dark:bg-[#101314]/95`}
          >
            <div className="font-semibold text-neutral-950 dark:text-white">
              {hovered.name}
            </div>
            <div className="mt-0.5 text-emerald-600 dark:text-[#22c55e]">
              {formatCompactUsd(hovered.value)} · {hovered.share.toFixed(1)}% ·{" "}
              {hovered.category}
            </div>
          </div>
        )}

        {/* ============ Top 40: By Protocol ============ */}
        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p
                className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Top 40
              </p>
              <h2
                className={`${instrumentSerif.className} mt-0.5 text-[32px] leading-tight text-neutral-950 dark:text-white`}
              >
                By protocol
              </h2>
            </div>

            <span
              className={`${plexMono.className} rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]`}
            >
              Total TVL · {loading ? "…" : formatCompactUsd(protocolTotal)}
            </span>
          </div>

          <div className="relative mt-3 h-[420px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 dark:border-white/[0.08] dark:bg-[#090b0b] sm:h-[480px]">
            {loading ? (
              <div className="flex h-full items-center justify-center gap-2 text-[13px] text-neutral-500 dark:text-[#9ca3af]">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-[#22c55e]" />
                Loading live protocol TVL...
              </div>
            ) : (
              protocolRects.map((rect) => {
                const palette = CATEGORY_COLORS[rect.category];
                const showLabel = rect.w > 5 && rect.h > 8;
                const showMeta = rect.w > 8 && rect.h > 13;

                return (
                  <button
                    key={rect.id}
                    type="button"
                    onClick={() => router.push(rect.url ?? "/rates/defi")}
                    onMouseEnter={() => setHovered(rect)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      left: `${rect.x}%`,
                      top: `${rect.y}%`,
                      width: `${rect.w}%`,
                      height: `${rect.h}%`,
                      backgroundColor: palette.bg,
                    }}
                    className="group absolute overflow-hidden border border-[#090b0b] p-2 text-left transition hover:z-10 hover:brightness-125 focus:outline-none"
                  >
                    {showLabel && (
                      <div className="truncate text-[11.5px] font-semibold leading-tight text-white">
                        {rect.name}
                      </div>
                    )}
                    {showMeta && (
                      <div
                        className={`${plexMono.className} mt-0.5 truncate text-[10px] text-white/80`}
                      >
                        {formatCompactUsd(rect.value)} · {rect.share.toFixed(1)}%
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <TreemapLegend />
        </section>

        {/* ============ Top 16: By Blockchain ============ */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p
                className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Top 16
              </p>
              <h2
                className={`${instrumentSerif.className} mt-0.5 text-[32px] leading-tight text-neutral-950 dark:text-white`}
              >
                By blockchain
              </h2>
            </div>

            <span
              className={`${plexMono.className} rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]`}
            >
              Total TVL · {loading ? "…" : formatCompactUsd(chainTotal)}
            </span>
          </div>

          <div className="relative mt-3 h-[380px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 dark:border-white/[0.08] dark:bg-[#090b0b] sm:h-[440px]">
            {loading ? (
              <div className="flex h-full items-center justify-center gap-2 text-[13px] text-neutral-500 dark:text-[#9ca3af]">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-[#22c55e]" />
                Loading live blockchain TVL...
              </div>
            ) : (
              chainRects.map((rect) => {
                const palette = CATEGORY_COLORS[rect.category];
                const showLabel = rect.w > 5 && rect.h > 8;
                const showMeta = rect.w > 8 && rect.h > 13;

                return (
                  <button
                    key={rect.id}
                    type="button"
                    onClick={() => router.push("/rates/defi")}
                    onMouseEnter={() => setHovered(rect)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      left: `${rect.x}%`,
                      top: `${rect.y}%`,
                      width: `${rect.w}%`,
                      height: `${rect.h}%`,
                      backgroundColor: palette.bg,
                    }}
                    className="group absolute overflow-hidden border border-[#090b0b] p-2 text-left transition hover:z-10 hover:brightness-125 focus:outline-none"
                  >
                    {showLabel && (
                      <div className="truncate text-[11.5px] font-semibold leading-tight text-white">
                        {rect.name}
                      </div>
                    )}
                    {showMeta && (
                      <div
                        className={`${plexMono.className} mt-0.5 truncate text-[10px] text-white/80`}
                      >
                        {formatCompactUsd(rect.value)} · {rect.share.toFixed(1)}%
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <TreemapLegend />
        </section>

        {/* ============ Source Footnote ============ */}
        <p className="mt-6 text-[11px] text-neutral-500 dark:text-[#7c848d]">
          Source: live protocol &amp; chain snapshots via DeFiLlama. Pools below
          $100M TVL are excluded.
        </p>
      </div>
    </main>
  );
}