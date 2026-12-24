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

export default function TermsPage() {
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
            Terms of Service
          </h1>
        </header>

        {/* ============ Where the service does not operate ============ */}
        <section className="mt-10">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            Where the service does not operate
          </h2>

          <div className="mt-4 space-y-3.5 rounded-xl border border-neutral-200 bg-neutral-50/80 p-5 text-[13.5px] leading-[1.65] text-neutral-700 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#d1d5db]">
            <p className="font-semibold text-neutral-950 dark:text-white">
              If referral links are reintroduced, they are not intended for
              residents of the US, UK, Germany, Russia or mainland China.
            </p>

            <p>
              <strong className="font-semibold text-neutral-950 dark:text-white">
                Why:
              </strong>{" "}
              Product access depends on the provider, the product and your
              residence. Check current eligibility on the provider&apos;s
              official site.
            </p>

            <p>
              Links to exchanges, wallets and cards go directly to the provider.
              YieldScope currently earns no referral commissions from these
              links.
            </p>

            <p>
              <strong className="font-semibold text-neutral-950 dark:text-white">
                If you are a resident of these countries:
              </strong>{" "}
              Check eligibility before opening an account.
            </p>
          </div>
        </section>

        {/* ============ General terms ============ */}
        <section className="mt-12">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            General terms
          </h2>

          <div className="mt-4 space-y-4 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            <p>
              YieldScope is an information service and does not provide financial
              services. We do not accept user funds. All monetary transactions
              happen directly between the user and the financial platform they
              choose.
            </p>

            <p>
              Information on the site is not investment advice. When making
              investment decisions, the user acts at their own risk.
            </p>

            <p>
              Links to exchanges, wallets and cards go directly to the provider.
              YieldScope currently earns no referral commissions from these
              links.
            </p>

            <p>
              The service is provided &ldquo;as is&rdquo;. We make reasonable
              efforts to keep data current, but do not guarantee absolute
              accuracy or timeliness. Always verify terms on the chosen
              platform&apos;s site before deciding.
            </p>
          </div>
        </section>

        {/* ============ Footer Stamp ============ */}
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-5 dark:border-white/[0.08]">
          <span
            className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#7c848d]`}
          >
            Last updated: 2026-05-25
          </span>
          <Link
            href="/landing-page/about"
            className="text-[12px] font-medium text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            About YieldScope
          </Link>
        </footer>
      </div>
    </main>
  );
}