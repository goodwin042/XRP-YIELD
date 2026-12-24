"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { Check, Search, ShieldCheck, X } from "lucide-react";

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

interface VenueSafetyRow {
  rank: number;
  slug: string;
  name: string;
  jurisdiction: string;
  grade: Grade;
  passed: number;
  reg: boolean;
  por: boolean;
  flex: boolean;
  ins: boolean;
  track: boolean;
  rate?: string;
}

const VENUES: VenueSafetyRow[] = [
  { rank: 1, slug: "bingx", name: "BingX Earn", jurisdiction: "British Virgin Islands", grade: "A", passed: 5, reg: true, por: true, flex: true, ins: true, track: true, rate: "2.8 % APY · USDT" },
  { rank: 2, slug: "gate-io", name: "Gate.io Earn", jurisdiction: "Malta (MiCA) · Dubai VARA · Hong Kong · Italy · Bahamas", grade: "A", passed: 5, reg: true, por: true, flex: true, ins: true, track: true, rate: "1.62 % APR · USDT" },
  { rank: 3, slug: "bitvavo", name: "Bitvavo Staking", jurisdiction: "Netherlands (AFM, MiCA CASP)", grade: "A", passed: 5, reg: true, por: true, flex: true, ins: true, track: true },
  { rank: 4, slug: "coinbase", name: "Coinbase Earn", jurisdiction: "USA (NASDAQ: COIN), Ireland (CB Europe)", grade: "A", passed: 5, reg: true, por: true, flex: true, ins: true, track: true },
  { rank: 5, slug: "kraken", name: "Kraken Earn", jurisdiction: "USA (FinCEN MSB), UK (FCA), EU (MiFID)", grade: "B", passed: 4, reg: true, por: true, flex: true, ins: false, track: true, rate: "4.5 % APY · USDT" },
  { rank: 6, slug: "bitget", name: "Bitget Earn", jurisdiction: "Seychelles · Dubai VARA · Lithuania", grade: "B", passed: 4, reg: true, por: true, flex: true, ins: true, track: false, rate: "3.78 % APY · USDC" },
  { rank: 7, slug: "toobit", name: "Toobit", jurisdiction: "Cayman Islands; EU clients contract with Erymbel Sp. z o.o. (Poland)", grade: "B", passed: 4, reg: false, por: true, flex: true, ins: true, track: true, rate: "3.55 % APY · USDT" },
  { rank: 8, slug: "bitunix", name: "Bitunix", jurisdiction: "Not stated by Bitunix; CoinGecko lists Saint Vincent and the Grenadines", grade: "B", passed: 4, reg: false, por: true, flex: true, ins: true, track: true, rate: "2.9 % APR · USDC" },
  { rank: 9, slug: "whitebit", name: "WhiteBIT", jurisdiction: "Lithuania · Estonia VASP · EU MiCA (Austria)", grade: "B", passed: 4, reg: true, por: true, flex: true, ins: false, track: true, rate: "2.9 % APY · USDT" },
  { rank: 10, slug: "bitstamp", name: "Bitstamp", jurisdiction: "Luxembourg (MiCA) · UK FCA · US NYDFS BitLicense", grade: "B", passed: 4, reg: true, por: false, flex: true, ins: true, track: true },
  { rank: 11, slug: "coinbase-cbeth", name: "Coinbase cbETH", jurisdiction: "USA (Coinbase)", grade: "B", passed: 4, reg: true, por: true, flex: true, ins: false, track: true },
  { rank: 12, slug: "gemini", name: "Gemini", jurisdiction: "USA (New York Trust Company, NYDFS)", grade: "B", passed: 4, reg: true, por: true, flex: true, ins: false, track: true },
  { rank: 13, slug: "lido", name: "Lido", jurisdiction: "Decentralised (Lido DAO)", grade: "B", passed: 4, reg: false, por: true, flex: true, ins: true, track: true },
  { rank: 14, slug: "marinade", name: "Marinade", jurisdiction: "Decentralised (SOL)", grade: "B", passed: 4, reg: false, por: true, flex: true, ins: true, track: true },
  { rank: 15, slug: "nexo", name: "Nexo", jurisdiction: "EU (Lithuania), Switzerland", grade: "B", passed: 4, reg: true, por: true, flex: true, ins: false, track: true },
  { rank: 16, slug: "okx", name: "OKX Earn", jurisdiction: "Seychelles · Dubai VARA · Bahamas SCB", grade: "B", passed: 4, reg: true, por: true, flex: true, ins: true, track: false },
  { rank: 17, slug: "rocket-pool", name: "Rocket Pool", jurisdiction: "Decentralised", grade: "B", passed: 4, reg: false, por: true, flex: true, ins: true, track: true },
  { rank: 18, slug: "poloniex", name: "Poloniex", jurisdiction: "Panama (governing law of Poloniex's user agreement, revised 1 April 2026)", grade: "C", passed: 3, reg: false, por: true, flex: true, ins: false, track: true, rate: "2.0 % APY · USDC" },
  { rank: 19, slug: "backpack", name: "Backpack Exchange", jurisdiction: "UAE (Dubai VARA), Cyprus (CySEC), USA (FinCEN MSB)", grade: "C", passed: 3, reg: true, por: true, flex: true, ins: false, track: false, rate: "2.43 % APY · USDT" },
  { rank: 20, slug: "binance", name: "Binance Earn", jurisdiction: "International (Dubai VARA, Bahrain CBB)", grade: "C", passed: 3, reg: false, por: true, flex: true, ins: true, track: false, rate: "1.9 % APR · USDC" },
  { rank: 21, slug: "mexc", name: "MEXC Earn", jurisdiction: "Seychelles", grade: "C", passed: 3, reg: false, por: true, flex: true, ins: false, track: true, rate: "1.0 % APY · USDC" },
  { rank: 22, slug: "coinw", name: "CoinW", jurisdiction: "Union of Comoros (issuer of CoinW's Legal Statement)", grade: "C", passed: 3, reg: false, por: true, flex: true, ins: false, track: true, rate: "0.5 % APY · USDC" },
  { rank: 23, slug: "bison", name: "BISON", jurisdiction: "Germany (BaFin, MiCA CASP)", grade: "C", passed: 3, reg: true, por: false, flex: false, ins: true, track: true },
  { rank: 24, slug: "bitpanda", name: "Bitpanda Staking", jurisdiction: "Austria (FMA) · Germany (BaFin MiCA) · UK (FCA reg.)", grade: "C", passed: 3, reg: true, por: false, flex: true, ins: false, track: true },
  { rank: 25, slug: "bybit", name: "Bybit Earn", jurisdiction: "Dubai (VARA)", grade: "C", passed: 3, reg: true, por: false, flex: true, ins: false, track: true },
  { rank: 26, slug: "cryptocom", name: "Crypto.com", jurisdiction: "Singapore (MAS) · EU MiCA (Malta) · UK FCA · US FinCEN MSB", grade: "C", passed: 3, reg: true, por: false, flex: true, ins: false, track: true },
  { rank: 27, slug: "htx", name: "HTX", jurisdiction: "Seychelles (Huobi Global S.A.)", grade: "C", passed: 3, reg: false, por: true, flex: true, ins: false, track: true },
  { rank: 28, slug: "jito", name: "Jito", jurisdiction: "USA (Jito Foundation)", grade: "C", passed: 3, reg: false, por: true, flex: true, ins: false, track: true },
  { rank: 29, slug: "mantle-meth", name: "Mantle (mETH)", jurisdiction: "Decentralised (Mantle)", grade: "C", passed: 3, reg: false, por: true, flex: true, ins: false, track: true },
  { rank: 30, slug: "frax-sfrxeth", name: "Frax (sfrxETH)", jurisdiction: "Decentralised (Frax)", grade: "C", passed: 3, reg: false, por: true, flex: true, ins: false, track: true },
  { rank: 31, slug: "stakewise-oseth", name: "StakeWise (osETH)", jurisdiction: "Decentralised", grade: "C", passed: 3, reg: false, por: true, flex: true, ins: false, track: true },
  { rank: 32, slug: "uphold", name: "Uphold", jurisdiction: "USA (FinCEN MSB) · UK FCA · EU", grade: "C", passed: 3, reg: true, por: true, flex: false, ins: false, track: true },
  { rank: 33, slug: "coindepo", name: "CoinDepo", jurisdiction: "Panama (CoinDepo C.ORP)", grade: "D", passed: 2, reg: false, por: false, flex: true, ins: false, track: true, rate: "15 % APR · USDC" },
  { rank: 34, slug: "earnpark", name: "EarnPark", jurisdiction: "British Virgin Islands (EarnPark Limited) · UK LLP", grade: "D", passed: 2, reg: false, por: true, flex: true, ins: false, track: false, rate: "5.0 % APY · USDC" },
  { rank: 35, slug: "ledn", name: "Ledn", jurisdiction: "Cayman Islands", grade: "D", passed: 2, reg: false, por: true, flex: false, ins: false, track: true, rate: "5.0 % APY · USDC" },
  { rank: 36, slug: "nebeus", name: "Nebeus", jurisdiction: "Spain (Eminal Trading SL, Barcelona)", grade: "D", passed: 2, reg: true, por: false, flex: true, ins: false, track: false, rate: "4.0 % APY · USDC" },
  { rank: 37, slug: "litank", name: "Litank", jurisdiction: "British Virgin Islands (governing law of Litank's user agreement)", grade: "D", passed: 2, reg: false, por: false, flex: true, ins: false, track: true, rate: "3.2 % APR · USDC" },
  { rank: 38, slug: "bitrue", name: "Bitrue", jurisdiction: "Singapore (Bitrue Singapore Pte. Ltd.)", grade: "D", passed: 2, reg: false, por: false, flex: true, ins: false, track: true, rate: "2.5 % APR · USDC" },
  { rank: 39, slug: "kucoin", name: "KuCoin", jurisdiction: "Seychelles", grade: "D", passed: 2, reg: false, por: true, flex: true, ins: false, track: false, rate: "0.784 % APR · USDT" },
  { rank: 40, slug: "bitfinex", name: "Bitfinex", jurisdiction: "British Virgin Islands", grade: "D", passed: 2, reg: false, por: false, flex: true, ins: false, track: true },
  { rank: 41, slug: "lune-fi", name: "Lune.fi", jurisdiction: "Seychelles (Lune International Holdings LTD, IBC 250628 — claimed by the venue, not publicly verifiable)", grade: "D", passed: 2, reg: false, por: false, flex: true, ins: false, track: true },
  { rank: 42, slug: "robinhood", name: "Robinhood Crypto", jurisdiction: "USA (FinCEN MSB, state MTLs)", grade: "D", passed: 2, reg: true, por: false, flex: false, ins: false, track: true },
  { rank: 43, slug: "coinex", name: "CoinEx Earn", jurisdiction: "Hong Kong (ViaBTC Group)", grade: "F", passed: 1, reg: false, por: true, flex: false, ins: false, track: false },
  { rank: 44, slug: "telegram-wallet", name: "Telegram Wallet", jurisdiction: "Panama (TG Wallet Inc., built by The Open Platform)", grade: "F", passed: 1, reg: false, por: false, flex: true, ins: false, track: false },
  { rank: 45, slug: "youhodler", name: "YouHodler", jurisdiction: "Switzerland (Neufelder SA, Lausanne; group co. Raumont Ltd, Cyprus)", grade: "F", passed: 1, reg: false, por: false, flex: true, ins: false, track: false },
];

function gradePillStyle(grade: Grade) {
  switch (grade) {
    case "A":
      return "border-emerald-500/45 bg-emerald-500/10 text-emerald-400";
    case "B":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "C":
      return "border-amber-400/40 bg-amber-400/10 text-amber-300";
    case "D":
      return "border-orange-400/40 bg-orange-400/10 text-orange-300";
    case "F":
      return "border-rose-500/40 bg-rose-500/10 text-rose-400";
  }
}

function VenueLogo({ slug, name }: { slug: string; name: string }) {
  // 3-tier fallback: /PLATFORM_LOGOS/<slug>.png -> /logo.png -> monogram
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (stage === 2) {
    return (
      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-emerald-500/30 bg-emerald-500/10 text-[9px] font-bold text-emerald-400">
        {name.slice(0, 2).toUpperCase()}
      </span>
    );
  }

  const src = stage === 0 ? `/PLATFORM_LOGOS/${slug}.png` : "/logo.png";

  return (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded border border-white/10 bg-[#090b0b]">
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

function CheckCell({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
      <Check className="h-3 w-3" />
    </span>
  ) : (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-rose-500/10 text-rose-400">
      <X className="h-3 w-3" />
    </span>
  );
}

export default function SafetyDirectoryPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "ab" | "por">("all");

  const filteredVenues = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VENUES.filter((v) => {
      if (filter === "ab" && v.grade !== "A" && v.grade !== "B") return false;
      if (filter === "por" && !v.por) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.jurisdiction.toLowerCase().includes(q) ||
        v.grade.toLowerCase().includes(q)
      );
    });
  }, [query, filter]);

  const porVenues = useMemo(() => VENUES.filter((v) => v.por), []);
  const safestUsdtUsdc = useMemo(
    () => VENUES.filter((v) => v.passed >= 4 && v.rate),
    []
  );

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-9 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Header ============ */}
        <header>
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Ranked by safety</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2 text-[44px] leading-[1.05] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
          >
            Which crypto platform is actually safest?
          </h1>

          {/* Callout */}
          <div className="mt-5 rounded-r-xl border-l-2 border-emerald-600 bg-emerald-500/[0.06] px-5 py-4 text-[13px] leading-[1.6] text-neutral-800 dark:border-[#22c55e] dark:bg-[#0f1913] dark:text-[#d1d5db]">
            <p className="font-semibold text-neutral-950 dark:text-white">
              Of the 45 venues we track, 4 pass all five of our public safety
              checks — BingX Earn, Gate.io Earn, Bitvavo Staking, Coinbase Earn.
              Every grade below is a count, not an opinion: five checks, one
              point each.
            </p>
            <p className="mt-2 text-[12px] text-neutral-600 dark:text-[#9ca3af]">
              The highest listed USDT or USDC rate is 15 % APR · USDC at
              CoinDepo, grade D, with 2 of 5 checks passed. Among venues passing
              at least four checks, the highest rate is 4.5 % APY · USDT at
              Kraken Earn, grade B.
            </p>
          </div>

          <p className="mt-3.5 max-w-4xl text-[12px] leading-relaxed text-neutral-500 dark:text-[#8b929a]">
            Regulation, proof of reserves, withdrawal terms, insurance fund and
            track record. Each check on each venue&apos;s own page cites the
            evidence and links its source, so the score can be re-derived rather
            than trusted.
          </p>
        </header>

        {/* ============ Filter & Search Bar ============ */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: `All venues (${VENUES.length})` },
                { id: "ab", label: "Grades A–B" },
                { id: "por", label: `Proof of reserves (${porVenues.length})` },
              ] as const
            ).map((pill) => {
              const active = filter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  className={`${plexMono.className} rounded-lg border px-3 py-1.5 text-[11px] font-medium transition ${
                    active
                      ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                      : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#d1d5db]"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <label className="relative block w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search venue or jurisdiction..."
              className="w-full rounded-lg border border-neutral-200 bg-white py-1.5 pl-8 pr-3 text-[12px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#101314] dark:text-white"
            />
          </label>
        </div>

        {/* ============ Main Safety Matrix Table ============ */}
        <section className="mt-4 overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50/50 dark:border-white/[0.08] dark:bg-[#101314]">
          <table className="w-full min-w-[880px] border-collapse text-left">
            <thead>
              <tr
                className={`${plexMono.className} border-b border-neutral-200 text-[9.5px] uppercase tracking-[0.1em] text-neutral-500 dark:border-white/[0.08] dark:text-[#8b929a]`}
              >
                <th className="px-3.5 py-3 font-medium">#</th>
                <th className="px-3.5 py-3 font-medium">Venue</th>
                <th className="px-2 py-3 text-center font-medium">Grade</th>
                <th className="px-2 py-3 text-center font-medium">Passed</th>
                <th className="px-2 py-3 text-center font-medium">Regulation</th>
                <th className="px-2 py-3 text-center font-medium">
                  Proof of reserves
                </th>
                <th className="px-2 py-3 text-center font-medium">
                  Flexible withdrawal
                </th>
                <th className="px-2 py-3 text-center font-medium">
                  Insurance fund
                </th>
                <th className="px-2 py-3 text-center font-medium">
                  Track record
                </th>
                <th className="px-3.5 py-3 text-right font-medium">
                  Best base USDT/USDC
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-[12px] dark:divide-white/[0.06]">
              {filteredVenues.map((v) => (
                <tr
                  key={v.slug}
                  className="transition hover:bg-white/60 dark:hover:bg-white/[0.02]"
                >
                  <td
                    className={`${plexMono.className} px-3.5 py-3 text-[11px] text-neutral-500 dark:text-[#7c848d]`}
                  >
                    {v.rank}
                  </td>
                  <td className="max-w-[290px] px-3.5 py-3">
                    <Link
                      href={`/platforms/${v.slug}`}
                      className="flex items-center gap-2 font-semibold text-neutral-950 hover:text-emerald-600 dark:text-white dark:hover:text-[#22c55e]"
                    >
                      <VenueLogo slug={v.slug} name={v.name} />
                      <span>{v.name}</span>
                    </Link>
                    <div className="mt-0.5 text-[10px] leading-snug text-neutral-500 dark:text-[#7c848d]">
                      {v.jurisdiction}
                    </div>
                  </td>
                  <td className="px-2 py-3 text-center">
                    <span
                      className={`${plexMono.className} inline-flex h-5 min-w-5 items-center justify-center rounded border px-1.5 text-[10.5px] font-bold ${gradePillStyle(
                        v.grade
                      )}`}
                    >
                      {v.grade}
                    </span>
                  </td>
                  <td
                    className={`${plexMono.className} px-2 py-3 text-center text-[11px] font-medium text-emerald-600 dark:text-[#22c55e]`}
                  >
                    {v.passed}/5 ›
                  </td>
                  <td className="px-2 py-3 text-center">
                    <CheckCell ok={v.reg} />
                  </td>
                  <td className="px-2 py-3 text-center">
                    <CheckCell ok={v.por} />
                  </td>
                  <td className="px-2 py-3 text-center">
                    <CheckCell ok={v.flex} />
                  </td>
                  <td className="px-2 py-3 text-center">
                    <CheckCell ok={v.ins} />
                  </td>
                  <td className="px-2 py-3 text-center">
                    <CheckCell ok={v.track} />
                  </td>
                  <td
                    className={`${plexMono.className} whitespace-nowrap px-3.5 py-3 text-right text-[11px] text-neutral-700 dark:text-[#d1d5db]`}
                  >
                    {v.rate ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* ============ Notes & Methodology Link ============ */}
        <div className="mt-4 space-y-1.5 text-[11px] text-neutral-500 dark:text-[#7c848d]">
          <p>
            Base rates only — no promo tiers, no teaser headline numbers. A dash
            means we track no flexible dollar product at that venue, not that it
            pays nothing.
          </p>
          <p>
            How each check is decided, and what would change a grade:{" "}
            <Link
              href="/measurement"
              className="text-emerald-600 underline dark:text-[#22c55e]"
            >
              read the methodology
            </Link>
            .
          </p>
        </div>

        {/* ============ Proof of Reserves Summary ============ */}
        <section className="mt-10">
          <h2 className="text-[16px] font-semibold text-neutral-950 dark:text-white">
            Which venues publish proof of reserves? {porVenues.length} of{" "}
            {VENUES.length}
          </h2>
          <p className="mt-1 text-[12px] text-neutral-600 dark:text-[#9ca3af]">
            These {porVenues.length} venues out of the {VENUES.length} we track
            publish a proof-of-reserves attestation. Each name links to the page
            where the check is scored and the source cited, so the grade can be
            re-derived rather than taken on trust.
          </p>

          <ul className="mt-3 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-neutral-50/60 dark:divide-white/[0.06] dark:border-white/[0.08] dark:bg-[#101314]">
            {porVenues.map((v) => (
              <li
                key={`por-${v.slug}`}
                className="flex items-center justify-between px-4 py-2 text-[12px]"
              >
                <div className="flex items-center gap-2">
                  <Link
                    href={`/platforms/${v.slug}`}
                    className="font-medium text-neutral-900 hover:text-emerald-600 dark:text-white dark:hover:text-[#22c55e]"
                  >
                    {v.name}
                  </Link>
                  <span
                    className={`${plexMono.className} inline-flex h-4 min-w-4 items-center justify-center rounded border px-1 text-[9.5px] font-bold ${gradePillStyle(
                      v.grade
                    )}`}
                  >
                    {v.grade}
                  </span>
                </div>
                {v.rate && (
                  <span
                    className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#9ca3af]`}
                  >
                    {v.rate}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* ============ Safest Place to Earn USDT/USDC ============ */}
        <section className="mt-10">
          <h2 className="text-[16px] font-semibold text-neutral-950 dark:text-white">
            Safest place to earn on USDT and USDC
          </h2>
          <p className="mt-1 text-[12px] text-neutral-600 dark:text-[#9ca3af]">
            Venues are ranked by checks passed. Each listed venue passes at
            least four of five. Rates are for flexible base USDT or USDC offers.
          </p>

          <ul className="mt-3 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-neutral-50/60 dark:divide-white/[0.06] dark:border-white/[0.08] dark:bg-[#101314]">
            {safestUsdtUsdc.map((v) => (
              <li
                key={`safe-${v.slug}`}
                className="flex items-center justify-between px-4 py-2 text-[12px]"
              >
                <div className="flex items-center gap-2">
                  <Link
                    href={`/platforms/${v.slug}`}
                    className="font-medium text-neutral-900 hover:text-emerald-600 dark:text-white dark:hover:text-[#22c55e]"
                  >
                    {v.name}
                  </Link>
                  <span
                    className={`${plexMono.className} inline-flex h-4 min-w-4 items-center justify-center rounded border px-1 text-[9.5px] font-bold ${gradePillStyle(
                      v.grade
                    )}`}
                  >
                    {v.grade}
                  </span>
                </div>
                <span
                  className={`${plexMono.className} text-[11px] text-emerald-600 dark:text-[#22c55e]`}
                >
                  {v.rate}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="mt-8 border-t border-neutral-200 pt-4 text-[11px] text-neutral-500 dark:border-white/[0.08] dark:text-[#7c848d]">
          Rates are footing snapshots and change without notice. Not financial
          advice.
        </footer>
      </div>
    </main>
  );
}
