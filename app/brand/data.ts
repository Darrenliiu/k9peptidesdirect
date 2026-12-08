// Static, read-only data for the brand-direction mockups. No database access, no writes.
import { BUNDLE_INCLUDES, SEED_PRODUCTS, WEIGHTS, type SeedProduct } from "@/lib/catalog-data";
import { listArticles } from "@/lib/blog";
import { formatMoney } from "@/lib/money";

export type MProduct = SeedProduct & {
  price: string;
  isBundle: boolean;
  includes: SeedProduct[];
  /** Vial images to show. Bundles use their included vials instead of the old box art. */
  vials: string[];
};

const bySlug = new Map(SEED_PRODUCTS.map((p) => [p.slug, p]));

function toM(p: SeedProduct): MProduct {
  const includes = (BUNDLE_INCLUDES[p.slug] ?? []).map((s) => bySlug.get(s)!).filter(Boolean);
  return {
    ...p,
    price: formatMoney(p.salePriceCents ?? p.priceCents),
    isBundle: p.category === "Bundles",
    includes,
    vials: includes.length ? includes.map((i) => i.image) : [p.image],
  };
}

export const all = SEED_PRODUCTS.map(toM);

/** Neutral one-liner for mockup headers (no benefit claims). */
export function specLine(p: MProduct) {
  return p.isBundle
    ? `${p.includes.map((i) => i.name).join(" + ")} · ${p.includes.length} vials with supplies and dosing cards`
    : `${p.category} · lyophilized vial · weight-based dosing card included`;
}
export const singles = all.filter((p) => !p.isBundle);
export const bundles = all.filter((p) => p.isBundle);
export const getProduct = (slug: string) => all.find((p) => p.slug === slug) ?? null;
export const related = (slug: string, n = 4) => all.filter((p) => p.slug !== slug).slice(0, n);
export const articles = listArticles().slice(0, 3);
export const weights = WEIGHTS;
export const categories = ["All", ...Array.from(new Set(all.map((p) => p.category)))];

export const PAY = ["Zelle", "Cash App", "Venmo", "PayPal", "Crypto"] as const;

export const LAB_LINE = "Third-party lab tested by ACS Laboratory. COAs published.";

export const DISCLAIMER =
  "For research use only. Not intended to diagnose, treat, cure or prevent any disease. These statements have not been evaluated by the FDA. Always consult a licensed veterinarian before starting any peptide protocol. K9 Peptides Direct does not provide veterinary consults or screening.";

export const FAQ = [
  {
    q: "Are your products lab tested?",
    a: "Yes. Products are third-party lab tested by ACS Laboratory, and the certificates of analysis are published in our COA library so you can read them before you order.",
  },
  {
    q: "What comes in the box?",
    a: "Single vials come with bacteriostatic water, insulin syringes, alcohol pads and a weight-based dosing card. Bundles include every vial in the set plus supplies for each.",
  },
  {
    q: "How do orders ship?",
    a: "In insulated cold-pack packaging, with typical 1–3 day transit. Cold-pack shipping is free on orders over $150.",
  },
  {
    q: "How can I pay?",
    a: "Checkout supports Zelle, Cash App, Venmo, PayPal and crypto.",
  },
  {
    q: "Do you offer veterinary consults?",
    a: "No. We don't provide veterinary consults or screening. Please talk with your own licensed veterinarian before starting any peptide protocol.",
  },
] as const;
