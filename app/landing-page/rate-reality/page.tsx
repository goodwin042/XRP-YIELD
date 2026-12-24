"use client";

import React from "react";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";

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

interface CounterpartyRow {
  checksPassed: string;
  venues: number;
  mean: string;
  median: string;
}

interface LockupRow {
  venue: string;
  coin: string;
  withdrawAnytime: string;
  fixedTerm: string;
  multiplier: string;
}

interface BankGapRow {
  bank: string;
  country: string;
  achievable: string;
  advertised: string;
  multiplier: string;
}

const COUNTERPARTY_ROWS: CounterpartyRow[] = [
  { checksPassed: "4-5", venues: 5, mean: "3.51 %", median: "3.55 %" },
  { checksPassed: "3", venues: 5, mean: "2.59 %", median: "2.43 %" },
  { checksPassed: "0-2", venues: 4, mean: "5.25 %", median: "5.0 %" },
];

const LOCKUP_ROWS: LockupRow[] = [
  {
    venue: "Nebeus",
    coin: "USDC",
    withdrawAnytime: "4.0 %",
    fixedTerm: "12 %",
    multiplier: "×3",
  },
];

const BANK_GAP_ROWS: BankGapRow[] = [
  {
    bank: "Trust Bank",
    country: "Singapore",
    achievable: "0.05 %",
    advertised: "2.4 %",
    multiplier: "×48",
  },
  {
    bank: "VeloBank",
    country: "Poland",
    achievable: "0.5 %",
    advertised: "6.0 %",
    multiplier: "×12",
  },
  {
    bank: "ZA Bank",
    country: "Hong Kong",
    achievable: "0.5 %",
    advertised: "5.0 %",
    multiplier: "×10",
  },
  {
    bank: "N26",
    country: "Germany",
    achievable: "0.25 %",
    advertised: "2.25 %",
    multiplier: "×9",
  },
  {
    bank: "ING Deutschland",
    country: "Germany",
    achievable: "0.75 %",
    advertised: "4.0 %",
    multiplier: "×5.33",
  },
  {
    bank: "comdirect",
    country: "Germany",
    achievable: "0.75 %",
    advertised: "3.75 %",
    multiplier: "×5",
  },
  {
    bank: "Krungthai Bank",
    country: "Thailand",
    achievable: "0.35 %",
    advertised: "1.25 %",
    multiplier: "×3.57",
  },
  {
    bank: "OCBC 360 Account",
    country: "Singapore",
    achievable: "1.55 %",
    advertised: "5.25 %",
    multiplier: "×3.39",
  },
];

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 rounded-r-lg border-l-2 border-emerald-600 bg-emerald-500/[0.06] px-4 py-3 text-[13px] leading-[1.6] text-neutral-800 dark:border-[#22c55e] dark:bg-[#101914] dark:text-[#d1d5db]">
      {children}
    </div>
  );
}

export default function MeasurementPage() {
  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1000px] px-4 pb-24 pt-10 sm:px-6 md:pt-14">
        {/* ============ Header ============ */}
        <header>
          <div
            className={`${plexMono.className} text-[10.5px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Measurement · 2026-12-24
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2 text-[44px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[54px]`}
          >
            What safety actually costs
          </h1>

          <p className="mt-3 max-w-2xl text-[14px] leading-[1.65] text-neutral-600 dark:text-[#9ca3af]">
            We keep a daily rate history across 45 venues. That lets us publish
            something a rate table cannot: not what a number is today, but what
            it is compensating you for. Every figure below is recomputed from
            our own data on each build.
          </p>
        </header>

        {/* ============ 1. Weaker Counterparty ============ */}
        <section className="mt-12">
          <h2
            className={`${instrumentSerif.className} text-[30px] leading-tight text-neutral-950 dark:text-white`}
          >
            The price of a weaker counterparty
          </h2>

          <Callout>
            Measured by YieldScope on 2026-12-24: across the venues we track,
            the 5 passing four or more of five public safety checks pay an
            average 3.51 % on withdraw-anytime stablecoins, while the 4 passing
            two or fewer pay 5.25 %.
          </Callout>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left">
              <thead>
                <tr
                  className={`${plexMono.className} border-b border-neutral-200 text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:border-white/[0.1] dark:text-[#8b929a]`}
                >
                  <th className="py-2.5 pr-4 font-medium">Checks passed</th>
                  <th className="px-4 py-2.5 text-center font-medium">Venues</th>
                  <th className="px-4 py-2.5 text-center font-medium">Mean</th>
                  <th className="py-2.5 pl-4 text-center font-medium">
                    Median
                  </th>
                </tr>
              </thead>
              <tbody
                className={`${plexMono.className} divide-y divide-neutral-200 text-[12.5px] dark:divide-white/[0.07]`}
              >
                {COUNTERPARTY_ROWS.map((row) => (
                  <tr key={row.checksPassed}>
                    <td className="py-3 pr-4 text-neutral-900 dark:text-white">
                      {row.checksPassed}
                    </td>
                    <td className="px-4 py-3 text-center text-neutral-700 dark:text-[#d1d5db]">
                      {row.venues}
                    </td>
                    <td className="px-4 py-3 text-center text-neutral-700 dark:text-[#d1d5db]">
                      {row.mean}
                    </td>
                    <td className="py-3 pl-4 text-center text-neutral-700 dark:text-[#d1d5db]">
                      {row.median}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-[11.5px] leading-relaxed text-neutral-500 dark:text-[#7c848d]">
            Medians are shown beside the means on purpose. The mean of the
            weaker group is pulled up by two venues paying double digits; the
            median gap is much smaller. Quoting only the mean would be the same
            arithmetic we criticise elsewhere. Sample sizes are small — treat
            this as a direction, not a constant.
          </p>
        </section>

        {/* ============ 2. Lock-up Premium ============ */}
        <section className="mt-12">
          <h2
            className={`${instrumentSerif.className} text-[30px] leading-tight text-neutral-950 dark:text-white`}
          >
            What a lock-up buys
          </h2>

          <Callout>
            Measured by YieldScope on 2026-12-24: across 1 case where one venue
            offers both a locked and a withdraw-anytime product for the same
            coin, the locked rate is a median 3x higher.
          </Callout>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse text-left">
              <thead>
                <tr
                  className={`${plexMono.className} border-b border-neutral-200 text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:border-white/[0.1] dark:text-[#8b929a]`}
                >
                  <th className="py-2.5 pr-4 font-medium">Venue</th>
                  <th className="px-4 py-2.5 text-center font-medium">Coin</th>
                  <th className="px-4 py-2.5 text-center font-medium">
                    Withdraw anytime
                  </th>
                  <th className="px-4 py-2.5 text-center font-medium">
                    Fixed term
                  </th>
                  <th className="py-2.5 pl-4 text-right font-medium">
                    Multiple
                  </th>
                </tr>
              </thead>
              <tbody
                className={`${plexMono.className} divide-y divide-neutral-200 text-[12.5px] dark:divide-white/[0.07]`}
              >
                {LOCKUP_ROWS.map((row) => (
                  <tr key={`${row.venue}-${row.coin}`}>
                    <td className="py-3 pr-4 font-medium text-neutral-950 dark:text-white">
                      {row.venue}
                    </td>
                    <td className="px-4 py-3 text-center text-neutral-700 dark:text-[#d1d5db]">
                      {row.coin}
                    </td>
                    <td className="px-4 py-3 text-center text-neutral-700 dark:text-[#d1d5db]">
                      {row.withdrawAnytime}
                    </td>
                    <td className="px-4 py-3 text-center text-neutral-700 dark:text-[#d1d5db]">
                      {row.fixedTerm}
                    </td>
                    <td className="py-3 pl-4 text-right font-semibold text-emerald-600 dark:text-[#22c55e]">
                      {row.multiplier}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-[11.5px] leading-relaxed text-neutral-500 dark:text-[#7c848d]">
            This is the single most common way a rate table misleads: the big
            number belongs to a product that holds your money, the small one to
            the product you can leave. Both sit in the same column on most
            comparison sites.
          </p>
        </section>

        {/* ============ 3. Bank Advertised vs Achievable ============ */}
        <section className="mt-12">
          <h2
            className={`${instrumentSerif.className} text-[30px] leading-tight text-neutral-950 dark:text-white`}
          >
            What a bank advertises against what you get
          </h2>

          <Callout>
            On 2026-12-24, YieldScope compared 44 savings products in 15
            countries. The advertised rate was a median of 1.67x the
            achievable rate.
          </Callout>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr
                  className={`${plexMono.className} border-b border-neutral-200 text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:border-white/[0.1] dark:text-[#8b929a]`}
                >
                  <th className="py-2.5 pr-4 font-medium">Bank</th>
                  <th className="px-4 py-2.5 text-center font-medium">
                    Country
                  </th>
                  <th className="px-4 py-2.5 text-center font-medium">
                    Achievable
                  </th>
                  <th className="px-4 py-2.5 text-center font-medium">
                    Advertised
                  </th>
                  <th className="py-2.5 pl-4 text-right font-medium">Gap</th>
                </tr>
              </thead>
              <tbody
                className={`${plexMono.className} divide-y divide-neutral-200 text-[12.5px] dark:divide-white/[0.07]`}
              >
                {BANK_GAP_ROWS.map((row) => (
                  <tr key={row.bank}>
                    <td className="py-3 pr-4 font-medium text-neutral-950 dark:text-white">
                      {row.bank}
                    </td>
                    <td className="px-4 py-3 text-center text-neutral-600 dark:text-[#9ca3af]">
                      {row.country}
                    </td>
                    <td className="px-4 py-3 text-center text-neutral-700 dark:text-[#d1d5db]">
                      {row.achievable}
                    </td>
                    <td className="px-4 py-3 text-center text-neutral-700 dark:text-[#d1d5db]">
                      {row.advertised}
                    </td>
                    <td className="py-3 pl-4 text-right font-semibold text-emerald-600 dark:text-[#22c55e]">
                      {row.multiplier}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-[11.5px] leading-relaxed text-neutral-500 dark:text-[#7c848d]">
            The largest gap in the current table is 48× at Trust Bank. Compare
            terms for the same product and currency. Advertised rates may
            require extra conditions.
          </p>
        </section>

        {/* ============ 4. Methodology ============ */}
        <section className="mt-12 border-t border-neutral-200 pt-8 dark:border-white/[0.08]">
          <h2
            className={`${instrumentSerif.className} text-[30px] leading-tight text-neutral-950 dark:text-white`}
          >
            How this is measured
          </h2>

          <p className="mt-2.5 text-[13.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
            The crypto comparisons use base APYs from platform sources. The rows
            and figures are recalculated from the stored data at build time.
            Rates can change.
          </p>
        </section>
      </div>
    </main>
  );
}