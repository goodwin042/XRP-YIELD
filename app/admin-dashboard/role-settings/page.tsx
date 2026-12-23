"use client";

import React, { useState, useEffect } from "react";
import { Users, Mail, MoreVertical, ChevronDown, DollarSign, Loader2 } from "lucide-react";
import { toast, Toaster } from "sonner";
import RoleSettingsSkeleton from "@/components/LoadingSkeleton/RoleSettingsSkeleton";
import {
  CARD,
  DIVIDER,
  INPUT,
  PAGE_TITLE,
  PAGE_SUBTITLE,
} from "@/components/admin-dashboard/ui";

// Shadcn UI Imports
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Types
interface User {
  id: string;
  name: string;
  email: string;
  status: string;
  balance: string;
  profit: string;
  roles: string[];
  username: string;
  country: string;
  phoneNumber: string;
  welcomeBonus: number;
  referralBonus: number;
  totalWithdrawal: number;
  totalDeposit: number;
  createdAt: string;
  updatedAt: string;
  profileImage?: string;
}

export default function AdminRolesPage() {
  // Default profile image constant
  const defaultProfileImage = "https://github.com/shadcn.png";
  
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/users');
      const data = await response.json();
      
      if (data.success) {
        setUsers(data.users || []);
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

  // Update user role
  const changeRole = async (userId: string, newRoles: string[]) => {
    setUpdatingUserId(userId);
    
    try {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ roles: newRoles })
      });

      if (!response.ok) {
        throw new Error('Failed to update role');
      }

      const data = await response.json();
      
      // Update local state
      setUsers(prev => prev.map(u => 
        u.id === userId ? { ...u, roles: newRoles } : u
      ));
      
      toast.success(`Role updated to ${newRoles.includes('admin') ? 'Admin' : 'User'}`);
    } catch (error) {
      console.error('Error updating role:', error);
      toast.error('Failed to update role');
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Format currency
  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num)} XRP`;
  };

  // Get display role
  const getDisplayRole = (roles: string[]) => {
    return roles.includes('admin') ? 'Admin' : 'User';
  };

  if (loading && users.length === 0) {
    return <RoleSettingsSkeleton />;
  }

  return (
    <>
          {/* Header */}
          <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex-1">
              <h1 className={PAGE_TITLE}>Role Management</h1>
              <div className="flex items-center gap-4 mt-2">
                <p className={PAGE_SUBTITLE}>Permissions control</p>
                <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by name/email/username"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`${INPUT} py-2 pl-4 pr-4 w-full md:w-64`}
                />
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className={`${CARD} overflow-hidden`}>
            {filteredUsers.length === 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <tbody>
                    <tr>
                      <td colSpan={6} className="px-6 py-12">
                        <div className="flex items-center justify-center py-20">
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
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className={`border-b ${DIVIDER}`}>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">User</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Email</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Account Balance</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Role</th>
                      <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${DIVIDER} text-sm`}>
                    {filteredUsers.map(user => (
                      <tr key={user.id} className="group hover:bg-muted/50 transition-colors">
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
                            <div>
                              <span className="text-xs text-muted-foreground">@{user.username}</span>
                              <span className="font-bold text-foreground block">{user.name}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {user.email}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4 text-green-600" />
                            <span className="font-semibold text-green-600">{formatCurrency(user.balance)}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            user.status === 'Active' ? 'bg-teal-500/10 text-teal-600 border-teal-500/20' : 'bg-red-500/10 text-red-600 border-red-500/20'
                          }`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {/* Shadcn Role Dropdown */}
                          <DropdownMenu>
                            <DropdownMenuTrigger disabled={updatingUserId === user.id} className="flex items-center gap-2 bg-muted/30 border border-border cursor-pointer rounded-full px-4 py-2 text-xs font-semibold text-foreground hover:border-emerald-400/40 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-400/10 disabled:opacity-50 disabled:cursor-not-allowed">
                              {updatingUserId === user.id ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                  Updating...
                                </>
                              ) : (
                                <>
                                  {getDisplayRole(user.roles)}
                                  <ChevronDown className="w-3 h-3 text-gray-400" />
                                </>
                              )}
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="bg-card border-border rounded-lg shadow-xl">
                              <DropdownMenuItem 
                                className="text-xs font-medium py-2 px-4 cursor-pointer focus:bg-teal-500/10 focus:text-teal-600"
                                onClick={() => changeRole(user.id, ['user'])}
                                disabled={user.roles.length === 1 && user.roles[0] === 'user'}
                              >
                                User
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-xs font-medium py-2 px-4 cursor-pointer focus:bg-teal-500/10 focus:text-teal-600"
                                onClick={() => changeRole(user.id, ['user', 'admin'])}
                                disabled={user.roles.includes('admin')}
                              >
                                Admin
                              </DropdownMenuItem>
                              {/* {user.roles.includes('admin') && (
                                <DropdownMenuItem 
                                  className="text-xs font-medium py-2 px-4 cursor-pointer focus:bg-red-500/10 focus:text-red-600"
                                  onClick={() => changeRole(user.id, ['user'])}
                                >
                                  Remove Admin Role
                                </DropdownMenuItem>
                              )} */}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                              onClick={() => toast.info(`User: ${user.name} | Balance: ${formatCurrency(user.balance)} | Total Deposit: ${formatCurrency(user.totalDeposit)} | Total Withdrawal: ${formatCurrency(user.totalWithdrawal)}`)}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
    </>
  );
}