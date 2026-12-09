"""Build glossy-logo assets: SVG + transparent PNG. Run: python3 build_assets.py"""
import re, os, io, json, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cairosvg
from PIL import Image
import glossy_build as gb
from glossy_geom import NAVY, PINK

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.environ.get("K9_REPO", "/workspace/k9")
LP = open(os.path.join(REPO, "components/storefront/logo-paths.ts")).read()
def tsconst(n): return re.search(rf'export const {n} = "([^"]*)"', LP).group(1)
WORD_BOLD, WORD_REG, WORD_VB = tsconst("wordBold"), tsconst("wordRegular"), tsconst("wordViewBox")
WVB = [float(v) for v in WORD_VB.split()]

GLOSSY = gb.mark_data()                                 # outline 8% of toe width, gloss
FLAT = gb.mark_data(gloss=False)                        # same outlines, no gloss
TINY = gb.mark_data(w_frac=0.115, rho_frac=0.07, gloss=False)   # heavier outline/gaps for <=24px and the favicon

def save(name, svg, png_h=None, png_w=None, sub=None):
    os.makedirs(os.path.join(HERE, "svg"), exist_ok=True); os.makedirs(os.path.join(HERE, "png"), exist_ok=True)
    open(os.path.join(HERE, "svg", name + ".svg"), "w").write(svg)
    if png_h or png_w:
        cairosvg.svg2png(bytestring=svg.encode(), write_to=os.path.join(HERE, "png", name + ".png"), output_height=png_h, output_width=png_w)

def app_icon(d, flat, frac=0.70, rounded=True, size=512, uid="ai"):
    k = size * frac / d["w"]
    ox = (size - d["w"] * k) / 2; oy = (size - d["h"] * k) / 2 + size * 0.005
    inner = gb.mark_svg_inner(d, uid, flat, navy_fill=NAVY)
    rx = size * 0.2361 if rounded else 0
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">'
            f'<rect width="{size}" height="{size}" rx="{rx:.1f}" fill="{NAVY}"/>'
            f'<g transform="translate({ox:.2f} {oy:.2f}) scale({k:.4f})">{inner}</g></svg>')

def lockup(d, flat=False, word_color=NAVY, divider_color=NAVY, divider=False, uid="lk"):
    H = 100.0; m = 14.0
    gap = 30.0; dw = 2.4; dh = 68.0
    sw = 56.0 / WVB[3]                                   # wordmark scale: viewBox height 31.5 -> 56 units
    ww = WVB[2] * sw
    inner = gb.mark_svg_inner(d, uid, flat)
    x = m + d["w"] + gap
    body = f'<g transform="translate({m} {m})">{inner}</g>'
    if divider:
        body += f'<rect x="{x:.2f}" y="{m + (H-dh)/2:.2f}" width="{dw}" height="{dh}" rx="{dw/2}" fill="{divider_color}"/>'
        x += dw + gap
    ty = m + H / 2 - (WVB[3] * sw) / 2 - WVB[1] * sw
    body += (f'<g transform="translate({x:.2f} {ty:.2f}) scale({sw:.5f})"><path d="{WORD_BOLD}" fill="{word_color}"/>'
             f'<path d="{WORD_REG}" fill="{word_color}"/></g>')
    W = x + ww + m; Ht = H + 2 * m
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {Ht:.1f}" width="{W*4:.0f}" height="{Ht*4:.0f}" '
            f'role="img" aria-label="K9 Peptides Direct">{body}</svg>')

def build_assets():
    save("mark-glossy", gb.mark_svg(GLOSSY, False), png_h=1024)
    save("mark-flat", gb.mark_svg(FLAT, True), png_h=1024)
    save("mark-tiny", gb.mark_svg(TINY, True), png_h=1024)
    save("app-icon-glossy", app_icon(GLOSSY, False), png_h=1024)
    save("app-icon-flat", app_icon(FLAT, True), png_h=1024)
    save("app-icon-favicon", app_icon(TINY, True, frac=0.78, uid="fv"), png_h=1024)
    save("lockup-horizontal", lockup(GLOSSY), png_h=600)
    save("lockup-horizontal-white-wordmark", lockup(GLOSSY, word_color="#FFFFFF", divider_color="#FFFFFF"), png_h=600)
    save("lockup-horizontal-flat", lockup(FLAT, flat=True), png_h=600)
    save("lockup-horizontal-no-divider", lockup(GLOSSY, divider=False), png_h=600)

def ts_variant(d):
    return {"w": round(d["w"], 3), "h": 100, "navy": d["navy"], "tiles": [d["tiles"][n] for n in d["order"]],
            "gloss": [d["gloss"][n] for n in d["order"] if n in d["gloss"]]}

def stacked(d, uid="st"):
    mh = 100.0; m = 16.0; sw = 30.0 / WVB[3]; ww = WVB[2] * sw
    W = max(d["w"], ww) + 2 * m
    inner = gb.mark_svg_inner(d, uid, False)
    body = f'<g transform="translate({(W-d["w"])/2:.2f} {m})">{inner}</g>'
    ty = m + mh + 22 - WVB[1] * sw
    body += (f'<g transform="translate({(W-ww)/2:.2f} {ty:.2f}) scale({sw:.5f})"><path d="{WORD_BOLD}" fill="{NAVY}"/>'
             f'<path d="{WORD_REG}" fill="{NAVY}"/></g>')
    Ht = m + mh + 22 + 30 + m
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {Ht:.1f}" width="{W*4:.0f}" height="{Ht*4:.0f}" role="img" aria-label="K9 Peptides Direct">{body}</svg>')

def with_bg(svg, color):
    import re as _re
    m = _re.search(r'viewBox="([^"]+)"', svg); x, y, w, h = [float(v) for v in m.group(1).split()]
    return svg.replace(">", f'><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>', 1)

def og_svg():
    sys.path.insert(0, os.path.join(REPO, "scripts/brand"))
    import build_logo as bl
    W, H = 1200, 630; mh = 260.0; k = mh / GLOSSY["h"]
    inner = gb.mark_svg_inner(GLOSSY, "og", False)
    body = f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>'
    body += f'<rect x="0" y="0" width="{W}" height="14" fill="{NAVY}"/><rect x="0" y="14" width="{W}" height="6" fill="{PINK}"/>'
    body += f'<g transform="translate(90 {(H-mh)/2:.1f}) scale({k:.4f})">{inner}</g>'
    x = 90 + GLOSSY["w"] * k + 56
    wm, adv = bl.wordmark(x, 300, 66, NAVY); body += wm
    body += f'<rect x="{x:.1f}" y="326" width="{adv:.1f}" height="4" rx="2" fill="{PINK}"/>'
    d_, _ = bl.text_path("Canine peptides, verified.", 600, 38, x, 392); body += f'<path d="{d_}" fill="{NAVY}"/>'
    d_, _ = bl.text_path("Third-party lab tested by ACS Laboratory. COAs published.", 400, 24, x, 440); body += f'<path d="{d_}" fill="#4A5A75"/>'
    d_, _ = bl.text_path("K9PEPTIDESDIRECT.COM  ·  FOR RESEARCH USE ONLY", 600, 16, 90, 580, 0.16); body += f'<path d="{d_}" fill="{bl.PINK_DEEP}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{body}</svg>'

def write_site():
    B = os.path.join(REPO, "public/brand"); A = os.path.join(REPO, "app")
    def w(path, s): open(path, "w").write(s)
    w(f"{B}/mark.svg", gb.mark_svg(GLOSSY, False))
    w(f"{B}/app-icon.svg", app_icon(GLOSSY, False))
    w(f"{B}/app-icon-square.svg", app_icon(GLOSSY, False, rounded=False))
    fav = app_icon(TINY, True, frac=0.78, uid="fv")
    w(f"{B}/app-icon-small.svg", fav); w(os.path.join(REPO, "public/favicon.svg"), fav)
    lk = lockup(GLOSSY)
    w(f"{B}/logo-horizontal.svg", lk); w(f"{B}/logo-horizontal-notag.svg", lk)
    w(f"{B}/logo-horizontal-reverse.svg", with_bg(lockup(GLOSSY, word_color="#FFFFFF", divider_color="#FFFFFF"), NAVY))
    w(f"{B}/logo-stacked.svg", stacked(GLOSSY))
    og = og_svg(); w(f"{B}/og.svg", og)
    cairosvg.svg2png(bytestring=og.encode(), write_to=os.path.join(REPO, "public/images/og-k9.png"), output_width=1200, output_height=630)
    ai = app_icon(GLOSSY, False)
    cairosvg.svg2png(bytestring=ai.encode(), write_to=f"{A}/apple-icon.png", output_width=180, output_height=180)
    cairosvg.svg2png(bytestring=ai.encode(), write_to=f"{B}/app-icon-512.png", output_width=512, output_height=512)
    cairosvg.svg2png(bytestring=fav.encode(), write_to=f"{A}/icon.png", output_width=32, output_height=32)
    frames = [Image.open(io.BytesIO(cairosvg.svg2png(bytestring=fav.encode(), output_width=n, output_height=n))).convert("RGBA") for n in (16, 32, 48)]
    frames[-1].save(f"{A}/favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)], append_images=frames[:-1])
    # drop the superseded v5 construction exports from the live brand folder
    print("site assets written")

def write_ts(path):
    V = {"glossy": gb.mark_data(nd=1, tol=0.1), "flat": gb.mark_data(gloss=False, nd=1, tol=0.1),
         "tiny": gb.mark_data(w_frac=0.115, rho_frac=0.07, gloss=False, nd=1, tol=0.1)}
    out = ("// Generated by scripts/brand/glossy/build_assets.py — do not edit by hand.\n"
           "// Glossy hex-paw mark: navy outline layer + 7 pink tiles (+ gloss crescents). Every variant is 100 units tall.\n"
           "export type MarkVariant = { w: number; h: number; navy: string; tiles: string[]; gloss: string[] };\n")
    for n, d in V.items():
        out += f"export const mark{n.capitalize()}: MarkVariant = {json.dumps(ts_variant(d))};\n"
    out += 'export const glossTop = "#F9B8CF";\nexport const glossBottom = "#EE7FA6";\n'
    open(path, "w").write(out)

if __name__ == "__main__":
    build_assets()
    if "--site" in sys.argv:
        write_ts(os.path.join(REPO, "components/storefront/glossy-mark.ts")); write_site()
    print("ok")
