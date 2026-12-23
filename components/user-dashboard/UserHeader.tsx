"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  Bell,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import Link from "next/link";
import { useTheme } from "../custom-theme-provider";
import { useMounted } from "@/hooks/useMounted";

// ─── DESIGN TOKENS (near-black + dark-green glow from the top edge) ──────────
// Header bar: near-black in dark mode, faint green glow fading from the top
const HEADER_SURFACE =
  "bg-background/80 border-border " +
  "dark:bg-[#070908]/95 dark:border-white/[0.07] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.08)_0%,rgba(0,0,0,0)_100%)]";

// Dropdown card: black with a green-tinted top edge and soft fade
const CARD =
  "bg-card border border-border " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

// Mint accent text (like "View all")
const ACCENT = "text-emerald-600 dark:text-emerald-300";

// Divider lines
const DIVIDER = "border-border dark:border-white/[0.07]";

// Icon buttons in the header (theme, bell, menu)
const ICON_BTN =
  "p-2 rounded-full cursor-pointer transition-colors text-foreground " +
  "hover:bg-emerald-500/10 dark:hover:bg-white/[0.06] hover:text-emerald-600 dark:hover:text-emerald-300";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

interface UserData {
  name: string;
  email: string;
  profileImage?: string;
  fullName?: string;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function UserHeader({
  sidebarOpen,
  setSidebarOpen,
}: HeaderProps) {
  // Fetch user data from backend
  const [user, setUser] = useState<UserData>({
    name: "Loading...",
    email: "",
    profileImage: "",
  });
  const [isLoading, setIsLoading] = useState(true);

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationLoading, setNotificationLoading] = useState(true);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Profile dropdown state
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Theme state
  const mounted = useMounted();
  const { theme, setTheme } = useTheme();

  // Default profile image constant
  const defaultProfileImage = "https://github.com/shadcn.png";

  // Format time ago helper function (same as notifications page)
  const formatTimeAgo = (date: any) => {
    try {
      let dateObj: Date;

      if (typeof date === "string") {
        dateObj = new Date(date);
      } else if (date && typeof date === "object") {
        if (date.$date) {
          dateObj = new Date(date.$date);
        } else if (date instanceof Date) {
          dateObj = date;
        } else {
          dateObj = new Date(date);
        }
      } else {
        dateObj = new Date(date);
      }

      if (isNaN(dateObj.getTime())) {
        return "Just now";
      }

      const now = new Date();
      const diffInMs = now.getTime() - dateObj.getTime();

      if (diffInMs < 0) {
        return "Just now";
      }

      const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
      const diffInHours = Math.floor(diffInMinutes / 60);
      const diffInDays = Math.floor(diffInHours / 24);

      if (diffInDays > 0) {
        return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
      } else if (diffInHours > 0) {
        return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
      } else if (diffInMinutes > 0) {
        return `${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""} ago`;
      } else {
        return "Just now";
      }
    } catch (error) {
      console.error("Error formatting time ago:", error);
      return "Just now";
    }
  };

  // Fetch user data and notifications on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/user/info");
        const data = await response.json();

        if (data.success) {
          const userData = data.user;
          setUser({
            name: userData.username || userData.fullName || "User",
            email: userData.email || "",
            profileImage: userData.profileImage || "",
            fullName: userData.fullName || "",
          });
        } else {
          console.error("Failed to fetch user data:", data.error);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        toast.error("Failed to load user data");
      } finally {
        setIsLoading(false);
      }
    };

    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/user-dashboard/notifications");
        const result = await res.json();

        if (result.success && Array.isArray(result.notifications)) {
          setNotifications(
            result.notifications.slice(0, 6).map((n: any) => ({
              id: n._id?.toString?.() || n.id || Math.random().toString(),
              title: n.title || "Notification",
              message: n.message || "",
              isRead: !!n.isRead,
              createdAt: n.createdAt,
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setNotificationLoading(false);
      }
    };

    fetchData();
    fetchNotifications();
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setIsNotifOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <header
      className={`h-15 border-b flex items-center justify-between gap-4 px-4 sm:px-10 backdrop-blur-md sticky top-0 z-50 max-md:fixed max-md:inset-x-0 ${HEADER_SURFACE}`}
    >
      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          className={`lg:hidden ${ICON_BTN}`}
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? (
            <X className="h-6 w-6 animate-in fade-in zoom-in duration-300" />
          ) : (
            <Menu className="h-6 w-6 animate-in fade-in zoom-in duration-300" />
          )}
        </button>

        <div className="space-y-0.5">
          <p className="text-[10px] md:text-sm text-muted-foreground font-semibold hidden xs:block">
            Member <span className={ACCENT}>Experience</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Theme toggle — icon only, white on dark / black on light */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className={ICON_BTN}
          title="Toggle theme"
        >
          {mounted &&
            (theme === "dark" ? (
              <Sun className="w-5 h-5 text-white" />
            ) : (
              <Moon className="w-5 h-5 text-foreground" />
            ))}
        </button>

        {/* Notification Bell with dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className={`relative ${ICON_BTN}`}
            title="Notifications"
          >
            <Bell className="h-5 w-5" />

            {!notificationLoading && unreadCount > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[15px] h-4 flex items-center justify-center border border-red-400/40 leading-none">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div
              className={`absolute right-0 top-full mt-2 w-[min(300px,calc(100vw-1.5rem))] sm:w-80 overflow-hidden rounded-3xl z-50 ${CARD}`}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-border dark:border-white/[0.07]">
                <h3 className="text-sm font-bold text-foreground">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                    {unreadCount} new
                  </span>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto p-1.5">
                {notificationLoading ? (
                  <div className="space-y-2 p-2">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="flex gap-3 p-2">
                        <div className="h-8 w-8 rounded-full bg-muted dark:bg-white/[0.06] animate-pulse shrink-0" />
                        <div className="flex-1 space-y-1.5">
                          <div className="h-3 w-3/4 rounded bg-muted dark:bg-white/[0.06] animate-pulse" />
                          <div className="h-2 w-1/2 rounded bg-muted dark:bg-white/[0.06] animate-pulse" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    No notifications yet
                  </p>
                ) : (
                  notifications.map((n) => (
                    <Link
                      key={n.id}
                      href="/user-dashboard/notifications"
                      onClick={() => setIsNotifOpen(false)}
                      className="flex items-start gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-emerald-500/[0.06] dark:hover:bg-white/[0.04]"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          n.isRead ? "bg-transparent" : "bg-emerald-400"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {n.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                          {n.message}
                        </p>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {formatTimeAgo(n.createdAt)}
                        </p>
                      </div>
                    </Link>
                  ))
                )}
              </div>

              <div className={`border-t p-2 ${DIVIDER}`}>
                <Link
                  href="/user-dashboard/notifications"
                  onClick={() => setIsNotifOpen(false)}
                  className={`flex w-full items-center justify-center rounded-2xl py-2 text-xs font-bold transition-colors hover:bg-emerald-500/[0.06] dark:hover:bg-white/[0.04] ${ACCENT}`}
                >
                  View all
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`flex items-center gap-3 pl-4 border-l transition-colors cursor-pointer ${DIVIDER}`}
          >
            <div className="text-right hidden lg:block">
              <p className="text-sm font-semibold leading-none text-foreground">
                {isLoading ? "Loading..." : user.name}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {isLoading ? "" : user.email}
              </p>
            </div>
            <Avatar className="h-10 w-10 border-2 border-emerald-500/40 rounded-full p-0.5">
              <AvatarImage
                src={user.profileImage || defaultProfileImage}
                className="rounded-full object-cover"
              />
              <AvatarFallback className="rounded-full font-bold bg-[#0d3b2e] text-emerald-100">
                {isLoading ? "" : user.name.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div
              className={`absolute right-0 top-full mt-2 w-[260px] sm:w-72 overflow-hidden rounded-3xl p-2 z-50 ${CARD}`}
            >
              <div className="p-2">
                <div className="mb-1 flex items-center gap-3 rounded-2xl px-3 py-2.5">
                  <Avatar className="h-10 w-10 rounded-full shrink-0 border-2 border-emerald-500/40">
                    <AvatarImage
                      src={user.profileImage || defaultProfileImage}
                      className="rounded-full object-cover"
                    />
                    <AvatarFallback className="rounded-full text-sm font-bold bg-[#0d3b2e] text-emerald-100">
                      {(user.fullName || user.name || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {isLoading ? "Loading..." : user.fullName || user.name}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {isLoading ? "" : user.email}
                    </p>
                  </div>
                </div>
              </div>

              <div className={`border-t ${DIVIDER}`} />

              <div className="p-2">
                <button
                  onClick={() => {
                    window.location.href = "/auth-page/login";
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-red-500/10 cursor-pointer"
                >
                  <LogOut className="h-4 w-4 shrink-0 text-red-500" />
                  <span className="text-xs font-semibold leading-none text-red-500">
                    Log out
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
