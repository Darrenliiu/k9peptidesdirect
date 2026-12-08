import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Brand directions (preview only)",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function BrandLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
