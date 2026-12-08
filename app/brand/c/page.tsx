import { articles, bundles, FAQ, singles, getProduct } from "../data";
import { Arrow } from "../icons";
import { NAME, Shell, Tag, Tile } from "./ui";

export const metadata = { title: `Brand C · ${NAME}` };

const CHECKS = [
  ["Third-party lab tested", "BY ACS LABORATORY"],
  ["Certificates published", "OPEN IN THE COA LIBRARY"],
  ["Every vial labeled", "PRODUCT + STRENGTH"],
  ["Cold-pack shipping", "INSULATED · 1–3 DAY TRANSIT"],
  ["Dosing card in every box", "BY YOUR DOG'S WEIGHT"],
];
const GOALS = [
  { t: "Joint & mobility", s: "joint-pack", i: "/images/goal-joint.webp" },
  { t: "Senior years", s: "senior-pack", i: "/images/goal-senior.webp" },
  { t: "Working & sport", s: "performance-pack", i: "/images/goal-performance.webp" },
  { t: "Training focus", s: "cognitive-pack", i: "/images/t3.webp" },
];

export default function C() {
  return (
    <Shell overHero>
      <section className="bc-hero">
        <img src="/images/hero-dog.webp" alt="German shepherd standing on a mountain ridge at dawn" width={1280} height={720} />
        <div className="bc-hero-in">
          <div className="bc-hero-tags"><span>NEW</span><span>K9 PEPTIDES DIRECT</span></div>
          <h1>Made for dogs <em>who keep going.</em></h1>
        </div>
        <div className="bc-hero-bar">
          <div><b>Research-grade canine peptides from $80.</b><span>Third-party lab tested by ACS Laboratory. COAs published.</span></div>
          <a className="bc-btn volt" href="/brand/c/shop">Shop peptides</a>
        </div>
      </section>

      <section className="bc-grid-sec">
        <div className="bc-grid">
          {singles.slice(0, 2).map((p) => (<Tile key={p.slug} p={p} />))}
          <div className="bc-photo">
            <img src="/images/run.webp" alt="Dog running along a beach at sunset" width={1280} height={720} loading="lazy" />
            <p className="bc-mono">TESTED BY <span>ACS</span> LABORATORY</p>
          </div>
          {singles.slice(2).map((p) => (<Tile key={p.slug} p={p} />))}
          <a className="bc-more" href="/brand/c/shop#bundles">
            <span className="bc-mono">NEXT</span>
            <h3>Paired protocols</h3>
            <ul>{bundles.map((b) => (<li key={b.slug}><span>{b.name}</span><span>{b.price}</span></li>))}</ul>
            <span className="bc-btn volt">See all six <Arrow size={14} /></span>
          </a>
        </div>
        <p className="bc-fine">For research use only. Not intended to diagnose, treat, cure or prevent any disease.</p>
      </section>

      <section className="bc-proof">
        <img src="/images/goal-performance.webp" alt="German shepherd clearing an agility jump" width={1152} height={864} loading="lazy" />
        <div className="bc-proof-in">
          <h2>Nothing hidden.<br />Everything <em>published.</em></h2>
          <ul>{CHECKS.map(([a, b]) => (<li key={a}><span className="bc-tick">✓</span><b>{a}</b><span className="bc-mono">{b}</span></li>))}</ul>
          <div className="bc-proof-foot bc-mono"><span>LABELED</span><span>TESTED</span><span>PUBLISHED</span></div>
        </div>
      </section>

      <section className="bc-sec">
        <div className="bc-head"><h2>Find their <em>protocol.</em></h2><a href="/brand/c/shop#bundles" className="bc-btn line">All protocols</a></div>
        <div className="bc-goals">
          {GOALS.map((g) => {
            const b = getProduct(g.s)!;
            return (
              <a key={g.s} className="bc-goal" href={`/brand/c/p/${g.s}`}>
                <img src={g.i} alt="" width={1152} height={864} loading="lazy" />
                <div><span className="bc-mono">{b.includes.map((i) => i.name).join(" + ")}</span><h3>{g.t}</h3><p>{b.name} · {b.price}</p></div>
              </a>
            );
          })}
        </div>
      </section>

      <section className="bc-sec">
        <div className="bc-head"><h2>The <em>journal.</em></h2><a href="/blog" className="bc-btn line">Read more</a></div>
        <div className="bc-posts">{articles.map((a) => (<a key={a.slug} href={`/blog/${a.slug}`} className="bc-post"><img src={a.image} alt={a.imageAlt} width={1280} height={720} loading="lazy" /><span className="bc-mono">{a.category.toUpperCase()}</span><h3>{a.title}</h3></a>))}</div>
      </section>

      <section className="bc-sec bc-faq">
        <div><Tag size={54} fg="#F2EDE4" /><h2>Questions,<br /><em>answered.</em></h2></div>
        <div>{FAQ.map((f, i) => (<details key={f.q} open={i === 0}><summary>{f.q}<span aria-hidden /></summary><p>{f.a}</p></details>))}</div>
      </section>
    </Shell>
  );
}
