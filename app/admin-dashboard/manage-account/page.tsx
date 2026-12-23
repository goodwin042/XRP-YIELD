"use client";

import React, { useState, useEffect } from "react";
import { Save, Search, Filter, Mail, RefreshCw, Users } from "lucide-react";
import { toast } from "sonner";

import ManageAccountSkeleton from "@/components/LoadingSkeleton/ManageAccountSkeleton";
import {
  CARD,
  DIVIDER,
  INPUT,
  PAGE_TITLE,
  PAGE_SUBTITLE,
} from "@/components/admin-dashboard/ui";
interface User {
  id: string;
  name: string;
  email: string;
  status: string;
  balance: string;
  profit: string;
  username: string;
  country: string;
  phoneNumber: string;
  welcomeBonus: number;
  referralBonus: number;
  totalWithdrawal: number;
  totalDeposit: number;
  roles: string[];
  withdrawalAddresses: any;
  createdAt: Date;
  updatedAt: Date;
  profileImage?: string;
}

export default function AdminManageUsersPage() {
  // Default profile image constant
  const defaultProfileImage = "https://github.com/shadcn.png";
  
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch users from database
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/users');
      const data = await response.json();
      
      if (data.success) {
        setUsers(data.users);
      } else {
        toast.error(data.error || 'Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (
    id: string,
    field: "balance" | "profit" | "totalWithdrawal" | "totalDeposit",
    value: string
  ) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id ? { ...user, [field]: value } : user
      )
    );
  };

  const handleSave = async (user: User) => {
    try {
      setSaving(user.id);
      
      const response = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          accountBalance: parseFloat(user.balance) || 0,
          totalProfit: parseFloat(user.profit) || 0,
          totalWithdrawal: parseFloat(user.totalWithdrawal?.toString() || '0') || 0,
          totalDeposit: parseFloat(user.totalDeposit?.toString() || '0') || 0,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast.success(`${user.name}'s account updated successfully`);
        // Refresh users to get latest data
        await fetchUsers();
      } else {
        toast.error(data.error || 'Failed to update user');
        // Revert changes on error
        await fetchUsers();
      }
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
      // Revert changes on error
      await fetchUsers();
    } finally {
      setSaving(null);
    }
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && users.length === 0) {
    return <ManageAccountSkeleton />;
  }

  return (
    <>
          {/* Page Header */}
          <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex-1">
              <h1 className={PAGE_TITLE}>Manage Users</h1>
              <div className="flex items-center gap-4 mt-2">
                <p className={PAGE_SUBTITLE}>Account control</p>
                <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
              </div>
            </div>

            {/* Search and Refresh */}
            <div className="flex items-center gap-2">
              <button
                onClick={fetchUsers}
                disabled={loading}
                className="p-2.5 bg-muted/30 border border-border rounded-full text-muted-foreground hover:border-emerald-400/40 transition-all disabled:opacity-50"
                title="Refresh users"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search user..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`${INPUT} py-2 pl-10 pr-4 w-full md:w-64`}
                />
              </div>

              <button className="p-2.5 bg-muted/30 border border-border rounded-full text-muted-foreground hover:border-emerald-400/40 transition-all">
                <Filter className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className={`${CARD} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className={`border-b ${DIVIDER}`}>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">User</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Account Balance</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total Profit</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total Withdrawals</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total Deposits</th>
                    <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Action</th>
                  </tr>
                </thead>

                <tbody className={`divide-y ${DIVIDER} text-sm`}>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8">
                        <div className="flex items-center justify-center py-12">
                          <div className="text-center">
                            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-sm font-bold text-foreground mb-1">
                              {searchTerm ? 'No users found' : 'No users found'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {searchTerm ? 'Try adjusting your search terms' : 'When users register, they will appear here'}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user.id} className="group hover:bg-muted/50">
                        {/* User */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={user.profileImage || defaultProfileImage}
                              alt={user.name}
                              className="w-10 h-10 rounded-lg object-cover cursor-pointer"
                              onError={(e) => {
                                // Fallback to initials if image fails to load
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                target.nextElementSibling?.classList.remove('hidden');
                              }}
                            />
                            <div className={`w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-300 font-bold text-xs hidden`}>
                              {user.name.charAt(0)}
                            </div>

                            <div className="flex flex-col">
                              <span className="font-bold text-foreground">
                                {user.name}
                              </span>

                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {user.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                              user.status === "Active"
                                ? "bg-teal-500/10 text-teal-600 border-teal-500/20"
                                : "bg-red-500/10 text-red-600 border-red-500/20"
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>

                        {/* Balance */}
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            value={user.balance}
                            onChange={(e) =>
                              handleChange(user.id, "balance", e.target.value)
                            }
                            className="w-32 bg-muted/30 border border-border rounded-xl px-3 py-2 text-sm font-semibold text-foreground focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10 outline-none transition-all"
                            min="0"
                            step="0.01"
                          />
                        </td>

                        {/* Profit */}
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            value={user.profit}
                            onChange={(e) =>
                              handleChange(user.id, "profit", e.target.value)
                            }
                            className="w-32 bg-muted/30 border border-border rounded-xl px-3 py-2 text-sm font-semibold text-foreground focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10 outline-none transition-all"
                            min="0"
                            step="0.01"
                          />
                        </td>

                        {/* Total Withdrawals */}
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            value={user.totalWithdrawal === 0 ? '' : user.totalWithdrawal || ''}
                            onChange={(e) =>
                              handleChange(user.id, "totalWithdrawal", e.target.value)
                            }
                            className="w-32 bg-muted/30 border border-border rounded-xl px-3 py-2 text-sm font-semibold text-foreground focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10 outline-none transition-all"
                            min="0"
                            step="0.01"
                            placeholder="0"
                          />
                        </td>

                        {/* Total Deposits */}
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            value={user.totalDeposit === 0 ? '' : user.totalDeposit || ''}
                            onChange={(e) =>
                              handleChange(user.id, "totalDeposit", e.target.value)
                            }
                            className="w-32 bg-muted/30 border border-border rounded-xl px-3 py-2 text-sm font-semibold text-foreground focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10 outline-none transition-all"
                            min="0"
                            step="0.01"
                            placeholder="0"
                          />
                        </td>

                        {/* Save */}
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleSave(user)}
                            disabled={saving === user.id}
                            className="inline-flex items-center cursor-pointer gap-1.5 px-4 py-2 text-xs font-bold bg-[#0d3b2e] border border-emerald-400/30 text-emerald-100 rounded-full hover:bg-[#11503d] hover:border-emerald-400/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {saving === user.id ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                Saving...
                              </>
                            ) : (
                              <>
                                <Save className="w-4 h-4" />
                                Save
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
    </>
  );
}