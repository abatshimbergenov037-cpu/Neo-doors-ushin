/* TAYHU 3D — Room3D dvigateliniń ústine: TAYHU materialları, LED jaqtılıq, kóterińki portal, kún/tún */
import * as THREE from '../vendor/three.min.js';
import { Room3D } from './room3d.js';
import { mesh3d } from './items.js';
import { solid, calm } from './panno.js';
import { LEN } from './glsl.js';
import * as Ceil from './ceil.js';

const imgs = new Map();
export const dropImg = src => imgs.delete(src);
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

// the floors of the 360° photos (Poly Haven materials), one tile so many metres: [size, roughness, relief].
// No lacquer layer of its own: the floor then shares its shader with the wall panels — one program less to wait for
const FLOOR3 = { oak: [2, .42, .5], walnut: [2, .42, .5], wenge: [2, .38, .5], grey: [2, .48, .5], white: [2, .48, .5], parket: [1.5, .4, .6], marble: [1.6, .16, .25], graphite: [1.6, .18, .25], beton: [2.4, .7, .35] };
export const floor3d = id => `floors/${id in FLOOR3 ? id : 'oak'}.jpg`;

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

  // pol — 360° fotodaǵı materialdıń ózi (floors/<id>.jpg), hár pol ushın bir material
  floorMat(id) {
    if (!(id in FLOOR3)) id = 'oak';
    const k = 'floor' + id, [size, roughness, relief] = FLOOR3[id], { L, W } = this.dims;
    let m = this.mats.get(k);
    if (!m) {
      const im = imgs.get(floor3d(id))?.img;
      if (!im) return this.M.floor0 ||= new THREE.MeshStandardMaterial({ color: '#b99b78', roughness: .6 });   // súwret kelmedi
      const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.r.capabilities.getMaxAnisotropy(); t.needsUpdate = true;
      m = new THREE.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: relief, roughness });
      this.mats.set(k, m);
    }
    m.map.repeat.set(L / size, W / size);   // bólme ólshemi ózgerse de súwret sol: tek qaytalanıwı ózgeredi
    return m;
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
    m.map = rep(imgs.get(p.img).img, [1 / p.w / (p.span || 1), 1 / p.l], true);
    if (p.rib) { m.normalMap = rep(ribTex(), [1 / p.rib, 1], false); m.normalScale.set(1, 1); }
    else if (p.bump) { m.bumpMap = m.map; m.bumpScale = p.bump; }
    this.mats.set(k, m);
    return m;
  }

  // jılısıp turǵan naǵıstıń jeńil súwreti; tolıǵın keyingi update() qoyadı
  patch(id, p, im, span) {
    const k = 'ty' + id, m = this.mats.get(k) || (this.lm?.k === k ? this.lm.m : null); if (!m) return;
    this.mats.delete(k); this.lm = { k, m }; this.key = null; const t = new THREE.CanvasTexture(im); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / p.w / span, 1 / p.l);
    const old = m.map; if (m.bumpMap === old) m.bumpMap = t; m.map = t; old?.dispose(); this.draw();
  }
  // bóleklepte tek bir bólektiń naǵısı jılısadı: onıń materialı bólek alınadı
  patchZone(wi, zi, p, im, span) {
    for (const o of this.pick) if (o.userData.wi === wi && o.userData.zi === zi && o.material?.map) {
      const own = o.userData.lv; if (!own) { o.material = o.material.clone(); o.userData.lv = true; } const m = o.material, t = new THREE.CanvasTexture(im); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / p.w / span, 1 / p.l);
      if (own) m.map.dispose(); if (m.bumpMap) m.bumpMap = t; m.map = t;
    }
    this.key = null; this.draw();
  }
  // k diywaldaǵı noqat ekranda qay jerde: [0…1, 0…1]
  spot(k, t, z, w, d, e0 = 0) {
    const [x, y] = [[t - w / 2, e0 - d / 2], [w / 2, t - d / 2], [w / 2 - t, d / 2], [-w / 2, d / 2 - t]][k]; this.cam.updateMatrixWorld();
    const v = new THREE.Vector3(x, z, y), e = -v.clone().applyMatrix4(this.cam.matrixWorldInverse).z; v.project(this.cam); return [(v.x + 1) / 2, (1 - v.y) / 2, e];
  }
  glass() { return this.gl0 ||= new THREE.MeshStandardMaterial({ color: '#e6e3dd', metalness: 1, roughness: .03 }); }
  lathMat(p, t) { const L = this.lm0 ||= {}, k = t.toFixed(2), m = L[k] ||= new THREE.MeshStandardMaterial({ roughness: .6 }); { const c = m.color.set(p.c); c.setRGB(...calm([c.r, c.g, c.b])).multiplyScalar(1.35 * t); } return m; }
  // LED tuwra túsetuǵın jerde jaqtı, uzaqlasqan sayın sónedi
  glowMat() {
    if (!this.gm) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 1; for (let x = 0; x < 256; x++) { const v = Math.round(255 * Math.exp(-x / 70) * (1 - x / 256)); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, 1); }
      const t = new THREE.CanvasTexture(c); this.gm = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide }); }
    this.gm.color.set(WARM).multiplyScalar(this.night ? .55 : .8); return this.gm;
  }
  // natyajnoy potolok: polotno reńi, jaqtı sızıqlar, qara trek, spotlar, shetki jaqtı (st — ceil.js → shapes()). Koordinata: x — eni, y → −z
  canvasMat(st) { if (st.white) return null; const m = this.M.canvas ||= new THREE.MeshStandardMaterial({ roughness: .85 }); m.color.set(st.css.canvas); return m; }
  stretch(st, lights) {
    const { L, W, H } = this.dims, g = this.ceil, K = this.stM ||= new Map(), lit = c => { const k = c + this.night; if (!K.has(k)) K.set(k, new THREE.MeshStandardMaterial({ color: '#000000', emissive: c, emissiveIntensity: this.night ? 3.2 : 2.4 })); return K.get(k); };
    const lm = lit(st.css.line), box = (x, z, hx, hz, h, m) => { const o = new THREE.Mesh(this.unit || (this.unitB ||= new THREE.BoxGeometry(1, 1, 1)), m); o.userData.keepGeo = true; o.scale.set(2 * hx, h, 2 * hz); o.position.set(x, H - h / 2, z); g.add(o); return o; };
    const cyl = this.spotG ||= new THREE.CylinderGeometry(.03, .03, .07, 20), disc = this.spotD ||= new THREE.CircleGeometry(.022, 20);
    for (const r of st.R) {
      if (r.t === 3) { const c = new THREE.Mesh(cyl, this.M.black), d = new THREE.Mesh(disc, lm); c.userData.keepGeo = d.userData.keepGeo = true; c.position.set(r.x, H - .035, -r.y); d.rotation.x = Math.PI / 2; d.position.set(r.x, H - .0705, -r.y); g.add(c, d); }
      else if (r.t < 4) box(r.x, -r.y, r.hx, r.hy, r.t === 2 ? .012 : .016, r.t === 2 ? this.M.black : lm);
    }
    for (const [x, y, u, v] of st.C) { const dx = u - x, dy = v - y, o = box((x + u) / 2, -(y + v) / 2, Math.hypot(dx, dy) / 2 + .008, .015, .016, lm); o.rotation.y = Math.atan2(dy, dx); }   // iyilgen sızıqtıń kesindileri
    // lyustra: saqıynalar hám sharlar jaqtı, sımları hám shashkası qara
    const lu = st.lust && Ceil.lustre(st.lust, H, st.lsc, st.ld);
    if (lu) {
      const G = new THREE.Group(), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, z, -y); G.add(o); return o; }; G.position.set(st.lpos[0], H, -st.lpos[1]);
      add(new THREE.CylinderGeometry(lu.cap, lu.cap, .028, 32), this.M.black, 0, 0, -.014);
      for (const [x, y, z, R] of lu.rings) add(new THREE.TorusGeometry(R, lu.tube, 10, 64), lm, x, y, z).rotation.x = Math.PI / 2;
      for (const [x, y, z, r] of lu.balls) add(new THREE.SphereGeometry(r, 20, 14), lm, x, y, z);
      for (const [x, y, z, u, v, w] of lu.wires) { const a = new THREE.Vector3(x, z, -y), b = new THREE.Vector3(u, w, -v), o = add(new THREE.CylinderGeometry(.003, .003, a.distanceTo(b), 6), this.M.black, (x + u) / 2, (y + v) / 2, (z + w) / 2); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()); }
      g.add(G); const p = new THREE.PointLight(st.css.line, this.night ? 2.2 : .9, 7, 2); p.position.set(st.lpos[0], H - lu.drop, -st.lpos[1]); lights.add(p);
    }
    if (st.glow) {
      const gm = lit(st.css.glow), w = .007; box(0, W / 2 - w, L / 2, w, .004, gm); box(0, -W / 2 + w, L / 2, w, .004, gm); box(L / 2 - w, 0, w, W / 2, .004, gm); box(-L / 2 + w, 0, w, W / 2, .004, gm);
      // jaqtınıń diywalǵa hám potolokqa jayılıwı: joqarıda jaqtı, tómen qaray sónedi
      if (!this.haloT) { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 4, 64); this.haloT = new THREE.CanvasTexture(c); }
      const hk = 'h' + st.css.glow + this.night; if (!K.has(hk)) K.set(hk, new THREE.MeshBasicMaterial({ color: st.css.glow, map: this.haloT, transparent: true, opacity: this.night ? .5 : .32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); const hm = K.get(hk);
      const halo = (len, h, pos, rot) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(len, h), hm); o.position.set(...pos); o.rotation.set(...rot); o.userData.halo = true; o.renderOrder = 3; g.add(o); }, e = .006, a = .5, b = .42, q = Math.PI / 2;
      halo(L, a, [0, H - a / 2, -W / 2 + e], [0, 0, 0]); halo(L, a, [0, H - a / 2, W / 2 - e], [0, Math.PI, 0]); halo(W, a, [L / 2 - e, H - a / 2, 0], [0, -q, 0]); halo(W, a, [-L / 2 + e, H - a / 2, 0], [0, q, 0]);
      halo(L, b, [0, H - e, W / 2 - b / 2], [q, 0, 0]); halo(L, b, [0, H - e, -W / 2 + b / 2], [-q, 0, 0]); halo(W, b, [L / 2 - b / 2, H - e, 0], [q, q, 0, 'YXZ']); halo(W, b, [-L / 2 + b / 2, H - e, 0], [q, -q, 0, 'YXZ']);
    }
    // sızıqlardıń bólmege beretuǵın jaqtısı: bir lampa, sayasız
    const n = st.m.line + st.m.track * .5 + st.m.glow * .25; if (n > 0) { const p = new THREE.PointLight(st.css.line, Math.min(4, n * .16) * (this.night ? 1.2 : .5), Math.max(L, W) * 1.5 + 2, 2); p.position.set(0, H - .35, 0); lights.add(p); }
  }
  // potolok: panel yamasa reyka. Potoloktıń uv-ı 0…1 (bólme boylap), sonlıqtan qaytalanıwı bólme ólsheminen; dir — listler eni boylap
  ceilMat(c, P) {
    const p = c.p, base = this.mat(p), k = 'ce' + JSON.stringify([p.id, c.dir, P.L, P.W]), old = this.ceilM; if (old?.k === k && old.base === base) return old.m;
    if (old) { for (const t of old.tex) t.dispose(); old.m.dispose(); }
    const m = base.clone(), tex = [], [across, along] = c.dir ? [P.W, P.L] : [P.L, P.W];
    const put = (key, ru, rv) => { if (!base[key]) return null; const t = base[key].clone(); t.center.set(0, 0); t.rotation = c.dir ? Math.PI / 2 : 0; if (c.dir) t.repeat.set(along * rv, across * ru); else t.repeat.set(across * ru, along * rv); t.needsUpdate = true; tex.push(t); return m[key] = t; };
    put('map', base.map.repeat.x, base.map.repeat.y); if (base.bumpMap) m.bumpMap = m.map;   // diywalda uv — metr: repeat — bir metrdegi qaytalanıw
    if (base.normalMap) put('normalMap', base.normalMap.repeat.x, 0); if (base.aoMap) put('aoMap', base.aoMap.repeat.x, 0);
    this.ceilM = { k, base, m, tex }; return m;
  }
  forget(p) { const k = 'ty' + p.id, m = this.mats.get(k); if (m) { m.map?.dispose(); m.dispose(); this.mats.delete(k); } }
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
    if (opt.stretch && this.ceil) this.stretch(opt.stretch, g);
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

  buildWall(wg, w, wi, room, opt, pw) {
    super.buildWall(wg, w, wi, room, opt, pw);
    const pn = opt.panno?.walls[wi] || [];
    if (wi !== 0 && !pn.length) return;
    const { width: W, H } = w, box = (sx, sy, sz, m, x, y, z, cast = true, to = wg) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m);
      o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true;
      to.add(o); return o;
    };
    const led = (x, y, z, i, d) => this.leds.push({ wg, p: new THREE.Vector3(x, y, z), i, d });
    const few = this.lite;

    if (opt.led && wi === 0) {
      // potoloktaǵı jasırın LED: gips qutı artında, jarıq diywal boylap túsedi
      box(W, .09, .1, this.M.ceil, W / 2, H - .045, .25);
      box(W - .04, .012, .012, this.M.led, W / 2, H - .02, .19, false);
      const n = few ? 3 : 5;
      for (let i = 0; i < n; i++) led(W * (i + .5) / n, H - .06, .13, 1.1 * 5 / n * W / 4.88, 2.6);
    }

    // panno: diywaldıń hár bos aralıǵına óz aldına (x0 — aralıqtıń bası). Haqıyqıy lampalar tek 1-diywalda: qalǵanında jarqıraǵan sızıq hám gradient ǵana
    for (const { g, x0 } of pn) {
      const { mat, rail } = opt.panno, G = new THREE.Group(), W = g.W, lamp = (x, y, z, i, d) => { if (wi === 0) led(x0 + x, y, z, i, d); }, bx = (...a) => box(...a, G);
      G.position.x = x0; wg.add(G);
      for (const s of solid(g, H, LEN.panel)) {
        const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(s.pos, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(s.nor, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(s.uv, 2)); q.setIndex(s.idx);
        const o = new THREE.Mesh(q, s.part === 'belt' ? this.profMat(opt.prof === 'none' ? 'gold' : opt.prof) : s.part === 'gap' ? g.kind ? this.profMat(opt.prof === 'none' ? 'gold' : opt.prof) : this.M.black : s.part === 'glow' ? this.glowMat() : s.part === 'dark' ? this.M.black : s.part === 'mirror' ? this.glass() : s.tone ? this.lathMat(rail, s.tone) : this.mat(mat[s.part]));
        if (s.part === 'glow') { if (!opt.led) continue; o.userData.glow = true; o.renderOrder = 2; } else o.castShadow = o.receiveShadow = true; G.add(o);
      }
      const pm = opt.prof === 'none' ? this.M.black : this.profMat(opt.prof);
      if (g.kind === 'w') {
        const E = g.runs.filter(r => r.wave === 2); if (opt.led) E.forEach((r, i) => { for (const x of [r.x0 + .008, r.x1 - .008]) bx(.01, H - .02, .01, this.M.led, x, H / 2, .02, false); if (i % Math.ceil(E.length / 3) === 0) lamp((r.x0 + r.x1) / 2, H * .5, .5, .35, 2.4); });
      } else if (g.gen) {
        // gen túrleri: múyeshlerde metall profil, listler arasında tigis, hár tekshe túbinde LED sızıq hám jumsaq jarıq
        if (opt.prof !== 'none') for (const c of g.corners) bx(.005, H, .005, pm, c.x, H / 2, c.d - .0015, false);
        for (const c of g.seams) bx(.004, H, .003, pm, c.x, H / 2, c.d, false);
        if (opt.led) { const step = Math.max(1, Math.ceil(g.leds.length / 4)); g.leds.forEach((l, i) => {
          bx(.008, H - .02, .008, this.M.led, l.x + l.s * .006, H / 2, l.z + .005, false);
          const o = new THREE.Mesh(new THREE.PlaneGeometry(l.w, H), this.glowMat()); o.position.set(l.x + l.s * l.w / 2, H / 2, l.z + .004); if (l.s < 0) o.scale.x = -1; o.userData.glow = true; o.renderOrder = 2; G.add(o);
          if (i % step === 0) lamp(l.x + l.s * .1, H * .5, .4, .3, 2.2);
        }); }
      } else if (!g.kind) {
        for (const s of [-1, 1]) bx(.004, H, .014, pm, W / 2 + s * .0085, H / 2, .012, false);
        for (const e of [.13, .86]) for (const x of [g.bw * e, W - g.bw * e]) bx(.004, H, .001, this.M.black, x, H / 2, g.D, false);
        g.runs.forEach((r, i) => { if (r.part === 'mid' && g.runs[i + 1]?.part === 'mid') bx(.004, H, .003, pm, r.x1, H / 2, r.d, false); });
        if (opt.led) for (const s of [0, 1]) {
          const at = x => s ? W - x : x; bx(.01, H - .02, .01, this.M.led, at(g.bw + .008), H / 2, .014, false); if (g.cw) bx(.005, H - .02, .005, this.M.led, at(g.a + .004), H / 2, .016, false);
          // jarıq diywal boylap teń jayıladı: noqat lampalar daq beredi, sonlıqtan jumsaq gradient
          const glow = (w, x, z, ry, i) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, H), this.glowMat()); o.position.set(x, H / 2, z); o.rotation.y = ry; if (s) o.scale.x = -1; o.userData.glow = true; o.renderOrder = 2; G.add(o); return o; };
          glow(g.nw, at(g.bw + g.nw / 2), .013, 0); lamp(at(g.bw + g.nw / 2), H * .5, .45, .35, 2.4);
        }
      }
    }

    if (wi !== 0) return;
    if (opt.portal) {
      const p = opt.portal, pw2 = Math.min(p.w * 2, W - .3), x0 = (W - pw2) / 2, y0 = .08, y1 = H - (opt.led ? .2 : .12), h = y1 - y0, D = PORTAL;
      // korob
      box(pw2 - .06, h - .06, D - .02, this.M.black, W / 2, (y0 + y1) / 2, D / 2);
      // betindegi paneller: hár biri óz ornında, súwreti paneldiń ortasınan
      const n = Math.max(1, Math.round(pw2 / p.w)), m = this.mat(p), cw = pw2 / n;
      for (let i = 0; i < n; i++) {
        const geo = new THREE.BoxGeometry(cw - .002, h, .012), uv = geo.attributes.uv, ps = geo.attributes.position;
        for (let j = 0; j < uv.count; j++) uv.setXY(j, p.span > 1 ? ps.getX(j) + cw * (i + .5) : ps.getX(j) + cw / 2 + (p.w - cw) / 2, ps.getY(j) + h / 2 + y0);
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
    this.M.sheer.emissiveIntensity = this.night ? 0 : .75;
    this.M.shade.emissiveIntensity = this.night ? 2.2 : .8;
    this.M.led.emissiveIntensity = this.night ? 9 : 6;
    // túnde bólmeni tek shıraqlar jaqtırtadı: jıllı reń, fotodaǵıday
    this.hemi.color.set(this.night ? '#ffe4c8' : '#fbfcff'); this.hemi.groundColor.set(this.night ? '#dcc7b0' : '#e9e6e0');
    if (!this.night) return;
    this.sun.intensity = 0;
    this.hemi.intensity *= .6; this.top.intensity *= .55;
    this.wfill.clear();
    this.spots.children.forEach(s => { if (s.isSpotLight) { s.intensity *= .85; s.color.set('#ffd9b0'); } });
    this.r.toneMappingExposure *= 1.2;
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
    const soft = []; this.group.traverse(o => { if (o.userData.glow) { o.visible = false; soft.push(o); } });   // fotoda jarıqtıń ózi esaplanadı
    this.ledG.updateMatrixWorld(true); this.pads.removeFromParent(); this.sun.castShadow = this.sun.intensity > 0;
    try {
      const url = await super.photo(on);
      return url && await despeckle(url);
    } finally {
      soft.forEach(o => { o.visible = true; });
      this.scene.add(this.pads); this.sun.castShadow = true;
      this.M.led.emissiveIntensity = k;
      this.ledG.children.forEach((p, i) => p.position.copy(old[i]));
      this.draw();
    }
  }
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
