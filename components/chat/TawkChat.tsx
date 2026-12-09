"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const TAWK_SRC = "https://embed.tawk.to/6b1914e5f0ea2143cbfb6312/1k9cvj81b";

/** Phones and small tablets: the bubble sits in the corner of the content, so it gets scroll-aware behaviour there. */
const MOBILE_QUERY = "(max-width: 1023px)"; // phones and tablets (the burger-menu layout)
/** Things the bubble must never sit on top of (checkout: payment tabs, promo code, Place order). */
const AVOID = ".co-tabs, .co-promo, .co-cta, .co-ack";
/** How long after scrolling stops before the bubble comes back (ms). */
const IDLE_SHOW_MS = 600;
/** Ignore tiny scroll jitter (px) when deciding the scroll direction. */
const SCROLL_DELTA = 4;
/** Load Tawk on first interaction, or after this long, so it never competes with the page's own load. */
const IDLE_LOAD_MS = 6000;
type TawkApi = {
  hideWidget?: () => void;
  showWidget?: () => void;
  onLoad?: () => void;
  maximize?: () => void;
  customStyle?: {
    visibility?: Record<string, { position?: string; xOffset?: number | string; yOffset?: number | string }>;
  };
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

function injectTawk(openWhenReady = false) {
  if (document.getElementById("tawk-embed")) return;
  const w = window as Window;
  w.Tawk_API = w.Tawk_API || {};
  if (openWhenReady) {
    const api = w.Tawk_API;
    api.onLoad = () => api.maximize?.();
  }
  w.Tawk_LoadStart = new Date();
  // Must be set before the embed script runs. Bubble stays bottom-right, 12px in from the edges on phones.
  w.Tawk_API.customStyle = {
    visibility: {
      desktop: { position: "br", xOffset: 20, yOffset: 20 },
      mobile: { position: "br", xOffset: 12, yOffset: 12 },
    },
  };
  const s = document.createElement("script");
  s.id = "tawk-embed";
  s.async = true;
  s.src = TAWK_SRC;
  s.charset = "UTF-8";
  // Tawk's snippet uses crossorigin="*", which browsers treat as "anonymous".
  s.setAttribute("crossorigin", "anonymous");
  document.body.appendChild(s);
}

/**
 * Tawk.to live chat bubble, public storefront pages only (never on /admin).
 *
 * - Loaded on first interaction (or ~6s after load) instead of at page load, to keep LCP/TBT clean.
 * - On phones and tablets (<=1023px): hidden while scrolling down; back ~600ms after scrolling stops or immediately
 *   on scroll up. Also hidden while a form field has focus, while the mobile menu is open, and while the checkout
 *   payment tabs / promo code / Place order are on screen. The footer is padded so the last content clears it.
 */
export function TawkChat() {
  const pathname = usePathname() || "";
  const hidden = isAdminPath(pathname);

  // Load (deferred).
  useEffect(() => {
    if (hidden) return;
    if (document.getElementById("tawk-embed")) {
      window.Tawk_API?.showWidget?.();
      return;
    }
    let done = false;
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    const go = () => {
      if (done) return;
      done = true;
      events.forEach((e) => window.removeEventListener(e, go));
      window.clearTimeout(timer);
      injectTawk();
    };
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    const timer = window.setTimeout(go, IDLE_LOAD_MS);
    return () => {
      done = true;
      events.forEach((e) => window.removeEventListener(e, go));
      window.clearTimeout(timer);
    };
  }, [hidden]);

  // "Chat with us" in the mobile menu: load Tawk if it has not loaded yet, then open the chat window.
  useEffect(() => {
    if (hidden) return;
    const open = () => {
      if (document.getElementById("tawk-embed")) window.Tawk_API?.maximize?.();
      else injectTawk(true);
    };
    window.addEventListener("k9-open-chat", open);
    return () => window.removeEventListener("k9-open-chat", open);
  }, [hidden]);

  // Client-side navigation between the storefront and /admin after the widget has loaded.
  useEffect(() => {
    if (hidden) window.Tawk_API?.hideWidget?.();
  }, [hidden]);

  // Mobile/tablet (<=1023px): simple scroll-direction behaviour.
  // - Hidden while scrolling down; back ~600ms after scrolling stops, or immediately on scroll up.
  // - Also hidden while a form field has focus, while the mobile menu is open, and while the checkout
  //   payment tabs / promo code / acknowledgements / Place order are on screen.
  // No content hit-testing and no periodic recheck, so the bubble never flickers at rest.
  useEffect(() => {
    if (hidden) return;
    const mq = window.matchMedia(MOBILE_QUERY);
    const root = document.documentElement;
    let lastY = window.scrollY;
    let away = false;
    let scrollDown = false;
    let typing = false;
    let avoidVisible = false;
    let raf = 0;
    let idleTimer = 0;
    let io: IntersectionObserver | null = null;

    const sync = () => {
      const next = avoidVisible || typing || scrollDown || document.body.classList.contains("nav-open");
      if (next === away) return; // one state change per cycle, only when the result actually changes
      away = next;
      root.classList.toggle("tawk-away", next);
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const dy = y - lastY;
        if (Math.abs(dy) >= SCROLL_DELTA) {
          lastY = y;
          scrollDown = dy > 0;
        }
        window.clearTimeout(idleTimer);
        idleTimer = window.setTimeout(() => {
          scrollDown = false;
          sync();
        }, IDLE_SHOW_MS);
        sync();
      });
    };

    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !(el as HTMLInputElement).type?.match(/^(checkbox|radio|hidden|range)$/);
    const onFocusIn = (e: FocusEvent) => {
      if (isField(e.target)) {
        typing = true;
        sync();
      }
    };
    const onFocusOut = () => {
      typing = false;
      window.setTimeout(sync, 50);
    };

    const watchAvoid = () => {
      io?.disconnect();
      avoidVisible = false;
      const els = Array.from(document.querySelectorAll(AVOID));
      if (!els.length) return;
      const seen = new Set<Element>();
      io = new IntersectionObserver((entries) => {
        for (const en of entries) {
          if (en.isIntersecting) seen.add(en.target);
          else seen.delete(en.target);
        }
        avoidVisible = seen.size > 0;
        sync();
      });
      els.forEach((el) => io!.observe(el));
    };

    const nav = new MutationObserver(sync);
    const timers: number[] = [];
    const start = () => {
      if (!mq.matches) {
        root.classList.remove("tawk-away");
        return;
      }
      lastY = window.scrollY;
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("focusin", onFocusIn);
      document.addEventListener("focusout", onFocusOut);
      nav.observe(document.body, { attributes: true, attributeFilter: ["class"] });
      watchAvoid();
      sync();
      // The checkout form mounts a moment after hydration.
      timers.push(window.setTimeout(watchAvoid, 1200), window.setTimeout(watchAvoid, 3500));
    };
    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      window.cancelAnimationFrame(raf);
      raf = 0;
      window.clearTimeout(idleTimer);
      nav.disconnect();
      timers.splice(0).forEach((t) => window.clearTimeout(t));
      io?.disconnect();
      root.classList.remove("tawk-away");
      away = false;
      scrollDown = false;
    };
    const onMq = () => {
      stop();
      start();
    };
    start();
    mq.addEventListener("change", onMq);
    return () => {
      mq.removeEventListener("change", onMq);
      stop();
    };
  }, [hidden, pathname]);

  return null;
}
