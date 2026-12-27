"use client";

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

const faqs = [
  {
    question: "What is XRP Yield Platform?",
    answer:
      "XRP Yield Platform is an independent digital-asset platform utilizing XRP Ledger technology for supported blockchain functionality and XRP-related services.",
  },
  {
    question: "What does Powered by XRPL mean?",
    answer:
      "It means our platform uses XRP Ledger technology for supported blockchain functionality.",
  },
  {
    question: "Is XRP Yield Platform affiliated with XRPL?",
    answer:
      "XRP Yield Platform is designed to operate within the broader XRP ecosystem, with a focus on providing XRP holders with access to digital asset earning opportunities. The platform aims to support XRP adoption and educate its community about the XRP Ledger (XRPL), blockchain technology, and responsible digital asset management.",
  },
  {
    question: "What is XRP?",
    answer:
      "XRP is a digital asset associated with the XRP Ledger.",
  },
  {
    question: "What is XRPL?",
    answer:
      "XRPL stands for XRP Ledger, an open-source decentralized blockchain supporting payments, tokenized assets and decentralized exchange functionality.",
  },
  {
    question: "Can I earn returns on my XRP?",
    answer:
      "Yes, you can potentially earn returns on your XRP through the yield plans offered on the platform, subject to plan terms and eligibility.",
  },
  {
    question: "Are rewards guaranteed?",
    answer:
      "No. Rewards are estimates based on the applicable plan's annual yield rate and are not guaranteed. Returns are variable and you can lose some or all of your funds.",
  },
  {
    question: "Is the platform risk-free?",
    answer:
      "No platform is risk-free. Digital assets are volatile, and using XRP Yield Platform involves counterparty and platform risk. Never invest more than you can afford to lose.",
  },
  {
    question: "How do I create an account?",
    answer:
      "Use the official registration process on our website and complete the required verification.",
  },
  {
    question: "How do deposits work?",
    answer:
      "Deposits are made by transferring XRP from your personal wallet or exchange to your unique XRP Ledger (XRPL) deposit address. Once the transaction is successfully validated on the XRP Ledger and the required confirmations are met, the XRP is credited to your platform account. Always verify the deposit address and destination tag before sending.",
  },
  {
    question: "How do withdrawals work?",
    answer:
      "Users should follow the published withdrawal procedures, including verification requirements. Withdrawals are subject to KYC checks, plan terms and applicable review procedures.",
  },
  {
    question: "Are there fees?",
    answer:
      "Yes. Transactions on the XRP Ledger may incur a small XRP network transaction fee. Fees are paid in XRP, not as a separate hidden charge. The exact fee depends on network conditions and transaction type.",
  },
  {
    question: "How is my information protected?",
    answer:
      "Our Privacy Policy explains how personal information is collected, used and protected.",
  },
  {
    question: "How can I contact support?",
    answer:
      "Contact our official support team using the email address listed on our Contact page.",
  },
  {
    question: "Can I use an external XRP wallet?",
    answer:
      "Wallet compatibility depends on the integrations supported by our platform. Deposits and withdrawals are made using standard XRP Ledger addresses.",
  },
  {
    question: "What happens if a transaction fails?",
    answer:
      "Transaction outcomes depend on the network and transaction circumstances. Contact support if you need assistance.",
  },
  {
    question: "Can I close my account?",
    answer:
      "Account closure requests are handled according to our terms and applicable legal obligations.",
  },
  {
    question: "Where can I learn about XRPL?",
    answer:
      "Visit xrpl.org for educational information about XRP Ledger technology.",
  },
  {
    question: "Does using XRPL guarantee security or profits?",
    answer:
      "No. XRPL is a decentralized blockchain protocol — it does not guarantee security or profits for any application built on it. Always do your own research and never invest more than you can afford to lose.",
  },
];

export default function FaqPage() {
  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1000px] px-4 pb-24 pt-10 sm:px-6 md:pt-14">
        {/* ============ Header ============ */}
        <header className="mx-auto max-w-2xl text-center">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>FAQ</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[46px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
          >
            Frequently Asked Questions
          </h1>
        </header>

        {/* ============ Questions ============ */}
        <div className="mx-auto mt-10 max-w-3xl space-y-4">
          {faqs.map((faq, i) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-neutral-200 bg-neutral-50/70 px-5 py-4 open:pb-5 dark:border-white/[0.08] dark:bg-[#101314]"
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <span className="flex items-start gap-3">
                  <span
                    className={`${plexMono.className} mt-0.5 shrink-0 text-[12px] font-medium text-emerald-600 dark:text-[#22c55e]`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[15px] font-semibold text-neutral-950 dark:text-white">
                    {faq.question}
                  </span>
                </span>
                <span className="mt-1 shrink-0 text-neutral-400 transition-transform group-open:rotate-45 dark:text-[#7c848d]">
                  +
                </span>
              </summary>
              <p className="mt-3 pl-8 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>

        {/* ============ CTA ============ */}
        <div className="mx-auto mt-12 max-w-2xl rounded-2xl border border-neutral-200 bg-neutral-50/70 px-6 py-10 text-center dark:border-white/[0.08] dark:bg-[#101314] sm:px-10">
          <h2
            className={`${instrumentSerif.className} text-[30px] leading-tight text-neutral-950 dark:text-white sm:text-[36px]`}
          >
            Still have questions?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Our support team is available 24/7 to help you.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/landing-page/contact"
              className="inline-flex items-center justify-center rounded-full bg-[#1d8f47] px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition hover:bg-[#22a352]"
            >
              Contact Support
            </Link>
            <Link
              href="/auth-page/register"
              className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-7 py-3.5 text-[15px] font-semibold text-neutral-900 transition hover:bg-neutral-100 dark:border-white/15 dark:text-white dark:hover:bg-white/[0.06]"
            >
              Create Account
            </Link>
          </div>
        </div>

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
