"use client";

import React from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";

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

type CountrySlug =
  | "australia"
  | "canada"
  | "germany"
  | "singapore"
  | "united-kingdom"
  | "united-states";

interface CountryCardItem {
  code: string;
  name: string;
  slug: CountrySlug;
  image: string;
  highlight?: boolean;
}

const COUNTRIES: CountryCardItem[] = [
  {
    code: "AU",
    name: "Australia",
    slug: "australia",
    image: "https://yieldscope.io/country-art/australia.jpg",
    highlight: true,
  },
  {
    code: "CA",
    name: "Canada",
    slug: "canada",
    image: "https://yieldscope.io/country-art/canada.jpg",
  },
  {
    code: "DE",
    name: "Germany",
    slug: "germany",
    image: "https://yieldscope.io/country-art/germany.jpg",
  },
  {
    code: "SG",
    name: "Singapore",
    slug: "singapore",
    image: "https://yieldscope.io/country-art/singapore.jpg",
  },
  {
    code: "GB",
    name: "United Kingdom",
    slug: "united-kingdom",
    image: "https://yieldscope.io/country-art/uk.jpg",
  },
  {
    code: "US",
    name: "United States",
    slug: "united-states",
    image: "https://yieldscope.io/country-art/usa.jpg",
  },
];

function CountryIllustration({ name, image }: { name: string; image: string }) {
  return (
    <div className="flex h-[96px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm">
      <img
        src={image}
        alt={`${name} illustration`}
        className="h-full w-full rounded-lg object-cover"
      />
    </div>
  );
}

export default function CountryGuidePage() {
  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1040px] px-4 pb-20 pt-10 sm:px-6 md:pt-14 lg:px-8">
        {/* ============ Header ============ */}
        <section className="max-w-xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>Country Guide</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[42px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[52px]`}
          >
            Crypto Earn by country
          </h1>

          <p className="mt-3 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            These guides collect published product restrictions. Eligibility
            depends on the product, residence and account. Check the
            provider&apos;s terms before depositing.
          </p>
        </section>

        {/* ============ Country Grid ============ */}
        <section className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {COUNTRIES.map((country) => (
            <Link
              key={country.slug}
              href={`/countries/${country.slug}`}
              className="group flex items-start gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-3.5 transition hover:border-emerald-500/45 hover:bg-emerald-500/[0.03] dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/45 dark:hover:bg-[#131917]"
            >
              <CountryIllustration name={country.name} image={country.image} />

              <div className="pt-2">
                <div className="flex items-baseline gap-2">
                  <span
                    className={`${plexMono.className} text-[11px] font-semibold uppercase tracking-[0.06em] ${
                      country.highlight
                        ? "text-emerald-600 dark:text-[#22c55e]"
                        : "text-neutral-400 transition group-hover:text-emerald-600 dark:text-[#8b929a] dark:group-hover:text-[#22c55e]"
                    }`}
                  >
                    {country.code}
                  </span>
                  <h2
                    className={`text-[15px] font-semibold transition ${
                      country.highlight
                        ? "text-emerald-600 dark:text-[#22c55e]"
                        : "text-neutral-950 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-[#22c55e]"
                    }`}
                  >
                    {country.name}
                  </h2>
                </div>
              </div>
            </Link>
          ))}
        </section>

        {/* ============ Footer Disclaimer ============ */}
        <footer className="mt-14 border-t border-neutral-200 pt-5 dark:border-white/[0.08]">
          <p className="text-[11.5px] text-neutral-500 dark:text-[#7c848d]">
            Not investment advice. Crypto assets are not government-insured;
            rates float; check the legal and tax status in your jurisdiction.
          </p>
        </footer>
      </div>
    </main>
  );
}
