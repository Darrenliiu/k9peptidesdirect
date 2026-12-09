"""Glossy hex-paw mark geometry (upright, symmetric). 7 pointy-top hexes: 4 toes (r=30) + 3-hex pad (R=1.3r, shared edges).
All numbers in 'toe circumradius 30' units, y down. Outline = navy band of width w around every tile; pad tiles share one band."""
import math
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely import affinity

R_TOE = 30.0
R_PAD = R_TOE * 1.3
TOE_W = math.sqrt(3) * R_TOE
NAVY, PINK, PINK_TOP, PINK_BOT = "#0B2D5B", "#F48FB1", "#F9B8CF", "#EE7FA6"

def hexagon(cx, cy, r):
    return Polygon([(cx + r * math.cos(math.radians(90 + 60 * i)), cy + r * math.sin(math.radians(90 + 60 * i))) for i in range(6)])

def round_convex(poly, rho):
    return poly.buffer(-rho, join_style=2).buffer(rho, quad_segs=16) if rho > 0 else poly

def layout(w_frac=0.08, toe_gap=None, outer_dx=6.0, outer_y=-16.0, rho_frac=0.09):
    """Return dict(name -> sharp hex polygon), plus w and rho. w = outline width."""
    w = w_frac * TOE_W
    D = 2 * w                       # centre-line distance between toe hex and pad hex (visible gap = w)
    d = math.sqrt(3) * R_PAD
    pads = {"padTop": (0.0, 0.0), "padBL": (-d / 2, d * math.sqrt(3) / 2), "padBR": (d / 2, d * math.sqrt(3) / 2)}
    padpoly = {k: hexagon(x, y, R_PAD) for k, (x, y) in pads.items()}
    # inner toes: side by side over the pad's top hex, slightly apart; parallel to the pad's upper slanted edges
    half = TOE_W / 2
    gap_t = (toe_gap if toe_gap is not None else 1.2 * w)
    xc = half + gap_t / 2
    # solve yc so that distance(toe, padTop) == D
    lo, hi = -200.0, 0.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if hexagon(xc, mid, R_TOE).distance(padpoly["padTop"]) > D: lo = mid
        else: hi = mid
    yc = (lo + hi) / 2
    inner = {"innerL": (-xc, yc), "innerR": (xc, yc)}
    # outer toes: at height outer_y, as close as allowed to pad top hex and inner toe
    def ok(x, y):
        t = hexagon(x, y, R_TOE)
        return t.distance(padpoly["padTop"]) >= D and t.distance(hexagon(xc, yc, R_TOE)) >= D and t.distance(padpoly["padBR"]) >= D
    x = 20.0
    while not ok(x, outer_y): x += 0.05
    xo = x + outer_dx
    outer = {"outerL": (-xo, outer_y), "outerR": (xo, outer_y)}
    hexes = {}
    for k, (x_, y_) in {**inner, **outer}.items(): hexes[k] = hexagon(x_, y_, R_TOE)
    hexes.update(padpoly)
    return hexes, w, rho_frac * R_TOE
