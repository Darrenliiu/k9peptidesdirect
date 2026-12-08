/** Brand constants for the "Direct Standard" identity. */
export const BRAND = {
  name: "K9 Peptides Direct",
  wordBold: "K9Peptides",
  wordRegular: "Direct",
  tagline: "Canine peptides, verified.",
  navy: "#0B2D5B",
  pink: "#F48FB1",
  pinkDeep: "#C2185B",
} as const;

/** Third-party testing line. Keep lab claims to exactly this. */
export const LAB_LINE = "Third-party lab tested by ACS Laboratory. COAs published.";

/**
 * Display-only image overrides. The Starter Pack box art prints wording we no longer use,
 * so the storefront shows its two vials instead. The catalog (and production DB) stays unchanged.
 */
const IMAGE_OVERRIDES: Record<string, string> = {
  "/images/starter-pack.webp": "/images/starter-pack-vials.webp",
};
export function productImage(src: string) {
  return IMAGE_OVERRIDES[src] ?? src;
}
