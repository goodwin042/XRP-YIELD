"use client";

import React, { useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { ArrowRight, Check, Mail, X } from "lucide-react";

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

const WHAT_YOU_GET = [
  "A page at yieldscope.io/sponsored/your-venue/, listed in this rubric and in our sitemap.",
  "Your headline, your copy at whatever length you want, up to three images, your logo and your brand colour, and one call-to-action button.",
  "Published across all four languages we run — English, Russian, Simplified and Traditional Chinese. Your copy stays in the language you send it: we do not translate claims we did not write.",
  'Your link — a plain link to your own site. Not a referral or affiliate link, and not a tracking URL: no campaign or click-ID parameters, and nothing that counts our readers for you. It carries rel="sponsored", which is what Google asks for and also simply what it is.',
];

const NOT_FOR_SALE = [
  "The A–F grade. It is computed from five checks against the venue's own published pages, and a placement does not move it by a letter.",
  "A position on any board. Rates are sorted by rate.",
  "A failed check turned into a passed one — or a gentler wording for one.",
  "A review from us. We do not hold accounts on the venues we track, so we have nothing honest to say about what using one feels like, and we will not pretend otherwise for money.",
  "The removal of anything true. Incidents, licence status and past failures stay on your graded page for the whole time the paid page runs.",
];

const HOW_IT_WORKS = [
  {
    step: 1,
    text: "You send the text, the images, your logo, your brand colour and the link. An email is enough — there is no form. It has to come from an address on the venue's own domain: a page carrying your name is something only you should be able to buy, and a free mailbox proves nothing about who is writing. We reply to the same address.",
  },
  {
    step: 2,
    text: "We publish it as written. We will not edit your copy, but we will refuse a claim we can show to be false, and anything aimed at a named competitor.",
  },
  {
    step: 3,
    text: "The page runs for 60 days from the day it goes up.",
  },
  {
    step: 4,
    text: "It comes down on its own. The end date lives in the file and the nightly build removes the page — nobody has to remember.",
  },
];

function SponsorLogo({ name }: { name: string }) {
  // 3-tier fallback: /PLATFORM_LOGOS/lune.png -> /logo.png -> monogram
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (stage === 2) {
    return (
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-[11px] font-bold text-emerald-400">
        LF
      </span>
    );
  }

  const src = stage === 0 ? "/PLATFORM_LOGOS/lune.png" : "/logo.png";

  return (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`${name} logo`}
        className="h-full w-full object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
}

export default function SponsorsPage() {
  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-10 sm:px-6 md:pt-14">
        {/* ============ Header ============ */}
        <header>
          <h1
            className={`${instrumentSerif.className} text-[44px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[52px]`}
          >
            YieldScope sponsors
          </h1>
          <p className="mt-1.5 text-[13.5px] text-neutral-600 dark:text-[#9ca3af]">
            Platforms with active paid placements.
          </p>
        </header>

        {/* ============ Current sponsors ============ */}
        <section className="mt-9">
          <h2 className="text-[16px] font-semibold text-neutral-950 dark:text-white">
            Current sponsors
          </h2>

          <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-xl border border-emerald-500/35 bg-neutral-50/80 p-4 dark:border-[#22c55e]/35 dark:bg-[#101314]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <SponsorLogo name="Lune.fi" />
                  <h3 className="text-[14px] font-semibold text-neutral-950 dark:text-white">
                    Lune.fi
                  </h3>
                </div>
                <span
                  className={`${plexMono.className} inline-flex h-6 min-w-6 items-center justify-center rounded border border-amber-400/50 bg-amber-400/10 px-1.5 text-[11px] font-bold text-amber-300`}
                >
                  D
                </span>
              </div>

              <p className="mt-2.5 text-[12px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                Lune.fi — Secure and Reliable Crypto Swaps and Earn Platform
              </p>

              <div
                className={`${plexMono.className} mt-3.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#7c848d]`}
              >
                Paid placement
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11.5px] font-medium">
                <Link
                  href="/sponsored/lune-fi"
                  className="inline-flex items-center gap-1 text-emerald-600 transition hover:underline dark:text-[#22c55e]"
                >
                  Read sponsored page
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <Link
                  href="/platforms/lune-fi"
                  className="inline-flex items-center gap-1 text-neutral-700 transition hover:text-emerald-600 dark:text-[#d1d5db] dark:hover:text-[#22c55e]"
                >
                  View platform
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* ============ What you get ============ */}
        <section className="mt-11">
          <h2 className="text-[17px] font-semibold text-neutral-950 dark:text-white">
            What you get
          </h2>
          <p className="mt-1 text-[12.5px] text-neutral-600 dark:text-[#9ca3af]">
            One page on yieldscope.io, written by you.
          </p>

          <ul className="mt-3.5 space-y-2.5 text-[12.5px] leading-[1.65] text-neutral-700 dark:text-[#d1d5db]">
            {WHAT_YOU_GET.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-[#22c55e]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ============ What money does not buy ============ */}
        <section className="mt-10 rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.1] dark:bg-[#101314] sm:p-6">
          <h2 className="text-[17px] font-semibold text-neutral-950 dark:text-white">
            What money does not buy
          </h2>
          <p className="mt-1.5 text-[12.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            This part matters more to you than it looks. A page next to our
            board is worth something only for as long as readers believe the
            board. So none of this is for sale, at any price:
          </p>

          <ul className="mt-4 space-y-2.5 text-[12.5px] leading-[1.65] text-neutral-700 dark:text-[#d1d5db]">
            {NOT_FOR_SALE.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <X className="mt-1 h-3.5 w-3.5 shrink-0 text-rose-500 dark:text-rose-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ============ How it works ============ */}
        <section className="mt-11">
          <h2 className="text-[17px] font-semibold text-neutral-950 dark:text-white">
            How it works
          </h2>

          <ol className="mt-4 space-y-3.5 text-[12.5px] leading-[1.65] text-neutral-700 dark:text-[#d1d5db]">
            {HOW_IT_WORKS.map((item) => (
              <li key={item.step} className="flex items-start gap-3">
                <span
                  className={`${plexMono.className} mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-neutral-300 text-[10.5px] font-semibold text-neutral-700 dark:border-white/[0.16] dark:text-[#d1d5db]`}
                >
                  {item.step}
                </span>
                <span>{item.text}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* ============ Price ============ */}
        <section className="mt-11">
          <h2 className="text-[17px] font-semibold text-neutral-950 dark:text-white">
            Price
          </h2>
          <p className="mt-2 text-[13.5px] font-semibold text-neutral-950 dark:text-white">
            Write to us and we will quote you.
          </p>
          <p className="mt-1.5 max-w-3xl text-[12.5px] leading-[1.65] text-neutral-600 dark:text-[#9ca3af]">
            We do not print a price here because the sensible one depends on who
            is asking and what they want to run. Tell us which venue you are and
            roughly what you have in mind, and you get a figure and the terms
            in the reply. Paid up front, one venue per page.
          </p>

          <a
            href="mailto:hello@yieldscope.io"
            className={`${plexMono.className} mt-3.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-600 transition hover:underline dark:text-[#22c55e]`}
          >
            <Mail className="h-3.5 w-3.5" />
            hello@yieldscope.io
            <ArrowRight className="h-3.5 w-3.5" />
          </a>

          <p className="mt-3.5 max-w-3xl text-[11px] leading-[1.6] text-neutral-500 dark:text-[#7c848d]">
            Any grade can buy a page, F included. That is not a loophole — it
            is the same rule read the other way: if money cannot move the
            grade, then the grade cannot decide who gets to speak. Your graded
            page and its five checks run alongside whatever you write, and the
            grade sits at the foot of your page too.
          </p>
        </section>
      </div>
    </main>
  );
}
