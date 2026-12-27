"use client";

import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { UserPlus, Mail, CheckCircle2, User, Users, Star, HeartHandshake, ArrowRight } from "lucide-react";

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

const steps = [
  {
    icon: UserPlus,
    title: "Share your link",
    text: "Send your personal referral link or QR code to friends, family and your community.",
  },
  {
    icon: Mail,
    title: "They join & verify",
    text: "Your friend creates their account with your link and verifies their email address.",
  },
  {
    icon: CheckCircle2,
    title: "They become active",
    text: "Once they finish onboarding and become an active member, the referral counts as qualified.",
  },
];

const milestones = [
  { referrals: 3, xrp: 150, title: "First Milestone", icon: User },
  { referrals: 5, xrp: 250, title: "Building Momentum", icon: Users },
  { referrals: 10, xrp: 500, title: "Referral Pro", icon: Star },
  { referrals: 25, xrp: 1_250, title: "Prestige Ambassador", icon: HeartHandshake },
];

export default function ReferralProgramPage() {
  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-10 sm:px-6 md:pt-14 lg:px-8">
        {/* ============ Header ============ */}
        <header className="mx-auto max-w-2xl text-center">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>Referrals</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[46px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
          >
            Earn XRP by Inviting Friends
          </h1>

          <p className="mt-2.5 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Share your referral link and unlock XRP rewards as your community
            grows. Every genuine friend who joins and becomes an active member
            counts toward your rewards.
          </p>

          <Link
            href="/auth-page/register"
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-[#1d8f47] px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition hover:bg-[#22a352]"
          >
            Get Your Referral Link
            <ArrowRight className="h-4 w-4" />
          </Link>
        </header>

        {/* ============ How It Works ============ */}
        <section className="mt-14">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            How It Works
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 dark:border-white/[0.08] dark:bg-[#101314]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`${plexMono.className} text-[11px] font-medium text-neutral-400 dark:text-[#7c848d]`}
                    >
                      STEP {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[16px] font-semibold text-neutral-950 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
                    {step.text}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============ Referral Rewards ============ */}
        <section className="mt-14">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            Referral Rewards
          </h2>
          <p className="mt-3 max-w-xl text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            Unlock milestone bonuses as more of your referrals become qualified
            members. Rewards are incremental bonuses at each milestone, not a
            cumulative total.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {milestones.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.title}
                  className="flex flex-col items-center rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 text-center dark:border-white/[0.08] dark:bg-[#101314]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-[15px] font-semibold text-neutral-950 dark:text-white">
                    {m.title}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-[#8b929a]">
                    {m.referrals} qualified referrals
                  </p>
                  <p className="mt-3 text-[28px] font-semibold leading-none tracking-tight text-emerald-600 dark:text-[#22c55e]">
                    +{m.xrp.toLocaleString()} XRP
                  </p>
                </div>
              );
            })}
          </div>

          <p className="mx-auto mt-6 max-w-xl text-center text-[12px] leading-relaxed text-neutral-500 dark:text-[#8b929a]">
            Rewards are subject to our Terms. Only genuine referrals that
            complete onboarding and become active members are counted.
          </p>
        </section>

        {/* ============ CTA ============ */}
        <section className="mt-14">
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 px-6 py-12 text-center dark:border-white/[0.08] dark:bg-[#101314] sm:px-10 sm:py-14">
            <h2
              className={`${instrumentSerif.className} mx-auto max-w-xl text-[36px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[44px]`}
            >
              Start earning with every friend you invite
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[15px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
              Create your account, grab your referral link and start sharing.
            </p>
            <Link
              href="/auth-page/register"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-[#1d8f47] px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition hover:bg-[#22a352]"
            >
              Create Account
              <ArrowRight className="h-4 w-4" />
            </Link>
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
