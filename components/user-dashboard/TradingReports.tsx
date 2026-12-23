"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowDownCircle,
  ArrowUpRight,
  ChevronRight,
  Receipt,
  TrendingUp,
  Wallet,
} from "lucide-react";

// ─── Design tokens ────────────────────────────────────────────────────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const DIVIDER = "border-border dark:border-white/[0.06]";

// ─── Types ────────────────────────────────────────────────────────────────────
type TransactionType = "deposit" | "withdrawal" | "investment" | "roi";

type TransactionStatus =
  | "completed"
  | "pending"
  | "failed"
  | "approved"
  | "rejected"
  | "active";

interface Tx {
  id: string;
  type: TransactionType;
  amount: number;
  method: string;
  status: TransactionStatus | string;
  time: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number, d = 2) =>
  (n ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });

const TYPE_LABEL: Record<TransactionType, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  investment: "Investment",
  roi: "Reward",
};

const statusGroup = (s: string) =>
  s === "completed" || s === "approved" || s === "active" || s === "won"
    ? "completed"
    : s === "pending"
    ? "pending"
    : "failed";

// Signed amount: deposits/roi are +, withdrawals/investment are −
const signedAmount = (t: Tx) =>
  t.type === "deposit" || t.type === "roi" ? t.amount : -t.amount;

const fmtDateTime = (time: number) => {
  if (!time) return "—";
  const d = new Date(time);
  if (isNaN(d.getTime())) return "—";
  return `${d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} · ${d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;
};

// ─── Small components ─────────────────────────────────────────────────────────
function StatusPill({ status }: { status: string }) {
  const good = statusGroup(status) === "completed";
  const pending = statusGroup(status) === "pending";
  const styles = good
    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/20"
    : pending
    ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
    : "bg-red-500/10 text-red-500 border-red-500/20";
  const dot = good ? "bg-emerald-400" : pending ? "bg-amber-500" : "bg-red-500";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${styles}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status.replace(/_/g, " ")}
    </span>
  );
}

function TypeBadge({ type }: { type: TransactionType }) {
  const colors: Record<TransactionType, string> = {
    deposit: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    withdrawal: "border-red-500/20 bg-red-500/10 text-red-500",
    investment: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    roi: "border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${colors[type]}`}
    >
      {TYPE_LABEL[type]}
    </span>
  );
}

function getTypeIcon(type: TransactionType) {
  const cls = "w-4 h-4";
  switch (type) {
    case "deposit":
      return (
        <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 bg-emerald-500/10 border border-emerald-500/20">
          <ArrowDownCircle className={`${cls} text-emerald-500 dark:text-emerald-300`} />
        </div>
      );
    case "withdrawal":
      return (
        <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 bg-red-500/10 border border-red-500/20">
          <ArrowUpRight className={`${cls} text-red-500`} />
        </div>
      );
    case "investment":
      return (
        <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 bg-blue-500/10 border border-blue-500/20">
          <Wallet className={`${cls} text-blue-500`} />
        </div>
      );
    case "roi":
      return (
        <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 bg-purple-500/10 border border-purple-500/20">
          <TrendingUp className={`${cls} text-purple-500`} />
        </div>
      );
  }
}

// ─── Component ────────────────────────────────────────────────────────────────
const MAX_ROWS = 10;

export default function TradingReports() {
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        const userResponse = await fetch("/api/user/info");
        const userResult = await userResponse.json();
        const userId = userResult?.user?.id;

        const [depositsRes, withdrawalsRes, investmentsRes] = await Promise.all([
          fetch(`/api/user-dashboard/deposit${userId ? `?userId=${userId}` : ""}`),
          fetch("/api/withdraw"),
          fetch("/api/investments"),
        ]);
        const [depositsResult, withdrawalsResult, investmentsResult] =
          await Promise.all([
            depositsRes.json(),
            withdrawalsRes.json(),
            investmentsRes.json(),
          ]);

        if (cancelled) return;

        const all: Tx[] = [];
        const toTime = (raw: any): number => {
          const v =
            raw?.createdAt ||
            raw?.timestamp ||
            raw?.date ||
            raw?.startDate ||
            raw?.profit?.timestamp;
          const t = v ? new Date(v).getTime() : NaN;
          return isNaN(t) ? 0 : t;
        };
        const push = (
          t: Omit<Tx, "time"> & { time?: number },
          raw: any
        ) => {
          all.push({ ...t, time: t.time ?? toTime(raw) });
        };

        if (depositsResult.success && depositsResult.deposits) {
          depositsResult.deposits.forEach((deposit: any) => {
            push(
              {
                id: deposit.transactionId || deposit._id,
                type: "deposit",
                amount: deposit.amount,
                method: deposit.paymentMethod || "XRP",
                status: deposit.status,
              },
              deposit
            );
          });
        }

        if (withdrawalsResult.withdrawals) {
          withdrawalsResult.withdrawals.forEach(
            (withdrawal: any, index: number) => {
              push(
                {
                  id: withdrawal.id || `withdrawal-${index}`,
                  type: "withdrawal",
                  amount: withdrawal.amount || 0,
                  method: withdrawal.method || withdrawal.crypto?.name || "XRP",
                  status: withdrawal.status || "unknown",
                },
                withdrawal
              );
            }
          );
        }

        if (investmentsResult.investments) {
          investmentsResult.investments.forEach((investment: any) => {
            push(
              {
                id: investment._id,
                type: "investment",
                amount: investment.investmentAmount,
                method: investment.planName,
                status: investment.status,
              },
              investment
            );

            if (
              investment.profitHistory &&
              investment.profitHistory.length > 0
            ) {
              investment.profitHistory.forEach((profit: any) => {
                push(
                  {
                    id: `ROI-${investment._id}-${profit.timestamp}`,
                    type: "roi",
                    amount: profit.amount,
                    method: `${investment.planName} - Reward`,
                    status: "completed",
                  },
                  { ...profit, createdAt: profit.timestamp }
                );
              });
            }
          });
        }

        all.sort((a, b) => b.time - a.time);
        setTransactions(all.slice(0, MAX_ROWS));
      } catch (error) {
        console.error("Error fetching recent activity:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="pt-3 border-border dark:border-white/[0.06]">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 gap-2">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${GREEN_TILE}`}>
            <Receipt className={`w-4 h-4 ${ACCENT}`} />
          </div>
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-foreground">
              Recent Activity
            </h2>
            <p className="text-[10px] font-medium text-muted-foreground">
              Latest deposits, withdrawals &amp; rewards
            </p>
          </div>
        </div>

        <Link
          href="/user-dashboard/transactions"
          className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
        >
          View all <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Table */}
      <div className={`${CARD} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className={`border-b ${DIVIDER}`}>
                {["Type", "Details", "ID", "Date", "Status", "Amount"].map((h) => (
                  <th
                    key={h}
                    className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${DIVIDER}`}>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-4 py-3.5">
                        <div className="h-3.5 bg-muted dark:bg-white/[0.06] rounded w-16" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <div className={`mx-auto mb-3 w-11 h-11 rounded-xl ${GREEN_TILE} flex items-center justify-center`}>
                      <Receipt className={`w-5 h-5 ${ACCENT}`} />
                    </div>
                    <p className="text-xs font-bold text-muted-foreground">
                      No activity yet
                    </p>
                    <Link
                      href="/user-dashboard/deposit"
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0d3b2e] border border-emerald-400/30 px-4 py-2 text-[11px] font-bold text-emerald-100 hover:bg-[#11503d] transition-colors"
                    >
                      Deposit XRP <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ) : (
                transactions.map((t) => {
                  const signed = signedAmount(t);
                  return (
                    <tr key={t.id} className="transition-colors hover:bg-emerald-500/[0.04]">
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          {getTypeIcon(t.type)}
                          <TypeBadge type={t.type} />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <p className="text-xs font-semibold text-foreground truncate max-w-[180px]">
                          {t.method}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <p className="text-xs font-mono text-muted-foreground">
                          {t.id ? String(t.id).slice(0, 12) : "—"}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-muted-foreground">
                        {fmtDateTime(t.time)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusPill status={t.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <span
                          className={`text-xs font-bold tabular-nums ${
                            signed >= 0 ? ACCENT : "text-red-500"
                          }`}
                        >
                          {signed >= 0 ? "+" : "−"}
                          {fmt(Math.abs(signed))} XRP
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
