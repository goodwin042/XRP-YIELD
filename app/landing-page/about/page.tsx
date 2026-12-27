"use client";

import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { ArrowUpRight, Target, Eye, ShieldCheck, GraduationCap, Lightbulb, Users, Zap } from "lucide-react";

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

const coreValues = [
  { icon: Lightbulb, label: "Transparency" },
  { icon: Zap, label: "Innovation" },
  { icon: ShieldCheck, label: "Security" },
  { icon: GraduationCap, label: "Education" },
  { icon: Target, label: "Accountability" },
  { icon: Users, label: "Community development" },
];

export default function AboutPage() {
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
            <span>About</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[46px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
          >
            About Us
          </h1>

          <p className="mt-2.5 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Welcome to XRP Yield Platform.
          </p>
        </header>

        {/* ============ Intro ============ */}
        <section className="mt-11">
          <div className="space-y-4 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            <p>
              XRP Yield Platform is an independent digital-asset platform built
              around XRP Ledger (XRPL) technology.
            </p>
            <p>
              Our mission is to provide an accessible environment where XRP
              holders can learn about blockchain technology, explore
              digital-asset services and understand opportunities within the XRP
              ecosystem.
            </p>
            <p>
              We are committed to transparency, innovation, security awareness
              and responsible participation.
            </p>
          </div>
        </section>

        {/* ============ Mission & Vision ============ */}
        <section className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
              <Target className="h-5 w-5" />
            </div>
            <h2
              className={`${instrumentSerif.className} mt-4 text-[28px] leading-tight text-neutral-950 dark:text-white`}
            >
              Our Mission
            </h2>
            <p className="mt-2.5 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
              To empower the XRP community through accessible education,
              transparent information and responsible digital-asset services.
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
              <Eye className="h-5 w-5" />
            </div>
            <h2
              className={`${instrumentSerif.className} mt-4 text-[28px] leading-tight text-neutral-950 dark:text-white`}
            >
              Our Vision
            </h2>
            <p className="mt-2.5 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
              To contribute to the growth and understanding of the XRP
              ecosystem through technology, education and innovation.
            </p>
          </div>
        </section>

        {/* ============ Core Values ============ */}
        <section className="mt-12">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            Our Core Values
          </h2>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {coreValues.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <Icon className="h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-[#22c55e]" />
                <span className="text-[13.5px] font-medium text-neutral-800 dark:text-[#e5e7eb]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ============ Technology ============ */}
        <section className="mt-12">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            Our Technology
          </h2>
          <div className="mt-4 space-y-4 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            <p>
              Our platform utilizes XRP Ledger technology for supported
              blockchain functionality. XRPL is an open-source decentralized
              blockchain supporting digital-asset transactions and financial
              applications.
            </p>
            <a
              href="https://xrpl.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-neutral-800 transition hover:text-emerald-600 dark:text-[#e5e7eb] dark:hover:text-[#22c55e]"
            >
              Explore XRPL
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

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
