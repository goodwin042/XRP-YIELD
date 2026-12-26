"use client";

import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import {
  ArrowUpRight,
  Zap,
  TrendingUp,
  ShieldCheck,
  Users,
  Headphones,
} from "lucide-react";
import XrpYieldCalculator from "@/components/XrpYieldCalculator";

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

const faqs = [
  {
    question: "Can you earn yield on your existing XRP?",
    answer:
      "Yes. You can potentially earn yield on your existing XRP without selling your holdings. However, XRP does not have native staking on the XRP Ledger (XRPL). To earn additional rewards, you generally need to use an external platform or supported DeFi ecosystem.",
  },
  {
    question:
      "Is XRP Yield intended to pay rewards in additional XRP every 24 hours, or calculate an annual yield and distribute rewards daily?",
    answer:
      "XRP Yield is intended to calculate rewards based on the applicable annual yield rate, with rewards accrued and distributed daily every 24 hours. This allows participants to earn additional XRP while maintaining their long-term holdings.",
  },
  {
    question: "Is my XRP safe while earning?",
    answer:
      "Yes. Your XRP remains protected under the platform’s security and custody arrangements while earning rewards. Withdrawals are available in at Anytime. Your asset security, transparency, and confidence remain our top priorities.",
  },
];

const stats = [
  { value: "5M+", label: "Users" },
  { value: "$500M+", label: "Deposits" },
  { value: "$150M+", label: "Rewards" },
  { value: "$150M+", label: "Withdrawals" },
];

const whyChooseItems = [
  {
    icon: Zap,
    title: "Efficient Transactions",
    description:
      "Clear information about deposit and withdrawal processing, including applicable network fees.",
  },
  {
    icon: TrendingUp,
    title: "Transparent Rewards",
    description:
      "View how rewards are calculated, distributed and recorded.",
  },
  {
    icon: ShieldCheck,
    title: "Security Controls",
    description:
      "Disclosed custody arrangements, account protection measures and independent security assessments.",
  },
  {
    icon: Users,
    title: "Referral Programme",
    description:
      "Understand eligibility requirements and referral reward conditions.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    description:
      "Access genuine customer assistance and account-related guidance.",
  },
];

const jurisdictions = [
  { code: "us", name: "United States" },
  { code: "gb", name: "United Kingdom" },
  { code: "ae", name: "United Arab Emirates" },
  { code: "ch", name: "Switzerland" },
  { code: "de", name: "Germany" },
  { code: "fr", name: "France" },
  { code: "sa", name: "Saudi Arabia" },
  { code: "jp", name: "Japan" },
  { code: "ca", name: "Canada" },
  { code: "au", name: "Australia" },
  { code: "sg", name: "Singapore" },
  { code: "nl", name: "Netherlands" },
  { code: "it", name: "Italy" },
  { code: "es", name: "Spain" },
  { code: "kr", name: "South Korea" },
  { code: "ie", name: "Ireland" },
  { code: "se", name: "Sweden" },
  { code: "no", name: "Norway" },
  { code: "lu", name: "Luxembourg" },
  { code: "nz", name: "New Zealand" },
];

export default function HomePage() {
  return (
    <>
      <main
        className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
      >
        <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 sm:px-6 md:pt-12 lg:px-8">
          {/* ============ Hero Section ============ */}
          <section className="w-full">
  <div
    className={`${plexMono.className} inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
  >
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src="/WALLET_LOGOS/XRP-XRP-1024.png"
      alt="XRP"
      className="h-6 w-6 rounded-full object-contain"
    />
    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
    <span>XRP YIELD</span>
  </div>

  {/* Stacked on mobile, 2-column flex/grid on large screens */}
  <div className="mt-4 flex flex-col gap-6 lg:mt-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
    {/* Image: first on mobile, right column on desktop */}
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-950 dark:border-white/[0.08] lg:order-2 lg:col-span-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/xrpbanner.png"
        alt="XRP digital asset banner"
        className="h-full w-full object-cover"
      />
    </div>

    {/* Pill, Headline, Copy & Buttons: second on mobile, left column on desktop */}
    <div className="lg:order-1 lg:col-span-6">
      <div
        className={`${plexMono.className} inline-flex items-center rounded-full border border-emerald-600/25 bg-emerald-600/10 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-emerald-700 dark:border-[#22c55e]/25 dark:bg-[#22c55e]/10 dark:text-[#22c55e]`}
      >
        THE NEXT GENERATION OF DIGITAL FINANCE
      </div>

      <h2
        className={`${instrumentSerif.className} mt-3 text-[36px] leading-[1.08] tracking-tight text-neutral-950 dark:text-white sm:text-[42px] lg:text-[52px]`}
      >
        Make Your XRP Work Smarter.
      </h2>

      <p className="mt-2.5 text-[16px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af] lg:text-[17px]">
        Explore innovative digital asset opportunities with a platform built
        around transparency, security and a better XRP experience.
      </p>

      {/* Sign Up / Sign In buttons */}
      <div className="mt-6 flex gap-3 sm:flex-row lg:max-w-md">
        <Link
          href="/auth-page/register"
          className="inline-flex flex-1 items-center justify-center rounded-full bg-[#1d8f47] px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition hover:bg-[#22a352]"
        >
          Sign Up
        </Link>
        <Link
          href="/auth-page/login"
          className="inline-flex flex-1 items-center justify-center rounded-full border border-neutral-300 bg-transparent px-6 py-3.5 text-[15px] font-semibold text-neutral-900 transition hover:bg-neutral-100 dark:border-white/15 dark:text-white dark:hover:bg-white/[0.06]"
        >
          Sign In
        </Link>
      </div>
    </div>
  </div>

  {/* Bottom full-width intro copy */}
  <div className="mt-8 lg:mt-12">
    <h1
      className={`${instrumentSerif.className} text-[48px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
    >
      Earn on your XRP
    </h1>

    <p className="mt-4 text-[16px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
      Unlock the Earning Potential of Your XRP. Don&apos;t let your XRP sit idle
      while you plan for the future. Put your digital assets to work, and earn
      additional rewards while maintaining your long-term holding strategy. Hold
      with purpose. Earn with strategy. Build for the future. Your XRP journey
      is about more than price appreciation, it&apos;s about understanding the
      opportunities within the ecosystem. HODL. EARN. BUILD. GROW.{" "}
      <a
        href="https://xrpl.org"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-0.5 text-neutral-900 underline decoration-neutral-400 underline-offset-4 transition hover:text-emerald-600 dark:text-[#e5e7eb] dark:decoration-white/40 dark:hover:text-[#22c55e]"
      >
        XRPL
        <ArrowUpRight className="h-3.5 w-3.5" />
      </a>
    </p>
  </div>
</section>

          {/* ============ Live XRP yield data ============ */}
          <XrpYieldCalculator />

          {/* ============ FAQ Section ============ */}
          <section className="mt-14">
            <p
              className={`${plexMono.className} text-[11.5px] font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-[#8b929a]`}
            >
              FAQ
            </p>
            <h2
              className={`${instrumentSerif.className} mt-2 text-[38px] leading-[1.1] tracking-tight text-neutral-950 dark:text-white sm:text-[44px]`}
            >
              The three questions everyone asks
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]"
                >
                  <h3 className="text-[15px] font-semibold text-neutral-950 dark:text-white">
                    {faq.question}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ============ Platform Stats Section ============ */}
          <section className="mt-12">
            <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50/70 dark:border-white/[0.08] dark:bg-[#101314] lg:grid-cols-4">
  {stats.map((stat, index) => (
    <div
      key={index}
      className={[
        "flex flex-col items-center justify-center px-4 py-6 text-center lg:py-8",
        // Mobile (2-col): right divider on odd cards, bottom divider on top row
        index % 2 === 0 ? "border-r border-neutral-200 dark:border-white/[0.08]" : "",
        index < 2 ? "border-b border-neutral-200 dark:border-white/[0.08]" : "",
        // Desktop (4-col): remove bottom border, keep vertical dividers between columns
        "lg:border-b-0",
        index < stats.length - 1
          ? "lg:border-r lg:border-neutral-200 dark:lg:border-white/[0.08]"
          : "lg:border-r-0",
      ].join(" ")}
    >
      <span
        className={`${instrumentSerif.className} text-[36px] leading-none tracking-tight text-neutral-950 dark:text-white sm:text-[42px] lg:text-[46px]`}
      >
        {stat.value}
      </span>
      <span
        className={`${plexMono.className} mt-2 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a] sm:text-[11.5px]`}
      >
        {stat.label}
      </span>
    </div>
  ))}
</div>
          </section>

          {/* ============ Why Choose XRP Yield Section ============ */}
          <section className="mt-16">
            <p
              className={`${plexMono.className} text-[11.5px] font-medium uppercase tracking-[0.16em] text-emerald-600 dark:text-[#22c55e]`}
            >
              Advantages
            </p>
            <h2
              className={`${instrumentSerif.className} mt-2 text-[38px] leading-[1.1] tracking-tight text-neutral-950 dark:text-white sm:text-[44px]`}
            >
              Why Choose XRP Yield?
            </h2>

            <div className="mt-6 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-neutral-50/70 dark:divide-white/[0.08] dark:border-white/[0.08] dark:bg-[#101314]">
              {whyChooseItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 p-5 sm:p-6"
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-800 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#e5e7eb]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-semibold text-neutral-950 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ============ Global Corporate Structure Section ============ */}
          <section className="mt-16">
            <p
              className={`${plexMono.className} text-[11.5px] font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-[#8b929a]`}
            >
              GLOBAL CORPORATE STRUCTURE
            </p>
            <h2
              className={`${instrumentSerif.className} mt-2 max-w-2xl text-[38px] leading-[1.08] tracking-tight text-neutral-950 dark:text-white sm:text-[46px]`}
            >
              Registered across key jurisdictions.
              <br />
              Publicly verifiable.
            </h2>
            <p className="mt-4 max-w-xl text-[15.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
              Corporate registrations and regulatory status with direct access to
              public records.
            </p>

            <div className="mt-8 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314] sm:p-6">
              <div className="flex items-center gap-2.5 border-b border-neutral-200 pb-4 dark:border-white/[0.08]">
                <span className="inline-flex h-7 items-center justify-center rounded-md bg-emerald-600/10 px-2.5 text-[14px] font-semibold text-emerald-700 dark:bg-[#22c55e]/15 dark:text-[#22c55e]">
                  {jurisdictions.length}
                </span>
                <span className="text-[17px] font-semibold text-neutral-950 dark:text-white">
                  active jurisdictions
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {jurisdictions.map((country) => (
                  <div
                    key={country.name}
                    className="flex items-center gap-2.5 rounded-xl border border-neutral-200/80 bg-white px-3.5 py-2.5 text-[13.5px] font-medium text-neutral-800 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-[#e5e7eb]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://flagcdn.com/w40/${country.code}.png`}
                      srcSet={`https://flagcdn.com/w80/${country.code}.png 2x`}
                      alt={`${country.name} flag`}
                      width={20}
                      height={15}
                      loading="lazy"
                      className="h-[15px] w-5 shrink-0 rounded-[2px] object-cover"
                    />
                    <span className="truncate">{country.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ============ Disclaimer Line ============ */}
          <div className="mt-12 border-t border-neutral-200/80 pt-5 dark:border-white/[0.07] md:mb-10">
            <p className="text-[13px] leading-relaxed text-neutral-500 dark:text-[#7c848d]">
              Rates are snapshots and change constantly. Earning yield means
              lending — every platform carries counterparty or smart-contract
              risk. Not financial advice.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}