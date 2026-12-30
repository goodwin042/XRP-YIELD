"use client";

import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { Mail, MapPin, Globe, Clock, ShieldAlert, LifeBuoy } from "lucide-react";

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

const contactItems = [
  { icon: Mail, label: "Official Email", value: "support@xrpyield.com" },
  { icon: Mail, label: "Business Name", value: " XRP Yield Platform" },
  { icon: MapPin, label: "Business Address", value: "600 Battery Street, San Francisco, CA 94111, United States of America" },
  { icon: Globe, label: "Website", value: "xrpyield.vercel.app" },
  { icon: Clock, label: "Support Hours", value: "24/7" },
];

const supportTopics = [
  "Account registration enquiries.",
  "Login and account access.",
  "Platform navigation.",
  "XRPL-related technical enquiries.",
  "Transaction enquiries.",
  "Withdrawal assistance, where available.",
  "Security concerns.",
  "General questions and feedback.",
];

export default function ContactPage() {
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
            <span>Contact</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[46px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
          >
            Contact Us
          </h1>

          <p className="mt-2.5 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            We are committed to providing accessible assistance and clear
            communication.
          </p>
        </header>

        {/* ============ Contact Information ============ */}
        <section className="mt-11">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            Contact Information
          </h2>

          <div className="mt-5 space-y-3">
            {contactItems.map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex items-start gap-4 rounded-xl border border-neutral-200 bg-neutral-50/70 px-5 py-4 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]">
                    {label}
                  </p>
                  <p className="mt-1 text-[14px] font-medium text-neutral-900 dark:text-white">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ============ Customer Assistance ============ */}
        <section className="mt-12">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
              <LifeBuoy className="h-5 w-5" />
            </div>
            <h2
              className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
            >
              Customer Assistance
            </h2>
          </div>

          <p className="mt-4 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            Our support team handles:
          </p>

          <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {supportTopics.map((topic) => (
              <li
                key={topic}
                className="flex items-start gap-2.5 text-[13.5px] leading-[1.6] text-neutral-700 dark:text-[#d1d5db]"
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
                {topic}
              </li>
            ))}
          </ul>
        </section>

        {/* ============ Security Notice ============ */}
        <section className="mt-12">
          <div className="flex items-start gap-4 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-5 dark:border-amber-400/15 dark:bg-amber-400/[0.06] sm:p-6">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-white text-amber-600 dark:border-amber-400/20 dark:bg-white/[0.04] dark:text-amber-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-neutral-950 dark:text-white">
                Your security matters
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
                For your protection, never disclose your private keys, recovery
                phrase or passwords to anyone claiming to represent our
                platform.
              </p>
            </div>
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
