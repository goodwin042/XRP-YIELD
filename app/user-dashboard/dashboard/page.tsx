"use client";
import React, { useState, useEffect } from "react";
import {
  Wallet,
  Coins,
  Gift,
  Users,
  Layers,
  ArrowDownCircle,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { getGreeting } from "@/lib/utils";
import TradingReports from "@/components/user-dashboard/TradingReports";
import LiveXrpPrice from "@/components/user-dashboard/LiveXrpPrice";

const CARD =
  "relative overflow-hidden rounded-3xl border border-border bg-card dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";
const GREEN_TILE =
  "rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center";
const ACCENT = "text-emerald-500 dark:text-emerald-400";
const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold px-5 py-2.5 transition-all shadow-lg shadow-emerald-900/30";
const SECONDARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card dark:bg-white/[0.03] text-foreground text-xs font-bold px-5 py-2.5 transition-all hover:border-emerald-500/40 hover:text-emerald-500";

// Format numbers in full (no K/M/B abbreviation)
const formatNumber = (num: number): string => {
  num = num ?? 0;
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
};

const formatUsd = (num: number): string => {
  return `$${num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export default function UserOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [xrpPrice, setXrpPrice] = useState<number | null>(null);

  const [userData, setUserData] = useState({
    name: "Investor",
    country: "Global",
  });

  const [financialData, setFinancialData] = useState({
    totalXrpBalance: 0,
    totalReward: 0,
    totalReferral: 0,
    activePlans: 0,
    totalWithdrawal: 0,
    totalDeposit: 0,
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userResponse = await fetch("/api/user/info");
        const userResult = await userResponse.json();

        if (userResult.success) {
          setUserData({
            name: userResult.user.username || userResult.user.fullName,
            country: userResult.user.country || "Global",
          });
        }

        const financialResponse = await fetch("/api/user-dashboard/financial-data");

        const financialResult = await financialResponse.json();

        if (financialResult.success) {
          setFinancialData({
            totalXrpBalance: financialResult.financialData.totalXrpBalance,
            totalReward: financialResult.financialData.totalReward,
            totalReferral: financialResult.financialData.totalReferral,
            activePlans: financialResult.financialData.activePlans,
            totalWithdrawal: financialResult.financialData.totalWithdrawal,
            totalDeposit: financialResult.financialData.totalDeposit,
          });
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchXrpPrice = async () => {
      try {
        const response = await fetch(
          process.env.NEXT_PUBLIC_COINGECKO_API_URL ||
            "https://api.coingecko.com/api/v3/simple/price?ids=ripple&vs_currencies=usd"
        );
        const result = await response.json();
        if (typeof result?.ripple?.usd === "number") {
          setXrpPrice(result.ripple.usd);
        }
      } catch (error) {
        console.error("Error fetching XRP price:", error);
      }
    };

    fetchUserData();
    fetchXrpPrice();

    // Poll the live XRP price so USD equivalents fluctuate in the UI only
    const priceInterval = setInterval(fetchXrpPrice, 5_000);
    return () => clearInterval(priceInterval);
  }, []);

  const moneyStats: {
    label: string;
    value: number;
    icon: React.ElementType;
    link: string;
    suffix: string;
    showUsd?: boolean;
  }[] = [
    {
      label: "Total XRP Balance",
      value: financialData.totalXrpBalance,
      icon: Coins,
      link: "/user-dashboard/transactions",
      suffix: " XRP",
      showUsd: true,
    },
    {
      label: "Total Rewards",
      value: financialData.totalReward,
      icon: Gift,
      link: "/user-dashboard/transactions",
      suffix: " XRP",
      showUsd: true,
    },
    {
      label: "Total Referral",
      value: financialData.totalReferral,
      icon: Users,
      link: "/user-dashboard/referrals",
      suffix: " XRP",
    },
    {
      label: "Active Plans",
      value: financialData.activePlans,
      icon: Layers,
      link: "/user-dashboard/my-investments",
      suffix: "",
    },
    {
      label: "Total Deposits",
      value: financialData.totalDeposit,
      icon: ArrowDownCircle,
      link: "/user-dashboard/transactions",
      suffix: " XRP",
      showUsd: true,
    },
    {
      label: "Total Withdrawals",
      value: financialData.totalWithdrawal,
      icon: ArrowUpRight,
      link: "/user-dashboard/transactions",
      suffix: " XRP",
      showUsd: true,
    },
  ];

  return (
    <div className="space-y-8 pt-4 md:pt-8 mb-5 lg:mb-0">
      <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight leading-none">
            {loading ? (
              <div className="h-10 w-64 bg-muted rounded animate-pulse"></div>
            ) : (
              getGreeting(userData?.name || "User")
            )}
          </h1>
          <p className="text-sm text-muted-foreground font-medium mt-2">
            Here&apos;s your portfolio at a glance.
          </p>
        </div>
       <Link
  href="/user-dashboard/invest"
  className={`bg-emerald-600 hover:bg-emerald-500 rounded-full hidden md:block px-5 py-2.5 text-sm font-semibold shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl`}
>
  See Plans
</Link>
      </section>
      </div>

      {/* Live XRP price — full width */}
      <LiveXrpPrice />

      {/* Stats Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-6 md:grid-cols-4 gap-4">
        {moneyStats.map((stat) => {
          const isXrp = stat.suffix === " XRP";
          const usdtValue =
            stat.showUsd && xrpPrice !== null ? stat.value * xrpPrice : null;

          return (
            <Link
              key={stat.label}
              href={stat.link}
              className={`${CARD} min-w-0 p-4 flex flex-col gap-2 group hover:border-emerald-500/40 transition-all`}
            >
              {/* Label + icon badge */}
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-muted-foreground leading-snug">
                  {stat.label}
                </p>
                <div className={`${GREEN_TILE} w-8 h-8 shrink-0 !rounded-full`}>
                  <stat.icon className={`w-4 h-4 ${ACCENT}`} />
                </div>
              </div>

              {/* Big value */}
              {loading ? (
                <span className="block h-7 w-20 bg-muted rounded animate-pulse" />
              ) : (
                <p className="text-base lg:text-lg font-extrabold tracking-tight truncate">
                  {`${formatNumber(stat.value)}${stat.suffix}`}
                </p>
              )}

              {/* Bottom accent row */}
              {loading ? (
                <span className="block h-4 w-24 bg-muted rounded animate-pulse" />
              ) : (
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span
                    className={`${GREEN_TILE} !rounded-full w-4 h-4 shrink-0`}
                  >
                    {isXrp ? (
                      <Wallet className={`w-2.5 h-2.5 ${ACCENT}`} />
                    ) : (
                      <Layers className={`w-2.5 h-2.5 ${ACCENT}`} />
                    )}
                  </span>
                  <span className={`text-xs font-bold ${ACCENT} truncate`}>
                    {stat.showUsd
                      ? usdtValue !== null
                        ? `≈ ${formatUsd(usdtValue)}`
                        : "≈ $—"
                      : "Live now"}
                  </span>
                </div>
              )}
            </Link>
          );
        })}
      </section>

      {/* Promo / Info Row */}
      <div className="lg:flex lg:items-start grid grid-cols-1 gap-8">
       {/* Capital Protection */}
<section className="relative isolate overflow-hidden rounded-3xl border border-emerald-400/15 bg-[linear-gradient(135deg,#040f0a_0%,#08150f_45%,#0d3326_100%)] p-6 text-white md:p-7 lg:flex-1">
      {/* Soft green glow, top right */}
      <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-emerald-500/20 blur-3xl" />

      {/* XRP logo, faded into the background */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/xrp.png"
        alt=""
        aria-hidden="true"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        className="pointer-events-none absolute -right-8 top-1/2 h-44 w-44 -translate-y-1/2 select-none object-contain opacity-25 mix-blend-screen [mask-image:radial-gradient(circle,black_40%,transparent_72%)] sm:-right-4 sm:opacity-70 md:h-56 md:w-56"
      />

      <div className="relative z-10">
        <div className="sm:pr-36 md:pr-44">
          {/* Badge + title */}
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-300/30 bg-gradient-to-br from-emerald-500 to-emerald-800 shadow-[0_0_18px_rgba(16,185,129,0.35)]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold leading-snug tracking-tight">
              Secure XRP Deposits &amp; Withdrawals
            </h2>
          </div>

          <p className="mt-4 max-w-xl text-[13px] font-medium leading-relaxed text-white/70">
            Fund your account with XRP in minutes and withdraw your earnings at the end of the Plan.{" "}
            <span className="font-bold text-white">Fast, secure, and fully transparent</span>
            {" "}— every deposit and payout is tracked in your transaction history.
          </p>
        </div>

        {/* Full width on mobile, fits its text from sm up */}
        <Link
          href="/user-dashboard/deposit"
          className="mt-5 flex w-full items-center justify-center rounded-full border border-white/70 px-6 py-2.5 text-sm font-bold transition-colors hover:border-emerald-300 hover:bg-emerald-400/10 hover:text-emerald-100 sm:inline-flex sm:w-auto"
        >
          Deposit XRP
        </Link>
      </div>
    </section>
      </div>


      
      {/* Recent Activity */}
      <TradingReports />
      </div>
  );
}