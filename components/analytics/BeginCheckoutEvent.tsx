"use client";

import { useEffect, useRef } from "react";

import { gaEvent } from "./GoogleAnalytics";

export function BeginCheckoutEvent() {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    gaEvent("begin_checkout", { currency: "USD" });
  }, []);
  return null;
}
