"use client";

import { useEffect, useMemo, useState } from "react";
import { IBM_Plex_Mono } from "next/font/google";
import { Landmark } from "lucide-react";

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export type XrpOffer = {
  platform: string;
  slug: string;
  website: string | null;
  category: string | null;
  grade: string | null;
  rate: number;
  basis: string;
  type: string;
  lockDays: number;
  verification: string | null;
  observedOn: string | null;
  referenceOnly: boolean;
  promotional: boolean;
  lastUpdated: string | null;
};

type XrpYieldsResponse = {
  asset: string;
  source: string;
  generatedAt: string | null;
  totalOffers: number;
  offers: XrpOffer[];
  error?: string;
};

const AVATAR_COLORS = [
  "bg-[#84cc16] text-[#0b0d0d]",
  "bg-[#2563eb] text-white",
  "bg-white border border-neutral-200 text-[#1d4ed8] dark:border-white/10",
  "bg-[#3b82f6] text-white",
  "bg-[#00f0ff] text-[#062024]",
  "bg-[#1d4ed8] text-white",
  "bg-[#7c3aed] text-white",
  "bg-[#f59e0b] text-[#0b0d0d]",
  "bg-[#ef4444] text-white",
  "bg-[#10b981] text-white",
];

function avatarFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  const color = AVATAR_COLORS[hash % AVATAR_COLORS.length];
  return { label: name.trim().charAt(0).toUpperCase() || "?", color };
}

function faviconUrl(website: string | null) {
  if (!website) return null;
  try {
    const url = new URL(website);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(url.origin)}&sz=128`;
  } catch {
    return null;
  }
}

function PlatformAvatar({
  name,
  website,
  className = "h-6 w-6",
}: {
  name: string;
  website: string | null;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = faviconUrl(website);
  const fallback = avatarFor(name);

  if (src && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={`${name} logo`}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`${className} shrink-0 rounded-full bg-white object-contain ring-1 ring-neutral-200 dark:bg-[#1a1d1d] dark:ring-white/10`}
      />
    );
  }

  return (
    <span
      className={`${className} flex shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${fallback.color}`}
    >
      {fallback.label}
    </span>
  );
}

function formatRate(rate: number) {
  return `${Number.isInteger(rate) ? rate : rate.toFixed(2).replace(/\.?0+$/, "")}%`;
}

function termLabel(offer: XrpOffer) {
  const base = offer.type.charAt(0).toUpperCase() + offer.type.slice(1);
  if (offer.lockDays > 0) return `${base} · ${offer.lockDays}d lock`;
  return base;
}

function riskFor(grade: string | null) {
  const g = (grade ?? "").toUpperCase();
  if (g === "A" || g === "B")
    return {
      label: "Lower risk",
      cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/25 dark:bg-[#0f2a1c] dark:text-[#4ade80]",
    };
  if (g === "C")
    return {
      label: "Medium risk",
      cls: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-500/25 dark:bg-[#262010] dark:text-[#fbbf24]",
    };
  return {
    label: "Higher risk",
    cls: "border-red-500/30 bg-red-500/10 text-red-600 dark:border-red-500/25 dark:bg-[#2a1517] dark:text-[#f87171]",
  };
}

function isBestCandidate(offer: XrpOffer) {
  return (
    !offer.referenceOnly &&
    offer.verification === "confirmed" &&
    offer.rate > 0
  );
}

export default function XrpYieldBoard({ limit = 8 }: { limit?: number }) {
  const [data, setData] = useState<XrpYieldsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/xrp-yields")
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load XRP yields");
        return json as XrpYieldsResponse;
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const offers = useMemo(() => data?.offers ?? [], [data]);
  const best = useMemo(
    () => offers.filter(isBestCandidate).sort((a, b) => b.rate - a.rate)[0] ?? offers[0] ?? null,
    [offers]
  );
  const listOffers = useMemo(() => offers.slice(0, limit), [offers, limit]);

  if (loading) {
    return (
      <div className="mt-8 max-w-[620px] space-y-4" aria-busy="true">
        <div className="h-36 animate-pulse rounded-xl border border-neutral-200 bg-neutral-100 dark:border-white/[0.08] dark:bg-[#101314]" />
        <div className="h-64 animate-pulse rounded-xl border border-neutral-200 bg-neutral-100 dark:border-white/[0.08] dark:bg-[#101314]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mt-8 max-w-[620px] rounded-xl border border-red-500/30 bg-red-500/5 p-5 text-[13px] text-red-600 dark:text-[#f87171]">
        {error ?? "No XRP yield data available right now."}
      </div>
    );
  }

  if (offers.length === 0) {
    return (
      <div className="mt-8 max-w-[620px] rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 text-[13px] text-neutral-500 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#9ca3af]">
        No XRP earn offers found in the latest data.
      </div>
    );
  }

  return (
    <>
      {/* Best offer card */}
      {best && (
        <section className="mt-8 max-w-[540px]">
          <div className="rounded-xl border border-emerald-500/35 bg-gradient-to-br from-emerald-50/90 via-white to-emerald-50/40 p-5 shadow-sm dark:border-[#1f5e36] dark:bg-gradient-to-br dark:from-[#0b1710] dark:via-[#0d1611] dark:to-[#09120d] sm:p-6">
            <p
              className={`${plexMono.className} text-[10.5px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
            >
              BEST ON AN EXCHANGE · {best.basis}
            </p>

            <p
              className={`${plexMono.className} mt-2.5 text-[38px] font-semibold leading-none tracking-tight text-emerald-600 dark:text-[#22c55e] sm:text-[42px]`}
            >
              {formatRate(best.rate)}
            </p>

            <div className="mt-3.5 flex items-center gap-2.5">
              <PlatformAvatar name={best.platform} website={best.website} className="h-7 w-7" />
              <span className="text-[14px] font-semibold text-neutral-900 dark:text-white">
                <span className="mr-1 inline-flex items-center gap-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/WALLET_LOGOS/XRP-XRP-1024.png"
                    alt="XRP"
                    className="h-4 w-4 rounded-full object-contain"
                  />
                  XRP
                </span>
                · {best.platform}
              </span>
              {best.grade && (
                <span
                  className={`${plexMono.className} rounded border border-neutral-300 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-600 dark:border-white/15 dark:text-[#9ca3af]`}
                >
                  {best.grade}
                </span>
              )}
            </div>

            <p className="mt-2 text-[12.5px] text-neutral-500 dark:text-[#8b929a]">
              {termLabel(best)}
              {best.website ? (
                <>
                  {" · "}
                  <a
                    href={best.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 underline underline-offset-4 hover:text-emerald-500 dark:text-[#22c55e] dark:hover:text-[#4ade80]"
                  >
                    Visit exchange
                  </a>
                </>
              ) : null}
            </p>
          </div>
        </section>
      )}

      {/* Offers list card */}
      <section className="mt-10 max-w-[620px]">
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314] sm:p-5">
          <div className="flex items-center justify-between border-b border-neutral-200/80 pb-3.5 dark:border-white/[0.07]">
            <div className="flex items-center gap-2 text-[13px] font-medium text-neutral-800 dark:text-[#e5e7eb]">
              <Landmark className="h-3.5 w-3.5 text-emerald-600 dark:text-[#60a5fa]" />
              <span>Exchanges (CeFi) · {data.totalOffers} XRP offers</span>
            </div>
            <span
              className={`${plexMono.className} text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-[#7c848d]`}
            >
              CUSTODIAL
            </span>
          </div>

          <div className="divide-y divide-neutral-200/70 dark:divide-white/[0.06]">
            {listOffers.map((offer) => {
              const risk = riskFor(offer.grade);
              const row = (
                <>
                  <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                    <span
                      className={`${plexMono.className} w-[62px] shrink-0 text-[14px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
                    >
                      {formatRate(offer.rate)}
                    </span>

                    <PlatformAvatar name={offer.platform} website={offer.website} />

                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-neutral-900 dark:text-white">
                        {offer.platform}
                      </p>
                      <p className="text-[12.5px] text-neutral-500 dark:text-[#8b929a]">
                        {termLabel(offer)}
                        {offer.grade ? ` · Grade ${offer.grade}` : ""}
                        {offer.basis === "APR" ? " · APR" : ""}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${risk.cls}`}
                  >
                    {risk.label}
                  </span>
                </>
              );

              const className =
                "flex items-center justify-between gap-3 py-3.5 transition-colors hover:bg-neutral-200/40 dark:hover:bg-white/[0.03]";

              return offer.website ? (
                <a
                  key={offer.slug}
                  href={offer.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${className} cursor-pointer`}
                >
                  {row}
                </a>
              ) : (
                <div key={offer.slug} className={className}>
                  {row}
                </div>
              );
            })}
          </div>

          <div className="border-t border-neutral-200/80 pt-3.5 dark:border-white/[0.07]">
            <p className={`${plexMono.className} text-[10px] uppercase tracking-[0.14em] text-neutral-400 dark:text-[#7c848d]`}>
              Rates by YieldScope
              {data.generatedAt
                ? ` · updated ${new Date(data.generatedAt).toLocaleDateString()}`
                : ""}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
