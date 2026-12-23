"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { AdminAlertProvider } from "@/contexts/AdminAlertContext";
import AdminHeader from "@/components/admin-dashboard/AdminHeader";
import AdminSidebar from "@/components/admin-dashboard/AdminSidebar";
import AdminNav from "@/components/admin-dashboard/AdminNav";

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false);

  return (
    <AdminAlertProvider>
      <div className="fixed inset-0 flex w-full overflow-hidden bg-background md:static md:inset-auto md:h-screen md:supports-[height:100dvh]:h-dvh">
        <AdminSidebar
          sidebarOpen={leftSidebarOpen}
          setSidebarOpen={setLeftSidebarOpen}
        />

        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden pt-15 md:pt-0">
          <div className="relative z-40 w-full shrink-0">
            <AdminHeader
              sidebarOpen={leftSidebarOpen}
              setSidebarOpen={setLeftSidebarOpen}
            />
          </div>

          <main className="relative flex-1 min-h-0 min-w-0 overflow-y-auto overscroll-contain px-4 py-5 scrollbar-hide lg:px-6 pb-24 lg:pb-6">
            <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
              <div className="absolute -bottom-32 -right-32 h-[450px] w-[450px] animate-glow-secondary rounded-full bg-emerald-500/15 blur-[120px]" />
            </div>

            <div className="relative">{children}</div>
          </main>
        </div>

        <AdminNav />
      </div>
    </AdminAlertProvider>
  );
}
