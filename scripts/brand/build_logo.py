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
    "outerL": (-80, -42, 30), "outerR": (80, -42, 30),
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



# =====================================================================================
# LOGO v5  —  flat, outline-free hex paw built on the golden ratio (v5c is the live mark)
# =====================================================================================
import sys
PHI = (1 + 5 ** 0.5) / 2
V5_OUT = os.environ.get("K9_LOGO_V5_OUT", "/workspace/k9-rebrand/logo-v5")

def _contact(c1, a1, theta, a2, g, slide=0.0):
    """centre of hexagon 2 (apothem a2) resting on face `theta` (deg) of hexagon 1, gutter g, slid along the face."""
    t = math.radians(theta); d = a1 + a2 + g
    return (c1[0] + d * math.cos(t) - slide * math.sin(t), c1[1] + d * math.sin(t) + slide * math.cos(t))

def v5_geometry(kind="a", g_exp=3.0, gutter=None):
    """Return dict(hexes=[(role, name, (cx, cy), rho, flat)], g=...) in y-UP coordinates, toe circumradius 1."""
    r = 1.0; a = r * math.sqrt(3) / 2; A = PHI * a; R = PHI * r
    g = gutter if gutter is not None else r / PHI ** g_exp
    hexes = []
    if kind in ("a", "c"):
        P0 = (0.0, 0.0)
        PR = _contact(P0, A, 300, A, g); PL = (-PR[0], PR[1])
        s = A + a + g; xi = a + g / 2
        u = (xi - s * 0.5) / (-math.sin(math.radians(60)))                # inner-toe slide along P0's 60deg face
        IT = _contact(P0, A, 60, a, g, u)
        xo = _contact(P0, A, 0, a, g)[0]
        sig = (xo - IT[0] - (2 * a + g) * math.cos(math.radians(300))) / (-math.sin(math.radians(300)))
        OT = _contact(IT, a, 300, a, g, sig)                              # outer toe on IT's 300deg face
        flat = False
        pads = [("padTop", P0), ("padL", PL), ("padR", PR)]
    else:
        C = (0.0, 0.0)
        PR = _contact(C, A, 330, A, g); PL = (-PR[0], PR[1])
        IT = (r + g / 2, A + a + g)                                        # inner toes sit on C's top face, corners kiss on the axis
        OT = _contact(IT, a, 330, a, g, -1 / PHI ** 2)
        flat = True
        pads = [("padTop", C), ("padL", PL), ("padR", PR)]
    for nm, c in pads: hexes.append(("pad", nm, c, R, flat))
    for nm, c in (("innerL", (-IT[0], IT[1])), ("innerR", IT), ("outerL", (-OT[0], OT[1])), ("outerR", OT)):
        hexes.append(("toe", nm, c, r, flat))
    return dict(hexes=hexes, g=g, r=r, a=a, A=A, R=R, flat=flat, kind=kind)

def _hex_pts(c, rho, flat):
    st = 0 if flat else 90
    return [(c[0] + rho * math.cos(math.radians(st + 60 * i)), c[1] + rho * math.sin(math.radians(st + 60 * i))) for i in range(6)]

def _round_poly(pts, rc, n=14):
    """Round every corner of a convex polygon with a circular arc of radius rc; returns a dense point list."""
    out = []; m = len(pts)
    for i in range(m):
        p = pts[i]; q = pts[i - 1]; s_ = pts[(i + 1) % m]
        v1 = (q[0] - p[0], q[1] - p[1]); v2 = (s_[0] - p[0], s_[1] - p[1])
        l1 = math.hypot(*v1); l2 = math.hypot(*v2)
        v1 = (v1[0] / l1, v1[1] / l1); v2 = (v2[0] / l2, v2[1] / l2)
        ang = math.acos(max(-1, min(1, v1[0] * v2[0] + v1[1] * v2[1])))      # interior angle
        t = rc / math.tan(ang / 2)
        bis = (v1[0] + v2[0], v1[1] + v2[1]); bl = math.hypot(*bis); bis = (bis[0] / bl, bis[1] / bl)
        cc = (p[0] + bis[0] * rc / math.sin(ang / 2), p[1] + bis[1] * rc / math.sin(ang / 2))
        a0 = math.atan2(p[1] + v1[1] * t - cc[1], p[0] + v1[0] * t - cc[0])
        a1_ = math.atan2(p[1] + v2[1] * t - cc[1], p[0] + v2[0] * t - cc[0])
        da = (a1_ - a0 + math.pi) % (2 * math.pi) - math.pi
        for k in range(n + 1):
            aa = a0 + da * k / n
            out.append((cc[0] + rc * math.cos(aa), cc[1] + rc * math.sin(aa)))
    return out

class V5Mark:
    """Rendered-geometry holder: polygons in y-DOWN px-free units, optional tilt, bbox-normalised."""
    def __init__(self, kind="a", tilt=0.0, g_exp=3.0, gutter=None, round_k=0.4):
        self.geo = v5_geometry(kind, g_exp, gutter); self.kind = kind; self.tilt = tilt
        g = self.geo["g"]; rc = round_k * g
        polys = []
        for role, nm, c, rho, flat in self.geo["hexes"]:
            pts = _round_poly(_hex_pts(c, rho, flat), rc) if rc > 0 else _hex_pts(c, rho, flat)
            polys.append((role, nm, [(x, -y) for x, y in pts]))               # flip to y-down
        if tilt:
            polys = [(ro, nm, [rot(p, (0, 0), tilt) for p in pts]) for ro, nm, pts in polys]
        xs = [p[0] for _, _, pts in polys for p in pts]; ys = [p[1] for _, _, pts in polys for p in pts]
        self.x0, self.y0 = min(xs), min(ys); self.w, self.h = max(xs) - min(xs), max(ys) - min(ys)
        self.polys = [(ro, nm, [(x - self.x0, y - self.y0) for x, y in pts]) for ro, nm, pts in polys]
    def group(self, x, y, height, pad_fill, toe_fill=None):
        k = height / self.h; toe_fill = toe_fill or pad_fill
        ds = {"pad": [], "toe": []}
        for ro, nm, pts in self.polys:
            ds[ro].append("M" + " L".join(f"{px * k + x:.3f} {py * k + y:.3f}" for px, py in pts) + " Z")
        out = f'<path d="{" ".join(ds["pad"])}" fill="{pad_fill}"/>' + f'<path d="{" ".join(ds["toe"])}" fill="{toe_fill}"/>'
        return out, self.w * k
    def svg(self, height, pad_fill, toe_fill=None, bg=None, margin=0.0):
        body, w = self.group(margin, margin, height, pad_fill, toe_fill)
        W, H = w + 2 * margin, height + 2 * margin
        b = f'<rect width="{W:.2f}" height="{H:.2f}" fill="{bg}"/>' if bg else ""
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.3f} {H:.3f}" width="{W:.0f}" height="{H:.0f}">{b}{body}</svg>'

MARKS = {"v5a": V5Mark("a"), "v5b": V5Mark("b", g_exp=2.5), "v5c": V5Mark("c", tilt=15.0)}
SMALL = {"v5a": V5Mark("a", g_exp=1.7, round_k=0.25), "v5b": V5Mark("b", g_exp=1.7, round_k=0.25), "v5c": V5Mark("c", tilt=15.0, g_exp=1.7, round_k=0.25)}
TONE = dict(light=(NAVY, PINK), dark=(PINK, PINK), small_light=(NAVY, PINK_DEEP))   # (pad, toe) fills on light / dark backgrounds
LABEL = {"v4": "v4 (current)", "v5a": "v5a  pointy-top", "v5b": "v5b  flat-top", "v5c": "v5c  v5a tilted 15°"}
SUB = {"v4": "outlined, 15° tilt", "v5a": "upright · mirror-symmetric · primary", "v5b": "upright · mirror-symmetric", "v5c": "optional / secondary"}

def _png(svg_str, path=None, w=None, h=None):
    import cairosvg
    from PIL import Image
    data = cairosvg.svg2png(bytestring=svg_str.encode(), output_width=w, output_height=h)
    im = Image.open(io.BytesIO(data)).convert("RGBA")
    if path: im.save(path)
    return im

MONO = "/usr/share/fonts/truetype/sand-box/google/JetBrains Mono/JetBrainsMono-VariableFont_wght.ttf"
def _pf(sz, wt=600, mono=False):
    from PIL import ImageFont
    f = ImageFont.truetype(MONO if mono else FONT, sz)
    try: f.set_variation_by_axes([wt])
    except Exception: pass
    return f

def _centroid_y(m):
    """area-weighted vertical centroid fraction (0 top .. 1 bottom) of the mark"""
    A_ = 0; cy = 0
    for _, _, pts in m.polys:
        a2 = 0; c2 = 0
        for i in range(len(pts)):
            x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % len(pts)]
            cr = x1 * y2 - x2 * y1; a2 += cr; c2 += (y1 + y2) * cr
        ar = a2 / 2; A_ += ar; cy += c2 / 6
    return cy / A_ / m.h

def v5_app_icon(m, size=512, rounded=True):
    h = min(size / PHI, 0.70 * size / (m.w / m.h))                      # mark height = icon / phi
    cyf = (0.5 + _centroid_y(m)) / 2                                      # optical centre: halfway between bbox centre and centroid
    w = m.w * h / m.h
    body, _ = m.group((size - w) / 2, size / 2 - cyf * h, h, PINK)
    rr = size / PHI ** 3 if rounded else 0
    return svg(size, size, f'<rect width="{size}" height="{size}" rx="{rr:.2f}" fill="{NAVY}"/>' + body)

def v5_lockup(m, dark=False, H=100.0, pad=None):
    """horizontal lockup, every spacing from phi: mark height H, cap height H/phi^2, gap H/phi^3"""
    cap = H / PHI ** 2; size_ = cap / 0.745; gap = H / PHI ** 3
    pf, tf = TONE["dark" if dark else "light"]
    w_ = m.w * H / m.h
    mk, _ = m.group(0, 0, H, pf, tf)
    base = H / 2 + cap / 2
    wm, adv = wordmark(w_ + gap, base, size_, WHITE if dark else NAVY)
    m_ = H * 0.12
    return svg(w_ + gap + adv + 2 * m_, H + 2 * m_, f'<g transform="translate({m_} {m_})">{mk}{wm}</g>', bg=NAVY if dark else WHITE)

def build_v5():
    from PIL import Image, ImageDraw
    os.makedirs(V5_OUT, exist_ok=True); os.makedirs(os.path.join(V5_OUT, "svg"), exist_ok=True)
    repo_v5 = os.path.join(ROOT, "public", "brand", "v5"); os.makedirs(repo_v5, exist_ok=True)
    for nm, m in MARKS.items():
        for tag, (pf, tf) in (("pink", (PINK, PINK)), ("two-tone", TONE["light"]), ("navy", (NAVY, NAVY)), ("white", (WHITE, WHITE))):
            f = m.svg(512, pf, tf)
            open(os.path.join(V5_OUT, "svg", f"mark-{nm}-{tag}.svg"), "w").write(f)
            if tag in ("pink", "two-tone"): open(os.path.join(repo_v5, f"mark-{nm}-{tag}.svg"), "w").write(f)
        open(os.path.join(V5_OUT, "svg", f"mark-{nm}-small-cut.svg"), "w").write(SMALL[nm].svg(512, *TONE["light"]))
        open(os.path.join(repo_v5, f"app-icon-{nm}.svg"), "w").write(v5_app_icon(m))
    v4 = open(os.path.join(OUT, "mark.svg")).read()
    v4_light = v4
    v4_dark = v4.replace(f'stroke="{NAVY}"', f'stroke="{WHITE}"')

    # -------- compare.png --------
    names = ["v4", "v5a", "v5b", "v5c"]
    CW_, PAD_ = 560, 36
    W = len(names) * CW_ + (len(names) + 1) * PAD_
    rows = [("On white · pad navy, toes pink", 590), ("On navy · solid pink #F48FB1", 590), ("Size ladder on white · 96 px, 32 px, 16 px, and the 16 px cell enlarged 6× (nearest-neighbour)", 250), ("Size ladder on navy", 250)]
    top = 150; Hh = top + sum(h + 34 for _, h in rows) + PAD_ * len(rows)
    im = Image.new("RGB", (W, Hh), "#F2F4F8"); dr = ImageDraw.Draw(im)
    dr.text((PAD_, 34), "K9 Peptides Direct · hex-paw mark v5 · flat, no outline, golden-ratio build", font=_pf(36, 800), fill=NAVY)
    dr.text((PAD_, 88), "pad hexagon : toe hexagon = φ  ·  one gutter g = r/φ³ (≈3.5% of mark width) between every pair  ·  every touching pair shares a parallel edge", font=_pf(19, 600, True), fill="#4A5876")
    y = top
    for ri, (title, rh) in enumerate(rows):
        dr.text((PAD_, y), title, font=_pf(20, 700), fill="#4A5876"); y += 34
        dark = ri in (1, 3)
        for ci, nm in enumerate(names):
            x = PAD_ + ci * (CW_ + PAD_)
            dr.rounded_rectangle([x, y, x + CW_, y + rh], 18, fill=NAVY if dark else "#FFFFFF")
            if ri in (0, 1):
                if nm == "v4": im_ = _png(v4_dark if dark else v4_light, h=400)
                else: im_ = _png(MARKS[nm].svg(400 if nm != "v5b" else 300, *TONE["dark" if dark else "light"]))
                im.paste(im_, (x + (CW_ - im_.width) // 2, y + 100 + (rh - 100 - im_.height) // 2), im_)
                dr.text((x + 24, y + 18), LABEL[nm], font=_pf(26, 800), fill=WHITE if dark else NAVY)
                dr.text((x + 24, y + 54), SUB[nm], font=_pf(17, 500), fill="#9FB0CC" if dark else "#6B7690")
            else:
                bgc = (11, 45, 91) if dark else (255, 255, 255)
                xx = x + 28; base_y = y + 30
                for px in (96, 32, 16):
                    if nm == "v4": svg_ = v4_dark if dark else v4_light
                    elif px < 40: svg_ = SMALL[nm].svg(px, *TONE["dark" if dark else "small_light"])
                    else: svg_ = MARKS[nm].svg(px, *TONE["dark" if dark else "light"])
                    g_ = _png(svg_, h=px)
                    cell = Image.new("RGBA", g_.size, bgc + (255,)); cell.alpha_composite(g_)
                    im.paste(cell.convert("RGB"), (xx, base_y + (96 - px) // 2 + 30))
                    if px == 16:
                        z = cell.convert("RGB").resize((cell.width * 6, 96), Image.NEAREST); im.paste(z, (xx + 40, base_y + 30))
                    xx += g_.width + 34
                dr.text((x + 24, y + 10), "" if nm == "v4" else ("32/16 px: small-size cut" + ("" if dark else ", toes #C2185B for contrast")), font=_pf(14, 600), fill=("#9FB0CC" if dark else "#6B7690"))
        y += rh + PAD_
    im.save(os.path.join(V5_OUT, "compare.png"))
    return im

def build_v5_lockups():
    from PIL import Image, ImageDraw
    names = ["v4", "v5a", "v5b", "v5c"]
    LW, RH, PAD_ = 1000, 330, 36
    icons = (256, 96, 48, 32, 16)
    IW = 256 + 96 + 48 + 32 + 16 + 5 * 28
    W = PAD_ + LW + PAD_ + LW + PAD_ + IW + PAD_
    top = 150; H = top + len(names) * (RH + PAD_) + 80
    im = Image.new("RGB", (W, H), "#F2F4F8"); dr = ImageDraw.Draw(im)
    dr.text((PAD_, 34), "Horizontal lockups + app icon · every spacing derived from the golden ratio", font=_pf(36, 800), fill=NAVY)
    dr.text((PAD_, 88), "mark height H  ·  wordmark cap height = H/φ²  ·  mark-to-word gap = H/φ³  ·  icon: mark height = icon/φ, corner radius = icon/φ³", font=_pf(19, 600, True), fill="#4A5876")
    y = top
    for nm in names:
        for ci, dark in enumerate((False, True)):
            if nm == "v4": svg_ = horizontal(False, dark); k_ = 3.0          # mark 50 -> 150 px
            else: svg_ = v5_lockup(MARKS[nm], dark); k_ = 1.5                  # mark H=100 -> 150 px
            g0 = _png(svg_); g_ = _png(svg_, w=int(g0.width * k_), h=int(g0.height * k_))
            bgc = NAVY if dark else "#FFFFFF"
            tile = Image.new("RGB", (LW, RH), bgc); tile.paste(g_.convert("RGB") if nm != "v4" else g_, ((LW - g_.width) // 2, (RH - g_.height) // 2), g_ if nm == "v4" else None)
            im.paste(tile, (PAD_ + ci * (LW + PAD_), y))
            dr.text((PAD_ + ci * (LW + PAD_) + 18, y + 14), LABEL[nm], font=_pf(22, 800), fill=WHITE if dark else NAVY)
        x = PAD_ + 2 * (LW + PAD_)
        dr.rounded_rectangle([x, y, x + IW, y + RH], 18, fill="#E4E9F2")
        xx = x + 28
        for sz in icons:
            if nm == "v4": svg_ = app_icon(512, True) if sz > 40 else small_icon(512, True)
            else: svg_ = v5_app_icon(MARKS[nm] if sz > 40 else SMALL[nm], 512)
            g_ = _png(svg_, w=sz, h=sz)
            im.paste(g_, (xx, y + (RH - sz) // 2 + 14), g_)
            xx += sz + 28
        y += RH + PAD_
    dr.text((PAD_, y + 6), "Icon sizes shown 256 / 96 / 48 / 32 / 16 px; 32 px and below use the small-size cut (gutter ≈2× wider, corners squarer) so the gutters survive the pixel grid.", font=_pf(17, 500), fill="#4A5876")
    im.save(os.path.join(V5_OUT, "lockups.png"))
    for nm in ("v5a", "v5b", "v5c"):
        open(os.path.join(V5_OUT, "svg", f"lockup-{nm}.svg"), "w").write(v5_lockup(MARKS[nm], False))
        open(os.path.join(V5_OUT, "svg", f"lockup-{nm}-reverse.svg"), "w").write(v5_lockup(MARKS[nm], True))
        open(os.path.join(V5_OUT, "svg", f"app-icon-{nm}.svg"), "w").write(v5_app_icon(MARKS[nm]))
        open(os.path.join(V5_OUT, "svg", f"app-icon-{nm}-small.svg"), "w").write(v5_app_icon(SMALL[nm]))

if "--v5" in sys.argv:
    build_v5_lockups()
def build_v5_construction(kind="a"):
    """Golden-ratio construction overlay for v5a (unit r = toe circumradius)."""
    import cairosvg
    from PIL import Image, ImageDraw
    d = v5_geometry(kind, 3.0); r = 1.0; a = d["a"]; A = d["A"]; R = d["R"]; g = d["g"]
    H = {nm: (c, rho) for ro, nm, c, rho, fl in d["hexes"]}
    allp = [p_ for ro, nm, c, rho, fl in d["hexes"] for p_ in _hex_pts(c, rho, fl)]
    X0, X1 = min(p_[0] for p_ in allp), max(p_[0] for p_ in allp); Y0, Y1 = min(p_[1] for p_ in allp), max(p_[1] for p_ in allp)
    CWD, CHT = 2640, 1340; K = 128.0; OX, OY = 760.0, 190 + Y1 * K          # P0 centre -> (OX, OY)
    T_ = lambda x, y: (OX + x * K, OY - y * K)
    sv = []
    add = sv.append
    # tinted hexes (flat fill) + thin geometry outline
    for ro, nm, c, rho, fl in d["hexes"]:
        pts = " ".join("%.1f,%.1f" % T_(*p_) for p_ in _hex_pts(c, rho, fl))
        add(f'<polygon points="{pts}" fill="{PINK}" fill-opacity="{0.55 if ro == "pad" else 0.40}" stroke="{NAVY}" stroke-width="1.6"/>')
    # circumcircles
    for ro, nm, c, rho, fl in d["hexes"]:
        cx, cy = T_(*c)
        hl = nm in ("padTop", "innerR")
        add(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rho * K:.1f}" fill="none" stroke="{PINK_DEEP if nm == "padTop" else NAVY}" stroke-width="{3 if hl else 1.0}" stroke-opacity="{1 if hl else 0.28}"/>')
    # phi ring series around the pad apex
    ox, oy = T_(0, 0)
    for k_, dash in ((R * PHI, "10 8"),):
        add(f'<circle cx="{ox:.1f}" cy="{oy:.1f}" r="{k_ * K:.1f}" fill="none" stroke="{PINK_DEEP}" stroke-width="2.4" stroke-dasharray="{dash}"/>')
    # axis + horizontal guides
    add(f'<line x1="{ox:.1f}" y1="{T_(0, Y1)[1] - 70:.1f}" x2="{ox:.1f}" y2="{T_(0, Y0)[1] + 70:.1f}" stroke="{NAVY}" stroke-width="1.8" stroke-dasharray="14 8"/>')
    gx0, gx1 = 40, 1500
    for yv, col in ((Y1, NAVY), (Y0, NAVY), (0.0, PINK_DEEP), (-R, PINK_DEEP)):
        add(f'<line x1="{gx0:.1f}" y1="{T_(0, yv)[1]:.1f}" x2="{gx1:.1f}" y2="{T_(0, yv)[1]:.1f}" stroke="{col}" stroke-width="1.4" stroke-dasharray="6 8" stroke-opacity="0.8"/>')
    # toe centres + pad centre dots
    for ro, nm, c, rho, fl in d["hexes"]:
        cx, cy = T_(*c); add(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="5.5" fill="{NAVY}"/>')
    # alignment guide: pad apex vertex -> inner toe face end (along the 60deg normal), length = g
    Vp = (0.0, R); Vt = (H["innerR"][0][0] + math.cos(math.radians(210)), H["innerR"][0][1] + math.sin(math.radians(210)))
    add(f'<line x1="{T_(*Vp)[0]:.1f}" y1="{T_(*Vp)[1]:.1f}" x2="{T_(Vp[0] + 1.6 * math.cos(math.radians(60)), Vp[1] + 1.6 * math.sin(math.radians(60)))[0]:.1f}" y2="{T_(Vp[0] + 1.6 * math.cos(math.radians(60)), Vp[1] + 1.6 * math.sin(math.radians(60)))[1]:.1f}" stroke="{PINK_DEEP}" stroke-width="2.4"/>')
    # shared edges (the contact segments) in bold navy
    def shared(h1, h2):
        (c1, r1), (c2, r2) = H[h1], H[h2]; P1 = _hex_pts(c1, r1, False); P2 = _hex_pts(c2, r2, False)
        return P1, P2
    # draw shared edge of OT with IT and P0 as bold ticks on the gutter midline
    def edge_mid(c1, rho1, c2, rho2):
        import itertools
        best = None
        P1 = _hex_pts(c1, rho1, False); P2 = _hex_pts(c2, rho2, False)
        E1 = [(P1[i], P1[(i + 1) % 6]) for i in range(6)]; E2 = [(P2[i], P2[(i + 1) % 6]) for i in range(6)]
        for e1 in E1:
            for e2 in E2:
                u = (e1[1][0] - e1[0][0], e1[1][1] - e1[0][1]); L = math.hypot(*u); u = (u[0] / L, u[1] / L)
                v = (e2[1][0] - e2[0][0], e2[1][1] - e2[0][1]); Lv = math.hypot(*v); v = (v[0] / Lv, v[1] / Lv)
                if abs(u[0] * v[0] + u[1] * v[1]) < 0.999: continue
                n = (-u[1], u[0])
                dist = abs((e2[0][0] - e1[0][0]) * n[0] + (e2[0][1] - e1[0][1]) * n[1])
                if abs(dist - g) > 1e-3: continue
                t1 = sorted([(p_[0] - e1[0][0]) * u[0] + (p_[1] - e1[0][1]) * u[1] for p_ in e2]); lo = max(0, t1[0]); hi = min(L, t1[1])
                if hi - lo > 1e-4: return ((e1[0][0] + u[0] * lo, e1[0][1] + u[1] * lo), (e1[0][0] + u[0] * hi, e1[0][1] + u[1] * hi), hi - lo, n)
        return None
    edges = {}
    for h1, h2 in (("padTop", "padL"), ("padL", "padR"), ("padTop", "innerR"), ("innerL", "innerR"), ("padTop", "outerR"), ("innerR", "outerR")):
        e = edge_mid(H[h1][0], H[h1][1], H[h2][0], H[h2][1])
        edges[(h1, h2)] = e
        if e:
            (xa, ya), (xb, yb) = T_(*e[0]), T_(*e[1])
            add(f'<line x1="{xa:.1f}" y1="{ya:.1f}" x2="{xb:.1f}" y2="{yb:.1f}" stroke="{NAVY}" stroke-width="7" stroke-linecap="round"/>')
    # gutter zoom-ring at the pad/lobe gutter
    e = edges[("padTop", "padR")] if edges.get(("padTop", "padR")) else None
    # golden rectangle legend (toe hex height 2r  x  pad hex height 2Rr)
    lx, ly, lk = 1360.0, 860.0, 60.0
    w_, h_ = 2 * r * lk, 2 * R * lk
    add(f'<rect x="{lx}" y="{ly}" width="{w_:.1f}" height="{h_:.1f}" fill="#fff" fill-opacity="0.8" stroke="{NAVY}" stroke-width="2"/>')
    # spiral: squares removed repeatedly
    x_, y_, w2, h2 = lx, ly, w_, h_
    for i in range(6):
        if i % 2 == 0:   # remove square at the bottom (width w2)
            sq = w2; add(f'<line x1="{x_:.1f}" y1="{y_ + h2 - sq:.1f}" x2="{x_ + w2:.1f}" y2="{y_ + h2 - sq:.1f}" stroke="{NAVY}" stroke-width="1.4"/>')
            add(f'<path d="M{x_:.1f} {y_ + h2 - sq:.1f} A{sq:.1f} {sq:.1f} 0 0 0 {x_ + sq:.1f} {y_ + h2:.1f}" fill="none" stroke="{PINK_DEEP}" stroke-width="2.6"/>')
            h2 -= sq
        else:
            sq = h2; add(f'<line x1="{x_ + w2 - sq:.1f}" y1="{y_:.1f}" x2="{x_ + w2 - sq:.1f}" y2="{y_ + h2:.1f}" stroke="{NAVY}" stroke-width="1.4"/>')
            add(f'<path d="M{x_ + w2 - sq:.1f} {y_ + h2:.1f} A{sq:.1f} {sq:.1f} 0 0 0 {x_ + w2:.1f} {y_ + h2 - sq:.1f}" fill="none" stroke="{PINK_DEEP}" stroke-width="2.6"/>')
            w2 -= sq
    doc = f'<svg xmlns="http://www.w3.org/2000/svg" width="{CWD * 2}" height="{CHT * 2}" viewBox="0 0 {CWD} {CHT}"><rect width="{CWD}" height="{CHT}" fill="#FFFFFF"/><rect x="1560" width="{CWD - 1560}" height="{CHT}" fill="#F2F4F8"/>{"".join(sv)}</svg>'
    im = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=doc.encode()))).convert("RGB").resize((CWD, CHT), Image.LANCZOS)
    dr = ImageDraw.Draw(im)
    F = lambda sz, wt=600, mono=False: _pf(sz, wt, mono)
    dr.text((60, 50), "v5a · golden-ratio construction", font=F(40, 800), fill=NAVY)
    dr.text((60, 104), "unit r = toe hexagon circumradius = toe edge   ·   thick navy = shared edge   ·   pink line = flush alignment", font=F(17, 500, True), fill="#4A5876")
    # callouts
    def lab(x, y, t, col=NAVY, sz=19, anchor="la", wt=600):
        dr.text((x, y), t, font=F(sz, wt, True), fill=col, anchor=anchor)
    cx_, cy_ = T_(*H["innerR"][0])
    lab(50, T_(0, Y1)[1] - 22, "mark top   y = %.3f" % Y1, NAVY, 18)
    lab(50, T_(0, Y0)[1] - 22, "mark bottom   y = %.3f" % Y0, NAVY, 18)
    lab(50, T_(0, 0)[1] - 22, "pad apex centre   y = 0", PINK_DEEP, 18)
    lab(50, T_(0, -R)[1] - 22, "pad apex bottom vertex   y = -φ", PINK_DEEP, 18)
    lab(OX + 10, T_(0, Y0)[1] + 52, "mirror axis  x = 0", NAVY, 18)
    # radii annotations
    px_, py_ = T_(*H["padTop"][0]); lab(px_ - 340 * 0, py_ + 18, "R = φ·r", PINK_DEEP, 22, "ma", 800)
    lab(cx_, cy_ - 0.35 * K, "r", NAVY, 22, "ma", 800)
    lab(ox - R * PHI * K * 0.707 - 8, oy + R * PHI * K * 0.707 + 6, "ring r·φ²", PINK_DEEP, 16, "ra")
    # edge-length labels
    for key, txt in ((("padTop", "padL"), "φ"), (("padL", "padR"), "φ"), (("padTop", "innerR"), "1"), (("innerL", "innerR"), "1"), (("padTop", "outerR"), "1/φ²"), (("innerR", "outerR"), "1/φ²")):
        e = edges.get(key)
        if not e: continue
        mx, my = T_((e[0][0] + e[1][0]) / 2 + e[3][0] * 0.42, (e[0][1] + e[1][1]) / 2 + e[3][1] * 0.42)
        mx2, my2 = T_((e[0][0] + e[1][0]) / 2 - e[3][0] * 0.42, (e[0][1] + e[1][1]) / 2 - e[3][1] * 0.42)
        # put the label on the side facing outward from the pad apex
        q = (mx, my) if (mx - ox) ** 2 + (my - oy) ** 2 > (mx2 - ox) ** 2 + (my2 - oy) ** 2 else (mx2, my2)
        if key == ("padL", "padR"): q = (ox, T_(0, -2.631)[1] + 0.34 * K)
        if key == ("innerL", "innerR"): q = (ox, T_(0, 2.3225)[1] - 0.05 * K)
        dr.rounded_rectangle([q[0] - 30, q[1] - 15, q[0] + 30, q[1] + 15], 8, fill="#FFFFFF", outline=NAVY, width=2)
        dr.text(q, txt, font=F(19, 700, True), fill=NAVY, anchor="mm")
    lab(lx - 20, ly - 56, "toe-hex height 2r", NAVY, 18); lab(lx - 20, ly - 36, "× pad-hex height 2φr", NAVY, 18)
    lab(lx - 20, ly + h_ + 10, "= 1 : φ golden rectangle", PINK_DEEP, 17, "la", 700)
    # right panel
    X = 1620; y = 60
    dr.text((X, y), "How it is built", font=F(34, 800), fill=NAVY); y += 66
    steps = [
        ("1", "Toe hexagon is the unit: r = 1 (circumradius = edge)."),
        ("2", "Pad hexagons are φ × the toe: R = φ·r = 1.618 (every dimension, incl. apothem and width)."),
        ("3", "One gutter everywhere: g = r/φ³ = 0.236 r = 3.50% of mark width. It is the gap between PARALLEL facing edges, never a corner kiss."),
        ("4", "Pad: apex hexagon on the axis; two hexagons hang off its lower faces and touch each other. Shared edges are full length, φ."),
        ("5", "Inner toes touch each other (x = a + g/2) and rest on the apex's 60°/120° faces. The slide that gets them there is exactly (φ-1)/2 = 1/(2φ): the toe's inner end lines up with the pad apex vertex (pink line)."),
        ("6", "Outer toes rest on the apex's vertical faces and the inner toes' faces. Both shared edges are 1/φ² = 0.382 long."),
        ("7", "Whole mark is built for x ≥ 0 and mirrored, so symmetry is exact. v5c only rotates the finished mark 15°."),
    ]
    import textwrap
    for n_, t in steps:
        dr.ellipse([X, y + 2, X + 34, y + 36], fill=NAVY); dr.text((X + 17, y + 19), n_, font=F(19, 800, True), fill="#FFFFFF", anchor="mm")
        for ln in textwrap.wrap(t, 70):
            dr.text((X + 52, y + 4), ln, font=F(20, 400, True), fill="#1F2D4A"); y += 31
        y += 14
    y += 8
    dr.text((X, y), "Golden-ratio checks", font=F(28, 800), fill=NAVY); y += 52
    gm = {k: v for k, v in zip(("W", "H"), (X1 - X0, Y1 - Y0))}
    itd = math.hypot(*H["innerR"][0]); otd = math.hypot(*H["outerR"][0])
    rows_ = [
        ("pad hex : toe hex (every dimension)", "1.6180", "φ", "exact"),
        ("gutter g = r/φ³", "0.2361 r", "3.5% of W", "exact"),
        ("inner toe edge flush with pad apex", "slide 1/(2φ)", "flush", "exact"),
        ("outer-toe shared edges", "0.3820", "1/φ²", "exact"),
        ("pad edge = toe edge + shoulder", "1 + 0.618", "φ = 1+1/φ", "exact"),
        ("apex-centre↓bottom : bottom↑apex-vertex", "%.4f" % ((-Y0) / (-Y0 - R)), "φ", "%.1f%% off" % abs(100 * ((-Y0) / (-Y0 - R) / PHI - 1))),
        ("inner-toe centre dist ÷ φ²r", "%.3f" % (itd / PHI ** 2), "1.000", "%.1f%% off" % abs(100 * (itd / PHI ** 2 - 1))),
        ("outer-toe centre dist ÷ φ²r", "%.3f" % (otd / PHI ** 2), "1.000", "%.1f%% off" % abs(100 * (otd / PHI ** 2 - 1))),
        ("mark H : W", "%.3f : 1" % ((Y1 - Y0) / (X1 - X0)), "not φ", "see note"),
    ]
    dr.text((X, y), "ratio", font=F(17, 700, True), fill="#6B7690"); dr.text((X + 500, y), "value", font=F(17, 700, True), fill="#6B7690"); dr.text((X + 700, y), "target", font=F(17, 700, True), fill="#6B7690"); dr.text((X + 860, y), "error", font=F(17, 700, True), fill="#6B7690"); y += 30
    for a_, b_, c_, d_ in rows_:
        dr.line([X, y - 4, CWD - 60, y - 4], fill="#D5DBE6", width=1)
        dr.text((X, y + 4), a_, font=F(17, 600, True), fill=NAVY); dr.text((X + 500, y + 4), b_, font=F(17, 700, True), fill=NAVY)
        dr.text((X + 700, y + 4), c_, font=F(17, 600, True), fill="#4A5876"); dr.text((X + 860, y + 4), d_, font=F(17, 700, True), fill=PINK_DEEP if "off" in d_ or "see" in d_ else "#0A7A4B"); y += 42
    y += 14
    for ln in textwrap.wrap("Note: the overall box is 6.74 × 7.57 (H:W 1.12), not φ. Forcing φ on the box would pull the toes off the shared edges, so φ is applied to the parts and spacing and the box is left as the result. Inside an app icon the mark is icon/φ tall.", 66):
        dr.text((X, y), ln, font=F(18, 400, True), fill="#4A5876"); y += 28
    im.save(os.path.join(V5_OUT, "construction.png"))

if "--v5" in sys.argv:
    build_v5_construction()
    build_v5()


# =====================================================================================
# v4 (previous, outlined, tilted) asset writer — reference only:  python3 scripts/brand/build_logo.py --v4-legacy
# =====================================================================================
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

def build_v4_legacy():
    files = {}
    # mark
    files["mark.svg"] = svg(MW, MH, mark_group(0, 0, 1))
    # horizontal lockups

# =====================================================================================
# LIVE LOGO v5c  —  default output of this script (Darren: "v5c looking good, with all pink on the tiles")
#   All seven tiles are solid blush pink #F48FB1 on every background; no outline; no navy pad.
#   Small-size cut (wider gutter) is used for favicons; on WHITE only, 16/32 px use deep pink #C2185B.
#   Golden-ratio spacing: wordmark cap height = mark height / phi^2, mark-to-word gap = mark height / phi^3.
# =====================================================================================
LIVE_MARK = MARKS["v5c"]
LIVE_SMALL = SMALL["v5c"]
CAP_RATIO = 0.745          # Plus Jakarta Sans cap height / em

def _mark_paths(m, x, y, height):
    """single compound path of all 7 tiles, height tall, top-left (x, y); returns (d, width)."""
    k = height / m.h
    ds = []
    for ro, nm, pts in m.polys:
        ds.append("M" + " L".join(f"{px * k + x:.3f} {py * k + y:.3f}" for px, py in pts) + " Z")
    return " ".join(ds), m.w * k

def _mark_path_el(m, x, y, height, fill):
    d, w = _mark_paths(m, x, y, height)
    return f'<path d="{d}" fill="{fill}" fill-rule="nonzero"/>', w

def live_mark_svg(small=False, fill=PINK):
    m = LIVE_SMALL if small else LIVE_MARK
    H = 240.0
    body, w = _mark_path_el(m, 0, 0, H, fill)
    return svg(w, H, body)

def live_horizontal(dark=False, tag=True, small=False):
    m = LIVE_SMALL if small else LIVE_MARK
    H = 64.0 if tag else 52.0                      # mark height
    cap = H / PHI ** 2; size_ = cap / CAP_RATIO; gap = H / PHI ** 3
    M = H / PHI ** 4                               # clear space around the lockup
    body, mw = _mark_path_el(m, M, M, H, PINK)
    x = M + mw + gap
    base = M + H / 2 + cap / 2
    wm, adv = wordmark(x, base, size_, WHITE if dark else NAVY)
    body += wm
    Wt = x + adv + M
    if tag:
        # pink rule + tagline under the wordmark, spaced by phi fractions of the mark height
        ry = base + cap / PHI ** 2 * 0.9
        body += f'<rect x="{x:.2f}" y="{ry:.2f}" width="{adv:.2f}" height="{H/40:.2f}" rx="{H/80:.2f}" fill="{PINK}"/>'
        td, ta = text_path(TAGLINE, 600, 8.6 * H / 60, x, ry + H / 5.2, 0.22)
        body += f'<path d="{td}" fill="{PINK if dark else PINK_DEEP}"/>'
        Ht = max(H + 2 * M, ry + H / 4.2)
    else:
        Ht = H + 2 * M
    return svg(Wt, Ht, body, bg=NAVY if dark else None)

def live_stacked():
    m = LIVE_MARK
    Hh = 100.0                                     # mark height
    cap = Hh / PHI ** 2; size_ = cap / CAP_RATIO
    _, adv = wordmark(0, 0, size_, NAVY)
    M = Hh / PHI ** 4
    W = max(m.w * Hh / m.h, adv) + 2 * M
    mw = m.w * Hh / m.h
    body, _ = _mark_path_el(m, (W - mw) / 2, M, Hh, PINK)
    gap = Hh / PHI ** 3                            # mark -> wordmark
    base = M + Hh + gap + cap
    wm, _ = wordmark((W - adv) / 2, base, size_, NAVY)
    body += wm
    ry = base + cap / PHI
    body += f'<rect x="{W/2-60:.2f}" y="{ry:.2f}" width="120" height="2.4" rx="1.2" fill="{PINK}"/>'
    td, ta = text_path(TAGLINE, 600, 11, 0, 0, 0.22)
    td, _ = text_path(TAGLINE, 600, 11, (W - ta) / 2, ry + cap / PHI * 1.6, 0.22)
    body += f'<path d="{td}" fill="{PINK_DEEP}"/>'
    return svg(W, ry + cap / PHI * 1.6 + M, body)

def live_app_icon(size=512, rounded=True, small=False):
    return v5_app_icon(LIVE_SMALL if small else LIVE_MARK, size, rounded)

def live_og():
    W, H = 1200, 630
    mh = 260.0
    body = f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>'
    body += f'<rect x="0" y="0" width="{W}" height="14" fill="{NAVY}"/><rect x="0" y="14" width="{W}" height="6" fill="{PINK}"/>'
    mk, mw = _mark_path_el(LIVE_MARK, 90, (H - mh) / 2, mh, PINK)
    body += mk
    x = 90 + mw + 56
    wm, adv = wordmark(x, 300, 66, NAVY); body += wm
    body += f'<rect x="{x}" y="326" width="{adv:.1f}" height="4" rx="2" fill="{PINK}"/>'
    d, _ = text_path("Canine peptides, verified.", 600, 38, x, 392); body += f'<path d="{d}" fill="{NAVY}"/>'
    d, _ = text_path("Third-party lab tested by ACS Laboratory. COAs published.", 400, 24, x, 440); body += f'<path d="{d}" fill="#4A5A75"/>'
    d, _ = text_path("K9PEPTIDESDIRECT.COM  ·  FOR RESEARCH USE ONLY", 600, 16, 90, 580, 0.16); body += f'<path d="{d}" fill="{PINK_DEEP}"/>'
    return svg(W, H, body)

def build_live_v5c():
    import cairosvg
    from PIL import Image
    files = {
        "mark.svg": live_mark_svg(),
        "logo-horizontal.svg": live_horizontal(False, True),
        "logo-horizontal-notag.svg": live_horizontal(False, False),
        "logo-horizontal-reverse.svg": live_horizontal(True, True),
        "logo-stacked.svg": live_stacked(),
        "app-icon.svg": live_app_icon(512, True),
        "app-icon-square.svg": live_app_icon(512, False),
        "app-icon-small.svg": live_app_icon(512, True, small=True),
        "og.svg": live_og(),
    }
    for n, s_ in files.items():
        open(os.path.join(OUT, n), "w").write(s_)
    cairosvg.svg2png(bytestring=files["og.svg"].encode(), write_to=os.path.join(ROOT, "public", "images", "og-k9.png"), output_width=1200, output_height=630)
    cairosvg.svg2png(bytestring=files["app-icon.svg"].encode(), write_to=os.path.join(ROOT, "app", "apple-icon.png"), output_width=180, output_height=180)
    cairosvg.svg2png(bytestring=files["app-icon.svg"].encode(), write_to=os.path.join(OUT, "app-icon-512.png"), output_width=512, output_height=512)
    cairosvg.svg2png(bytestring=files["app-icon-small.svg"].encode(), write_to=os.path.join(ROOT, "app", "icon.png"), output_width=32, output_height=32)
    frames = [Image.open(io.BytesIO(cairosvg.svg2png(bytestring=files["app-icon-small.svg"].encode(), output_width=n, output_height=n))).convert("RGBA") for n in (16, 32, 48)]
    frames[-1].save(os.path.join(ROOT, "app", "favicon.ico"), format="ICO", sizes=[(16, 16), (32, 32), (48, 48)], append_images=frames[:-1])
    open(os.path.join(ROOT, "public", "favicon.svg"), "w").write(files["app-icon-small.svg"])
    # TS module for inline React logos (fill only: markStroke = 0)
    d, w = _mark_paths(LIVE_MARK, 0, 0, LIVE_MARK.h)
    ds_, ws_ = _mark_paths(LIVE_SMALL, 0, 0, LIVE_SMALL.h)
    d1, a1 = text_path(WORD_BOLD, 800, 30, 0, 30 * 0.78, -0.01)
    d2, a2 = text_path(WORD_REG, 400, 30, a1, 30 * 0.78, -0.01)
    ts = {
        "markViewBox": f"0 0 {LIVE_MARK.w:.2f} {LIVE_MARK.h:.2f}",
        "markPath": d,
        "markStroke": 0,
        "markPathSmall": ds_,
        "markViewBoxSmall": f"0 0 {LIVE_SMALL.w:.2f} {LIVE_SMALL.h:.2f}",
        "wordBold": d1, "wordRegular": d2,
        "wordViewBox": f"0 -0.5 {a1 + a2:.2f} {30*1.05:.2f}",
        "wordText": WORD_BOLD + WORD_REG,
    }
    with open(os.path.join(ROOT, "components", "storefront", "logo-paths.ts"), "w") as f:
        f.write("// Generated by scripts/brand/build_logo.py — do not edit by hand. Mark: v5c (flat, all pink, no outline).\n")
        for kk, v in ts.items():
            f.write(f"export const {kk} = {json.dumps(v)};\n")
    print("v5c live assets written; mark", round(LIVE_MARK.w, 1), "x", round(LIVE_MARK.h, 1))

if "--v4-legacy" in sys.argv:
    build_v4_legacy()
elif "--v5" not in sys.argv and __name__ == "__main__":
    build_live_v5c()
