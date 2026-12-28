/* Интерьер 3D — 3D көринис (three.js): дийўаллар проёмлары менен, тепкишек, панельлер, потолок, жақтылық.
   Жоба (x, y) → дүнья (x, бийиклик, z = y). Еки режим: 'orbit' (сырттан макет) ҳәм 'in' (ишинен 360°). */
import * as THREE from '../vendor/three.min.js';
import { productCanvas, texCanvas, texSize } from './tex.js';
import { botAt, spotGrid, wallLayout } from './calc.js';
import { model, ready, foto, fotoReady } from './mebel.js';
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
    const ux = q.ux || 0;                                  // ҳәр лист сүўрети өз шетинен басланады
    uv.push(q.x0 - ux, q.b0, q.x1 - ux, q.b1, q.x1 - ux, q.t, q.x0 - ux, q.t);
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
// region, бирақ бийиклиги бойынша [y0, y1] менен шекленген (дийўал бөлеклерге бөлингенде)
function cellQuads(W, ops, x0, x1, y0, y1) {
  const out = [];
  region(W, ops, x0, x1, W.z1, true).forEach(q => {
    const t = Math.min(q.t, y1);
    if (t - y0 < 0.004) return;
    const xs = [q.x0, q.x1], bot = x => q.b0 + (q.b1 - q.b0) * (x - q.x0) / (q.x1 - q.x0);
    [y0, t].forEach(y => { const d0 = q.b0 - y, d1 = q.b1 - y; if (d0 * d1 < -1e-9) xs.push(q.x0 + (q.x1 - q.x0) * d0 / (d0 - d1)); });
    xs.sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) {
      const a = xs[i - 1], b = xs[i];
      if (b - a < 1e-5) continue;
      const b0 = Math.min(t, Math.max(y0, bot(a))), b1 = Math.min(t, Math.max(y0, bot(b)));
      if (t - Math.min(b0, b1) > 0.004) out.push({ x0: a, x1: b, b0, b1, t });
    }
  });
  return out;
}
/* Бөлиў сызықлары (развёрткадағыдай): кесиндилер [x0, y0, x1, y1] — дийўал бетинде жатқан жиңишке жолақлар, бир геометрияда */
function lineGeom(segs, lw, z) {
  const pos = [], idx = [];
  segs.forEach(([x0, y0, x1, y1]) => {
    const L = Math.hypot(x1 - x0, y1 - y0);
    if (L < 0.004) return;
    const dx = (x1 - x0) / L, dy = (y1 - y0) / L, nx = -dy * lw / 2, ny = dx * lw / 2, ex = dx * lw / 2, ey = dy * lw / 2, i = pos.length / 3;
    pos.push(x0 - ex + nx, y0 - ey + ny, z, x0 - ex - nx, y0 - ey - ny, z, x1 + ex - nx, y1 + ey - ny, z, x1 + ex + nx, y1 + ey + ny, z);
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}
// листтиң номери ҳәм ени жазылған белги (развёрткадағы дөңгелек ҳәм өлшем)
const LABELS = new Map();
function labelTex(n, text) {
  const key = n + '|' + text;
  if (LABELS.has(key)) return LABELS.get(key);
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 112;
  const c = cv.getContext('2d');
  c.fillStyle = 'rgba(255,255,255,.95)'; c.strokeStyle = '#111'; c.lineWidth = 5;
  c.beginPath(); c.roundRect(4, 4, 312, 104, 52); c.fill(); c.stroke();
  let x = 160;
  if (n) { c.beginPath(); c.arc(58, 56, 38, 0, 6.3); c.fillStyle = '#111'; c.fill(); c.fillStyle = '#fff'; c.font = '700 46px Segoe UI, Roboto, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 58, 59); x = 200; }
  c.fillStyle = '#111'; c.font = '700 52px Segoe UI, Roboto, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, 60);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  LABELS.set(key, t);
  return t;
}
const LINE_M = new THREE.MeshBasicMaterial({ color: '#0b0b0c', toneMapped: false });
const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
const rbox = (w, h, d, m, x, y, z, r = 0.05) => { const b = new THREE.Mesh(new THREE.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); b.position.set(x, y, z); return b; };
function tube(a, b, r, m) {
  const v = new THREE.Vector3().subVectors(b, a), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 10), m);
  c.position.copy(a).addScaledVector(v, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
  return c;
}

// айна сыртындағы көринис: аспан, алыстағы жайлар, тереклер, жол — жумсартылған (фокустан тыс)
function outsideCanvas(night) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  let sd = 4711; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const sky = g.createLinearGradient(0, 0, 0, H * 0.6);
  if (night) { sky.addColorStop(0, '#050814'); sky.addColorStop(1, '#1c2646'); } else { sky.addColorStop(0, '#6ea6e2'); sky.addColorStop(0.7, '#c4dcf2'); sky.addColorStop(1, '#eef4f8'); }
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (!night) for (let i = 0; i < 9; i++) { const x = rnd() * W, y = 30 + rnd() * 170, r = 60 + rnd() * 90, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.save(); g.translate(x, y); g.scale(1.9, 0.55); g.translate(-x, -y); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
  const hz = H * 0.6;
  for (let x = -20; x < W;) { const w = 50 + rnd() * 90, h = 50 + rnd() * 110; g.fillStyle = night ? '#141a2c' : ['#d6d2c8', '#c9c4ba', '#dcd3c2', '#bfc5cb'][(rnd() * 4) | 0]; g.fillRect(x, hz - h, w, h + 4);
    for (let wy = hz - h + 10; wy < hz - 8; wy += 16) for (let wx = x + 7; wx < x + w - 9; wx += 14) { g.fillStyle = night ? (rnd() < 0.3 ? '#ffd98a' : '#1d2438') : 'rgba(90,110,130,.55)'; g.fillRect(wx, wy, 7, 9); }
    x += w + rnd() * 26; }
  for (let i = 0; i < 46; i++) { const x = rnd() * W, y = hz - 4 - rnd() * 42, r = 20 + rnd() * 30; g.fillStyle = night ? '#0b1410' : `hsl(${95 + rnd() * 30},${32 + rnd() * 18}%,${24 + rnd() * 16}%)`; g.beginPath(); g.ellipse(x, y, r, r * 0.9, 0, 0, 7); g.fill(); }
  const gr = g.createLinearGradient(0, hz, 0, H); if (night) { gr.addColorStop(0, '#0d0f14'); gr.addColorStop(1, '#191b22'); } else { gr.addColorStop(0, '#a9a69c'); gr.addColorStop(0.25, '#bdb9ae'); gr.addColorStop(1, '#cfcbc0'); }
  g.fillStyle = gr; g.fillRect(0, hz, W, H - hz);
  if (night) for (let i = 0; i < 6; i++) { const x = 60 + i * 180 + rnd() * 40, y = hz - 26, rg = g.createRadialGradient(x, y, 0, x, y, 46); rg.addColorStop(0, 'rgba(255,214,140,.95)'); rg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = rg; g.fillRect(x - 46, y - 46, 92, 92); }
  const sm = document.createElement('canvas'); sm.width = W / 6; sm.height = H / 6; const sg = sm.getContext('2d');
  for (let i = 0; i < 2; i++) { sg.drawImage(c, 0, 0, sm.width, sm.height); g.imageSmoothingQuality = 'high'; g.drawImage(sm, 0, 0, W, H); }
  return c;
}

/* Тегис беттеги ҳақыйқый шағылысыў (пол, зеркало): сахна шағылысқан камерадан бөлек сүўретке түсириледи */
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _rot = new THREE.Matrix4(), _q = new THREE.Vector4(), _q2 = new THREE.Vector4();
class Planar {
  constructor(blur) {
    this.blur = blur;
    this.rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, generateMipmaps: blur, minFilter: blur ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, samples: blur ? 0 : 4 });
    this.matrix = new THREE.Matrix4(); this.cam = new THREE.PerspectiveCamera(); this.plane = new THREE.Plane();
  }
  setSize(w, h) { this.rt.setSize(Math.max(8, Math.round(w)), Math.max(8, Math.round(h))); }
  // P — беттеги ноқат, N — бетке тик бағыт (қараўшы тәрепке); камера арқа тәрепте болса false
  render(R, scene, camera, P, N) {
    const camPos = _v1.setFromMatrixPosition(camera.matrixWorld), view = _v2.subVectors(P, camPos);
    if (view.dot(N) > -0.01) return false;
    view.reflect(N).negate().add(P);
    _rot.extractRotation(camera.matrixWorld);
    const look = _v3.set(0, 0, -1).applyMatrix4(_rot).add(camPos), target = _v4.subVectors(P, look).reflect(N).negate().add(P), vc = this.cam;
    vc.position.copy(view); vc.up.set(0, 1, 0).applyMatrix4(_rot).reflect(N); vc.lookAt(target);
    vc.near = camera.near; vc.far = camera.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(camera.projectionMatrix);
    this.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    // жақын кесиў тегислиги шағылыстырыўшы бет пенен бирдей: арқадағы затлар сүўретке түспейди
    this.plane.setFromNormalAndCoplanarPoint(N, P).applyMatrix4(vc.matrixWorldInverse);
    const cp = _q.set(this.plane.normal.x, this.plane.normal.y, this.plane.normal.z, this.plane.constant), e = vc.projectionMatrix.elements;
    _q2.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    cp.multiplyScalar(2 / cp.dot(_q2));
    e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1 - 0.003; e[14] = cp.w;
    const keep = R.getRenderTarget();
    R.setRenderTarget(this.rt); R.render(scene, vc); R.setRenderTarget(keep);
    return true;
  }
}
// материалға шағылысыўды қосыў: fresnel — пол (қыя қарағанда күшлирек), болмаса зеркало
function reflective(mat, planar, k, mode) {
  const u = mat.userData.refl = { tRefl: { value: planar.rt.texture }, mRefl: { value: planar.matrix }, kRefl: { value: k } };
  mat.userData.k = k;
  const code = {
    // пол: жумсартылған, қыя қарағанда күшлирек
    floor: `{ vec2 ruv = vRefl.xy / vRefl.w; vec3 rc = (texture2D(tRefl, ruv, 1.2).rgb + texture2D(tRefl, ruv, 3.0).rgb) * 0.5;
      float fr = mix(0.22, 1.0, pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 3.0));
      outgoingLight += min(rc, vec3(6.0)) * kRefl * fr; }`,
    // глянец натяжной потолок: анық шағылысыў, реңи сақланады
    gloss: `{ vec3 rc = texture2DProj(tRefl, vRefl).rgb;
      float fr = mix(0.14, 1.0, pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 2.2));
      outgoingLight += min(rc, vec3(8.0)) * kRefl * fr; }`,
    mirror: 'outgoingLight = mix(outgoingLight, texture2DProj(tRefl, vRefl).rgb * vec3(0.93, 0.95, 0.94), kRefl);'
  }[mode];
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mRefl;\nvarying vec4 vRefl;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRefl = mRefl * modelMatrix * vec4(transformed, 1.0);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRefl;\nuniform float kRefl;\nvarying vec4 vRefl;')
      .replace('#include <opaque_fragment>', code + '\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'refl-' + mode;
  return mat;
}
const EYE = 1.55, SPEED = 1.45, BODY = 0.27;
const _P = new THREE.Vector3(), _N = new THREE.Vector3(), _fr = new THREE.Frustum(), _pm = new THREE.Matrix4();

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
    this.yaw = 0; this.pitch = 0; this.eye = new THREE.Vector3(); this.fov = 74;
    this.lines = true; this.guides = [];
    this.joy = { x: 0, y: 0 }; this.keys = {}; this.h = 0; this.walked = 0; this.t0 = performance.now();
    this.calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.pFloor = new Planar(true); this.pMirror = new Planar(false); this.pCeil = new Planar(false);
    // мүйешлердеги ҳәм мебель астындағы саялар (GTAO): телефонда тек тоқтап турғанда есапланады
    try {
      const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
      const fx = new THREE.EffectComposer(R, rt);
      fx.addPass(new THREE.RenderPass(S, this.cam));
      const ao = new THREE.GTAOPass(S, this.cam, 1, 1);
      ao.output = THREE.GTAOPass.OUTPUT.Default; ao.blendIntensity = 0.95;
      ao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.6, thickness: 1.5, distanceFallOff: 1, scale: 1.15, samples: this.lite ? 10 : 16 });
      ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 16 });
      fx.addPass(ao); fx.addPass(new THREE.OutputPass());
      this.fx = fx;
    } catch (e) { console.warn(e); this.fx = null; }
    this.ray = new THREE.Raycaster();
    this.bind();
    new ResizeObserver(() => this.size()).observe(host);
    this.size();
    const loop = () => { requestAnimationFrame(loop); this.frame(); };
    loop();
  }
  inv() { this.dirty = true; }
  // бөлиў сызықларын көрсетиў / жасырыў
  setLines(on) { this.lines = !!on; this.guides.forEach(g => { g.visible = this.lines; }); this.inv(); }
  size() {
    const w = this.host.clientWidth || 600, h = this.host.clientHeight || 400;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    const pr = this.r.getPixelRatio(), k = this.lite ? 0.5 : 0.7;
    if (this.fx) { this.fx.setPixelRatio(pr); this.fx.setSize(w, h); }
    this.pFloor.setSize(w * pr * k, h * pr * k); this.pMirror.setSize(w * pr * (this.lite ? 0.75 : 1), h * pr * (this.lite ? 0.75 : 1)); this.pCeil.setSize(w * pr * (this.lite ? 0.5 : 0.8), h * pr * (this.lite ? 0.5 : 0.8));
    this.inv();
  }

  /* ---------------- курыў ---------------- */
  build(O, S) {
    const old = this.root;
    this.scene.remove(old);
    this.buildId = (this.buildId || 0) + 1;
    old.traverse(o => { if (o.userData.keep) return; if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { ['map', 'emissiveMap', 'alphaMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); }); });
    if (this.envLocal) { this.envLocal.dispose(); this.envLocal = null; }
    const root = this.root = new THREE.Group(); this.scene.add(root);
    this.O = O; this.S = S;
    const now = S.mode === 'now', night = !!S.night, b = O.bbox;
    this.c0 = new THREE.Vector3((b.x0 + b.x1) / 2, 0, (b.y0 + b.y1) / 2);
    root.position.set(-this.c0.x, 0, -this.c0.z);
    this.walls = []; this.backs = []; this.ceils = new THREE.Group(); this.floors = new THREE.Group(); this.picks = []; this.glossy = []; this.guides = [];
    root.add(this.ceils, this.floors);
    const occ = this.occ = new THREE.Group(); root.add(occ);
    this.obst = []; this.walkables = []; this.gloss = []; this.mirror = null;
    { const e = O.gen ? Math.max(11, Math.hypot(b.x1 - b.x0, b.y1 - b.y0) / 2 + 3) : 11, sc = this.sun.shadow.camera; if (sc.right !== e) { sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.updateProjectionMatrix(); } }
    const occMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
    const white = std('#f3f1ec', 0.85), frameW = std('#f6f6f4', 0.45), glass = new THREE.MeshStandardMaterial({ color: '#cfe3f1', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16 });
    const baseM = std('#e6e3dc', 0.4);
    const steel = std('#d9dcdf', 0.22, 1), profM = std(PROFS[S.prof][1], 0.28, 1), dark = std('#1c1d21', 0.6);
    // айна сыртындағы көринис: фокустан тыс, жақты (ҳақыйқый сүўреттегидей)
    const skyC = outsideCanvas(night), skyK = new THREE.Color(night ? '#ffffff' : '#ffffff').multiplyScalar(night ? 0.5 : 2.3);
    const skyM = new THREE.MeshBasicMaterial({ map: ctex(skyC), color: skyK });
    const skyHi = ctex(skyC); skyHi.repeat.set(0.5, 0.4); skyHi.offset.set(0.2, 0.6);
    const skyMH = new THREE.MeshBasicMaterial({ map: skyHi, color: skyK });
    // ҳақыйқый фото жүкленгенде сызылған сүўреттиң орнына қойылады (айна сырты, пол)
    const swap = (src, put) => {
      const i = fotoReady(src), id = this.buildId;
      if (i) put(i); else foto(src).then(im => { if (this.buildId === id) { put(im); this.inv(); } }, e => console.warn('фото жүкленбеди', src, e));
    };
    const fotoK = new THREE.Color('#ffffff').multiplyScalar(night ? 1.1 : 1.55);
    swap(`foto/sirt-${night ? 'tun' : 'kun'}.jpg`, im => { skyM.map = ctex(im); skyM.color.copy(fotoK); skyM.needsUpdate = true; });
    swap(`foto/aspan-${night ? 'tun' : 'kun'}.jpg`, im => { skyMH.map = ctex(im); skyMH.color.copy(fotoK); skyMH.needsUpdate = true; });
    const emit = (c, k) => new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: c, emissiveIntensity: k, roughness: 0.6 });
    const lampM = emit('#fff1d6', night ? 6 : 3.2), ledM = emit('#ffd9a0', night ? 5 : 2.6);

    /* пол: ақ жылтыр плитка 60×60 */
    const tc = document.createElement('canvas'); tc.width = tc.height = 512;
    { const g = tc.getContext('2d'); g.drawImage(texCanvas({ k: 'marble', c: ['#f0efec', '#c4c5c6', '#dcdcda'], seed: 31, a: 0.6 }, 1.2, 1.2, 512), 0, 0, 512, 512); g.fillStyle = 'rgba(120,120,118,.8)'; for (let i = 0; i < 2; i++) { g.fillRect(i * 256, 0, 2, 512); g.fillRect(0, i * 256, 512, 2); } }
    const floorM = this.floorM = reflective(std('#ffffff', 0.2, 0, { map: ctex(tc, 1 / 1.2, 1 / 1.2), envMapIntensity: 0.3 }), this.pFloor, 0.5, 'floor');
    swap('foto/pol.jpg', im => { floorM.map = ctex(im, 1 / 2.4, 1 / 2.4); floorM.needsUpdate = true; });   // ҳақыйқый тас плитка фотосы, 2,4 × 2,4 м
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
    if (!O.gen) {
      addF(box(A.w - 1.2, 0.012, 1.0, carpet, A.x0 + 1.2 + (A.w - 1.2) / 2, 0.006, A.y0 + 2.0));
      addF(box(1.0, 0.012, B.y1 - C.y1 - 0.4, carpet, B.x0 + 1.5, 0.006, (B.y1 + C.y1) / 2));
    }
    // еки бөлме арасындағы есик астындағы пол
    (O.links || []).forEach(([x0, y0, x1, y1], i) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, floorM); m.position.set((x0 + x1) / 2, 0, (y0 + y1) / 2); m.receiveShadow = true; m.userData.floor = 'L' + i; this.floors.add(m); });

    /* дийўаллар */
    O.walls.forEach(W => {
      const stt = S.walls[W.id], ops = stt.op || [];
      const g = new THREE.Group(); g.position.set(W.a[0], 0, W.a[1]); g.rotation.y = Math.atan2(-W.d[1], W.d[0]);
      g.userData.W = W; root.add(g); this.walls.push(g);
      const geo = quadGeom(region(W, ops, 0, W.len, W.z1, false));
      const base = new THREE.Mesh(geo, std(W.paint, 0.93)); base.receiveShadow = true; base.userData.wall = W.id; g.add(base); this.picks.push(base);
      const oc = new THREE.Mesh(geo, occMat); oc.castShadow = true; oc.position.copy(g.position); oc.rotation.copy(g.rotation); oc.translateZ(W.add ? -0.05 : -0.12); occ.add(oc);
      if (W.add) {   // қосылған дийўал: арқа тәрепи ҳәм қалыңлығы да көринеди
        const T = 0.1, pm = std(W.paint, 0.93), bk = new THREE.Mesh(geo, std(W.paint, 0.93, 0, { side: THREE.BackSide })); bk.position.z = -T; bk.receiveShadow = true; g.add(bk);
        [0.005, W.len - 0.005].forEach(x => { const c = box(0.01, W.z1, T, pm, x, W.z1 / 2, -T / 2); c.receiveShadow = true; g.add(c); });
        const top = box(W.len, 0.01, T, pm, W.len / 2, W.z1 - 0.005, -T / 2); top.receiveShadow = true; g.add(top);
      }
      // таңланған дийўал рамкасы
      const fr = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[0.02, W.z0 + 0.02], [W.len - 0.02, W.z0 + 0.02], [W.len - 0.02, W.z1 - 0.02], [0.02, W.z1 - 0.02]].map(p => new THREE.Vector3(p[0], p[1], 0.03))), new THREE.LineBasicMaterial({ color: '#ff6a00' }));
      fr.visible = false; g.add(fr); g.userData.frame = fr;
      ops.forEach(o => this.opening(g, W, o, { frameW, glass, skyM, skyMH, dark, white, steel }));
      // плинтус: есик ҳәм тепкишек жабатуғын жерлерден басқа
      if (W.z0 === 0) region(W, ops, 0, W.len, 0.085, true).forEach(q => { if (q.b0 < 0.001 && q.b1 < 0.001 && q.x1 - q.x0 > 0.03) { const bb = box(q.x1 - q.x0, 0.08, 0.016, baseM, (q.x0 + q.x1) / 2, 0.04, 0.016); bb.receiveShadow = true; g.add(bb); } });
      if (!now) this.cover(g, W, stt, profM);
    });
    // потолок басқышы (2,92 → 2,50) ҳәм екинши қабат плитасы
    if (!O.gen) {
      const g = new THREE.Group(); g.position.set(B.x0, 0, O.yE); const W = { a: [B.x0, O.yE], nrm: [0, 1] };
      g.userData.W = W; root.add(g); this.walls.push(g);
      const m = new THREE.Mesh(quadGeom([{ x0: 0, x1: B.w, b0: Pz.h, b1: Pz.h, t: B.h }]), white); m.receiveShadow = true; g.add(m);
    }

    /* тепкишек */
    if (O.stairs) this.stairs(root, O, white, steel);

    /* потолоклар */
    const lightsAt = [];
    O.zones.forEach(z => {
      const c = S.ceil[z.id], cx = (z.x0 + z.x1) / 2, cz = (z.y0 + z.y1) / 2, G = this.ceils;
      const plane = (w, d, y, m, x = cx, zz = cz) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = Math.PI / 2; p.position.set(x, y, zz); G.add(p); return p; };
      if (!now && c && c.on) {
        const y = z.h - 0.05, fl = c.perim === 'float', gap = fl ? 0.035 : 0;
        const fm = std(c.color, c.film === 'matte' ? 0.95 : c.film === 'satin' ? 0.38 : 0.12, 0, { envMapIntensity: c.film === 'gloss' ? 0.15 : 0.5 });
        plane(z.w, z.d, z.h, white); const film = plane(z.w - 2 * gap, z.d - 2 * gap, y, fm);
        if (c.film === 'gloss') { reflective(fm, this.pCeil, 0.6, 'gloss'); this.gloss.push({ m: film, y, z }); }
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
        const iw = z.w - 0.9, id = z.d - 0.9, gm = reflective(std('#3a2420', 0.12, 0, { envMapIntensity: 0.15 }), this.pCeil, 0.6, 'gloss');
        this.gloss.push({ m: plane(iw, id, z.h - 0.07, gm), y: z.h - 0.07, z });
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
    if (O.gen) this.furnitureGen(root, O, S); else this.furniture(root, O, { white, steel, dark });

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
      this.walls.forEach(g => { g.visible = true; }); this.ceils.visible = true; this.occ.visible = true; this.reflK(0);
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
    const D = W.add ? 0.1 : 0.2, cx = o.x + o.w / 2, cy = o.s + o.h / 2, f = 0.05, add = m => { m.receiveShadow = true; g.add(m); return m; };
    const gen = this.O.gen || !!W.add, ps = gen && o.t !== 'win' && (this.O.pass[W.id] || []).find(([a, b]) => a < o.x + o.w - 0.05 && b > o.x + 0.05);
    if (gen && (o.t === 'open' || (ps && o.t === 'door'))) {
      // еки бөлме арасындағы ашық есик орны: тек рамка (откос), ишинен қоңсы бөлме көринеди
      const d = ps ? Math.max(0.03, ps[2] / 2 + 0.004) : 0.16, m = M.frameW;
      add(box(f, o.h, d, m, o.x + f / 2, cy, -d / 2)); add(box(f, o.h, d, m, o.x + o.w - f / 2, cy, -d / 2)); add(box(o.w, f, d, m, cx, o.s + o.h - f / 2, -d / 2));
      if (!ps) add(box(o.w, o.h, 0.02, M.dark, cx, cy, -d));
      return;
    }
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
      // ҳақыйқый есик модели; жүкленгенше әпиўайы қанат турады
      this.real(g, 'door', { x: cx, y: o.s, z: -0.075, w: o.w - 2 * f + 0.02, h: o.h - f + 0.01, d: 0.07, shadow: false }, () => {
        const leaf = add(box(o.w - 2 * f, o.h - f, 0.04, std('#efefec', 0.5), cx, o.s + (o.h - f) / 2, -0.07));
        leaf.castShadow = false;
        return [leaf, ...[[0.62, 0.34], [0.3, 0.2]].map(([yc, hh]) => add(box(o.w - 2 * f - 0.24, o.h * hh, 0.012, std('#e4e4e0', 0.5), cx, o.s + o.h * yc, -0.047))),
          add(box(0.02, 0.13, 0.05, M.steel, o.x + o.w - f - 0.09, o.s + 1.02, -0.035))];
      });
      return;
    }
    const high = o.s >= 2;
    // айна артында басқа бөлме турса, көше көриниси қойылмайды
    const bx = W.a[0] + W.d[0] * cx - W.nrm[0] * 0.7, bz = W.a[1] + W.d[1] * cx - W.nrm[1] * 0.7, inner = gen && this.O.zones.some(q => bx > q.x0 && bx < q.x1 && bz > q.y0 && bz < q.y1);
    if (!inner) { const back = add(new THREE.Mesh(new THREE.PlaneGeometry(o.w + 2.2, o.h + 1.6), high ? M.skyMH : M.skyM)); back.position.set(cx, cy + (o.s < 0.3 ? 0.5 : 0), -D - 0.55); this.backs.push(back); }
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
      const p = z.p, k = (p.tex || {}).k, quads = cellQuads(W, ops, z.x0, z.x1, z.y0, z.y1), [mw, mh] = texSize(p);
      if (!quads.length) return;
      const metal = Math.min(0.55, p.m || 0), rough = p.r != null ? p.r : p.img ? (p.gloss ? 0.2 : 0.62) : k === 'marble' || k === 'onyx' ? 0.2 : k === 'solid' ? 1 - (p.tex.gloss ?? 0.3) * 0.85 : k === 'mirror' ? 0.05 : 0.62;
      if (p.type === 'panel') {
        const t = ctex(productCanvas(p, 'full', () => { t.needsUpdate = true; this.inv(); }), 1 / mw, 1 / mh, k === 'marble' || k === 'onyx');      // сүўрет кейин жүкленсе, жаңаланады
        t.offset.set(-z.x0 / mw, -z.y0 / mh);
        const sheets = z.strips.flatMap(sp => cellQuads(W, ops, sp.x0, sp.x1, z.y0, z.y1).map(q => ({ ...q, ux: sp.x0 - z.x0 })));
        const m = new THREE.Mesh(quadGeom(sheets, 0.008), std('#ffffff', rough, metal, { map: t, envMapIntensity: metal ? 1.4 : 0.9 })); m.receiveShadow = true; m.userData.wall = W.id; g.add(m); this.picks.push(m);
      } else {
        // рейка: арқа фон ҳәм көлемли қабырғалар
        const t = ctex(productCanvas({ ...p, type: 'panel' }, 'full', () => { t.needsUpdate = true; this.inv(); }), 0.14, 1 / p.l);
        const back = new THREE.Mesh(quadGeom(quads, 0.004), std('#0d0c0b', 0.9)); back.userData.wall = W.id; g.add(back); this.picks.push(back);
        const rw = 0.026, pitch = 0.04, dep = 0.02, items = [];
        for (let x = z.x0 + pitch / 2; x < z.x1 - rw / 2; x += pitch) region(W, ops, x - rw / 2, x + rw / 2, top, true).forEach(q => { const b = Math.max(q.b0, q.b1, z.y0), t = Math.min(q.t, z.y1); if (q.x1 - q.x0 > rw - 0.004 && t - b > 0.01) items.push([x, b, t]); });
        if (items.length) {
          const bg = new THREE.BoxGeometry(rw, 1, dep), uv = bg.attributes.uv;
          const im = new THREE.InstancedMesh(bg, std('#ffffff', rough, 0, { map: t }), items.length), mt = new THREE.Matrix4();
          items.forEach(([x, b, tp], i) => { mt.makeScale(1, tp - b, 1); mt.setPosition(x, (b + tp) / 2, 0.004 + dep / 2); im.setMatrixAt(i, mt); });
          void uv; im.castShadow = true; im.receiveShadow = true; g.add(im);
        }
      }
    });
    const pw = 0.008, pd = 0.006;
    R.vj.concat(R.edge.filter(e => !e.op && !e.h)).forEach(j => region(W, ops, j.x - pw / 2, j.x + pw / 2, top, true).forEach(q => { const b = Math.max(q.b0, q.b1, j.y0 ?? W.z0), t = Math.min(q.t, j.y1 ?? top); if (t - b > 0.02) g.add(box(pw, t - b, pd, profM, Math.min(Math.max(j.x, pw / 2), W.len - pw / 2), (b + t) / 2, 0.008 + pd / 2)); }));
    R.hj.concat(R.edge.filter(e => e.h)).forEach(j => {
      let segs = j.segs || [[j.x0, j.x1]];
      if (!j.segs) ops.forEach(o => { if (o.s < j.z && o.s + o.h > j.z) segs = segs.flatMap(([a, b]) => [[a, Math.min(b, o.x)], [Math.max(a, o.x + o.w), b]].filter(([c, d]) => d - c > 0.01)); });
      segs.forEach(([a, b]) => g.add(box(b - a, pw, pd, profM, (a + b) / 2, j.z, 0.008 + pd / 2)));
    });
    // бөлиў сызықлары: ҳәр листтиң шети, номери ҳәм ени (развёрткадағыдай). «Сызықлар» түймеси менен өшеди
    const G = new THREE.Group(), segs = [], lw = 0.014;
    G.visible = this.lines; g.add(G); this.guides.push(G);
    const label = (n, text, x, y, wmax) => {
      const w = Math.min(0.62, wmax), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.35), new THREE.MeshBasicMaterial({ map: labelTex(n, text), transparent: true, toneMapped: false }));
      m.position.set(x, y, 0.019); G.add(m);
    };
    R.zones.forEach(z => {
      if (!z.p) return;
      const parts = z.p.type === 'panel' ? z.strips : [{ k: 0, x0: z.x0, x1: z.x1, w: z.x1 - z.x0 }];
      parts.forEach(sp => {
        const qs = cellQuads(W, ops, sp.x0, sp.x1, z.y0, z.y1);
        if (!qs.length) return;
        qs.forEach(q => {
          segs.push([q.x0, q.t, q.x1, q.t], [q.x0, q.b0, q.x1, q.b1]);
          if (Math.abs(q.x0 - sp.x0) < 0.003) segs.push([q.x0, q.b0, q.x0, q.t]);
          if (Math.abs(q.x1 - sp.x1) < 0.003) segs.push([q.x1, q.b1, q.x1, q.t]);
          (z.levels || []).forEach(lv => { if (lv > Math.max(q.b0, q.b1) + 0.01 && lv < q.t - 0.01) segs.push([q.x0, lv, q.x1, lv]); });
        });
        // белги: листтиң ең кең ашық жериниң жоқарысында
        const xm = (sp.x0 + sp.x1) / 2, at = qs.filter(q => xm >= q.x0 - 1e-6 && xm <= q.x1 + 1e-6).sort((p, q) => q.t - p.t)[0];
        if (at && at.t - Math.max(at.b0, at.b1) > 0.3 && sp.w > 0.12) label(sp.k ? String(sp.k) : '', (sp.k ? '' : 'рейка ') + Math.round(sp.w * 1000), xm, at.t - Math.min(0.3, (at.t - Math.max(at.b0, at.b1)) / 2), sp.w * 0.9);
      });
    });
    if (segs.length) G.add(new THREE.Mesh(lineGeom(segs, lw, 0.017), LINE_M));
  }

  stairs(root, O, white, steel) {
    const st = O.stairs, n = 7, X2 = O.X2, rise = st.h1 / (n + 1), tr = st.run1 / n, G = new THREE.Group(); root.add(G);
    const wood = std('#ffffff', 0.5, 0, { map: ctex(texCanvas({ k: 'wood', c: ['#c9ad8a', '#9a7a58'], seed: 23 }, 1.2, 1.2, 256), 1, 1) });
    const add = m => { m.castShadow = true; m.receiveShadow = true; G.add(m); return m; };
    const xc = st.x0 + st.w / 2;
    for (let i = 0; i < n; i++) {
      const h = (i + 1) * rise, zc = st.y0 - (i + 0.5) * tr;
      add(box(st.w, h, tr, white, xc, h / 2, zc)); this.walkables.push(add(box(st.w, 0.03, tr + 0.02, wood, xc, h + 0.015, zc + 0.01)));
    }
    add(box(st.w, st.h1, st.w, white, xc, st.h1 / 2, O.yN + st.w / 2)); this.walkables.push(add(box(st.w, 0.03, st.w, wood, xc, st.h1 + 0.015, O.yN + st.w / 2)));
    const run2 = st.x0 - st.xTop, tr2 = run2 / n, rise2 = (st.h2 - st.h1) / (n + 1), zc2 = O.yN + st.w / 2;
    for (let j = 0; j < n; j++) {
      const h = st.h1 + (j + 1) * rise2, x = st.x0 - (j + 0.5) * tr2;
      add(box(tr2, 0.24, st.w, white, x, h - 0.12, zc2)); this.walkables.push(add(box(tr2 + 0.02, 0.03, st.w, wood, x - 0.01, h + 0.015, zc2)));
    }
    // екинши марштың асты: тегис қыя плита
    const sof = add(box(Math.hypot(run2, st.h2 - st.h1) + 0.1, 0.16, st.w - 0.01, white, (st.x0 + st.xTop) / 2, (st.h1 + st.h2) / 2 - 0.24 + rise2 / 2 - 0.02, zc2));
    sof.rotation.z = -Math.atan2(st.h2 - st.h1, run2);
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

  /* Қәлеген объект ушын мебель: ҳәр кең бөлмеде проёмсыз ең узын дийўал бойына диван, қасына гүл ҳәм торшер */
  furnitureGen(root, O, S) {
    if (S.obj.furn === false) return;
    const G = new THREE.Group(); root.add(G);
    O.zones.forEach(z => {
      if (Math.min(z.w, z.d) < 2.4) return;
      const W = O.walls.filter(w => w.zone === z.id && !(S.walls[w.id].op || []).length && w.len >= 2.4).sort((a, b) => b.len - a.len)[0];
      if (!W) return;
      const w = Math.max(1.5, Math.min(2.3, W.len - 0.8)), side = (W.len - w) / 2, mx = (W.a[0] + W.b[0]) / 2, mz = (W.a[1] + W.b[1]) / 2;
      const at = (t, n) => [mx + W.d[0] * t + W.nrm[0] * n, mz + W.d[1] * t + W.nrm[1] * n];
      const block = (t0, t1, n) => { const [ax, az] = at(t0, 0), [bx, bz] = at(t1, n); this.obst.push([Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)]); };
      const [sx, sz] = at(0, 0.5);
      this.real(G, 'sofa', { x: sx, z: sz, rot: Math.atan2(W.nrm[0], W.nrm[1]), w, d: 0.9, h: 0.8 }); block(-w / 2, w / 2, 0.98);
      if (side >= 0.8) {
        const [px, pz] = at(w / 2 + 0.42, 0.4); this.real(G, 'plant2', { x: px, z: pz, h: 1.25, w: 0.65, d: 0.85, rot: 0.6 }); block(w / 2 + 0.2, w / 2 + 0.64, 0.62);
        const [lx, lz] = at(-w / 2 - 0.4, 0.36); this.real(G, 'flamp', { x: lx, z: lz }); block(-w / 2 - 0.6, -w / 2 - 0.2, 0.58);
      }
    });
  }

  /* Ҳақыйқый модель: жүкленгенше әпиўайы формасы (fallback) турады, жүкленгеннен кейин алмасады.
     o: x, z, y — орны; rot — бурылыўы; w, h, d — керекли өлшеми (берилмесе моделдиң өзиники); tint — реңин қараўытыў */
  real(G, k, o, fallback) {
    const place = m => {
      const s = m.size, mat = o.tint ? (m.tints[o.tint] = m.tints[o.tint] || Object.assign(m.mat.clone(), { color: new THREE.Color(o.tint) })) : m.mat;
      const me = new THREE.Mesh(m.geo, mat), sy = (o.h || s.h) / s.h;
      me.userData.keep = true; me.castShadow = o.shadow !== false; me.receiveShadow = true;
      me.scale.set((o.w || s.w) / s.w, sy, (o.d || s.d) / s.d); me.position.set(o.x, (o.y || 0) - s.lo[1] * sy, o.z); me.rotation.y = o.rot || 0;
      G.add(me);
    };
    const m = ready(k);
    if (m) { place(m); return; }
    const fb = fallback ? [].concat(fallback()) : [], id = this.buildId;
    model(k, this.lite).then(mm => { if (this.buildId !== id) return; fb.forEach(x => x.parent && x.parent.remove(x)); place(mm); this.r.shadowMap.needsUpdate = true; this.inv(); }, e => console.warn('модель жүкленбеди', k, e));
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
      return g;
    };
    // ҳақыйқый диван модели (қара тери реңинде); жүкленгенше жоқарыдағы әпиўайы диван турады
    const realSofa = (x, z, w, rot) => this.real(G, 'sofa', { x, z, rot, w, d: 0.9, h: 0.8, tint: '#4a4b50' }, () => sofa(x, z, w, rot));
    const obst = (x0, z0, x1, z1) => this.obst.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
    // гүл: гүлдан, сабақлар ҳәм ҳәр қыйлы жапырақлар
    const GG = G;
    const plant = (x, z) => {
      // әпиўайы гүл бөлек топарда: модель жүкленгенде алып тасланады
      const G = new THREE.Group(), add = m => { m.castShadow = true; m.receiveShadow = true; G.add(m); return m; };
      GG.add(G);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.36, 24), std('#d9d5cd', 0.35))).position.set(x, 0.18, z);
      const soil = new THREE.Mesh(new THREE.CircleGeometry(0.178, 20), std('#2b2018', 1)); soil.rotation.x = -Math.PI / 2; soil.position.set(x, 0.35, z); G.add(soil);
      let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, stemM = std('#5d4a2e', 0.9), leaves = [];
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + rnd(), lean = 0.06 + rnd() * 0.16, hg = 0.75 + rnd() * 0.65;
        const base = new THREE.Vector3(x + Math.cos(a) * 0.05, 0.34, z + Math.sin(a) * 0.05), top = new THREE.Vector3(x + Math.cos(a) * lean * hg * 1.6, 0.34 + hg, z + Math.sin(a) * lean * hg * 1.6);
        add(tube(base, top, 0.011, stemM));
        const nl = 7 + ((rnd() * 4) | 0);
        for (let j = 0; j < nl; j++) leaves.push([base.clone().lerp(top, Math.min(1, 0.3 + 0.7 * (j + rnd() * 0.6) / nl)), a + j * 2.4 + rnd(), 0.1 + rnd() * 0.08, rnd() * 1.1 - 0.5]);
      }
      const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), std('#ffffff', 0.45), leaves.length);
      const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), dir = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), sc = new THREE.Vector3(), col = new THREE.Color(), pos = new THREE.Vector3();
      leaves.forEach(([pt, la, len, el], i) => {
        dir.set(Math.cos(la) * Math.cos(el), Math.sin(el), Math.sin(la) * Math.cos(el)); qt.setFromUnitVectors(X, dir);
        m4.compose(pos.copy(pt).addScaledVector(dir, len), qt, sc.set(len, 0.006, len * 0.46)); im.setMatrixAt(i, m4);
        im.setColorAt(i, col.setHSL(0.3 + rnd() * 0.06, 0.45 + rnd() * 0.2, 0.13 + rnd() * 0.12));
      });
      im.castShadow = true; im.receiveShadow = true; G.add(im);
      return G;
    };
    const realPlant = (x, z, k, h) => { this.real(G, k, { x, z, h, w: h * (k === 'plant' ? 0.42 : 0.52), d: h * (k === 'plant' ? 0.42 : 0.68), rot: 0.6 }, () => plant(x, z)); obst(x - 0.22, z - 0.22, x + 0.22, z + 0.22); };
    // бар: текше ҳәм стойка
    const sc = document.createElement('canvas'); sc.width = 512; sc.height = 512;
    { const g = sc.getContext('2d'); g.fillStyle = '#1a1512'; g.fillRect(0, 0, 512, 512); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const cols = ['#c0392b', '#f1c40f', '#ecf0f1', '#2980b9', '#27ae60', '#111', '#e67e22', '#8e44ad'];
      for (let r = 0; r < 4; r++) { g.fillStyle = '#e8e2d6'; g.fillRect(0, 118 + r * 128, 512, 8); for (let x = 8; x < 500;) { const w = 18 + rnd() * 26, h = 50 + rnd() * 50; g.fillStyle = cols[(rnd() * cols.length) | 0]; g.fillRect(x, 118 + r * 128 - h, w, h); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + 3, 118 + r * 128 - h * 0.6, w - 6, h * 0.25); x += w + 5 + rnd() * 10; } } }
    // бар артындағы текше: ҳақыйқый модель; жүкленгенше әпиўайы текше турады
    this.real(G, 'shelf', { x: A.x0 + 0.2, z: (A.y0 + A.y1) / 2, rot: Math.PI / 2, w: A.d - 0.7, h: 2.1, d: 0.36 }, () => {
      const shelf = add(box(0.32, 2.0, A.d - 0.7, [std('#231b16', 0.7), std('#231b16', 0.7), std('#231b16', 0.7), std('#231b16', 0.7), std('#231b16', 0.7), std('#231b16', 0.7)], A.x0 + 0.17, 1.0, (A.y0 + A.y1) / 2));
      shelf.material[0] = std('#ffffff', 0.6, 0, { map: ctex(sc) });
      return shelf;
    });
    // бар стойкасы: ағаш шпон (TAYHU B-259 фотосы) ҳәм тас үсти — фото жүкленгенше қара / ақ болып турады
    const barM = std('#151515', 0.5), topM = std('#efefec', 0.3), bid = this.buildId;
    add(box(0.5, 1.05, A.d - 1.2, barM, A.x0 + 1.15, 0.525, (A.y0 + A.y1) / 2)); add(box(0.6, 0.04, A.d - 1.1, topM, A.x0 + 1.15, 1.07, (A.y0 + A.y1) / 2));
    const late = (src, put) => { const i = fotoReady(src); if (i) put(i); else foto(src).then(im => { if (this.buildId === bid) { put(im); this.inv(); } }, () => {}); };
    late('panels/b-259.jpg', im => { barM.map = ctex(im, (A.d - 1.2) / 1.22, 1.05 / 3); barM.color.set('#ffffff'); barM.roughness = 0.32; barM.needsUpdate = true; });
    late('foto/pol.jpg', im => { topM.map = ctex(im, 0.5, 0.25); topM.roughness = 0.18; topM.needsUpdate = true; });
    realSofa(A.x0 + 2.5, A.y0 + 0.5, 1.6, 0); obst(A.x0 + 1.75, A.y0, A.x0 + 3.25, A.y0 + 0.86);
    obst(A.x0, A.y0, A.x0 + 1.42, A.y1);
    // аяқ кийим текшеси (көше дийўалы қасында)
    this.real(G, 'console', { x: A.x0 + 3.15, z: A.y1 - 0.25, rot: Math.PI, w: 2.2, h: 0.85, d: 0.44 }, () => [
      ...[0, 1, 2].map(i => add(box(2.2, 0.03, 0.36, lightWood, A.x0 + 3.15, 0.2 + i * 0.3, A.y1 - 0.22))),
      ...[-1.1, 0, 1.1].map(x => add(box(0.03, 0.82, 0.36, lightWood, A.x0 + 3.15 + x, 0.41, A.y1 - 0.22)))]);
    obst(A.x0 + 2.05, A.y1 - 0.42, A.x0 + 4.25, A.y1);
    // кириў: айна астында диван, гүл
    realSofa(B.x1 - 0.5, 0.15, 2.0, -Math.PI / 2); obst(B.x1 - 0.95, -0.85, B.x1, 1.15);
    realPlant(B.x1 - 0.42, -1.45, 'plant2', 1.25);
    // торшер (диван қасында)
    this.real(G, 'flamp', { x: B.x1 - 0.36, z: 1.5 }); obst(B.x1 - 0.58, 1.3, B.x1 - 0.14, 1.72);
    // зеркало (I1 дийўалында): қоңыр рамка ҳәм жазыў
    const sg = document.createElement('canvas'); sg.width = 1024; sg.height = 150;
    { const g = sg.getContext('2d'); g.fillStyle = '#4a2d1e'; g.fillRect(0, 0, 1024, 150); g.fillStyle = '#fff'; g.font = 'bold 84px Arial Narrow, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NUKUS ALPHA SPORT', 512, 80); }
    const mg = new THREE.Group(); mg.position.set(B.x0 + 0.015, 0, -1.25); mg.rotation.y = Math.PI / 2; G.add(mg);
    const mm = reflective(std('#dfe6ea', 0.03, 1, { envMapIntensity: 1.2 }), this.pMirror, 0.97, 'mirror'); this.glossy.push([mm, B]);
    mg.add(box(2.2, 2.35, 0.03, wood, 0, 1.3, 0)); this.mirror = box(2.0, 1.85, 0.012, mm, 0, 1.12, 0.014); mg.add(this.mirror);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.31), new THREE.MeshStandardMaterial({ map: ctex(sg), roughness: 0.6 })); sign.position.set(0, 2.28, 0.017); mg.add(sign);
    // тепкишек астындағы ас үй
    const kx0 = st.xTop + 0.08, kw = st.x0 - st.xTop - 0.2;
    add(box(kw, 0.85, 0.55, std('#18181a', 0.45), kx0 + kw / 2, 0.425, O.yN + 0.3)); add(box(kw + 0.02, 0.04, 0.6, std('#efefec', 0.35), kx0 + kw / 2, 0.87, O.yN + 0.31));
    add(box(0.85, 0.42, 0.32, std('#f0f0ee', 0.4), kx0 + 0.45, 1.6, O.yN + 0.18));
  }

  /* ---------------- көринис ---------------- */
  setMode(mode) {
    this.mode = mode; this.orbit.enabled = mode === 'orbit'; this.dest = null;
    if (mode === 'orbit') { const bb = this.O.bbox, k = Math.max(1, 1.05 / this.cam.aspect) * (this.O.gen ? Math.max(0.55, Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) / 11) : 1); this.cam.fov = 45; this.cam.position.set(9.5 * k, 10.5 * k, 13 * k); this.orbit.target.set(0, 1.2, 0); this.orbit.update(); }
    else { this.cam.fov = this.fov; this.goZone(this.O.gen ? this.O.zones[0].id : 'B'); }
    this.cam.updateProjectionMatrix(); this.select(this.sel); this.inv();
  }
  // бөлмеге бирден өтиў
  goZone(id) {
    const z = this.O.zones.find(q => q.id === id) || this.O.zones[0];
    const p = new THREE.Vector3((z.x0 + z.x1) / 2 - this.c0.x, 0, (z.y0 + z.y1) / 2 - this.c0.z);
    if (this.O.gen) {
      // бөлмениң узын тәрепи бойлап, бир шетинен қарап турады (мебель турған жерге қойылмайды)
      const cx = p.x, cz = p.z, ex = z.w / 2 - 0.75, ez = z.d / 2 - 0.75, long = [[cx + ex, cz, -Math.PI / 2], [cx - ex, cz, Math.PI / 2]], short = [[cx, cz + ez, 0], [cx, cz - ez, Math.PI]];
      this.h = 0; this.pitch = 0; this.yaw = z.w >= z.d ? -Math.PI / 2 : 0;
      const c = (z.w >= z.d ? [...long, ...short] : [...short, ...long]).find(q => this.free(q[0], q[1]));
      if (c) { p.x = c[0]; p.z = c[1]; this.yaw = c[2]; }
    }
    else if (id === 'C') { p.x -= 0.6; p.z += 1.1; this.yaw = 0.45; this.pitch = 0.3; } else if (id === 'A') { this.yaw = -Math.PI / 2; this.pitch = 0; p.x += 1.6; } else if (id === 'B') { this.yaw = 0; this.pitch = 0; p.z += 1.2; } else { this.yaw = 0; this.pitch = 0.1; }
    this.place(p);
  }
  place(p) { this.dest = null; this.h = 0; this.eye.set(p.x, 0, p.z); this.h = this.floorH(p.x, p.z); this.eye.y = this.h + EYE; this.inv(); }
  // сол ноқатқа аяқ пенен жүрип барыў
  moveTo(p) { this.dest = p; this.destT = performance.now() + (Math.hypot(p.x - this.eye.x, p.z - this.eye.z) / SPEED * 1.6 + 0.8) * 1000; this.inv(); }

  // пол бийиклиги: тепкишек басқышлары, майданша
  floorH(x, z) {
    const O = this.O, st = O.stairs, px = x + this.c0.x, pz = z + this.c0.z, n = 7;
    if (!st) return 0;
    if (px >= st.x0 && pz <= st.y0) return pz <= O.yN + st.w ? st.h1 : Math.min(n, Math.floor((st.y0 - pz) / st.run1 * n) + 1) * st.h1 / (n + 1);
    if (pz <= O.yN + st.w && px < st.x0 && px >= st.xTop) return st.h1 + Math.min(n, Math.floor((st.x0 - px) / (st.x0 - st.xTop) * n) + 1) * (st.h2 - st.h1) / (n + 1);
    return 0;
  }
  // усы жерде турыўға бола ма: бөлме ишинде, дийўал ҳәм мебельден аўлақ, басқыш бийиклиги сыйымлы
  free(x, z) {
    const O = this.O, px = x + this.c0.x, pz = z + this.c0.z, r = BODY;
    if (!O.zones.some(q => px >= q.x0 && px <= q.x1 && pz >= q.y0 && pz <= q.y1) && !(O.links || []).some(q => px >= q[0] && px <= q[2] && pz >= q[1] && pz <= q[3])) return false;
    const h = this.floorH(x, z);
    if (Math.abs(h - this.h) > 0.3) return false;
    for (const W of O.walls) {
      if (W.z0 > h + 1.9) continue;
      const t = Math.max(0, Math.min(W.len, (px - W.a[0]) * W.d[0] + (pz - W.a[1]) * W.d[1])), dx = px - W.a[0] - W.d[0] * t, dz = pz - W.a[1] - W.d[1] * t;
      if (O.pass && O.pass[W.id] && O.pass[W.id].some(q => t > q[0] + 0.14 && t < q[1] - 0.14)) continue;   // есик орны: өтиўге болады
      if (dx * dx + dz * dz < r * r) return false;
    }
    if (h < 0.05) for (const o of this.obst) if (px > o[0] - r && px < o[2] + r && pz > o[1] - r && pz < o[3] + r) return false;
    return true;
  }
  // бир кадрдағы жүрис: джойстик / клавишалар яки басылған ноқатқа қарай
  walk(dt) {
    const k = this.keys;
    const fx = this.joy.x + (k.d ? 1 : 0) - (k.a ? 1 : 0), fy = this.joy.y + (k.w ? 1 : 0) - (k.s ? 1 : 0), turn = (k.e ? 1 : 0) - (k.q ? 1 : 0), l = Math.hypot(fx, fy), sp = SPEED * (k.shift ? 1.8 : 1) * dt;
    let moved = false, vx = 0, vz = 0;
    if (turn) { this.yaw += turn * 1.7 * dt; moved = true; }
    if (l > 0.08) { this.dest = null; const m = Math.min(1, l) / l * sp, sn = Math.sin(this.yaw), cs = Math.cos(this.yaw); vx = (sn * fy + cs * fx) * m; vz = (-cs * fy + sn * fx) * m; }
    else if (this.dest) {
      const dx = this.dest.x - this.eye.x, dz = this.dest.z - this.eye.z, d = Math.hypot(dx, dz);
      if (d < 0.06 || performance.now() > this.destT) this.dest = null; else { const m = Math.min(sp, d) / d; vx = dx * m; vz = dz * m; }
    }
    if (vx || vz) {
      const x = this.eye.x, z = this.eye.z; let nx = x, nz = z;
      if (this.free(x + vx, z + vz)) { nx = x + vx; nz = z + vz; } else if (vx && this.free(x + vx, z)) nx = x + vx; else if (vz && this.free(x, z + vz)) nz = z + vz; else this.dest = null;
      const d = Math.hypot(nx - x, nz - z);
      if (d > 1e-6) { this.eye.x = nx; this.eye.z = nz; this.h = this.floorH(nx, nz); this.walked += d; moved = true; }
    }
    const ty = this.h + EYE + (this.calm ? 0 : Math.sin(this.walked * 8.6) * 0.011);
    if (Math.abs(ty - this.eye.y) > 0.0004) { this.eye.y += (ty - this.eye.y) * Math.min(1, dt * 11); moved = true; }
    return moved;
  }
  reflK(on) { [this.floorM, this.mirror && this.mirror.material, ...(this.gloss || []).map(g => g.m.material)].forEach(m => { if (m) m.userData.refl.kRefl.value = on ? m.userData.k : 0; }); }
  lookWall(id) {
    const g = this.walls.find(w => w.userData.W.id === id); if (!g) return;
    const W = g.userData.W, mx = (W.a[0] + W.b[0]) / 2 - this.c0.x, mz = (W.a[1] + W.b[1]) / 2 - this.c0.z, my = (W.z0 + W.z1) / 2;
    if (this.mode === 'orbit') {
      const d = Math.max(7, W.len * 1.3) * Math.max(1, 1.1 / this.cam.aspect);
      this.cam.position.set(mx + W.nrm[0] * d, my + d * 0.55, mz + W.nrm[1] * d); this.orbit.target.set(mx, my * 0.8, mz); this.orbit.update();
    } else {
      const z = this.O.zones.find(q => q.id === W.zone), room = W.nrm[0] > 0 ? z.x1 - W.a[0] : W.nrm[0] < 0 ? W.a[0] - z.x0 : W.nrm[1] > 0 ? z.y1 - W.a[1] : W.a[1] - z.y0;
      const inside = t => { const x = mx + this.c0.x + W.nrm[0] * t, y = mz + this.c0.z + W.nrm[1] * t; return this.O.zones.some(q => x > q.x0 + 0.25 && x < q.x1 - 0.25 && y > q.y0 + 0.25 && y < q.y1 - 0.25); };
      const dist = W.add ? ([2.4, 1.9, 1.4, 1.0, 0.7].find(inside) || 0.5) : Math.min(2.6, (W.nrm[0] ? z.w : z.d) - 0.5);
      const p = new THREE.Vector3(mx + W.nrm[0] * dist, 0, mz + W.nrm[1] * dist);
      this.yaw = Math.atan2(mx - p.x, -(mz - p.z)); this.pitch = Math.atan2(my - EYE, dist) * 0.8;
      this.place(p);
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
    const KEY = { KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', KeyD: 'd', ArrowLeft: 'q', ArrowRight: 'e', KeyQ: 'q', KeyE: 'e', ShiftLeft: 'shift', ShiftRight: 'shift' };
    addEventListener('keydown', e => { const m = KEY[e.code], t = document.activeElement && document.activeElement.tagName; if (!m || this.mode !== 'in' || this.host.offsetParent === null || /INPUT|SELECT|TEXTAREA/.test(t || '')) return; this.keys[m] = true; e.preventDefault(); });
    addEventListener('keyup', e => { const m = KEY[e.code]; if (m) this.keys[m] = false; });
    addEventListener('blur', () => { this.keys = {}; this.joy.x = this.joy.y = 0; });
    el.addEventListener('wheel', e => { if (this.mode !== 'in') return; e.preventDefault(); this.fov = Math.max(35, Math.min(100, this.fov + e.deltaY * 0.03)); this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); this.inv(); }, { passive: false });
  }
  click(e) {
    const r = this.r.domElement.getBoundingClientRect(), v = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(v, this.cam);
    const hits = this.ray.intersectObjects([...this.picks.filter(m => m.parent.visible), ...this.floors.children, ...this.walkables], false);
    if (!hits.length) return;
    const h = hits[0];
    if (h.object.userData.floor || this.walkables.includes(h.object)) {
      if (this.mode === 'in') this.moveTo(new THREE.Vector3(h.point.x, 0, h.point.z));
    } else if (h.object.userData.wall && this.onPick) this.onPick(h.object.userData.wall);
  }

  frame() {
    const now = performance.now(), dt = Math.min(0.1, (now - this.t0) / 1000); this.t0 = now;
    if (this.busy || !this.O) return;
    if (this.mode === 'orbit') this.orbit.update(); else if (this.walk(dt)) this.dirty = true;
    if (this.dirty) {
      // телефонда қозғалыс ўақтында жеңил сүўрет, тоқтағаннан кейин толық сапалысы
      const fast = this.lite && !!this.fx;
      this.dirty = false; this.draw(!fast); this.settle = fast ? now + 260 : 0;
    } else if (this.settle && now > this.settle) { this.settle = 0; this.draw(true); }
  }
  draw(hq = true) {
    const cam = this.cam, R = this.r, inside = this.mode === 'in';
    // сая түсиретуғын жасырын бетлер тек сая картасы жаңаланғанда керек
    this.occ.visible = R.shadowMap.needsUpdate; if (this.occ.visible) this.dirty = true;
    if (inside) {
      cam.position.copy(this.eye);
      const cp = Math.cos(this.pitch); cam.lookAt(this.eye.x + Math.sin(this.yaw) * cp, this.eye.y + Math.sin(this.pitch), this.eye.z - Math.cos(this.yaw) * cp);
      this.walls.forEach(g => { g.visible = true; }); this.ceils.visible = true; this.backs.forEach(m => { m.visible = true; });
      cam.updateMatrixWorld(); this.reflK(1);
      this.floors.visible = false; this.pFloor.render(R, this.scene, cam, _P.set(0, 0, 0), _N.set(0, 1, 0)); this.floors.visible = true;
      if (this.gloss.length) {      // камера турған (яки ең жақын) бөлмениң глянец потологы
        const px = this.eye.x + this.c0.x, pz = this.eye.z + this.c0.z, dist = g => Math.max(g.z.x0 - px, px - g.z.x1, 0) + Math.max(g.z.y0 - pz, pz - g.z.y1, 0);
        const near = this.gloss.reduce((a, g) => (dist(g) < dist(a) ? g : a));
        this.gloss.forEach(g => { g.m.visible = false; });
        this.pCeil.render(R, this.scene, cam, _P.set(0, near.y, 0), _N.set(0, -1, 0));
        this.gloss.forEach(g => { g.m.visible = true; });
      }
      if (this.mirror) {
        _fr.setFromProjectionMatrix(_pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
        if (_fr.intersectsObject(this.mirror)) { this.mirror.getWorldPosition(_P).x += 0.007; this.mirror.visible = false; this.pMirror.render(R, this.scene, cam, _P, _N.set(1, 0, 0)); this.mirror.visible = true; }
      }
    } else {
      this.backs.forEach(m => { m.visible = false; }); this.reflK(0);
      const px = cam.position.x + this.c0.x, pz = cam.position.z + this.c0.z;
      this.walls.forEach(g => { const W = g.userData.W; g.visible = (px - W.a[0]) * W.nrm[0] + (pz - W.a[1]) * W.nrm[1] > 0.05; });
      this.ceils.visible = false;
    }
    if (hq && this.fx && !this.occ.visible) {
      if (!this.fxOk) {      // бир мәрте тексериў: айырым видеокарталарда пост-эффект қара сүўрет береди
        R.render(this.scene, cam); const b0 = this.bright(); this.fx.render(); this.fxOk = true;
        if (this.bright() < b0 * 0.5) { this.fx = null; R.render(this.scene, cam); }
      } else this.fx.render();
    } else R.render(this.scene, cam);
  }
  // экрандағы сүўреттиң орташа жақтылығы, 0..1
  bright() {
    const c = document.createElement('canvas'); c.width = 48; c.height = 32;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(this.r.domElement, 0, 0, 48, 32);
    const d = g.getImageData(0, 0, 48, 32).data; let s = 0;
    for (let i = 0; i < d.length; i += 4) s += d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
    return s / (d.length / 4) / 255;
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
      this.walls.forEach(g => { g.visible = true; }); this.ceils.visible = true; this.backs.forEach(m => { m.visible = true; }); this.reflK(0);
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
