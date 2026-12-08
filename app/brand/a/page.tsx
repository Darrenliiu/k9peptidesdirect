import { articles, bundles, FAQ, LAB_LINE, singles } from "../data";
import { Arrow, Doc, Flask, Scale, Snow } from "../icons";
import { NAME, Shell, Tile, Vials } from "./ui";

export const metadata = { title: `Brand A · ${NAME}` };

export default function A() {
  const hero = singles.slice(0, 3);
  return (
    <Shell>
      <section className="ba-hero">
        <p className="ba-kicker">Research-grade canine peptides</p>
        <h1>Precision, made <em>for the pack.</em></h1>
        <p className="ba-sub">Six single peptides and six paired sets, each third-party lab tested by ACS Laboratory, with the certificates published for you to read.</p>
        <div className="ba-ctas"><a className="ba-btn" href="/brand/a/shop">Shop peptides</a><a className="ba-btn ghost" href="/coa">Read the lab reports</a></div>
      </section>
      <section className="ba-stage">
        <div className="ba-stage-inner">
          {hero.map((p, i) => (<img key={p.slug} className={`v${i}`} src={p.image} alt={`${p.name} vial`} width={1024} height={1024} />))}
          <div className="ba-stage-cap"><span>BPC-157</span><span>TB-500</span><span>NAD+</span></div>
        </div>
      </section>
      <section className="ba-trust">
        <div><Flask /><b>Third-party tested</b><span>by ACS Laboratory</span></div>
        <div><Doc /><b>COAs published</b><span>open to read</span></div>
        <div><Snow /><b>Cold-pack shipping</b><span>insulated, 1–3 days</span></div>
        <div><Scale /><b>Dosing card</b><span>by your dog&apos;s weight</span></div>
      </section>

      <section className="ba-sec">
        <div className="ba-head"><h2>The <em>core</em> collection</h2><a href="/brand/a/shop">Shop all peptides <Arrow size={14} /></a></div>
        <div className="ba-grid">{singles.map((p) => (<Tile key={p.slug} p={p} />))}</div>
      </section>

      <section className="ba-sec ba-lab">
        <h2 className="ba-center">Tested <em>before</em> it ships.<br />Published <u>after</u>.</h2>
        <div className="ba-lab-grid">
          <div className="ba-stack">
            <div className="open"><h3><Flask size={18} /> Independent lab testing</h3><p>{LAB_LINE} Every certificate of analysis lives in the COA library, searchable by product, so you can check it before you order.</p><a href="/coa">Open the COA library <Arrow size={14} /></a></div>
            <div><h3><Snow size={18} /> Cold-pack shipping</h3></div>
            <div><h3><Scale size={18} /> Weight-based dosing cards</h3></div>
          </div>
          <img src="/images/lab.webp" alt="Laboratory analyst preparing samples" width={1280} height={720} loading="lazy" />
        </div>
      </section>

      <section className="ba-sec" id="bundles">
        <div className="ba-head"><h2>Paired <em>sets</em></h2><a href="/brand/a/shop#bundles">All bundles <Arrow size={14} /></a></div>
        <div className="ba-bundles">
          {bundles.slice(0, 3).map((b) => (
            <a key={b.slug} className="ba-bundle" href={`/brand/a/p/${b.slug}`}>
              <div className="ba-bundle-img"><Vials p={b} /></div>
              <div className="ba-bundle-copy">
                <h3>{b.name}</h3>
                <p>{b.includes.map((i) => i.name).join(" + ")}</p>
                <span className="ba-bundle-price">{b.price}<em>View set <Arrow size={14} /></em></span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="ba-sec">
        <div className="ba-head"><h2>From the <em>journal</em></h2><a href="/blog">All articles <Arrow size={14} /></a></div>
        <div className="ba-posts">
          {articles.map((a) => (
            <a key={a.slug} href={`/blog/${a.slug}`} className="ba-post">
              <img src={a.image} alt={a.imageAlt} width={1280} height={720} loading="lazy" />
              <small>{a.category}</small><h3>{a.title}</h3>
            </a>
          ))}
        </div>
      </section>

      <section className="ba-sec ba-faq">
        <h2>You <em>ask,</em><br />we <u>answer.</u></h2>
        <div>{FAQ.map((f, i) => (<details key={f.q} open={i === 0}><summary><span>+</span>{f.q}</summary><p>{f.a}</p></details>))}</div>
      </section>
    </Shell>
  );
}
