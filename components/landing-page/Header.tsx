"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import {
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const primaryNavLinks = [
  { name: "Earn", href: "/rates/earn" },
  { name: "Banks", href: "/cards/bank-savings" },
  { name: "Crypto cards", href: "/cards/crypto-cards" },
  { name: "Watchlist", href: "/tools/watchlist" },
  { name: "Stablecoins", href: "/stablecoins" },
  { name: "DeFi pools", href: "/rates/defi-pools" },
  { name: "Portfolio", href: "/tools/portfolio" },
  { name: "This Week", href: "/rates/this-week" },
  { name: "Ranked by safety", href: "/platforms/ranked-by-safety" },
];

const drawerSections = [
  {
    title: "RATES",
    links: [
      { name: "Earn", href: "/rates/earn" },
      { name: "Stablecoins", href: "/stablecoins" },
      { name: "DeFi pools", href: "/rates/defi-pools" },
      { name: "Landscape", href: "/rates/landscape" },
      { name: "Borrow", href: "/rates/borrow" },
      { name: "This Week", href: "/rates/this-week" },
    ],
  },
  {
    title: "BANKS & CRYPTO CARDS",
    links: [
      { name: "Bank savings", href: "/cards/bank-savings" },
      { name: "Crypto cards", href: "/cards/crypto-cards" },
    ],
  },
  {
    title: "PLATFORMS",
    links: [
      { name: "Ranked by safety", href: "/platforms/ranked-by-safety" },
      { name: "Compare", href: "/tools/compare" },
      { name: "Platform alternatives", href: "/tools/alternatives" },
      { name: "Find your yield", href: "/tools/find-your-yield" },
    ],
  },
  {
    title: "TOOLS",
    links: [
      { name: "Calculator", href: "/tools/calculator" },
      { name: "$1,000 · 30 days", href: "/tools/1000-30-days" },
      { name: "Portfolio", href: "/tools/portfolio" },
      { name: "Watchlist", href: "/tools/watchlist" },
      { name: "Embed widget", href: "/tools/embed-widget" },
      { name: "Developer API", href: "/tools/developer-api" },
    ],
  },
  {
    title: "LEARN & TRUST",
    links: [
      { name: "Start here", href: "/start-here" },
      { name: "Learn", href: "/learn" },
      { name: "Transparency", href: "/trust/transparency" },
      { name: "Rate Reality Index", href: "/trust/rate-reality-index" },
      { name: "Monthly Earn rate research", href: "/trust/monthly-earn-rate-research" },
      { name: "About", href: "/about" },
      { name: "Terms of Service", href: "/terms" },
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Affiliate Disclosure", href: "/affiliate-disclosure" },
      { name: "Advertise with us", href: "/advertise" },
    ],
  },
];

const tickerItems = [
  { asset: "SOSO", rate: "16.9 %", provider: "Bitvavo Staking" },
  { asset: "SKYAI", rate: "14.5 %", provider: "Bitget" },
  { asset: "ICNT", rate: "13.7 %", provider: "Bitget" },
  { asset: "TRUMP", rate: "10.9 %", provider: "Bitget" },
  { asset: "KITE", rate: "10 %", provider: "Toobit" },
  { asset: "USDT", rate: "4.5 %", provider: "Kraken" },
  { asset: "USDC", rate: "3.73 %", provider: "Bitget" },
];

export default function Header() {
  const [isDark, setIsDark] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("theme");
    const prefersDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);

    setIsDark(prefersDark);
    document.documentElement.classList.toggle("dark", prefersDark);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("theme", nextDark ? "dark" : "light");
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    const locked = drawerOpen || searchOpen;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen, searchOpen]);

  const allSearchableLinks = useMemo(() => {
    const map = new Map<string, { name: string; href: string; group: string }>();
    primaryNavLinks.forEach((l) => map.set(l.href, { ...l, group: "Navigation" }));
    drawerSections.forEach((sec) =>
      sec.links.forEach((l) => {
        if (!map.has(l.href)) map.set(l.href, { ...l, group: sec.title });
      })
    );
    return Array.from(map.values());
  }, []);

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allSearchableLinks.slice(0, 8);
    return allSearchableLinks.filter(
      (item) =>
        item.name.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)
    );
  }, [allSearchableLinks, searchQuery]);

  return (
    <>
      <header
        className={`${inter.className} sticky top-0 z-40 w-full border-b border-neutral-200/90 bg-white/95 text-neutral-900 backdrop-blur transition-colors dark:border-white/[0.08] dark:bg-[#090b0b]/95 dark:text-[#f3f4f6]`}
      >
        <div className="relative mx-auto max-w-[1500px] px-3.5 sm:px-6 lg:px-8">
          {/* Top Bar */}
          <div className="flex h-14 items-center justify-between gap-3 md:h-16 md:gap-4">
            {/* Logo */}
            <Link href="/" className="inline-flex shrink-0 cursor-pointer items-center">
              <img
                src="/logo.png"
                alt="YieldScope"
                className="h-10 w-10 rounded-full object-contain md:h-8 md:w-8"
              />
              <span className="text-[17px] font-semibold tracking-tight text-neutral-950 dark:text-white md:text-[19px]">
                XRP Yield<span className="text-emerald-600 dark:text-[#22c55e]"> PLATFORM</span>
              </span>
            </Link>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 md:gap-2.5">
              {/* Search: icon-only square on mobile, full pill + ⌘K on md+ */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
                className="group flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-neutral-200 bg-neutral-100/80 text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-950 dark:border-white/[0.1] dark:bg-[#121515] dark:text-[#9ca3af] dark:hover:border-white/20 dark:hover:text-white md:w-auto md:gap-2.5 md:rounded-lg md:px-3 md:text-[13px]"
              >
                <Search className="h-4 w-4 text-neutral-500 dark:text-[#8b929a] md:h-3.5 md:w-3.5" />
                <span className="hidden md:inline">Search</span>
                <kbd
                  className={`${plexMono.className} hidden items-center rounded border border-neutral-300 bg-white px-1.5 py-0.5 text-[10px] text-neutral-500 dark:border-white/10 dark:bg-[#0b0d0d] dark:text-[#9ca3af] md:inline-flex`}
                >
                  ⌘K
                </kbd>
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-neutral-200 bg-neutral-100/80 text-neutral-700 transition hover:border-neutral-300 hover:text-neutral-950 dark:border-white/[0.1] dark:bg-[#121515] dark:text-[#cbd5e1] dark:hover:border-white/20 dark:hover:text-white md:rounded-lg"
              >
                {mounted && isDark ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>

              {/* Auth actions (desktop/tablet) */}
              <Link
                href="/auth-page/login"
                className="hidden h-9 shrink-0 cursor-pointer items-center rounded-lg border border-neutral-200 bg-neutral-100/80 px-4 text-[13px] font-medium text-neutral-800 transition hover:border-neutral-300 hover:text-neutral-950 dark:border-white/[0.1] dark:bg-[#121515] dark:text-[#e5e7eb] dark:hover:border-white/20 dark:hover:text-white md:inline-flex"
              >
                Sign in
              </Link>
              <Link
                href="/auth-page/register"
                className="hidden h-9 shrink-0 cursor-pointer items-center rounded-lg bg-[#1d8f47] px-4 text-[13px] font-medium text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition hover:bg-[#22a352] md:inline-flex"
              >
                Sign up
              </Link>

              {/* Hamburger -> Opens right-side drawer */}
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open all pages menu"
                aria-expanded={drawerOpen}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-neutral-200 bg-neutral-100/80 text-neutral-800 transition hover:border-neutral-300 hover:text-neutral-950 dark:border-white/[0.1] dark:bg-[#121515] dark:text-white dark:hover:border-white/20 md:rounded-lg"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Secondary Nav Links */}
          <nav
            aria-label="Primary sections"
            className="flex items-center gap-5 overflow-x-auto border-t border-neutral-200/70 py-2.5 text-[13px] font-medium text-neutral-600 [scrollbar-width:none] dark:border-white/[0.06] dark:text-[#9ca3af] md:gap-6 md:text-[13.5px] [&::-webkit-scrollbar]:hidden"
          >
            {primaryNavLinks.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="shrink-0 cursor-pointer transition-colors hover:text-neutral-950 dark:hover:text-white"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Live Ticker Strip — slides continuously from right to left */}
        <div
          className={`${plexMono.className} group relative flex overflow-hidden border-t border-neutral-200/80 bg-neutral-100/60 py-2 text-[11.5px] dark:border-white/[0.06] dark:bg-[#090b0b] md:text-[12px]`}
        >
          <div className="ys-ticker-track flex shrink-0 items-center whitespace-nowrap group-hover:[animation-play-state:paused]">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center">
                {tickerItems.map((item, idx) => (
                  <div
                    key={`${dup}-${item.asset}-${idx}`}
                    className="mx-5 inline-flex items-center gap-1.5 md:mx-6"
                  >
                    <span className="font-medium tracking-wider text-neutral-700 dark:text-[#d1d5db]">
                      {item.asset}
                    </span>
                    <span className="font-semibold text-emerald-600 dark:text-[#22c55e]">
                      {item.rate}
                    </span>
                    <span className="text-neutral-500 dark:text-[#8b929a]">
                      {item.provider}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Slide-over Drawer from Right ("All pages") */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-200 ${
          drawerOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!drawerOpen}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 cursor-pointer bg-black/65 backdrop-blur-[2px]"
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="All pages"
          className={`${inter.className} fixed inset-y-0 right-0 flex w-full max-w-[390px] flex-col border-l border-neutral-200 bg-white text-neutral-900 shadow-2xl transition-transform duration-300 ease-out dark:border-white/10 dark:bg-[#0f1112] dark:text-[#f3f4f6] ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5 dark:border-white/[0.08]">
            <h2 className="text-[15px] font-semibold tracking-tight">All pages</h2>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950 dark:border-white/10 dark:text-[#9ca3af] dark:hover:bg-white/5 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
            {drawerSections.map((section) => (
              <div key={section.title}>
                <h3
                  className={`${plexMono.className} mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-[#7c848d]`}
                >
                  {section.title}
                </h3>
                <ul className="space-y-2.5">
                  {section.links.map((item) => (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        onClick={() => setDrawerOpen(false)}
                        className="block cursor-pointer text-[14px] font-medium text-neutral-700 transition-colors hover:text-emerald-600 dark:text-[#e5e7eb] dark:hover:text-[#22c55e]"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="space-y-3 border-t border-neutral-200 px-6 py-4 dark:border-white/[0.08]">
            <div className="flex gap-2">
              <Link
                href="/auth-page/login"
                onClick={() => setDrawerOpen(false)}
                className="flex h-10 flex-1 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100/70 text-[13px] font-medium text-neutral-800 transition hover:bg-neutral-200/70 dark:border-white/10 dark:bg-[#16191a] dark:text-[#e5e7eb] dark:hover:bg-white/10"
              >
                Sign in
              </Link>
              <Link
                href="/auth-page/register"
                onClick={() => setDrawerOpen(false)}
                className="flex h-10 flex-1 cursor-pointer items-center justify-center rounded-lg bg-[#1d8f47] text-[13px] font-medium text-white transition hover:bg-[#22a352]"
              >
                Sign up
              </Link>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-neutral-100/70 text-[13px] font-medium text-neutral-800 transition hover:bg-neutral-200/70 dark:border-white/10 dark:bg-[#16191a] dark:text-[#e5e7eb] dark:hover:bg-white/10"
            >
              {mounted && isDark ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
              <span>Toggle theme</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Search Modal (⌘K) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-20 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#111414]"
          >
            <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3 dark:border-white/10">
              <Search className="h-4 w-4 text-neutral-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rates, tools, pages..."
                className="w-full bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="cursor-pointer rounded p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filteredLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSearchOpen(false)}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 dark:text-[#e5e7eb] dark:hover:bg-white/5"
                >
                  <span>{item.name}</span>
                  <span
                    className={`${plexMono.className} text-[10px] uppercase tracking-wider text-neutral-400`}
                  >
                    {item.group}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Ticker slide-from-right marquee animation */}
      <style jsx global>{`
        @keyframes ysTickerSlide {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .ys-ticker-track {
          animation: ysTickerSlide 32s linear infinite;
          will-change: transform;
        }
      `}</style>
    </>
  );
}