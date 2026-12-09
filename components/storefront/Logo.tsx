import { useId } from "react";
import { BRAND } from "@/lib/brand";
import { wordBold, wordRegular, wordViewBox } from "./logo-paths";
import { glossBottom, glossTop, markFlat, markGlossy, markTiny, type MarkVariant } from "./glossy-mark";

/**
 * Glossy hex-paw mark: seven pink hexagon tiles with a navy outline (pad tiles share outlines) and a white gloss crescent.
 * Size ladder: >= 27px glossy; 25-26px flat (same outline, no gloss); <= 24px tiny (heavier outline and gutters).
 * Nav mark: 35px desktop, 29px mobile (about 1.6x the wordmark cap height).
 * On dark backgrounds the navy outline merges into a navy surface, so the gutters read as gaps.
 */
const FLAT_MAX = 26;
const TINY_MAX = 24;

export function Mark({ size = 34, className, onDark = false }: { size?: number; onDark?: boolean; className?: string }) {
  const gid = "mk" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const v: MarkVariant = size <= TINY_MAX ? markTiny : size <= FLAT_MAX ? markFlat : markGlossy;
  const glossy = v === markGlossy;
  const fill = glossy ? `url(#${gid})` : BRAND.pink;
  return (
    <svg
      className={className ? `k9-mark ${className}` : "k9-mark"}
      width={(size * v.w) / v.h}
      height={size}
      viewBox={`0 0 ${v.w} ${v.h}`}
      aria-hidden
      focusable="false"
    >
      {glossy && (
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={glossTop} />
            <stop offset="1" stopColor={glossBottom} />
          </linearGradient>
        </defs>
      )}
      <path d={v.navy} fill={BRAND.navy} />
      {v.tiles.map((d, i) => (
        <path key={i} d={d} fill={fill} />
      ))}
      {glossy && v.gloss.map((d, i) => <path key={"g" + i} d={d} fill="#fff" fillOpacity={0.6} />)}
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
      <Mark size={35} onDark={light} />
      <Wordmark height={21} onDark={light} />
    </a>
  );
}
