"""Kafe zalın Blender'da qurıw, jarıqtı esaplaw hám saytqa shıǵarıw.
   pip install bpy numpy pillow
   python tex.py OUT/tex
   python scene.py OUT view            # tez súwret (tekseriw ushın)
   python scene.py OUT bake day|eve room|furn   # jarıq kartası
   python scene.py OUT export          # hall.bin, plan.js"""
import sys, os, math, json, struct
import numpy as np
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo
from geo import lin, X0, X1, Z0, Z1, H, WIN, SILL, HEAD, TABLES

OUT, CMD = sys.argv[1], sys.argv[2:]
B = lambda p: (p[0], -p[2], p[1])  # three -> blender
AVG = {'floor': .72, 'wood': .78, 'mural': 1, 'quilt': 1, 'tile': 1}  # textures darken the colour a little on average

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'
S.cycles.device = 'CPU'
S.cycles.max_bounces = 7; S.cycles.diffuse_bounces = 6
S.cycles.sample_clamp_indirect = 6
S.cycles.caustics_reflective = S.cycles.caustics_refractive = False


def material(name, tex=None, preview=False):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    o = n.new('ShaderNodeOutputMaterial'); d = n.new('ShaderNodeBsdfDiffuse'); a = n.new('ShaderNodeVertexColor'); a.layer_name = 'col'
    if tex and preview:
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{OUT}/tex/{tex}.jpg'); uv = n.new('ShaderNodeUVMap'); uv.uv_map = 'uv0'
        l.new(uv.outputs[0], t.inputs[0]); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
        one = tex in ('mural', 'quilt', 'tile')
        l.new(t.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (1, 1, 1, 1)
        if not one: l.new(a.outputs[0], mx.inputs[7])
        l.new(mx.outputs[2], d.inputs[0])
    else: l.new(a.outputs[0], d.inputs[0])
    l.new(d.outputs[0], o.inputs[0])
    return m


def build(g, name, preview, part=None):
    me = bpy.data.meshes.new(name)
    V, F, idx = [], [], {}
    for p, *_ in g.faces:
        f = []
        for q in p:
            k = tuple(round(v, 5) for v in q)
            if k not in idx: idx[k] = len(V); V.append(B(k))
            f.append(idx[k])
        F.append(f)
    keep = [i for i, f in enumerate(F) if len(set(f)) == len(f) and (part is None or g.faces[i][4] == part)]
    me.from_pydata(V, [], [F[i] for i in keep])
    mats = sorted({g.faces[i][2] for i in keep})
    for m in mats: me.materials.append(material(name + m, None if m in ('flat', 'leaf') else m, preview))
    me.polygons.foreach_set('material_index', [mats.index(g.faces[i][2]) for i in keep])
    col = me.color_attributes.new('col', 'FLOAT_COLOR', 'CORNER'); u0 = me.uv_layers.new(name='uv0')
    C, U = [], []
    for i in keep:
        p, c, m, uv, _ = g.faces[i]
        k = 1 if preview or m not in AVG else AVG[m]
        for t in uv: C += [c[0] * k, c[1] * k, c[2] * k, 1]; U += t
    col.data.foreach_set('color', C); u0.data.foreach_set('uv', U)
    me.update()
    if name == 'prop':
        me.polygons.foreach_set('use_smooth', [True] * len(keep)); me.set_sharp_from_angle(angle=math.radians(42))
    ob = bpy.data.objects.new(name, me); S.collection.objects.link(ob)
    ob['mats'] = mats
    return ob


def unwrap(ob, margin):
    me = ob.data
    lm = me.uv_layers.new(name='lm'); me.uv_layers.active = lm
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=margin, area_weight=0, correct_aspect=False, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT'); ob.select_set(False)


def emit(name, pts, col, power):
    me = bpy.data.meshes.new(name); me.from_pydata([B(p) for p in pts], [], [range(len(pts))])
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; n.clear()
    o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*lin(col), 1); e.inputs[1].default_value = power
    m.node_tree.links.new(e.outputs[0], o.inputs[0]); me.materials.append(m)
    ob = bpy.data.objects.new(name, me); S.collection.objects.link(ob); return ob


def light(kind, p, watts, col, aim=None, **kw):
    d = bpy.data.lights.new('l', kind); d.energy = watts; d.color = lin(col)
    for k, v in kw.items(): setattr(d, k, v)
    o = bpy.data.objects.new('l', d); o.location = B(p); S.collection.objects.link(o)
    if aim is not None:
        import mathutils
        o.rotation_euler = mathutils.Vector(np.array(B(aim)) - np.array(B(p))).to_track_quat('-Z', 'Y').to_euler()
    return o


def lights(mode):
    day = mode == 'day'
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (*lin('#a9c8f2' if day else '#41568f'), 1); bg.inputs[1].default_value = 3.0 if day else .16
    # pale ground outside
    e = bpy.data.meshes.new('gnd'); e.from_pydata([B(p) for p in [(-40, -.3, 40), (40, -.3, 40), (40, -.3, -40), (-40, -.3, -40)]], [], [(0, 1, 2, 3)]); m = bpy.data.materials.new('gnd'); m.use_nodes = True; e.materials.append(m)
    S.collection.objects.link(bpy.data.objects.new('gnd', e))
    # portals keep the sky light clean
    for a, b in WIN:
        o = light('AREA', (X0 - .28, (SILL + HEAD) / 2, (a + b) / 2), 1, '#ffffff', (X0 + 5, (SILL + HEAD) / 2, (a + b) / 2), shape='RECTANGLE', size=b - a, size_y=HEAD - SILL); o.data.cycles.is_portal = True
    for a, b, y0, y1 in ((2.0, 4.9, .5, 2.7), (-5.6, -3.0, .5, 2.7), (-1.45, .45, 0, 2.45)):
        o = light('AREA', ((a + b) / 2, (y0 + y1) / 2, Z1 + .1), 1, '#ffffff', ((a + b) / 2, (y0 + y1) / 2, 0), shape='RECTANGLE', size=b - a, size_y=y1 - y0); o.data.cycles.is_portal = True
    if day:
        light('SUN', (-20, 12, 6), 17, '#ffe9c8', (-20 + 1.0, 12 - .72, 6 - .42), angle=math.radians(1.2))
    k = .4 if day else 1
    for x, y, z, r in geo.LAMPS: light('POINT', (x, y, z), (46 if r > .2 else 30 if r > .14 else 24) * k, '#ffc98a' if day else '#ffd7a6', shadow_soft_size=.045)
    # strip that washes the embroidery, light over the counter shelves, menu boards
    light('AREA', (X1 - .5, H - .12, .5), 60 * k, '#ffd9ac', (X1 - .02, 1.9, .5), shape='RECTANGLE', size=7.6, size_y=.06)
    light('AREA', (1.9, 2.32, Z0 + .3), 34 * k, '#ffd9a8', (1.9, 1.2, Z0 + .1), shape='RECTANGLE', size=7.2, size_y=.05)
    light('AREA', (-4.3, H - .12, Z0 + .5), 40 * k, '#ffd9ac', (-4.3, 1.4, Z0), shape='RECTANGLE', size=3, size_y=.06)
    for q in BOARDS: emit('board', q, '#ffe6c4', 1.1 if day else 1.5)


BX = (-1.95, .62, 3.19)
BOARDS = [[(x, 2.42, Z0 + .34), (x + 2.45, 2.42, Z0 + .34), (x + 2.45, 3.32, Z0 + .56), (x, 3.32, Z0 + .56)] for x in BX]


def camera(p, q, fov=62):
    c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(fov); o = bpy.data.objects.new('c', c); o.location = B(p); S.collection.objects.link(o)
    import mathutils
    o.rotation_euler = mathutils.Vector(np.array(B(q)) - np.array(B(p))).to_track_quat('-Z', 'Y').to_euler(); S.camera = o


rm, fu = geo.room(), geo.furniture()
if CMD[0] == 'view':
    for g, n in ((rm, 'room'), (fu, 'furn')): ob = build(g, n, True); print(n, len(ob.data.vertices), len(ob.data.polygons))
    lights(CMD[1])


    S.cycles.samples = 20; S.cycles.use_denoising = True
    S.render.resolution_x, S.render.resolution_y = 760, 430
    S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = .1 if CMD[1] == 'day' else .9
    CAM = {'in': ((-.6, 1.6, 5.1), (-.3, 1.35, -3)), 'mural': ((-3.4, 1.6, 4.2), (5, 1.3, -1)), 'sori': ((-1.3, 1.65, -2.4), (-4.7, .8, -6.4)), 'win': ((2.6, 1.6, -3.6), (-5.6, 1.2, 1.5)), 'bar': ((-.2, 1.55, -2.2), (2.2, 1.55, -7)), 'close': ((-1.0, 1.5, 3.6), (-2.5, .75, 2.2))}
    for c in CMD[2].split(','):
        camera(*CAM[c]); S.render.filepath = f'{OUT}/v-{CMD[1]}-{c}.png'; bpy.ops.render.render(write_still=True)


elif CMD[0] == 'prep':
    obs = [build(rm, 'room', False), build(fu, 'furn', False, False), build(fu, 'prop', False, True)]
    # big flat walls get more grid so nothing else is needed; pack every surface into its own light map
    unwrap(obs[0], .004); unwrap(obs[1], .0012)
    for m in ('day', 'eve'): obs[2].data.color_attributes.new('lit-' + m, 'FLOAT_COLOR', 'CORNER')
    print('prop', len(obs[2].data.polygons))
    for o in obs[:2]:
        u = np.empty(len(o.data.loops) * 2, 'f'); o.data.uv_layers['lm'].data.foreach_get('uv', u); u = u.reshape(-1, 2)
        a = 0
        for p in o.data.polygons:
            q = u[list(p.loop_indices)]; x, y = q[:, 0], q[:, 1]; a += abs(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1))) / 2
        print(o.name, 'polys', len(o.data.polygons), 'uv filled', round(a, 3), 'area m2', round(sum(p.area for p in o.data.polygons), 1), 'range', u.min(0), u.max(0))
    bpy.ops.wm.save_as_mainfile(filepath=OUT + '/hall.blend')

elif CMD[0] == 'bake':  # mode, object, size, samples
    mode, name, size, spp = CMD[1], CMD[2], int(CMD[3]), int(CMD[4])
    bpy.ops.wm.open_mainfile(filepath=OUT + '/hall.blend'); S = bpy.context.scene
    lights(mode); S.cycles.samples = spp; S.cycles.use_denoising = False; S.cycles.use_adaptive_sampling = False
    if CMD[5:]: S.render.threads_mode = 'FIXED'; S.render.threads = int(CMD[5])
    ob = bpy.data.objects[name]
    b = S.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 0; b.use_clear = True
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    if name == 'prop':
        ca = ob.data.color_attributes; ca.active_color = ca['lit-' + mode]
        b.target = 'VERTEX_COLORS'; bpy.ops.object.bake(type='DIFFUSE')
        a = np.empty(len(ob.data.loops) * 4, 'f'); ca['lit-' + mode].data.foreach_get('color', a); a = a.reshape(-1, 4)
        np.save(f'{OUT}/lm-{mode}-prop.npy', a.astype('f2')); print('baked', mode, name, np.percentile(a[:, :3].max(1), [1, 10, 50, 90, 99, 99.9]).round(3)); sys.exit()
    img = bpy.data.images.new('lm', size, size, float_buffer=True, alpha=True); img.generated_color = (0, 0, 0, 0)
    for m in ob.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
    ob.data.uv_layers.active = ob.data.uv_layers['lm']; ob.data.uv_layers['lm'].active_render = True
    bpy.ops.object.bake(type='DIFFUSE')
    a = np.empty(size * size * 4, 'f'); img.pixels.foreach_get(a); a = a.reshape(size, size, 4)[::-1]
    np.save(f'{OUT}/lm-{mode}-{name}.npy', a.astype('f2')); m = a[..., 3] > 0
    print('baked', mode, name, 'cover', round(m.mean(), 3), 'pct', np.percentile(a[m][:, :3].max(1), [1, 10, 50, 90, 99, 99.9]).round(3))

elif CMD[0] == 'export':  # -> OUT/web: hall.bin, plan.js, light maps
    from PIL import Image
    from oidn import denoise
    web = OUT + '/web'; os.makedirs(web, exist_ok=True); R = 8
    bpy.ops.wm.open_mainfile(filepath=OUT + '/hall.blend')
    enc = lambda v: np.clip((np.maximum(v, 0) / R) ** (1 / 2.2) * 255 + .5, 0, 255).astype('u1')
    blob, groups = b'', []

    def fill(a):  # colour the empty texels from their neighbours, coarse to fine
        lv = [(a[..., :3] * (a[..., 3:] > 0), (a[..., 3:] > 0).astype('f4'))]
        while lv[-1][0].shape[0] > 2:
            c, w = lv[-1]; h = c.shape[0] // 2; c, w = c.reshape(h, 2, h, 2, 3).sum((1, 3)), w.reshape(h, 2, h, 2, 1).sum((1, 3)); lv.append((c / np.maximum(w, 1), np.minimum(w, 1)))
        c = lv[-1][0]
        for q, w in lv[-2::-1]: c = np.where(w > 0, q, c.repeat(2, 0).repeat(2, 1))
        return c.astype('f4')

    for name in ('room', 'furn', 'prop'):
        me = bpy.data.objects[name].data; mats = list(bpy.data.objects[name]['mats']); me.calc_loop_triangles()
        nl, nt = len(me.loops), len(me.loop_triangles)
        get = lambda c, k, n, d='f': (lambda a: (c.foreach_get(k, a), a)[1].reshape(-1, n))(np.empty(len(c) * n, d))
        co = get(me.vertices, 'co', 3)[get(me.loops, 'vertex_index', 1, 'i')[:, 0]]
        pos = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1); assert np.abs(pos).max() < 8
        uv = get(me.uv_layers['uv0'].data, 'uv', 2)
        col = np.clip(get(me.color_attributes['col'].data, 'color', 4)[:, :3], 0, 1)
        row = [np.round(np.column_stack([pos, np.zeros(nl)]) / 8 * 32767).astype('<i2').view('u1').reshape(nl, -1), np.round(np.clip(uv, -15.9, 15.9) * 2048).astype('<i2').view('u1').reshape(nl, -1), np.round(np.column_stack([col ** .5, np.ones(nl)]) * 255).astype('u1')]
        flat = np.repeat(np.isin(get(me.polygons, 'material_index', 1, 'i')[:, 0], [i for i, m in enumerate(mats) if m in ('flat', 'leaf')]), get(me.polygons, 'loop_total', 1, 'i')[:, 0])
        row[1][flat] = 0  # plain colours need no texture position
        if name == 'prop':
            # corners that share a place and a normal share their light: less noise, fewer vertices
            _, g = np.unique(np.round(np.column_stack([pos * 5000, get(me.corner_normals, 'vector', 3) * 12])).astype('i4'), axis=0, return_inverse=True); g = g.ravel(); cnt = np.bincount(g)[:, None]
            for m in ('day', 'eve'):
                p = f'{OUT}/lm-{m}-prop.npy'; a = np.load(p if os.path.exists(p) else f'{OUT}/lm-day-prop.npy').astype('f8'); a = (np.column_stack([np.bincount(g, a[:, i]) for i in range(3)]) / cnt)[g]; row.append(np.column_stack([enc(a[:, :3]), np.full(nl, 255, 'u1')]))
        else:
            row.append(np.round(np.clip(get(me.uv_layers['lm'].data, 'uv', 2), 0, 1) * 65535).astype('<u2').view('u1').reshape(nl, -1))
        rec = np.concatenate(row, 1); rec = np.ascontiguousarray(rec); un, inv = np.unique(rec.view([('', rec.dtype)] * rec.shape[1]), return_inverse=True); un = un.view('u1').reshape(len(un), -1); inv = inv.ravel()
        tri = inv[get(me.loop_triangles, 'loops', 3, 'i')]; mi = get(me.loop_triangles, 'material_index', 1, 'i')[:, 0]
        mats = ['flat' if m == 'leaf' else m for m in mats]; draws, idx = [], []
        for m in sorted(set(mats)): t = tri[np.isin(mi, [i for i, q in enumerate(mats) if q == m])]; draws.append([m, sum(map(len, idx)) * 3, len(t) * 3]); idx.append(t)
        idx = np.concatenate(idx).ravel()  # renumber the vertices in the order they are drawn
        used, first = np.unique(idx, return_index=True); used = used[np.argsort(first)]; new = np.empty(len(un), 'i8'); new[used] = np.arange(len(used)); idx, un = new[idx], un[used]
        cols, o = [], 0
        for w in [x.shape[1] for x in row]: cols.append(len(blob)); b = un[:, o:o + w].tobytes(); blob += b + b'\0' * (-len(b) % 4); o += w
        big = len(un) > 65535; cols.append(len(blob)); b = idx.astype('<u4' if big else '<u2').tobytes(); blob += b + b'\0' * (-len(b) % 4)
        groups.append(dict(name=name, n=len(un), at=cols, big=big, tri=len(idx), draws=draws)); print(name, len(un), 'verts', len(idx) // 3, 'tris')
    open(web + '/hall.bin', 'wb').write(blob)
    for m in ('day', 'eve'):
        for name in ('room', 'furn'):
            p = f'{OUT}/lm-{m}-{name}.npy'
            if not os.path.exists(p): print('missing', p); p = f'{OUT}/lm-day-{name}.npy'
            a = np.load(p).astype('f4'); f = denoise(np.minimum(fill(a), R)); im = Image.fromarray(enc(f))
            size = min(im.width, {'dayroom': 2048, 'dayfurn': 2048}.get(m + name, 1024)); im = im.resize((size, size), Image.LANCZOS) if size < im.width else im
            im.save(f'{web}/light-{m}-{name}.webp', quality=86, method=6)
    plan = dict(bounds=[X0, Z0, X1, Z1], height=H, range=R, tables=[{**t, 'look': list(t['look'])} for t in TABLES], size=geo.SIZE, solids=[[round(v, 3) for v in s] for s in geo.solids()], windows=WIN, sill=[SILL, HEAD], counter=geo.COUNTER, sori=geo.SORI, lamps=[[round(v, 3) for v in l] for l in geo.LAMPS], boards=[[[round(v, 3) for v in p] for p in q] for q in BOARDS], groups=groups)
    open(web + '/plan.js', 'w').write('/* tools/kafe/scene.py jasaǵan: zaldıń jobası hám hall.bin mazmunı */\nwindow.KAFE_PLAN = ' + json.dumps(plan, separators=(',', ':')) + ';\n')
    for n in ('floor', 'wood', 'mural', 'quilt', 'tile', 'street-d', 'street-e'): Image.open(f'{OUT}/tex/{n}.jpg').save(f'{web}/{n}.webp', quality=82, method=6)
    print({f: os.path.getsize(web + '/' + f) // 1024 for f in sorted(os.listdir(web))})
