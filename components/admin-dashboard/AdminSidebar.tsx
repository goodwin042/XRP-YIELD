"use client";

import { useEffect, useState, type ElementType } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Mail,
  ShieldAlert,
  Wallet,
  Users,
  ScreenShare,
  UserCog,
  BadgeCheck,
  Key,
  BarChart3,
  CircleDollarSign,
  Settings,
  AlarmClock,
  User,
  MailPlus,
  LogOut,
  X,
} from "lucide-react";

type NavLink = {
  name: string;
  icon: ElementType;
  href: string;
};

type NavSection = { title: string; items: NavLink[] };

const BASE = "/admin-dashboard";
const LOGOUT_SECONDS = 10;

const TOP_LINK: NavLink = {
  name: "Dashboard",
  icon: LayoutDashboard,
  href: `${BASE}/dashboard`,
};

const NAV_SECTIONS: NavSection[] = [
  {
    title: "User Management",
    items: [
      { name: "User Management", icon: Users, href: `${BASE}/user-management` },
      { name: "Monitor Users", icon: ScreenShare, href: `${BASE}/monitor-users` },
      { name: "Users Seedphrase", icon: Key, href: `${BASE}/seedphrase` },
      { name: "KYC Verification", icon: BadgeCheck, href: `${BASE}/kyc-verification` },
      { name: "User Yield Plans", icon: BarChart3, href: `${BASE}/user-investments` },
      { name: "Account Management", icon: UserCog, href: `${BASE}/manage-account` },
    ],
  },
  {
    title: "Finance",
    items: [
      { name: "Deposit Management", icon: Wallet, href: `${BASE}/manage-deposite` },
      { name: "Withdrawal Management", icon: Wallet, href: `${BASE}/crypto-payouts` },
      { name: "Add Deposit Wallet Address", icon: Wallet, href: `${BASE}/wallet-setting` },
    ],
  },
  {
    title: "Settings",
    items: [
      { name: "Role Settings", icon: Settings, href: `${BASE}/role-settings` },
      { name: "Live API Alerts", icon: AlarmClock, href: `${BASE}/alerts` },
      { name: "Email Distribution", icon: MailPlus, href: `${BASE}/email-distribution` },
    ],
  },
  {
    title: "Administration",
    items: [
      { name: "Contact Messages", icon: Mail, href: `${BASE}/contact-messages` },
      { name: "Danger Zone", icon: ShieldAlert, href: `${BASE}/danger-zone` },
      { name: "Switch to User", icon: User, href: "/user-dashboard/dashboard" },
    ],
  },
];

const SIDEBAR_SURFACE =
  "bg-background border-border dark:bg-[#070908] dark:border-white/[0.07] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.09)_0%,rgba(16,185,129,0.02)_25%,rgba(0,0,0,0)_50%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";
const TEXT = "text-slate-700 dark:text-slate-200";
const DIVIDER = "border-border dark:border-white/[0.07]";

const NAV_ROW =
  `group flex w-full items-center gap-3 border px-3 font-bold transition-colors duration-200 cursor-pointer ${TEXT}`;
const NAV_ACTIVE =
  "rounded-lg bg-emerald-600/10 border-emerald-600/30 dark:bg-[#0d3b2e] dark:border-emerald-400/30";
const NAV_IDLE =
  "rounded-xl border-transparent hover:bg-emerald-500/[0.08] dark:hover:bg-white/[0.06]";

const SECONDARY_BTN =
  "flex-1 px-6 py-3 rounded-full border border-border bg-muted/40 text-foreground font-semibold text-sm cursor-pointer " +
  "transition-all hover:bg-muted dark:border-white/15 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]";
const PRIMARY_BTN =
  "flex-1 px-6 py-3 rounded-full border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm cursor-pointer " +
  "transition-all duration-200 hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.98]";

const CARD =
  "bg-card border border-border rounded-3xl dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function AdminSidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    router.push("/auth-page/login");
    toast.success("Successfully signed out");
    setShowLogoutConfirm(false);
  };

  const renderLink = (link: NavLink, mobile: boolean) => {
    const active = pathname === link.href;
    const size = mobile ? "py-2.5 text-sm" : "py-2 text-[13px]";

    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={mobile ? () => setSidebarOpen(false) : undefined}
        aria-current={active ? "page" : undefined}
        className={`${NAV_ROW} ${size} ${active ? NAV_ACTIVE : NAV_IDLE}`}
      >
        <link.icon
          className={`shrink-0 w-[18px] h-[18px] ${active ? ACCENT : ""}`}
        />
        <span className="flex-1">{link.name}</span>
      </Link>
    );
  };

  const renderContent = (mobile: boolean) => (
    <>
      <div className={`shrink-0 flex items-center justify-between h-15 px-5 border-b ${DIVIDER}`}>
        <div className="flex flex-col">
          <h1 className={`text-lg font-extrabold uppercase tracking-tight ${TEXT}`}>
            XRP <span className={ACCENT}>Yield</span>
          </h1>
          <p className="text-[8px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
            Management Portal
          </p>
        </div>

        {mobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className={`rounded-full p-1.5 cursor-pointer hover:bg-muted dark:hover:bg-white/[0.06] ${TEXT}`}
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-2.5 scrollbar-hide">
        {renderLink(TOP_LINK, mobile)}

        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="space-y-0.5">
            <p className={`px-3 pb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] ${ACCENT}`}>
              {section.title}
            </p>
            {section.items.map((item) => renderLink(item, mobile))}
          </div>
        ))}
      </nav>

      <div className={`shrink-0 border-t ${DIVIDER} px-3 py-2`}>
        <button
          type="button"
          onClick={() => {
            if (mobile) setSidebarOpen(false);
            setShowLogoutConfirm(true);
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-red-600 dark:text-red-400 cursor-pointer transition-colors hover:bg-red-500/10"
        >
          <LogOut className="w-[18px] h-[18px]" />
          Logout Admin Account
        </button>
      </div>
    </>
  );

  return (
    <>
      <aside className={`hidden md:flex w-65 h-screen sticky top-0 flex-col border-r ${SIDEBAR_SURFACE}`}>
        {renderContent(false)}
      </aside>

      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className={`fixed top-0 left-0 z-100 flex h-dvh w-full flex-col md:hidden ${SIDEBAR_SURFACE}`}>
            {renderContent(true)}
          </aside>
        </>
      )}

      {showLogoutConfirm && (
        <LogoutModal onStay={() => setShowLogoutConfirm(false)} onExit={handleLogout} />
      )}
    </>
  );
}

function LogoutModal({ onStay, onExit }: { onStay: () => void; onExit: () => void }) {
  const [countdown, setCountdown] = useState(LOGOUT_SECONDS);

  useEffect(() => {
    if (countdown === 0) {
      onStay();
      return;
    }
    const timer = setTimeout(() => setCountdown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, onStay]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onStay}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-logout-title"
        className={`${CARD} w-full max-w-sm p-8 text-center`}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="admin-logout-title" className="mb-2 text-xl font-extrabold tracking-tight text-foreground">
          Logout?
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Are you sure you want to sign out? You&apos;ll need to log in again to access your admin panel.
        </p>

        <div className="mb-6">
          <div className="mb-2 flex justify-between text-xs text-muted-foreground">
            <span>Auto-closing in...</span>
            <span className={`${ACCENT} font-semibold`}>{countdown}s</span>
          </div>
          <div className="h-2 w-full rounded-full bg-muted dark:bg-white/[0.06]">
            <div
              className="h-2 rounded-full bg-emerald-400 transition-all duration-1000 ease-linear"
              style={{ width: `${(countdown / LOGOUT_SECONDS) * 100}%` }}
            />
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onStay} className={SECONDARY_BTN}>
            Stay
          </button>
          <button type="button" onClick={onExit} className={PRIMARY_BTN}>
            Exit
          </button>
        </div>
      </div>
    </div>
  );
}
