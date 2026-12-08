import { notFound } from "next/navigation";
import { all, getProduct, LAB_LINE, related, specLine, weights } from "../../../data";
import { Check, Doc, Flask, Snow } from "../../../icons";
import { Card, Mark, NAME, Shell } from "../../ui";

export const dynamicParams = false;
export function generateStaticParams() { return all.map((p) => ({ slug: p.slug })); }
export const metadata = { title: `Brand B · ${NAME} · Product` };

export default async function BProduct({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  return (
    <Shell>
      <div className="bb-wrap">
        <p className="bb-mono bb-crumb">HOME / PRODUCTS / {p.name.toUpperCase()}</p>
        <section className="bb-pdp">
          <div className="bb-pdp-media">
            <span className={`bb-stock${p.stock > 0 ? "" : " out"}`}><i />{p.stock > 0 ? "In stock" : "Sold out"}</span>
            <div className={`bb-vials n${p.vials.length}`}>{p.vials.map((v, i) => (<img key={v + i} src={v} alt={i === 0 ? `${p.name} vial` : ""} width={1024} height={1024} />))}</div>
          </div>
          <div className="bb-pdp-info">
            <span className="bb-pill"><Mark size={16} />{p.category}</span>
            <h1>{p.name}</h1>
            <p className="bb-mono">SKU · {p.sku}</p>
            <p className="bb-pdp-desc">{specLine(p)}</p>
            <div className="bb-spec">
              <div><span>Lab</span><b>ACS Laboratory</b></div>
              <div><span>COA</span><b className="ok"><Check size={13} />Published</b></div>
              <div><span>Format</span><b>{p.isBundle ? `${p.includes.length} vials` : "Lyophilized vial"}</b></div>
              <div><span>Ships</span><b>Cold-pack</b></div>
            </div>
            <div className="bb-weights"><span className="bb-mono">DOG&apos;S WEIGHT</span><div>{weights.map((w, i) => (<button type="button" key={w} className={i === 1 ? "on" : ""}>{w}</button>))}</div></div>
            <div className="bb-buy"><div><small>Price</small><b>{p.price}</b></div><a className="bb-btn" href={`/product/${p.slug}`}>Add to cart</a></div>
            <div className="bb-assure"><span><Flask size={16} />Third-party tested</span><span><Doc size={16} />COA published</span><span><Snow size={16} />Free over $150</span></div>
            <div className="bb-faq one">
              <details open><summary>Overview<span aria-hidden>⌄</span></summary><p>{p.description}</p></details>
              <details><summary>What&apos;s in the box<span aria-hidden>⌄</span></summary><p>{p.boxContents}</p></details>
              <details><summary>Research focus<span aria-hidden>⌄</span></summary><p>{p.researchOverview}</p></details>
              <details><summary>Lab testing<span aria-hidden>⌄</span></summary><p>{LAB_LINE} <a href="/coa">Open the COA library</a>.</p></details>
              <details><summary>Dosing<span aria-hidden>⌄</span></summary><p>Every box includes a weight-based dosing card. See the <a href="/dosing">research guide</a>, and always consult a licensed veterinarian.</p></details>
            </div>
            <p className="bb-notice-sm">For research use only. Not intended to diagnose, treat, cure or prevent any disease.</p>
          </div>
        </section>
        <div className="bb-h"><h2>Related products</h2></div>
        <div className="bb-grid">{related(p.slug, 3).map((r) => (<Card key={r.slug} p={r} />))}</div>
      </div>
    </Shell>
  );
}
