/* Kafe zalınıń 3D kórinisi hám ondaǵı jollar. Geometriya hám jarıq Blender'da tayarlanǵan (tools/kafe),
   kúndizgi hám keshki jarıq kartaları `setEvening(0…1)` menen aralastırıladı. */
import * as T from '../zal/vendor/three.module.min.js';

const FONT = "'Fira Sans Condensed', 'Arial Narrow', sans-serif";
const VERT = `
attribute vec2 uv0; attribute vec3 tint;
#ifdef SMALL
attribute vec3 day; attribute vec3 eve; varying vec3 vD; varying vec3 vE;
#else
attribute vec2 lm; varying vec2 vL;
#endif
varying vec2 vU; varying vec3 vT; varying vec3 vP;
void main(){ vU=uv0*16.; vT=tint*tint;
#ifdef SMALL
vD=pow(day,vec3(2.2)); vE=pow(eve,vec3(2.2));
#else
vL=lm;
#endif
vec4 w=modelMatrix*vec4(position*8.,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = `
uniform float k; uniform float gain; uniform float alpha;
#ifdef MAP
uniform sampler2D map; uniform float lift;
#endif
#ifdef SMALL
varying vec3 vD; varying vec3 vE;
#else
uniform sampler2D dayMap; uniform sampler2D eveMap; varying vec2 vL;
#endif
varying vec2 vU; varying vec3 vT; varying vec3 vP;
void main(){ 
#ifdef PLAIN
vec3 c=vec3(1.);
#else
vec3 c=vT;
#endif
#ifdef MAP
vec4 t=texture2D(map,vU); c*=t.rgb*lift;
#endif
#ifdef SMALL
vec3 l=mix(vD,vE,k)*8.;
#else
vec3 l=mix(pow(texture2D(dayMap,vL).rgb,vec3(2.2)),pow(texture2D(eveMap,vL).rgb,vec3(2.2)),k)*8.;
#endif
float a=1.;
#ifdef POLISH
vec3 v=normalize(cameraPosition-vP); a=mix(.95,.72,pow(1.-clamp(v.y,0.,1.),3.));
#endif
gl_FragColor=vec4(c*l*gain,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

/* ---------------- moving about: a grid of free places, shortest way over it ---------------- */
export function makeWays(P) {
  const R = 0.27, C = 0.12, [x0, z0, x1, z1] = P.bounds, nx = Math.ceil((x1 - x0) / C), nz = Math.ceil((z1 - z0) / C);
  const free = (x, z) => x > x0 + R && x < x1 - R && z > z0 + R && z < z1 - R && !P.solids.some(s => { const dx = Math.max(s[0] - x, 0, x - s[2]), dz = Math.max(s[1] - z, 0, z - s[3]); return dx * dx + dz * dz < R * R; });
  const at = i => [x0 + (i % nx + 0.5) * C, z0 + ((i / nx | 0) + 0.5) * C], cell = (x, z) => Math.min(nz - 1, Math.max(0, Math.floor((z - z0) / C))) * nx + Math.min(nx - 1, Math.max(0, Math.floor((x - x0) / C)));
  const ok = Uint8Array.from({ length: nx * nz }, (_, i) => free(...at(i)));
  const nearest = (x, z) => { if (free(x, z)) return [x, z]; let b = 0, d = 1e9; for (let i = 0; i < ok.length; i++) if (ok[i]) { const p = at(i), q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < d) { d = q; b = i; } } return at(b); };
  const clear = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 0.06); for (let i = 1; i < n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const route = (a, b) => { // a and b may stand in a tight place: the way runs between the nearest free ones
    const A = nearest(...a), B = nearest(...b), wrap = p => [a, ...p, b].filter((q, i, l) => !i || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 0.02);
    if (clear(A, B)) return wrap([A, B]);
    const s = cell(...A), g = cell(...B), from = new Int32Array(ok.length).fill(-1), cost = new Float32Array(ok.length).fill(1e9), heap = [[0, s]]; cost[s] = 0; from[s] = s;
    const push = e => { heap.push(e); let i = heap.length - 1; while (i && heap[(i - 1) >> 1][0] > heap[i][0]) { const p = (i - 1) >> 1; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; for (let i = 0; ;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
    const [gx, gz] = [g % nx, g / nx | 0];
    while (heap.length) {
      const i = pop()[1]; if (i === g) break;
      const X = i % nx, Z = i / nx | 0;
      for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) {
        const x = X + dx, z = Z + dz, j = z * nx + x; if ((!dx && !dz) || x < 0 || z < 0 || x >= nx || z >= nz || !ok[j]) continue;
        const q = cost[i] + (dx && dz ? 1.414 : 1); if (q < cost[j]) { cost[j] = q; from[j] = i; push([q + Math.hypot(x - gx, z - gz), j]); }
      }
    }
    if (from[g] < 0) return [a, b];
    const p = [B]; for (let i = g; i !== s; i = from[i]) p.push(at(i)); p.push(A); p.reverse();
    const out = [p[0]]; for (let i = 0; i < p.length - 1;) { let j = p.length - 1; while (j > i + 1 && !clear(p[i], p[j])) j--; out.push(p[j]); i = j; }
    return wrap(out);
  };
  return { free, nearest, route };
}

/* ---------------- the hall ---------------- */
export async function buildHall(P, K, gl, onLoad) {
  const scene = new T.Scene(), world = new T.Group(), U = { k: { value: 0 }, gain: { value: 1 } };
  const loader = new T.TextureLoader(), A = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const files = ['light-day-room', 'light-day-furn', 'light-eve-room', 'light-eve-furn', 'floor', 'wood', 'mural', 'quilt', 'tile', 'street-d', 'street-e'];
  const total = files.length + 4; let done = 0; const tick = n => onLoad((done += n) / total);
  const load = n => new Promise((ok, no) => loader.load(n + '.webp', t => { const light = n.startsWith('light'); t.colorSpace = light ? T.NoColorSpace : T.SRGBColorSpace; if (!light) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = A; } tick(1); ok(t); }, undefined, no));
  const bin = async () => {
    const b = await (await fetch('hall.bin')).arrayBuffer(); const h = new Uint8Array(b, 0, 2); tick(4);
    return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
  };
  const [buf, ...tx] = await Promise.all([bin(), ...files.map(load)]), tex = Object.fromEntries(files.map((n, i) => [n, tx[i]]));

  const LIFT = { floor: 1.22, wood: 1.2, mural: 1, quilt: 1, tile: 1 }, mirror = new T.Group(); let floor;
  for (const g of P.groups) {
    const small = g.name === 'prop', at = g.at, geo = new T.BufferGeometry(), n = g.n, attr = (name, a, size, norm) => geo.setAttribute(name, new T.BufferAttribute(a, size, norm));
    const i16 = new Int16Array(buf, at[0], n * 4); geo.setAttribute('position', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(i16, 4), 3, 0, true));
    attr('uv0', new Int16Array(buf, at[1], n * 2), 2, true); const four = (name, o) => geo.setAttribute(name, new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Uint8Array(buf, o, n * 4), 4), 3, 0, true)); four('tint', at[2]);
    if (small) { four('day', at[3]); four('eve', at[4]); } else attr('lm', new Uint16Array(buf, at[3], n * 2), 2, true);
    const ix = new (g.big ? Uint32Array : Uint16Array)(buf, at[at.length - 1], g.tri); geo.setIndex(new T.BufferAttribute(ix, 1)); geo.boundingSphere = new T.Sphere(new T.Vector3(), 2);
    for (const [m, start, count] of g.draws) {
      const map = tex[m], polish = m === 'floor', q = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: polish, defines: { ...(small && { SMALL: 1 }), ...(map && { MAP: 1 }), ...((m === 'mural' || m === 'quilt' || m === 'tile') && { PLAIN: 1 }), ...(polish && { POLISH: 1 }) }, uniforms: { ...U, alpha: { value: 1 }, ...(map && { map: { value: map }, lift: { value: LIFT[m] } }), ...(!small && { dayMap: { value: tex['light-day-' + g.name] }, eveMap: { value: tex['light-eve-' + g.name] } }) } });
      const one = geo.clone(); one.setIndex(geo.index); for (const a in geo.attributes) one.setAttribute(a, geo.attributes[a]); one.setDrawRange(start, count);
      const mesh = new T.Mesh(one, q); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
      if (polish) { floor = mesh; mesh.renderOrder = 1; scene.add(mesh); } else { world.add(mesh); const r = new T.Mesh(one, q); r.frustumCulled = false; mirror.add(r); }
    }
  }

  // street behind the glass
  const sky = new T.ShaderMaterial({ uniforms: { a: { value: tex['street-d'] }, b: { value: tex['street-e'] }, k: U.k }, side: T.DoubleSide, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D a; uniform sampler2D b; uniform float k; varying vec2 u; void main(){ gl_FragColor=vec4(mix(texture2D(a,u).rgb*2.6,texture2D(b,u).rgb*.75,k),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const wall = (w, x, z, turn) => { const g = new T.PlaneGeometry(w, 7.5), v = g.attributes.uv; for (let i = 0; i < 4; i++) v.setY(i, 0.25 + v.getY(i) * 0.75); const m = new T.Mesh(g, sky); m.position.set(x, 3.75, z); m.rotation.y = turn; world.add(m); }; wall(44, -15, 0, Math.PI / 2); wall(40, 0, 15, Math.PI);
  // ground outside (not mirrored, so it never covers the reflection): pavement, road, pavement
  const ground = (x0, x1, z0, z1, along) => { const p = [], v = [], ix = []; [[0, 0.27], [0.2, 0.27], [0.26, 0.1], [0.76, 0.1], [0.82, 0.27], [1, 0.27]].forEach(([t, c], i) => { for (const e of [0, 1]) { p.push(along ? x0 + (x1 - x0) * e : x0 + (x1 - x0) * t, -0.01, along ? z0 + (z1 - z0) * t : z0 + (z1 - z0) * e); v.push(0.1 + 0.8 * e, c); } if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(v, 2)); g.setIndex(ix); scene.add(new T.Mesh(g, sky)); };
  const [bx, , , bz] = P.bounds; ground(bx, -15, -22, 15, false); ground(bx, 20, bz, 15, true);

  // bulbs
  const bulb = new T.MeshBasicMaterial({ color: '#ffe9c4' }), bulbs = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), bulb, P.lamps.length), M = new T.Matrix4(); bulb.toneMapped = false;
  P.lamps.forEach(([x, y, z, r], i) => bulbs.setMatrixAt(i, M.makeScale(r * 0.24, r * 0.24, r * 0.24).setPosition(x, y, z))); world.add(bulbs);

  // menu boards over the counter: text comes from config.js
  const boards = [], paint = async () => {
    const cats = Object.keys(K.cats), lists = [cats.slice(0, 1), null, cats.slice(1)], W = 1470, H = 580, pics = K.menu.slice(0, 3);
    const imgs = await Promise.all(pics.map(d => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = `dish/${d.id}.webp`; })));
    P.boards.forEach((q, n) => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#f7f4ee'; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic';
      if (!lists[n]) imgs.forEach((im, i) => { const w = W / 3; if (im) x.drawImage(im, im.width * 0.09, 0, im.width * 0.845, im.height, i * w, 0, w - (i < 2 ? 6 : 0), H); x.fillStyle = 'rgba(23,34,58,.86)'; x.fillRect(i * w, H - 92, w - (i < 2 ? 6 : 0), 92); x.fillStyle = '#fff'; x.font = `700 46px ${FONT}`; x.fillText(pics[i].name, i * w + 26, H - 30); });
      else {
        const its = K.menu.filter(d => lists[n].includes(d.cat)), two = lists[n].length > 1, step = Math.min(78, (H - (two ? 40 : 130)) / its.length); let y = 86;
        if (!two) { x.fillStyle = '#a5392d'; x.font = `700 62px ${FONT}`; x.fillText(K.cats[lists[n][0]], 56, y); y += 84; } else y = 74;
        for (const d of its) { x.font = `600 46px ${FONT}`; const p = String(d.price / 1000).replace('.', ','); x.fillStyle = '#17223a'; x.fillText(d.name, 56, y); const a = 56 + x.measureText(d.name).width + 16; x.textAlign = 'right'; x.fillText(p, W - 56, y); const b = W - 56 - x.measureText(p).width - 16; x.textAlign = 'left'; x.fillStyle = '#b9bdc8'; for (let k = a; k < b; k += 14) x.fillRect(k, y - 4, 4, 4); y += step; }
      }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = A; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, toneMapped: false })); world.add(m); boards.push(m);
    });
  };
  await paint();
  const m2 = new T.Group(); world.children.filter(o => !mirror.children.some(r => r.geometry === o.geometry)).forEach(o => m2.add(o.clone())); mirror.add(m2);
  mirror.scale.y = -1; mirror.children.forEach(o => { o.matrixAutoUpdate = true; }); scene.add(world, mirror);

  // number above every table: green circle — free, red square — taken, pale — too small for the party
  const marks = new Map(), face = (n, st) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.beginPath(); if (st === 'busy') x.roundRect(12, 12, 104, 104, 22); else x.arc(64, 64, 58, 0, 7); x.fillStyle = st === 'free' || st === 'mine' ? '#1f7a4d' : st === 'busy' ? '#a5392d' : '#e9ecf2'; x.fill(); x.lineWidth = 7; x.strokeStyle = st === 'mine' ? '#f3c64b' : '#fff'; x.stroke();
    x.fillStyle = st === 'small' ? '#5b6476' : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 66px ${FONT}`; x.fillText(n, 64, 68);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }, cache = new Map();
  for (const t of P.tables) { const s = new T.Sprite(new T.SpriteMaterial({ transparent: true, toneMapped: false, depthWrite: false })); s.position.set(t.x + (t.zone === 'divan' ? -0.55 : 0), t.zone === 'sori' ? 1.62 : 1.42, t.z); s.scale.setScalar(0.34); s.renderOrder = 3; scene.add(s); marks.set(t.id, s); }
  const mark = state => { for (const t of P.tables) { const k = t.id + state(t), m = marks.get(t.id).material; if (!cache.has(k)) cache.set(k, face(t.id, state(t))); if (m.map !== cache.get(k)) { const first = !m.map; m.map = cache.get(k); if (first) m.needsUpdate = true; } } };

  const flat = (r0, r1, c) => { const m = new T.Mesh(new T.RingGeometry(r0, r1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, toneMapped: false })); m.position.y = 0.012; m.renderOrder = 2; m.visible = false; scene.add(m); return m; };
  const ring = flat(0.2, 0.26, '#a5392d');
  const setEvening = k => { U.k.value = k; U.gain.value = 1.12 + k * 0.62; boards.forEach(b => b.material.color.setScalar(1 - 0.12 * k)); bulb.color.set('#ffe9c4').multiplyScalar(0.92 + 0.08 * k); };
  setEvening(0);
  // what a tap can hit
  const boxes = P.tables.map(t => { const [a, b] = P.size[t.zone]; return { t, box: new T.Box3(new T.Vector3(t.x - a, 0, t.z - b), new T.Vector3(t.x + a, t.zone === 'sori' ? 1.25 : 1.05, t.z + b)) }; });
  const bar = new T.Box3(new T.Vector3(P.counter[0], 0, P.bounds[1]), new T.Vector3(P.bounds[2], 3.4, P.counter[3]));
  return { scene, mark, marks, ring, floor, boxes, bar, setEvening };
}
