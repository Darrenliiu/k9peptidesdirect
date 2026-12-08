export function MockBar({ dir, name }: { dir: "a" | "b" | "c"; name: string }) {
  const link = { color: "#9fd0ff", textDecoration: "underline" } as const;
  return (
    <div
      data-mockbar
      style={{
        position: "fixed", bottom: 12, left: "50%", transform: "translateX(-50%)", zIndex: 1000,
        background: "rgba(12,12,14,.9)", color: "#fff", font: "500 12px/1.2 system-ui, sans-serif",
        padding: "9px 14px", borderRadius: 999, display: "flex", gap: 10, alignItems: "center",
        boxShadow: "0 8px 24px rgba(0,0,0,.28)", whiteSpace: "nowrap", maxWidth: "calc(100vw - 24px)", overflow: "hidden",
      }}
    >
      <span>Mockup {dir.toUpperCase()} · {name}</span>
      <a href={`/brand/${dir}`} style={link}>Home</a>
      <a href={`/brand/${dir}/shop`} style={link}>Shop</a>
      <a href={`/brand/${dir}/p/bpc-157`} style={link}>Product</a>
      <a href="/brand" style={link}>All</a>
    </div>
  );
}
