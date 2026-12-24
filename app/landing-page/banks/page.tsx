"use client";

import React, { useMemo, useState } from "react";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import { Check, Scale, LayoutGrid } from "lucide-react";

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

interface BankDeposit {
  id: string;
  slug: string;
  name: string;
  country: string;
  countryCode: string;
  currency: string;
  domain: string;
  rate: number | null; // null = base rate not published
  product: string;
  note?: string;
}

const BANK_DEPOSITS: BankDeposit[] = [
  {
    id: "enpara-qnb",
    slug: "enpara-qnb",
    name: "Enpara.com (QNB)",
    country: "Türkiye",
    countryCode: "TR",
    currency: "TRY",
    domain: "enpara.com",
    rate: 33.5,
    product: "term deposit · 32 days",
    note: "Entry balance tier. At a total balance of TRY 1.5 million or more, the rate is 38% · from 1,000 TRY",
  },
  {
    id: "psb",
    slug: "psb",
    name: "PSB (Promsvyazbank)",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "psbank.ru",
    rate: 31,
    product: "term deposit · 365 days",
    note: "Only for recipients of state social support on the Russian government's list · from 0.01 RUB · up to 50,000 RUB",
  },
  {
    id: "denizbank",
    slug: "denizbank",
    name: "DenizBank",
    country: "Türkiye",
    countryCode: "TR",
    currency: "TRY",
    domain: "denizbank.com",
    rate: 28.25,
    product: "term deposit",
  },
  {
    id: "monobank",
    slug: "monobank",
    name: "monobank",
    country: "Ukraine",
    countryCode: "UA",
    currency: "UAH",
    domain: "monobank.ua",
    rate: 16,
    product: "term deposit · 12–24 months",
    note: "from 1,000 UAH",
  },
  {
    id: "pumb",
    slug: "pumb",
    name: "PUMB (First Ukrainian International Bank)",
    country: "Ukraine",
    countryCode: "UA",
    currency: "UAH",
    domain: "pumb.ua",
    rate: 14,
    product: "term deposit · 184 days",
    note: "from 500 UAH · up to 25,000,000 UAH",
  },
  {
    id: "oschadbank",
    slug: "oschadbank",
    name: "Oschadbank",
    country: "Ukraine",
    countryCode: "UA",
    currency: "UAH",
    domain: "oschadbank.ua",
    rate: 12,
    product: "term deposit · 12 months",
    note: "from 1,000 UAH",
  },
  {
    id: "otp-bank",
    slug: "otp-bank",
    name: "OTP Bank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "otpbank.ru",
    rate: 11.5,
    product: "savings account",
    note: "up to 3,000,000 RUB",
  },
  {
    id: "sense-bank",
    slug: "sense-bank",
    name: "Sense Bank",
    country: "Ukraine",
    countryCode: "UA",
    currency: "UAH",
    domain: "sensebank.com.ua",
    rate: 11.5,
    product: "term deposit · 3–24 months",
    note: "Rates of 11.50–13.00% depend on the term and conditions · from 1,000 UAH",
  },
  {
    id: "renaissance-bank",
    slug: "renaissance-bank",
    name: "Renaissance Bank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "rencredit.ru",
    rate: 11.45,
    product: "savings account",
    note: "advertises 16.25% — new customers, first three months, with a spending bonus",
  },
  {
    id: "gazprombank",
    slug: "gazprombank",
    name: "Gazprombank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "gazprombank.ru",
    rate: 11.25,
    product: "savings account",
    note: "advertises 16% — first two months for new savers",
  },
  {
    id: "bank-zenit",
    slug: "bank-zenit",
    name: "Bank Zenit",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "zenit.ru",
    rate: 10.5,
    product: "savings account",
    note: "advertises 13.5% — first 100,000 in the first account",
  },
  {
    id: "ukrgasbank",
    slug: "ukrgasbank",
    name: "Ukrgasbank",
    country: "Ukraine",
    countryCode: "UA",
    currency: "UAH",
    domain: "ukrgasbank.com",
    rate: 10.5,
    product: "term deposit · 3–24 months",
    note: "10.50%–12.00% depending on term; interest paid at maturity · from 1,000 UAH",
  },
  {
    id: "credit-europe-bank",
    slug: "credit-europe-bank",
    name: "Credit Europe Bank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "crediteurope.ru",
    rate: 9,
    product: "savings account",
    note: "from 10,000 RUB",
  },
  {
    id: "svoy-bank",
    slug: "svoy-bank",
    name: "Svoy Bank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "svoibank.ru",
    rate: 8,
    product: "savings account",
  },
  {
    id: "alfa-bank",
    slug: "alfa-bank",
    name: "Alfa-Bank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "alfabank.ru",
    rate: 7,
    product: "savings account",
    note: "advertises 16% — minimum-balance offer through 31 January",
  },
  {
    id: "banco-plata",
    slug: "banco-plata",
    name: "Banco Plata",
    country: "Mexico",
    countryCode: "MX",
    currency: "MXN",
    domain: "platacard.mx",
    rate: 7,
    product: "savings account",
    note: "advertises 15% — 7% without a subscription or 9.50% with Plata+",
  },
  {
    id: "ozon-bank",
    slug: "ozon-bank",
    name: "Ozon Bank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "finance.ozon.ru",
    rate: 7,
    product: "savings account",
    note: "advertises 15.1% — first account, up to two months, then 7% base",
  },
  {
    id: "nubank-mexico",
    slug: "nubank-mexico",
    name: "Nubank México",
    country: "Mexico",
    countryCode: "MX",
    currency: "MXN",
    domain: "nu.com.mx",
    rate: 6.55,
    product: "term deposit · 180 days",
    note: "Rate for new placements under the tariff through 30 December 2026 · from 50 MXN",
  },
  {
    id: "sberbank",
    slug: "sberbank",
    name: "Sberbank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "sberbank.ru",
    rate: 6.5,
    product: "savings account",
    note: "advertises 13.5% — 13.5% for two months, then up to 13.5% with bonuses",
  },
  {
    id: "t-bank",
    slug: "t-bank",
    name: "T-Bank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "tbank.ru",
    rate: 6,
    product: "savings account",
  },
  {
    id: "vtb",
    slug: "vtb",
    name: "VTB",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "vtb.ru",
    rate: 6,
    product: "savings account",
    note: "from 1,000 RUB · advertises 16% — 16% for two calendar months",
  },
  {
    id: "blu-bca",
    slug: "blu-bca",
    name: "blu by BCA Digital",
    country: "Indonesia",
    countryCode: "ID",
    currency: "IDR",
    domain: "blubybcadigital.id",
    rate: 5.5,
    product: "term deposit · 6–12 months",
    note: "Above the LPS rate ceiling for the stated period · from 1,000,000,000 IDR",
  },
  {
    id: "macquarie",
    slug: "macquarie",
    name: "Macquarie Bank",
    country: "Australia",
    countryCode: "AU",
    currency: "AUD",
    domain: "macquarie.com.au",
    rate: 5.5,
    product: "savings account",
    note: "up to 250,000 AUD",
  },
  {
    id: "rosselkhozbank",
    slug: "rosselkhozbank",
    name: "Rosselkhozbank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "rshb.ru",
    rate: 5.5,
    product: "savings account",
  },
  {
    id: "everbank",
    slug: "everbank",
    name: "EverBank",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    domain: "everbank.com",
    rate: 4.5,
    product: "term deposit · 24 months",
  },
  {
    id: "starling",
    slug: "starling",
    name: "Starling Bank",
    country: "United Kingdom",
    countryCode: "GB",
    currency: "GBP",
    domain: "starlingbank.com",
    rate: 4.2,
    product: "term deposit · 1 year",
    note: "from 2,000 GBP · up to 1,000,000 GBP",
  },
  {
    id: "bank-dom-rf",
    slug: "bank-dom-rf",
    name: "Bank DOM.RF",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "domrfbank.ru",
    rate: 4,
    product: "savings account",
    note: "advertises 13.5% — opening month and the following month",
  },
  {
    id: "cit-bank",
    slug: "cit-bank",
    name: "CIT Bank",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    domain: "cit.com",
    rate: 4,
    product: "term deposit · 12 months",
    note: "from 1,000 USD",
  },
  {
    id: "quontic",
    slug: "quontic",
    name: "Quontic Bank",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    domain: "quonticbank.com",
    rate: 4,
    product: "savings account",
    note: "from 100 USD",
  },
  {
    id: "bask-bank",
    slug: "bask-bank",
    name: "Bask Bank",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    domain: "baskbank.com",
    rate: 3.9,
    product: "savings account",
    note: "advertises 4.3% — up to six months, account bundle promotion",
  },
  {
    id: "wealthfront",
    slug: "wealthfront",
    name: "Wealthfront",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    domain: "wealthfront.com",
    rate: 3.55,
    product: "savings account",
    note: "advertises 4.05% — investment account, deposits and temporary boost",
  },
  {
    id: "marcus-us",
    slug: "marcus-us",
    name: "Marcus by Goldman Sachs",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    domain: "marcus.com",
    rate: 3.5,
    product: "savings account",
  },
  {
    id: "revolut",
    slug: "revolut",
    name: "Revolut",
    country: "United Kingdom",
    countryCode: "GB",
    currency: "GBP",
    domain: "revolut.com",
    rate: 3.5,
    product: "savings account",
    note: "advertises 4% — with a paid plan",
  },
  {
    id: "santander-uk",
    slug: "santander-uk",
    name: "Santander UK",
    country: "United Kingdom",
    countryCode: "GB",
    currency: "GBP",
    domain: "santander.co.uk",
    rate: 3.5,
    product: "savings account",
    note: "up to 4,000 GBP · advertises 6% — first-year bonus",
  },
  {
    id: "seabank",
    slug: "seabank",
    name: "SeaBank",
    country: "Indonesia",
    countryCode: "ID",
    currency: "IDR",
    domain: "seabank.co.id",
    rate: 3.5,
    product: "savings account",
  },
  {
    id: "marcus-uk",
    slug: "marcus-uk",
    name: "Marcus by Goldman Sachs UK",
    country: "United Kingdom",
    countryCode: "GB",
    currency: "GBP",
    domain: "marcus.co.uk",
    rate: 3.24,
    product: "savings account",
    note: "advertises 3.75% — 0.51% gross bonus for the first 12 months",
  },
  {
    id: "capital-one",
    slug: "capital-one",
    name: "Capital One",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    domain: "capitalone.com",
    rate: 3.2,
    product: "savings account",
  },
  {
    id: "abn-amro",
    slug: "abn-amro",
    name: "ABN AMRO",
    country: "Netherlands",
    countryCode: "NL",
    currency: "EUR",
    domain: "abnamro.nl",
    rate: 3.05,
    product: "term deposit · 10 years",
  },
  {
    id: "bca",
    slug: "bca",
    name: "Bank Central Asia (BCA)",
    country: "Indonesia",
    countryCode: "ID",
    currency: "IDR",
    domain: "bca.co.id",
    rate: 3,
    product: "term deposit · 6–12 months",
    note: "from 8,000,000 IDR",
  },
  {
    id: "bri",
    slug: "bri",
    name: "Bank Rakyat Indonesia (BRI)",
    country: "Indonesia",
    countryCode: "ID",
    currency: "IDR",
    domain: "bri.co.id",
    rate: 3,
    product: "term deposit · 1 / 3 / 6 months",
  },
  {
    id: "happen-bank",
    slug: "happen-bank",
    name: "Happen Bank (formerly LendingClub)",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    domain: "lendingclub.com",
    rate: 3,
    product: "savings account",
  },
  {
    id: "mts-bank",
    slug: "mts-bank",
    name: "MTS Bank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "mtsbank.ru",
    rate: 3,
    product: "savings account",
    note: "up to 5,000,000 RUB · advertises 15.5% — first two months",
  },
  {
    id: "monzo",
    slug: "monzo",
    name: "Monzo",
    country: "United Kingdom",
    countryCode: "GB",
    currency: "GBP",
    domain: "monzo.com",
    rate: 2.85,
    product: "savings account",
  },
  {
    id: "bni",
    slug: "bni",
    name: "Bank Negara Indonesia (BNI)",
    country: "Indonesia",
    countryCode: "ID",
    currency: "IDR",
    domain: "bni.co.id",
    rate: 2.75,
    product: "term deposit · 12 months",
  },
  {
    id: "knab",
    slug: "knab",
    name: "Knab",
    country: "Netherlands",
    countryCode: "NL",
    currency: "EUR",
    domain: "knab.nl",
    rate: 2.5,
    product: "savings account",
  },
  {
    id: "mizuho",
    slug: "mizuho",
    name: "Mizuho みずほ銀行",
    country: "Japan",
    countryCode: "JP",
    currency: "JPY",
    domain: "mizuhobank.co.jp",
    rate: 1.35,
    product: "term deposit · 10 years",
  },
  {
    id: "mufg",
    slug: "mufg",
    name: "MUFG 三菱UFJ銀行",
    country: "Japan",
    countryCode: "JP",
    currency: "JPY",
    domain: "bk.mufg.jp",
    rate: 1.35,
    product: "term deposit · 10 years",
  },
  {
    id: "smbc",
    slug: "smbc",
    name: "SMBC 三井住友銀行",
    country: "Japan",
    countryCode: "JP",
    currency: "JPY",
    domain: "smbc.co.jp",
    rate: 1.35,
    product: "term deposit · 10 years",
  },
  {
    id: "sofi",
    slug: "sofi",
    name: "SoFi",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    domain: "sofi.com",
    rate: 0.8,
    product: "savings account",
    note: "advertises 4.4% — six-month promotion for new customers",
  },
  {
    id: "comdirect",
    slug: "comdirect",
    name: "comdirect",
    country: "Germany",
    countryCode: "DE",
    currency: "EUR",
    domain: "comdirect.de",
    rate: 0.75,
    product: "savings account",
    note: "up to 1,000,000 EUR · advertises 3.75% — new customers for six months",
  },
  {
    id: "ing-deutschland",
    slug: "ing-deutschland",
    name: "ING Deutschland",
    country: "Germany",
    countryCode: "DE",
    currency: "EUR",
    domain: "ing.de",
    rate: 0.75,
    product: "savings account",
    note: "advertises 4% — first 4 months",
  },
  {
    id: "krungthai",
    slug: "krungthai",
    name: "Krungthai Bank",
    country: "Thailand",
    countryCode: "TH",
    currency: "THB",
    domain: "krungthai.com",
    rate: 0.75,
    product: "term deposit · 12 mo",
  },
  {
    id: "taishin",
    slug: "taishin",
    name: "Taishin Bank 台新",
    country: "Taiwan",
    countryCode: "TW",
    currency: "TWD",
    domain: "taishinbank.com.tw",
    rate: 0.725,
    product: "savings account",
    note: "advertises 1.335% — from NT$1M in the account",
  },
  {
    id: "cathay-united",
    slug: "cathay-united",
    name: "Cathay United Bank 國泰世華",
    country: "Taiwan",
    countryCode: "TW",
    currency: "TWD",
    domain: "cathaybk.com.tw",
    rate: 0.695,
    product: "savings account",
  },
  {
    id: "fubon",
    slug: "fubon",
    name: "Fubon Bank 富邦 (台北富邦銀行)",
    country: "Taiwan",
    countryCode: "TW",
    currency: "TWD",
    domain: "fubon.com",
    rate: 0.695,
    product: "savings account",
  },
  {
    id: "au-jibun",
    slug: "au-jibun",
    name: "au Jibun Bank au じぶん銀行",
    country: "Japan",
    countryCode: "JP",
    currency: "JPY",
    domain: "jibunbank.co.jp",
    rate: 0.51,
    product: "savings account",
  },
  {
    id: "sony-bank",
    slug: "sony-bank",
    name: "Sony Bank ソニー銀行",
    country: "Japan",
    countryCode: "JP",
    currency: "JPY",
    domain: "moneykit.net",
    rate: 0.5,
    product: "savings account",
  },
  {
    id: "ttb",
    slug: "ttb",
    name: "TTB (TMBThanachart)",
    country: "Thailand",
    countryCode: "TH",
    currency: "THB",
    domain: "ttbbank.com",
    rate: 0.5,
    product: "savings account",
    note: "advertises 1.5% — first month",
  },
  {
    id: "velobank",
    slug: "velobank",
    name: "VeloBank",
    country: "Poland",
    countryCode: "PL",
    currency: "PLN",
    domain: "velobank.pl",
    rate: 0.5,
    product: "savings account",
    note: "advertises 6% — new funds promotion",
  },
  {
    id: "scb",
    slug: "scb",
    name: "Siam Commercial Bank (SCB)",
    country: "Thailand",
    countryCode: "TH",
    currency: "THB",
    domain: "scb.co.th",
    rate: 0.35,
    product: "savings account",
    note: "from 500 THB",
  },
  {
    id: "ing-espana",
    slug: "ing-espana",
    name: "ING España",
    country: "Spain",
    countryCode: "ES",
    currency: "EUR",
    domain: "ing.es",
    rate: 0.3,
    product: "savings account",
    note: "advertises 1% — with Cuenta NÓMINA",
  },
  {
    id: "n26",
    slug: "n26",
    name: "N26",
    country: "Germany",
    countryCode: "DE",
    currency: "EUR",
    domain: "n26.com",
    rate: 0.25,
    product: "savings account",
    note: "advertises 2.25% — with a paid plan",
  },
  {
    id: "hang-seng",
    slug: "hang-seng",
    name: "Hang Seng Bank",
    country: "Hong Kong",
    countryCode: "HK",
    currency: "HKD",
    domain: "hangseng.com",
    rate: 0.15,
    product: "term deposit · 3 months–5 years",
    note: "from 10,000 HKD",
  },
  {
    id: "ocbc-360",
    slug: "ocbc-360",
    name: "OCBC 360 Account",
    country: "Singapore",
    countryCode: "SG",
    currency: "SGD",
    domain: "ocbc.com",
    rate: 0.05,
    product: "savings account",
    note: "advertises 5.25% — salary, saving, spending, insurance and investment",
  },
  {
    id: "trust-bank",
    slug: "trust-bank",
    name: "Trust Bank",
    country: "Singapore",
    countryCode: "SG",
    currency: "SGD",
    domain: "trustbank.sg",
    rate: 0.05,
    product: "savings account",
    note: "up to 1,200,000 SGD · advertises 2.4% — bonus options",
  },
  {
    id: "za-bank",
    slug: "za-bank",
    name: "ZA Bank",
    country: "Hong Kong",
    countryCode: "HK",
    currency: "HKD",
    domain: "za.group",
    rate: 0.01,
    product: "savings account",
    note: "advertises 5% — for completing app challenges",
  },
  {
    id: "sc-hk",
    slug: "sc-hk",
    name: "Standard Chartered Hong Kong",
    country: "Hong Kong",
    countryCode: "HK",
    currency: "HKD",
    domain: "sc.com",
    rate: 0.001,
    product: "savings account",
  },
  {
    id: "ubank",
    slug: "ubank",
    name: "Ubank (NAB)",
    country: "Australia",
    countryCode: "AU",
    currency: "AUD",
    domain: "ubank.com.au",
    rate: 0,
    product: "savings account",
    note: "up to 1,000,000 AUD · advertises 5.3% — first 4 months",
  },
  {
    id: "ing-australia",
    slug: "ing-australia",
    name: "ING Australia",
    country: "Australia",
    countryCode: "AU",
    currency: "AUD",
    domain: "ing.com.au",
    rate: null,
    product: "Base rate not published",
  },
  {
    id: "mox-bank",
    slug: "mox-bank",
    name: "Mox Bank",
    country: "Hong Kong",
    countryCode: "HK",
    currency: "HKD",
    domain: "mox.com",
    rate: null,
    product: "Base rate not published",
  },
  {
    id: "openbank",
    slug: "openbank",
    name: "Openbank",
    country: "Spain",
    countryCode: "ES",
    currency: "EUR",
    domain: "openbank.es",
    rate: null,
    product: "Base rate not published",
  },
  {
    id: "raiffeisenbank",
    slug: "raiffeisenbank",
    name: "Raiffeisenbank",
    country: "Russia",
    countryCode: "RU",
    currency: "RUB",
    domain: "raiffeisen.ru",
    rate: null,
    product: "Base rate not published",
  },
  {
    id: "uala-mexico",
    slug: "uala-mexico",
    name: "Ualá México",
    country: "Mexico",
    countryCode: "MX",
    currency: "MXN",
    domain: "uala.mx",
    rate: null,
    product: "Base rate not published",
  },
];

const OTHER_COUNTRIES_SUMMARY = [
  { code: "RU", name: "Russia", count: 16 },
  { code: "US", name: "United States", count: 10 },
  { code: "JP", name: "Japan", count: 6 },
  { code: "UA", name: "Ukraine", count: 5 },
  { code: "ID", name: "Indonesia", count: 5 },
  { code: "GB", name: "United Kingdom", count: 4 },
  { code: "DE", name: "Germany", count: 4 },
  { code: "HK", name: "Hong Kong", count: 4 },
  { code: "NL", name: "Netherlands", count: 4 },
  { code: "MY", name: "Malaysia", count: 4 },
  { code: "TW", name: "Taiwan", count: 3 },
  { code: "TH", name: "Thailand", count: 3 },
  { code: "AU", name: "Australia", count: 3 },
  { code: "ES", name: "Spain", count: 3 },
  { code: "MX", name: "Mexico", count: 3 },
  { code: "SG", name: "Singapore", count: 2 },
  { code: "TR", name: "Türkiye", count: 2 },
  { code: "FR", name: "France", count: 2 },
  { code: "PL", name: "Poland", count: 2 },
];

function BankLogo({ bank }: { bank: BankDeposit }) {
  // Stage 0: /BANK_LOGOS/<slug>.png  ->  Stage 1: Google favicon  ->  Stage 2: Monogram
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  const src =
    stage === 0
      ? `/BANK_LOGOS/${bank.slug}.png`
      : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(bank.domain)}&sz=128`;

  if (stage === 2) {
    return (
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 text-[11px] font-semibold text-emerald-700 dark:border-[#22c55e]/30 dark:bg-[#22c55e]/15 dark:text-[#22c55e]">
        {bank.name.slice(0, 1).toUpperCase()}
      </div>
    );
  }

  return (
    <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md border border-neutral-200 bg-white dark:border-white/[0.1] dark:bg-[#090b0b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={bank.name}
        className="h-5 w-5 object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </div>
  );
}

export default function BanksPage() {
  const [selectedCountry, setSelectedCountry] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"tiles" | "compare">("tiles");
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const countries = useMemo(() => {
    const map = new Map<string, number>();
    BANK_DEPOSITS.forEach((b) => map.set(b.country, (map.get(b.country) ?? 0) + 1));
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, []);

  const visibleBanks = useMemo(() => {
    const list =
      selectedCountry === "ALL"
        ? BANK_DEPOSITS
        : BANK_DEPOSITS.filter((b) => b.country === selectedCountry);
    return [...list].sort((a, b) => {
      if (a.rate === null && b.rate === null) return 0;
      if (a.rate === null) return 1;
      if (b.rate === null) return -1;
      return b.rate - a.rate;
    });
  }, [selectedCountry]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev.slice(-3), id]
    );
  };

  const comparedBanks = BANK_DEPOSITS.filter((b) => compareIds.includes(b.id));

  return (
    <main
      className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 sm:px-6 md:pt-12 lg:px-8">
        {/* ============ Header ============ */}
        <section>
          <h1
            className={`${instrumentSerif.className} text-[40px] leading-[1.08] tracking-tight text-neutral-950 dark:text-white sm:text-[48px]`}
          >
            Bank deposits, without the asterisk
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
            {BANK_DEPOSITS.length} banks across {countries.length} countries,
            ranked by their highest base savings or deposit rate. Compare the
            currency and term.
          </p>

          {/* Controls */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              aria-label="Filter by country"
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[12.5px] font-medium text-neutral-900 outline-none focus:border-emerald-500 dark:border-white/[0.1] dark:bg-[#101314] dark:text-white"
            >
              <option value="ALL">All countries ({BANK_DEPOSITS.length})</option>
              {countries.map(([country, count]) => (
                <option key={country} value={country}>
                  {country} ({count})
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 dark:border-white/[0.1] dark:bg-[#101314]">
              <button
                type="button"
                onClick={() => setViewMode("tiles")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[12px] font-medium transition ${
                  viewMode === "tiles"
                    ? "bg-white text-neutral-950 shadow-sm dark:bg-[#1a1f21] dark:text-white"
                    : "text-neutral-600 hover:text-neutral-900 dark:text-[#9ca3af] dark:hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Tiles
              </button>
              <button
                type="button"
                onClick={() => setViewMode("compare")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[12px] font-medium transition ${
                  viewMode === "compare"
                    ? "bg-white text-neutral-950 shadow-sm dark:bg-[#1a1f21] dark:text-white"
                    : "text-neutral-600 hover:text-neutral-900 dark:text-[#9ca3af] dark:hover:text-white"
                }`}
              >
                <Scale className="h-3.5 w-3.5" />
                Compare ({compareIds.length})
              </button>
            </div>
          </div>
        </section>

        {/* ============ Compare Drawer / Table ============ */}
        {viewMode === "compare" && (
          <section className="mt-6 overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50/70 dark:border-white/[0.08] dark:bg-[#101314]">
            {comparedBanks.length === 0 ? (
              <div className="p-8 text-center text-[13.5px] text-neutral-500 dark:text-[#9ca3af]">
                Select up to 4 bank cards in Tiles view to compare their base
                rates, currencies, and terms side by side.
              </div>
            ) : (
              <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
                <thead>
                  <tr
                    className={`${plexMono.className} border-b border-neutral-200 text-[10.5px] uppercase tracking-[0.08em] text-neutral-500 dark:border-white/[0.08] dark:text-[#8b929a]`}
                  >
                    <th className="px-4 py-3">Bank</th>
                    <th className="px-4 py-3">Country</th>
                    <th className="px-4 py-3">Currency</th>
                    <th className="px-4 py-3">Base Rate</th>
                    <th className="px-4 py-3">Product</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200/70 dark:divide-white/[0.06]">
                  {comparedBanks.map((bank) => (
                    <tr key={bank.id}>
                      <td className="px-4 py-3 font-medium text-neutral-950 dark:text-white">
                        {bank.name}
                      </td>
                      <td className="px-4 py-3 text-neutral-600 dark:text-[#9ca3af]">
                        {bank.country}
                      </td>
                      <td className={`${plexMono.className} px-4 py-3`}>
                        {bank.currency}
                      </td>
                      <td
                        className={`${plexMono.className} px-4 py-3 font-semibold text-emerald-600 dark:text-[#22c55e]`}
                      >
                        {bank.rate !== null ? `${bank.rate}%` : "Not published"}
                      </td>
                      <td className="px-4 py-3 text-neutral-600 dark:text-[#9ca3af]">
                        {bank.product}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}

        {/* ============ Tiles Grid ============ */}
        {viewMode === "tiles" && (
          <section className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBanks.map((bank) => {
              const isSelected = compareIds.includes(bank.id);
              return (
                <article
                  key={bank.id}
                  className={`group flex flex-col justify-between rounded-xl border p-4 transition ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-500/[0.04] dark:border-[#22c55e]/60 dark:bg-[#22c55e]/[0.05]"
                      : "border-neutral-200 bg-neutral-50/70 hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#101314]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <BankLogo bank={bank} />
                        <div>
                          <h2 className="text-[13.5px] font-semibold leading-snug text-neutral-950 dark:text-white">
                            {bank.name}
                          </h2>
                          <p className="text-[11px] text-neutral-500 dark:text-[#8b929a]">
                            {bank.country} · {bank.currency}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleCompare(bank.id)}
                        title="Add to compare"
                        className={`inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[10.5px] transition ${
                          isSelected
                            ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#22c55e] dark:bg-[#22c55e] dark:text-[#090b0b]"
                            : "border-neutral-200 text-neutral-500 opacity-75 hover:border-emerald-500/40 hover:opacity-100 dark:border-white/[0.1] dark:text-[#9ca3af]"
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                        {isSelected ? "Added" : "Compare"}
                      </button>
                    </div>

                    <div className="mt-4 flex items-baseline gap-1.5">
                      {bank.rate !== null ? (
                        <>
                          <span
                            className={`${plexMono.className} text-[28px] font-semibold leading-none tracking-tight text-emerald-600 dark:text-[#22c55e]`}
                          >
                            {bank.rate}
                          </span>
                          <span className="text-[13px] font-medium text-neutral-500 dark:text-[#8b929a]">
                            %
                          </span>
                          <span className="ml-1 text-[11.5px] text-neutral-500 dark:text-[#8b929a]">
                            {bank.product}
                          </span>
                        </>
                      ) : (
                        <span className="text-[12.5px] font-medium text-neutral-500 dark:text-[#8b929a]">
                          — Base rate not published
                        </span>
                      )}
                    </div>
                  </div>

                  {bank.note && (
                    <p className="mt-2.5 text-[11px] leading-[1.5] text-neutral-500 dark:text-[#7c848d]">
                      {bank.note}
                    </p>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {/* ============ Banks in Other Countries ============ */}
        <section className="mt-14 border-t border-neutral-200/80 pt-8 dark:border-white/[0.08]">
          <p
            className={`${plexMono.className} text-[10.5px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a]`}
          >
            Banks in other countries
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2.5 text-[12px]">
            {OTHER_COUNTRIES_SUMMARY.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  const match = countries.find(([c]) => c === item.name);
                  setSelectedCountry(match ? item.name : "ALL");
                  setViewMode("tiles");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 text-neutral-600 transition hover:text-emerald-600 dark:text-[#9ca3af] dark:hover:text-[#22c55e]"
              >
                <span
                  className={`${plexMono.className} rounded bg-neutral-200/70 px-1 py-0.5 text-[10px] text-neutral-700 dark:bg-white/[0.08] dark:text-[#d1d5db]`}
                >
                  {item.code}
                </span>
                <span>{item.name}</span>
                <span className={`${plexMono.className} text-neutral-400 dark:text-[#6b7280]`}>
                  {item.count}
                </span>
              </button>
            ))}
          </div>

          <p className="mt-8 max-w-4xl text-[11.5px] leading-[1.6] text-neutral-500 dark:text-[#7c848d]">
            Sources are the banks&apos; official pages. We distinguish base
            rates, product conditions and advertised maxima. The date records
            the last successful check of core terms; unavailable sources and
            partial checks retain the previous date. Older entries remain in the
            comparison, so confirm current terms with the bank before choosing.
          </p>
        </section>
      </div>
    </main>
  );
}