"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import {
  ArrowUpRight,
  Zap,
  TrendingUp,
  MessageCircle,
  ShieldCheck,
  ChevronLeft,
  Mail,
  Send,
  Coins,
  ChevronRight,
  Star,
  Rocket,
  Users,
  Headphones,
} from "lucide-react";
import XrpYieldCalculator from "@/components/XrpYieldCalculator";
import { FaWhatsapp } from "react-icons/fa6";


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

const faqs = [
  {
    question: "Can you earn yield on your existing XRP?",
    answer:
      "Yes. You can potentially earn yield on your existing XRP without selling your holdings. However, XRP does not have native staking on the XRP Ledger (XRPL). To earn additional rewards, you generally need to use an external platform or supported DeFi ecosystem.",
  },
  {
    question:
      "Is XRP Yield intended to pay rewards in additional XRP every 24 hours, or calculate an annual yield and distribute rewards daily?",
    answer:
      "XRP Yield is intended to calculate rewards based on the applicable annual yield rate, with rewards accrued and distributed daily every 24 hours. This allows participants to earn additional XRP while maintaining their long-term holdings.",
  },
  {
    question: "Is my XRP safe while earning?",
    answer:
      "Yes. Your XRP remains protected under the platform’s security and custody arrangements while earning rewards. Withdrawals are available in at Anytime. Your asset security, transparency, and confidence remain our top priorities.",
  },
];

const testimonials = [
  { name: "Amara Osei", flag: "🇬🇭", country: "Ghana", avatar: "https://i.pravatar.cc/150?img=47", rating: 5, quote: "I've been holding XRP for years, but this is the first time my bags actually do something for me. Deposited last month and the daily rewards are already adding up." },
  { name: "Liam O'Connor", flag: "🇮🇪", country: "Ireland", avatar: "https://i.pravatar.cc/150?img=12", rating: 5, quote: "Finally a clean way to earn on XRP without selling my stack. The dashboard makes it easy to see exactly what I'm earning every day." },
  { name: "Sofia Marchetti", flag: "🇮🇹", country: "Italy", avatar: "https://i.pravatar.cc/150?img=32", rating: 5, quote: "I was skeptical at first, but the withdrawal went through smoothly and the rewards have been consistent since I joined." },
  { name: "Kenji Watanabe", flag: "🇯🇵", country: "Japan", avatar: "https://i.pravatar.cc/150?img=53", rating: 5, quote: "As a long-term XRP believer, I wanted my holdings to work while I wait. This platform lets me do that without touching my coins." },
  { name: "Chloe Dubois", flag: "🇫🇷", country: "France", avatar: "https://i.pravatar.cc/150?img=44", rating: 5, quote: "The whole process was simple — signed up, deposited XRP, and started earning. No complicated steps or hidden fees." },
  { name: "Rohan Mehta", flag: "🇮🇳", country: "India", avatar: "https://i.pravatar.cc/150?img=59", rating: 5, quote: "I checked the calculator before depositing and the returns matched what I expected. Transparency like that is rare in this space." },
  { name: "Elena Petrova", flag: "🇧🇬", country: "Bulgaria", avatar: "https://i.pravatar.cc/150?img=45", rating: 5, quote: "My XRP is still mine — I can see my balance and withdraw anytime. That peace of mind matters more than the yield itself." },
  { name: "Marcus Webb", flag: "🇦🇺", country: "Australia", avatar: "https://i.pravatar.cc/150?img=13", rating: 5, quote: "Deposited a few weeks ago and the daily reward notifications keep me updated without me having to check constantly." },
  { name: "Nadia Haddad", flag: "🇦🇪", country: "United Arab Emirates", avatar: "https://i.pravatar.cc/150?img=20", rating: 5, quote: "I like that I can track my earnings in real time. Every XRP I earn shows up clearly in my dashboard." },
  { name: "Tobias Lindqvist", flag: "🇸🇪", country: "Sweden", avatar: "https://i.pravatar.cc/150?img=60", rating: 5, quote: "Switched from just holding XRP in a wallet to earning on it here. Same coins, but now they're working for me." },
  { name: "Grace Moyo", flag: "🇿🇦", country: "South Africa", avatar: "https://i.pravatar.cc/150?img=25", rating: 5, quote: "The signup took minutes and I was earning rewards the same day. Wish I'd found this sooner." },
  { name: "Diego Fuentes", flag: "🇲🇽", country: "Mexico", avatar: "https://i.pravatar.cc/150?img=15", rating: 5, quote: "I earn a little every day on XRP I wasn't using anyway. Small amounts, but they add up over time." },
  { name: "Hannah Kim", flag: "🇰🇷", country: "South Korea", avatar: "https://i.pravatar.cc/150?img=41", rating: 5, quote: "Support answered my questions quickly when I had trouble with my first deposit. That built my trust right away." },
  { name: "Omar Al-Rashid", flag: "🇸🇦", country: "Saudi Arabia", avatar: "https://i.pravatar.cc/150?img=68", rating: 5, quote: "The interface is clean and I always know exactly where my XRP is and how much I've earned." },
  { name: "Isabella Costa", flag: "🇧🇷", country: "Brazil", avatar: "https://i.pravatar.cc/150?img=31", rating: 5, quote: "I tested a small amount first, earned for a few weeks, then added more. Everything worked exactly as shown." },
  { name: "Felix Wagner", flag: "🇩🇪", country: "Germany", avatar: "https://i.pravatar.cc/150?img=52", rating: 5, quote: "Even when XRP price moves, my earning position stays steady. That's the kind of stability I wanted." },
  { name: "Lucas Meyer", flag: "🇨🇭", country: "Switzerland", avatar: "https://i.pravatar.cc/150?img=67", rating: 5, quote: "Took a profit withdrawal last week and it arrived faster than I expected. No drama, no delays." },
  { name: "Priya Nair", flag: "🇸🇬", country: "Singapore", avatar: "https://i.pravatar.cc/150?img=38", rating: 5, quote: "I keep my long-term XRP here and still get daily rewards on top. Best of both worlds for a holder like me." },
  { name: "Jack Thompson", flag: "🇬🇧", country: "United Kingdom", avatar: "https://i.pravatar.cc/150?img=11", rating: 5, quote: "Was worried about hidden fees, but everything is laid out clearly before you deposit. No surprises so far." },
  { name: "Maya Torres", flag: "🇵🇭", country: "Philippines", avatar: "https://i.pravatar.cc/150?img=29", rating: 5, quote: "My daily rewards show up in my email and in the app. I barely have to think about it — it just works." },
  { name: "Andre Visser", flag: "🇳🇱", country: "Netherlands", avatar: "https://i.pravatar.cc/150?img=51", rating: 5, quote: "I appreciate being able to see how my rewards are calculated. No black boxes — the numbers make sense." },
  { name: "Yuki Tanaka", flag: "🇯🇵", country: "Japan", avatar: "https://i.pravatar.cc/150?img=8", rating: 5, quote: "Deposited XRP from my Ledger wallet without issues. The whole flow felt secure and straightforward." },
  { name: "Carlos Mendes", flag: "🇵🇹", country: "Portugal", avatar: "https://i.pravatar.cc/150?img=61", rating: 5, quote: "Instead of watching XRP charts all day, now I earn on it daily. My bags finally work while I sleep." },
  { name: "Zara Ahmed", flag: "🇵🇰", country: "Pakistan", avatar: "https://i.pravatar.cc/150?img=43", rating: 5, quote: "The mobile-friendly dashboard means I can check my earnings anywhere. Simple and convenient." },
  { name: "Noah Fischer", flag: "🇦🇹", country: "Austria", avatar: "https://i.pravatar.cc/150?img=14", rating: 5, quote: "I started with a small deposit to test it out. Three months later my earnings have grown steadily." },
  { name: "Lena Kowalski", flag: "🇵🇱", country: "Poland", avatar: "https://i.pravatar.cc/150?img=48", rating: 5, quote: "My rewards get credited automatically every day. I don't have to claim anything or press any buttons." },
  { name: "David Osei", flag: "🇨🇦", country: "Canada", avatar: "https://i.pravatar.cc/150?img=57", rating: 5, quote: "I like that withdrawal is available when I need it. Earning yield shouldn't mean locking my XRP away." },
  { name: "Sara Lindgren", flag: "🇸🇪", country: "Sweden", avatar: "https://i.pravatar.cc/150?img=26", rating: 5, quote: "Joined through a friend's referral link and got a bonus on my first deposit. Easy decision." },
  { name: "Miguel Santos", flag: "🇵🇭", country: "Philippines", avatar: "https://i.pravatar.cc/150?img=33", rating: 5, quote: "The platform explains everything in plain language. Even as a crypto newcomer I understood it right away." },
  { name: "Emma Johansson", flag: "🇳🇴", country: "Norway", avatar: "https://i.pravatar.cc/150?img=5", rating: 5, quote: "I've tried other yield platforms before. This one is the clearest about rates, fees, and where my XRP goes." },
  { name: "Kwame Asante", flag: "🇬🇭", country: "Ghana", avatar: "https://i.pravatar.cc/150?img=50", rating: 5, quote: "Every morning I check my dashboard and see new rewards credited. It's motivating to watch it grow." },
  { name: "Julia Novak", flag: "🇨🇿", country: "Czech Republic", avatar: "https://i.pravatar.cc/150?img=36", rating: 5, quote: "My XRP earns while I hold — exactly what I wanted. No staking complexity, just deposit and earn." },
  { name: "Ryan Gallagher", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=17", rating: 5, quote: "I keep most of my XRP here and move profits out regularly. The daily yield smooths out the volatility for me." },
  { name: "Fatima Zahra", flag: "🇲🇦", country: "Morocco", avatar: "https://i.pravatar.cc/150?img=24", rating: 5, quote: "Deposits are reflected in my account almost instantly. No long waiting periods like other platforms." },
  { name: "Stefan Bauer", flag: "🇩🇪", country: "Germany", avatar: "https://i.pravatar.cc/150?img=62", rating: 5, quote: "The referral program actually pays out. I've earned bonus XRP just from friends I told about it." },
  { name: "Anika Sharma", flag: "🇮🇳", country: "India", avatar: "https://i.pravatar.cc/150?img=40", rating: 5, quote: "I appreciate the honest disclaimers on the site. Most platforms hide the risks — this one doesn't." },
  { name: "Luca Romano", flag: "🇮🇹", country: "Italy", avatar: "https://i.pravatar.cc/150?img=19", rating: 5, quote: "Set it and forget it. My XRP earns daily rewards automatically while I focus on other things." },
  { name: "Megan Doyle", flag: "🇦🇺", country: "Australia", avatar: "https://i.pravatar.cc/150?img=28", rating: 5, quote: "The dashboard shows my total earned, pending rewards, and balance all in one place. Very well designed." },
  { name: "Ibrahim Diallo", flag: "🇸🇳", country: "Senegal", avatar: "https://i.pravatar.cc/150?img=65", rating: 5, quote: "I was holding XRP idle for months. Now it earns every day. Wish I had done this a year ago." },
  { name: "Chloe Martin", flag: "🇨🇦", country: "Canada", avatar: "https://i.pravatar.cc/150?img=21", rating: 5, quote: "Customer support actually responds in hours, not days. Had a question about my deposit and got a clear answer." },
];

const usTestimonials = [
  { name: "Tyler Brooks", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=3", rating: 5, quote: "Deposited XRP from Coinbase last week and the daily rewards started crediting the next morning. Super easy." },
  { name: "Brittany Cole", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=16", rating: 5, quote: "I check my dashboard every morning with my coffee. Watching the rewards tick up daily is honestly addictive." },
  { name: "Derek Hoffman", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=23", rating: 5, quote: "Was holding XRP in a Ledger for two years doing nothing. Now it earns every single day on this platform." },
  { name: "Kayla Simmons", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=30", rating: 5, quote: "Took a withdrawal last month to pay some bills and it processed way faster than I expected. No issues at all." },
  { name: "Marcus Reid", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=37", rating: 5, quote: "The referral program is legit — I got my bonus XRP after my brother signed up and verified his account." },
  { name: "Ashley Nguyen", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=44", rating: 5, quote: "As someone new to crypto, the platform explains everything clearly. I understood deposits and rewards right away." },
  { name: "Justin Park", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=54", rating: 5, quote: "I like that I can see my total earned, pending rewards and balance all in one dashboard. No guessing games." },
  { name: "Rachel Kim", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=63", rating: 5, quote: "My rewards hit my account automatically every 24 hours. I don't have to do anything — it just works." },
  { name: "Brandon Hayes", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=70", rating: 5, quote: "Started with the minimum deposit to test it, earned consistently for a month, then moved more XRP in. Smooth experience." },
  { name: "Nicole Torres", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=6", rating: 5, quote: "Had a question about my deposit address and support got back to me the same day. Felt secure the whole time." },
  { name: "Chris Malone", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=22", rating: 5, quote: "XRP price goes up and down, but my daily rewards stay steady. It's like my holdings finally have a job." },
  { name: "Amanda Foster", flag: "🇺🇸", country: "United States", avatar: "https://i.pravatar.cc/150?img=42", rating: 5, quote: "Three friends signed up with my link and I've already unlocked two milestone bonuses. The XRP adds up fast." },
];

// Interleave US testimonials evenly (~1 US per 3 international) so they
// appear frequently throughout the carousel
const allTestimonials: typeof testimonials = [];
const usQueue = [...usTestimonials];
testimonials.forEach((t, i) => {
  allTestimonials.push(t);
  if ((i + 1) % 3 === 0 && usQueue.length > 0) {
    allTestimonials.push(usQueue.shift()!);
  }
});
allTestimonials.push(...usQueue);

const stats = [
  { value: "5M+", label: "Users" },
  { value: "$500M+", label: "Deposits" },
  { value: "$150M+", label: "Rewards" },
  { value: "$150M+", label: "Withdrawals" },
];

const whyChooseItems = [
  {
    icon: Zap,
    title: "Efficient Transactions",
    description:
      "Clear information about deposit and withdrawal processing, including applicable network fees.",
  },
  {
    icon: TrendingUp,
    title: "Transparent Rewards",
    description:
      "View how rewards are calculated, distributed and recorded.",
  },
  {
    icon: ShieldCheck,
    title: "Security Controls",
    description:
      "Disclosed custody arrangements, account protection measures and independent security assessments.",
  },
  {
    icon: Users,
    title: "Referral Programme",
    description:
      "Understand eligibility requirements and referral reward conditions.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    description:
      "Access genuine customer assistance and account-related guidance.",
  },
];

const jurisdictions = [
  { code: "us", name: "United States" },
  { code: "gb", name: "United Kingdom" },
  { code: "ae", name: "United Arab Emirates" },
  { code: "ch", name: "Switzerland" },
  { code: "de", name: "Germany" },
  { code: "fr", name: "France" },
  { code: "sa", name: "Saudi Arabia" },
  { code: "jp", name: "Japan" },
  { code: "ca", name: "Canada" },
  { code: "au", name: "Australia" },
  { code: "sg", name: "Singapore" },
  { code: "nl", name: "Netherlands" },
  { code: "it", name: "Italy" },
  { code: "es", name: "Spain" },
  { code: "kr", name: "South Korea" },
  { code: "ie", name: "Ireland" },
  { code: "se", name: "Sweden" },
  { code: "no", name: "Norway" },
  { code: "lu", name: "Luxembourg" },
  { code: "nz", name: "New Zealand" },
];


export default function HomePage() {
  const [onlineCount, setOnlineCount] = useState(5678);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [testimonialPaused, setTestimonialPaused] = useState(false);
  const current = allTestimonials[activeTestimonial];

  const handlePrev = () => {
    setActiveTestimonial((prev) =>
      prev === 0 ? allTestimonials.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveTestimonial((prev) =>
      prev === allTestimonials.length - 1 ? 0 : prev + 1
    );
  };

  useEffect(() => {
    const id = setInterval(() => {
      setOnlineCount((prev) => {
        const step = Math.floor(Math.random() * 53) + 8; // 8–60
        // Mean-revert around ~5,400 so it drifts without wandering off
        const dir =
          prev < 5300 ? 1 : prev > 5800 ? -1 : Math.random() > 0.5 ? 1 : -1;
        return Math.min(6000, Math.max(5000, prev + dir * step));
      });
    }, 2400);
    return () => clearInterval(id);
  }, []);

  // Auto-advance testimonials every 4s; pauses while hovering the card
  useEffect(() => {
    if (testimonialPaused) return;
    const id = setInterval(() => {
      setActiveTestimonial((prev) =>
        prev === allTestimonials.length - 1 ? 0 : prev + 1
      );
    }, 4000);
    return () => clearInterval(id);
  }, [testimonialPaused]);

  return (
    <>
      <main
        className={`${inter.className} min-h-screen bg-white text-neutral-900 transition-colors dark:bg-[#090b0b] dark:text-[#f3f4f6]`}
      >
        <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 sm:px-6 md:pt-12 lg:px-8">
          {/* ============ Hero Section ============ */}
          <section className="w-full">
            <div
              className={`${plexMono.className} inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-[#22c55e]`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/WALLET_LOGOS/XRP-XRP-1024.png"
                alt="XRP"
                className="h-6 w-6 rounded-full object-contain"
              />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#22c55e]" />
              <span>XRP YIELD</span>
            </div>

            {/* Stacked on mobile, 2-column flex/grid on large screens */}
            <div className="mt-4 flex flex-col gap-6 lg:mt-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
              {/* Image: first on mobile, right column on desktop */}
              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-950 dark:border-white/[0.08] lg:order-2 lg:col-span-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/xrpbanner.png"
                  alt="XRP digital asset banner"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Pill, Headline, Copy & Buttons: second on mobile, left column on desktop */}
              <div className="lg:order-1 lg:col-span-6">
                <div
                  className={`${plexMono.className} inline-flex items-center rounded-full border border-emerald-600/25 bg-emerald-600/10 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-emerald-700 dark:border-[#22c55e]/25 dark:bg-[#22c55e]/10 dark:text-[#22c55e]`}
                >
                  THE NEXT GENERATION OF DIGITAL FINANCE
                </div>

                <h2
                  className={`${instrumentSerif.className} mt-3 text-[36px] leading-[1.08] tracking-tight text-neutral-950 dark:text-white sm:text-[42px] lg:text-[52px]`}
                >
                  Make Your XRP Work Smarter.
                </h2>

                <p className="mt-2.5 text-[16px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af] lg:text-[17px]">
                  Explore innovative digital asset opportunities with a platform built
                  around transparency, security and a better XRP experience.
                </p>

                {/* Sign Up / Sign In buttons */}
                <div className="mt-6 flex gap-3 sm:flex-row lg:max-w-md">
                  <Link
                    href="/auth-page/register"
                    className="inline-flex flex-1 items-center justify-center rounded-full bg-[#1d8f47] px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition hover:bg-[#22a352]"
                  >
                    Sign Up
                  </Link>
                  <Link
                    href="/auth-page/login"
                    className="inline-flex flex-1 items-center justify-center rounded-full border border-neutral-300 bg-transparent px-6 py-3.5 text-[15px] font-semibold text-neutral-900 transition hover:bg-neutral-100 dark:border-white/15 dark:text-white dark:hover:bg-white/[0.06]"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom full-width intro copy */}
            <div className="mt-8 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 dark:border-white/[0.08] dark:bg-[#101314] lg:mt-12 lg:p-10">
              <h1
                className={`${instrumentSerif.className} text-[48px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[56px]`}
              >
                Earn on your XRP
              </h1>

              <p className="mt-4 text-[16px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
                Unlock the Earning Potential of Your XRP. Earn additional rewards while maintaining your long-term holding strategy. Hold with purpose. Earn with strategy. Build for the future. HODL. EARN. BUILD. GROW.{" "}
                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-neutral-900 underline decoration-neutral-400 underline-offset-4 transition hover:text-emerald-600 dark:text-[#e5e7eb] dark:decoration-white/40 dark:hover:text-[#22c55e]"
                >
                  Explore XRP
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </p>
            </div>
          </section>

          {/* ============ Live XRP yield data ============ */}
          <XrpYieldCalculator />

          {/* ============ FAQ Section ============ */}
          <section id="faq" className="mt-14 scroll-mt-24">
            <p
              className={`${plexMono.className} text-[11.5px] font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-[#8b929a]`}
            >
              FAQ
            </p>
            <h2
              className={`${instrumentSerif.className} mt-2 text-[38px] leading-[1.1] tracking-tight text-neutral-950 dark:text-white sm:text-[44px]`}
            >
              The three questions everyone asks
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314]"
                >
                  <h3 className="text-[15px] font-semibold text-neutral-950 dark:text-white">
                    {faq.question}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ============ Platform Stats Section ============ */}
          <section className="mt-12">
            <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50/70 dark:border-white/[0.08] dark:bg-[#101314] lg:grid-cols-4">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className={[
                    "flex flex-col items-center justify-center px-4 py-6 text-center lg:py-8",
                    // Mobile (2-col): right divider on odd cards, bottom divider on top row
                    index % 2 === 0 ? "border-r border-neutral-200 dark:border-white/[0.08]" : "",
                    index < 2 ? "border-b border-neutral-200 dark:border-white/[0.08]" : "",
                    // Desktop (4-col): remove bottom border, keep vertical dividers between columns
                    "lg:border-b-0",
                    index < stats.length - 1
                      ? "lg:border-r lg:border-neutral-200 dark:lg:border-white/[0.08]"
                      : "lg:border-r-0",
                  ].join(" ")}
                >
                  <span
                    className={`${instrumentSerif.className} text-[36px] leading-none tracking-tight text-neutral-950 dark:text-white sm:text-[42px] lg:text-[46px]`}
                  >
                    {stat.value}
                  </span>
                  <span
                    className={`${plexMono.className} mt-2 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-[#8b929a] sm:text-[11.5px]`}
                  >
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </section>


          {/* ============ Why Choose XRP Yield Section ============ */}
          <section className="mt-16">
            <p
              className={`${plexMono.className} text-[11.5px] font-medium uppercase tracking-[0.16em] text-emerald-600 dark:text-[#22c55e]`}
            >
              Advantages
            </p>
            <h2
              className={`${instrumentSerif.className} mt-2 text-[38px] leading-[1.1] tracking-tight text-neutral-950 dark:text-white sm:text-[44px]`}
            >
              Why Choose XRP Yield?
            </h2>

            <div className="mt-6 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-neutral-50/70 dark:divide-white/[0.08] dark:border-white/[0.08] dark:bg-[#101314]">
              {whyChooseItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 p-5 sm:p-6"
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-800 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#e5e7eb]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-semibold text-neutral-950 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[14.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ============ Global Corporate Structure Section ============ */}
          <section className="mt-16">
            <p
              className={`${plexMono.className} text-[11.5px] font-medium uppercase tracking-[0.16em] text-neutral-500 dark:text-[#8b929a]`}
            >
              GLOBAL CORPORATE STRUCTURE
            </p>
            <h2
              className={`${instrumentSerif.className} mt-2 max-w-2xl text-[38px] leading-[1.08] tracking-tight text-neutral-950 dark:text-white sm:text-[46px]`}
            >
              Registered across key jurisdictions.
              <br />
              Publicly verifiable.
            </h2>
            <p className="mt-4 max-w-xl text-[15.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
              Corporate registrations and regulatory status with direct access to
              public records.
            </p>

            <div className="mt-8 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-white/[0.08] dark:bg-[#101314] sm:p-6">
              <div className="flex items-center gap-2.5 border-b border-neutral-200 pb-4 dark:border-white/[0.08]">
                <span className="inline-flex h-7 items-center justify-center rounded-md bg-emerald-600/10 px-2.5 text-[14px] font-semibold text-emerald-700 dark:bg-[#22c55e]/15 dark:text-[#22c55e]">
                  {jurisdictions.length}
                </span>
                <span className="text-[17px] font-semibold text-neutral-950 dark:text-white">
                  active jurisdictions
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {jurisdictions.map((country) => (
                  <div
                    key={country.name}
                    className="flex items-center gap-2.5 rounded-xl border border-neutral-200/80 bg-white px-3.5 py-2.5 text-[13.5px] font-medium text-neutral-800 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-[#e5e7eb]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://flagcdn.com/w40/${country.code}.png`}
                      srcSet={`https://flagcdn.com/w80/${country.code}.png 2x`}
                      alt={`${country.name} flag`}
                      width={20}
                      height={15}
                      loading="lazy"
                      className="h-[15px] w-5 shrink-0 rounded-[2px] object-cover"
                    />
                    <span className="truncate">{country.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ============ Disclaimer Line ============ */}
<div className="mt-12 border-t border-neutral-200/80 pt-5 dark:border-white/[0.07]">
  <p className="flex items-center gap-2 text-[13px] leading-relaxed text-neutral-500 dark:text-[#7c848d]">
    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
      <span className="absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-75 motion-safe:animate-ping" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22c55e]" />
    </span>
    {onlineCount.toLocaleString("en-US")} holders currently online.
  </p>
</div>

          

{/* ============ Referral Program Section ============ */}
<section className="mt-10">
  <div className="mx-auto max-w-2xl text-center">
    <h2
      className={`${instrumentSerif.className} mt-2 text-[38px] leading-[1.1] tracking-tight text-neutral-950 dark:text-white sm:text-[44px]`}
    >
      Earn With Our Referral Program
    </h2>
    <p className="mt-2.5 text-[15px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
      Invite friends and earn commissions from their deposits.
    </p>
  </div>

  <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
    <div className="flex flex-col items-center rounded-2xl border border-neutral-200 bg-neutral-50/70 p-7 text-center dark:border-white/[0.08] dark:bg-[#101314]">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
        <Users className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-[16px] font-semibold text-neutral-950 dark:text-white">
        Invite Friends
      </h3>
      <p className="mt-2 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
        Share your referral link with anyone around the world.
      </p>
    </div>

    <div className="flex flex-col items-center rounded-2xl border border-neutral-200 bg-neutral-50/70 p-7 text-center dark:border-white/[0.08] dark:bg-[#101314]">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
        <Coins className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-[16px] font-semibold text-neutral-950 dark:text-white">
        Earn Commissions
      </h3>
      <p className="mt-2 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
        Receive bonuses whenever your referrals deposit.
      </p>
    </div>

    <div className="flex flex-col items-center rounded-2xl border border-neutral-200 bg-neutral-50/70 p-7 text-center dark:border-white/[0.08] dark:bg-[#101314]">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
        <Rocket className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-[16px] font-semibold text-neutral-950 dark:text-white">
        Unlimited Earnings
      </h3>
      <p className="mt-2 text-[14px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
        There are no limits to how much you can earn.
      </p>
    </div>
  </div>

  <div className="mt-8 flex justify-center">
    <Link
      href="/auth-page/login"
      className="inline-flex items-center justify-center rounded-full bg-[#1d8f47] px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition hover:bg-[#22a352]"
    >
      Start Referring
    </Link>
  </div>
</section>



{/* ============ Testimonials Section ============ */}
<section className="mt-16">
  <div className="mx-auto max-w-2xl text-center">
    {/* <h2
      className={`${instrumentSerif.className} mt-2 text-[38px] leading-[1.1] tracking-tight text-neutral-950 dark:text-white sm:text-[44px]`}
    >
      What Our Investors Say
    </h2> */}
    <p className="text-[15px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
      Trusted by millions of XRP Holders worldwide.
    </p>
  </div>

  <div
    className="mx-auto mt-5 max-w-3xl rounded-2xl border border-neutral-200 bg-neutral-50/70 px-6 py-10 text-center dark:border-white/[0.08] dark:bg-[#101314] sm:px-10 sm:py-12"
    onMouseEnter={() => setTestimonialPaused(true)}
    onMouseLeave={() => setTestimonialPaused(false)}
  >
    <div className="mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-emerald-600 dark:border-[#22c55e]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={current.avatar}
        alt={current.name}
        className="h-full w-full object-cover object-top"
      />
    </div>

    <h3 className="mt-5 text-[20px] font-semibold text-neutral-950 dark:text-white">
      {current.name}
    </h3>

    <p className="mt-1 inline-flex items-center gap-1.5 text-[13.5px] text-neutral-500 dark:text-[#9ca3af]">
      <span aria-hidden="true">{current.flag}</span>
      <span>{current.country}</span>
    </p>

    <div className="mt-4 flex items-center justify-center gap-1">
      {Array.from({ length: current.rating }).map((_, i) => (
        <Star
          key={i}
          className="h-4.5 w-4.5 fill-amber-400 text-amber-400"
        />
      ))}
    </div>

    <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.6] text-neutral-700 dark:text-[#d1d5db]">
      {current.quote}
    </p>

    <div className="mt-8 flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous testimonial"
        className="flex h-11 w-11 items-center justify-center cursor-pointer rounded-full border border-neutral-200 bg-white text-neutral-800 transition hover:border-emerald-600 hover:text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-white dark:hover:border-[#22c55e] dark:hover:text-[#22c55e]"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={handleNext}
        aria-label="Next testimonial"
        className="flex h-11 w-11 items-center cursor-pointer justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 transition hover:border-emerald-600 hover:text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-white dark:hover:border-[#22c55e] dark:hover:text-[#22c55e]"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  </div>
</section>




{/* ============ Trusted Technologies Section ============ */}
<section className="mt-16">
  <div className="mx-auto max-w-2xl text-center">
    <p
      className={`${plexMono.className} text-[11.5px] font-medium uppercase tracking-[0.16em] text-emerald-600 dark:text-[#22c55e]`}
    >
      Ecosystem
    </p>
    <h2
      className={`${instrumentSerif.className} mt-2 text-[38px] leading-[1.1] tracking-tight text-neutral-950 dark:text-white sm:text-[44px]`}
    >
      Trusted By Leading Technologies
    </h2>
    <p className="mt-2.5 text-[15px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
      Powered by the world&apos;s most trusted blockchain ecosystems.
    </p>
  </div>
</section>



{/* ============ Get In Touch Section ============ */}
<section className="mt-16">
  <div className="mx-auto max-w-2xl text-center">
    <h2
      className={`${instrumentSerif.className} mt-2 text-[38px] leading-[1.1] tracking-tight text-neutral-950 dark:text-white sm:text-[44px]`}
    >
      Get In Touch
    </h2>
  </div>

  <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
    <a
      href="mailto:support@xrpyield.com"
      className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50/70 px-6 py-9 text-center transition hover:border-emerald-600/50 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/40"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
        <Mail className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-[16px] font-semibold text-neutral-950 dark:text-white">
        Email
      </h3>
      <p className="mt-1.5 text-[14px] text-neutral-600 dark:text-[#9ca3af]">
        support@xrpyield.com
      </p>
    </a>

    <a
      href="https://wa.me/14133147300"
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50/70 px-6 py-9 text-center transition hover:border-emerald-600/50 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/40"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
        <FaWhatsapp className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-[16px] font-semibold text-neutral-950 dark:text-white">
        WhatsApp
      </h3>
      <p className="mt-1.5 text-[14px] text-neutral-600 dark:text-[#9ca3af]">
        +1 (413) 314-7300
      </p>
    </a>

    <a
      href="https://t.me/xrpyield_support"
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50/70 px-6 py-9 text-center transition hover:border-emerald-600/50 dark:border-white/[0.08] dark:bg-[#101314] dark:hover:border-[#22c55e]/40"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-emerald-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#22c55e]">
        <Send className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-[16px] font-semibold text-neutral-950 dark:text-white">
        Telegram
      </h3>
      <p className="mt-1.5 text-[14px] text-neutral-600 dark:text-[#9ca3af]">
        @xrpyield_support
      </p>
    </a>
  </div>
</section>




{/* ============ CTA Section ============ */}
<section className="mt-16">
  <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 px-6 py-12 text-center dark:border-white/[0.08] dark:bg-[#101314] sm:px-10 sm:py-16">

    <h2
      className={`${instrumentSerif.className} mx-auto mt-2 max-w-xl text-[40px] leading-[1.06] tracking-tight text-neutral-950 dark:text-white sm:text-[52px]`}
    >
      Ready to start your XRP journey?
    </h2>

    <p className="mx-auto mt-3 max-w-lg text-[15.5px] leading-[1.6] text-neutral-600 dark:text-[#9ca3af]">
      Join millions of XRP holders worldwide and begin growing your wealth with XRP Yield Platform.
    </p>

    <div className="mx-auto mt-7 flex max-w-sm flex-col gap-3 sm:max-w-md sm:flex-row sm:justify-center">
      <Link
        href="/auth-page/register"
        className="inline-flex flex-1 items-center justify-center rounded-full bg-[#1d8f47] px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_0_24px_rgba(29,143,71,0.35)] transition hover:bg-[#22a352]"
      >
        Create Account
      </Link>
      <Link
        href="/auth-page/login"
        className="inline-flex flex-1 items-center justify-center rounded-full border border-neutral-300 bg-transparent px-6 py-3.5 text-[15px] font-semibold text-neutral-900 transition hover:bg-neutral-100 dark:border-white/15 dark:text-white dark:hover:bg-white/[0.06]"
      >
        Login
      </Link>
    </div>
  </div>
</section>

        </div>
      </main>
    </>
  );
}