/**
 * Responsive variants for the images in /public/images.
 * Each entry: [original width, ...generated variant widths]. Variants are named "<name>-w<width>.webp".
 * Paths in the catalog stay as they are; this only derives srcset/background variants from them.
 */
const VARIANTS: Record<string, number[]> = {
  "aod-9604": [1024, 480, 768],
  "b-complex": [1024, 480, 768],
  "bpc-157": [1024, 480, 768],
  "cognitive-pack": [1024, 480, 768],
  "glutathione": [1024, 480, 768],
  "goal-joint": [1152, 640, 960],
  "goal-performance": [1152, 640, 960],
  "goal-senior": [1152, 640, 960],
  "goal-surgery": [1152, 640, 960],
  "gut-healing": [1024, 480, 768],
  "hero-dog": [1280, 640, 960],
  "joint-pack": [1024, 480, 768],
  "lab": [1280, 640, 960],
  "nad": [1024, 480, 768],
  "performance-pack": [1024, 480, 768],
  "rehab": [1280, 640, 960],
  "run": [1280, 640, 960],
  "senior-pack": [1024, 480, 768],
  "starter-pack-vials": [1024, 480, 768],
  "starter-pack": [1024, 480, 768],
  "t1": [1024, 480, 768],
  "t2": [1024, 480, 768],
  "t3": [1024, 480, 768],
  "tb-500": [1024, 480, 768],
};

function parts(src: string) {
  const m = /^\/images\/([^/]+)\.webp$/.exec(src);
  if (!m) return null;
  const v = VARIANTS[m[1]];
  return v ? { name: m[1], orig: v[0], widths: v.slice(1) } : null;
}

/** srcset string for a /images/*.webp path, or undefined when no variants exist. */
export function srcSetFor(src: string): string | undefined {
  const p = parts(src);
  if (!p) return undefined;
  return [...p.widths.map((w) => `/images/${p.name}-w${w}.webp ${w}w`), `${src} ${p.orig}w`].join(", ");
}

/** Style for a page-head banner: full image by default, a small variant on phones (see .ban[style] in style.css; the largest generated variant is used up to 820px wide). */
export function banStyle(src: string): React.CSSProperties {
  const p = parts(src);
  const big = p ? p.widths[p.widths.length - 1] : undefined;
  const style: Record<string, string> = {
    backgroundImage: `url(${src})`,
    "--ban-sm": p && big ? `url(/images/${p.name}-w${big}.webp)` : `url(${src})`,
  };
  return style as React.CSSProperties;
}
