"""Kafe zalınıń geometriyası (three.js koordinataları: x — oń, y — joqarı, z — kiriw esigine qaray; metr)."""
import math, random
import numpy as np


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]


INDIGO, DEEP, MADDER, WHITE, OAK, DARK, BLACK, BRASS = '#2f4566', '#1c2a44', '#a03d32', '#efece5', '#d8b88c', '#6b4a31', '#232225', '#b98d4a'


class Geo:
    """Faces with a colour, a material and tiling uv; `at` moves whatever is drawn inside the block."""

    def __init__(s):
        s.faces = []
        s.m = [(1, 0, 0, 0, 0)]  # cos, sin, x, y, z
        s.small = 0  # > 0: a small thing, its light is kept per vertex instead of in the light map

    def at(s, x=0, y=0, z=0, turn=0):
        g = s

        class C:
            def __enter__(_):
                c, si, X, Y, Z = g.m[-1]
                a, b = math.cos(turn), math.sin(turn)
                g.m.append((c * a - si * b, si * a + c * b, X + c * x + si * z, Y + y, Z - si * x + c * z))

            def __exit__(_, *a):
                g.m.pop()
        return C()

    def face(s, pts, col, mat='flat', uv=None):
        c, si, X, Y, Z = s.m[-1]
        P = [(X + c * x + si * z, Y + y, Z - si * x + c * z) for x, y, z in pts]
        s.faces.append((P, lin(col) if isinstance(col, str) else col, mat, uv or [(0, 0)] * len(P), s.small > 0))

    def box(s, x0, y0, z0, x1, y1, z1, col, mat='flat', skip=''):
        dx, dy, dz = x1 - x0, y1 - y0, z1 - z0
        o = (x0 * 1.37 + z0 * 0.71 + y0 * 0.53) % 1  # every board gets its own piece of grain

        def f(k, pts, a, b):
            if k in skip: return
            u = [(0, 0), (a, 0), (a, b), (0, b)] if a >= b else [(0, 0), (0, a), (b, a), (b, 0)]  # grain along the longer side
            s.face(pts, col, mat, [(p + o, q + o * 2.3) for p, q in u])
        f('f', [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], dx, dy)
        f('b', [(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)], dx, dy)
        f('r', [(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], dz, dy)
        f('l', [(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], dz, dy)
        f('t', [(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)], dx, dz)
        f('d', [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], dx, dz)

    def lathe(s, prof, col, n=16, x=0, y=0, z=0, mat='flat', a0=0, a1=2 * math.pi, uv=1):
        """prof: (radius, height) from the bottom outside, up, then inside."""
        for i in range(n):
            a, b = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
            ca, sa, cb, sb = math.cos(a), math.sin(a), math.cos(b), math.sin(b)
            for k in range(len(prof) - 1):
                (r, h), (r2, h2) = prof[k], prof[k + 1]
                c = col(k) if callable(col) else col
                p = [(x + r * ca, y + h, z - r * sa), (x + r * cb, y + h, z - r * sb), (x + r2 * cb, y + h2, z - r2 * sb), (x + r2 * ca, y + h2, z - r2 * sa)]
                t = [(q[0] * uv, q[2] * uv) for q in p]
                if r < 1e-6: p, t = [p[0], p[2], p[3]], [t[0], t[2], t[3]]
                elif r2 < 1e-6: p, t = p[:3], t[:3]
                s.face(p, c, mat, t)

    def tube(s, pts, r, col, n=7, mat='flat', caps=True):
        P = [np.array(p, float) for p in pts]
        R = r if hasattr(r, '__len__') else [r] * len(P)
        rings = []
        up = None
        for i, p in enumerate(P):
            d = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]
            d = d / np.linalg.norm(d)
            u = np.cross(d, [0, 0, 1] if abs(d[2]) < 0.8 else [1, 0, 0]) if up is None else up - d * np.dot(up, d)
            u /= np.linalg.norm(u)
            up = u
            v = np.cross(d, u)
            rings.append([tuple(p + R[i] * (u * math.cos(t) + v * math.sin(t))) for t in [2 * math.pi * k / n for k in range(n)]])
        for i in range(len(P) - 1):
            for k in range(n):
                q = (k + 1) % n
                s.face([rings[i][k], rings[i][q], rings[i + 1][q], rings[i + 1][k]], col, mat, [(k / n * .2, i), (k / n * .2 + .03, i), (k / n * .2 + .03, i + .6), (k / n * .2, i + .6)])
        if caps:
            s.face(rings[0][::-1], col, mat)
            s.face(rings[-1], col, mat)


def small(f):
    def w(g, *a, **k):
        g.small += 1
        try: return f(g, *a, **k)
        finally: g.small -= 1
    return w


# ---------------------------------------------------------------- plan
X0, X1, Z0, Z1, H = -6.0, 6.0, -7.4, 5.4, 3.55
WIN = [(-6.05, -4.15), (-3.55, -1.65), (-1.05, 0.85), (1.45, 3.35)]  # windows on the left wall, z from–to
SILL, HEAD = 0.42, 3.0
TABLES = [  # id, zone, seats, x, z, turn, half sizes of what stands there, side to look from
    dict(id=1, zone='aynek', seats=2, x=-5.0, z=2.4, look=(1, 0)),
    dict(id=2, zone='aynek', seats=2, x=-5.0, z=-0.1, look=(1, 0)),
    dict(id=3, zone='aynek', seats=2, x=-5.0, z=-2.6, look=(1, 0)),
    dict(id=4, zone='orta', seats=4, x=-2.45, z=2.3, look=(1, 0.25)),
    dict(id=5, zone='orta', seats=4, x=-2.45, z=-0.6, look=(1, 0.25)),
    dict(id=6, zone='orta', seats=4, x=1.35, z=2.3, look=(-1, 0.25)),
    dict(id=7, zone='orta', seats=4, x=1.35, z=-0.6, look=(-1, 0.25)),
    dict(id=8, zone='orta', seats=4, x=-0.55, z=-3.05, look=(0.1, 1)),
    dict(id=9, zone='divan', seats=6, x=4.75, z=3.0, look=(-1, 0)),
    dict(id=10, zone='divan', seats=6, x=4.75, z=0.5, look=(-1, 0)),
    dict(id=11, zone='divan', seats=6, x=4.75, z=-2.0, look=(-1, 0)),
    dict(id=12, zone='sori', seats=8, x=-4.35, z=-5.85, look=(0.75, 1)),
]
COUNTER = (-1.7, -5.55, 5.0, -4.85)  # x0, z0, x1, z1
SORI = (-5.9, -7.3, -2.8, -4.6)
SIZE = {'aynek': (0.42, 0.95), 'orta': (0.92, 0.92), 'divan': (1.25, 1.2), 'sori': (1.55, 1.35)}
POTS = [(5.45, 4.85, 1.0), (-5.45, 4.75, 1.15), (-5.5, -4.12, 0.85), (5.5, -4.2, 0.9)]
rnd = random.Random(7)


@small
def chair(g, x, z, face, col):
    """face: the way the sitter looks (radians, 0 = towards -z)."""
    with g.at(x, 0, z, face):
        g.lathe([(0, .435), (.2, .435), (.215, .45), (.21, .468), (.17, .475), (0, .47)], col, 18)
        for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
            g.tube([(a * (.13 + .07 * t), .434 * (1 - t), b * (.13 + .075 * t)) for t in (0, .12, .5, 1)], [.017, .0165, .0145, .012], OAK, 7, 'wood')
        for s in (1, -1): g.tube([(.15 * t * s, .2 + .004 * s, .155 * t) for t in (-1, -.5, .5, 1)], .008, OAK, 5, 'wood', False)
        # curved back
        n, a0, a1, r = 14, math.radians(198), math.radians(342), .225
        for ro, flip in ((r, 1), (r - .018, 0)):
            for i in range(n):
                q = []
                for t in (i, i + 1):
                    a = a0 + (a1 - a0) * t / n
                    e = abs(t / n - .5) * 2
                    top, bot = .84 - .1 * e ** 3, .66 + .03 * e ** 3
                    q.append((ro * math.cos(a), bot, -ro * math.sin(a), top))
                p = [(q[0][0], q[0][1], q[0][2]), (q[1][0], q[1][1], q[1][2]), (q[1][0], q[1][3], q[1][2]), (q[0][0], q[0][3], q[0][2])]
                g.face(p if flip else p[::-1], col)
        for i in range(n):  # rim
            q = []
            for t in (i, i + 1):
                a = a0 + (a1 - a0) * t / n
                e = abs(t / n - .5) * 2
                q.append((math.cos(a), -math.sin(a), .84 - .1 * e ** 3, .66 + .03 * e ** 3))
            for h in (2, 3):
                p = [(r * q[0][0], q[0][h], r * q[0][1]), (r * q[1][0], q[1][h], r * q[1][1]), ((r - .018) * q[1][0], q[1][h], (r - .018) * q[1][1]), ((r - .018) * q[0][0], q[0][h], (r - .018) * q[0][1])]
                g.face(p if h == 2 else p[::-1], col)
        for d in (218, 252, 288, 322):
            a = math.radians(d)
            g.tube([((.17 + .04 * t) * math.cos(a), .478 + .195 * t, -(.17 + .04 * t) * math.sin(a)) for t in (0, .3, .7, 1)], .008, OAK, 6, 'wood', False)


CUP = [(.022, 0), (.024, .008), (.045, .045), (.05, .062), (.047, .062), (.04, .042), (.0, .014)]
PLATE = [(.07, 0), (.075, .008), (.125, .02), (.13, .024), (.124, .025), (.075, .013), (0, .012)]


@small
def teapot(g, x, y, z, turn=0, col=WHITE, band=INDIGO):
    with g.at(x, y, z, turn):
        g.lathe([(.045, 0), (.05, .008), (.078, .04), (.085, .07), (.078, .1), (.05, .125), (.045, .13)], lambda k: band if k == 2 else col, 16)
        g.lathe([(.047, .13), (.04, .142), (.012, .15), (.014, .162), (.008, .172), (0, .173)], lambda k: band if k > 1 else col, 12)
        g.tube([(.075, .05, 0), (.11, .075, 0), (.125, .11, 0), (.14, .13, 0)], [.018, .013, .01, .009], col, 7)
        g.tube([(-.07, .11, 0), (-.115, .115, 0), (-.128, .075, 0), (-.105, .04, 0), (-.075, .035, 0)], .008, col, 6)


@small
def setting(g, places, y, tea=(0, 0), vase=None, cups=None):
    for i, (x, z) in enumerate(places):
        g.lathe(PLATE, lambda k: INDIGO if k == 2 else WHITE, 18, x, y, z)
        a = math.atan2(z, x) + 0.75
        k = math.hypot(x, z) * .78 + .03
        cx, cz = cups[i] if cups else (k * math.cos(a), k * math.sin(a))
        g.lathe(CUP, WHITE, 12, cx, y, cz)
    teapot(g, tea[0], y, tea[1], rnd.random() * 6)
    if vase:
        x, z = vase
        g.lathe([(.022, 0), (.034, .02), (.03, .07), (.014, .1), (.016, .115), (.012, .115), (.01, .09)], INDIGO, 12, x, y, z)
        for i in range(5):
            a, t = rnd.random() * 6.28, .05 + rnd.random() * .05
            p = (x + t * math.cos(a), y + .2 + rnd.random() * .08, z + t * math.sin(a))
            g.tube([(x, y + .1, z), (x + (p[0] - x) * .4, y + .17, z + (p[2] - z) * .4), p], .002, '#5d7a45', 4, 'flat', False)
            g.lathe([(0, -.012), (.014, -.004), (.018, .008), (.008, .016), (0, .014)], MADDER if i % 2 else '#e8c25a', 8, *p)


@small
def pendant(g, x, z, y, r=.21, col=INDIGO, inner=WHITE):
    g.tube([(x, H, z), (x, y + r * .8, z)], .005, BLACK, 5, 'flat', False)
    g.lathe([(r, 0), (r * .96, r * .3), (r * .74, r * .62), (r * .36, r * .8), (r * .14, r * .84), (r * .12, r * 1.05), (0, r * 1.06)], col, 24, x, y, z)
    g.lathe([(0, r * .72), (r * .34, r * .74), (r * .7, r * .57), (r * .92, r * .28), (r * .97, 0), (r, 0)][::1], inner, 24, x, y, z)
    LAMPS.append((x, y + r * .32, z, r))


LAMPS = []


@small
def plant(g, x, z, k):
    g.lathe([(.17 * k, 0), (.23 * k, .38 * k), (.24 * k, .4 * k), (.215 * k, .4 * k), (.2 * k, .33 * k), (0, .33 * k)], lambda i: '#3a2a20' if i == 4 else WHITE, 20, x, 0, z)
    for s in range(5):
        a = s * 1.257 + rnd.random()
        top = (x + math.cos(a) * .26 * k, (1.25 + rnd.random() * .55) * k, z + math.sin(a) * .26 * k)
        mid = (x + math.cos(a) * .06 * k, .8 * k, z + math.sin(a) * .06 * k)
        g.tube([(x, .32 * k, z), mid, top], [.014 * k, .011 * k, .006 * k], '#6a523c', 5, 'flat', False)
        for i in range(26):
            t = .35 + .65 * rnd.random()
            b = [mid[j] + (top[j] - mid[j]) * (t * 1.55 - .55) if t > .35 else mid[j] for j in range(3)]
            if b[1] < .6 * k: b[1] = .6 * k + rnd.random() * .3
            th, l, w = rnd.random() * 6.28, (.17 + rnd.random() * .12) * k, (.045 + rnd.random() * .025) * k
            up = .5 + rnd.random() * .5
            d = np.array([math.cos(th) * up, .55 * (1.3 - up), math.sin(th) * up])
            sd = np.array([-math.sin(th), 0, math.cos(th)]) * w
            p0 = np.array(b)
            p1, p2, p3 = p0 + d * l * .4, p0 + d * l * .78 - np.array([0, .02, 0]), p0 + d * l * 1.05 - np.array([0, .07, 0]) * k
            c = ['#4c7a3f', '#3f6b3a', '#5f8c48', '#35592f'][i & 3]
            up_ = np.array([0, .012, 0])
            for sg in (1, -1):
                g.face([tuple(p0), tuple(p1 + sd * sg + up_), tuple(p1)][::sg], c, 'leaf')
                g.face([tuple(p1), tuple(p1 + sd * sg + up_), tuple(p2 + sd * sg * .75 + up_), tuple(p2)][::sg], c, 'leaf')
                g.face([tuple(p2), tuple(p2 + sd * sg * .75 + up_), tuple(p3)][::sg], c, 'leaf')


@small
def cushion(g, x, y, z, w, d, h, turn, col, mat='flat', tilt=0):
    n = 6
    with g.at(x, y, z, turn):
        def p(i, j, s):
            u, v = i / n * 2 - 1, j / n * 2 - 1
            e = (1 - u ** 4) * (1 - v ** 4)
            pin = 1 - .07 * (u * u * v * v)
            X, Y, Z = u * w / 2 * pin, s * h / 2 * e ** .5, v * d / 2 * pin
            c, sn = math.cos(tilt), math.sin(tilt)
            return (X, Y * c - Z * sn, Y * sn + Z * c)
        for i in range(n):
            for j in range(n):
                q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                t = [(a / n * w * 1.2, b / n * d * 1.2) for a, b in q]
                g.face([p(a, b, 1) for a, b in q[::-1]], col, mat, t[::-1])
                g.face([p(a, b, -1) for a, b in q], col, mat, t)


# ---------------------------------------------------------------- room shell
def room():
    g = Geo()
    g.face([(X0, 0, Z1), (X1, 0, Z1), (X1, 0, Z0), (X0, 0, Z0)], '#cfa679', 'floor', [(X0 / 2.4, -Z1 / 2.4), (X1 / 2.4, -Z1 / 2.4), (X1 / 2.4, -Z0 / 2.4), (X0 / 2.4, -Z0 / 2.4)])
    g.face([(X0, H, Z0), (X1, H, Z0), (X1, H, Z1), (X0, H, Z1)], '#f1eee8')

    def wall(pts, c, m='flat', uv=None): g.face(pts, c, m, uv)
    # left wall with windows (0.3 m deep reveals)
    X = X0
    edges = [Z0] + [v for w in WIN for v in w] + [Z1]
    for i in range(0, len(edges), 2):
        a, b = edges[i], edges[i + 1]
        wall([(X, 0, b), (X, 0, a), (X, H, a), (X, H, b)], WHITE)
    for a, b in WIN:
        wall([(X, 0, b), (X, 0, a), (X, SILL, a), (X, SILL, b)], WHITE)
        wall([(X, HEAD, b), (X, HEAD, a), (X, H, a), (X, H, b)], WHITE)
        o = X - .3
        wall([(X, SILL, b), (X, SILL, a), (o, SILL, a), (o, SILL, b)], OAK, 'wood', [(0, 0), (1.9, 0), (1.9, .3), (0, .3)])
        wall([(X, HEAD, a), (X, HEAD, b), (o, HEAD, b), (o, HEAD, a)], WHITE)
        wall([(X, SILL, a), (X, HEAD, a), (o, HEAD, a), (o, SILL, a)], WHITE)
        wall([(o, SILL, b), (o, HEAD, b), (X, HEAD, b), (X, SILL, b)], WHITE)
        # frame
        t = .055
        for z in (a, (a + b) / 2 - t / 2, b - t):
            g.box(o + .02, SILL, z, o + .08, HEAD, z + t, DEEP)
        for y in (SILL, 2.28, HEAD - t):
            g.box(o + .025, y, a, o + .075, y + t, b, DEEP)
    # right wall: oak below, embroidery on indigo above
    wall([(X1, 0, Z0), (X1, 0, Z1), (X1, 1.2, Z1), (X1, 1.2, Z0)], OAK, 'wood', [(0, 0), (0, Z1 - Z0), (1.2, Z1 - Z0), (1.2, 0)])
    m0, m1, my0, my1 = -3.4, 4.4, 1.26, 3.36
    wall([(X1, 1.2, Z0), (X1, 1.2, m0), (X1, H, m0), (X1, H, Z0)], INDIGO)
    wall([(X1, 1.2, m1), (X1, 1.2, Z1), (X1, H, Z1), (X1, H, m1)], INDIGO)
    wall([(X1, 1.2, m0), (X1, 1.2, m1), (X1, my0, m1), (X1, my0, m0)], INDIGO)
    wall([(X1, my1, m0), (X1, my1, m1), (X1, H, m1), (X1, H, m0)], INDIGO)
    wall([(X1, my0, m0), (X1, my0, m1), (X1, my1, m1), (X1, my1, m0)], '#4a3a55', 'mural', [(0, 0), (4, 0), (4, 1), (0, 1)])
    g.box(X1 - .05, 1.18, Z0, X1, 1.23, Z1, OAK, 'wood', skip='r')
    # far wall: indigo, tiles behind the counter
    wall([(X0, 0, Z0), (-2.3, 0, Z0), (-2.3, H, Z0), (X0, H, Z0)], INDIGO)
    wall([(-2.3, 0, Z0), (X1, 0, Z0), (X1, H, Z0), (-2.3, H, Z0)], '#e9e6df', 'tile', [(-2.3, 0), (X1, 0), (X1, H), (-2.3, H)])
    # an embroidered panel over the sóri
    px0, px1, py0, py1 = -5.22, -3.5, 1.38, 3.18
    g.face([(px0, py0, Z0 + .03), (px1, py0, Z0 + .03), (px1, py1, Z0 + .03), (px0, py1, Z0 + .03)], '#4a3a55', 'mural', [(0, 0), (1, 0), (1, 1), (0, 1)])
    g.box(px0 - .03, py0 - .03, Z0, px1 + .03, py0, Z0 + .045, OAK, 'wood', skip='b'); g.box(px0 - .03, py1, Z0, px1 + .03, py1 + .03, Z0 + .045, OAK, 'wood', skip='b')
    # front wall: a glass double door and two windows
    D0, D1, DH = -1.45, .45, 2.45
    fr = [(X1, 4.9), (2.0, D1), (D0, -3.0), (-5.6, X0)]
    for a, b in fr:
        wall([(a, 0, Z1), (b, 0, Z1), (b, H, Z1), (a, H, Z1)], WHITE)
    wall([(D1, DH, Z1), (D0, DH, Z1), (D0, H, Z1), (D1, H, Z1)], WHITE)
    for a, b in ((4.9, 2.0), (-3.0, -5.6)):
        wall([(a, 0, Z1), (b, 0, Z1), (b, .5, Z1), (a, .5, Z1)], WHITE)
        wall([(a, 2.7, Z1), (b, 2.7, Z1), (b, H, Z1), (a, H, Z1)], WHITE)
        n = 3
        for i in range(n + 1):
            x = b + (a - b) * i / n
            g.box(x - .03, .5, Z1 + .02, x + .03, 2.7, Z1 + .09, DEEP)
        for y in (.5, 2.64): g.box(b, y, Z1 + .02, a, y + .06, Z1 + .09, DEEP)
    for x in (D0, D0 + .92, D0 + .98, D1 - .06): g.box(x, 0, Z1 + .02, x + .06, DH, Z1 + .08, DEEP)
    for y in (0, 1.0, DH - .08): g.box(D0, y, Z1 + .02, D1, y + .08, Z1 + .08, DEEP)
    # beams and skirting
    for z in (-5.6, -3.4, -1.2, 1.0, 3.2):
        g.box(X0, H - .2, z - .08, X1, H, z + .08, OAK, 'wood', skip='tlr')
    g.box(X0, 0, Z0, X0 + .02, .1, Z1, DEEP, skip='lbfd')
    g.box(X0, 0, Z0, -2.8, .1, Z0 + .02, DEEP, skip='brld')
    return g


# ---------------------------------------------------------------- furniture
def furniture():
    g = Geo()
    # window tables
    for t in TABLES:
        x, z = t['x'], t['z']
        if t['zone'] == 'aynek':
            g.box(x - .37, .72, z - .37, x + .37, .755, z + .37, OAK, 'wood')
            g.lathe([(.2, 0), (.2, .012), (.03, .03), (.025, .7), (.16, .72)], BLACK, 16, x, 0, z)
            c = [INDIGO, MADDER, INDIGO][t['id'] % 3]
            chair(g, x, z + .64, 0, c)
            chair(g, x, z - .64, math.pi, c)
            with g.at(x, 0, z): setting(g, [(0, .2), (0, -.2)], .755, (-.2, .03), (-.27, -.2), [(.2, .25), (.2, -.12)])
            pendant(g, x, z, 2.02, .16, MADDER)
        elif t['zone'] == 'orta':
            g.lathe([(0, .72), (.5, .72), (.51, .728), (.51, .75), (.5, .757), (0, .757)], OAK, 36, x, 0, z, 'wood')
            g.lathe([(.27, 0), (.27, .012), (.04, .035), (.032, .7), (.22, .72)], BLACK, 20, x, 0, z)
            for k in range(4):
                a = k * math.pi / 2 + math.pi / 4
                chair(g, x + .74 * math.sin(a), z + .74 * math.cos(a), a, OAK if (k + t['id']) % 2 else INDIGO)
            with g.at(x, 0, z): setting(g, [(.3 * math.sin(k * math.pi / 2 + math.pi / 4), .3 * math.cos(k * math.pi / 2 + math.pi / 4)) for k in range(4)], .757, (.02, .04), (-.07, -.08))
            pendant(g, x, z, 1.98, .27)
        elif t['zone'] == 'divan':
            xb, xe = 3.62, X1 - .02
            g.box(4.0, .71, z - .39, xe, .75, z + .39, OAK, 'wood')
            g.lathe([(.22, 0), (.22, .012), (.035, .03), (.03, .7), (.2, .71)], BLACK, 16, 4.55, 0, z)
            for s in (-1, 1):
                a, b = z + s * .52, z + s * 1.02
                lo, hi = min(a, b), max(a, b)
                g.box(xb + .05, 0, lo + .03, xe, .12, hi - .03, BLACK, skip='d')
                n = 9
                for i in range(n):  # channelled upholstery
                    u0, u1 = xb + (xe - xb) * i / n, xb + (xe - xb) * (i + 1) / n
                    cushion_roll(g, u0, u1, .12, .46, lo, hi, MADDER, 'seat', s)
                    cushion_roll(g, u0, u1, .46, 1.12, hi - .14 if s > 0 else lo, hi if s > 0 else lo + .14, MADDER, 'back', s)
                bk = (hi - .14, hi) if s > 0 else (lo, lo + .14)  # the ends towards the aisle
                for (a0, a1), q0, q1 in (((lo, hi), .12, .46), (bk, .46, 1.12)): g.face([(xb, q0, a0), (xb, q0, a1), (xb, q1, a1), (xb, q1, a0)], MADDER)
                w0, w1 = (hi, hi + .05) if s > 0 else (lo - .05, lo)
                g.box(xb - .03, 0, w0, xe, 1.17, w1, OAK, 'wood', skip='d')
            with g.at(5.0, 0, z): setting(g, [(-.6, .2), (-.6, -.2), (0, .2), (0, -.2), (.6, .2), (.6, -.2)], .75, (-.28, .02), (.32, 0), [(x + .19, z * 1.35) for x in (-.6, 0, .6) for z in (.2, -.2)])
            pendant(g, 4.9, z, 1.92, .24, WHITE)
    # sóri: raised platform with quilts and a low table
    x0, z0, x1, z1 = SORI
    top = .46
    g.box(x0, .34, z0, x1, top, z1, OAK, 'wood')
    for x in (x0 + .06, (x0 + x1) / 2, x1 - .06):
        for z in (z0 + .06, z1 - .06):
            g.lathe([(.05, 0), (.06, .05), (.035, .1), (.06, .2), (.05, .34)], DARK, 12, x, 0, z, 'wood')
    g.box(x0 + 1.0, .0, z1 + .04, x0 + 2.1, .2, z1 + .36, OAK, 'wood', skip='d')  # step
    rail = [((x0 + .04, z0 + .04), (x1 - .04, z0 + .04)), ((x0 + .04, z1 - .04), (x0 + .04, z0 + .04)), ((x1 - .04, z0 + .04), (x1 - .04, z1 - .9))]
    for (ax, az), (bx, bz) in rail:
        L = math.hypot(bx - ax, bz - az)
        n = max(2, round(L / .17))
        for i in range(n + 1):
            px, pz = ax + (bx - ax) * i / n, az + (bz - az) * i / n
            if i in (0, n): g.lathe([(.035, 0), (.035, .5), (.045, .52), (.03, .55), (.042, .59), (0, .63)], DARK, 12, px, top, pz, 'wood')
            else: g.small += 1; g.lathe([(.012, .07), (.022, .16), (.012, .23), (.022, .3), (.012, .4)], OAK, 6, px, top, pz, 'wood'); g.small -= 1
        h = .025
        for y in (.04, .4):
            if abs(bx - ax) > abs(bz - az): g.box(min(ax, bx), top + y, az - h, max(ax, bx), top + y + .045, az + h, DARK, 'wood')
            else: g.box(ax - h, top + y, min(az, bz), ax + h, top + y + .045, max(az, bz), DARK, 'wood')

    def quilt(a, b, c, d):
        rx, rz, yy = .05, .05, top + .075
        P = lambda x, z, y: (x, y, z)
        inn = [(a + rx, d - rz), (c - rx, d - rz), (c - rx, b + rz), (a + rx, b + rz)]
        out = [(a, d), (c, d), (c, b), (a, b)]
        g.face([P(x, z, yy) for x, z in inn], '#8d4b46', 'quilt', [(x / .64, z / .64) for x, z in inn])
        for k in range(4):
            q = (k + 1) % 4
            g.face([P(*out[k], top + .03), P(*out[q], top + .03), P(*inn[q], yy), P(*inn[k], yy)], '#8d4b46', 'quilt', [(x / .64, z / .64) for x, z in (out[k], out[q], inn[q], inn[k])])
            g.face([P(*out[k], top), P(*out[q], top), P(*out[q], top + .03), P(*out[k], top + .03)], MADDER)
    quilt(x0 + .09, z0 + .09, x1 - .09, z0 + .82)
    quilt(x0 + .09, z0 + .84, x0 + .82, z1 - .1)
    quilt(x1 - .82, z0 + .84, x1 - .09, z1 - .1)
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2 + .2
    g.box(cx - .62, top + .3, cz - .42, cx + .62, top + .335, cz + .42, DARK, 'wood')
    for a in (-1, 1):
        for b in (-1, 1): g.box(cx + a * .54 - .025, top, cz + b * .34 - .025, cx + a * .54 + .025, top + .3, cz + b * .34 + .025, DARK, 'wood')
    with g.at(cx, 0, cz): setting(g, [(-.43, .22), (.43, .22), (-.43, -.22), (.43, -.22)], top + .335, (.17, 0), None, [(-.22, .29), (.22, .29), (-.22, -.29), (.22, -.29)])
    g.small += 1
    g.lathe([(.06, 0), (.065, .01), (.15, .05), (.16, .055), (.15, .056), (0, .02)], INDIGO, 20, cx - .2, top + .335, cz)
    for i in range(9):  # bread on the dish
        a = i * 2.4
        g.lathe([(0, 0), (.035, .004), (.042, .016), (.03, .026), (.012, .022), (0, .021)], '#c98d45', 10, cx - .2 + .075 * math.cos(a) * (i > 0), top + .36 + .012 * (i % 3), cz + .075 * math.sin(a) * (i > 0))
    g.small -= 1
    for i, (px, pz, t) in enumerate([(-1.05, -1.12, 0), (-.35, -1.14, 0), (.4, -1.12, 0), (1.05, -1.1, 0), (-1.32, -.2, 1), (-1.3, .5, 1), (1.32, -.25, -1)]):
        cushion(g, cx + px, top + .27, (z0 + z1) / 2 + pz, .5, .42, .17, t * math.pi / 2, [INDIGO, MADDER, WHITE][i % 3], 'flat', -1.15 if t >= 0 else -1.15)
    pendant(g, cx, cz, 1.95, .3, MADDER)
    # counter
    x0, z0, x1, z1 = COUNTER
    g.box(x0 + .04, 0, z0 + .04, x1 - .04, .1, z1 - .05, BLACK, skip='dt')
    g.box(x0, .1, z0, x1, 1.02, z1 - .02, INDIGO, skip='dt')
    x = x0 + .02
    while x < x1 - .03:
        g.box(x, .12, z1 - .02, x + .045, 1.0, z1 + .012, OAK, 'wood', skip='bd')
        x += .075
    g.box(x0 - .04, 1.02, z0 - .04, x1 + .04, 1.07, z1 + .06, '#f4f2ed')
    # cake case
    a, b = 1.9, 3.5
    g.box(a, 1.07, z0 + .06, b, 1.12, z1 - .06, OAK, 'wood', skip='d')
    g.box(a, 1.52, z0 + .06, b, 1.55, z1 - .06, BLACK)
    for px in (a, b - .02):
        for pz in (z0 + .06, z1 - .08): g.box(px, 1.12, pz, px + .02, 1.52, pz + .02, BLACK, skip='td')
    g.box(a + .02, 1.31, z0 + .1, b - .02, 1.322, z1 - .16, WHITE)
    g.small += 1
    for sh, yy in ((0, 1.12), (1, 1.322)):
        for i in range(4):
            px, pz = a + .24 + i * .375, z0 + .33
            g.lathe([(.05, 0), (.13, .012), (.135, .016), (0, .016)], WHITE, 18, px, yy, pz)
            c1, c2 = [('#5b3420', '#f0dfc2'), ('#e9d6b1', '#c98d45'), (MADDER, '#f3e3d6'), ('#c98d45', '#6b3d1d')][(i + sh * 2) % 4]
            if (i + sh) % 2:
                g.lathe([(.1, 0), (.1, .03), (.1, .06), (.1, .09), (.095, .1), (0, .1)], lambda k, c1=c1, c2=c2: c1 if k % 2 == 0 else c2, 20, px, yy + .016, pz, a0=.7, a1=6.283)
            else:
                for k in range(6): g.lathe([(0, 0), (.032, .002), (.036, .02), (.022, .04), (0, .045)], c1 if k % 2 else c2, 10, px + .06 * math.cos(k * 1.047), yy + .016, pz + .06 * math.sin(k * 1.047))
    g.small -= 1
    # coffee machine, till, cups
    mx = .55
    g.box(mx, 1.12, z0 + .1, mx + .8, 1.5, z1 - .2, '#c9ccd0'); g.box(mx - .02, 1.07, z0 + .08, mx + .82, 1.13, z1 - .1, BLACK)
    g.box(mx + .03, 1.5, z0 + .12, mx + .77, 1.53, z1 - .22, BLACK)
    g.box(mx + .05, 1.2, z1 - .2, mx + .75, 1.24, z1 - .16, BLACK); g.box(mx + .08, 1.38, z1 - .2, mx + .72, 1.47, z1 - .17, MADDER)
    g.small += 1
    for i in range(3): g.lathe([(.035, 0), (.035, .05)], BLACK, 12, mx + .2 + i * .2, 1.2 - .05, z1 - .16); g.lathe([(.03, 0), (.04, .07), (.036, .07), (.028, .01), (0, .01)], WHITE, 12, mx + .2 + i * .2, 1.131, z1 - .16)
    for i in range(7):
        for j in range(2): g.lathe([(.03, 0), (.042, .065), (.038, .065), (.028, .01)], WHITE, 10, mx + .1 + i * .1, 1.53, z0 + .2 + j * .1)
    g.small -= 1
    g.box(-1.0, 1.07, z0 + .25, -.72, 1.09, z0 + .5, BLACK); g.box(-1.06, 1.16, z0 + .34, -.66, 1.44, z0 + .37, BLACK); g.box(-.88, 1.09, z0 + .34, -.84, 1.18, z0 + .36, BLACK)
    with g.at(4.35, 0, z1 - .3): setting(g, [], 1.07, (0, 0), (.3, .02))
    # back counter and shelves
    g.box(-2.1, 0, Z0 + .01, 5.95, .9, Z0 + .62, OAK, 'wood', skip='db'); g.box(-2.14, .9, Z0 + .01, 5.98, .94, Z0 + .66, '#f4f2ed', skip='b')
    for y in (1.42, 1.86):
        g.box(-2.0, y, Z0 + .01, 5.7, y + .035, Z0 + .3, OAK, 'wood', skip='b')
        px = -1.85
        g.small += 1
        while px < 5.5:
            k = rnd.randrange(5)
            z = Z0 + .16
            if k == 0:
                for i in range(rnd.randrange(3, 7)): g.lathe(PLATE, WHITE, 14, px + .1, y + .035 + i * .013, z)
                px += .3
            elif k == 1: teapot(g, px + .1, y + .035, z, .3, [WHITE, INDIGO, MADDER][rnd.randrange(3)], [INDIGO, WHITE, WHITE][rnd.randrange(3)]); px += .32
            elif k == 2:
                h = .16 + rnd.random() * .1
                c = ['#7a4a22', '#b7862f', '#4d6b3a', '#8f2f22'][rnd.randrange(4)]
                g.lathe([(.05, 0), (.05, h), (.042, h + .01)], c, 14, px + .06, y + .035, z); g.lathe([(.046, 0), (.046, .03), (0, .03)], DARK, 14, px + .06, y + .045 + h, z); px += .16
            elif k == 3:
                for i in range(3): g.lathe(CUP, WHITE, 10, px + .06 + i * .11, y + .035, z)
                px += .38
            else:
                g.lathe([(.034, 0), (.036, .16), (.013, .22), (.013, .29), (0, .29)], ['#2f4a34', '#7b2a22', '#c7a65a'][rnd.randrange(3)], 12, px + .05, y + .035, z)
                px += .13
        g.small -= 1
    for i, px in enumerate((-.9, .6, 2.1, 3.6)): pendant(g, px, (z0 + z1) / 2, 2.18, .13, BRASS)
    for x, z, k in POTS: plant(g, x, z, k)
    return g


def cushion_roll(g, u0, u1, y0, y1, z0, z1, col, kind, s):
    """One rounded channel of the sofa: top + front bulge (seat) or front bulge + top (back)."""
    n = 4
    w = u1 - u0
    front = z0 if s > 0 else z1  # side that faces the table
    sg = -1 if s > 0 else 1

    def bulge(i): return .018 * math.sin(math.pi * i / n) ** .6 if 0 < i < n else 0
    for i in range(n):
        a, b = u0 + w * i / n, u0 + w * (i + 1) / n
        fa, fb = front + sg * bulge(i), front + sg * bulge(i + 1)
        ta, tb = y1 + bulge(i), y1 + bulge(i + 1)
        back = z1 if s > 0 else z0
        F = [(a, y0, fa), (b, y0, fb), (b, tb, fb), (a, ta, fa)]
        Tq = [(a, ta, fa), (b, tb, fb), (b, tb, back), (a, ta, back)]
        if sg < 0: F, Tq = F[::-1], Tq[::-1]
        g.face(F, col)
        g.face(Tq, col)


def solids():
    """What a visitor cannot walk through: x0, z0, x1, z1."""
    out = []
    for t in TABLES:
        if t['zone'] == 'sori': continue
        a, b = SIZE[t['zone']]
        if t['zone'] == 'divan': out.append([3.58, t['z'] - 1.25, X1, t['z'] + 1.25])
        else: out.append([t['x'] - a, t['z'] - b, t['x'] + a, t['z'] + b])
    out.append([SORI[0], SORI[1], SORI[2], SORI[3] + .36])
    out.append([COUNTER[0] - .05, Z0, X1, COUNTER[3] + .06])
    out += [[x - .26 * k, z - .26 * k, x + .26 * k, z + .26 * k] for x, z, k in POTS]
    return out
