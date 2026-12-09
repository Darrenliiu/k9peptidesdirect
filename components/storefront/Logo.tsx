import { BRAND } from "@/lib/brand";
import { markPath, markStroke, markViewBox, wordBold, wordRegular, wordViewBox } from "./logo-paths";

/** Tilted hex-paw mark: four hex toes over a three-hex pad, navy outline with blush-pink fill. */
export function Mark({ size = 34, onDark = false, className }: { size?: number; onDark?: boolean; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox={markViewBox} aria-hidden focusable="false">
      <path d={markPath} fill={BRAND.pink} stroke={onDark ? "#fff" : BRAND.navy} strokeWidth={markStroke} strokeLinejoin="round" />
    </svg>
  );
}

/** Back-compat alias used by older components. */
export function Paw({ className }: { className?: string }) {
  return <Mark className={className} size={30} />;
}

export function Wordmark({ height = 22, onDark = false }: { height?: number; onDark?: boolean }) {
  const [, , w, h] = wordViewBox.split(" ").map(Number);
  const color = onDark ? "#fff" : BRAND.navy;
  return (
    <svg className="wordmark" height={height} width={(height * w) / h} viewBox={wordViewBox} aria-hidden focusable="false">
      <path d={wordBold} fill={color} />
      <path d={wordRegular} fill={color} />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a className="logo" href="/" aria-label={`${BRAND.name} home`}>
      <Mark size={36} onDark={light} />
      <Wordmark height={21} onDark={light} />
    </a>
  );
}
