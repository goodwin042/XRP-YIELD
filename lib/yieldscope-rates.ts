export const YIELDSCOPE_RATES_API = "/api/yieldscope-rates";
export const YIELDSCOPE_ATTRIBUTION_URL = "https://yieldscope.io";

export type YieldscopeRewardTerms = {
  program?: string | null;
  subscription_required?: boolean | null;
  rate_is_maximum?: boolean | null;
  confirmed_countries?: string[] | null;
};

export type YieldscopeRate = {
  asset?: string | null;
  rate_percent?: number | null;
  rate_basis?: string | null;
  apy?: number | null;
  type?: string | null;
  lock_days?: number | null;
  verification_status?: string | null;
  observed_on?: string | null;
  verified_at?: string | null;
  observed_at?: string | null;
  reward_terms?: YieldscopeRewardTerms | null;
  is_promotional?: boolean | null;
  reference_only?: boolean | null;
  capped_at?: number | string | null;
  minimum_usd?: number | null;
};

export type YieldscopePlatform = {
  slug: string;
  name: string;
  category?: string | null;
  grade?: string | null;
  jurisdiction?: string | null;
  url?: string | null;
  unavailable_in?: string[] | null;
  available_only_in?: string[] | null;
  last_updated?: string | null;
  min_deposit_usd?: number | null;
  rates?: YieldscopeRate[] | null;
};

export type YieldscopeBorrowMarket = {
  asset?: string | null;
  rate?: number | null;
  basis?: string | null;
  project?: string | null;
  chain?: string | null;
};

export type YieldscopeBorrow = {
  cefiApr?: number | null;
  cefiPlatform?: string | null;
  defiApr?: number | null;
  defiApy?: number | null;
  defiProject?: string | null;
  defiApyProject?: string | null;
  defiMarkets?: YieldscopeBorrowMarket[] | null;
};

export type YieldscopePayload = {
  source?: string;
  generated_at?: string | null;
  license?: string | null;
  fields?: Record<string, unknown> | null;
  count?: {
    platforms?: number;
    rates?: number;
  } | null;
  platforms?: YieldscopePlatform[] | null;
  borrow?: Record<string, YieldscopeBorrow> | null;
  asset_ranks?: Record<string, number> | null;
};

export type YieldscopeOffer = {
  id: string;
  asset: string;
  platformSlug: string;
  platformName: string;
  platformUrl: string | null;
  platformCategory: string | null;
  platformGrade: string | null;
  platformJurisdiction: string | null;
  platformUnavailableIn: string[];
  platformAvailableOnlyIn: string[];
  platformLastUpdated: string | null;
  ratePercent: number;
  rateBasis: "apr" | "apy" | null;
  apy: number | null;
  type: string;
  lockDays: number;
  verificationStatus: string | null;
  observedOn: string | null;
  verifiedAt: string | null;
  observedAt: string | null;
  isPromotional: boolean;
  rateIsMaximum: boolean;
  rewardProgram: string | null;
  subscriptionRequired: boolean;
  confirmedCountries: string[];
  cappedAt: number | null;
  minimumUsd: number | null;
};

let ratesPromise: Promise<YieldscopePayload> | null = null;

export function fetchYieldscopeRates(): Promise<YieldscopePayload> {
  if (!ratesPromise) {
    ratesPromise = fetch(YIELDSCOPE_RATES_API, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`YieldScope rates failed: ${res.status}`);
        }
        return (await res.json()) as YieldscopePayload;
      })
      .catch((err) => {
        ratesPromise = null;
        throw err;
      });
  }
  return ratesPromise;
}

export function flattenOffers(
  payload: YieldscopePayload | null | undefined,
  asset?: string,
  options: { includePromotional?: boolean; confirmedOnly?: boolean } = {}
): YieldscopeOffer[] {
  const wanted = asset?.toUpperCase();
  const includePromotional = options.includePromotional ?? false;
  const confirmedOnly = options.confirmedOnly ?? false;
  const offers: YieldscopeOffer[] = [];

  for (const platform of payload?.platforms ?? []) {
    (platform.rates ?? []).forEach((rate, index) => {
      const rateAsset = String(rate?.asset ?? "").toUpperCase();
      if (!rateAsset || rate?.rate_percent == null) return;
      if (wanted && rateAsset !== wanted) return;
      if (!includePromotional && rate.is_promotional) return;
      if (confirmedOnly && rate.verification_status !== "confirmed") return;

      const basis = String(rate.rate_basis ?? "").toLowerCase();
      const cappedAt =
        rate.capped_at == null ? null : Number(rate.capped_at);

      offers.push({
        id: `${platform.slug}:${rateAsset}:${rate.type ?? "rate"}:${rate.lock_days ?? 0}:${rate.rate_percent}:${index}`,
        asset: rateAsset,
        platformSlug: platform.slug,
        platformName: platform.name,
        platformUrl: platform.url ?? null,
        platformCategory: platform.category ?? null,
        platformGrade: platform.grade ?? null,
        platformJurisdiction: platform.jurisdiction ?? null,
        platformUnavailableIn: platform.unavailable_in ?? [],
        platformAvailableOnlyIn: platform.available_only_in ?? [],
        platformLastUpdated: platform.last_updated ?? null,
        ratePercent: rate.rate_percent,
        rateBasis: basis === "apr" || basis === "apy" ? basis : null,
        apy: rate.apy ?? null,
        type: rate.type ?? "earn",
        lockDays: rate.lock_days ?? 0,
        verificationStatus: rate.verification_status ?? null,
        observedOn: rate.observed_on ?? null,
        verifiedAt: rate.verified_at ?? null,
        observedAt: rate.observed_at ?? null,
        isPromotional: Boolean(rate.is_promotional),
        rateIsMaximum: Boolean(rate.reward_terms?.rate_is_maximum),
        rewardProgram: rate.reward_terms?.program ?? null,
        subscriptionRequired: Boolean(rate.reward_terms?.subscription_required),
        confirmedCountries: rate.reward_terms?.confirmed_countries ?? [],
        cappedAt: Number.isFinite(cappedAt) ? cappedAt : null,
        minimumUsd: rate.minimum_usd ?? null,
      });
    });
  }

  offers.sort(
    (a, b) =>
      b.ratePercent - a.ratePercent ||
      a.platformName.localeCompare(b.platformName)
  );
  return offers;
}

export function platformBySlug(
  payload: YieldscopePayload | null | undefined,
  slug: string
): YieldscopePlatform | null {
  return (
    (payload?.platforms ?? []).find(
      (platform) => platform.slug === slug
    ) ?? null
  );
}

export function borrowForAsset(
  payload: YieldscopePayload | null | undefined,
  asset: string
): YieldscopeBorrow | null {
  return payload?.borrow?.[asset.toUpperCase()] ?? null;
}

export function assetRank(
  payload: YieldscopePayload | null | undefined,
  asset: string
): number | null {
  return payload?.asset_ranks?.[asset.toUpperCase()] ?? null;
}

export function formatRatePercent(rate: number | null | undefined): string {
  if (rate == null || !Number.isFinite(rate)) return "—";
  return String(Number(rate.toPrecision(4)));
}

export function formatObservedDate(value: string | null | undefined): string {
  if (!value) return "—";
  const day = value.slice(0, 10);
  const date = new Date(`${day}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function domainFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

const BADGE_COLORS = [
  "#10b981",
  "#2563eb",
  "#f59e0b",
  "#14b8a6",
  "#0ea5e9",
  "#6366f1",
  "#8b5cf6",
  "#ef4444",
  "#84cc16",
  "#eab308",
];

export function platformBadgeColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return BADGE_COLORS[hash % BADGE_COLORS.length];
}

export function capitalize(value: string | null | undefined): string {
  if (!value) return "Earn";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function estimateInterest(
  principal: number,
  annualRatePercent: number,
  basis: "APR" | "APY",
  days: number
): number {
  if (!Number.isFinite(principal) || principal <= 0) return 0;
  if (!Number.isFinite(annualRatePercent) || annualRatePercent <= 0) return 0;
  const yearly =
    basis === "APY"
      ? Math.pow(1 + annualRatePercent / 100, days / 365) - 1
      : (annualRatePercent / 100) * (days / 365);
  return principal * yearly;
}
