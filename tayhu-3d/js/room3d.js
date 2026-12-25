/* Bambuk panel — bólmeniń 3D kórinisi (three.js): diywallar, paneller, profiller, esik/ayna, pol, mebel.
   Bólmeniń ortası — (0, 0, 0), diywallar calc.js planOf boyınsha: 1-diywal artta, qalǵanları saat tili boyınsha.
   Hár diywal tegis salınadı (x — diywal boyı, z — bólmege qaray), iyilgen diywal sońınan dóńgelek boyınsha búgiledi.
   Kamera sırtta bolsa, aldındaǵı diywal jasırınadı.
   Shınlıq ushın: aynadan túsken kún nurı hám onıń sayası, potoloktaǵı spot shıraqlar, bólmeniń ózinen
   alınǵan shaǵılısıw (cube camera → PMREM, eki ret — jaqtılıq diywallardan qaytadı), kompyuterde GTAO. */
import * as THREE from '../vendor/three.min.js';
import { productCanvas, texSize, fluteCanvas, fluteAO, floorCanvas, FLOORS, texCanvas, skyCanvas, sheerCanvas } from './tex.js';
import { subtract, EPS, planOf, wallAt, toPlan } from './calc.js';

export const PROFILE = {
  gold: { c: '#c9a45a', m: 1, r: 0.28 },
  silver: { c: '#d3d6da', m: 1, r: 0.22 },
  black: { c: '#1c1c1e', m: 0.4, r: 0.45 },
  white: { c: '#f2f2f0', m: 0, r: 0.4 }
};

const PT = 0.008, ST = 0.018; // panel / slat thickness in the scene

// the bump relief (floor planks and tiles) without NaN: where the surface's slope can not be told from the pixels
// round it, the plain normal stays. A many-sided floor gives such pixels in the reflection snapshot, and one bad
// pixel there turns every reflection in the room black
{
  const C = THREE.ShaderChunk, k = 'bumpmap_pars_fragment', a = C[k];
  const b = a.replace('vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );\n\t\tvec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );',
    'vec3 dpx = dFdx( surf_pos.xyz ), dpy = dFdy( surf_pos.xyz );\n\t\tif ( dot( dpx, dpx ) < 1e-24 || dot( dpy, dpy ) < 1e-24 ) return surf_norm;\n\t\tvec3 vSigmaX = normalize( dpx );\n\t\tvec3 vSigmaY = normalize( dpy );')
    .replace('vec3 vGrad = sign( fDet )', 'if ( abs( fDet ) < 1e-6 ) return surf_norm;\n\t\tvec3 vGrad = sign( fDet )');
  if (b !== a && b.includes('return surf_norm;\n\t\tvec3 vGrad')) C[k] = b;
}

// light strengths: downlight (candela), sun, light from above, window daylight (per m²), sky fill, bounced light.
// Balanced against the 360° photos: white walls stay white (the even light from all sides carries the room, the room's
// own reflection only adds to it — a warm floor would otherwise tint every wall), the sun comes through a sheer
export const LIGHT = { spot: 8, sun: 0.7, top: 0.4, fill: 6, hemi: 0.9, env: 0.5, exp: 0.98, lamp: '#fff0de', day: '#fff8ee', sky: '#eaf1ff' };
// "Real photo": samples (computer / phone), exposure (light bounces for real, so the room is brighter), denoiser
export const PHOTO = { samples: 200, samplesLite: 100, exp: 0.8, sigma: 2.5, k: 2, t: 0.2 };

// the free rectangles of [x0,x1]×[y0,y1] once the openings are taken out
function rects(x0, x1, y0, y1, holes) {
  const xs = [...new Set([x0, x1, ...holes.flatMap(o => [o.x0, o.x1]).filter(x => x > x0 + 1e-4 && x < x1 - 1e-4)])].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i], b = xs[i + 1];
    if (b - a < 1e-4) continue;
    const cut = holes.filter(o => o.x0 <= a + 1e-4 && o.x1 >= b - 1e-4).map(o => [o.y0, o.y1]);
    for (const [s, e] of subtract(y0, y1, cut)) out.push([a, b, s, e]);
  }
  return out;
}

// quads into one BufferGeometry. step > 0: a quad longer than that along x is cut into strips,
// so it can bend with a curved wall
class Quads {
  constructor(step = 0) { this.step = step; this.p = []; this.n = []; this.uv = []; this.ix = []; }
  quad(v, n, uv) {
    const du = Math.abs(v[1][0] - v[0][0]), dv = Math.abs(v[3][0] - v[0][0]), k = this.step ? Math.min(64, Math.ceil(Math.max(du, dv) / this.step)) : 1;
    if (k < 2) return this.raw(v, n, uv);
    const L = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f);
    for (let i = 0; i < k; i++) {
      const f0 = i / k, f1 = (i + 1) / k;
      if (du >= dv) this.raw([L(v[0], v[1], f0), L(v[0], v[1], f1), L(v[3], v[2], f1), L(v[3], v[2], f0)], n, [L(uv[0], uv[1], f0), L(uv[0], uv[1], f1), L(uv[3], uv[2], f1), L(uv[3], uv[2], f0)]);
      else this.raw([L(v[0], v[3], f0), L(v[1], v[2], f0), L(v[1], v[2], f1), L(v[0], v[3], f1)], n, [L(uv[0], uv[3], f0), L(uv[1], uv[2], f0), L(uv[1], uv[2], f1), L(uv[0], uv[3], f1)]);
    }
  }
  raw(v, n, uv) {
    const b = this.p.length / 3;
    v.forEach(p => this.p.push(...p));
    for (let i = 0; i < 4; i++) this.n.push(...n);
    uv.forEach(t => this.uv.push(...t));
    this.ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  front(a, b, s, e, z, uvf) {
    this.quad([[a, s, z], [b, s, z], [b, e, z], [a, e, z]], [0, 0, 1], [uvf(a, s), uvf(b, s), uvf(b, e), uvf(a, e)]);
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.ix);
    return g;
  }
}

// a flat wall's geometry (x along the wall, z into the room) bent round curved wall w
function bendGeo(geo, w) {
  const p = geo.attributes.position, nm = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const a = wallAt(w, p.getX(i)), z = p.getZ(i);
    p.setXYZ(i, a.u - z * a.tv, p.getY(i), a.v + z * a.tu);
    if (nm) { const nx = nm.getX(i), nz = nm.getZ(i); nm.setXYZ(i, nx * a.tu - nz * a.tv, nm.getY(i), nx * a.tv + nz * a.tu); }
  }
  p.needsUpdate = true;
  if (nm) nm.needsUpdate = true;
  geo.computeBoundingBox(); geo.computeBoundingSphere();
}
// a point x metres along wall w, y up, z off it into the room — in the wall's own space
function wallPt(w, x, y, z) {
  const a = wallAt(w, x);
  return new THREE.Vector3(a.u - z * a.tv, y, a.v + z * a.tu);
}
// the floor (or ceiling) cut to the room's outline; uv 0…1 over the box round it, as a plane would have
function outlineGeo(P, floor) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(P.pts.map(([x, z]) => new THREE.Vector2(x, floor ? -z : z))));
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + P.L / 2) / P.L, (p.getY(i) + P.W / 2) / P.W);
  return g;
}
// where the ray from (ox, oz) along (dx, dz) leaves the outline: its distance
function rayOut(P, ox, oz, dx, dz) {
  let best = Infinity;
  for (let i = 0; i < P.pts.length; i++) {
    const a = P.pts[i], b = P.pts[(i + 1) % P.pts.length], ax = a[0] - ox, az = a[1] - oz, ex = b[0] - a[0], ez = b[1] - a[1], den = dx * ez - dz * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = (ax * ez - az * ex) / den, u = (ax * dz - az * dx) / den;
    if (t > 0 && u >= 0 && u <= 1) best = Math.min(best, t);
  }
  return best;
}
// is (x, z) inside the outline
function inside(pts, x, z) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
/* the biggest rectangle (along the axes) that fits inside the outline: room for the furniture, the place for the
   camera and for the reflection snapshot. The floor as a grid of cells, the biggest block of cells inside it */
function innerRect(P) {
  if (P.shape === 'rect' && !P.walls.some(w => w.R)) return { w: P.L, d: P.W, x: 0, z: 0 };
  const st = Math.max(0.05, Math.max(P.L, P.W) / 64), nx = Math.max(1, Math.floor(P.L / st)), nz = Math.max(1, Math.floor(P.W / st));
  const x0 = -nx * st / 2, z0 = -nz * st / 2;
  const cin = Array.from({ length: nz + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => inside(P.pts, x0 + i * st, z0 + j * st)));
  const h = new Array(nx).fill(0);
  let best = null;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) h[i] = cin[j][i] && cin[j][i + 1] && cin[j + 1][i] && cin[j + 1][i + 1] ? h[i] + 1 : 0;
    const stack = [];
    for (let i = 0; i <= nx; i++) {
      const hi = i < nx ? h[i] : 0;
      while (stack.length && h[stack[stack.length - 1]] >= hi) {
        const top = stack.pop(), ht = h[top], left = stack.length ? stack[stack.length - 1] + 1 : 0, a = (i - left) * ht;
        if (ht && (!best || a > best.a)) best = { a, i0: left, i1: i, j0: j - ht + 1, j1: j + 1 };
      }
      stack.push(i);
    }
  }
  if (!best) return { w: 0.5, d: 0.5, x: P.mid[0], z: P.mid[1] };
  return { w: (best.i1 - best.i0) * st, d: (best.j1 - best.j0) * st, x: x0 + (best.i0 + best.i1) / 2 * st, z: z0 + (best.j0 + best.j1) / 2 * st };
}
const segDist = (px, pz, a, b) => {
  const ex = b[0] - a[0], ez = b[1] - a[1], l = ex * ex + ez * ez, k = l ? Math.max(0, Math.min(1, ((px - a[0]) * ex + (pz - a[1]) * ez) / l)) : 0;
  return Math.hypot(px - a[0] - ex * k, pz - a[1] - ez * k);
};

/* furniture. room.furn = {t: room type, a: [{k, x, z, r (degrees), w?, d?, s?, seed?}]} — where the user put the
   pieces; without it (or when it was made for another room type) they stand where furnAuto puts them */
const FDEF = {
  sofa: { w: 2.2 }, arm: {}, ctable: {}, tv: { w: 1.8 }, rug: { w: 2.4, d: 1.6 }, flamp: {}, plant: { s: 1 },
  bed: { w: 1.6, d: 2 }, night: {}, wardrobe: { w: 1.2 }, dining: { w: 1.4 }, chair: {}, desk: { w: 1.3 }, console: { w: 1.1 },
  lounge: {}, ctable2: {}, shelf: {}, side: {}, plant2: {}, pend: {}, art: {}
};
export const FURN = Object.keys(FDEF);
// the pieces of a room type in the room's biggest free rectangle, the first wall behind them
export function furnAuto(type, fr) {
  const L = fr.w, W = fr.d, back = fr.z - W / 2 + 0.03, front = fr.z + W / 2 - 0.03, a = [];
  const put = (k, x, z, o = {}) => a.push({ k, x: fr.x + x, z, r: 0, ...o });
  if (type === 'zal') {
    put('tv', 0, back + 0.22, { w: Math.min(2.0, L * 0.55) });
    if (W >= 2.8) {
      const sw = Math.max(1.2, Math.min(2.4, L - 1.0)), z = front - 0.48;
      put('rug', 0, (back + 0.45 + z - 0.5) / 2, { w: Math.max(0.6, Math.min(2.8, L - 1.0)), d: Math.max(1, Math.min(2.0, z - 0.5 - back - 0.6)) });
      put('sofa', 0, z, { w: sw });
      if (W >= 3.4) put('ctable', 0, z - 0.95);
      if (L - sw >= 1.0) put('flamp', -sw / 2 - 0.3, z - 0.1);
    }
    if (L >= 3) put('plant', L / 2 - 0.4, back + 0.4, { s: 1, seed: 1 });
  } else if (type === 'yatoq') {
    const bw = Math.min(1.8, L - 1.3), bl = Math.min(2.05, W - 0.8);
    if (bw > 0.8 && bl > 1.4) {
      put('rug', 0, back + 0.1 + bl * 0.85, { w: Math.min(bw + 1.2, L - 0.4), d: Math.min(1.6, W - bl - 0.2) + bl * 0.4 });
      put('bed', 0, back + (bl + 0.1) / 2, { w: bw, d: bl });
      if (L - bw >= 1.4) for (const s of [-1, 1]) put('night', s * (bw / 2 + 0.38), back + 0.22);
    }
    if (L >= 3.4 && W >= 3) put('plant', -L / 2 + 0.35, front - 0.35, { s: 0.9, seed: 2 });
  } else if (type === 'as') {
    const tw = Math.min(1.6, L - 1.6);
    if (tw > 0.8 && W > 2.4) put('dining', 0, fr.z, { w: tw });
    if (L >= 2.6) put('plant', -L / 2 + 0.4, back + 0.4, { s: 0.9, seed: 3 });
  } else if (type === 'ofis') {
    const dw = Math.min(1.5, L - 1);
    if (dw > 0.8) put('desk', 0, back + 0.64, { w: dw });
    if (L >= 2.6) put('plant', L / 2 - 0.4, back + 0.4, { s: 1, seed: 4 });
  } else if (type === 'koridor') {
    put('console', 0, back + 0.17, { w: Math.min(1.2, L * 0.4) });
    if (L >= 2.2) put('plant', -L / 2 + 0.35, back + 0.35, { s: 0.8, seed: 5 });
  }
  return a;
}
// does a piece stand inside the outline: its footprint b (in its own frame, a little bigger), turned by r, at (x, z),
// and no corner of the room pokes into it
export function fits(pts, b, x, z, r) {
  const c = Math.cos(r), s = Math.sin(r), m = 0.02, x0 = b.x0 - m, x1 = b.x1 + m, z0 = b.z0 - m, z1 = b.z1 + m;
  for (const [lx, lz] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) if (!inside(pts, x + lx * c + lz * s, z - lx * s + lz * c)) return false;
  for (const [px, pz] of pts) {
    const dx = px - x, dz = pz - z, lx = dx * c - dz * s, lz = dx * s + dz * c;
    if (lx > x0 && lx < x1 && lz > z0 && lz < z1) return false;
  }
  return true;
}

// the same random numbers every time, so the plants do not change shape on each redraw
function rnd(seed) {
  let a = seed | 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function canvasTex(cv, rep = [1, 1], srgb = true) {
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 8;
  return t;
}

// one slightly bent leaf, 13 cm long, growing along +y
let LEAF = null;
function leafGeo() {
  if (LEAF) return LEAF;
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.quadraticCurveTo(0.042, 0.05, 0, 0.13); s.quadraticCurveTo(-0.042, 0.05, 0, 0);
  const g = new THREE.ShapeGeometry(s, 5), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, -((p.getY(i) / 0.13) ** 2) * 0.03 + Math.abs(p.getX(i)) * 0.3);
  g.computeVertexNormals();
  return (LEAF = g);
}

const once = (o, k, value) => { Object.defineProperty(o, k, { value }); return value; };

export class Room3D {
  constructor(host, hooks = {}) {
    this.host = host; this.hooks = hooks;
    // phones and tablets get a lighter picture: no GTAO, fewer lights, smaller maps
    this.lite = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
    const R = this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    R.debug.checkShaderErrors = false; // asking for the errors makes the page wait for every shader
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.lite ? 1.75 : 2));
    this.full = R.getPixelRatio(); this.k = this.kMove = 1; // sharpness: at rest and while the camera moves (see pace)
    R.outputColorSpace = THREE.SRGBColorSpace;
    R.toneMapping = THREE.NeutralToneMapping;
    R.toneMappingExposure = 1;
    R.shadowMap.enabled = true;
    R.shadowMap.type = THREE.PCFShadowMap;
    R.shadowMap.autoUpdate = false; // the lights never move with the camera: shadows are drawn once per change
    host.appendChild(R.domElement);
    const S = this.scene = new THREE.Scene();
    S.background = new THREE.Color('#e8e5df');
    this.pm = new THREE.PMREMGenerator(R);
    this.envBase = this.pm.fromScene(new THREE.RoomEnvironment(), 0.04, 0.1, 100, { size: this.lite ? 128 : 256 }).texture; // as large as the baked one: the same shaders do for both
   ;
    S.environment = this.envBase;
    S.environmentIntensity = 0.5;
    this.cam = new THREE.PerspectiveCamera(60, 1, 0.05, 200);

    // lights. Hidden (cut away) walls sit on layer 1: the camera does not see them, the shadows still do.
    const shadowed = (l, size, radius) => {
      l.castShadow = true;
      l.shadow.mapSize.set(size, size);
      l.shadow.radius = radius;
      l.shadow.camera.layers.enable(1);
      return l;
    };
    this.hemi = new THREE.HemisphereLight('#fbfcff', '#e9e6e0', LIGHT.hemi);
    this.sun = shadowed(new THREE.DirectionalLight('#fff0d8', 0), this.lite ? 1024 : 2048, 2);
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.015;
    this.top = shadowed(new THREE.DirectionalLight('#fff8ee', LIGHT.top), 512, 4);
    this.top.shadow.bias = -0.001; this.top.shadow.normalBias = 0.03;
    this.spots = new THREE.Group();
    this.wfill = new THREE.Group();
    S.add(this.hemi, this.sun, this.sun.target, this.top, this.top.target, this.spots, this.wfill);

    const std = o => new THREE.MeshStandardMaterial(o);
    const weave = canvasTex(texCanvas({ k: 'fabric', c: ['#ffffff', '#cfcfcf'], seed: 3 }, 0.3, 0.3, 256), [3, 3]);
    const fabric = (color, sheen = 0.6) => new THREE.MeshPhysicalMaterial({ color, map: weave, roughness: 0.92, sheen, sheenRoughness: 0.55, sheenColor: new THREE.Color('#ffffff') });
    // only for the simple furniture: painted when first asked for
    const wood = () => canvasTex(texCanvas({ k: 'wood', c: ['#7b5a3e', '#4a2f1e'], seed: 9 }, 0.7, 0.7, 512));
    const marble = () => canvasTex(texCanvas({ k: 'marble', c: ['#efede9', '#9a9da2', '#c7c9cc'], seed: 17 }, 0.8, 0.8, 512));
    this.M = {
      paint: std({ color: '#efebe4', roughness: 0.9 }),
      ceil: std({ color: '#f7f6f3', roughness: 0.95 }),
      light: std({ color: '#000000', emissive: '#fff4e2', emissiveIntensity: 8 }),
      trim: std({ color: '#f3f1ed', roughness: 0.45, metalness: 0.1 }),
      door: std({ color: '#ece6dc', roughness: 0.42 }),
      frame: std({ color: '#f2f0ec', roughness: 0.4 }),
      metal: std({ color: '#c9a45a', metalness: 1, roughness: 0.3 }),
      chrome: std({ color: '#d8dadc', metalness: 1, roughness: 0.15 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#e6eef2', roughness: 0.02, transparent: true, opacity: 0.1, depthWrite: false }),
      sky: std({ color: '#000000', emissive: '#ffffff', emissiveIntensity: 2.2, emissiveMap: canvasTex(skyCanvas()) }),
      sel: new THREE.MeshBasicMaterial({ color: '#ff6a2b', toneMapped: false }),
      selTop: new THREE.MeshBasicMaterial({ color: '#ff6a2b', toneMapped: false, depthTest: false, transparent: true }),
      fabric: fabric('#b3a999'),
      fabric2: fabric('#c79f4a', 0.8),
      linen: fabric('#f2efe9', 0.3),
      blanket: fabric('#5f7080', 0.7),
      curtain: new THREE.MeshPhysicalMaterial({ color: '#a8957f', map: weave, roughness: 1, sheen: 0.4, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide }),
      // the sheer over the window glows with the daylight behind it and hides most of the view
      sheer: (() => { const t = canvasTex(sheerCanvas(), [1, 1]); t.wrapS = THREE.MirroredRepeatWrapping; return std({ color: '#ffffff', map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.75, roughness: 1, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide }); })(),
      get rug() { return once(this, 'rug', std({ color: '#ffffff', map: canvasTex(texCanvas({ k: 'fabric', c: ['#d8cfc1', '#b9ad9b'], seed: 21 }, 1, 1, 512), [2, 2]), roughness: 1 })); },
      get wood() { return once(this, 'wood', new THREE.MeshPhysicalMaterial({ map: wood(), roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35 })); },
      get stone() { return once(this, 'stone', new THREE.MeshPhysicalMaterial({ map: marble(), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 })); },
      gloss: new THREE.MeshPhysicalMaterial({ color: '#f3f2ef', roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.08 }),
      black: std({ color: '#141416', roughness: 0.35, metalness: 0.3 }),
      screen: new THREE.MeshPhysicalMaterial({ color: '#050607', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02 }),
      ceramic: new THREE.MeshPhysicalMaterial({ color: '#e9e4da', roughness: 0.35, clearcoat: 0.6 }),
      ceramic2: new THREE.MeshPhysicalMaterial({ color: '#2f3a33', roughness: 0.3, clearcoat: 0.6 }),
      soil: std({ color: '#3b2c22', roughness: 1 }),
      stem: std({ color: '#5d4630', roughness: 0.9 }),
      leaf: std({ color: '#4f7340', roughness: 0.55, side: THREE.DoubleSide }),
      leaf2: std({ color: '#38562d', roughness: 0.6, side: THREE.DoubleSide }),
      book: [std({ color: '#c8b89a', roughness: 0.8 }), std({ color: '#3d4a56', roughness: 0.8 }), std({ color: '#9a5a3c', roughness: 0.8 })],
      shade: new THREE.MeshPhysicalMaterial({ color: '#f6eddc', roughness: 0.85, emissive: '#ffd49a', emissiveIntensity: 0.8, side: THREE.DoubleSide, sheen: 0.3 })
    };
    this.mats = new Map();
    this.unit = new THREE.BoxGeometry(1, 1, 1);
    this.group = null;
    this.items = []; this.fsel = -1; this.fg = null;
    this.walls = [];
    this.pick = [];
    this.skies = [];

    // ambient occlusion: dark corners, contact shadows under furniture and along the profiles (computers only)
    if (!this.lite) {
      try {
        const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
        const fx = new THREE.EffectComposer(R, rt);
        fx.addPass(new THREE.RenderPass(S, this.cam));
        const ao = new THREE.GTAOPass(S, this.cam, 1, 1);
        ao.output = THREE.GTAOPass.OUTPUT.Default;
        ao.blendIntensity = 0.9;
        ao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.6, thickness: 1.5, distanceFallOff: 1, scale: 1.1, samples: 16 });
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 8, rings: 2, samples: 16 });
        fx.addPass(ao);
        fx.addPass(new THREE.OutputPass());
        this.fx = fx;
      } catch (e) { this.fx = null; }
    }

    const C = this.ctl = new THREE.OrbitControls(this.cam, R.domElement);
    C.enableDamping = false;
    C.rotateSpeed = 0.6;
    C.zoomSpeed = 0.8;
    C.maxPolarAngle = Math.PI * 0.62;
    C.addEventListener('change', () => this.draw());
    C.addEventListener('start', () => { if (this.stopPhoto) this.stopPhoto(false); this.move(true); });
    C.addEventListener('end', () => this.move(false));
    // a tap (not a drag) on a piece of furniture chooses it, on a wall selects the wall
    let down = null;
    R.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    R.domElement.addEventListener('pointerup', e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      down = null;
      if (this.photoing) return;
      const ray = this.rayAt(e), f = this.furnAt(ray);
      if (f) { this.furnSel(f.fi); return; }
      this.furnSel(-1);
      const hit = ray.intersectObjects(this.pick, false)[0]; // hidden walls are on layer 1, the ray does not see them
      if (hit && this.hooks.onPick) { const wg = hit.object.parent; this.hooks.onPick(hit.object.userData.wi, hit.object.userData.zi, wg.userData.along(wg.worldToLocal(hit.point.clone()))); }
    });
    // pressing on the chosen piece drags it across the floor, the camera stays: caught before the controls see it
    const ptrs = new Set();
    host.addEventListener('pointerdown', e => {
      if (e.isPrimary) ptrs.clear();
      ptrs.add(e.pointerId);
      if (e.target !== R.domElement || ptrs.size > 1 || this.fsel < 0 || this.photoing) return;
      const f = this.furnAt(this.rayAt(e));
      if (!f || f.fi !== this.fsel) return;
      const it = this.items[this.fsel];
      this.drag = { id: e.pointerId, y: f.point.y, dx: it.x - f.point.x, dz: it.z - f.point.z, x0: e.clientX, y0: e.clientY, moved: false };
      C.enabled = false;
    }, true);
    addEventListener('pointermove', e => {
      const d = this.drag;
      if (!d || e.pointerId !== d.id) return;
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 4) return;
      d.moved = true;
      const { origin: o, direction: v } = this.rayAt(e).ray;
      if (Math.abs(v.y) < 1e-4) return;
      const t = (d.y - o.y) / v.y;
      if (t > 0) this.furnMove(o.x + v.x * t + d.dx, o.z + v.z * t + d.dz);
    });
    const up = e => {
      ptrs.delete(e.pointerId);
      const d = this.drag;
      if (!d || e.pointerId !== d.id) return;
      this.drag = null;
      C.enabled = true;
      if (d.moved) this.furnDone();
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
  }

  resize() {
    if (this.stopPhoto) this.stopPhoto(false);
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.r.setSize(w, h);
    if (this.fx) { this.fx.setPixelRatio(this.r.getPixelRatio()); this.fx.setSize(w, h); }
    this.cam.aspect = w / h;
    this.cam.fov = w / h < 1 ? 72 : 58;
    this.cam.updateProjectionMatrix();
    this.draw();
  }

  draw() {
    if (this.raf) return;
    this.asked = performance.now();
    this.raf = requestAnimationFrame(() => { this.raf = 0; this.render(); });
  }

  /* While the camera moves the picture may get coarser, so that it keeps up with the finger: a phone that draws
     the room at full sharpness a few times a second feels stuck. Once the camera rests it is drawn sharp again.
     The coarseness found once is kept for the next move (kMove) and eased back when the frames come quickly. */
  move(on) {
    clearTimeout(this.calm);
    if (on) { this.moving = true; this.last = 0; this.mean = 0; this.quick = 0; this.ratio(this.kMove); }
    else if (this.moving) this.calm = setTimeout(() => this.still(), 140);
  }
  still() {
    clearTimeout(this.calm);
    const was = this.k !== 1; this.moving = false; this.ratio(1);
    if (was) this.draw();
  }
  ratio(k) {
    if (k === this.k) return;
    this.k = k;
    const p = this.full * k, w = this.host.clientWidth, h = this.host.clientHeight;
    this.r.setPixelRatio(p);
    if (this.fx) { this.fx.setPixelRatio(p); this.fx.setSize(w, h); }
  }
  pace() {
    const now = performance.now(), d = now - this.last, live = this.last && this.asked - this.done < 34; // asked again straight away: the gap is the frame's cost
    this.last = now;
    if (!live || d > 1500) return;
    this.mean = this.mean ? this.mean * 0.7 + d * 0.3 : d;
    const low = Math.min(1, 0.7 / this.full);
    if (this.mean > 30 && this.kMove > low) { this.kMove = Math.max(low, this.kMove * (this.mean > 60 ? 0.62 : 0.8)); this.mean = 0; this.quick = 0; this.ratio(this.kMove); }
    else if (this.mean < 13 && this.kMove < 1) { if (++this.quick > 45) { this.kMove = Math.min(1, this.kMove / 0.8); this.quick = 0; this.mean = 0; this.ratio(this.kMove); } }
    else this.quick = 0;
  }

  // which walls the camera sees (null — all of them, for the reflections)
  cut(vis) {
    const k = vis ? vis.join() : 'all';
    if (k === this.cutKey) return;
    this.cutKey = k;
    const set = (o, on) => o.traverse(x => x.layers.set(on ? 0 : 1));
    const n = this.walls.length;
    this.walls.forEach((w, i) => set(w, !vis || vis[i]));
    if (this.ceil) set(this.ceil, !vis || vis[n]);
    // the view behind the windows is only for looking out from inside
    this.skies.forEach(s => { s.visible = !vis || vis[n]; });
  }

  // for each wall: is the camera on the room's side of it (then the wall stays); last — under the ceiling
  visOf(c) {
    const { H, plan: P } = this.dims;
    return [...P.walls.map(w => {
      if ((c.x - w.p0[0]) * w.n[0] + (c.z - w.p0[1]) * w.n[1] > 0) return true;
      if (!w.R) return false;
      // behind the line between the corners, but still inside the curve
      const k = w.R - w.s, cx = w.p0[0] + w.d[0] * w.c / 2 + w.n[0] * k, cz = w.p0[1] + w.d[1] * w.c / 2 + w.n[1] * k;
      return Math.hypot(c.x - cx, c.z - cz) < w.R;
    }), c.y < H - 0.02];
  }

  // looking straight in from behind a wall: the furniture along that wall must not stand in the way
  clear(c) {
    const v = this.cam.getWorldDirection(new THREE.Vector3()); let near = 0.05;
    for (const w of this.dims.plan.walls) {
      const out = -((c.x - w.p0[0]) * w.n[0] + (c.z - w.p0[1]) * w.n[1]);
      if (!w.R && out > -0.9 && v.x * w.n[0] + v.z * w.n[1] > 0.985) near = Math.max(near, out + Math.min(1.1, Math.min(this.dims.L, this.dims.W) * 0.3));
    }
    if (near !== this.cam.near) { this.cam.near = near; this.cam.updateProjectionMatrix(); }
  }

  render() {
    if (!this.dims || this.photoing) return;
    if (this.moving) this.pace();
    const c = this.cam.position;
    if (c.y < 0.15) { c.y = 0.15; }
    const vis = this.visOf(c);
    this.cut(vis);
    this.clear(c);
    if (this.fx) this.fx.render(); else this.r.render(this.scene, this.cam);
    this.done = performance.now();
    if (this.hooks.onLabels) {
      const r = this.r.domElement, v = new THREE.Vector3();
      this.hooks.onLabels(this.walls.map((w, i) => {
        v.copy(w.userData.at(w.userData.width / 2, 0.25, 0.35)).applyMatrix4(w.matrixWorld).project(this.cam);
        return { i, vis: vis[i] && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05, x: (v.x + 1) / 2 * r.clientWidth, y: (1 - v.y) / 2 * r.clientHeight };
      }));
    }
  }

  /* reflections and bounced light: the room photographs itself from its middle, twice —
     the second time already lit by the first, so light comes back from the walls */
  bake() { this.bakeStep(0); }
  // one of the two passes; the second comes a frame later, so that a tap in between is not kept waiting
  bakeStep(i) {
    clearTimeout(this.bakeT); this.bakeT = 0; cancelAnimationFrame(this.bakeR); this.bakeR = 0;
    if (!this.group) return;
    if (this.moving || this.photoing || this.hold) { if (!this.photoing) this.bakeT = setTimeout(() => this.bake(), 250); return; }
    const R = this.r, S = this.scene;
    if (!this.cube) {
      this.cubeRT = new THREE.WebGLCubeRenderTarget(this.lite ? 128 : 256, { type: THREE.HalfFloatType });
      this.cube = new THREE.CubeCamera(0.03, 80, this.cubeRT);
      this.envRT = [null, null];
    }
    this.cut(null);
    const sel = [];
    this.group.traverse(o => { if (o.userData.sel && o.visible) { o.visible = false; sel.push(o); } });
    const fr = this.dims.fr || { x: 0, z: 0 };
    this.cube.position.set(fr.x, Math.min(1.4, this.dims.H * 0.5), fr.z);
    this.cube.updateMatrixWorld();
    const shown = [S.environment, S.environmentIntensity];
    if (i) { S.environment = this.envRT[0].texture; S.environmentIntensity = LIGHT.env; }
    else { R.shadowMap.needsUpdate = true; S.environment = this.envBase; S.environmentIntensity = 0.15; } // first pass: almost only the direct light
    this.cube.update(R, S);
    this.envRT[i] = this.pm.fromCubemap(this.cubeRT.texture, this.envRT[i]);
    sel.forEach(o => { o.visible = true; });
    this.cutKey = null;
    if (i) { S.environment = this.envRT[1].texture; S.environmentIntensity = LIGHT.env; this.draw(); }
    else { [S.environment, S.environmentIntensity] = shown; this.bakeR = requestAnimationFrame(() => this.bakeStep(1)); } // till then the room is shown as it was
  }

  // material of a product, cached by everything that changes its look
  mat(p) {
    const k = JSON.stringify([p.id, p.tex, p.img ? p.img.length : 0, p.w, p.l, p.type, p.img && p.imgW]);
    if (this.mats.has(k)) return this.mats.get(k);
    const t = p.tex || {}, stone = t.k === 'marble' || t.k === 'onyx';
    const gloss = t.gloss ?? (stone ? 0.85 : t.k === 'wood' ? 0.35 : t.k === 'fabric' ? 0.05 : 0.3);
    const m = new THREE.MeshPhysicalMaterial({ roughness: Math.min(0.95, 1 - gloss * 0.9), metalness: 0 });
    if (stone || gloss > 0.6) { m.clearcoat = 1; m.clearcoatRoughness = 0.05; m.roughness = Math.max(m.roughness, 0.28); }
    else if (t.k === 'wood') { m.clearcoat = 0.25; m.clearcoatRoughness = 0.3; }
    if (t.k === 'fabric') { m.sheen = 0.6; m.sheenRoughness = 0.6; m.sheenColor.set('#ffffff'); }
    const [tw, th] = texSize(p);
    if (t.k === 'mirror' && !p.img) {
      m.color.set(t.c && t.c[0] || '#dfe6ea');
      m.metalness = 1; m.roughness = 0.02; m.clearcoat = 0;
    } else {
      const cv = productCanvas(p, 'full', () => { tx.needsUpdate = true; this.draw(); });
      const tx = canvasTex(cv, [1 / tw, 1 / th]);
      m.map = tx;
    }
    if (p.type === 'slat') {
      const fl = p.flutes || 3;
      const sw = 1 / (p.w || 1.22); // the relief follows the slat, whatever the photo covers
      const nm = canvasTex(fluteCanvas(fl), [sw, 1], false), ao = canvasTex(fluteAO(fl), [sw, 1], false);
      m.normalMap = nm; m.normalScale.set(1.4, 1.4);
      m.aoMap = ao; m.aoMapIntensity = 1;
    }
    this.mats.set(k, m);
    return m;
  }

  profMat(color) {
    const P = PROFILE[color] || PROFILE.gold, k = 'prof' + color;
    if (!this.mats.has(k)) this.mats.set(k, new THREE.MeshStandardMaterial({ color: P.c, metalness: P.m, roughness: P.r }));
    return this.mats.get(k);
  }

  floorMat(id, im) {
    const k = 'floor' + id + (this.dims ? this.dims.L + 'x' + this.dims.W : '');
    if (this.mats.has(k)) return this.mats.get(k);
    const F = FLOORS[id] || FLOORS['lam-oak'];
    const cv = im || floorCanvas(id), rep = [this.dims.L / F.size[0], this.dims.W / F.size[1]];
    const tile = id.startsWith('tile'), carpet = id === 'carpet';
    // the picture is also the relief: dark seams between planks and tiles become grooves
    const tx = canvasTex(cv, rep);
    const m = new THREE.MeshPhysicalMaterial({
      map: tx, bumpMap: tx, bumpScale: carpet ? 1.5 : tile ? 0.6 : 0.9,
      roughness: tile ? 0.2 : carpet ? 1 : 0.42, clearcoat: tile ? 0.6 : carpet ? 0 : 0.15, clearcoatRoughness: 0.12
    });
    this.mats.set(k, m);
    return m;
  }

  // downlights: a ring half a metre from the walls, so they also wash the panels with light
  spotsAt(L, W) {
    const max = this.lite ? 6 : 10, inset = Math.min(0.55, L / 4, W / 4), ax = L - inset * 2, az = W - inset * 2;
    let step = 1.3, pts;
    for (;;) {
      pts = [];
      const nx = Math.max(1, Math.round(ax / step)), nz = Math.max(1, Math.round(az / step));
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (i === 0 || j === 0 || i === nx || j === nz) pts.push([-ax / 2 + ax * i / nx, -az / 2 + az * j / nz]);
      if (pts.length <= max || step > 5) return pts;
      step *= 1.2;
    }
  }

  // downlights of a room that is not a plain rectangle: a ring along the walls, one more in the middle of a big room
  spotsIn(P, fr) {
    if (P.shape === 'rect') return this.spotsAt(P.walls[0].c, P.walls[1].c).map(([x, z]) => [x + P.mid[0], z + P.mid[1]]);
    if (P.shape === 'free') {
      // a drawn room: a grid from the middle of its biggest free part, kept half a metre off the walls
      const far = (x, z) => inside(P.pts, x, z) && P.pts.every((a, i) => segDist(x, z, a, P.pts[(i + 1) % P.pts.length]) >= 0.45);
      for (let step = 1.3; ; step *= 1.2) {
        const pts = [], kx = Math.ceil(P.L / step), kz = Math.ceil(P.W / step);
        for (let i = -kx; i <= kx; i++) for (let j = -kz; j <= kz; j++) { const x = fr.x + i * step, z = fr.z + j * step; if (far(x, z)) pts.push([x, z]); }
        if (pts.length <= (this.lite ? 6 : 10) || step > 5) return pts.length ? pts : [[fr.x, fr.z]];
      }
    }
    const [mx, mz] = P.mid, max = this.lite ? 6 : 10;
    let rin = Infinity;
    P.pts.forEach((a, i) => { rin = Math.min(rin, segDist(mx, mz, a, P.pts[(i + 1) % P.pts.length])); });
    const rr = rin - 0.55, mid = rin > 2.4;
    if (rr < 0.35) return [[mx, mz]];
    const k = Math.max(3, Math.min(max - (mid ? 1 : 0), Math.round(2 * Math.PI * rr / 1.3)));
    const pts = Array.from({ length: k }, (_, i) => { const a = -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / k; return [mx + rr * Math.cos(a), mz + rr * Math.sin(a)]; });
    if (mid) pts.push([mx, mz]);
    return pts;
  }

  /* rebuild the room: room — the stored room, lay — its layout from calc.js */
  update(room, lay, opt = {}) {
    if (this.stopPhoto) this.stopPhoto(false);
    const first = !this.dims;
    const P = planOf(room, 0.5), { L, W } = P, H = Math.max(1, lay.H || 1);
    const key = [P.shape, P.n, L.toFixed(2), W.toFixed(2), H, room.type].join();
    const same = this.dims && this.dims.key === key;
    this.dims = { L, W, H, type: room.type, plan: P, key };
    if (this.group) {
      this.scene.remove(this.group);
      this.group.traverse(o => { if (o.geometry && o.geometry !== this.unit && !o.userData.keepGeo) o.geometry.dispose(); });
    }
    const g = this.group = new THREE.Group();
    this.scene.add(g);
    this.pick = []; this.wins = []; this.skies = [];
    this.M.paint.color.set(room.paint || '#efebe4');

    // floor
    const fl = new THREE.Mesh(outlineGeo(P, true), this.floorMat(room.floor || 'lam-oak'));
    fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
    g.add(fl);
    // ceiling with its downlights
    const fr = innerRect(P), spots = this.spotsIn(P, fr);
    const cg = this.ceil = new THREE.Group();
    const ce = new THREE.Mesh(outlineGeo(P, false), opt.ceil && this.ceilMat?.(opt.ceil, P) || opt.stretch && this.canvasMat?.(opt.stretch) || this.M.ceil);
    ce.rotation.x = Math.PI / 2; ce.position.y = H;
    ce.castShadow = true; // the sun comes in only through the windows
    cg.add(ce);
    const disc = new THREE.CircleGeometry(0.03, 24), ring = new THREE.RingGeometry(0.03, 0.052, 24);
    for (const [x, z] of spots) {
      const d = new THREE.Mesh(disc, this.M.light), r = new THREE.Mesh(ring, this.M.black);
      d.rotation.x = r.rotation.x = Math.PI / 2;
      d.position.set(x, H - 0.003, z); r.position.set(x, H - 0.002, z);
      cg.add(d, r);
    }
    g.add(cg);

    // walls: each from its first corner, along the line to the next one
    this.walls = lay.walls.map((w, wi) => {
      const pw = P.walls[wi], wg = new THREE.Group();
      wg.position.set(pw.p0[0], 0, pw.p0[1]);
      wg.rotation.y = Math.atan2(-pw.d[1], pw.d[0]);
      wg.userData.width = w.width;
      wg.userData.at = (x, y, z) => wallPt(pw, x, y, z);
      // a tap on the wall → how far along it, for a curved wall too
      wg.userData.along = p => {
        if (!pw.R) return p.x;
        const b = Math.atan2(p.x - pw.c / 2, pw.R - pw.s - p.z);
        return (b + pw.al) * pw.R;
      };
      this.buildWall(wg, w, wi, room, opt, pw);
      g.add(wg);
      return wg;
    });

    this.dims.fr = fr;
    const fu = room.furn;
    this.items = fu && fu.t === room.type && Array.isArray(fu.a) ? fu.a.filter(o => o && FDEF[o.k]).map(o => ({ ...o })) : furnAuto(room.type, fr);
    if (this.roomId !== room.id || !this.items[this.fsel]) this.fsel = -1;
    this.roomId = room.id;
    this.fg = new THREE.Group();
    g.add(this.fg);
    this.buildFurn();
    if (this.hooks.onFurnSel) this.hooks.onFurnSel(this.fsel, this.items[this.fsel] || null);
    g.updateMatrixWorld(true);
    this.lights(L, W, H, spots);

    this.cutKey = null;
    if (first || !same) this.view(this.lastView || 'in', null, true);
    this.r.shadowMap.needsUpdate = true;
    clearTimeout(this.bakeT);
    this.bakeT = setTimeout(() => this.bake(), 180);
    this.draw();
  }

  lights(L, W, H, spots) {
    // downlights: warm, soft-edged cones
    this.spots.clear();
    // the lamps are limited in number: in a big or high room each is stronger, in a tiny one weaker
    const A = L * W, q = Math.min(7, (A > 30 ? (A / 30) ** 0.8 : A < 14 ? (A / 14) ** 0.8 : 1) * (H > 3.2 ? H / 3.2 : 1));
    const cd = LIGHT.spot * q;
    this.r.toneMappingExposure = LIGHT.exp;
    // the even light from all sides is the same in any room: only the lamps (and their stand-in from above) grow with it
    this.hemi.intensity = LIGHT.hemi * Math.min(1, Math.max(0.65, q ** 0.35)); // a little less in a tiny room: its walls are close to every lamp
    this.top.intensity = LIGHT.top * Math.min(q, 2.5);
    for (const [x, z] of spots) {
      const s = new THREE.SpotLight(LIGHT.lamp, cd, 0, 0.9, 0.9, 2);
      s.position.set(x, H - 0.03, z);
      s.target.position.set(x, 0, z);
      this.spots.add(s, s.target);
    }
    // daylight: a soft cone in from every window, and the sun through the biggest one
    this.wfill.clear();
    const wins = this.wins.sort((a, b) => b.area - a.area).slice(0, 3);
    const up = new THREE.Vector3(0, 1, 0);
    wins.forEach(({ wg, pt, nl, tl, area }, i) => {
      const c = wg.localToWorld(pt.clone());
      const n = nl.clone().transformDirection(wg.matrixWorld);
      const s = new THREE.SpotLight(LIGHT.sky, LIGHT.fill * area, 0, 1.2, 1, 2);
      s.position.copy(c).addScaledVector(n, 0.05);
      s.target.position.copy(c).addScaledVector(n, 2.5).addScaledVector(up, -1.3);
      this.wfill.add(s, s.target);
      if (i) return;
      const t = tl.clone().transformDirection(wg.matrixWorld), el = 0.6, az = 0.45;
      const dir = n.clone().multiplyScalar(Math.cos(el) * Math.cos(az)).addScaledVector(t, Math.cos(el) * Math.sin(az)).addScaledVector(up, -Math.sin(el)).normalize();
      this.sun.target.position.set(0, H * 0.3, 0);
      this.sun.position.copy(this.sun.target.position).addScaledVector(dir, -14);
    });
    this.sun.intensity = wins.length ? LIGHT.sun : 0; this.sun.color.set(LIGHT.day);
    this.sun.castShadow = wins.length > 0;
    const sc = this.sun.shadow.camera, e = Math.hypot(L, W, H) / 2 + 0.3;
    sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 14 - e - 1; sc.far = 14 + e + 1;
    sc.updateProjectionMatrix();
    // straight from above, weak: soft shadows under the furniture, as from the ceiling lights.
    // Its shadow starts just under the ceiling, so the ceiling itself does not block it.
    this.top.position.set(0.3, H + 6, 0.2);
    this.top.target.position.set(0, 0, 0);
    const tc = this.top.shadow.camera, f = Math.max(L, W) / 2 + 0.3;
    tc.left = -f; tc.right = f; tc.top = f; tc.bottom = -f; tc.near = 6.08; tc.far = H + 7;
    tc.updateProjectionMatrix();
  }

  buildWall(wg, w, wi, room, opt, pw) {
    const { width, H, hc, opens, zones } = w;
    // a curved wall is built flat in strips of a few centimetres, then bent round
    this.B = pw && pw.R ? pw : null;
    this.bstep = this.B ? Math.min(0.15, pw.R * 0.07) : 0;
    // painted wall with holes, and the reveals (jambs) of each opening
    const q = new Quads(this.bstep);
    for (const [a, b, s, e] of rects(0, width, 0, H, opens)) q.front(a, b, s, e, 0, (x, y) => [x, y]);
    const D = 0.14;
    for (const o of opens) {
      q.quad([[o.x0, o.y0, 0], [o.x0, o.y0, -D], [o.x0, o.y1, -D], [o.x0, o.y1, 0]], [1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      q.quad([[o.x1, o.y0, -D], [o.x1, o.y0, 0], [o.x1, o.y1, 0], [o.x1, o.y1, -D]], [-1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      q.quad([[o.x0, o.y1, 0], [o.x0, o.y1, -D], [o.x1, o.y1, -D], [o.x1, o.y1, 0]], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      if (o.y0 > EPS) q.quad([[o.x0, o.y0, -D], [o.x0, o.y0, 0], [o.x1, o.y0, 0], [o.x1, o.y0, -D]], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    }
    const paint = new THREE.Mesh(q.geo(), this.M.paint);
    paint.receiveShadow = paint.castShadow = true;
    paint.userData = { wi, zi: -1 };
    wg.add(paint);
    this.pick.push(paint);

    // panel zones
    let tmax = 0;
    zones.forEach(z => {
      if (!z.prod || hc <= EPS) return;
      const zq = new Quads(this.bstep), t = z.prod.type === 'slat' ? ST : PT;
      tmax = Math.max(tmax, t);
      const holes = opens.map(o => ({ ...o, x0: Math.max(o.x0, z.x0), x1: Math.min(o.x1, z.x1) })).filter(o => o.x1 - o.x0 > EPS);
      for (const [a, b, s, e] of rects(z.x0, z.x1, 0, hc, holes)) zq.front(a, b, s, e, t, (x, y) => [x - z.x0, y]);
      // the panel's own edge along its top, when it stops below the ceiling
      if (hc < H - EPS) zq.quad([[z.x0, hc, t], [z.x1, hc, t], [z.x1, hc, 0], [z.x0, hc, 0]], [0, 1, 0], [[0, 0], [1, 0], [1, 0.01], [0, 0.01]]);
      const m = new THREE.Mesh(zq.geo(), this.mat(z.prod));
      m.receiveShadow = m.castShadow = true;
      m.userData = { wi, zi: z.i };
      wg.add(m);
      this.pick.push(m);
    });

    // profiles: thin boxes merged into one mesh
    const lines = w.prof;
    if (lines.length) {
      const zt = zones.some(z => z.prod && z.prod.type === 'slat') ? ST : PT;
      const geos = lines.map(l => {
        const len = Math.hypot(l.x1 - l.x0, l.y1 - l.y0), vert = Math.abs(l.x1 - l.x0) < 1e-6;
        let b;
        if (l.corner) b = new THREE.BoxGeometry(0.016, len, 0.016).translate(l.x0 + (l.corner === 'outer' ? 0.006 : -0.007), (l.y0 + l.y1) / 2, zt + 0.004);
        else if (vert) b = new THREE.BoxGeometry(0.011, len, 0.01).translate(l.x0, (l.y0 + l.y1) / 2, zt + 0.004);
        else b = new THREE.BoxGeometry(len, 0.011, 0.01, this.seg(len)).translate((l.x0 + l.x1) / 2, l.y0, zt + 0.004);
        return b;
      });
      const pm = new THREE.Mesh(THREE.mergeGeometries(geos), this.profMat(opt.prof || 'gold'));
      geos.forEach(x => x.dispose());
      pm.castShadow = pm.receiveShadow = true;
      wg.add(pm);
    }

    // reykanıń uzınlıǵı boyınsha tigisi
    if (w.cuts?.length) {
      const gs = w.cuts.map(c => new THREE.BoxGeometry(c.x1 - c.x0, 0.005, 0.002, this.seg(c.x1 - c.x0)).translate((c.x0 + c.x1) / 2, c.y, ST));
      const jm = new THREE.Mesh(THREE.mergeGeometries(gs), (this.jm ||= {})[w.cuts[0].c] ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(w.cuts[0].c).multiplyScalar(0.12), roughness: 0.9 }));
      gs.forEach(x => x.dispose()); jm.userData = { cut: true }; wg.add(jm);
    }

    // skirting board, in front of the panels, broken by the doors
    const doors = opens.filter(o => o.y0 < EPS).map(o => [o.x0 - 0.07, o.x1 + 0.07]).sort((a, b) => a[0] - b[0]);
    let x = 0;
    const board = (a, b) => {
      if (b - a < 0.03) return;
      const m = new THREE.Mesh(this.unit, this.M.trim);
      m.scale.set(b - a, 0.07, 0.014); m.position.set((a + b) / 2, 0.035, tmax + 0.007);
      m.castShadow = m.receiveShadow = true; m.userData.keepGeo = true;
      wg.add(m);
    };
    for (const [a, b] of doors) { board(x, Math.max(x, a)); x = Math.max(x, b); }
    board(x, width);

    // doors and windows
    for (const op of opens) this.opening(wg, op, width, H);

    // selection frame
    if (opt.sel === wi) {
      const f = 0.018, z = 0.05;
      for (const [x, y, sx, sy] of [[width / 2, f / 2, width, f], [width / 2, H - f / 2, width, f], [f / 2, H / 2, f, H], [width - f / 2, H / 2, f, H]]) {
        const b = new THREE.Mesh(this.unit, this.M.sel);
        b.position.set(x, y, z); b.scale.set(sx, sy, 0.01);
        b.userData = { keepGeo: true, sel: true };
        wg.add(b);
      }
    }
    if (this.B) this.bend(wg);
    this.B = null; this.bstep = 0;
  }

  // pieces a thing len metres long along the wall is cut into, so it bends with a curved wall
  seg(len) { return this.B ? Math.min(64, Math.max(1, Math.ceil(len / this.bstep))) : 1; }

  // everything on a curved wall, built flat, bent round it: boxes are first cut into pieces along the wall
  bend(wg) {
    for (const m of [...wg.children]) {
      if (!m.isMesh) continue;
      m.updateMatrix();
      const geo = m.geometry === this.unit ? new THREE.BoxGeometry(1, 1, 1, this.seg(Math.abs(m.scale.x))) : m.geometry;
      geo.applyMatrix4(m.matrix);
      bendGeo(geo, this.B);
      m.geometry = geo;
      m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
      m.userData.keepGeo = false;
    }
  }

  opening(wg, o, width, H) {
    const w = o.x1 - o.x0, h = o.y1 - o.y0, cx = (o.x0 + o.x1) / 2;
    const box = (sx, sy, sz, x, y, z, m) => { const b = new THREE.Mesh(this.unit, m); b.position.set(x, y, z); b.scale.set(sx, sy, sz); b.userData.keepGeo = true; b.castShadow = true; b.receiveShadow = true; wg.add(b); return b; };
    const t = PT + 0.008, cw = 0.07;
    if (o.t === 'door') {
      box(cw, h + cw, 0.016, o.x0 - cw / 2, (h + cw) / 2, t, this.M.frame);
      box(cw, h + cw, 0.016, o.x1 + cw / 2, (h + cw) / 2, t, this.M.frame);
      box(w + cw * 2, cw, 0.016, cx, h + cw / 2, t, this.M.frame);
      box(w - 0.02, h - 0.01, 0.04, cx, h / 2, -0.05, this.M.door);
      // two shallow panels on the leaf
      const pw = w - 0.22;
      if (pw > 0.2 && h > 1.4) {
        box(pw, h * 0.36, 0.006, cx, h * 0.27, -0.028, this.M.door);
        box(pw, h * 0.36, 0.006, cx, h * 0.71, -0.028, this.M.door);
      }
      box(0.05, 0.05, 0.012, o.x1 - 0.08, 1.0, -0.024, this.M.chrome);
      box(0.14, 0.018, 0.018, o.x1 - 0.13, 1.0, -0.005, this.M.chrome);
    } else {
      // where the daylight comes from: the window's middle, the way it faces, the way the wall runs
      const a = this.B ? wallAt(this.B, cx) : { u: cx, v: 0, tu: 1, tv: 0 };
      this.wins.push({ wg, area: w * h, pt: new THREE.Vector3(a.u, (o.y0 + o.y1) / 2, a.v), nl: new THREE.Vector3(-a.tv, 0, a.tu), tl: new THREE.Vector3(a.tu, 0, a.tv) });
      const d = -0.07;
      // the view outside: far enough out that it moves a little as you walk past
      const s = new THREE.Mesh(new THREE.PlaneGeometry(w + 4, h + 2.6, this.seg(w + 4)), this.M.sky);
      s.position.set(cx, o.y0 + h / 2, -2);
      wg.add(s);
      this.skies.push(s);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h, this.seg(w)), this.M.glass);
      gl.position.set(cx, o.y0 + h / 2, d);
      wg.add(gl);
      const f = 0.055;
      box(w, f, 0.07, cx, o.y0 + f / 2, d, this.M.frame);
      box(w, f, 0.07, cx, o.y1 - f / 2, d, this.M.frame);
      box(f, h, 0.07, o.x0 + f / 2, o.y0 + h / 2, d, this.M.frame);
      box(f, h, 0.07, o.x1 - f / 2, o.y0 + h / 2, d, this.M.frame);
      if (w > 0.9) box(f, h, 0.07, cx, o.y0 + h / 2, d, this.M.frame);
      box(w + 0.12, 0.03, 0.22, cx, o.y0 - 0.015, -0.03, this.M.frame);
      // curtains on a rod, pushed to the sides
      const cwid = Math.min(0.7, 0.3 + w * 0.18), top = Math.min(H - 0.04, o.y1 + 0.2);
      const left = Math.max(0.03 + cwid / 2, o.x0 - cwid * 0.3), right = Math.min(width - 0.03 - cwid / 2, o.x1 + cwid * 0.3);
      if (o.c !== 0 && top > 1 && right - left > cwid * 0.8) {
        for (const x of [left, right]) this.curtain(wg, x, cwid, top);
        const rl = right - left + cwid + 0.16, rod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, rl, 12, this.seg(rl)), this.M.black);
        rod.rotation.z = Math.PI / 2; rod.position.set((left + right) / 2, top + 0.02, 0.17);
        wg.add(rod);
        // the sheer between them, from the rod to the floor
        const sw = right - left + cwid - 0.08, sh = top - 0.015, folds = Math.max(6, Math.round(sw / 0.09));
        const sg = new THREE.PlaneGeometry(sw, sh, Math.min(240, folds * 6), 1), sp = sg.attributes.position, su = sg.attributes.uv;
        for (let i = 0; i < sp.count; i++) { const u = sp.getX(i) / sw + 0.5; sp.setZ(i, Math.sin(u * folds * Math.PI * 2) * 0.012); su.setX(i, u * sw / 2.6); }
        sg.computeVertexNormals();
        const sm = new THREE.Mesh(sg, this.M.sheer);
        sm.position.set((left + right) / 2, 0.015 + sh / 2, 0.105); sm.renderOrder = 1;
        wg.add(sm);
      }
    }
  }

  curtain(wg, x, w, top) {
    const folds = Math.max(3, Math.round(w / 0.1)), h = top - 0.015;
    const geo = new THREE.PlaneGeometry(w, h, folds * 8, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w + 0.5) * folds * Math.PI * 2) * 0.028);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, this.M.curtain);
    m.position.set(x, 0.015 + h / 2, 0.17);
    m.castShadow = m.receiveShadow = true;
    wg.add(m);
  }

  // a potted plant: a few stems and a crown of single leaves
  plant(g, x, z, s = 1, seed = 1) {
    const M = this.M, r = rnd(seed);
    const add = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const pot = new THREE.LatheGeometry([[0, 0], [0.13, 0], [0.15, 0.02], [0.18, 0.4], [0.19, 0.42], [0.17, 0.42], [0.16, 0.38], [0, 0.38]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 40);
    add(pot, seed % 2 ? M.ceramic : M.ceramic2, x, 0, z);
    add(new THREE.CircleGeometry(0.165 * s, 32).rotateX(-Math.PI / 2), M.soil, x, 0.385 * s, z);
    const crown = new THREE.Vector3(x, 1.12 * s, z), leaves = [[], []], Y = new THREE.Vector3(0, 1, 0);
    const base = leafGeo(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion();
    for (let i = 0; i < 3; i++) {
      const tip = crown.clone().add(new THREE.Vector3((r() - 0.5) * 0.3 * s, (r() - 0.3) * 0.2 * s, (r() - 0.5) * 0.3 * s));
      const from = new THREE.Vector3(x + (r() - 0.5) * 0.06, 0.38 * s, z + (r() - 0.5) * 0.06), len = from.distanceTo(tip);
      const st = add(new THREE.CylinderGeometry(0.008 * s, 0.014 * s, len, 6), M.stem, (from.x + tip.x) / 2, (from.y + tip.y) / 2, (from.z + tip.z) / 2);
      st.quaternion.setFromUnitVectors(Y, tip.clone().sub(from).normalize());
    }
    for (let i = 0; i < 150; i++) {
      const u = r() * 2 - 1, a = r() * Math.PI * 2, rr = Math.cbrt(0.25 + r() * 0.75);
      const dir = new THREE.Vector3(Math.sqrt(1 - u * u) * Math.cos(a), u, Math.sqrt(1 - u * u) * Math.sin(a));
      const pos = crown.clone().add(new THREE.Vector3(dir.x * 0.32 * s * rr, dir.y * 0.42 * s * rr, dir.z * 0.32 * s * rr));
      const out = dir.clone().add(new THREE.Vector3(0, -0.35, 0)).normalize();
      q.setFromUnitVectors(Y, out);
      q2.setFromAxisAngle(out, r() * Math.PI * 2);
      q.premultiply(q2);
      const k = s * (0.8 + r() * 0.5);
      m4.compose(pos, q, new THREE.Vector3(k, k, k));
      leaves[i % 2].push(base.clone().applyMatrix4(m4));
    }
    leaves.forEach((list, i) => {
      const o = new THREE.Mesh(THREE.mergeGeometries(list), i ? M.leaf2 : M.leaf);
      list.forEach(x => x.dispose());
      o.castShadow = o.receiveShadow = true;
      g.add(o);
    });
  }

  /* furniture: separate pieces, each built round its own middle on the floor, its back towards -z */
  piece(it, H) {
    const g = new THREE.Group(), M = this.M, k = it.k, w = it.w || FDEF[k].w, d = it.d || FDEF[k].d;
    const rb = (w, h, d, r = 0.03) => new THREE.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
    const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const cyl = (r1, r2, h, n = 32) => new THREE.CylinderGeometry(r1, r2, h, n);
    const legs = (w, d, h, x, z, m = M.black, r = 0.016) => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(cyl(r, r * 0.7, h, 12), m, x + a * w / 2, h / 2, z + b * d / 2); };
    const vase = (x, y, z, s = 1) => add(new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.075, 0.06], [0.07, 0.16], [0.035, 0.24], [0.04, 0.27], [0.034, 0.27], [0, 0.25]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 32), M.ceramic, x, y, z);
    const books = (x, y, z) => [0.03, 0.025, 0.035].reduce((h0, t, i) => { add(rb(0.24 - i * 0.02, t, 0.17 - i * 0.01, 0.003), M.book[i], x, h0 + t / 2, z, (i - 1) * 0.12); return h0 + t; }, y);
    const chair = (x, z, ry) => {
      const c = new THREE.Group();
      const s = new THREE.Mesh(rb(0.44, 0.05, 0.44, 0.02), M.fabric); s.position.y = 0.46;
      const b = new THREE.Mesh(rb(0.44, 0.42, 0.04, 0.02), M.fabric); b.position.set(0, 0.7, 0.2);
      c.add(s, b);
      for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.45, 10), M.black); l.position.set(lx * 0.19, 0.225, lz * 0.19); c.add(l); }
      c.traverse(o => { o.castShadow = o.receiveShadow = true; });
      c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
    };
    if (k === 'tv') {
      // a floating console under a TV on the wall
      const tw = Math.min(1.45, w * 0.8), th = tw * 0.565, ty = Math.min(1.36, H * 0.5);
      add(rb(w, 0.34, 0.4, 0.012), M.gloss, 0, 0.42, 0);
      if (w > 1.1) { vase(-w / 2 + 0.18, 0.59, 0.02); books(w / 2 - 0.26, 0.59, 0.02); }
      add(rb(tw, th, 0.03, 0.006), M.black, 0, ty, -0.19);
      add(new THREE.PlaneGeometry(tw - 0.02, th - 0.02), M.screen, 0, ty, -0.1745);
    } else if (k === 'sofa' || k === 'arm') {
      // faces -z, its back towards +z
      const sw = k === 'arm' ? 0.95 : Math.max(1.2, w), n = sw > 2 ? 3 : sw > 1.3 ? 2 : 1, cw = (sw - 0.4) / n;
      add(rb(sw, 0.3, 0.95, 0.05), M.fabric, 0, 0.27, 0);
      legs(sw - 0.16, 0.8, 0.12, 0, 0);
      for (let i = 0; i < n; i++) add(rb(cw - 0.02, 0.14, 0.72, 0.06), M.fabric, -sw / 2 + 0.2 + cw * (i + 0.5), 0.49, -0.1);
      add(rb(sw - 0.4, 0.44, 0.22, 0.08), M.fabric, 0, 0.66, 0.35);
      for (const s of [-1, 1]) add(rb(0.2, 0.58, 0.95, 0.07), M.fabric, s * (sw / 2 - 0.1), 0.41, 0);
      if (sw > 1.3) for (const s of [-1, 1]) add(rb(0.44, 0.4, 0.13, 0.06), M.fabric2, s * (sw / 2 - 0.45), 0.7, 0.18, -s * 0.15);
    } else if (k === 'ctable') {
      add(cyl(0.38, 0.38, 0.025, 64), M.stone, 0, 0.4, 0);
      add(cyl(0.12, 0.17, 0.39, 32), M.black, 0, 0.195, 0);
      vase(0.1, 0.4125, -0.03, 0.7);
    } else if (k === 'rug') {
      add(rb(Math.max(0.6, w), 0.012, Math.max(0.6, d), 0.005), M.rug, 0, 0.006, 0);
    } else if (k === 'flamp') {
      add(cyl(0.14, 0.15, 0.02, 32), M.black, 0, 0.01, 0);
      add(cyl(0.012, 0.012, 1.45, 8), M.black, 0, 0.735, 0);
      add(new THREE.CylinderGeometry(0.17, 0.21, 0.28, 40, 1, true), M.shade, 0, 1.5, 0);
    } else if (k === 'plant') {
      this.plant(g, 0, 0, it.s || 1, it.seed || 1);
    } else if (k === 'bed') {
      // the headboard at -z
      const o = -(d + 0.1) / 2;
      add(rb(w + 0.12, 1.15, 0.1, 0.04), M.fabric, 0, 0.575, o + 0.05);
      add(rb(w + 0.1, 0.28, d, 0.03), M.fabric, 0, 0.22, o + 0.1 + d / 2);
      legs(w - 0.05, d - 0.15, 0.08, 0, o + 0.1 + d / 2);
      add(rb(w, 0.22, d - 0.08, 0.07), M.linen, 0, 0.46, o + 0.12 + d / 2);
      add(rb(w + 0.04, 0.05, d * 0.5, 0.02), M.blanket, 0, 0.58, o + 0.1 + d * 0.73);
      for (const s of [-1, 1]) add(rb(w / 2 - 0.12, 0.15, 0.38, 0.07), M.linen, s * (w / 4), 0.64, o + 0.35);
    } else if (k === 'night') {
      add(rb(0.5, 0.42, 0.4, 0.015), M.wood, 0, 0.29, 0);
      legs(0.42, 0.32, 0.08, 0, 0);
      add(cyl(0.05, 0.07, 0.25), M.ceramic2, 0, 0.625, 0);
      add(new THREE.CylinderGeometry(0.13, 0.17, 0.2, 32, 1, true), M.shade, 0, 0.83, 0);
    } else if (k === 'wardrobe') {
      // two doors towards +z
      const h = Math.max(1.2, Math.min(2.2, H - 0.15)), dw = w / 2 - 0.006;
      add(new THREE.BoxGeometry(w - 0.04, 0.06, 0.5), M.black, 0, 0.03, -0.02);
      add(rb(w, h - 0.06, 0.56, 0.008), M.gloss, 0, 0.06 + (h - 0.06) / 2, -0.01);
      for (const s of [-1, 1]) {
        add(rb(dw, h - 0.08, 0.02, 0.004), M.gloss, s * (w / 4), 0.06 + (h - 0.06) / 2, 0.28);
        add(cyl(0.008, 0.008, 0.3, 10), M.chrome, s * 0.04, Math.min(1.05, h * 0.5), 0.305);
      }
    } else if (k === 'dining') {
      const td = 0.9;
      add(rb(w, 0.04, td, 0.01), M.wood, 0, 0.75, 0);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new THREE.BoxGeometry(0.05, 0.73, 0.05), M.black, x * (w / 2 - 0.08), 0.365, z * (td / 2 - 0.08));
      const n = w > 1.3 ? 2 : 1;
      for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : (i - 0.5) * w / 2; chair(x, -td / 2 - 0.3, Math.PI); chair(x, td / 2 + 0.3, 0); }
      vase(0, 0.77, 0, 0.9);
      // the lamp above it
      add(new THREE.SphereGeometry(0.17, 40, 20), M.shade, 0, H - 0.75, 0);
      add(cyl(0.004, 0.004, 0.6, 6), M.black, 0, H - 0.35, 0);
    } else if (k === 'chair') {
      chair(0, 0, 0);
    } else if (k === 'desk') {
      // the desk at -z, its chair in front of it
      add(rb(w, 0.04, 0.7, 0.01), M.wood, 0, 0.75, -0.27);
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.04, 0.73, 0.66), M.black, s * (w / 2 - 0.04), 0.365, -0.27);
      add(rb(0.62, 0.36, 0.025, 0.008), M.black, 0, 1.03, -0.44);
      add(new THREE.PlaneGeometry(0.6, 0.34), M.screen, 0, 1.03, -0.4265);
      add(new THREE.BoxGeometry(0.06, 0.18, 0.06), M.black, 0, 0.84, -0.44);
      books(w / 2 - 0.25, 0.77, -0.34);
      add(rb(0.5, 0.08, 0.5, 0.03), M.fabric, 0, 0.48, 0.34);
      add(rb(0.48, 0.55, 0.06, 0.03), M.fabric, 0, 0.83, 0.58);
      add(cyl(0.025, 0.025, 0.42), M.chrome, 0, 0.23, 0.34);
      add(cyl(0.28, 0.28, 0.03, 5), M.black, 0, 0.03, 0.34);
    } else if (k === 'console') {
      add(rb(w, 0.06, 0.32, 0.01), M.wood, 0, 0.82, 0);
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.03, 0.8, 0.28), M.black, s * (w / 2 - 0.05), 0.4, 0);
      if (w > 0.7) vase(-w / 2 + 0.16, 0.85, 0, 0.9);
    }
    return g;
  }

  // the pieces of the room, built anew: each where it stands, moved off the walls if it does not fit
  buildFurn() {
    const fg = this.fg, H = this.dims.H;
    for (const o of [...fg.children]) {
      fg.remove(o);
      o.traverse(x => { if (x.geometry && x.geometry !== this.unit && !x.userData.keepGeo) x.geometry.dispose(); });
    }
    this.frame = null;
    const bb = new THREE.Box3();
    this.items.forEach((it, i) => {
      const p = this.piece(it, H);
      p.updateMatrixWorld(true);
      bb.setFromObject(p);
      p.userData = { fi: i, box: { x0: bb.min.x, x1: bb.max.x, z0: bb.min.z, z1: bb.max.z } };
      this.settle(it, p.userData.box);
      p.position.set(it.x, 0, it.z);
      p.rotation.y = (it.r || 0) * Math.PI / 180;
      fg.add(p);
    });
    this.markSel();
  }

  // a piece that does not fit where it is goes to the nearest place where it does
  settle(it, b) {
    const P = this.dims.plan, r = (it.r || 0) * Math.PI / 180;
    if (fits(P.pts, b, it.x, it.z, r)) return true;
    for (let d = 0.05; d < Math.max(P.L, P.W); d += 0.05) {
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, x = it.x + Math.cos(a) * d, z = it.z + Math.sin(a) * d;
        if (fits(P.pts, b, x, z, r)) { it.x = x; it.z = z; return true; }
      }
    }
    return false;
  }

  // an orange frame on the floor round the chosen piece, seen through everything
  markSel() {
    if (this.frame) { this.frame.removeFromParent(); this.frame = null; }
    const p = this.fg && this.fg.children[this.fsel];
    if (!p) return;
    const b = p.userData.box, m = 0.05, f = 0.035, x0 = b.x0 - m, x1 = b.x1 + m, z0 = b.z0 - m, z1 = b.z1 + m;
    const fr = this.frame = new THREE.Group();
    fr.userData.sel = true;
    for (const [x, z, sx, sz] of [[(x0 + x1) / 2, z0, x1 - x0 + f, f], [(x0 + x1) / 2, z1, x1 - x0 + f, f], [x0, (z0 + z1) / 2, f, z1 - z0], [x1, (z0 + z1) / 2, f, z1 - z0]]) {
      const o = new THREE.Mesh(this.unit, this.M.selTop);
      o.position.set(x, 0.02, z); o.scale.set(sx, 0.01, sz);
      o.renderOrder = 10;
      o.userData = { keepGeo: true, sel: true };
      fr.add(o);
    }
    p.add(fr);
  }

  // the piece under a ray (its index and the point), unless a wall is in front of it
  furnAt(ray) {
    if (!this.fg) return null;
    const h = ray.intersectObjects(this.fg.children, true).find(x => !x.object.userData.sel);
    if (!h) return null;
    const w = ray.intersectObjects(this.pick, false)[0];
    if (w && w.distance < h.distance) return null;
    let o = h.object;
    while (o && o.userData.fi === undefined) o = o.parent;
    return o ? { fi: o.userData.fi, point: h.point, distance: h.distance } : null;
  }

  rayAt(e) {
    const r = this.r.domElement.getBoundingClientRect(), ray = this.ray || (this.ray = new THREE.Raycaster());
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), this.cam);
    return ray;
  }

  /* the chosen piece: furnSel(i) chooses (-1 — none), the rest change it and tell hooks.onFurn the whole list */
  furnSel(i) {
    i = this.items && this.items[i] ? i : -1;
    if (i === this.fsel) return;
    this.fsel = i;
    this.markSel();
    this.draw();
    if (this.hooks.onFurnSel) this.hooks.onFurnSel(i, i >= 0 ? this.items[i] : null);
  }

  // drag: along the floor; at a wall it slides along it
  furnMove(x, z) {
    const it = this.items[this.fsel], p = this.fg.children[this.fsel];
    if (!it || !p) return;
    const pts = this.dims.plan.pts, b = p.userData.box, r = p.rotation.y, ok = (a, q) => fits(pts, b, a, q, r);
    let c = [x, z];
    if (ok(it.x, it.z) && !ok(x, z)) {
      // as far as it goes straight, or along x only, or along z only: whichever ends nearest the pointer
      const far = (tx, tz) => {
        let lo = 0, hi = 1;
        for (let i = 0; i < 10; i++) { const m = (lo + hi) / 2; if (ok(it.x + (tx - it.x) * m, it.z + (tz - it.z) * m)) lo = m; else hi = m; }
        return [it.x + (tx - it.x) * lo, it.z + (tz - it.z) * lo];
      };
      c = [far(x, z), far(x, it.z), far(it.x, z)].sort((u, v) => Math.hypot(u[0] - x, u[1] - z) - Math.hypot(v[0] - x, v[1] - z))[0];
    }
    it.x = c[0]; it.z = c[1];
    p.position.set(it.x, 0, it.z);
    if (!this.lite) this.r.shadowMap.needsUpdate = true;
    this.draw();
  }

  furnRot(deg) {
    const it = this.items[this.fsel], p = this.fg.children[this.fsel];
    if (!it || !p) return;
    it.r = (((it.r || 0) + deg) % 360 + 360) % 360;
    p.rotation.y = it.r * Math.PI / 180;
    this.settle(it, p.userData.box);
    p.position.set(it.x, 0, it.z);
    this.furnDone();
  }

  furnDel() {
    if (!this.items[this.fsel]) return;
    this.items.splice(this.fsel, 1);
    this.fsel = -1;
    this.buildFurn();
    this.furnDone();
    if (this.hooks.onFurnSel) this.hooks.onFurnSel(-1, null);
  }

  // a new piece where the camera looks (or in the middle), or a copy of the chosen one beside it
  furnAdd(k, copy) {
    const src = copy ? this.items[this.fsel] : null;
    if (copy && !src) return;
    if (!copy && !FDEF[k]) return;
    const P = this.dims.plan, t = this.ctl.target, fr = this.dims.fr;
    const [x, z] = inside(P.pts, t.x, t.z) ? [t.x, t.z] : [fr.x, fr.z];
    const it = src ? { ...src } : { k, x, z, r: 0, ...FDEF[k] };
    if (src) {
      // the copy beside the piece: to its right, left, front or back, where it fits
      const b = this.fg.children[this.fsel].userData.box, a = (src.r || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      const sx = b.x1 - b.x0 + 0.1, sz = b.z1 - b.z0 + 0.1;
      const at = [[sx, 0], [-sx, 0], [0, sz], [0, -sz]].map(([lx, lz]) => [src.x + lx * c + lz * s, src.z - lx * s + lz * c]).find(([x, z]) => fits(P.pts, b, x, z, a));
      [it.x, it.z] = at || [src.x + 0.5, src.z + 0.3];
    }
    if (k === 'plant' && !src) it.seed = 1 + this.items.length % 9;
    this.items.push(it);
    this.fsel = this.items.length - 1;
    this.buildFurn();
    this.furnDone();
    if (this.hooks.onFurnSel) this.hooks.onFurnSel(this.fsel, it);
  }

  furnOut() {
    const r2 = v => Math.round(v * 100) / 100;
    return this.items.map(it => {
      const o = { k: it.k, x: r2(it.x), z: r2(it.z), r: Math.round(it.r || 0) };
      for (const q of ['w', 'd', 'h', 'e', 's']) if (it[q] != null) o[q] = r2(it[q]);
      if (it.seed != null) o.seed = it.seed | 0;
      return o;
    });
  }

  // after a change: new shadows, reflections a moment later, the list to the app
  furnDone() {
    this.r.shadowMap.needsUpdate = true;
    this.draw();
    clearTimeout(this.bakeT);
    this.bakeT = setTimeout(() => this.bake(), 250);
    if (this.hooks.onFurn) this.hooks.onFurn(this.furnOut());
  }

  /* camera presets: 'in' — standing in the room, 'top' — from above, 'wall' — straight at wall wi, 'ceil' — from low in the corner, up at the ceiling */
  view(kind, wi, now) {
    if (this.stopPhoto) this.stopPhoto(false);
    const { L, W, H, plan: P } = this.dims;
    let pos, tgt;
    this.lastView = kind === 'wall' ? 'in' : kind;
    if (kind === 'top') {
      pos = new THREE.Vector3(L * 0.75, H + Math.max(L, W) * 0.95, W * 1.15);
      tgt = new THREE.Vector3(0, H * 0.25, 0);
    } else if (kind === 'ceil') {
      const fr = this.dims.fr, k = Math.hypot(fr.w, fr.d), dx = fr.w / k, dz = fr.d / k, r = Math.max(0.3, rayOut(P, fr.x, fr.z, dx, dz) - 0.45);
      pos = new THREE.Vector3(fr.x + dx * r, 0.45, fr.z + dz * r);
      tgt = new THREE.Vector3(fr.x - fr.w * 0.12, H, fr.z - fr.d * 0.2);
    } else if (kind === 'wall') {
      // straight at the wall's middle, far enough back to see all of it
      const pw = P.walls[wi] || P.walls[0], a = wallAt(pw, pw.len / 2), c = toPlan(pw, a.u, a.v);
      const n = [pw.d[0] * -a.tv + pw.n[0] * a.tu, pw.d[1] * -a.tv + pw.n[1] * a.tu];
      const vf = THREE.MathUtils.degToRad(this.cam.fov) / 2, hf = Math.atan(Math.tan(vf) * this.cam.aspect);
      const d = Math.max(pw.c / 2 / Math.tan(hf), H / 2 / Math.tan(vf)) * 1.1;
      tgt = new THREE.Vector3(c[0], H / 2, c[1]);
      pos = new THREE.Vector3(c[0] + n[0] * d, H / 2, c[1] + n[1] * d);
    } else {
      // from the front right corner, so the main wall and the left wall are both in view
      const fr = this.dims.fr, k = Math.hypot(fr.w, fr.d), dx = fr.w / k, dz = fr.d / k, r = Math.max(0.3, rayOut(P, fr.x, fr.z, dx, dz) - 0.45);
      pos = new THREE.Vector3(fr.x + dx * r, Math.min(1.6, H * 0.57), fr.z + dz * r);
      tgt = new THREE.Vector3(fr.x - fr.w * 0.1, H * 0.42, fr.z - fr.d * 0.25);
    }
    // looking up needs the camera far below its target; the usual limit comes back once the camera has left that view
    const lim = Math.PI * (kind === 'ceil' ? 0.85 : 0.62); this.ctl.maxPolarAngle = Math.PI * 0.85;
    if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.ctl.maxPolarAngle = lim; this.cam.position.copy(pos); this.ctl.target.copy(tgt); this.ctl.update(); this.draw();
      return;
    }
    const p0 = this.cam.position.clone(), t0 = this.ctl.target.clone(), st = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - st) / 500), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      this.cam.position.lerpVectors(p0, pos, e);
      this.ctl.target.lerpVectors(t0, tgt, e);
      this.ctl.update();
      if (k < 1) requestAnimationFrame(step); else { this.ctl.maxPolarAngle = lim; this.move(false); }
    };
    this.move(true);
    step();
  }

  /* "Photo": the same view, path traced — light really bounces between the walls, shadows are soft.
     onStep(part 0..1, compiling) on every frame. Resolves with a JPEG data URL; stopPhoto(true) ends it early
     with the picture so far, stopPhoto(false) (moving the camera, a change) cancels it with null. */
  async photo(onStep) {
    if (this.photoing || !this.group) return null;
    this.still(); cancelAnimationFrame(this.bakeR); this.bakeR = 0;
    this.photoing = true;
    const R = this.r, S = this.scene, vis = this.visOf(this.cam.position);
    // the tracer does not know layers: what the camera must not see leaves the scene for a while
    const off = [], hide = o => { if (o.visible) { o.visible = false; off.push(o); } };
    const keep = [S.environment, S.environmentIntensity, R.toneMappingExposure, this.M.light.emissiveIntensity, this.M.sheer.emissiveIntensity];
    const sided = [];
    const restore = () => {
      sided.forEach(m => { m.side = THREE.FrontSide; });
      off.forEach(o => { o.visible = true; });
      S.environment = keep[0]; S.environmentIntensity = keep[1];
      R.toneMappingExposure = keep[2]; this.M.light.emissiveIntensity = keep[3]; this.M.sheer.emissiveIntensity = keep[4];
      this.photoing = false; this.stopPhoto = null; this.cutKey = null;
      this.draw();
    };
    let pt;
    try {
      const { WebGLPathTracer, GradientEquirectTexture, DenoiseMaterial } = await import('../vendor/pathtracer.min.js');
      this.Denoise = DenoiseMaterial;
      if (!this.photoing) return null;
      this.walls.forEach((w, i) => { if (!vis[i]) hide(w); });
      if (!vis[this.walls.length]) hide(this.ceil);
      this.group.traverse(o => { if (o.userData.sel || o.userData.halo) hide(o); });
      // stand-ins for bounced light and daylight: the tracer bounces light for real, the window view lights the room
      hide(this.top); hide(this.hemi); hide(this.wfill);
      this.M.light.emissiveIntensity = 2; // small bright discs only add speckles
      if (keep[4]) this.M.sheer.emissiveIntensity = 2; // the daylight now comes through the sheer: it is the window's lamp
      // the tracer lets light through the back of one-sided surfaces: the sun would shine through the ceiling
      S.traverse(o => { if (o.isMesh && o.material.side === THREE.FrontSide && !sided.includes(o.material)) { o.material.side = THREE.DoubleSide; sided.push(o.material); } });
      R.toneMappingExposure = PHOTO.exp;
      if (!this.skyEnv) {
        this.skyEnv = new GradientEquirectTexture();
        this.skyEnv.topColor.set('#9fc3e6'); this.skyEnv.bottomColor.set('#e9e4da'); this.skyEnv.update();
      }
      S.environment = this.skyEnv; S.environmentIntensity = this.night ? 0.015 : 1; // túnde áynadan jaqtı kelmeydi
      pt = this.pt;
      if (!pt) {
        pt = this.pt = new WebGLPathTracer(R);
        pt.renderDelay = 0; pt.fadeDuration = 0; pt.minSamples = 1;
        pt.bounces = 6; pt.filterGlossyFactor = 0.5;
        pt.rasterizeSceneCallback = () => (this.fx ? this.fx.render() : R.render(S, this.cam));
      }
      pt.renderScale = Math.min(1, (this.lite ? 800 : 1600) / R.domElement.width);
      pt.tiles.set(this.lite ? 3 : 2, this.lite ? 3 : 2);
      pt.setScene(S, this.cam);
    } catch (e) {
      restore();
      throw e;
    }
    const max = this.lite ? PHOTO.samplesLite : PHOTO.samples;
    return new Promise((res, rej) => {
      let checked = 0;
      const end = (ok, err) => {
        cancelAnimationFrame(this.ptRaf);
        let url = null;
        if (ok) {
          // the canvas holds the traced picture as it is; then the denoised one. Some graphics cards give a black
          // picture: then the plain one is kept, and if that is black too, it is an error (the app shows a snapshot)
          const raw = this.bright(), rawUrl = R.domElement.toDataURL('image/jpeg', 0.92);
          // stopped early: more grain, so a stronger blur
          this.clean({ ...PHOTO, t: Math.min(0.6, PHOTO.t * Math.sqrt(max / Math.max(1, pt.samples))) });
          const den = this.bright();
          url = den > 0.03 && den > raw * 0.6 ? R.domElement.toDataURL('image/jpeg', 0.92) : raw > 0.03 ? rawUrl : null;
          if (!url) err = new Error('dark picture');
        }
        restore();
        if (err) rej(err); else res(url);
      };
      this.stopPhoto = ok => end(ok);
      const step = () => {
        try {
          pt.renderSample();
          if (onStep) onStep(Math.min(1, pt.samples / max), pt.isCompiling);
          // a picture that stays black after the first samples will not get better
          if (pt.samples >= 8 && pt.samples - checked >= 8) { checked = pt.samples; if (this.bright() < 0.015) return end(false, new Error('dark picture')); }
          if (pt.samples >= max) end(true);
          else this.ptRaf = requestAnimationFrame(step);
        } catch (e) { end(false, e); }
      };
      step();
    });
  }

  // average brightness of what the canvas shows now, 0..1
  bright() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 36;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(this.r.domElement, 0, 0, 64, 36);
    const d = g.getImageData(0, 0, 64, 36).data;
    let s = 0;
    for (let i = 0; i < d.length; i += 4) s += d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
    return s / (d.length / 4) / 255;
  }

  // the traced picture onto the canvas through an edge-keeping blur, which takes out most of the grain
  clean(o = PHOTO) {
    if (!this.pt || !this.Denoise) return;
    if (!this.dnq) this.dnq = new THREE.FullScreenQuad(new this.Denoise());
    const m = this.dnq.material;
    m.map = this.pt.target.texture; m.sigma = o.sigma; m.kSigma = o.k; m.threshold = o.t; m.opacity = 1;
    this.r.setRenderTarget(null);
    this.dnq.render(this.r);
  }

  // picture of the current view, without the selection frame; min: drawn finer for a while, to be at least so wide
  shot(min = 0) {
    this.still();
    const sel = [];
    this.group.traverse(o => { if (o.userData.sel && o.visible) { o.visible = false; sel.push(o); } });
    const pr = this.r.getPixelRatio(), w = this.host.clientWidth, h = this.host.clientHeight;
    const up = min && w && w * pr < min ? Math.min(3, min / w) : 0;
    const ratio = k => { this.r.setPixelRatio(k); this.r.setSize(w, h); if (this.fx) { this.fx.setPixelRatio(k); this.fx.setSize(w, h); } };
    if (up) ratio(up);
    this.render();
    const url = this.r.domElement.toDataURL('image/jpeg', 0.92);
    if (up) ratio(pr);
    sel.forEach(o => { o.visible = true; });
    this.render();
    return url;
  }
}
