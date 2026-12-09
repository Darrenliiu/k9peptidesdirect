"""Builds all glossy-logo SVG fragments from glossy_geom. Import and use: mark_data(variant) -> dict."""
import math
from shapely.geometry import Polygon, MultiPolygon, Point
from shapely.ops import unary_union
from shapely import affinity
from glossy_geom import *

def _ring(coords, ox, oy, k, nd=2):
    pts = list(coords)[:-1]
    return "M" + " L".join(f"{(x-ox)*k:.{nd}f} {(y-oy)*k:.{nd}f}" for x, y in pts) + " Z"

def poly_d(g, ox=0, oy=0, k=1.0, nd=2, tol=0.03):
    g = g.simplify(tol, preserve_topology=True)
    polys = [g] if isinstance(g, Polygon) else list(g.geoms)
    out = []
    for p in polys:
        if p.is_empty or p.area < 1e-3: continue
        out.append(_ring(p.exterior.coords, ox, oy, k, nd))
        for i in p.interiors: out.append(_ring(i.coords, ox, oy, k, nd))
    return " ".join(out)

def mark_data(w_frac=0.08, rho_frac=0.09, gloss=True, nd=2, tol=0.02):
    hexes, w, rho = layout(w_frac=w_frac, rho_frac=rho_frac)
    tiles = {}
    for k, h in hexes.items():
        t = h.buffer(-w / 2, join_style=2)          # pink tile = hex inset by half the outline (neighbours then sit w apart)
        tiles[k] = round_convex(t, rho)
    navy = unary_union([t.buffer(w, quad_segs=16) for t in tiles.values()])
    minx, miny, maxx, maxy = navy.bounds
    W, H = maxx - minx, maxy - miny
    # scale so the mark is 100 units tall
    k = 100.0 / H
    d = dict(w=W * k, h=100.0, outline=w * k)
    d["navy"] = poly_d(navy, minx, miny, k, nd=nd, tol=tol)
    d["tiles"] = {n: poly_d(t, minx, miny, k, nd=nd, tol=tol) for n, t in tiles.items()}
    gl = {}
    if gloss:
        for n, t in tiles.items():
            bb = t.bounds; tw = bb[2] - bb[0]; cx, cy = t.centroid.coords[0]
            rc = 0.40 * tw                      # gloss circle radius (inside the tile's apothem)
            c1 = Point(cx, cy).buffer(rc, quad_segs=48)
            c2 = affinity.translate(Point(cx, cy).buffer(rc * 1.0, quad_segs=48), 0.11 * tw, 0.13 * tw)
            c = c1.difference(c2).intersection(t.buffer(-0.04 * tw))
            c = c.buffer(-0.012 * tw).buffer(0.012 * tw)
            gl[n] = poly_d(c, minx, miny, k, nd=nd, tol=tol)
    d["gloss"] = gl
    d["order"] = ["padBL", "padBR", "padTop", "outerL", "outerR", "innerL", "innerR"]
    return d

def mark_svg_inner(d, uid="g", flat=False, navy_fill=NAVY, flat_fill=PINK, gloss_opacity=0.6, id_prefix=None):
    """SVG elements (no <svg> wrapper) for a mark of height 100, origin 0,0."""
    s = ""
    if not flat:
        s += (f'<defs><linearGradient id="{uid}" x1="0" y1="0" x2="0" y2="1">'
              f'<stop offset="0" stop-color="{PINK_TOP}"/><stop offset="1" stop-color="{PINK_BOT}"/></linearGradient></defs>')
    s += f'<path d="{d["navy"]}" fill="{navy_fill}"/>'
    fill = flat_fill if flat else f"url(#{uid})"
    for n in d["order"]:
        s += f'<path d="{d["tiles"][n]}" fill="{fill}"/>'
    if not flat:
        for n in d["order"]:
            if n in d["gloss"] and d["gloss"][n]:
                s += f'<path d="{d["gloss"][n]}" fill="#FFFFFF" fill-opacity="{gloss_opacity}"/>'
    return s

def mark_svg(d, flat=False, pad=0.0, bg=None, navy_fill=NAVY):
    w, h = d["w"], d["h"]
    inner = mark_svg_inner(d, "mk", flat, navy_fill=navy_fill)
    b = f'<rect x="{-pad}" y="{-pad}" width="{w+2*pad:.2f}" height="{h+2*pad:.2f}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad:.2f} {-pad:.2f} {w+2*pad:.2f} {h+2*pad:.2f}" '
            f'width="{(w+2*pad)*5:.0f}" height="{(h+2*pad)*5:.0f}" role="img" aria-label="K9 Peptides Direct">{b}{inner}</svg>')
