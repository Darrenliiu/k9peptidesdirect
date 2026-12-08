import { bundles, singles } from "../../data";
import { NAME, Shell, Tile } from "../ui";

export const metadata = { title: `Brand A · ${NAME} · Shop` };

export default function AShop() {
  return (
    <Shell>
      <section className="ba-shop-head">
        <p className="ba-kicker">Shop</p>
        <h1>All <em>peptides</em></h1>
        <div className="ba-chips"><a className="on" href="#singles">Singles · {singles.length}</a><a href="#bundles">Bundles · {bundles.length}</a><a href="/coa">Lab reports</a></div>
      </section>
      <section className="ba-sec" id="singles">
        <div className="ba-head"><h2>Single <em>vials</em></h2><span className="ba-count">{singles.length} products</span></div>
        <div className="ba-grid">{singles.map((p) => (<Tile key={p.slug} p={p} />))}</div>
      </section>
      <section className="ba-sec" id="bundles">
        <div className="ba-head"><h2>Paired <em>sets</em></h2><span className="ba-count">{bundles.length} bundles</span></div>
        <div className="ba-grid">{bundles.map((p) => (<Tile key={p.slug} p={p} />))}</div>
      </section>
    </Shell>
  );
}
