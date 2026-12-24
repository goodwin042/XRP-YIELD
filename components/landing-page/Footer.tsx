"use client";

import Link from "next/link";
import { IBM_Plex_Mono, Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

const footerColumns = [
  {
    title: "RATES",
    links: [
      { name: "Stablecoins", href: "/landing-page/stablecoins" },
      { name: "Earn", href: "/landing-page/earn" },
      { name: "DeFi pools", href: "/landing-page/defi-pools" },
      { name: "Landscape", href: "/landing-page/landscape" },
      { name: "Borrow", href: "/landing-page/borrow" },
      { name: "This Week", href: "/landing-page/this-week" },
      { name: "Crypto Earn by country", href: "/landing-page/usd-yield" },
    ],
  },
  {
    title: "BANKS & CRYPTO CARDS",
    links: [
      { name: "Bank savings", href: "/landing-page/banks" },
      { name: "Crypto cards", href: "/landing-page/crypto-cards" },
    ],
  },
  {
    title: "STABLECOINS",
    links: [
      { name: "USDT", href: "/landing-page/stablecoins" },
      { name: "USDC", href: "/landing-page/stablecoins" },
    ],
  },
  {
    title: "TOOLS",
    links: [
      { name: "Calculator", href: "/landing-page/calculator" },
      { name: "$1,000 · 30 days", href: "/landing-page/1000-30-days" },
      { name: "Portfolio", href: "/landing-page/portfolio" },
      { name: "Compare", href: "/landing-page/compare" },
      { name: "Watchlist", href: "/landing-page/watchlist" },
      // { name: "Find your yield", href: "/landing-page/find-your-yield" },
      { name: "Platform alternatives", href: "/landing-page/alternatives" },
      { name: "Embed widget", href: "/landing-page/embed-widget" },
      // { name: "Developer API", href: "/landing-page/developer-api" },
    ],
  },
  {
    title: "TRUST",
    links: [
      { name: "Transparency", href: "/landing-page/transparency" },
      { name: "Rate Reality Index", href: "/landing-page/rate-reality" },
      { name: "Monthly Earn rate research", href: "/landing-page/monthly-earn" },
      { name: "Start here", href: "/landing-page/start-here" },
      // { name: "Learn", href: "/landing-page/learn" },
      { name: "About", href: "/landing-page/about" },
      { name: "Terms of Service", href: "/landing-page/terms" },
      { name: "Privacy Policy", href: "/landing-page/privacy" },
      { name: "Affiliate Disclosure", href: "/landing-page/disclosure" },
      { name: "Advertise with us", href: "/landing-page/advertise" },
    ],
  },
];

export default function Footer() {
  return (
    <footer
      className={`${inter.className} w-full border-t border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors dark:border-white/10 dark:bg-[#0b0d0d] dark:text-[#9ca3af]`}
    >
      <div className="mx-auto max-w-[1500px] px-6 pt-12 pb-7 lg:px-10">
        {/* Top 6-column grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.25fr_repeat(5,minmax(0,1fr))] lg:gap-8">
          {/* Brand column */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex cursor-pointer items-center">
              <img
                src="/logo.png"
                alt="YieldScope"
                className="h-10 w-10 rounded-full object-contain"
              />
              <span className="text-[20px] font-semibold tracking-tight text-neutral-900 dark:text-[#f3f4f6]">
                XRP Yield<span className="text-emerald-600 dark:text-[#22c55e]">PLATFORM</span>
              </span>
            </Link>

            <p className="max-w-[240px] text-[15px] leading-[1.55] text-neutral-500 dark:text-[#8b929a]">
              XRP YieldPLATFORM · information service · not investment advice
            </p>

            <div className={`${plexMono.className} space-y-2 pt-2 text-[14px]`}>
              <div>
                <a
                  href="mailto:hello@yieldscope.io"
                  className="text-neutral-700 transition-colors hover:text-emerald-600 dark:text-[#cbd5e1] dark:hover:text-[#22c55e]"
                >
                  hello@yieldscope.io
                </a>
              </div>
              <div>
                <Link
                  href="https://t.me/yieldscope"
                  className="text-neutral-600 transition-colors hover:text-neutral-900 dark:text-[#9ca3af] dark:hover:text-white"
                >
                  Telegram
                </Link>
              </div>
              <div>
                <Link
                  href="https://x.com/yieldscope"
                  className="text-neutral-600 transition-colors hover:text-neutral-900 dark:text-[#9ca3af] dark:hover:text-white"
                >
                  X / Twitter
                </Link>
              </div>
            </div>
          </div>

          {/* Navigation columns */}
          {footerColumns.map((col) => (
            <div key={col.title} className="min-w-0">
              <h3
                className={`${plexMono.className} mb-4 text-[12px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
              >
                {col.title}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((item) => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className="text-[15px] leading-snug text-neutral-600 transition-colors hover:text-neutral-950 dark:text-[#9ca3af] dark:hover:text-white"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Notes row */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-neutral-200 pt-6 text-[14px] leading-[1.6] text-neutral-500 dark:border-white/10 dark:text-[#7c848d] md:grid-cols-2 md:gap-12">
          <p>
            <span
              className={`${plexMono.className} mr-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-neutral-700 dark:text-[#cbd5e1]`}
            >
              DIRECT LINKS:
            </span>
            Links to exchanges, wallets and cards go directly to the provider. YieldScope currently
            earns no referral commissions from these links.{" "}
            <Link
              href="/methodology"
              className="text-emerald-600 underline underline-offset-4 hover:text-emerald-500 dark:text-[#22c55e] dark:hover:text-[#4ade80]"
            >
              Full methodology →
            </Link>
          </p>

          <p>
            <span
              className={`${plexMono.className} mr-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-neutral-700 dark:text-[#cbd5e1]`}
            >
              DATA SOURCES:
            </span>
            CeFi rates come from exchange APIs and official pages. DeFi uses direct protocol sources
            and dated saved snapshots. Prices come from CoinGecko. Check each product&apos;s source
            and confirmation date.
          </p>
        </div>

        {/* Bottom bar */}
        <div
          className={`${plexMono.className} mt-12 flex items-center justify-between border-t border-neutral-200/80 pt-5 text-[13.5px] text-neutral-500 dark:border-white/[0.06] dark:text-[#7c848d]`}
        >
          <span>© 2026 YieldScope</span>
          <span className="inline-flex items-center gap-2 uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            LIVE
          </span>
        </div>
      </div>
    </footer>
  );
}