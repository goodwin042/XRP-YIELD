"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";

// Kept so any existing imports of this type (e.g. your API route) still compile.
export type XrpOffer = {
  platform: string;
  slug: string;
  website: string | null;
  category: string | null;
  grade: string | null;
  rate: number;
  basis: string;
  type: string;
  lockDays: number;
  verification: string | null;
  observedOn: string | null;
  referenceOnly: boolean;
  promotional: boolean;
  lastUpdated: string | null;
};

// Turn a claim on only if your product terms really support it.
const PRODUCT = {
  apy: 20, // percent, used by the headline and calculator
  withdrawAnytime: false,
  noLockups: false,
  signupHref: "/auth-page/register", // change to your sign-up route
};

const MIN = 100;
const MAX = 500_000;
const TIMEFRAMES = [30, 90, 180, 365];

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

const field =
  "w-full rounded-lg border border-neutral-200 bg-neutral-50 text-[15px] text-neutral-900 focus-within:ring-2 focus-within:ring-emerald-500 dark:border-white/10 dark:bg-[#101314] dark:text-white";

function XrpLogo({ className }: { className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/WALLET_LOGOS/XRP-XRP-1024.png" alt="" className={`${className} rounded-full object-contain`} />
  );
}

export default function XrpYieldBoard(_props: { limit?: number }) {
  const [amount, setAmount] = useState("50000");
  const [days, setDays] = useState(365);

  const value = Math.min(Math.max(Number(amount) || 0, 0), MAX);
  // APY is already compounded, so shorter terms use the matching fraction of a year.
  const rewards = value >= MIN ? value * (Math.pow(1 + PRODUCT.apy / 100, days / 365) - 1) : 0;
  const fill = ((Math.max(value, MIN) - MIN) / (MAX - MIN)) * 100;

  const points = [
    PRODUCT.withdrawAnytime && "Withdraw anytime",
    PRODUCT.noLockups && "No lockups",
    "WITHDRAW ANYTIME",
    "NO LOCKUPS",
    "XRP",
    "BUILT FOR SHORT-TERM AND LONG-TERM HOLDERS",
    "$544.88M ASSETS ALLOCATED",
    "Built FOR TRUST. DESIGNED FOR LONG-TERM YIELD",
    "MAKE YOUR XRP WORK FOR YOU WHY HOLDING.",
  ].filter(Boolean) as string[];

  return (
    <div className="mt-8 max-w-[620px] space-y-10">
      <section>
        <h2 className="text-lg font-semibold leading-tight tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
          Earn up to {PRODUCT.apy}% Steady APY
        </h2>
        <p className="mt-3 text-[16px] text-neutral-600 dark:text-[#9ca3af]">
          Make your XRP work for you while holding.
        </p>
        <ul className="mt-5 space-y-2.5">
          {points.map((point) => (
            <li key={point} className="flex items-center gap-2.5 text-[14px] text-neutral-800 dark:text-[#e5e7eb]">
              <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-[#22c55e]" aria-hidden />
              {point}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#0c0f10] sm:p-7">
        <h3 className="text-[24px] font-semibold text-neutral-900 dark:text-white">
          See how much you could earn
        </h3>

        <label htmlFor="xrp-amount" className="mt-6 block text-[14px] font-medium text-neutral-800 dark:text-[#e5e7eb]">
          Amount
        </label>
        <div className={`${field} mt-2 overflow-hidden`}>
          <div className="flex items-center gap-1.5 px-4 pt-3.5">
            <span>$</span>
            <input
              id="xrp-amount"
              inputMode="numeric"
              value={amount}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "");
                setAmount(digits && Number(digits) > MAX ? String(MAX) : digits);
              }}
              onBlur={() => value < MIN && setAmount(String(MIN))}
              className="w-full bg-transparent outline-none"
            />
          </div>
          <input
            type="range"
            aria-label="Amount slider"
            min={MIN}
            max={MAX}
            step={100}
            value={Math.max(value, MIN)}
            onChange={(e) => setAmount(e.target.value)}
            style={{
              background: `linear-gradient(to right, #059669 ${fill}%, rgba(16,185,129,0.2) ${fill}%)`,
            }}
            className="mt-3 block h-2 w-full cursor-pointer appearance-none [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-emerald-600 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-emerald-600 [&::-webkit-slider-thumb]:shadow"
          />
        </div>
        <div className="mt-2 flex justify-between text-[13px] text-neutral-500 dark:text-[#8b929a]">
          <span>$100</span>
          <span>$250,000</span>
          <span>$500,000</span>
        </div>

        <p className="mt-8 text-[18px] font-medium text-neutral-900 dark:text-white">
          Stay flexible with your XRP
        </p>

        <label htmlFor="xrp-asset" className="mt-4 block text-[14px] font-medium text-neutral-800 dark:text-[#e5e7eb]">
          Asset
        </label>
        <div className={`${field} relative mt-2`}>
          <XrpLogo className="pointer-events-none absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2" />
          <select id="xrp-asset" defaultValue="XRP" className="w-full bg-transparent py-3.5 pl-12 pr-4 outline-none dark:[color-scheme:dark]">
            <option value="XRP">XRP</option>
          </select>
        </div>

        <label htmlFor="xrp-term" className="mt-5 block text-[14px] font-medium text-neutral-800 dark:text-[#e5e7eb]">
          Timeframe
        </label>
        <div className={`${field} mt-2`}>
          <select
            id="xrp-term"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="w-full bg-transparent px-4 py-3.5 outline-none dark:[color-scheme:dark]"
          >
            {TIMEFRAMES.map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </select>
        </div>

        <div className="mt-7 rounded-2xl bg-emerald-50 p-6 text-center dark:bg-[#0b1710]">
          <p className="text-[18px] font-medium text-neutral-900 dark:text-white">Estimated rewards</p>
          <p aria-live="polite" className="mt-2 text-[40px] font-semibold leading-none text-emerald-600 dark:text-[#22c55e]">
            ≈ {usd(rewards)}
          </p>
          <p className="mx-auto mt-3 max-w-[340px] text-[14px] text-neutral-600 dark:text-[#9ca3af]">
            Based on an estimated APY of up to {PRODUCT.apy}% over {days} days
          </p>
          <p className="mt-4 text-[14px] text-neutral-700 dark:text-[#d1d5db]">
            Holding idle: <strong>$0</strong>
          </p>
          <p className="mt-1.5 text-[14px] text-neutral-700 dark:text-[#d1d5db]">
            With XRP allocation: <strong>≈ {usd(rewards)}</strong>
          </p>

          <Link
            href={PRODUCT.signupHref}
            className="mt-5 flex items-center justify-between rounded-xl bg-emerald-400 p-2 pl-12 text-[15px] font-semibold text-neutral-950 hover:bg-emerald-300"
          >
            <span className="flex-1">Create account</span>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-950 text-white">
              <ArrowUpRight className="h-5 w-5" aria-hidden />
            </span>
          </Link>
        </div>

        <p className="mt-4 text-[12px] leading-relaxed text-neutral-500 dark:text-[#8b929a]">
          Estimates only. Returns are variable and not guaranteed, and you can lose some or all of your funds.
          Figures assume the XRP price stays the same.
        </p>
      </section>
    </div>
  );
}