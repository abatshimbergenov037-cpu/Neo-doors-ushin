#!/usr/bin/env python3
"""Neo Doors dizayn: bambuk panel teksturaların jasaydı.

Hár tekstura — bir panel listi (1220 x 2800 mm), 768 x 1760 piksel (1 piksel ~ 1,6 mm).
Nátiyje: dizayn/tex/<id>.jpg hám kishi núsqası dizayn/tex/m/<id>.jpg.

    python3 tools/dizayn/textures.py            # hámmesi
    python3 tools/dizayn/textures.py kalakatta  # tek usı tekstura

Kerek: Python 3, numpy, scipy, Pillow. Teksturalar procedural (kod penen sızılǵan),
basqa birewdiń súwreti joq.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

W, H = 768, 1760
MM = 1220.0 / W  # millimetr bir pikselde
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'dizayn', 'tex')

YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


# ---------------------------------------------------------------- noise
def vnoise(rng, yy, xx, cy, cx=None):
    """Value noise: random tor hár cy/cx pikselde, kubik interpolyaciya. ~[0, 1]."""
    cx = cy if cx is None else cx
    y = yy / cy
    x = xx / cx
    y0, x0 = float(y.min()), float(x.min())
    gh = int(np.ceil(float(y.max()) - y0)) + 8
    gw = int(np.ceil(float(x.max()) - x0)) + 8
    g = rng.random((gh, gw)).astype(np.float32)
    return ndimage.map_coordinates(g, [y - y0 + 4, x - x0 + 4], order=3, mode='mirror').astype(np.float32)


def fbm(rng, yy, xx, cy, cx=None, octaves=5, gain=0.5, lac=2.0):
    cx = cy if cx is None else cx
    s = np.zeros_like(yy)
    a, tot = 1.0, 0.0
    for _ in range(octaves):
        s += a * vnoise(rng, yy, xx, cy, cx)
        tot += a
        a *= gain
        cy /= lac
        cx /= lac
    return s / tot


def norm(a, lo=1, hi=99):
    p0, p1 = np.percentile(a, [lo, hi])
    return np.clip((a - p0) / (p1 - p0 + 1e-6), 0, 1)


def ss(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def rot(yy, xx, deg):
    a = np.deg2rad(deg)
    u = xx * np.cos(a) + yy * np.sin(a)
    v = -xx * np.sin(a) + yy * np.cos(a)
    return v, u  # (along-perp, along)


def C(hexs):
    hexs = hexs.lstrip('#')
    return np.array([int(hexs[i:i + 2], 16) / 255.0 for i in (0, 2, 4)], np.float32)


def mix(a, b, t):
    t = t[..., None] if np.ndim(t) == 2 else t
    return a * (1 - t) + b * t


def grain(rng, amt=0.012):
    return (rng.standard_normal((H, W)).astype(np.float32) * amt)[..., None]


# ---------------------------------------------------------------- marble
def marble(seed, base, base2, vein, vein2=None, angle=60, warp=240, thick=14,
           major=1.0, minor=0.45, cloud=0.35, stretch=3.0, cell=520, gold=None, dark=False, halo=0.35):
    rng = np.random.default_rng(seed)
    wy = fbm(rng, YY, XX, 330, octaves=5) - 0.5
    wx = fbm(rng, YY, XX, 330, octaves=5) - 0.5
    Y = YY + warp * wy
    X = XX + warp * wx
    v, u = rot(Y, X, angle)

    cl = norm(fbm(rng, YY + 80 * wy, XX + 80 * wx, 420, octaves=6))
    col = mix(base, base2, cl * cloud * 2)

    # major veins: iso-contour of stretched noise, thickness fades in and out
    n1 = fbm(rng, v, u, cell, cell * stretch, octaves=5, gain=0.55)
    r1 = 1 - np.abs(2 * n1 - 1.0) * 1.0
    fade = ss(0.3, 0.7, fbm(rng, YY, XX, 500, octaves=3))
    vm = np.clip(r1, 0, 1) ** thick * (0.35 + 0.65 * fade) * major
    # soft halo around major veins
    halo = np.clip(r1, 0, 1) ** (thick / 4) * (0.3 + 0.7 * fade) * major * halo

    # minor veins: more of them, thinner, fainter
    n2 = fbm(rng, v + 37, u, cell * 0.45, cell * 0.45 * stretch, octaves=5, gain=0.6)
    r2 = 1 - np.abs(2 * n2 - 1.0)
    fade2 = ss(0.35, 0.75, fbm(rng, YY, XX, 260, octaves=3))
    vn = np.clip(r2, 0, 1) ** (thick * 2.2) * fade2 * minor

    v2c = vein if vein2 is None else vein2
    col = mix(col, vein, np.clip(halo, 0, 1) * 0.45)
    col = mix(col, v2c, np.clip(vn, 0, 1))
    col = mix(col, vein, np.clip(vm, 0, 1))
    if gold is not None:
        # gold glints along the edge of the major veins
        ge = np.clip(r1, 0, 1) ** (thick * 0.55) - np.clip(r1, 0, 1) ** (thick * 1.6)
        col = mix(col, gold, np.clip(ge * 1.6 * (0.3 + 0.7 * fade) * major, 0, 1))
    col += grain(rng, 0.010 if not dark else 0.006)
    return col


def onyx(seed, cols, angle=20, warp=260, bands=7.0, glow=0.25):
    rng = np.random.default_rng(seed)
    wy = fbm(rng, YY, XX, 300, octaves=6) - 0.5
    wx = fbm(rng, YY, XX, 300, octaves=6) - 0.5
    v, u = rot(YY + warp * wy, XX + warp * wx, angle)
    n = fbm(rng, v, u, 520, 1300, octaves=6, gain=0.55)
    t = (n * bands) % 1.0
    t = 0.5 - 0.5 * np.cos(t * 2 * np.pi)
    fine = fbm(rng, v, u, 60, 400, octaves=3)
    t = np.clip(t * 0.85 + fine * 0.25 - 0.05, 0, 1)
    k = len(cols) - 1
    idx = np.clip(t * k, 0, k - 1e-4)
    i0 = idx.astype(int)
    f = idx - i0
    pal = np.stack(cols)
    col = pal[i0] * (1 - f[..., None]) + pal[i0 + 1] * f[..., None]
    lum = norm(fbm(rng, YY, XX, 600, octaves=3))
    col = col * (1 - glow + glow * 1.6 * lum[..., None])
    # thin crystalline veins
    n2 = fbm(rng, v, u, 200, 700, octaves=4)
    r2 = np.clip(1 - np.abs(2 * n2 - 1), 0, 1) ** 30
    col = mix(col, np.ones(3, np.float32), r2 * 0.5)
    return col + grain(rng, 0.008)


def travertine(seed, base, dark):
    rng = np.random.default_rng(seed)
    wy = fbm(rng, YY, XX, 200, octaves=4) - 0.5
    Y = YY + 60 * wy
    layers = fbm(rng, Y, XX, 22, 900, octaves=5, gain=0.6)
    layers = norm(layers)
    col = mix(base, dark, layers * 0.55)
    cloud = norm(fbm(rng, YY, XX, 400, octaves=4))
    col = col * (0.94 + 0.1 * cloud[..., None])
    # pits: small elongated holes along the layers
    p = vnoise(rng, Y, XX, 5, 22)
    pits = ss(0.80, 0.9, p) * ss(0.45, 0.7, fbm(rng, YY, XX, 120, octaves=2))
    col = mix(col, dark * 0.75, pits * 0.8)
    return col + grain(rng, 0.012)


# ---------------------------------------------------------------- wood
def wood(seed, light, dark, period=13.0, contrast=0.5, fibers=0.3, pores=0.0, knots=0,
         center=0.5, d0=40.0, slope=0.22, drift=120, rnoise=0.9, dnoise=70):
    """Flat-sawn veneer: annual rings of a log cut by a plane. The plane moves away from the
    pith along the board (d0 + slope*y), so the rings meet it as nested arches ("cathedral")
    in the middle and as straight grain at the sides. Large d0 / small slope: straight grain."""
    rng = np.random.default_rng(seed)
    y1 = YY[:, :1]
    cx = W * center + drift * (fbm(rng, y1, y1 * 0, 1100, octaves=3) - 0.5)
    depth = d0 + slope * (H - y1) + dnoise * (fbm(rng, y1, y1 * 0, 500, octaves=3) - 0.5)
    depth = np.maximum(depth, 4)
    wx = fbm(rng, YY, XX, 420, 160, octaves=4) - 0.5
    X = XX + 22 * wx
    d = np.sqrt((X - cx) ** 2 + depth ** 2)
    # uneven ring widths (a function of the radius only), then a little wobble
    d = d + 2.2 * period * (vnoise(rng, d, d * 0, period * 2.7) - 0.5)
    ring = d / period + rnoise * (fbm(rng, YY, XX, 700, 300, octaves=3) - 0.5)
    t = ring % 1.0
    # latewood: darker band, soft on both sides
    band = ss(0.45, 0.85, t) * (1 - ss(0.88, 1.0, t))
    width_var = fbm(rng, YY, XX, 300, 120, octaves=2)
    band = band * (0.6 + 0.6 * width_var)
    low = norm(fbm(rng, YY, XX, 600, 300, octaves=3))
    fib = vnoise(rng, YY, XX, 140, 1.1)
    fib2 = vnoise(rng, YY, XX, 40, 0.8)
    tt = contrast * band + fibers * (fib * 0.6 + fib2 * 0.4) + 0.22 * low
    tt = norm(tt, 0.5, 99.5)
    col = mix(light, dark, tt)
    if pores:
        pr = vnoise(rng, YY, XX, 9, 0.9)
        col = mix(col, dark * 0.7, ss(0.82, 0.95, pr) * pores)
    for _ in range(knots):
        ky, kx = rng.uniform(300, H - 300), rng.uniform(150, W - 150)
        dd = np.sqrt(((YY - ky) / 2.0) ** 2 + (XX - kx) ** 2)
        col = mix(col, dark * 0.55, np.exp(-(dd / 14) ** 2) * 0.9)
    return col + grain(rng, 0.008)


# ---------------------------------------------------------------- stone & other
def concrete(seed, base, var=0.10, pores=0.6, trowel=0.0):
    rng = np.random.default_rng(seed)
    c1 = fbm(rng, YY, XX, 500, octaves=7, gain=0.55)
    c2 = fbm(rng, YY, XX, 60, octaves=4)
    t = norm(c1) * 0.75 + norm(c2) * 0.25
    col = base[None, None, :] * (1 - var + 2 * var * t[..., None])
    if trowel:
        v, u = rot(YY, XX, 25)
        tr = fbm(rng, v, u, 30, 260, octaves=3)
        col = col * (1 - trowel * 0.5 + trowel * tr[..., None])
    if pores:
        p = vnoise(rng, YY, XX, 2.4)
        hole = ss(0.86, 0.95, p) * ss(0.3, 0.7, vnoise(rng, YY, XX, 90))
        col = col * (1 - 0.45 * pores * hole[..., None])
    return col + grain(rng, 0.014)


def terrazzo(seed, base, chips):
    rng = np.random.default_rng(seed)
    bg = concrete(seed, base, var=0.05, pores=0.2)
    img = Image.fromarray((np.clip(bg, 0, 1) * 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    for _ in range(2600):
        c = chips[rng.integers(len(chips))]
        r = rng.choice([2.0, 3.0, 4.0, 6.0, 9.0], p=[0.35, 0.3, 0.2, 0.1, 0.05])
        cx, cy = rng.uniform(0, W), rng.uniform(0, H)
        k = rng.integers(4, 7)
        ang = np.sort(rng.uniform(0, 2 * np.pi, k))
        pts = [(cx + r * rng.uniform(0.6, 1.3) * np.cos(a), cy + r * rng.uniform(0.6, 1.3) * np.sin(a)) for a in ang]
        cc = np.clip(c * rng.uniform(0.85, 1.1), 0, 1)
        d.polygon(pts, fill=tuple(int(x * 255) for x in cc))
    img = img.filter(ImageFilter.GaussianBlur(0.5))
    return np.asarray(img).astype(np.float32) / 255 + grain(rng, 0.006)


def brick(seed, light, dark, mortar, bw=250, bh=65, joint=11, rough=0.18):
    rng = np.random.default_rng(seed)
    bwp, bhp, jp = bw / MM, bh / MM, joint / MM
    row = np.floor(YY / (bhp + jp))
    off = (row % 2) * (bwp + jp) / 2
    xr = XX + off
    col_i = np.floor(xr / (bwp + jp))
    lx = xr - col_i * (bwp + jp)
    ly = YY - row * (bhp + jp)
    # per brick random tone
    key = (row * 131 + col_i * 17).astype(np.int64)
    tone = (np.sin(key * 12.9898) * 43758.5453) % 1.0
    tone2 = (np.sin(key * 78.233) * 12345.678) % 1.0
    surf = fbm(rng, YY, XX, 40, octaves=4)
    c = mix(light, dark, np.clip(tone * 0.7 + surf * rough * 2 - rough * 0.5, 0, 1))
    c = c * (0.92 + 0.12 * tone2[..., None])
    # rough edges of brick
    edge = fbm(rng, YY, XX, 6, octaves=2) * 3.0
    inside = (lx > jp + edge - 1.5) & (ly > jp + edge - 1.5)
    soft = np.clip(np.minimum(lx - jp, ly - jp) / 2.0, 0, 1) * inside
    mt = mortar[None, None, :] * (0.9 + 0.15 * fbm(rng, YY, XX, 8, octaves=2)[..., None])
    col = mix(mt, c, soft)
    # shadow under each brick (light from above)
    sh = ss(0, jp, ly) * (1 - ss(jp, jp + 3, ly))
    col = col * (1 - 0.25 * (ly < jp)[..., None] * (1 - sh[..., None]))
    return col + grain(rng, 0.016)


def metal(seed, base, hi, lo):
    rng = np.random.default_rng(seed)
    streak = vnoise(rng, YY, XX, 0.9, 320) * 0.6 + vnoise(rng, YY, XX, 2.5, 900) * 0.4
    sweep = norm(fbm(rng, YY, XX, 900, 500, octaves=3))
    t = np.clip(0.55 * sweep + 0.45 * streak, 0, 1)
    col = mix(lo, hi, t)
    col = col * 0.5 + base * 0.5 * (0.8 + 0.4 * t[..., None])
    return col + grain(rng, 0.006)


# ---------------------------------------------------------------- catalog
T = {
    # mramor
    'kalakatta': lambda: marble(11, C('f5f3ef'), C('e9e5de'), C('59544e'), C('9c958c'), angle=58, thick=16, major=1.0, minor=0.55, halo=0.18, gold=C('a88a58')),
    'karrara': lambda: marble(12, C('eceae6'), C('d9d7d3'), C('8d8c8a'), C('a9a8a6'), angle=35, thick=16, major=0.55, minor=0.6, warp=300, cloud=0.6),
    'statuario': lambda: marble(13, C('f6f3ee'), C('ebe5dc'), C('b48c4a'), C('c9b28a'), angle=70, thick=18, major=0.9, minor=0.4, halo=0.08, cloud=0.2, gold=C('d8b066')),
    'neru': lambda: marble(14, C('17181a'), C('25262a'), C('e7e4de'), C('8e8b86'), angle=48, thick=22, major=0.95, minor=0.55, cloud=0.5, dark=True),
    'grigio': lambda: marble(15, C('7d7c7a'), C('6a6967'), C('e8e6e2'), C('b5b3af'), angle=62, thick=18, major=0.8, minor=0.6, cloud=0.5),
    'emperador': lambda: marble(16, C('5b4130'), C('3f2c21'), C('d9c4a6'), C('9a7a5e'), angle=40, thick=24, major=0.7, minor=0.9, warp=320, cloud=0.6, dark=True),
    'oniks-bal': lambda: onyx(17, [C('f6e3b0'), C('e5b766'), C('c98a32'), C('f3d590'), C('fff2d4')], angle=18),
    'oniks-jasil': lambda: onyx(18, [C('dfeede'), C('9cc6a0'), C('5d9a6e'), C('b9dcb9'), C('f1f8ef')], angle=72),
    'oniks-pushti': lambda: onyx(19, [C('f7e4df'), C('e6b9ae'), C('c98d83'), C('f1d2ca'), C('fff4f1')], angle=30),
    'travertin': lambda: travertine(20, C('dccbb0'), C('a88d6a')),
    # aǵash
    'emen-aq': lambda: wood(31, C('e6dccb'), C('bba78b'), period=11, contrast=0.45, pores=0.35, center=0.38, d0=30, slope=0.25),
    'emen': lambda: wood(32, C('cfa77a'), C('8c6542'), period=12, contrast=0.55, pores=0.45, center=0.58, d0=20, slope=0.3),
    'tik': lambda: wood(33, C('ad7a4e'), C('6b4224'), period=9, contrast=0.5, fibers=0.4, center=0.45, d0=420, slope=0.05, rnoise=0.3, dnoise=4, drift=40),
    'jangaq': lambda: wood(34, C('80593b'), C('3e2617'), period=13, contrast=0.6, fibers=0.3, knots=1, center=0.52, d0=15, slope=0.24),
    'venge': lambda: wood(35, C('4d3a2b'), C('1b130e'), period=6, contrast=0.75, fibers=0.45, center=0.5, d0=700, slope=0.02, rnoise=0.25, dnoise=3, drift=40),
    'emen-kul': lambda: wood(36, C('aca69e'), C('6c665f'), period=11, contrast=0.55, pores=0.4, center=0.42, d0=60, slope=0.2),
    # tas hám basqa
    'beton': lambda: concrete(41, C('8e8c88'), var=0.14, pores=0.8),
    'mikrocement': lambda: concrete(42, C('d6d0c6'), var=0.08, pores=0.15, trowel=0.05),
    'terrazzo': lambda: terrazzo(43, C('ebe7e1'), [C('9a9893'), C('c46a4a'), C('2f2f2f'), C('d9b98d'), C('6d8a87')]),
    'kirpish-aq': lambda: brick(44, C('f1efea'), C('d8d4cc'), C('e6e3dc'), rough=0.12),
    'kirpish': lambda: brick(45, C('b5654a'), C('7e3a28'), C('cfc7bb'), rough=0.2),
    'altin': lambda: metal(46, C('c9a45c'), C('f1d79a'), C('8a6a32')),
    'gumis': lambda: metal(47, C('b9bcbf'), C('eef0f2'), C('7c8084')),
}


# pol ushın: laminat taxtaları — tegis, jińishke talshıqlı (dizayn/app.js `floor` texture)
FLOOR = {
    # slope small: the cut plane stays almost parallel to the rings, so the boards show long
    # straight grain with only a gentle arch now and then (real laminate, not a swirl)
    'pol-emen-aq': lambda: wood(51, C('e6dccb'), C('c4b197'), period=6, contrast=0.34, pores=0.3, center=0.42, d0=300, slope=0.012, dnoise=10, drift=90, rnoise=0.3),
    'pol-emen': lambda: wood(52, C('cfa87d'), C('9a744c'), period=6, contrast=0.38, pores=0.35, center=0.42, d0=320, slope=0.012, dnoise=10, drift=90, rnoise=0.3),
    'pol-tik': lambda: wood(53, C('ad7a4e'), C('784c2c'), period=5.5, contrast=0.4, fibers=0.4, center=0.42, d0=330, slope=0.01, dnoise=8, drift=80, rnoise=0.3),
    'pol-jangaq': lambda: wood(54, C('825b3d'), C('4e311e'), period=7, contrast=0.42, fibers=0.3, center=0.42, d0=300, slope=0.012, dnoise=10, drift=90, rnoise=0.3),
    'pol-venge': lambda: wood(55, C('4d3a2b'), C('22180f'), period=5, contrast=0.6, fibers=0.45, center=0.5, d0=700, slope=0.008, rnoise=0.25, dnoise=3, drift=40),
    'pol-emen-kul': lambda: wood(56, C('aea89f'), C('7c766d'), period=6, contrast=0.38, pores=0.35, center=0.42, d0=300, slope=0.012, dnoise=10, drift=90, rnoise=0.3),
}
T.update(FLOOR)


def save(name, col):
    os.makedirs(os.path.join(OUT, 'm'), exist_ok=True)
    img = Image.fromarray((np.clip(col, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGB')
    img.save(os.path.join(OUT, name + '.jpg'), quality=84, optimize=True, progressive=True)
    # kishi núsqa: 0,6 x 0,6 m bólegi
    s = int(600 / MM)
    y0 = (H - s) // 2
    th = img.crop((0, y0, s, y0 + s)).resize((144, 144), Image.LANCZOS)
    th.save(os.path.join(OUT, 'm', name + '.jpg'), quality=82, optimize=True)


def main(names):
    for n in names or T:
        col = T[n]()
        save(n, col)
        kb = os.path.getsize(os.path.join(OUT, n + '.jpg')) // 1024
        print(f'{n:14s} {kb:4d} KB')


if __name__ == '__main__':
    main(sys.argv[1:])
