import { articles, bundles, FAQ, LAB_LINE, singles } from "../data";
import { Arrow, Check, Doc, Flask } from "../icons";
import { Card, Mark, NAME, Shell } from "./ui";

export const metadata = { title: `Brand B · ${NAME}` };
const minBundle = bundles.reduce((m, b) => Math.min(m, b.salePriceCents ?? b.priceCents), Infinity) / 100;

export default function B() {
  return (
    <Shell>
      <section className="bb-hero">
        <img src="/images/lab.webp" alt="Analyst preparing samples in a laboratory" width={1280} height={720} />
        <div className="bb-hero-copy">
          <span className="bb-pill"><Mark size={16} />Research use only</span>
          <h1>Canine peptides,<br /><span>verified.</span></h1>
          <p>Research-grade peptides for dogs, third-party lab tested by ACS Laboratory with every COA published. Ordered online, shipped cold.</p>
          <div className="bb-ctas"><a className="bb-btn" href="/brand/b/shop"><span className="bb-btn-ic"><Arrow size={14} /></span>View products</a><a className="bb-btn ghost" href="/coa">COA library</a></div>
          <ul className="bb-hero-checks"><li><Check size={15} />ACS Laboratory tested</li><li><Check size={15} />COAs published</li><li><Check size={15} />Cold-pack shipping</li></ul>
        </div>
      </section>

      <div className="bb-wrap">
        <div className="bb-notice"><b>Research Use Only</b><p>Products are sold for research use only and are not intended to diagnose, treat, cure or prevent any disease. Always consult a licensed veterinarian. We don&apos;t provide veterinary consults or screening.</p></div>

        <a className="bb-promo" href="/brand/b/shop#bundles">
          <div className="bb-promo-vials">{["/images/bpc-157.webp", "/images/tb-500.webp"].map((v) => (<img key={v} src={v} alt="" width={1024} height={1024} />))}</div>
          <div><h2>Paired protocols <span className="bb-badge">6 bundles</span></h2><p>Two or three matched vials in one box, from ${minBundle}.</p></div>
          <span className="bb-btn">Build your set</span>
        </a>

        <div className="bb-h"><h2>Explore our products</h2><a href="/brand/b/shop">All products <Arrow size={14} /></a></div>
        <div className="bb-grid">{singles.map((p) => (<Card key={p.slug} p={p} />))}</div>

        <div className="bb-duo">
          <div className="bb-feat">
            <div><h2>Third-party<br /><span>tested.</span></h2><p>{LAB_LINE} Look up any product&apos;s certificate before you order.</p><a className="bb-btn" href="/coa"><span className="bb-btn-ic"><Doc size={14} /></span>COA library</a></div>
            <div className="bb-coa" aria-hidden>
              <div className="bb-coa-head"><Mark size={18} /><span className="bb-mono">CERTIFICATE OF ANALYSIS</span></div>
              <div className="bb-coa-row"><span>Laboratory</span><b>ACS Laboratory</b></div>
              <div className="bb-coa-row"><span>Product</span><b>BPC-157</b></div>
              <div className="bb-coa-row"><span>Status</span><b className="ok"><Check size={13} />Published</b></div>
              <div className="bb-coa-lines"><i /><i /><i /><i /></div>
            </div>
          </div>
          <div className="bb-feat dark">
            <div><h2>Labeled<br /><span>clearly.</span></h2><p>Every vial ships with bacteriostatic water, syringes, alcohol pads and a dosing card by your dog&apos;s weight.</p><a className="bb-btn light" href="/dosing"><span className="bb-btn-ic"><Flask size={14} /></span>Dosing guide</a></div>
            <img src="/images/nad.webp" alt="NAD+ vial" width={1024} height={1024} loading="lazy" />
          </div>
        </div>

        <div className="bb-h"><h2>Our process</h2></div>
        <div className="bb-steps">
          {[
            { n: "01", t: "Carefully sourced", d: "Sourced from a trusted supplier, then labeled by product and strength.", i: "/images/tb-500.webp" },
            { n: "02", t: "Independently tested", d: "Third-party lab tested by ACS Laboratory, with the COA published.", i: "/images/lab.webp" },
            { n: "03", t: "Shipped cold", d: "Insulated cold-pack packaging, typical 1–3 day transit.", i: "/images/hero-dog.webp" },
          ].map((s) => (
            <div key={s.n} className="bb-step"><img className={s.n === "01" ? "vial" : ""} src={s.i} alt="" width={1280} height={720} loading="lazy" /><div><span className="bb-mono">STEP {s.n}</span><h3>{s.t}</h3><p>{s.d}</p></div></div>
          ))}
        </div>

        <div className="bb-h" id="bundles"><h2>Bundles</h2><a href="/brand/b/shop#bundles">See all <Arrow size={14} /></a></div>
        <div className="bb-grid three">{bundles.slice(0, 3).map((p) => (<Card key={p.slug} p={p} />))}</div>

        <div className="bb-h"><h2>Learn</h2><a href="/blog">All articles <Arrow size={14} /></a></div>
        <div className="bb-posts">{articles.map((a) => (<a key={a.slug} className="bb-post" href={`/blog/${a.slug}`}><img src={a.image} alt={a.imageAlt} width={1280} height={720} loading="lazy" /><span className="bb-mono">{a.category.toUpperCase()}</span><h3>{a.title}</h3></a>))}</div>

        <div className="bb-faqbox">
          <div className="bb-h"><div><h2>Frequently asked questions</h2><p className="bb-subh">Everything you need to know about our products and process.</p></div></div>
          <div className="bb-faq">{FAQ.map((f) => (<details key={f.q}><summary>{f.q}<span aria-hidden>⌄</span></summary><p>{f.a}</p></details>))}</div>
        </div>

        <div className="bb-help"><div><h2>Talk to a human.</h2><p>Questions about an order, a COA or shipping? Our team answers.</p></div><a className="bb-btn" href="/contact">Contact support</a></div>
      </div>
    </Shell>
  );
}
