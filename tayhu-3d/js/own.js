/* TAYHU 3D — «Óz bólmem»: klienttiń óz fotosındaǵı diywalǵa panel qoyıw. Foto tek usı qurılmada qaladı.
   4 múyesh → gomografiya; diywaldıń óz jaqtısı fotodan alınıp panelge ótedi; mebeldiń ústi sıpırıp ashıladı. */
import { TEX, CUT, LEN, layers, slices, setCut } from './glsl.js';
const V = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`;
const F = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D Ph,Sh,Mk,P,B;uniform mat3 hm;uniform vec2 dim;uniform int mix_;uniform vec3 prof,slat;uniform float line,on;in vec2 uv;out vec4 o;
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
${TEX}
${CUT}
// zona ishindegi panel: aldın pútin listler, sońında qalǵanı, s — eń jaqın tigis
vec3 list(sampler2D t,float x,float w,float z,out float s){float n=max(1.,ceil(w/1.22-.0041)),j=clamp(floor(x/1.22),0.,n-1.),q=x-j*1.22,r=row(z);s=min(q,j<n-1.?1.22-q:w-x);if(z>.3)s=min(s,min(r,sl-r));return tex(t,span(t)>1.?x:min(q,1.219),r);}
void main(){
 vec3 ph=texture(Ph,uv).rgb,q=hm*vec3(uv,1);vec2 w=q.xy/q.z;vec2 p=vec2(w.x*dim.x,(1.-w.y)*dim.y),fw=fwidth(p)+1e-5;
 vec2 e=min(p,dim-p)/fw;float a=clamp(min(e.x,e.y)+.5,0.,1.)*step(0.,q.z)*(1.-texture(Mk,uv).r)*on;
 float W=dim.x,m=min(2.44,W-.64)*.5,x=p.x-W*.5,s=9.,s2,g=1.,gl=0.;vec3 k,kB;float jr=rj(p.y,dim.y,fw.y*.5);
 if(mix_==5){float kd;k=cut(0,p.x,p.y,dim.y,kd,s);a*=step(.5,kd);}
 else if(mix_==1){m=min(2.44,W-.3)*.5;float t=dim.y-.28,b=.1;k=list(P,x+m,2.*m,p.y,s);kB=list(B,p.x,W,p.y,s2);
  vec2 d2=vec2(abs(x)-m,abs(p.y-(t+b)*.5)-(t-b)*.5);float d=length(max(d2,0.))+min(max(d2.x,d2.y),0.);
  float c=smoothstep(-fw.x,fw.x,d);k=mix(k,kB,c);s=mix(min(s,-d),s2,step(0.,d));g=mix(1.,.55+.45*smoothstep(0.,.05,d),c);gl=c*exp(-max(d,0.)*9.);}
 else if(mix_==2||mix_==3){bool c=abs(x)<m;vec3 kP=list(P,x+m,2.*m,p.y,s);
  if(mix_==3)kB=list(B,x<0.?p.x:x-m,W*.5-m,p.y,s2);else{float u=fract((abs(x)-m)/.0425),f=clamp(fw.x/.0425,0.,1.);kB=slat*jr;s2=9.;g=c?1.:mix(mix(.16,1.,smoothstep(.0,.08,u)*(1.-smoothstep(.62,.72,u)))*(.9+.2*u),.68,smoothstep(.3,.9,f));}
  k=c?kP:kB;s=c?s:s2;s=min(s,abs(abs(x)-m));}
 else k=list(P,p.x,W,p.y,s);
 vec3 l=texture(Sh,uv).rgb*2.;k=mix(k,prof,(1.-smoothstep(.0035-fw.x*.5,.0035+fw.x*.5,s))*min(1.,.007/fw.x+.25)*line);
 vec3 z=k*l*g+k*gl*vec3(1.1,.78,.45)*.7;z=z/(1.+max(z-.85,0.));
 o=vec4(mix(ph,enc(clamp(z,0.,1.)),a),1);}`;
const N = ['Ph', 'Sh', 'Mk', 'P', 'B', 'Z'], MIX = { full: 0, all: 0, portal: 1, slat: 2, duo: 3, cut: 5 };
const l1 = c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('img')); i.src = src; });
// birlik kvadrat → tórt múyesh (l-joq, o-joq, o-tóm, l-tóm); shader ushın kerisi kerek
function homo(q) {
  const [[a, b], [c, d], [e, f], [g, h]] = q, x1 = c - e, x2 = g - e, sx = a - c + e - g, y1 = d - f, y2 = h - f, sy = b - d + f - h, D = x1 * y2 - x2 * y1 || 1e-9;
  const u = (sx * y2 - x2 * sy) / D, v = (x1 * sy - sx * y1) / D, m = [c - a + u * c, g - a + v * g, a, d - b + u * d, h - b + v * h, b, u, v, 1];
  const [A, B, C, E, G, H, I, J, K] = m;
  const r = [G * K - H * J, C * J - B * K, B * H - C * G, H * I - E * K, A * K - C * I, C * E - A * H, E * J - G * I, B * I - A * J, A * G - B * E], det = A * r[0] + B * r[3] + C * r[6];
  return r.map(z => z / det);
}
// diywaldaǵı noqat (0…1, joqarıdan) → fotodaǵı orın
export function onPhoto(q, s, t) {
  const [[a, b], [c, d], [e, f], [g, h]] = q, x1 = c - e, x2 = g - e, sx = a - c + e - g, y1 = d - f, y2 = h - f, sy = b - d + f - h, D = x1 * y2 - x2 * y1 || 1e-9, u = (sx * y2 - x2 * sy) / D, v = (x1 * sy - sx * y1) / D, w = u * s + v * t + 1;
  return [((c - a + u * c) * s + (g - a + v * g) * t + a) / w, ((d - b + u * d) * s + (h - b + v * h) * t + b) / w];
}
const inside = (q, x, y) => q.every(([a, b], i) => { const [c, d] = q[(i + 1) % 4]; return (c - a) * (y - b) - (d - b) * (x - a) > 0; });

export class Own {
  constructor(host, moved, sized) {
    this.host = host; this.moved = moved; this.q = null; this.strokes = []; this.brush = false; this.slot = {};
    const cv = this.cv = document.createElement('canvas'), gl = this.gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('webgl2');
    this.box = document.createElement('div'); this.box.className = 'ownbox'; this.box.append(cv); host.prepend(this.box);
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, V)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(p); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
    this.u = Object.fromEntries(['hm', 'dim', 'mix_', 'prof', 'slat', 'line', 'on', 'zn', 'zc', 'zh', 'sl', 'rl'].map(k => [k, gl.getUniformLocation(p, k)]));
    N.forEach((k, i) => gl.uniform1i(gl.getUniformLocation(p, k), i));
    this.mask = document.createElement('canvas');
    this.pins = [0, 1, 2, 3].map(i => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pin'; b.setAttribute('aria-label', ['Сол жоқары', 'Оң жоқары', 'Оң төмен', 'Сол төмен'][i] + ' мүйеш');
      b.onpointerdown = e => { b.setPointerCapture(e.pointerId); const r = this.box.getBoundingClientRect(), o = [e.clientX - r.left - this.q[i][0] * r.width, e.clientY - r.top - this.q[i][1] * r.height]; b.onpointermove = v => { this.pin(i, (v.clientX - r.left - o[0]) / r.width, (v.clientY - r.top - o[1]) / r.height); this.loupe(i); }; };
      b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; this.lens.hidden = true; };
      b.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); this.pin(i, this.q[i][0] + d[0] * .001, this.q[i][1] + d[1] * .001); this.loupe(i); } }; b.onblur = () => { this.lens.hidden = true; };
      this.box.append(b); return b;
    });
    // diywaldıń eni (joqarı shette) hám biyikligi (shep shette) — fotonıń ústinde jazıladı
    this.sz = { w: 'Ени', h: 'Бийиклиги' }; for (const k in this.sz) {
      const l = document.createElement('label'), s = document.createElement('span'), i = document.createElement('input'), m = document.createElement('span'); l.className = 'sz'; s.textContent = this.sz[k]; m.textContent = 'м';
      i.id = 'own' + k; i.inputMode = 'decimal'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Дийўалдың ' + this.sz[k].toLowerCase() + ', метр'); i.onfocus = () => i.select(); i.onkeydown = e => { if (e.key === 'Enter') i.blur(); }; i.onchange = () => sized?.(k, i);
      l.append(s, i, m); this.box.append(l); this.sz[k] = l;
    }
    this.lens = document.createElement('canvas'); this.lens.className = 'lens'; this.lens.width = this.lens.height = 280; this.lens.hidden = true; this.box.append(this.lens);
    cv.onpointerdown = e => { if (!this.brush || !this.photo) return; cv.setPointerCapture(e.pointerId); const s = { r: this.size || .03, p: [] }; this.strokes.push(s); const add = v => { const r = cv.getBoundingClientRect(); s.p.push([+((v.clientX - r.left) / r.width).toFixed(4), +((v.clientY - r.top) / r.height).toFixed(4)]); this.paintMask(); }; add(e); cv.onpointermove = add; };
    cv.onpointerup = cv.onpointercancel = () => { cv.onpointermove = null; };
    new ResizeObserver(() => this.fit()).observe(host);
  }
  pin(i, x, y) {
    const q = this.q.map(v => [...v]); q[i] = [Math.min(1.3, Math.max(-.3, x)), Math.min(1.3, Math.max(-.3, y))];
    // tórtmúyesh dóńes bolıp qalsın
    if (!q.every((a, k) => { const b = q[(k + 1) % 4], c = q[(k + 2) % 4]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > .0015; })) return;
    this.q = q; this.place(); this.dirty = true; this.draw(); this.moved?.();
  }
  // lupa: múyesh astındaǵı taza foto 4 ese úlken, panelsiz
  loupe(i) {
    const l = this.lens, g = l.getContext('2d'), W = this.box.clientWidth, H = this.box.clientHeight, N = 280, k = 8, P = this.photo, [x, y] = this.q[i], r = N / k / 2, at = ([a, b]) => [N / 2 + (a - x) * W * k, N / 2 + (b - y) * H * k];
    g.fillStyle = '#26221d'; g.fillRect(0, 0, N, N); g.drawImage(P, (x - r / W) * P.width, (y - r / H) * P.height, 2 * r / W * P.width, 2 * r / H * P.height, 0, 0, N, N);
    for (const [c, w] of [['#fff', 5], ['#d2691e', 2.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...at(this.q[(i + 3) % 4])); g.lineTo(N / 2, N / 2); g.lineTo(...at(this.q[(i + 1) % 4])); g.stroke(); }
    const b = this.box.getBoundingClientRect(), h = this.host.getBoundingClientRect(), X = b.left - h.left + x * W, Y = b.top - h.top + y * H, up = Y > 190;
    const L = up ? X - 70 : X > h.width / 2 ? X - 190 : X + 50, T = up ? Y - 180 : Y - 70;
    l.style.left = Math.min(h.width - 146, Math.max(6, L)) - b.left + h.left + 'px'; l.style.top = Math.min(h.height - 146, Math.max(6, T)) - b.top + h.top + 'px'; l.hidden = false;
  }
  async load(src, q, strokes = []) {
    const im = await pic(src), k = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    this.photo = c; const z = Math.max(1, Math.min(4, 2400 / Math.max(c.width, c.height))); this.cv.width = Math.round(c.width * z); this.cv.height = Math.round(c.height * z); // mayda fotoda da shegara dál shıqsın
    this.mask.width = c.width >> 1; this.mask.height = c.height >> 1;
    this.q = q || [[.15, .15], [.85, .15], [.85, .75], [.15, .75]]; this.strokes = strokes; this.dirty = true;
    this.tex('Ph', c); this.paintMask(); this.fit(); this.host.classList.add('has');
  }
  data() { return this.photo && { photo: this.photo.toDataURL('image/jpeg', .88), q: this.q, strokes: this.strokes }; }
  fit() { if (!this.photo) return; const c = getComputedStyle(this.host), w = this.host.clientWidth, h = this.host.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); if (w < 9 || h < 9) return; const k = Math.min(w / this.photo.width, h / this.photo.height); this.box.style.width = this.photo.width * k + 'px'; this.box.style.height = this.photo.height * k + 'px'; this.place(); }
  place() { this.q.forEach(([x, y], i) => { const r = 22, W = this.box.clientWidth, H = this.box.clientHeight; Object.assign(this.pins[i].style, { left: x * W - r + 'px', top: y * H - r + 'px' }); });
    const W = this.box.clientWidth, H = this.box.clientHeight; for (const [k, s, t] of [['w', .5, 0], ['h', 0, .5]]) { const l = this.sz[k], [x, y] = onPhoto(this.q, s, t), a = l.offsetWidth / 2 + 4, b = l.offsetHeight / 2 + 4; l.style.left = Math.min(W - a, Math.max(a, x * W)) + 'px'; l.style.top = Math.min(H - b, Math.max(b, y * H)) + 'px'; }
  }
  paintMask() {
    const m = this.mask, g = m.getContext('2d'), W = m.width; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, m.height); g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; g.shadowColor = '#fff'; g.shadowBlur = 2;
    for (const s of this.strokes) { g.lineWidth = s.r * W; g.beginPath(); s.p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * W, y * m.height)); if (s.p.length === 1) g.lineTo(s.p[0][0] * W + .1, s.p[0][1] * m.height); g.stroke(); }
    this.tex('Mk', m); this.draw();
  }
  back(q, k) { this.q = q; this.strokes = k.slice(); this.dirty = true; this.place(); this.paintMask(); }
  undo() { this.strokes.pop(); this.paintMask(); }
  // diywaldıń jaqtısı: kishireytilgen fotodan, mebel hám sırtqı jaq esapqa alınbay juwıladı
  light() {
    const w = 120, h = Math.max(8, Math.round(w * this.photo.height / this.photo.width)), c = this.sm ||= document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(this.photo, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, n = w * h, col = new Float32Array(n * 4), ls = [];
    const Y = i => .2126 * col[i * 4] + .7152 * col[i * 4 + 1] + .0722 * col[i * 4 + 2], inq = new Uint8Array(n);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) col[i * 4 + k] = l1(d[i * 4 + k]); inq[i] = inside(this.q, (i % w + .5) / w, ((i / w | 0) + .5) / h); if (inq[i]) ls.push(Y(i)); }
    if (!ls.length) ls.push(.5); ls.sort((a, b) => a - b); const ref = Math.max(.02, ls[Math.floor(ls.length * .75)]);
    for (let i = 0; i < n; i++) { const y = Y(i) / ref, t = !inq[i] ? .0004 : y < .4 || y > 1.7 ? .01 : 1; for (let k = 0; k < 3; k++) col[i * 4 + k] *= t; col[i * 4 + 3] = t; }
    const pass = (s, sx, sy) => { const o = new Float32Array(n * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let j = -8; j <= 8; j++) { const X = Math.min(w - 1, Math.max(0, x + j * sx)), Z = Math.min(h - 1, Math.max(0, y + j * sy)), e = Math.exp(-j * j / 18); for (let k = 0; k < 4; k++) o[(y * w + x) * 4 + k] += s[(Z * w + X) * 4 + k] * e; } return o; };
    const b = pass(pass(col, 1, 0), 0, 1), out = new Uint8ClampedArray(n * 4), av = [0, 0, 0]; let c0 = 0;
    for (let i = 0; i < n; i++) if (inq[i]) { for (let k = 0; k < 3; k++) av[k] += b[i * 4 + k] / b[i * 4 + 3]; c0++; }
    const m = c0 ? (av[0] + av[1] + av[2]) / 3 / c0 : 1, tint = av.map(v => c0 ? Math.min(1.25, Math.max(.8, 1 + (v / c0 / m - 1) * .5)) : 1), ex = Math.min(1.25, Math.max(.55, ref / .62));
    for (let i = 0; i < n; i++) { const y = (.2126 * b[i * 4] + .7152 * b[i * 4 + 1] + .0722 * b[i * 4 + 2]) / b[i * 4 + 3] / ref, s = Math.min(1.45, Math.max(.35, y)) * ex; for (let k = 0; k < 3; k++) out[i * 4 + k] = s * tint[k] * 127.5; out[i * 4 + 3] = 255; }
    this.tex('Sh', new ImageData(out, w, h)); this.dirty = false;
  }
  tex(k, im) {
    const gl = this.gl, i = N.indexOf(k), pan = k === 'P' || k === 'B'; if (this.slot[k]) gl.deleteTexture(this.slot[k]);
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.slot[k] = gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, a, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pan ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (pan) { gl.generateMipmap(gl.TEXTURE_2D); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
  }
  patch(k, im) { this.tex(k, im); this['src' + k] = ''; this.draw(); }
  // o: {p,b,mix,prof,slat,w,h}
  async show(o) {
    const my = this.job = (this.job || 0) + 1, zk = o.cut ? o.cut.imgs.join() : this.zk, cz = zk !== this.zk ? await slices(o.cut.imgs, pic) : null, need = ['P', 'B'].filter(k => this['src' + k] !== o[k === 'P' ? 'p' : 'b']), im = await Promise.all(need.map(k => pic(o[k === 'P' ? 'p' : 'b'])));
    if (my !== this.job) return false;
    if (!this.zt || cz) { this.zt = layers(this.gl, 5, this.zt, cz || []); this.zk = zk; }
    need.forEach((k, i) => { this.tex(k, im[i]); this['src' + k] = o[k === 'P' ? 'p' : 'b']; }); this.o = o; this.draw(); return true;
  }
  draw() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.paint(1); }); }
  paint(on) {
    const { gl, u, o } = this; if (!this.photo || !o) return; if (this.dirty) this.light();
    gl.viewport(0, 0, this.cv.width, this.cv.height); gl.uniformMatrix3fv(u.hm, true, homo(this.q)); gl.uniform2f(u.dim, o.w, o.h); gl.uniform1i(u.mix_, MIX[o.mix]); setCut(gl, u, o.cut); gl.uniform3fv(u.prof, o.prof); gl.uniform3fv(u.slat, o.slat); gl.uniform1f(u.line, o.line); gl.uniform1f(u.on, on); gl.uniform1f(u.sl, LEN.panel); gl.uniform1f(u.rl, LEN.rail); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  shot(on = 1) { this.paint(on); const r = this.cv.toDataURL('image/jpeg', .93); if (!on) this.paint(1); return r; }
}
