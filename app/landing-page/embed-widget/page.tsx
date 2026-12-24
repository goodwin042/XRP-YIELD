"use client";

import React, { useEffect, useMemo, useState } from "react";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { Check, Copy, Link2, Pencil, Sparkles } from "lucide-react";
import {
  fetchYieldscopeRates,
  flattenOffers,
  formatObservedDate,
  formatRatePercent,
  type YieldscopeOffer,
  type YieldscopePayload,
} from "@/lib/yieldscope-rates";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

type AssetTab = "Overview" | "USDC" | "USDT" | "BTC" | "ETH";
type VenueFilter = "ab" | "all";
type AssetScope = "majors" | "all";
type LayoutSize = "full" | "compact";
type TermScope = "flexible" | "all";
type WidgetTheme = "dark" | "light";

interface PreviewRow {
  symbol: string;
  rate: string;
  platform: string;
  date: string;
  grade: "A" | "B" | "C" | "D" | "F";
  group: "STABLECOINS" | "TOP COINS";
}

const PREVIEW_DATA: Record<AssetTab, PreviewRow[]> = {
  Overview: [
    { symbol: "FRAX", rate: "8.48% APY", platform: "Curve Lend", date: "2026-12-24", grade: "A", group: "STABLECOINS" },
    { symbol: "USDD", rate: "8.00% APY", platform: "Curve Lend", date: "2026-12-24", grade: "A", group: "STABLECOINS" },
    { symbol: "MSDM", rate: "6.78% APY", platform: "Curve Lend", date: "2026-12-24", grade: "B", group: "STABLECOINS" },
    { symbol: "USDT", rate: "6.1% APY", platform: "Fluid Lend", date: "2026-12-24", grade: "A", group: "STABLECOINS" },
    { symbol: "USDC", rate: "5.78% APY", platform: "Fluid Lend", date: "2026-12-24", grade: "A", group: "STABLECOINS" },
    { symbol: "ATOM", rate: "12.16% APY", platform: "StakeWise V3", date: "2026-12-24", grade: "B", group: "TOP COINS" },
    { symbol: "DOT", rate: "8% APY", platform: "Nexo", date: "2026-12-24", grade: "B", group: "TOP COINS" },
    { symbol: "SOL", rate: "6.85% APY", platform: "Marinade", date: "2026-12-24", grade: "A", group: "TOP COINS" },
    { symbol: "SUI", rate: "6.17% APY", platform: "Bitget", date: "2026-12-24", grade: "A", group: "TOP COINS" },
    { symbol: "BCH", rate: "6% APY", platform: "CoinDepo", date: "2026-12-24", grade: "B", group: "TOP COINS" },
  ],
  USDC: [
    { symbol: "USDC", rate: "15.00% APR", platform: "CoinDepo", date: "2026-12-24", grade: "B", group: "STABLECOINS" },
    { symbol: "USDC", rate: "7.33% APR", platform: "Bybit Earn", date: "2026-12-24", grade: "A", group: "STABLECOINS" },
    { symbol: "USDC", rate: "5.78% APY", platform: "Fluid Lend", date: "2026-12-24", grade: "A", group: "STABLECOINS" },
    { symbol: "USDC", rate: "5.00% APY", platform: "Ledn", date: "2026-12-24", grade: "B", group: "STABLECOINS" },
  ],
  USDT: [
    { symbol: "USDT", rate: "15.00% APR", platform: "CoinDepo", date: "2026-12-24", grade: "B", group: "STABLECOINS" },
    { symbol: "USDT", rate: "6.10% APY", platform: "Fluid Lend", date: "2026-12-24", grade: "A", group: "STABLECOINS" },
    { symbol: "USDT", rate: "4.50% APY", platform: "Kraken Earn", date: "2026-12-24", grade: "B", group: "STABLECOINS" },
  ],
  BTC: [
    { symbol: "BTC", rate: "5.20% APY", platform: "EarnPark", date: "2026-12-24", grade: "B", group: "TOP COINS" },
    { symbol: "BTC", rate: "3.40% APY", platform: "Nexo", date: "2026-12-24", grade: "B", group: "TOP COINS" },
    { symbol: "BTC", rate: "1.80% APR", platform: "Binance Earn", date: "2026-12-24", grade: "A", group: "TOP COINS" },
  ],
  ETH: [
    { symbol: "ETH", rate: "4.65% APY", platform: "Lido", date: "2026-12-24", grade: "A", group: "TOP COINS" },
    { symbol: "ETH", rate: "4.10% APY", platform: "Ether.fi", date: "2026-12-24", grade: "A", group: "TOP COINS" },
    { symbol: "ETH", rate: "2.95% APR", platform: "Bybit Earn", date: "2026-12-24", grade: "A", group: "TOP COINS" },
  ],
};

const ATTRIBUTE_DOCS = [
  {
    attr: "data-asset",
    values: `"USDC" · "USDT" · "BTC" · "ETH"`,
    desc: "Single-coin table; omit for the overview.",
  },
  {
    attr: "data-lang",
    values: `"en" · "ru" · "zh" · "zh-tw"`,
    desc: "Language of the embedded table.",
  },
  {
    attr: "data-source",
    values: `"crypto-weekly"`,
    desc: "Optional public publication code for campaign attribution.",
  },
  {
    attr: "data-grades",
    values: `"ab" · "all"`,
    desc: 'Which venues to include. The default keeps only the two safest grades; "all" shows every venue and marks its grade.',
  },
  {
    attr: "data-scope",
    values: `"majors" · "all"`,
    desc: 'Which assets to rank. The default sticks to stablecoins and recognizable majors; "all" ranks everything we track by rate.',
  },
  {
    attr: "data-size",
    values: `"full" · "compact"`,
    desc: 'Layout. "compact" is three rows — best stablecoin, best bitcoin, best coin — for sidebars.',
  },
  {
    attr: "data-terms",
    values: `"flexible" · "all"`,
    desc: 'By default only products you can withdraw at any time. "all" also includes fixed-term deposits, each labelled with its lock period.',
  },
];

function CoinMiniBadge({ symbol }: { symbol: string }) {
  // 3-tier fallback: /COIN_LOGOS/<sym>.png -> /WALLET_LOGOS/<SYM>-1024.png -> monogram
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (stage === 2) {
    return (
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[9px] font-bold text-emerald-400">
        {symbol.slice(0, 2)}
      </span>
    );
  }

  const src =
    stage === 0
      ? `/COIN_LOGOS/${symbol.toLowerCase()}.png`
      : `/WALLET_LOGOS/${symbol.toUpperCase()}-1024.png`;

  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={symbol}
        className="h-full w-full object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
}

const STABLE_PREVIEW_ASSETS = new Set([
  "USDC",
  "USDT",
  "DAI",
  "USDS",
  "PYUSD",
  "FDUSD",
  "TUSD",
  "USDD",
  "FRAX",
  "GHO",
]);

const MAJOR_PREVIEW_ASSETS = new Set([
  "BTC",
  "ETH",
  "SOL",
  "XRP",
  "BNB",
  "ADA",
  "LINK",
  "DOT",
  "AVAX",
  "TRX",
  "LTC",
  "DOGE",
]);

function toWidgetGrade(grade: string | null | undefined): PreviewRow["grade"] {
  const g = String(grade ?? "").toUpperCase();
  return g === "A" || g === "B" || g === "C" || g === "D" || g === "F" ? g : "C";
}

function toPreviewRow(
  offer: YieldscopeOffer,
  group: PreviewRow["group"]
): PreviewRow {
  return {
    symbol: offer.asset,
    rate: `${formatRatePercent(offer.ratePercent)}% ${
      offer.rateBasis === "apr" ? "APR" : "APY"
    }`,
    platform: offer.platformName,
    date: formatObservedDate(offer.observedOn ?? offer.platformLastUpdated),
    grade: toWidgetGrade(offer.platformGrade),
    group,
  };
}

function buildLivePreviewRows(
  payload: YieldscopePayload | null,
  tab: AssetTab
): PreviewRow[] {
  if (!payload) return PREVIEW_DATA[tab] ?? PREVIEW_DATA.Overview;

  if (tab !== "Overview") {
    const group = tab === "USDC" || tab === "USDT" ? "STABLECOINS" : "TOP COINS";
    return flattenOffers(payload, tab)
      .slice(0, 4)
      .map((offer) => toPreviewRow(offer, group));
  }

  const all = flattenOffers(payload);
  const stable = all
    .filter((offer) => STABLE_PREVIEW_ASSETS.has(offer.asset))
    .slice(0, 5)
    .map((offer) => toPreviewRow(offer, "STABLECOINS"));
  const coins = all
    .filter((offer) => MAJOR_PREVIEW_ASSETS.has(offer.asset))
    .slice(0, 5)
    .map((offer) => toPreviewRow(offer, "TOP COINS"));
  return [...stable, ...coins];
}

export default function EmbedWidgetPage() {
  const [assetTab, setAssetTab] = useState<AssetTab>("Overview");
  const [sourceCode, setSourceCode] = useState("crypto-weekly");
  const [venues, setVenues] = useState<VenueFilter>("ab");
  const [scope, setScope] = useState<AssetScope>("majors");
  const [layout, setLayout] = useState<LayoutSize>("full");
  const [terms, setTerms] = useState<TermScope>("flexible");
  const [theme, setTheme] = useState<WidgetTheme>("dark");

  const [copiedKey, setCopiedKey] = useState<"code" | "link" | "caption" | null>(
    null
  );
  const [captionText, setCaptionText] = useState(
    "Compare crypto base yields and venue grades on YieldScope. Embed snapshots; limits, eligibility and withdrawal terms apply. https://yieldscope.io/en/widget/"
  );
  const [ratesPayload, setRatesPayload] = useState<YieldscopePayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadRates() {
      try {
        const payload = await fetchYieldscopeRates();
        if (!cancelled) setRatesPayload(payload);
      } catch {
        // keep static preview fallback
      }
    }
    loadRates();
    return () => {
      cancelled = true;
    };
  }, []);

  const embedCode = useMemo(() => {
    const attrs = [
      `id="yieldscope-widget"`,
      `data-theme="${theme}"`,
      `data-grades="${venues}"`,
      `data-scope="${scope}"`,
      `data-size="${layout}"`,
      `data-terms="${terms}"`,
      assetTab !== "Overview" ? `data-asset="${assetTab}"` : "",
      sourceCode.trim() ? `data-source="${sourceCode.trim()}"` : "",
    ]
      .filter(Boolean)
      .join(" ");

    return `<script src="https://yieldscope.io/widget.js" async></script>\n<div ${attrs}></div>`;
  }, [assetTab, sourceCode, venues, scope, layout, terms, theme]);

  const shareUrl = useMemo(() => {
    const base = "https://yieldscope.io/en/widget/";
    const params = new URLSearchParams();
    if (assetTab !== "Overview") params.set("asset", assetTab);
    if (sourceCode.trim()) params.set("source", sourceCode.trim());
    params.set("theme", theme);
    return `${base}?${params.toString()}`;
  }, [assetTab, sourceCode, theme]);

  const previewRows = useMemo(() => {
    const base = buildLivePreviewRows(ratesPayload, assetTab);
    const filtered =
      venues === "ab"
        ? base.filter((r) => r.grade === "A" || r.grade === "B")
        : base;
    return layout === "compact" ? filtered.slice(0, 3) : filtered;
  }, [assetTab, venues, layout, ratesPayload]);

  const copyText = async (
    key: "code" | "link" | "caption",
    value: string
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const isDarkPreview = theme === "dark";

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-8 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Header ============ */}
        <section className="max-w-2xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>Embed Widget</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[44px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[54px]`}
          >
            Embed live yields on your site
          </h1>

          <p className="mt-2.5 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            A free, no-tracking widget that shows today&apos;s top stablecoin
            and crypto yields, each graded A–F for safety. Paste two lines — it
            refreshes itself from our daily data.
          </p>
        </section>

        {/* ============ Build Your Embed ============ */}
        <section className="mt-10">
          <h2
            className={`${instrumentSerif.className} text-[30px] leading-tight text-neutral-950 dark:text-white`}
          >
            Build your embed
          </h2>
          <p className="mt-1 text-[13px] text-neutral-500 dark:text-[#8b929a]">
            Pick the shape, watch it change, copy the two lines. No API key, no
            sign-up, no tracking.
          </p>

          {/* Ready-made table box */}
          <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314] sm:p-5">
            <div className="text-[13.5px] font-semibold text-neutral-950 dark:text-white">
              A ready-made table for your readers
            </div>
            <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-[#8b929a]">
              Choose a coin, copy the embed and share the configured preview.
              Data comes from the public YieldScope feed; no account or API key
              is needed.
            </p>

            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {(["Overview", "USDC", "USDT", "BTC", "ETH"] as const).map(
                (tab) => {
                  const active = assetTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setAssetTab(tab)}
                      className={`rounded-md border px-3 py-1.5 text-[12px] font-medium transition ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                          : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#d1d5db]"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                }
              )}
            </div>

            <div className="mt-4 max-w-md">
              <label
                htmlFor="pub-code"
                className="block text-[11.5px] font-medium text-neutral-700 dark:text-[#d1d5db]"
              >
                Public publication code (optional)
              </label>
              <input
                id="pub-code"
                type="text"
                value={sourceCode}
                onChange={(e) => setSourceCode(e.target.value)}
                placeholder="crypto-weekly"
                className={`${plexMono.className} mt-1.5 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[12.5px] text-neutral-950 outline-none focus:border-emerald-500 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white`}
              />
              <p className="mt-1 text-[10.5px] text-neutral-500 dark:text-[#7c848d]">
                Use a code such as crypto-weekly. It appears in links to count
                clicks from the widget. Do not enter an email, personal name or
                private information.
              </p>
            </div>
          </div>

          {/* Controls + Live Preview Split */}
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Controls */}
            <div className="space-y-4 lg:col-span-5">
              <div>
                <div
                  className={`${plexMono.className} mb-1.5 text-[10px] uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]`}
                >
                  Venue
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setVenues("ab")}
                    className={`rounded-md border px-3 py-1.5 text-[11.5px] font-medium ${
                      venues === "ab"
                        ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                        : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]"
                    }`}
                  >
                    Graded A–B
                  </button>
                  <button
                    type="button"
                    onClick={() => setVenues("all")}
                    className={`rounded-md border px-3 py-1.5 text-[11.5px] font-medium ${
                      venues === "all"
                        ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                        : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]"
                    }`}
                  >
                    All with grades
                  </button>
                </div>
              </div>

              <div>
                <div
                  className={`${plexMono.className} mb-1.5 text-[10px] uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]`}
                >
                  Assets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setScope("majors")}
                    className={`rounded-md border px-3 py-1.5 text-[11.5px] font-medium ${
                      scope === "majors"
                        ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                        : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]"
                    }`}
                  >
                    Stablecoins + majors
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope("all")}
                    className={`rounded-md border px-3 py-1.5 text-[11.5px] font-medium ${
                      scope === "all"
                        ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                        : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]"
                    }`}
                  >
                    Everything we track
                  </button>
                </div>
              </div>

              <div>
                <div
                  className={`${plexMono.className} mb-1.5 text-[10px] uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]`}
                >
                  Layout
                </div>
                <div className="flex gap-1.5">
                  {(["full", "compact"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLayout(l)}
                      className={`rounded-md border px-3 py-1.5 text-[11.5px] font-medium capitalize ${
                        layout === l
                          ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                          : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div
                  className={`${plexMono.className} mb-1.5 text-[10px] uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]`}
                >
                  Terms
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTerms("flexible")}
                    className={`rounded-md border px-3 py-1.5 text-[11.5px] font-medium ${
                      terms === "flexible"
                        ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                        : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]"
                    }`}
                  >
                    Withdraw anytime
                  </button>
                  <button
                    type="button"
                    onClick={() => setTerms("all")}
                    className={`rounded-md border px-3 py-1.5 text-[11.5px] font-medium ${
                      terms === "all"
                        ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                        : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]"
                    }`}
                  >
                    Include fixed terms
                  </button>
                </div>
              </div>

              <div>
                <div
                  className={`${plexMono.className} mb-1.5 text-[10px] uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]`}
                >
                  Theme
                </div>
                <div className="flex gap-1.5">
                  {(["dark", "light"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTheme(t)}
                      className={`rounded-md border px-3 py-1.5 text-[11.5px] font-medium capitalize ${
                        theme === t
                          ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                          : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#d1d5db]"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Preview */}
            <div className="lg:col-span-7">
              <div
                className={`${plexMono.className} mb-1.5 text-[10px] uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]`}
              >
                Live preview
              </div>

              <div
                className={`overflow-hidden rounded-xl border p-4 ${
                  isDarkPreview
                    ? "border-white/[0.1] bg-[#0b0e0f] text-white"
                    : "border-neutral-200 bg-white text-neutral-950"
                }`}
              >
                <div className="flex items-baseline justify-between border-b border-white/[0.08] pb-2.5">
                  <span className="text-[13.5px] font-semibold">
                    Crypto yield snapshots
                  </span>
                  <span
                    className={`${plexMono.className} text-[10px] opacity-60`}
                  >
                    venues grades {venues === "ab" ? "A-B" : "A-F"}
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {previewRows.map((row, i) => {
                    const prevGroup = i > 0 ? previewRows[i - 1].group : null;
                    return (
                      <React.Fragment key={`${row.symbol}-${row.platform}-${i}`}>
                        {row.group !== prevGroup && (
                          <div
                            className={`${plexMono.className} pt-1 text-[9.5px] uppercase tracking-[0.12em] opacity-55`}
                          >
                            {row.group}
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                          <div className="flex items-center gap-2.5">
                            <CoinMiniBadge symbol={row.symbol} />
                            <span
                              className={`${plexMono.className} text-[11.5px] font-semibold`}
                            >
                              {row.symbol}
                            </span>
                          </div>

                          <div className="flex-1 text-left">
                            <div
                              className={`${plexMono.className} text-[11.5px] font-semibold text-emerald-400`}
                            >
                              {row.rate}
                            </div>
                            <div className="text-[10px] opacity-75">
                              {row.platform}
                            </div>
                            <div
                              className={`${plexMono.className} text-[9px] opacity-50`}
                            >
                              Check verified {row.date}
                            </div>
                          </div>

                          <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-emerald-500/40 bg-emerald-500/10 text-[10px] font-bold text-emerald-400">
                            ↗
                          </span>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>

                <p className="mt-3 text-[9.5px] leading-relaxed opacity-55">
                  Check APYs, eligibility and withdrawal terms. Grades rate the
                  venue, not coin safety.
                </p>
                <div
                  className={`${plexMono.className} mt-2 flex items-center justify-between border-t border-white/[0.08] pt-2 text-[9.5px] opacity-60`}
                >
                  <span>
                    Source: YieldScope · Feed build{" "}
                    {formatObservedDate(ratesPayload?.generated_at)}
                  </span>
                </div>
                <div
                  className={`${plexMono.className} mt-2 flex items-center justify-between text-[10px] text-emerald-400`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3" />
                    Powered by YieldScope
                  </span>
                  <span>^</span>
                </div>
              </div>
            </div>
          </div>

          {/* Code Block */}
          <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <pre
                className={`${plexMono.className} overflow-x-auto text-[12px] leading-relaxed text-neutral-900 dark:text-[#e5e7eb]`}
              >
                {embedCode}
              </pre>
              <button
                type="button"
                onClick={() => copyText("code", embedCode)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-[11.5px] font-medium text-neutral-800 transition hover:border-emerald-500/40 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white"
              >
                {copiedKey === "code" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy code
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="mt-2.5 text-[11px] text-neutral-500 dark:text-[#7c848d]">
            Free to use. Please keep the &ldquo;Powered by YieldScope&rdquo;
            link. No cookies, no tracking — it just reads our public rates API.
          </p>

          {/* Share Preview & Caption */}
          <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314] sm:p-5">
            <div className="text-[12px] font-semibold text-neutral-950 dark:text-white">
              Share this preview
            </div>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className={`${plexMono.className} flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[12px] text-neutral-700 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#d1d5db]`}
              />
              <button
                type="button"
                onClick={() => copyText("link", shareUrl)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-[12px] font-medium text-neutral-800 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white"
              >
                {copiedKey === "link" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" />
                    Copy link
                  </>
                )}
              </button>
            </div>

            <div className="mt-4">
              <label
                htmlFor="suggested-caption"
                className="block text-[12px] font-semibold text-neutral-950 dark:text-white"
              >
                Suggested caption
              </label>
              <div className="relative mt-2">
                <textarea
                  id="suggested-caption"
                  rows={3}
                  value={captionText}
                  onChange={(e) => setCaptionText(e.target.value)}
                  className={`${plexMono.className} w-full rounded-lg border border-neutral-200 bg-white p-3 pr-9 text-[12px] leading-relaxed text-neutral-700 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#d1d5db]`}
                />
                <Pencil className="pointer-events-none absolute bottom-3 right-3 h-3.5 w-3.5 text-neutral-400" />
              </div>
              <button
                type="button"
                onClick={() => copyText("caption", captionText)}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-[11.5px] font-medium text-neutral-800 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-white"
              >
                {copiedKey === "caption" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy caption
                  </>
                )}
              </button>
            </div>

            <p className="mt-3 text-[11px] text-neutral-500 dark:text-[#7c848d]">
              Paste the code into a custom HTML block on a site that permits
              JavaScript embeds. For newsletters or social posts, share the
              preview link. The widget does not set cookies or track viewers;
              campaign tags identify clicks after someone clicks through to
              YieldScope.
            </p>
          </div>
        </section>

        {/* ============ What Your Readers See ============ */}
        <section className="mt-10">
          <h2 className="text-[19px] font-semibold text-neutral-950 dark:text-white">
            What your readers see
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
            Each row links to a venue review and shows its last platform-check
            date. That date does not certify every individual offer. The feed
            build date is separate. Coin tables link to a calculator; rates
            change and country restrictions may apply.
          </p>
        </section>

        {/* ============ Every Attribute, In Full ============ */}
        <section className="mt-10">
          <h2 className="text-[19px] font-semibold text-neutral-950 dark:text-white">
            Every attribute, in full
          </h2>
          <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-[#8b929a]">
            Add any of these to the mount element. Defaults are chosen to be
            conservative: withdraw-anytime products only, from venues we grade A
            or B.
          </p>

          <div className="mt-4 space-y-2.5">
            {ATTRIBUTE_DOCS.map((item) => (
              <div
                key={item.attr}
                className="flex flex-col gap-2 rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#101314] sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <code
                  className={`${plexMono.className} shrink-0 text-[12.5px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
                >
                  {item.attr}
                </code>
                <code
                  className={`${plexMono.className} shrink-0 text-[11.5px] text-neutral-700 dark:text-[#d1d5db]`}
                >
                  {item.values}
                </code>
                <p className="text-[12px] text-neutral-600 dark:text-[#9ca3af] sm:max-w-md sm:text-right">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}