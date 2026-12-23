"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  UserMinus, 
  UserCheck, 
  TrendingUp, 
  Clock, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Layers,
  DollarSign,
  Shield,
  Gift,
  Trophy,
  Star,
  Target,
  CreditCard,
  Zap,
  Wallet
} from "lucide-react";
import {
  CARD,
  GREEN_TILE,
  ACCENT,
  DIVIDER,
  PAGE_TITLE,
  PAGE_SUBTITLE,
} from "@/components/admin-dashboard/ui";

// ─── Helper Functions ───────────────────────────────────────────────────────
function formatCompactNumber(num: number): string {
  if (num < 1000) return num.toString();
  if (num < 1000000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  if (num < 1000000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  return (num / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
}

interface DashboardStats {
  label: string;
  value: string;
  icon: any;
  color: string;
  bg: string;
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  status: string;
  user: string;
  email: string;
  paymentMethod: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const iconMap: { [key: string]: any } = {
    Users,
    UserCheck,
    UserMinus,
    Layers,
    TrendingUp,
    Clock,
    ArrowDownLeft,
    ArrowUpRight,
    Shield,
    Gift,
    Trophy,
    Star,
    DollarSign,
    Target,
    CreditCard,
    Zap
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/admin/dashboard', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const data = await response.json();
      
      if (data.success) {
        // Transform stats to include icon components and format monetary values
        const transformedStats = data.stats.map((stat: any) => {
          let formattedValue = stat.value;
          
          // Apply compact formatting to monetary values (starting with $)
          if (typeof stat.value === 'string' && stat.value.startsWith('$')) {
            const numericValue = parseFloat(stat.value.replace('$', '').replace(/,/g, ''));
            if (!isNaN(numericValue)) {
              formattedValue = `${formatCompactNumber(numericValue)} XRP`;
            }
          } else if (typeof stat.value === 'string' && !isNaN(parseFloat(stat.value))) {
            // Apply compact formatting to numeric values (XP counts)
            const numericValue = parseFloat(stat.value);
            if (!isNaN(numericValue)) {
              formattedValue = formatCompactNumber(numericValue);
            }
          }
          
          return {
            ...stat,
            value: formattedValue,
            icon: iconMap[stat.icon] || Users
          };
        });
        
        setStats(transformedStats);
        setRecentTransactions(data.recentTransactions || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Set fallback data
      setStats([
        { label: "Total Users", value: "0", icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
        { label: "Active Users", value: "0", icon: UserCheck, color: "text-teal-500", bg: "bg-teal-500/10" },
        { label: "Blocked Users", value: "0", icon: UserMinus, color: "text-red-500", bg: "bg-red-500/10" },
        { label: "Investment Plans", value: "0", icon: Layers, color: "text-purple-500", bg: "bg-purple-500/10" },
        { label: "Total Deposit", value: "0 XRP", icon: TrendingUp, color: "text-teal-500", bg: "bg-teal-500/10" },
        { label: "Pending Deposit", value: "0 XRP", icon: Clock, color: "text-orange-500", bg: "bg-orange-500/10" },
        { label: "Total Withdrawal", value: "0 XRP", icon: ArrowDownLeft, color: "text-emerald-600 dark:text-emerald-300", bg: "bg-emerald-500/10" },
        { label: "Pending Withdrawal", value: "0 XRP", icon: ArrowUpRight, color: "text-red-500", bg: "bg-red-500/10" },
        { label: "Total KYC Submitted", value: "0", icon: Shield, color: "text-indigo-500", bg: "bg-indigo-500/10" },
        { label: "Total Gifts", value: formatCompactNumber(0), icon: Gift, color: "text-pink-500", bg: "bg-pink-500/10" },
        { label: "User Achievements", value: formatCompactNumber(0), icon: Trophy, color: "text-yellow-500", bg: "bg-yellow-500/10" },
        { label: "Total Users XP", value: formatCompactNumber(0), icon: Star, color: "text-purple-500", bg: "bg-purple-500/10" },
        { label: "Total Redeemed", value: formatCompactNumber(0), icon: Star, color: "text-green-500", bg: "bg-green-500/10" },
        { label: "USDT Redeemed", value: "0 USDT", icon: DollarSign, color: "text-teal-500", bg: "bg-teal-500/10" },
        { label: "XP Redeemed", value: formatCompactNumber(0), icon: Star, color: "text-purple-500", bg: "bg-purple-500/10" },
        { label: "Total Daily XP", value: formatCompactNumber(0), icon: Star, color: "text-blue-500", bg: "bg-blue-500/10" },
        { label: "Total Achievements XP", value: formatCompactNumber(0), icon: Trophy, color: "text-yellow-500", bg: "bg-yellow-500/10" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
          {/* Header */}
          <div className="mb-8">
            <h1 className={PAGE_TITLE}>Dashboard Overview</h1>
            <div className="flex items-center gap-4 mt-2">
              <p className={PAGE_SUBTITLE}>Platform analytics at a glance</p>
              <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {loading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className={`${CARD} px-5 py-3`}>
                  <div className={`inline-flex w-fit p-2 rounded-xl ${GREEN_TILE} animate-pulse`}>
                    <div className="w-5 h-5 rounded bg-emerald-500/20" />
                  </div>
                  <div className="h-6 w-16 bg-muted rounded mt-3 mb-2 animate-pulse"></div>
                  <div className="h-3 w-20 bg-muted rounded animate-pulse"></div>
                </div>
              ))
            ) : (
              stats.map((stat, index) => (
                <div
                  key={index}
                  className={`${CARD} px-5 py-3 hover:border-emerald-400/40 transition-colors group`}
                >
                  <div
                    className={`inline-flex w-fit p-2 rounded-xl ${GREEN_TILE} transition-colors group-hover:border-emerald-400/50`}
                  >
                    <stat.icon className={`w-5 h-5 ${ACCENT}`} />
                  </div>
                  <p className="text-xl font-extrabold tracking-tight text-foreground mt-1">
                    {stat.value}
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))
            )}
          </div>




          {/* Recent Transactions Section */}
          <div className={`${CARD} overflow-hidden`}>
            <div className={`p-6 border-b ${DIVIDER} flex items-center justify-between`}>
              <div>
                <h2 className="text-base font-bold tracking-tight text-foreground">Recent Transactions</h2>
                <p className="text-xs text-muted-foreground mt-1">Latest financial activities across the platform</p>
              </div>
              <button className={`${ACCENT} text-xs font-bold hover:opacity-80 transition-opacity`}>
                View All
              </button>
            </div>

            {loading ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className={`border-b ${DIVIDER}`}>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Transaction ID</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Type</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Amount</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Date</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${DIVIDER}`}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((item) => (
                      <tr key={item} className="hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="h-4 bg-muted rounded w-24 animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 bg-muted rounded w-16 animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 bg-muted rounded w-20 animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 bg-muted rounded w-16 animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 bg-muted rounded w-20 animate-pulse"></div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : recentTransactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className={`border-b ${DIVIDER}`}>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Transaction ID</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Type</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Amount</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Date</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${DIVIDER}`}>
                    {recentTransactions.map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-card-foreground">#{transaction.id}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {(() => {
                              const type = transaction.type.toLowerCase();
                              if (type.includes('deposit') || type.includes('crypto') || type.includes('card payment')) {
                                return <ArrowDownLeft className="w-3 h-3 text-teal-500" />;
                              } else if (type.includes('gift card')) {
                                return <Gift className="w-3 h-3 text-purple-500" />;
                              } else if (type.includes('withdrawal')) {
                                return <ArrowUpRight className="w-3 h-3 text-red-500" />;
                              } else {
                                return <Wallet className="w-3 h-3 text-blue-500" />;
                              }
                            })()}
                            <span className="text-sm text-foreground font-semibold">
                              {transaction.type}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-foreground">
                          {(transaction.amount || 0).toLocaleString(undefined, { maximumFractionDigits: 6 })} XRP
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 text-[10px] font-bold uppercase rounded-full border ${
                            transaction.status === 'Approved' || transaction.status === 'Processed'
                              ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20'
                              : transaction.status === 'Pending'
                              ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
                              : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                          }`}>
                            {transaction.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs text-muted-foreground font-medium">
                            {new Date(transaction.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex items-center justify-center p-12">
                <div className="text-center">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm font-bold text-foreground mb-1">
                    No transactions yet
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Once transactions occur, they will appear here
                  </p>
                  
                </div>
              </div>
            )}
          </div>
    </>
  );
}