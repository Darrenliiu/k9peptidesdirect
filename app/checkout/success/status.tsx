"use client";

import { useEffect, useRef, useState } from "react";

import { gaEvent } from "@/components/analytics/GoogleAnalytics";

export type PurchaseItem = {
  item_id: string;
  item_name: string;
  quantity: number;
  price: number;
};

export function PaymentStatus({
  order,
  initial,
  value,
  items,
}: {
  order: string;
  initial: string;
  value?: number;
  items?: PurchaseItem[];
}) {
  const [status, setStatus] = useState(initial);
  const purchaseSent = useRef(false);

  useEffect(() => {
    if (status !== "paid" || purchaseSent.current) return;
    const key = `ga4_purchase_${order}`;
    try {
      if (sessionStorage.getItem(key)) {
        purchaseSent.current = true;
        return;
      }
      sessionStorage.setItem(key, "1");
    } catch {
      // ignore storage errors; still send once this mount
    }
    purchaseSent.current = true;
    gaEvent("purchase", {
      transaction_id: order,
      value: value ?? 0,
      currency: "USD",
      items: items ?? [],
    });
  }, [status, order, value, items]);

  useEffect(() => {
    if (status === "paid") return;
    let tries = 0;
    const t = setInterval(async () => {
      tries += 1;
      try {
        const r = await fetch(`/api/orders/status?order=${encodeURIComponent(order)}`, { cache: "no-store" });
        if (r.ok) {
          const j = (await r.json()) as { paymentStatus: string };
          setStatus(j.paymentStatus);
          if (j.paymentStatus === "paid") clearInterval(t);
        }
      } catch {}
      if (tries > 120) clearInterval(t);
    }, 5000);
    return () => clearInterval(t);
  }, [order, status]);

  if (status === "paid") {
    return (
      <>
        <h1>Payment received</h1>
        <p>
          Thank you. Order <b>{order}</b> is paid and confirmed. We will email you when it ships.
        </p>
      </>
    );
  }
  if (status === "failed") {
    return (
      <>
        <h1>Payment not completed</h1>
        <p>
          We have not received payment for order <b>{order}</b>. If you already paid, open the support chat on
          the Peer Pay checkout or contact us with your order number.
        </p>
      </>
    );
  }
  return (
    <>
      <h1>Payment processing</h1>
      <p>
        Order <b>{order}</b> is waiting for payment confirmation from Peer Pay. This page updates automatically
        once your payment settles; it can take a few minutes.
      </p>
    </>
  );
}
