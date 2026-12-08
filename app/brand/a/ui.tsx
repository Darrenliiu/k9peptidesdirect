import "./a.css";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { DISCLAIMER, LAB_LINE, PAY, type MProduct } from "../data";
import { Bag, Plus, Search, User } from "../icons";
import { MockBar } from "../MockBar";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--a-sans", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--a-serif", display: "swap" });

export const NAME = "Quiet Lab";

/** Wordmark: lowercase serif with an italic "k9"; four toe-dots sit over the 9 as a quiet paw cue. */
export function Logo({ light = false }: { light?: boolean }) {
  const c = light ? "#FBFAF7" : "#23201E";
  return (
    <span className="ba-logo" style={{ color: c }} aria-label="K9 Peptides Direct">
      <svg className="ba-logo-dots" width="22" height="9" viewBox="0 0 22 9" aria-hidden>
        <circle cx="3" cy="6" r="2.2" fill={c} /><circle cx="8.5" cy="2.6" r="2.2" fill={c} />
        <circle cx="14.5" cy="2.6" r="2.2" fill={c} /><circle cx="19.5" cy="6" r="2.2" fill={c} />
      </svg>
      <i>k9</i> peptides <span>direct</span>
    </span>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`ba ${sans.variable} ${serif.variable}`}>
      <div className="ba-ann">Free cold-pack shipping on orders over $150</div>
      <div className="ba-nav" role="banner">
        <a href="/brand/a" className="ba-home"><Logo /></a>
        <div className="ba-links" role="navigation" aria-label="Main">
          <a href="/brand/a/shop">Shop</a><a href="/brand/a/shop#bundles">Bundles</a><a href="/coa">Lab Reports</a><a href="/blog">Journal</a>
        </div>
        <div className="ba-icons"><a href="#" aria-label="Search"><Search /></a><a href="/login" aria-label="Account"><User /></a><a href="/cart" aria-label="Cart"><Bag /></a></div>
      </div>
      {children}
      <div className="ba-foot" role="contentinfo">
        <div className="ba-foot-top">
          <div className="ba-foot-brand"><Logo light /><p>Research-grade canine peptides, quietly precise. {LAB_LINE}</p></div>
          <div><h4>Shop</h4><a href="/brand/a/shop">All peptides</a><a href="/brand/a/shop#bundles">Bundles</a><a href="/dosing">Dosing guide</a></div>
          <div><h4>Lab</h4><a href="/coa">COA library</a><a href="/blog/how-to-read-a-coa">Reading a COA</a><a href="/blog">Journal</a></div>
          <div><h4>Help</h4><a href="/faq">FAQ</a><a href="/shipping">Shipping</a><a href="/returns">Returns</a><a href="/contact">Contact</a></div>
        </div>
        <p className="ba-disc">{DISCLAIMER}</p>
        <div className="ba-foot-bot"><span>© 2026 K9 Peptides Direct</span><span>We accept {PAY.join(" · ")}</span></div>
      </div>
      <MockBar dir="a" name={NAME} />
    </div>
  );
}

export function Vials({ p, size = "md" }: { p: MProduct; size?: "md" | "lg" }) {
  return (
    <div className={`ba-vials n${p.vials.length} ${size}`}>
      {p.vials.map((v, i) => (<img key={v + i} src={v} alt={i === 0 ? `${p.name} vial` : ""} width={1024} height={1024} loading="lazy" />))}
    </div>
  );
}

export function Tile({ p }: { p: MProduct }) {
  return (
    <a className="ba-tile" href={`/brand/a/p/${p.slug}`}>
      <div className="ba-tile-img">
        <Vials p={p} />
        <span className="ba-tag">{p.isBundle ? `${p.includes.length}-vial set` : "COA published"}</span>
        <span className="ba-add" aria-hidden><Plus size={16} /></span>
      </div>
      <div className="ba-tile-meta"><span>{p.name}</span><span>{p.price}</span></div>
      <small>{p.isBundle ? p.includes.map((i) => i.name).join(" + ") : p.category}</small>
    </a>
  );
}
