import { Footer } from "@/components/storefront/Footer";
import { Header } from "@/components/storefront/Header";
import { JsonLd } from "@/components/storefront/JsonLd";
import { NewsletterCta } from "@/components/storefront/Newsletter";
import { ProductCard } from "@/components/storefront/ProductCard";
import { featuredProducts, listProducts } from "@/lib/catalog";
import { Mark } from "@/components/storefront/Logo";
import { LAB_LINE, productImage } from "@/lib/brand";
import { srcSetFor } from "@/lib/img";
import { listArticles } from "@/lib/blog";
import { formatMoney, displayPrice } from "@/lib/money";
import { ensureReady } from "@/lib/ensure";
import { hasDatabase } from "@/lib/db";
import { pageSeo } from "@/lib/seo";
import { graphJsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata = pageSeo({
  title: "K9 Peptides Direct — Research-Grade Canine Peptides",
  description:
    "Research-grade peptides for canine wellness. Lab-verified vials and protocol bundles, sold for research use. Cold-pack shipping on every order.",
  path: "/",
  absoluteTitle: true,
});

const FAQS = [
  { q: "Are your products lab tested?", a: "Yes. Products are third-party lab tested by ACS Laboratory, and published certificates of analysis live in the COA library, searchable by product and lot number." },
  { q: "How is my order shipped?", a: "Orders ship in insulated cold-pack packaging to help protect lyophilized vials in transit. Cold-pack shipping is free on orders over $150." },
  { q: "What comes in the box?", a: "Single vials include bacteriostatic water, insulin syringes, alcohol pads and a weight-based dosing card." },
  { q: "How can I pay?", a: "Checkout supports Zelle, Cash App, Venmo, PayPal and crypto." },
  { q: "Do you offer veterinary consults?", a: "No. We don't provide veterinary consults or screening. Please talk with your own licensed veterinarian before starting any peptide protocol." },
] as const;

const STEPS = [
  { n: "01", t: "Carefully sourced", d: "Sourced from a trusted supplier, then labeled by product and strength.", i: "/images/tb-500.webp", vial: true },
  { n: "02", t: "Independently tested", d: "Third-party lab tested by ACS Laboratory, with COAs published.", i: "/images/lab.webp", vial: false },
  { n: "03", t: "Shipped cold", d: "Insulated cold-pack packaging, typical 1–3 day transit.", i: "/images/hero-dog.webp", vial: false },
] as const;

export default async function HomePage() {
  if (hasDatabase()) await ensureReady();
  const featured = await featuredProducts();
  const bundles = (await listProducts()).filter((p) => p.category === "Bundles");
  const minBundle = bundles.length ? Math.min(...bundles.map((b) => displayPrice(b))) : null;
  const articles = listArticles().slice(0, 3);

  return (
    <>
      <link rel="preload" as="image" href="/images/hero-k9-3.webp" fetchPriority="high" />
      <JsonLd data={graphJsonLd([organizationJsonLd(), websiteJsonLd()])} />
      <Header />
      <main id="main" tabIndex={-1}>
      <section className="ds-hero">
        <img className="ds-hero-bg" src="/images/hero-k9-3.webp" alt="Border Collie on a coastal path at sunrise" width={1152} height={864} fetchPriority="high" decoding="async" />
        <svg className="ds-hexfx" viewBox="0 0 240 260" aria-hidden="true" focusable="false">
          <polygon className="hx hx1" points="60,8 110,37 110,95 60,124 10,95 10,37" />
          <polygon className="hx hx2" points="150,70 196,96.5 196,149.5 150,176 104,149.5 104,96.5" />
          <polygon className="hx hx3" points="70,150 98,166 98,198 70,214 42,198 42,166" />
        </svg>
        <div className="w ds-hero-in">
          <span className="ds-pill"><Mark size={18} />Research use only</span>
          <h1>
            Canine peptides,<br />
            <span>verified.</span>
          </h1>
          <p className="ds-lede">
            Research-grade peptides for dogs, third-party lab tested by ACS Laboratory with COAs published. Ordered online,
            shipped cold.
          </p>
          <div className="ds-cta">
            <a className="btn n" href="/shop">View products</a>
            <a className="btn ghost" href="/coa">COA library</a>
          </div>
          <ul className="ds-checks">
            <li>ACS Laboratory tested</li>
            <li>COAs published</li>
            <li>Cold-pack shipping</li>
          </ul>
        </div>
      </section>

      <section className="ds-intro">
      <div className="w">
        <div className="ds-notice">
          <b>Research Use Only</b>
          <p>
            Products are sold for research use only and are not intended to diagnose, treat, cure or prevent any disease.
            Always consult a licensed veterinarian. We don&apos;t provide veterinary consults or screening.
          </p>
        </div>
        <a className="ds-promo" href="/bundles">
          <span className="ds-promo-img">
            {bundles.slice(0, 2).map((b) => (
              <img key={b.id} src={productImage(b.image)} srcSet={srcSetFor(productImage(b.image))} sizes="120px" alt="" width={120} height={120} loading="lazy" decoding="async" />
            ))}
          </span>
          <span className="ds-promo-c">
            <b>
              Paired protocols <em>{bundles.length} bundles</em>
            </b>
            <span>Two or three matched vials in one box{minBundle ? `, from ${formatMoney(minBundle)}` : ""}.</span>
          </span>
          <span className="btn n">Shop bundles</span>
        </a>
      </div>
      </section>

      <section className="sec">
        <div className="w">
          <div className="ds-h">
            <h2>Explore our products</h2>
            <a href="/shop">All products →</a>
          </div>
          <div className="grid">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="sec alt">
        <div className="w ds-duo">
          <div className="ds-feat">
            <div>
              <h2>
                Third-party
                <br />
                <span>tested.</span>
              </h2>
              <p>{LAB_LINE} Look up a product&apos;s certificate before you order.</p>
              <a className="btn n" href="/coa">COA library</a>
            </div>
            <div className="ds-coa" aria-label="How a certificate of analysis is laid out (example)">
              <div className="ds-coa-h">
                <Mark size={18} />
                <span className="mono">CERTIFICATE OF ANALYSIS</span>
                <em className="mono">EXAMPLE</em>
              </div>
              <div className="ds-coa-r"><span>Laboratory</span><b>ACS Laboratory</b></div>
              <div className="ds-coa-r"><span>Product</span><b>Matches your vial</b></div>
              <div className="ds-coa-r"><span>Lot number</span><b>Printed on the label</b></div>
              <div className="ds-coa-lines"><i /><i /><i /><i /></div>
              <a href="/blog/how-to-read-a-coa">How to read a COA →</a>
            </div>
          </div>
          <div className="ds-feat dark">
            <div>
              <h2>
                Labeled
                <br />
                <span>clearly.</span>
              </h2>
              <p>
                Every vial ships with bacteriostatic water, syringes, alcohol pads and a dosing card by your dog&apos;s weight.
              </p>
              <a className="btn pink" href="/dosing">Research guide</a>
            </div>
            <img src="/images/nad.webp" srcSet={srcSetFor("/images/nad.webp")} sizes="(max-width: 900px) 50vw, 400px" alt="NAD+ vial" width={400} height={400} loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="w">
          <div className="ds-h">
            <h2>Our process</h2>
          </div>
          <ol className="ds-steps">
            {STEPS.map((s) => (
              <li key={s.n}>
                <img className={s.vial ? "vial" : ""} src={s.i} srcSet={srcSetFor(s.i)} sizes="(max-width: 900px) calc(100vw - 32px), 380px" alt="" width={640} height={480} loading="lazy" decoding="async" />
                <div>
                  <span className="mono">STEP {s.n}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec alt">
        <div className="w">
          <div className="ds-h">
            <h2>Bundles</h2>
            <a href="/bundles">All bundles →</a>
          </div>
          <div className="grid">
            {bundles.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="w">
          <div className="ds-h">
            <h2>Learn</h2>
            <a href="/blog">All articles →</a>
          </div>
          <div className="ds-posts">
            {articles.map((a) => (
              <a key={a.slug} href={`/blog/${a.slug}`} className="ds-post">
                <img src={a.image} srcSet={srcSetFor(a.image)} sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 1024px) 50vw, 380px" alt={a.imageAlt} width={640} height={400} loading="lazy" decoding="async" />
                <span className="mono">{a.category.toUpperCase()}</span>
                <h3>{a.title}</h3>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="sec alt">
        <div className="w">
          <div className="ds-faqbox">
            <div className="ds-h">
              <div>
                <h2>Frequently asked questions</h2>
                <p className="ds-sub">
                  Everything you need to know about our products and process. <a href="/faq">Read the full FAQ →</a>
                </p>
              </div>
            </div>
            <div className="ds-faq">
              {FAQS.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="ds-help">
            <div>
              <h2>Talk to a human.</h2>
              <p>Questions about an order, a COA or shipping? Our team answers.</p>
            </div>
            <a className="btn n" href="/contact">Contact support</a>
          </div>
        </div>
      </section>
      <NewsletterCta />
      </main>
      <Footer />
    </>
  );
}
