"use client";

import React, { useMemo, useState } from "react";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { ArrowUpRight, ChevronDown, ChevronUp, CreditCard, Scale } from "lucide-react";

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

type CardStatus = "ACTIVE" | "REGION-LIMITED" | "WINDING DOWN";
type CustodyType = "Custodial" | "Self-custodial";

interface CryptoCardItem {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  domain: string;
  custody: CustodyType;
  badgeColor: string;
  baseCashback: string; // e.g. "3%" or "—"
  maxCashback?: string; // e.g. "up to 9%"
  network: string;
  status: CardStatus;
  regions: string[];
  details: {
    whatMaxTakes: string;
    monthlyCap?: string;
    paidIn?: string;
    fxFee?: string;
    cardPlanFees?: string;
    issuance?: string;
    availableIn: string;
    regulation?: string;
    restrictions: string;
    summaryNote: string;
    sources: string;
    verifiedDate: string;
    url: string;
  };
}

const CRYPTO_CARDS: CryptoCardItem[] = [
  // ============ EXCHANGE CARDS (CUSTODIAL) ============
  {
    id: "plutus",
    slug: "plutus",
    name: "Plutus",
    subtitle: "Plutus Card",
    domain: "plutus.it",
    custody: "Custodial",
    badgeColor: "#8b5cf6",
    baseCashback: "3%",
    maxCashback: "up to 9%",
    network: "Visa",
    status: "REGION-LIMITED",
    regions: ["UK", "EEA"],
    details: {
      whatMaxTakes:
        "The plans page lists rewards of 3%, rising to 9% at the highest reward tier. Its monthly prices for Starter, Everyday and Premium are £/€6.99, 9.99 and 19.99. The separate UK price notice gives £1.99 Lite, £9.99 Starter, £19.99 Everyday and £29.99 Premium FX. The current account price is shown at checkout or renewal.",
      monthlyCap:
        "Monthly eligible spend: £100 on UK Lite, £/€250 Starter, £/€500 Everyday, £/€1,000 Premium.",
      paidIn: "Dynamic Reward Points (in-app); reward tiers remain expressed in PLU",
      fxFee:
        "Published fee schedule: 2.5% for non-domestic card payments. Verify the fee for your Premium card.",
      cardPlanFees:
        "UK price notice (monthly): £1.99 Lite, £9.99 Starter, £19.99 Everyday, £29.99 Premium FX. Public pricing display differs; verify the checkout price.",
      issuance: "Virtual free. Physical £/€9.99 on Starter, Everyday and Premium.",
      availableIn: "UK · EEA · Not US / Canada / Asia",
      regulation: "Modulr FS (UK FCA EMI)",
      restrictions:
        "The site uses both Dynamic Reward Points and PLU language. The current rewards page explicitly calls spending rewards in-app points; redemption rules and token/reward conversion must be checked before paying for a plan. The maximum rate still requires a large PLU balance.",
      summaryNote:
        "Advertised 3–9% is now described as Dynamic Reward Points, with PLU-related reward levels and paid plans. Check redemption and conversion terms before treating these points as cash.",
      sources: "plutus.it · premium.plutus.it · financial-ombudsman.org.uk",
      verifiedDate: "Verified 2026-11-03",
      url: "https://plutus.it",
    },
  },
  {
    id: "bitget",
    slug: "bitget",
    name: "Bitget",
    subtitle: "Bitget Card",
    domain: "bitget.com",
    custody: "Custodial",
    badgeColor: "#14b8a6",
    baseCashback: "2%",
    maxCashback: "up to 12%",
    network: "Visa",
    status: "WINDING DOWN",
    regions: ["APAC"],
    details: {
      whatMaxTakes:
        "Your rate is set by your Bitget exchange VIP level, and every tier has a hard monthly cap — non-VIP earns 2% but only up to $5 a month, VIP1–2 earns 4% up to $100, VIP3–4 earns 6% up to $350, and VIP5–7 earns 12% up to $800. Rewards are paid in BGB, Bitget's own token.",
      monthlyCap: "$5/month at non-VIP, rising to $800/month at VIP5–7",
      fxFee: "0.9% conversion + 1% foreign transaction",
      availableIn: "Asia Pacific (existing cardholders only)",
      regulation: "Issuer not disclosed (Visa-powered)",
      restrictions:
        "Bitget Card no longer accepts new applications since 1 August 2026: existing cards keep working but cannot be renewed when they expire, and Bitget sends new applicants to a different product, the Bitget Wallet Card, listed separately on this page.",
      summaryNote:
        "A tier-gated exchange card where the monthly cap matters more than the headline rate. Rewards are in Bitget's own BGB token, and the balance isn't separated from the exchange.",
      sources: "bitget.com",
      verifiedDate: "Verified 2026-12-01",
      url: "https://www.bitget.com/cards",
    },
  },
  {
    id: "bybit",
    slug: "bybit",
    name: "Bybit",
    subtitle: "Bybit Card",
    domain: "bybit.com",
    custody: "Custodial",
    badgeColor: "#eab308",
    baseCashback: "2%",
    maxCashback: "up to 10%",
    network: "Mastercard or Visa",
    status: "REGION-LIMITED",
    regions: ["EEA", "APAC", "LATAM"],
    details: {
      whatMaxTakes:
        "Base tier earns 2% cashback in points redeemable for crypto/rewards. Higher tiers up to 10% require Bybit VIP status and higher monthly spending thresholds.",
      monthlyCap: "Tier-dependent monthly point caps",
      fxFee: "0.5% FX fee + 0.9% crypto conversion fee",
      availableIn: "EEA, UK, select APAC & LATAM markets (Not US)",
      regulation: "Moorwand / local card issuers",
      restrictions:
        "Not available to US residents. Higher cashback rates require maintaining exchange VIP balances.",
      summaryNote:
        "Accessible exchange card with a solid 2% base rate in supported regions, though conversion fees eat into rewards on non-fiat spends.",
      sources: "bybit.com",
      verifiedDate: "Verified 2026-11-15",
      url: "https://www.bybit.com/fiat/cards",
    },
  },
  {
    id: "okx",
    slug: "okx",
    name: "OKX",
    subtitle: "OKX Card",
    domain: "okx.com",
    custody: "Custodial",
    badgeColor: "#111827",
    baseCashback: "2%",
    maxCashback: "up to 10%",
    network: "Mastercard (EEA)",
    status: "REGION-LIMITED",
    regions: ["EEA"],
    details: {
      whatMaxTakes:
        "Standard eligible spend earns a base rate; higher tiers require OKX VIP status or promotional volume.",
      availableIn: "EEA only",
      restrictions: "Subject to regional KYC and exchange eligibility.",
      summaryNote:
        "Exchange-issued Mastercard tied directly to your OKX funding account.",
      sources: "okx.com",
      verifiedDate: "Verified 2026-11-10",
      url: "https://www.okx.com",
    },
  },
  {
    id: "fold",
    slug: "fold",
    name: "Fold",
    subtitle: "Fold Card",
    domain: "foldapp.com",
    custody: "Custodial",
    badgeColor: "#f59e0b",
    baseCashback: "1.5%",
    maxCashback: "up to 5%",
    network: "Visa",
    status: "REGION-LIMITED",
    regions: ["US"],
    details: {
      whatMaxTakes:
        "Flat BTC-back base rate on eligible purchases; Fold+ paid annual membership unlocks higher spin/boosted rates.",
      paidIn: "BTC (sats)",
      availableIn: "United States only",
      restrictions: "Rewards paid in Bitcoin; boosted tiers require Fold+ subscription.",
      summaryNote:
        "US-focused Bitcoin rewards debit card without needing to stake a proprietary exchange token.",
      sources: "foldapp.com",
      verifiedDate: "Verified 2026-11-08",
      url: "https://foldapp.com",
    },
  },
  {
    id: "uphold",
    slug: "uphold",
    name: "Uphold",
    subtitle: "Uphold Debit Card",
    domain: "uphold.com",
    custody: "Custodial",
    badgeColor: "#22c55e",
    baseCashback: "1%",
    maxCashback: "up to 4%",
    network: "Visa (US) / Mastercard",
    status: "REGION-LIMITED",
    regions: ["US", "UK"],
    details: {
      whatMaxTakes:
        "1% base cashback on eligible fiat/crypto spends; higher promotional rates apply to specific campaigns or XRP-back promos.",
      availableIn: "United States & United Kingdom",
      restrictions: "Check spread/conversion costs when funding directly from crypto assets.",
      summaryNote:
        "Simple multi-asset debit card with direct XRP-back options in supported markets.",
      sources: "uphold.com",
      verifiedDate: "Verified 2026-11-12",
      url: "https://uphold.com",
    },
  },
  {
    id: "coinzoom",
    slug: "coinzoom",
    name: "CoinZoom",
    subtitle: "ZoomCard",
    domain: "coinzoom.com",
    custody: "Custodial",
    badgeColor: "#3b82f6",
    baseCashback: "0.5%",
    maxCashback: "up to 5%",
    network: "Visa",
    status: "REGION-LIMITED",
    regions: ["US", "Global"],
    details: {
      whatMaxTakes:
        "0.5% base rate; up to 5% requires holding/staking significant amounts of ZOOM tokens.",
      availableIn: "Select global jurisdictions",
      restrictions: "Token lock/tier requirements apply above the base rate.",
      summaryNote:
        "Low no-stake entry rate with steep ZOOM token requirements for the headline 5%.",
      sources: "coinzoom.com",
      verifiedDate: "Verified 2026-10-28",
      url: "https://www.coinzoom.com",
    },
  },
  {
    id: "nexo",
    slug: "nexo",
    name: "Nexo",
    subtitle: "Nexo Card",
    domain: "nexo.com",
    custody: "Custodial",
    badgeColor: "#2563eb",
    baseCashback: "0.5%",
    maxCashback: "up to 2%",
    network: "Mastercard",
    status: "REGION-LIMITED",
    regions: ["EEA", "UK"],
    details: {
      whatMaxTakes:
        "0.5% base in BTC or NEXO tokens; up to 2% in NEXO requires Platinum loyalty tier (10%+ portfolio in NEXO).",
      availableIn: "EEA & UK",
      restrictions: "Credit mode uses crypto collateral; debit mode spends idle balances.",
      summaryNote:
        "Dual-mode card (Debit/Credit) best for users already holding assets inside Nexo.",
      sources: "nexo.com",
      verifiedDate: "Verified 2026-11-20",
      url: "https://nexo.com/nexo-card",
    },
  },
  {
    id: "wirex",
    slug: "wirex",
    name: "Wirex",
    subtitle: "Wirex One Card",
    domain: "wirexapp.com",
    custody: "Custodial",
    badgeColor: "#7c3aed",
    baseCashback: "0.5%",
    maxCashback: "up to 8%",
    network: "Visa / Mastercard",
    status: "REGION-LIMITED",
    regions: ["UK", "EEA", "APAC"],
    details: {
      whatMaxTakes:
        "0.5% Cryptoback on the free standard tier; up to 8% requires paid monthly plans and locking WXT tokens.",
      paidIn: "WXT",
      availableIn: "UK, EEA, APAC (select countries)",
      restrictions: "Rewards paid in WXT token.",
      summaryNote:
        "Wide multi-currency support, but headline 8% requires both subscription and WXT lockups.",
      sources: "wirexapp.com",
      verifiedDate: "Verified 2026-11-04",
      url: "https://wirexapp.com",
    },
  },
  {
    id: "crypto-com",
    slug: "crypto-com",
    name: "Crypto.com",
    subtitle: "Crypto.com Card",
    domain: "crypto.com",
    custody: "Custodial",
    badgeColor: "#1d4ed8",
    baseCashback: "0%",
    maxCashback: "up to 6.5%",
    network: "Visa / Mastercard",
    status: "ACTIVE",
    regions: ["US", "UK", "EEA", "APAC", "Global"],
    details: {
      whatMaxTakes:
        "Free Midnight Blue card pays 0%. All cashback tiers require locking/staking CRO for 180 days (or paying annual Level Up plans).",
      paidIn: "CRO",
      availableIn: "US, UK, EEA, Singapore, Canada, Australia, Brazil",
      restrictions: "Rewards require CRO lockup; monthly caps apply on Ruby/Jade/Indigo tiers.",
      summaryNote:
        "One of the most widely available crypto cards, but zero base cashback without locking CRO.",
      sources: "crypto.com",
      verifiedDate: "Verified 2026-11-22",
      url: "https://crypto.com/cards",
    },
  },
  {
    id: "kraken",
    slug: "kraken",
    name: "Kraken",
    subtitle: "Krak Card",
    domain: "kraken.com",
    custody: "Custodial",
    badgeColor: "#6366f1",
    baseCashback: "0%",
    maxCashback: "up to 2%",
    network: "Mastercard",
    status: "REGION-LIMITED",
    regions: ["EEA", "UK"],
    details: {
      whatMaxTakes:
        "Standard tier earns 0% base; boosted rates depend on promotional programs.",
      availableIn: "UK & EEA (select markets)",
      restrictions: "Regional rollout applies.",
      summaryNote:
        "Direct spending from Kraken balances with minimal friction for existing Kraken users.",
      sources: "kraken.com",
      verifiedDate: "Verified 2026-11-18",
      url: "https://www.kraken.com",
    },
  },
  {
    id: "redotpay",
    slug: "redotpay",
    name: "RedotPay",
    subtitle: "RedotPay Card",
    domain: "redotpay.com",
    custody: "Custodial",
    badgeColor: "#ef4444",
    baseCashback: "0%",
    maxCashback: "up to 3%",
    network: "Visa",
    status: "ACTIVE",
    regions: ["Global", "APAC", "LATAM"],
    details: {
      whatMaxTakes:
        "Virtual/physical cards carry no ongoing base cashback; promotional campaigns offer limited rebates.",
      fxFee: "1.2% FX fee for non-default currency",
      availableIn: "Global (excluding sanctioned & restricted jurisdictions)",
      restrictions: "One-time issuance fee applies ($10 virtual / $100 physical typical).",
      summaryNote:
        "Popular global stablecoin card for spending USDT/USDC virtually or physically, not a cashback play.",
      sources: "redotpay.com",
      verifiedDate: "Verified 2026-11-29",
      url: "https://www.redotpay.com",
    },
  },
  {
    id: "coinbase",
    slug: "coinbase",
    name: "Coinbase",
    subtitle: "Coinbase Card",
    domain: "coinbase.com",
    custody: "Custodial",
    badgeColor: "#2563eb",
    baseCashback: "—",
    network: "Visa (debit)",
    status: "REGION-LIMITED",
    regions: ["US", "UK", "EEA"],
    details: {
      whatMaxTakes:
        "Rotating crypto rewards vary by campaign; no fixed guaranteed base cashback rate.",
      availableIn: "United States, UK, EEA",
      restrictions: "Conversion fees apply when spending non-USDC crypto.",
      summaryNote:
        "Convenient spend-from-USDC debit card inside the Coinbase ecosystem.",
      sources: "coinbase.com",
      verifiedDate: "Verified 2026-11-05",
      url: "https://www.coinbase.com/card",
    },
  },
  {
    id: "kucoin",
    slug: "kucoin",
    name: "KuCoin",
    subtitle: "KuCard (KuCoin EU)",
    domain: "kucoin.com",
    custody: "Custodial",
    badgeColor: "#10b981",
    baseCashback: "—",
    network: "Visa",
    status: "REGION-LIMITED",
    regions: ["EEA"],
    details: {
      whatMaxTakes: "Cashback promotions rotate periodically in KCS or partner tokens.",
      availableIn: "EEA only",
      restrictions: "Strict regional eligibility.",
      summaryNote:
        "EEA Visa debit card tied directly to KuCoin Funding Account balances.",
      sources: "kucoin.com",
      verifiedDate: "Verified 2026-11-01",
      url: "https://www.kucoin.com/kucard",
    },
  },

  // ============ SELF-CUSTODIAL CARDS ============
  {
    id: "ether-fi",
    slug: "ether-fi",
    name: "ether.fi",
    subtitle: "ether.fi Cash",
    domain: "ether.fi",
    custody: "Self-custodial",
    badgeColor: "#6366f1",
    baseCashback: "3%",
    maxCashback: "up to 4%",
    network: "Visa",
    status: "REGION-LIMITED",
    regions: ["Global", "US", "EEA"],
    details: {
      whatMaxTakes:
        "3% base cashback on eligible spends in Cash mode; higher tier members can earn up to 4%.",
      paidIn: "SCR / crypto cashback",
      availableIn: "Select global jurisdictions",
      restrictions: "Self-custodial vault backed by on-chain liquid restaking/stablecoins.",
      summaryNote:
        "One of the highest no-stake base cashback rates among self-custodial crypto cards.",
      sources: "ether.fi",
      verifiedDate: "Verified 2026-12-02",
      url: "https://www.ether.fi/cash",
    },
  },
  {
    id: "bitget-wallet",
    slug: "bitget-wallet",
    name: "Bitget Wallet",
    subtitle: "Bitget Wallet Card",
    domain: "web3.bitget.com",
    custody: "Self-custodial",
    badgeColor: "#06b6d4",
    baseCashback: "2%",
    maxCashback: "up to 3%",
    network: "Visa / Mastercard",
    status: "ACTIVE",
    regions: ["Global", "APAC", "LATAM"],
    details: {
      whatMaxTakes:
        "Self-custodial stablecoin card replacing the legacy Bitget Card for new applicants.",
      availableIn: "Global (select markets)",
      restrictions: "Requires supported KYC and on-chain funding.",
      summaryNote:
        "Direct replacement product for new users looking to spend from Bitget Wallet.",
      sources: "web3.bitget.com",
      verifiedDate: "Verified 2026-12-01",
      url: "https://web3.bitget.com",
    },
  },
  {
    id: "metamask",
    slug: "metamask",
    name: "MetaMask",
    subtitle: "MetaMask Card",
    domain: "metamask.io",
    custody: "Self-custodial",
    badgeColor: "#f97316",
    baseCashback: "1%",
    maxCashback: "up to 1%",
    network: "Mastercard",
    status: "ACTIVE",
    regions: ["EEA", "UK", "US", "LATAM"],
    details: {
      whatMaxTakes:
        "Flat 1% cashback on eligible purchases paid directly back to your wallet.",
      availableIn: "EEA, UK, select US states & LATAM",
      restrictions: "Spends directly from supported self-custodial networks (e.g., Linea).",
      summaryNote:
        "True self-custodial spending directly from MetaMask without pre-loading a custodial exchange.",
      sources: "metamask.io",
      verifiedDate: "Verified 2026-11-26",
      url: "https://metamask.io/card",
    },
  },
  {
    id: "tangem",
    slug: "tangem",
    name: "Tangem",
    subtitle: "Tangem Pay",
    domain: "tangem.com",
    custody: "Self-custodial",
    badgeColor: "#14b8a6",
    baseCashback: "1%",
    maxCashback: "up to 2%",
    network: "Visa (virtual)",
    status: "ACTIVE",
    regions: ["Global", "EEA", "UK"],
    details: {
      whatMaxTakes:
        "Virtual Visa card paired directly with your Tangem hardware wallet.",
      availableIn: "Select global jurisdictions",
      restrictions: "Requires a Tangem hardware wallet device.",
      summaryNote:
        "Self-custodial card integration built for hardware-wallet-first users.",
      sources: "tangem.com",
      verifiedDate: "Verified 2026-11-19",
      url: "https://tangem.com",
    },
  },
  {
    id: "gnosis-pay",
    slug: "gnosis-pay",
    name: "Gnosis Pay",
    subtitle: "Gnosis Card",
    domain: "gnosispay.com",
    custody: "Self-custodial",
    badgeColor: "#334155",
    baseCashback: "—",
    network: "Visa",
    status: "WINDING DOWN",
    regions: ["EEA", "UK"],
    details: {
      whatMaxTakes: "GNO holding rewards programs have been phased down/updated.",
      availableIn: "EEA & UK (check current program status)",
      restrictions: "Built on Safe smart accounts on Gnosis Chain.",
      summaryNote:
        "Verify current card issuance and reward terms before funding.",
      sources: "gnosispay.com",
      verifiedDate: "Verified 2026-11-24",
      url: "https://gnosispay.com",
    },
  },
  {
    id: "holyheld",
    slug: "holyheld",
    name: "Holyheld",
    subtitle: "Holyheld Card",
    domain: "holyheld.com",
    custody: "Self-custodial",
    badgeColor: "#6366f1",
    baseCashback: "—",
    network: "Mastercard",
    status: "ACTIVE",
    regions: ["EEA"],
    details: {
      whatMaxTakes:
        "On-chain debit card with no mandatory token lock; optional cashback perks vary.",
      availableIn: "EEA",
      restrictions: "Supports major L2s and Ethereum mainnet.",
      summaryNote:
        "Non-custodial European Mastercard designed for direct DeFi wallet spending.",
      sources: "holyheld.com",
      verifiedDate: "Verified 2026-11-14",
      url: "https://holyheld.com",
    },
  },
];

const STATUS_STYLES: Record<CardStatus, string> = {
  ACTIVE:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-600 dark:border-[#22c55e]/35 dark:bg-[#22c55e]/10 dark:text-[#22c55e]",
  "REGION-LIMITED":
    "border-amber-500/35 bg-amber-500/10 text-amber-600 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-300",
  "WINDING DOWN":
    "border-rose-500/35 bg-rose-500/10 text-rose-600 dark:border-rose-400/35 dark:bg-rose-400/10 dark:text-rose-300",
};

function CardLogo({ card }: { card: CryptoCardItem }) {
  // Stage 0: /CARD_LOGOS/<slug>.png -> Stage 1: Google favicon -> Stage 2: Colored initial badge
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  const src =
    stage === 0
      ? `/CARD_LOGOS/${card.slug}.png`
      : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(card.domain)}&sz=128`;

  if (stage === 2) {
    return (
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold text-white"
        style={{ backgroundColor: card.badgeColor }}
      >
        {card.name.slice(0, 1).toUpperCase()}
      </div>
    );
  }

  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-white/[0.1] dark:bg-[#1a1d1f]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={card.name}
        className="h-5 w-5 object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </div>
  );
}

function CardAccordionList({
  items,
  expandedId,
  setExpandedId,
}: {
  items: CryptoCardItem[];
  expandedId: string | null;
  setExpandedId: (id: string | null) => void;
}) {
  return (
    <div className="space-y-2.5">
      {items.map((card) => {
        const isOpen = expandedId === card.id;
        return (
          <div
            key={card.id}
            className={`overflow-hidden rounded-xl border transition-colors ${
              isOpen
                ? "border-emerald-600/50 bg-neutral-50 dark:border-[#22c55e]/50 dark:bg-[#101314]"
                : "border-neutral-200 bg-neutral-50/70 hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-white/[0.16]"
            }`}
          >
            {/* Row Header */}
            <button
              type="button"
              onClick={() => setExpandedId(isOpen ? null : card.id)}
              aria-expanded={isOpen}
              className="grid w-full grid-cols-12 items-center gap-3 px-4 py-3.5 text-left"
            >
              {/* Brand */}
              <div className="col-span-6 flex items-center gap-3 sm:col-span-4">
                <CardLogo card={card} />
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-semibold text-neutral-950 dark:text-white">
                    {card.name}
                  </div>
                  <div className="truncate text-[11px] text-neutral-500 dark:text-[#8b929a]">
                    {card.subtitle}
                  </div>
                </div>
              </div>

              {/* Base Cashback */}
              <div className="col-span-3 text-right sm:col-span-2">
                <div
                  className={`${plexMono.className} text-[14px] font-semibold ${
                    card.baseCashback === "—"
                      ? "text-neutral-400 dark:text-[#6b7280]"
                      : "text-emerald-600 dark:text-[#22c55e]"
                  }`}
                >
                  {card.baseCashback}
                </div>
                <div
                  className={`${plexMono.className} text-[9px] uppercase tracking-[0.06em] text-neutral-500 dark:text-[#7c848d]`}
                >
                  BASE CASHBACK
                </div>
              </div>

              {/* Max Cashback */}
              <div className="hidden text-center sm:col-span-2 sm:block">
                <span className="text-[11.5px] text-neutral-500 dark:text-[#9ca3af]">
                  {card.maxCashback ?? ""}
                </span>
              </div>

              {/* Network */}
              <div className="hidden truncate text-center text-[11.5px] text-neutral-500 dark:text-[#9ca3af] md:col-span-2 md:block">
                {card.network}
              </div>

              {/* Status + Chevron */}
              <div className="col-span-3 flex items-center justify-end gap-2 sm:col-span-2">
                <span
                  className={`${plexMono.className} hidden rounded border px-1.5 py-0.5 text-[9.5px] font-medium tracking-[0.04em] sm:inline-block ${STATUS_STYLES[card.status]}`}
                >
                  {card.status}
                </span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-emerald-600 dark:text-[#22c55e]" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-neutral-400 dark:text-[#6b7280]" />
                )}
              </div>
            </button>

            {/* Smooth Slide-Down Panel */}
            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-neutral-200 px-4 pb-5 pt-4 dark:border-white/[0.08] sm:px-6">
                  {/* Custody Pill */}
                  <div className="mb-4">
                    <span
                      className={`${plexMono.className} inline-flex rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10.5px] font-medium text-emerald-600 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/10 dark:text-[#22c55e]`}
                    >
                      {card.custody}
                    </span>
                  </div>

                  {/* Feature / Terms Table */}
                  <div className="overflow-hidden rounded-lg border border-neutral-200 dark:border-white/[0.08]">
                    <div
                      className={`${plexMono.className} grid grid-cols-12 border-b border-neutral-200 bg-neutral-100/70 px-4 py-2.5 text-[10.5px] uppercase tracking-[0.06em] text-neutral-500 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-[#8b929a]`}
                    >
                      <div className="col-span-4 sm:col-span-3">Feature</div>
                      <div className="col-span-8 sm:col-span-9">Terms</div>
                    </div>

                    {/* Cashback Section */}
                    <div className="border-b border-neutral-200 bg-emerald-500/[0.04] px-4 py-1.5 text-[11px] font-semibold text-emerald-700 dark:border-white/[0.06] dark:bg-[#22c55e]/[0.05] dark:text-[#22c55e]">
                      Cashback
                    </div>
                    <DetailRow label="Base cashback" value={card.baseCashback} mono highlight />
                    {card.maxCashback && (
                      <DetailRow label="Maximum cashback" value={card.maxCashback} mono highlight />
                    )}
                    <DetailRow label="What the max takes" value={card.details.whatMaxTakes} />
                    {card.details.monthlyCap && (
                      <DetailRow label="Monthly cap" value={card.details.monthlyCap} />
                    )}
                    {card.details.paidIn && (
                      <DetailRow label="Paid in" value={card.details.paidIn} />
                    )}

                    {/* Fees Section */}
                    {(card.details.fxFee || card.details.cardPlanFees || card.details.issuance) && (
                      <>
                        <div className="border-y border-neutral-200 bg-emerald-500/[0.04] px-4 py-1.5 text-[11px] font-semibold text-emerald-700 dark:border-white/[0.06] dark:bg-[#22c55e]/[0.05] dark:text-[#22c55e]">
                          Fees
                        </div>
                        {card.details.fxFee && (
                          <DetailRow label="FX fee" value={card.details.fxFee} />
                        )}
                        {card.details.cardPlanFees && (
                          <DetailRow label="Card plan fees" value={card.details.cardPlanFees} />
                        )}
                        {card.details.issuance && (
                          <DetailRow label="Issuance" value={card.details.issuance} />
                        )}
                      </>
                    )}

                    {/* Availability and Restrictions Section */}
                    <div className="border-y border-neutral-200 bg-emerald-500/[0.04] px-4 py-1.5 text-[11px] font-semibold text-emerald-700 dark:border-white/[0.06] dark:bg-[#22c55e]/[0.05] dark:text-[#22c55e]">
                      Availability and restrictions
                    </div>
                    <DetailRow label="Available in" value={card.details.availableIn} />
                    <DetailRow label="Payment network" value={card.network} />
                    {card.details.regulation && (
                      <DetailRow label="Regulation" value={card.details.regulation} />
                    )}
                    <DetailRow label="Restrictions" value={card.details.restrictions} isLast />
                  </div>

                  {/* Summary Note */}
                  <p className="mt-4 text-[12px] italic leading-relaxed text-neutral-600 dark:text-[#9ca3af]">
                    {card.details.summaryNote}
                  </p>

                  {/* CTA Button */}
                  <div className="mt-4">
                    <a
                      href={card.details.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-emerald-500 dark:bg-[#22c55e] dark:text-[#090b0b] dark:hover:bg-[#4ade80]"
                    >
                      Get the card
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  {/* Footer Meta */}
                  <div
                    className={`${plexMono.className} mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200/80 pt-3 text-[10.5px] text-neutral-500 dark:border-white/[0.06] dark:text-[#7c848d]`}
                  >
                    <span>SOURCE · {card.details.sources}</span>
                    <span>{card.details.verifiedDate}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
  highlight = false,
  isLast = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
  isLast?: boolean;
}) {
  return (
    <div
      className={`grid grid-cols-12 gap-3 px-4 py-2.5 text-[12px] leading-relaxed ${
        isLast ? "" : "border-b border-neutral-200/70 dark:border-white/[0.05]"
      }`}
    >
      <div className="col-span-4 text-neutral-500 dark:text-[#8b929a] sm:col-span-3">
        {label}
      </div>
      <div
        className={`col-span-8 sm:col-span-9 ${mono ? plexMono.className : ""} ${
          highlight
            ? "font-semibold text-emerald-600 dark:text-[#22c55e]"
            : "text-neutral-800 dark:text-[#e5e7eb]"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

export default function CryptoCardsPage() {
  const [viewMode, setViewMode] = useState<"cards" | "compare">("cards");
  const [regionFilter, setRegionFilter] = useState<string>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const allRegions = useMemo(() => {
    const set = new Set<string>();
    CRYPTO_CARDS.forEach((c) => c.regions.forEach((r) => set.add(r)));
    return Array.from(set).sort();
  }, []);

  const filteredCards = useMemo(() => {
    if (regionFilter === "ALL") return CRYPTO_CARDS;
    return CRYPTO_CARDS.filter((c) => c.regions.includes(regionFilter));
  }, [regionFilter]);

  const exchangeCards = filteredCards.filter((c) => c.custody === "Custodial");
  const selfCustodialCards = filteredCards.filter((c) => c.custody === "Self-custodial");

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-8 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Hero ============ */}
        <section className="max-w-2xl">
          <div
            className={`${plexMono.className} inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
            <span>Crypto Cards · Honest Cashback</span>
          </div>

          <h1
            className={`${instrumentSerif.className} mt-3 text-[44px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
          >
            Spend your crypto
            <br />
            <span className="italic text-emerald-600 dark:text-[#22c55e]">
              without the fine-print trap.
            </span>
          </h1>

          <p className="mt-4 text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            Almost every card headlines an &ldquo;up to X%&rdquo; that needs
            staking a token, a VIP tier, or a paid subscription. We put the real
            no-stake base rate first — and show the ceiling only next to what it
            actually costs you.
          </p>

          {/* Controls */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 dark:border-white/[0.1] dark:bg-[#101314]">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium transition ${
                  viewMode === "cards"
                    ? "bg-white text-neutral-950 shadow-sm dark:bg-[#1a1f21] dark:text-white"
                    : "text-neutral-600 hover:text-neutral-900 dark:text-[#9ca3af] dark:hover:text-white"
                }`}
              >
                <CreditCard className="h-3.5 w-3.5" />
                Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode("compare")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium transition ${
                  viewMode === "compare"
                    ? "bg-white text-neutral-950 shadow-sm dark:bg-[#1a1f21] dark:text-white"
                    : "text-neutral-600 hover:text-neutral-900 dark:text-[#9ca3af] dark:hover:text-white"
                }`}
              >
                <Scale className="h-3.5 w-3.5" />
                Compare
              </button>
            </div>

            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              aria-label="Filter by region"
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[12px] font-medium text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#101314] dark:text-white"
            >
              <option value="ALL">All regions</option>
              {allRegions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <span
              className={`${plexMono.className} text-[11.5px] text-neutral-500 dark:text-[#8b929a]`}
            >
              {filteredCards.length} of {CRYPTO_CARDS.length} cards
            </span>
          </div>
        </section>

        {/* ============ COMPARE TABLE VIEW ============ */}
        {viewMode === "compare" ? (
          <section className="mt-10 overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-white/[0.08] dark:bg-[#101314]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
                <thead>
                  <tr
                    className={`${plexMono.className} border-b border-neutral-200 text-[10.5px] uppercase tracking-[0.08em] text-neutral-500 dark:border-white/[0.08] dark:text-[#8b929a]`}
                  >
                    <th className="px-4 py-3">Card</th>
                    <th className="px-4 py-3">Custody</th>
                    <th className="px-4 py-3">Base Rate</th>
                    <th className="px-4 py-3">Max Rate</th>
                    <th className="px-4 py-3">Network</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200/70 dark:divide-white/[0.06]">
                  {filteredCards.map((card) => (
                    <tr
                      key={card.id}
                      className="transition hover:bg-neutral-50 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <CardLogo card={card} />
                          <div>
                            <div className="font-semibold text-neutral-950 dark:text-white">
                              {card.name}
                            </div>
                            <div className="text-[11px] text-neutral-500 dark:text-[#8b929a]">
                              {card.subtitle}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-neutral-600 dark:text-[#9ca3af]">
                        {card.custody}
                      </td>
                      <td
                        className={`${plexMono.className} px-4 py-3 font-semibold text-emerald-600 dark:text-[#22c55e]`}
                      >
                        {card.baseCashback}
                      </td>
                      <td className="px-4 py-3 text-neutral-600 dark:text-[#9ca3af]">
                        {card.maxCashback ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-neutral-600 dark:text-[#9ca3af]">
                        {card.network}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`${plexMono.className} rounded border px-1.5 py-0.5 text-[9.5px] font-medium ${STATUS_STYLES[card.status]}`}
                        >
                          {card.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          /* ============ CARDS ACCORDION VIEW ============ */
          <div className="mt-10 space-y-12">
            {/* Exchange Cards */}
            <section>
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <p
                    className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
                  >
                    Custodial · Exchange-issued
                  </p>
                  <h2
                    className={`${instrumentSerif.className} mt-1 text-[32px] leading-tight text-neutral-950 dark:text-white`}
                  >
                    Exchange cards
                  </h2>
                </div>
                <span
                  className={`${plexMono.className} rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] text-neutral-600 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#9ca3af]`}
                >
                  {exchangeCards.length}
                </span>
              </div>

              <CardAccordionList
                items={exchangeCards}
                expandedId={expandedId}
                setExpandedId={setExpandedId}
              />
            </section>

            {/* Self-custodial Cards */}
            <section>
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <p
                    className={`${plexMono.className} text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
                  >
                    Self-custodial · Spend from your wallet
                  </p>
                  <h2
                    className={`${instrumentSerif.className} mt-1 text-[32px] leading-tight text-neutral-950 dark:text-white`}
                  >
                    Self-custodial cards
                  </h2>
                </div>
                <span
                  className={`${plexMono.className} rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] text-neutral-600 dark:border-white/[0.1] dark:bg-[#101314] dark:text-[#9ca3af]`}
                >
                  {selfCustodialCards.length}
                </span>
              </div>

              <CardAccordionList
                items={selfCustodialCards}
                expandedId={expandedId}
                setExpandedId={setExpandedId}
              />
            </section>
          </div>
        )}
      </div>
    </main>
  );
}