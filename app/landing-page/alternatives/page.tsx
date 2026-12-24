"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { Check, Search, X } from "lucide-react";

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

interface TrustFlags {
  regulation: boolean;
  proofOfReserves: boolean;
  flexibleWithdrawal: boolean;
  insuranceFund: boolean;
  trackRecord: boolean;
}

interface AlternativePlatform {
  rank: number;
  slug: string;
  name: string;
  domain: string;
  badgeColor: string;
  grade: SafetyGrade;
  jurisdiction: string;
  since: string;
  coinsLabel: string;
  rate: string | null;
  basis?: "APR" | "APY";
  rateSubtext?: string;
  matchSummary: string;
  alternatives: string[];
  trust: TrustFlags;
}

const PLATFORMS: AlternativePlatform[] = [
  {
    rank: 1,
    slug: "bingx",
    name: "BingX Earn",
    domain: "bingx.com",
    badgeColor: "#2563eb",
    grade: "A",
    jurisdiction: "British Virgin Islands",
    since: "since 2018",
    coinsLabel: "18 coins",
    rate: "2.8%",
    basis: "APY",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Toobit", "Bitget Earn"],
    trust: {
      regulation: true,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: true,
      trackRecord: true,
    },
  },
  {
    rank: 2,
    slug: "bitvavo",
    name: "Bitvavo Staking",
    domain: "bitvavo.com",
    badgeColor: "#1d4ed8",
    grade: "A",
    jurisdiction: "Netherlands (AFM, MiCA CASP)",
    since: "since 2018",
    coinsLabel: "144 coins",
    rate: null,
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Bitget Earn", "HTX"],
    trust: {
      regulation: true,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: true,
      trackRecord: true,
    },
  },
  {
    rank: 3,
    slug: "gate",
    name: "Gate.io Earn",
    domain: "gate.io",
    badgeColor: "#2563eb",
    grade: "A",
    jurisdiction: "Malta (MFSA) · Dubai VARA · Hong Kong · Italy · Bahamas",
    since: "since 2017",
    coinsLabel: "243 coins",
    rate: "1.62%",
    basis: "APR",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Binance Earn", "Bybit Earn"],
    trust: {
      regulation: true,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: true,
      trackRecord: true,
    },
  },
  {
    rank: 4,
    slug: "coinbase",
    name: "Coinbase Earn",
    domain: "coinbase.com",
    badgeColor: "#2563eb",
    grade: "A",
    jurisdiction: "USA (NASDAQ:COIN), Ireland (CBI Europe)",
    since: "since 2012",
    coinsLabel: "7 coins",
    rate: null,
    matchSummary: "Same coin, product type, term and rate basis · 4/6",
    alternatives: ["Kraken Earn", "Bitpanda Staking"],
    trust: {
      regulation: true,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: true,
      trackRecord: true,
    },
  },
  {
    rank: 5,
    slug: "bitget",
    name: "Bitget Earn",
    domain: "bitget.com",
    badgeColor: "#14b8a6",
    grade: "A",
    jurisdiction: "Seychelles · Dubai VARA · Lithuania",
    since: "since 2018",
    coinsLabel: "180 coins",
    rate: "2.26%",
    basis: "APY",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Bitvavo Staking", "HTX"],
    trust: {
      regulation: true,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: true,
      trackRecord: true,
    },
  },
  {
    rank: 6,
    slug: "bitunix",
    name: "Bitunix",
    domain: "bitunix.com",
    badgeColor: "#16a34a",
    grade: "B",
    jurisdiction: "Not stated by Bitunix; CoinGecko lists Saint Vincent and the Grenadines",
    since: "since 2021",
    coinsLabel: "33 coins",
    rate: "2.2%",
    basis: "APR",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Gate.io Earn", "Binance Earn"],
    trust: {
      regulation: false,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: true,
    },
  },
  {
    rank: 7,
    slug: "kraken",
    name: "Kraken Earn",
    domain: "kraken.com",
    badgeColor: "#6366f1",
    grade: "B",
    jurisdiction: "USA (FinCEN MSB), UK (FCA), EU (MiFID)",
    since: "since 2011",
    coinsLabel: "33 coins",
    rate: "4.5%",
    basis: "APY",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Bitpanda Staking", "Poloniex"],
    trust: {
      regulation: true,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: true,
    },
  },
  {
    rank: 8,
    slug: "nexo",
    name: "Nexo",
    domain: "nexo.com",
    badgeColor: "#2563eb",
    grade: "B",
    jurisdiction: "EU (Lithuania), Switzerland",
    since: "since 2018",
    coinsLabel: "29 coins",
    rate: null,
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Bitget Earn", "Toobit"],
    trust: {
      regulation: true,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: true,
    },
  },
  {
    rank: 9,
    slug: "toobit",
    name: "Toobit",
    domain: "toobit.com",
    badgeColor: "#3b82f6",
    grade: "B",
    jurisdiction: "Cayman Islands; EU clients contract with Rynebek Sp. z o.o. (Poland)",
    since: "since 2022",
    coinsLabel: "48 coins",
    rate: "3.55%",
    basis: "APY",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Bitget Earn", "Bitvavo Staking"],
    trust: {
      regulation: true,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: true,
    },
  },
  {
    rank: 10,
    slug: "whitebit",
    name: "WhiteBIT",
    domain: "whitebit.com",
    badgeColor: "#1d4ed8",
    grade: "B",
    jurisdiction: "Lithuania · Poland VASP · EU MiCA (Croatia)",
    since: "since 2018",
    coinsLabel: "71 coins",
    rate: "2.9%",
    basis: "APY",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Bitget Earn", "Toobit"],
    trust: {
      regulation: true,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: true,
    },
  },
  {
    rank: 11,
    slug: "bitstamp",
    name: "Bitstamp",
    domain: "bitstamp.net",
    badgeColor: "#0ea5e9",
    grade: "B",
    jurisdiction: "Luxembourg (MiCA) · UK FCA · US NYDFS BitLicense",
    since: "since 2011",
    coinsLabel: "2 coins",
    rate: null,
    matchSummary: "Same coin, product type, term and rate basis · 4/6",
    alternatives: ["Coinbase Earn", "Kraken Earn"],
    trust: {
      regulation: true,
      proofOfReserves: false,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: true,
    },
  },
  {
    rank: 12,
    slug: "coinbase-cbeth",
    name: "Coinbase cbETH",
    domain: "coinbase.com",
    badgeColor: "#2563eb",
    grade: "B",
    jurisdiction: "USA (Coinbase)",
    since: "since 2022",
    coinsLabel: "1 coin",
    rate: null,
    matchSummary: "Same coin, product type, term and rate basis · 3/6",
    alternatives: ["Lido", "Mantle (mETH)"],
    trust: {
      regulation: true,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: true,
    },
  },
  {
    rank: 13,
    slug: "lido",
    name: "Lido",
    domain: "lido.fi",
    badgeColor: "#38bdf8",
    grade: "B",
    jurisdiction: "Decentralized (Lido DAO)",
    since: "since 2020",
    coinsLabel: "1 coin",
    rate: null,
    matchSummary: "Same coin, product type, term and rate basis · 3/6",
    alternatives: ["Coinbase cbETH", "Mantle (mETH)"],
    trust: {
      regulation: false,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: true,
    },
  },
  {
    rank: 24,
    slug: "coindepo",
    name: "CoinDepo",
    domain: "coindepo.com",
    badgeColor: "#2563eb",
    grade: "D",
    jurisdiction: "Panama (CoinDepo Corp)",
    since: "since 2021",
    coinsLabel: "28 coins",
    rate: "15%",
    basis: "APR",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Gate.io Earn", "Binance Earn"],
    trust: {
      regulation: false,
      proofOfReserves: false,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: false,
    },
  },
  {
    rank: 25,
    slug: "earnpark",
    name: "EarnPark",
    domain: "earnpark.com",
    badgeColor: "#22c55e",
    grade: "D",
    jurisdiction: "British Virgin Islands (EarnPark Limited) · UK LLP",
    since: "since 2022",
    coinsLabel: "20 coins",
    rate: "5.0%",
    basis: "APY",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Toobit", "Bitget Earn"],
    trust: {
      regulation: false,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: false,
    },
  },
  {
    rank: 26,
    slug: "kucoin",
    name: "KuCoin",
    domain: "kucoin.com",
    badgeColor: "#10b981",
    grade: "D",
    jurisdiction: "Seychelles",
    since: "since 2017",
    coinsLabel: "60 coins",
    rate: "0.784%",
    basis: "APR",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Gate.io Earn", "Binance Earn"],
    trust: {
      regulation: false,
      proofOfReserves: true,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: false,
    },
  },
  {
    rank: 27,
    slug: "litank",
    name: "Litank",
    domain: "litank.io",
    badgeColor: "#eab308",
    grade: "D",
    jurisdiction: "British Virgin Islands",
    since: "since 2016",
    coinsLabel: "33 coins",
    rate: "3.2%",
    basis: "APR",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Gate.io Earn", "Binance Earn"],
    trust: {
      regulation: false,
      proofOfReserves: false,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: false,
    },
  },
  {
    rank: 28,
    slug: "ledn",
    name: "Ledn",
    domain: "ledn.io",
    badgeColor: "#3b82f6",
    grade: "D",
    jurisdiction: "Cayman Islands",
    since: "since 2018",
    coinsLabel: "2 coins",
    rate: "5.0%",
    basis: "APY",
    rateSubtext: "USDT · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["BingX Earn", "Bitget Earn"],
    trust: {
      regulation: false,
      proofOfReserves: true,
      flexibleWithdrawal: false,
      insuranceFund: false,
      trackRecord: false,
    },
  },
  {
    rank: 29,
    slug: "nebeus",
    name: "Nebeus",
    domain: "nebeus.com",
    badgeColor: "#16a34a",
    grade: "D",
    jurisdiction: "Spain (Nebeus Trading SL, Barcelona)",
    since: "since 2014",
    coinsLabel: "4 coins",
    rate: "4.0%",
    basis: "APY",
    rateSubtext: "USDC · flexible term",
    matchSummary: "Same coin, product type, term and rate basis · 6/6",
    alternatives: ["Bitget Earn", "WhiteBIT"],
    trust: {
      regulation: true,
      proofOfReserves: false,
      flexibleWithdrawal: false,
      insuranceFund: false,
      trackRecord: false,
    },
  },
  {
    rank: 30,
    slug: "lune-fi",
    name: "Lune.fi",
    domain: "lune.fi",
    badgeColor: "#0ea5e9",
    grade: "D",
    jurisdiction: "Seychelles (Lune International Holdings LTD)",
    since: "since 2021",
    coinsLabel: "4 coins",
    rate: "24%",
    basis: "APR",
    rateSubtext: "USDT · 30 day term",
    matchSummary: "Same coin, product type, term and rate basis · 1/6",
    alternatives: ["WhiteBIT", "Bybit Earn"],
    trust: {
      regulation: false,
      proofOfReserves: false,
      flexibleWithdrawal: true,
      insuranceFund: true,
      trackRecord: false,
    },
  },
  {
    rank: 31,
    slug: "robinhood",
    name: "Robinhood Crypto",
    domain: "robinhood.com",
    badgeColor: "#22c55e",
    grade: "D",
    jurisdiction: "USA (FinCEN MSB, state MTLs)",
    since: "since 2018",
    coinsLabel: "1 coin",
    rate: null,
    matchSummary: "Different terms only · 1",
    alternatives: ["KuCoin"],
    trust: {
      regulation: true,
      proofOfReserves: false,
      flexibleWithdrawal: false,
      insuranceFund: false,
      trackRecord: false,
    },
  },
  {
    rank: 32,
    slug: "bitfinex",
    name: "Bitfinex",
    domain: "bitfinex.com",
    badgeColor: "#16a34a",
    grade: "D",
    jurisdiction: "British Virgin Islands",
    since: "since 2012",
    coinsLabel: "16 coins",
    rate: null,
    matchSummary: "No matching offers",
    alternatives: [],
    trust: {
      regulation: false,
      proofOfReserves: false,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: false,
    },
  },
  {
    rank: 43,
    slug: "coinex",
    name: "CoinEx Earn",
    domain: "coinex.com",
    badgeColor: "#10b981",
    grade: "F",
    jurisdiction: "Hong Kong (ViaBTC Group)",
    since: "since 2017 · rates not published",
    coinsLabel: "",
    rate: null,
    matchSummary: "No matching offers",
    alternatives: [],
    trust: {
      regulation: false,
      proofOfReserves: true,
      flexibleWithdrawal: false,
      insuranceFund: false,
      trackRecord: false,
    },
  },
  {
    rank: 44,
    slug: "telegram-wallet",
    name: "Telegram Wallet",
    domain: "wallet.tg",
    badgeColor: "#0ea5e9",
    grade: "F",
    jurisdiction: "Panama (TG Wallet Inc.)",
    since: "since 2023 · rates not published",
    coinsLabel: "",
    rate: null,
    matchSummary: "No matching offers",
    alternatives: [],
    trust: {
      regulation: false,
      proofOfReserves: false,
      flexibleWithdrawal: true,
      insuranceFund: false,
      trackRecord: false,
    },
  },
  {
    rank: 45,
    slug: "youhodler",
    name: "YouHodler",
    domain: "youhodler.com",
    badgeColor: "#2563eb",
    grade: "F",
    jurisdiction: "Switzerland (YouHodler SA, Lausanne)",
    since: "since 2018 · rates not published",
    coinsLabel: "",
    rate: null,
    matchSummary: "No matching offers",
    alternatives: [],
    trust: {
      regulation: true,
      proofOfReserves: false,
      flexibleWithdrawal: false,
      insuranceFund: false,
      trackRecord: false,
    },
  },
];

const GRADE_STYLES: Record<SafetyGrade, string> = {
  A: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/40 dark:bg-[#22c55e]/10 dark:text-[#22c55e]",
  B: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#4ade80]",
  C: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-300",
  D: "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:border-orange-400/40 dark:bg-orange-400/10 dark:text-orange-300",
  F: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-400",
};

function PlatformLogo({ platform }: { platform: AlternativePlatform }) {
  // 3-tier fallback: /PLATFORM_LOGOS/<slug>.png -> Google favicon -> colored monogram
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (stage === 2) {
    return (
      <span
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10.5px] font-bold text-white"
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
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md border border-neutral-200 bg-white dark:border-white/[0.12] dark:bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={platform.name}
        className="h-4 w-4 object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
}

function TrustPill({ label, active }: { label: string; active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-medium ${
        active
          ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-[#22c55e]/35 dark:bg-[#22c55e]/10 dark:text-[#4ade80]"
          : "border-neutral-200 bg-neutral-100 text-neutral-500 dark:border-white/[0.08] dark:bg-[#090b0b] dark:text-[#7c848d]"
      }`}
    >
      {active ? (
        <Check className="h-3 w-3 shrink-0" />
      ) : (
        <X className="h-3 w-3 shrink-0" />
      )}
      {label}
    </span>
  );
}

export default function PlatformAlternativesPage() {
  const [query, setQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState<"ALL" | SafetyGrade>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLATFORMS.filter((p) => {
      if (gradeFilter !== "ALL" && p.grade !== gradeFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.jurisdiction.toLowerCase().includes(q) ||
        p.alternatives.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [query, gradeFilter]);

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Breadcrumb & Hero ============ */}
        <nav
          aria-label="Breadcrumb"
          className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#7c848d]`}
        >
          <Link href="/" className="hover:text-emerald-500">
            Home
          </Link>{" "}
          / <span className="text-neutral-800 dark:text-[#d1d5db]">Alternatives</span>
        </nav>

        <section className="mt-4 max-w-2xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>45 platforms · Sorted by safety</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[44px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[54px]`}
          >
            Platform alternatives
          </h1>

          <p className="mt-2.5 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Choose a platform to compare rates for the same coin, withdrawal
            rules and fees. Each list shows up to six alternatives.
          </p>
        </section>

        {/* ============ Filter Bar ============ */}
        <section className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search platform, jurisdiction, or alternative..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-3 text-[12.5px] text-neutral-950 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#101314] dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["ALL", "A", "B", "C", "D", "F"] as const).map((g) => {
              const active = gradeFilter === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`${plexMono.className} rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                      : "border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#9ca3af]"
                  }`}
                >
                  {g === "ALL" ? "All grades" : `Grade ${g}`}
                </button>
              );
            })}
          </div>
        </section>

        {/* ============ Ranked List ============ */}
        <section className="mt-9">
          <div
            className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Ranked
          </div>
          <h2
            className={`${instrumentSerif.className} mt-0.5 text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            Every platform, safest first
          </h2>

          <div className="mt-4 space-y-3">
            {filtered.map((p) => (
              <article
                key={p.slug}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 transition hover:border-emerald-500/35 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/35 sm:p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3">
                    <span
                      className={`${plexMono.className} mt-1 w-5 shrink-0 text-[11px] text-neutral-400 dark:text-[#6b7280]`}
                    >
                      {p.rank}
                    </span>
                    <PlatformLogo platform={p} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[14.5px] font-semibold text-neutral-950 dark:text-white">
                          {p.name}
                        </h3>
                        <span
                          className={`${plexMono.className} rounded border px-1.5 py-0.5 text-[9.5px] font-semibold ${GRADE_STYLES[p.grade]}`}
                        >
                          {p.grade}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
                        {p.jurisdiction} · {p.since}
                        {p.coinsLabel ? ` · ${p.coinsLabel}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    {p.rate ? (
                      <>
                        <div
                          className={`${plexMono.className} text-[14px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
                        >
                          {p.rate} {p.basis}
                        </div>
                        {p.rateSubtext && (
                          <div
                            className={`${plexMono.className} text-[10px] text-neutral-500 dark:text-[#7c848d]`}
                          >
                            {p.rateSubtext}
                          </div>
                        )}
                      </>
                    ) : (
                      <div
                        className={`${plexMono.className} text-[13px] text-neutral-400 dark:text-[#6b7280]`}
                      >
                        —
                      </div>
                    )}
                  </div>
                </div>

                {/* Match line + alternatives */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pl-8 text-[11px]">
                  <span className="text-neutral-500 dark:text-[#8b929a]">
                    {p.matchSummary}
                  </span>
                  {p.alternatives.length > 0 && (
                    <span className="font-medium text-emerald-600 dark:text-[#22c55e]">
                      {p.alternatives.join(", ")} →
                    </span>
                  )}
                </div>

                {/* Trust Pills */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 pl-8">
                  <TrustPill label="Regulation" active={p.trust.regulation} />
                  <TrustPill
                    label="Proof of Reserves"
                    active={p.trust.proofOfReserves}
                  />
                  <TrustPill
                    label="Flexible withdrawal"
                    active={p.trust.flexibleWithdrawal}
                  />
                  <TrustPill
                    label="Insurance Fund"
                    active={p.trust.insuranceFund}
                  />
                  <TrustPill
                    label="Track record (2+ years incident-free)"
                    active={p.trust.trackRecord}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ============ Footer Disclaimer ============ */}
        <footer className="mt-12 border-t border-neutral-200 pt-4 dark:border-white/[0.08]">
          <p className="text-[11.5px] text-neutral-500 dark:text-[#7c848d]">
            Not investment advice. Rates float; crypto assets are not
            government-insured; check the platform&apos;s availability in your
            country.
          </p>
        </footer>
      </div>
    </main>
  );
}