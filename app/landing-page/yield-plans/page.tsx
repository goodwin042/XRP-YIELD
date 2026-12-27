"use client";

import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { Zap, TrendingUp, ShieldCheck, Bot, Star, Check, ArrowRight } from "lucide-react";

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

const plans = [
  {
    id: 1,
    name: "30-Day Plan",
    min: 100,
    max: 1_000_000,
    roi: 5,
    duration: 30,
    icon: Zap,
    badge: null,
    perks: [
      "Term: 30 Days",
      "Rewards: 5% APY",
      "Early Withdrawal: No",
      "Fixed-term XRP custody",
    ],
  },
  {
    id: 2,
    name: "90-Day Plan",
    min: 1_000,
    max: 5_000_000,
    roi: 8,
    duration: 90,
    icon: TrendingUp,
    badge: "Popular",
    perks: [
      "Term: 90 Days",
      "Rewards: 8% APY",
      "Early Withdrawal: No",
      "Fixed-term XRP custody",
    ],
  },
  {
    id: 3,
    name: "180-Day Plan",
    min: 10_000,
    max: 50_000_000,
    roi: 12,
    duration: 180,
    icon: ShieldCheck,
    badge: null,
    perks: [
      "Term: 180 Days",
      "Rewards: 12% APY",
      "Early Withdrawal: No",
      "Fixed-term XRP custody",
    ],
  },
  {
    id: 4,
    name: "365-Day Plan",
    min: 100_000,
    max: 100_000_000,
    roi: 20,
    duration: 365,
    icon: Bot,
    badge: "Highest APY",
    perks: [
      "Term: 365 Days",
      "Rewards: 20% APY",
      "Early Withdrawal: No",
      "Fixed-term XRP custody",
    ],
  },
];

export default function YieldPlansPage() {
  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-10 sm:px-6 md:pt-14 lg:px-8">
        {/* ============ Header ============ */}
        <header className="mx-auto max-w-2xl text-center">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>Yield Plans</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[46px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
          >
            Choose Your XRP Yield Plan
          </h1>

          <p className="mt-2.5 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Fixed-term XRP plans with rewards distributed daily. Minimum 100
            XRP to 100,000,000 XRP.
          </p>
        </header>

        {/* ============ Plans Grid ============ */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const estProfit =
              plan.min * (plan.roi / 100) * (plan.duration / 365);
            const featured = !!plan.badge;

            return (
              <div
                key={plan.id}
                className={`flex flex-col rounded-2xl border bg-neutral-50/70 p-5 dark:bg-[#101314] ${
                  featured
                    ? "border-emerald-600/40 dark:border-[#22c55e]/40"
                    : "border-neutral-200 dark:border-white/[0.08]"
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-[15px] font-semibold text-neutral-950 dark:text-white">
                        {plan.name}
                      </h2>
                      <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-[#8b929a]">
                        Min {plan.min.toLocaleString()} XRP
                        {plan.max ? ` · Max ${plan.max.toLocaleString()} XRP` : ""}
                      </p>
                    </div>
                  </div>

                  {plan.badge && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-600/30 bg-emerald-600/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#22c55e]">
                      <Star className="h-3 w-3 fill-current" />
                      {plan.badge}
                    </span>
                  )}
                </div>

                {/* APY */}
                <div className="mt-5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]">
                    Annual Yield Rate (APY)
                  </p>
                  <p className="mt-1 text-[36px] font-semibold leading-none tracking-tight text-emerald-600 dark:text-[#22c55e]">
                    {plan.roi}%
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400"
                      style={{ width: `${(plan.roi / 20) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[12px] text-neutral-500 dark:text-[#8b929a]">
                    {plan.duration}-day term
                  </p>
                </div>

                {/* Example */}
                <p className="mt-4 rounded-xl border border-emerald-600/15 bg-emerald-600/[0.06] px-3 py-2 text-center text-[12px] leading-relaxed text-neutral-600 dark:border-[#22c55e]/15 dark:bg-[#22c55e]/[0.06] dark:text-[#9ca3af]">
                  {plan.min.toLocaleString()} XRP →{" "}
                  <span className="font-semibold text-emerald-700 dark:text-[#22c55e]">
                    +{estProfit.toFixed(2)} XRP
                  </span>{" "}
                  rewards in {plan.duration} days
                </p>

                {/* Perks */}
                <ul className="mt-4 flex-1 space-y-2 border-t border-neutral-200 pt-4 dark:border-white/[0.08]">
                  {plan.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2.5 text-[13px] leading-snug text-neutral-700 dark:text-[#d1d5db]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-[#22c55e]" />
                      {perk}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Link
                  href="/auth-page/register"
                  className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-[14px] font-semibold transition ${
                    featured
                      ? "bg-[#1d8f47] text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] hover:bg-[#22a352]"
                      : "border border-neutral-300 text-neutral-900 hover:bg-neutral-100 dark:border-white/15 dark:text-white dark:hover:bg-white/[0.06]"
                  }`}
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* ============ Disclaimer ============ */}
        <p className="mx-auto mt-10 max-w-2xl text-center text-[12.5px] leading-relaxed text-neutral-500 dark:text-[#8b929a]">
          Estimates only. Returns are variable and not guaranteed, and you can
          lose some or all of your funds. Rates shown are annual percentage
          yields (APY) for the stated fixed term.
        </p>

        {/* ============ Footer Stamp ============ */}
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-5 dark:border-white/[0.08]">
          <span
            className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#7c848d]`}
          >
            Last updated: 2026-12-27
          </span>
          <Link
            href="/landing-page/terms"
            className="text-[12px] font-medium text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            Terms of Service
          </Link>
        </footer>
      </div>
    </main>
  );
}
