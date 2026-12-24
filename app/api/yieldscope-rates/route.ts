import { NextResponse } from "next/server";

export const revalidate = 3600;

const SOURCE_URL = "https://yieldscope.io/api/rates.json";

export async function GET() {
  try {
    const response = await fetch(SOURCE_URL, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error(`YieldScope rates request failed: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("YieldScope rates API error:", error);
    return NextResponse.json(
      { error: "Unable to fetch YieldScope rates" },
      { status: 500 }
    );
  }
}
