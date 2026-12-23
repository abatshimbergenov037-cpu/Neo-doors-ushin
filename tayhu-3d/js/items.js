/* TAYHU 3D — 360° foto ústindegi mebel, esik hám ayna (three.js, tınıq qabat). Modeller: mebel/<atı>.bin + -c/-n/-o.jpg.
   Koordinata: x — ońǵa, y — joqarıǵa, z — aldıńǵı diywaldan artqa; kamera fotodaǵı menen bir. */
import * as THREE from '../vendor/three.min.js';
import { decode } from './decode.js';
import { TONE } from './glsl.js';
import { SIZE, ENV } from './mebel.js';
import { along, half, move, moveOpen } from './lay.js';

const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
const tex = (i, srgb) => { const t = new THREE.Texture(i); t.flipY = !self.ImageBitmap || !(i instanceof ImageBitmap); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; };
const cache = new Map();
export const ready = k => cache.get(k)?.ok;
export function model(k) {
  if (!cache.has(k)) { const p = load(k).then(m => (p.ok = m), e => { cache.delete(k); throw e; }); cache.set(k, p); }
  return cache.get(k);
}
// modeldiń fayllari; aldın jeńil súwretler (…s.webp), tolıǵı keyin (fine)
export const files = k => [`mebel/${k}-g.bin`, ...(SIZE[k].t ? ['c', 'n', 'o'].map(q => `mebel/${k}-${q}s.webp`) : []), ...(SIZE[k].s ? [`mebel/${k}-s.png`] : [])];
// geometriya ayırma (delta) menen, baytlarǵa bólinip jazılǵan: tools/tayhu-render/pack.py
function unpack(b, n, m, tex) {
  let at = 0;
  const plane = (c, w) => {
    const o = new (w === 2 ? Uint16Array : Uint8Array)(n * c), k = c * n, mask = w === 2 ? 65535 : 255;
    for (let j = 0; j < c; j++) for (let i = 0, v = 0, p = at + j * n; i < n; i++, p++) { const z = w === 2 ? b[p] | b[p + k] << 8 : b[p]; v = v + ((z >> 1) ^ -(z & 1)) & mask; o[i * c + j] = v; }
    at += k * w; return o;
  };
  const P = plane(3, 2), N = new Int8Array(plane(3, 1).buffer), E = tex ? plane(2, 2) : plane(4, 1), I = new (n < 65536 ? Uint16Array : Uint32Array)(m), w = I.BYTES_PER_ELEMENT;
  for (let i = 0, hi = -1; i < m; i++) { let c = 0; for (let j = 0; j < w; j++) c += b[at + j * m + i] * 2 ** (8 * j); const v = hi + 1 - c; I[i] = v; if (v > hi) hi = v; }
  return { P, N, E, I };
}
async function load(k) {
  const s = SIZE[k], [g, ...f] = files(k);
  const [buf, ...im] = await Promise.all([fetch(g).then(r => { if (!r.ok) throw new Error(k); return r.arrayBuffer(); }), ...f.map(u => decode(u, true))]);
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
    const c = new Float32Array(n * 3); let r = 0;
    for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { const v = E[i * 4 + j] / 255; c[i * 3 + j] = v < .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; } r += E[i * 4 + 3]; }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); mat.vertexColors = true; mat.side = THREE.DoubleSide; mat.roughness = Math.max(.5, r / n / 255);
  }
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  return { geo, mat, size: s, shade: s.s ? tex(im[im.length - 1]) : null };
}
// tolıq anıqlıqtaǵı súwretler: model kóringennen keyin birewden almastırıladı; jańası bolsa true
const best = new Map();
export async function fine(ks) {
  let any = false;
  for (const k of ks) {
    if (!SIZE[k]?.t || SIZE[k].t <= 512 || best.get(k) === 1) continue;
    if (!best.has(k)) best.set(k, (async () => {
      const m = await model(k), im = await Promise.all(['c', 'n', 'o'].map(q => decode(`mebel/${k}-${q}.webp`, true)));
      [m.mat.map, m.mat.normalMap, m.mat.aoMap].forEach((t, i) => { t.dispose(); t.image = im[i]; t.needsUpdate = true; }); best.set(k, 1);
    })().catch(e => { best.delete(k); throw e; }));
    try { await best.get(k); any = true; } catch (e) { console.warn(e); }
  }
  return any;
}
// lampalar qalpaǵı ózi jaqtı beredi (o.jpg kók kanalı); foto ushın AgX kestesi
const glow = (m, u, foto) => {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform float glow;${foto ? 'uniform sampler2D T;uniform float ev;' + TONE : ''}\nvoid main() {`);
    if (m.aoMap) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=smoothstep(.4,.9,texture2D(aoMap,vAoMapUv).b)*vec3(1.,.66,.36)*glow;');
    if (foto) s.fragmentShader = s.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=tone(gl_FragColor.rgb);').replace('#include <colorspace_fragment>', '');
  };
  m.customProgramCacheKey = () => 'ty' + !!m.aoMap + !!foto; return m;
};
// 3D kórinis ushın: eni/tereńligi/biyikligi berilgen mebel
const plain = new Map();
export function mesh3d(it, H) {
  const m = ready(it.k); if (!m) return null;
  if (!plain.has(it.k)) plain.set(it.k, glow(m.mat.clone(), { glow: { value: 1.2 } }, false));
  const g = new THREE.Group(), o = new THREE.Mesh(m.geo, plain.get(it.k)); o.castShadow = o.receiveShadow = true; o.userData.keepGeo = true; seat(o, it, m.size, H); g.add(o); return g;
}
function seat(o, i, s, H) { const y = i.h / s.h; o.scale.set(i.w / s.w, y, i.d / s.d); o.position.y = (i.k === 'art' ? i.e : i.k === 'pend' ? H - .18 - i.h : s.lo[1]) - s.lo[1] * y; }

// diywaldaǵı saya bólekleri: enine hám biyikligine úles
const WALLS = { tv: [[1, 0, .35], [.72, .55, 1]], console: [[1, 0, .6]], night: [[1, 0, .52]], side: [[1, 0, .45]], desk: [[1, 0, .6]], dining: [[1, 0, .8]] };
const WV = `varying vec2 q;varying vec3 wp;uniform vec2 size;void main(){q=(position.xy+.5)*size;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// ayna: diywal qalıńlıǵı, qara rama hám sırttaǵı kórinis nur boyınsha esaplanadı
const WF = `precision highp float;varying vec2 q;varying vec3 wp;uniform vec2 size;uniform vec3 tl,nl,eye;uniform sampler2D O,T;uniform float ev,amb,n,on;
${TONE}
float bars(vec2 p){float f=.05,c=(size.x-f)/n;vec2 e=min(p,size-p);float x=mod(p.x-f*.5,c);return (min(e.x,e.y)<f||min(x,c-x)<f*.45)?1.:0.;}
vec3 look(vec2 p,vec3 d){
 float t=.07/max(d.z,.02);vec2 a=p+d.xy*t;vec2 c=clamp(a,vec2(0),size);
 if(a!=c){float up=a.y<0.?1.25:a.y>size.y?.7:.95;return tone(vec3(.82,.79,.73)*amb*up);}
 if(bars(a)>.5)return tone(vec3(.022)*amb+.006);
 a=p+d.xy*(.115/max(d.z,.02));if(any(notEqual(a,clamp(a,vec2(0),size)))||bars(a)>.5)return tone(vec3(.012)*amb+.003);
 vec3 w=normalize(tl*d.x+vec3(0,1,0)*d.y+nl*d.z);vec2 u=vec2(atan(w.x,-w.z)/6.2831853+.5,.5+asin(clamp(w.y,-1.,1.))/3.14159265);
 return texture2D(O,u).rgb*.97+.012;}
void main(){vec3 d=wp-eye;d=normalize(vec3(dot(d,tl),d.y,dot(d,nl)));vec2 x=dFdx(q)*.25,y=dFdy(q)*.25;
 vec3 c=(look(q+x*1.5+y*.5,d)+look(q-x*.5+y*1.5,d)+look(q-x*1.5-y*.5,d)+look(q+x*.5-y*1.5,d))*.25;gl_FragColor=vec4(c,1.);}`;
const SV = `varying vec2 u;varying vec3 wp;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// saya: qara, tınıqlıǵı jaqtınıń azayıwı; diywaldan sırtqa shıqpaydı
const SF = `varying vec2 u;varying vec3 wp;uniform sampler2D S;uniform vec2 dim;uniform float k,wall;uniform vec4 box;void main(){float o;
 if(wall<.5){if(abs(wp.x)>dim.x*.5||wp.z<0.||wp.z>dim.y)discard;o=texture2D(S,u).r;}
 else{vec2 p=(u-.5)*box.xy,e=smoothstep(box.zw*.5+.16,box.zw*.5-.1,abs(p-vec2(0,-.05)));if(abs(wp.x)>dim.x*.5+.01||wp.z<-.01||wp.z>dim.y+.01||wp.y<0.)discard;o=e.x*e.y*.5;}
 gl_FragColor=vec4(0,0,0,1.-pow(1.-min(o*k,.95),.55));}`;

export class Items {
  constructor(host) {
    const R = this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    R.setPixelRatio(1); R.setClearColor(0, 0); this.cv = R.domElement; this.cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; host.append(this.cv);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(60, 1, .05, 60); this.cam.rotation.order = 'YXZ';
    this.u = { T: { value: null }, ev: { value: 1 }, glow: { value: 1.6 }, dim: { value: new THREE.Vector2() }, O: { value: null }, amb: { value: 1 }, eye: { value: this.cam.position } };
    this.mats = new Map(); this.env = {}; this.out = {}; this.unit = new THREE.PlaneGeometry(1, 1); this.box = new THREE.BoxGeometry(1, 1, 1); this.g = new THREE.Group(); this.scene.add(this.g); this.pick = []; this.ray = new THREE.Raycaster();
    this.line = new THREE.MeshBasicMaterial({ color: '#e07a26' });
    this.black = this.toned(new THREE.MeshStandardMaterial({ color: '#141414', roughness: .4 }));
    this.cv.addEventListener('webglcontextlost', e => e.preventDefault());
  }
  toned(m) { return glow(m, this.u, true); }
  async light(n) {
    this.env[n] ||= Promise.all([img(`mebel/env-${n}.png`), decode(`mebel/out-${n}.jpg`, true)]).then(([a, b]) => {
      // jaqtı kartası: (mán / max)^(1/4); aldıńǵı jaq ortada
      const w = a.width, h = a.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(a, 0, 0);
      const d = g.getImageData(0, 0, w, h).data, f = new Float32Array(w * h * 4), m = ENV[n]; let s = 0, k = 0;
      for (let y = 0; y < h; y++) { const wt = Math.sin((y + .5) / h * Math.PI); for (let x = 0; x < w; x++) { const p = (y * w + (x + w / 4) % w) * 4, q = ((h - 1 - y) * w + x) * 4; for (let j = 0; j < 3; j++) f[q + j] = (d[p + j] / 255) ** 4 * m; f[q + 3] = 1; s += Math.min(4, f[q + 1]) * wt; k += wt; } }
      const t = new THREE.DataTexture(f, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
      const pm = new THREE.PMREMGenerator(this.r), e = pm.fromEquirectangular(t).texture; t.dispose(); pm.dispose();
      const o = tex(b); o.wrapS = THREE.RepeatWrapping; o.generateMipmaps = false; o.minFilter = THREE.LinearFilter; return { env: e, out: o, amb: s / k };
    }).catch(e => { delete this.env[n]; throw e; });
    return this.env[n];
  }
  async lut() { if (!this.u.T.value) { const t = tex(await img('pano/lut.png')); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.flipY = false; this.u.T.value = t; } }
  // aldın hámmesi júklenedi, keyin bir waqıtta almasadı
  kinds(L) { const need = new Set(L.items.map(i => i.k)); if (L.open.some(o => o.t === 'door')) need.add('door'); if (L.open.some(o => o.c)) need.add('curt'); return [...need]; }
  async load(L, night) { const need = this.kinds(L),  [e] = await Promise.all([this.light(night ? 'n' : 'd'), this.lut(), ...need.map(model)]); return e; }
  show(L, o) {
    this.L = L; this.o = o; const e = o.light; this.scene.environment = e.env; this.u.O.value = e.out; this.u.amb.value = e.amb; this.u.ev.value = 2 ** o.ev; this.u.glow.value = o.night ? 2.2 : 1.3; this.u.dim.value.set(L.w, L.d); this.build();
  }
  mat(k) { if (!this.mats.has(k)) this.mats.set(k, this.toned(model(k).ok.mat.clone())); return this.mats.get(k); }
  shadow(u) { const m = new THREE.ShaderMaterial({ vertexShader: SV, fragmentShader: SF, transparent: true, depthWrite: false, uniforms: { S: { value: null }, wall: { value: 0 }, k: { value: 1 }, box: { value: new THREE.Vector4() }, dim: this.u.dim, ...u } }); m.userData.tmp = true; return m; }
  wallAt(k, t, y, off = 0) { const { w, d } = this.L; return [[t - w / 2, y, off], [w / 2 - off, y, t], [w / 2 - t, y, d - off], [-w / 2 + off, y, d - t]][k]; }
  build() {
    const { L } = this, { H, mid } = this.o, g = this.g; g.traverse(x => { if (x.material?.userData.tmp) (this.old ||= []).push(x.material); }); g.clear(); this.pick = [];
    const hit = (sel, w, h, d, x, y, z, r) => { const m = new THREE.Mesh(this.box); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.y = r; m.updateMatrixWorld(true); m.userData.sel = sel; this.pick.push(m); };
    L.items.forEach((i, n) => {
      const m = model(i.k).ok, s = m.size, r = i.r * Math.PI / 180, q = new THREE.Group(), o = new THREE.Mesh(m.geo, this.mat(i.k)); seat(o, i, s, H); q.position.set(i.x, 0, i.y); q.rotation.y = r; q.add(o);
      if (i.k === 'rug') o.renderOrder = -2;
      if (m.shade) { const b = new THREE.Mesh(this.unit, this.shadow({ S: { value: m.shade } })); b.rotation.x = -Math.PI / 2; b.scale.set((s.w + 2 * s.s) * i.w / s.w, (s.d + 2 * s.s) * i.d / s.d, 1); b.position.y = .017; b.renderOrder = 1; q.add(b); }
      if (i.k === 'rug') { const b = new THREE.Mesh(this.unit, this.shadow({ wall: { value: 1 }, k: { value: .5 }, box: { value: new THREE.Vector4(i.w + .5, i.d + .5, i.w - .12, i.d - .12) } })); b.rotation.x = -Math.PI / 2; b.scale.set(i.w + .5, i.d + .5, 1); b.position.y = .001; b.renderOrder = 1; q.add(b); }
      g.add(q);
      const y0 = i.k === 'art' ? i.e : i.k === 'pend' ? H - .18 - i.h : 0; hit(['i', n], i.w, i.h, i.d, i.x, y0 + i.h / 2, i.y, r);
      // diywalǵa jaqın zattıń diywaldaǵı sayası
      const [hx, hy] = half(i), gap = [i.y - hy, L.w / 2 - i.x - hx, L.d - i.y - hy, L.w / 2 + i.x - hx];
      if (i.k !== 'rug' && i.k !== 'pend' && !i.k.startsWith('plant') && i.k !== 'flamp') gap.forEach((v, k) => { if (v > .2) return; const w = 2 * (k % 2 ? hy : hx), h = i.h, front = mid && k === 0 && Math.abs(i.x) < mid / 2 ? .122 : 0; for (const [a, b, c] of WALLS[i.k] || [[1, 0, 1]]) this.onWall(g, k, along(k, i.x, i.y, L.w, L.d), y0 + h * (b + c) / 2, w * a, h * (c - b), front + .003, (i.k === 'art' ? .5 : .75) * (1 - v / .25)); });
    });
    L.open.forEach((o, n) => {
      const c = o.x + o.w / 2, off = o.k === 0 && mid && c > (L.w - mid) / 2 - o.w / 2 && c < (L.w + mid) / 2 + o.w / 2 ? .126 : .009, q = new THREE.Group(); q.position.set(...this.wallAt(o.k, c, 0, off)); q.rotation.y = -o.k * Math.PI / 2; q.updateMatrixWorld(true);
      if (o.t === 'door') { const s = SIZE.door, m = new THREE.Mesh(model('door').ok.geo, this.mat('door')); m.scale.set(o.w / .86, o.h / 2.12, 1); m.position.z = s.d / 2 - .008; q.add(m); this.onWall(g, o.k, c, o.h / 2, o.w + .14, o.h + .1, off - .006, .35); }
      else {
        const tl = new THREE.Vector3(1, 0, 0).applyQuaternion(q.quaternion), nl = new THREE.Vector3(0, 0, -1).applyQuaternion(q.quaternion);
        const m = new THREE.ShaderMaterial({ vertexShader: WV, fragmentShader: WF, uniforms: { ...this.u, size: { value: new THREE.Vector2(o.w, o.h) }, tl: { value: tl }, nl: { value: nl }, n: { value: Math.max(1, Math.round(o.w / .92)) } } }); m.userData.tmp = true;
        const p = new THREE.Mesh(this.unit, m); p.scale.set(o.w, o.h, 1); p.position.set(0, o.y + o.h / 2, 0); q.add(p);
        if (o.c) {
          const s = SIZE.curt, top = Math.min(H - .2, o.y + o.h + .14), w = Math.min(.7, .22 + o.w * .17), len = o.k % 2 ? L.d : L.w;
          for (const a of [-1, 1]) { const m2 = new THREE.Mesh(model('curt').ok.geo, this.mat('curt')), room = a < 0 ? o.x : len - o.x - o.w, x = o.w / 2 + Math.min(w * .3, Math.max(0, room - .02)) - w / 2; m2.scale.set(w / s.w * a, (top - .02) / s.hi[1], .8); m2.position.set(a * x, 0, .1); q.add(m2); }
          const rod = new THREE.Mesh(this.box, this.black); rod.scale.set(Math.min(o.w + w * .8, o.w + 2 * Math.min(o.x, len - o.x - o.w)), .022, .022); rod.position.set(0, top, .1); q.add(rod);
        }
      }
      g.add(q); const [x, y, z] = this.wallAt(o.k, c, o.y + o.h / 2, .03); hit(['o', n], o.w, o.h, .1, x, y, z, -o.k * Math.PI / 2);
    });
    g.updateMatrixWorld(true); this.mark();
  }
  onWall(g, k, t, y, w, h, off, a) {
    const m = new THREE.Mesh(this.unit, this.shadow({ wall: { value: 1 }, k: { value: a }, box: { value: new THREE.Vector4(w + .4, h + .4, w, h) } })); m.position.set(...this.wallAt(k, t, y, off)); m.rotation.y = -k * Math.PI / 2; m.scale.set(w + .4, h + .4, 1); m.renderOrder = 1; g.add(m);
  }
  // tańlanǵan zattıń átirapındaǵı sızıq
  mark() {
    this.fr?.removeFromParent(); this.fr = null; const s = this.sel, L = this.L, o = s && (s[0] === 'i' ? L?.items : L?.open)?.[s[1]]; if (!o || this.quiet) return;
    const g = this.fr = new THREE.Group(), wall = s[0] === 'o' || o.k === 'art', w = o.w + .1, h = (wall ? o.h : o.d) + .1, t = .025;
    for (const [x, y, a, b] of [[0, h / 2, w + t, t], [0, -h / 2, w + t, t], [w / 2, 0, t, h], [-w / 2, 0, t, h]]) { const m = new THREE.Mesh(this.unit, this.line); m.position.set(x, y, 0); m.scale.set(a, b, 1); g.add(m); }
    if (s[0] === 'o') { g.position.set(...this.wallAt(o.k, o.x + o.w / 2, o.y + o.h / 2, .14)); g.rotation.y = -o.k * Math.PI / 2; }
    else if (wall) { g.position.set(o.x, o.e + o.h / 2, o.y); g.rotation.y = o.r * Math.PI / 180; g.translateZ(.04); }
    else { g.rotation.order = 'YXZ'; g.position.set(o.x, .03, o.y); g.rotation.set(-Math.PI / 2, o.r * Math.PI / 180, 0); }
    this.scene.add(g);
  }
  render(yaw, pitch, fov, cam, w, h) {
    if (this.cv.width !== w || this.cv.height !== h) this.r.setSize(w, h, false);
    const c = this.cam; c.position.set(0, 1.4, cam); c.rotation.set(pitch, -yaw, 0); c.fov = fov * 180 / Math.PI; c.aspect = w / h; c.updateProjectionMatrix(); c.updateMatrixWorld(true); this.r.render(this.scene, c); this.old?.forEach(m => m.dispose()); this.old = null;
  }
  // ekran noqatı (−1…1) astında ne bar
  at(x, y) {
    this.ray.setFromCamera(new THREE.Vector2(x, y), this.cam); const h = this.ray.intersectObjects(this.pick, false); if (!h.length) return null;
    const f = h.find(q => q.object.userData.sel[0] !== 'i' || this.L.items[q.object.userData.sel[1]].k !== 'rug') || h[0]; return { sel: f.object.userData.sel, p: f.point };
  }
  // súyrew: polda yamasa diywalda
  grab(hit) {
    const L = this.L, { H, mid } = this.o, s = hit.sel, o = (s[0] === 'i' ? L.items : L.open)[s[1]], R = this.ray.ray;
    if (s[0] === 'o' || o.k === 'art') {
      const wall = () => { let b = null; for (let k = 0; k < 4; k++) { const [ax, sg] = [['z', -1], ['x', 1], ['z', 1], ['x', -1]][k], at = [0, L.w / 2, L.d, -L.w / 2][k], d = R.direction[ax]; if (d * sg <= 1e-4) continue; const t = (at - R.origin[ax]) / d; if (t > 0 && (!b || t < b.t)) b = { t, k, p: R.at(t, new THREE.Vector3()) }; } return b; };
      if (s[0] === 'o') { const c = wall(), dx = along(o.k, hit.p.x, hit.p.z, L.w, L.d) - o.x, dy = c.p.y - o.y; return () => { const q = wall(); if (!q) return; o.y = q.p.y - dy; moveOpen(o, q.p.x, q.p.z, dx, L.w, L.d, H); }; }
      const c = wall(), dy = c.p.y - o.e, dx = o.x - c.p.x, dz = o.y - c.p.z; return () => { const q = wall(); if (!q) return; o.e = q.p.y - dy; move(o, q.p.x + (q.k === c.k ? dx : 0), q.p.z + (q.k === c.k ? dz : 0), L.w, L.d, H, mid); };
    }
    const y = Math.min(.95, hit.p.y), on = () => { if (R.direction.y > -.03) return null; const t = (y - R.origin.y) / R.direction.y; return t > 0 && t < 14 ? R.at(t, new THREE.Vector3()) : null; }, a = on() || hit.p, dx = o.x - a.x, dz = o.y - a.z;
    return () => { const q = on(); if (q) move(o, q.x + dx, q.z + dz, L.w, L.d, H, mid); };
  }
}
