"""Builds the K9 Peptides Direct logo system (hex-paw mark + wordmark) as font-independent SVG paths.
Run: python3 scripts/brand/build_logo.py  (needs fontTools, uharfbuzz, cairosvg)"""
import io, math, os, json
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "brand")
os.makedirs(OUT, exist_ok=True)

# ---- single config: the wordmark text ----
WORD_BOLD, WORD_REG = "K9Peptides", "Direct"
TAGLINE = "PET PEPTIDE SOLUTIONS"
NAVY, PINK, PINK_DEEP, WHITE = "#0B2D5B", "#F48FB1", "#C2185B", "#FFFFFF"

FONT = "/usr/share/fonts/truetype/sand-box/google/Plus Jakarta Sans/PlusJakartaSans-VariableFont_wght.ttf"

def static(wght):
    f = instancer.instantiateVariableFont(TTFont(FONT), {"wght": wght})
    buf = io.BytesIO(); f.save(buf); data = buf.getvalue()
    return TTFont(io.BytesIO(data)), data

FONTS = {w: static(w) for w in (400, 600, 800)}

def text_path(text, wght, size, x0, y0, tracking=0.0):
    """Return (svg path d, advance width) for text with baseline at y0."""
    tt, data = FONTS[wght]
    upem = tt["head"].unitsPerEm
    face = hb.Face(data); font = hb.Font(face)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": True})
    gs = tt.getGlyphSet(); order = tt.getGlyphOrder()
    s = size / upem; x = 0; ds = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        pen = SVGPathPen(gs)
        gs[name].draw(TransformPen(pen, (s, 0, 0, -s, x0 + (x + pos.x_offset) * s, y0 - pos.y_offset * s)))
        ds.append(pen.getCommands())
        x += pos.x_advance + tracking * upem
    return " ".join(ds), (x - tracking * upem) * s

def hexagon(cx, cy, r, rot=90):
    pts = []
    for i in range(6):
        a = math.radians(rot + 60 * i)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def rot(p, c, deg):
    a = math.radians(deg); x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(a) - y * math.sin(a), c[1] + x * math.sin(a) + y * math.cos(a))

# ---- mark geometry v3: Darren's reference layout ----
# Seven pointy-top hexes (vertex at top and bottom), before tilt, centre (0,0), y down, r = circumradius:
#   inner toes  (-38,-100) and (38,-100), r 30      outer toes (-100,-45) and (100,-45), r 30
#   pad top     (0,-30), r 44                       pad bottom (-44,45) and (44,45), r 48
# Four separated toes arc over a tight three-hex pad; toes never touch anything.
# Then the whole mark is tilted 15 degrees clockwise (top leans right).
SPEC = {
    "innerL": (-38, -100, 30), "innerR": (38, -100, 30),
    "outerL": (-100, -45, 30), "outerR": (100, -45, 30),
    "padTop": (0, -30, 44),
    "padBL": (-44, 45, 48), "padBR": (44, 45, 48),
}
TILT = 15                      # degrees, clockwise
TOE_W = math.sqrt(3) * 30      # toe width across flats
SW = 0.06 * TOE_W              # uniform navy stroke ~6% of a toe's width
RR = 0.16 * 30                 # corner rounding (relative to toe r)

shapes = [[rot(p, (0, 0), TILT) for p in hexagon(x, y, r)] for x, y, r in SPEC.values()]
xs = [p[0] for s in shapes for p in s]; ys = [p[1] for s in shapes for p in s]
minx, maxx, miny, maxy = min(xs) - SW / 2, max(xs) + SW / 2, min(ys) - SW / 2, max(ys) + SW / 2
MW, MH = maxx - minx, maxy - miny

def rounded_poly(pts, rr):
    """Polygon path with quadratic rounded corners (rr = corner cut distance)."""
    n = len(pts); d = []
    for i in range(n):
        p = pts[i]; a = pts[i - 1]; b = pts[(i + 1) % n]
        def toward(q):
            vx, vy = q[0] - p[0], q[1] - p[1]; L = math.hypot(vx, vy); k = min(rr, L / 2) / L
            return (p[0] + vx * k, p[1] + vy * k)
        pa, pb = toward(a), toward(b)
        d.append(("M" if i == 0 else "L") + f"{pa[0]:.2f} {pa[1]:.2f}")
        d.append(f"Q{p[0]:.2f} {p[1]:.2f} {pb[0]:.2f} {pb[1]:.2f}")
    return " ".join(d) + " Z"

def shape_paths(dx=0, dy=0, k=1.0, subset=None):
    out = []
    for s in (shapes if subset is None else subset):
        pts = [((x - minx) * k + dx, (y - miny) * k + dy) for x, y in s]
        out.append(rounded_poly(pts, RR * k))
    return out

def mark_group(dx, dy, k, fill=PINK, stroke=NAVY, sw=SW):
    ds = " ".join(shape_paths(dx, dy, k))
    st = f' stroke="{stroke}" stroke-width="{sw * k:.2f}" stroke-linejoin="round"' if stroke else ""
    return f'<path d="{ds}" fill="{fill}"{st}/>'

# ---- small-size variant: same paw, fill only (no navy stroke) so 16/32px favicons stay crisp ----
def small_icon(size=512, rounded=True, frac=0.76):
    k = size * frac / max(MW, MH)
    dx, dy = (size - MW * k) / 2, (size - MH * k) / 2
    rr = size * 0.22 if rounded else 0
    body = f'<rect width="{size}" height="{size}" rx="{rr}" fill="{NAVY}"/>' + mark_group(dx, dy, k, PINK, None)
    return svg(size, size, body)

def svg(wd, ht, body, bg=None):
    b = f'<rect width="{wd:.0f}" height="{ht:.0f}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {wd:.2f} {ht:.2f}" width="{wd:.0f}" height="{ht:.0f}" role="img" aria-label="K9 Peptides Direct">{b}{body}</svg>'

def wordmark(x, base, size, color, color2=None):
    d1, a1 = text_path(WORD_BOLD, 800, size, x, base, -0.01)
    d2, a2 = text_path(WORD_REG, 400, size, x + a1, base, -0.01)
    return f'<path d="{d1}" fill="{color}"/><path d="{d2}" fill="{color2 or color}"/>', a1 + a2

files = {}
# mark
files["mark.svg"] = svg(MW, MH, mark_group(0, 0, 1))
# horizontal lockups
def horizontal(tag=True, dark=False):
    # v2: compact mark -> scale it up and centre it so its weight balances the wordmark
    H = 64 if tag else 52
    k = (60 if tag else 50) / MH; mw, mh = MW * k, MH * k
    size = 30; gap = 13; x = mw + gap
    txt = WHITE if dark else NAVY
    wm, adv = wordmark(x, 33 if tag else 38, size, txt)
    body = mark_group(0, (H - mh) / 2, k, PINK, WHITE if dark else NAVY) + wm
    width = x + adv + 2
    if tag:
        body += f'<rect x="{x:.2f}" y="42" width="{adv:.2f}" height="2.2" rx="1.1" fill="{PINK}"/>'
        td, ta = text_path(TAGLINE, 600, 9.6, x, 58, 0.22)
        body += f'<path d="{td}" fill="{PINK if dark else PINK_DEEP}"/>'
    return svg(max(width, 10), H, body)
files["logo-horizontal.svg"] = horizontal(True)
files["logo-horizontal-notag.svg"] = horizontal(False)
files["logo-horizontal-reverse.svg"] = horizontal(True, dark=True)
# stacked
def stacked():
    size = 34
    _, adv = wordmark(0, 0, size, NAVY)
    W = adv + 20; k = 92 / MH; mx = (W - MW * k) / 2
    mkh = MH * k  # drawn mark height (v3 fix: text used to be placed from the unscaled MH)
    body = mark_group(mx, 0, k)
    wm, _ = wordmark(10, mkh + 44, size, NAVY)
    body += wm
    body += f'<rect x="{W/2-60:.2f}" y="{mkh+58:.2f}" width="120" height="2.4" rx="1.2" fill="{PINK}"/>'
    td, ta = text_path(TAGLINE, 600, 11, 0, 0, 0.22)
    td, _ = text_path(TAGLINE, 600, 11, (W - ta) / 2, mkh + 80, 0.22)
    body += f'<path d="{td}" fill="{PINK_DEEP}"/>'
    return svg(W, mkh + 90, body)
files["logo-stacked.svg"] = stacked()
# app icon (navy rounded square)
def app_icon(size=512, rounded=True):
    k = size * 0.74 / max(MW, MH)
    dx, dy = (size - MW * k) / 2, (size - MH * k) / 2 + size * 0.01
    rr = size * 0.22 if rounded else 0
    body = f'<rect width="{size}" height="{size}" rx="{rr}" fill="{NAVY}"/>' + mark_group(dx, dy, k, PINK, None)
    return svg(size, size, body)
files["app-icon.svg"] = app_icon(512, True)
files["app-icon-square.svg"] = app_icon(512, False)
# OG image 1200x630
def og():
    W, H = 1200, 630
    k = 260 / MH; mw, mh = MW * k, MH * k
    body = f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>'
    body += f'<rect x="0" y="0" width="{W}" height="14" fill="{NAVY}"/><rect x="0" y="14" width="{W}" height="6" fill="{PINK}"/>'
    body += mark_group(90, (H - mh) / 2, k)
    x = 90 + mw + 56
    wm, adv = wordmark(x, 300, 66, NAVY); body += wm
    body += f'<rect x="{x}" y="326" width="{adv:.1f}" height="4" rx="2" fill="{PINK}"/>'
    d, _ = text_path("Canine peptides, verified.", 600, 38, x, 392); body += f'<path d="{d}" fill="{NAVY}"/>'
    d, _ = text_path("Third-party lab tested by ACS Laboratory. COAs published.", 400, 24, x, 440); body += f'<path d="{d}" fill="#4A5A75"/>'
    d, _ = text_path("K9PEPTIDESDIRECT.COM  ·  FOR RESEARCH USE ONLY", 600, 16, 90, 580, 0.16); body += f'<path d="{d}" fill="{PINK_DEEP}"/>'
    return svg(W, H, body)
files["og.svg"] = og()

for n, s in files.items():
    open(os.path.join(OUT, n), "w").write(s)

# rasters
import cairosvg
cairosvg.svg2png(bytestring=files["og.svg"].encode(), write_to=os.path.join(ROOT, "public", "images", "og-k9.png"), output_width=1200, output_height=630)
cairosvg.svg2png(bytestring=files["app-icon.svg"].encode(), write_to=os.path.join(ROOT, "app", "apple-icon.png"), output_width=180, output_height=180)
files["app-icon-small.svg"] = small_icon(512, True)
open(os.path.join(OUT, "app-icon-small.svg"), "w").write(files["app-icon-small.svg"])
cairosvg.svg2png(bytestring=files["app-icon-small.svg"].encode(), write_to=os.path.join(ROOT, "app", "icon.png"), output_width=32, output_height=32)
cairosvg.svg2png(bytestring=files["app-icon.svg"].encode(), write_to=os.path.join(OUT, "app-icon-512.png"), output_width=512, output_height=512)
from PIL import Image
frames = [Image.open(io.BytesIO(cairosvg.svg2png(bytestring=files["app-icon-small.svg"].encode(), output_width=n, output_height=n))).convert("RGBA") for n in (16, 32, 48)]
frames[-1].save(os.path.join(ROOT, "app", "favicon.ico"), format="ICO", sizes=[(16, 16), (32, 32), (48, 48)], append_images=frames[:-1])
open(os.path.join(ROOT, "public", "favicon.svg"), "w").write(files["app-icon-small.svg"])

# TS module for inline React logos
k = 0.62
ts = {
  "markViewBox": f"0 0 {MW:.2f} {MH:.2f}",
  "markPath": " ".join(shape_paths()),
  "markStroke": SW,
}
def word_only(size=30):
    d1, a1 = text_path(WORD_BOLD, 800, size, 0, size * 0.78, -0.01)
    d2, a2 = text_path(WORD_REG, 400, size, a1, size * 0.78, -0.01)
    return d1, d2, a1 + a2, size
d1, d2, adv, size = word_only()
ts.update({"wordBold": d1, "wordRegular": d2, "wordViewBox": f"0 -0.5 {adv:.2f} {size*1.05:.2f}", "wordText": WORD_BOLD + WORD_REG})
with open(os.path.join(ROOT, "components", "storefront", "logo-paths.ts"), "w") as f:
    f.write("// Generated by scripts/brand/build_logo.py — do not edit by hand.\n")
    for kk, v in ts.items():
        f.write(f"export const {kk} = {json.dumps(v)};\n")
print("ok", {n: len(s) for n, s in files.items()}, "mark", round(MW,1), round(MH,1))
