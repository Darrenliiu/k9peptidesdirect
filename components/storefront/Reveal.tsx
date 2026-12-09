"use client";

import { useEffect } from "react";

// Scroll reveal: a short fade + lift for content that starts below the fold.
// Anything already on screen at load is left alone (no flash, no layout shift),
// and reduced-motion users get the content as-is.
const TARGETS = [
  ".sec .ds-h",
  ".sec .grid > *",
  ".ds-duo > *",
  ".ds-steps > li",
  ".ds-posts > *",
  ".ds-faqbox",
  ".ds-help",
  ".sec .split > *",
  ".nl-cta-box",
  ".trust > *",
  ".goal",
].join(",");

export function Reveal() {
  useEffect(() => {
    if (innerWidth < 641) {
      document.querySelectorAll("details.f").forEach((d) => {
        (d as HTMLDetailsElement).open = false;
      });
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const o = new IntersectionObserver(
      (entries) =>
        entries.forEach((x) => {
          if (!x.isIntersecting) return;
          x.target.classList.add("in");
          o.unobserve(x.target);
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    const fold = innerHeight;
    document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
      if (el.getBoundingClientRect().top < fold) return;
      const sibs = el.parentElement ? Array.from(el.parentElement.children) : [];
      const i = Math.min(Math.max(sibs.indexOf(el), 0), 5);
      el.style.setProperty("--rv-i", String(i));
      el.classList.add("rv");
      o.observe(el);
    });
    return () => o.disconnect();
  }, []);
  return null;
}
