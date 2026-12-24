"use client";

import React, { useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import {
  ArrowRight,
  AtSign,
  Check,
  Mail,
  Send,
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

const CAPABILITIES = [
  "Track flexible Earn rates across 45 exchanges, updated every day.",
  "Grade each platform A–F on five checks: license, proof-of-reserves, flexible withdrawal, insurance fund, track record.",
  "Label promotional offers separately and exclude them from base rate comparisons.",
  "Publish country guides, per-asset pages, risk breakdowns and educational articles in four languages (EN / RU / ZH / ZH-TW).",
];

function BrandMark() {
  // 3-tier fallback: /logo.png -> Google favicon -> monogram
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (stage === 2) {
    return (
      <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[#22c55e]/35 bg-[#101314] text-2xl font-bold text-[#22c55e]">
        YS
      </div>
    );
  }

  const src =
    stage === 0
      ? "/logo.png"
      : "https://www.google.com/s2/favicons?domain=yieldscope.io&sz=128";

  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-[#22c55e]/20 blur-2xl"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="YieldScope logo"
        className="relative h-50 w-50 rounded-2xl object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </div>
  );
}

export default function AboutPage() {
  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-10 sm:px-6 md:pt-14">
        {/* ============ Hero ============ */}
        <section className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div
              className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
              <span>About · The honest version</span>
            </div>

            <h1
              className={`${instrumentSerif.className} mt-3 text-[48px] leading-[1.03] tracking-tight text-neutral-950 dark:text-white sm:text-[60px]`}
            >
              One founder, a scraper,
              <br />
              <span className="italic text-emerald-600 dark:text-[#22c55e]">
                and the fine print printed next to the rate.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-[14px] leading-[1.65] text-neutral-600 dark:text-[#9ca3af]">
              YieldScope is an independent comparison tool for crypto yield. It
              tracks what centralized exchanges and DeFi protocols actually pay
              on your assets and grades every platform A–F by safety — so you
              can see the rate and the risk side by side, in plain language.
            </p>
          </div>

          <div className="shrink-0 self-start md:self-center">
            <BrandMark />
          </div>
        </section>

        {/* ============ Story ============ */}
        <section className="mt-14 max-w-2xl">
          <div
            className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            The story
          </div>
          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            Why I built this
          </h2>
          <p className="mt-3 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            I&apos;m Kirill, the founder. I follow crypto closely, and every time
            I wanted to move funds I had to check a dozen exchanges to see who
            paid more — and dig to find out which were actually safe. I
            couldn&apos;t find a tool that compared rates honestly, without
            hidden promotion in the ranking. So I built the one I wanted.
          </p>
        </section>

        {/* ============ What YieldScope Does ============ */}
        <section className="mt-12">
          <div
            className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            What it does
          </div>
          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            What YieldScope does
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {CAPABILITIES.map((text) => (
              <div
                key={text}
                className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-emerald-500/35 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/35 dark:bg-[#22c55e]/10 dark:text-[#22c55e]">
                  <Check className="h-3 w-3" />
                </span>
                <p className="text-[12.5px] leading-[1.6] text-neutral-700 dark:text-[#d1d5db]">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ============ Funding ============ */}
        <section className="mt-12 max-w-2xl">
          <div
            className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Funding
          </div>
          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            How I make money
          </h2>
          <p className="mt-2.5 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            Links to exchanges, wallets and cards go directly to the provider.
            YieldScope currently earns no referral commissions from these links.
          </p>
          <Link
            href="/measurement"
            className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            Read the full methodology
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>

        {/* ============ Contact ============ */}
        <section className="mt-12">
          <div
            className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Contact
          </div>
          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            Contact
          </h2>
          <p className="mt-1 text-[13px] text-neutral-600 dark:text-[#9ca3af]">
            Questions, corrections, or partnership enquiries — email me at
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <a
              href="mailto:hello@yieldscope.io"
              className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 transition hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/40"
            >
              <div
                className={`${plexMono.className} inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
              >
                <Mail className="h-3 w-3" />
                Email
              </div>
              <div
                className={`${plexMono.className} mt-2 text-[13px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
              >
                hello@yieldscope.io
              </div>
              <p className="mt-1 text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
                Data corrections answered first.
              </p>
            </a>

            <a
              href="https://x.com/YieldScope_io"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 transition hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/40"
            >
              <div
                className={`${plexMono.className} inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
              >
                <AtSign className="h-3 w-3" />
                X / Twitter
              </div>
              <div
                className={`${plexMono.className} mt-2 text-[13px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
              >
                @YieldScope_io
              </div>
              <p className="mt-1 text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
                Daily rate board and platform updates.
              </p>
            </a>

            <a
              href="https://t.me/YieldScope_io"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 transition hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/40"
            >
              <div
                className={`${plexMono.className} inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-[#8b929a]`}
              >
                <Send className="h-3 w-3" />
                Telegram
              </div>
              <div
                className={`${plexMono.className} mt-2 text-[13px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
              >
                @YieldScope_io
              </div>
              <p className="mt-1 text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
                Message me directly.
              </p>
            </a>
          </div>
        </section>

        {/* ============ Footer Notes ============ */}
        <footer className="mt-14 space-y-3 border-t border-neutral-200 pt-5 text-[11px] text-neutral-500 dark:border-white/[0.08] dark:text-[#7c848d]">
          <p>
            I&apos;m not a financial advisor, and nothing on this site is
            financial advice.
          </p>
          <p className="border-t border-neutral-200/70 pt-3 dark:border-white/[0.06]">
            YieldScope (yieldscope.io) is an independent project. We are not
            affiliated with yieldscope.fun, yieldscope.app, yieldscope.org, or
            any similarly named product.
          </p>
        </footer>
      </div>
    </main>
  );
}