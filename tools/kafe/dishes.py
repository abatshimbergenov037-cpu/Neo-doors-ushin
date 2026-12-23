"""Menyu súwretleri: hár taǵam Blender'da jasaladı.  python dishes.py OUT [id,id…] [size] [samples] [threads]"""
import sys, os, math
import numpy as np
import bpy, bmesh
from mathutils import Vector, noise, Matrix, Euler
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import lin
OUT = sys.argv[1]
R = np.random.default_rng(3)
U = lambda a, b: a + (b - a) * R.random()
TAU = 2 * math.pi


def mat(name, col, rough=.5, sss=0, spec=.5, bump=0, scale=60, col2=None, metal=0, trans=0, ior=1.45, per=0, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n, l = nt.nodes, nt.links
    b = n['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['IOR'].default_value = ior
    b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Transmission Weight'].default_value = trans; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.012, .006, .003); b.inputs['Subsurface Scale'].default_value = 1
    src = None
    if col2:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale * .35; t.inputs['Detail'].default_value = 5; g = n.new('ShaderNodeTexCoord'); l.new(g.outputs['Object'], t.inputs['Vector'])
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .64; r.color_ramp.elements[0].color = (*lin(col), 1); r.color_ramp.elements[1].color = (*lin(col2), 1); l.new(t.outputs[0], r.inputs[0]); src = r.outputs[0]
    if per:  # every piece a little different
        a = n.new('ShaderNodeVertexColor'); a.layer_name = 'k'; x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[6].default_value = (*lin(col), 1)
        if src: l.new(src, x.inputs[6])
        l.new(a.outputs[0], x.inputs[7]); src = x.outputs[2]
    if src: l.new(src, b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*lin(col), 1)
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 6; g = n.new('ShaderNodeTexCoord'); l.new(g.outputs['Object'], t.inputs['Vector']); u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .004; l.new(t.outputs[0], u.inputs['Height']); l.new(u.outputs[0], b.inputs['Normal'])
    return m


def obj(V, F, m, smooth=True, k=None, sub=0):
    me = bpy.data.meshes.new('o'); me.from_pydata([tuple(v) for v in V], [], F); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(F))
    if k is not None: a = me.color_attributes.new('k', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.column_stack([k, np.ones(len(V))]).ravel().astype('f'))
    o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o)
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o


def lathe(prof, m, at=(0, 0, 0), n=96, wob=None):
    V, F = [], []
    for i in range(n):
        a = TAU * i / n
        for j, (r, h) in enumerate(prof):
            q = wob(a, j / (len(prof) - 1)) if wob else 1
            V.append((at[0] + r * q * math.cos(a), at[1] + r * q * math.sin(a), at[2] + h))
    k = len(prof)
    for i in range(n):
        for j in range(k - 1): p = ((i + 1) % n) * k; F.append((i * k + j, p + j, p + j + 1, i * k + j + 1))
    return obj(V, F, m)


def curve(pr, n=10):  # smooth profile through points
    p = [Vector((a, b, 0)) for a, b in pr]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            q = .5 * ((2 * p[i]) + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t * t + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t ** 3); out.append((max(0, q.x), q.y))
    return out + [(pr[-1][0], pr[-1][1])]


def ball(sub=3):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=1); V = np.array([v.co[:] for v in b.verts]); F = [tuple(v.index for v in f.verts) for f in b.faces]; b.free(); return V, F


BALL = {k: ball(k) for k in (1, 2, 3, 4)}


def cube(n=6, p=4.5):  # rounded cube
    V, F = BALL[3]; q = V / (np.abs(V) ** p).sum(1)[:, None] ** (1 / p); return q, F


def rot(a, b, c): return np.array(Euler((a, b, c)).to_matrix())


def lump(V, amp, f, seed):
    return np.array([v * (1 + amp * noise.noise(Vector(v * f) + Vector((seed * 7.3, seed * 3.1, 0)))) for v in V])


def many(base, items, m, var=.12, tint=None, smooth=True):
    """items: (position, rotation matrix, scale xyz)."""
    BV, BF = base; V, F, K = [], [], []
    for i, (p, r, s) in enumerate(items):
        k = len(BV) * i; V.append((BV * np.array(s)) @ r.T + np.array(p)); F += [tuple(q + k for q in f) for f in BF]
        c = np.ones(3) * (1 + var * (R.random() * 2 - 1)); c = c * np.array(tint(i)) if tint else c; K.append(np.tile(c, (len(BV), 1)))
    return obj(np.vstack(V), F, m, smooth, np.clip(np.vstack(K), 0, 3))


def tube(P, r, m, res=5):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.resolution_u = 8; c.use_fill_caps = True
    s = c.splines.new('NURBS'); s.points.add(len(P) - 1); s.use_endpoint_u = True; s.order_u = 4
    for i, p in enumerate(P): s.points[i].co = (*p, 1)
    c.materials.append(m); o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); return o


def herbs(n, where, m=None, s=.0065):
    m = m or mat('herb', '#4f8a2e', .45, .15, per=1)
    V = np.array([[-1, 0, 0], [-.3, -.45, .12], [.5, -.4, .15], [1.1, 0, 0], [.5, .4, .15], [-.3, .45, .12]]) * 1.0; F = [(0, 1, 2, 3), (0, 3, 4, 5)]
    it = []
    for _ in range(n): it.append((where(), rot(U(-.7, .7), U(-.7, .7), U(0, TAU)), [s * U(.6, 1.35)] * 3))
    return many((V, F), it, m, .3, smooth=False)


def disk(r, z, m, at=(0, 0), n=96, wave=0, seed=1):
    V = [(at[0], at[1], z)]; F = []; rr = 14
    for j in range(1, rr + 1):
        for i in range(n): a = TAU * i / n; x, y = at[0] + r * j / rr * math.cos(a), at[1] + r * j / rr * math.sin(a); V.append((x, y, z + wave * noise.noise(Vector((x * 60, y * 60, seed)))))
    for i in range(n): F.append((0, 1 + i, 1 + (i + 1) % n))
    for j in range(rr - 1):
        for i in range(n): a, b = 1 + j * n + i, 1 + j * n + (i + 1) % n; F.append((a, a + n, b + n, b))
    return obj(V, F, m)


def in_disk(r): a, q = U(0, TAU), r * math.sqrt(R.random()); return q * math.cos(a), q * math.sin(a)


CER = lambda: mat('cer', '#f3f0ea', .16, coat=.4); BLUE = lambda: mat('blue', '#29406a', .2, coat=.4)


def plate(r=.135, at=(0, 0)):
    c = CER(); lathe(curve([(0, .006), (r * .6, .006), (r * .68, .009), (r * .95, .021), (r, .025), (r * .985, .027), (r * .93, .0235), (r * .7, .0135), (r * .6, .011), (0, .0105)][::-1], 6), c, (*at, 0))
    b = BLUE(); lathe([(r * .885, .0221), (r * .915, .0238), (r * .925, .0243)], b, (*at, .0003))


def bowl(r=.1, h=.068, at=(0, 0), z=0):
    c = CER(); lathe(curve([(0, .006), (r * .45, .006), (r * .5, 0), (r * .56, .001), (r * .82, h * .4), (r * .98, h * .92), (r, h), (r * .965, h), (r * .93, h * .85), (r * .76, h * .38), (r * .45, h * .15), (0, h * .13)], 6), c, (*at, z))
    b = BLUE(); lathe([(r * .955 + .0012, h * .82), (r * .985 + .0012, h * .93)], b, (*at, z))


MEAT = lambda: mat('meat', '#6a3a24', .42, .08, bump=.7, scale=170, col2='#8d5a38', per=1, coat=.25)


def chunks(pos, m=None, s=(.016, .013, .011), sd=0):
    m = m or MEAT()
    for i, p in enumerate(pos): V, F = cube(); many((lump(V, .28, 1.3, i + sd), F), [(p, rot(U(-.4, .4), U(-.4, .4), U(0, TAU)), [q * U(.85, 1.25) for q in s])], m, .15)


def rings(pos, m=None, r=.016, w=.0022):
    m = m or mat('onion', '#f4ecec', .25, .35, col2='#e3c6d4', scale=20)
    for p in pos:
        a = U(.55, 1) * TAU; k = r * U(.65, 1.2); e = rot(U(-.4, .4), U(-.4, .4), U(0, TAU)); q = [np.array(p) + e @ np.array([k * math.cos(t), k * .86 * math.sin(t), 0]) for t in np.linspace(0, a, 22)]; tube(q, w * U(.7, 1.1), m, 3)


# ------------------------------------------------------------------------------------------------ dishes
def palaw():
    plate(); mound = lambda x, y: .012 + .05 * math.exp(-((x * x + y * y) / .0052) ** 1.25)
    V, F = BALL[2]; it = []
    for _ in range(5200):
        x, y = in_disk(.093); z = mound(x, y) - U(0, .007); it.append(((x, y, z), rot(U(-.8, .8), U(-.8, .8), U(0, TAU)), (.0052 * U(.85, 1.15), .00135, .00125)))
    many((V, F), it, mat('rice', '#f0cf8d', .33, .3, per=1, coat=.2), .1, lambda i: [(1, 1, 1), (1.02, .96, .82), (1, .9, .66)][i % 3])
    V, F = cube(); it = []
    for i in range(230): x, y = in_disk(.088); it.append(((x, y, mound(x, y) + U(-.002, .003)), rot(U(-.45, .45), U(-.45, .45), U(0, TAU)), (.0145 * U(.7, 1.2), .0019, .0017)))
    many((V, F), it, mat('carrot', '#ee8d1f', .35, .3, per=1, coat=.2), .14, lambda i: (1, 1, 1) if i % 3 else (1.0, 1.5, 1.3))
    many(BALL[2], [((x, y, mound(x, y) + .002), rot(0, 0, 0), [.0044] * 3) for x, y in [in_disk(.08) for _ in range(30)]], mat('pea', '#e2b465', .4, .2, per=1), .1)
    many((lump(BALL[2][0], .5, 2.2, 3), BALL[2][1]), [((x, y, mound(x, y) + .002), rot(U(0, 3), U(0, 3), 0), [.004] * 3) for x, y in [in_disk(.085) for _ in range(16)]], mat('raisin', '#3a1a1c', .4), .1)
    chunks([(.012, .004, .07), (-.02, .012, .064), (.0, -.024, .063), (.034, -.012, .056), (-.03, -.016, .057), (.022, .032, .058), (-.006, .036, .056), (.05, .016, .044)], s=(.0165, .0125, .0105))
    lathe(curve([(0, .0), (.012, .0), (.02, .009), (.0165, .02), (.006, .027), (.0035, .037), (0, .038)], 6), mat('garlic', '#e6cfa4', .42, .3, col2='#c9a26c', scale=40), (-.058, -.03, .028), 90, lambda a, t: 1 + .075 * abs(math.sin(a * 5)) * math.sin(math.pi * min(1, t * 1.3)) - .04)
    herbs(26, lambda: (lambda q: (q[0], q[1], mound(*q) + .0045))(in_disk(.08)))


def lagman():
    bowl(.115, .07); br = mat('broth', '#a8481c', .06, .1, coat=1, col2='#c4622a', scale=30); disk(.103, .05, br, wave=.0012)
    nd = mat('noodle', '#f0dcae', .28, .4, coat=.3)
    for i in range(58):
        c, a, r, w = in_disk(.035), U(0, TAU), U(.022, .058), U(1.1, 2.4) * math.pi; h = .05 + .021 * R.random(); q = []
        for t in np.linspace(0, 1, 14): b = a + w * t; k = r * (1 + .18 * math.sin(t * 7 + a)); x, y = c[0] + k * math.cos(b), c[1] + k * math.sin(b); d = math.hypot(x, y); f = min(1, .094 / d); q.append((x * f, y * f, h + .008 * math.sin(t * 9 + a * 3) - .22 * max(0, d - .05) * (h - .03) * 10))
        tube(q, .0027, nd, 3)
    V, F = cube(p=7)
    for col, n, k in (('#c8281d', 24, 1), ('#4f8f2c', 18, 2), ('#e8952a', 14, 3)):
        it = []
        for _ in range(n): x, y = in_disk(.052); it.append(((x + .004, y, .079 - 4 * (x * x + y * y)), rot(U(-.6, .6), U(-.6, .6), U(0, TAU)), (.0078 * U(.7, 1.2), .0056 * U(.7, 1.3), .0017)))
        many((V, F), it, mat('veg' + col, col, .22, .25, per=1, coat=.6), .16)
    chunks([(*in_disk(.045), .08 - .002 * i * 0) for i in range(11)], s=(.011, .008, .006), sd=4); herbs(60, lambda: (lambda q: (q[0], q[1], .0865 - 4 * (q[0] ** 2 + q[1] ** 2)))(in_disk(.055)))
    many(BALL[2], [((*in_disk(.1), .0512), rot(0, 0, 0), (r, r, .0006)) for r in [U(.0015, .005) for _ in range(46)]], mat('oil', '#e0802a', .04, coat=1), .1)


def manti():
    plate(.145); m = mat('dough', '#f3e6cd', .36, .5, bump=.12, scale=60, coat=.25, col2='#ecd8b8')
    for i in range(5):
        a = i * TAU / 5 + .3; x, y = .073 * math.cos(a), .073 * math.sin(a)
        if i == 4: x, y = 0.0, 0.0
        else: a = i * TAU / 4 + .5; x, y = .072 * math.cos(a), .072 * math.sin(a)
        ph = U(0, 6)
        lathe(curve([(0, 0), (.026, 0), (.034, .008), (.0335, .018), (.026, .028), (.014, .035), (.0075, .038), (.009, .043), (.0045, .0445), (0, .041)], 7), m, (x, y, .011), 150, lambda b, t, ph=ph: 1 + (.02 + .13 * max(0, min(1, (t - .32) * 2.4))) * math.sin(b * 13 + t * 5 + ph) * (t < .97) + .03 * math.sin(b * 2 + ph))
    many((lump(BALL[1][0], .6, 3, 1), BALL[1][1]), [((x, y, .0485 - 9 * min(abs((x * x + y * y)), .001)), rot(0, 0, 0), [U(.0005, .0011)] * 3) for x, y in [in_disk(.014) for _ in range(0)]] or [((0, 0, -.1), rot(0, 0, 0), [.001] * 3)], mat('pepper', '#2a201a', .7))
    bowl(.036, .027, (.115, -.115), 0); disk(.032, .0235, mat('cream', '#fbf8f0', .25, .4, coat=.3), (.115, -.115), wave=.004)
    herbs(20, lambda: (.115 + U(-.017, .017), -.115 + U(-.017, .017), .0262), s=.0045); herbs(46, lambda: (*in_disk(.112), .0165), s=.006)
    mr = mat('pp', '#8c2a18', .6); many(BALL[1], [((*in_disk(.115), .0148), rot(0, 0, 0), [U(.0005, .0012)] * 3) for _ in range(90)], mr, .2)


def kabap():
    plate(.155); st = mat('steel', '#cfd2d6', .22, metal=1); m = mat('kab', '#5c2d18', .38, .06, bump=.9, scale=150, col2='#a35c30', per=1, coat=.45); fat = mat('fat', '#d9a868', .35, .3, bump=.5, scale=120, col2='#b77c40', coat=.4)
    lathe(curve([(0, .012), (.05, .012), (.066, .013), (.074, .02), (.07, .028), (.058, .027), (.05, .02), (.02, .019), (0, .019)], 6), mat('nan', '#d8a45c', .55, .15, bump=.35, scale=45, col2='#c07f38'), (-.045, .06, .008), 90, lambda a, t: 1 + .015 * math.sin(a * 3))
    many(BALL[1], [((-.045 + x, .06 + y, .0275 + (.008 if x * x + y * y > .0026 else 0)), rot(0, 0, U(0, 3)), (.0017, .001, .0008)) for x, y in [in_disk(.06) for _ in range(150)]], mat('sesame', '#f3e2b8', .5), .1)
    for k, (oy, an) in enumerate(((-.018, .12), (-.062, .05))):
        d = np.array([math.cos(an), math.sin(an), 0]); e = rot(0, 0, an); V, F = cube(p=8); many((V, F), [((.01, oy, .034 - k * .004), e, (.165, .0032, .0008))], st, 0)
        for i in range(6):
            p = d * (-.078 + i * .0315) + np.array([0.004, oy, .034 - k * .004]); f = i in (2, 4) if k == 0 else i in (1, 4)
            many((lump(cube(p=3.4)[0], .26, 1.4, i + k * 9), BALL[3][1]), [(p, e @ rot(U(-.3, .3), U(-.15, .15), U(-.2, .2)), (.0148, .0185 * U(.9, 1.1), .0145 * U(.9, 1.1)) if not f else (.009, .017, .012))], fat if f else m, .1)
    rings([(U(.045, .115), U(.02, .085), .017 + .004 * i % .012) for i in range(17)], r=.0165); herbs(40, lambda: (U(.04, .12), U(.015, .09), U(.022, .03)))
    t = mat('tom', '#c9261a', .15, .3, coat=.8)
    for x, y in ((.108, -.02), (.092, .004)): many(BALL[3], [((x, y, .026), rot(0, 0, 0), (.0145, .0145, .013))], t, 0)


def sorpa():
    bowl(.118, .072); disk(.107, .053, mat('br', '#c98a34', .04, .15, coat=1, col2='#d79a44', scale=22), wave=.0008)
    po = mat('potato', '#ecc765', .4, .4, bump=.2, scale=60)
    for i, (x, y) in enumerate(((.045, .03), (-.05, .035), (-.01, -.055))): many((lump(cube(p=3)[0], .2, 1.2, i), BALL[3][1]), [((x, y, .054), rot(U(-.5, .5), U(-.5, .5), U(0, 3)), (.024, .018, .015))], po, .05)
    ca = mat('car', '#ea7a1c', .3, .3, coat=.4)
    for i in range(8): x, y = in_disk(.08); lathe(curve([(0, 0), (.0105, 0), (.0118, .002), (.0105, .0045), (0, .0045)], 3), ca, (x, y, .0525), 32)
    chunks([(.005, .03, .062), (.03, -.02, .06), (-.035, -.012, .06), (.062, -.022, .056)], s=(.022, .016, .013), sd=20)
    many(BALL[2], [((x, y, .0543), rot(0, 0, 0), (r, r, .0006)) for (x, y), r in [(in_disk(.1), U(.002, .0065)) for _ in range(60)]], mat('oil', '#e6a93c', .03, coat=1), .1)
    herbs(80, lambda: (*in_disk(.095), .0562)); rings([(*in_disk(.08), .055) for _ in range(5)], r=.011, w=.0014)


def samsa():
    plate(.14); m = mat('puff', '#c98436', .4, .12, bump=.5, scale=55, col2='#e8b765', coat=.35)
    for i, (x, y, z, a) in enumerate(((-.052, .03, .012, .3), (.05, .04, .012, 2.5), (.0, -.05, .012, 4.4), (0.004, .012, .043, 1.2))):
        V, F = BALL[4]; q = []
        for v in V:
            t = math.atan2(v[1], v[0]); h = math.hypot(v[0], v[1]); tri = 1 / max(.5, max(math.cos((t % (TAU / 3)) - TAU / 6), .5)) * .5; tri = min(tri, 1.0)
            rr = h ** .8 * (tri * 1.0) * (1 + .012 * math.sin(v[2] * 60)); q.append((rr * math.cos(t) * .066, rr * math.sin(t) * .066, max(-.1, v[2]) * .0215 * (1 + .1 * noise.noise(Vector(v * 2 + i))) + .002))
        many((np.array(q), F), [((x, y, z), rot(.0 if i < 3 else .08, 0, a), (1, 1, 1))], m, .06)
        sm = mat('sesame', '#f4e6bf' if i % 2 else '#2a2420', .5); it = []
        for _ in range(60): u, w = in_disk(.021); p = np.array([u, w, 0]); it.append(((x + u, y + w, z + .0233 - 5 * (u * u + w * w)), rot(U(-.3, .3), U(-.3, .3), U(0, 3)), (.0016, .001, .0007)))
        many(BALL[1], it, sm, .1)
    herbs(18, lambda: (lambda a, r: (r * math.cos(a), r * math.sin(a), .017))(U(0, TAU), U(.1, .118)))


def salat():
    bowl(.12, .058); red = mat('tomato', '#d0301e', .16, .35, coat=.8, col2='#e2523a', scale=30); skin = red
    base = [(0, 0), (.021, 0), (.0225, .0018), (.021, .0036), (0, .0036)]
    for i in range(46):  # slices
        x, y = in_disk(.082); z = .03 + .042 * math.exp(-(x * x + y * y) / .004) + U(-.004, .004); o = lathe(curve(base, 3), red if i % 3 else mat('t2' + str(i), '#dd4430', .15, .35, coat=.8, col2='#f0866a', scale=60), (0, 0, 0), 30); o.location = (x, y, z); o.rotation_euler = (U(-.6, .6), U(-.6, .6), 0); o.scale = [U(.75, 1.1)] * 3
    cu = mat('cuc', '#d7e8a8', .2, .4, coat=.6); cs = mat('cs', '#3f7a2a', .25)
    for i in range(20):
        x, y = in_disk(.078); z = .035 + .043 * math.exp(-(x * x + y * y) / .004) + U(0, .004); e = (U(-.6, .6), U(-.6, .6), 0)
        for p, m in ((([(0, 0), (.0135, 0), (.0135, .003), (0, .003)]), cu), (([(.0134, 0), (.0144, .0002), (.0144, .0028), (.0134, .003)]), cs)): o = lathe(p, m, (0, 0, 0), 30); o.location = (x, y, z); o.rotation_euler = e
    rings([(lambda q: (q[0], q[1], .042 + .044 * math.exp(-(q[0] ** 2 + q[1] ** 2) / .004)))(in_disk(.075)) for _ in range(34)], r=.016, w=.0015); herbs(110, lambda: (lambda q: (q[0], q[1], .047 + .044 * math.exp(-(q[0] ** 2 + q[1] ** 2) / .004)))(in_disk(.08)))


def gurtik():
    plate(.155); g = mat('gurtik', '#b98f63', .5, .25, bump=.45, scale=90, col2='#a07650', coat=.15); V, F = BALL[3]; n = 0
    for ring, k, z in ((.083, 9, .017), (.043, 5, .023), (0, 1, .029)):
        for i in range(k):
            a = i * TAU / k + ring * 30; many((lump(V, .1, 1.5, n), F), [((ring * math.cos(a), ring * math.sin(a), z), rot(U(-.2, .2), U(-.2, .2), a), (.027, .021, .0085))], g, .08); n += 1
    chunks([(.01, .012, .044), (-.03, .024, .038), (.036, -.016, .039), (-.012, -.032, .04), (.04, .03, .036), (-.045, -.012, .034), (.004, .046, .035)], s=(.021, .014, .0085), sd=40)
    rings([(*in_disk(.07), .045) for _ in range(15)], r=.015, w=.0017); herbs(46, lambda: (*in_disk(.085), U(.034, .05)))
    bowl(.045, .036, (.125, -.12)); disk(.0405, .0285, mat('br', '#c98f3c', .04, .1, coat=1), (.125, -.12)); herbs(14, lambda: (.125 + U(-.024, .024), -.12 + U(-.024, .024), .0298), s=.005)


def shay():
    c, b = CER(), BLUE(); x, y = -.035, .025
    lathe(curve([(0, 0), (.036, 0), (.042, .004), (.063, .03), (.068, .052), (.06, .076), (.04, .094), (.034, .098)], 8), c, (x, y, 0)); lathe(curve([(.0665, .038), (.0688, .049), (.0675, .06)], 5), b, (x, y, 0.0002))
    lathe(curve([(.036, .097), (.033, .103), (.016, .111), (.007, .113), (.007, .117), (.0115, .122), (.009, .129), (0, .131)], 8), c, (x, y, 0)); lathe(curve([(.034, .0995), (.036, .0975)], 2), b, (x, y, .0006))
    P = [(.058, .038), (.082, .046), (.096, .07), (.108, .092)]; d = np.array([math.cos(-.75), math.sin(-.75)]); q = [(x + d[0] * r, y + d[1] * r, z) for r, z in P]; o = tube(q, .0095, c, 8)
    for p, k in zip(o.data.splines[0].points, (1.7, 1.25, .85, .7)): p.radius = k
    q = [(x - d[0] * r, y - d[1] * r, z) for r, z in ((.052, .082), (.082, .092), (.103, .074), (.096, .042), (.064, .03))]; tube(q, .0055, c, 8)
    for px, py in ((.085, -.075), (.02, -.115)):
        bowl(.037, .036, (px, py)); disk(.0335, .0285, mat('tea', '#c9b04a', .03, coat=1, col2='#bfa23c', scale=10), (px, py))
    plate(.05, (-.115, -.075)); V, F = cube(p=9); many((V, F), [((-.115 + X, -.075 + Y, .016 + Z), rot(U(-.2, .2), U(-.2, .2), U(0, 3)), [.0065] * 3) for X, Y, Z in ((0, 0, 0), (.016, .006, 0), (-.014, .01, 0), (.004, -.016, 0), (.002, .003, .012), (-.012, -.012, 0))], mat('sugar', '#fdfdfb', .6, .4, bump=.4, scale=300), .02)


def glass(): return mat('glass', '#ffffff', .0, trans=1, ior=1.12, spec=1, coat=1)


def limonad():
    g = glass(); lathe(curve([(0, 0), (.05, 0), (.053, .004), (.05, .05), (.044, .1), (.047, .135), (.0455, .135), (.0425, .1), (.0483, .05), (.0495, .009), (0, .008)], 7), g, (-.02, .02, 0)); q = [(-.02 - .045, .02 + .0, .12), (-.02 - .085, .02, .118), (-.02 - .09, .02, .06), (-.02 - .05, .02, .04)]; tube(q, .0045, g, 6)
    li = mat('lim', '#fbe98a', .05, trans=.55, sss=.3, ior=1.1); p = li.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = (*lin('#f6e27a'), 1); p.inputs['Emission Strength'].default_value = .32; L = curve([(0, .0085), (.0488, .0095), (.0478, .05), (.0422, .1), (.0428, .118), (0, .118)], 7); lathe(L, li, (-.02, .02, 0))
    ye, rd = mat('lem', '#f2d23a', .3, .3), mat('lemi', '#f3da55', .4, .5)

    def slice_(p, e, r=.024):
        for pr, m in (([(0, 0), (r * .9, 0), (r * .9, .004), (0, .004)], rd), ([(r * .9, -.0002), (r, .0005), (r, .0036), (r * .9, .0042)], ye)): o = lathe(pr, m, (0, 0, 0), 48); o.location = p; o.rotation_euler = e
        V, F = cube(p=9); w = mat('pith', '#fff2b8', .6, .3)
        for i in range(8): a = i * TAU / 8; o = many((V, F), [((r * .45 * math.cos(a), r * .45 * math.sin(a), .0042), rot(0, 0, a), (r * .43, .0006, .0003))], w, 0); o.location = p; o.rotation_euler = e
    slice_((-.005, -.005, .113), (.35, .2, 0)); slice_((-.04, .035, .116), (-.3, .1, 0)); slice_((-.0, -.022, .07), (1.45, 0, .3)); slice_((-.045, -.017, .035), (1.5, 0, -.5)); ice = mat('ice', '#ffffff', .05, trans=.95, ior=1.31)
    V, F = cube(p=7); many((V, F), [((-.02 + a, .02 + b, .117), rot(U(-.4, .4), U(-.4, .4), U(0, 3)), [.0115] * 3) for a, b in ((.02, .015), (-.012, -.018), (.0, .028))], ice, 0)
    G2 = curve([(0, 0), (.026, 0), (.028, .003), (.031, .07), (.0295, .07), (.0265, .006), (0, .006)], 6); lathe(G2, g, (.082, -.06, 0)); lathe(curve([(0, .0065), (.0262, .0068), (.0288, .055), (0, .055)], 6), li, (.082, -.06, 0)); slice_((.108, -.066, .068), (1.45, .25, 1.2), .021)
    lf = mat('mint', '#4d9a36', .35, .2, bump=.4, scale=90, per=1); V = np.array([[-1, 0, 0], [-.45, -.42, .16], [.3, -.42, .18], [1, 0, 0], [.3, .42, .18], [-.45, .42, .16], [-.4, 0, 0], [.35, 0, 0]]); F = [(0, 1, 6), (1, 2, 7, 6), (2, 3, 7), (0, 6, 5), (6, 7, 4, 5), (7, 3, 4)]
    o = many((V, F), [((-.02 + .02 * math.cos(a) + .01, .02 + .02 * math.sin(a), .128 + .004 * (i % 3)), rot(0, -.55, a), (.0165, .0145, .015)) for i, a in enumerate(np.linspace(0, TAU, 8)[:-1])], lf, .15); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2
    slice_((.02, -.115, .001), (0, 0, .4), .026); slice_((-.055, -.1, .001), (0, 0, 1.4), .026)


def kapuchino():
    c, b = CER(), BLUE(); lathe(curve([(0, .004), (.035, .004), (.04, .006), (.07, .014), (.078, .019), (.077, .021), (.066, .0165), (.034, .0095), (0, .009)], 6), b)
    lathe(curve([(0, .012), (.022, .012), (.026, .01), (.031, .014), (.049, .042), (.0535, .066), (.0515, .0665), (.047, .046), (.032, .02), (0, .017)], 7), c); tube([(.046, 0, .058), (.074, 0, .062), (.082, 0, .045), (.06, 0, .028), (.036, 0, .027)], .0045, c, 8)
    im = bpy.data.images.new('art', 512, 512); y, x = np.mgrid[-1:1:512j, -1:1:512j]; x, y = x * 1.12, y * 1.12 + .02; r = np.hypot(x, y)
    heart = lambda s, oy: (((x / s) ** 2 + ((y + oy) / s) ** 2 - 1) ** 3 - (x / s) ** 2 * ((y + oy) / s) ** 3)
    k = np.zeros_like(x)
    for s, w in ((.62, 1), (.5, 0), (.42, 1), (.29, 0), (.22, 1)): k[heart(s, .04) < 0] = w
    from numpy import convolve
    for _ in range(3): k = (k + np.roll(k, 2, 0) + np.roll(k, -2, 0) + np.roll(k, 2, 1) + np.roll(k, -2, 1)) / 5
    co, wh = np.array([.42, .2, .085]), np.array([.93, .84, .7]); a = co + (wh - co) * k[..., None]; a = a * (1 - .35 * np.clip((r - .8) / .25, 0, 1))[..., None]; px = np.ones((512, 512, 4)); px[..., :3] = a; im.colorspace_settings.name = 'Linear Rec.709'; im.pixels.foreach_set(px.astype('f').ravel())
    m = mat('foam', '#ffffff', .35, .1, bump=.08, scale=300, coat=.2); n, l = m.node_tree.nodes, m.node_tree.links; t = n.new('ShaderNodeTexImage'); t.image = im; g = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, .5); mp.inputs['Location'].default_value = (.5, .5, 0); mp.inputs['Scale'].default_value = (10, 10, 10); l.new(g.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0]); l.new(t.outputs[0], n['Principled BSDF'].inputs['Base Color'])
    disk(.0495, .0595, m, wave=.0008); tube([(-.05, -.075, .024), (-.01, -.071, .021), (.03, -.066, .0225)], .0018, mat('st', '#d5d7da', .2, metal=1), 5); many(BALL[3], [((.042, -.0645, .0225), rot(0, 0, .1), (.013, .0085, .002))], mat('st', '#d5d7da', .2, metal=1), 0)
    V, F = BALL[3]; bn = mat('bean', '#4a2716', .35, coat=.4, bump=.2)
    for X, Y in ((-.1, -.06), (-.112, -.045), (-.095, -.082), (.1, .07)): many((V, F), [((X, Y, .005), rot(U(-.3, .3), .2, U(0, 3)), (.0078, .0056, .0045))], bn, .1)


def medovik():
    plate(.12); ck, cr = mat('cake', '#b9742f', .75, .1, bump=.8, scale=190, col2='#d29248'), mat('cream', '#fbf2de', .35, .4, bump=.15, scale=70); a0, a1, Rr = -.3, .42, .118; z = .012
    def wedge(z0, z1, k, m, n=16):
        c = (-.062, 0); P = [c] + [(c[0] + Rr * k * math.cos(a0 + (a1 - a0) * i / n), c[1] + Rr * k * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]; e = .0 if m is ck else .0008; L = len(P); V = [(x, y, z0) for x, y in P] + [(x, y, z1) for x, y in P]; F = [tuple(range(L))[::-1], tuple(range(L, 2 * L))] + [(i, (i + 1) % L, (i + 1) % L + L, i + L) for i in range(L)]; o = obj(V, F, m, False); o.rotation_euler = (0, 0, .75); return o
    for i in range(8): wedge(z, z + .0055, 1, ck); z += .0055; wedge(z, z + .0034, .994, cr); z += .0034
    V, F = cube(p=3.5); it = []
    for _ in range(1500):
        t = math.sqrt(R.random()); b = U(a0, a1); x, y = -.062 + Rr * t * math.cos(b), Rr * t * math.sin(b); q = rot(0, 0, .75) @ np.array([x, y, 0]); it.append(((q[0], q[1], z + U(0, .0022)), rot(U(0, 3), U(0, 3), 0), [U(.0008, .0024)] * 3))
    for _ in range(500): b = U(a0, a1); q = rot(0, 0, .75) @ np.array([-.062 + (Rr + .001) * math.cos(b), (Rr + .001) * math.sin(b), 0]); it.append(((q[0], q[1], U(.013, z)), rot(U(0, 3), U(0, 3), 0), [U(.0008, .0024)] * 3))
    for _ in range(120): x, y = in_disk(.095); it.append(((x, y, .0135), rot(0, 0, 0), [U(.0006, .0017)] * 3))
    many((BALL[1][0], BALL[1][1]), it, mat('crumb', '#c08038', .8, per=1), .3)
    be = mat('berry', '#b3182a', .2, .3, coat=.7); many((lump(BALL[3][0], .22, 6, 1), BALL[3][1]), [((-.06, -.055, .022), rot(0, 0, 0), [.0098] * 3), ((-.04, -.066, .022), rot(1, 0, 0), [.009] * 3), ((-.062, -.036, .021), rot(0, 1, 0), [.0088] * 3)], be, .1); herbs(5, lambda: (-.05 + U(-.02, .02), -.052 + U(-.012, .012), .031), s=.012)


DISH = dict(gurtik=(gurtik, .43), palaw=(palaw, .37), lagman=(lagman, .345), manti=(manti, .42), kabap=(kabap, .42), sorpa=(sorpa, .35), samsa=(samsa, .38), salat=(salat, .35), shay=(shay, .43), limonad=(limonad, .42), kapuchino=(kapuchino, .3), medovik=(medovik, .32))


def scene(name, size, spp, threads):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; c = S.cycles; c.samples = spp; c.use_denoising = True; c.max_bounces = 12; c.transmission_bounces = 10; c.sample_clamp_indirect = 4; c.caustics_refractive = c.caustics_reflective = False
    if threads: S.render.threads_mode = 'FIXED'; S.render.threads = threads
    f, w = DISH[name]; f()
    # oak table top, the same wood as in the hall
    m = bpy.data.materials.new('top'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(OUT + '/tex/wood.jpg'); g = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 2, 2); mp.inputs['Rotation'].default_value = (0, 0, .35); l.new(g.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0]); x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*lin('#cf9f68'), 1); l.new(t.outputs[0], x.inputs[6]); l.new(x.outputs[2], n['Principled BSDF'].inputs['Base Color']); n['Principled BSDF'].inputs['Roughness'].default_value = .42
    obj([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [(0, 1, 2, 3)], m, False)
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (*lin('#dfe6f2'), 1); W.node_tree.nodes['Background'].inputs[1].default_value = .42

    def area(p, e, sz, col):
        d = bpy.data.lights.new('l', 'AREA'); d.energy = e; d.size = sz; d.color = lin(col); o = bpy.data.objects.new('l', d); o.location = p; o.rotation_euler = (Vector((0, 0, .02)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
    area((-.75, .8, .85), 17, .55, '#fff0dc'); area((.9, -.3, .8), 3.2, .9, '#dfe9ff')
    cd = bpy.data.cameras.new('c'); cd.angle = math.radians(24); co = bpy.data.objects.new('c', cd); el = math.radians(47); dist = w * .84 / 2 / math.tan(math.radians(12)); tz = .022 if name not in ('limonad', 'shay') else .045
    co.location = (0, -dist * math.cos(el), dist * math.sin(el) + tz); co.rotation_euler = (Vector((0, 0, tz)) - co.location).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(co); S.camera = co; cd.dof.use_dof = True; cd.dof.focus_distance = dist - .03; cd.dof.aperture_fstop = 5
    S.render.resolution_x = S.render.resolution_y = size; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = .95
    os.makedirs(OUT + '/dish', exist_ok=True); S.render.filepath = f'{OUT}/dish/{name}.png'; bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    ids = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != 'all' else list(DISH)
    for i in ids: scene(i, int(sys.argv[3]) if len(sys.argv) > 3 else 560, int(sys.argv[4]) if len(sys.argv) > 4 else 72, int(sys.argv[5]) if len(sys.argv) > 5 else 0)
