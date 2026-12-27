"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Inter } from "next/font/google";
import { FaTelegram, FaFacebookF, FaInstagram, FaXTwitter } from "react-icons/fa6";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const footerColumns = [
  {
    title: "Company",
    links: [
      { name: "About", href: "/landing-page/about" },
      { name: "Contact", href: "/landing-page/contact" },
      { name: "FAQ", href: "/landing-page/faq" },
    ],
  },
  {
    title: "Services",
    links: [
      { name: "XRP Yield Plans", href: "/landing-page/yield-plans" },
      { name: "Referral Program", href: "/landing-page/referral-program" },
      { name: "Support", href: "/landing-page/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy Policy", href: "/landing-page/privacy" },
      { name: "Terms & Conditions", href: "/landing-page/terms" },
    ],
  },
];

// Replace each "#" with your real profile URL
const socials = [
  { name: "Telegram", href: "#", Icon: FaTelegram },
  { name: "Facebook", href: "#", Icon: FaFacebookF },
  { name: "X", href: "#", Icon: FaXTwitter },
];

const heading = "mb-5 text-[15px] font-semibold text-neutral-900 dark:text-[#f3f4f6]";

export default function Footer() {
  const pathname = usePathname();

  return (
    <footer
      className={`${inter.className} w-full border-t border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors dark:border-white/10 dark:bg-[#0b0d0d] dark:text-[#9ca3af]`}
    >
      <div className="mx-auto max-w-[1700px] px-6 pb-8 pt-10 lg:px-12 lg:pt-10">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-3 lg:grid-cols-[1.7fr_repeat(4,minmax(0,1fr))] lg:gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link href="/" className="text-[24px] font-bold tracking-tight text-neutral-950 dark:text-white">
              XRP Yield<span className="text-emerald-600 dark:text-[#22c55e]"> PLATFORM</span>
            </Link>
            <p className="mt-1 max-w-[300px] text-[16px] leading-[1.8]">
              Secure and trusted platform designed to help XRP holders achieve financial freedom
            </p>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title} className="min-w-0">
              <h3 className={heading}>{col.title}</h3>
              <ul className="space-y-3">
                {col.links.map((item) => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={(e) => {
                        if (item.href === "/#faq" && pathname === "/") {
                          e.preventDefault();
                          document
                            .getElementById("faq")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }
                      }}
                      className="text-[15px] transition-colors hover:text-emerald-600 dark:hover:text-[#22c55e]"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Socials */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <h3 className={heading}>Follow Us</h3>
            <ul className="flex flex-wrap gap-4 lg:gap-3 xl:gap-5">
              {socials.map(({ name, href, Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-200 text-neutral-900 transition-colors hover:bg-emerald-600 hover:text-white dark:bg-white/[0.06] dark:text-white dark:hover:bg-[#22c55e] dark:hover:text-black"
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 border-t border-neutral-200 pt-8 text-center text-[16px] dark:border-white/10">
          © {new Date().getFullYear()} XRP Platform. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}