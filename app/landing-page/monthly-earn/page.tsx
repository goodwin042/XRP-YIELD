"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  FileText,
  TrendingDown,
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
  display: "swap",
});

type FilterTab = "all" | "studies" | "archives";

interface ResearchStudy {
  slug: string;
  dateRange: string;
  tag: string;
  title: string;
  summary: string;
  metrics: { label: string; value: string; tone?: "good" | "warn" | "neutral" }[];
  featured?: boolean;
}

interface MonthlyArchive {
  id: string;
  month: string;
  title: string;
  archivedSeries: number;
  comparableSeries: number;
  excludedSeries: number;
  href: string;
}

const STUDIES: ResearchStudy[] = [
  {
    slug: "usdt-30-days",
    dateRange: "12 NOV – 12 DEC 2026",
    tag: "Stablecoin study",
    title: "Up to 11.6% a year on USDT. What does that pay in 30 days?",
    summary:
      "Compare 30 days of flexible USDT Earn on Bitget, Poloniex and Bitunix for $100, $1,000 and $10,000 using 90 daily quotes and their balance limits.",
    metrics: [
      { label: "Headline APR", value: "11.6%", tone: "good" },
      { label: "Daily quotes", value: "90", tone: "neutral" },
      { label: "Balance tiers", value: "$100 – $10k", tone: "neutral" },
    ],
    featured: true,
  },
  {
    slug: "xrp-drawdown",
    dateRange: "12 NOV – 12 DEC 2026",
    tag: "Drawdown",
    title: "XRP fell 22.75%. How much did Earn help?",
    summary:
      "We compared 30 days of flexible rates on USDT and XRP. On 1,000 XRP, the median estimate was just 0.295 XRP. Even the highest base rate in the sample covered less than 2% of the dollar loss.",
    metrics: [
      { label: "Price move", value: "-22.75%", tone: "warn" },
      { label: "Median yield", value: "0.295 XRP", tone: "neutral" },
      { label: "Loss covered", value: "< 2%", tone: "warn" },
    ],
  },
  {
    slug: "btc-weekly-drop",
    dateRange: "DECEMBER 3, 2026",
    tag: "Drawdown",
    title: "Bitcoin fell 13% in a week. How much did Earn help?",
    summary:
      "What happened to $1,000 between November 26 and December 3, 2026? We compare holding and Earn across 243 coins, including USDT and USDC.",
    metrics: [
      { label: "Price move", value: "-13.0%", tone: "warn" },
      { label: "Coins tracked", value: "243", tone: "neutral" },
      { label: "Base stake", value: "$1,000", tone: "neutral" },
    ],
  },
];

const ARCHIVES: MonthlyArchive[] = [
  {
    id: "nov-2026",
    month: "NOVEMBER 2026",
    title: "Earn rates: monthly archive",
    archivedSeries: 1883,
    comparableSeries: 1140,
    excludedSeries: 743,
    href: "/research/archive/2026-11",
  },
  {
    id: "oct-2026",
    month: "OCTOBER 2026",
    title: "Earn rates: monthly archive",
    archivedSeries: 1960,
    comparableSeries: 1225,
    excludedSeries: 735,
    href: "/research/archive/2026-10",
  },
];

function metricToneClass(tone?: "good" | "warn" | "neutral") {
  if (tone === "good") return "text-emerald-600 dark:text-[#22c55e]";
  if (tone === "warn") return "text-rose-600 dark:text-rose-400";
  return "text-neutral-950 dark:text-white";
}

export default function ResearchPage() {
  const [tab, setTab] = useState<FilterTab>("all");

  const featuredStudy = STUDIES[0];
  const secondaryStudies = STUDIES.slice(1);

  const showStudies = tab === "all" || tab === "studies";
  const showArchives = tab === "all" || tab === "archives";

  const totalArchived = useMemo(
    () => ARCHIVES.reduce((sum, a) => sum + a.archivedSeries, 0),
    []
  );

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-10 sm:px-6 md:pt-14 lg:px-8">
        {/* ============ Header ============ */}
        <header className="flex flex-col justify-between gap-6 border-b border-neutral-200 pb-8 dark:border-white/[0.08] md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div
              className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
              <span>YieldScope Research</span>
            </div>

            <h1
              className={`${instrumentSerif.className} mt-2.5 text-[46px] leading-[1.04] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
            >
              Monthly Earn rate research
            </h1>

            <p className="mt-3 text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
              What changed in the annual rates we recorded? Completed calendar
              months, downloadable snapshots and a method you can check.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "studies", label: "Case studies" },
                { id: "archives", label: "Archives" },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`${plexMono.className} rounded-lg border px-3 py-1.5 text-[11px] font-medium transition ${
                    active
                      ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                      : "border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#9ca3af] dark:hover:border-white/[0.2]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* ============ Case Studies ============ */}
        {showStudies && (
          <section className="mt-8 space-y-4">
            {/* Featured Lead Study */}
            <Link
              href={`/research/${featuredStudy.slug}`}
              className="group block rounded-2xl border border-emerald-600/30 bg-gradient-to-br from-emerald-500/[0.06] via-neutral-50 to-neutral-50 p-6 transition hover:border-emerald-500/60 dark:border-[#22c55e]/30 dark:from-[#0f1d15] dark:via-[#101314] dark:to-[#101314] dark:hover:border-[#22c55e]/60 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`${plexMono.className} inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-emerald-700 dark:border-[#22c55e]/35 dark:bg-[#22c55e]/10 dark:text-[#4ade80]`}
                  >
                    <BookOpen className="h-3 w-3" />
                    Featured · {featuredStudy.tag}
                  </span>
                  <span
                    className={`${plexMono.className} text-[10.5px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
                  >
                    {featuredStudy.dateRange}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-600 transition group-hover:translate-x-0.5 dark:text-[#22c55e]">
                  Read study
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <h2
                className={`${instrumentSerif.className} mt-4 text-[34px] leading-[1.1] text-neutral-950 dark:text-white sm:text-[40px]`}
              >
                {featuredStudy.title}
              </h2>

              <p className="mt-2.5 max-w-2xl text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
                {featuredStudy.summary}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-neutral-200/80 pt-5 dark:border-white/[0.08] sm:max-w-lg">
                {featuredStudy.metrics.map((m) => (
                  <div key={m.label}>
                    <div
                      className={`${plexMono.className} text-[10px] uppercase tracking-[0.08em] text-neutral-500 dark:text-[#7c848d]`}
                    >
                      {m.label}
                    </div>
                    <div
                      className={`${plexMono.className} mt-1 text-[18px] font-semibold ${metricToneClass(
                        m.tone
                      )}`}
                    >
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </Link>

            {/* Secondary 2-Column Studies */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {secondaryStudies.map((study) => (
                <Link
                  key={study.slug}
                  href={`/research/${study.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-neutral-50/70 p-5 transition hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/40 sm:p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`${plexMono.className} text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-600 dark:text-[#22c55e]`}
                      >
                        {study.dateRange}
                      </span>
                      <span
                        className={`${plexMono.className} inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[9.5px] font-medium uppercase text-rose-600 dark:border-rose-400/30 dark:text-rose-400`}
                      >
                        <TrendingDown className="h-3 w-3" />
                        {study.tag}
                      </span>
                    </div>

                    <h3
                      className={`${instrumentSerif.className} mt-3 text-[28px] leading-[1.12] text-neutral-950 transition group-hover:text-emerald-600 dark:text-white dark:group-hover:text-[#22c55e]`}
                    >
                      {study.title}
                    </h3>

                    <p className="mt-2.5 text-[13px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
                      {study.summary}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-neutral-200 pt-4 dark:border-white/[0.07]">
                    {study.metrics.map((m) => (
                      <div key={m.label}>
                        <div
                          className={`${plexMono.className} text-[9.5px] uppercase tracking-[0.06em] text-neutral-500 dark:text-[#7c848d]`}
                        >
                          {m.label}
                        </div>
                        <div
                          className={`${plexMono.className} mt-0.5 text-[14px] font-semibold ${metricToneClass(
                            m.tone
                          )}`}
                        >
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </Link>
              ))}
            </div>

            {/* Weekly Reports Banner */}
            <Link
              href="/rates/weekly"
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-5 transition hover:border-emerald-500/45 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/45 sm:flex-row sm:items-center sm:px-6"
            >
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#22c55e]">
                  <BarChart3 className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    className={`${instrumentSerif.className} text-[26px] leading-tight text-neutral-950 dark:text-white`}
                  >
                    Weekly Earn Rate Reports
                  </h3>
                  <p className="mt-0.5 text-[13px] text-neutral-600 dark:text-[#9ca3af]">
                    A dated report from our own recorded base-rate history. See
                    which comparable flexible rates rose, fell or stayed
                    unchanged.
                  </p>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-[12px] font-semibold text-neutral-900 transition group-hover:border-emerald-500/50 group-hover:text-emerald-600 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white dark:group-hover:border-[#22c55e]/50 dark:group-hover:text-[#22c55e]">
                Open board
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          </section>
        )}

        {/* ============ Monthly Archives ============ */}
        {showArchives && (
          <section className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div
                  className={`${plexMono.className} inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
                >
                  <Calendar className="h-3 w-3" />
                  Completed Calendar Months
                </div>
                <h2
                  className={`${instrumentSerif.className} mt-0.5 text-[32px] leading-tight text-neutral-950 dark:text-white`}
                >
                  Monthly archives
                </h2>
              </div>
              <span
                className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#7c848d]`}
              >
                {totalArchived.toLocaleString()} total series archived
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {ARCHIVES.map((archive) => {
                const comparablePct = Math.round(
                  (archive.comparableSeries / archive.archivedSeries) * 100
                );
                return (
                  <article
                    key={archive.id}
                    className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 transition hover:border-emerald-500/35 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/35"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`${plexMono.className} text-[10.5px] font-semibold uppercase tracking-[0.12em] text-emerald-600 dark:text-[#22c55e]`}
                        >
                          {archive.month}
                        </span>
                        <span
                          className={`${plexMono.className} text-[10.5px] text-neutral-500 dark:text-[#8b929a]`}
                        >
                          {comparablePct}% comparable
                        </span>
                      </div>

                      <h3
                        className={`${instrumentSerif.className} mt-1.5 text-[28px] leading-tight text-neutral-950 dark:text-white`}
                      >
                        {archive.title}
                      </h3>

                      <div className="mt-5 grid grid-cols-3 gap-3">
                        <div>
                          <div className="text-[10.5px] text-neutral-500 dark:text-[#7c848d]">
                            Archived series
                          </div>
                          <div
                            className={`${plexMono.className} mt-1 text-[22px] font-semibold text-neutral-950 dark:text-white`}
                          >
                            {archive.archivedSeries.toLocaleString()}
                          </div>
                        </div>

                        <div>
                          <div className="text-[10.5px] text-neutral-500 dark:text-[#7c848d]">
                            Comparable
                          </div>
                          <div
                            className={`${plexMono.className} mt-1 text-[22px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
                          >
                            {archive.comparableSeries.toLocaleString()}
                          </div>
                        </div>

                        <div>
                          <div className="text-[10.5px] text-neutral-500 dark:text-[#7c848d]">
                            Excluded
                          </div>
                          <div
                            className={`${plexMono.className} mt-1 text-[22px] font-semibold text-neutral-500 dark:text-[#9ca3af]`}
                          >
                            {archive.excludedSeries.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      {/* Coverage Bar */}
                      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-emerald-600 dark:bg-[#22c55e]"
                          style={{ width: `${comparablePct}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-6">
                      <Link
                        href={archive.href}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-[12px] font-semibold text-neutral-900 transition hover:border-emerald-500/50 hover:text-emerald-600 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white dark:hover:border-[#22c55e]/50 dark:hover:text-[#22c55e]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Read report
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ============ Bottom Links ============ */}
        <footer className="mt-12 flex flex-wrap items-center gap-6 border-t border-neutral-200 pt-5 text-[12.5px] font-medium dark:border-white/[0.08]">
          <Link
            href="/rates/weekly"
            className="inline-flex items-center gap-1.5 text-neutral-700 transition hover:text-emerald-600 dark:text-[#d1d5db] dark:hover:text-[#22c55e]"
          >
            See recent changes
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/rates/earn"
            className="inline-flex items-center gap-1.5 text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            See today&apos;s rates
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </footer>
      </div>
    </main>
  );
}