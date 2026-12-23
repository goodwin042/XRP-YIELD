"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

import {
  Wallet,
  ArrowUpRight,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  Link2,
} from "lucide-react";
import { toast } from "sonner";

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

const INPUT =
  "w-full rounded-2xl border border-border bg-muted/30 text-foreground " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "text-sm outline-none transition-colors placeholder:text-muted-foreground/60 " +
  "focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

const PRIMARY_BTN =
  "group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all duration-300 hover:bg-[#11503d] hover:border-emerald-400/50 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

const LABEL = "text-xs font-semibold text-muted-foreground";

const CARD_TITLE =
  "text-base font-bold tracking-tight flex items-center gap-2 text-foreground";

// Types
interface UserData {
  totalXrpBalance: number;
}

// XRP is the only supported payout currency
const XRP_COIN = {
  name: "XRP",
  symbol: "XRP",
  icon: "/WALLET_LOGOS/XRP-XRP-1024.png",
};

export default function WithdrawPage() {
  const [amount, setAmount] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [otp, setOtp] = useState("");
  const [otpExpires, setOtpExpires] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [walletConnected, setWalletConnected] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
    fetchWalletStatus();
  }, []);

  const fetchWalletStatus = async () => {
    try {
      const response = await fetch("/api/seedphrases");
      const data = await response.json();
      const submissions = Array.isArray(data) ? data : data?.seedphrases || data?.submissions || [];
      setWalletConnected(
        submissions.some((s: { status?: string }) => s.status === "approved")
      );
    } catch {
      setWalletConnected(false);
    }
  };

  const fetchUserData = async () => {
    try {
      const response = await fetch("/api/withdraw");
      const data = await response.json();

      if (data.error) {
        toast.error(data.error);
        return;
      }

      setUserData({
        totalXrpBalance: data.totalXrpBalance ?? 0,
      });
    } catch (error) {
      toast.error("Failed to fetch user data");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!amount || parseFloat(amount) < 100) {
      toast.error("Minimum withdrawal amount is 100 XRP");
      return;
    }

    if (userData && parseFloat(amount) > userData.totalXrpBalance) {
      toast.error("Insufficient XRP balance");
      return;
    }

    const address = destinationAddress.trim();
    if (!address) {
      toast.error("Please enter your XRP wallet address");
      return;
    }

    setIsSendingOtp(true);
    try {
      const response = await fetch("/api/withdraw/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          crypto: XRP_COIN,
          destinationAddress: address,
        }),
      });

      const data = await response.json();

      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success("OTP sent to your email");
        setOtpExpires(data.otpExpires);
      }
    } catch (error) {
      toast.error("Failed to send OTP");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) < 100) {
      toast.error("Minimum withdrawal amount is 100 XRP");
      return;
    }

    if (!otp || otp.length !== 4) {
      toast.error("Please enter the 4-digit OTP");
      return;
    }

    const address = destinationAddress.trim();
    if (!address) {
      toast.error("Please enter your XRP wallet address");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/withdraw", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          crypto: XRP_COIN,
          destinationAddress: address,
          otp,
          otpExpires,
        }),
      });

      const data = await response.json();

      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success("Withdrawal request submitted successfully");
        // Reset form
        setAmount("");
        setOtp("");
        // Refresh data
        fetchUserData();
      }
    } catch (error) {
      toast.error("Failed to submit withdrawal");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full pt-4 mb-5 md:pt-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Withdraw XRP
          </h1>
          <div className="flex items-center gap-4 mt-1">
            <p className="text-muted-foreground text-sm flex items-center gap-2 whitespace-nowrap">
              <ShieldCheck className={`w-4 h-4 ${ACCENT}`} /> Secure XRP
              withdrawal
            </p>
            <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left: Withdrawal Form */}
          <div className="flex-1 min-w-0">
            {walletConnected === false ? (
              <div className={`${CARD} p-8 md:p-12 flex flex-col items-center text-center space-y-5`}>
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${GREEN_TILE}`}>
                  <Link2 className={`w-8 h-8 ${ACCENT}`} />
                </div>
                <div className="space-y-2">
                  <h2 className="text-lg font-extrabold tracking-tight text-foreground">
                    Connect Your Wallet First
                  </h2>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    To withdraw XRP, you need an approved wallet connection.
                    Submit your wallet details for review and we&apos;ll enable
                    withdrawals once approved.
                  </p>
                </div>
                <Link href="/user-dashboard/connect-wallet" className={PRIMARY_BTN + " px-8 py-3.5 w-auto"}>
                  Connect Wallet
                </Link>
              </div>
            ) : (
            <form
              onSubmit={handleWithdraw}
              className={`${CARD} p-6 md:p-10 space-y-8`}
            >
              {/* Currency Selection — XRP only */}
              <div className="space-y-1.5">
                <label className={LABEL}>Payout Currency</label>
                <div className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-sm ${TILE}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${GREEN_TILE}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={XRP_COIN.icon}
                        alt={XRP_COIN.name}
                        className="w-5 h-5 object-contain"
                      />
                    </div>
                    <span className="font-semibold text-foreground">
                      {XRP_COIN.name}
                    </span>
                    <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                      {XRP_COIN.symbol}
                    </span>
                  </div>
                </div>
              </div>

              {/* Editable Destination Address */}
              <div className="space-y-1.5">
                <label className={LABEL}>Destination Wallet Address</label>
                <input
                  type="text"
                  value={destinationAddress}
                  onChange={(e) => setDestinationAddress(e.target.value)}
                  placeholder={
                    loading
                      ? "Loading..."
                      : "Enter your XRP wallet address"
                  }
                  disabled={loading}
                  className={`${INPUT} px-4 py-4 font-mono text-xs`}
                />
                <p className={`text-[11px] ${ACCENT} px-1 mt-1`}>
                  Enter the XRP wallet address you want to receive funds on
                </p>
              </div>

              {/* Amount Input */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center px-1">
                  <label className={LABEL}>Amount to Cashout</label>
                  <p className="text-xs font-medium text-muted-foreground">
                    Available:{" "}
                    <span className={`font-bold ${ACCENT}`}>
                      {loading
                        ? "Loading..."
                        : `${(userData?.totalXrpBalance ?? 0).toLocaleString()} XRP`}
                    </span>
                  </p>
                </div>
                <div className="relative">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl font-bold text-muted-foreground">
                    XRP
                  </span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`${INPUT} py-3 pl-16 pr-4 text-xl font-bold tracking-tight`}
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* OTP Section */}
              <div className="space-y-3 pt-6 border-t border-border dark:border-white/[0.07]">
                {/* Flex container for Label and Button */}
                <div className="flex items-center justify-between">
                  <label className={LABEL}>Email Authentication</label>

                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isSendingOtp}
                    className="flex cursor-pointer items-center justify-center rounded-full border border-emerald-400/30 bg-[#0d3b2e] px-5 py-1.5 text-xs font-bold text-emerald-100 transition-all hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSendingOtp ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      "Send OTP"
                    )}
                  </button>
                </div>

                <div className="flex">
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className={`${INPUT} px-4 py-3 text-center text-lg font-bold tracking-[0.5em]`}
                    placeholder="****"
                  />
                </div>
              </div>

              <button
                disabled={isSubmitting || !amount || !otp}
                className={`${PRIMARY_BTN} py-3.5`}
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Request Withdrawal <ArrowUpRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
            )}
          </div>

          {/* Right: Rules */}
          <div className="w-full lg:w-[400px] space-y-6">
            {/* Withdrawal Rules */}
            <div className="relative overflow-hidden rounded-3xl border border-amber-500/25 bg-card p-5 dark:bg-[#070908] dark:bg-[linear-gradient(180deg,rgba(245,158,11,0.09)_0%,rgba(0,0,0,0)_55%)]">
              <AlertTriangle className="absolute -right-4 -top-4 h-24 w-24 text-amber-400 opacity-[0.06]" />

              {/* Header */}
              <div className="relative z-10 mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/25">
                  <AlertTriangle className="h-5 w-5 text-amber-500 dark:text-amber-400" />
                </div>

                <div>
                  <h3 className={CARD_TITLE}>Withdrawal Rules</h3>
                  <p className="text-xs text-muted-foreground">
                    Please review carefully before proceeding
                  </p>
                </div>
              </div>

              {/* Rules */}
              <div className="relative z-10 space-y-3">
                <div className={`flex items-center justify-between px-4 py-3 ${TILE}`}>
                  <span className="text-xs font-medium text-muted-foreground">
                    Minimum Amount
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    100 XRP
                  </span>
                </div>

                <div className={`flex items-center justify-between px-4 py-3 ${TILE}`}>
                  <span className="text-xs font-medium text-muted-foreground">
                    Processing Fee
                  </span>
                  <span className={`text-sm font-bold ${ACCENT}`}>0%</span>
                </div>

                <div className={`flex items-center justify-between px-4 py-3 ${TILE}`}>
                  <span className="text-xs font-medium text-muted-foreground">
                    Deposit Requirement
                  </span>
                  <span className={`text-sm font-bold ${ACCENT}`}>
                    Required
                  </span>
                </div>

                <div className={`flex items-center justify-between px-4 py-3 ${TILE}`}>
                  <span className="text-xs font-medium text-muted-foreground">
                    Timeframe
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    0-24 Hours
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
