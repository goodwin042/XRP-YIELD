"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Share2,
} from "lucide-react";
import {
  domainFromUrl,
  estimateInterest,
  fetchYieldscopeRates,
  flattenOffers,
  formatObservedDate,
  platformBadgeColor,
  YIELDSCOPE_ATTRIBUTION_URL,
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

type VenueGrade = "A" | "B" | "C" | "D" | "F";

interface BankProduct {
  id: string;
  label: string;
  apy: number;
  termsNote: string;
}

interface BankEntry {
  id: string;
  name: string;
  country: string;
  currency: string;
  products: BankProduct[];
}

interface ScenarioPlatform {
  id: string;
  slug: string;
  name: string;
  domain: string;
  badgeColor: string;
  grade: VenueGrade;
  rate: number | null;
  basis: "APR" | "APY";
  flexible: boolean;
  note?: string;
  withdrawalNote: string;
  jurisdictionNote: string;
}

const COUNTRIES = [
  "Not selected — check eligibility",
  "United States",
  "United Kingdom",
  "Germany",
  "Canada",
  "Singapore",
  "Australia",
  "Nigeria",
];

const STABLECOINS = ["USDC", "USDT", "DAI", "PYUSD"] as const;

const BANK_DIRECTORY: BankEntry[] = [
  {
    id: "marcus",
    name: "Marcus by Goldman Sachs",
    country: "United States",
    currency: "USD",
    products: [
      {
        id: "marcus-osa",
        label: "Marcus by Goldman Sachs · 3.5% APY",
        apy: 3.5,
        termsNote:
          "Online Savings Account. FDIC-insured up to applicable limits; variable APY subject to change.",
      },
      {
        id: "marcus-cd-12m",
        label: "12-Month No-Penalty CD · 3.7% APY",
        apy: 3.7,
        termsNote:
          "Withdraw full balance and accrued interest after the first 6 days without penalty.",
      },
    ],
  },
  {
    id: "ally",
    name: "Ally Bank",
    country: "United States",
    currency: "USD",
    products: [
      {
        id: "ally-osa",
        label: "Online Savings Account · 3.6% APY",
        apy: 3.6,
        termsNote: "Daily compounding; no monthly maintenance fees.",
      },
    ],
  },
  {
    id: "wise-gb",
    name: "Wise",
    country: "United Kingdom",
    currency: "GBP",
    products: [
      {
        id: "wise-assets",
        label: "Interest / Stocks Jar · 4.1% APY",
        apy: 4.1,
        termsNote: "Invested in money market assets; not standard FSCS deposit cash.",
      },
    ],
  },
  {
    id: "dbs-sg",
    name: "DBS Bank",
    country: "Singapore",
    currency: "SGD",
    products: [
      {
        id: "dbs-multiplier",
        label: "Multiplier Account · 2.8% APY",
        apy: 2.8,
        termsNote: "SDIC insured up to statutory cap; tier bonus requires salary/spend.",
      },
    ],
  },
];

const SCENARIO_PLATFORMS: ScenarioPlatform[] = [
  {
    id: "coindepo",
    slug: "coindepo",
    name: "CoinDepo",
    domain: "coindepo.com",
    badgeColor: "#2563eb",
    grade: "B",
    rate: 15.0,
    basis: "APR",
    flexible: true,
    withdrawalNote: "Daily compounding accrual; flexible redemption terms.",
    jurisdictionNote: "Verify regional eligibility before depositing.",
  },
  {
    id: "earnpark",
    slug: "earnpark",
    name: "EarnPark",
    domain: "earnpark.com",
    badgeColor: "#22c55e",
    grade: "B",
    rate: 8.4,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Flexible strategy withdrawal without lock penalties.",
    jurisdictionNote: "Check account availability for your residence.",
  },
  {
    id: "ledn",
    slug: "ledn",
    name: "Ledn",
    domain: "ledn.io",
    badgeColor: "#3b82f6",
    grade: "B",
    rate: 8.4,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Scheduled redemption cycles; tier caps may apply.",
    jurisdictionNote: "Product availability varies by jurisdiction.",
  },
  {
    id: "nebeus",
    slug: "nebeus",
    name: "Nebeus",
    domain: "nebeus.com",
    badgeColor: "#16a34a",
    grade: "B",
    rate: 4.0,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Flexible balance withdrawals subject to limits.",
    jurisdictionNote: "EEA/UK & supported regions only.",
  },
  {
    id: "bitget",
    slug: "bitget",
    name: "Bitget Earn",
    domain: "bitget.com",
    badgeColor: "#14b8a6",
    grade: "B",
    rate: 4.7,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Instant redemption up to daily pool quotas.",
    jurisdictionNote: "Restricted in certain jurisdictions.",
  },
  {
    id: "litank",
    slug: "litank",
    name: "Litank",
    domain: "litank.io",
    badgeColor: "#eab308",
    grade: "B",
    rate: 3.2,
    basis: "APR",
    flexible: true,
    withdrawalNote: "Tiered promotional APR on initial balance cap.",
    jurisdictionNote: "Confirm terms in account settings.",
  },
  {
    id: "bitrue",
    slug: "bitrue",
    name: "Bitrue",
    domain: "bitrue.com",
    badgeColor: "#0284c7",
    grade: "B",
    rate: 3.0,
    basis: "APR",
    flexible: true,
    withdrawalNote: "Flexible savings redemption available.",
    jurisdictionNote: "Subject to platform regional rules.",
  },
  {
    id: "poloniex",
    slug: "poloniex",
    name: "Poloniex",
    domain: "poloniex.com",
    badgeColor: "#0d9488",
    grade: "B",
    rate: 3.2,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Withdraw to spot account anytime.",
    jurisdictionNote: "Check supported regions.",
  },
  {
    id: "bitunix",
    slug: "bitunix",
    name: "Bitunix",
    domain: "bitunix.com",
    badgeColor: "#84cc16",
    grade: "B",
    rate: 2.5,
    basis: "APR",
    flexible: true,
    withdrawalNote: "Hourly accrual estimate; flexible exit.",
    jurisdictionNote: "Confirm eligibility before funding.",
  },
  {
    id: "toobit",
    slug: "toobit",
    name: "Toobit",
    domain: "toobit.com",
    badgeColor: "#3b82f6",
    grade: "B",
    rate: 2.28,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Flexible redemption subject to limits.",
    jurisdictionNote: "Regional exclusions may apply.",
  },
  {
    id: "whitebit",
    slug: "whitebit",
    name: "WhiteBIT",
    domain: "whitebit.com",
    badgeColor: "#1d4ed8",
    grade: "B",
    rate: 2.05,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Flexible plan redemption with no lock fee.",
    jurisdictionNote: "Check local entity coverage.",
  },
  {
    id: "binance",
    slug: "binance",
    name: "Binance Earn",
    domain: "binance.com",
    badgeColor: "#eab308",
    grade: "C",
    rate: 1.9,
    basis: "APR",
    flexible: true,
    withdrawalNote: "Simple Earn flexible redemption.",
    jurisdictionNote: "Subject to local licensing.",
  },
  {
    id: "mexc",
    slug: "mexc",
    name: "MEXC Earn",
    domain: "mexc.com",
    badgeColor: "#0ea5e9",
    grade: "C",
    rate: 1.0,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Flexible redemption available.",
    jurisdictionNote: "Check jurisdiction restrictions.",
  },
  {
    id: "backpack",
    slug: "backpack",
    name: "Backpack Exchange",
    domain: "backpack.exchange",
    badgeColor: "#111827",
    grade: "C",
    rate: 0.67,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Lending pool redemption subject to utilization.",
    jurisdictionNote: "Supported regions only.",
  },
  {
    id: "coinw",
    slug: "coinw",
    name: "CoinW",
    domain: "coinw.com",
    badgeColor: "#6366f1",
    grade: "C",
    rate: 0.6,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Flexible withdrawal limits apply.",
    jurisdictionNote: "Confirm local availability.",
  },
  {
    id: "gate",
    slug: "gate",
    name: "Gate.io Earn",
    domain: "gate.io",
    badgeColor: "#2563eb",
    grade: "B",
    rate: 0.4,
    basis: "APR",
    flexible: true,
    withdrawalNote: "Standard flexible savings redemption.",
    jurisdictionNote: "Regional rules apply.",
  },
  {
    id: "bingx",
    slug: "bingx",
    name: "BingX Earn",
    domain: "bingx.com",
    badgeColor: "#2563eb",
    grade: "B",
    rate: 0.4,
    basis: "APY",
    flexible: true,
    withdrawalNote: "Flexible redemption available.",
    jurisdictionNote: "Check account eligibility.",
  },
  {
    id: "kucoin",
    slug: "kucoin",
    name: "KuCoin",
    domain: "kucoin.com",
    badgeColor: "#10b981",
    grade: "B",
    rate: 0.26,
    basis: "APR",
    flexible: true,
    withdrawalNote: "Fast redemption on flexible earn.",
    jurisdictionNote: "Regional exclusions apply.",
  },
  {
    id: "kraken",
    slug: "kraken",
    name: "Kraken Earn",
    domain: "kraken.com",
    badgeColor: "#6366f1",
    grade: "B",
    rate: null,
    basis: "APY",
    flexible: true,
    note: "No confirmed base rate for the selected country.",
    withdrawalNote: "Check staking/earn terms in your region.",
    jurisdictionNote: "Country eligibility required.",
  },
];

const GRADE_STYLES: Record<VenueGrade, string> = {
  A: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/40 dark:bg-[#22c55e]/10 dark:text-[#22c55e]",
  B: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-300",
  C: "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:border-orange-400/40 dark:bg-orange-400/10 dark:text-orange-300",
  D: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:border-rose-400/40 dark:bg-rose-400/10 dark:text-rose-300",
  F: "border-red-500/40 bg-red-500/10 text-red-600 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-400",
};

function PlatformLogo({ platform }: { platform: ScenarioPlatform }) {
  // 3-tier fallback: /PLATFORM_LOGOS/<slug>.png -> Google favicon -> colored monogram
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
      : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(
          platform.domain
        )}&sz=128`;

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

function formatUsdSigned(val: number) {
  const abs = Math.abs(val).toFixed(2);
  if (val > 0.005) return `+$${abs}`;
  if (val < -0.005) return `-$${abs}`;
  return `$${abs}`;
}

function toVenueGrade(grade: string | null | undefined): VenueGrade {
  const g = String(grade ?? "").toUpperCase();
  return g === "A" || g === "B" || g === "C" || g === "D" || g === "F" ? g : "C";
}

function toScenarioPlatform(offer: YieldscopeOffer): ScenarioPlatform {
  const flexible = offer.type === "flexible" || offer.lockDays === 0;
  const jurisdictionNote = offer.platformJurisdiction
    ? `${offer.platformJurisdiction}. Confirm country and account eligibility before depositing.`
    : offer.platformUnavailableIn.length > 0
    ? `Not available in ${offer.platformUnavailableIn.join(", ")}.`
    : offer.platformAvailableOnlyIn.length > 0
    ? `Available only in ${offer.platformAvailableOnlyIn.join(", ")}.`
    : "Confirm country and account eligibility with the provider.";

  return {
    id: offer.id,
    slug: offer.platformSlug,
    name: offer.platformName,
    domain: domainFromUrl(offer.platformUrl) ?? `${offer.platformSlug}.com`,
    badgeColor: platformBadgeColor(offer.platformSlug),
    grade: toVenueGrade(offer.platformGrade),
    rate: Number(offer.ratePercent.toPrecision(4)),
    basis: offer.rateBasis === "apr" ? "APR" : "APY",
    flexible,
    note: offer.rateIsMaximum
      ? "Published ceiling rate; actual payout may be lower."
      : offer.confirmedCountries.length > 0
      ? `Confirmed in ${offer.confirmedCountries.slice(0, 3).join(", ")}${
          offer.confirmedCountries.length > 3 ? ` +${offer.confirmedCountries.length - 3}` : ""
        }.`
      : undefined,
    withdrawalNote: flexible
      ? "Flexible redemption; verify withdrawal limits and fees."
      : `Locked for ${offer.lockDays} days; verify early-exit terms.`,
    jurisdictionNote,
  };
}

export default function ScenarioCalculatorPage() {
  const [amountInput, setAmountInput] = useState("1000");
  const [daysInput, setDaysInput] = useState("30");
  const [stablecoin, setStablecoin] = useState<string>("USDC");
  const [residence, setResidence] = useState(COUNTRIES[0]);

  const [bankCountry, setBankCountry] = useState("United States");
  const [bankCurrency, setBankCurrency] = useState("USD");
  const [selectedBankId, setSelectedBankId] = useState("marcus");
  const [selectedProductId, setSelectedProductId] = useState("marcus-osa");

  const [showAdditional, setShowAdditional] = useState(false);
  const [transferFeeUsd, setTransferFeeUsd] = useState("0");
  const [fxSpreadPct, setFxSpreadPct] = useState("0");

  const [onlyFlexible, setOnlyFlexible] = useState(true);
  const [onlyGradeAB, setOnlyGradeAB] = useState(false);

  const [showBankConditions, setShowBankConditions] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [copiedShare, setCopiedShare] = useState(false);
  const [scenarioTick, setScenarioTick] = useState(0);
  const [ratesPayload, setRatesPayload] = useState<YieldscopePayload | null>(null);

  // Hydrate from URL query params if shared
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const qAmount = params.get("amount");
      const qDays = params.get("days");
      const qCoin = params.get("coin");
      const qBank = params.get("bank");
      if (qAmount) setAmountInput(qAmount);
      if (qDays) setDaysInput(qDays);
      if (qCoin && STABLECOINS.includes(qCoin as (typeof STABLECOINS)[number])) {
        setStablecoin(qCoin);
      }
      if (qBank && BANK_DIRECTORY.some((b) => b.id === qBank)) {
        const bank = BANK_DIRECTORY.find((b) => b.id === qBank)!;
        setSelectedBankId(bank.id);
        setBankCountry(bank.country);
        setBankCurrency(bank.currency);
        setSelectedProductId(bank.products[0].id);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadRates() {
      try {
        const payload = await fetchYieldscopeRates();
        if (!cancelled) setRatesPayload(payload);
      } catch {
        // keep static fallback for USDC until rates load
      }
    }
    loadRates();
    return () => {
      cancelled = true;
    };
  }, []);

  const bankCountries = useMemo(
    () => Array.from(new Set(BANK_DIRECTORY.map((b) => b.country))),
    []
  );

  const banksForCountry = useMemo(
    () => BANK_DIRECTORY.filter((b) => b.country === bankCountry),
    [bankCountry]
  );

  const activeBank = useMemo(
    () =>
      banksForCountry.find((b) => b.id === selectedBankId) ??
      banksForCountry[0] ??
      BANK_DIRECTORY[0],
    [banksForCountry, selectedBankId]
  );

  const activeProduct = useMemo(
    () =>
      activeBank.products.find((p) => p.id === selectedProductId) ??
      activeBank.products[0],
    [activeBank, selectedProductId]
  );

  const amount = Math.max(0, Number(amountInput) || 0);
  const days = Math.max(1, Number(daysInput) || 30);
  const transferFee = Math.max(0, Number(transferFeeUsd) || 0);
  const fxSpread = Math.max(0, Number(fxSpreadPct) || 0);

  const bankInterest = useMemo(() => {
    return amount * (activeProduct.apy / 100) * (days / 365);
  }, [amount, activeProduct.apy, days]);

  const scenarioPlatforms = useMemo(() => {
    if (!ratesPayload) return stablecoin === "USDC" ? SCENARIO_PLATFORMS : [];
    return flattenOffers(ratesPayload, stablecoin)
      .slice(0, 20)
      .map(toScenarioPlatform);
  }, [ratesPayload, stablecoin]);

  const rows = useMemo(() => {
    return scenarioPlatforms.filter((p) => {
      if (onlyFlexible && !p.flexible) return false;
      if (onlyGradeAB && p.grade !== "A" && p.grade !== "B") return false;
      return true;
    }).map((p) => {
      if (p.rate === null) {
        return {
          ...p,
          netGain: null as number | null,
          diffVsBank: null as number | null,
        };
      }
      const gross = estimateInterest(amount, p.rate, p.basis, days);
      const fxCost = amount * (fxSpread / 100);
      const netGain = gross - transferFee - fxCost;
      const diffVsBank = netGain - bankInterest;
      return { ...p, netGain, diffVsBank };
    });
  }, [amount, days, transferFee, fxSpread, bankInterest, onlyFlexible, onlyGradeAB, scenarioPlatforms]);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setScenarioTick((t) => t + 1);
  };

  const handleShare = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("amount", String(amount));
    url.searchParams.set("days", String(days));
    url.searchParams.set("coin", stablecoin);
    url.searchParams.set("bank", activeBank.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 md:pt-12">
        {/* ============ Header ============ */}
        <section>
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span>USD · ${amount.toLocaleString()} · {days} DAYS</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2 text-[42px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[50px]`}
          >
            What could ${amount.toLocaleString()} earn in {days} days?
          </h1>

          <p className="mt-2 text-[13.5px] text-neutral-600 dark:text-[#9ca3af]">
            Compare stablecoin base rates with banks from our directory. Choose a
            bank country, currency and product; see both results in USD.
          </p>
        </section>

        {/* ============ Controls Panel ============ */}
        <form
          onSubmit={handleCalculate}
          className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314] sm:p-5"
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="sc-amount"
                className="mb-1 block text-[11px] font-medium text-neutral-600 dark:text-[#9ca3af]"
              >
                Amount (USD)
              </label>
              <input
                id="sc-amount"
                type="number"
                min="0"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className={`${plexMono.className} w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-950 outline-none focus:border-emerald-500 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white`}
              />
            </div>

            <div>
              <label
                htmlFor="sc-days"
                className="mb-1 block text-[11px] font-medium text-neutral-600 dark:text-[#9ca3af]"
              >
                Days
              </label>
              <input
                id="sc-days"
                type="number"
                min="1"
                value={daysInput}
                onChange={(e) => setDaysInput(e.target.value)}
                className={`${plexMono.className} w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-950 outline-none focus:border-emerald-500 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white`}
              />
            </div>

            <div>
              <label
                htmlFor="sc-coin"
                className="mb-1 block text-[11px] font-medium text-neutral-600 dark:text-[#9ca3af]"
              >
                Stablecoin
              </label>
              <select
                id="sc-coin"
                value={stablecoin}
                onChange={(e) => setStablecoin(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] font-medium text-neutral-950 outline-none focus:border-emerald-500 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white"
              >
                {STABLECOINS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3.5 max-w-sm">
            <label
              htmlFor="sc-residence"
              className="mb-1 block text-[11px] font-medium text-neutral-600 dark:text-[#9ca3af]"
            >
              Country of residence (live)
            </label>
            <select
              id="sc-residence"
              value={residence}
              onChange={(e) => setResidence(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[12.5px] text-neutral-950 outline-none focus:border-emerald-500 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Bank Directory */}
          <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-white/[0.08]">
            <div className="text-[12.5px] font-semibold text-neutral-950 dark:text-white">
              Choose a bank from our directory
            </div>
            <div
              className={`${plexMono.className} mt-0.5 text-[10px] text-neutral-500 dark:text-[#7c848d]`}
            >
              Banks in the directory: 85
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] text-neutral-600 dark:text-[#9ca3af]">
                  Bank country
                </label>
                <select
                  value={bankCountry}
                  onChange={(e) => {
                    const nextCountry = e.target.value;
                    setBankCountry(nextCountry);
                    const firstBank = BANK_DIRECTORY.find(
                      (b) => b.country === nextCountry
                    );
                    if (firstBank) {
                      setSelectedBankId(firstBank.id);
                      setBankCurrency(firstBank.currency);
                      setSelectedProductId(firstBank.products[0].id);
                    }
                  }}
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[12.5px] text-neutral-950 outline-none dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white"
                >
                  {bankCountries.map((c) => (
                    <option key={c} value={c}>
                      {c.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-neutral-600 dark:text-[#9ca3af]">
                  Account currency
                </label>
                <select
                  value={bankCurrency}
                  onChange={(e) => setBankCurrency(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[12.5px] text-neutral-950 outline-none dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white"
                >
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                  <option value="EUR">EUR</option>
                  <option value="SGD">SGD</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-neutral-600 dark:text-[#9ca3af]">
                  Bank
                </label>
                <select
                  value={activeBank.id}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setSelectedBankId(nextId);
                    const b = BANK_DIRECTORY.find((item) => item.id === nextId);
                    if (b) setSelectedProductId(b.products[0].id);
                  }}
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[12.5px] text-neutral-950 outline-none dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white"
                >
                  {banksForCountry.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-neutral-600 dark:text-[#9ca3af]">
                  Product
                </label>
                <select
                  value={activeProduct.id}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[12.5px] text-neutral-950 outline-none dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white"
                >
                  {activeBank.products.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Additional Conditions Accordion */}
          <div className="mt-4 overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#090b0b]">
            <button
              type="button"
              onClick={() => setShowAdditional((s) => !s)}
              className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-[12px] font-medium text-neutral-700 dark:text-[#d1d5db]"
            >
              {showAdditional ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <span>Additional conditions</span>
            </button>
            {showAdditional && (
              <div className="grid grid-cols-1 gap-3 border-t border-neutral-200 px-3.5 py-3 dark:border-white/[0.06] sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] text-neutral-500 dark:text-[#8b929a]">
                    Transfer fee (USD, deducted once)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={transferFeeUsd}
                    onChange={(e) => setTransferFeeUsd(e.target.value)}
                    className={`${plexMono.className} w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-[12px] dark:border-white/[0.1] dark:bg-[#101314]`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-neutral-500 dark:text-[#8b929a]">
                    FX / on-ramp spread (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.05"
                    value={fxSpreadPct}
                    onChange={(e) => setFxSpreadPct(e.target.value)}
                    className={`${plexMono.className} w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-[12px] dark:border-white/[0.1] dark:bg-[#101314]`}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Checkboxes */}
          <div className="mt-4 flex flex-wrap items-center gap-5 text-[12px]">
            <label className="inline-flex cursor-pointer items-center gap-2 text-neutral-700 dark:text-[#d1d5db]">
              <input
                type="checkbox"
                checked={onlyFlexible}
                onChange={(e) => setOnlyFlexible(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-emerald-600 dark:accent-[#22c55e]"
              />
              Only flexible products
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-neutral-700 dark:text-[#d1d5db]">
              <input
                type="checkbox"
                checked={onlyGradeAB}
                onChange={(e) => setOnlyGradeAB(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-emerald-600 dark:accent-[#22c55e]"
              />
              Only venue grades A and B
            </label>
          </div>

          {/* Actions */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-emerald-500 dark:bg-[#22c55e] dark:text-[#090b0b] dark:hover:bg-[#4ade80]"
            >
              Calculate
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-[12.5px] font-medium text-neutral-800 transition hover:border-emerald-500/40 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-[#e5e7eb]"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  Link copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Share this calculation
                </>
              )}
            </button>
          </div>

          <p className="mt-3 text-[11px] text-neutral-500 dark:text-[#7c848d]">
            The link includes your inputs. Results use the latest published
            rates and prices when opened.
            <br />
            Base rates only. Paid plans, new-user bonuses and spending-tier
            boosts are not included in the forecast.
          </p>
        </form>

        {/* ============ Scenario Results ============ */}
        <section className="mt-8" data-scenario-run={scenarioTick}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[19px] font-semibold text-neutral-950 dark:text-white">
              Scenario results
            </h2>
            <span
              className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#8b929a]`}
            >
              ${amount.toFixed(2)} · {stablecoin} · {days} days
            </span>
          </div>

          {/* Bank Comparison Card */}
          <div className="mt-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div
                  className={`${plexMono.className} text-[10px] uppercase tracking-[0.08em] text-neutral-500 dark:text-[#8b929a]`}
                >
                  Bank comparison
                </div>
                <div className="mt-1 text-[15px] font-semibold text-neutral-950 dark:text-white">
                  {activeBank.name}
                </div>
                <div className="text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
                  {activeBank.country} · {bankCurrency} · {activeProduct.apy}%
                  APY
                </div>
              </div>

              <div className="text-right">
                <div
                  className={`${plexMono.className} text-[20px] font-semibold text-neutral-950 dark:text-white`}
                >
                  ${bankInterest.toFixed(2)}
                </div>
                <div className="text-[10.5px] text-neutral-500 dark:text-[#8b929a]">
                  Bank interest for this term
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowBankConditions((s) => !s)}
              className="mt-3 inline-flex items-center gap-1 text-[11.5px] text-neutral-600 hover:text-neutral-950 dark:text-[#9ca3af] dark:hover:text-white"
            >
              {showBankConditions ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              Bank conditions
            </button>
            {showBankConditions && (
              <p className="mt-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[11.5px] text-neutral-600 dark:border-white/[0.06] dark:bg-[#090b0b] dark:text-[#9ca3af]">
                {activeProduct.termsNote}
              </p>
            )}
          </div>

          {/* Comparison Table */}
          <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr
                    className={`${plexMono.className} border-b border-neutral-200 text-[10px] uppercase tracking-[0.08em] text-neutral-500 dark:border-white/[0.08] dark:text-[#8b929a]`}
                  >
                    <th className="px-4 py-3 font-medium">Platform</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Net gain / loss
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Difference vs bank
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-[12.5px] dark:divide-white/[0.06]">
                  {rows.map((row) => {
                    const isOpen = !!expandedRows[row.id];
                    const beatsBank =
                      row.diffVsBank !== null && row.diffVsBank >= 0;

                    return (
                      <React.Fragment key={row.id}>
                        <tr className="transition hover:bg-neutral-50 dark:hover:bg-white/[0.02]">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <PlatformLogo platform={row} />
                              <span className="font-semibold text-neutral-950 dark:text-white">
                                {row.name}
                              </span>
                              <span
                                className={`${plexMono.className} rounded border px-1.5 py-0.5 text-[9.5px] font-semibold ${GRADE_STYLES[row.grade]}`}
                              >
                                {row.grade}
                              </span>
                            </div>
                            <div
                              className={`${plexMono.className} mt-0.5 pl-7 text-[10.5px] text-neutral-500 dark:text-[#8b929a]`}
                            >
                              {row.rate !== null
                                ? `${row.rate}% ${row.basis}`
                                : "—"}{" "}
                              · {row.flexible ? "Flexible" : "Fixed"}
                            </div>
                            {row.note && (
                              <div className="mt-0.5 pl-7 text-[10.5px] text-neutral-500 dark:text-[#7c848d]">
                                {row.note}
                              </div>
                            )}
                          </td>

                          <td
                            className={`${plexMono.className} px-4 py-3 text-right font-semibold text-neutral-950 dark:text-white`}
                          >
                            {row.netGain !== null
                              ? `$${row.netGain.toFixed(2)}`
                              : "—"}
                          </td>

                          <td
                            className={`${plexMono.className} px-4 py-3 text-right font-semibold ${
                              row.diffVsBank === null
                                ? "text-neutral-400"
                                : beatsBank
                                ? "text-emerald-600 dark:text-[#22c55e]"
                                : "text-neutral-600 dark:text-[#9ca3af]"
                            }`}
                          >
                            {row.diffVsBank !== null
                              ? formatUsdSigned(row.diffVsBank)
                              : "—"}
                          </td>

                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedRows((prev) => ({
                                  ...prev,
                                  [row.id]: !prev[row.id],
                                }))
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium text-neutral-800 transition hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#e5e7eb]"
                            >
                              Details
                              {isOpen ? (
                                <ChevronUp className="h-3 w-3" />
                              ) : (
                                <ChevronDown className="h-3 w-3" />
                              )}
                            </button>
                          </td>
                        </tr>

                        {isOpen && (
                          <tr className="bg-neutral-50/80 dark:bg-[#0d1011]">
                            <td
                              colSpan={4}
                              className="px-4 py-3 text-[11.5px] text-neutral-600 dark:text-[#9ca3af]"
                            >
                              <div>
                                <strong className="text-neutral-950 dark:text-white">
                                  Withdrawal:
                                </strong>{" "}
                                {row.withdrawalNote}
                              </div>
                              <div className="mt-1">
                                <strong className="text-neutral-950 dark:text-white">
                                  Eligibility:
                                </strong>{" "}
                                {row.jurisdictionNote}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ============ Footnotes ============ */}
        <section
          className={`${plexMono.className} mt-6 space-y-2 text-[10.5px] leading-relaxed text-neutral-500 dark:text-[#7c848d]`}
        >
          <p>
            Residence: {residence}. Confirm country and account eligibility with
            each provider.
            <br />
            Entry price snapshot: $1.00 · 2026-12-24T13:15:17+00:00
            <br />
            Excluded for the selected amount, term or filters: 11
          </p>
          <p>Scenario start (UTC): {formatObservedDate(ratesPayload?.generated_at)}</p>
          <p>
            Rate and grade data by{" "}
            <a
              href={YIELDSCOPE_ATTRIBUTION_URL}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              YieldScope
            </a>
            .
          </p>
          <p>
            Unchanged rates; sale at the chosen price change. All costs you
            enter are deducted once. Empty costs mean zero assumed costs, not
            free transfers. Pool capacity, regional rules and product fees must
            be checked with the provider.
          </p>
          <p>
            APY includes compounding. APR uses simple interest unless product
            rules specify reinvestment. Bitunix reinvests the customer&apos;s
            85% share hourly.
          </p>
          <p>
            A stablecoin can lose its peg; a venue grade describes the venue,
            not the coin or deposit protection. A bank balance and a stablecoin
            carry different risks. Results are scenarios, not recommendations.
          </p>
        </section>

        {/* ============ Footer Links ============ */}
        <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-neutral-200 pt-4 text-[12px] font-medium dark:border-white/[0.08]">
          <Link
            href="/landing-page/monthly-earn"
            className="text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            Read the monthly research
          </Link>
          <Link
            href="/landing-page/watchlist"
            className="text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            Follow rates in your watchlist
          </Link>
          <Link
            href="/landing-page/embed-widget"
            className="text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            Use a table on your site
          </Link>
        </div>
      </div>
    </main>
  );
}