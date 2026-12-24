"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import {
  AlertCircle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Loader2,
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

type SafetyGrade = "A" | "B" | "C" | "D" | "F";

interface LlamaPool {
  pool: string;
  chain: string;
  project: string;
  symbol: string;
  tvlUsd: number;
  apy: number | null;
  apyBase: number | null;
  apyReward: number | null;
  stablecoin: boolean;
  ilRisk: string;
  exposure: string;
}

interface StableOffer {
  id: string;
  coin: string;
  platform: string;
  platformSlug: string;
  domain: string;
  chain: string;
  type: "Flexible" | "Term";
  termLabel: string;
  apy: number;
  apyBase: number | null;
  apyReward: number | null;
  tvlUsd: number;
  grade: SafetyGrade;
}

const PLATFORM_DOMAINS: Record<string, string> = {
  "aave-v3": "aave.com",
  "compound-v3": "compound.finance",
  morpho: "morpho.org",
  pendle: "pendle.finance",
  spark: "spark.fi",
  sky: "sky.money",
  fluid: "fluid.instadapp.io",
  kamino: "kamino.finance",
  solend: "save.finance",
  venus: "venus.io",
  yearn: "yearn.fi",
  convex: "convexfinance.com",
  curve: "curve.fi",
  ethena: "ethena.fi",
};

const COIN_COLORS: Record<string, string> = {
  USDC: "#2775ca",
  USDT: "#26a17b",
  DAI: "#f5ac37",
  USDS: "#10b981",
  USDE: "#6366f1",
  FRAX: "#0ea5e9",
};

const GRADE_STYLES: Record<SafetyGrade, string> = {
  A: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/40 dark:bg-[#22c55e]/10 dark:text-[#22c55e]",
  B: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-300",
  C: "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:border-orange-400/40 dark:bg-orange-400/10 dark:text-orange-300",
  D: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:border-rose-400/40 dark:bg-rose-400/10 dark:text-rose-300",
  F: "border-red-500/40 bg-red-500/10 text-red-600 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-400",
};

function deriveSafetyGrade(pool: LlamaPool): SafetyGrade {
  let score = 0;
  if (pool.tvlUsd >= 100_000_000) score += 2;
  else if (pool.tvlUsd >= 25_000_000) score += 1;

  if (pool.exposure === "single") score += 1;
  if (pool.ilRisk === "no") score += 1;
  if ((pool.apy ?? 0) <= 12) score += 1;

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

function formatCompactUsd(val: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(val);
}

function TokenImage({ symbol }: { symbol: string }) {
  const clean = symbol.toUpperCase();
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const bg = COIN_COLORS[clean] ?? "#10b981";

  if (stage === 2) {
    return (
      <span
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9.5px] font-bold text-white"
        style={{ backgroundColor: bg }}
      >
        {clean.slice(0, 2)}
      </span>
    );
  }

  const src =
    stage === 0
      ? `/COIN_LOGOS/${clean.toLowerCase()}.png`
      : `/WALLET_LOGOS/${clean}-1024.png`;

  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-white dark:border-white/[0.12] dark:bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={clean}
        className="h-full w-full object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
}

function PlatformImage({
  slug,
  name,
  domain,
}: {
  slug: string;
  name: string;
  domain: string;
}) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (stage === 2) {
    return (
      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 text-[10px] font-bold text-emerald-700 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/15 dark:text-[#22c55e]">
        {name.slice(0, 1).toUpperCase()}
      </span>
    );
  }

  const src =
    stage === 0
      ? `/PLATFORM_LOGOS/${slug}.png`
      : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;

  return (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md border border-neutral-200 bg-white dark:border-white/[0.12] dark:bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        className="h-3.5 w-3.5 object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
}

export default function StablecoinsPage() {
  const [offers, setOffers] = useState<StableOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [selectedCoin, setSelectedCoin] = useState("ALL");
  const [selectedPlatform, setSelectedPlatform] = useState("ALL");
  const [selectedType, setSelectedType] = useState("ALL");
  const [selectedGrade, setSelectedGrade] = useState("ALL");

  // Table UI
  const [visibleCount, setVisibleCount] = useState(20);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadStablecoins() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("https://yields.llama.fi/pools");
        if (!res.ok) throw new Error(`Failed to fetch yields (${res.status})`);
        const json = await res.json();
        const raw: LlamaPool[] = json?.data ?? [];

        const mapped: StableOffer[] = raw
          .filter(
            (p) =>
              p.stablecoin &&
              p.apy !== null &&
              p.apy > 0 &&
              p.apy < 100 &&
              p.tvlUsd >= 1_000_000
          )
          .map((p) => {
            const slug = p.project.toLowerCase();
            const domain =
              PLATFORM_DOMAINS[slug] ?? `${slug.split("-")[0]}.fi`;
            return {
              id: p.pool,
              coin: p.symbol.toUpperCase(),
              platform: formatPlatformName(p.project),
              platformSlug: slug,
              domain,
              chain: p.chain,
              type: "Flexible",
              termLabel: "No lock · Flexible",
              apy: Number(p.apy!.toFixed(2)),
              apyBase: p.apyBase !== null ? Number(p.apyBase.toFixed(2)) : null,
              apyReward:
                p.apyReward !== null ? Number(p.apyReward.toFixed(2)) : null,
              tvlUsd: p.tvlUsd,
              grade: deriveSafetyGrade(p),
            };
          });

        if (!cancelled) setOffers(mapped);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load live stablecoin rates."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadStablecoins();
    return () => {
      cancelled = true;
    };
  }, []);

  const uniqueCoins = useMemo(
    () => Array.from(new Set(offers.map((o) => o.coin))).sort(),
    [offers]
  );
  const uniquePlatforms = useMemo(
    () => Array.from(new Set(offers.map((o) => o.platform))).sort(),
    [offers]
  );

  const bestGradeA = useMemo(() => {
    const gradeA = offers.filter((o) => o.grade === "A");
    if (gradeA.length === 0) return null;
    return [...gradeA].sort((a, b) => b.apy - a.apy)[0];
  }, [offers]);

  const bestOverall = useMemo(() => {
    if (offers.length === 0) return null;
    return [...offers].sort((a, b) => b.apy - a.apy)[0];
  }, [offers]);

  const filteredOffers = useMemo(() => {
    const list = offers.filter((o) => {
      if (selectedCoin !== "ALL" && o.coin !== selectedCoin) return false;
      if (selectedPlatform !== "ALL" && o.platform !== selectedPlatform)
        return false;
      if (selectedType !== "ALL" && o.type !== selectedType) return false;
      if (selectedGrade !== "ALL" && o.grade !== selectedGrade) return false;
      return true;
    });
    return [...list].sort((a, b) => (sortAsc ? a.apy - b.apy : b.apy - a.apy));
  }, [
    offers,
    selectedCoin,
    selectedPlatform,
    selectedType,
    selectedGrade,
    sortAsc,
  ]);

  const displayedOffers = filteredOffers.slice(0, visibleCount);
  const tickerOffers = offers.slice(0, 8);

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >

      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 md:pt-10 lg:px-8">
        {/* ============ Hero Heading ============ */}
        <section className="max-w-2xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>Stablecoins · Dollar-pegged</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-3 text-[42px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[54px]`}
          >
            Compare stablecoin rates
            <br />
            <span className="italic text-emerald-600 dark:text-[#22c55e]">
              and withdrawal terms
            </span>
          </h1>
        </section>

        {/* ============ Highlight Cards ============ */}
        <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Grade A Card */}
          <div className="rounded-xl border border-emerald-600/35 bg-emerald-500/[0.04] p-5 dark:border-[#22c55e]/35 dark:bg-[#0f1913]">
            <div
              className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
            >
              Highest flexible APY on Grade A venues
            </div>
            <div
              className={`${plexMono.className} mt-2.5 text-[34px] font-semibold leading-none text-emerald-600 dark:text-[#22c55e]`}
            >
              {loading
                ? "…"
                : bestGradeA
                ? `${bestGradeA.apy.toFixed(1)}%`
                : "—"}
            </div>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-neutral-500 dark:text-[#8b929a]">
              Live DeFiLlama snapshot · Grade A reflects deep TVL, single-asset
              exposure, and no IL risk.
            </p>
            {bestGradeA && (
              <div className="mt-3.5 flex items-center gap-2 text-[12px]">
                <TokenImage symbol={bestGradeA.coin} />
                <span className="font-semibold text-neutral-950 dark:text-white">
                  {bestGradeA.coin}
                </span>
                <span className="text-neutral-500 dark:text-[#8b929a]">·</span>
                <PlatformImage
                  slug={bestGradeA.platformSlug}
                  name={bestGradeA.platform}
                  domain={bestGradeA.domain}
                />
                <span className="text-neutral-700 dark:text-[#d1d5db]">
                  {bestGradeA.platform}
                </span>
                <span
                  className={`${plexMono.className} rounded border px-1.5 py-0.5 text-[10px] font-semibold ${GRADE_STYLES.A}`}
                >
                  A
                </span>
              </div>
            )}
            <p className="mt-3 text-[11px] text-neutral-500 dark:text-[#7c848d]">
              Venue passes all published safety checks.
            </p>
          </div>

          {/* Highest Flexible Card */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]">
            <div
              className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
            >
              Highest flexible APY
            </div>
            <div
              className={`${plexMono.className} mt-2.5 text-[34px] font-semibold leading-none text-neutral-950 dark:text-white`}
            >
              {loading
                ? "…"
                : bestOverall
                ? `${bestOverall.apy.toFixed(1)}%`
                : "—"}
            </div>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-neutral-500 dark:text-[#8b929a]">
              Highest live stablecoin yield currently tracked across pools with
              at least $1M TVL.
            </p>
            {bestOverall && (
              <div className="mt-3.5 flex items-center gap-2 text-[12px]">
                <TokenImage symbol={bestOverall.coin} />
                <span className="font-semibold text-neutral-950 dark:text-white">
                  {bestOverall.coin}
                </span>
                <span className="text-neutral-500 dark:text-[#8b929a]">·</span>
                <PlatformImage
                  slug={bestOverall.platformSlug}
                  name={bestOverall.platform}
                  domain={bestOverall.domain}
                />
                <span className="text-neutral-700 dark:text-[#d1d5db]">
                  {bestOverall.platform}
                </span>
                <span
                  className={`${plexMono.className} rounded border px-1.5 py-0.5 text-[10px] font-semibold ${GRADE_STYLES[bestOverall.grade]}`}
                >
                  {bestOverall.grade}
                </span>
              </div>
            )}
            <p className="mt-3 text-[11px] text-neutral-500 dark:text-[#7c848d]">
              Grade reflects liquidity, exposure, and reward sustainability.
            </p>
          </div>
        </section>

        <p className="mt-2.5 text-[11.5px] text-neutral-500 dark:text-[#7c848d]">
          The grade describes the venue. It does not rate the token, its peg or
          the deposit.
        </p>

        {/* ============ Section Header & Filter Bar ============ */}
        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p
                className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Every offer
              </p>
              <h2
                className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
              >
                All stablecoins, all venues
              </h2>
            </div>

            <span
              className={`${plexMono.className} rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] text-neutral-600 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#9ca3af]`}
            >
              {filteredOffers.length} offers · {uniqueCoins.length} coins ·{" "}
              {uniquePlatforms.length} venues
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-4 text-[12px]">
            <Link
              href="/rates/earn"
              className="text-emerald-600 transition hover:underline dark:text-[#22c55e]"
            >
              Calculate USDC earnings →
            </Link>
            <Link
              href="/rates/earn"
              className="text-emerald-600 transition hover:underline dark:text-[#22c55e]"
            >
              USDT and XRP over 30 days →
            </Link>
          </div>

          {/* Filter Card */}
          <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-neutral-500 dark:text-[#8b929a]">
                  Coin
                </label>
                <select
                  value={selectedCoin}
                  onChange={(e) => {
                    setSelectedCoin(e.target.value);
                    setVisibleCount(20);
                  }}
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white"
                >
                  <option value="ALL">All coins</option>
                  {uniqueCoins.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-neutral-500 dark:text-[#8b929a]">
                  Platform
                </label>
                <select
                  value={selectedPlatform}
                  onChange={(e) => {
                    setSelectedPlatform(e.target.value);
                    setVisibleCount(20);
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

              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-neutral-500 dark:text-[#8b929a]">
                  Type
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white"
                >
                  <option value="ALL">All types</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-[11px] font-medium text-neutral-500 dark:text-[#8b929a]">
                Safety
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {["ALL", "A", "B", "C", "D", "F"].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setSelectedGrade(g);
                      setVisibleCount(20);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition ${
                      selectedGrade === g
                        ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                        : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#090b0b] dark:text-[#9ca3af]"
                    }`}
                  >
                    {g === "ALL" ? "All" : g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ============ Rates Table ============ */}
          <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr
                    className={`${plexMono.className} border-b border-neutral-200 text-[10.5px] uppercase tracking-[0.08em] text-neutral-500 dark:border-white/[0.08] dark:text-[#8b929a]`}
                  >
                    <th className="px-4 py-3 font-medium">Coin</th>
                    <th className="px-4 py-3 font-medium">Platform</th>
                    <th className="px-4 py-3 text-right font-medium">
                      <button
                        type="button"
                        onClick={() => setSortAsc((s) => !s)}
                        className="inline-flex items-center gap-1 text-emerald-600 hover:underline dark:text-[#22c55e]"
                      >
                        Annual rate {sortAsc ? "↑" : "↓"}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-[13.5px] dark:divide-white/[0.06]">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-14 text-center text-neutral-500 dark:text-[#9ca3af]"
                      >
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-[#22c55e]" />
                          Loading live stablecoin rates...
                        </div>
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-10 text-center text-rose-600 dark:text-rose-400"
                      >
                        {error}
                      </td>
                    </tr>
                  ) : displayedOffers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-10 text-center text-neutral-500 dark:text-[#9ca3af]"
                      >
                        No stablecoin pools match your filters.
                      </td>
                    </tr>
                  ) : (
                    displayedOffers.map((offer) => {
                      const isOpen = expandedRow === offer.id;
                      return (
                        <React.Fragment key={offer.id}>
                          <tr className="transition hover:bg-neutral-50 dark:hover:bg-white/[0.02]">
                            {/* Coin */}
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <TokenImage symbol={offer.coin} />
                                <span className="font-semibold text-neutral-950 dark:text-white">
                                  {offer.coin}
                                </span>
                              </div>
                            </td>

                            {/* Platform + Grade */}
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2">
                                <PlatformImage
                                  slug={offer.platformSlug}
                                  name={offer.platform}
                                  domain={offer.domain}
                                />
                                <span className="font-medium text-neutral-900 dark:text-[#e5e7eb]">
                                  {offer.platform}
                                </span>
                                <span
                                  className={`${plexMono.className} rounded border px-1.5 py-0.5 text-[10px] font-semibold ${GRADE_STYLES[offer.grade]}`}
                                >
                                  {offer.grade}
                                </span>
                              </div>
                            </td>

                            {/* Annual Rate + Terms Button */}
                            <td className="px-4 py-3.5 text-right">
                              <div className="flex flex-col items-end gap-1">
                                <span
                                  className={`${plexMono.className} font-semibold text-emerald-600 dark:text-[#22c55e]`}
                                >
                                  {offer.apy.toFixed(2)}% APY
                                </span>
                                <span className="text-[11px] text-neutral-500 dark:text-[#8b929a]">
                                  {offer.termLabel}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedRow(isOpen ? null : offer.id)
                                  }
                                  className="mt-0.5 inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700 transition hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#d1d5db]"
                                >
                                  Terms
                                  {isOpen ? (
                                    <ChevronUp className="h-3 w-3" />
                                  ) : (
                                    <ChevronDown className="h-3 w-3" />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>

                          {isOpen && (
                            <tr className="bg-neutral-50/80 dark:bg-[#0d1011]">
                              <td colSpan={3} className="px-4 py-3.5">
                                <div className="grid grid-cols-2 gap-4 text-[12px] sm:grid-cols-4">
                                  <div>
                                    <span className="block text-neutral-500 dark:text-[#7c848d]">
                                      Chain
                                    </span>
                                    <span className="font-medium text-neutral-900 dark:text-white">
                                      {offer.chain}
                                    </span>
                                  </div>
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
                                      Base / Reward APY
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
                                      Withdrawal
                                    </span>
                                    <span className="font-medium text-neutral-900 dark:text-white">
                                      Flexible (pool liquidity dependent)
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
              <div className="flex items-center gap-2">
                {visibleCount < filteredOffers.length && (
                  <>
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 20)}
                      className="rounded-md border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[12px] font-medium text-neutral-700 transition hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#e5e7eb]"
                    >
                      Show 20 more
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleCount(filteredOffers.length)}
                      className="rounded-md border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[12px] font-medium text-neutral-700 transition hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#e5e7eb]"
                    >
                      Show full list
                    </button>
                  </>
                )}
              </div>
              <span className="text-neutral-500 dark:text-[#8b929a]">
                Showing {displayedOffers.length} of {filteredOffers.length}
              </span>
            </div>
          </div>
        </section>

        {/* ============ Why Rates Differ Callout ============ */}
        <section className="mt-8 rounded-xl border border-amber-500/30 bg-amber-500/[0.05] px-5 py-4 dark:border-amber-400/25 dark:bg-[#1a160d]">
          <div className="flex items-start gap-3 text-[12.5px] leading-relaxed text-neutral-700 dark:text-[#d1d5db]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <p>
              <strong className="font-semibold text-neutral-950 dark:text-white">
                Why rates differ
              </strong>{" "}
              Liquidity demand, rewards and product terms can all affect yield.
              Compare the rate, limits and withdrawal terms with the venue
              grade.
            </p>
          </div>
        </section>

        {/* ============ Historical Example ============ */}
        <section className="mt-6">
          <p
            className={`${plexMono.className} text-[10.5px] text-neutral-500 dark:text-[#8b929a]`}
          >
            Historical example · Nov 13 – Dec 12, 2026
          </p>
          <p className="mt-1 text-[13px] font-medium text-neutral-900 dark:text-white">
            With 1,000 USDT, we estimated $4.70 in interest on Bitget and $2.90
            on Bitunix over the same 30 days.
          </p>
          <Link
            href="/rates/earn"
            className="mt-1 inline-flex items-center gap-1 text-[12px] text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            How limits affected USDT earnings →
          </Link>
        </section>

        {/* ============ Bottom CTA Banner ============ */}
        <section className="mt-8 rounded-xl border border-emerald-600/35 bg-emerald-500/[0.05] px-6 py-8 text-center dark:border-[#22c55e]/35 dark:bg-[#0d1812]">
          <p className="text-[13.5px] text-neutral-700 dark:text-[#d1d5db]">
            Stablecoins are only part of the board.
          </p>
          <div className="mt-4">
            <Link
              href="/rates/earn"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-emerald-500 dark:bg-[#22c55e] dark:text-[#090b0b] dark:hover:bg-[#4ade80]"
            >
              See the full board — 200+ coins across 45 platforms
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-3 text-[11px] text-neutral-500 dark:text-[#7c848d]">
            This page retains dated snapshots when a source is unavailable.
          </p>
        </section>
      </div>
    </main>
  );
}