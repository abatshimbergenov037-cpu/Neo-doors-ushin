/* Ҳақыйқый мебель модельлери: mebel/<аты>-g.bin (геометрия) + -c / -n / -o .webp (рең, рельеф, сая карталары).
   Киши экранлы қурылғыларда жеңил вариант (…s.webp) жүкленеди. Модель бир мәрте жүкленеди ҳәм қайта исленеди. */
import * as THREE from '../vendor/three.min.js';

// өлшемлер (метр): w — ени, d — тереңлиги, h — бийиклиги; lo/hi — шеклери; v/i — ноқат ҳәм индекс саны; t — карта өлшеми (0 — ноқат реңи)
export const SIZE = {
  console: { w: 2.318, d: 0.494, h: 0.987, lo: [-1.159, 0.0, -0.2472], hi: [1.159, 0.9869, 0.2472], v: 20504, i: 42813, t: 1024 },
  door: { w: 1.04, d: 0.085, h: 2.211, lo: [-0.52, 0.0, -0.0425], hi: [0.52, 2.211, 0.0425], v: 2337, i: 8460, t: 1024 },
  flamp: { w: 0.4, d: 0.4, h: 1.67, lo: [-0.2, 0.0, -0.2], hi: [0.2, 1.67, 0.2], v: 928, i: 2664, t: 512 },
  plant: { w: 0.94, d: 0.937, h: 2.224, lo: [-0.4698, 0.0, -0.4683], hi: [0.4698, 2.2241, 0.4683], v: 15584, i: 71667, t: 0 },
  plant2: { w: 0.585, d: 0.771, h: 1.127, lo: [-0.2924, 0.0, -0.3853], hi: [0.2924, 1.127, 0.3853], v: 12572, i: 59637, t: 0 },
  shelf: { w: 2.43, d: 0.34, h: 2.215, lo: [-1.2149, 0.0, -0.1699], hi: [1.2149, 2.2148, 0.1699], v: 19167, i: 46332, t: 1536 },
  sofa: { w: 2.527, d: 1.073, h: 0.961, lo: [-1.2633, 0.0, -0.5365], hi: [1.2633, 0.9609, 0.5365], v: 12579, i: 59982, t: 2048 }
};
const img = src => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
const tex = (i, srgb) => { const t = new THREE.Texture(i); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; };

// геометрия айырма (delta) менен, байтларға бөлинип жазылған
function unpack(b, n, m, hasTex) {
  let at = 0;
  const plane = (c, w) => {
    const o = new (w === 2 ? Uint16Array : Uint8Array)(n * c), k = c * n, mask = w === 2 ? 65535 : 255;
    for (let j = 0; j < c; j++) for (let i = 0, v = 0, p = at + j * n; i < n; i++, p++) { const z = w === 2 ? b[p] | b[p + k] << 8 : b[p]; v = v + ((z >> 1) ^ -(z & 1)) & mask; o[i * c + j] = v; }
    at += k * w; return o;
  };
  const P = plane(3, 2), N = new Int8Array(plane(3, 1).buffer), E = hasTex ? plane(2, 2) : plane(4, 1), I = new (n < 65536 ? Uint16Array : Uint32Array)(m), w = I.BYTES_PER_ELEMENT;
  for (let i = 0, hi = -1; i < m; i++) { let c = 0; for (let j = 0; j < w; j++) c += b[at + j * m + i] * 2 ** (8 * j); const v = hi + 1 - c; I[i] = v; if (v > hi) hi = v; }
  return { P, N, E, I };
}

// ҳақыйқый фотолар (айна сыртындағы көринис, пол): бир мәрте жүкленеди
const fotos = new Map(), fotoDone = new Map();
export const fotoReady = src => fotoDone.get(src);
export function foto(src) {
  if (!fotos.has(src)) fotos.set(src, img(src).then(i => { fotoDone.set(src, i); return i; }, e => { fotos.delete(src); throw e; }));
  return fotos.get(src);
}

const cache = new Map(), done = new Map();
export const ready = k => done.get(k);
export function model(k, small) {
  if (!cache.has(k)) cache.set(k, load(k, small).then(m => { done.set(k, m); return m; }, e => { cache.delete(k); throw e; }));
  return cache.get(k);
}
async function load(k, small) {
  const s = SIZE[k], q = small ? 's' : '';
  const [buf, ...im] = await Promise.all([fetch(`mebel/${k}-g.bin`).then(r => { if (!r.ok) throw new Error(k); return r.arrayBuffer(); }), ...(s.t ? ['c', 'n', 'o'].map(c => img(`mebel/${k}-${c}${q}.webp`)) : [])]);
  const n = s.v, { P, N, E, I } = unpack(new Uint8Array(buf), n, s.i, !!s.t), pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry();
  for (let i = 0; i < n * 3; i++) pos[i] = s.lo[i % 3] + P[i] / 65535 * (s.hi[i % 3] - s.lo[i % 3]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(N, x => x / 127), 3));
  geo.setIndex(new THREE.BufferAttribute(I, 1));
  const mat = new THREE.MeshStandardMaterial({ metalness: 0, roughness: 1 });
  if (s.t) {
    const uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { uv[i * 2] = E[i * 2] / 65535; uv[i * 2 + 1] = 1 - E[i * 2 + 1] / 65535; }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const o = tex(im[2]); mat.map = tex(im[0], true); mat.normalMap = tex(im[1]); mat.aoMap = o; mat.roughnessMap = o;
  } else {
    // гүллер: рең ҳәр ноқатта жазылған
    const c = new Float32Array(n * 3); let r = 0;
    for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { const v = E[i * 4 + j] / 255; c[i * 3 + j] = v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; } r += E[i * 4 + 3]; }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); mat.vertexColors = true; mat.side = THREE.DoubleSide; mat.roughness = Math.max(0.5, r / n / 255);
  }
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  return { geo, mat, size: s, tints: {} };
}
