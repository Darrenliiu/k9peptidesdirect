"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const TAWK_SRC = "https://embed.tawk.to/6b1914e5f0ea2143cbfb6312/1k9cvj81b";

/** Phones and small tablets: the bubble sits in the corner of the content, so it gets scroll-aware behaviour there. */
const MOBILE_QUERY = "(max-width: 767px)";
/** Things the bubble must never sit on top of (checkout: payment tabs, promo code, Place order). */
const AVOID = ".co-tabs, .co-promo, .co-cta, .co-ack";
/** Vertical distance (px) from the top/bottom of the page where the bubble is always allowed (footer has matching bottom padding). */
const EDGE = 140;
/** Load Tawk on first interaction, or after this long, so it never competes with the page's own load. */
const IDLE_LOAD_MS = 6000;

type TawkApi = {
  hideWidget?: () => void;
  showWidget?: () => void;
  onLoad?: () => void;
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

function injectTawk() {
  if (document.getElementById("tawk-embed")) return;
  const w = window as Window;
  w.Tawk_API = w.Tawk_API || {};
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
 * - On phones the bubble never sits on content: it slides away while scrolling down, while a form field has focus,
 *   while the mobile menu is open, and whenever the checkout payment tabs / promo code / Place order are on screen.
 *   It comes back on scroll-up, and at the very top and bottom of a page (the footer is padded to clear it).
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

  // Client-side navigation between the storefront and /admin after the widget has loaded.
  useEffect(() => {
    if (hidden) window.Tawk_API?.hideWidget?.();
  }, [hidden]);

  // Mobile: keep the bubble off the content.
  useEffect(() => {
    if (hidden) return;
    const mq = window.matchMedia(MOBILE_QUERY);
    const root = document.documentElement;
    let lastY = window.scrollY;
    let away = false;
    let typing = false;
    let avoidVisible = false;
    let raf = 0;
    let io: IntersectionObserver | null = null;

    const apply = (next: boolean) => {
      if (next === away) return;
      away = next;
      root.classList.toggle("tawk-away", next);
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const dy = y - lastY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const edge = y < EDGE || y > max - EDGE;
        if (Math.abs(dy) > 6) {
          lastY = y;
          if (edge || dy < 0) apply(false);
          else apply(true);
        } else if (edge) apply(false);
        if (avoidVisible || typing || document.body.classList.contains("nav-open")) apply(true);
      });
    };

    const recompute = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const edge = y < EDGE || y > max - EDGE;
      apply(avoidVisible || typing || document.body.classList.contains("nav-open") || (away && !edge));
    };

    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !(el as HTMLInputElement).type?.match(/^(checkbox|radio|hidden|range)$/);
    const onFocusIn = (e: FocusEvent) => {
      if (isField(e.target)) {
        typing = true;
        recompute();
      }
    };
    const onFocusOut = () => {
      typing = false;
      window.setTimeout(recompute, 50);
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
        recompute();
      });
      els.forEach((el) => io!.observe(el));
    };

    const nav = new MutationObserver(recompute);
    const timers: number[] = [];
    const start = () => {
      if (!mq.matches) {
        root.classList.remove("tawk-away");
        return;
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("focusin", onFocusIn);
      document.addEventListener("focusout", onFocusOut);
      nav.observe(document.body, { attributes: true, attributeFilter: ["class"] });
      watchAvoid();
      // The checkout form mounts a moment after hydration.
      timers.push(window.setTimeout(watchAvoid, 1200), window.setTimeout(watchAvoid, 3500));
    };
    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      nav.disconnect();
      timers.splice(0).forEach((t) => window.clearTimeout(t));
      io?.disconnect();
      root.classList.remove("tawk-away");
      away = false;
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
