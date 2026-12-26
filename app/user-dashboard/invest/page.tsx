"use client";
import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Zap,
  TrendingUp,
  ShieldCheck,
  Bot,
  Calculator,
  Star,
  ArrowRight,
  Wallet,
  BarChart2,
  Check,
} from "lucide-react";
import { toast } from "sonner";

import InvestmentModal from "@/components/user-dashboard/InvestmentModal";

// ─── Design tokens (same as Profile & Settings page) ─────────────────────────
const CARD =
  "relative overflow-hidden rounded-3xl border border-border bg-card " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const TILE =
  "rounded-2xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const PRIMARY_BTN =
  "group flex cursor-pointer items-center justify-center gap-2 rounded-full " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all duration-300 hover:bg-[#11503d] hover:border-emerald-400/50 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 " +
  "text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const LABEL = "text-xs font-semibold text-muted-foreground";

const CARD_TITLE =
  "text-sm font-bold tracking-tight flex items-center gap-2 text-foreground";

const DIVIDER = "border-border dark:border-white/[0.07]";

// ─── Types ────────────────────────────────────────────────────────────────────
// color / accent / border are no longer used for styling (the UI uses one emerald
// palette) but are kept on the type so InvestmentModal's `plan` prop is unchanged.
interface Plan {
  id: number;
  name: string;
  min: number;
  max: number | null;
  roi: number;
  duration: number;
  icon: React.ReactNode;
  color: string;
  accent: string;
  border: string;
  badge: string | null;
  perks: string[];
}

// ─── Plan Data (4 XRP Yield Plans from reference) ─────────────────────────────
const plans: Plan[] = [
  {
    id: 1,
    name: "30-Day Plan",
    min: 100,
    max: 1_000_000,
    roi: 5,
    duration: 30,
    icon: <Zap className="w-5 h-5" />,
    color: "from-sky-500/20 to-sky-500/5",
    accent: "text-sky-500",
    border: "border-sky-500/30",
    badge: null,
    perks: [
      "Term: 30 Days",
      "Rewards: 5% APY",
      "Early Withdrawal: No",
      "Fixed-term XRP custody",
    ],
  },
  {
    id: 2,
    name: "90-Day Plan",
    min: 1_000,
    max: 5_000_000,
    roi: 8,
    duration: 90,
    icon: <TrendingUp className="w-5 h-5" />,
    color: "from-purple-500/20 to-purple-500/5",
    accent: "text-purple-500",
    border: "border-purple-500/30",
    badge: "Popular",
    perks: [
      "Term: 90 Days",
      "Rewards: 8% APY",
      "Early Withdrawal: No",
      "Fixed-term XRP custody",
    ],
  },
  {
    id: 3,
    name: "180-Day Plan",
    min: 10_000,
    max: 50_000_000,
    roi: 12,
    duration: 180,
    icon: <ShieldCheck className="w-5 h-5" />,
    color: "from-emerald-500/20 to-emerald-500/5",
    accent: "text-emerald-500",
    border: "border-emerald-500/30",
    badge: null,
    perks: [
      "Term: 180 Days",
      "Rewards: 12% APY",
      "Early Withdrawal: No",
      "Fixed-term XRP custody",
    ],
  },
  {
    id: 4,
    name: "365-Day Plan",
    min: 100_000,
    max: 100_000_000,
    roi: 20,
    duration: 365,
    icon: <Bot className="w-5 h-5" />,
    color: "from-amber-500/20 to-amber-500/5",
    accent: "text-amber-500",
    border: "border-amber-500/30",
    badge: "Highest APY",
    perks: [
      "Term: 365 Days",
      "Rewards: 20% APY",
      "Early Withdrawal: No",
      "Fixed-term XRP custody",
    ],
  },
];

// APY scales by fixed-term duration: 30d→5%, 90d→8%, 180d→12%, 365d→20%
const APY_BY_DURATION: Record<number, number> = {
  30: 0.05,
  90: 0.08,
  180: 0.12,
  365: 0.2,
};

const apyRateFor = (days: number) => APY_BY_DURATION[days] ?? 0.2;

// ─── Calculator ────────────────────────────────────────────────────────────────
// MATH:
//   Estimated rewards = amount × APY × (days / 365)
//   Total value       = amount + estimatedRewards
function InvestmentCalculator({
  setSelectedPlan,
  setIsModalOpen,
}: {
  setSelectedPlan: (plan: Plan) => void;
  setIsModalOpen: (isOpen: boolean) => void;
}) {
  const [amount, setAmount] = useState(1_000);
  const [days, setDays] = useState(365);

  const apyRate = apyRateFor(days);
  const totalProfit = amount * apyRate * (days / 365);
  const dailyEarnings = totalProfit / days;
  const totalReturn = amount + totalProfit;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${GREEN_TILE}`}>
          <Calculator className={`h-[18px] w-[18px] ${ACCENT}`} />
        </div>
        <div>
          <h2 className={CARD_TITLE}>XRP Yield Calculator</h2>
          <p className="text-xs text-muted-foreground">
            Estimate your potential rewards · fixed-term APY (5%–20%) · minimum 100 XRP to 100,000,000 XRP
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* ── Inputs ── */}
        <div className={`${CARD} space-y-6 p-5 md:p-6`}>
          {/* Amount Input */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className={LABEL} htmlFor="investment-amount">
                Investment Amount (XRP)
              </label>
              <span className={`text-sm font-bold tabular-nums ${ACCENT}`}>
                {amount.toLocaleString()} XRP
              </span>
            </div>
            <input
              id="investment-amount"
              type="number"
              min={100}
              max={100_000_000}
              step={100}
              value={amount}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
              placeholder="Enter amount in XRP"
              className="h-10 w-full rounded-xl border border-border bg-muted/40 px-3 text-sm font-semibold tabular-nums text-foreground outline-none focus:border-emerald-500/50 dark:border-white/10 dark:bg-[#0b0d0c]"
            />
            <div className="mt-1 flex justify-between">
              <span className="text-[11px] text-muted-foreground">Min 100 XRP</span>
              <span className="text-[11px] text-muted-foreground">Max 100,000,000 XRP</span>
            </div>
          </div>

          {/* Plan Duration Selector */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className={LABEL}>Plan Duration</label>
              <span className={`text-sm font-bold tabular-nums ${ACCENT}`}>
                {days} Days
              </span>
            </div>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="h-10 w-full cursor-pointer rounded-xl border border-border bg-muted/40 px-3 text-sm font-semibold text-foreground outline-none dark:border-white/10 dark:bg-[#0b0d0c]"
            >
              <option value={30}>30 Days (5% APY)</option>
              <option value={90}>90 Days (8% APY)</option>
              <option value={180}>180 Days (12% APY)</option>
              <option value={365}>365 Days (20% APY)</option>
            </select>
          </div>

          {/* Rate breakdown box */}
          <div className={`${TILE} divide-y p-1 ${DIVIDER}`}>
            {[
              { k: "Annual Yield Rate (APY)", v: `${Math.round(apyRate * 100)}% APY`, accent: true },
              { k: "Avg. daily accrual", v: `+${dailyEarnings.toFixed(2)} XRP` },
              { k: "Early withdrawal", v: "No (Fixed-term)" },
            ].map((row) => (
              <div key={row.k} className={`flex justify-between px-3 py-2.5 text-xs ${DIVIDER}`}>
                <span className="font-medium text-muted-foreground">{row.k}</span>
                <span className={`font-bold tabular-nums ${row.accent ? ACCENT : "text-foreground"}`}>
                  {row.v}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Results ── */}
        <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-emerald-400/20 bg-[#0d3b2e] bg-[linear-gradient(180deg,rgba(16,185,129,0.18)_0%,rgba(0,0,0,0)_70%)] p-5 text-emerald-50 md:p-6">
          <TrendingUp className="absolute -right-4 -top-4 h-28 w-28 text-emerald-300 opacity-[0.06]" />
          <p className="relative text-xs font-semibold text-emerald-100/70">Estimated XRP rewards</p>

          <div className="relative space-y-4">
            {/* Estimated rewards */}
            <div>
              <p className="mb-0.5 text-xs text-emerald-100/60">Estimated Rewards</p>
              <p className="text-xl font-extrabold tracking-tight tabular-nums">
                +{totalProfit.toFixed(2)} XRP
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-100/50">
                {amount.toLocaleString()} XRP × {Math.round(apyRate * 100)}% APY ({days}/365 days)
              </p>
            </div>

            <div className="h-px bg-white/10" />

            {/* Total value */}
            <div>
              <p className="mb-0.5 text-xs text-emerald-100/60">Total Value at Maturity</p>
              <p className="text-2xl font-extrabold tracking-tight tabular-nums text-emerald-300">
                {totalReturn.toFixed(2)} XRP
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-100/50">
                {amount.toLocaleString()} XRP + {totalProfit.toFixed(2)} XRP
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const matched = plans.find((p) => p.duration === days) ?? plans[3];
                setSelectedPlan(matched);
                setIsModalOpen(true);
              }}
              className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-300/30 bg-emerald-400/15 px-4 py-3 text-xs font-bold text-emerald-100 transition hover:bg-emerald-400/25"
            >
              Calculate &amp; Choose Plan
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Plan Card ────────────────────────────────────────────────────────────────
function PlanCard({ plan, onInvestClick }: { plan: Plan; onInvestClick: (plan: Plan) => void }) {
  const totalProfit = plan.min * (plan.roi / 100) * (plan.duration / 365);
  const totalReturn = plan.min + totalProfit;
  const featured = !!plan.badge;

  return (
    <div
      className={`${CARD} group flex flex-col transition-all duration-500 ease-out hover:-translate-y-0.5 hover:border-emerald-400/30 ${
        featured ? "ring-1 ring-emerald-400/30 dark:border-t-emerald-400/50" : ""
      }`}
    >
      <div className="flex flex-1 flex-col p-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${GREEN_TILE} ${ACCENT}`}
            >
              {plan.icon}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold leading-tight tracking-tight text-foreground">
                {plan.name}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Min {plan.min.toLocaleString()} XRP
                {plan.max ? ` · Max ${plan.max.toLocaleString()} XRP` : ""}
              </p>
            </div>
          </div>

          {plan.badge && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/40 bg-[#0d3b2e] px-2.5 py-1 text-[10px] font-semibold text-emerald-100">
              <Star className="h-3 w-3 fill-current" />
              {plan.badge}
            </span>
          )}
        </div>

        {/* APY hero */}
        <div className={`${TILE} mt-4 p-4`}>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Annual Yield Rate (APY)</p>
              <p className={`text-3xl font-extrabold leading-none tracking-tight tabular-nums ${ACCENT}`}>
                {plan.roi}%
              </p>
            </div>
            <p className="pb-0.5 text-right text-[11px] text-muted-foreground">
              {plan.duration}-day term
            </p>
          </div>
          {/* APY meter (relative to 20% top tier) */}
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-300"
              style={{ width: `${Math.min(100, (plan.roi / 20) * 100)}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className={`${TILE} px-2 py-2.5 text-center`}>
            <p className={`text-xs font-bold tabular-nums ${ACCENT}`}>
              +{totalProfit.toFixed(1)}
            </p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">Est. XRP</p>
          </div>
          <div className={`${TILE} px-2 py-2.5 text-center`}>
            <p className="text-xs font-bold text-foreground">{plan.duration} days</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">Duration</p>
          </div>
          <div className={`${TILE} px-2 py-2.5 text-center`}>
            <p className="text-xs font-bold tabular-nums text-foreground">
              {totalReturn.toFixed(1)}
            </p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">Total XRP</p>
          </div>
        </div>

        {/* Example */}
        <p className="mt-3 rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] px-3 py-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          {plan.min.toLocaleString()} XRP →{" "}
          <span className={`font-bold ${ACCENT}`}>+{totalProfit.toFixed(2)} XRP</span> rewards in{" "}
          {plan.duration} days
        </p>

        {/* Perks */}
        <ul className={`mt-4 flex-1 space-y-2 border-t pt-4 ${DIVIDER}`}>
          {plan.perks.map((perk: string, i: number) => (
            <li key={i} className="flex items-start gap-2.5 text-xs leading-snug text-foreground/85">
              <span className={`mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${GREEN_TILE}`}>
                <Check className={`h-2.5 w-2.5 ${ACCENT}`} strokeWidth={3} />
              </span>
              {perk}
            </li>
          ))}
        </ul>

        {/* CTA */}
        <button
          onClick={() => onInvestClick(plan)}
          className={`${featured ? PRIMARY_BTN : SECONDARY_BTN} group/btn mt-5 w-full py-2.5`}
        >
          Choose Plan
          <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
        </button>

        <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
          Minimum investment: {plan.min.toLocaleString()} XRP
        </p>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function InvestPage() {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userBalance, setUserBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const calcRef = useRef<HTMLDivElement>(null);

  const fetchUserBalance = async () => {
    try {
      const response = await fetch("/api/user/profile");
      if (response.ok) {
        const data = await response.json();
        setUserBalance(data.user.totalXrpBalance || 0);
      }
    } catch (error) {
      console.error("Error fetching user balance:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserBalance();
  }, []);

  const scrollToCalc = () => {
    calcRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleInvestClick = (plan: Plan) => {
    setSelectedPlan(plan);
    setIsModalOpen(true);
  };

  const handleInvestConfirm = async (planId: number, amount: number) => {
    try {
      const response = await fetch("/api/investments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ planId, amount }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Investment failed");
      }

      setUserBalance((prev) => prev - amount);
      return data;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to start plan");
      throw error;
    }
  };

  return (
    <div className="w-full pt-4 mb-5 md:pt-10">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Page Hero */}
        <section className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="w-full flex-1">
            <h1 className="text-xl font-extrabold tracking-tight text-foreground">
              Yield Plans
            </h1>
            <div className="mt-1 flex items-center gap-4">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className={`h-4 w-4 shrink-0 ${ACCENT}`} />
                Choose from our fixed-term XRP yield plans · Minimum 100 XRP to 100,000,000 XRP
              </p>
              <div className="hidden h-[1px] flex-1 bg-border dark:bg-white/[0.07] md:block" />
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center md:w-auto">
            {!isLoading && (
              <span
                className={`${TILE} inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-muted-foreground`}
              >
                <Wallet className={`h-4 w-4 ${ACCENT}`} />
                XRP Balance
                <span className={`font-bold tabular-nums ${ACCENT}`}>
                  {userBalance.toLocaleString(undefined, {
                    maximumFractionDigits: 6,
                  })}{" "}
                  XRP
                </span>
              </span>
            )}

            {/* DEPOSIT CTA */}
            <Link
              href="/user-dashboard/deposit"
              className={`${PRIMARY_BTN} w-full rounded-xl px-4 py-2.5 md:w-auto`}
            >
              <Wallet className="h-4 w-4" />
              Deposit XRP
            </Link>
          </div>
        </section>

        {/* Fixed Calculator Button */}
        <button
          onClick={scrollToCalc}
          aria-label="Jump to XRP yield calculator"
          className="fixed bottom-15 right-1 z-50 flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-emerald-400/40 bg-[#0d3b2e] text-emerald-100 shadow-xl shadow-black/30 transition-all duration-300 hover:scale-110 hover:bg-[#11503d] lg:bottom-6 lg:right-8"
        >
          <Calculator className="h-5 w-5" />
        </button>

        {/* Plans Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={CARD_TITLE}>
              <BarChart2 className={`h-4 w-4 ${ACCENT}`} /> Yield Plans
            </h2>
            <p className="text-xs text-muted-foreground">
              All plans are fixed-term. Choose the plan that fits your goals.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} onInvestClick={handleInvestClick} />
            ))}
          </div>
        </section>

        {/* Calculator */}
        <div ref={calcRef}>
          <InvestmentCalculator setSelectedPlan={setSelectedPlan} setIsModalOpen={setIsModalOpen} />
        </div>

        {/* Trust strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            {
              icon: ShieldCheck,
              title: "Why Choose XRP Yield?",
              desc: "Fixed-Term Plans · Competitive APY Rates · Transparent Operations · Secure Asset Custody · Trusted by the XRP Community",
            },
            {
              icon: Zap,
              title: "Important Notice",
              desc: "Digital assets involve risk. Returns are not guaranteed. Past performance does not guarantee future results.",
            },
          ].map((t, i) => (
            <div key={i} className={`${CARD} flex items-center gap-4 p-4`}>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${GREEN_TILE}`}>
                <t.icon className={`h-5 w-5 ${ACCENT}`} />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{t.title}</p>
                <p className="text-xs text-muted-foreground">{t.desc}</p>
              </div>
            </div>
          ))}
        </section>
      </div>

      {/* Investment Modal */}
      {selectedPlan && (
        <InvestmentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          plan={selectedPlan}
          userBalance={userBalance}
          onConfirm={handleInvestConfirm}
        />
      )}

    </div>
  );
}