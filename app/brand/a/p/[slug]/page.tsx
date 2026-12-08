import { notFound } from "next/navigation";
import { all, getProduct, LAB_LINE, related, specLine, weights } from "../../../data";
import { Arrow, Doc, Flask, Snow } from "../../../icons";
import { NAME, Shell, Tile, Vials } from "../../ui";

export const dynamicParams = false;
export function generateStaticParams() { return all.map((p) => ({ slug: p.slug })); }
export const metadata = { title: `Brand A · ${NAME} · Product` };

export default async function AProduct({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  return (
    <Shell>
      <section className="ba-pdp">
        <div className="ba-pdp-media">
          <div className="ba-pdp-main"><Vials p={p} size="lg" /><span className="ba-tag">COA published</span></div>
          <div className="ba-pdp-thumbs">
            {p.vials.concat(["/images/lab.webp"]).slice(0, 3).map((v, i) => (<span key={v + i}><img src={v} alt="" width={200} height={200} /></span>))}
          </div>
        </div>
        <div className="ba-pdp-info">
          <p className="ba-crumb"><a href="/brand/a/shop">Shop</a> / {p.category}</p>
          <h1>{p.name}</h1>
          <p className="ba-pdp-price">{p.price}</p>
          <p className="ba-pdp-short">{specLine(p)}</p>
          <div className="ba-opt"><span>Dog&apos;s weight</span><div>{weights.map((w, i) => (<button type="button" key={w} className={i === 1 ? "on" : ""}>{w}</button>))}</div></div>
          <a className="ba-btn wide" href={`/product/${p.slug}`}>Add to cart · {p.price}</a>
          <div className="ba-pdp-badges"><span><Flask size={18} />Third-party tested</span><span><Doc size={18} />COA published</span><span><Snow size={18} />Cold-pack shipped</span></div>
          <div className="ba-pdp-acc">
            <details open><summary><span>+</span>Overview</summary><p>{p.description}</p></details>
            <details><summary><span>+</span>Research focus</summary><p>{p.researchOverview}</p></details>
            <details><summary><span>+</span>What&apos;s in the box</summary><p>{p.boxContents}</p></details>
            <details><summary><span>+</span>Lab testing</summary><p>{LAB_LINE} <a href="/coa">Open the COA library</a>.</p></details>
          </div>
          <p className="ba-pdp-note">For research use only. Always consult a licensed veterinarian before starting any peptide protocol.</p>
        </div>
      </section>
      <section className="ba-sec">
        <div className="ba-head"><h2>You may also <em>like</em></h2><a href="/brand/a/shop">Shop all <Arrow size={14} /></a></div>
        <div className="ba-grid">{related(p.slug).map((r) => (<Tile key={r.slug} p={r} />))}</div>
      </section>
    </Shell>
  );
}
