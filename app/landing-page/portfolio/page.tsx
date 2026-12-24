"use client";

import React, { useEffect, useMemo, useState } from "react";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { KeyRound, Loader2, PencilLine, Wallet, X } from "lucide-react";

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

type EntryTab = "manual" | "exchange" | "wallet";
type RiskProfile = "capital-first" | "balanced" | "max-yield";
type Grade = "A" | "B" | "C" | "D" | "F";

interface Holding {
  id: string;
  symbol: string;
  amount: number;
}

interface LlamaPool {
  pool: string;
  chain: string;
  project: string;
  symbol: string;
  tvlUsd: number;
  apy: number | null;
  exposure: string;
  ilRisk: string;
}

interface MatchedOffer {
  platform: string;
  chain: string;
  apy: number;
  grade: Grade;
}

const SUPPORTED_COINS: { symbol: string; name: string; coingeckoId: string }[] = [
  { symbol: "ETH", name: "Ethereum", coingeckoId: "ethereum" },
  { symbol: "BTC", name: "Bitcoin", coingeckoId: "bitcoin" },
  { symbol: "XRP", name: "XRP", coingeckoId: "ripple" },
  { symbol: "SOL", name: "Solana", coingeckoId: "solana" },
  { symbol: "USDC", name: "USD Coin", coingeckoId: "usd-coin" },
  { symbol: "USDT", name: "Tether", coingeckoId: "tether" },
  { symbol: "DAI", name: "Dai", coingeckoId: "dai" },
];

const COUNTRIES = [
  "Any country",
  "United States",
  "United Kingdom",
  "European Union",
  "Nigeria",
  "Canada",
  "Singapore",
  "Australia",
  "Japan",
];

const GRADE_RANK: Record<Grade, number> = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  F: 1,
};

const GRADE_STYLES: Record<Grade, string> = {
  A: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/40 dark:bg-[#22c55e]/10 dark:text-[#22c55e]",
  B: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-300",
  C: "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:border-orange-400/40 dark:bg-orange-400/10 dark:text-orange-300",
  D: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:border-rose-400/40 dark:bg-rose-400/10 dark:text-rose-300",
  F: "border-red-500/40 bg-red-500/10 text-red-600 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-400",
};

const STORAGE_KEY = "xrp_yield_portfolio_holdings";

function deriveGrade(pool: LlamaPool): Grade {
  let score = 0;
  if (pool.tvlUsd >= 100_000_000) score += 2;
  else if (pool.tvlUsd >= 20_000_000) score += 1;

  if (pool.exposure === "single") score += 1;
  if (pool.ilRisk === "no") score += 1;
  if ((pool.apy ?? 0) <= 20) score += 1;

  if (score >= 5) return "A";
  if (score === 4) return "B";
  if (score === 3) return "C";
  if (score === 2) return "D";
  return "F";
}

function formatPlatformName(project: string) {
  return project
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function formatUsd(val: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(val);
}

export default function PortfolioPage() {
  const [activeTab, setActiveTab] = useState<EntryTab>("manual");
  const [country, setCountry] = useState("Any country");
  const [profile, setProfile] = useState<RiskProfile>("balanced");

  // Form inputs
  const [selectedCoin, setSelectedCoin] = useState("");
  const [amountInput, setAmountInput] = useState("");

  // Holdings persisted in localStorage
  const [holdings, setHoldings] = useState<Holding[]>([]);

  // Live market data
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [pools, setPools] = useState<LlamaPool[]>([]);
  const [loadingMarket, setLoadingMarket] = useState(true);

  // Load saved holdings
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setHoldings(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Save holdings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(holdings));
    } catch {
      // ignore
    }
  }, [holdings]);

  // Fetch live prices from CoinGecko + live pools from DeFiLlama
  useEffect(() => {
    let cancelled = false;
    async function loadMarketData() {
      try {
        setLoadingMarket(true);
        const ids = SUPPORTED_COINS.map((c) => c.coingeckoId).join(",");
        const [priceRes, poolRes] = await Promise.all([
          fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`
          ),
          fetch("https://yields.llama.fi/pools"),
        ]);

        if (!cancelled && priceRes.ok) {
          const priceJson = await priceRes.json();
          const map: Record<string, number> = {};
          SUPPORTED_COINS.forEach((c) => {
            if (priceJson[c.coingeckoId]?.usd) {
              map[c.symbol] = priceJson[c.coingeckoId].usd;
            }
          });
          setPrices(map);
        }

        if (!cancelled && poolRes.ok) {
          const poolJson = await poolRes.json();
          const raw: LlamaPool[] = poolJson?.data ?? [];
          setPools(
            raw.filter(
              (p) =>
                p.apy !== null &&
                p.apy > 0 &&
                p.apy < 150 &&
                p.tvlUsd >= 1_000_000 &&
                p.exposure === "single"
            )
          );
        }
      } catch {
        // leave empty on network failure
      } finally {
        if (!cancelled) setLoadingMarket(false);
      }
    }

    loadMarketData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddHolding = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountInput);
    if (!selectedCoin || Number.isNaN(numericAmount) || numericAmount <= 0) {
      return;
    }

    setHoldings((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        symbol: selectedCoin,
        amount: numericAmount,
      },
    ]);
    setSelectedCoin("");
    setAmountInput("");
  };

  const handleRemoveHolding = (id: string) => {
    setHoldings((prev) => prev.filter((h) => h.id !== id));
  };

  // Match each holding to its best Grade-A/highest-grade offer & highest APY offer
  const holdingBreakdowns = useMemo(() => {
    return holdings.map((h) => {
      const unitPrice = prices[h.symbol] ?? 0;
      const valueUsd = h.amount * unitPrice;

      const matched: MatchedOffer[] = pools
        .filter((p) => p.symbol.toUpperCase().includes(h.symbol.toUpperCase()))
        .map((p) => ({
          platform: formatPlatformName(p.project),
          chain: p.chain,
          apy: Number(p.apy!.toFixed(2)),
          grade: deriveGrade(p),
        }));

      const bestByGrade = [...matched].sort((a, b) => {
        if (GRADE_RANK[b.grade] !== GRADE_RANK[a.grade]) {
          return GRADE_RANK[b.grade] - GRADE_RANK[a.grade];
        }
        return b.apy - a.apy;
      })[0];

      const bestByYield = [...matched].sort((a, b) => b.apy - a.apy)[0];

      const safeYieldUsd = bestByGrade
        ? valueUsd * (bestByGrade.apy / 100)
        : 0;
      const topYieldUsd = bestByYield ? valueUsd * (bestByYield.apy / 100) : 0;

      const safeYieldCoin = bestByGrade ? h.amount * (bestByGrade.apy / 100) : 0;
      const topYieldCoin = bestByYield ? h.amount * (bestByYield.apy / 100) : 0;

      return {
        holding: h,
        valueUsd,
        bestByGrade,
        bestByYield,
        safeYieldUsd,
        topYieldUsd,
        safeYieldCoin,
        topYieldCoin,
      };
    });
  }, [holdings, prices, pools]);

  const totals = useMemo(() => {
    return holdingBreakdowns.reduce(
      (acc, item) => ({
        portfolioValue: acc.portfolioValue + item.valueUsd,
        safeYield: acc.safeYield + item.safeYieldUsd,
        topYield: acc.topYield + item.topYieldUsd,
      }),
      { portfolioValue: 0, safeYield: 0, topYield: 0 }
    );
  }, [holdingBreakdowns]);

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Header ============ */}
        <section className="max-w-xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>Portfolio</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[46px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[54px]`}
          >
            My{" "}
            <span className="italic text-emerald-600 dark:text-[#22c55e]">
              portfolio
            </span>
          </h1>

          <p className="mt-3 text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Compare Earn offers for the coins you hold. Manual entries stay in
            this browser.
          </p>
        </section>

        {/* ============ Entry Mode Tabs ============ */}
        <div className="mt-7 inline-flex flex-wrap items-center gap-1 rounded-xl border border-neutral-200 bg-neutral-50 p-1 dark:border-white/[0.08] dark:bg-[#101314]">
          <button
            type="button"
            onClick={() => setActiveTab("manual")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] font-medium transition ${
              activeTab === "manual"
                ? "bg-emerald-600 text-white dark:bg-[#22c55e] dark:text-[#090b0b]"
                : "text-neutral-600 hover:text-neutral-950 dark:text-[#9ca3af] dark:hover:text-white"
            }`}
          >
            <PencilLine className="h-3.5 w-3.5" />
            Enter manually
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("exchange")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] font-medium transition ${
              activeTab === "exchange"
                ? "bg-emerald-600 text-white dark:bg-[#22c55e] dark:text-[#090b0b]"
                : "text-neutral-600 hover:text-neutral-950 dark:text-[#9ca3af] dark:hover:text-white"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            Connect exchange
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("wallet")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] font-medium transition ${
              activeTab === "wallet"
                ? "bg-emerald-600 text-white dark:bg-[#22c55e] dark:text-[#090b0b]"
                : "text-neutral-600 hover:text-neutral-950 dark:text-[#9ca3af] dark:hover:text-white"
            }`}
          >
            <Wallet className="h-3.5 w-3.5" />
            Add wallet
          </button>
        </div>

        {/* ============ Country Selector ============ */}
        <div className="mt-6 max-w-xs">
          <label
            htmlFor="country-select"
            className="mb-1.5 block text-[12px] font-medium text-neutral-700 dark:text-[#d1d5db]"
          >
            Country of residence
          </label>
          <select
            id="country-select"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-[13px] font-medium text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#101314] dark:text-white"
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* ============ Add Coin Form (Manual) ============ */}
        {activeTab === "manual" ? (
          <form
            onSubmit={handleAddHolding}
            className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]"
          >
            <label
              htmlFor="coin-select"
              className="mb-1.5 block text-[11.5px] font-medium text-neutral-500 dark:text-[#8b929a]"
            >
              Coin
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                id="coin-select"
                value={selectedCoin}
                onChange={(e) => setSelectedCoin(e.target.value)}
                className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white"
              >
                <option value="">Select coin</option>
                {SUPPORTED_COINS.map((c) => (
                  <option key={c.symbol} value={c.symbol}>
                    {c.symbol} — {c.name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                step="any"
                min="0"
                placeholder="Amount"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className={`${plexMono.className} w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white sm:w-40`}
              />

              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-emerald-500 dark:bg-[#22c55e] dark:text-[#090b0b] dark:hover:bg-[#4ade80]"
              >
                Add
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-6 text-center text-[13px] text-neutral-600 dark:border-white/[0.12] dark:bg-[#101314] dark:text-[#9ca3af]">
            {activeTab === "exchange"
              ? "Read-only exchange API syncing is coming soon. Use Enter manually to compare live yields right now."
              : "Wallet address tracking is coming soon. Use Enter manually to compare live yields right now."}
          </div>
        )}

        {/* ============ Portfolio Value Summary Card ============ */}
        <section className="mt-5 rounded-xl border border-emerald-600/35 bg-emerald-500/[0.04] p-5 dark:border-[#22c55e]/35 dark:bg-[#0f1913]">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <div
                className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.08em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Portfolio value
              </div>
              <div
                className={`${plexMono.className} mt-1.5 text-[28px] font-semibold leading-none text-neutral-950 dark:text-white`}
              >
                {loadingMarket && holdings.length > 0 ? (
                  <Loader2 className="h-5 w-5 animate-spin text-emerald-600 dark:text-[#22c55e]" />
                ) : (
                  formatUsd(totals.portfolioValue)
                )}
              </div>
            </div>

            <div>
              <div
                className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.08em] text-neutral-500 dark:text-[#8b929a]`}
              >
                At the highest available venue grades
              </div>
              <div
                className={`${plexMono.className} mt-1.5 text-[28px] font-semibold leading-none text-emerald-600 dark:text-[#22c55e]`}
              >
                +{formatUsd(totals.safeYield)}/yr
              </div>
            </div>

            <div>
              <div
                className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.08em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Up to, at top rates
              </div>
              <div
                className={`${plexMono.className} mt-1.5 text-[28px] font-semibold leading-none text-emerald-600 dark:text-[#22c55e]`}
              >
                +{formatUsd(totals.topYield)}/yr
              </div>
            </div>
          </div>

          <p className="mt-4 text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
            First 365 days at today&apos;s live rates and prices. Fixed deposits
            earn for one term only. After maturity, the balance is assumed to
            sit idle.
          </p>
        </section>

        {/* ============ Your Profile Segmented Control ============ */}
        <section className="mt-6">
          <div
            className={`${plexMono.className} mb-2 text-[10px] font-medium uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Your profile
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "capital-first", label: "Capital-first" },
                { id: "balanced", label: "Balanced" },
                { id: "max-yield", label: "Max yield" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setProfile(opt.id)}
                className={`rounded-lg border py-2.5 text-[12.5px] font-medium transition ${
                  profile === opt.id
                    ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                    : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#d1d5db]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-neutral-500 dark:text-[#7c848d]">
            The first comparison ranks by venue grade, then by estimated yield.
            The second ranks by estimated yield. A venue grade does not cover
            token risk or guarantee repayment.
          </p>
        </section>

        {/* ============ Holdings List ============ */}
        <section className="mt-6 space-y-4">
          {holdingBreakdowns.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/40 px-6 py-10 text-center text-[13px] text-neutral-500 dark:border-white/[0.1] dark:bg-[#101314]/60 dark:text-[#8b929a]">
              No coins added yet. Select a coin and amount above to compare live
              Earn rates.
            </div>
          ) : (
            holdingBreakdowns.map(
              ({
                holding,
                valueUsd,
                bestByGrade,
                bestByYield,
                safeYieldCoin,
                topYieldCoin,
              }) => (
                <article
                  key={holding.id}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-baseline gap-2.5">
                        <h2
                          className={`${plexMono.className} text-[16px] font-semibold text-neutral-950 dark:text-white`}
                        >
                          {holding.amount} {holding.symbol}
                        </h2>
                        {valueUsd > 0 && (
                          <span
                            className={`${plexMono.className} text-[12px] text-neutral-500 dark:text-[#8b929a]`}
                          >
                            {formatUsd(valueUsd)}
                          </span>
                        )}
                      </div>
                      <p
                        className={`${plexMono.className} mt-1 text-[10px] uppercase tracking-[0.08em] text-neutral-500 dark:text-[#7c848d]`}
                      >
                        To earn (grow it)
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveHolding(holding.id)}
                      aria-label={`Remove ${holding.symbol}`}
                      className="rounded-md p-1 text-neutral-400 transition hover:bg-neutral-200/70 hover:text-neutral-900 dark:hover:bg-white/[0.08] dark:hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Two comparison cards */}
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* Highest available venue grade */}
                    <div
                      className={`rounded-lg border p-4 ${
                        profile === "capital-first"
                          ? "border-emerald-600/45 bg-emerald-500/[0.05] dark:border-[#22c55e]/45"
                          : "border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#090b0b]"
                      }`}
                    >
                      <div
                        className={`${plexMono.className} text-[9.5px] uppercase tracking-[0.08em] text-neutral-500 dark:text-[#8b929a]`}
                      >
                        Highest available venue grade
                      </div>
                      {bestByGrade ? (
                        <>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
                            <span
                              className={`${plexMono.className} font-semibold text-emerald-600 dark:text-[#22c55e]`}
                            >
                              {bestByGrade.apy.toFixed(2)}% APY
                            </span>
                            <span className="text-neutral-500 dark:text-[#8b929a]">
                              on
                            </span>
                            <span className="font-medium text-neutral-900 dark:text-white">
                              {bestByGrade.platform}
                            </span>
                            <span
                              className={`${plexMono.className} rounded border px-1.5 py-0.5 text-[10px] font-semibold ${GRADE_STYLES[bestByGrade.grade]}`}
                            >
                              {bestByGrade.grade}
                            </span>
                          </div>
                          <div
                            className={`${plexMono.className} mt-1.5 text-[11.5px] text-neutral-500 dark:text-[#8b929a]`}
                          >
                            +{safeYieldCoin.toFixed(3)} {holding.symbol}/yr
                          </div>
                        </>
                      ) : (
                        <div className="mt-2 text-[12px] text-neutral-500 dark:text-[#7c848d]">
                          No single-asset pool matched live.
                        </div>
                      )}
                    </div>

                    {/* Highest rate */}
                    <div
                      className={`rounded-lg border p-4 ${
                        profile === "max-yield"
                          ? "border-emerald-600/45 bg-emerald-500/[0.05] dark:border-[#22c55e]/45"
                          : "border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#090b0b]"
                      }`}
                    >
                      <div
                        className={`${plexMono.className} text-[9.5px] uppercase tracking-[0.08em] text-neutral-500 dark:text-[#8b929a]`}
                      >
                        Highest
                      </div>
                      {bestByYield ? (
                        <>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
                            <span
                              className={`${plexMono.className} font-semibold text-emerald-600 dark:text-[#22c55e]`}
                            >
                              {bestByYield.apy.toFixed(2)}% APY
                            </span>
                            <span className="text-neutral-500 dark:text-[#8b929a]">
                              on
                            </span>
                            <span className="font-medium text-neutral-900 dark:text-white">
                              {bestByYield.platform}
                            </span>
                            <span
                              className={`${plexMono.className} rounded border px-1.5 py-0.5 text-[10px] font-semibold ${GRADE_STYLES[bestByYield.grade]}`}
                            >
                              {bestByYield.grade}
                            </span>
                          </div>
                          <div
                            className={`${plexMono.className} mt-1.5 text-[11.5px] text-neutral-500 dark:text-[#8b929a]`}
                          >
                            +{topYieldCoin.toFixed(3)} {holding.symbol} · 365
                            days
                          </div>
                        </>
                      ) : (
                        <div className="mt-2 text-[12px] text-neutral-500 dark:text-[#7c848d]">
                          No live rate available.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Borrowing note */}
                  <div className="mt-4 border-t border-neutral-200/80 pt-3 dark:border-white/[0.06]">
                    <div
                      className={`${plexMono.className} text-[9.5px] uppercase tracking-[0.08em] text-neutral-500 dark:text-[#7c848d]`}
                    >
                      Listed borrowing rates by basis
                    </div>
                    <p className="mt-1 text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
                      Networks, collateral and fees affect the actual cost. APR
                      and APY are shown separately.
                    </p>
                  </div>
                </article>
              )
            )
          )}
        </section>

        {/* ============ Disclaimer Box ============ */}
        <div className="mt-8 rounded-xl border border-neutral-200 bg-neutral-50/70 px-5 py-4 text-[12px] leading-relaxed text-neutral-500 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#8b929a]">
          Higher rate almost always means higher risk — we grade every platform
          A–F so you can choose with eyes open. Not financial advice.
        </div>
      </div>
    </main>
  );
}