import "./c.css";
import { Bricolage_Grotesque, IBM_Plex_Mono } from "next/font/google";
import { DISCLAIMER, PAY, type MProduct } from "../data";
import { Bag } from "../icons";
import { MockBar } from "../MockBar";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--c-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--c-mono", display: "swap" });

export const NAME = "Dog Tag";

/** Mark: a dog tag (rounded tag with a ring hole) with K9 knocked out. */
export function Tag({ size = 36, fg = "#141210", bg = "#FF8A4C" }: { size?: number; fg?: string; bg?: string }) {
  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 40 45" aria-hidden>
      <g transform="rotate(-8 20 22)">
        <rect x="5" y="5" width="30" height="36" rx="11" fill={bg} />
        <circle cx="20" cy="11.5" r="2.6" fill={fg} />
        <text x="20" y="32" textAnchor="middle" fontSize="15" fontWeight="800" fill={fg} style={{ fontFamily: "var(--c-sans), sans-serif", letterSpacing: "-0.5px" }}>K9</text>
      </g>
    </svg>
  );
}

export function Logo({ light = true }: { light?: boolean }) {
  return (
    <span className={`bc-logo${light ? " light" : ""}`} aria-label="K9 Peptides Direct">
      <Tag fg={light ? "#141210" : "#F2EDE4"} />
      <span>k9 peptides<small>DIRECT</small></span>
    </span>
  );
}

export function Shell({ children, overHero = false }: { children: React.ReactNode; overHero?: boolean }) {
  return (
    <div className={`bc ${display.variable} ${mono.variable}`}>
      <div className={`bc-nav${overHero ? " over" : ""}`} role="banner">
        <a href="/brand/c"><Logo light={overHero} /></a>
        <div className="bc-links" role="navigation" aria-label="Main"><a href="/brand/c/shop">Shop</a><a href="/brand/c/shop#bundles">Protocols</a><a href="/coa">Lab results</a><a href="/blog">Journal</a></div>
        <div className="bc-act"><a href="/login" className="bc-login">Log in</a><a href="/cart" aria-label="Cart" className="bc-cart"><Bag size={18} /></a></div>
      </div>
      {children}
      <div className="bc-foot" role="contentinfo">
        <div className="bc-foot-grid">
          <div><p className="bc-foot-big">Clear labels.<br />Published results.<br /><span>Dogs who keep going.</span></p></div>
          <div><h4>SHOP</h4><a href="/brand/c/shop">All peptides</a><a href="/brand/c/shop#bundles">Protocols</a><a href="/dosing">Dosing guide</a></div>
          <div><h4>LAB</h4><a href="/coa">COA library</a><a href="/blog/how-to-read-a-coa">Read a COA</a><a href="/about">About</a></div>
          <div><h4>HELP</h4><a href="/faq">FAQ</a><a href="/shipping">Shipping</a><a href="/returns">Returns</a><a href="/contact">Contact</a></div>
        </div>
        <div className="bc-foot-mark" aria-hidden>K9 PEPTIDES DIRECT</div>
        <p className="bc-foot-disc">{DISCLAIMER}</p>
        <div className="bc-foot-bot"><span>© 2026 K9 PEPTIDES DIRECT</span><span>{PAY.join(" / ").toUpperCase()}</span></div>
      </div>
      <MockBar dir="c" name={NAME} />
    </div>
  );
}

const TAGS: Record<string, string[]> = {
  Recovery: ["Recovery", "Mobility"], Longevity: ["Longevity", "Energy"], Wellness: ["Wellness", "Daily"], Weight: ["Metabolic"], Bundles: ["Protocol"],
};

export function Tile({ p }: { p: MProduct }) {
  return (
    <div className="bc-tile">
      <div className="bc-tile-top"><span className="bc-mono">{p.category}</span><div className="bc-chips">{(TAGS[p.category] ?? []).map((t) => (<span key={t}>{t}</span>))}</div></div>
      <a href={`/brand/c/p/${p.slug}`} className={`bc-vials n${p.vials.length}`}>{p.vials.map((v, i) => (<img key={v + i} src={v} alt={i === 0 ? `${p.name} vial` : ""} width={1024} height={1024} loading="lazy" />))}</a>
      <span className="bc-mono dot">{p.isBundle ? `${p.includes.length}-VIAL PROTOCOL` : "PEPTIDE"}</span>
      <div className="bc-tile-name"><h3>{p.name}</h3><p><small>{p.isBundle ? "Set" : "Vial"}</small>{p.price}</p></div>
      <div className="bc-tile-btns"><a className="bc-btn oat" href={`/product/${p.slug}`}>Add to cart</a><a className="bc-btn line" href={`/brand/c/p/${p.slug}`}>Learn more</a></div>
    </div>
  );
}
