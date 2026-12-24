"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { ArrowUpRight, Check, Shield } from "lucide-react";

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

type ConsentChoice = "unset" | "allowed" | "declined";

const CONSENT_STORAGE_KEY = "yieldscope_ga4_consent_v1";

export default function PrivacyPage() {
  const [choice, setChoice] = useState<ConsentChoice>("unset");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { choice?: ConsentChoice; expiresAt?: number };
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        window.localStorage.removeItem(CONSENT_STORAGE_KEY);
        return;
      }
      if (parsed.choice === "allowed" || parsed.choice === "declined") {
        setChoice(parsed.choice);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateChoice = (next: Exclude<ConsentChoice, "unset">) => {
    setChoice(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);

    try {
      const expiresAt = Date.now() + 180 * 24 * 60 * 60 * 1000;
      window.localStorage.setItem(
        CONSENT_STORAGE_KEY,
        JSON.stringify({ choice: next, expiresAt })
      );
      if (next === "declined") {
        document.cookie.split(";").forEach((c) => {
          const name = c.split("=")[0]?.trim();
          if (name && (name === "_ga" || name.startsWith("_ga_"))) {
            document.cookie = `${name}=; Max-Age=0; path=/`;
          }
        });
      }
    } catch {
      // ignore storage errors
    }
  };

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1000px] px-4 pb-24 pt-10 sm:px-6 md:pt-14">
        {/* ============ Header ============ */}
        <header>
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>Trust</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-2.5 text-[46px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
          >
            Privacy Policy
          </h1>

          <p className="mt-2.5 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            YieldScope respects your privacy. This policy describes what
            information we collect and how we use it.
          </p>

          {/* Top Consent Control */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50/80 px-4 py-3 dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="flex items-center gap-2.5 text-[12px] text-neutral-700 dark:text-[#d1d5db]">
              <Shield className="h-4 w-4 text-emerald-600 dark:text-[#22c55e]" />
              <span>
                Google Analytics 4 choice:{" "}
                <strong
                  className={`${plexMono.className} font-semibold text-neutral-950 dark:text-white`}
                >
                  {choice === "unset"
                    ? "Not set"
                    : choice === "allowed"
                      ? "Allowed"
                      : "Declined"}
                </strong>
              </span>
              {savedNotice && (
                <span
                  className={`${plexMono.className} inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-[#22c55e]`}
                >
                  <Check className="h-3 w-3" />
                  Saved (180d)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateChoice("allowed")}
                className={`rounded-lg border px-3 py-1.5 text-[11.5px] font-medium transition ${
                  choice === "allowed"
                    ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                    : "border-neutral-300 bg-white text-neutral-800 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-[#d1d5db]"
                }`}
              >
                Allow GA4
              </button>
              <button
                type="button"
                onClick={() => updateChoice("declined")}
                className={`rounded-lg border px-3 py-1.5 text-[11.5px] font-medium transition ${
                  choice === "declined"
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white/30 dark:bg-white/[0.14] dark:text-white"
                    : "border-neutral-300 bg-white text-neutral-800 dark:border-white/[0.12] dark:bg-[#090b0b] dark:text-[#d1d5db]"
                }`}
              >
                Decline
              </button>
            </div>
          </div>
        </header>

        {/* ============ What we collect ============ */}
        <section className="mt-11">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            What we collect
          </h2>

          <div className="mt-4 space-y-4 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            <p>
              <strong className="font-semibold text-neutral-950 dark:text-white">
                Site preferences
              </strong>{" "}
              — Cookies remember your language, country and preferred view for
              30 days.
            </p>

            <p>
              <strong className="font-semibold text-neutral-950 dark:text-white">
                Umami Cloud
              </strong>{" "}
              counts visits, pages, sources and clicks without analytics
              cookies. Our reports show aggregate data.
            </p>

            <p>
              <strong className="font-semibold text-neutral-950 dark:text-white">
                Google Analytics 4
              </strong>{" "}
              loads only if you allow it. Google receives the page address
              without its query or fragment, the referring site and browser and
              device information. If the link includes UTM tags, we send the
              source, medium, campaign name and ID, content and term
              separately. Google processes your IP address to estimate
              location. The <code className={plexMono.className}>_ga</code> and{" "}
              <code className={plexMono.className}>_ga_*</code> cookies help
              distinguish visits for up to 180 days. We disable advertising
              features.
            </p>

            <p>
              <strong className="font-semibold text-neutral-950 dark:text-white">
                Your choice
              </strong>{" "}
              is saved in this browser for 180 days. You can change it at the
              top of this page. Declining stops Google Analytics and removes its
              cookies. Umami works independently. Neither tracker runs on the
              portfolio page.
            </p>

            <p>
              <strong className="font-semibold text-neutral-950 dark:text-white">
                Email subscriptions.
              </strong>{" "}
              Resend stores your address and sends the emails you request. To
              help us understand which updates readers use, Resend can record
              when your email app loads a small image and when you follow a
              tracked link. An image load is only an estimate of an open. You
              can unsubscribe using the link in each newsletter.
            </p>
          </div>
        </section>

        {/* ============ What stays private ============ */}
        <section className="mt-11">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            What stays private
          </h2>
          <p className="mt-3 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            We do not send your portfolio, balances, exchange keys or
            subscription email to either analytics service.
          </p>
        </section>

        {/* ============ External links ============ */}
        <section className="mt-11">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            External links
          </h2>
          <p className="mt-3 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            Umami counts clicks on external links. When you visit another site,
            its own privacy policy applies.
          </p>
        </section>

        {/* ============ GDPR ============ */}
        <section className="mt-11">
          <h2
            className={`${instrumentSerif.className} text-[32px] leading-tight text-neutral-950 dark:text-white`}
          >
            GDPR
          </h2>
          <p className="mt-3 text-[13.5px] leading-[1.7] text-neutral-600 dark:text-[#9ca3af]">
            If you are an EU/EEA resident, you have the right to access,
            delete, and port your data. Contact us via the Transparency section
            — we&apos;ll process the request within 30 days.
          </p>
          <a
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noreferrer"
            className="mt-2.5 inline-flex items-center gap-1 text-[13px] font-medium text-neutral-800 transition hover:text-emerald-600 dark:text-[#e5e7eb] dark:hover:text-[#22c55e]"
          >
            How Google uses data from partner sites
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </section>

        {/* ============ Footer Stamp ============ */}
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-5 dark:border-white/[0.08]">
          <span
            className={`${plexMono.className} text-[11px] text-neutral-500 dark:text-[#7c848d]`}
          >
            Last updated: 2026-12-21
          </span>
          <Link
            href="/landing-page/terms"
            className="text-[12px] font-medium text-emerald-600 transition hover:underline dark:text-[#22c55e]"
          >
            Terms of Service
          </Link>
        </footer>
      </div>
    </main>
  );
}