/* TAYHU 3D — Room3D dvigateliniń ústine: TAYHU materialları, LED jaqtılıq, kóterińki portal, kún/tún */
import * as THREE from '../vendor/three.min.js';
import { Room3D } from './room3d.js';
import { mesh3d } from './items.js';
import { sheets, minus } from './cut.js';

const imgs = new Map();
export function loadImg(src) {
  if (!imgs.has(src)) imgs.set(src, new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => { imgs.delete(src); no(new Error(src)); };
    im.src = src;
  }).then(im => (imgs.get(src).img = im)));
  return imgs.get(src);
}

// dóńgelek qabırǵalardıń normal kartası: bir qabırǵa (u = 0…1)
function ribTex() {
  const W = 64, cv = document.createElement('canvas'); cv.width = W; cv.height = 4;
  const g = cv.getContext('2d'), d = g.createImageData(W, 4);
  for (let x = 0; x < W; x++) {
    const q = ((x + .5) / W - .5) * 2, nx = Math.sign(q) * Math.pow(Math.abs(q), 1.6) * .75, nz = Math.sqrt(1 - nx * nx);
    for (let y = 0; y < 4; y++) d.data.set([(nx * .5 + .5) * 255, 128, (nz * .5 + .5) * 255, 255], (y * W + x) * 4);
  }
  g.putImageData(d, 0, 0);
  return cv;
}

export const PORTAL = 0.1;          // portal diywaldan qansha shıǵıp turadı (m)
const WARM = '#ffe4c2';

export const floor3d = id => `floors/3d-${id}.webp`;

export class Showroom extends Room3D {
  constructor(host, hooks) {
    super(host, hooks);
    this.night = false;
    this.M.led = new THREE.MeshStandardMaterial({ color: '#000000', emissive: WARM, emissiveIntensity: 6 });
    this.leds = []; this.late = new Set(); this.turn = 0; this.shown = false;
  }

  // Videokarta programmaları ekrandı toqtatpay jıynaladı; oǵan shekem aldıńǵı kórinis turadı
  async prep(rt = null) {
    const R = this.r, old = R.getRenderTarget(); R.setRenderTarget(rt); const p = R.compileAsync(this.scene, this.cam); R.setRenderTarget(old); await p;
  }
  // jańa kórinisti salıwǵa tayarlaw: birinshi kadr shıqqanda pitedi
  async settleIn() {
    const my = ++this.turn; this.hold = true;
    await this.prep(this.fx ? this.fx.renderTarget1 : null).catch(e => console.warn(e));
    if (my !== this.turn) return false;
    this.hold = false; this.draw(); return true;
  }
  draw() { if (!this.hold) super.draw(); }
  async bake() {
    if (!this.group || this.photoing) return;
    if (!this.cube) { this.cubeRT = new THREE.WebGLCubeRenderTarget(this.lite ? 128 : 256, { type: THREE.HalfFloatType }); this.cube = new THREE.CubeCamera(.03, 80, this.cubeRT); this.envRT = [null, null]; }
    const my = this.turn; await this.prep(this.cubeRT).catch(e => console.warn(e));
    if (my === this.turn && !this.photoing && !this.hold) super.bake(); else if (!this.photoing) { clearTimeout(this.bakeT); this.bakeT = setTimeout(() => this.bake(), 180); }
  }
  // keshirek kelgen modellerdi ornına qoyıw
  arrive() { this.late.clear(); if (!this.group) return; this.buildFurn(); this.r.shadowMap.needsUpdate = true; clearTimeout(this.bakeT); this.bakeT = setTimeout(() => this.bake(), 180); return this.settleIn(); }

  // pol súwreti tayar fayldan (floors/3d-<id>.webp): brauzerde sızıw telefonda yarım sekund alatuǵın edi
  floorMat(id) {
    const im = imgs.get(floor3d(id))?.img; return super.floorMat(id, im);
  }

  mat(p) {
    if (!p.code) return super.mat(p);
    const k = 'ty' + p.id;
    if (this.mats.has(k)) return this.mats.get(k);
    const rep = (src, r, srgb) => {
      const t = new THREE.CanvasTexture(src);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...r);
      t.anisotropy = this.r.capabilities.getMaxAnisotropy();
      return t;
    };
    const m = new THREE.MeshPhysicalMaterial({ roughness: p.r, metalness: p.m, clearcoat: p.cc, clearcoatRoughness: .08 });
    m.map = rep(imgs.get(p.img).img, [1 / p.w, 1 / p.l], true);
    if (p.rib) { m.normalMap = rep(ribTex(), [1 / p.rib, 1], false); m.normalScale.set(1, 1); }
    else if (p.bump) { m.bumpMap = m.map; m.bumpScale = p.bump; }
    this.mats.set(k, m);
    return m;
  }

  update(room, lay, opt = {}) {
    this.leds = [];
    if (this.ledG) { this.scene.remove(this.ledG); this.ledG = null; }
    this.turn++; this.hold = true;   // salıw settleIn() da
    super.update(room, lay, opt);
    // lampalar bólmeniń koordinatasında: diywal toparı ornına qoyılǵan soń
    const g = this.ledG = new THREE.Group();
    for (const l of this.leds) {
      const p = new THREE.PointLight(WARM, l.i * (this.night ? 1.1 : .6), l.d || 2.4, 2);
      p.position.copy(l.wg.localToWorld(l.p));
      g.add(p);
    }
    this.scene.add(g); this.even();
  }

  // Jarıq sanı ózgerse, videokarta barlıq materialdı qaytadan jıynaydı (telefonda sekundlap toqtaydı).
  // Sonlıqtan san tek ósedi: jetpegeni kúshi nol lampa menen toltırıladı
  even() {
    const P = this.pads ||= new THREE.Group(), n = { PointLight: 0, SpotLight: 0 }; P.clear();
    this.scene.traverse(o => { if (o.type in n) n[o.type]++; }); this.most ||= { ...n, PointLight: this.lite ? 5 : n.PointLight };
    for (const k in n) { this.most[k] = Math.max(this.most[k], n[k]); while (n[k]++ < this.most[k]) P.add(new THREE[k]('#000000', 0)); }
    this.scene.add(P);
  }

  // tayar model bolsa sonı qoyadı, bolmasa ápiwayı geometriya
  piece(it, H) {
    const m = it.h ? mesh3d(it, H) : null; if (m) return m;
    if (it.h && this.late.has(it.k)) { const o = new THREE.Mesh(new THREE.BoxGeometry(it.w || .5, it.h, it.d || .5), this.M.black); o.position.y = it.h / 2; o.visible = false; const q = new THREE.Group(); q.add(o); return q; }
    const g = super.piece(it, H); if (!g.children.length) { const o = new THREE.Mesh(new THREE.BoxGeometry(it.w || .5, it.h || .5, it.d || .5), this.M.fabric); o.position.y = (it.h || .5) / 2; g.add(o); } return g;
  }

  // kesilgen paneller: hár bólektiń hár listi óz naǵısı menen, sızıqlarda profil
  pieces(wg, w, wi, opt) {
    const H = w.H, C = w.cut, holes = C.holes, lines = [], mesh = (P, N, U, m, zi) => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.userData = { wi, zi }; wg.add(o); this.pick.push(o);
    };
    for (const z of C.z) {
      const p = C.cat.get(z.m); if (!p) continue; const slat = p.type === 'slat', T = slat ? .018 : .008, P = [], N = [], U = [], cells = sheets(z, slat);
      const tri = (a, n, uv) => { for (let i = 2; i < a.length; i++) for (const j of [0, i - 1, i]) { P.push(...a[j]); N.push(...n); U.push(...uv[j]); } };
      for (const s of cells) { for (const q of minus(s.P, holes)) tri(q.map(v => [v[0], v[1], T]), [0, 0, 1], q.map(v => { const x = v[0] - s.o[0], y = v[1] - s.o[1]; return [x * s.u[0] + y * s.u[1], x * s.v[0] + y * s.v[1]]; })); if (!slat) for (const e of s.seam) { const a = trim(e, z.P); if (a) lines.push([...a, T]); } }
      z.P.forEach((a, i) => {
        const b = z.P[(i + 1) % z.P.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), out = q => q[0] < 1e-3 || q[0] > w.width - 1e-3 || q[1] < 1e-3 || q[1] > H - 1e-3; if (d < 1e-4) return;
        // shettiń qalıńlıǵı hám profil (diywaldıń óz shetinde kerek emes)
        const rim = [0, 1].some(e => { const lim = e ? H : w.width; return (a[e] < 1e-3 && b[e] < 1e-3) || (a[e] > lim - 1e-3 && b[e] > lim - 1e-3); }); if (rim) return;
        for (const [c, e] of open([a, b], holes)) { const n = [(e[1] - c[1]) / d, (c[0] - e[0]) / d, 0]; tri([[...c, 0], [...e, 0], [...e, T], [...c, T]], n, [[0, 0], [.01, 0], [.01, .01], [0, .01]]); }
        lines.push([a, b, T]);
      });
      mesh(P, N, U, this.mat(p), z.i);
    }
    if (C.corner) lines.push([[w.width - .006, 0], [w.width - .006, C.corner], .012]);
    if (opt.prof === 'none' || !lines.length) return;
    const geos = lines.flatMap(([a, b, T]) => open([a, b], holes).map(([c, e]) => { const x = e[0] - c[0], y = e[1] - c[1]; return new THREE.BoxGeometry(Math.hypot(x, y) + .004, .011, .01).rotateZ(Math.atan2(y, x)).translate((c[0] + e[0]) / 2, (c[1] + e[1]) / 2, T + .004); }));
    if (!geos.length) return; const pm = new THREE.Mesh(THREE.mergeGeometries(geos), this.profMat(opt.prof || 'gold')); geos.forEach(g => g.dispose()); pm.castShadow = pm.receiveShadow = true; wg.add(pm);
  }

  buildWall(wg, w, wi, room, opt, pw) {
    super.buildWall(wg, w, wi, room, opt, pw); if (w.cut) this.pieces(wg, w, wi, opt);
    if (wi !== 0) return;
    const { width: W, H } = w, box = (sx, sy, sz, m, x, y, z, cast = true) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m);
      o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true;
      wg.add(o); return o;
    };
    const led = (x, y, z, i, d) => this.leds.push({ wg, p: new THREE.Vector3(x, y, z), i, d });
    const few = this.lite;

    if (opt.led) {
      // potoloktaǵı jasırın LED: gips qutı artında, jarıq diywal boylap túsedi
      box(W, .09, .1, this.M.ceil, W / 2, H - .045, .25);
      box(W - .04, .012, .012, this.M.led, W / 2, H - .02, .19, false);
      const n = few ? 3 : 5;
      for (let i = 0; i < n; i++) led(W * (i + .5) / n, H - .06, .13, 1.1 * 5 / n * W / 4.88, 2.6);
    }

    if (opt.portal) {
      const p = opt.portal, pw2 = Math.min(p.w * 2, W - .3), x0 = (W - pw2) / 2, y0 = .08, y1 = H - (opt.led ? .2 : .12), h = y1 - y0, D = PORTAL;
      // korob
      box(pw2 - .06, h - .06, D - .02, this.M.black, W / 2, (y0 + y1) / 2, D / 2);
      // betindegi paneller: hár biri óz ornında, súwreti paneldiń ortasınan
      const n = Math.max(1, Math.round(pw2 / p.w)), m = this.mat(p), cw = pw2 / n;
      for (let i = 0; i < n; i++) {
        const geo = new THREE.BoxGeometry(cw - .002, h, .012), uv = geo.attributes.uv, ps = geo.attributes.position;
        for (let j = 0; j < uv.count; j++) uv.setXY(j, ps.getX(j) + cw / 2 + (p.w - cw) / 2, ps.getY(j) + h / 2 + y0);
        const o = new THREE.Mesh(geo, m);
        o.position.set(x0 + cw * (i + .5), (y0 + y1) / 2, D); o.castShadow = o.receiveShadow = true;
        o.userData = { wi, zi: 0 };
        wg.add(o); this.pick.push(o);
      }
      if (opt.prof !== 'none') {
        const pm = this.profMat(opt.prof), t = .012;
        for (let i = 0; i <= n; i++) box(i && i < n ? .006 : t, h + t, i && i < n ? .014 : .03, pm, x0 + cw * i, (y0 + y1) / 2, D + (i && i < n ? .001 : 0));
        for (const y of [y0, y1]) box(pw2 + t, t, .03, pm, W / 2, y, D);
      }
      if (opt.led) {
        for (const s of [-1, 1]) {
          const x = W / 2 + s * (pw2 / 2 - .035);
          box(.012, h - .1, .012, this.M.led, x, (y0 + y1) / 2, .02, false);
          for (const k of few ? [.5] : [.2, .5, .8]) led(W / 2 + s * (pw2 / 2 + .07), y0 + h * k, .06, few ? .7 : .3, 1.7);
        }
      }
    }
  }

  lights(L, W, H, spots) {
    super.lights(L, W, H, spots);
    this.sun.castShadow = true;
    this.M.sky.emissiveIntensity = this.night ? .02 : 2.2;
    this.M.shade.emissiveIntensity = this.night ? 2.2 : .8;
    this.M.led.emissiveIntensity = this.night ? 9 : 6;
    if (!this.night) return;
    this.sun.intensity = 0;
    this.hemi.intensity *= .6; this.top.intensity *= .55;
    this.wfill.clear();
    this.spots.children.forEach(s => { if (s.isSpotLight) s.intensity *= .5; });
  }

  async photo(on) {
    if (this.hold) await this.settleIn();
    // kishi LED hám diywalǵa jabısıp turǵan lampa aq noqatlar beredi: foto waqtında lampalar bólme
    // ishine 35 sm shıǵarıladı (jaqtılıǵı sonsha azayadı), lentanıń ózi tek kórinedi
    const k = this.M.led.emissiveIntensity, old = [];
    this.M.led.emissiveIntensity = 1.2;
    this.ledG.children.forEach((p, i) => {
      const l = this.leds[i], q = l.p.clone();
      old.push(p.position.clone());
      q.z += .35; q.y = Math.min(q.y, this.dims.H - .3);
      p.position.copy(l.wg.localToWorld(q));
    });
    this.ledG.updateMatrixWorld(true); this.pads.removeFromParent(); this.sun.castShadow = this.sun.intensity > 0;
    try {
      const url = await super.photo(on);
      return url && await despeckle(url);
    } finally {
      this.scene.add(this.pads); this.sun.castShadow = true;
      this.M.led.emissiveIntensity = k;
      this.ledG.children.forEach((p, i) => p.position.copy(old[i]));
      this.draw();
    }
  }
}

// kesindi [a, b] dóńes kópmúyesh ishinde
function trim([a, b], P) {
  let s = 0, e = 1, S = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; S += p[0] * q[1] - q[0] * p[1]; });
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], f = v => ((q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0])) * Math.sign(S), x = f(a), y = f(b);
    if (x < -1e-9 && y < -1e-9) return null; if (x * y < 0) { const t = x / (x - y); if (x < 0) s = Math.max(s, t); else e = Math.min(e, t); }
  }
  const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return e - s > 1e-3 ? [at(s), at(e)] : null;
}
// kesindiniń esik-aynaǵa túspegen jerleri
function open([a, b], holes) {
  let r = [[0, 1]]; const d = [b[0] - a[0], b[1] - a[1]];
  for (const o of holes) {
    let s = 0, e = 1; for (const [i, lo, hi] of [[0, o.x, o.x + o.w], [1, o.y, o.y + o.h]]) { if (Math.abs(d[i]) < 1e-9) { if (a[i] <= lo || a[i] >= hi) { s = 1; e = 0; } continue; } const x = (lo - a[i]) / d[i], y = (hi - a[i]) / d[i]; s = Math.max(s, Math.min(x, y)); e = Math.min(e, Math.max(x, y)); }
    if (e > s) r = r.flatMap(([p, q]) => [[p, Math.min(q, s)], [Math.max(p, e), q]].filter(v => v[1] - v[0] > 1e-3));
  }
  const at = t => [a[0] + d[0] * t, a[1] + d[1] * t]; return r.map(([p, q]) => [at(p), at(q)]);
}

// jeke jaqtı noqatlar: qońsılarınan anıq jaqtı bolsa, qońsılardıń ortasha (mediana) reńi qoyıladı
async function despeckle(url) {
  const im = new Image(); im.src = url; await im.decode();
  const w = im.naturalWidth, h = im.naturalHeight, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  for (let pass = 0; pass < 2; pass++) {
    const D = g.getImageData(0, 0, w, h), a = D.data, s = new Uint8ClampedArray(a), n = new Array(24), Y = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) Y[i] = .3 * s[i * 4] + .59 * s[i * 4 + 1] + .11 * s[i * 4 + 2];
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
      const i = y * w + x; let c = 0, up = 0;
      // tez tekseriw: kóp qońsıdan jaqtı emes bolsa — ótemiz
      for (const d of [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1]) if (Y[i] > Y[i + d] + 14) up++;
      if (up < 5) continue;
      for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (u || v) n[c++] = i + v * w + u;
      n.sort((p, q) => Y[p] - Y[q]);
      const m = n[12];
      if (Y[i] > Y[m] + 14 && Y[i] > Y[n[19]]) for (let k = 0; k < 3; k++) a[i * 4 + k] = s[m * 4 + k];
    }
    g.putImageData(D, 0, 0);
  }
  return cv.toDataURL('image/jpeg', .93);
}
