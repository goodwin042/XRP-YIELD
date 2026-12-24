"use client";

import React, { useEffect, useMemo, useState } from "react";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import {
  borrowForAsset,
  fetchYieldscopeRates,
  formatObservedDate,
  formatRatePercent,
  YIELDSCOPE_ATTRIBUTION_URL,
  type YieldscopeBorrowMarket,
  type YieldscopePayload,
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

interface BorrowVenue {
  id: string;
  slug: string;
  name: string;
  domain: string;
  badgeColor: string;
  grade: SafetyGrade;
  model: string;
  confirmedDate: string;
  rateLabel: string;
  rateValue: number;
  assetsCount: number;
  assets: string[];
  ltvNote?: string;
  tone: "good" | "warn" | "bad";
}

interface MoneyMarketRow {
  id: string;
  market: string;
  chain: string;
  apy: number;
  marketsCount: number;
  assets: string[];
  tvlUsd: number;
  tone: "good" | "warn" | "bad";
}

interface LlamaBorrowPool {
  pool: string;
  chain: string;
  project: string;
  symbol: string;
  tvlUsd: number;
  apyBaseBorrow: number | null;
}

const ASSET_FILTERS = [
  "ALL",
  "USDC",
  "USDT",
  "BTC",
  "ETH",
  "ADA",
  "LINK",
  "BNB",
  "TRX",
] as const;

const CEFI_VENUES: BorrowVenue[] = [
  {
    id: "gate",
    slug: "gate",
    name: "Gate.io",
    domain: "gate.io",
    badgeColor: "#2563eb",
    grade: "A",
    model: "Margin loans",
    confirmedDate: "2026-12-24",
    rateLabel: "from 0.35%",
    rateValue: 0.35,
    assetsCount: 56,
    assets: ["BTC", "ETH", "USDT", "USDC", "BNB", "LINK"],
    tone: "good",
  },
  {
    id: "binance",
    slug: "binance",
    name: "Binance",
    domain: "binance.com",
    badgeColor: "#eab308",
    grade: "A",
    model: "Margin loans",
    confirmedDate: "2026-12-24",
    rateLabel: "from 0.65%",
    rateValue: 0.65,
    assetsCount: 56,
    assets: ["BTC", "ETH", "USDT", "USDC", "BNB", "ADA"],
    tone: "good",
  },
  {
    id: "bybit",
    slug: "bybit",
    name: "Bybit",
    domain: "bybit.com",
    badgeColor: "#f59e0b",
    grade: "A",
    model: "Exchange loan",
    confirmedDate: "2026-12-24",
    rateLabel: "from 0.69%",
    rateValue: 0.69,
    assetsCount: 56,
    assets: ["BTC", "ETH", "USDT", "USDC", "LINK"],
    tone: "good",
  },
  {
    id: "okx",
    slug: "okx",
    name: "OKX",
    domain: "okx.com",
    badgeColor: "#111827",
    grade: "A",
    model: "Margin loans",
    confirmedDate: "2026-12-24",
    rateLabel: "from 0.81%",
    rateValue: 0.81,
    assetsCount: 56,
    assets: ["BTC", "ETH", "USDT", "USDC", "TRX"],
    tone: "good",
  },
  {
    id: "kucoin",
    slug: "kucoin",
    name: "KuCoin",
    domain: "kucoin.com",
    badgeColor: "#10b981",
    grade: "B",
    model: "Margin loans",
    confirmedDate: "2026-12-24",
    rateLabel: "from 0.83%",
    rateValue: 0.83,
    assetsCount: 56,
    assets: ["BTC", "ETH", "USDT", "USDC", "ADA"],
    tone: "good",
  },
  {
    id: "poloniex",
    slug: "poloniex",
    name: "Poloniex",
    domain: "poloniex.com",
    badgeColor: "#0d9488",
    grade: "B",
    model: "Margin loans",
    confirmedDate: "2026-12-24",
    rateLabel: "from 0.99%",
    rateValue: 0.99,
    assetsCount: 55,
    assets: ["BTC", "ETH", "USDT", "TRX"],
    tone: "good",
  },
  {
    id: "ledn",
    slug: "ledn",
    name: "Ledn",
    domain: "ledn.io",
    badgeColor: "#2563eb",
    grade: "B",
    model: "Crypto-backed loan",
    confirmedDate: "2026-12-24",
    rateLabel: "from 11.49%",
    rateValue: 11.49,
    assetsCount: 2,
    assets: ["BTC", "USDC"],
    ltvNote: "LTV 50%",
    tone: "warn",
  },
  {
    id: "nexo",
    slug: "nexo",
    name: "Nexo",
    domain: "nexo.com",
    badgeColor: "#1d4ed8",
    grade: "B",
    model: "Crypto-backed loan",
    confirmedDate: "2026-12-24",
    rateLabel: "from 15.9%",
    rateValue: 15.9,
    assetsCount: 4,
    assets: ["BTC", "ETH", "USDT", "USDC"],
    ltvNote: "LTV 50%",
    tone: "bad",
  },
  {
    id: "whitebit",
    slug: "whitebit",
    name: "WhiteBIT",
    domain: "whitebit.com",
    badgeColor: "#1e40af",
    grade: "B",
    model: "Fixed fee (margin)",
    confirmedDate: "2026-12-24",
    rateLabel: "from 21.36%",
    rateValue: 21.36,
    assetsCount: 1,
    assets: ["USDT"],
    tone: "bad",
  },
  {
    id: "bitfinex",
    slug: "bitfinex",
    name: "Bitfinex",
    domain: "bitfinex.com",
    badgeColor: "#16a34a",
    grade: "B",
    model: "Reference funding rate (FRR)",
    confirmedDate: "2026-12-24",
    rateLabel: "FRR",
    rateValue: 99,
    assetsCount: 3,
    assets: ["BTC", "ETH", "USDT"],
    tone: "good",
  },
];

const FALLBACK_MARKETS: MoneyMarketRow[] = [
  { id: "aave-eth", market: "Aave V3", chain: "Ethereum", apy: 0.32, marketsCount: 6, assets: ["ETH", "USDC", "USDT", "BTC"], tvlUsd: 14_200_000_000, tone: "good" },
  { id: "aave-arb", market: "Aave V3", chain: "Arbitrum", apy: 0.65, marketsCount: 3, assets: ["ETH", "USDC", "USDT"], tvlUsd: 1_800_000_000, tone: "good" },
  { id: "aave-pol", market: "Aave V3", chain: "Polygon", apy: 0.72, marketsCount: 3, assets: ["ETH", "USDC", "USDT"], tvlUsd: 640_000_000, tone: "good" },
  { id: "fluid-eth", market: "Fluid Lending", chain: "Ethereum", apy: 0.86, marketsCount: 2, assets: ["ETH", "USDC"], tvlUsd: 2_300_000_000, tone: "good" },
  { id: "dolomite-arb", market: "Dolomite", chain: "Arbitrum", apy: 1.54, marketsCount: 1, assets: ["USDC", "ETH"], tvlUsd: 320_000_000, tone: "good" },
  { id: "spark-eth", market: "Sparklend", chain: "Ethereum", apy: 1.75, marketsCount: 4, assets: ["ETH", "USDC", "DAI"], tvlUsd: 3_600_000_000, tone: "good" },
  { id: "aave-base", market: "Aave V3", chain: "Base", apy: 2.07, marketsCount: 2, assets: ["ETH", "USDC"], tvlUsd: 1_100_000_000, tone: "good" },
  { id: "aave-bsc", market: "Aave V3", chain: "BSC", apy: 2.63, marketsCount: 2, assets: ["BNB", "USDT"], tvlUsd: 520_000_000, tone: "good" },
  { id: "comp-arb", market: "Compound V3", chain: "Arbitrum", apy: 3.03, marketsCount: 2, assets: ["USDC", "ETH"], tvlUsd: 410_000_000, tone: "good" },
  { id: "comp-eth", market: "Compound V3", chain: "Ethereum", apy: 3.4, marketsCount: 2, assets: ["USDC", "ETH"], tvlUsd: 1_900_000_000, tone: "good" },
  { id: "morpho-eth", market: "Morpho Blue", chain: "Ethereum", apy: 3.55, marketsCount: 2, assets: ["ETH", "USDC"], tvlUsd: 4_800_000_000, tone: "good" },
  { id: "venus-bsc", market: "Venus Core Pool", chain: "BSC", apy: 4.88, marketsCount: 2, assets: ["BNB", "USDT"], tvlUsd: 1_500_000_000, tone: "good" },
  { id: "aave-avax", market: "Aave V3", chain: "Avalanche", apy: 5.21, marketsCount: 2, assets: ["USDC", "USDT"], tvlUsd: 430_000_000, tone: "good" },
  { id: "morpho-arb", market: "Morpho Blue", chain: "Arbitrum", apy: 6.33, marketsCount: 1, assets: ["USDC"], tvlUsd: 290_000_000, tone: "good" },
  { id: "morpho-base", market: "Morpho Blue", chain: "Base", apy: 6.74, marketsCount: 1, assets: ["USDC"], tvlUsd: 780_000_000, tone: "good" },
  { id: "fluid-arb", market: "Fluid Lending", chain: "Arbitrum", apy: 8.91, marketsCount: 1, assets: ["USDT"], tvlUsd: 210_000_000, tone: "warn" },
  { id: "morpho-pol", market: "Morpho Blue", chain: "Polygon", apy: 9.39, marketsCount: 1, assets: ["USDT"], tvlUsd: 195_000_000, tone: "warn" },
  { id: "sky-eth", market: "Sky Lending", chain: "Ethereum", apy: 10.38, marketsCount: 1, assets: ["USDC", "USDT"], tvlUsd: 2_900_000_000, tone: "bad" },
];

const GRADE_STYLES: Record<SafetyGrade, string> = {
  A: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/40 dark:bg-[#22c55e]/10 dark:text-[#22c55e]",
  B: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-300",
  C: "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:border-orange-400/40 dark:bg-orange-400/10 dark:text-orange-300",
  D: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:border-rose-400/40 dark:bg-rose-400/10 dark:text-rose-300",
  F: "border-red-500/40 bg-red-500/10 text-red-600 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-400",
};

function toneTextClass(tone: "good" | "warn" | "bad") {
  if (tone === "good") return "text-emerald-600 dark:text-[#22c55e]";
  if (tone === "warn") return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

function VenueLogo({ venue }: { venue: BorrowVenue }) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  if (stage === 2) {
    return (
      <span
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10.5px] font-bold text-white"
        style={{ backgroundColor: venue.badgeColor }}
      >
        {venue.name.slice(0, 1).toUpperCase()}
      </span>
    );
  }
  const src =
    stage === 0
      ? `/PLATFORM_LOGOS/${venue.slug}.png`
      : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(venue.domain)}&sz=128`;

  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md border border-neutral-200 bg-white dark:border-white/[0.12] dark:bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={venue.name}
        className="h-4 w-4 object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
}

function formatProjectLabel(project: string) {
  return project
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function formatChainLabel(chain: string) {
  return chain.charAt(0).toUpperCase() + chain.slice(1);
}

function formatBorrowMarketLabel(market: YieldscopeBorrowMarket) {
  return [
    market.asset,
    market.project ? formatProjectLabel(market.project) : null,
    market.chain ? formatChainLabel(market.chain) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

export default function BorrowPage() {
  const [selectedAsset, setSelectedAsset] = useState<string>("ALL");
  const [expandedVenue, setExpandedVenue] = useState<string | null>(null);
  const [expandedMarket, setExpandedMarket] = useState<string | null>(null);
  const [markets, setMarkets] = useState<MoneyMarketRow[]>(FALLBACK_MARKETS);
  const [loadingMarkets, setLoadingMarkets] = useState(true);
  const [ratesPayload, setRatesPayload] = useState<YieldscopePayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadBorrowMarkets() {
      try {
        setLoadingMarkets(true);
        const res = await fetch("https://yields.llama.fi/pools");
        if (!res.ok) return;
        const json = await res.json();
        const raw: LlamaBorrowPool[] = json?.data ?? [];

        const grouped = new Map<string, MoneyMarketRow>();
        for (const p of raw) {
          if (
            p.apyBaseBorrow === null ||
            p.apyBaseBorrow <= 0 ||
            p.apyBaseBorrow > 40 ||
            p.tvlUsd < 100_000_000
          ) {
            continue;
          }
          const key = `${p.project}::${p.chain}`;
          const sym = p.symbol.toUpperCase();
          const existing = grouped.get(key);
          if (!existing) {
            const tone: "good" | "warn" | "bad" =
              p.apyBaseBorrow <= 7 ? "good" : p.apyBaseBorrow <= 9.5 ? "warn" : "bad";
            grouped.set(key, {
              id: key,
              market: formatProjectLabel(p.project),
              chain: formatChainLabel(p.chain),
              apy: Number(p.apyBaseBorrow.toFixed(2)),
              marketsCount: 1,
              assets: [sym],
              tvlUsd: p.tvlUsd,
              tone,
            });
          } else {
            existing.marketsCount += 1;
            existing.tvlUsd += p.tvlUsd;
            if (!existing.assets.includes(sym)) existing.assets.push(sym);
            if (p.apyBaseBorrow < existing.apy) {
              existing.apy = Number(p.apyBaseBorrow.toFixed(2));
            }
          }
        }

        const list = Array.from(grouped.values())
          .sort((a, b) => a.apy - b.apy)
          .slice(0, 18);

        if (!cancelled && list.length >= 6) {
          setMarkets(list);
        }
      } catch {
        // retain fallback markets
      } finally {
        if (!cancelled) setLoadingMarkets(false);
      }
    }

    loadBorrowMarkets();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadYieldscopeRates() {
      try {
        const payload = await fetchYieldscopeRates();
        if (!cancelled) setRatesPayload(payload);
      } catch {
        // retain static venue data and fallback markets
      }
    }

    loadYieldscopeRates();
    return () => {
      cancelled = true;
    };
  }, []);

  const borrowSummary = useMemo(() => {
    type DefiBest = {
      asset: string;
      project: string | null;
      chain: string | null;
      rate: number;
    };

    let cefi: { asset: string; platform: string | null; rate: number } | null = null;
    let defiApr: DefiBest | null = null;
    let defiApy: DefiBest | null = null;

    for (const [asset, borrow] of Object.entries(ratesPayload?.borrow ?? {})) {
      if (borrow?.cefiApr != null && (cefi === null || borrow.cefiApr < cefi.rate)) {
        cefi = { asset, platform: borrow.cefiPlatform ?? null, rate: borrow.cefiApr };
      }
      for (const market of borrow?.defiMarkets ?? []) {
        if (market?.rate == null) continue;
        const candidate: DefiBest = {
          asset: market.asset ?? asset,
          project: market.project ?? null,
          chain: market.chain ?? null,
          rate: market.rate,
        };
        if (market.basis === "apr" && (defiApr === null || candidate.rate < defiApr.rate)) {
          defiApr = candidate;
        }
        if (market.basis === "apy" && (defiApy === null || candidate.rate < defiApy.rate)) {
          defiApy = candidate;
        }
      }
    }

    return { cefi, defiApr, defiApy };
  }, [ratesPayload]);

  const selectedBorrow = useMemo(
    () => (selectedAsset === "ALL" ? null : borrowForAsset(ratesPayload, selectedAsset)),
    [ratesPayload, selectedAsset]
  );

  const filteredVenues = useMemo(() => {
    if (selectedAsset === "ALL") return CEFI_VENUES;
    return CEFI_VENUES.filter((v) => v.assets.includes(selectedAsset));
  }, [selectedAsset]);

  const filteredMarkets = useMemo(() => {
    if (selectedAsset === "ALL") return markets;
    return markets.filter((m) =>
      m.assets.some((a) => a.includes(selectedAsset))
    );
  }, [markets, selectedAsset]);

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
            <span>Borrow · APR Snapshots</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[44px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[54px]`}
          >
            Borrow against crypto —
            <br />
            without selling it.
          </h1>
        </section>

        {/* ============ Summary Cards ============ */}
        <section className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-emerald-600/35 bg-emerald-500/[0.04] p-5 dark:border-[#22c55e]/35 dark:bg-[#0f1913]">
            <div
              className={`${plexMono.className} text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
            >
              Cheapest CeFi
            </div>
            <div
              className={`${plexMono.className} mt-2 text-[32px] font-semibold leading-none text-emerald-600 dark:text-[#22c55e]`}
            >
              {borrowSummary.cefi ? `${formatRatePercent(borrowSummary.cefi.rate)}%` : "—"}
            </div>
            <div className="mt-2.5 text-[11.5px] text-neutral-600 dark:text-[#9ca3af]">
              {borrowSummary.cefi
                ? `${borrowSummary.cefi.asset} · ${borrowSummary.cefi.platform ?? "CeFi"}`
                : "YieldScope borrow snapshot"}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]">
            <div
              className={`${plexMono.className} text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
            >
              Cheapest DeFi · APR
            </div>
            <div
              className={`${plexMono.className} mt-2 text-[32px] font-semibold leading-none text-neutral-950 dark:text-white`}
            >
              {borrowSummary.defiApr ? `${formatRatePercent(borrowSummary.defiApr.rate)}%` : "—"}
            </div>
            <div className="mt-2.5 text-[11.5px] text-neutral-600 dark:text-[#9ca3af]">
              {borrowSummary.defiApr
                ? formatBorrowMarketLabel(borrowSummary.defiApr)
                : "YieldScope borrow snapshot"}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]">
            <div
              className={`${plexMono.className} text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
            >
              Cheapest DeFi · APY
            </div>
            <div
              className={`${plexMono.className} mt-2 text-[32px] font-semibold leading-none text-neutral-950 dark:text-white`}
            >
              {borrowSummary.defiApy ? `${formatRatePercent(borrowSummary.defiApy.rate)}%` : "—"}
            </div>
            <div className="mt-2.5 text-[11.5px] text-neutral-600 dark:text-[#9ca3af]">
              {borrowSummary.defiApy
                ? formatBorrowMarketLabel(borrowSummary.defiApy)
                : "YieldScope borrow snapshot"}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]">
            <div
              className={`${plexMono.className} text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
            >
              {selectedAsset === "ALL" ? "Asset snapshot" : `${selectedAsset} · CeFi APR`}
            </div>
            <div
              className={`${plexMono.className} mt-2 text-[32px] font-semibold leading-none text-neutral-950 dark:text-white`}
            >
              {selectedBorrow?.cefiApr != null
                ? `${formatRatePercent(selectedBorrow.cefiApr)}%`
                : "—"}
            </div>
            <div className="mt-2.5 text-[11.5px] text-neutral-600 dark:text-[#9ca3af]">
              {selectedBorrow
                ? `${selectedBorrow.cefiPlatform ?? "CeFi"} · DeFi ${
                    selectedBorrow.defiApy != null
                      ? `${formatRatePercent(selectedBorrow.defiApy)}% APY`
                      : "APY —"
                  }`
                : "Pick an asset filter above"}
            </div>
          </div>
        </section>

        {/* ============ Asset Filter Pills ============ */}
        <div className="mt-6 flex flex-wrap items-center gap-1.5">
          {ASSET_FILTERS.map((asset) => {
            const active = selectedAsset === asset;
            return (
              <button
                key={asset}
                type="button"
                onClick={() => setSelectedAsset(asset)}
                className={`${plexMono.className} rounded-md border px-3 py-1 text-[11px] font-semibold uppercase transition ${
                  active
                    ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                    : "border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#9ca3af]"
                }`}
              >
                {asset}
              </button>
            );
          })}
        </div>

        {/* ============ Exchanges & Loan Desks ============ */}
        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p
                className={`${plexMono.className} text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
              >
                CeFi
              </p>
              <h2
                className={`${instrumentSerif.className} mt-0.5 text-[32px] leading-tight text-neutral-950 dark:text-white`}
              >
                Exchanges &amp; loan desks
              </h2>
            </div>
            <span
              className={`${plexMono.className} text-[10.5px] text-neutral-500 dark:text-[#7c848d]`}
            >
              Exchange borrowing · Last updated {formatObservedDate(ratesPayload?.generated_at)} UTC ·{" "}
              <a
                href={YIELDSCOPE_ATTRIBUTION_URL}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                Data by YieldScope
              </a>
            </span>
          </div>

          <div className="mt-4 space-y-2">
            {filteredVenues.map((venue) => {
              const isOpen = expandedVenue === venue.id;
              return (
                <div
                  key={venue.id}
                  className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50/70 dark:border-white/[0.08] dark:bg-[#101314]"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedVenue(isOpen ? null : venue.id)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition hover:bg-neutral-100/70 dark:hover:bg-white/[0.02]"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                      <VenueLogo venue={venue} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[13.5px] font-semibold text-neutral-950 dark:text-white">
                            {venue.name}
                          </span>
                          <span
                            className={`${plexMono.className} rounded border px-1.5 py-0.5 text-[9.5px] font-semibold ${GRADE_STYLES[venue.grade]}`}
                          >
                            {venue.grade}
                          </span>
                          <span className="text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
                            · {venue.model}
                          </span>
                        </div>
                        <div
                          className={`${plexMono.className} text-[10px] text-neutral-400 dark:text-[#6b7280]`}
                        >
                          as of {venue.confirmedDate}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      {venue.ltvNote && (
                        <span
                          className={`${plexMono.className} hidden text-[10.5px] text-neutral-500 dark:text-[#8b929a] sm:inline`}
                        >
                          {venue.ltvNote}
                        </span>
                      )}
                      <span
                        className={`${plexMono.className} text-[13px] font-semibold ${toneTextClass(
                          venue.tone
                        )}`}
                      >
                        {venue.rateLabel}
                      </span>
                      <span
                        className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#8b929a]`}
                      >
                        {venue.assetsCount} assets
                      </span>
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-600 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#d1d5db]">
                        {isOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-neutral-200 bg-white px-4 py-3 text-[12px] dark:border-white/[0.06] dark:bg-[#090b0b]">
                      <div className="flex flex-wrap items-center gap-4 text-neutral-600 dark:text-[#9ca3af]">
                        <span>
                          Supported filter assets:{" "}
                          <strong className="text-neutral-950 dark:text-white">
                            {venue.assets.join(", ")}
                          </strong>
                        </span>
                        <span>
                          Venue grade:{" "}
                          <strong className="text-neutral-950 dark:text-white">
                            {venue.grade}
                          </strong>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ============ On-Chain Money Markets ============ */}
        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p
                className={`${plexMono.className} text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
              >
                DeFi
              </p>
              <h2
                className={`${instrumentSerif.className} mt-0.5 text-[32px] leading-tight text-neutral-950 dark:text-white`}
              >
                On-chain money markets
              </h2>
            </div>
            <span
              className={`${plexMono.className} text-[10.5px] text-neutral-500 dark:text-[#7c848d]`}
            >
              Last updated {formatObservedDate(ratesPayload?.generated_at)} UTC
            </span>
          </div>

          <div className="mt-4 space-y-2">
            {loadingMarkets ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50/70 py-10 text-[13px] text-neutral-500 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#9ca3af]">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-[#22c55e]" />
                Loading live money markets...
              </div>
            ) : (
              filteredMarkets.map((row) => {
                const isOpen = expandedMarket === row.id;
                return (
                  <div
                    key={row.id}
                    className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50/70 dark:border-white/[0.08] dark:bg-[#101314]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMarket(isOpen ? null : row.id)
                      }
                      className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition hover:bg-neutral-100/70 dark:hover:bg-white/[0.02]"
                    >
                      <div className="text-[13.5px] font-semibold text-neutral-950 dark:text-white">
                        {row.market} — {row.chain}
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span
                          className={`${plexMono.className} text-[12.5px] font-semibold ${toneTextClass(
                            row.tone
                          )}`}
                        >
                          {row.apy.toFixed(2)}% APY
                        </span>
                        <span
                          className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#8b929a]`}
                        >
                          {row.marketsCount}{" "}
                          {row.marketsCount === 1 ? "market" : "markets"}
                        </span>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-600 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#d1d5db]">
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-neutral-200 bg-white px-4 py-3 text-[12px] text-neutral-600 dark:border-white/[0.06] dark:bg-[#090b0b] dark:text-[#9ca3af]">
                        Assets: <strong className="text-neutral-950 dark:text-white">{row.assets.join(", ")}</strong> · TVL:{" "}
                        <span className={plexMono.className}>
                          {new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                            notation: "compact",
                            maximumFractionDigits: 1,
                          }).format(row.tvlUsd)}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}