import { bundles, categories, singles } from "../../data";
import { Card, NAME, Shell } from "../ui";

export const metadata = { title: `Brand B · ${NAME} · Shop` };

export default function BShop() {
  return (
    <Shell>
      <div className="bb-wrap">
        <div className="bb-shop-head">
          <p className="bb-mono">HOME / PRODUCTS</p>
          <h1>All products</h1>
          <p>{singles.length + bundles.length} products · third-party lab tested by ACS Laboratory · COAs published</p>
          <div className="bb-filters">{categories.map((c, i) => (<span key={c} className={i === 0 ? "on" : ""}>{c}</span>))}</div>
        </div>
        <div className="bb-h"><h2>Single vials</h2><span className="bb-mono">{singles.length} ITEMS</span></div>
        <div className="bb-grid">{singles.map((p) => (<Card key={p.slug} p={p} />))}</div>
        <div className="bb-h" id="bundles"><h2>Bundles</h2><span className="bb-mono">{bundles.length} ITEMS</span></div>
        <div className="bb-grid">{bundles.map((p) => (<Card key={p.slug} p={p} />))}</div>
      </div>
    </Shell>
  );
}
