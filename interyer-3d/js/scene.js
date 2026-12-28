/* Интерьер 3D — 3D көринис (three.js): дийўаллар проёмлары менен, тепкишек, панельлер, потолок, жақтылық.
   Жоба (x, y) → дүнья (x, бийиклик, z = y). Еки режим: 'orbit' (сырттан макет) ҳәм 'in' (ишинен 360°). */
import * as THREE from '../vendor/three.min.js';
import { productCanvas, texCanvas, skyCanvas } from './tex.js';
import { botAt, spotGrid, wallLayout } from './calc.js';
import { PROFS } from './data.js';

const E = 1e-4;
const std = (color, rough = 0.9, metal = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });
function ctex(cv, rx = 1, ry = 1, mirror = false) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = mirror ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry); t.anisotropy = 8;
  return t;
}
// тик бет: quads = [{x0, x1, b0, b1, t}] (b — төменги шети еки ушында), +Z ке қарайды; uv метрде
function quadGeom(quads, z = 0) {
  const pos = [], uv = [], nor = [], idx = [];
  quads.forEach(q => {
    const i = pos.length / 3;
    pos.push(q.x0, q.b0, z, q.x1, q.b1, z, q.x1, q.t, z, q.x0, q.t, z);
    uv.push(q.x0, q.b0, q.x1, q.b1, q.x1, q.t, q.x0, q.t);
    nor.push(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1); idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
// [x0, x1] аралығында дийўалдың ашық бетлери: проёмлар алынған, useBot болса тепкишек сызығынан жоқары
function region(W, ops, x0, x1, top, useBot) {
  const xs = [x0, x1];
  ops.forEach(o => [o.x, o.x + o.w].forEach(x => { if (x > x0 + E && x < x1 - E) xs.push(x); }));
  if (useBot && W.bot) W.bot.forEach(k => { if (k[0] > x0 + E && k[0] < x1 - E) xs.push(k[0]); });
  xs.sort((a, b) => a - b);
  const out = [];
  for (let i = 1; i < xs.length; i++) {
    const xa = xs[i - 1], xb = xs[i];
    if (xb - xa < E) continue;
    let b0 = useBot ? botAt(W, xa) : W.z0, b1 = useBot ? botAt(W, xb) : W.z0;
    ops.filter(o => o.x <= xa + E && o.x + o.w >= xb - E).sort((p, q) => p.s - q.s).forEach(o => {
      const lo = Math.max(b0, b1);
      if (o.s > lo + 0.005) { out.push({ x0: xa, x1: xb, b0, b1, t: Math.min(o.s, top) }); b0 = b1 = o.s + o.h; }
      else if (o.s + o.h > Math.min(b0, b1)) { b0 = Math.max(b0, o.s + o.h); b1 = Math.max(b1, o.s + o.h); }
    });
    if (top > Math.max(b0, b1) + 0.005) out.push({ x0: xa, x1: xb, b0, b1, t: top });
  }
  return out;
}
const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
const rbox = (w, h, d, m, x, y, z, r = 0.05) => { const b = new THREE.Mesh(new THREE.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); b.position.set(x, y, z); return b; };
function tube(a, b, r, m) {
  const v = new THREE.Vector3().subVectors(b, a), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 10), m);
  c.position.copy(a).addScaledVector(v, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
  return c;
}

export class Scene3D {
  constructor(host, onPick) {
    this.host = host; this.onPick = onPick; this.mode = 'orbit';
    this.lite = Math.min(innerWidth, innerHeight) < 700 || (navigator.hardwareConcurrency || 4) <= 4;
    const R = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, this.lite ? 1.5 : 2));
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.9;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
    host.appendChild(R.domElement);
    R.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    const S = this.scene = new THREE.Scene();
    this.pm = new THREE.PMREMGenerator(R);
    this.envBase = this.pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    S.environment = this.envBase;
    this.cam = new THREE.PerspectiveCamera(50, 1, 0.05, 120);
    this.orbit = new THREE.OrbitControls(this.cam, R.domElement);
    this.orbit.enableDamping = true; this.orbit.dampingFactor = 0.12; this.orbit.maxPolarAngle = Math.PI * 0.49; this.orbit.minDistance = 2.5; this.orbit.maxDistance = 70;
    this.orbit.addEventListener('change', () => this.inv());
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xb9a98f, 0.6); S.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff0dc, 2.6); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(this.lite ? 1024 : 2048, this.lite ? 1024 : 2048); this.sun.shadow.bias = -0.0005; this.sun.shadow.normalBias = 0.03;
    const sc = this.sun.shadow.camera; sc.left = -11; sc.right = 11; sc.top = 11; sc.bottom = -11; sc.near = 0.5; sc.far = 50;
    S.add(this.sun, this.sun.target);
    this.root = new THREE.Group(); S.add(this.root);
    this.yaw = 0; this.pitch = 0; this.eye = new THREE.Vector3(); this.fov = 78;
    this.ray = new THREE.Raycaster();
    this.bind();
    new ResizeObserver(() => this.size()).observe(host);
    this.size();
    const loop = () => { requestAnimationFrame(loop); this.frame(); };
    loop();
  }
  inv() { this.dirty = true; }
  size() {
    const w = this.host.clientWidth || 600, h = this.host.clientHeight || 400;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.inv();
  }

  /* ---------------- курыў ---------------- */
  build(O, S) {
    const old = this.root;
    this.scene.remove(old);
    old.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { ['map', 'emissiveMap', 'alphaMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); }); });
    if (this.envLocal) { this.envLocal.dispose(); this.envLocal = null; }
    const root = this.root = new THREE.Group(); this.scene.add(root);
    this.O = O; this.S = S;
    const now = S.mode === 'now', night = !!S.night, b = O.bbox;
    this.c0 = new THREE.Vector3((b.x0 + b.x1) / 2, 0, (b.y0 + b.y1) / 2);
    root.position.set(-this.c0.x, 0, -this.c0.z);
    this.walls = []; this.backs = []; this.ceils = new THREE.Group(); this.floors = new THREE.Group(); this.picks = []; this.glossy = [];
    root.add(this.ceils, this.floors);
    const occ = new THREE.Group(); root.add(occ);
    const occMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
    const white = std('#f3f1ec', 0.85), frameW = std('#f6f6f4', 0.45), glass = new THREE.MeshStandardMaterial({ color: '#cfe3f1', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16 });
    const steel = std('#d9dcdf', 0.22, 1), profM = std(PROFS[S.prof][1], 0.28, 1), dark = std('#1c1d21', 0.6);
    const skyT = ctex(skyCanvas()), skyM = new THREE.MeshBasicMaterial({ map: skyT, color: night ? '#141c33' : '#ffffff', toneMapped: false });
    const skyHi = ctex(skyCanvas()); skyHi.repeat.set(0.5, 0.45); skyHi.offset.set(0.2, 0.55);
    const skyMH = new THREE.MeshBasicMaterial({ map: skyHi, color: night ? '#141c33' : '#ffffff', toneMapped: false });
    const emit = (c, k) => new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: c, emissiveIntensity: k, roughness: 0.6 });
    const lampM = emit('#fff1d6', night ? 6 : 3.2), ledM = emit('#ffd9a0', night ? 5 : 2.6);

    /* пол: ақ жылтыр плитка 60×60 */
    const tc = document.createElement('canvas'); tc.width = tc.height = 512;
    { const g = tc.getContext('2d'); g.drawImage(texCanvas({ k: 'marble', c: ['#f0efec', '#c4c5c6', '#dcdcda'], seed: 31, a: 0.6 }, 1.2, 1.2, 512), 0, 0, 512, 512); g.fillStyle = 'rgba(120,120,118,.8)'; for (let i = 0; i < 2; i++) { g.fillRect(i * 256, 0, 2, 512); g.fillRect(0, i * 256, 512, 2); } }
    const floorM = std('#ffffff', 0.16, 0, { map: ctex(tc, 1 / 1.2, 1 / 1.2), envMapIntensity: 1.1 });
    O.zones.forEach(z => {
      const g = new THREE.PlaneGeometry(z.w, z.d); g.rotateX(-Math.PI / 2);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const px = g.attributes.position.getX(i) + (z.x0 + z.x1) / 2, pz = g.attributes.position.getZ(i) + (z.y0 + z.y1) / 2; uv.setXY(i, px, pz); }
      const m = new THREE.Mesh(g, floorM); m.position.set((z.x0 + z.x1) / 2, 0, (z.y0 + z.y1) / 2); m.receiveShadow = true; m.userData.floor = z.id;
      this.floors.add(m);
      const o = new THREE.Mesh(new THREE.PlaneGeometry(z.w, z.d), occMat); o.rotation.x = Math.PI / 2; o.position.set((z.x0 + z.x1) / 2, z.h + 0.02, (z.y0 + z.y1) / 2); o.castShadow = true; occ.add(o);
    });
    const A = O.zones[0], B = O.zones[1], Pz = O.zones[2], C = O.zones[3], st = O.stairs;
    const carpet = std('#ffffff', 1, 0, { map: ctex(texCanvas({ k: 'fabric', c: ['#9a9da3', '#7d8086'], seed: 9 }, 1, 1, 256), 1, 1) });
    const addF = m => { m.receiveShadow = true; root.add(m); return m; };
    addF(box(A.w - 1.2, 0.012, 1.0, carpet, A.x0 + 1.2 + (A.w - 1.2) / 2, 0.006, A.y0 + 2.0));
    addF(box(1.0, 0.012, B.y1 - C.y1 - 0.4, carpet, B.x0 + 1.5, 0.006, (B.y1 + C.y1) / 2));

    /* дийўаллар */
    O.walls.forEach(W => {
      const stt = S.walls[W.id], ops = stt.op || [];
      const g = new THREE.Group(); g.position.set(W.a[0], 0, W.a[1]); g.rotation.y = Math.atan2(-W.d[1], W.d[0]);
      g.userData.W = W; root.add(g); this.walls.push(g);
      const geo = quadGeom(region(W, ops, 0, W.len, W.z1, false));
      const base = new THREE.Mesh(geo, std(W.paint, 0.93)); base.receiveShadow = true; base.userData.wall = W.id; g.add(base); this.picks.push(base);
      const oc = new THREE.Mesh(geo, occMat); oc.castShadow = true; oc.position.copy(g.position); oc.rotation.copy(g.rotation); oc.translateZ(-0.12); occ.add(oc);
      // таңланған дийўал рамкасы
      const fr = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[0.02, W.z0 + 0.02], [W.len - 0.02, W.z0 + 0.02], [W.len - 0.02, W.z1 - 0.02], [0.02, W.z1 - 0.02]].map(p => new THREE.Vector3(p[0], p[1], 0.03))), new THREE.LineBasicMaterial({ color: '#ff6a00' }));
      fr.visible = false; g.add(fr); g.userData.frame = fr;
      ops.forEach(o => this.opening(g, W, o, { frameW, glass, skyM, skyMH, dark, white, steel }));
      if (!now) this.cover(g, W, stt, profM);
    });
    // потолок басқышы (2,92 → 2,50) ҳәм екинши қабат плитасы
    {
      const g = new THREE.Group(); g.position.set(B.x0, 0, O.yE); const W = { a: [B.x0, O.yE], nrm: [0, 1] };
      g.userData.W = W; root.add(g); this.walls.push(g);
      const m = new THREE.Mesh(quadGeom([{ x0: 0, x1: B.w, b0: Pz.h, b1: Pz.h, t: B.h }]), white); m.receiveShadow = true; g.add(m);
    }

    /* тепкишек */
    this.stairs(root, O, white, steel);

    /* потолоклар */
    const lightsAt = [];
    O.zones.forEach(z => {
      const c = S.ceil[z.id], cx = (z.x0 + z.x1) / 2, cz = (z.y0 + z.y1) / 2, G = this.ceils;
      const plane = (w, d, y, m, x = cx, zz = cz) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = Math.PI / 2; p.position.set(x, y, zz); G.add(p); return p; };
      if (!now && c && c.on) {
        const y = z.h - 0.05, fl = c.perim === 'float', gap = fl ? 0.035 : 0;
        const fm = std(c.color, c.film === 'matte' ? 0.95 : c.film === 'satin' ? 0.38 : 0.05, 0, { envMapIntensity: c.film === 'gloss' ? 1 : 0.5 });
        if (c.film === 'gloss') this.glossy.push([fm, z]);
        plane(z.w, z.d, z.h, white); plane(z.w - 2 * gap, z.d - 2 * gap, y, fm);
        if (fl) {
          [[z.w, 0.03, cx, z.y0 + 0.017], [z.w, 0.03, cx, z.y1 - 0.017], [0.03, z.d, z.x0 + 0.017, cz], [0.03, z.d, z.x1 - 0.017, cz]].forEach(([w, d, x, zz]) => plane(w, d, y + 0.002, ledM, x, zz));
          this.wash(G, z, y, night);
        }
        spotGrid(z, c.spots).forEach(([x, zz]) => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), lampM); d.rotation.x = Math.PI / 2; d.position.set(x, y - 0.003, zz); G.add(d); const r = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.062, 20), std('#e9e9e9', 0.3, 0.8)); r.rotation.x = Math.PI / 2; r.position.set(x, y - 0.002, zz); G.add(r); });
        if (c.lustre) this.lustre(root, cx, y, cz, z.h > 3.5, lampM, steel);
        lightsAt.push([cx, y - (c.lustre ? (z.h > 3.5 ? 1.3 : 0.55) : 0.3), cz, z, 1.25]);
      } else if (z.id === 'A' || z.id === 'B') {
        // ҳәзирги: ақ гипс рамка ишинде қоңыр глянец натяжной потолок, орайында дөңгелек шыра
        plane(z.w, z.d, z.h, white);
        const iw = z.w - 0.9, id = z.d - 0.9, gm = std('#3a2420', 0.05, 0, { envMapIntensity: 1 });
        this.glossy.push([gm, z]);
        plane(iw, id, z.h - 0.07, gm);
        [[iw + 0.16, 0.08, cx, cz - id / 2], [iw + 0.16, 0.08, cx, cz + id / 2], [0.08, id, cx - iw / 2, cz], [0.08, id, cx + iw / 2, cz]].forEach(([w, d, x, zz]) => G.add(box(w, 0.09, d, white, x, z.h - 0.045, zz)));
        const n = z.id === 'A' ? 4 : 2;
        for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), lampM); d.rotation.x = Math.PI / 2; d.position.set(z.id === 'A' ? z.x0 + (i + 0.5) * z.w / n : cx + s * (z.w / 2 - 0.22), z.h - 0.004, z.id === 'A' ? cz + s * (z.d / 2 - 0.22) : z.y0 + (i + 0.5) * z.d / n); G.add(d); }
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.36, 0.12, 32), std('#2b1a14', 0.5)); lamp.position.set(cx, z.h - 0.13, cz); G.add(lamp);
        const gl = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), lampM); gl.rotation.x = Math.PI / 2; gl.position.set(cx, z.h - 0.192, cz); G.add(gl);
        lightsAt.push([cx, z.h - 0.5, cz, z, 1]);
      } else {
        plane(z.w, z.d, z.h, white);
        if (z.id === 'C') [[z.w - 0.7, 0.06, cx, cz - z.d / 2 + 0.35], [z.w - 0.7, 0.06, cx, cz + z.d / 2 - 0.35], [0.06, z.d - 0.7, cx - z.w / 2 + 0.35, cz], [0.06, z.d - 0.7, cx + z.w / 2 - 0.35, cz]].forEach(([w, d, x, zz]) => G.add(box(w, 0.04, d, white, x, z.h - 0.02, zz)));
        const d = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 24), lampM); d.position.set(cx, z.h - 0.03, cz); G.add(d);
        lightsAt.push([cx, z.h - 0.4, cz, z, z.id === 'C' ? 1.3 : 0.6]);
      }
    });

    /* мебель */
    this.furniture(root, O, { white, steel, dark });

    /* жақтылық */
    this.hemi.intensity = night ? 0.1 : 0.42;
    this.sun.intensity = night ? 0 : 2.5;
    this.sun.position.set(-4.5, 8, 10.5); this.sun.target.position.set(0.5, 0, 0);
    this.scene.environmentIntensity = night ? 0.12 : 0.36;
    this.scene.background = new THREE.Color(night ? '#0e1016' : '#d9dee4');
    lightsAt.forEach(([x, y, z, zone, k]) => {
      const I = (night ? 10 : 3) * k * Math.max(1, zone.w * zone.d / 12);
      const l = new THREE.PointLight('#ffe9c8', I, 0, 2); l.position.set(x, y, z); root.add(l);
      if (zone.id === 'A') { l.position.x = zone.x0 + zone.w * 0.28; const l2 = l.clone(); l2.position.x = zone.x0 + zone.w * 0.74; root.add(l2); }
    });
    root.updateMatrixWorld(true);
    this.r.shadowMap.needsUpdate = true;
    this.localEnv();
    this.select(this.sel);
    this.inv();
  }

  // глянец потолок ҳәм зеркало ушын: бөлмениң өзинен алынған шағылысыў
  localEnv() {
    try {
      const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(0.1, 60, rt);
      const A = this.O.zones[0];
      cc.position.set(A.x1 - 0.5 - this.c0.x, 1.3, (A.y0 + A.y1) / 2 - this.c0.z);
      this.walls.forEach(g => { g.visible = true; }); this.ceils.visible = true;
      this.r.shadowMap.needsUpdate = true;
      cc.update(this.r, this.scene);
      this.envLocal = this.pm.fromCubemap(rt.texture).texture;
      rt.dispose();
      this.glossy.forEach(([m]) => { m.envMap = this.envLocal; m.needsUpdate = true; });
    } catch (e) { console.warn(e); }
  }

  // «парящий» потолок: дийўалдың жоқарғы бөлегиндеги жумсақ жақты
  wash(G, z, y, night) {
    if (!this.washT) {
      const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0, 'rgba(255,214,150,1)'); gr.addColorStop(0.25, 'rgba(255,214,150,.42)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
      this.washT = new THREE.CanvasTexture(c); this.washT.colorSpace = THREE.SRGBColorSpace;
    }
    const m = new THREE.MeshBasicMaterial({ map: this.washT, transparent: true, opacity: night ? 0.9 : 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const h = 0.75, cx = (z.x0 + z.x1) / 2, cz = (z.y0 + z.y1) / 2;
    [[z.w, cx, z.y0 + 0.02, 0], [z.w, cx, z.y1 - 0.02, Math.PI], [z.d, z.x0 + 0.02, cz, Math.PI / 2], [z.d, z.x1 - 0.02, cz, -Math.PI / 2]].forEach(([w, x, zz, ry]) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y - h / 2, zz); p.rotation.y = ry; p.renderOrder = 5; G.add(p);
    });
  }

  lustre(root, x, y, z, big, lampM, steel) {
    const g = new THREE.Group(); g.position.set(x, y, z); this.ceils.add(g);
    const rings = big ? [[0.55, 1.0], [0.4, 1.35], [0.26, 1.65]] : [[0.38, 0.45]];
    rings.forEach(([r, drop]) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 10, 64), lampM); t.rotation.x = Math.PI / 2; t.position.y = -drop; g.add(t);
      for (let i = 0; i < 3; i++) { const a = i * 2.094 + r; g.add(tube(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * r, -drop, Math.sin(a) * r), 0.003, steel)); }
    });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 20), steel); cup.position.y = -0.015; g.add(cup);
  }

  opening(g, W, o, M) {
    const D = 0.2, cx = o.x + o.w / 2, cy = o.s + o.h / 2, f = 0.05, add = m => { m.receiveShadow = true; g.add(m); return m; };
    if (o.t === 'open') {
      const m = M.dark;
      add(box(o.w, o.h, 0.02, m, cx, cy, -0.4));
      add(box(0.02, o.h, 0.4, m, o.x + 0.01, cy, -0.2)); add(box(0.02, o.h, 0.4, m, o.x + o.w - 0.01, cy, -0.2)); add(box(o.w, 0.02, 0.4, m, cx, o.s + o.h - 0.01, -0.2)); add(box(o.w, 0.02, 0.4, M.white, cx, o.s + 0.01, -0.2));
      const y1 = std('#f2c230', 0.7); add(box(o.w, 0.28, 0.01, y1, cx, o.s + 0.75, -0.388)).rotation.z = 0.5; add(box(o.w, 0.28, 0.01, y1, cx, o.s + 1.5, -0.388)).rotation.z = 0.5;
      return;
    }
    // откос ҳәм рамка
    const fm = M.frameW;
    add(box(f, o.h, D, fm, o.x + f / 2, cy, -D / 2)); add(box(f, o.h, D, fm, o.x + o.w - f / 2, cy, -D / 2)); add(box(o.w, f, D, fm, cx, o.s + o.h - f / 2, -D / 2));
    if (o.s > 0.01) { add(box(o.w, f, D, fm, cx, o.s + f / 2, -D / 2)); add(box(o.w + 0.1, 0.03, 0.12, fm, cx, o.s - 0.01, 0.04)); }
    if (o.t === 'door') {
      const leaf = add(box(o.w - 2 * f, o.h - f, 0.04, std('#efefec', 0.5), cx, o.s + (o.h - f) / 2, -0.07));
      leaf.castShadow = false;
      [[0.62, 0.34], [0.3, 0.2]].forEach(([yc, hh]) => add(box(o.w - 2 * f - 0.24, o.h * hh, 0.012, std('#e4e4e0', 0.5), cx, o.s + o.h * yc, -0.047)));
      add(box(0.02, 0.13, 0.05, M.steel, o.x + o.w - f - 0.09, o.s + 1.02, -0.035));
      return;
    }
    const high = o.s >= 2;
    const back = add(new THREE.Mesh(new THREE.PlaneGeometry(o.w + 2.2, o.h + 1.6), high ? M.skyMH : M.skyM)); back.position.set(cx, cy + (o.s < 0.3 ? 0.5 : 0), -D - 0.55); this.backs.push(back);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(o.w - 2 * f, o.h - 2 * f), M.glass); gl.position.set(cx, cy, -D * 0.55); g.add(gl);
    // импостлар
    const n = o.t === 'glass' ? 4 : Math.max(2, Math.round(o.w / 0.75));
    for (let i = 1; i < n; i++) add(box(0.045, o.h - 2 * f, 0.06, fm, o.x + o.w * i / n, cy, -D * 0.55));
    if (o.h > 1.1) add(box(o.w - 2 * f, 0.045, 0.06, fm, cx, o.s + o.h * (o.t === 'glass' ? 0.8 : 0.7), -D * 0.55));
    if (o.t === 'glass') [0.45, 0.55].forEach(k => add(box(0.025, 0.5, 0.05, M.steel, o.x + o.w * k, o.s + 1.05, -D * 0.55 + 0.05)));
    if (o.g) { // сүўреттеги ағаш жалюзи (тепкишек қасындағы айна)
      if (o.s < 2 && W.id === 'E3') { const bm = std('#7a4e32', 0.7); for (let y = o.s + 0.08; y < o.s + o.h - 0.05; y += 0.085) add(box(o.w - 2 * f, 0.06, 0.012, bm, cx, y, -D * 0.3)); }
    }
  }

  // панель ҳәм рейка
  cover(g, W, st, profM) {
    const R = wallLayout(W, st), ops = st.op || [], top = W.z1;
    R.zones.forEach(z => {
      if (!z.p) return;
      const p = z.p, k = p.tex.k, quads = region(W, ops, z.x0, z.x1, top, true);
      if (!quads.length) return;
      const rough = k === 'marble' || k === 'onyx' ? 0.2 : k === 'solid' ? 1 - (p.tex.gloss ?? 0.3) * 0.85 : k === 'mirror' ? 0.05 : 0.62;
      if (p.type === 'panel') {
        const t = ctex(productCanvas(p, 'full'), 1 / p.w, 1 / p.l, k === 'marble' || k === 'onyx');
        t.offset.set(-z.x0 / p.w, -W.z0 / p.l);
        const m = new THREE.Mesh(quadGeom(quads, 0.008), std('#ffffff', rough, 0, { map: t, envMapIntensity: 0.9 })); m.receiveShadow = true; m.userData.wall = W.id; g.add(m); this.picks.push(m);
      } else {
        // рейка: арқа фон ҳәм көлемли қабырғалар
        const cv = productCanvas({ ...p, type: 'panel' }, 'full'), t = ctex(cv, 0.14, 1 / p.l);
        const back = new THREE.Mesh(quadGeom(quads, 0.004), std('#0d0c0b', 0.9)); back.userData.wall = W.id; g.add(back); this.picks.push(back);
        const rw = 0.026, pitch = 0.04, dep = 0.02, items = [];
        for (let x = z.x0 + pitch / 2; x < z.x1 - rw / 2; x += pitch) region(W, ops, x - rw / 2, x + rw / 2, top, true).forEach(q => { if (q.x1 - q.x0 > rw - 0.004) items.push([x, Math.max(q.b0, q.b1), q.t]); });
        if (items.length) {
          const bg = new THREE.BoxGeometry(rw, 1, dep), uv = bg.attributes.uv;
          const im = new THREE.InstancedMesh(bg, std('#ffffff', rough, 0, { map: t }), items.length), mt = new THREE.Matrix4();
          items.forEach(([x, b, tp], i) => { mt.makeScale(1, tp - b, 1); mt.setPosition(x, (b + tp) / 2, 0.004 + dep / 2); im.setMatrixAt(i, mt); });
          void uv; im.castShadow = true; im.receiveShadow = true; g.add(im);
        }
      }
    });
    const pw = 0.008, pd = 0.006;
    R.vj.concat(R.edge.filter(e => !e.op)).forEach(j => region(W, ops, j.x - pw / 2, j.x + pw / 2, top, true).forEach(q => { const b = Math.max(q.b0, q.b1); if (q.t - b > 0.02) g.add(box(pw, q.t - b, pd, profM, Math.min(Math.max(j.x, pw / 2), W.len - pw / 2), (b + q.t) / 2, 0.008 + pd / 2)); }));
    R.hj.forEach(j => {
      let segs = [[j.x0, j.x1]];
      ops.forEach(o => { if (o.s < j.z && o.s + o.h > j.z) segs = segs.flatMap(([a, b]) => [[a, Math.min(b, o.x)], [Math.max(a, o.x + o.w), b]].filter(([c, d]) => d - c > 0.01)); });
      segs.forEach(([a, b]) => g.add(box(b - a, pw, pd, profM, (a + b) / 2, j.z, 0.008 + pd / 2)));
    });
  }

  stairs(root, O, white, steel) {
    const st = O.stairs, n = 7, X2 = O.X2, rise = st.h1 / (n + 1), tr = st.run1 / n, G = new THREE.Group(); root.add(G);
    const wood = std('#ffffff', 0.5, 0, { map: ctex(texCanvas({ k: 'wood', c: ['#c9ad8a', '#9a7a58'], seed: 23 }, 1.2, 1.2, 256), 1, 1) });
    const add = m => { m.castShadow = true; m.receiveShadow = true; G.add(m); return m; };
    const xc = st.x0 + st.w / 2;
    for (let i = 0; i < n; i++) {
      const h = (i + 1) * rise, zc = st.y0 - (i + 0.5) * tr;
      add(box(st.w, h, tr, white, xc, h / 2, zc)); add(box(st.w, 0.03, tr + 0.02, wood, xc, h + 0.015, zc + 0.01));
    }
    add(box(st.w, st.h1, st.w, white, xc, st.h1 / 2, O.yN + st.w / 2)); add(box(st.w, 0.03, st.w, wood, xc, st.h1 + 0.015, O.yN + st.w / 2));
    const run2 = st.x0 - st.xTop, tr2 = run2 / n, rise2 = (st.h2 - st.h1) / (n + 1), zc2 = O.yN + st.w / 2;
    for (let j = 0; j < n; j++) {
      const h = st.h1 + (j + 1) * rise2, x = st.x0 - (j + 0.5) * tr2;
      add(box(tr2, 0.24, st.w, white, x, h - 0.12, zc2)); add(box(tr2 + 0.02, 0.03, st.w, wood, x - 0.01, h + 0.015, zc2));
    }
    // перила (нержавейка)
    const V = (x, y, z) => new THREE.Vector3(x, y, z), rail = (a, b, posts = 3) => {
      for (const k of [0.9, 0.68, 0.46, 0.24]) add(tube(V(a.x, a.y + k, a.z), V(b.x, b.y + k, b.z), k === 0.9 ? 0.022 : 0.009, steel));
      for (let i = 0; i <= posts; i++) { const p = a.clone().lerp(b, i / posts); add(tube(p, V(p.x, p.y + 0.9, p.z), 0.018, steel)); }
    };
    const xr = st.x0 + 0.04, zr = O.yN + st.w - 0.04;
    rail(V(xr, 0, st.y0 + 0.05), V(xr, st.h1, st.y0 - st.run1), 3);
    rail(V(xr, st.h1, st.y0 - st.run1), V(xr, st.h1, zr), 1);
    rail(V(xr, st.h1, zr), V(st.xTop + 0.1, st.h2, zr), 3);
  }

  furniture(root, O, M) {
    const A = O.zones[0], B = O.zones[1], st = O.stairs, G = new THREE.Group(); root.add(G);
    const add = m => { m.castShadow = true; m.receiveShadow = true; G.add(m); return m; };
    const leather = std('#17181b', 0.42), wood = std('#5a3a26', 0.6), lightWood = std('#d8c3a0', 0.7);
    const sofa = (x, z, w, rot) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; G.add(g);
      const a = m => { m.castShadow = true; m.receiveShadow = true; g.add(m); };
      a(rbox(w, 0.34, 0.8, leather, 0, 0.25, 0, 0.06)); a(rbox(w, 0.5, 0.2, leather, 0, 0.62, -0.3, 0.07));
      a(rbox(0.16, 0.5, 0.8, leather, -w / 2 + 0.08, 0.36, 0, 0.06)); a(rbox(0.16, 0.5, 0.8, leather, w / 2 - 0.08, 0.36, 0, 0.06));
      const nn = Math.max(2, Math.round(w / 0.7)); for (let i = 0; i < nn; i++) a(rbox((w - 0.36) / nn - 0.02, 0.12, 0.56, leather, -w / 2 + 0.18 + (i + 0.5) * (w - 0.36) / nn, 0.47, 0.08, 0.05));
    };
    const plant = (x, z) => {
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 16), std('#5b3a28', 0.8))).position.set(x, 0.15, z);
      add(tube(new THREE.Vector3(x, 0.3, z), new THREE.Vector3(x, 1.15, z), 0.02, std('#4a3524', 0.9)));
      const leaf = std('#2f6b33', 0.75);
      [[0, 1.3, 0, 0.3], [0.18, 1.1, 0.1, 0.22], [-0.15, 1.15, -0.12, 0.24], [0.05, 1.5, -0.08, 0.2], [-0.1, 0.95, 0.15, 0.18]].forEach(([dx, y, dz, r]) => { const s = add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leaf)); s.position.set(x + dx, y, z + dz); s.scale.y = 1.25; });
    };
    // бар: текше ҳәм стойка
    const sc = document.createElement('canvas'); sc.width = 512; sc.height = 512;
    { const g = sc.getContext('2d'); g.fillStyle = '#1a1512'; g.fillRect(0, 0, 512, 512); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const cols = ['#c0392b', '#f1c40f', '#ecf0f1', '#2980b9', '#27ae60', '#111', '#e67e22', '#8e44ad'];
      for (let r = 0; r < 4; r++) { g.fillStyle = '#e8e2d6'; g.fillRect(0, 118 + r * 128, 512, 8); for (let x = 8; x < 500;) { const w = 18 + rnd() * 26, h = 50 + rnd() * 50; g.fillStyle = cols[(rnd() * cols.length) | 0]; g.fillRect(x, 118 + r * 128 - h, w, h); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + 3, 118 + r * 128 - h * 0.6, w - 6, h * 0.25); x += w + 5 + rnd() * 10; } } }
    const shelf = add(box(0.32, 2.0, A.d - 0.7, [std('#231b16', 0.7), std('#231b16', 0.7), std('#231b16', 0.7), std('#231b16', 0.7), std('#231b16', 0.7), std('#231b16', 0.7)], A.x0 + 0.17, 1.0, (A.y0 + A.y1) / 2));
    shelf.material[0] = std('#ffffff', 0.6, 0, { map: ctex(sc) });
    add(box(0.5, 1.05, A.d - 1.2, std('#151515', 0.5), A.x0 + 1.15, 0.525, (A.y0 + A.y1) / 2)); add(box(0.6, 0.04, A.d - 1.1, std('#efefec', 0.3), A.x0 + 1.15, 1.07, (A.y0 + A.y1) / 2));
    sofa(A.x0 + 2.5, A.y0 + 1.05, 1.5, 0);
    // аяқ кийим текшеси (көше дийўалы қасында)
    for (let i = 0; i < 3; i++) add(box(2.2, 0.03, 0.36, lightWood, A.x0 + 3.15, 0.2 + i * 0.3, A.y1 - 0.22));
    for (const x of [-1.1, 0, 1.1]) add(box(0.03, 0.82, 0.36, lightWood, A.x0 + 3.15 + x, 0.41, A.y1 - 0.22));
    // кириў: айна астында диван, гүл
    sofa(B.x1 - 0.48, 0.15, 2.0, -Math.PI / 2);
    plant(B.x1 - 0.4, -1.45);
    // зеркало (I1 дийўалында): қоңыр рамка ҳәм жазыў
    const sg = document.createElement('canvas'); sg.width = 1024; sg.height = 150;
    { const g = sg.getContext('2d'); g.fillStyle = '#4a2d1e'; g.fillRect(0, 0, 1024, 150); g.fillStyle = '#fff'; g.font = 'bold 84px Arial Narrow, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NUKUS ALPHA SPORT', 512, 80); }
    const mg = new THREE.Group(); mg.position.set(B.x0 + 0.015, 0, -1.25); mg.rotation.y = Math.PI / 2; G.add(mg);
    const mm = std('#dfe6ea', 0.03, 1, { envMapIntensity: 1.2 }); this.glossy.push([mm, B]);
    mg.add(box(2.2, 2.35, 0.03, wood, 0, 1.3, 0)); mg.add(box(2.0, 1.85, 0.012, mm, 0, 1.12, 0.014));
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.31), new THREE.MeshStandardMaterial({ map: ctex(sg), roughness: 0.6 })); sign.position.set(0, 2.28, 0.017); mg.add(sign);
    // тепкишек астындағы ас үй
    const kx0 = st.xTop + 0.08, kw = st.x0 - st.xTop - 0.2;
    add(box(kw, 0.85, 0.55, std('#18181a', 0.45), kx0 + kw / 2, 0.425, O.yN + 0.3)); add(box(kw + 0.02, 0.04, 0.6, std('#efefec', 0.35), kx0 + kw / 2, 0.87, O.yN + 0.31));
    add(box(0.85, 0.42, 0.32, std('#f0f0ee', 0.4), kx0 + 0.45, 1.6, O.yN + 0.18));
  }

  /* ---------------- көринис ---------------- */
  setMode(mode) {
    this.mode = mode; this.orbit.enabled = mode === 'orbit';
    if (mode === 'orbit') { const k = Math.max(1, 1.05 / this.cam.aspect); this.cam.fov = 45; this.cam.position.set(9.5 * k, 10.5 * k, 13 * k); this.orbit.target.set(0, 1.2, 0); this.orbit.update(); }
    else { this.cam.fov = this.fov; this.goZone('B', true); }
    this.cam.updateProjectionMatrix(); this.select(this.sel); this.inv();
  }
  goZone(id, snap) {
    const z = this.O.zones.find(q => q.id === id) || this.O.zones[0];
    const p = new THREE.Vector3((z.x0 + z.x1) / 2 - this.c0.x, 1.5, (z.y0 + z.y1) / 2 - this.c0.z);
    if (id === 'C') { p.x -= 0.6; p.z += 1.1; this.yaw = 0.45; this.pitch = 0.3; } else if (id === 'A') { this.yaw = -Math.PI / 2; this.pitch = 0; p.x += 1.6; } else if (id === 'B') { this.yaw = 0; this.pitch = 0; p.z += 1.2; } else { this.yaw = 0; this.pitch = 0.1; }
    this.moveTo(p, snap);
  }
  moveTo(p, snap) { this.dest = p; if (snap) { this.eye.copy(p); this.dest = null; } this.inv(); }
  lookWall(id) {
    const g = this.walls.find(w => w.userData.W.id === id); if (!g) return;
    const W = g.userData.W, mx = (W.a[0] + W.b[0]) / 2 - this.c0.x, mz = (W.a[1] + W.b[1]) / 2 - this.c0.z, my = (W.z0 + W.z1) / 2;
    if (this.mode === 'orbit') {
      const d = Math.max(7, W.len * 1.3) * Math.max(1, 1.1 / this.cam.aspect);
      this.cam.position.set(mx + W.nrm[0] * d, my + d * 0.55, mz + W.nrm[1] * d); this.orbit.target.set(mx, my * 0.8, mz); this.orbit.update();
    } else {
      const z = this.O.zones.find(q => q.id === W.zone), dist = Math.min(2.6, (W.nrm[0] ? z.w : z.d) - 0.5);
      const p = new THREE.Vector3(mx + W.nrm[0] * dist, 1.5, mz + W.nrm[1] * dist);
      this.yaw = Math.atan2(-W.nrm[0], W.nrm[1]) + Math.PI; this.yaw = Math.atan2(mx - p.x, -(mz - p.z)); this.pitch = Math.atan2(my - 1.5, dist) * 0.8;
      this.moveTo(p);
    }
    this.inv();
  }
  select(id) {
    this.sel = id;
    (this.walls || []).forEach(g => { if (g.userData.frame) g.userData.frame.visible = this.mode === 'orbit' && g.userData.W.id === id; });
    this.inv();
  }
  lookUp() { this.pitch = 1.2; this.inv(); }

  bind() {
    const el = this.r.domElement; let down = null, pts = new Map(), pinch = 0;
    el.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); down = { x: e.clientX, y: e.clientY, moved: 0, yaw: this.yaw, pitch: this.pitch }; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } try { el.setPointerCapture(e.pointerId); } catch (x) { /* */ } });
    el.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (!down) return;
      down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
      if (this.mode !== 'in') return;
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { this.fov = Math.max(35, Math.min(100, this.fov * pinch / d)); this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); } pinch = d; this.inv(); return; }
      const k = this.fov / 78 * 0.0052;
      this.yaw = down.yaw - (e.clientX - down.x) * k; this.pitch = Math.max(-1.45, Math.min(1.45, down.pitch + (e.clientY - down.y) * k)); this.inv();
    });
    const up = e => {
      pts.delete(e.pointerId); pinch = 0;
      if (down && down.moved < 6 && e.type === 'pointerup') this.click(e);
      if (!pts.size) down = null;
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { if (this.mode !== 'in') return; e.preventDefault(); this.fov = Math.max(35, Math.min(100, this.fov + e.deltaY * 0.03)); this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); this.inv(); }, { passive: false });
  }
  click(e) {
    const r = this.r.domElement.getBoundingClientRect(), v = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(v, this.cam);
    const hits = this.ray.intersectObjects([...this.picks.filter(m => m.parent.visible), ...this.floors.children], false);
    if (!hits.length) return;
    const h = hits[0];
    if (h.object.userData.floor) {
      if (this.mode !== 'in') return;
      const O = this.O, x = h.point.x + this.c0.x, z = h.point.z + this.c0.z, zone = O.zones.find(q => x >= q.x0 && x <= q.x1 && z >= q.y0 && z <= q.y1);
      if (!zone) return;
      const m = 0.45, p = new THREE.Vector3(Math.max(zone.x0 + m, Math.min(zone.x1 - m, x)) - this.c0.x, 1.5, Math.max(zone.y0 + m, Math.min(zone.y1 - m, z)) - this.c0.z);
      this.moveTo(p);
    } else if (h.object.userData.wall && this.onPick) this.onPick(h.object.userData.wall);
  }

  frame() {
    if (this.mode === 'orbit') this.orbit.update();
    if (this.dest) { this.eye.lerp(this.dest, 0.16); if (this.eye.distanceTo(this.dest) < 0.01) { this.eye.copy(this.dest); this.dest = null; } this.dirty = true; }
    if (!this.dirty || this.busy || !this.O) return;
    this.dirty = false;
    this.draw();
  }
  draw() {
    const cam = this.cam;
    if (this.mode === 'in') {
      cam.position.copy(this.eye);
      const cp = Math.cos(this.pitch); cam.lookAt(this.eye.x + Math.sin(this.yaw) * cp, this.eye.y + Math.sin(this.pitch), this.eye.z - Math.cos(this.yaw) * cp);
      this.walls.forEach(g => { g.visible = true; }); this.ceils.visible = true; this.backs.forEach(m => { m.visible = true; });
    } else {
      this.backs.forEach(m => { m.visible = false; });
      const px = cam.position.x + this.c0.x, pz = cam.position.z + this.c0.z;
      this.walls.forEach(g => { const W = g.userData.W; g.visible = (px - W.a[0]) * W.nrm[0] + (pz - W.a[1]) * W.nrm[1] > 0.05; });
      this.ceils.visible = false;
    }
    this.r.render(this.scene, cam);
  }

  // экрандағы көринис сүўрети (JPEG)
  shot(width = 2400) {
    const R = this.r, pr = R.getPixelRatio(), w = this.host.clientWidth, k = Math.max(1, Math.min(3, width / w));
    R.setPixelRatio(k); this.size(); this.draw();
    const url = R.domElement.toDataURL('image/jpeg', 0.93);
    R.setPixelRatio(pr); this.size(); this.draw();
    return url;
  }

  // 360° панорама: ҳәзирги ноқаттан барлық тәрепке, эквидистант проекция (W × W/2)
  async pano(W = 4096) {
    const R = this.r;
    this.busy = true;
    try {
      const maxT = R.capabilities.maxTextureSize; W = Math.min(W, maxT, this.lite ? 4096 : 6144);
      const rt = new THREE.WebGLCubeRenderTarget(Math.min(2048, W / 2), { type: THREE.HalfFloatType, generateMipmaps: false }), cc = new THREE.CubeCamera(0.05, 80, rt);
      cc.position.copy(this.mode === 'in' ? this.eye : new THREE.Vector3(0, 1.5, 0));
      this.walls.forEach(g => { g.visible = true; }); this.ceils.visible = true;
      cc.update(R, this.scene);
      // экрандағыдай көринис ушын ACES тонмаппинг ҳәм sRGB шейдердиң өзинде
      const q = new THREE.FullScreenQuad(new THREE.ShaderMaterial({
        uniforms: { map: { value: rt.texture }, yaw: { value: this.mode === 'in' ? this.yaw : 0 }, ex: { value: R.toneMappingExposure / 0.6 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader: `uniform samplerCube map; uniform float yaw, ex; varying vec2 vUv;
          vec3 fit(vec3 v){ vec3 a = v * (v + .0245786) - .000090537; vec3 b = v * (.983729 * v + .4329510) + .238081; return a / b; }
          void main(){ float lon = (vUv.x - .5) * 6.28318530718 + yaw, lat = (vUv.y - .5) * 3.14159265359;
            vec3 d = vec3(sin(lon) * cos(lat), sin(lat), -cos(lon) * cos(lat));
            vec3 c = textureCube(map, d).rgb * ex;
            c = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * c;
            c = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * fit(c);
            c = clamp(c, 0., 1.);
            gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.);
          }`,
        toneMapped: false
      }));
      const out = new THREE.WebGLRenderTarget(W, W / 2);
      const keep = R.getRenderTarget();
      R.setRenderTarget(out); q.render(R);
      const buf = new Uint8Array(W * W / 2 * 4); R.readRenderTargetPixels(out, 0, 0, W, W / 2, buf);
      R.setRenderTarget(keep); rt.dispose(); out.dispose(); q.dispose();
      const cv = document.createElement('canvas'); cv.width = W; cv.height = W / 2;
      const g = cv.getContext('2d'), img = g.createImageData(W, W / 2), row = W * 4;
      for (let y = 0; y < W / 2; y++) img.data.set(buf.subarray((W / 2 - 1 - y) * row, (W / 2 - y) * row), y * row);
      g.putImageData(img, 0, 0);
      return cv;
    } finally { this.busy = false; this.inv(); }
  }
}
