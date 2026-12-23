import { NextResponse } from "next/server";

export const revalidate = 3600;

const SOURCE_URL = "https://yieldscope.io/api/rates.json";

type SourceRate = {
  asset: string;
  rate_percent: number | null;
  rate_basis: string | null;
  type: string | null;
  lock_days: number | null;
  verification_status: string | null;
  observed_on: string | null;
  is_promotional?: boolean;
  reference_only?: boolean;
  rate_is_maximum?: boolean;
};

type SourcePlatform = {
  slug: string;
  name: string;
  category?: string;
  grade: string | null;
  url: string | null;
  last_updated: string | null;
  rates?: SourceRate[];
};

type SourcePayload = {
  generated_at?: string;
  platforms?: SourcePlatform[];
};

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

export async function GET() {
  try {
    const response = await fetch(SOURCE_URL, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error(`YieldScope rates request failed: ${response.status}`);
    }

    const data = (await response.json()) as SourcePayload;

    const offers: XrpOffer[] = (data.platforms ?? []).flatMap((platform) =>
      (platform.rates ?? [])
        .filter(
          (rate) =>
            rate.asset === "XRP" &&
            rate.rate_percent != null &&
            !rate.is_promotional
        )
        .map((rate) => ({
          platform: platform.name,
          slug: platform.slug,
          website: platform.url,
          category: platform.category ?? null,
          grade: platform.grade,
          rate: rate.rate_percent as number,
          basis: (rate.rate_basis ?? "apy").toUpperCase(),
          type: rate.type ?? "earn",
          lockDays: rate.lock_days ?? 0,
          verification: rate.verification_status,
          observedOn: rate.observed_on,
          referenceOnly: Boolean(rate.reference_only),
          promotional: Boolean(rate.is_promotional),
          lastUpdated: platform.last_updated,
        }))
    );

    offers.sort((a, b) => b.rate - a.rate);

    return NextResponse.json({
      asset: "XRP",
      source: "YieldScope",
      sourceUrl: SOURCE_URL,
      generatedAt: data.generated_at ?? null,
      totalOffers: offers.length,
      offers,
    });
  } catch (error) {
    console.error("XRP yield API error:", error);
    return NextResponse.json(
      { error: "Unable to fetch XRP yield rates" },
      { status: 500 }
    );
  }
}
