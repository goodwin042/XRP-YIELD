"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { ChevronDown, ChevronRight, Loader2 } from "lucide-react";
import {
  domainFromUrl,
  estimateInterest,
  fetchYieldscopeRates,
  flattenOffers,
  formatObservedDate,
  platformBadgeColor,
  type YieldscopeOffer,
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

interface AssetOption {
  symbol: string;
  name: string;
  badgeColor: string;
}

interface YieldOffer {
  id: string;
  platform: string;
  slug: string;
  domain: string;
  badgeColor: string;
  rate: number;
  basis: "APR" | "APY";
  termLabel: string;
  catalogDate: string;
  hourlyNote?: string;
  tierNote?: string;
  payoutNote?: string;
  withdrawalTerms: string;
  isHighlighted?: boolean;
}

const ASSETS: AssetOption[] = [
  { symbol: "USDC", name: "USD Coin", badgeColor: "#2775ca" },
  { symbol: "USDT", name: "Tether", badgeColor: "#26a17b" },
  { symbol: "XRP", name: "XRP", badgeColor: "#0ea5e9" },
  { symbol: "BTC", name: "Bitcoin", badgeColor: "#f59e0b" },
  { symbol: "ETH", name: "Ethereum", badgeColor: "#6366f1" },
  { symbol: "SOL", name: "Solana", badgeColor: "#10b981" },
];

const PERIODS = [
  { id: "30", label: "1 mo · 30 days", days: 30 },
  { id: "90", label: "3 mo · 90 days", days: 90 },
  { id: "180", label: "6 mo · 180 days", days: 180 },
  { id: "365", label: "1yr · 365 days", days: 365 },
] as const;

const BASE_OFFERS: YieldOffer[] = [
  {
    id: "lune-fi",
    platform: "Lune.fi",
    slug: "lune-fi",
    domain: "lune.fi",
    badgeColor: "#10b981",
    rate: 29.06,
    basis: "APR",
    termLabel: "TERM · 360 DAYS",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Locked until 360-day maturity; early exit forfeits accrued bonus.",
    isHighlighted: true,
  },
  {
    id: "coindepo",
    platform: "CoinDepo",
    slug: "coindepo",
    domain: "coindepo.com",
    badgeColor: "#2563eb",
    rate: 15.0,
    basis: "APR",
    termLabel: "Flexible / Compound",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Interest accrues daily; flexible accounts can be withdrawn anytime.",
  },
  {
    id: "bybit-earn",
    platform: "Bybit Earn",
    slug: "bybit",
    domain: "bybit.com",
    badgeColor: "#f59e0b",
    rate: 7.33,
    basis: "APR",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Redeemable on demand subject to exchange liquidity queues.",
  },
  {
    id: "litank",
    platform: "Litank",
    slug: "litank",
    domain: "litank.io",
    badgeColor: "#eab308",
    rate: 5.86,
    basis: "APR",
    termLabel: "Tiered Flexible",
    catalogDate: "Dec 24, 2026",
    tierNote: "Up to 200 units: 12.50% APR · Remaining balance: 5.30% APR",
    withdrawalTerms: "Tiered bonus applies only to the initial cap; withdrawals are open.",
  },
  {
    id: "earnpark",
    platform: "EarnPark",
    slug: "earnpark",
    domain: "earnpark.com",
    badgeColor: "#22c55e",
    rate: 5.0,
    basis: "APY",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Withdraw anytime; check strategy lock notes on fixed vaults.",
  },
  {
    id: "ledn",
    platform: "Ledn",
    slug: "ledn",
    domain: "ledn.io",
    badgeColor: "#3b82f6",
    rate: 5.0,
    basis: "APY",
    termLabel: "Tiered Flexible",
    catalogDate: "Dec 23, 2026",
    tierNote: "Up to 100,000 USDC: 5.00% APY · Remaining balance: 0.00% APY",
    withdrawalTerms: "Monthly redemption windows; verify regional eligibility.",
  },
  {
    id: "bitget-earn",
    platform: "Bitget Earn",
    slug: "bitget",
    domain: "bitget.com",
    badgeColor: "#14b8a6",
    rate: 4.66,
    basis: "APY",
    termLabel: "Tiered Flexible",
    catalogDate: "Dec 24, 2026",
    tierNote: "Up to 300 USDC: 8.00% APY · Remaining balance: 3.75% APY",
    withdrawalTerms: "Instant redemption on most savings pools up to daily limits.",
  },
  {
    id: "nebeus",
    platform: "Nebeus",
    slug: "nebeus",
    domain: "nebeus.com",
    badgeColor: "#16a34a",
    rate: 4.0,
    basis: "APY",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Flexible withdrawal with no lockup fee on standard accounts.",
  },
  {
    id: "bitunix",
    platform: "Bitunix",
    slug: "bitunix",
    domain: "bitunix.com",
    badgeColor: "#84cc16",
    rate: 4.12,
    basis: "APR",
    termLabel: "Hourly Estimate",
    catalogDate: "Dec 24, 2026",
    payoutNote:
      "Bitunix releases 40% of interest hourly. The reserve receives 10%. Estimates count full earning hours, starting the next hour.",
    tierNote: "Up to 200 USDC: 10.00% APR · Remaining balance: 2.80% APR",
    withdrawalTerms: "Hourly settlement; principal redeemable anytime.",
  },
  {
    id: "poloniex",
    platform: "Poloniex",
    slug: "poloniex",
    domain: "poloniex.com",
    badgeColor: "#0d9488",
    rate: 3.0,
    basis: "APY",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Withdraw anytime to spot balance.",
  },
  {
    id: "bitrue",
    platform: "Bitrue",
    slug: "bitrue",
    domain: "bitrue.com",
    badgeColor: "#0284c7",
    rate: 3.0,
    basis: "APR",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Power Piggy flexible terms; lock terms apply to fixed locks.",
  },
  {
    id: "toobit",
    platform: "Toobit",
    slug: "toobit",
    domain: "toobit.com",
    badgeColor: "#3b82f6",
    rate: 2.38,
    basis: "APY",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Withdraw anytime subject to platform review.",
  },
  {
    id: "whitebit",
    platform: "WhiteBIT",
    slug: "whitebit",
    domain: "whitebit.com",
    badgeColor: "#1d4ed8",
    rate: 2.06,
    basis: "APY",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Flexible plans can be closed without lock penalties.",
  },
  {
    id: "binance-earn",
    platform: "Binance Earn",
    slug: "binance",
    domain: "binance.com",
    badgeColor: "#eab308",
    rate: 1.98,
    basis: "APR",
    termLabel: "Simple Earn",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Instant redemption up to daily quota; remaining next day.",
  },
  {
    id: "coinw",
    platform: "CoinW",
    slug: "coinw",
    domain: "coinw.com",
    badgeColor: "#6366f1",
    rate: 1.78,
    basis: "APY",
    termLabel: "Tiered Flexible",
    catalogDate: "Dec 24, 2026",
    tierNote: "Up to 500 USDC: 3.00% APY · Remaining balance: 0.50% APY",
    withdrawalTerms: "Flexible redemption with standard exchange limits.",
  },
  {
    id: "mexc-earn",
    platform: "MEXC Earn",
    slug: "mexc",
    domain: "mexc.com",
    badgeColor: "#0ea5e9",
    rate: 1.0,
    basis: "APY",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Redeemable anytime.",
  },
  {
    id: "backpack",
    platform: "Backpack Exchange",
    slug: "backpack",
    domain: "backpack.exchange",
    badgeColor: "#111827",
    rate: 0.67,
    basis: "APY",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Flexible lending pool withdrawal.",
  },
  {
    id: "bingx-earn",
    platform: "BingX Earn",
    slug: "bingx",
    domain: "bingx.com",
    badgeColor: "#2563eb",
    rate: 0.6,
    basis: "APY",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Flexible redemption available.",
  },
  {
    id: "gate-earn",
    platform: "Gate.io Earn",
    slug: "gate",
    domain: "gate.io",
    badgeColor: "#1d4ed8",
    rate: 0.6,
    basis: "APR",
    termLabel: "Hourly estimate",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Hourly settlement; withdraw anytime.",
  },
  {
    id: "kucoin",
    platform: "KuCoin",
    slug: "kucoin",
    domain: "kucoin.com",
    badgeColor: "#10b981",
    rate: 0.26,
    basis: "APR",
    termLabel: "Flexible",
    catalogDate: "Dec 24, 2026",
    withdrawalTerms: "Fast redemption on flexible savings.",
  },
];

function AssetIcon({ symbol, color }: { symbol: string; color: string }) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  if (stage === 2) {
    return (
      <span
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
        style={{ backgroundColor: color }}
      >
        {symbol.slice(0, 2)}
      </span>
    );
  }
  const src =
    stage === 0
      ? `/COIN_LOGOS/${symbol.toLowerCase()}.png`
      : `/WALLET_LOGOS/${symbol.toUpperCase()}-1024.png`;

  return (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-white dark:border-white/[0.12] dark:bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={symbol}
        className="h-full w-full object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
}

function PlatformIcon({ offer }: { offer: YieldOffer }) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  if (stage === 2) {
    return (
      <span
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white"
        style={{ backgroundColor: offer.badgeColor }}
      >
        {offer.platform.slice(0, 1).toUpperCase()}
      </span>
    );
  }
  const src =
    stage === 0
      ? `/PLATFORM_LOGOS/${offer.slug}.png`
      : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(offer.domain)}&sz=128`;

  return (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md border border-neutral-200 bg-white dark:border-white/[0.12] dark:bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={offer.platform}
        className="h-3.5 w-3.5 object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
}

function toYieldOffer(offer: YieldscopeOffer, index: number): YieldOffer {
  const typeLabel = offer.type
    ? offer.type.charAt(0).toUpperCase() + offer.type.slice(1)
    : "Earn";
  const termLabel = [
    typeLabel,
    offer.lockDays > 0 ? `${offer.lockDays}d lock` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const payoutNote = [
    offer.rateIsMaximum ? "Published ceiling; actual rate may be lower." : null,
    offer.rewardProgram ? `Reward program: ${offer.rewardProgram}` : null,
    offer.subscriptionRequired ? "Subscription may be required." : null,
    offer.confirmedCountries.length > 0
      ? `Confirmed in ${offer.confirmedCountries.join(", ")}.`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    id: offer.id,
    platform: offer.platformName,
    slug: offer.platformSlug,
    domain: domainFromUrl(offer.platformUrl) ?? `${offer.platformSlug}.com`,
    badgeColor: platformBadgeColor(offer.platformSlug),
    rate: Number(offer.ratePercent.toPrecision(4)),
    basis: offer.rateBasis === "apr" ? "APR" : "APY",
    termLabel: termLabel || "Earn",
    catalogDate: formatObservedDate(
      offer.observedOn ?? offer.platformLastUpdated
    ),
    payoutNote: payoutNote || undefined,
    withdrawalTerms:
      offer.lockDays > 0
        ? `Locked for ${offer.lockDays} days; verify early-exit terms before depositing.`
        : "Flexible terms; verify withdrawal limits before depositing.",
    isHighlighted: index === 0,
  };
}

export default function YieldCalculatorPage() {
  const [selectedSymbol, setSelectedSymbol] = useState("USDC");
  const [amountInput, setAmountInput] = useState("1000");
  const [days, setDays] = useState<number>(365);
  const [expandedTerms, setExpandedTerms] = useState<Record<string, boolean>>({});
  const [historyOpen, setHistoryOpen] = useState(false);

  const [ratesPayload, setRatesPayload] =
    useState<YieldscopePayload | null>(null);
  const [loadingRates, setLoadingRates] = useState(true);
  const [ratesError, setRatesError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchYieldscopeRates()
      .then((payload) => {
        if (!cancelled) setRatesPayload(payload);
      })
      .catch((err) => {
        if (!cancelled) {
          setRatesError(
            err instanceof Error ? err.message : "Failed to load rates"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingRates(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeAsset =
    ASSETS.find((a) => a.symbol === selectedSymbol) ?? ASSETS[0];

  const amount = useMemo(() => {
    const n = Number(amountInput);
    return Number.isNaN(n) || n < 0 ? 0 : n;
  }, [amountInput]);

  const offers = useMemo(() => {
    const live = flattenOffers(ratesPayload, selectedSymbol)
      .filter((offer) => offer.lockDays === 0 || offer.lockDays <= days)
      .slice(0, 15)
      .map((offer, index) => toYieldOffer(offer, index));
    if (live.length > 0) return live;
    if (!ratesPayload && !loadingRates && selectedSymbol === "USDC") {
      return BASE_OFFERS;
    }
    return [];
  }, [ratesPayload, selectedSymbol, days, loadingRates]);

  const topOffer = offers[0];

  const computedRows = useMemo(() => {
    return offers.map((o) => {
      const interest = estimateInterest(amount, o.rate, o.basis, days);
      const total = amount + interest;
      return { ...o, interest, total };
    });
  }, [offers, amount, days]);

  const tierAmounts = [100, 1000, 10000];

  const toggleTerms = (id: string) => {
    setExpandedTerms((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 md:pt-12">
        {/* ============ Header ============ */}
        <section>
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>30, 90, 180 or 365 days</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[42px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[50px]`}
          >
            {selectedSymbol} yield calculator
          </h1>

          <p className="mt-2 text-[14px] text-neutral-600 dark:text-[#9ca3af]">
            Choose an amount and a term. Interest and totals are in{" "}
            {selectedSymbol}.
          </p>

          <div className="mt-2">
            <Link
              href="/landing-page/earn"
              className="text-[12.5px] font-medium text-emerald-600 transition hover:underline dark:text-[#22c55e]"
            >
              {selectedSymbol} rates by platform →
            </Link>
          </div>

          {/* Pick Asset Card */}
          <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]">
            <div
              className={`${plexMono.className} mb-2 text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
            >
              Pick asset
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <AssetIcon
                  symbol={activeAsset.symbol}
                  color={activeAsset.badgeColor}
                />
                <span className="text-[13.5px] font-semibold text-neutral-950 dark:text-white">
                  {activeAsset.symbol}
                </span>
                <span className="text-[12.5px] text-neutral-500 dark:text-[#8b929a]">
                  {activeAsset.name}
                </span>
              </div>

              <select
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                aria-label="Pick asset"
                className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] font-medium text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white sm:w-52"
              >
                {ASSETS.map((a) => (
                  <option key={a.symbol} value={a.symbol}>
                    {a.symbol} — {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* ============ Main Calculator Container ============ */}
        <section className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314] sm:p-5">
          <h2 className="text-[17px] font-semibold text-neutral-950 dark:text-white">
            How much will you earn?
          </h2>

          {/* Amount + Period Controls */}
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label
                htmlFor="calc-amount"
                className={`${plexMono.className} mb-1.5 block text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Amount
              </label>
              <div className="flex items-center rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-white/[0.12] dark:bg-[#090b0b]">
                <input
                  id="calc-amount"
                  type="number"
                  min="0"
                  step="any"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className={`${plexMono.className} w-full bg-transparent text-[14px] font-semibold text-neutral-950 outline-none dark:text-white`}
                />
                <span
                  className={`${plexMono.className} ml-2 text-[11px] text-neutral-500 dark:text-[#8b929a]`}
                >
                  {selectedSymbol}
                </span>
              </div>
            </div>

            <div className="md:col-span-7">
              <div
                className={`${plexMono.className} mb-1.5 text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Period
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {PERIODS.map((p) => {
                  const active = days === p.days;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setDays(p.days)}
                      className={`rounded-lg border px-2 py-2 text-[11.5px] font-medium transition ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                          : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#d1d5db]"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Banner */}
          <div className="mt-4 rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-center dark:border-white/[0.08] dark:bg-[#090b0b]">
            <span
              className={`${plexMono.className} text-[12px] font-medium text-neutral-800 dark:text-[#e5e7eb]`}
            >
              Estimated earnings · {amount.toLocaleString()} {selectedSymbol} ·{" "}
              {days} days
            </span>
          </div>

          {/* Offers Table */}
          <div className="mt-3 overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#090b0b]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left">
                <thead>
                  <tr
                    className={`${plexMono.className} border-b border-neutral-200 text-[10px] uppercase tracking-[0.08em] text-neutral-500 dark:border-white/[0.08] dark:text-[#8b929a]`}
                  >
                    <th className="px-4 py-2.5 font-medium">Platform</th>
                    <th className="px-4 py-2.5 text-right font-medium">
                      Interest
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-[12.5px] dark:divide-white/[0.06]">
                  {loadingRates ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-10 text-center text-neutral-500 dark:text-[#9ca3af]"
                      >
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-[#22c55e]" />
                          Loading {selectedSymbol} rates...
                        </div>
                      </td>
                    </tr>
                  ) : computedRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-10 text-center text-neutral-500 dark:text-[#9ca3af]"
                      >
                        {ratesError
                          ? `Unable to load ${selectedSymbol} rates right now.`
                          : `No ${selectedSymbol} rates found for this term.`}
                      </td>
                    </tr>
                  ) : (
                    computedRows.map((row) => {
                      const isTermsOpen = !!expandedTerms[row.id];
                      return (
                        <tr
                          key={row.id}
                          className={
                            row.isHighlighted
                              ? "bg-emerald-500/[0.06] dark:bg-[#102418]"
                              : "transition hover:bg-neutral-50 dark:hover:bg-white/[0.02]"
                          }
                        >
                          <td className="px-4 py-3 align-top">
                            <div className="flex flex-wrap items-center gap-2">
                              <PlatformIcon offer={row} />
                              <span className="font-semibold text-neutral-950 dark:text-white">
                                {row.platform}
                              </span>
                              <span
                                className={`${plexMono.className} text-[11.5px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
                              >
                                {row.rate}% {row.basis}
                              </span>
                              <span
                                className={`${plexMono.className} rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[9.5px] text-emerald-700 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#22c55e]`}
                              >
                                {row.termLabel}
                              </span>
                            </div>

                            <div className="mt-1 text-[10.5px] text-neutral-500 dark:text-[#7c848d]">
                              Catalog · {row.catalogDate}
                            </div>

                            {row.payoutNote && (
                              <p className="mt-1 max-w-xl text-[10.5px] leading-relaxed text-neutral-500 dark:text-[#8b929a]">
                                {row.payoutNote}
                              </p>
                            )}

                            {row.tierNote && (
                              <p className="mt-1 text-[10.5px] text-neutral-500 dark:text-[#8b929a]">
                                Rate for this amount · {row.tierNote}
                              </p>
                            )}

                            <button
                              type="button"
                              onClick={() => toggleTerms(row.id)}
                              className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] text-emerald-600 hover:underline dark:text-[#22c55e]"
                            >
                              {isTermsOpen ? (
                                <ChevronDown className="h-3 w-3" />
                              ) : (
                                <ChevronRight className="h-3 w-3" />
                              )}
                              Withdrawal terms
                            </button>

                            {isTermsOpen && (
                              <p className="mt-1 rounded border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-[10.5px] text-neutral-600 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#9ca3af]">
                                {row.withdrawalTerms}
                              </p>
                            )}
                          </td>

                          <td
                            className={`${plexMono.className} px-4 py-3 text-right align-top font-semibold text-emerald-600 dark:text-[#22c55e]`}
                          >
                            +{row.interest.toFixed(2)}
                          </td>

                          <td
                            className={`${plexMono.className} px-4 py-3 text-right align-top font-semibold text-neutral-950 dark:text-white`}
                          >
                            {row.total.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="border-t border-neutral-200 px-4 py-2.5 text-[10.5px] text-neutral-500 dark:border-white/[0.08] dark:text-[#7c848d]">
              Data by{" "}
              <a
                href="https://yieldscope.io"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-600 hover:underline dark:text-[#22c55e]"
              >
                YieldScope
              </a>
              {ratesPayload?.generated_at
                ? ` · updated ${formatObservedDate(ratesPayload.generated_at)}`
                : ""}
            </div>
          </div>

          {/* How the deposit changes earnings */}
          <div className="mt-6">
            <h3 className="text-[14px] font-semibold text-neutral-950 dark:text-white">
              How the deposit changes earnings · {selectedSymbol}
            </h3>
            <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-[#8b929a]">
              Highest estimated earnings for each amount · {days} days
            </p>

            <div className="mt-3 space-y-1.5">
              {tierAmounts.map((tierAmt) => {
                const est = estimateInterest(
                  tierAmt,
                  topOffer?.rate ?? 0,
                  topOffer?.basis ?? "APR",
                  days
                );
                const isDefaultRow = tierAmt === 1000;
                return (
                  <div
                    key={tierAmt}
                    className={`grid grid-cols-3 items-center rounded-lg border px-4 py-2.5 text-[12px] ${
                      isDefaultRow
                        ? "border-emerald-600/45 bg-emerald-500/10 dark:border-[#22c55e]/45 dark:bg-[#102418]"
                        : "border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#090b0b]"
                    }`}
                  >
                    <span
                      className={`${plexMono.className} font-semibold text-neutral-950 dark:text-white`}
                    >
                      {tierAmt.toLocaleString()} {selectedSymbol}
                    </span>
                    <div className="text-center">
                      <div className="font-medium text-neutral-900 dark:text-white">
                        {topOffer?.platform ?? "—"}
                      </div>
                      <div className="text-[10px] text-neutral-500 dark:text-[#8b929a]">
                        {days} days
                      </div>
                    </div>
                    <span
                      className={`${plexMono.className} text-right font-semibold text-emerald-600 dark:text-[#22c55e]`}
                    >
                      +{est.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="mt-3 text-[11px] text-neutral-500 dark:text-[#7c848d]">
              Flexible rates are projected over the selected period. Fixed
              deposits earn until maturity, with no renewal assumed. Rates may
              change.
            </p>

            <div className="mt-1.5">
              <Link
                href="/landing-page/banks"
                className="text-[12px] font-medium text-emerald-600 transition hover:underline dark:text-[#22c55e]"
              >
                Compare yieldstable flex with bank savings →
              </Link>
            </div>
          </div>
        </section>

        {/* Footer links & Rate history accordion */}
        <div className="mt-5">
          <Link
            href="/landing-page/earn"
            className="text-[12.5px] font-medium text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            What could $1,000 earn in 30 days? →
          </Link>
        </div>

        <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50/70 dark:border-white/[0.08] dark:bg-[#101314]">
          <button
            type="button"
            onClick={() => setHistoryOpen((o) => !o)}
            className="flex w-full items-center gap-2 px-4 py-3 text-left text-[12px] font-medium text-emerald-600 dark:text-[#22c55e]"
          >
            {historyOpen ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
            <span>YieldScope coverage</span>
          </button>
          {historyOpen && (
            <div className="border-t border-neutral-200 px-4 py-3 text-[12px] text-neutral-600 dark:border-white/[0.08] dark:text-[#9ca3af]">
              YieldScope currently publishes{" "}
              {ratesPayload?.count?.rates ?? "—"} rates across{" "}
              {ratesPayload?.count?.platforms ?? "—"} platforms and{" "}
              {Object.keys(ratesPayload?.asset_ranks ?? {}).length} assets.
              Switch the asset selector above to project any supported token
              over 30, 90, 180, or 365 days.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}