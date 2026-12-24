"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { Bell, Star, Trash2, CheckCircle2, AlertCircle } from "lucide-react";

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

type Condition = "gte" | "lte";

interface RateAlert {
  id: string;
  coin: string;
  platform: string;
  condition: Condition;
  threshold: number;
  withdrawAnytimeOnly: boolean;
  lastMatchedRate?: number | null;
  triggered?: boolean;
}

interface WatchlistItem {
  id: string;
  coin: string;
  platform: string;
  chain?: string;
  apy?: number;
}

interface LlamaPool {
  pool: string;
  chain: string;
  project: string;
  symbol: string;
  tvlUsd: number;
  apy: number | null;
  exposure: string;
}

const COIN_OPTIONS = ["USDT", "USDC", "XRP", "BTC", "ETH", "SOL", "DAI"];
const PLATFORM_OPTIONS = [
  "Any platform",
  "Aave V3",
  "Compound V3",
  "Lido",
  "Pendle",
  "Morpho",
  "Spark",
  "Sky",
];

const STORAGE_KEYS = {
  alerts: "xrp_yield_rate_alerts",
  watchlist: "xrp_yield_watchlist",
  lastChecked: "xrp_yield_last_checked",
  prevChecked: "xrp_yield_prev_checked",
};

function formatDateTime(ts: number | null) {
  if (!ts) return "Not checked yet";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(ts));
}

function formatProjectName(project: string) {
  return project
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function WatchlistPage() {
  // Form state
  const [coin, setCoin] = useState("USDT");
  const [platform, setPlatform] = useState("Any platform");
  const [condition, setCondition] = useState<Condition>("gte");
  const [threshold, setThreshold] = useState("5");
  const [withdrawAnytimeOnly, setWithdrawAnytimeOnly] = useState(true);

  // Saved state
  const [alerts, setAlerts] = useState<RateAlert[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [lastChecked, setLastChecked] = useState<number | null>(null);
  const [prevChecked, setPrevChecked] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkMessage, setCheckMessage] = useState(
    "No published rate changes since your last visit."
  );

  // Notifications state
  const [notifPermission, setNotifPermission] = useState<
    NotificationPermission | "unsupported"
  >("default");

  // Load saved state from localStorage on mount
  useEffect(() => {
    try {
      const savedAlerts = localStorage.getItem(STORAGE_KEYS.alerts);
      if (savedAlerts) setAlerts(JSON.parse(savedAlerts));

      const savedWatchlist = localStorage.getItem(STORAGE_KEYS.watchlist);
      if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist));

      const savedLast = localStorage.getItem(STORAGE_KEYS.lastChecked);
      if (savedLast) setLastChecked(Number(savedLast));

      const savedPrev = localStorage.getItem(STORAGE_KEYS.prevChecked);
      if (savedPrev) setPrevChecked(Number(savedPrev));
    } catch {
      // ignore storage errors
    }

    if (typeof window !== "undefined" && "Notification" in window) {
      setNotifPermission(Notification.permission);
    } else {
      setNotifPermission("unsupported");
    }
  }, []);

  // Persist alerts
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alerts));
    } catch {
      // ignore
    }
  }, [alerts]);

  // Persist watchlist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(watchlist));
    } catch {
      // ignore
    }
  }, [watchlist]);

  const checkLiveRates = useCallback(async () => {
    setChecking(true);
    try {
      const res = await fetch("https://yields.llama.fi/pools");
      if (!res.ok) throw new Error("Failed to fetch live rates");
      const json = await res.json();
      const pools: LlamaPool[] = json?.data ?? [];

      const now = Date.now();
      setPrevChecked((currentPrev) => {
        const nextPrev = lastChecked ?? currentPrev ?? now;
        try {
          localStorage.setItem(STORAGE_KEYS.prevChecked, String(nextPrev));
        } catch {
          // ignore
        }
        return nextPrev;
      });
      setLastChecked(now);
      try {
        localStorage.setItem(STORAGE_KEYS.lastChecked, String(now));
      } catch {
        // ignore
      }

      if (alerts.length > 0) {
        let triggeredCount = 0;
        const updated = alerts.map((alert) => {
          const matching = pools.filter((p) => {
            if (p.apy === null || p.apy <= 0 || p.tvlUsd < 1_000_000) return false;
            const coinMatch = p.symbol.toUpperCase().includes(alert.coin.toUpperCase());
            const platformName = formatProjectName(p.project).toLowerCase();
            const platformMatch =
              alert.platform === "Any platform" ||
              platformName.includes(alert.platform.toLowerCase());
            return coinMatch && platformMatch;
          });

          if (matching.length === 0) {
            return { ...alert, lastMatchedRate: null, triggered: false };
          }

          const bestApy = Math.max(...matching.map((m) => m.apy ?? 0));
          const isTriggered =
            alert.condition === "gte"
              ? bestApy >= alert.threshold
              : bestApy <= alert.threshold;

          if (isTriggered) {
            triggeredCount += 1;
            if (
              typeof window !== "undefined" &&
              "Notification" in window &&
              Notification.permission === "granted" &&
              !alert.triggered
            ) {
              new Notification(`Rate alert: ${alert.coin}`, {
                body: `Best matching rate is ${bestApy.toFixed(2)}% APY (${
                  alert.condition === "gte" ? "≥" : "≤"
                } ${alert.threshold}%).`,
              });
            }
          }

          return {
            ...alert,
            lastMatchedRate: Number(bestApy.toFixed(2)),
            triggered: isTriggered,
          };
        });

        setAlerts(updated);
        setCheckMessage(
          triggeredCount > 0
            ? `${triggeredCount} alert${triggeredCount > 1 ? "s" : ""} matched your target rate.`
            : "No alerts triggered on this check."
        );
      } else {
        setCheckMessage("No published rate changes since your last visit.");
      }
    } catch {
      setCheckMessage("Could not reach live rate feed. Try again in a moment.");
    } finally {
      setChecking(false);
    }
  }, [alerts, lastChecked]);

  // Auto-check every 5 minutes while page is visible
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        checkLiveRates();
      }
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [checkLiveRates]);

  const handleSaveAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const numericThreshold = Number(threshold);
    if (Number.isNaN(numericThreshold) || numericThreshold < 0) return;

    const newAlert: RateAlert = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      coin,
      platform,
      condition,
      threshold: numericThreshold,
      withdrawAnytimeOnly,
      lastMatchedRate: null,
      triggered: false,
    };

    setAlerts((prev) => [newAlert, ...prev]);
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleRemoveWatchlist = (id: string) => {
    setWatchlist((prev) => prev.filter((w) => w.id !== id));
  };

  const handleEnableNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifPermission("unsupported");
      return;
    }
    const result = await Notification.requestPermission();
    setNotifPermission(result);
  };

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Header ============ */}
        <section className="max-w-xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>Saved</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[42px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[50px]`}
          >
            Your watchlist
          </h1>

          <p className="mt-3 text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Coins and platforms you&apos;ve starred. Live rates, no account
            needed — the list lives in this browser.
          </p>
        </section>

        {/* ============ Main Centered Cards Column ============ */}
        <div className="mx-auto mt-10 max-w-[760px] space-y-6">
          {/* Card 1: Your rate alerts */}
          <section className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-6 dark:border-white/[0.08] dark:bg-[#101314]">
            <h2 className="text-[17px] font-semibold text-neutral-950 dark:text-white">
              Your rate alerts
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
              Checked when you open this page and every 5 minutes while it is
              visible. Keep this page open for browser notifications. No emails
              or alerts after closing it. Preferences stay in this browser.
            </p>

            <form onSubmit={handleSaveAlert} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Coin */}
                <div>
                  <label
                    htmlFor="alert-coin"
                    className="mb-1.5 block text-[11.5px] font-medium text-neutral-600 dark:text-[#9ca3af]"
                  >
                    Coin
                  </label>
                  <select
                    id="alert-coin"
                    value={coin}
                    onChange={(e) => setCoin(e.target.value)}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white"
                  >
                    {COIN_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Platform */}
                <div>
                  <label
                    htmlFor="alert-platform"
                    className="mb-1.5 block text-[11.5px] font-medium text-neutral-600 dark:text-[#9ca3af]"
                  >
                    Platform
                  </label>
                  <select
                    id="alert-platform"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white"
                  >
                    {PLATFORM_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Condition */}
                <div>
                  <label
                    htmlFor="alert-condition"
                    className="mb-1.5 block text-[11.5px] font-medium text-neutral-600 dark:text-[#9ca3af]"
                  >
                    Notify when the best matching rate is
                  </label>
                  <select
                    id="alert-condition"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as Condition)}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white"
                  >
                    <option value="gte">At or above</option>
                    <option value="lte">At or below</option>
                  </select>
                </div>

                {/* Annual rate (%) */}
                <div>
                  <label
                    htmlFor="alert-threshold"
                    className="mb-1.5 block text-[11.5px] font-medium text-neutral-600 dark:text-[#9ca3af]"
                  >
                    Annual rate (%)
                  </label>
                  <input
                    id="alert-threshold"
                    type="number"
                    step="0.1"
                    min="0"
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    className={`${plexMono.className} w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-white`}
                  />
                </div>
              </div>

              {/* Checkbox + Save alert */}
              <div className="grid grid-cols-1 items-center gap-4 pt-1 sm:grid-cols-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-neutral-700 dark:text-[#d1d5db]">
                  <input
                    type="checkbox"
                    checked={withdrawAnytimeOnly}
                    onChange={(e) => setWithdrawAnytimeOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-neutral-300 accent-blue-500 dark:border-white/20"
                  />
                  Withdraw-anytime products only
                </label>

                <button
                  type="submit"
                  className="w-full rounded-lg border border-neutral-300 bg-neutral-100 px-4 py-2 text-[12.5px] font-medium text-neutral-900 transition hover:border-emerald-500 hover:bg-emerald-600 hover:text-white dark:border-white/[0.12] dark:bg-[#161a1c] dark:text-white dark:hover:border-[#22c55e] dark:hover:bg-[#22c55e] dark:hover:text-[#090b0b]"
                >
                  Save alert
                </button>
              </div>
            </form>

            {/* Enable browser notifications button */}
            <div className="mt-4">
              <button
                type="button"
                onClick={handleEnableNotifications}
                disabled={notifPermission === "granted" || notifPermission === "unsupported"}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-[12px] font-medium text-neutral-800 transition hover:border-emerald-500/40 disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#090b0b] dark:text-[#e5e7eb]"
              >
                <Bell className="h-3.5 w-3.5" />
                {notifPermission === "granted"
                  ? "Browser notifications enabled"
                  : notifPermission === "denied"
                  ? "Notifications blocked in browser"
                  : "Enable browser notifications"}
              </button>
            </div>

            {/* Saved Alerts List */}
            {alerts.length > 0 && (
              <div className="mt-5 space-y-2 border-t border-neutral-200/80 pt-4 dark:border-white/[0.08]">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-[12.5px] ${
                      alert.triggered
                        ? "border-emerald-500/40 bg-emerald-500/10 dark:border-[#22c55e]/40 dark:bg-[#22c55e]/10"
                        : "border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#090b0b]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {alert.triggered ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-[#22c55e]" />
                      ) : (
                        <AlertCircle className="h-4 w-4 shrink-0 text-neutral-400" />
                      )}
                      <div>
                        <span className="font-semibold text-neutral-950 dark:text-white">
                          {alert.coin}
                        </span>{" "}
                        <span className="text-neutral-500 dark:text-[#8b929a]">
                          on {alert.platform} ·{" "}
                          {alert.condition === "gte" ? "≥" : "≤"}{" "}
                          <span className={plexMono.className}>
                            {alert.threshold}%
                          </span>
                        </span>
                        {alert.lastMatchedRate !== null &&
                          alert.lastMatchedRate !== undefined && (
                            <span
                              className={`${plexMono.className} ml-2 text-[11px] text-emerald-600 dark:text-[#22c55e]`}
                            >
                              (best: {alert.lastMatchedRate}%)
                            </span>
                          )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteAlert(alert.id)}
                      aria-label="Delete alert"
                      className="text-neutral-400 transition hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Helper notes */}
            <div className="mt-5 space-y-2.5 text-[12px] leading-relaxed text-neutral-500 dark:text-[#8b929a]">
              <p>
                Alerts appear on this page. Browser notifications are{" "}
                {notifPermission === "granted" ? "on" : "off"}.
              </p>
              {alerts.length === 0 && (
                <p>
                  Choose a coin, platform and threshold to create your first
                  alert.
                </p>
              )}
              <p className="text-neutral-500 dark:text-[#7c848d]">
                Rates are published snapshots, not guaranteed returns. Check
                product terms, lock period and country availability before
                depositing.
              </p>
            </div>
          </section>

          {/* Card 2: Since your last visit */}
          <section className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-6 dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-[17px] font-semibold text-neutral-950 dark:text-white">
                Since your last visit
              </h2>
              <button
                type="button"
                onClick={checkLiveRates}
                disabled={checking}
                className="rounded-lg border border-neutral-200 bg-white px-3.5 py-1.5 text-[12px] font-medium text-neutral-800 transition hover:border-emerald-500/40 disabled:opacity-60 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-[#e5e7eb]"
              >
                {checking ? "Checking..." : "Check now"}
              </button>
            </div>

            <div className="mt-4 space-y-2 text-[12.5px] text-neutral-500 dark:text-[#8b929a]">
              <p>
                Last checked{" "}
                <span className="text-neutral-700 dark:text-[#d1d5db]">
                  {formatDateTime(lastChecked)}
                </span>
              </p>
              <p>
                Compared with{" "}
                <span className="text-neutral-700 dark:text-[#d1d5db]">
                  {formatDateTime(prevChecked)}
                </span>
              </p>
              <p className="pt-1 text-neutral-600 dark:text-[#9ca3af]">
                {checkMessage}
              </p>
            </div>
          </section>

          {/* Card 3: Watchlist Items or Empty State */}
          {watchlist.length === 0 ? (
            <section className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 px-6 py-14 text-center dark:border-white/[0.12] dark:bg-[#101314]/80">
              <div className="flex justify-center">
                <Star className="h-5 w-5 fill-emerald-600 text-emerald-600 dark:fill-[#22c55e] dark:text-[#22c55e]" />
              </div>
              <h3 className="mt-3 text-[15px] font-semibold text-neutral-950 dark:text-white">
                Your watchlist is empty
              </h3>
              <p className="mt-1.5 text-[12.5px] text-neutral-500 dark:text-[#8b929a]">
                Star any coin or platform to track its rate here.
              </p>
              <div className="mt-5">
                <Link
                  href="/rates/earn"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-emerald-500 dark:bg-[#22c55e] dark:text-[#090b0b] dark:hover:bg-[#4ade80]"
                >
                  Browse rates →
                </Link>
              </div>
            </section>
          ) : (
            <section className="space-y-2.5">
              {watchlist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50/70 px-5 py-4 dark:border-white/[0.08] dark:bg-[#101314]"
                >
                  <div>
                    <div className="font-semibold text-neutral-950 dark:text-white">
                      {item.coin}
                    </div>
                    <div className="text-[12px] text-neutral-500 dark:text-[#8b929a]">
                      {item.platform}
                      {item.chain ? ` · ${item.chain}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {item.apy !== undefined && (
                      <span
                        className={`${plexMono.className} text-[14px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
                      >
                        {item.apy.toFixed(2)}% APY
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveWatchlist(item.id)}
                      aria-label="Remove from watchlist"
                      className="text-neutral-400 transition hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}