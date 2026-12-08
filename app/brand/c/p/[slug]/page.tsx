import { notFound } from "next/navigation";
import { all, getProduct, LAB_LINE, related, specLine, weights } from "../../../data";
import { NAME, Shell, Tile } from "../../ui";

export const dynamicParams = false;
export function generateStaticParams() { return all.map((p) => ({ slug: p.slug })); }
export const metadata = { title: `Brand C · ${NAME} · Product` };

export default async function CProduct({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  return (
    <Shell>
      <section className="bc-pdp">
        <div className="bc-pdp-media">
          <span className="bc-mono">{p.sku}</span>
          <div className={`bc-vials n${p.vials.length}`}>{p.vials.map((v, i) => (<img key={v + i} src={v} alt={i === 0 ? `${p.name} vial` : ""} width={1024} height={1024} />))}</div>
          <p className="bc-mono bc-pdp-stamp">TESTED BY ACS LABORATORY · COA PUBLISHED</p>
        </div>
        <div className="bc-pdp-info">
          <span className="bc-mono dot">{p.isBundle ? `${p.includes.length}-VIAL PROTOCOL` : `PEPTIDE · ${p.category.toUpperCase()}`}</span>
          <h1>{p.name}</h1>
          <p className="bc-pdp-short">{specLine(p)}</p>
          <div className="bc-pdp-price"><span>{p.price}</span><small>{p.isBundle ? "per set" : "per vial"} · free cold-pack shipping over $150</small></div>
          <div className="bc-pdp-opt"><span className="bc-mono">DOG&apos;S WEIGHT</span><div>{weights.map((w, i) => (<button type="button" key={w} className={i === 1 ? "on" : ""}>{w}</button>))}</div></div>
          <a className="bc-btn volt wide" href={`/product/${p.slug}`}>Add to cart</a>
          <ul className="bc-pdp-list">
            <li><b>Overview</b><span>{p.description}</span></li>
            <li><b>In the box</b><span>{p.boxContents}</span></li>
            <li><b>Research focus</b><span>{p.researchOverview}</span></li>
            <li><b>Lab testing</b><span>{LAB_LINE} <a href="/coa">COA library →</a></span></li>
            <li><b>Dosing</b><span>Weight-based dosing card included. Always consult a licensed veterinarian.</span></li>
          </ul>
          <p className="bc-fine left">For research use only. Not intended to diagnose, treat, cure or prevent any disease.</p>
        </div>
      </section>
      <section className="bc-grid-sec">
        <div className="bc-head pad"><h2>Pairs <em>well with.</em></h2></div>
        <div className="bc-grid">{related(p.slug, 3).map((r) => (<Tile key={r.slug} p={r} />))}</div>
      </section>
    </Shell>
  );
}
