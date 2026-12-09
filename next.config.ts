import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

// Content hash of the plain stylesheet, so /style.css can be cached for a long time and still refresh on every change.
function styleVersion() {
  try {
    return createHash("sha1").update(readFileSync("public/style.css")).digest("hex").slice(0, 10);
  } catch {
    return "";
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  env: { STYLE_V: styleVersion() },
  experimental: {
    serverActions: { bodySizeLimit: "12mb" },
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/product.html", destination: "/product/bpc-157", permanent: true },
      { source: "/packages.html", destination: "/bundles", permanent: true },
      { source: "/packages", destination: "/bundles", permanent: true },
      { source: "/shop.html", destination: "/shop", permanent: true },
      { source: "/cart.html", destination: "/cart", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/dosing.html", destination: "/dosing", permanent: true },
      { source: "/faq.html", destination: "/faq", permanent: true },
      { source: "/contact.html", destination: "/contact", permanent: true },
      { source: "/login.html", destination: "/login", permanent: true },
    ];
  },
};

export default nextConfig;
