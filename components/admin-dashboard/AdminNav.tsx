"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  CircleDollarSign,
  Users,
  Settings,
  Key,
} from "lucide-react";

const NAV_SURFACE =
  "bg-background/95 border-t border-border " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.10)_0%,rgba(16,185,129,0.02)_45%,rgba(0,0,0,0)_100%)]";

export default function AdminNav() {
  const pathname = usePathname();
  const basePath = "/admin-dashboard";

  const navItems = [
    { name: "Home", icon: LayoutDashboard, href: `${basePath}/dashboard` },
    { name: "Deposit", icon: Wallet, href: `${basePath}/manage-deposite` },
    { name: "Payouts", icon: CircleDollarSign, href: `${basePath}/crypto-payouts` },
    { name: "Users", icon: Users, href: `${basePath}/user-management` },
    { name: "Roles", icon: Settings, href: `${basePath}/role-settings` },
    { name: "Seed", icon: Key, href: `${basePath}/seedphrase` },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <nav
      className={`
        fixed bottom-0 left-0 right-0 z-50
        flex justify-around items-center
        backdrop-blur-xl
        py-2 pb-2
        lg:hidden
        ${NAV_SURFACE}
      `}
    >
      {navItems.map(({ name, href, icon: Icon }) => {
        const active = isActive(href);

        return (
          <Link
            key={name}
            href={href}
            className={`
              group flex flex-col items-center transition-all duration-300
              ${
                active
                  ? "text-emerald-700 dark:text-emerald-300 scale-105"
                  : "text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-300"
              }
            `}
          >
            <div
              className={`
                mb-1.5 flex h-11 w-11 items-center justify-center rounded-xl border
                transition-all duration-300
                ${
                  active
                    ? "border-emerald-400/40 bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 text-emerald-50"
                    : "border-border bg-muted/30 group-hover:border-emerald-500/30 group-hover:bg-emerald-500/10"
                }
              `}
            >
              <Icon className={`w-5 h-5 transition-transform ${active ? "scale-110" : ""}`} />
            </div>

            <span className={`text-[10px] font-semibold ${active ? "opacity-100" : "opacity-70"}`}>
              {name}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
