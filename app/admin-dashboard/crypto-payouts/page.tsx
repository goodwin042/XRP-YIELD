"use client";

import React, { useState, useEffect } from "react";
import {
  Check,
  X,
  Clock,
  Wallet,
  Search,
  History,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Copy,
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

interface Withdrawal {
  _id: string;
  withdrawalId: string;
  userId: string;
  username: string;
  userEmail: string;
  userInfo?: {
    username: string;
    email: string;
    fullName: string;
    profileImage?: string;
  };
  amount: number;
  crypto: {
    name: string;
    symbol: string;
    icon: string;
  };
  destinationAddress: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export default function AdminPayoutsPage() {
  // Default profile image constant
  const defaultProfileImage = "https://github.com/shadcn.png";

  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    rejected: 0
  });
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; action: 'approve' | 'reject'; withdrawalId: string; userName: string; amount: number; crypto: string } | null>(null);

  useEffect(() => {
    fetchWithdrawals();
  }, [statusFilter]);

  const fetchWithdrawals = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/withdrawals${statusFilter !== 'all' ? `?status=${statusFilter}` : ''}`);
      const data = await response.json();
      
      if (data.withdrawals) {
        setWithdrawals(data.withdrawals);
        calculateStats(data.withdrawals);
      }
    } catch (error) {
      toast.error('Failed to fetch withdrawals');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (withdrawalData: Withdrawal[]) => {
    const newStats = {
      total: withdrawalData.length,
      pending: withdrawalData.filter(w => w.status === 'pending').length,
      completed: withdrawalData.filter(w => w.status === 'approved').length,
      rejected: withdrawalData.filter(w => w.status === 'rejected').length
    };
    setStats(newStats);
  };

  const handleAction = async (withdrawalId: string, action: 'approve' | 'reject', userName: string) => {
    setActionLoading(withdrawalId);
    try {
      const response = await fetch('/api/admin/withdrawals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          withdrawalId,
          action
        })
      });

      const data = await response.json();

      if (data.error) {
        toast.error(data.error || 'Failed to update withdrawal');
      } else {
        toast.success(data.message);
        // Refresh the data
        fetchWithdrawals();
      }
    } catch (error) {
      toast.error('Network error. Please try again.');
    } finally {
      setActionLoading(null);
      setConfirmModal(null);
    }
  };

  const openConfirmModal = (action: 'approve' | 'reject', withdrawalId: string, userName: string, amount: number, crypto: string) => {
    setConfirmModal({ isOpen: true, action, withdrawalId, userName, amount, crypto });
  };

  const closeConfirmModal = () => {
    setConfirmModal(null);
  };

  const confirmAction = () => {
    if (!confirmModal) return;
    handleAction(confirmModal.withdrawalId, confirmModal.action, confirmModal.userName);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Address copied to clipboard");
  };

  const statsData = [
    { label: "Total Records", value: stats.total.toString(), icon: History, color: "text-emerald-600 dark:text-emerald-300", bg: "bg-emerald-500/10" },
    { label: "Pending", value: stats.pending.toString(), icon: Clock, color: "text-orange-500", bg: "bg-orange-500/10" },
    { label: "Approved", value: stats.completed.toString(), icon: CheckCircle2, color: "text-teal-500", bg: "bg-teal-500/10" },
    { label: "Rejected", value: stats.rejected.toString(), icon: XCircle, color: "text-red-500", bg: "bg-red-500/10" },
  ];

  const filteredWithdrawals = withdrawals.filter(withdrawal => {
    const matchesSearch = searchTerm === '' || 
      withdrawal.userInfo?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      withdrawal.userInfo?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      withdrawal.userInfo?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      withdrawal.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      withdrawal.userEmail?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const formatAmount = (amount: number) => amount.toLocaleString();
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (loading && withdrawals.length === 0) {
    return <InvestmentPayoutsSkeleton />;
  }

  return (
    <>
          <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex-1">
              <h1 className={PAGE_TITLE}>Investment Payouts</h1>
              <div className="flex items-center gap-4 mt-2">
                <p className={PAGE_SUBTITLE}>Withdrawal management</p>
                <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search investor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`${INPUT} py-2 pl-10 pr-4 w-full md:w-64`}
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`${INPUT} px-4 py-2 w-auto`}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statsData.map((stat, i) => (
              <div
                key={i}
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
            ))}
          </div>

          {/* Payouts Table */}
          <div className={`${CARD} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className={`border-b ${DIVIDER}`}>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Investor</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Amount</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Address</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Method</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Date</th>
                    <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${DIVIDER}`}>
                  {filteredWithdrawals.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8">
                        <div className="flex items-center justify-center py-12">
                          <div className="text-center">
                            <Wallet className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-sm font-bold text-foreground mb-1">
                              No withdrawals found
                            </p>
                            <p className="text-xs text-muted-foreground">
                              When payout requests are made, they will appear here
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredWithdrawals.map((withdrawal) => (
                      <tr key={withdrawal._id} className="group hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={withdrawal.userInfo?.profileImage || defaultProfileImage}
                              alt={withdrawal.userInfo?.fullName || withdrawal.username || 'Unknown User'}
                              className="w-10 h-10 rounded-lg object-cover cursor-pointer"
                              onError={(e) => {
                                // Fallback to initials if image fails to load
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                target.nextElementSibling?.classList.remove('hidden');
                              }}
                            />
                            <div className={`w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-300 font-bold text-xs hidden`}>
                              {withdrawal.userInfo?.fullName?.charAt(0) || withdrawal.username?.charAt(0) || 'U'}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-foreground">{withdrawal.userInfo?.fullName || withdrawal.username || 'Unknown User'}</span>
                              <span className="text-[11px] text-muted-foreground">{withdrawal.userInfo?.email || withdrawal.userEmail || 'No email'}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground">{withdrawal.crypto.symbol}</span>
                            <span className="text-sm font-bold text-foreground">{formatAmount(withdrawal.amount)}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Wallet className="w-3 h-3 text-muted-foreground" />
                            <span className="text-xs font-mono text-muted-foreground" title={withdrawal.destinationAddress}>
                              {withdrawal.destinationAddress.slice(0, 10)}...
                            </span>
                            <button
                              onClick={() => copyToClipboard(withdrawal.destinationAddress)}
                              className="p-1.5 hover:bg-muted rounded-lg cursor-pointer transition-colors"
                              title="Copy address"
                            >
                              <Copy className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs font-medium text-muted-foreground uppercase">{withdrawal.crypto.symbol}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className={`flex items-center w-fit px-3 py-1 text-[10px] font-bold uppercase rounded-full border ${
                            withdrawal.status === 'approved' ? 'bg-teal-500/10 text-teal-600 border-teal-500/20' :
                            withdrawal.status === 'rejected' ? 'bg-red-500/10 text-red-600 border-red-500/20' :
                            'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                          }`}>
                            {withdrawal.status === 'approved' ? 'Approved' : withdrawal.status}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs text-muted-foreground font-medium whitespace-nowrap">{formatDate(withdrawal.createdAt)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            {withdrawal.status === "pending" ? (
                              <>
                                <button
                                  onClick={() => openConfirmModal('approve', withdrawal.withdrawalId, withdrawal.userInfo?.fullName || withdrawal.username, withdrawal.amount, withdrawal.crypto.symbol)}
                                  disabled={actionLoading === withdrawal.withdrawalId}
                                  className="p-3 bg-teal-500/10 text-teal-600 cursor-pointer rounded-lg hover:bg-teal-500 hover:text-white transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                  title="Approve"
                                >
                                  {actionLoading === withdrawal.withdrawalId ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Check className="w-4 h-4" />
                                  )}
                                </button>
                                <button
                                  onClick={() => openConfirmModal('reject', withdrawal.withdrawalId, withdrawal.userInfo?.fullName || withdrawal.username, withdrawal.amount, withdrawal.crypto.symbol)}
                                  disabled={actionLoading === withdrawal.withdrawalId}
                                  className="p-3 bg-red-500/10 text-red-500 cursor-pointer rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                  title="Reject"
                                >
                                  {actionLoading === withdrawal.withdrawalId ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <X className="w-4 h-4" />
                                  )}
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter italic px-2">Processed</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            onClick={closeConfirmModal}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          />

          {/* Modal */}
          <div className="relative bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-6 transform transition-all">
            {/* Icon */}
            <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
              confirmModal.action === 'approve'
                ? 'bg-teal-500/10'
                : 'bg-red-500/10'
            }`}>
              {confirmModal.action === 'approve' ? (
                <Check className="w-8 h-8 text-teal-500" />
              ) : (
                <X className="w-8 h-8 text-red-500" />
              )}
            </div>

            {/* Title */}
            <h2 className="text-xl font-bold text-center uppercase tracking-tight mb-2">
              {confirmModal.action === 'approve' ? 'Approve Payout' : 'Reject Payout'}
            </h2>

            {/* Warning */}
            <div className="bg-muted/50 border border-border rounded-xl p-4 mb-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  This action <strong>cannot be undone</strong>. Please review the details below before confirming.
                </p>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Investor</span>
                <span className="text-sm font-bold text-foreground">{confirmModal.userName}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Amount</span>
                <span className="text-sm font-bold text-foreground">{confirmModal.amount.toLocaleString()} {confirmModal.crypto}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Action</span>
                <span className={`text-sm font-bold uppercase ${
                  confirmModal.action === 'approve' ? 'text-teal-500' : 'text-red-500'
                }`}>
                  {confirmModal.action}
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={closeConfirmModal}
                disabled={actionLoading === confirmModal.withdrawalId}
                className="flex-1 px-4 py-3 cursor-pointer bg-muted text-foreground rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-muted/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                disabled={actionLoading === confirmModal.withdrawalId}
                className={`flex-1 px-4 py-3 cursor-pointer rounded-lg text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                  confirmModal.action === 'approve'
                    ? 'bg-teal-500 text-white hover:bg-teal-600'
                    : 'bg-red-500 text-white hover:bg-red-600'
                }`}
              >
                {actionLoading === confirmModal.withdrawalId ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {confirmModal.action === 'approve' ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <X className="w-4 h-4" />
                    )}
                    {confirmModal.action === 'approve' ? 'Approve' : 'Reject'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}