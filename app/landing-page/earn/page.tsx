"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import {
  ArrowDown,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Loader2,
  Shield,
  ShieldCheck,
  Star,
} from "lucide-react";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

type Grade = "A" | "B" | "C" | "D" | "F";

interface LlamaPool {
  pool: string;
  chain: string;
  project: string;
  symbol: string;
  tvlUsd: number;
  apy: number | null;
  apyBase: number | null;
  apyReward: number | null;
  apyPct1D?: number | null;
  apyPct7D?: number | null;
  stablecoin: boolean;
  ilRisk: string;
  exposure: string;
  underlyingTokens?: string[];
}

interface EarnOffer {
  id: string;
  coin: string;
  coinIcon?: string;
  chain: string;
  platform: string;
  platformIcon?: string;
  apy: number;
  apyBase: number | null;
  apyReward: number | null;
  apyPct1D: number | null;
  apyPct7D: number | null;
  term: string;
  grade: Grade;
  tvlUsd: number;
  stablecoin: boolean;
  ilRisk: string;
}

function deriveGrade(pool: LlamaPool): Grade {
  let score = 0;
  if (pool.tvlUsd >= 100_000_000) score += 2;
  else if (pool.tvlUsd >= 20_000_000) score += 1;

  if (pool.exposure === "single") score += 1;
  if (pool.ilRisk === "no") score += 1;
  if ((pool.apy ?? 0) <= 25) score += 1;

  if (score >= 5) return "A";
  if (score === 4) return "B";
  if (score === 3) return "C";
  if (score === 2) return "D";
  return "F";
}

function formatPlatformName(project: string) {
  return project
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatCurrency(val: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: val < 10 ? 2 : 2,
  }).format(val);
}

function formatCompactUsd(val: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(val);
}

const GRADE_STYLES: Record<Grade, string> = {
  A: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/40 dark:bg-[#22c55e]/10 dark:text-[#22c55e]",
  B: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-300",
  C: "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:border-orange-400/40 dark:bg-orange-400/10 dark:text-orange-300",
  D: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:border-rose-400/40 dark:bg-rose-400/10 dark:text-rose-300",
  F: "border-red-500/40 bg-red-500/10 text-red-600 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-400",
};

const QUICK_COINS = ["USDT", "USDC", "BTC", "ETH", "SOL"];

const PERIOD_OPTIONS = [
  { label: "7d", days: 7 },
  { label: "30d", days: 30 },
  { label: "90d", days: 90 },
  { label: "365d", days: 365 },
];

const COIN_LOGO_MAP: Record<string, string> = {
  USDT: "/WALLET_LOGOS/Tether-USDT-1024%20(1).png",
  USDC: "/WALLET_LOGOS/USDC-USDC-1024.png",
  BTC: "/WALLET_LOGOS/Bitcoin-BTC-1024.png",
  ETH: "/WALLET_LOGOS/Ethereum-ETH-1024.png",
  SOL: "/WALLET_LOGOS/Solana-SOL-1024.png",
  XRP: "/WALLET_LOGOS/XRP-XRP-1024.png",
  BNB: "/WALLET_LOGOS/BNB-BNB-1024.png",
  ADA: "/WALLET_LOGOS/Cardano-ADA-1024.png",
  DOGE: "/WALLET_LOGOS/Dogecoin-DOGE-1024.png",
  LTC: "/WALLET_LOGOS/Litecoin-LTC-1024.png",
};

const CHAIN_ID_MAP: Record<string, number> = {
  ethereum: 1,
  bsc: 56,
  "bnb chain": 56,
  polygon: 137,
  "polygon pos": 137,
  arbitrum: 42161,
  "arbitrum one": 42161,
  optimism: 10,
  base: 8453,
  avalanche: 43114,
  avax: 43114,
  fantom: 250,
  linea: 59144,
  scroll: 534352,
  zksync: 324,
  "zksync era": 324,
  blast: 81457,
  mantle: 5000,
  gnosis: 100,
  celo: 42220,
  moonbeam: 1284,
  moonriver: 1285,
  cronos: 25,
  kava: 2222,
  metis: 1088,
  mode: 34443,
  worldchain: 480,
  sonic: 146,
  unichain: 130,
  ink: 57073,
};

function getCoinIcon(
  symbol: string,
  chain: string,
  underlyingTokens?: string[]
) {
  const upper = symbol.toUpperCase();
  if (COIN_LOGO_MAP[upper]) return COIN_LOGO_MAP[upper];

  const unwrapped = upper.startsWith("W") ? upper.slice(1) : upper;
  if (COIN_LOGO_MAP[unwrapped]) return COIN_LOGO_MAP[unwrapped];

  const address = underlyingTokens?.find(
    (token) => token && !/^0x0+$/i.test(token)
  );
  const chainId = CHAIN_ID_MAP[chain.toLowerCase()];

  if (address && chainId) {
    return `https://token-icons.llamao.fi/icons/tokens/${chainId}/${address}?w=64&h=64`;
  }

  return undefined;
}

function getPlatformIcon(project: string) {
  return `https://icons.llamao.fi/icons/protocols/${project}?w=64&h=64`;
}

function formatSignedPercent(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function AssetIcon({
  src,
  alt,
  className,
  fallback,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallback: React.ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  if (!src || failed) return <>{fallback}</>;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  );
}

function CoinIcon({
  symbol,
  src,
  className,
  fallbackClassName,
}: {
  symbol: string;
  src?: string;
  className?: string;
  fallbackClassName?: string;
}) {
  return (
    <AssetIcon
      src={src}
      alt={`${symbol} logo`}
      className={className ?? "h-7 w-7 rounded-full object-cover"}
      fallback={
        <span
          className={
            fallbackClassName ??
            "inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600/10 text-[10px] font-bold text-emerald-700 dark:bg-[#22c55e]/15 dark:text-[#22c55e]"
          }
        >
          {symbol.slice(0, 2)}
        </span>
      }
    />
  );
}

export default function EarnPage() {
  const [offers, setOffers] = useState<EarnOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [selectedCoin, setSelectedCoin] = useState<string>("ALL");
  const [selectedPlatform, setSelectedPlatform] = useState<string>("ALL");
  const [selectedTerm, setSelectedTerm] = useState<string>("ALL");
  const [selectedGrade, setSelectedGrade] = useState<string>("ALL");
  const [amountUsd, setAmountUsd] = useState<number>(1000);
  const [periodDays, setPeriodDays] = useState<number>(30);

  // Table state
  const [sortBy, setSortBy] = useState<"apy" | "earnings" | "grade">("apy");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [visibleCount, setVisibleCount] = useState(10);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [compareIds, setCompareIds] = useState<Record<string, boolean>>({});
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [showRiskDetails, setShowRiskDetails] = useState(false);

  // Fetch live data from DeFiLlama Yields API
  useEffect(() => {
    let cancelled = false;
    async function fetchRates() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("https://yields.llama.fi/pools");
        if (!res.ok) throw new Error(`Failed to fetch rates (${res.status})`);
        const json = await res.json();
        const raw: LlamaPool[] = json?.data ?? [];

        // Keep legitimate, liquid, non-zero APY pools
        const cleaned: EarnOffer[] = raw
          .filter(
            (p) =>
              p.apy !== null &&
              p.apy > 0 &&
              p.apy < 500 &&
              p.tvlUsd >= 1_000_000 &&
              p.exposure === "single"
          )
          .map((p) => ({
            id: p.pool,
            coin: p.symbol.toUpperCase(),
            coinIcon: getCoinIcon(
              p.symbol,
              p.chain,
              p.underlyingTokens
            ),
            chain: p.chain,
            platform: formatPlatformName(p.project),
            platformIcon: getPlatformIcon(p.project),
            apy: Number(p.apy!.toFixed(2)),
            apyBase: p.apyBase !== null ? Number(p.apyBase.toFixed(2)) : null,
            apyReward:
              p.apyReward !== null ? Number(p.apyReward.toFixed(2)) : null,
            apyPct1D:
              p.apyPct1D !== null && p.apyPct1D !== undefined
                ? Number(p.apyPct1D.toFixed(2))
                : null,
            apyPct7D:
              p.apyPct7D !== null && p.apyPct7D !== undefined
                ? Number(p.apyPct7D.toFixed(2))
                : null,
            term: "Flexible",
            grade: deriveGrade(p),
            tvlUsd: p.tvlUsd,
            stablecoin: p.stablecoin,
            ilRisk: p.ilRisk,
          }));

        if (!cancelled) {
          setOffers(cleaned);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load live rates."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchRates();
    return () => {
      cancelled = true;
    };
  }, []);

  // Derived unique lists
  const uniquePlatforms = useMemo(() => {
    const set = new Set<string>();
    offers.forEach((o) => set.add(o.platform));
    return Array.from(set).sort();
  }, [offers]);

  const uniqueCoins = useMemo(() => {
    const set = new Set<string>();
    offers.forEach((o) => set.add(o.coin));
    return Array.from(set).sort();
  }, [offers]);

  const quickCoinCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    QUICK_COINS.forEach((c) => {
      counts[c] = offers.filter((o) => o.coin.includes(c)).length;
    });
    return counts;
  }, [offers]);

  // Filtered & sorted offers
  const filteredOffers = useMemo(() => {
    return offers
      .filter((o) => {
        if (selectedCoin !== "ALL" && !o.coin.includes(selectedCoin)) {
          return false;
        }
        if (selectedPlatform !== "ALL" && o.platform !== selectedPlatform) {
          return false;
        }
        if (selectedTerm !== "ALL" && o.term !== selectedTerm) {
          return false;
        }
        if (selectedGrade !== "ALL" && o.grade !== selectedGrade) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const mult = sortDir === "desc" ? -1 : 1;
        if (sortBy === "grade") {
          return a.grade.localeCompare(b.grade) * mult * -1;
        }
        return (a.apy - b.apy) * mult;
      });
  }, [
    offers,
    selectedCoin,
    selectedPlatform,
    selectedTerm,
    selectedGrade,
    sortBy,
    sortDir,
  ]);

  const displayedOffers = filteredOffers.slice(0, visibleCount);

  const rateMovers = useMemo(() => {
    return offers
      .map((offer) => ({
        offer,
        change: offer.apyPct1D ?? offer.apyPct7D ?? null,
      }))
      .filter(
        (item): item is { offer: EarnOffer; change: number } =>
          item.change !== null
      )
      .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
      .slice(0, 6);
  }, [offers]);

  const toggleSort = (field: "apy" | "earnings" | "grade") => {
    if (sortBy === field) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(field);
      setSortDir("desc");
    }
  };

  const calcEarnings = (apy: number) => {
    return amountUsd * (apy / 100) * (periodDays / 365);
  };

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        {/* ============ Sponsor Strip ============ */}
        <div className="mb-8 flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-[12px] dark:border-white/[0.08] dark:bg-[#101314]">
          <div className="flex items-center gap-2 text-neutral-600 dark:text-[#9ca3af]">
            <span className="font-semibold text-neutral-900 dark:text-white">
              Sponsors
            </span>
            <span className="hidden sm:inline">
              Paid placements, learn platforms.
            </span>
          </div>
          <Link
            href="#earn-offers"
            className="text-neutral-600 transition hover:text-emerald-600 dark:text-[#9ca3af] dark:hover:text-[#22c55e]"
          >
            View all sponsors ⌄
          </Link>
        </div>

        {/* ============ Hero Banner ============ */}
        <section className="relative overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50/70 p-6 dark:border-emerald-500/20 dark:bg-gradient-to-br dark:from-[#0f1c15] dark:via-[#101314] dark:to-[#090b0b] sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="max-w-xl">
              <h1
                className={`${instrumentSerif.className} text-[40px] leading-[1.08] tracking-tight text-neutral-950 dark:text-white sm:text-[52px]`}
              >
                <span className="italic text-emerald-600 dark:text-[#22c55e]">
                  Crypto
                </span>{" "}
                Earn rates
              </h1>
              <p className="mt-3 text-[15px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
                Compare live Earn rates across verified DeFi &amp; crypto
                platforms. Estimate what you could earn on your amount over a
                chosen period.
              </p>
              <a
                href="#earn-offers"
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-600 transition hover:text-emerald-500 dark:text-[#22c55e] dark:hover:text-[#4ade80]"
              >
                Jump to the rates table
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
              <Link
                href="#how-we-check"
                className={`${plexMono.className} inline-flex items-center gap-1 text-[11px] text-emerald-600 transition hover:text-emerald-500 dark:text-[#22c55e]`}
              >
                How we verify rates
                <ArrowUpRight className="h-3 w-3" />
              </Link>

              <div className="rounded-xl border border-neutral-200 bg-white/80 px-4 py-3 dark:border-white/[0.08] dark:bg-[#101314]">
                <div
                  className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
                >
                  Live snapshot
                </div>
                <div className="mt-2 flex items-center gap-4">
                  <div>
                    <div className="text-[16px] font-semibold text-neutral-950 dark:text-white">
                      {loading ? "…" : offers.length.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-[#8b929a]">
                      Pools
                    </div>
                  </div>
                  <div className="h-8 w-px bg-neutral-200 dark:bg-white/10" />
                  <div>
                    <div className="text-[16px] font-semibold text-neutral-950 dark:text-white">
                      {loading ? "…" : uniqueCoins.length.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-[#8b929a]">
                      Coins
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ Quick Coin Pills & Filter Controls ============ */}
        <section className="mt-6 space-y-4">
          {/* Pills row */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setSelectedCoin("ALL");
                setVisibleCount(10);
              }}
              className={`rounded-md border px-3 py-1.5 text-[12px] font-medium transition ${
                selectedCoin === "ALL"
                  ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                  : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#d1d5db]"
              }`}
            >
              All coins
            </button>
            {QUICK_COINS.map((coin) => (
              <button
                key={coin}
                onClick={() => {
                  setSelectedCoin(coin === selectedCoin ? "ALL" : coin);
                  setVisibleCount(10);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12px] font-medium transition ${
                  selectedCoin === coin
                    ? "border-emerald-600 bg-emerald-600/10 text-emerald-600 dark:border-[#22c55e] dark:bg-[#22c55e]/15 dark:text-[#22c55e]"
                    : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#d1d5db]"
                }`}
              >
                <AssetIcon
                  src={COIN_LOGO_MAP[coin]}
                  alt={`${coin} logo`}
                  className="h-3.5 w-3.5 rounded-full object-cover"
                  fallback={<span>{coin}</span>}
                />
                <span
                  className={`${plexMono.className} rounded bg-neutral-200/70 px-1.5 py-0.5 text-[10px] text-neutral-600 dark:bg-white/[0.08] dark:text-[#9ca3af]`}
                >
                  {loading ? "…" : quickCoinCounts[coin] ?? 0}
                </span>
              </button>
            ))}
          </div>

          {/* Main Filter Box */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left Filters Card */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314] lg:col-span-8">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {/* Coin dropdown */}
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium text-neutral-500 dark:text-[#8b929a]">
                    Coin
                  </label>
                  <select
                    value={selectedCoin}
                    onChange={(e) => {
                      setSelectedCoin(e.target.value);
                      setVisibleCount(10);
                    }}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white"
                  >
                    <option value="ALL">Choose a coin</option>
                    {uniqueCoins.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Platform dropdown */}
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium text-neutral-500 dark:text-[#8b929a]">
                    Platform
                  </label>
                  <select
                    value={selectedPlatform}
                    onChange={(e) => {
                      setSelectedPlatform(e.target.value);
                      setVisibleCount(10);
                    }}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white"
                  >
                    <option value="ALL">All platforms</option>
                    {uniquePlatforms.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Product term dropdown */}
                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-neutral-500 dark:text-[#8b929a]">
                    Product term
                    <HelpCircle className="h-3 w-3 text-emerald-600 dark:text-[#22c55e]" />
                  </label>
                  <select
                    value={selectedTerm}
                    onChange={(e) => {
                      setSelectedTerm(e.target.value);
                      setVisibleCount(10);
                    }}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white"
                  >
                    <option value="ALL">All terms</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
              </div>

              {/* Platform Grade filter */}
              <div className="mt-4">
                <label className="mb-1.5 block text-[11px] font-medium text-neutral-500 dark:text-[#8b929a]">
                  Platform grade
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {["ALL", "A", "B", "C", "D", "F"].map((g) => (
                    <button
                      key={g}
                      onClick={() => {
                        setSelectedGrade(g);
                        setVisibleCount(10);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium transition ${
                        selectedGrade === g
                          ? "border-emerald-600 bg-emerald-600/15 text-emerald-600 dark:border-[#22c55e] dark:bg-[#22c55e]/15 dark:text-[#22c55e]"
                          : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#090b0b] dark:text-[#9ca3af]"
                      }`}
                    >
                      {g === "ALL" ? (
                        "All"
                      ) : (
                        <>
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              g === "A"
                                ? "bg-emerald-500"
                                : g === "B"
                                ? "bg-amber-400"
                                : g === "C"
                                ? "bg-orange-400"
                                : g === "D"
                                ? "bg-rose-400"
                                : "bg-red-500"
                            }`}
                          />
                          {g}
                        </>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Amount & Calculation Period Card */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314] lg:col-span-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium text-neutral-500 dark:text-[#8b929a]">
                    Amount in USD
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={amountUsd}
                    onChange={(e) =>
                      setAmountUsd(Math.max(0, Number(e.target.value)))
                    }
                    className={`${plexMono.className} w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium text-neutral-500 dark:text-[#8b929a]">
                    Calculation period
                  </label>
                  <select
                    value={periodDays}
                    onChange={(e) => setPeriodDays(Number(e.target.value))}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white"
                  >
                    {PERIOD_OPTIONS.map((p) => (
                      <option key={p.days} value={p.days}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-neutral-500 dark:text-[#7c848d]">
                Earnings in USD at the current live APY and a constant coin
                price.
              </p>
            </div>
          </div>
        </section>

        {/* ============ Earn Offers Table ============ */}
        <section id="earn-offers" className="mt-8">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-neutral-950 dark:text-white">
                Earn offers
              </h2>
            </div>
            <div className="flex items-center gap-4 text-[12px]">
              <span className={`${plexMono.className} text-neutral-500 dark:text-[#8b929a]`}>
                {filteredOffers.length.toLocaleString()} offers ·{" "}
                {uniqueCoins.length.toLocaleString()} coins
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-[#22c55e]">
                Live DeFi rates
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left">
                <thead>
                  <tr
                    className={`${plexMono.className} border-b border-neutral-200 text-[10.5px] uppercase tracking-[0.08em] text-neutral-500 dark:border-white/[0.08] dark:text-[#8b929a]`}
                  >
                    <th className="px-4 py-3 font-medium">Coin</th>
                    <th className="px-4 py-3 font-medium">Platform</th>
                    <th className="px-4 py-3 font-medium">
                      <button
                        onClick={() => toggleSort("apy")}
                        className="inline-flex items-center gap-1 hover:text-neutral-900 dark:hover:text-white"
                      >
                        Annual Rate
                        <span className="text-[10px]">
                          {sortBy === "apy" ? (sortDir === "desc" ? "↓" : "↑") : "↕"}
                        </span>
                      </button>
                    </th>
                    <th className="px-4 py-3 font-medium">Term</th>
                    <th className="px-4 py-3 font-medium">
                      <button
                        onClick={() => toggleSort("grade")}
                        className="inline-flex items-center gap-1 hover:text-neutral-900 dark:hover:text-white"
                      >
                        Grade
                      </button>
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {periodDays}-Day Earnings
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-[13.5px] dark:divide-white/[0.05]">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-14 text-center text-neutral-500 dark:text-[#9ca3af]"
                      >
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-[#22c55e]" />
                          Loading live yield rates from DeFiLlama...
                        </div>
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-rose-600 dark:text-rose-400"
                      >
                        {error}
                      </td>
                    </tr>
                  ) : displayedOffers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-neutral-500 dark:text-[#9ca3af]"
                      >
                        No live offers match your current filters.
                      </td>
                    </tr>
                  ) : (
                    displayedOffers.map((offer) => {
                      const isExpanded = expandedRow === offer.id;
                      const est = calcEarnings(offer.apy);
                      return (
                        <React.Fragment key={offer.id}>
                          <tr className="transition hover:bg-neutral-50 dark:hover:bg-white/[0.02]">
                            {/* Coin */}
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <CoinIcon symbol={offer.coin} src={offer.coinIcon} />
                                <div className="min-w-0">
                                  <div className="font-semibold text-neutral-950 dark:text-white">
                                    {offer.coin}
                                  </div>
                                  <div className="text-[11px] text-neutral-500 dark:text-[#7c848d]">
                                    {offer.stablecoin ? "Stablecoin" : "Token"}
                                  </div>
                                </div>
                                <button
                                  onClick={() =>
                                    setFavorites((prev) => ({
                                      ...prev,
                                      [offer.id]: !prev[offer.id],
                                    }))
                                  }
                                  aria-label="Favorite"
                                  className="text-neutral-400 transition hover:text-amber-400"
                                >
                                  <Star
                                    className={`h-3.5 w-3.5 ${
                                      favorites[offer.id]
                                        ? "fill-amber-400 text-amber-400"
                                        : ""
                                    }`}
                                  />
                                </button>
                              </div>
                            </td>

                            {/* Platform */}
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <AssetIcon
                                  src={offer.platformIcon}
                                  alt={`${offer.platform} logo`}
                                  className="h-7 w-7 rounded-lg object-cover"
                                  fallback={
                                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-200 text-[10px] font-bold text-neutral-600 dark:bg-white/[0.08] dark:text-[#9ca3af]">
                                      {offer.platform.slice(0, 2).toUpperCase()}
                                    </span>
                                  }
                                />
                                <div className="min-w-0">
                                  <div className="font-medium text-neutral-900 dark:text-[#e5e7eb]">
                                    {offer.platform}
                                  </div>
                                  <div className="text-[11px] text-neutral-500 dark:text-[#7c848d]">
                                    {offer.chain}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Annual Rate */}
                            <td className="px-4 py-3.5">
                              <span
                                className={`${plexMono.className} font-semibold text-neutral-950 dark:text-white`}
                              >
                                {offer.apy.toFixed(2)}% APY
                              </span>
                            </td>

                            {/* Term */}
                            <td className="px-4 py-3.5 text-neutral-600 dark:text-[#9ca3af]">
                              {offer.term}
                            </td>

                            {/* Grade */}
                            <td className="px-4 py-3.5">
                              <span
                                className={`${plexMono.className} inline-flex h-6 w-6 items-center justify-center rounded border text-[11px] font-semibold ${GRADE_STYLES[offer.grade]}`}
                              >
                                {offer.grade}
                              </span>
                            </td>

                            {/* Earnings */}
                            <td className="px-4 py-3.5">
                              <span
                                className={`${plexMono.className} font-semibold text-emerald-600 dark:text-[#22c55e]`}
                              >
                                +{formatCurrency(est)}
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-3">
                                <button
                                  onClick={() =>
                                    setExpandedRow(isExpanded ? null : offer.id)
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2.5 py-1 text-[11.5px] font-medium text-neutral-700 transition hover:border-emerald-500/40 hover:text-emerald-600 dark:border-white/[0.1] dark:text-[#d1d5db] dark:hover:text-[#22c55e]"
                                >
                                  Details
                                  {isExpanded ? (
                                    <ChevronUp className="h-3 w-3" />
                                  ) : (
                                    <ChevronDown className="h-3 w-3" />
                                  )}
                                </button>
                                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
                                  <input
                                    type="checkbox"
                                    checked={!!compareIds[offer.id]}
                                    onChange={() =>
                                      setCompareIds((prev) => ({
                                        ...prev,
                                        [offer.id]: !prev[offer.id],
                                      }))
                                    }
                                    className="h-3.5 w-3.5 rounded border-neutral-300 accent-emerald-600 dark:border-white/20 dark:accent-[#22c55e]"
                                  />
                                  Compare
                                </label>
                              </div>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-neutral-50/80 dark:bg-[#0d1011]">
                              <td colSpan={7} className="px-4 py-4">
                                <div className="grid grid-cols-2 gap-4 text-[12px] sm:grid-cols-4">
                                  <div>
                                    <span className="block text-neutral-500 dark:text-[#7c848d]">
                                      Pool TVL
                                    </span>
                                    <span
                                      className={`${plexMono.className} font-medium text-neutral-900 dark:text-white`}
                                    >
                                      {formatCompactUsd(offer.tvlUsd)}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-neutral-500 dark:text-[#7c848d]">
                                      Base APY / Reward APY
                                    </span>
                                    <span
                                      className={`${plexMono.className} font-medium text-neutral-900 dark:text-white`}
                                    >
                                      {offer.apyBase !== null
                                        ? `${offer.apyBase}%`
                                        : "—"}{" "}
                                      /{" "}
                                      {offer.apyReward !== null
                                        ? `${offer.apyReward}%`
                                        : "—"}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-neutral-500 dark:text-[#7c848d]">
                                      Stablecoin Pool
                                    </span>
                                    <span className="font-medium text-neutral-900 dark:text-white">
                                      {offer.stablecoin ? "Yes" : "No"}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-neutral-500 dark:text-[#7c848d]">
                                      Impermanent Loss Risk
                                    </span>
                                    <span className="font-medium capitalize text-neutral-900 dark:text-white">
                                      {offer.ilRisk}
                                    </span>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 px-4 py-3 text-[12px] dark:border-white/[0.08]">
              <span className="text-neutral-500 dark:text-[#8b929a]">
                Showing {displayedOffers.length} of{" "}
                {filteredOffers.length.toLocaleString()}
              </span>
              <div className="flex items-center gap-2">
                {visibleCount < filteredOffers.length && (
                  <>
                    <button
                      onClick={() => setVisibleCount((c) => c + 10)}
                      className="rounded-md border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[12px] font-medium text-neutral-700 transition hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#e5e7eb]"
                    >
                      Show more
                    </button>
                    <button
                      onClick={() => setVisibleCount(filteredOffers.length)}
                      className="rounded-md border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[12px] font-medium text-neutral-700 transition hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#e5e7eb]"
                    >
                      Show all
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11.5px] text-neutral-500 dark:text-[#7c848d]">
            For live DeFi pools, APYs update continuously from DeFiLlama.
            Earnings are calculated pro-rata over the selected period.
          </p>
        </section>

        {/* ============ Daily Rate Changes ============ */}
        <section className="mt-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p
                className={`${plexMono.className} text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Live movers
              </p>
              <h2
                className={`${instrumentSerif.className} mt-1 text-[28px] leading-tight text-neutral-950 dark:text-white`}
              >
                Daily rate changes
              </h2>
              <p className="mt-1 text-[13px] text-neutral-600 dark:text-[#9ca3af]">
                Biggest APY moves across the pools we track.
              </p>
            </div>
            <Link
              href="#earn-offers"
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-emerald-600/40 bg-emerald-600/10 px-4 py-2 text-[12.5px] font-medium text-emerald-700 transition hover:bg-emerald-600/20 dark:border-[#22c55e]/40 dark:bg-[#22c55e]/10 dark:text-[#22c55e]"
            >
              Open summary →
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]"
                >
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-[#22c55e]" />
                  <span className="text-[12px] text-neutral-500 dark:text-[#8b929a]">
                    Loading movers…
                  </span>
                </div>
              ))}
            </div>
          ) : rateMovers.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 px-5 py-8 text-center text-[13px] text-neutral-500 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#9ca3af]">
              No rate changes available yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rateMovers.map(({ offer, change }) => {
                const up = change >= 0;
                return (
                  <div
                    key={offer.id}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 transition hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#101314]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <CoinIcon
                          symbol={offer.coin}
                          src={offer.coinIcon}
                          className="h-9 w-9 rounded-full object-cover"
                          fallbackClassName="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600/10 text-[11px] font-bold text-emerald-700 dark:bg-[#22c55e]/15 dark:text-[#22c55e]"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-[14px] font-semibold text-neutral-950 dark:text-white">
                            {offer.coin}
                          </div>
                          <div className="truncate text-[11px] text-neutral-500 dark:text-[#7c848d]">
                            {offer.platform} · {offer.chain}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`${plexMono.className} inline-flex shrink-0 items-center rounded-md border px-2 py-1 text-[11px] font-semibold ${
                          up
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#22c55e]"
                            : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300"
                        }`}
                      >
                        {formatSignedPercent(change)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 text-[12px]">
                      <span
                        className={`${plexMono.className} font-semibold text-neutral-950 dark:text-white`}
                      >
                        {offer.apy.toFixed(2)}% APY
                      </span>
                      <span
                        className={`${plexMono.className} inline-flex h-6 w-6 items-center justify-center rounded border text-[11px] font-semibold ${GRADE_STYLES[offer.grade]}`}
                      >
                        {offer.grade}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ============ More Tools Grid ============ */}
        <section className="mt-12">
          <h2
            className={`${instrumentSerif.className} text-[28px] text-neutral-950 dark:text-white`}
          >
            More tools
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Banks",
                desc: "Deposits by country and currency",
                cta: "Compare deposits →",
                href: "/rates/earn",
              },
              {
                title: "Crypto cards",
                desc: "Cashback, fees and limits.",
                cta: "Find a card →",
                href: "/rates/earn",
              },
              {
                title: "Portfolio",
                desc: "Your positions and their returns.",
                cta: "Open portfolio →",
                href: "/rates/earn",
              },
              {
                title: "Research",
                desc: "Rate history and coin guides.",
                cta: "Read the research →",
                href: "/rates/earn",
              },
            ].map((tool) => (
              <div
                key={tool.title}
                className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 transition hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <div>
                  <h3 className="text-[15px] font-semibold text-neutral-950 dark:text-white">
                    {tool.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                    {tool.desc}
                  </p>
                </div>
                <Link
                  href={tool.href}
                  className="mt-5 inline-flex items-center text-[12px] font-medium text-emerald-600 transition hover:text-emerald-500 dark:text-[#22c55e]"
                >
                  {tool.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ============ Built to be checked, not believed ============ */}
        <section id="how-we-check" className="mt-16">
          <p
            className={`${plexMono.className} text-[10.5px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Why believe a rate site
          </p>
          <h2
            className={`${instrumentSerif.className} mt-2 text-[36px] leading-[1.1] tracking-tight text-neutral-950 dark:text-white sm:text-[42px]`}
          >
            Built to be checked, not believed
          </h2>

          <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left features */}
            <div className="space-y-6 lg:col-span-7">
              <div className="flex items-start gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#22c55e]">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[14.5px] font-semibold text-neutral-950 dark:text-white">
                    Dated observations
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                    We pull live on-chain yields directly from DeFiLlama. When a
                    quote cannot be confirmed, it is filtered out rather than
                    guessed.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#22c55e]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[14.5px] font-semibold text-neutral-950 dark:text-white">
                    Grades you can re-derive
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                    A–F comes from transparent checks — TVL liquidity,
                    single-asset exposure, impermanent loss risk, and APY
                    sustainability. Platforms can&apos;t pay to change it.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#22c55e]">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[14.5px] font-semibold text-neutral-950 dark:text-white">
                    Base rates only
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                    Limits, deposit caps, and lock periods can change the rate
                    that applies to you. Always check the underlying pool terms.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Lighthouse Image */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-[#090b0b] dark:border-white/[0.08]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/lighthouse.png"
                  alt="Lighthouse representing transparent verification"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* ============ How we evaluate platform risk Accordion ============ */}
          <div className="mt-10 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50/70 dark:border-white/[0.08] dark:bg-[#101314]">
            <button
              onClick={() => setShowRiskDetails((v) => !v)}
              className="flex w-full items-center justify-between px-5 py-4 text-left"
            >
              <div className="flex items-center gap-3">
                <Shield className="h-4 w-4 text-neutral-500 dark:text-[#8b929a]" />
                <div>
                  <div className="text-[14px] font-semibold text-neutral-950 dark:text-white">
                    How we evaluate platform risk
                  </div>
                  <div className="text-[12px] text-neutral-500 dark:text-[#8b929a]">
                    Four live checks, one transparent grade — tap to see how
                  </div>
                </div>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-neutral-200 text-neutral-500 dark:border-white/[0.1] dark:text-[#9ca3af]">
                {showRiskDetails ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </span>
            </button>

            {showRiskDetails && (
              <div className="border-t border-neutral-200 px-5 py-4 text-[13px] leading-relaxed text-neutral-600 dark:border-white/[0.08] dark:text-[#9ca3af]">
                <ul className="list-disc space-y-1.5 pl-5">
                  <li>
                    <strong className="text-neutral-900 dark:text-white">
                      Liquidity (TVL):
                    </strong>{" "}
                    Pools with over $100M TVL earn +2 points; over $20M earn +1
                    point.
                  </li>
                  <li>
                    <strong className="text-neutral-900 dark:text-white">
                      Exposure:
                    </strong>{" "}
                    Single-asset pools (no LP pairing) earn +1 point.
                  </li>
                  <li>
                    <strong className="text-neutral-900 dark:text-white">
                      Impermanent Loss:
                    </strong>{" "}
                    Pools marked no IL risk earn +1 point.
                  </li>
                  <li>
                    <strong className="text-neutral-900 dark:text-white">
                      Sustainability:
                    </strong>{" "}
                    APYs at or below 25% earn +1 point to penalize extreme
                    short-term reward spikes.
                  </li>
                </ul>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}