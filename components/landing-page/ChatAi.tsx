"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { FaWhatsapp } from "react-icons/fa6";

const PRIVATE_PREFIXES = ["/admin-dashboard", "/auth-page"];
const HELP_PATH = "/user-dashboard/help";
const WHATSAPP_URL = "https://wa.me/14133147300";

const isPrivatePath = (pathname: string | null) => {
  if (!pathname) return false;
  if (pathname === "/user-dashboard" || pathname.startsWith("/user-dashboard/")) {
    return pathname !== HELP_PATH && !pathname.startsWith(`${HELP_PATH}/`);
  }
  return PRIVATE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
};

export default function ChatAi() {
  const pathname = usePathname();
  const isPrivate = isPrivatePath(pathname);

  // The Tawk widget, once loaded, survives client-side navigations — hide/show it explicitly.
  useEffect(() => {
    const tawkApi = (
      window as unknown as {
        Tawk_API?: { hideWidget?: () => void; showWidget?: () => void };
      }
    ).Tawk_API;
    if (!tawkApi) return;
    if (isPrivate) {
      tawkApi.hideWidget?.();
    } else {
      tawkApi.showWidget?.();
    }
  }, [pathname, isPrivate]);

  if (isPrivate) {
    return null;
  }

  return (
    <>
      {/* WhatsApp button, sits above the Tawk chat bubble */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="fixed bottom-24 right-7 z-50 flex h-[50px] w-[50px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/30 transition-transform duration-200 hover:scale-105 active:scale-95"
      >
        <FaWhatsapp className="h-7 w-7" />
      </a>

      <Script
        id="tawk-to"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
            (function(){
              var s1 = document.createElement("script"),
                  s0 = document.getElementsByTagName("script")[0];
              s1.async = true;
              s1.src = 'https://embed.tawk.to/6b323effc92a9543c8894d73/1kau4c6l9';
              s1.charset = 'UTF-8';
              s1.setAttribute('crossorigin','*');
              s0.parentNode.insertBefore(s1,s0);
            })();
          `,
        }}
      />
    </>
  );
}