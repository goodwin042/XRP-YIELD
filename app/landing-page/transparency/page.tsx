"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { AlertCircle, ArrowRight, Search } from "lucide-react";
import { fetchYieldscopeRates, type YieldscopePayload } from "@/lib/yieldscope-rates";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

interface SourceRow {
  source: string;
  what: string;
  endpoint: string;
  frequency: "DAILY CHECKS" | "LEGACY FALLBACK";
}

const RULES = [
  {
    code: "01",
    title: "What is YieldScope",
    body: "YieldScope is an information service. We are NOT a financial company, NOT a bank, NOT a broker. We do not accept user funds and do not provide financial services. We are a showcase that helps you compare yield terms across platforms. Your money always goes directly to the platform you choose.",
  },
  {
    code: "02",
    title: "How we earn",
    body: "Links to exchanges, wallets and cards go directly to the provider. YieldScope currently earns no referral commissions from these links.",
  },
  {
    code: "03",
    title: "Ranking principles",
    body: "Platform grades and rankings are independent of commercial arrangements.",
  },
  {
    code: "04",
    title: "Risk evaluation methodology",
    body: "We evaluate every platform on 5 objective criteria: Regulation (licensed?), Proof-of-Reserves (publishes reserves?), Flexible Withdrawal (no forced lock-up?), Insurance Fund (has insurance?), Track Record (2+ years without incidents?). Each criterion is a binary yes/no with public reasoning and a source link. 5/5 = Low risk. 3-4/5 = Medium. 0-2/5 = High.",
  },
  {
    code: "05",
    title: "Some sources are read automatically and others checked manually. We attempt updates daily. The platform date and each offer's verification status are shown separately.",
    body: "We attempt to refresh sales daily. A failed or partial check can leave earlier quotes in place. Check the date and verification status of each offer.",
  },
  {
    code: "06",
    title: "Geographic restrictions",
    body: "Product access depends on the provider, the product and your residence. Check current eligibility on the provider's official site.",
  },
  {
    code: "07",
    title: "Disputed cases",
    body: "What counts as an 'incident' for Track Record: withdrawal halt > 1 hour, bankruptcy, hack with loss of user funds, regulator freeze, delisting of a key product without > 30's notice, proven manipulation of reports. These criteria are public and applied uniformly to all platforms. If you think we're wrong about a specific platform — write to us.",
  },
];

const FIVE_CHECKS = [
  {
    code: "01",
    title: "Regulation & licensing",
    body: "A licence or authorisation to provide the service from a recognised regulator (MiCA CASP, VARA, NYDFS, UK state money transmitter licences, MAS), checked in the official register — not the press release. Anti-money laundering registrations alone (FinCEN MSB, FINTRAC, AUSTRAC) do not count.",
  },
  {
    code: "02",
    title: "Proof of reserves",
    body: "A public reserve report with a date and source. Its scope may cover only certain assets and liabilities at a point in time.",
  },
  {
    code: "03",
    title: "Flexible withdrawal",
    body: "You can exit the base flexible product any time — no forced lockups on the flexible tier.",
  },
  {
    code: "04",
    title: "Insurance fund",
    body: "A dedicated protection fund or insurance policy covering user assets, with a public size.",
  },
  {
    code: "05",
    title: "Clean track record",
    body: "At least two years with no hacks, freezes or bail-ins. A missing point here means one of two things: the venue had incidents, or it is too young to have a record yet — and its own page says which. Incidents are listed with dates and sources.",
  },
];

const GRADE_MEANINGS = [
  { grade: "A", score: "5 of 5", text: "Safest tier. Passes every check — where boring money belongs.", cls: "border-emerald-500/45 bg-emerald-500/10 text-emerald-400" },
  { grade: "B", score: "4 of 5", text: "Solid. One check failed — read which one on the platform page.", cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" },
  { grade: "C", score: "3 of 5", text: "Medium. Fine for active use; think twice before parking savings.", cls: "border-amber-400/40 bg-amber-400/10 text-amber-300" },
  { grade: "D", score: "2 of 5", text: "Risky. High rates here are compensation for risk, not generosity.", cls: "border-orange-400/40 bg-orange-400/10 text-orange-300" },
  { grade: "F", score: "0–1 of 5", text: "Avoid for meaningful amounts. Listed for transparency only.", cls: "border-rose-500/40 bg-rose-500/10 text-rose-400" },
];

const SOURCES: SourceRow[] = [
  { source: "YieldScope rates.json", what: "Published APR/APY quotes, venue grades and borrow rates.", endpoint: "https://yieldscope.io/api/rates.json", frequency: "DAILY CHECKS" },
  { source: "uniswap", what: "Existing DeFi pool quotes.", endpoint: "https://entry-gateway.backend-prod.api.uniswap.org/v1/pools", frequency: "DAILY CHECKS" },
  { source: "sky_spark", what: "Existing DeFi pool quotes.", endpoint: "https://ethereum-rpc.publicnode.com", frequency: "DAILY CHECKS" },
  { source: "apyx", what: "Existing DeFi pool quotes.", endpoint: "https://ethereum-rpc.publicnode.com", frequency: "DAILY CHECKS" },
  { source: "rwa_native", what: "Existing DeFi pool quotes.", endpoint: "https://core.api.mira.finance/data/live-apy", frequency: "DAILY CHECKS" },
  { source: "fluid_lite", what: "Existing DeFi pool quotes.", endpoint: "https://api.instadapp.io/v2/mainnet/lite/users/vaults", frequency: "DAILY CHECKS" },
  { source: "hyperliquid", what: "Existing DeFi pool quotes.", endpoint: "https://api.hyperliquid.xyz/info", frequency: "DAILY CHECKS" },
  { source: "native_remaining", what: "Existing DeFi pool quotes.", endpoint: "https://api.mainnet-beta.solana.com", frequency: "DAILY CHECKS" },
  { source: "sentora", what: "Existing DeFi pool quotes.", endpoint: "https://app.upshift.finance/vaults/ethereum/sentora-usd", frequency: "DAILY CHECKS" },
  { source: "rwa_native", what: "Existing DeFi pool quotes.", endpoint: "https://api.mira.xyz/apy", frequency: "DAILY CHECKS" },
  { source: "credit_native", what: "Existing DeFi pool quotes.", endpoint: "https://api.usd.ai/usdai/dashboard/topLive", frequency: "DAILY CHECKS" },
  { source: "usual", what: "Existing DeFi pool quotes.", endpoint: "https://app.usual.money/api/tokens", frequency: "DAILY CHECKS" },
  { source: "sky_rewards", what: "Existing DeFi pool quotes.", endpoint: "https://ethereum-rpc.publicnode.com", frequency: "DAILY CHECKS" },
  { source: "sanctum", what: "Existing DeFi pool quotes.", endpoint: "https://app.sanctum.so/stake/INF", frequency: "DAILY CHECKS" },
  { source: "phantom_native", what: "Existing DeFi pool quotes.", endpoint: "https://api.mainnet-beta.solana.com", frequency: "DAILY CHECKS" },
  { source: "centrifuge", what: "Existing DeFi pool quotes.", endpoint: "https://api.centrifuge.io", frequency: "DAILY CHECKS" },
  { source: "maple", what: "Existing DeFi pool quotes.", endpoint: "https://api.maple.finance/v2/graphql", frequency: "DAILY CHECKS" },
  { source: "bybit_staking", what: "Existing DeFi pool quotes.", endpoint: "https://api2.bybit.com/spot/api/web3/staking/v1/pool/apy", frequency: "DAILY CHECKS" },
  { source: "jupiter", what: "Existing DeFi pool quotes.", endpoint: "https://api.jup.ag/lend/v1/earn/tokens", frequency: "DAILY CHECKS" },
  { source: "staking", what: "Existing DeFi pool quotes.", endpoint: "https://www.jito.network/api/getJitoPoolStats", frequency: "DAILY CHECKS" },
  { source: "securitize_etac", what: "Existing DeFi pool quotes.", endpoint: "https://securitize.io/primary-market/Securitize-BBU-CLO-Fund", frequency: "DAILY CHECKS" },
  { source: "morpho_rewards", what: "Existing DeFi pool quotes.", endpoint: "https://api.merkl.xyz/v4/opportunities", frequency: "DAILY CHECKS" },
  { source: "binance_staking", what: "Existing DeFi pool quotes.", endpoint: "https://www.binance.com/bapi/earn/v1/friendly/earn/staking", frequency: "DAILY CHECKS" },
  { source: "aave", what: "Existing DeFi pool quotes.", endpoint: "https://api.v3.aave.com/graphql", frequency: "DAILY CHECKS" },
  { source: "fluid", what: "Existing DeFi pool quotes.", endpoint: "https://api.fluid.instadapp.io/v2/lending/1/tokens", frequency: "DAILY CHECKS" },
  { source: "morpho", what: "Existing DeFi pool quotes.", endpoint: "https://api.morpho.org/graphql", frequency: "DAILY CHECKS" },
  { source: "sky_spark", what: "Existing DeFi pool quotes.", endpoint: "https://api.spark.finance/v1/savings/spark/mainnet/ssr", frequency: "DAILY CHECKS" },
  { source: "ondo", what: "Existing DeFi pool quotes.", endpoint: "https://app.ondo.finance/api/v2/assets/usdy/info", frequency: "DAILY CHECKS" },
  { source: "superstate", what: "Existing DeFi pool quotes.", endpoint: "https://api.superstate.com/v1/funds/1/yield", frequency: "DAILY CHECKS" },
  { source: "circle_usyc", what: "Existing DeFi pool quotes.", endpoint: "https://usyc.hashnote.com/api/stats", frequency: "DAILY CHECKS" },
  { source: "kamino", what: "Existing DeFi pool quotes.", endpoint: "https://api.kamino.finance/kamino-farms/vaults", frequency: "DAILY CHECKS" },
  { source: "lista_staking", what: "Existing DeFi pool quotes.", endpoint: "https://api.lista.org/v1/stakes/yield-apy", frequency: "DAILY CHECKS" },
  { source: "venus", what: "Existing DeFi pool quotes.", endpoint: "https://api.venus.io/markets?chainId=56&limit=100", frequency: "DAILY CHECKS" },
  { source: "DeFiLlama Yields", what: "DeFi pools.", endpoint: "https://yields.llama.fi/pools", frequency: "LEGACY FALLBACK" },
  { source: "DeFiLlama LendBorrow", what: "DeFi borrow markets.", endpoint: "https://yields.llama.fi/lendBorrow", frequency: "LEGACY FALLBACK" },
  { source: "Bybit Earn API", what: "Bybit yield products.", endpoint: "https://api.bybit.com", frequency: "DAILY CHECKS" },
  { source: "OKX Savings API", what: "OKX yield products.", endpoint: "https://www.okx.com/api/v5/finance/savings/lending-rate-summary", frequency: "DAILY CHECKS" },
  { source: "CoinGecko Markets", what: "Asset prices, market data.", endpoint: "https://api.coingecko.com/api/v3/coins/markets", frequency: "DAILY CHECKS" },
  { source: "CoinGecko Chart", what: "Asset price history.", endpoint: "https://api.coingecko.com/api/v3/coins/{id}/market_chart", frequency: "DAILY CHECKS" },
];

const FORMULAS = [
  {
    title: "Exchange Score (5/5)",
    desc: "Sum of binary criteria passed: License, Proof-of-Reserves, Flexible withdrawal, Insurance fund, track record.",
    code: `score = regulation + reserves + flexible\n  + insurance + track_record  // 0..5\ngrade = {5:A, 4:B, 3:C, 2:D, else:F}`,
  },
  {
    title: "DeFi Pool Stability Grade (A–F)",
    desc: "A 0-100 stability score from public DeFiLlama data: TVL (30 pts), how close current APY sits to its 30-day mean + ML outlook (25), no IL risk (20), low share of yield from token rewards (15), stablecoin pool (10). A >80, B >65, C >50, D >35, F <35. This is NOT a smart-contract safety score — we have no audit, protocol-age or hack-history data. Comparable history is accumulating: stability grade unavailable.",
    code: `score = TVL(0-30) + APY_stability(0-25)\n  + no_IL(0-20) + real_yield(0-15)\n  + stablecoin(0-10)`,
  },
  {
    title: "APY vs APR",
    desc: "Exchanges often publish APR (simple annual rate) but display APY (with compounding). We use whatever the exchange itself shows in its Earn section — if APR, we compound monthly to APY.",
    code: `APY = (1 + APR/n)^n - 1\n// n = compounding periods per year`,
  },
  {
    title: "Real Reward Rate",
    desc: "Per PoS assets: nominal APY minus network inflation. High nominal APY on an inflationary chain is partly dilution.",
    code: `real = (1 + nominal) / (1 + inflation) - 1\n// nominal from chain, inflation from issuance`,
  },
  {
    title: "Net Borrow APR",
    desc: "In DeFi lending, part of the borrow cost is offset by rewards in protocol tokens. We show the net cost.",
    code: `net = base_borrow_apr - token_rewards_apr`,
  },
];

type ExchangeGrade = "A" | "B" | "C" | "D" | "F";

interface TrackedExchange {
  name: string;
  grade: ExchangeGrade;
}

const TRACKED_EXCHANGES: TrackedExchange[] = [
  { name: "Backpack Exchange", grade: "C" }, { name: "Binance Earn", grade: "C" }, { name: "BingX Earn", grade: "A" },
  { name: "BISON", grade: "C" }, { name: "Bitfinex", grade: "D" }, { name: "Bitget Earn", grade: "B" },
  { name: "Bitpanda Staking", grade: "C" }, { name: "Bitrue", grade: "D" }, { name: "Bitstamp", grade: "B" },
  { name: "Bitunix", grade: "B" }, { name: "Bitvavo Staking", grade: "A" }, { name: "Bybit Earn", grade: "C" },
  { name: "Coinbase cbETH", grade: "B" }, { name: "Coinbase Earn", grade: "A" }, { name: "CoinDepo", grade: "D" },
  { name: "CoinEx Earn", grade: "F" }, { name: "CoinW", grade: "C" }, { name: "Crypto.com", grade: "C" },
  { name: "EarnPark", grade: "D" }, { name: "Frax (sfrxETH)", grade: "C" }, { name: "Gate.io Earn", grade: "A" },
  { name: "Gemini", grade: "B" }, { name: "HTX", grade: "C" }, { name: "Jito", grade: "C" },
  { name: "Kraken Earn", grade: "B" }, { name: "KuCoin", grade: "D" }, { name: "Litank", grade: "D" },
  { name: "Ledn", grade: "D" }, { name: "Lido", grade: "B" }, { name: "Lune.fi", grade: "D" },
  { name: "Mantle (mETH)", grade: "C" }, { name: "Marinade", grade: "B" }, { name: "MEXC Earn", grade: "C" },
  { name: "Nebeus", grade: "D" }, { name: "Nexo", grade: "B" }, { name: "OKX Earn", grade: "B" },
  { name: "Poloniex", grade: "C" }, { name: "Robinhood Crypto", grade: "D" }, { name: "Rocket Pool", grade: "B" },
  { name: "StakeWise (osETH)", grade: "C" }, { name: "Telegram Wallet", grade: "F" }, { name: "Toobit", grade: "B" },
  { name: "Uphold", grade: "C" }, { name: "WhiteBIT", grade: "B" }, { name: "YouHodler", grade: "F" },
];

function toExchangeGrade(grade: string | null | undefined): ExchangeGrade {
  const g = String(grade ?? "").toUpperCase();
  return g === "A" || g === "B" || g === "C" || g === "D" || g === "F" ? g : "C";
}

function gradeTone(g: ExchangeGrade) {
  switch (g) {
    case "A":
    case "B":
      return "text-emerald-400 border-emerald-500/35 bg-emerald-500/10";
    case "C":
      return "text-amber-300 border-amber-400/35 bg-amber-400/10";
    case "D":
      return "text-orange-300 border-orange-400/35 bg-orange-400/10";
    case "F":
      return "text-rose-400 border-rose-500/35 bg-rose-500/10";
  }
}

export default function MethodologyPage() {
  const [query, setQuery] = useState("");
  const [freqFilter, setFreqFilter] = useState<"ALL" | "DAILY CHECKS" | "LEGACY FALLBACK">("ALL");
  const [ratesPayload, setRatesPayload] = useState<YieldscopePayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadRates() {
      try {
        const payload = await fetchYieldscopeRates();
        if (!cancelled) setRatesPayload(payload);
      } catch {
        // keep static platform list fallback
      }
    }
    loadRates();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredSources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SOURCES.filter((s) => {
      if (freqFilter !== "ALL" && s.frequency !== freqFilter) return false;
      if (!q) return true;
      return (
        s.source.toLowerCase().includes(q) ||
        s.endpoint.toLowerCase().includes(q) ||
        s.what.toLowerCase().includes(q)
      );
    });
  }, [query, freqFilter]);

  const trackedExchanges = useMemo(() => {
    const platforms = ratesPayload?.platforms ?? [];
    if (platforms.length === 0) return TRACKED_EXCHANGES;
    const order: Record<ExchangeGrade, number> = { A: 0, B: 1, C: 2, D: 3, F: 4 };
    return platforms
      .map((platform) => ({ name: platform.name, grade: toExchangeGrade(platform.grade) }))
      .sort((a, b) => order[a.grade] - order[b.grade] || a.name.localeCompare(b.name));
  }, [ratesPayload]);

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-9 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Hero + Report Box ============ */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div
              className={`${plexMono.className} inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
              <span>Methodology</span>
            </div>

            <h1
              className={`${instrumentSerif.className} mt-2.5 text-[48px] leading-[1.03] tracking-tight text-neutral-950 dark:text-white sm:text-[62px]`}
            >
              Built to be checked,
              <br />
              <span className="italic text-emerald-600 dark:text-[#22c55e]">
                not believed.
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
              Full openness, no gray areas: how we make money, how we rank
              platforms, what data we use, and where we don&apos;t operate.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/35 bg-neutral-50/80 p-5 dark:border-[#22c55e]/35 dark:bg-[#0f1913] lg:col-span-5">
            <div
              className={`${plexMono.className} inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-950 dark:text-white`}
            >
              <AlertCircle className="h-3.5 w-3.5 text-emerald-500" />
              Found a wrong number?
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
              Every platform page has a report link. Verified errors are fixed
              within 24 hours and noted in the changelog. Platforms can submit
              corrections with sources. Sponsorship buys a separately labelled
              placement. Rankings, grades and editorial removals are independent
              of payment.
            </p>
            <Link
              href="/about"
              className={`${plexMono.className} mt-3.5 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-medium text-emerald-600 transition hover:bg-emerald-500/20 dark:text-[#22c55e]`}
            >
              Report inaccurate data
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </section>

        {/* ============ KPI Strip ============ */}
        <section className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Assets", val: "386", accent: false },
            { label: "Exchanges", val: "45", accent: false },
            { label: "DeFi pools", val: "123", accent: false },
            { label: "Refresh", val: "24h", accent: false },
            { label: "Languages", val: "4", accent: false },
            { label: "/Month", val: "$0", accent: true },
          ].map((k) => (
            <div
              key={k.label}
              className={`rounded-xl border px-4 py-3 text-center ${
                k.accent
                  ? "border-emerald-500/50 bg-emerald-500/10 dark:border-[#22c55e]/50 dark:bg-[#0f2117]"
                  : "border-neutral-200 bg-neutral-50/70 dark:border-white/[0.08] dark:bg-[#101314]"
              }`}
            >
              <div
                className={`${plexMono.className} text-[22px] font-semibold ${
                  k.accent
                    ? "text-emerald-600 dark:text-[#22c55e]"
                    : "text-neutral-950 dark:text-white"
                }`}
              >
                {k.val}
              </div>
              <div
                className={`${plexMono.className} mt-0.5 text-[9.5px] uppercase tracking-[0.12em] text-neutral-500 dark:text-[#8b929a]`}
              >
                {k.label}
              </div>
            </div>
          ))}
        </section>

        {/* ============ What We Hold Ourselves To ============ */}
        <section className="mt-14">
          <div
            className={`${plexMono.className} text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            The rules
          </div>
          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            What we hold ourselves to
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {RULES.map((r) => (
              <article
                key={r.code}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <div
                  className={`${plexMono.className} text-[10px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
                >
                  {r.code} · {r.title}
                </div>
                <p className="mt-2 text-[11.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
                  {r.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* ============ Safety Grades ============ */}
        <section className="mt-14">
          <div
            className={`${plexMono.className} text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Safety grades
          </div>
          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            The A–F grade, decoded
          </h2>
          <p className="mt-1.5 text-[13px] text-neutral-600 dark:text-[#9ca3af]">
            One point for each check a platform passes — five public,
            verifiable criteria. Here&apos;s every check, and what each letter
            means for your money.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {FIVE_CHECKS.map((c) => (
              <article
                key={c.code}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <div
                  className={`${plexMono.className} text-[10px] font-semibold text-emerald-600 dark:text-[#22c55e]`}
                >
                  {c.code}
                </div>
                <h3 className="mt-1 text-[13px] font-semibold text-neutral-950 dark:text-white">
                  {c.title}
                </h3>
                <p className="mt-1.5 text-[11px] leading-[1.58] text-neutral-600 dark:text-[#9ca3af]">
                  {c.body}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {GRADE_MEANINGS.map((g) => (
              <div
                key={g.grade}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`${plexMono.className} inline-flex h-6 w-6 items-center justify-center rounded border text-[11px] font-bold ${g.cls}`}
                  >
                    {g.grade}
                  </span>
                  <span
                    className={`${plexMono.className} text-[11px] font-semibold text-neutral-800 dark:text-[#d1d5db]`}
                  >
                    {g.score}
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                  {g.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ============ Re-derive Any Number ============ */}
        <section className="mt-14">
          <div
            className={`${plexMono.className} text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Sources &amp; formulas
          </div>
          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            Re-derive any number
          </h2>
          <p className="mt-1.5 max-w-3xl text-[12.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
            Every number is public and verifiable — from exchange APIs where
            available, otherwise checked by hand against each platform&apos;s
            official pages. No hidden affiliate feeds. Daily checks are
            attempts, not a promise that every quote is new. Failed sources
            retain their original rates and dates. APR and annualized report
            yields are excluded from APY-only rankings. A changed source or
            calculation method has no stability grade until comparable history
            exists.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(["ALL", "DAILY CHECKS", "LEGACY FALLBACK"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFreqFilter(f)}
                  className={`${plexMono.className} rounded-lg border px-3 py-1.5 text-[10.5px] font-medium transition ${
                    freqFilter === f
                      ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                      : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-white/[0.08] dark:bg-[#101314] dark:text-[#d1d5db]"
                  }`}
                >
                  {f === "ALL" ? `All (${SOURCES.length})` : f}
                </button>
              ))}
            </div>

            <label className="relative block w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter endpoint or source..."
                className="w-full rounded-lg border border-neutral-200 bg-white py-1.5 pl-8 pr-3 text-[12px] text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#101314] dark:text-white"
              />
            </label>
          </div>

          <div className="mt-3 overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50/60 dark:border-white/[0.08] dark:bg-[#101314]">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr
                  className={`${plexMono.className} border-b border-neutral-200 text-[9.5px] uppercase tracking-[0.12em] text-neutral-500 dark:border-white/[0.08] dark:text-[#8b929a]`}
                >
                  <th className="px-4 py-3 font-medium">Source</th>
                  <th className="px-4 py-3 font-medium">What</th>
                  <th className="px-4 py-3 font-medium">Endpoint</th>
                  <th className="px-4 py-3 text-right font-medium">Frequency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-[11.5px] dark:divide-white/[0.06]">
                {filteredSources.map((s, idx) => (
                  <tr
                    key={`${s.source}-${s.endpoint}-${idx}`}
                    className={
                      s.frequency === "LEGACY FALLBACK"
                        ? "bg-emerald-500/[0.04] dark:bg-[#0f1d15]"
                        : ""
                    }
                  >
                    <td
                      className={`${plexMono.className} px-4 py-2.5 font-semibold text-neutral-900 dark:text-white`}
                    >
                      {s.source}
                    </td>
                    <td className="px-4 py-2.5 text-neutral-600 dark:text-[#9ca3af]">
                      {s.what}
                    </td>
                    <td
                      className={`${plexMono.className} break-all px-4 py-2.5 text-[10.5px] text-neutral-500 dark:text-[#8b929a]`}
                    >
                      {s.endpoint}
                    </td>
                    <td
                      className={`${plexMono.className} whitespace-nowrap px-4 py-2.5 text-right text-[10px] font-medium ${
                        s.frequency === "LEGACY FALLBACK"
                          ? "text-emerald-600 dark:text-[#22c55e]"
                          : "text-neutral-500 dark:text-[#7c848d]"
                      }`}
                    >
                      {s.frequency}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ============ Formulas & Logic ============ */}
        <section className="mt-14">
          <div
            className={`${plexMono.className} text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Formulas and logic
          </div>

          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
            {FORMULAS.map((f) => (
              <article
                key={f.title}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]"
              >
                <h3
                  className={`${plexMono.className} text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-950 dark:text-white`}
                >
                  {f.title}
                </h3>
                <p className="mt-2 text-[11.5px] leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                  {f.desc}
                </p>
                <pre
                  className={`${plexMono.className} mt-3.5 overflow-x-auto rounded-lg border border-neutral-200 bg-white p-3 text-[11px] leading-relaxed text-neutral-800 dark:border-white/[0.08] dark:bg-[#090b0b] dark:text-[#e5e7eb]`}
                >
                  {f.code}
                </pre>
              </article>
            ))}
          </div>
        </section>

        {/* ============ Platforms We Track ============ */}
        <section className="mt-14">
          <div className="flex items-center justify-between gap-2">
            <div
              className={`${plexMono.className} text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
            >
              Coverage
            </div>
            <span
              className={`${plexMono.className} rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[10px] text-neutral-600 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#9ca3af]`}
            >
              {trackedExchanges.length} Exchanges
            </span>
          </div>

          <h2
            className={`${instrumentSerif.className} mt-1 text-[34px] leading-tight text-neutral-950 dark:text-white`}
          >
            Platforms we track
          </h2>

          <div className="mt-4 flex flex-wrap gap-2">
            {trackedExchanges.map((ex) => (
              <Link
                key={ex.name}
                href={`/platforms/${ex.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50/80 px-3 py-1.5 text-[11.5px] font-medium text-neutral-800 transition hover:border-emerald-500/45 dark:border-white/[0.09] dark:bg-[#101314] dark:text-[#e5e7eb] dark:hover:border-[#22c55e]/45"
              >
                <span>{ex.name}</span>
                <span
                  className={`${plexMono.className} inline-flex h-4 w-4 items-center justify-center rounded-full border text-[9.5px] font-bold ${gradeTone(
                    ex.grade
                  )}`}
                >
                  {ex.grade}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}