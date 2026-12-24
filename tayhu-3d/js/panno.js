/* TAYHU 3D — kólemli panno: eki shette qutı, LED oyıq, qıya baǵana, ortasında panel, ústinen metall belbew.
   Saqlanıwı (`pn`): «qutı,oyıq,baǵana,shıǵıwı,belbew;baǵana paneli;oyıq paneli» (sm). Ortası — `p`, qutı — `b`.
   shape() — kese kesim: 3D (solid()), foto (paint()) hám kesiw kartası (parts()) úshewi de sonnan alınadı. */
export const DEF = '60,36,25,10,75;b-209;b-777', START = { p: 'b-227', b: 'b-209', pn: DEF };
export const FIELDS = [['bw', 'Қуты ени', 20, 120], ['nw', 'Ойық ени', 15, 100], ['cw', 'Бағана ени', 0, 80], ['d', 'Алға шығыўы', 4, 20], ['belt', 'Белбеў бийиклиги', 0, 250]];
const GAP = .02, BASE = .008, FACE = .012, R = .02, BELT = .055;
const cl = (v, a, b) => Math.min(b, Math.max(a, v));
// ekinshi túri — «Tolqın»: shette múyeshi dóńgelek aǵash panel jup-juptan, ortasında iyilgen paneller. Saqlanıwı: «w;aǵash,sanı,shıǵıwı,sızıq;ekinshi tolqın paneli;»
export const WDEF = 'w;50,5,14,55;;', WAVE = { p: 'b-229', b: 'b-286-1', pn: WDEF };
export const WFIELDS = [['bw', 'Ағаш ени', 15, 120], ['n', 'Толқын саны', 1, 25], ['d', 'Алға шығыўы', 5, 30], ['top', 'Сызық, төбеден', 0, 150]];
// úshinshi túri — «Reyka hám ayna»: shette qıya reyka, tas panel, tar ayna, ortasında tik reykalar, arasında metall profil
export const MDEF = 'm;72,22,20,60,10;;', MIRROR = { p: 'b-227', b: 'b-227', s: 'sl-walnut', pn: MDEF };
export const MFIELDS = [['rw', 'Қыя рейка', 15, 120], ['sn', 'Тар панель', 5, 100], ['mw', 'Айна ени', 5, 80], ['ww', 'Кең панель', 10, 120], ['n', 'Орта рейка саны', 2, 60]];
// tórtinshi–altınshı túrleri («gen»): kese kesimi tek tegis betler hám tekshelerden turadı — jaqtı-sayası, LED, 3D hám kesiw kartası ulıwma esaplanadı (flats())
//   «Baǵanalar» — diywal boylap shıǵıńqı baǵanalar, arasında LED oyıq hám panel. b — baǵana, p — panel, c — oyıq
export const CDEF = 'c;30,4,8,12;;', COLS = { p: 'b-227', b: 'b-286-1', pn: CDEF };
export const CFIELDS = [['cw', 'Бағана ени', 10, 80], ['n', 'Бағана саны', 2, 12], ['d', 'Алға шығыўы', 4, 20], ['nw', 'Ойық ени', 0, 40]];
//   «Baspaldaq» — eki shetten ortaǵa qaray páseyetuǵın teksheler, hár tekshede LED. b — teksheler, p — ortası
export const SDEF = 's;22,3,4;;', STEPS = { p: 'b-229', b: 'b-286-1', pn: SDEF };
export const SFIELDS = [['sw', 'Текше ени', 8, 60], ['n', 'Текше саны', 1, 5], ['d', 'Текше шығыўы', 2, 10]];
//   «Orta qutı» — ortada alǵa shıqqan úlken panel, eki janında LED oyıq. p — orta qutı, b — eki jaǵı, c — oyıq
export const TDEF = 't;220,18,12;;', CENTER = { p: 'b-227', b: 'b-286-1', pn: TDEF };
export const TFIELDS = [['bw', 'Орта ени', 60, 400], ['nw', 'Ойық ени', 5, 60], ['d', 'Алға шығыўы', 4, 25]];
//   «Ritm» — eki shetten ortaǵa qaray jińishkerip baratuǵın reykalar, arasında LED. b — reykalar, p — ortası, c — aralıq
export const RDEF = 'r;34,5,4,5;;', RHYTHM = { p: 'b-227', b: 'b-286-1', pn: RDEF };
export const RFIELDS = [['fw', 'Ең кең рейка', 12, 60], ['n', 'Рейка саны', 2, 8], ['d', 'Алға шығыўы', 2, 8], ['gw', 'Аралық', 2, 15]];
//   «Qırlı» — ara tisi sıyaqlı qıya paneller: keń qırı bir panel, tar qırı ekinshi panel. Shepten hám ońnan hár túrli kórinedi. p — keń qırı, b — tar qırı
export const ZDEF = 'z;28,9;;', ZIGZAG = { p: 'b-286-1', b: 'b-229', pn: ZDEF };
export const ZFIELDS = [['tw', 'Қыр ени', 10, 60], ['d', 'Алға шығыўы', 3, 15]];
const KIND = { w: [WFIELDS, WDEF], m: [MFIELDS, MDEF], c: [CFIELDS, CDEF], s: [SFIELDS, SDEF], t: [TFIELDS, TDEF], r: [RFIELDS, RDEF], z: [ZFIELDS, ZDEF] };
// atları: túri, jayılǵan bólekleri (kesiw kartası), panel tańlaw túymeleri [maydan, atı]
export const NAMES = { q: ['Қуты ҳәм ойық', 'Қуты ҳәм бағана'], w: ['Толқын', 'Толқынлар'], m: ['Рейка ҳәм айна', ''], c: ['Бағаналар', 'Бағаналар'], s: ['Баспалдақ', 'Текшелер'], t: ['Орта қуты', 'Орта қуты'], r: ['Ритм', 'Рейкалар'], z: ['Қырлы', 'Қырлар'] };
export const TARGETS = { q: [['p', 'Ортасы'], ['b', 'Қуты'], ['c', 'Бағана'], ['i', 'Ойық']], w: [['p', 'Толқын'], ['b', 'Ағаш'], ['c', 'Жуп толқын']], m: [['p', 'Орта рейка'], ['b', 'Тас панель']], c: [['p', 'Панель'], ['b', 'Бағана'], ['c', 'Ойық']], s: [['p', 'Ортасы'], ['b', 'Текшелер']], t: [['p', 'Орта қуты'], ['b', 'Еки жағы'], ['c', 'Ойық']], r: [['p', 'Ортасы'], ['b', 'Рейкалар'], ['c', 'Аралық']], z: [['p', 'Кең қыры'], ['b', 'Тар қыры']] };
export const fields = o => KIND[o.kind]?.[0] || FIELDS, start = o => KIND[o.kind]?.[1] || DEF;
const pid = v => /^b-[\w-]+$/.test(v) ? v : '';
export function parse(s) {
  const K = String(s)[1] === ';' && KIND[s[0]]; if (K) { const [, a, c, i] = String(s).split(';'), v = String(a).split(',').map(Number), d = K[1].split(';')[1].split(',').map(Number), o = { kind: s[0], c: pid(c), i: pid(i), ...(s[0] === 'm' ? { d: 5 } : {}) }; K[0].forEach(([k, , lo, hi], j) => { o[k] = Math.round(cl(Number.isFinite(v[j]) ? v[j] : d[j], lo, hi)); }); return o; }
  const [a, c, i] = String(s || DEF).split(';'), v = a.split(',').map(Number), d = DEF.split(';')[0].split(',').map(Number), o = { c: /^b-[\w-]+$/.test(c) ? c : '', i: /^b-[\w-]+$/.test(i) ? i : '' };
  FIELDS.forEach(([k, , lo, hi], j) => { o[k] = Math.round(cl(Number.isFinite(v[j]) ? v[j] : d[j], lo, hi)); }); return o;
}
export const format = o => o.kind ? `${o.kind};${fields(o).map(([k]) => o[k]).join()};${o.c};${o.i}` : FIELDS.map(([k]) => o[k]).join() + `;${o.c};${o.i}`;
// segs: soldan ońǵa sızıqlar {part, no, x0,d0 → x1,d1, u0,u1 — jayılǵan panel boylap, nx,nd — normal}; tar diywalda qaptalı qısıladı
const WOOD = .055, BACK = .026, PAIR = .05;
function wave(o, W) {
  const k = Math.min(1, W * .3 / (o.bw / 50 + PAIR)), bw = o.bw / 100 * k, gap = PAIR * k, a = 2 * bw + gap, m = W - 2 * a, n = Math.round(cl(o.n, Math.max(1, Math.ceil(m / 1.1)), Math.max(1, Math.floor(m / .12)))), sw = m / n, D = Math.min(o.d / 100, sw * .4), runs = [], segs = [];
  const pair = (x, side) => { runs.push({ part: 'box', wood: 1, name: `${side} ағаш 1`, p: [[x, WOOD], [x + bw, WOOD]] }, { part: 'gap', p: [[x + bw, BACK], [x + bw + gap, BACK]] }, { part: 'box', wood: -1, name: `${side} ағаш 2`, p: [[x + bw + gap, WOOD], [x + a, WOOD]] }); };
  pair(0, 'сол');
  // taq tolqın shep shetinen shıǵıp, ońǵa qaray iyilip kiredi; jup tolqın — ortası dóńes, eki sheti ishkerirek (LED sol jerde)
  const odd = t => D * (t < .65 ? .4 + .3 * (1 + Math.cos(Math.PI * t / .65)) : .4 + .05 * (1 - Math.cos(Math.PI * (t - .65) / .35))), even = t => .012 + D * .62 * (1 - (2 * t - 1) ** 2), N = 28;
  for (let i = 0; i < n; i++) {
    const x = a + i * sw, w = i % 2, part = w ? 'col' : 'mid', f = w ? even : odd, side = (at, p) => runs.push({ part, lip: 1, name: `${i + 1}-толқынның ${at} қапталы`, p });
    if (!w) side('сол', [[x, .008], [x, D]]);
    runs.push({ part, wave: w ? 2 : 1, name: `${i + 1}-толқын`, p: Array.from({ length: N + 1 }, (_, j) => [x + sw * j / N, f(j / N)]) });
    if (!w) side('оң', [[x + sw, f(1)], [x + sw, .008]]);
  }
  pair(W - a, 'оң'); segments(runs, segs);
  return { kind: 'w', W, bw, gap, a, m, n, sw, D, r: Math.min(.32, bw * .62), runs, segs, top: o.top / 100, belt: 0 };
}
const PRO = .016, SIDE = .032, LATH = .04, BOARD = .16;
function mirror(o, W) {
  const sum = (o.rw + o.sn + o.mw + o.ww) / 100 + 2 * PRO + SIDE, k = Math.min(1, W * .4 / sum), [rw, sn, mw, ww] = [o.rw, o.sn, o.mw, o.ww].map(v => v / 100 * k), a = sum * k, m = W - 2 * a, n = Math.round(cl(o.n, Math.max(2, Math.ceil(m / 1.2)), Math.max(2, Math.floor(m / .04)))), pitch = m / n, GR = Math.min(.012, pitch * .2), half = [], runs = [], segs = [];
  let x = 0; const add = (part, w, d, more) => { half.push({ part, p: [[x, d], [x + w, d]], ...more }); x += w; };
  add('lath', rw, .04, { dir: 1 }); add('box', sn, .026, { stone: 'тар панель' }); add('gap', PRO * k, .034); add('mirror', mw, .024); add('gap', PRO * k, .034); add('box', ww, .026, { stone: 'кең панель' }); add('gap', SIDE * k, .05);
  runs.push(...half.map(q => ({ ...q, ...(q.stone ? { name: 'сол ' + q.stone } : {}) })));
  for (let i = 0; i < n; i++) { const x0 = a + i * pitch + GR / 2, x1 = x0 + pitch - GR; runs.push({ part: 'dark', p: [[x0 - GR / 2, .024], [x0, .024]] }, { part: 'mid', lip: 1, p: [[x0, .024], [x0, .046]] }, { part: 'mid', strip: 1, name: `орта рейка ${i + 1}`, p: [[x0, .046], [x1, .046]] }, { part: 'mid', lip: 1, p: [[x1, .046], [x1, .024]] }, { part: 'dark', p: [[x1, .024], [x1 + GR / 2, .024]] }); }
  runs.push(...half.map(q => ({ ...q, dir: q.dir ? -1 : 0, p: [...q.p].reverse().map(([v, d]) => [W - v, d]), ...(q.stone ? { name: 'оң ' + q.stone } : {}) })).reverse());
  segments(runs, segs); return { kind: 'm', W, rw, sn, mw, ww, a, m, n, pitch, strip: pitch - GR, D: .05, runs, segs, belt: 0 };
}
/* gen túrleri: F — soldan ońǵa tutas tegis betler [{part, x0, x1, d, name}]. Qońsısınan RISE den biyik bet qaptalı menen birge bir bólek (fold) boladı:
   paneli qaptalına oraladı. Hár bette: hl/hr — janındaǵı tekshe biyikligi (saya), gl/gr — sol jerde LED, cl/cr — metall múyesh, sl/sr — eki list arasındaǵı tigis */
const RISE = .015, SHEET = 1.22;
function flats(kind, W, F, more) {
  const runs = [], segs = [], leds = [], corners = [], seams = [];
  F.forEach((q, i) => {
    const l = F[i - 1], r = F[i + 1], up = o => o && q.d - o.d >= RISE, dn = o => o && o.d - q.d >= RISE, p = [[q.x0, q.d], [q.x1, q.d]];
    if (up(l)) { p.unshift([q.x0, l.d]); corners.push({ x: q.x0, d: q.d }); } if (up(r)) { p.push([q.x1, r.d]); corners.push({ x: q.x1, d: q.d }); }
    if (dn(l)) leds.push({ x: q.x0, s: 1, w: Math.min(q.x1 - q.x0, .45), z: q.d }); if (dn(r)) leds.push({ x: q.x1, s: -1, w: Math.min(q.x1 - q.x0, .45), z: q.d });
    const seam = o => o && o.part === q.part && Math.abs(o.d - q.d) < .001; if (seam(r)) seams.push({ x: q.x1, d: q.d });
    runs.push({ part: q.part, name: q.name, p, f0: q.x0, f1: q.x1, fold: up(l) || up(r) ? 1 : 0, hl: dn(l) ? l.d - q.d : 0, hr: dn(r) ? r.d - q.d : 0, gl: dn(l), gr: dn(r), cl: up(l), cr: up(r), sl: seam(l), sr: seam(r) });
  });
  segments(runs, segs); return { kind, gen: 1, W, runs, segs, leds, corners, seams, belt: 0, D: Math.max(...F.map(q => q.d)), ...more };
}
// keń bet teń listlerge bólinedi (hár biri max tan keń emes)
const sheets = (F, part, x0, x1, d, name, max = SHEET) => { const n = Math.max(1, Math.ceil((x1 - x0) / max - .0041)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) F.push({ part, x0: x0 + i * w, x1: x0 + (i + 1) * w, d, name: n > 1 ? `${name} ${i + 1}` : name }); return n; };
function cols(o, W) {
  let n = o.n, cw = o.cw / 100, nw = o.nw / 100; const D = o.d / 100;
  while (n > 2 && (W - n * cw) / (n - 1) < 2 * nw + .2) n--;
  const k = Math.min(1, W * .5 / (n * cw + (n - 1) * 2 * nw)); cw *= k; nw *= k; const pitch = (W - cw) / (n - 1), bay = pitch - cw - 2 * nw, F = [];
  for (let i = 0; i < n; i++) {
    const x = i * pitch; F.push({ part: 'box', x0: x, x1: x + cw, d: D, name: `${i + 1}-бағана` }); if (i === n - 1) break;
    if (nw > .001) F.push({ part: 'col', x0: x + cw, x1: x + cw + nw, d: BASE, name: `${i + 1}-аралық, сол ойық` });
    sheets(F, 'mid', x + cw + nw, x + cw + nw + bay, FACE, `${i + 1}-аралық`);
    if (nw > .001) F.push({ part: 'col', x0: x + pitch - nw, x1: x + pitch, d: BASE, name: `${i + 1}-аралық, оң ойық` });
  }
  return flats('c', W, F, { n, cw, nw, bay, pitch });
}
function steps(o, W) {
  const n = o.n, k = Math.min(1, W * .32 / (n * o.sw / 100)), sw = o.sw / 100 * k, d = o.d / 100, a = n * sw, F = [];
  for (let j = 0; j < n; j++) F.push({ part: 'box', x0: j * sw, x1: (j + 1) * sw, d: FACE + (n - j) * d, name: `сол ${j + 1}-текше` });
  sheets(F, 'mid', a, W - a, FACE, 'ортасы');
  for (let j = n - 1; j >= 0; j--) F.push({ part: 'box', x0: W - (j + 1) * sw, x1: W - j * sw, d: FACE + (n - j) * d, name: `оң ${j + 1}-текше` });
  return flats('s', W, F, { n, sw, a, m: W - 2 * a, step: d });
}
function center(o, W) {
  const k = Math.min(1, (W - .3) / ((o.bw + 2 * o.nw) / 100)), bw = o.bw / 100 * k, nw = o.nw / 100 * k, D = o.d / 100, a = (W - bw) / 2 - nw, F = [];
  sheets(F, 'box', 0, a, FACE, 'сол жағы'); F.push({ part: 'col', x0: a, x1: a + nw, d: BASE, name: 'сол ойық' });
  const n = sheets(F, 'mid', a + nw, a + nw + bw, D, 'орта қуты', bw + 2 * D <= SHEET ? SHEET : Math.min(SHEET - D, bw / 2 + 1e-6));   // шетки листке қапталы да қосылады
  F.push({ part: 'col', x0: W - a - nw, x1: W - a, d: BASE, name: 'оң ойық' }); sheets(F, 'box', W - a, W, FACE, 'оң жағы');
  return flats('t', W, F, { bw, nw, a, n });
}
function rhythm(o, W) {
  const n = o.n, Q = .76, sum = (1 - Q ** n) / (1 - Q) * o.fw / 100 + n * o.gw / 100, k = Math.min(1, W * .36 / sum), fw = o.fw / 100 * k, gw = o.gw / 100 * k, D = FACE + o.d / 100, L = [], R = []; let x = 0;
  for (let j = 0; j < n; j++) { const w = fw * Q ** j; L.push({ part: 'box', x0: x, x1: x + w, d: D, name: `сол ${j + 1}-рейка` }, { part: 'col', x0: x + w, x1: x + w + gw, d: BASE, name: `сол ${j + 1}-аралық` }); R.unshift({ part: 'col', x0: W - x - w - gw, x1: W - x - w, d: BASE, name: `оң ${j + 1}-аралық` }, { part: 'box', x0: W - x - w, x1: W - x, d: D, name: `оң ${j + 1}-рейка` }); x += w + gw; }
  const F = [...L]; sheets(F, 'mid', x, W - x, FACE, 'ортасы'); F.push(...R);
  return flats('r', W, F, { n, fw, gw, a: x, m: W - 2 * x, last: fw * Q ** (n - 1) });
}
// «Qırlı»: hár tis — keń qırı (alǵa shıǵadı) hám tar qırı (qaytadı); ekewi de qıya, sonlıqtan kesiw kartasında jayılǵan eni menen
const LONG = .72;
function zigzag(o, W) {
  const n = Math.max(2, Math.round(W / (o.tw / 100))), tw = W / n, D = Math.min(o.d / 100, tw * .45), runs = [], segs = [], corners = [];
  for (let i = 0; i < n; i++) { const x = i * tw, m = x + tw * LONG; runs.push({ part: 'mid', slope: 1, fold: 1, cr: 1, name: `${i + 1}-қыр, кең жағы`, p: [[x, BASE], [m, BASE + D]] }, { part: 'box', slope: 1, fold: 1, name: `${i + 1}-қыр, тар жағы`, p: [[m, BASE + D], [x + tw, BASE]] }); corners.push({ x: m, d: BASE + D }); }
  segments(runs, segs); return { kind: 'z', gen: 1, W, runs, segs, leds: [], corners, seams: [], belt: 0, D: BASE + D, n, tw, depth: D, wide: runs[0].u, thin: runs[1].u };
}
// qıya reyka: tórtmúyeshtiń 45° sızıqlar arasındaǵı bólegi [[x, z]…]; lx — shetki tárepten
function slice(w, H, c0, c1) {
  let P = [[0, 0], [w, 0], [w, H], [0, H]]; const f = ([x, z]) => (x + z) * Math.SQRT1_2;
  for (const [c, s] of [[c0, 1], [c1, -1]]) { const O = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], u = (f(a) - c) * s, v = (f(b) - c) * s; if (u >= 0) O.push(a); if (u * v < 0) { const t = u / (u - v); O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); P = O; if (P.length < 3) return []; }
  return P;
}
const noise = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
function laths(w, H, side) {
  const out = [], N = Math.ceil((w + H) * Math.SQRT1_2 / LATH);
  for (let i = 0; i < N; i++) { const p = slice(w, H, i * LATH, i * LATH + LATH * .74); if (p.length) out.push({ p, t: .7 + .42 * noise(i + side * 57) + .16 * noise(Math.floor(i / 5) + side * 91) }); }
  return out;
}
// hár reykanıń (16 sm) kesiletuǵın uzınlıǵı: qıya kesilgen ushları menen
function boards(w, H) {
  const out = [], N = Math.ceil((w + H) * Math.SQRT1_2 / BOARD - .02);
  for (let i = 0; i < N; i++) { const p = slice(w, H, i * BOARD, (i + 1) * BOARD), v = p.map(([x, z]) => (x - z) * Math.SQRT1_2); if (p.length) out.push(Math.max(...v) - Math.min(...v)); }
  return out;
}
function segments(runs, segs) {
  runs.forEach((q, no) => { let u = 0; q.x0 = Math.min(...q.p.map(v => v[0])); q.x1 = Math.max(...q.p.map(v => v[0])); q.d = Math.max(...q.p.map(v => v[1]));
    for (let i = 1; i < q.p.length; i++) { const [x0, d0] = q.p[i - 1], [x1, d1] = q.p[i], l = Math.hypot(x1 - x0, d1 - d0); if (l < 1e-6) continue; segs.push({ part: q.part, right: q.right, no, x0, d0, x1, d1, u0: u, u1: u + l, nx: -(d1 - d0) / l, nd: (x1 - x0) / l }); u += l; } q.u = u; });
}
// dóńgelek múyesh: ishki shetten e aralıqta qansha kesiledi
const bite = (r, e) => e >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - e) ** 2));
// altın sızıqlar [biyikligi, qalıńlıǵı, tek taq tolqında]
const lines = (g, H) => [[.06, .007], [H - .06, .007], ...(g.top > .09 && g.top < H - .2 ? [[H - g.top, .016, 1]] : [])];
export function shape(o, W) {
  if (o.kind === 'w') return wave(o, W); if (o.kind === 'm') return mirror(o, W); if (o.kind === 'c') return cols(o, W); if (o.kind === 's') return steps(o, W); if (o.kind === 't') return center(o, W); if (o.kind === 'r') return rhythm(o, W); if (o.kind === 'z') return zigzag(o, W);
  const sum = (o.bw + o.nw + o.cw) / 100, k = Math.min(1, W * .36 / sum), bw = o.bw / 100 * k, nw = o.nw / 100 * k, cw = o.cw / 100 * k, D = o.d / 100, Dc = cw ? Math.min(D * .6, cw * .5) : 0, half = [], arc = [];
  const r = Math.min(R, D * .4, bw * .2); for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; arc.push([bw - r + r * Math.sin(a), D - r + r * Math.cos(a)]); }
  half.push({ part: 'box', p: [[0, D], ...arc, [bw, 0]] }, { part: 'niche', p: [[bw, BASE], [bw + nw, BASE]] });
  if (cw) half.push({ part: 'col', p: [[bw + nw, BASE], [bw + nw + cw * .35, Dc], [bw + nw + cw, Dc], [bw + nw + cw, FACE]] });
  const a = bw + nw + cw, m = W - 2 * a, h = (m - GAP) / 2, n = Math.max(1, Math.ceil(h / 1.22 - .0041)), rest = h - (n - 1) * 1.22, mid = [], add = (x, w) => mid.push({ part: 'mid', p: [[x, FACE], [x + w, FACE]] });
  for (let i = 0; i < n; i++) add(i ? a + rest + (i - 1) * 1.22 : a, i ? 1.22 : rest);
  mid.push({ part: 'gap', p: [[a + h, .006], [a + h + GAP, .006]] }); for (let i = 0; i < n; i++) add(a + h + GAP + i * 1.22, i < n - 1 ? 1.22 : rest);
  const runs = [...half, ...mid, ...half.map(q => ({ part: q.part, right: true, p: [...q.p].reverse().map(([x, d]) => [W - x, d]) })).reverse()], segs = [];
  segments(runs, segs);
  return { W, bw, nw, cw, D, Dc, a, m, runs, segs, belt: o.belt / 100 };
}
// kesiw ushın: ortası hám oyıq — diywaldıń ózinde, qutı hám baǵana — jayılǵan halında (qaptalı menen) 8-«diywalda»
export function parts(g, mat, H, rail) {
  if (g.kind === 'm') {
    const flat = g.runs.filter(q => q.stone || q.strip).map(q => ({ m: mat[q.part], x0: q.x0, x1: q.x1, part: q.name, real: [q.x0, q.x1, q.x0, q.x1, q.d] }));
    const B = boards(g.rw, H), tilt = ['сол', 'оң'].map((s, i) => ({ k: 9 + i, name: `Қыя рейка, ${s} жағы`, L: B.length * BOARD, H: Math.max(...B), z: B.map((h, j) => ({ m: rail, x0: j * BOARD, x1: (j + 1) * BOARD, h, part: `${s} қыя рейка, астынан ${j + 1}-қатар` })) }));
    return { flat, open: [], tilt, L: g.W };
  }
  if (g.kind === 'w') {
    const flat = [], open = []; let x = 0;
    for (const q of g.runs) { if (q.wood) flat.push({ m: mat.box, x0: q.x0, x1: q.x1, part: q.name, real: [q.x0, q.x1, q.x0, q.x1, q.d] }); else if (q.wave || q.lip) { open.push({ m: mat[q.part], x0: x, x1: x + q.u, part: q.name, real: [x, x + q.u, q.x0, q.x1, q.d] }); x += q.u + .02; } }
    return { flat, open, L: Math.max(g.W, x - .02) };
  }
  const flat = [], open = [], fold = g.runs.filter(q => g.gen ? q.fold : q.part === 'box' || q.part === 'col'), sum = fold.reduce((v, q) => v + q.u, 0), L = Math.max(g.W, sum + .1 * (fold.length - 1)), sp = (L - sum) / Math.max(1, fold.length - 1);
  for (const q of g.runs) if (g.gen ? !q.fold : q.part === 'niche' || q.part === 'mid') flat.push({ m: mat[q.part], x0: q.x0, x1: q.x1 });
  let x = 0; for (const q of fold) { open.push({ m: mat[q.part], x0: x, x1: x + q.u, part: g.gen ? q.name : `${q.right ? 'оң' : 'сол'} ${q.part === 'box' ? 'қуты' : 'бағана'}`, real: [x, x + q.u, q.x0, q.x1, q.d] }); x += q.u + sp; }
  return { flat, open, L };
}

/* ---------- foto ushın súwret: kameradan qaraǵanda diywal tegisligine túsken kórinisi ----------
   C — kameradan diywalǵa shekem, E — kóz biyikligi, cx — kamera diywal boylap qay jerde (m; jazılmasa — ortasında).
   360° fotoda kamera orınınan jıljımaytuǵın bolǵanlıqtan kólemi dál shıǵadı. */
export const proj = (x, z, d, W, C, E, cx = W / 2) => [cx + (x - cx) * C / (C - d), E + (z - E) * C / (C - d)];
const METAL = { gold: [201, 158, 84], silver: [205, 208, 212], black: [40, 39, 40] };
// ayna: kóz tuwrısınan aynaǵa túsken nur bólmeniń qay jerine baratuǵının tawıp, sol noqattı refl/ súwretinen aladı (4,88 × 5,4 × 3 m saxna)
function shine(q, g, H, C, E, k, Y, refl, night, cx) {
  const T = Math.tan(52.5 * Math.PI / 180), A = 55 * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A);
  for (const r of g.runs) if (r.part === 'mirror') {
    const right = r.x0 > g.W / 2, im = refl?.[right ? 1 : 0], far = x => proj(x, 0, .034, g.W, C, E, cx)[0], i0 = Math.round(far(r.x0) * k), w = Math.round(far(r.x1) * k) - i0, y0 = Math.max(0, Math.round(Y(H))), h = Math.round(Y(0)) - y0; if (w < 1) continue;
    if (!im) { const l = q.createLinearGradient(0, y0, 0, y0 + h); [[0, '#e9e8e4'], [.35, '#d3d1cb'], [.62, '#b9b5ad'], [1, '#8f877b']].forEach(([a, c]) => l.addColorStop(a, c)); q.fillStyle = l; q.fillRect(i0, y0, w, h); const s = q.createLinearGradient(i0, 0, i0 + w, 0); s.addColorStop(0, 'rgba(255,255,255,.32)'); s.addColorStop(.5, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(60,55,48,.16)'); q.fillStyle = s; q.fillRect(i0, y0, w, h); continue; }
    const S = im.width, t = document.createElement('canvas'); t.width = t.height = S; const tg = t.getContext('2d', { willReadFrequently: true }); tg.drawImage(im, 0, 0, S, S); const src = tg.getImageData(0, 0, S, S).data, D = q.createImageData(w, h), o = D.data;
    for (let i = 0; i < w; i++) { const X = Math.max(.02, Math.abs((i0 + i + .5) / k - g.W / 2) * 4.88 / g.W); for (let j = 0; j < h; j++) {
      const z = (1 - (j + .5) / h) * 3 - 1.4, s = Math.min(2.44 / X, 1 + 5.4 / 3.55, z > 0 ? 1.6 / z : z < 0 ? -1.4 / z : 99), x = X * s, f = 3.55 - 3.55 * (Math.max(1, s) - 1), F = f * ca + x * sa, u = (x * ca - f * sa) / F / T * (right ? 1 : -1), v = z * s / F / T;
      const px = cl((.5 + u / 2) * S - .5, 0, S - 1.01), py = cl((.5 - v / 2) * S - .5, 0, S - 1.01), a = px | 0, b = py | 0, fx = px - a, fy = py - b, n = (b * S + a) * 4, m = (j * w + i) * 4; for (let c = 0; c < 3; c++) o[m + c] = ((src[n + c] * (1 - fx) + src[n + 4 + c] * fx) * (1 - fy) + (src[n + S * 4 + c] * (1 - fx) + src[n + S * 4 + 4 + c] * fx) * fy) * .97; if (night) { const v = (o[m] + o[m + 1] + o[m + 2]) / 3; for (let c = 0; c < 3; c++) o[m + c] = v + (o[m + c] - v) * .45; } o[m + 3] = 255; } }
    q.putImageData(D, i0, y0);
  }
}
// reyka reńi 360° fotodaǵı reykalarday sál tınıshlaw
export const calm = v => { const g = (v[0] + v[1] + v[2]) / 3; return v.map(x => g + (x - g) * .68); };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export function paint(g, H, ims, { prof, led, C, E, cx: cam, sl, k, rail, refl, night }) {
  const span = Math.max(1, Math.ceil(g.W / 1.22 - .0041)), HH = Math.max(3, H), c = document.createElement('canvas'), q = c.getContext('2d'); c.width = Math.round(1.22 * span * k); c.height = Math.round(HH * k); // panel súwreti aldın kerekli ólshemge kishireytiledi: hár baǵana ushın úlken súwretten oqıw áste
  ims = { ...ims }; const avg = {}; for (const p in ims) { const a = document.createElement('canvas'), b = a.getContext('2d'); a.width = Math.max(64, Math.round(1.22 * k)); a.height = Math.round(3 * k); b.imageSmoothingQuality = 'high'; b.drawImage(ims[p], 0, 0, a.width, a.height); ims[p] = a; const t = document.createElement('canvas'); t.width = t.height = 1; const h = t.getContext('2d'); h.drawImage(ims[p], 0, 0, 1, 1); avg[p] = h.getImageData(0, 0, 1, 1).data; }
  const cx = cam ?? g.W / 2, Y = z => (HH - z) * k, M = METAL[prof] || METAL.gold, N = Math.min(c.width, Math.round(g.W * k)), rgb = (v, f) => `rgb(${v.slice(0, 3).map(x => Math.round(Math.min(255, x * f)))})`;
  for (let i = 0; i < N; i++) {
    const X = (i + .5) / k - cx; let s = 2, hit = null, t = 0;
    for (const e of g.segs) { const ax = e.x0 - cx, bx = e.x1 - e.x0, bd = e.d1 - e.d0, det = X * bd + C * bx; if (Math.abs(det) < 1e-9) continue; const v = ((C - e.d0) * X - ax * C) / det, z = v >= -1e-6 && v <= 1 + 1e-6 ? (C - e.d0 - bd * v) / C : 9; if (z > 0 && z < s) { s = z; hit = e; t = v; } }
    if (!hit) hit = X < 0 ? g.segs[0] : g.segs[g.segs.length - 1], s = 1 - hit.d0 / C, t = X < 0 ? 0 : 1;
    const { part, right } = hit, x = hit.x0 + (hit.x1 - hit.x0) * t, xm = right ? g.W - x : Math.min(x, g.W - x), u = hit.u0 + (hit.u1 - hit.u0) * t, zz = z => E + (z - E) / s;
    if (part === 'gap' && g.kind) { q.fillStyle = rgb(M, .5 + .55 * Math.sin(t * Math.PI)); q.fillRect(i, 0, 1, c.height); continue; }
    if (part === 'gap') { q.fillStyle = '#17120d'; q.fillRect(i, 0, 1, c.height); const e = Math.min(t, 1 - t); if (prof !== 'none' && e < .22) { q.fillStyle = rgb(M, .8); q.fillRect(i, 0, 1, c.height); } continue; }
    if (part === 'dark') { q.fillStyle = '#1d1610'; q.fillRect(i, 0, 1, c.height); continue; } if (part === 'lath' || part === 'mirror') continue;
    const im = ims[part], sx = Math.min(im.width - 1, u % 1.2201 / 1.22 * im.width), sw = Math.max(1, im.width / 1.22 / k); q.globalCompositeOperation = 'source-over';
    for (let r = 0; r * sl < H; r++) { const a = r * sl, b = Math.min(H, a + sl), h = b - a; q.drawImage(im, Math.min(sx, im.width - sw), im.height * (1 - h / 3), sw, im.height * h / 3, i, Y(zz(b)), 1, Y(zz(a)) - Y(zz(b)) + 1); if (r) { q.fillStyle = 'rgba(20,14,8,.55)'; q.fillRect(i, Y(zz(a)) - 1, 1, Math.max(1.5, .004 * k)); } }
    // jaqtı-saya: beti burılǵan sayın qarańǵı, shıǵıńqı bólektiń janında saya
    let f = .66 + .34 * hit.nd, glow = 0;
    const R = g.runs[hit.no], uu = u / R.u;
    let edge = 0;
    if (g.gen) {
      if (R.slope) { f = cl(.45 + .55 * (.85 * hit.nd - .2 * hit.nx), .72, 1); edge = prof !== 'none' && R.cr && R.x1 - x < .5 / k + .003; }
      else if (hit.nd < .5) { const lo = Math.min(hit.d0, hit.d1), hi = Math.max(hit.d0, hit.d1); f = .5; if (led) glow = .7 * (1 - (hit.d0 + (hit.d1 - hit.d0) * t - lo) / (hi - lo)); }
      else {
        const a = x - R.f0, b = R.f1 - x, L = (R.gl ? Math.exp(-a / .1) : 0) + (R.gr ? Math.exp(-b / .1) : 0); f = .94;
        if (R.hl) f *= 1 - .42 * Math.exp(-a / (R.hl * .9 + .004)); if (R.hr) f *= 1 - .42 * Math.exp(-b / (R.hr * .9 + .004));
        if (led && L) { f += (.78 - f) * Math.min(1, L * 1.4); glow = 1.5 * L + .06; }
        if (R.sl && a < .5 / k + .0015 || R.sr && b < .5 / k + .0015) f *= .55;
        edge = prof !== 'none' && (R.cl && a < .5 / k + .003 || R.cr && b < .5 / k + .003);
      }
    }
    else if (g.kind === 'm') { const e = Math.min(uu, 1 - uu) * R.u; f = R.lip ? .5 : .95 - (R.strip ? .28 * Math.exp(-e / .006) : .3 * Math.exp(-e / .012)); }
    else if (g.kind) {
      if (R.wave) { f = cl(.12 + .86 * (.8 * hit.nd - .6 * hit.nx), .3, 1); if (R.wave === 2) { f *= 1 - .3 * Math.exp(-uu * g.sw / .05); if (led) glow = 1.9 * Math.exp(-(1 - uu) * g.sw / .085) + 1.1 * Math.exp(-uu * g.sw / .05); } }
      else if (R.lip) { f = .5; if (led) glow = 1.1 * (1 - (hit.d0 + (hit.d1 - hit.d0) * t) / g.D); }
      else f = .92;
    } else if (part === 'niche') { const a = xm - g.bw, b = g.bw + g.nw - xm; f *= 1 - .42 * Math.exp(-a / (g.D * .9)) - .2 * Math.exp(-b / .05); if (led) { f = .7; glow = 1.5 * Math.exp(-a / .1) + .16; } }
    if (part === 'box' && !g.kind) { const e = xm / g.bw; if (hit.nd < .05) f = .5; else if (hit.nd < .95) f = .6 + .4 * hit.nd; if (hit.nd < .05 && led) glow = .9 * (1 - hit.d0 / g.D * (1 - t)); if (hit.nd > .99 && (Math.abs(e - .13) < .0024 / g.bw + .5 / k / g.bw || Math.abs(e - .86) < .0024 / g.bw + .5 / k / g.bw)) f *= .42; }
    if (part === 'col' && !g.kind) { if (hit.nd < .99 && hit.nd > .05) { f = .6; if (led) glow = .12; } else if (hit.nd >= .99) f = .92; if (hit.nd <= .05) { f = .5; if (led) glow = .5; } }
    if (part === 'mid' && !g.kind) { const a = Math.min(xm - g.a, 9); f *= 1 - .45 * Math.exp(-a / (g.Dc * 1.2 + .005)); if (led) glow = .8 * Math.exp(-a / .045); const n = Math.min(u, g.runs[hit.no].u - u); if (n < .5 / k + .0015 && a > .01) f *= .55; }
    q.globalCompositeOperation = 'multiply'; q.fillStyle = `rgb(${[f, f, f].map(v => Math.round(255 * cl(v, 0, 1)))})`; q.fillRect(i, 0, 1, c.height);
    if (glow > .01) { q.globalCompositeOperation = 'lighter'; const v = avg[part], w = [1, .8, .52]; q.fillStyle = `rgb(${w.map((e, j) => Math.round(Math.min(190, v[j] * e * glow * .62)))})`; q.fillRect(i, 0, 1, c.height); }
    q.globalCompositeOperation = 'source-over';
    if (edge) { q.fillStyle = rgb(M, .95); q.fillRect(i, 0, 1, c.height); }
    if (R.wood) {   // múyeshi dóńgelek: kesilgen jeriniń artı ishkerirek
      const e = (R.wood > 0 ? 1 - uu : uu) * R.u, h = bite(g.r, e), th = Math.max(1.2, .006 * k), sl = Math.min(8, Math.abs(bite(g.r, e + .5 / k) - bite(g.r, Math.max(0, e - .5 / k))) * k);
      if (h) for (const [z0, z1] of [[0, h], [H - h, H]]) { const y0 = Y(zz(z1)), y1 = Y(zz(z0)); q.fillStyle = 'rgba(24,14,6,.36)'; q.fillRect(i, y0, 1, y1 - y0); q.fillStyle = rgb(M, .9); q.fillRect(i, (z0 ? y1 : y0) - (th + sl) / 2, 1, th + sl); }
      if (e < .006 + .5 / k) { q.fillStyle = rgb(M, .9); q.fillRect(i, Y(zz(H - g.r)), 1, Y(zz(g.r)) - Y(zz(H - g.r))); }
    }
    if (R.wave) for (const [z, w, one] of lines(g, H)) if (!one || R.wave === 1) { const h = Math.max(1.5, w * k), y = Y(zz(z)) - h / 2; q.fillStyle = 'rgba(20,12,4,.35)'; q.fillRect(i, y + h, 1, Math.max(1, .006 * k)); q.fillStyle = rgb(M, .55 + .6 * f); q.fillRect(i, y, 1, h); }
    if (g.belt && (part === 'niche' || part === 'col') && g.belt < H) {
      const a = Y(zz(Math.min(H, g.belt + BELT))), h = Y(zz(g.belt)) - a, e = part === 'niche' ? .92 + .5 * Math.exp(-(xm - g.bw) / .1) * (led ? 1 : 0) - .22 * Math.sin((xm - g.bw) / g.nw * Math.PI) : .45 + .7 * hit.nd;
      const l = q.createLinearGradient(0, a, 0, a + h); l.addColorStop(0, rgb(M, e * 1.25)); l.addColorStop(.18, rgb(M, e)); l.addColorStop(.8, rgb(M, e * .82)); l.addColorStop(1, rgb(M, e * .55)); q.fillStyle = 'rgba(20,12,4,.3)'; q.fillRect(i, a + h, 1, .012 * k); q.fillStyle = l; q.fillRect(i, a, 1, h);
    }
  }
  if (g.kind === 'm') {
    shine(q, g, H, C, E, k, Y, refl, night, cx); const base = calm(hex(rail));
    for (const r of g.runs) if (r.dir) {
      const X = x => proj(r.dir > 0 ? r.x0 + x : r.x1 - x, 0, .04, g.W, C, E, cx)[0] * k, w = r.x1 - r.x0; q.save(); q.beginPath(); q.rect(Math.min(X(0), X(w)), Y(H), Math.abs(X(w) - X(0)), H * k); q.clip(); q.fillStyle = rgb(base, .2); q.fillRect(Math.min(X(0), X(w)), Y(H), Math.abs(X(w) - X(0)), H * k);
      for (const { p, t } of laths(w, H, r.dir)) { q.beginPath(); p.forEach(([x, z], i) => q[i ? 'lineTo' : 'moveTo'](X(x), Y(z))); q.closePath(); q.fillStyle = rgb(base, t * 1.12); q.fill(); }
      const e = q.createLinearGradient(X(w), 0, X(w - .03), 0); e.addColorStop(0, 'rgba(0,0,0,.45)'); e.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = e; q.fillRect(Math.min(X(0), X(w)), Y(H), Math.abs(X(w) - X(0)), H * k); q.restore();
    }
  }
  return { c, span };
}

/* ---------- 3D: betler [{part, pos, uv, nor}]; belbew óz aldına ---------- */
export function solid(g, H, sl) {
  const by = new Map(), get = k => by.get(k) || by.set(k, { part: k, pos: [], uv: [], nor: [], idx: [] }).get(k);
  const quad = (o, a, b, z0, z1, n0, n1, u0, u1, v0) => { const i = o.pos.length / 3; o.pos.push(a[0], z0, a[1], b[0], z0, b[1], b[0], z1, b[1], a[0], z1, a[1]); o.uv.push(u0, z0 - v0, u1, z0 - v0, u1, z1 - v0, u0, z1 - v0); o.nor.push(n0[0], 0, n0[1], n1[0], 0, n1[1], n1[0], 0, n1[1], n0[0], 0, n0[1]); o.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  if (g.kind === 'm') solidM(g, H, get, quad);
  if (g.kind === 'w') solidW(g, H, sl, get, quad);
  g.segs.forEach((s, i) => {
    if (g.runs[s.no].wood || s.part === 'lath') return;
    const n = [s.nx, s.nd], near = e => { const o = g.segs[e]; return o && o.no === s.no && o.nx * s.nx + o.nd * s.nd > .9 ? [(o.nx + s.nx) / 2, (o.nd + s.nd) / 2] : n; }, a = [s.x0, s.d0], b = [s.x1, s.d1];
    for (let r = 0; r * sl < H - .002; r++) quad(get(s.part), a, b, r * sl, Math.min(H, (r + 1) * sl), near(i - 1), near(i + 1), s.u0, s.u1, r * sl);
    if (g.belt && g.belt < H && (s.part === 'niche' || s.part === 'col')) { const e = .008, z1 = Math.min(H - .01, g.belt + BELT), A = [a[0] + s.nx * e, a[1] + s.nd * e], B = [b[0] + s.nx * e, b[1] + s.nd * e], o = get('belt'); quad(o, A, B, g.belt, z1, n, n, 0, 1, 0);
      for (const z of [g.belt, z1]) { const j = o.pos.length / 3, y = z === z1 ? 1 : -1; o.pos.push(a[0], z, a[1], b[0], z, b[1], B[0], z, B[1], A[0], z, A[1]); o.uv.push(0, 0, 1, 0, 1, 1, 0, 1); for (let m = 0; m < 4; m++) o.nor.push(0, y, 0); y > 0 ? o.idx.push(j, j + 2, j + 1, j, j + 3, j + 2) : o.idx.push(j, j + 1, j + 2, j, j + 2, j + 3); } }
  });
  return [...by.values()];
}
function solidM(g, H, get, quad) {
  const F = [0, 1], z0 = .026, z1 = .04;   // reyka reńi — 6 dáreje: hár birine óz materialı (Real foto noqat reńlerin oqımaydı)
  for (const r of g.runs) {
    if (r.part === 'gap') for (const [x, n] of [[r.x0, -1], [r.x1, 1]]) quad(get('gap'), [x, n < 0 ? .02 : r.d], [x, n < 0 ? r.d : .02], 0, H, [n, 0], [n, 0], 0, 1, 0);
    if (!r.dir) continue; const w = r.x1 - r.x0, X = x => r.dir > 0 ? r.x0 + x : r.x1 - x; quad(get('dark'), [r.x0, .024], [r.x1, .024], 0, H, F, F, 0, 1, 0);
    const put = (P, n, t) => { const l = Math.round(cl((t - .7) / .58, 0, 1) * 5), o = get('lath' + l); o.tone = (.7 + l * .116) ** 2; const i = o.pos.length / 3; P.forEach(v => { o.pos.push(...v); o.nor.push(...n); o.uv.push(0, 0); }); for (let j = 1; j < P.length - 1; j++) o.idx.push(i, i + j, i + j + 1); };
    for (const { p, t } of laths(w, H, r.dir)) {
      const Q = p.map(([x, z]) => [X(x), z]); if (r.dir < 0) Q.reverse(); put(Q.map(([x, z]) => [x, z, z1]), [0, 0, 1], t);
      Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (Math.abs(dx) < 1e-5 || Math.abs(dz) < 1e-5) return; put([[...a, z0], [...b, z0], [...b, z1], [...a, z1]], [dz / l, -dx / l, 0], t); });
    }
  }
}
function solidW(g, H, sl, get, quad) {
  // aǵash: aldı — múyeshi dóńgelek, artında (kesilgen múyeshtiń ornında) ishkerirek turǵan sol panel
  const F = [0, 1], tri = (o, P, n, U) => { const i = o.pos.length / 3; P.forEach((v, j) => { o.pos.push(...v); o.nor.push(...n); o.uv.push(...U[j]); }); o.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  for (const q of g.runs) if (q.wood) {
    const s = q.wood, X = e => s > 0 ? q.x1 - e : q.x0 + e, E = [0]; for (let j = 1; j <= 16; j++) E.push(g.r * (1 - Math.cos(j / 16 * Math.PI / 2))); E.push(g.bw);
    const o = get('box'), m = get('belt'), d = q.d;
    for (let j = 1; j < E.length; j++) {
      let [e0, e1] = [E[j - 1], E[j]]; if (s > 0) [e0, e1] = [e1, e0]; const x0 = X(e0), x1 = X(e1), h0 = bite(g.r, e0), h1 = bite(g.r, e1);
      for (let r = 0; r * sl < H - .002; r++) { const a = r * sl, b = Math.min(H, a + sl), z = [Math.max(a, h0), Math.max(a, h1), Math.min(b, H - h1), Math.min(b, H - h0)]; if (z[2] <= z[1] && z[3] <= z[0]) continue; tri(o, [[x0, z[0], d], [x1, z[1], d], [x1, z[2], d], [x0, z[3], d]], [0, 0, 1], [[x0 - q.x0, z[0] - a], [x1 - q.x0, z[1] - a], [x1 - q.x0, z[2] - a], [x0 - q.x0, z[3] - a]]); }
      if (h0 || h1) for (const up of [0, 1]) {   // altın jiyek
        const y = h => up ? H - h : h, w = .006, D = d + .002, l = Math.hypot(x1 - x0, h1 - h0), nx = (up ? 1 : -1) * (h1 - h0) / l * -1, L = [[x0, y(h0)], [x1, y(h1)]], cx = X(g.r), cz = up ? H - g.r : g.r, inn = ([x, z]) => { const v = Math.hypot(cx - x, cz - z) || 1; return [x + (cx - x) / v * w, z + (cz - z) / v * w]; }, I = L.map(inn);
        const lo = up ? I : L, hi = up ? L : I; tri(m, [[...lo[0], D], [...lo[1], D], [...hi[1], D], [...hi[0], D]], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]);
        const [a, b] = up ? [L[0], L[1]] : [L[1], L[0]]; tri(m, [[...a, D], [...b, D], [...b, BACK], [...a, BACK]], [nx, up ? 1 : -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      }
    }
    const xi = X(0), xa = Math.min(xi, X(.006)), xb = Math.max(xi, X(.006)); quad(m, [xa, d + .002], [xb, d + .002], g.r, H - g.r, F, F, 0, 1, 0);
    s > 0 ? quad(m, [xi, d + .002], [xi, BACK], g.r, H - g.r, [1, 0], [1, 0], 0, 1, 0) : quad(m, [xi, BACK], [xi, d + .002], g.r, H - g.r, [-1, 0], [-1, 0], 0, 1, 0);
    const [b0, b1] = s > 0 ? [q.x1 - g.r, q.x1] : [q.x0, q.x0 + g.r]; for (const [z0, z1] of [[0, g.r], [H - g.r, H]]) quad(get('box'), [b0, BACK], [b1, BACK], z0, z1, F, F, b0 - q.x0, b1 - q.x0, 0);
  }
  for (const s of g.segs) {
    const q = g.runs[s.no]; if (!q.wave) continue; const n = [s.nx, s.nd], P = e => [[s.x0 + s.nx * e, s.d0 + s.nd * e], [s.x1 + s.nx * e, s.d1 + s.nd * e]];
    for (const [z, w, one] of lines(g, H)) if (!one || q.wave === 1) { const [a, b] = P(.004); quad(get('belt'), a, b, z - w / 2, z + w / 2, n, n, 0, 1, 0); }
    if (q.wave === 2) { const [a, b] = P(.004), v = [s.u0 / q.u, s.u1 / q.u]; quad(get('glow'), a, b, 0, H, n, n, 1 - v[0], 1 - v[1], 0); quad(get('glow'), a, b, 0, H, n, n, .25 + v[0] * .75, .25 + v[1] * .75, 0); }
  }
}
