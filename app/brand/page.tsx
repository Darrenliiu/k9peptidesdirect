import { MockBar } from "./MockBar";

export const metadata = { title: "Brand directions" };

const DIRS = [
  { k: "a", name: "Quiet Lab", line: "Editorial and calm. Warm paper, ink and mist blue; Instrument Sans with Instrument Serif italics.", sw: ["#FBFAF7", "#23201E", "#C9D7E3", "#EDEBE7"] },
  { k: "b", name: "Direct Standard", line: "Clinical e-commerce. White, indigo and cobalt with amber flags; Plus Jakarta Sans with JetBrains Mono data labels.", sw: ["#FFFFFF", "#141B34", "#1557FF", "#FFB020"] },
  { k: "c", name: "Dog Tag", line: "Bold lifestyle brand. Bone, charcoal and apricot over full-bleed photography; Bricolage Grotesque with IBM Plex Mono.", sw: ["#F2EDE4", "#141210", "#FF8A4C", "#E7DFD2"] },
];

export default function BrandIndex() {
  return (
    <div style={{ minHeight: "100vh", background: "#F4F4F2", padding: "48px 20px 100px", fontFamily: "system-ui, sans-serif", color: "#111" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <p style={{ margin: 0, fontSize: 12, letterSpacing: ".16em", textTransform: "uppercase", color: "#666" }}>K9 Peptides Direct · Brand reimagine · preview only</p>
        <div style={{ fontSize: "clamp(32px,5vw,56px)", fontWeight: 700, letterSpacing: "-.04em", margin: "10px 0 28px" }}>Three brand directions</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
          {DIRS.map((d) => (
            <div key={d.k} style={{ background: "#fff", borderRadius: 20, padding: 22, border: "1px solid #e5e5e2" }}>
              <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>{d.sw.map((c) => (<span key={c} style={{ width: 36, height: 36, borderRadius: 10, background: c, border: "1px solid #0001" }} />))}</div>
              <div style={{ fontSize: 13, color: "#777" }}>Direction {d.k.toUpperCase()}</div>
              <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-.03em" }}>{d.name}</div>
              <p style={{ color: "#555", fontSize: 14.5, lineHeight: 1.5 }}>{d.line}</p>
              <div style={{ display: "flex", gap: 14, fontWeight: 600, fontSize: 14 }}>
                <a href={`/brand/${d.k}`} style={{ textDecoration: "underline" }}>Homepage</a>
                <a href={`/brand/${d.k}/shop`} style={{ textDecoration: "underline" }}>Shop</a>
                <a href={`/brand/${d.k}/p/bpc-157`} style={{ textDecoration: "underline" }}>Product</a>
              </div>
            </div>
          ))}
        </div>
      </div>
      
    </div>
  );
}
