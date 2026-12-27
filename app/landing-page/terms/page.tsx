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

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: [
      "These Terms of Service govern your access to and use of XRP Yield Platform (the \"Platform\"), operated by XRP Yield Platform (\"we\", \"us\", \"our\"). By creating an account or using the Platform, you agree to these Terms. If you do not agree, do not use the Platform.",
      "You must be at least 18 years old and legally capable of entering into a binding agreement to use the Platform.",
    ],
  },
  {
    title: "2. The Service",
    body: [
      "XRP Yield Platform is a digital-asset platform that allows eligible users to deposit XRP and participate in fixed-term yield plans. Rewards are calculated based on the annual percentage yield (APY) of the plan you select and are distributed daily.",
      "Current plans include fixed terms of 30, 90, 180 and 365 days with advertised APY rates. Plan terms, minimums, maximums and rates are displayed before you invest and may be updated from time to time.",
    ],
  },
  {
    title: "3. Accounts & Eligibility",
    body: [
      "You are responsible for the accuracy of the information you provide during registration and for maintaining the confidentiality of your login credentials. Notify us immediately of any unauthorized use of your account.",
      "We may require identity verification (KYC) before allowing deposits, withdrawals or other features. You agree to provide accurate identity documents and information when requested.",
      "The Platform is not available to residents of jurisdictions where the service would be unlawful. You are responsible for ensuring that your use of the Platform complies with the laws of your jurisdiction.",
    ],
  },
  {
    title: "4. Deposits, Plans & Rewards",
    body: [
      "Deposits are made in XRP to the deposit address or process provided in your dashboard. Deposits are credited after the required network confirmations.",
      "Once you select a yield plan, your deposited XRP is allocated to that plan for the stated term. Rewards accrue daily based on the plan's APY and are credited to your account balance.",
      "Advertised APY figures are estimates of annualized returns. Actual rewards depend on your deposit amount, plan duration and applicable rate. Rewards are not guaranteed and may change if plan terms are updated.",
      "Plans are fixed-term. Early withdrawal may not be available, and where offered may be subject to conditions or penalties described at the time of the request.",
    ],
  },
  {
    title: "5. Withdrawals",
    body: [
      "You may request withdrawals of your available balance subject to KYC verification, plan terms and any applicable limits or review procedures. Withdrawals are processed to the XRP address you provide.",
      "You are solely responsible for the accuracy of withdrawal addresses. We are not liable for funds sent to an incorrect address.",
      "Withdrawal requests may be subject to security checks, holding periods or manual review. Processing times depend on network conditions and internal review.",
    ],
  },
  {
    title: "6. Referral Program",
    body: [
      "The Platform operates a referral program. Referral rewards are milestone-based XRP bonuses unlocked when referred users complete registration, verify their account and become active members.",
      "Only genuine referrals count. Self-referrals, fake accounts, purchased referrals or any attempt to manipulate the program are prohibited and may result in forfeiture of rewards and account termination.",
      "Referral rewards are credited at our discretion once qualification criteria are met and are subject to these Terms.",
    ],
  },
  {
    title: "7. Risk Disclosure",
    body: [
      "Digital assets are volatile and involve substantial risk. XRP prices can fluctuate significantly, and you may lose some or all of the value of your holdings.",
      "Yield plans involve counterparty and platform risk. Past performance or advertised rates do not guarantee future returns. Nothing on the Platform constitutes financial, investment, legal or tax advice.",
      "Never invest more than you can afford to lose. Do your own research before participating.",
    ],
  },
  {
    title: "8. Prohibited Activities",
    body: [
      "You agree not to: use the Platform for any unlawful purpose; attempt to gain unauthorized access; interfere with the Platform's operation; create fake or duplicate accounts; manipulate referral rewards; or use the Platform to launder funds or finance illegal activity.",
      "We may suspend or terminate accounts that violate these Terms or that we reasonably suspect are involved in fraud, abuse or illegal activity.",
    ],
  },
  {
    title: "9. Intellectual Property",
    body: [
      "The Platform's content, design, branding and software are owned by or licensed to XRP Yield Platform and are protected by intellectual property laws. You may not copy, modify or redistribute them without permission.",
    ],
  },
  {
    title: "10. Disclaimers & Limitation of Liability",
    body: [
      "The Platform is provided \"as is\" and \"as available\" without warranties of any kind, express or implied. We do not guarantee uninterrupted or error-free operation.",
      "To the maximum extent permitted by law, XRP Yield Platform is not liable for indirect, incidental, consequential or punitive damages, or for losses arising from market volatility, network failures, or actions of third parties.",
    ],
  },
  {
    title: "11. Changes to Terms",
    body: [
      "We may update these Terms from time to time. Continued use of the Platform after changes take effect constitutes acceptance of the revised Terms. Material changes will be communicated through the Platform or by email where appropriate.",
    ],
  },
  {
    title: "12. Contact",
    body: [
      "Questions about these Terms can be sent to support@xrpyield.com or via the Contact page.",
    ],
  },
];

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

          <p className="mt-2.5 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            The terms that govern your use of XRP Yield Platform.
          </p>
        </header>

        {/* ============ Sections ============ */}
        <div className="mt-10 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2
                className={`${instrumentSerif.className} text-[28px] leading-tight text-neutral-950 dark:text-white sm:text-[32px]`}
              >
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
                {section.body.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* ============ Footer Stamp ============ */}
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-5 dark:border-white/[0.08]">
          <span
            className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#7c848d]`}
          >
            Last updated: 2026-12-27
          </span>
          <Link
            href="/landing-page/privacy"
            className="text-[12px] font-medium text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            Privacy Policy
          </Link>
        </footer>
      </div>
    </main>
  );
}
