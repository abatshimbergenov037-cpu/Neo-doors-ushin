#!/usr/bin/env python3
"""NEO Studio: bambuk panel dekorlarınıń teksturaların jasaydı (studio/tex/*.jpg).

Bul — baslanǵısh katalog ushın jasalma teksturalar (aǵash, mramor, tas, bir reńli,
metall, tekstura hám reyka). Óz panellerińizdiń súwretleri bolsa, olardı studio/tex/
papkasına salıń hám studio/catalog.js faylında `tex` maydanın ózgertiń — bul skript kerek emes.

    python3 tools/studio-textures.py          # hámmesi
    python3 tools/studio-textures.py marble   # atında 'marble' bar teksturalar

Bir súwret = bir panel listi (1220 × 2800 mm): 3D-de hár panel baǵanasına bir ret túsedi.
Reyka teksturası — bir reyka (160 mm).
Kerek: Python 3, numpy, Pillow.
"""
import os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'studio', 'tex')
W, H = 512, 1176  # 1220 × 2800 mm
RW = 160          # reyka: 160 × 2800 mm → 160 × 1176 px (keńligi biraz kóbirek — anıqlıq ushın)


def rng(seed):
    return np.random.default_rng(seed)


def up(a, h, w):
    """kishi tordı (0..1) úlken súwretke tegis úlkeytiw"""
    im = Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255), 'L').resize((w, h), Image.BICUBIC)
    return np.asarray(im, float) / 255


def fbm(h, w, seed, base=(4, 4), octaves=5, gain=0.5):
    r = rng(seed)
    out = np.zeros((h, w))
    amp, tot = 1.0, 0.0
    gy, gx = base
    for o in range(octaves):
        g = r.random((max(2, int(gy)), max(2, int(gx))))
        out += amp * up(g, h, w)
        tot += amp
        amp *= gain
        gy, gx = gy * 2, gx * 2
    return out / tot


def streaks(h, w, seed, along='y', n=180, length=12):
    """sozılǵan shuw: aǵash talshıqları (y boyınsha) yamasa metall shotkası (x boyınsha)"""
    r = rng(seed)
    if along == 'y':
        g = r.random((length, n))
    else:
        g = r.random((n, length))
    return up(g, h, w)


def lerp(c0, c1, t):
    c0, c1 = np.array(c0, float), np.array(c1, float)
    return c0 + (c1 - c0) * t[..., None]


def hexc(s):
    s = s.lstrip('#')
    return [int(s[i:i + 2], 16) for i in (0, 2, 4)]


def save(name, rgb, w=W, h=H):
    os.makedirs(OUT, exist_ok=True)
    im = Image.fromarray(np.uint8(np.clip(rgb, 0, 255)))
    if im.size != (w, h):
        im = im.resize((w, h), Image.LANCZOS)
    p = os.path.join(OUT, name + '.jpg')
    im.save(p, quality=86, optimize=True, progressive=True)
    print('%-20s %6.1f KB  avg #%02x%02x%02x' % (name, os.path.getsize(p) / 1024, *[int(v) for v in np.asarray(im, float).reshape(-1, 3).mean(0)]))


def grid(h=H, w=W):
    y, x = np.mgrid[0:h, 0:w]
    return x / w, y / h


# ---------------------------------------------------------------- aǵash
def wood(seed, dark, light, rings=9, warp=0.12, fiber=0.18, knots=0.0, h=H, w=W):
    """shpon: tik talshıqlar, jumsaq «sobor» naǵıslar, jińishke sızıqlar"""
    x, y = grid(h, w)
    n1 = fbm(h, w, seed, base=(2, 3), octaves=3)          # aste iymeyiw
    n2 = fbm(h, w, seed + 1, base=(5, 8), octaves=3)       # kishi tolqın
    xw = x * rings + (n1 - 0.5) * warp * 6 + (n2 - 0.5) * 0.25
    t = 0.5 + 0.5 * np.sin(2 * np.pi * xw)
    t = t ** 2.2
    fine = 0.5 + 0.5 * np.sin(2 * np.pi * (x * rings * 5.3 + (n2 - 0.5) * 1.2))
    f = streaks(h, w, seed + 2, 'y', n=w // 2, length=10)
    f2 = streaks(h, w, seed + 3, 'y', n=w // 6, length=5)
    t = np.clip(0.5 * t + 0.12 * fine + fiber * (f - 0.5) * 2 + 0.3 * (f2 - 0.5) + 0.22, 0, 1)
    c = lerp(hexc(light), hexc(dark), t)
    c *= (0.95 + 0.07 * fbm(h, w, seed + 4, base=(2, 2), octaves=2))[..., None]
    return c


# ---------------------------------------------------------------- mramor
def marble(seed, base, vein, base2=None, freq=2.2, turb=5.0, sharp=10, amount=0.85, second=0.35, angle=0.6):
    x, y = grid()
    y = y * H / W
    n = fbm(H, W, seed, base=(5, 3), octaves=6)
    v = np.abs(np.sin((x * np.cos(angle) + y * np.sin(angle)) * freq * np.pi + n * turb))
    veins = (1 - v) ** sharp
    n2 = fbm(H, W, seed + 7, base=(8, 4), octaves=6)
    v2 = np.abs(np.sin((x * np.cos(-angle * 0.7) + y * np.sin(-angle * 0.7)) * freq * 2.3 * np.pi + n2 * turb * 1.3))
    veins2 = (1 - v2) ** (sharp * 2.2)
    cloud = fbm(H, W, seed + 11, base=(3, 2), octaves=5)
    b2 = base2 or base
    c = lerp(hexc(base), hexc(b2), cloud)
    t = np.clip(veins * amount + veins2 * second, 0, 1)
    c = c + (np.array(hexc(vein), float) - c) * t[..., None]
    return c


def onyx(seed, c0, c1, c2, bands=7):
    x, y = grid()
    n = fbm(H, W, seed, base=(3, 4), octaves=6)
    t = 0.5 + 0.5 * np.sin(2 * np.pi * (y * bands + n * 1.8 + x * 0.3))
    t2 = fbm(H, W, seed + 3, base=(6, 3), octaves=5)
    c = lerp(hexc(c0), hexc(c1), t)
    c = c + (np.array(hexc(c2), float) - c) * (np.clip((t2 - 0.55) * 3, 0, 1) * 0.5)[..., None]
    return c


# ---------------------------------------------------------------- tas, beton
def concrete(seed, base, dark, pores=True, scale=1.0):
    n = fbm(H, W, seed, base=(6 * scale, 3 * scale), octaves=7, gain=0.55)
    c = lerp(hexc(dark), hexc(base), np.clip((n - 0.25) * 1.8, 0, 1))
    if pores:
        r = rng(seed + 5)
        p = r.random((H, W)) > 0.9985
        pm = np.asarray(Image.fromarray(np.uint8(p * 255)).resize((W, H)), float) / 255
        from PIL import ImageFilter
        pm = np.asarray(Image.fromarray(np.uint8(p * 255)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8)), float) / 255
        c *= (1 - 0.35 * pm)[..., None]
    return c


def slate(seed, base, dark):
    x, y = grid()
    n = fbm(H, W, seed, base=(10, 2), octaves=6)
    s = streaks(H, W, seed + 2, 'x', n=H // 3, length=8)
    t = np.clip(0.6 * n + 0.4 * s, 0, 1)
    return lerp(hexc(dark), hexc(base), t)


# ---------------------------------------------------------------- bir reńli, metall, tekstura
def solid(seed, color, amount=0.035):
    n = fbm(H, W, seed, base=(24, 12), octaves=3)
    c = np.array(hexc(color), float)[None, None, :] * (1 - amount + 2 * amount * n)[..., None]
    return c


def brushed(seed, c0, c1):
    x, y = grid()
    s = streaks(H, W, seed, 'x', n=H // 2, length=10)
    g = 0.5 + 0.5 * np.sin(y * np.pi * 1.0 + 0.4)
    t = np.clip(0.55 * g + 0.45 * s, 0, 1)
    return lerp(hexc(c0), hexc(c1), t)


def leather(seed, base, dark):
    n = fbm(H, W, seed, base=(60, 26), octaves=3)
    crease = np.abs(n - 0.5) * 2
    t = np.clip(crease * 1.6, 0, 1) ** 0.6
    m = fbm(H, W, seed + 9, base=(4, 2), octaves=3)
    c = lerp(hexc(dark), hexc(base), t * 0.8 + 0.2 * m)
    return c


def linen(seed, base, dark):
    x, y = grid()
    r = rng(seed)
    a = up(r.random((H // 3, 4)), H, W)
    b = up(r.random((4, W // 3)), H, W)
    tx = 0.5 + 0.5 * np.sin(x * W * np.pi / 2.2)
    ty = 0.5 + 0.5 * np.sin(y * H * np.pi / 2.2)
    t = np.clip(0.35 * tx * a + 0.35 * ty * b + 0.3 * fbm(H, W, seed + 3, base=(8, 4), octaves=3), 0, 1)
    return lerp(hexc(dark), hexc(base), t)


# ---------------------------------------------------------------- reyka (WPC gezleme panel)
def reyka(surface, flutes=4):
    h, w = surface.shape[:2]
    x = np.arange(w) / w
    ph = (x * flutes) % 1.0
    # oyıqlar: ortası jaqtı, shetleri kóleńke
    prof = np.where(ph < 0.86, 0.72 + 0.32 * np.clip(np.sin(np.pi * np.minimum(ph, 0.86) / 0.86), 0, 1) ** 0.6, 0.38)
    prof = np.convolve(prof, np.ones(3) / 3, mode='same')
    return surface * prof[None, :, None]


def main():
    flt = sys.argv[1] if len(sys.argv) > 1 else ''
    T = {
        # aǵash
        'wood-white-oak': lambda: wood(11, '#b79e7f', '#e8dcc6', rings=7, fiber=0.14),
        'wood-natural-oak': lambda: wood(12, '#8a5f39', '#d3ad80', rings=8),
        'wood-walnut': lambda: wood(13, '#3e2819', '#8a6244', rings=6, warp=0.16),
        'wood-teak': lambda: wood(14, '#6a4122', '#b98353', rings=10),
        'wood-grey-oak': lambda: wood(15, '#716a62', '#b9b2a8', rings=8, fiber=0.2),
        'wood-wenge': lambda: wood(16, '#1d1612', '#4f3d31', rings=14, fiber=0.24),
        # mramor
        'marble-carrara': lambda: marble(21, '#efeeeb', '#9a9ca0', base2='#e3e3e1', freq=1.6, sharp=12, amount=0.7),
        'marble-calacatta': lambda: marble(22, '#f4f1ea', '#a88e62', base2='#ebe6dc', freq=1.2, turb=6.5, sharp=8, amount=0.9, second=0.45),
        'marble-marquina': lambda: marble(23, '#1b1b1d', '#e9e7e2', base2='#262628', freq=1.4, turb=6, sharp=14, amount=0.95, second=0.5),
        'marble-verde': lambda: marble(24, '#1f3a30', '#d9e3dc', base2='#2d5243', freq=1.8, turb=7, sharp=10, amount=0.8, second=0.55),
        'marble-grey': lambda: marble(25, '#7f8184', '#ecebe8', base2='#6b6d71', freq=1.5, turb=5, sharp=11, amount=0.75),
        'onyx-beige': lambda: onyx(26, '#d8c2a0', '#f0e4cf', '#b8946a', bands=6),
        # tas, beton
        'stone-concrete': lambda: concrete(31, '#a9a8a3', '#7b7a76'),
        'stone-sand': lambda: concrete(32, '#d6c4a4', '#ab9672', pores=True, scale=1.4),
        'stone-slate': lambda: slate(33, '#4b4f53', '#262a2d'),
        # bir reńli
        'solid-white': lambda: solid(41, '#f2f0eb'),
        'solid-milk': lambda: solid(42, '#ebe1cf'),
        'solid-cappuccino': lambda: solid(43, '#b39a80'),
        'solid-olive': lambda: solid(44, '#77775a'),
        'solid-navy': lambda: solid(45, '#2b3a50'),
        'solid-black': lambda: solid(46, '#242424'),
        # metall, tekstura
        'metal-gold': lambda: brushed(51, '#9c7a3c', '#e4c88a'),
        'metal-silver': lambda: brushed(52, '#8e9296', '#e3e5e7'),
        'texture-leather': lambda: leather(53, '#c9ab8a', '#8f7357'),
        'texture-linen': lambda: linen(54, '#ddd3c3', '#a99c88'),
    }
    for k, f in T.items():
        if flt in k:
            save(k, f())
    R = {
        'reyka-oak': lambda: wood(61, '#8a5f39', '#d3ad80', rings=3, h=H, w=RW),
        'reyka-walnut': lambda: wood(62, '#3e2819', '#8a6244', rings=3, h=H, w=RW),
        'reyka-black': lambda: solid(63, '#2a2a2a')[:, :RW],
        'reyka-white': lambda: solid(64, '#efede8')[:, :RW],
        'reyka-grey-oak': lambda: wood(65, '#716a62', '#b9b2a8', rings=3, h=H, w=RW),
    }
    for k, f in R.items():
        if flt in k:
            s = f()
            save(k, reyka(s[:, :RW]), w=RW, h=H)


if __name__ == '__main__':
    main()
