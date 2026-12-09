import { BRAND } from "@/lib/brand";
import { markPath, markPathSmall, markViewBox, markViewBoxSmall, wordBold, wordRegular, wordViewBox } from "./logo-paths";

/** v5c hex-paw mark: seven flat blush-pink tiles separated by thin gutters, no outline (15° tilt). */
const SMALL_MAX = 32; // px: at or below this the mark uses the small-size cut and deep pink on light backgrounds

export function Mark({ size = 34, className, onDark = false }: { size?: number; onDark?: boolean; className?: string }) {
  const small = size <= SMALL_MAX;
  const vb = small ? markViewBoxSmall : markViewBox;
  const [, , w, h] = vb.split(" ").map(Number);
  const fill = small && !onDark ? BRAND.pinkDeep : BRAND.pink;
  return (
    <svg className={className ? `k9-mark ${className}` : "k9-mark"} width={(size * w) / h} height={size} viewBox={vb} aria-hidden focusable="false">
      <path d={small ? markPathSmall : markPath} fill={fill} />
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
