import "./b.css";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { DISCLAIMER, PAY, type MProduct } from "../data";
import { Bag, Check, Plus, Search } from "../icons";
import { MockBar } from "../MockBar";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--b-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--b-mono", display: "swap" });

export const NAME = "Direct Standard";

/** Mark: a molecule diagram that doubles as a paw (four toe atoms bonded to one pad atom), inside a rounded hexagon. */
export function Mark({ size = 34, color = "#1557FF" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path d="M20 2.5 35.2 11.2v17.6L20 37.5 4.8 28.8V11.2Z" fill="none" stroke={color} strokeWidth="2.6" strokeLinejoin="round" />
      <g stroke={color} strokeWidth="1.3" strokeLinecap="round"><path d="M17.6 22.6 12 18.6M18.9 21.6l-2.6-7.4M21.1 21.6l2.6-7.4M22.4 22.6l5.6-4" /></g>
      <g fill={color}><circle cx="11.6" cy="18.4" r="2.6" /><circle cx="16.1" cy="13.2" r="2.6" /><circle cx="23.9" cy="13.2" r="2.6" /><circle cx="28.4" cy="18.4" r="2.6" /><ellipse cx="20" cy="26.4" rx="6.2" ry="5" /></g>
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`bb-logo${light ? " light" : ""}`} aria-label="K9 Peptides Direct">
      <Mark color={light ? "#fff" : "#1557FF"} />
      <span><b>K9</b>Direct<small>PEPTIDES</small></span>
    </span>
  );
}

const TICK = ["Third-party tested by ACS Laboratory", "COAs published", "Cold-pack shipping", "Free shipping over $150", "Zelle · Cash App · Venmo · PayPal · Crypto"];

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`bb ${sans.variable} ${mono.variable}`}>
      <div className="bb-nav" role="banner">
        <a href="/brand/b"><Logo /></a>
        <div className="bb-links" role="navigation" aria-label="Main">
          <a href="/brand/b" className="on">Home</a><a href="/brand/b/shop">Products</a><a href="/brand/b/shop#bundles">Bundles</a><a href="/coa">COA</a><a href="/blog">Learn</a>
        </div>
        <div className="bb-act"><a href="#" aria-label="Search"><Search /></a><a href="/cart" aria-label="Cart"><Bag /></a><a className="bb-btn sm" href="/login">Sign in</a></div>
      </div>
      <div className="bb-tick" aria-label="Store highlights"><div>{[...TICK, ...TICK].map((t, i) => (<span key={i}><Check size={14} />{t}</span>))}</div></div>
      {children}
      <div className="bb-foot" role="contentinfo">
        <div className="bb-foot-card">
          <div className="bb-foot-top">
            <div><Logo /><p className="bb-foot-tag">Canine peptides. Tested, labeled, shipped direct.</p></div>
            <div className="bb-foot-cols">
              <div><h4>Shop</h4><a href="/brand/b/shop">Products</a><a href="/brand/b/shop#bundles">Bundles</a><a href="/dosing">Dosing guide</a></div>
              <div><h4>Quality</h4><a href="/coa">COA library</a><a href="/blog/how-to-read-a-coa">Read a COA</a><a href="/about">About</a></div>
              <div><h4>Support</h4><a href="/faq">FAQ</a><a href="/shipping">Shipping</a><a href="/returns">Refunds</a><a href="/contact">Contact</a></div>
            </div>
          </div>
          <div className="bb-foot-legal"><p>{DISCLAIMER}</p><p className="bb-mono">PAYMENTS · {PAY.join(" · ").toUpperCase()}</p><p>© 2026 K9 Peptides Direct. All rights reserved.</p></div>
        </div>
      </div>
      <MockBar dir="b" name={NAME} />
    </div>
  );
}

export function Card({ p }: { p: MProduct }) {
  return (
    <a className="bb-card" href={`/brand/b/p/${p.slug}`}>
      <div className="bb-card-img">
        <span className={`bb-stock${p.stock > 0 ? "" : " out"}`}><i />{p.stock > 0 ? "In stock" : "Sold out"}</span>
        {p.isBundle && <span className="bb-flag">{p.includes.length}-vial bundle</span>}
        <div className={`bb-vials n${p.vials.length}`}>{p.vials.map((v, i) => (<img key={v + i} src={v} alt={i === 0 ? `${p.name} vial` : ""} width={1024} height={1024} loading="lazy" />))}</div>
      </div>
      <div className="bb-card-body">
        <h3>{p.name}</h3>
        <span className="bb-mono">SKU · {p.sku}</span>
        <div className="bb-card-row"><div><small>Price</small><b>{p.price}</b></div><span className="bb-plus" aria-hidden><Plus size={18} /></span></div>
      </div>
    </a>
  );
}
