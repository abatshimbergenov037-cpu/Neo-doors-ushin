/* TAYHU 3D — 360° foto bólme. Bólme aldın ala render etilgen (pano/<saxna>-<túr>-<d|n>.jpg), al panel, profil
   hám reyka usı jerde qoyıladı: L — sol jerdegi jaqtı, M — maska (r: panel/reyka, g: profil, b: basqa diywallar). */
import { decode } from './decode.js';
import { LEN, TONE, TEX, layers, slices, setCut } from './glsl.js';
import { Resizer, BASE } from './resize.js';
import { Items, fine } from './items.js';
import * as Ceil from './ceil.js';
const V = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const F = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D A,L,M,T,P,B;uniform vec2 res,rot;uniform float fov,lmax,ev;uniform int mix_;uniform vec3 prof,slat,ap;
out vec4 o;const vec3 C=vec3(0,-3.55,1.4);
${TONE}
${TEX}
void main(){
 vec2 s=(gl_FragCoord.xy*2.-res)/res.y*tan(fov*.5);vec3 d=normalize(vec3(s.x,1,s.y));
 float c=cos(rot.y),n=sin(rot.y);d=vec3(d.x,d.y*c-d.z*n,d.y*n+d.z*c);c=cos(rot.x);n=sin(rot.x);d=vec3(d.x*c+d.y*n,-d.x*n+d.y*c,d.z);
 vec2 uv=vec2(atan(d.x,d.y)/6.2831853+.5,acos(clamp(d.z,-1.,1.))/3.14159265);
 vec3 a=textureLod(A,uv,0.).rgb,m=textureLod(M,uv,0.).rgb;vec3 l=pow(textureLod(L,uv,0.).rgb,vec3(2.2))*lmax;
 float ty=(-.008-C.y)/max(d.y,1e-4);vec2 w=C.xz+d.xz*ty,pp=C.xz+d.xz*((-.122-C.y)/max(d.y,1e-4));
 // basqa diywallar: nur qaysısına barıp tiredi
 float tx=2.44/max(abs(d.x),1e-4),tb=1.85/max(-d.y,1e-4);vec3 h=C+d*min(tx,tb);
 vec3 kP=tex(P,w.x+(mix_==2||mix_==3?1.22:2.44),w.y),kB=tex(B,w.x+(mix_==3&&w.x>0.?-1.22:2.44),w.y),kV=tex(P,pp.x+1.22,pp.y),kS=tex(P,tb<tx?2.44-h.x:(h.x>0.?-h.y:h.y+5.4),h.z);
 vec3 k=kP;
 if(mix_==1)k=(abs(pp.x)<1.225&&pp.y>.095&&pp.y<2.705)?kV:kB;
 else if(mix_==2)k=abs(w.x)<1.22?kP:slat;
 else if(mix_==3)k=abs(w.x)<1.22?kP:kB;
 a+=m.r*(tone(l*k)-tone(l*.5))+m.g*(tone(l*prof)-tone(l*.8));
 if(mix_==4){float e=fract((tb<tx?2.44-h.x:(h.x>0.?-h.y:h.y+5.4))/1.22)*1.22;e=min(e,1.22-e);kS=mix(prof*.6,kS,smoothstep(.002,.004+fwidth(h.z)*.5,e));a+=m.b*(tone(l*kS)-tone(l*ap));}
 o=vec4(clamp(a,0.,1.),1);}`;
export const PROF = { gold: [.78, .53, .26], silver: [.8, .81, .83], black: [.03, .03, .033], none: [.12, .11, .1], bare: [.74, .71, .66] };
// foto rejimindegi pollar: floors/<id>.jpg hám bir súwrettiń eni, metr
export const FLOORS = { oak: 2, walnut: 2, wenge: 2, grey: 2, white: 2, parket: 1.5, marble: 1.6, graphite: 1.6, beton: 2.4 };
const SLAT = { 'sl-walnut': [.165, .078, .04], 'sl-oak': [.95, .66, .38], 'sl-black': [.03, .03, .033], 'sl-white': [1.45, 1.4, 1.3] };
const MIX = { full: 0, portal: 1, slat: 2, duo: 3, all: 4, cut: 5 };
const TEXS = ['A', 'L', 'M', 'T', 'P', 'B', 'H', 'HL', 'HM', 'I', 'Q', 'tmp', 'FL', 'FT', 'Z', 'CT'];   // CT — potolok paneli
// tekstura túri: k — sheti kesilgen, r — eni qaytalanadı, p — panel, f — pol
const KIND = { T: 'k', P: 'p', B: 'p', FT: 'f', CT: 'p' }, SPARE = 16;
const small = matchMedia('(pointer: coarse)').matches || (navigator.deviceMemory || 8) <= 4, ROOM = (small ? 230 : 700) * 1e6;   // teksturalar ushın orın, bayt
const tick = () => new Promise(ok => { const t = setTimeout(ok, 60); requestAnimationFrame(() => { clearTimeout(t); ok(); }); });
const rad = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Pano {
  constructor(host) {
    const cv = this.cv = document.createElement('canvas'), gl = this.gl = cv.getContext('webgl2', { antialias: false, depth: true, preserveDrawingBuffer: false });
    if (!gl) throw new Error('webgl2');
    host.append(cv); this.host = host;
    this.VERT = V; this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.main = this.program(V, F);
    this.slot = {}; this.store = new Map(); this.line = Promise.resolve(); this.clock = 0; this.sharp = null; this.step = 1; this.yaw = 0; this.pitch = 0; this.zoom = 1; this.vy = this.vp = 0; this.busy = 0; this.ready = false;
    this.controls();
    new ResizeObserver(() => this.draw()).observe(host);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ready = false; });
    cv.addEventListener('webglcontextrestored', () => location.reload());
  }
  program(v, f) {
    const gl = this.gl, sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(), u = {}; gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); }
    TEXS.forEach((k, i) => u[k] && gl.uniform1i(u[k], i));
    return { p, u };
  }
  // bir ret júklengen tekstura este qaladı: aldıńǵı dizaynǵa qaytıw birden boladı
  tex(k, src) {
    const kind = KIND[k] || 'r', key = kind + src; let e = this.store.get(key);
    if (!e) { e = { key, src, t: null, bytes: 0, hold: 0 }; this.store.set(key, e); e.p = decode(src).then(im => (this.line = this.line.then(() => this.upload(e, kind, im)))).then(() => e).catch(x => { this.store.delete(key); throw x; }); }
    e.at = ++this.clock; return e;
  }
  async upload(e, kind, im) {
    // úlken súwretler hár kadrda birewden jiberiledi: ekran toqtap qalmaydı
    if (im.width * im.height > 3e6) await tick();
    const gl = this.gl, pan = kind === 'p' || kind === 'f', t = gl.createTexture(), max = gl.getParameter(gl.MAX_TEXTURE_SIZE); let s = im;
    if (im.width > max) { s = document.createElement('canvas'); s.width = max; s.height = max * im.height / im.width; s.getContext('2d').drawImage(im, 0, 0, s.width, s.height); }
    gl.activeTexture(gl.TEXTURE0 + SPARE); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, kind === 'r' || kind === 'f' ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, kind === 'f' ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pan ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (pan) { gl.generateMipmap(gl.TEXTURE_2D); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
    gl.bindTexture(gl.TEXTURE_2D, null); e.bytes = s.width * s.height * (pan ? 5.4 : 4); e.t = t; im.close?.();
  }
  bind(k, e) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + TEXS.indexOf(k)); gl.bindTexture(gl.TEXTURE_2D, e.t); this.slot[k] = e; }
  // barmaq astında jılısıp turǵan naǵıs: jeńil súwret tuwrı videokartaǵa beriledi, tolıǵın keyin show() qoyadı
  patch(k, im) {
    const gl = this.gl, T = this.pt ||= {}, t = T[k] ||= gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + TEXS.indexOf(k)); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [n, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, n, v);
    this.slot[k] = {}; this.draw();
  }
  // orın tolsa, eń kópten beri kerek bolmaǵan úlken teksturalar óshiriledi
  trim() {
    const use = new Set(Object.values(this.slot)), a = [...this.store.values()].filter(e => e.t); let n = a.reduce((v, e) => v + e.bytes, 0);
    for (const e of a.filter(e => !use.has(e) && !e.hold).sort((p, q) => (q.bytes > 1e7) - (p.bytes > 1e7) || p.at - q.at)) { if (n <= ROOM) break; this.gl.deleteTexture(e.t); this.store.delete(e.key); n -= e.bytes; }
  }
  // aldın jeńil (2048) nusqası shıǵadı, keyin tolıǵı onıń ornına qoyıladı; sharp — tolıǵı qoyılǵanda pitedi
  async show(o) {
    const my = ++this.busy, late = () => my !== this.busy; let end; this.sharp = new Promise(ok => { end = ok; });
    try {
      const w = await this.want(o); if (late()) return end(), false;
      const have = k => this.store.get('r' + w.full[k])?.t, all = have('A') && have('L') && have('M');
      if (!all) {
        const q = await this.apply(o, { ...w.rest, ...w.fast }, w, late).catch(e => (console.warn(e), null));
        if (q === false) return end(), false;
        if (q) { setTimeout(() => late() ? end() : this.apply(o, { ...w.rest, ...w.full }, w, late).catch(e => console.warn(e)).then(end), 120); return true; }
      }
      const q = await this.apply(o, { ...w.rest, ...w.full }, w, late); end(); return q;
    } catch (e) { end(); throw e; }
  }
  // súwret túsiriwden aldın: ekrandaǵı tolıq nusqa ekenine isenim
  async full() { for (let q; q !== this.sharp;) await (q = this.sharp); await this.extra; }
  // keyin kerek bolatuǵın jeńil súwretlerdi aldın ala júklep qoyıw
  async warm(ids, more = []) { for (const u of [...ids.flatMap(i => ['s', 'ls', 'ms'].map(x => `pano/${i}-${x}.webp`)), ...more]) await fetch(u, { priority: 'low' }).then(r => r.blob()).catch(() => {}); }
  async want(o) {
    const meta = this.meta ||= await (await fetch('pano/meta.json')).json();
    o.day = false;
    // óz jaylasıwı bar bólme: bos bólme fotosı, mebel-esik-ayna ústine salınadı
    const lay = o.lay; if (lay) o.id = 'bos' + o.id.slice(o.id.indexOf('-'));
    if (!meta[o.id] && meta[o.id.replace(/n$/, 'd')]) { o.id = o.id.replace(/n$/, 'd'); o.day = true; }
    const at = `pano/${o.id}`, want = { T: 'pano/lut.png', P: o.p.img, B: o.b.img };
    // basqa ólshem: mebelsiz qabat hám tereńlik toru da kerek
    const fl = FLOORS[o.floor], sz = o.size, big = !!lay || LEN.panel < (sz?.h || 3) - .005 || o.mix === 'slat' && LEN.rail < (sz?.h || 3) - .18 || !!fl || !!o.ceil || !!o.stretch || !!o.cut || !!sz && Object.keys(BASE).some(k => Math.abs(sz[k] - BASE[k]) > .005), sc = o.id.split('-')[0], v = o.id.startsWith('tv-portal') ? 'tvp' : sc;
    if (big) Object.assign(want, { H: `pano/${o.id}-h.jpg`, HL: `pano/${o.id}-hl.jpg`, HM: `pano/${o.id}-hm.png`, I: `pano/${v}-i.png` });
    if (lay) want.H = want.HL = want.HM = 'pano/lut.png';
    if (big) want.CT = o.ceil?.img || o.p.img;   // potolok aq bolsa da orın bos turmaydı
    if (fl) Object.assign(want, { FL: `pano/${sc}-${o.id.slice(-1)}-f.jpg`, FT: `floors/${o.floor}.jpg` });
    return { full: { A: at + '.webp', L: at + '-l.webp', M: at + '-m.webp' }, fast: { A: at + '-s.webp', L: at + '-ls.webp', M: at + '-ms.webp' }, rest: want, meta, lay, fl, sz, big, sc, v };
  }
  async apply(o, want, { meta, lay, fl, sz, big, sc, v }, late) {
    const zk = o.cut ? o.cut.imgs.join() : this.zk, cz = zk !== this.zk ? await slices(o.cut.imgs, u => decode(u)) : null;
    const got = Object.entries(want).map(([k, u]) => [k, this.tex(k, u)]); got.forEach(([, e]) => e.hold++);
    const [net] = await Promise.all([big && this.net !== v && (lay ? new ArrayBuffer(0) : fetch(`pano/${v}-v.bin`).then(r => { if (!r.ok) throw new Error(v); return r.arrayBuffer(); })), ...got.map(([, e]) => e.p)]).finally(() => got.forEach(([, e]) => e.hold--));
    const keep = got.map(([, e]) => e); keep.forEach(e => e.hold++);
    const light = lay ? await (this.items ||= new Items(this.host)).load(lay, o.id.endsWith('n')).finally(() => keep.forEach(e => e.hold--)) : (keep.forEach(e => e.hold--), null);
    if (late()) return false;
    const ch = got.filter(([k, e]) => this.slot[k] !== e).map(([k, e]) => (this.bind(k, e), k)); this.trim();
    const m = meta[o.id];
    if (big) {
      if (!this.zt || cz) { this.zt = layers(this.gl, TEXS.indexOf('Z'), this.zt, cz || [], small); this.zk = zk; }
      this.rs ||= new Resizer(this);
      if (net) { this.rs.mesh(net); this.net = v; }
      if (ch.includes('A') || ch.includes('H')) this.rs.low();
      this.rs.size(sc, sz);
    }
    this.lay = lay; if (this.items) this.items.cv.style.display = lay ? '' : 'none'; if (lay) this.items.show(lay, { light, ev: m.ev, night: o.id.endsWith('n'), H: o.size.h, mid: o.mid || 0 });
    // natyajnoy potolok: tuwrı múyeshler dizimi
    const st = o.stretch, lin = c => c.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), cr = new Float32Array(192), ct = new Float32Array(48);
    // lyustra: saqıynalar, sharlar, sımlar
    const lu = st?.lust && Ceil.lustre(st.lust, o.size.h, st.lsc, st.ld), lr = new Float32Array(12), lb = new Float32Array(28), lw = new Float32Array(42);
    if (lu) { lu.rings.forEach((r, i) => lr.set(r, i * 4)); lu.balls.forEach((r, i) => lb.set(r, i * 4)); lu.wires.forEach((r, i) => lw.set(r, i * 6)); }
    st?.R.forEach((r, i) => { cr.set([r.x, r.y, r.hx, r.hy], i * 4); ct[i] = r.t; });
    this.cut = o.cut; this.big = big; this.set = u => {
      const gl = this.gl; gl.uniform1f(u.lmax, m.lmax); gl.uniform1f(u.sl, LEN.panel); gl.uniform1f(u.rl, LEN.rail); gl.uniform1f(u.ev, 2 ** m.ev); gl.uniform1i(u.mix_, MIX[o.mix]); gl.uniform3fv(u.prof, PROF[o.prof]); gl.uniform3fv(u.slat, SLAT[o.slat]); gl.uniform3f(u.ap, .8148, .7758, .7011);
      if (u.seam) gl.uniform1f(u.seam, o.prof === 'bare' ? 0 : 1);
      setCut(gl, u, o.cut);
      if (u.ck) {
        gl.uniform4f(u.ck, st ? 3 : o.ceil ? o.ceil.slat ? 2 : 1 : 0, o.ceil?.dir ? 1 : 0, st && !st.white ? 1 : 0, o.id.endsWith('n') ? 1 : .62); gl.uniform3fv(u.cc, st ? lin(st.canvas) : SLAT[o.ceil?.id] || SLAT['sl-walnut']);
        gl.uniform1i(u.cn, st ? st.R.length : 0); if (st) { gl.uniform4fv(u.cr, cr); gl.uniform4fv(u.ct, ct); gl.uniform3fv(u.cl, st.line); }
        if (u.lu) { gl.uniform4f(u.lu, lu ? lu.rings.length : 0, lu ? lu.balls.length : 0, lu ? lu.wires.length : 0, lu ? lu.cap : 0); if (lu) { gl.uniform4f(u.lp, st.lpos[0], st.lpos[1], lu.tube, lu.bound); gl.uniform4fv(u.lr, lr); gl.uniform4fv(u.lb, lb); gl.uniform3fv(u.lw, lw); } } gl.uniform4f(u.cg, ...(st?.glow || [0, 0, 0]), st?.glow ? 1 : 0);
      }
      if (u.fk) gl.uniform2f(u.fk, fl || 0, fl ? meta[`${sc}-${o.id.slice(-1)}-f`] : 0);
    };
    if (lay) { this.extra = fine(this.items.kinds(lay)).then(x => { if (x) this.draw(); }); } else this.extra = null;
    this.ready = true; this.draw(); return true;
  }
  // aldıńǵı diywal keń ekranda tolıq, telefonda biyikligi menen sıyadı
  fov(a) { const h = 2 * Math.atan((this.big ? this.rs.wide : Math.tan(41 * rad)) / a); return clamp(clamp(h, 50 * rad, 78 * rad) / this.zoom, 22 * rad, 95 * rad); }
  paint(w, h) {
    const gl = this.gl, fov = this.fov(w / h), set = u => { gl.uniform2f(u.res, w, h); gl.uniform2f(u.rot, this.yaw, this.pitch); gl.uniform1f(u.fov, fov); this.set(u); };
    gl.viewport(0, 0, w, h);
    if (this.lay) this.items.render(this.yaw, this.pitch, fov, this.rs.F.cam, w, h);
    if (this.big) return this.rs.paint(w, h, set);
    gl.useProgram(this.main.p); set(this.main.u); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  draw() {
    if (this.raf) return;
    this.raf = requestAnimationFrame(now => {
      this.raf = 0; const go = this.pace(now);
      if (this.to) { const t = this.to, e = .16; this.yaw += (t[0] - this.yaw) * e; this.pitch += (t[1] - this.pitch) * e; this.zoom += (t[2] - this.zoom) * e; if (Math.abs(t[0] - this.yaw) + Math.abs(t[1] - this.pitch) + Math.abs(t[2] - this.zoom) < .002) { [this.yaw, this.pitch, this.zoom] = t; this.to = null; } this.draw(); }
      else if (!this.held && Math.abs(this.vy) + Math.abs(this.vp) > .0003) { this.turn(this.vy, this.vp); this.vy *= .93; this.vp *= .93; this.draw(); }
      if (!this.ready) return;
      const k = Math.min(devicePixelRatio || 1, 2) * (go ? this.step : 1), w = Math.round(this.host.clientWidth * k), h = Math.round(this.host.clientHeight * k);
      if (!w || !h) return;
      if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
      this.paint(w, h);
    });
  }
  // kúshsiz telefonda qozǵalıp turǵanda súwret jeńillenedi, toqtaǵanda tolıq anıqlıqta salınadı
  pace(now) {
    const go = !!this.to || this.held || Math.abs(this.vy) + Math.abs(this.vp) > .0003, d = now - (this.was || 0); this.was = now; clearTimeout(this.calm);
    if (!go) { this.mean = 0; return false; }
    if (this.mean && !this.still) { this.mean = this.mean * .85 + Math.min(d, 80) * .15; if (this.mean > 27 && this.step > .5) { this.step = this.step > .8 ? .72 : .5; this.mean = 17; } } else this.mean = 17;
    const rest = () => { if (this.to || !this.held || performance.now() - this.act < 240 + 2 * Math.min(d, 600)) { this.calm = setTimeout(rest, 250); return; } this.still = true; this.draw(); };
    if (this.step < 1) this.calm = setTimeout(rest, 250);
    if (this.still) { this.still = false; return false; } return true;
  }
  // k diywalda bir piksel neshe metr
  scale(k = 0) { const a = this.host.clientWidth / this.host.clientHeight; return 2 * Math.tan(this.fov(a) / 2) * (this.big ? k % 2 ? this.rs.s.w / 2 : k ? this.rs.s.d - this.rs.F.cam : this.rs.F.cam : 3.55) / this.host.clientHeight; }
  // k diywaldaǵı noqat (t — diywal boylap, z — biyiklik) ekranda qay jerde: [0…1, 0…1]
  spot(k, t, z) {
    const a = this.host.clientWidth / this.host.clientHeight, f = Math.tan(this.fov(a) / 2), { w, d } = this.big ? this.rs.s : BASE, m = this.big ? this.rs.F.cam : 3.55, [ca, sa, cp, sp] = [Math.cos(this.yaw), Math.sin(this.yaw), Math.cos(this.pitch), Math.sin(this.pitch)];
    const [x, y] = [[t - w / 2, -m], [w / 2, t - m], [w / 2 - t, d - m], [-w / 2, d - t - m]][k], h = z - 1.4, e = x * sa * cp + h * sp - y * ca * cp, q = Math.max(.05, e);
    return [((x * ca + y * sa) / q / f / a + 1) / 2, (1 - (-x * sa * sp + h * cp + y * ca * sp) / q / f) / 2, e];
  }
  turn(a, b) { this.yaw += a; this.pitch = clamp(this.pitch + b, -80 * rad, 80 * rad); }
  // k diywaldaǵı noqatqa qaraw
  face(k, t, z) {
    const { w, d } = this.big ? this.rs.s : BASE, m = this.big ? this.rs.F.cam : 3.55, [x, y] = [[t - w / 2, -m], [w / 2, t - m], [w / 2 - t, d - m], [-w / 2, d - t - m]][k], n = Math.PI * 2, a = Math.atan2(x, -y);
    this.vy = this.vp = 0; this.to = [a + Math.round((this.yaw - a) / n) * n, clamp(Math.atan2(z - 1.4, Math.hypot(x, y)) * .6, -.5, .5), 1]; this.draw();
  }
  // potolokqa qaraw / bólmege qaytıw
  up(on) { this.vy = this.vp = 0; this.to = [this.yaw, on ? .8 : 0, on ? .75 : 1]; this.draw(); }
  look(k) { const n = Math.PI * 2, t = [0, 1, 2, 3][k] * Math.PI / 2, y = t + Math.round((this.yaw - t) / n) * n; this.vy = this.vp = 0; this.to = [y, k ? -.03 : 0, k ? .75 : 1]; this.draw(); }
  view(v) {
    const n = Math.PI * 2, y = Math.round(this.yaw / n) * n;
    this.vy = this.vp = 0; this.to = v === 'wall' ? [y, 0, 1.45] : v === 'back' ? [y + Math.PI, -.05, this.big && this.rs.s.d < 4.6 ? .65 : .85] : [y, 0, 1]; this.draw();
  }
  controls() {
    const c = this.cv, P = new Map(); let gap = 0, drag = null, tap = null;
    const aim = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }, end = () => { if (!drag) return; const d = drag; drag = null; if (d.moved) this.onlay?.(true); };
    c.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab';
    c.onpointerdown = e => {
      c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]);
      // tańlanǵan zattı súyrewge boladı; tańlanbaǵanı basılǵanda tek tańlanadı
      if (P.size > 1) { end(); tap = null; } else if (this.lay && this.ready) { const h = this.items.at(...aim(e)), s = this.items.sel; tap = { h, x: e.clientX, y: e.clientY }; if (h && s && h.sel.join() === s.join()) drag = { f: this.items.grab(h) }; }
      this.held = true; this.to = null; this.vy = this.vp = 0; gap = 0; c.style.cursor = 'grabbing'; };
    c.onpointermove = e => {
      const q = P.get(e.pointerId); if (!q) return; this.act = performance.now();
      const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 7) tap = null;
      if (drag) { if (tap) return; drag.moved = true; this.items.at(...aim(e)); drag.f(); this.items.build(); this.onlay?.(false); this.draw(); return; }
      if (P.size === 2) { const [a, b] = [...P.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) this.zoom = clamp(this.zoom * g / gap, .65, 3); gap = g; }
      else { const k = this.fov(c.clientWidth / c.clientHeight) / c.clientHeight; this.vy = -dx * k; this.vp = dy * k; this.turn(this.vy, this.vp); this.at = e.timeStamp; }
      this.draw();
    };
    const up = e => { P.delete(e.pointerId); gap = 0; end(); if (tap && e.type === 'pointerup') this.onpick?.(tap.h?.sel || null); tap = null; if (!P.size) { this.held = false; if (e.timeStamp - this.at > 80) this.vy = this.vp = 0; c.style.cursor = 'grab'; this.draw(); } };
    c.onpointerup = up; c.onpointercancel = up;
    c.addEventListener('wheel', e => { e.preventDefault(); this.to = null; this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * .001), .65, 3); this.draw(); }, { passive: false });
    c.tabIndex = 0;
    c.onkeydown = e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (k) { e.preventDefault(); this.to = null; this.turn(...k); this.draw(); } };
  }
  shot(w) {
    const c = this.cv, a = c.width, b = c.height, h = Math.round(w * b / a), out = document.createElement('canvas'), g = out.getContext('2d'), it = this.lay && this.items;
    if (it) { it.quiet = true; it.mark(); }
    c.width = w; c.height = h; out.width = w; out.height = h; this.paint(w, h); g.drawImage(c, 0, 0); if (it) g.drawImage(it.cv, 0, 0);
    if (it) { it.quiet = false; it.mark(); }
    c.width = a; c.height = b; this.paint(a, b); return out.toDataURL('image/jpeg', .93);
  }
}
