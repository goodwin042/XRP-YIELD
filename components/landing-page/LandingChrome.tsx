"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Footer from "./Footer";
import Header from "./Header";

const CHROME_EXCLUDED_PREFIXES = [
  "/admin-dashboard",
  "/user-dashboard",
  "/auth-page",
  "/offline",
];

function shouldShowChrome(pathname: string) {
  return !CHROME_EXCLUDED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export default function LandingChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const showChrome = shouldShowChrome(pathname);

  return (
    <>
      {showChrome && <Header />}
      {children}
      {showChrome && <Footer />}
    </>
  );
}
