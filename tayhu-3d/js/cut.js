/* TAYHU 3D — paneldi qálegen jerinen kesiw. Hár diywal — «aǵash»: túyin sızıq penen ekige bólinedi, japıraq — óz paneli bar bólek.
   Túyin: {a, p, A, B, f} — sızıq x·cos a + z·sin a = p (a = 0 tik, 90 jatıq; x — sheptten, z — polden, metr), A — kishi jaǵı; f — ramkanıń sızıǵı.
   Japıraq: {m, r, g} — panel, burılıwı (×90°), g = [u0, eni, v0] — kesilgenge shekemgi listlerdiń ornı: kesilgende naǵıs jılıspaydı.
   Saqlanıwı: diywallar «|»; «.» dan keyin aǵash aldın túyin, soń A hám B: «2.4@.v1.38~b-342*1~h1.2~sl-oak~0»; «2.4@» — panel biyikligi.
   Eski túri («sl-oak*1.38~b-342») da oqıladı. */
export const MAX = 16, MIN = .05;
export const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
const rad = Math.PI / 180, WARN = 1e-7;
export const leaf = (m = '', r = 0, g = null) => ({ m, r, g });
export const isLeaf = n => !n.A;
export const count = n => !n ? 0 : isLeaf(n) ? 1 : count(n.A) + count(n.B);
const norm = n => [Math.cos(n.a * rad), Math.sin(n.a * rad)];

export function parse(str, cat) {
  const num = s => s.split('_').map(Number), ok = m => cat.get(m) ? m : '';
  const a = String(str || '').split('|').slice(0, 4).map(w => {
    const [, h, body] = /^(?:([\d.]+)@)?(.*)$/.exec(w), o = { h: +h > 0 ? +h : 0, t: null }; if (!body) return o;
    if (body[0] !== '.') {   // eski: tek tik bólekler
      const z = body.split('~').slice(0, MAX).map(q => { const [m, v] = q.split('*'); return { l: leaf(ok(m)), w: +v > 0 ? +v : 1 }; });
      let x = 0; const cuts = z.slice(0, -1).map(q => r2(x += q.w)); o.t = z[z.length - 1].l;
      for (let i = cuts.length; i--;) o.t = { a: 0, p: cuts[i], A: z[i].l, B: o.t };
      return o;
    }
    const T = body.slice(1).split('~'); let i = 0, left = MAX, bad = false;
    const next = d => {
      const s = T[i++]; if (s === undefined || d > MAX) { bad = true; return leaf(); }
      const c = /^([vhdVH])(-?[\d.]+)(?:_(-?[\d.]+))?$/.exec(s);
      if (!c) { if (--left < 0) bad = true; const [m, r, g] = s.split('*'), q = g ? num(g) : null; return leaf(ok(m), (+r | 0) & 3, q && q.length === 3 && q.every(Number.isFinite) && q[1] > .01 ? q : null); }
      const k = c[1].toLowerCase(), n = { a: k === 'v' ? 0 : k === 'h' ? 90 : +c[2], p: k === 'd' ? +c[3] : +c[2] }; if (!Number.isFinite(n.a + n.p)) bad = true;
      if (c[1] !== k) n.f = 1; n.A = next(d + 1); n.B = next(d + 1); return n;
    };
    const t = next(0); if (!bad) o.t = t; return o;
  });
  while (a.length < 4) a.push({ h: 0, t: null });
  return a;
}
const str = n => isLeaf(n) ? (n.m || '0') + (n.r || n.g ? '*' + n.r : '') + (n.g ? '*' + n.g.map(r3).join('_') : '')
  : [(n.a === 0 ? (n.f ? 'V' : 'v') + r2(n.p) : n.a === 90 ? (n.f ? 'H' : 'h') + r2(n.p) : `d${r2(n.a)}_${r3(n.p)}`), str(n.A), str(n.B)].join('~');
export const format = a => a.map(w => w.t ? (w.h ? w.h + '@' : '') + '.' + str(w.t) : '').join('|');

// dóńes kópmúyeshten yarım tegislik: s = −1 — kishi jaǵı
export function clip(P, nx, nz, p, s) {
  const o = [], f = q => (nx * q[0] + nz * q[1] - p) * s;
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], x = f(a), y = f(b); if (x >= -WARN) o.push(a); if ((x > WARN && y < -WARN) || (x < -WARN && y > WARN)) { const t = x / (x - y); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
  return o;
}
export const area = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const box = P => { const x = P.map(q => q[0]), z = P.map(q => q[1]); return { x0: Math.min(...x), x1: Math.max(...x), z0: Math.min(...z), z1: Math.max(...z) }; };

// haqıyqıy ólshemge túsiriw: [{L, h, t, z:[bólek], cuts:[túyin]}]; bólek: {n — japıraq, m, r, P, x0…z1, i}
export function fit(a, W, D, H) {
  return a.map((w, k) => {
    const L = k % 2 ? D : W, h = Math.min(H, w.h || H), o = { L, h, t: w.t, z: [], cuts: [] };
    const go = (n, P, up) => {
      if (isLeaf(n)) { if (P.length > 2 && area(P) > 2e-4) o.z.push({ n, m: n.m, r: n.r, P, ...box(P), i: o.z.length, up }); return; }
      const [c, s] = norm(n); let p = n.p;
      // diywal kishireyse, sızıq óz bóleginde qaladı
      if (P.length > 2 && !(n.a % 90)) { const b = box(P), lo = n.a ? b.z0 : b.x0, hi = n.a ? b.z1 : b.x1; p = hi - lo > 2 * MIN ? Math.min(hi - MIN, Math.max(lo + MIN, p)) : (lo + hi) / 2; }
      const q = { n, p, P, up }; o.cuts.push(q); go(n.A, clip(P, c, s, p, -1), q); go(n.B, clip(P, c, s, p, 1), q);
    };
    if (w.t) go(w.t, rect(0, 0, L, h), null); return o;
  });
}

// bólektiń listleri: oq boyınsha (r jup — eni, taq — biyikligi)
export const domain = z => z.n.g || (z.r % 2 ? [z.z0, z.z1 - z.z0, z.x0] : [z.x0, z.x1 - z.x0, z.z1 <= 3.01 ? 0 : z.z0]);
const DU = [[1, 0], [0, 1], [-1, 0], [0, -1]], DV = [[0, 1], [-1, 0], [0, -1], [1, 0]];
// hár list: P — kórinetuǵın jeri, o, u, v — panel koordinatası diywalda (o + a·u + b·v), key — bir list ekenin biliw ushın
export function sheets(z, slat) {
  const [u0, uw, v0] = domain(z), odd = z.r % 2, U = DU[slat ? odd : z.r], V = DV[slat ? odd : z.r], id = [odd, u0, uw, v0].map(r3).join();
  const n = slat ? Math.max(1, Math.ceil(uw / .16 - .02)) : Math.max(1, Math.ceil(uw / 1.22 - .02)), c = slat ? .16 : uw / n, full = slat ? .16 : 1.22, out = [];
  const a0 = odd ? z.z0 : z.x0, a1 = odd ? z.z1 : z.x1, b0 = odd ? z.x0 : z.z0, b1 = odd ? z.x1 : z.z1, at = (u, v) => odd ? [v, u] : [u, v];
  for (let j = Math.floor((a0 - u0) / c + 1e-4); u0 + j * c < a1 - 1e-4; j++) for (let k = Math.floor((b0 - v0) / 3 + 1e-4); v0 + k * 3 < b1 - 1e-4; k++) {
    const s = u0 + j * c, t = v0 + k * 3, lo = at(s, t), hi = at(s + c, t + 3); let P = z.P;
    P = clip(clip(P, 1, 0, lo[0], 1), 1, 0, hi[0], -1); P = clip(clip(P, 0, 1, lo[1], 1), 0, 1, hi[1], -1); if (P.length < 3 || area(P) < 1e-5) continue;
    const m = at(s + c / 2, t + 1.5), b = box(P);
    out.push({ P, u: U, v: V, o: [m[0] - full / 2 * U[0] - 1.5 * V[0], m[1] - full / 2 * U[1] - 1.5 * V[1]], key: `${id},${j},${k}`, w: odd ? b.z1 - b.z0 : b.x1 - b.x0, h: odd ? b.x1 - b.x0 : b.z1 - b.z0, a: [odd ? b.z0 : b.x0, odd ? b.z1 : b.x1], b: [odd ? b.x0 : b.z0, odd ? b.x1 : b.z1],
      // tigis: jup sheti emes shegaralar
      seam: [j !== 0 && j !== n && s > a0 + 1e-3 && [at(s, b0), at(s, b1)], k > 0 && t > b0 + 1e-3 && [at(a0, t), at(a1, t)]].filter(Boolean) });
  }
  return out;
}
// esik-aynalardı alıp taslaw: dóńes bólekler
export function minus(P, holes) {
  let a = [P];
  for (const o of holes) a = a.flatMap(q => { const out = []; let r = q; for (const [nx, nz, p, s] of [[1, 0, o.x, -1], [1, 0, o.x + o.w, 1], [0, 1, o.y, -1], [0, 1, o.y + o.h, 1]]) { const k = clip(r, nx, nz, p, s); if (k.length > 2 && area(k) > 1e-6) out.push(k); r = clip(r, nx, nz, p, -s); if (r.length < 3 || area(r) < 1e-6) return out.length ? out : r.length < 3 ? [q] : out; } return out; });
  return a;
}
export const seen = (z, holes = []) => minus(z.P, holes).reduce((s, q) => s + area(q), 0);

// shader ushın: hár diywal — bir qatar (CUT, glsl.js)
export const DW = 52;
export function pack(f, cat) {
  const d = new Float32Array(DW * 4 * 4), imgs = [];
  f.forEach((w, k) => {
    const put = (i, v) => d.set(v, (k * DW + i) * 4); put(0, [w.h, -1, 0, 0]); if (!w.t) return;
    const ns = new Map(w.cuts.map((c, i) => [c.n, i])), ls = new Map(w.z.map((q, i) => [q.n, i])), code = n => ns.has(n) ? ns.get(n) : 32 + (ls.has(n) ? ls.get(n) : 0);
    put(0, [w.h, code(w.t), 0, 0]);
    // kórinbey qalǵan bólek (diywal kishireygende) ekinshi jaǵı menen almastırıladı
    const live = n => isLeaf(n) ? ls.has(n) : live(n.A) || live(n.B);
    for (const c of w.cuts) { const [x, z] = norm(c.n), A = live(c.n.A) ? code(c.n.A) : code(c.n.B), B = live(c.n.B) ? code(c.n.B) : code(c.n.A); put(1 + ns.get(c.n), [x, z, live(c.n.A) && live(c.n.B) ? c.p : 1e3, A * 64 + B]); }
    for (const q of w.z) {
      const p = cat.get(q.m), i = 18 + q.i * 2, g = domain(q), odd = q.r % 2; let l = 0, t = 0, c = [0, 0, 0];
      if (p?.type === 'slat') { t = 2; const v = [1, 3, 5].map(s => (parseInt(p.c.slice(s, s + 2), 16) / 255) ** 2.2), e = (v[0] + v[1] + v[2]) / 3; c = v.map(x => (e + (x - e) * .72) * .95); }
      else if (p) { t = 1; l = imgs.indexOf(p.img); if (l < 0) l = imgs.push(p.img) - 1; }
      put(i, [...g, (odd ? q.x1 : q.z1) - g[2]]); put(i + 1, [t + q.r * 4 + l * 16, ...c]);
    }
  });
  return { d, imgs };
}

/* ózgertiwler */
export const at = (w, x, z) => { if (!w.t) return null; let n = w.t; for (const c = new Map(w.cuts.map(q => [q.n, q])); !isLeaf(n);) { const [a, b] = norm(n); n = a * x + b * z < c.get(n).p ? n.A : n.B; } return w.z.find(q => q.n === n) || null; };
export const swap = (w, a, b) => { const go = n => n === a ? b : isLeaf(n) ? n : (n.A = go(n.A), n.B = go(n.B), n); w.t = go(w.t); };
// bólekti sızıq penen kesiw; s — a hám b bolıp shıqqan bólekler (yamasa null)
export function split(w, z, a, p, f) {
  if (count(w.t) >= MAX) return null;
  a = ((a % 180) + 180) % 180; const q = a > 90 ? [a - 180, -p] : [a, p]; if (Math.abs(q[0]) < .01) q[0] = 0; if (Math.abs(q[0] - 90) < .01) q[0] = 90;
  if (q[0] === -90) { q[0] = 90; q[1] = -q[1]; }
  const [c, s] = norm({ a: q[0] }), P = q[1], A = clip(z.P, c, s, P, -1), B = clip(z.P, c, s, P, 1), thin = Q => { if (Q.length < 3) return true; const v = Q.map(e => c * e[0] + s * e[1]); return Math.max(...v) - Math.min(...v) < MIN - 1e-6 || area(Q) < .002; };
  if (thin(A) || thin(B)) return null;
  const g = z.n.m ? domain(z).map(r3) : null, n = { a: q[0], p: q[0] % 90 ? r3(P) : r2(P), A: leaf(z.n.m, z.n.r, g), B: leaf(z.n.m, z.n.r, g && [...g]) }; if (f) n.f = 1;
  swap(w, z.n, n); return n;
}
// tórt múyeshli bólek kesip alıw; ishindegi japıraqtı qaytaradı
export function frame(w, W, D, H, k, z, b) {
  const c = [[0, b.x0, 'B'], [0, b.x1, 'A'], [90, b.z0, 'B'], [90, b.z1, 'A']]; let n = z.n; if (count(w.t) + 4 > MAX) return null; let any = false;
  const all = [0, 1, 2, 3].map(i => i === k ? w : { h: 0, t: null });
  for (const [a, p, side] of c) { const q = fit(all, W, D, H)[k].z.find(e => e.n === n); if (!q) break; const s = split(w, q, a, p, 1); if (s) { n = s[side]; any = true; } }
  return any ? n : null;
}
const same = (a, b) => isLeaf(a) && isLeaf(b) && a.m === b.m && a.r === b.r && String(a.g) === String(b.g);
// bólekti alıp taslaw: ornın qońsı bólek aladı. Ramka bolsa, qalǵan tórt shetı qaytadan bir bólek boladı
export function drop(w, n) {
  if (w.t === n) { w.t = null; return null; }
  const path = []; const find = q => { if (q === n) return true; if (isLeaf(q)) return false; path.push(q); if (find(q.A) || find(q.B)) return true; path.pop(); return false; }; find(w.t);
  let up = path.pop(), q = up.A === n ? up.B : up.A; swap(w, up, q);
  while (up.f && path.length && path[path.length - 1].f && isLeaf(q)) { up = path.pop(); if (!same(up.A, up.B)) break; q = up.A; swap(w, up, q); }
  while (!isLeaf(q)) q = q.A; return q;
}
// sızıqtı jıljıtıw: hesh bir bólek joǵalmasa ǵana
export function move(a, dims, k, c, p) {
  const n = c.n, old = n.p, was = fit(a, ...dims)[k].z.length, [x, z] = norm(n), v = c.P.map(q => x * q[0] + z * q[1]);
  n.p = Math.min(Math.max(...v) - MIN, Math.max(Math.min(...v) + MIN, p)); n.p = n.a % 90 ? r3(n.p) : r2(n.p);
  const f = fit(a, ...dims)[k]; if (f.z.length < was || f.z.some(q => Math.min(q.x1 - q.x0, q.z1 - q.z0) < .03)) { n.p = old; return false; } return n.p !== old;
}
// bólektiń eni (o = 0) yamasa biyikligi (o = 90) qaysı sızıqqa baylanıslı: [kesik, qaysı jaǵı]
export function side(z, o) {
  const [lo, hi] = o ? [z.z0, z.z1] : [z.x0, z.x1]; let l = null, h = null;
  for (let c = z.up; c; c = c.up) if (c.n.a === o) { if (!h && Math.abs(c.p - hi) < 1e-3) h = c; if (!l && Math.abs(c.p - lo) < 1e-3) l = c; }
  return h ? [h, 1] : l ? [l, -1] : null;
}
// qansha list kerek: bir listten shıqqan kesindiler birge esaplanadı, kishi bólekler bir listke jaylasadı
export function need(f, cat, holes, nest) {
  const by = new Map(); let total = 0;
  f.forEach((w, k) => { for (const z of w.z) {
    const p = cat.get(z.m); if (!p) continue; total += seen(z, holes(k)); const slat = p.type === 'slat', M = by.get(p.id) || by.set(p.id, new Map()).get(p.id);
    for (const s of sheets(z, slat)) { if (!minus(s.P, holes(k)).some(q => area(q) > 1e-4)) continue; const key = k + ':' + s.key, o = M.get(key); if (o) { o.a = [Math.min(o.a[0], s.a[0]), Math.max(o.a[1], s.a[1])]; o.b = [Math.min(o.b[0], s.b[0]), Math.max(o.b[1], s.b[1])]; } else M.set(key, { a: s.a, b: s.b }); }
  } });
  const n = new Map([...by].map(([id, M]) => { const slat = cat.get(id).type === 'slat', W = slat ? .16 : 1.22; return [id, nest([...M.values()].map(o => ({ w: slat ? W : Math.min(W, r3(o.a[1] - o.a[0])), h: Math.min(3, r3(o.b[1] - o.b[0])) })), W, 3).length]; }));
  return { n, area: total };
}
