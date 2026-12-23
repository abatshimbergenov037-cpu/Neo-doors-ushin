"""Kafe teksturaları: eden, aǵash, keste (kók kóylek naǵısı), quraq kórpe, kafel, áynek sırtı."""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
out = sys.argv[1]
rng = np.random.default_rng(5)
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def noise(w, h, sx, sy, seed):
    r = np.random.default_rng(seed)
    a = Image.fromarray((r.random((max(2, h // sy), max(2, w // sx))) * 255).astype('uint8'))
    t = np.asarray(a); t = np.pad(t, 2, mode='wrap')
    im = Image.fromarray(t).resize((round(t.shape[1] * w / a.width), round(t.shape[0] * h / a.height)), Image.BICUBIC)
    ox, oy = round(2 * w / a.width), round(2 * h / a.height)
    return np.asarray(im.crop((ox, oy, ox + w, oy + h)), float) / 255 - .5


def grain(w, h, seed):  # along x
    g = sum(noise(w, h, 256 >> k, max(1, 24 >> k), seed + k) * (.62 ** k) for k in range(5))
    f = noise(w, h, 90, 1, seed + 9)
    return g * .9 + f * .35


# oak, 1 m
S = 512
g = grain(S, S, 3)
im = 1 + g[..., None] * np.array([.22, .27, .34])
Image.fromarray((np.clip(im * 205, 0, 255)).astype('uint8')).save(out + '/wood.jpg', quality=84)

# floor: herringbone, 1.2 m = 1024 px / 2 -> tile 2.4 m
S = 1024
k = 16  # plank width units: tile = 16 units of 0.15 m, plank 1 x 4
u = S // k
fl = np.zeros((S, S, 3))
bank = [1 + .8 * grain(4 * u, u, 100 + i * 11)[..., None] * np.array([.24, .3, .38]) for i in range(14)]
for b in bank: b[:2] *= .62; b[:, :2] *= .62
for y in range(16):
    for x in range(16):  # herringbone: horizontal planks while (x - y) mod 8 < 4, vertical ones otherwise
        t = (x - y) % 8
        hz = t < 4
        px, py, al = ((x - t) % 16, y, t) if hz else (x, (y - 7 + t) % 16, 7 - t)
        r = np.random.default_rng(px * 97 + py * 13 + hz)
        b = bank[int(r.integers(14))][:, al * u:(al + 1) * u] * (.84 + .24 * r.random())
        fl[y * u:(y + 1) * u, x * u:(x + 1) * u] = b if hz else np.transpose(b, (1, 0, 2))
Image.fromarray((np.clip(fl * 200, 0, 255)).astype('uint8')).save(out + '/floor.jpg', quality=82)

# embroidery: cross stitches on indigo, one motif 80 x 84 stitches
W, HH = 80, 84
G = [['.'] * W for _ in range(HH)]


def put(x, y, c):
    for a in (x, W - 1 - x):
        for b in (y, HH - 1 - y):
            if 0 <= a < W and 0 <= b < HH: G[b][a] = c


for y in range(HH // 2):
    for x in range(W // 2):
        dx, dy = 39 - x, 41 - y  # from the centre
        d = dx + dy
        c = '.'
        if d <= 3: c = 'W'
        elif d <= 5: c = 'R'
        elif d <= 7: c = '.'
        elif d <= 9: c = 'Y'
        elif d <= 16: c = 'R' if (dx // 2 + dy // 2) % 2 == 0 or d in (10, 16) else '.'
        elif d == 18: c = 'W'
        elif d in (20, 21): c = 'R'
        put(x, y, c)
# ram's horns growing from the diamond, one quadrant drawn by hand (x right, y down; origin near the centre axis)
horn = """
..........RRRRRR.
........RRRRRRRRR
.......RRR....RRR
......RRR......RR
......RR..RRR..RR
......RR.RRRR..RR
......RR.RR...RRR
......RR.RRRRRRR.
......RRR.RRRRR..
.......RRR.......
WWW.....RRRR.....
WWWW......RRRR...
.WWWW.......RRR..
""".split('\n')[1:-1]
for j, r in enumerate(horn):
    for i, c in enumerate(r):
        if c != '.':
            put(39 - i - 0, 41 - 22 - (len(horn) - 1 - j) + 0, c)          # above the diamond
            put(39 - 22 - (len(horn) - 1 - j), 41 - i, c)                  # beside it
for y in range(HH):  # half diamonds at the sides, borders above and below
    for x in range(W // 2):
        d = x + abs(y - 41.5)
        if d < 4: G[y][x] = G[y][W - 1 - x] = 'Y' if d < 2 else 'R'
for y in range(HH // 2):
    for x in range(W // 2):
        d = x + y - 5
        if y >= 6 and d <= 12: put(x, y, 'R' if d in (3, 4, 8, 11, 12) else 'W' if d < 2 else 'Y' if d == 6 else '.')
for x in range(W):
    for b in (0, HH - 1):
        s = 1 if b == 0 else -1
        G[b][x] = 'R'; G[b + s][x] = 'R'
        G[b + 2 * s][x] = 'W' if x % 4 < 2 else '.'; G[b + 3 * s][x] = '.' if x % 4 < 2 else 'W'
        G[b + 4 * s][x] = 'R'
C = {'R': '#c23a30', 'W': '#f1ebdf', 'Y': '#e0a63a'}
s = 24
im = Image.new('RGB', (W * s, HH * s), '#22385f')
a = np.asarray(im, float) * (1 + noise(W * s, HH * s, 6, 6, 40)[..., None] * .16)
im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
for y in range(HH):
    for x in range(W):
        c = G[y][x]
        if c == '.': continue
        col = rgb(C[c]) * (.88 + .2 * rng.random())
        X, Y = x * s, y * s
        for t, (p, r) in enumerate((((3, s - 3), (s - 3, 3)), ((3, 3), (s - 3, s - 3)))):
            cc = tuple(int(v) for v in np.clip(col * (.8 if t == 0 else 1.05), 0, 255))
            d.line((X + p[0], Y + p[1], X + r[0], Y + r[1]), fill=cc, width=9)
im.resize((1024, 1024), Image.LANCZOS).save(out + '/mural.jpg', quality=84)

# quraq: patchwork of triangles, 4 x 4 patches
S, n = 1024, 4
u = S // n
im = Image.new('RGB', (S, S)); d = ImageDraw.Draw(im)
P = ['#a8332c', '#23395f', '#efe6d6', '#d79a35', '#7c2430', '#3f6f7a']
for j in range(n):
    for i in range(n):
        x, y = i * u, j * u
        c = (x + u / 2, y + u / 2)
        cs = [(x, y), (x + u, y), (x + u, y + u), (x, y + u)]
        base = (i + j) % 2
        for t in range(4):
            a, b = cs[t], cs[(t + 1) % 4]
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            d.polygon([a, m, c], fill=P[[0, 2, 1, 3][t] if base else [4, 3, 0, 2][t]])
            d.polygon([m, b, c], fill=P[[1, 0, 2, 0][t] if base else [2, 1, 5, 1][t]])
a = np.asarray(im, float) * (1 + noise(S, S, 4, 4, 60)[..., None] * .12)
Image.fromarray(np.clip(a, 0, 255).astype('uint8')).resize((512, 512), Image.LANCZOS).save(out + '/quilt.jpg', quality=84)

# tiles behind the counter: 1 m = 6 x 6 hand-made tiles
S, n = 512, 6
a = np.ones((S, S, 3)) * 196
for j in range(n):
    for i in range(n):
        y0, y1, x0, x1 = [round(v * S / n) for v in (j, j + 1, i, i + 1)]
        t = .93 + .1 * rng.random()
        gx, gy = np.meshgrid(np.linspace(-1, 1, x1 - x0 - 4), np.linspace(-1, 1, y1 - y0 - 4))
        a[y0 + 2:y1 - 2, x0 + 2:x1 - 2] = (250 * t * (1 + gx * (rng.random() - .5) * .06 + gy * (rng.random() - .5) * .06))[..., None] * np.array([1, .99, .97])
Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(out + '/tile.jpg', quality=82)


# street behind the glass: day and evening
def street(eve):
    W, H = 2048, 512
    top, low = (rgb('#1c2c55'), rgb('#c98a6e')) if eve else (rgb('#6fa3da'), rgb('#dfeaf0'))
    t = np.linspace(0, 1, H)[:, None, None] ** (1.3 if eve else .9)
    im = Image.fromarray(np.repeat(top * (1 - t) + low * t, W, 1).clip(0, 255).astype('uint8')); d = ImageDraw.Draw(im, 'RGBA')
    r = np.random.default_rng(8)
    hor = 330
    x = -20
    while x < W:  # low white houses
        w, h = int(r.integers(140, 330)), int(r.integers(60, 135))
        c = tuple(int(v) for v in (rgb('#2b2f47') if eve else rgb(['#efe9dd', '#e4dccb', '#f4f1ea', '#d9c7ab'][int(r.integers(4))])))
        d.rectangle((x, hor - h, x + w, hor + 60), fill=c)
        d.rectangle((x, hor - h - 7, x + w, hor - h), fill=(30, 32, 52) if eve else (150, 112, 84))
        for k in range(x + 24, x + w - 40, 56):
            lit = r.random() < .6
            d.rectangle((k, hor - h + 28, k + 26, hor - h + 62), fill=((255, 205, 120) if lit else (45, 52, 80)) if eve else (92, 116, 140))
        x += w + int(r.integers(0, 70))
    for i in range(34):  # poplars and round trees
        x, h = int(r.integers(0, W)), int(r.integers(150, 290))
        g = rgb('#1b2b2c') if eve else rgb(['#5e8a45', '#4f7a3e', '#77a052'][i % 3])
        w = h * (.13 if i % 3 else .32)
        for k in range(150):
            v = r.random(); u_ = (r.random() * 2 - 1) * math.sin(math.pi * min(1, .08 + v * .92)) ** .7 * w
            yy = hor + 6 - v * h; s = 6 + r.random() * 12
            d.ellipse((x + u_ - s, yy - s, x + u_ + s, yy + s), fill=tuple(int(q) for q in np.clip(g * (.75 + .5 * r.random()), 0, 255)))
        d.rectangle((x - 3, hor, x + 3, hor + 26), fill=(70, 55, 45) if not eve else (20, 20, 30))
    d.rectangle((0, hor + 22, W, H), fill=(52, 50, 66) if eve else (203, 194, 180)); d.rectangle((0, hor + 74, W, H), fill=(38, 38, 54) if eve else (142, 140, 140))
    if eve:
        for x in range(90, W, 260): d.ellipse((x - 9, hor - 110, x + 9, hor - 92), fill=(255, 224, 160)); d.rectangle((x - 2, hor - 92, x + 2, hor + 24), fill=(18, 20, 34))
    im.filter(ImageFilter.GaussianBlur(3.2)).save(out + ('/street-e.jpg' if eve else '/street-d.jpg'), quality=80)


street(False); street(True)
