"use client";

import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { ArrowUpRight } from "lucide-react";
import Header from "@/components/landing-page/Header";
import Footer from "@/components/landing-page/Footer";
import XrpYieldBoard from "@/components/XrpYieldBoard";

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
    question: "Is XRP Yield intended to pay rewards in additional XRP every 24 hours, or calculate an annual yield and distribute rewards daily?",
    answer:
      "XRP Yield is intended to calculate rewards based on the applicable annual yield rate, with rewards accrued and distributed daily every 24 hours. This allows participants to earn additional XRP while maintaining their long-term holdings.",
  },
  {
    question: "Is my XRP safe while earning?",
    answer:
      "Yes. Your XRP remains protected under the platform’s security and custody arrangements while earning rewards. Withdrawals are available in at Anytime. Your asset security, transparency, and confidence remain our top priorities.",
  },
];

export default function HomePage() {
  return (
    <>
      <Header />

      <main
        className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
      >
        <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 sm:px-6 md:pt-12 lg:px-8">
          {/* ============ Hero Section ============ */}
          <section className="max-w-xl">
            <div
              className={`${plexMono.className} inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/WALLET_LOGOS/XRP-XRP-1024.png"
                alt="XRP"
                className="h-4 w-4 rounded-full object-contain"
              />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
              <span>XRP YIELD</span>
            </div>

            <h1
              className={`${instrumentSerif.className} mt-3 text-[48px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
            >
              Earn on your XRP
            </h1>

            <p className="mt-4 text-[16px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
              Unlock the Earning Potential of Your XRP.

Don't let your XRP sit idle while you plan for the future. Put your digital assets to work, and earn additional rewards while maintaining your long-term holding strategy.

Hold with purpose. Earn with strategy. Build for the future.

Your XRP journey is about more than price appreciation, it's about understanding the opportunities within the ecosystem. 

HODL. EARN. BUILD. GROW. {" "}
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

            <div className="mt-4">
              <Link
                href="/rates/earn"
                className="inline-flex items-center gap-1.5 text-[15px] font-medium text-emerald-600 transition hover:text-emerald-500 dark:text-[#22c55e] dark:hover:text-[#4ade80]"
              >
                Compare XRP rates and limits →
              </Link>
            </div>
          </section>

          {/* ============ Live XRP yield data ============ */}
          <XrpYieldBoard />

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

          {/* ============ Disclaimer Line ============ */}
          <div className="mt-10 md:mb-10 border-t border-neutral-200/80 pt-5 dark:border-white/[0.07]">
            <p className="text-[13px] leading-relaxed text-neutral-500 dark:text-[#7c848d]">
              Rates are snapshots and change constantly. Earning yield means
              lending — every platform carries counterparty or smart-contract
              risk. Not financial advice.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}