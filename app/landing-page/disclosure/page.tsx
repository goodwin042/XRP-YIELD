"use client";

import React from "react";
import Link from "next/link";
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

export default function AffiliateDisclosurePage() {
  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1000px] px-4 pb-24 pt-10 sm:px-6 md:pt-14">
        {/* ============ Header ============ */}
        <header>
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>Trust</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[46px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
          >
            Affiliate Disclosure
          </h1>

          <p className="mt-3 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Links to exchanges, wallets and cards go directly to the provider.
            YieldScope currently earns no referral commissions from these links.
          </p>
        </header>

        {/* ============ Direct links ============ */}
        <section className="mt-11">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            Direct links
          </h2>
          <p className="mt-2.5 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            YieldScope is free to use. You can compare rates without an account
            or subscription.
          </p>
        </section>

        {/* ============ What it does NOT affect ============ */}
        <section className="mt-11">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            What it does NOT affect
          </h2>
          <div className="mt-2.5 space-y-3 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            <p>
              Platform grades and rankings are independent of commercial
              arrangements.
            </p>
            <p>
              Risk grades come from five public, verifiable criteria
              (regulation, proof-of-reserves, flexible withdrawal, insurance
              fund, track record), not from any commercial relationship.
            </p>
          </div>
        </section>

        {/* ============ Outbound click counts ============ */}
        <section className="mt-11">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            Outbound click counts
          </h2>
          <p className="mt-2.5 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            We use Umami to count outbound clicks in aggregate and understand
            which comparisons are useful.
          </p>
        </section>

        {/* ============ Not financial advice ============ */}
        <section className="mt-11">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            Not financial advice
          </h2>
          <p className="mt-2.5 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            YieldScope is an information and comparison service, not a licensed
            financial advisor. Rates are snapshots and change constantly; earning
            yield always carries risk. Always do your own research before
            depositing funds.
          </p>
        </section>

        {/* ============ Footer Stamp ============ */}
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-5 dark:border-white/[0.08]">
          <span
            className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#7c848d]`}
          >
            Last updated: 2026-12-02
          </span>
          <div className="flex items-center gap-5 text-[12px] font-medium">
            <Link
              href="/landing-page/privacy"
              className="text-neutral-600 transition hover:text-emerald-600 dark:text-[#9ca3af] dark:hover:text-[#22c55e]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/landing-page/terms"
              className="text-emerald-600 transition hover:underline dark:text-[#22c55e]"
            >
              Terms of Service
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}