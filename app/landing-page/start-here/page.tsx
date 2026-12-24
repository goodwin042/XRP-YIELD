"use client";

import React from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  ShieldCheck,
  Sparkles,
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

interface SafetyCheckItem {
  code: string;
  title: string;
  body: string;
}

interface GradeLegendItem {
  grade: "A" | "B" | "C" | "D" | "F";
  score: string;
  summary: string;
  style: string;
}

interface StepItem {
  step: number;
  title: string;
  body: string;
  trap?: boolean;
}

const SAFETY_CHECKS: SafetyCheckItem[] = [
  {
    code: "01",
    title: "Regulation & licensing",
    body: "A licence or authorisation to provide the service from a recognised regulator (MiCA CASP, VARA, NYDFS, UK state money transmitter, MAS), listed in the official register — not the press release. Anti-money laundering registrations alone (FinCEN MSB, FINTRAC, AUSTRAC) do not count.",
  },
  {
    code: "02",
    title: "Proof of reserves",
    body: "A public reserve report with a date and source. Its scope may cover only certain assets and liabilities at a point in time.",
  },
  {
    code: "03",
    title: "Flexible withdrawal",
    body: "You can exit the base flexible product any time — no forced lockups on the flexible tier.",
  },
  {
    code: "04",
    title: "Insurance fund",
    body: "A dedicated protection fund or insurance policy covering user assets, with a public size.",
  },
  {
    code: "05",
    title: "Clean track record",
    body: "At least two years with no hacks, freezes or bail-ins. A missing point here means one of two things: the venue had incidents, or it is too young to have a record yet — and its own page says which. Incidents are listed with dates and sources.",
  },
];

const GRADE_LEGEND: GradeLegendItem[] = [
  {
    grade: "A",
    score: "5 of 5",
    summary: "Safest tier. Passes every check — where boring money belongs.",
    style:
      "border-emerald-500/45 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/45 dark:bg-[#22c55e]/10 dark:text-[#22c55e]",
  },
  {
    grade: "B",
    score: "4 of 5",
    summary: "Solid. One check failed — read which one on the platform page.",
    style:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-500 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#4ade80]",
  },
  {
    grade: "C",
    score: "3 of 5",
    summary: "Medium. Fine for active use; think twice before parking savings.",
    style:
      "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-300",
  },
  {
    grade: "D",
    score: "2 of 5",
    summary: "Risky. High rates here are compensation for risk, not generosity.",
    style:
      "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:border-orange-400/40 dark:bg-orange-400/10 dark:text-orange-300",
  },
  {
    grade: "F",
    score: "0–1 of 5",
    summary: "Avoid for meaningful amounts. Listed for transparency only.",
    style:
      "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-400",
  },
];

const STEPS: StepItem[] = [
  {
    step: 1,
    title: "Decide what you're depositing",
    body: "USDT and USDC target $1. Their market prices can fall below $1 and erase the interest earned. BTC and ETH have floating prices.",
  },
  {
    step: 2,
    title: "Read the grade before the rate",
    body: "Use the grade to see which checks passed. Check the asset, withdrawal rules and other terms before deciding.",
  },
  {
    step: 3,
    title: "Check the term and withdrawal rules",
    body: "Flexible Earn has no fixed end date. For a fixed-term product, check when it matures and whether you can exit early. For either type, check whether you lose interest, pay a fee or have to wait for your funds to be returned.",
  },
  {
    step: 4,
    title: "Trap #1: the 50%+ APY pool",
    body: "Triple-digit APYs are new-listing promos with tiny caps. They collapse to ~1–5% within 24–72 hours, usually right after the pool fills. If you see 50% today, assume 3% tomorrow.",
    trap: true,
  },
  {
    step: 5,
    title: "Trap #2: promo rate ≠ base rate",
    body: "A rate advertised for the first $100 can drop on the rest of the balance. Our summaries use base rates. The tables label limited promotions separately.",
    trap: true,
  },
];

export default function FirstCryptoYieldPage() {
  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-10 sm:px-6 md:pt-14 lg:px-8">
        {/* ============ Hero ============ */}
        <header className="max-w-3xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>10-minute path · Zero jargon</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-3 text-[48px] leading-[1.04] tracking-tight text-neutral-950 dark:text-white sm:text-[62px]`}
          >
            Your first crypto yield,
            <br />
            <span className="italic text-emerald-600 dark:text-[#22c55e]">
              what to check
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Five steps from &ldquo;I have some USDT&rdquo; to &ldquo;it pays me
            every day&rdquo; — with the two traps that cost beginners real money
            flagged on the way.
          </p>
        </header>

        {/* ============ What This Site Is For ============ */}
        <section className="mt-12">
          <div
            className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            New to crypto?
          </div>
          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            What this site is for
          </h2>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
            Crypto Earn rates change by asset, term and provider. YieldScope
            compares published rates with withdrawal terms and five platform
            checks. Check product eligibility and the risks of the asset and
            provider before depositing.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-3">
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]">
              <div
                className={`${plexMono.className} inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-600 dark:text-[#22c55e]`}
              >
                <Compass className="h-3.5 w-3.5" />
                What we do
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                Track base rates on 45 exchanges plus hundreds of DeFi pools
                daily, grade every platform A–F on five public safety checks,
                and flag promo spikes before they collapse.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]">
              <div
                className={`${plexMono.className} inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-600 dark:text-[#22c55e]`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                What we simplify
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                The answer to one question — &ldquo;where should my 2X
                seen?&rdquo; — in about 10 seconds instead of an evening of
                tabs, terms, and forum threads.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]">
              <div
                className={`${plexMono.className} inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-rose-600 dark:text-rose-400`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                What we don&apos;t do
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                Links to providers are direct. Paid placements are labelled
                separately. Rankings and grades are independent of commercial
                arrangements.
              </p>
            </div>
          </div>
        </section>

        {/* ============ A-F Grade Decoded ============ */}
        <section className="mt-14">
          <div
            className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Safety grades
          </div>
          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            The A–F grade, decoded
          </h2>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
            One point for each check a platform passes — five public,
            verifiable criteria. Here&apos;s every check, and what each letter
            means for your money.
          </p>

          <div
            className={`${plexMono.className} mt-6 text-[10px] uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]`}
          >
            The five checks
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {SAFETY_CHECKS.map((item) => (
              <article
                key={item.code}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <div
                  className={`${plexMono.className} text-[10.5px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
                >
                  {item.code}
                </div>
                <h3 className="mt-1.5 text-[13.5px] font-semibold text-neutral-950 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-[11px] leading-[1.58] text-neutral-600 dark:text-[#9ca3af]">
                  {item.body}
                </p>
              </article>
            ))}
          </div>

          <div
            className={`${plexMono.className} mt-7 text-[10px] uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]`}
          >
            What each letter means
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {GRADE_LEGEND.map((item) => (
              <div
                key={item.grade}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`${plexMono.className} inline-flex h-6 w-6 items-center justify-center rounded-md border text-[11.5px] font-bold ${item.style}`}
                  >
                    {item.grade}
                  </span>
                  <span
                    className={`${plexMono.className} text-[11px] font-semibold text-neutral-800 dark:text-[#d1d5db]`}
                  >
                    {item.score}
                  </span>
                </div>
                <p className="mt-2.5 text-[11.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <Link
              href="/measurement"
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-emerald-600 transition hover:underline dark:text-[#22c55e]"
            >
              How we operate
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* ============ First Deposit Step by Step ============ */}
        <section className="mt-14">
          <h2
            className={`${instrumentSerif.className} text-[36px] leading-tight text-neutral-950 dark:text-white`}
          >
            Your first deposit, step by step
          </h2>

          <div className="mt-5 space-y-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className={`flex items-start gap-4 rounded-xl border p-4 sm:px-5 ${
                  item.trap
                    ? "border-amber-500/30 bg-amber-500/[0.04] dark:border-amber-400/25 dark:bg-[#16130d]"
                    : "border-neutral-200 bg-neutral-50/70 dark:border-white/[0.08] dark:bg-[#101314]"
                }`}
              >
                <span
                  className={`${plexMono.className} mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11.5px] font-bold ${
                    item.trap
                      ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                      : "bg-emerald-600 text-white dark:bg-[#22c55e] dark:text-[#090b0b]"
                  }`}
                >
                  {item.step}
                </span>

                <div>
                  <h3 className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-neutral-950 dark:text-white">
                    {item.trap && (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                    )}
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Link
              href="/rates/earn"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-sm transition hover:bg-emerald-500 dark:bg-[#22c55e] dark:text-[#090b0b] dark:hover:bg-[#4ade80]"
            >
              See today&apos;s best rates
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/rates/calculator"
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-[12.5px] font-medium text-neutral-800 transition hover:border-emerald-500/40 dark:border-white/[0.12] dark:bg-[#101314] dark:text-[#e5e7eb]"
            >
              Calculate your yield
            </Link>
            <Link
              href="/research"
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-[12.5px] font-medium text-neutral-800 transition hover:border-emerald-500/40 dark:border-white/[0.12] dark:bg-[#101314] dark:text-[#e5e7eb]"
            >
              Read the guides
            </Link>
          </div>
        </section>

        {/* ============ Three Numbers ============ */}
        <section className="mt-14">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            If you remember three numbers
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
            <div className="rounded-xl border border-emerald-600/40 bg-emerald-500/[0.04] p-5 dark:border-[#22c55e]/40 dark:bg-[#0f1913]">
              <div
                className={`${plexMono.className} text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Sane stablecoin yield
              </div>
              <div
                className={`${plexMono.className} mt-2 text-[32px] font-semibold leading-none text-emerald-600 dark:text-[#22c55e]`}
              >
                4–8%
              </div>
              <p className="mt-2.5 text-[11.5px] text-neutral-600 dark:text-[#9ca3af]">
                on A/B-grade venues. Above ~12% — start asking what the catch
                is.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]">
              <div
                className={`${plexMono.className} text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Promo lifespan
              </div>
              <div
                className={`${plexMono.className} mt-2 text-[32px] font-semibold leading-none text-neutral-950 dark:text-white`}
              >
                24–72h
              </div>
              <p className="mt-2.5 text-[11.5px] text-neutral-600 dark:text-[#9ca3af]">
                Typical time before a 50%+ new-listing APY resets to single
                digits.
              </p>
            </div>

            <Link
              href="/rates/scenarios"
              className="group rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 transition hover:border-emerald-500/45 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/45"
            >
              <div
                className={`${plexMono.className} text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Bank comparison
              </div>
              <div
                className={`${instrumentSerif.className} mt-2 text-[32px] leading-none text-neutral-950 underline decoration-neutral-400 underline-offset-4 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-[#22c55e]`}
              >
                Compare returns
              </div>
              <p className="mt-2.5 text-[11.5px] text-neutral-600 dark:text-[#9ca3af]">
                Compare a specific bank account and Earn product using the same
                amount and period.
              </p>
            </Link>
          </div>
        </section>

        {/* ============ Footer Disclaimer ============ */}
        <footer className="mt-14 border-t border-neutral-200 pt-4 dark:border-white/[0.08]">
          <p className="text-[11.5px] text-neutral-500 dark:text-[#7c848d]">
            Not financial advice. We compare products and show the risks; the
            decision — and the risk — stays yours.
          </p>
        </footer>
      </div>
    </main>
  );
}