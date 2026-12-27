"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import { Moon, Sun } from "lucide-react";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

type ActivityType = "deposit" | "reward" | "withdraw";

type ActivityItem = {
  id: number;
  username: string;
  code: string;
  type: ActivityType;
  amount: number;
};

const ACTIVITY_COUNTRIES = [
  "us", "gb", "ae", "ch", "de", "fr", "sa", "jp",
  "ca", "au", "sg", "nl", "it", "es", "kr", "ie",
  "se", "no", "lu", "nz", "br", "in", "za",
];

// Round-thousand amounts from 1,000 to 1,000,000 XRP — sampled without
// replacement so no figure repeats within a generated set.
const THOUSAND_AMOUNTS = Array.from({ length: 1000 }, (_, i) => (i + 1) * 1_000);

const US_USERNAMES = [
  "Jake", "Tyler", "Brandon", "Austin", "Dylan",
  "Kyle", "Travis", "Cody", "Blake", "Zach",
  "Mason", "Logan", "Caleb", "Hunter", "Carter",
  "Wyatt", "Jayden", "Grayson", "Luke", "Owen",
  "Ethan", "Noah", "Liam", "Chase", "Ryan",
  "Nathan", "Sean", "Adam", "Eric", "Jordan",
];

const REAL_USERNAMES = [
  "Marcus", "David", "Sarah", "Kyle", "Elena",
  "Jamal", "Priya", "Lucas", "Hannah", "Omar",
  "Trent", "Chloe", "Nina", "Derek", "Sofia",
  "Ryan", "Maya", "Carlos", "Emily", "Tobi",
  "Jason", "Rachel", "Kevin", "Amara", "Daniel",
  "Lauren", "Andre", "Fiona", "Ben", "Zara",
  "Matt", "Olivia", "Tariq", "Grace", "Noah",
  "Tessa", "Victor", "Isabella", "Ethan", "Chidi",
  "Adam", "Megan", "Pablo", "Jade", "Liam",
  "Samantha", "Eric", "Nadia", "Greg", "Claire",
];

function shuffled<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ACTIVITY_VERB: Record<ActivityType, string> = {
  deposit: "deposited",
  reward: "earned",
  withdraw: "withdrew",
};

const AMOUNT_COLOR = "text-emerald-600 dark:text-[#22c55e]";

function genActivityItems(count: number): ActivityItem[] {
  // Balanced mix: equal deposits, rewards and withdrawals, shuffled
  const perType = Math.floor(count / 3);
  const types: ActivityType[] = shuffled([
    ...Array<ActivityType>(perType).fill("deposit"),
    ...Array<ActivityType>(perType).fill("reward"),
    ...Array<ActivityType>(perType).fill("withdraw"),
  ]);
  // Sample without replacement so no amount or username repeats in a set
  const amounts = shuffled(THOUSAND_AMOUNTS).slice(0, count + 30);
  const usernames = shuffled(REAL_USERNAMES);
  const countries = shuffled(ACTIVITY_COUNTRIES);
  const items: ActivityItem[] = Array.from({ length: count }, (_, i) => ({
    id: Date.now() + i,
    username: usernames[i % usernames.length],
    code: countries[i % countries.length],
    type: types[i % types.length],
    amount: amounts[i % amounts.length],
  }));

  // Guaranteed US block: cycles deposit → withdraw → earn, 10 of each,
  // so the three activity types stay balanced as US users appear
  const usTypes: ActivityType[] = Array.from({ length: 30 }, (_, i) =>
    i % 3 === 0 ? "deposit" : i % 3 === 1 ? "withdraw" : "reward"
  );
  const usNames = shuffled(US_USERNAMES);
  const usItems: ActivityItem[] = usTypes.map((type, i) => ({
    id: Date.now() + count + i,
    username: usNames[i % usNames.length],
    code: "us",
    type,
    amount: amounts[count + i],
  }));

  // Interleave US entries evenly: ~1 US user for every 2 international users,
  // so US activity appears frequently throughout the ticker
  const mixed: ActivityItem[] = [];
  const usQueue = [...usItems];
  items.forEach((item, i) => {
    mixed.push(item);
    if ((i + 1) % 2 === 0 && usQueue.length > 0) {
      mixed.push(usQueue.shift()!);
    }
  });
  mixed.push(...usQueue);

  return mixed;
}

export default function Header() {
  const [isDark, setIsDark] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [tickerItems, setTickerItems] =
    useState<ActivityItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefersDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);

    document.documentElement.classList.toggle("dark", prefersDark);

    const frame = window.requestAnimationFrame(() => {
      setMounted(true);
      setIsDark(prefersDark);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("theme", nextDark ? "dark" : "light");
  };

  useEffect(() => {
    setTickerItems(genActivityItems(60));
  }, []);

  return (
    <>
      <header
        className={`${inter.className} sticky top-0 z-40 w-full border-b border-neutral-200/90 bg-white/95 text-neutral-900 backdrop-blur transition-colors dark:border-white/[0.08] dark:bg-[#090b0b]/95 dark:text-[#f3f4f6]`}
      >
        <div className="relative mx-auto max-w-[1500px] px-3.5 sm:px-6 lg:px-8">
          {/* Top Bar */}
          <div className="flex h-14 items-center justify-between gap-3 md:h-16 md:gap-4">
            {/* Logo */}
            <Link href="/" className="inline-flex shrink-0 cursor-pointer items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {/* <img
                src="/logo.png"
                alt="YieldScope"
                className="hidden h-8 w-8 rounded-full object-contain md:block"
              /> */}
              <span className="text-[17px] font-semibold tracking-tight text-neutral-950 dark:text-white md:text-[19px]">
                XRP Yield<span className="text-emerald-600 dark:text-[#22c55e]"> PLATFORM</span>
              </span>
            </Link>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 md:gap-2.5">
              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-neutral-200 bg-neutral-100/80 text-neutral-700 transition hover:border-neutral-300 hover:text-neutral-950 dark:border-white/[0.1] dark:bg-[#121515] dark:text-[#cbd5e1] dark:hover:border-white/20 dark:hover:text-white md:rounded-lg"
              >
                {mounted && isDark ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>

              {/* Auth actions */}
              <Link
                href="/auth-page/login"
                className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-lg border border-neutral-200 bg-neutral-100/80 px-4 text-[13px] font-medium text-neutral-800 transition hover:border-neutral-300 hover:text-neutral-950 dark:border-white/[0.1] dark:bg-[#121515] dark:text-[#e5e7eb] dark:hover:border-white/20 dark:hover:text-white"
              >
                Sign in
              </Link>
              <Link
                href="/auth-page/register"
                className="hidden h-9 shrink-0 cursor-pointer items-center rounded-lg bg-[#1d8f47] px-4 text-[13px] font-medium text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition hover:bg-[#22a352] md:inline-flex"
              >
                Sign up
              </Link>
            </div>
          </div>

          {/* Secondary tagline strip */}
          <div
            className={`${plexMono.className} flex items-center border-t border-neutral-200/70 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-500 md:text-[12px] dark:border-white/[0.06] dark:text-[#8b929a]`}
          >
            Learn • Understand • Make informed decisions
          </div>
        </div>

        {/* Live Ticker Strip — slides continuously from right to left */}
        <div
          className={`${plexMono.className} ys-ticker-wrap group relative flex overflow-hidden border-t border-neutral-200/80 bg-neutral-100/60 py-2 text-[11.5px] dark:border-white/[0.06] dark:bg-[#090b0b] md:text-[12px]`}
        >
          <div className="ys-ticker-track flex shrink-0 items-center whitespace-nowrap group-hover:[animation-play-state:paused]">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center">
                {tickerItems.map((item, idx) => (
                  <div
                    key={`${dup}-${item.id}-${idx}`}
                    className="mx-5 inline-flex items-center gap-1.5 md:mx-6"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://flagcdn.com/w40/${item.code}.png`}
                      alt=""
                      className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover"
                    />
                    <span className="font-medium tracking-wider text-neutral-700 dark:text-[#d1d5db]">
                      {item.username}
                    </span>
                    <span className="text-neutral-500 dark:text-[#8b929a]">
                      {ACTIVITY_VERB[item.type]}
                    </span>
                    <span className={`font-semibold ${AMOUNT_COLOR}`}>
                      {item.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })} XRP
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Ticker slide-from-right marquee animation */}
      <style jsx global>{`
        @keyframes ysTickerSlide {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .ys-ticker-track {
          animation: ysTickerSlide 200s linear infinite;
          will-change: transform;
        }
        .ys-ticker-wrap:hover .ys-ticker-track {
          animation-play-state: paused;
        }
      `}</style>
    </>
  );
}