"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { ChevronDown, ChevronUp, Loader2, Search } from "lucide-react";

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
  apyPct30D: number | null;
}

interface DefiPool {
  id: string;
  symbol: string;
  project: string;
  projectLabel: string;
  chain: string;
  apy: number;
  apyBase: number | null;
  apyReward: number | null;
  tvlUsd: number;
  stablecoin: boolean;
  ilRisk: string;
  exposure: string;
  apyPct30D: number | null;
  sourceDate: string;
  rateNote: string | null;
}

function formatProjectName(project: string) {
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
    maximumFractionDigits: val >= 1_000_000_000 ? 1 : 0,
  }).format(val);
}

function getTodayUtcDate() {
  return new Date().toISOString().slice(0, 10);
}

export default function DefiPage() {
  const [pools, setPools] = useState<DefiPool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [observedDate, setObservedDate] = useState<string>(getTodayUtcDate());

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChain, setSelectedChain] = useState("ALL");
  const [stableOnly, setStableOnly] = useState(false);
  const [noIlRisk, setNoIlRisk] = useState(false);

  // Table state
  const [sortBy, setSortBy] = useState<"apy" | "tvl">("apy");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");
  const [visibleCount, setVisibleCount] = useState(20);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchDefiPools() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("https://yields.llama.fi/pools");
        if (!res.ok) throw new Error(`Failed to fetch DeFi pools (${res.status})`);
        const json = await res.json();
        const raw: LlamaPool[] = json?.data ?? [];
        const today = getTodayUtcDate();

        const cleaned: DefiPool[] = raw
          .filter(
            (p) =>
              p.apy !== null &&
              p.apy > 0 &&
              p.apy < 150 &&
              p.tvlUsd >= 100_000_000
          )
          .map((p) => {
            let rateNote: string | null = null;
            if (p.apyReward && p.apyBase === 0) rateNote = "Rewards only";
            else if (p.ilRisk === "yes") rateNote = "Pool fees";

            return {
              id: p.pool,
              symbol: p.symbol.toUpperCase(),
              project: p.project,
              projectLabel: formatProjectName(p.project),
              chain: p.chain,
              apy: Number(p.apy!.toFixed(2)),
              apyBase: p.apyBase !== null ? Number(p.apyBase.toFixed(2)) : null,
              apyReward:
                p.apyReward !== null ? Number(p.apyReward.toFixed(2)) : null,
              tvlUsd: p.tvlUsd,
              stablecoin: p.stablecoin,
              ilRisk: p.ilRisk,
              exposure: p.exposure,
              apyPct30D:
                p.apyPct30D !== null ? Number(p.apyPct30D.toFixed(2)) : null,
              sourceDate: today,
              rateNote,
            };
          });

        if (!cancelled) {
          setPools(cleaned);
          setObservedDate(today);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load DeFi pools."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchDefiPools();
    return () => {
      cancelled = true;
    };
  }, []);

  const chains = useMemo(
    () => Array.from(new Set(pools.map((p) => p.chain))).sort(),
    [pools]
  );

  // KPI Cards
  const topApyPool = useMemo(() => {
    if (pools.length === 0) return null;
    return [...pools].sort((a, b) => b.apy - a.apy)[0];
  }, [pools]);

  const topStablePool = useMemo(() => {
    const stables = pools.filter((p) => p.stablecoin);
    if (stables.length === 0) return null;
    return [...stables].sort((a, b) => b.apy - a.apy)[0];
  }, [pools]);

  const biggestPool = useMemo(() => {
    if (pools.length === 0) return null;
    return [...pools].sort((a, b) => b.tvlUsd - a.tvlUsd)[0];
  }, [pools]);

  const filteredPools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pools
      .filter((p) => {
        if (
          q &&
          !p.symbol.toLowerCase().includes(q) &&
          !p.projectLabel.toLowerCase().includes(q) &&
          !p.project.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (selectedChain !== "ALL" && p.chain !== selectedChain) return false;
        if (stableOnly && !p.stablecoin) return false;
        if (noIlRisk && p.ilRisk !== "no") return false;
        return true;
      })
      .sort((a, b) => {
        const mult = sortDir === "desc" ? -1 : 1;
        return sortBy === "apy"
          ? (a.apy - b.apy) * mult
          : (a.tvlUsd - b.tvlUsd) * mult;
      });
  }, [pools, searchQuery, selectedChain, stableOnly, noIlRisk, sortBy, sortDir]);

  const displayedPools = filteredPools.slice(0, visibleCount);

  const toggleSort = (col: "apy" | "tvl") => {
    if (sortBy === col) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(col);
      setSortDir("desc");
    }
  };

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Hero ============ */}
        <section className="max-w-2xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>DeFi · Rates and Source Dates</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-3 text-[44px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[54px]`}
          >
            On-chain yield,
            <br />
            <span className="italic text-emerald-600 dark:text-[#22c55e]">
              with sources you can check.
            </span>
          </h1>

          <p className="mt-3 text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Compare protocol rates, pool sizes and source dates.
          </p>
          <p
            className={`${plexMono.className} mt-2 text-[11px] leading-relaxed text-neutral-500 dark:text-[#7c848d]`}
          >
            Latest rate observation or source check: {observedDate} UTC
            <br />
            Dates differ by pool. Pool sizes (TVL) are sourced live from
            DeFiLlama.
          </p>
        </section>

        {/* ============ Summary Cards ============ */}
        <section className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Top APY */}
          <div className="rounded-xl border border-emerald-600/35 bg-emerald-500/[0.04] p-5 dark:border-[#22c55e]/35 dark:bg-[#0f1913]">
            <div
              className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
            >
              Top APY
            </div>
            <div
              className={`${plexMono.className} mt-2 text-[32px] font-semibold leading-none text-emerald-600 dark:text-[#22c55e]`}
            >
              {loading
                ? "…"
                : topApyPool
                ? `${topApyPool.apy.toFixed(1)}%`
                : "—"}
            </div>
            <div className="mt-2.5 text-[12px] text-neutral-700 dark:text-[#d1d5db]">
              {topApyPool
                ? `${topApyPool.symbol} · ${topApyPool.project}`
                : "—"}
            </div>
            <div
              className={`${plexMono.className} mt-3 text-[10.5px] text-neutral-500 dark:text-[#7c848d]`}
            >
              Rate checked or observed: {observedDate} UTC
            </div>
          </div>

          {/* Top Stablecoin */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]">
            <div
              className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
            >
              Top Stablecoin
            </div>
            <div
              className={`${plexMono.className} mt-2 text-[32px] font-semibold leading-none text-neutral-950 dark:text-white`}
            >
              {loading
                ? "…"
                : topStablePool
                ? `${topStablePool.apy.toFixed(1)}%`
                : "—"}
            </div>
            <div className="mt-2.5 text-[12px] text-neutral-700 dark:text-[#d1d5db]">
              {topStablePool
                ? `${topStablePool.symbol} · ${topStablePool.project}`
                : "—"}
            </div>
            <div
              className={`${plexMono.className} mt-3 text-[10.5px] text-neutral-500 dark:text-[#7c848d]`}
            >
              Rate checked or observed: {observedDate} UTC
            </div>
          </div>

          {/* Biggest Pool */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]">
            <div
              className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
            >
              Biggest Pool
            </div>
            <div
              className={`${plexMono.className} mt-2 text-[32px] font-semibold leading-none text-neutral-950 dark:text-white`}
            >
              {loading
                ? "…"
                : biggestPool
                ? formatCompactUsd(biggestPool.tvlUsd)
                : "—"}
            </div>
            <div className="mt-2.5 text-[12px] text-neutral-700 dark:text-[#d1d5db]">
              {biggestPool
                ? `${biggestPool.symbol} · ${biggestPool.project}`
                : "—"}
            </div>
            <div
              className={`${plexMono.className} mt-3 text-[10.5px] text-neutral-500 dark:text-[#7c848d]`}
            >
              Size last confirmed: {observedDate}
            </div>
          </div>
        </section>

        {/* ============ All DeFi Pools Table ============ */}
        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2
              className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
            >
              All DeFi pools
            </h2>
            <span
              className={`${plexMono.className} text-[11.5px] text-neutral-500 dark:text-[#8b929a]`}
            >
              {displayedPools.length} shown · {filteredPools.length} tracked
            </span>
          </div>

          {/* Filter Toolbar */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="Search pool or project..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(20);
                }}
                className="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-3 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#101314] dark:text-white"
              />
            </div>

            <select
              value={selectedChain}
              onChange={(e) => {
                setSelectedChain(e.target.value);
                setVisibleCount(20);
              }}
              aria-label="Filter by chain"
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-[12.5px] font-medium text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#101314] dark:text-white"
            >
              <option value="ALL">All chains</option>
              {chains.map((chain) => (
                <option key={chain} value={chain}>
                  {chain}
                </option>
              ))}
            </select>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-[12px] text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]">
              <input
                type="checkbox"
                checked={stableOnly}
                onChange={(e) => {
                  setStableOnly(e.target.checked);
                  setVisibleCount(20);
                }}
                className="h-3.5 w-3.5 rounded accent-emerald-600 dark:accent-[#22c55e]"
              />
              Stable only
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-[12px] text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]">
              <input
                type="checkbox"
                checked={noIlRisk}
                onChange={(e) => {
                  setNoIlRisk(e.target.checked);
                  setVisibleCount(20);
                }}
                className="h-3.5 w-3.5 rounded accent-emerald-600 dark:accent-[#22c55e]"
              />
              No IL risk
            </label>
          </div>

          {/* Table */}
          <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr
                    className={`${plexMono.className} border-b border-neutral-200 text-[10.5px] uppercase tracking-[0.08em] text-neutral-500 dark:border-white/[0.08] dark:text-[#8b929a]`}
                  >
                    <th className="px-4 py-3 font-medium">Pool</th>
                    <th className="px-4 py-3 text-right font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort("apy")}
                        className="inline-flex items-center gap-1 text-emerald-600 hover:underline dark:text-[#22c55e]"
                      >
                        Annual rate{" "}
                        {sortBy === "apy" ? (sortDir === "desc" ? "↓" : "↑") : "↕"}
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort("tvl")}
                        className="inline-flex items-center gap-1 hover:text-neutral-900 dark:hover:text-white"
                      >
                        TVL{" "}
                        {sortBy === "tvl" ? (sortDir === "desc" ? "↓" : "↑") : "↕"}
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
                          Loading live DeFi pools...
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
                  ) : displayedPools.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-10 text-center text-neutral-500 dark:text-[#9ca3af]"
                      >
                        No pools match your current filters.
                      </td>
                    </tr>
                  ) : (
                    displayedPools.map((pool) => {
                      const isOpen = expandedRow === pool.id;
                      return (
                        <React.Fragment key={pool.id}>
                          <tr className="transition hover:bg-neutral-50 dark:hover:bg-white/[0.02]">
                            {/* Pool */}
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-neutral-950 dark:text-white">
                                {pool.symbol}
                              </div>
                              <div className="mt-0.5 text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
                                {pool.projectLabel} · {pool.chain}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedRow(isOpen ? null : pool.id)
                                }
                                className="mt-1.5 inline-flex items-center gap-1 rounded border border-emerald-600/30 bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#22c55e]"
                              >
                                Details
                                {isOpen ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </button>
                            </td>

                            {/* Annual Rate */}
                            <td className="px-4 py-3.5 text-right align-top">
                              <div
                                className={`${plexMono.className} font-semibold text-emerald-600 dark:text-[#22c55e]`}
                              >
                                {pool.apy.toFixed(2)}% APY
                              </div>
                              {pool.rateNote && (
                                <div className="mt-0.5 text-[10.5px] text-neutral-500 dark:text-[#8b929a]">
                                  {pool.rateNote}
                                </div>
                              )}
                              <div
                                className={`${plexMono.className} mt-0.5 text-[10.5px] text-neutral-400 dark:text-[#6b7280]`}
                              >
                                {pool.sourceDate}
                              </div>
                            </td>

                            {/* TVL */}
                            <td className="px-4 py-3.5 text-right align-top">
                              <span
                                className={`${plexMono.className} font-medium text-neutral-900 dark:text-white`}
                              >
                                {formatCompactUsd(pool.tvlUsd)}
                              </span>
                            </td>
                          </tr>

                          {isOpen && (
                            <tr className="bg-neutral-50/80 dark:bg-[#0d1011]">
                              <td colSpan={3} className="px-4 py-3.5">
                                <div className="grid grid-cols-2 gap-4 text-[12px] sm:grid-cols-4">
                                  <div>
                                    <span className="block text-neutral-500 dark:text-[#7c848d]">
                                      Base / Reward APY
                                    </span>
                                    <span
                                      className={`${plexMono.className} font-medium text-neutral-900 dark:text-white`}
                                    >
                                      {pool.apyBase !== null
                                        ? `${pool.apyBase}%`
                                        : "—"}{" "}
                                      /{" "}
                                      {pool.apyReward !== null
                                        ? `${pool.apyReward}%`
                                        : "—"}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-neutral-500 dark:text-[#7c848d]">
                                      30-Day Change
                                    </span>
                                    <span
                                      className={`${plexMono.className} font-medium text-neutral-900 dark:text-white`}
                                    >
                                      {pool.apyPct30D !== null
                                        ? `${pool.apyPct30D > 0 ? "+" : ""}${pool.apyPct30D}%`
                                        : "—"}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-neutral-500 dark:text-[#7c848d]">
                                      Exposure
                                    </span>
                                    <span className="font-medium capitalize text-neutral-900 dark:text-white">
                                      {pool.exposure}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-neutral-500 dark:text-[#7c848d]">
                                      IL Risk
                                    </span>
                                    <span className="font-medium capitalize text-neutral-900 dark:text-white">
                                      {pool.ilRisk}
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
                {visibleCount < filteredPools.length && (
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
                      onClick={() => setVisibleCount(filteredPools.length)}
                      className="rounded-md border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[12px] font-medium text-neutral-700 transition hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#e5e7eb]"
                    >
                      Show full list
                    </button>
                  </>
                )}
              </div>
              <span className="text-neutral-500 dark:text-[#8b929a]">
                {displayedPools.length} / {filteredPools.length}
              </span>
            </div>
          </div>
        </section>

        {/* ============ Stability ≠ Safety Callout ============ */}
        <section className="mt-8 flex flex-col justify-between gap-4 rounded-xl border border-rose-500/30 bg-rose-500/[0.04] px-5 py-4 dark:border-rose-400/25 dark:bg-[#191112] sm:flex-row sm:items-center">
          <p className="text-[12.5px] leading-relaxed text-neutral-700 dark:text-[#d1d5db]">
            <strong className="font-semibold text-neutral-950 dark:text-white">
              Stability ≠ safety.
            </strong>{" "}
            The grade scores TVL, 30-day drift, IL and emissions share — it
            cannot see contract bugs. Smart-contract and depeg risk always
            apply.
          </p>
          <Link
            href="/rates/earn#how-we-check"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white px-3.5 py-1.5 text-[12px] font-medium text-neutral-900 transition hover:border-emerald-500/40 dark:border-white/[0.12] dark:bg-[#101314] dark:text-[#e5e7eb]"
          >
            The formula →
          </Link>
        </section>
      </div>
    </main>
  );
}