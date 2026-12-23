"use client";

import React, { useState, useEffect, useRef } from "react";
import { Menu, X, Sun, Moon, AlarmClock, AlarmClockOff, LogOut } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { useTheme } from "@/components/custom-theme-provider";
import { useMounted } from "@/hooks/useMounted";

const HEADER_SURFACE =
  "bg-background/80 border-border " +
  "dark:bg-[#070908]/95 dark:border-white/[0.07] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.08)_0%,rgba(0,0,0,0)_100%)]";

const CARD =
  "bg-card border border-border " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";
const DIVIDER = "border-border dark:border-white/[0.07]";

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

export default function AdminHeader({ sidebarOpen, setSidebarOpen }: HeaderProps) {
  const [user, setUser] = useState<UserData>({
    name: "Loading...",
    email: "",
    profileImage: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [alertsActive, setAlertsActive] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const mounted = useMounted();
  const { setTheme, resolvedTheme } = useTheme();
  const defaultProfileImage = "https://github.com/shadcn.png";

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/user/info", {
          credentials: "include",
        });
        const data = await response.json();

        if (data.success && data.user) {
          setUser({
            name: data.user.fullName || data.user.username || "Admin User",
            email: data.user.email || "",
            profileImage: data.user.profileImage || "",
            fullName: data.user.fullName || "",
          });
        }
      } catch (error) {
        console.error("Error fetching user info:", error);
        toast.error("Failed to load user data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  useEffect(() => {
    const checkAlertsActive = () => {
      setAlertsActive(localStorage.getItem("alerts-active") === "true");
    };

    checkAlertsActive();

    const handleStorageChange = () => checkAlertsActive();
    const handleAlertEvent = (event: Event) => {
      setAlertsActive((event as CustomEvent).detail === "active");
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("alerts-activity", handleAlertEvent);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("alerts-activity", handleAlertEvent);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className={`h-15 border-b flex items-center justify-between gap-4 px-4 sm:px-10 backdrop-blur-md sticky top-0 z-50 max-md:fixed max-md:inset-x-0 ${HEADER_SURFACE}`}
    >
      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          className={`lg:hidden ${ICON_BTN}`}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? "Close menu" : "Open menu"}
        >
          {sidebarOpen ? (
            <X className="h-6 w-6 animate-in fade-in zoom-in duration-300" />
          ) : (
            <Menu className="h-6 w-6 animate-in fade-in zoom-in duration-300" />
          )}
        </button>

        <div className="space-y-0.5">
          <p className="text-[10px] md:text-sm text-muted-foreground font-semibold hidden xs:block">
            Management <span className={ACCENT}>Portal</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          className={ICON_BTN}
          title={alertsActive ? "Live API alerts active" : "Live API alerts inactive"}
        >
          {alertsActive ? (
            <AlarmClock className="h-5 w-5 text-emerald-500 dark:text-emerald-300" />
          ) : (
            <AlarmClockOff className="h-5 w-5 text-muted-foreground" />
          )}
        </button>

        <button
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className={ICON_BTN}
          title="Toggle theme"
        >
          {mounted &&
            (resolvedTheme === "dark" ? (
              <Sun className="w-5 h-5 text-white" />
            ) : (
              <Moon className="w-5 h-5 text-foreground" />
            ))}
        </button>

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
                {isLoading ? "" : user.name.charAt(0) || "A"}
              </AvatarFallback>
            </Avatar>
          </button>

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
                      {(user.fullName || user.name || "A").charAt(0).toUpperCase()}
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
