import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { Footer } from "@/components/storefront/Footer";
import { Header } from "@/components/storefront/Header";
import { JsonLd } from "@/components/storefront/JsonLd";
import { banStyle, srcSetFor } from "@/lib/img";
import { breadcrumbJsonLd, graphJsonLd, organizationJsonLd, pageSeo } from "@/lib/seo";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
];

export const metadata = pageSeo({
  title: "About Us",
  description:
    "K9 Peptides Direct supplies research-grade canine peptides with third-party testing, cold-chain shipping, and research-use-only sales. Learn our lab and testing standards.",
  path: "/about",
  image: "/images/t2.webp",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={graphJsonLd([organizationJsonLd(), breadcrumbJsonLd(crumbs)])} />
      <Header />
      <main id="main" tabIndex={-1}>
      <section className="ban" style={banStyle("/images/t2.webp")}>
        <div className="w">
          <h1>Built by dog people. Verified by labs.</h1>
          <p style={{ fontSize: 18, opacity: 0.9 }}>
            Working dogs, athletes and senior companions deserve research-grade quality.
          </p>
        </div>
      </section>
      <section className="sec">
        <div className="w">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="w split">
          <img src="/images/lab.webp" srcSet={srcSetFor("/images/lab.webp")} sizes="(max-width: 820px) calc(100vw - 32px), 540px" decoding="async" alt="HPLC and mass-spec quality control lab" loading="lazy" width={720} height={480} />
          <div>
            <h2>Our standard</h2>
            <p>
              Independent HPLC and mass-spec testing on every lot, cold-chain fulfilment, and published
              COAs. Browse{" "}
              <a href="/shop" style={{ color: "var(--blue)" }}>
                peptides
              </a>{" "}
              or{" "}
              <a href="/bundles" style={{ color: "var(--blue)" }}>
                protocol bundles
              </a>
              . For how to read a lot report, see{" "}
              <a href="/blog/how-to-read-a-coa" style={{ color: "var(--blue)" }}>
                the COA journal note
              </a>
              .
            </p>
          </div>
        </div>
      </section>
      <section className="sec alt">
        <div className="w split">
          <div>
            <h2>Made to use with your own vet</h2>
            <p>
              We don&apos;t provide veterinary consults or screening. Bring the research guide and the
              product&apos;s COA to your own veterinarian, who decides whether any protocol is right for
              your dog. Read the{" "}
              <a href="/dosing" style={{ color: "var(--blue)" }}>
                research guide
              </a>{" "}
              or{" "}
              <a href="/contact" style={{ color: "var(--blue)" }}>
                contact us
              </a>
              .
            </p>
          </div>
          <img src="/images/t3.webp" srcSet={srcSetFor("/images/t3.webp")} sizes="(max-width: 820px) calc(100vw - 32px), 540px" decoding="async" alt="Owner relaxing at home with her dog" loading="lazy" width={720} height={480} />
        </div>
      </section>
      <section className="sec">
        <div className="w grid">
          <div className="card">
            <div className="b">
              <h3>Our standard</h3>Every batch is third-party tested and published.
            </div>
          </div>
          <div className="card">
            <div className="b">
              <h3>Cold-chain shipping</h3>Insulated cold-pack packaging on every order.
            </div>
          </div>
          <div className="card">
            <div className="b">
              <h3>Canine-first dosing</h3>Charts scaled to weight, not guesswork.
            </div>
          </div>
        </div>
      </section>
      </main>
      <Footer />
    </>
  );
}
