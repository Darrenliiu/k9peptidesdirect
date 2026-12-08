"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || "G-L9Q7QNJV2P";

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: GtagFn;
  }
}

export function gaEvent(name: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const gtag = window.gtag;
  if (typeof gtag === "function") gtag("event", name, params);
}

export function GoogleAnalytics() {
  const pathname = usePathname();
  if (!GA_MEASUREMENT_ID || pathname?.startsWith("/admin")) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-gtag" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}
