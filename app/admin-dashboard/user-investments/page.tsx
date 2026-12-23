"use client";

import React, { useState, useEffect } from "react";
import {
  Trash2,
  Clock,
  Search,
  History,
  TrendingUp,
  CheckCircle2,
  Loader2,
  Copy,
  Layers,
  DollarSign,
  Percent,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import InvestmentPayoutsSkeleton from "@/components/LoadingSkeleton/InvestmentPayoutsSkeleton";
import {
  CARD,
  GREEN_TILE,
  ACCENT,
  DIVIDER,
  INPUT,
  PAGE_TITLE,
  PAGE_SUBTITLE,
} from "@/components/admin-dashboard/ui";

type InvestmentStatus = "active" | "completed" | "cancelled";

interface ProfitHistoryEntry {
  date: string;
  rate: number;
  amount: number;
  timestamp: string;
}

interface Investment {
  _id: string;
  userId: string;
  userInfo?: {
    username: string;
    email: string;
    fullName: string;
    profileImage?: string;
  };
  planId: number;
  planName: string;
  roiRate: number;
  investmentAmount: number;
  durationDays: number;
  daysPassed: number;
  profitEarned: number;
  completionPercentage: number;
  status: InvestmentStatus;
  profitHistory: ProfitHistoryEntry[];
  startDate: string;
  endDate: string;
  lastProfitDate: string;
  updatedAt: string;
}

const SELECT_CLASSES =
  `${INPUT} h-10 w-full sm:w-auto min-w-[150px] px-3.5 py-2 text-sm font-medium ` +
  "bg-white text-neutral-900 border-border " +
  "dark:bg-[#0b0d0c] dark:text-neutral-100 dark:border-white/15 " +
  "[&>option]:bg-white [&>option]:text-neutral-900 " +
  "dark:[&>option]:bg-[#0b0d0c] dark:[&>option]:text-neutral-100 cursor-pointer";

export default function AdminInvestmentsPage() {
  const defaultProfileImage = "https://github.com/shadcn.png";

  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    completed: 0,
    totalInvested: 0,
    totalProfitPaid: 0,
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteInvestment, setDeleteInvestment] = useState<Investment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchInvestments();
  }, [statusFilter]);

  const fetchInvestments = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/admin/investments${statusFilter !== "all" ? `?status=${statusFilter}` : ""}`
      );
      const data = await response.json();

      if (data.investments) {
        setInvestments(data.investments);
        calculateStats(data.investments);
      }
    } catch (error) {
      toast.error("Failed to fetch investments");
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (investmentData: Investment[]) => {
    const newStats = {
      total: investmentData.length,
      active: investmentData.filter((i) => i.status === "active").length,
      completed: investmentData.filter((i) => i.status === "completed").length,
      totalInvested: investmentData.reduce((sum, i) => sum + (i.investmentAmount || 0), 0),
      totalProfitPaid: investmentData.reduce((sum, i) => sum + (i.profitEarned || 0), 0),
    };
    setStats(newStats);
  };

  const copyToClipboard = (text: string, label = "Copied") => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleDelete = async () => {
    if (!deleteInvestment) return;

    try {
      setIsDeleting(true);
      const response = await fetch("/api/admin/investments", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ investmentId: deleteInvestment._id }),
      });

      if (response.ok) {
        toast.success("Investment deleted successfully");
        setDeleteInvestment(null);
        fetchInvestments();
      } else {
        toast.error("Failed to delete investment");
      }
    } catch (error) {
      toast.error("Failed to delete investment");
    } finally {
      setIsDeleting(false);
    }
  };

  const statsData = [
    {
      label: "Total Investments",
      value: stats.total.toString(),
      icon: History,
      color: "text-emerald-600 dark:text-emerald-300",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Active",
      value: stats.active.toString(),
      icon: Clock,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
    {
      label: "Completed",
      value: stats.completed.toString(),
      icon: CheckCircle2,
      color: "text-teal-500",
      bg: "bg-teal-500/10",
    },
    {
      label: "Total Payout",
      value: `${stats.totalProfitPaid.toLocaleString()} XRP`,
      icon: DollarSign,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
  ];

  const plans = Array.from(new Set(investments.map((i) => i.planName))).filter(Boolean);

  const filteredInvestments = investments.filter((investment) => {
    const matchesSearch =
      searchTerm === "" ||
      investment.userInfo?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      investment.userInfo?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      investment.userInfo?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      investment.planName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlan = planFilter === "all" || investment.planName === planFilter;
    return matchesSearch && matchesPlan;
  });

  const formatAmount = (amount: number) => `${amount.toLocaleString()} XRP`;
  const formatDate = (dateString: string) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };
  const formatDateTime = (dateString: string) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading && investments.length === 0) {
    return <InvestmentPayoutsSkeleton />;
  }

  return (
    <div className="min-w-0 w-full space-y-6 pb-8">
      {/* Header */}
      <div>
        <h1 className={PAGE_TITLE}>Investments</h1>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <p className={`${PAGE_SUBTITLE} min-w-0 break-words`}>
            Investment tracking &amp; overview
          </p>
          <div className="hidden h-[1px] flex-1 bg-border dark:bg-white/[0.07] sm:block" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statsData.map((stat, i) => (
          <div
            key={i}
            className={`${CARD} group px-5 py-4 transition-colors hover:border-emerald-400/40`}
          >
            <div
              className={`inline-flex w-fit rounded-xl p-2 ${GREEN_TILE} transition-colors group-hover:border-emerald-400/50`}
            >
              <stat.icon className={`h-5 w-5 ${ACCENT}`} />
            </div>
            <p className="mt-2 text-xl font-extrabold tracking-tight text-foreground">
              {stat.value}
            </p>
            <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search investor or plan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`${INPUT} h-10 w-full py-2 pl-10 pr-4 text-sm`}
          />
        </div>

        {/* 2 Dropdowns flexed together on big screens */}
        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto lg:flex-nowrap">
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            aria-label="Filter by plan"
            className={SELECT_CLASSES}
          >
            <option value="all">All Plans</option>
            {plans.map((plan) => (
              <option key={plan} value={plan}>
                {plan}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className={SELECT_CLASSES}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Total invested banner */}
      <div
        className={`${CARD} flex flex-wrap items-center justify-between gap-4 px-6 py-4`}
      >
        <div className="flex items-center gap-3">
          <div className={`rounded-xl p-2 ${GREEN_TILE}`}>
            <Layers className={`h-5 w-5 ${ACCENT}`} />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">
              Total Capital Invested
            </p>
            <p className="text-lg font-extrabold tracking-tight text-foreground">
              {formatAmount(stats.totalInvested)}
            </p>
          </div>
        </div>
        <p className="text-xs font-medium text-muted-foreground">
          Across {stats.total} investment{stats.total === 1 ? "" : "s"}
        </p>
      </div>

      {/* Investments Table */}
      <div className={`${CARD} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className={`border-b ${DIVIDER}`}>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Investor
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Plan
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Amount
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  ROI Rate
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Progress
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Profit Earned
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Status
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Start Date
                </th>
                <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Delete
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${DIVIDER}`}>
              {filteredInvestments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-8">
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <TrendingUp className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                        <p className="mb-1 text-sm font-bold text-foreground">
                          No investments found
                        </p>
                        <p className="text-xs text-muted-foreground">
                          When users invest, their plans will appear here
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredInvestments.map((investment) => (
                  <tr
                    key={investment._id}
                    className="group transition-colors hover:bg-muted/50 dark:hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={investment.userInfo?.profileImage || defaultProfileImage}
                          alt={investment.userInfo?.fullName || "Unknown User"}
                          className="h-10 w-10 cursor-pointer rounded-lg object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = "none";
                            target.nextElementSibling?.classList.remove("hidden");
                          }}
                        />
                        <div className="hidden h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                          {investment.userInfo?.fullName?.charAt(0) || "U"}
                        </div>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-bold text-foreground">
                            {investment.userInfo?.fullName ||
                              investment.userInfo?.username ||
                              "Unknown User"}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-[11px] text-muted-foreground">
                              {investment.userInfo?.email || "No email"}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(investment.userInfo?.email || "", "Email")
                              }
                              className="cursor-pointer rounded-md p-1 transition-colors hover:bg-muted"
                              title="Copy email"
                            >
                              <Copy className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-foreground">
                          {investment.planName}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          Plan #{investment.planId}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="whitespace-nowrap text-sm font-bold text-foreground">
                        {formatAmount(investment.investmentAmount)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                        <Percent className="h-3 w-3" />
                        {investment.roiRate}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex min-w-[110px] flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-muted-foreground">
                            {investment.daysPassed}/{investment.durationDays}d
                          </span>
                          <span className="text-[10px] font-bold text-foreground">
                            {investment.completionPercentage}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full ${
                              investment.status === "completed"
                                ? "bg-teal-500"
                                : "bg-emerald-600"
                            }`}
                            style={{
                              width: `${Math.min(investment.completionPercentage, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="whitespace-nowrap text-sm font-bold text-green-500">
                        {formatAmount(investment.profitEarned)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className={`flex w-fit items-center rounded-full border px-3 py-1 text-[10px] font-bold uppercase ${
                          investment.status === "completed"
                            ? "border-teal-500/20 bg-teal-500/10 text-teal-600 dark:text-teal-300"
                            : investment.status === "cancelled"
                            ? "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400"
                            : "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {investment.status}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">
                        {formatDate(investment.startDate)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setDeleteInvestment(investment)}
                          className="cursor-pointer rounded-lg bg-red-500/10 p-3 text-red-500 shadow-sm transition-all hover:bg-red-500 hover:text-white"
                          title="Delete Investment"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteInvestment && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            onClick={() => setDeleteInvestment(null)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          />

          <div className="relative flex w-full max-w-md flex-col rounded-2xl border border-border bg-card shadow-2xl">
            <div className="p-6">
              <div className="mb-4 flex items-center gap-4">
                <div className="rounded-xl bg-red-500/10 p-3">
                  <AlertTriangle className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">Delete Investment</h2>
                  <p className="text-sm text-muted-foreground">
                    This action cannot be undone
                  </p>
                </div>
              </div>

              <div className="mb-6 space-y-2 rounded-xl bg-muted/30 p-4">
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">
                    Plan
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {deleteInvestment.planName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">
                    Amount
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {formatAmount(deleteInvestment.investmentAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">
                    Investor
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {deleteInvestment.userInfo?.fullName ||
                      deleteInvestment.userInfo?.username ||
                      "Unknown"}
                  </span>
                </div>
              </div>

              <p className="mb-6 text-sm text-muted-foreground">
                Are you sure you want to permanently delete this investment? This will remove
                all associated data including profit history.
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteInvestment(null)}
                  disabled={isDeleting}
                  className="flex-1 cursor-pointer rounded-xl bg-muted px-4 py-2 font-bold text-foreground transition-colors hover:bg-muted/80 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2 font-bold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}