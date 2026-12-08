import { bundles, singles } from "../../data";
import { NAME, Shell, Tile } from "../ui";

export const metadata = { title: `Brand C · ${NAME} · Shop` };

export default function CShop() {
  return (
    <Shell>
      <section className="bc-shop-head">
        <span className="bc-mono">SHOP · {singles.length + bundles.length} PRODUCTS</span>
        <h1>Every vial. <em>Every protocol.</em></h1>
        <div className="bc-filter"><a className="on" href="#singles">Peptides</a><a href="#bundles">Protocols</a><a href="/coa">Lab results</a></div>
      </section>
      <section className="bc-grid-sec" id="singles"><div className="bc-grid">{singles.map((p) => (<Tile key={p.slug} p={p} />))}</div></section>
      <section className="bc-grid-sec" id="bundles">
        <div className="bc-head pad"><h2>Paired <em>protocols.</em></h2></div>
        <div className="bc-grid">{bundles.map((p) => (<Tile key={p.slug} p={p} />))}</div>
        <p className="bc-fine">For research use only. Not intended to diagnose, treat, cure or prevent any disease.</p>
      </section>
    </Shell>
  );
}
