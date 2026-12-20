/* Bambuk panel — bólmeniń 3D kórinisi (three.js): diywallar, paneller, profiller, esik/ayna, pol, mebel.
   Bólmeniń ortası — (0, 0, 0). 1-diywal artta (z = -W/2), 2-diywal oń tárepte (x = +L/2),
   3-diywal aldında (z = +W/2), 4-diywal shep tárepte (x = -L/2). Kamera sırtta bolsa, aldındaǵı diywal jasırınadı. */
import * as THREE from '../vendor/three.min.js';
import { productCanvas, texSize, fluteCanvas, fluteAO, floorCanvas, FLOORS } from './tex.js';
import { subtract, EPS } from './calc.js';

export const PROFILE = {
  gold: { c: '#c9a45a', m: 1, r: 0.28 },
  silver: { c: '#d3d6da', m: 1, r: 0.22 },
  black: { c: '#1c1c1e', m: 0.4, r: 0.45 },
  white: { c: '#f2f2f0', m: 0, r: 0.4 }
};

const PT = 0.008, ST = 0.018; // panel / slat thickness in the scene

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

// quads into one BufferGeometry
class Quads {
  constructor() { this.p = []; this.n = []; this.uv = []; this.ix = []; }
  quad(v, n, uv) {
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

function gradientTex(top, bottom) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 128;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Room3D {
  constructor(host, hooks = {}) {
    this.host = host; this.hooks = hooks;
    const R = this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    R.outputColorSpace = THREE.SRGBColorSpace;
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.0;
    R.shadowMap.enabled = true;
    R.shadowMap.type = THREE.PCFShadowMap;
    host.appendChild(R.domElement);
    const S = this.scene = new THREE.Scene();
    S.background = new THREE.Color('#dedad3');
    const pm = new THREE.PMREMGenerator(R);
    S.environment = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    S.environmentIntensity = 0.5;
    this.cam = new THREE.PerspectiveCamera(60, 1, 0.05, 200);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#a89c8b', 1.1);
    this.sun = new THREE.DirectionalLight('#fff4e6', 1.7);
    this.sun.castShadow = true;
    const small = Math.min(screen.width, screen.height) < 700;
    this.sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.lamp = new THREE.PointLight('#ffe3bf', 6, 0, 2);
    S.add(this.hemi, this.sun, this.sun.target, this.lamp);
    this.mats = new Map();
    this.M = {
      paint: new THREE.MeshStandardMaterial({ color: '#efebe4', roughness: 0.92 }),
      ceil: new THREE.MeshStandardMaterial({ color: '#f7f6f3', roughness: 0.95 }),
      light: new THREE.MeshBasicMaterial({ color: '#fffaf0' }),
      door: new THREE.MeshStandardMaterial({ color: '#efe9df', roughness: 0.5 }),
      frame: new THREE.MeshStandardMaterial({ color: '#f4f2ee', roughness: 0.45 }),
      metal: new THREE.MeshStandardMaterial({ color: '#c9a45a', metalness: 1, roughness: 0.3 }),
      glass: new THREE.MeshStandardMaterial({ color: '#cfe2ee', roughness: 0.05, transparent: true, opacity: 0.25 }),
      sky: new THREE.MeshBasicMaterial({ map: gradientTex('#9fc6e6', '#f4f7f6') }),
      sel: new THREE.MeshBasicMaterial({ color: '#ff6a2b' }),
      fabric: new THREE.MeshStandardMaterial({ color: '#9b958c', roughness: 0.95 }),
      fabric2: new THREE.MeshStandardMaterial({ color: '#c8a24c', roughness: 0.9 }),
      linen: new THREE.MeshStandardMaterial({ color: '#f3f1ec', roughness: 0.9 }),
      blanket: new THREE.MeshStandardMaterial({ color: '#6d7c88', roughness: 0.95 }),
      rug: new THREE.MeshStandardMaterial({ color: '#d6cdbf', roughness: 1 }),
      wood: new THREE.MeshStandardMaterial({ color: '#6b4a33', roughness: 0.55 }),
      gloss: new THREE.MeshStandardMaterial({ color: '#f3f2ef', roughness: 0.18 }),
      black: new THREE.MeshStandardMaterial({ color: '#111214', roughness: 0.2, metalness: 0.2 }),
      pot: new THREE.MeshStandardMaterial({ color: '#e6e1d8', roughness: 0.7 }),
      leaf: new THREE.MeshStandardMaterial({ color: '#5a7d4c', roughness: 0.8, flatShading: true }),
      shade: new THREE.MeshStandardMaterial({ color: '#f6eddc', roughness: 0.8, emissive: '#ffd9a0', emissiveIntensity: 0.6 })
    };
    this.unit = new THREE.BoxGeometry(1, 1, 1);
    this.group = null;
    this.walls = [];
    this.pick = [];
    this.sel = -1;
    const C = this.ctl = new THREE.OrbitControls(this.cam, R.domElement);
    C.enableDamping = false;
    C.rotateSpeed = 0.6;
    C.zoomSpeed = 0.8;
    C.maxPolarAngle = Math.PI * 0.62;
    C.addEventListener('change', () => this.draw());
    // a tap (not a drag) on a wall selects it
    let down = null;
    R.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    R.domElement.addEventListener('pointerup', e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      down = null;
      const r = R.domElement.getBoundingClientRect();
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), this.cam);
      const hit = ray.intersectObjects(this.pick, false).find(h => h.object.parent && h.object.parent.visible);
      if (hit && this.hooks.onPick) this.hooks.onPick(hit.object.userData.wi, hit.object.userData.zi, hit.object.parent.worldToLocal(hit.point.clone()).x);
    });
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
  }

  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.r.setSize(w, h);
    this.cam.aspect = w / h;
    this.cam.fov = w / h < 1 ? 72 : 58;
    this.cam.updateProjectionMatrix();
    this.draw();
  }

  draw() {
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => { this.raf = 0; this.render(); });
  }

  render() {
    if (!this.dims) return;
    const c = this.cam.position, { L, W, H } = this.dims;
    if (c.y < 0.15) { c.y = 0.15; }
    const vis = [c.z > -W / 2, c.x < L / 2, c.z < W / 2, c.x > -L / 2];
    this.walls.forEach((w, i) => { w.visible = vis[i]; });
    this.ceil.visible = c.y < H - 0.02;
    this.r.render(this.scene, this.cam);
    if (this.hooks.onLabels) {
      const r = this.r.domElement, v = new THREE.Vector3();
      this.hooks.onLabels(this.walls.map((w, i) => {
        v.set(w.userData.width / 2, 0.25, 0.35).applyMatrix4(w.matrixWorld).project(this.cam);
        return { i, vis: vis[i] && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05, x: (v.x + 1) / 2 * r.clientWidth, y: (1 - v.y) / 2 * r.clientHeight };
      }));
    }
  }

  // material of a product, cached by everything that changes its look
  mat(p) {
    const k = JSON.stringify([p.id, p.tex, p.img ? p.img.length : 0, p.w, p.l, p.type]);
    if (this.mats.has(k)) return this.mats.get(k);
    const t = p.tex || {}, gloss = t.gloss ?? (t.k === 'marble' || t.k === 'onyx' ? 0.85 : t.k === 'wood' ? 0.35 : 0.3);
    const m = new THREE.MeshStandardMaterial({ roughness: 1 - gloss * 0.88, metalness: 0 });
    const [tw, th] = texSize(p);
    if (t.k === 'mirror' && !p.img) {
      m.color.set(t.c && t.c[0] || '#dfe6ea');
      m.metalness = 1; m.roughness = 0.06;
    } else {
      const cv = productCanvas(p, 'full', () => { tx.needsUpdate = true; this.draw(); });
      const tx = new THREE.CanvasTexture(cv);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      tx.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy());
      tx.repeat.set(1 / tw, 1 / th);
      m.map = tx;
    }
    if (p.type === 'slat') {
      const fl = p.flutes || 3;
      const nm = new THREE.CanvasTexture(fluteCanvas(fl)), ao = new THREE.CanvasTexture(fluteAO(fl));
      for (const x of [nm, ao]) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(1 / tw, 1); }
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

  floorMat(id) {
    const k = 'floor' + id + (this.dims ? this.dims.L + 'x' + this.dims.W : '');
    if (this.mats.has(k)) return this.mats.get(k);
    const F = FLOORS[id] || FLOORS['lam-oak'];
    const tx = new THREE.CanvasTexture(floorCanvas(id));
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy());
    tx.repeat.set(this.dims.L / F.size[0], this.dims.W / F.size[1]);
    const m = new THREE.MeshStandardMaterial({ map: tx, roughness: id.startsWith('tile') ? 0.25 : id === 'carpet' ? 1 : 0.5 });
    this.mats.set(k, m);
    return m;
  }

  /* rebuild the room: room — the stored room, lay — its layout from calc.js */
  update(room, lay, opt = {}) {
    const first = !this.dims;
    const L = Math.max(0.5, lay.L || 0.5), W = Math.max(0.5, lay.W || 0.5), H = Math.max(1, lay.H || 1);
    const same = this.dims && this.dims.L === L && this.dims.W === W && this.dims.H === H && this.dims.type === room.type;
    this.dims = { L, W, H, type: room.type };
    if (this.group) {
      this.scene.remove(this.group);
      this.group.traverse(o => { if (o.geometry && o.geometry !== this.unit && !o.userData.keepGeo) o.geometry.dispose(); });
    }
    const g = this.group = new THREE.Group();
    this.scene.add(g);
    this.pick = [];
    this.M.paint.color.set(room.paint || '#efebe4');

    // floor and ceiling
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(L, W), this.floorMat(room.floor || 'lam-oak'));
    fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
    g.add(fl);
    const ce = this.ceil = new THREE.Mesh(new THREE.PlaneGeometry(L, W), this.M.ceil);
    ce.rotation.x = Math.PI / 2; ce.position.y = H;
    const nx = Math.max(1, Math.round(L / 1.6)), nz = Math.max(1, Math.round(W / 1.6)), dl = new THREE.CircleGeometry(0.045, 20);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const d = new THREE.Mesh(dl, this.M.light);
      d.rotation.x = Math.PI / 2;
      d.position.set(-L / 2 + (i + 0.5) * L / nx, H - 0.003, -W / 2 + (j + 0.5) * W / nz);
      g.add(d);
    }
    g.add(ce);

    // walls
    const place = [
      [-L / 2, -W / 2, 0], [L / 2, -W / 2, -Math.PI / 2], [L / 2, W / 2, Math.PI], [-L / 2, W / 2, Math.PI / 2]
    ];
    this.walls = lay.walls.map((w, wi) => {
      const wg = new THREE.Group();
      wg.position.set(place[wi][0], 0, place[wi][1]);
      wg.rotation.y = place[wi][2];
      wg.userData.width = w.width;
      this.buildWall(wg, w, wi, room, opt);
      g.add(wg);
      return wg;
    });

    g.add(this.furniture(room.type, L, W, H));

    // lights follow the room
    this.sun.position.set(L * 0.35, H * 2.4, W * 0.9);
    this.sun.target.position.set(0, 0, -W * 0.1);
    const sc = this.sun.shadow.camera, ext = Math.max(L, W) * 0.85;
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 0.5; sc.far = H * 4 + Math.max(L, W) * 2;
    sc.updateProjectionMatrix();
    this.lamp.position.set(0, H - 0.35, 0);
    this.lamp.intensity = 2.2 * Math.max(L * W, 6) / 6;

    if (first || !same) this.view(this.lastView || 'in', null, true);
    this.draw();
  }

  buildWall(wg, w, wi, room, opt) {
    const { width, H, hc, opens, zones } = w;
    // painted wall with holes, and the reveals (jambs) of each opening
    const q = new Quads();
    for (const [a, b, s, e] of rects(0, width, 0, H, opens)) q.front(a, b, s, e, 0, (x, y) => [x, y]);
    const D = 0.14;
    for (const o of opens) {
      q.quad([[o.x0, o.y0, 0], [o.x0, o.y0, -D], [o.x0, o.y1, -D], [o.x0, o.y1, 0]], [1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      q.quad([[o.x1, o.y0, -D], [o.x1, o.y0, 0], [o.x1, o.y1, 0], [o.x1, o.y1, -D]], [-1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      q.quad([[o.x0, o.y1, 0], [o.x0, o.y1, -D], [o.x1, o.y1, -D], [o.x1, o.y1, 0]], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      if (o.y0 > EPS) q.quad([[o.x0, o.y0, -D], [o.x0, o.y0, 0], [o.x1, o.y0, 0], [o.x1, o.y0, -D]], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    }
    const paint = new THREE.Mesh(q.geo(), this.M.paint);
    paint.receiveShadow = true;
    paint.userData = { wi, zi: -1 };
    wg.add(paint);
    this.pick.push(paint);

    // panel zones
    zones.forEach(z => {
      if (!z.prod || hc <= EPS) return;
      const zq = new Quads(), t = z.prod.type === 'slat' ? ST : PT;
      const holes = opens.map(o => ({ ...o, x0: Math.max(o.x0, z.x0), x1: Math.min(o.x1, z.x1) })).filter(o => o.x1 - o.x0 > EPS);
      for (const [a, b, s, e] of rects(z.x0, z.x1, 0, hc, holes)) zq.front(a, b, s, e, t, (x, y) => [x - z.x0, y]);
      // the panel's own edge along its top, when it stops below the ceiling
      if (hc < H - EPS) zq.quad([[z.x0, hc, t], [z.x1, hc, t], [z.x1, hc, 0], [z.x0, hc, 0]], [0, 1, 0], [[0, 0], [1, 0], [1, 0.01], [0, 0.01]]);
      const m = new THREE.Mesh(zq.geo(), this.mat(z.prod));
      m.receiveShadow = true;
      m.userData = { wi, zi: z.i };
      wg.add(m);
      this.pick.push(m);
    });

    // profiles
    const lines = w.prof;
    if (lines.length) {
      const im = new THREE.InstancedMesh(this.unit, this.profMat(opt.prof || 'gold'), lines.length);
      const o = new THREE.Object3D();
      const zt = zones.some(z => z.prod && z.prod.type === 'slat') ? ST : PT;
      lines.forEach((l, i) => {
        const len = Math.hypot(l.x1 - l.x0, l.y1 - l.y0), vert = Math.abs(l.x1 - l.x0) < 1e-6;
        if (l.corner) { o.position.set(l.x0 - 0.007, (l.y0 + l.y1) / 2, zt + 0.004); o.scale.set(0.016, len, 0.016); }
        else if (vert) { o.position.set(l.x0, (l.y0 + l.y1) / 2, zt + 0.004); o.scale.set(0.011, len, 0.01); }
        else { o.position.set((l.x0 + l.x1) / 2, l.y0, zt + 0.004); o.scale.set(len, 0.011, 0.01); }
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
      im.userData.keepGeo = true;
      wg.add(im);
    }

    // doors and windows
    for (const op of opens) this.opening(wg, op, hc, zones);

    // selection frame
    if (opt.sel === wi) {
      const f = 0.025, z = 0.05;
      for (const [x, y, sx, sy] of [[width / 2, f / 2, width, f], [width / 2, H - f / 2, width, f], [f / 2, H / 2, f, H], [width - f / 2, H / 2, f, H]]) {
        const b = new THREE.Mesh(this.unit, this.M.sel);
        b.position.set(x, y, z); b.scale.set(sx, sy, 0.01);
        b.userData = { keepGeo: true, sel: true };
        wg.add(b);
      }
    }
  }

  opening(wg, o, hc, zones) {
    const w = o.x1 - o.x0, h = o.y1 - o.y0, cx = (o.x0 + o.x1) / 2;
    const box = (sx, sy, sz, x, y, z, m) => { const b = new THREE.Mesh(this.unit, m); b.position.set(x, y, z); b.scale.set(sx, sy, sz); b.userData.keepGeo = true; b.castShadow = true; b.receiveShadow = true; wg.add(b); return b; };
    const t = PT + 0.008, cw = 0.07;
    if (o.t === 'door') {
      box(cw, h + cw, 0.016, o.x0 - cw / 2, (h + cw) / 2, t, this.M.frame);
      box(cw, h + cw, 0.016, o.x1 + cw / 2, (h + cw) / 2, t, this.M.frame);
      box(w + cw * 2, cw, 0.016, cx, h + cw / 2, t, this.M.frame);
      box(w - 0.02, h - 0.01, 0.04, cx, h / 2, -0.05, this.M.door);
      box(0.02, 0.16, 0.03, o.x1 - 0.09, 1.0, -0.02, this.M.metal);
    } else {
      const d = -0.07;
      const s = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.6, h + 1.6), this.M.sky);
      s.position.set(cx, o.y0 + h / 2, -0.6);
      wg.add(s);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.M.glass);
      gl.position.set(cx, o.y0 + h / 2, d);
      wg.add(gl);
      const f = 0.055;
      box(w, f, 0.07, cx, o.y0 + f / 2, d, this.M.frame);
      box(w, f, 0.07, cx, o.y1 - f / 2, d, this.M.frame);
      box(f, h, 0.07, o.x0 + f / 2, o.y0 + h / 2, d, this.M.frame);
      box(f, h, 0.07, o.x1 - f / 2, o.y0 + h / 2, d, this.M.frame);
      if (w > 0.9) box(f, h, 0.07, cx, o.y0 + h / 2, d, this.M.frame);
      box(w + 0.12, 0.03, 0.22, cx, o.y0 - 0.015, -0.03, this.M.frame);
    }
  }

  /* simple furniture, so the client sees the scale of the room */
  furniture(type, L, W, H) {
    const g = new THREE.Group(), M = this.M;
    const rb = (w, h, d, r = 0.03) => new THREE.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
    const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const cyl = (r1, r2, h, n = 32) => new THREE.CylinderGeometry(r1, r2, h, n);
    const back = -W / 2 + 0.03, front = W / 2 - 0.03;
    const plant = (x, z, s = 1) => {
      add(cyl(0.17 * s, 0.13 * s, 0.42 * s), M.pot, x, 0.21 * s, z);
      [[0, 0.75, 0, 0.26], [0.12, 0.95, 0.05, 0.2], [-0.1, 1.05, -0.04, 0.2], [0.03, 1.22, 0.02, 0.16], [-0.12, 0.8, 0.1, 0.18]].forEach(([dx, y, dz, r]) => add(new THREE.IcosahedronGeometry(r * s, 1), M.leaf, x + dx * s, y * s, z + dz * s));
    };
    if (type === 'zal') {
      const cw = Math.min(2.0, L * 0.55);
      add(rb(cw, 0.34, 0.4, 0.012), M.gloss, 0, 0.42, back + 0.22);
      add(rb(Math.min(1.45, L * 0.45), Math.min(0.82, L * 0.26), 0.035, 0.008), M.black, 0, Math.min(1.36, H * 0.5), back + 0.035);
      if (W >= 2.8) {
        const sw = Math.min(2.4, L - 1.0), z = front - 0.48;
        add(rb(sw, 0.36, 0.95, 0.05), M.fabric, 0, 0.26, z);
        const n = sw > 2 ? 3 : 2, cw2 = (sw - 0.4) / n;
        for (let i = 0; i < n; i++) add(rb(cw2 - 0.02, 0.14, 0.72, 0.05), M.fabric, -sw / 2 + 0.2 + cw2 * (i + 0.5), 0.51, z - 0.1);
        add(rb(sw - 0.4, 0.44, 0.22, 0.07), M.fabric, 0, 0.68, z + 0.35);
        add(rb(0.2, 0.62, 0.95, 0.06), M.fabric, -sw / 2 + 0.1, 0.36, z);
        add(rb(0.2, 0.62, 0.95, 0.06), M.fabric, sw / 2 - 0.1, 0.36, z);
        add(rb(0.44, 0.4, 0.13, 0.06), M.fabric2, -sw / 2 + 0.45, 0.72, z + 0.18, 0.15);
        add(rb(0.44, 0.4, 0.13, 0.06), M.fabric2, sw / 2 - 0.45, 0.72, z + 0.18, -0.15);
        const rz = (back + 0.45 + z - 0.5) / 2;
        add(new THREE.BoxGeometry(Math.min(2.8, L - 1.0), 0.012, Math.max(1, Math.min(2.0, z - 0.5 - back - 0.6))), M.rug, 0, 0.006, rz);
        if (W >= 3.4) {
          add(cyl(0.36, 0.36, 0.035, 48), M.wood, 0, 0.4, z - 0.95);
          add(cyl(0.12, 0.16, 0.38, 32), M.black, 0, 0.19, z - 0.95);
        }
      }
      if (L >= 3) plant(L / 2 - 0.4, back + 0.4);
    } else if (type === 'yatoq') {
      const bw = Math.min(1.8, L - 1.3), bl = Math.min(2.05, W - 0.8);
      if (bw > 0.8 && bl > 1.4) {
        add(rb(bw + 0.12, 1.15, 0.1, 0.04), M.fabric, 0, 0.575, back + 0.05);
        add(rb(bw + 0.1, 0.3, bl, 0.03), M.fabric, 0, 0.2, back + 0.1 + bl / 2);
        add(rb(bw, 0.22, bl - 0.08, 0.07), M.linen, 0, 0.45, back + 0.12 + bl / 2);
        add(rb(bw + 0.04, 0.05, bl * 0.5, 0.02), M.blanket, 0, 0.57, back + 0.1 + bl * 0.73);
        for (const s of [-1, 1]) add(rb(bw / 2 - 0.12, 0.15, 0.38, 0.07), M.linen, s * (bw / 4), 0.63, back + 0.35);
        if (L - bw >= 1.4) for (const s of [-1, 1]) {
          const x = s * (bw / 2 + 0.38);
          add(rb(0.5, 0.45, 0.4, 0.015), M.wood, x, 0.225, back + 0.22);
          add(cyl(0.05, 0.07, 0.25), M.black, x, 0.575, back + 0.22);
          add(cyl(0.13, 0.17, 0.2, 32), M.shade, x, 0.78, back + 0.22);
        }
        add(new THREE.BoxGeometry(Math.min(bw + 1.2, L - 0.4), 0.012, Math.min(1.6, W - bl - 0.2) + bl * 0.4), M.rug, 0, 0.006, back + 0.1 + bl * 0.85);
      }
    } else if (type === 'as') {
      const tw = Math.min(1.6, L - 1.6), td = 0.9;
      if (tw > 0.8 && W > 2.4) {
        add(rb(tw, 0.04, td, 0.01), M.wood, 0, 0.75, 0);
        for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new THREE.BoxGeometry(0.05, 0.73, 0.05), M.black, x * (tw / 2 - 0.08), 0.365, z * (td / 2 - 0.08));
        const chair = (x, z, ry) => {
          const c = new THREE.Group();
          const s = new THREE.Mesh(rb(0.44, 0.05, 0.44, 0.02), M.fabric); s.position.y = 0.46;
          const b = new THREE.Mesh(rb(0.44, 0.42, 0.04, 0.02), M.fabric); b.position.set(0, 0.7, 0.2);
          c.add(s, b);
          for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.45, 0.03), M.black); l.position.set(lx * 0.19, 0.225, lz * 0.19); c.add(l); }
          c.traverse(o => { o.castShadow = o.receiveShadow = true; });
          c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
        };
        const n = tw > 1.3 ? 2 : 1;
        for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : (i - 0.5) * tw / 2; chair(x, -td / 2 - 0.3, Math.PI); chair(x, td / 2 + 0.3, 0); }
        add(new THREE.SphereGeometry(0.17, 32, 16), M.shade, 0, H - 0.75, 0);
        add(cyl(0.004, 0.004, 0.6, 6), M.black, 0, H - 0.35, 0);
      }
      if (L >= 2.6) plant(-L / 2 + 0.4, back + 0.4, 0.9);
    } else if (type === 'ofis') {
      const dw = Math.min(1.5, L - 1);
      if (dw > 0.8) {
        add(rb(dw, 0.04, 0.7, 0.01), M.wood, 0, 0.75, back + 0.37);
        for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.04, 0.73, 0.66), M.black, s * (dw / 2 - 0.04), 0.365, back + 0.37);
        add(rb(0.62, 0.36, 0.025, 0.008), M.black, 0, 1.03, back + 0.2);
        add(new THREE.BoxGeometry(0.06, 0.18, 0.06), M.black, 0, 0.84, back + 0.2);
        add(rb(0.5, 0.08, 0.5, 0.03), M.fabric, 0, 0.48, back + 0.98);
        add(rb(0.48, 0.55, 0.06, 0.03), M.fabric, 0, 0.83, back + 1.22);
        add(cyl(0.025, 0.025, 0.42), M.black, 0, 0.23, back + 0.98);
        add(cyl(0.28, 0.28, 0.03, 5), M.black, 0, 0.03, back + 0.98);
      }
      if (L >= 2.6) plant(L / 2 - 0.4, back + 0.4);
    } else if (type === 'koridor') {
      const cw = Math.min(1.2, L * 0.4);
      add(rb(cw, 0.06, 0.32, 0.01), M.wood, 0, 0.82, back + 0.17);
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.03, 0.8, 0.28), M.black, s * (cw / 2 - 0.05), 0.4, back + 0.17);
      if (L >= 2.2) plant(-L / 2 + 0.35, back + 0.35, 0.8);
    }
    return g;
  }

  /* camera presets: 'in' — standing in the room, 'top' — from above, 'wall' — straight at wall wi */
  view(kind, wi, now) {
    const { L, W, H } = this.dims;
    let pos, tgt;
    this.lastView = kind === 'wall' ? 'in' : kind;
    if (kind === 'top') {
      pos = new THREE.Vector3(L * 0.75, H + Math.max(L, W) * 0.95, W * 1.15);
      tgt = new THREE.Vector3(0, H * 0.25, 0);
    } else if (kind === 'wall') {
      const n = [[0, 0, 1], [-1, 0, 0], [0, 0, -1], [1, 0, 0]][wi], c = [[0, -W / 2], [L / 2, 0], [0, W / 2], [-L / 2, 0]][wi];
      const width = wi % 2 ? W : L, vf = THREE.MathUtils.degToRad(this.cam.fov) / 2, hf = Math.atan(Math.tan(vf) * this.cam.aspect);
      const d = Math.max(width / 2 / Math.tan(hf), H / 2 / Math.tan(vf)) * 1.1;
      tgt = new THREE.Vector3(c[0], H / 2, c[1]);
      pos = new THREE.Vector3(c[0] + n[0] * d, H / 2, c[1] + n[2] * d);
    } else {
      // from the front right corner, so the main wall and the left wall are both in view
      pos = new THREE.Vector3(L / 2 - 0.3, Math.min(1.7, H * 0.6), W / 2 - 0.3);
      tgt = new THREE.Vector3(-L * 0.1, H * 0.4, -W * 0.25);
    }
    if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.cam.position.copy(pos); this.ctl.target.copy(tgt); this.ctl.update(); this.draw();
      return;
    }
    const p0 = this.cam.position.clone(), t0 = this.ctl.target.clone(), st = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - st) / 500), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      this.cam.position.lerpVectors(p0, pos, e);
      this.ctl.target.lerpVectors(t0, tgt, e);
      this.ctl.update();
      if (k < 1) requestAnimationFrame(step);
    };
    step();
  }

  // picture of the current view, without the selection frame
  shot() {
    const sel = [];
    this.group.traverse(o => { if (o.userData.sel && o.visible) { o.visible = false; sel.push(o); } });
    this.render();
    const url = this.r.domElement.toDataURL('image/jpeg', 0.92);
    sel.forEach(o => { o.visible = true; });
    this.render();
    return url;
  }
}
