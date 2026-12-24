"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { AlertTriangle, ArrowRight, Check, X } from "lucide-react";
import {
  fetchYieldscopeRates,
  flattenOffers,
  formatRatePercent,
  YIELDSCOPE_ATTRIBUTION_URL,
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

type Grade = "A" | "B" | "C" | "D" | "F";

interface PlatformProfile {
  slug: string;
  name: string;
  grade: Grade;
  score: string;
  jurisdiction: string;
  reg: boolean | null;
  por: boolean | null;
  flex: boolean | null;
  ins: boolean | null;
  track: boolean | null;
  rates: Record<string, string>;
}

const PLATFORMS: PlatformProfile[] = [
  {
    slug: "backpack",
    name: "Backpack Exchange",
    grade: "C",
    score: "3/5",
    jurisdiction: "UAE · Cyprus · USA",
    reg: true,
    por: true,
    flex: true,
    ins: false,
    track: false,
    rates: { USDT: "2.43% APY", USDC: "2.10% APY", BTC: "0.80% APR", ETH: "1.95% APY" },
  },
  {
    slug: "binance",
    name: "Binance Earn",
    grade: "C",
    score: "3/5",
    jurisdiction: "International · Dubai VARA",
    reg: false,
    por: true,
    flex: true,
    ins: true,
    track: false,
    rates: { USDT: "2.15% APR", USDC: "1.90% APR", BTC: "0.50% APR", ETH: "2.60% APY" },
  },
  {
    slug: "bybit",
    name: "Bybit Earn",
    grade: "C",
    score: "3/5",
    jurisdiction: "Dubai (VARA)",
    reg: true,
    por: false,
    flex: true,
    ins: false,
    track: true,
    rates: { USDT: "3.40% APR", USDC: "3.10% APR", BTC: "1.10% APR", ETH: "2.95% APR" },
  },
  {
    slug: "okx",
    name: "OKX Earn",
    grade: "B",
    score: "4/5",
    jurisdiction: "Seychelles · Dubai VARA",
    reg: true,
    por: true,
    flex: true,
    ins: true,
    track: false,
    rates: { USDT: "3.20% APY", USDC: "2.85% APY", BTC: "0.90% APR", ETH: "3.10% APY" },
  },
  {
    slug: "coinbase",
    name: "Coinbase Earn",
    grade: "A",
    score: "5/5",
    jurisdiction: "USA · Ireland",
    reg: true,
    por: true,
    flex: true,
    ins: true,
    track: true,
    rates: { USDT: "—", USDC: "4.10% APY", BTC: "—", ETH: "2.75% APY" },
  },
  {
    slug: "kraken",
    name: "Kraken Earn",
    grade: "B",
    score: "4/5",
    jurisdiction: "USA · UK · EU",
    reg: true,
    por: true,
    flex: true,
    ins: false,
    track: true,
    rates: { USDT: "4.50% APY", USDC: "4.25% APY", BTC: "0.40% APY", ETH: "3.80% APY" },
  },
];

const POPULAR_PAIRS: { left: string; right: string }[] = [
  { left: "bybit", right: "binance" },
  { left: "bybit", right: "okx" },
  { left: "binance", right: "coinbase" },
  { left: "coinbase", right: "kraken" },
];

const COMPARE_ASSETS = ["USDT", "USDC", "BTC", "ETH"] as const;

function toGrade(grade: string | null | undefined): Grade {
  const g = String(grade ?? "").toUpperCase();
  return g === "A" || g === "B" || g === "C" || g === "D" || g === "F" ? g : "C";
}

function formatAssetRate(
  ratePercent: number | null | undefined,
  rateBasis: string | null | undefined
): string {
  if (ratePercent == null) return "—";
  return `${formatRatePercent(ratePercent)}% ${
    String(rateBasis ?? "").toLowerCase() === "apr" ? "APR" : "APY"
  }`;
}

function gradeBadgeClass(grade: Grade) {
  switch (grade) {
    case "A":
      return "bg-emerald-500 text-[#090b0b]";
    case "B":
      return "bg-amber-400 text-[#090b0b]";
    case "C":
      return "bg-amber-400 text-[#090b0b]";
    case "D":
      return "bg-orange-400 text-[#090b0b]";
    case "F":
      return "bg-rose-500 text-white";
  }
}

function PlatformMonogram({ slug, name }: { slug: string; name: string }) {
  // 3-tier fallback: /PLATFORM_LOGOS/<slug>.png -> /logo.png -> monogram pill
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (stage === 2) {
    return (
      <span
        className={`${plexMono.className} inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm bg-amber-400 text-[9px] font-bold text-[#090b0b]`}
      >
        {name.slice(0, 1).toUpperCase()}
      </span>
    );
  }

  const src = stage === 0 ? `/PLATFORM_LOGOS/${slug}.png` : "/logo.png";

  return (
    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        className="h-full w-full object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
}

function CheckIcon({ ok }: { ok: boolean | null }) {
  if (ok === null) {
    return (
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.06] text-[10px] font-bold text-[#7c848d]">
        —
      </span>
    );
  }
  return ok ? (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
      <Check className="h-3 w-3" />
    </span>
  ) : (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
      <X className="h-3 w-3" />
    </span>
  );
}

export default function PlatformComparisonsPage() {
  const [firstSlug, setFirstSlug] = useState("backpack");
  const [secondSlug, setSecondSlug] = useState("binance");
  const [activePair, setActivePair] = useState<{ left: string; right: string } | null>(null);
  const [ratesPayload, setRatesPayload] = useState<YieldscopePayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadRates() {
      try {
        const payload = await fetchYieldscopeRates();
        if (!cancelled) setRatesPayload(payload);
      } catch {
        // keep static platform profiles as fallback
      }
    }
    loadRates();
    return () => {
      cancelled = true;
    };
  }, []);

  const dynamicPlatforms = useMemo<PlatformProfile[]>(() => {
    const staticSlugs = new Set(PLATFORMS.map((p) => p.slug));
    const best = new Map<string, string>();
    for (const offer of flattenOffers(ratesPayload)) {
      if (!(COMPARE_ASSETS as readonly string[]).includes(offer.asset)) continue;
      const key = `${offer.platformSlug}:${offer.asset}`;
      if (!best.has(key)) {
        best.set(key, formatAssetRate(offer.ratePercent, offer.rateBasis));
      }
    }

    const order: Record<Grade, number> = { A: 0, B: 1, C: 2, D: 3, F: 4 };
    return (ratesPayload?.platforms ?? [])
      .filter((platform) => platform?.slug && !staticSlugs.has(platform.slug))
      .map((platform) => ({
        slug: platform.slug,
        name: platform.name,
        grade: toGrade(platform.grade),
        score: "—",
        jurisdiction: platform.jurisdiction ?? "—",
        reg: null,
        por: null,
        flex: null,
        ins: null,
        track: null,
        rates: Object.fromEntries(
          COMPARE_ASSETS.map((asset) => [
            asset,
            best.get(`${platform.slug}:${asset}`) ?? "—",
          ])
        ),
      }))
      .sort((a, b) => order[a.grade] - order[b.grade] || a.name.localeCompare(b.name));
  }, [ratesPayload]);

  const platforms = useMemo(
    () => [...PLATFORMS, ...dynamicPlatforms],
    [dynamicPlatforms]
  );

  const leftPlatform = useMemo(
    () => platforms.find((p) => p.slug === (activePair?.left ?? firstSlug)) ?? platforms[0],
    [activePair, firstSlug, platforms]
  );

  const rightPlatform = useMemo(
    () => platforms.find((p) => p.slug === (activePair?.right ?? secondSlug)) ?? platforms[1],
    [activePair, secondSlug, platforms]
  );

  const handleCompare = (e: React.FormEvent) => {
    e.preventDefault();
    setActivePair({ left: firstSlug, right: secondSlug });
  };

  const applyPair = (left: string, right: string) => {
    setFirstSlug(left);
    setSecondSlug(right);
    setActivePair({ left, right });
  };

  return (
    <main
      className={`${inter.className} min-h-screen bg-[#090b0b] text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1000px] px-4 pb-20 pt-10 sm:px-6 md:pt-14 lg:px-8">
        {/* ============ Header ============ */}
        <header>
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
            <span>Compare · Head to head</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[46px] leading-[1.05] tracking-tight text-white sm:text-[56px]`}
          >
            Platform comparisons
          </h1>

          <p className="mt-2 text-[14px] text-[#9ca3af]">
            Pick two exchanges — get a full asset-by-asset breakdown
          </p>
        </header>

        {/* ============ Selector Form ============ */}
        <form
          onSubmit={handleCompare}
          className="mt-7 flex flex-col gap-3 md:flex-row md:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="first-platform"
              className={`${plexMono.className} block text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#8b929a]`}
            >
              First platform
            </label>
            <select
              id="first-platform"
              value={firstSlug}
              onChange={(e) => setFirstSlug(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.12] bg-[#101314] px-3.5 py-2.5 text-[13px] font-medium text-white outline-none transition focus:border-[#22c55e]"
            >
              {platforms.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div
            className={`${plexMono.className} pb-2.5 text-center text-[11px] font-medium uppercase tracking-[0.12em] text-[#7c848d]`}
          >
            vs
          </div>

          <div className="flex-1">
            <label
              htmlFor="second-platform"
              className={`${plexMono.className} block text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#8b929a]`}
            >
              Second platform
            </label>
            <select
              id="second-platform"
              value={secondSlug}
              onChange={(e) => setSecondSlug(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.12] bg-[#101314] px-3.5 py-2.5 text-[13px] font-medium text-white outline-none transition focus:border-[#22c55e]"
            >
              {platforms.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#16a34a] px-5 text-[13px] font-semibold text-white transition hover:bg-[#22c55e] hover:text-[#090b0b]"
          >
            Compare
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        {/* ============ Popular Comparisons ============ */}
        <section className="mt-7">
          <div
            className={`${plexMono.className} text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#8b929a]`}
          >
            Popular comparisons
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2.5">
            {POPULAR_PAIRS.map((pair) => {
              const left = platforms.find((p) => p.slug === pair.left)!;
              const right = platforms.find((p) => p.slug === pair.right)!;
              return (
                <button
                  key={`${pair.left}-${pair.right}`}
                  type="button"
                  onClick={() => applyPair(pair.left, pair.right)}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#101314] px-3 py-2 text-[12px] font-medium text-[#e5e7eb] transition hover:border-[#22c55e]/50"
                >
                  <span
                    className={`${plexMono.className} inline-flex h-4 w-4 items-center justify-center rounded-sm text-[9.5px] font-bold ${gradeBadgeClass(
                      left.grade
                    )}`}
                  >
                    {left.grade}
                  </span>
                  <span>{left.name}</span>
                  <span className={`${plexMono.className} text-[10px] text-[#7c848d]`}>
                    vs
                  </span>
                  <span>{right.name}</span>
                  <span
                    className={`${plexMono.className} inline-flex h-4 w-4 items-center justify-center rounded-sm text-[9.5px] font-bold ${gradeBadgeClass(
                      right.grade
                    )}`}
                  >
                    {right.grade}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ============ Head-to-Head Matrix ============ */}
        {activePair && (
          <section className="mt-8 rounded-xl border border-white/[0.08] bg-[#101314] p-5">
            <div className="grid grid-cols-1 gap-4 border-b border-white/[0.08] pb-4 sm:grid-cols-3 sm:items-center">
              <div className="flex items-center gap-2.5">
                <PlatformMonogram slug={leftPlatform.slug} name={leftPlatform.name} />
                <div>
                  <Link
                    href={`/platforms/${leftPlatform.slug}`}
                    className="text-[14px] font-semibold text-white hover:text-[#22c55e]"
                  >
                    {leftPlatform.name}
                  </Link>
                  <div className={`${plexMono.className} text-[10.5px] text-[#8b929a]`}>
                    Grade {leftPlatform.grade} · {leftPlatform.score} · {leftPlatform.jurisdiction}
                  </div>
                </div>
              </div>

              <div className={`${plexMono.className} text-center text-[11px] uppercase tracking-[0.14em] text-[#7c848d]`}>
                Side-by-side breakdown
              </div>

              <div className="flex items-center gap-2.5 sm:justify-end sm:text-right">
                <div>
                  <Link
                    href={`/platforms/${rightPlatform.slug}`}
                    className="text-[14px] font-semibold text-white hover:text-[#22c55e]"
                  >
                    {rightPlatform.name}
                  </Link>
                  <div className={`${plexMono.className} text-[10.5px] text-[#8b929a]`}>
                    Grade {rightPlatform.grade} · {rightPlatform.score} · {rightPlatform.jurisdiction}
                  </div>
                </div>
                <PlatformMonogram slug={rightPlatform.slug} name={rightPlatform.name} />
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-[12px]">
                <thead>
                  <tr className={`${plexMono.className} border-b border-white/[0.08] text-[10px] uppercase tracking-[0.1em] text-[#8b929a]`}>
                    <th className="py-2 font-medium">Metric / Check</th>
                    <th className="py-2 text-center font-medium">{leftPlatform.name}</th>
                    <th className="py-2 text-center font-medium">{rightPlatform.name}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {(["USDT", "USDC", "BTC", "ETH"] as const).map((asset) => (
                    <tr key={asset}>
                      <td className={`${plexMono.className} py-2.5 font-semibold text-white`}>
                        {asset} base rate
                      </td>
                      <td className={`${plexMono.className} py-2.5 text-center text-[#22c55e]`}>
                        {leftPlatform.rates[asset]}
                      </td>
                      <td className={`${plexMono.className} py-2.5 text-center text-[#22c55e]`}>
                        {rightPlatform.rates[asset]}
                      </td>
                    </tr>
                  ))}
                  {[
                    { label: "Regulation", l: leftPlatform.reg, r: rightPlatform.reg },
                    { label: "Proof of reserves", l: leftPlatform.por, r: rightPlatform.por },
                    { label: "Flexible withdrawal", l: leftPlatform.flex, r: rightPlatform.flex },
                    { label: "Insurance fund", l: leftPlatform.ins, r: rightPlatform.ins },
                    { label: "Clean track record", l: leftPlatform.track, r: rightPlatform.track },
                  ].map((check) => (
                    <tr key={check.label}>
                      <td className="py-2.5 text-[#d1d5db]">{check.label}</td>
                      <td className="py-2.5 text-center">
                        <CheckIcon ok={check.l} />
                      </td>
                      <td className="py-2.5 text-center">
                        <CheckIcon ok={check.r} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ============ Disclaimer ============ */}
        <footer className="mt-10 max-w-2xl space-y-3 text-[11px] leading-[1.6] text-[#7c848d]">
          <p className="flex items-start gap-1.5">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>
              Informational data only — not financial advice. Crypto earn,
              staking and lending carry risk of loss, including platform
              insolvency, hacks or frozen withdrawals. Rates are snapshots
              updated daily from exchange APIs and may differ from what you see
              at signup. Past rates don&apos;t guarantee future returns. Always
              do your own research before depositing.
            </span>
          </p>
          <p>
            Links to exchanges, wallets and cards go directly to the provider.
            YieldScope currently earns no referral commissions from these links.
          </p>
          <p>
            Rate and grade data by{" "}
            <a
              href={YIELDSCOPE_ATTRIBUTION_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[#22c55e] underline underline-offset-2"
            >
              YieldScope
            </a>
            .
          </p>
        </footer>
      </div>
    </main>
  );
}