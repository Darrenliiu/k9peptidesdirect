"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const TAWK_SRC = "https://embed.tawk.to/6b1914e5f0ea2143cbfb6312/1k9cvj81b";

type TawkApi = {
  hideWidget?: () => void;
  showWidget?: () => void;
  onLoad?: () => void;
};

declare global {
  interface Window {
    Tawk_API?: TawkApi;
    Tawk_LoadStart?: Date;
  }
}

function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

/**
 * Tawk.to live chat bubble, public storefront pages only (never on /admin).
 * next/script strategy="lazyOnload" loads it after the window "load" event.
 * Tawk's snippet uses crossorigin="*", which browsers treat the same as "anonymous"
 * (React's types only allow "anonymous" | "use-credentials" | "").
 */
export function TawkChat() {
  const pathname = usePathname() || "";
  const hidden = isAdminPath(pathname);

  // Client-side navigation between the storefront and /admin after the widget has loaded.
  useEffect(() => {
    const api = window.Tawk_API;
    if (!api) return;
    if (hidden) api.hideWidget?.();
    else api.showWidget?.();
  }, [hidden]);

  if (hidden) return null;

  return (
    <>
      <Script id="tawk-init" strategy="lazyOnload">
        {`var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();`}
      </Script>
      <Script id="tawk-embed" src={TAWK_SRC} strategy="lazyOnload" async charSet="UTF-8" crossOrigin="anonymous" />
    </>
  );
}
