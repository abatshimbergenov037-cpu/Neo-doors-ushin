/* Интерьер 3D — есап: ҳәр дийўал бөлек, кейин улыўма.
   Дийўал зоналарға бөлинеди (шептен оңға), зона лист ени менен тик жолақларға, жолақ — кесиндилерге
   (лист узынлығынан бийик болса бир неше қатар). Тепкишек жабатуғын жери (W.bot) есапқа кирмейди. */
import { CATALOG, PRICES } from './data.js';

const E = 1e-6;
// пайдаланыўшының өзи қосқан панельлери (S.custom)
let CUSTOM = [];
export const setCustom = list => { CUSTOM = Array.isArray(list) ? list : []; };
export const prod = id => CATALOG.find(p => p.id === id) || CUSTOM.find(p => p.id === id) || null;
export const priceOf = (S, k) => (S.prices && S.prices[k] != null ? S.prices[k] : (k.startsWith('p:') ? brandPrice(S, prod(k.slice(2)) || {}) : PRICES[k]) || 0);
// TAYHU листлериниң баҳасы бир: «Баҳалар» да бир жерден өзгереди
const brandPrice = (S, p) => p.brand === 'TAYHU' ? (S.prices && S.prices.tayhu != null ? S.prices.tayhu : PRICES.tayhu) : p.price;

// тепкишек сызығы: u ноқатында панель қай бийикликтен басланады
export function botAt(W, u) {
  const b = W.bot;
  if (!b) return W.z0;
  if (u <= b[0][0]) return Math.max(W.z0, b[0][1]);
  for (let i = 1; i < b.length; i++) if (u <= b[i][0] + E) {
    const [u0, z0] = b[i - 1], [u1, z1] = b[i], t = u1 - u0 < E ? 0 : (u - u0) / (u1 - u0);
    return Math.max(W.z0, z0 + (z1 - z0) * t);
  }
  return Math.max(W.z0, b[b.length - 1][1]);
}
// [x0, x1] аралығындағы сынық ноқатлар (шетлери менен)
const knots = (W, x0, x1) => [x0, ...(W.bot || []).map(k => k[0]).filter(u => u > x0 + E && u < x1 - E), x1];

export function zonesOf(W, st) {
  const zs = st && st.z && st.z.length ? st.z : [{ w: 0, m: '' }], out = [];
  let x = 0;
  zs.forEach((z, i) => {
    const last = i === zs.length - 1, w = Math.max(0, last || !(z.w > 0) ? W.len - x : Math.min(z.w, W.len - x));
    if (w > 0.004 || last) out.push({ i, x0: x, x1: x + w, m: z.m || '', p: prod(z.m) });
    x += w;
  });
  return out;
}

// проёмлар дийўал ишинде, бир-бирине кирмейди
export function fixOps(W, st) {
  (st.op || []).forEach(o => {
    o.w = Math.max(0.2, Math.min(o.w, W.len)); o.x = Math.max(0, Math.min(o.x, W.len - o.w));
    o.s = Math.max(0, o.s || 0); o.h = Math.max(0.2, Math.min(o.h, W.z1 - o.s));
  });
}

export function wallLayout(W, st) {
  const ops = (st && st.op) || [], zones = zonesOf(W, st), top = W.z1;
  const R = { W, zones, pieces: [], area: 0, vj: [], hj: [], edge: [], cover: [false, false] };
  zones.forEach((z, zi) => {
    z.strips = []; z.levels = [];
    if (!z.p) return;
    const pw = z.p.w, L = z.p.l;
    for (let lv = W.z0 + L; lv < top - 0.005; lv += L) z.levels.push(lv);
    let k = 0;
    for (let x = z.x0; x < z.x1 - 0.004; x += pw) {
      const sx0 = x, sx1 = Math.min(x + pw, z.x1), bmin = Math.min(...knots(W, sx0, sx1).map(u => botAt(W, u)));
      k++;
      if (bmin > top - 0.02) continue;
      let iv = [[bmin, top]];
      ops.forEach(o => {
        if (o.x > sx0 + 0.005 || o.x + o.w < sx1 - 0.005) return;
        iv = iv.flatMap(([a, b]) => [[a, Math.min(b, o.s)], [Math.max(a, o.s + o.h), b]].filter(([c, d]) => d - c > 0.02));
      });
      z.levels.forEach(lv => { iv = iv.flatMap(([a, b]) => (lv > a + 0.005 && lv < b - 0.005 ? [[a, lv], [lv, b]] : [[a, b]])); });
      const s = { k, x0: sx0, x1: sx1, w: sx1 - sx0, bmin, iv };
      z.strips.push(s);
      iv.forEach(([a, b]) => R.pieces.push({ id: z.p.id, w: s.w, h: b - a, wall: W.n, strip: k, zone: zi }));
    }
    // таза майдан: тепкишек сызығынан жоқары, проёмларсыз
    const ks = knots(W, z.x0, z.x1);
    for (let i = 1; i < ks.length; i++) R.area += (ks[i] - ks[i - 1]) * (top - (botAt(W, ks[i - 1]) + botAt(W, ks[i])) / 2);
    ops.forEach(o => {
      const ow = Math.min(o.x + o.w, z.x1) - Math.max(o.x, z.x0);
      if (ow > 0) R.area -= ow * Math.max(0, Math.min(o.s + o.h, top) - Math.max(o.s, botAt(W, o.x + o.w / 2)));
    });
    const vlen = x => Math.max(0, top - botAt(W, x) - ops.filter(o => x > o.x + 0.005 && x < o.x + o.w - 0.005).reduce((a, o) => a + Math.min(o.h, top - o.s), 0));
    if (z.p.type === 'panel') {
      // тик стыклар ҳәм бийик дийўалдағы жатық стыклар
      z.strips.slice(1).forEach(s => R.vj.push({ x: s.x0, len: vlen(s.x0) }));
      z.levels.forEach(lv => {
        let len = z.strips.filter(s => s.bmin < lv - 0.005).reduce((a, s) => a + s.w, 0);
        ops.forEach(o => { if (o.s < lv && o.s + o.h > lv) len -= Math.max(0, Math.min(o.x + o.w, z.x1) - Math.max(o.x, z.x0)); });
        if (len > 0.01) R.hj.push({ z: lv, x0: z.x0, x1: z.x1, len });
      });
    }
    // зона шетлери: қоңсы зона панель болса — стык, болмаса — шетки профиль
    const prev = zones[zi - 1], next = zones[zi + 1];
    if (prev) { if (!prev.p) R.edge.push({ x: z.x0, len: vlen(z.x0) }); else if (prev.p.type === 'panel' && z.p.type === 'panel') R.vj.push({ x: z.x0, len: vlen(z.x0) }); else if (z.p.type === 'panel') R.edge.push({ x: z.x0, len: vlen(z.x0) }); }
    if (next && (!next.p || (next.p.type !== 'panel' && z.p.type === 'panel'))) R.edge.push({ x: z.x1, len: vlen(z.x1) });
    // проём әтирапы
    ops.forEach(o => { const c = o.x + o.w / 2; if (c > z.x0 && c <= z.x1 && o.s + o.h > botAt(W, c)) R.edge.push({ x: c, op: 1, len: o.s < 0.01 ? 2 * o.h + o.w : 2 * (o.h + o.w) }); });
  });
  R.area = Math.max(0, R.area);
  R.cover = [!!zones[0].p, !!zones[zones.length - 1].p];
  R.endLen = [top - botAt(W, 0), top - botAt(W, W.len)];
  R.jointM = R.vj.reduce((a, j) => a + j.len, 0) + R.hj.reduce((a, j) => a + j.len, 0);
  R.edgeM = R.edge.reduce((a, j) => a + j.len, 0);
  return R;
}

/* кесиндилерди листлерге жайластырыў (гильотина, айландырмай): ени pw, узынлығы L */
export function pack(pieces, pw, L) {
  const sheets = [];
  [...pieces].sort((a, b) => b.h - a.h || b.w - a.w).forEach(p => {
    let done = false;
    for (const s of sheets) {
      let bi = -1, ba = Infinity;
      s.free.forEach((f, i) => { if (p.w <= f.w + E && p.h <= f.h + E && f.w * f.h < ba) { ba = f.w * f.h; bi = i; } });
      if (bi >= 0) { put(s, bi, p); done = true; break; }
    }
    if (!done) { const s = { free: [{ x: 0, y: 0, w: pw, h: L }], used: [] }; sheets.push(s); put(s, 0, p); }
  });
  return sheets;
}
function put(s, i, p) {
  const f = s.free.splice(i, 1)[0];
  s.used.push({ ...p, x: f.x, y: f.y });
  if (f.w - p.w > 0.02) s.free.push({ x: f.x + p.w, y: f.y, w: f.w - p.w, h: f.h });
  if (f.h - p.h > 0.02) s.free.push({ x: f.x, y: f.y + p.h, w: p.w, h: f.h - p.h });
}
const byProd = pieces => { const m = {}; pieces.forEach(p => (m[p.id] = m[p.id] || []).push(p)); return m; };
const sheetsOf = pieces => Object.entries(byProd(pieces)).map(([id, ps]) => { const p = prod(id); return { p, sheets: pack(ps, p.w, p.l) }; });

export function estimate(S, O) {
  const P = k => priceOf(S, k), bar = PRICES.bar;
  const lay = {}, per = [];
  O.walls.forEach(W => { lay[W.id] = wallLayout(W, S.walls[W.id]); });
  const extra = (S.extra || []).map((x, i) => {
    const W = { id: 'X' + i, n: 'Қ' + (i + 1), name: x.name, len: x.w, z0: 0, z1: x.h, bot: null, ends: {}, extra: 1, paint: '#ece5d8', xi: i };
    return wallLayout(W, { op: [], z: [{ w: 0, m: x.m }] });
  });
  const all = [...O.walls.map(W => lay[W.id]), ...extra];
  let joint = 0, corner = 0, edge = 0, area = 0, pieces = [], highWall = false;
  const cornerOf = {};
  all.forEach(R => {
    const W = R.W;
    let e = R.edgeM, j = R.jointM, c = 0;
    if (W.extra) { if (R.cover[0]) e += 2 * (W.z1 - W.z0); }
    else ['L', 'R'].forEach((side, si) => {
      if (!R.cover[si]) return;
      const adj = W.ends[side], other = adj && lay[adj[0]], oc = other && other.cover[adj[1] === 'L' ? 0 : 1];
      if (!oc) { e += R.endLen[si]; return; }
      const len = Math.min(R.endLen[si], other.endLen[adj[1] === 'L' ? 0 : 1]);
      if (adj[2] === 'flat') j += len / 2; else { c += len / 2; cornerOf[W.id] = (cornerOf[W.id] || 0) + len / 2; }
    });
    joint += j; corner += c; edge += e; area += R.area; pieces = pieces.concat(R.pieces);
    if (R.pieces.length && W.z1 > 3.5) highWall = true;
    if (!R.pieces.length) return;
    const alone = sheetsOf(R.pieces), nSheets = alone.reduce((a, s) => a + s.sheets.length, 0);
    const sum = alone.reduce((a, s) => a + s.sheets.length * P('p:' + s.p.id), 0) + Math.ceil(j / bar - E) * P('joint') + Math.ceil(e / bar - E) * P('edge')
      + Math.ceil(R.area / PRICES.glueM2 - E) * P('glue') + R.area * P('labor');
    per.push({ R, W, area: R.area, sheets: nSheets, alone, jointM: j, edgeM: e, cornerM: c, sum: Math.round(sum) });
  });
  const rows = [], cut = sheetsOf(pieces);
  const add = (g, name, qty, unit, price, note = '') => { if (qty > 0) rows.push({ g, name, qty, unit, price, sum: Math.round(qty * price), note }); };
  cut.forEach(c => add('w', `${c.p.name}${c.p.code ? ` (${c.p.code})` : ''}, ${fmt(c.p.w)} × ${fmt(c.p.l)} м`, c.sheets.length, 'дана', P('p:' + c.p.id)));
  const bars = m => Math.ceil(m / bar - E);
  add('w', 'Қосыўшы профиль', bars(joint), 'дана', P('joint'), fmt(joint, 1) + ' м');
  add('w', 'Мүйеш профили', bars(corner), 'дана', P('corner'), fmt(corner, 1) + ' м');
  add('w', 'Шетки (финиш) профиль', bars(edge), 'дана', P('edge'), fmt(edge, 1) + ' м');
  add('w', 'Желим', Math.ceil(area / PRICES.glueM2 - E), 'дана', P('glue'), fmt(area, 1) + ' м²');
  add('w', 'Панель монтажы', +area.toFixed(1), 'м²', P('labor'));
  // потолок
  const up = v => Math.ceil(v * 10 - E) / 10;
  let cA = { matte: 0, satin: 0, gloss: 0 }, cStd = 0, cFloat = 0, spots = 0, lustre = 0, highCeil = false;
  const ceil = [];
  O.zones.forEach(z => {
    const c = S.ceil[z.id];
    if (!c || !c.on) return;
    const a = up(z.w * z.d), pm = up(2 * (z.w + z.d));
    cA[c.film] += a; if (c.perim === 'float') cFloat += pm; else cStd += pm;
    spots += c.spots | 0; lustre += c.lustre ? 1 : 0; if (z.h > 3.5) highCeil = true;
    ceil.push({ z, c, a, pm });
  });
  add('c', 'Натяжной потолок, матовый', +cA.matte.toFixed(1), 'м²', P('film_matte'));
  add('c', 'Натяжной потолок, сатин', +cA.satin.toFixed(1), 'м²', P('film_satin'));
  add('c', 'Натяжной потолок, глянец', +cA.gloss.toFixed(1), 'м²', P('film_gloss'));
  add('c', 'Потолок профили (багет)', +cStd.toFixed(1), 'м', P('cprof'));
  add('c', 'Вставка (заглушка)', +cStd.toFixed(1), 'м', P('cinsert'));
  add('c', '«Парящий» профиль', +cFloat.toFixed(1), 'м', P('cfloat'));
  add('c', 'LED лента', +cFloat.toFixed(1), 'м', P('led'));
  add('c', 'Блок питания', Math.ceil(cFloat / 10 - E), 'дана', P('psu'));
  add('c', 'Светильник (орны ҳәм монтажы)', spots, 'дана', P('spot'));
  add('c', 'Люстра (орны ҳәм монтажы)', lustre, 'дана', P('lustre'));
  if (highWall || highCeil) add('h', 'Бийикликте ислеў (леса)', 1, 'жумыс', P('high'));
  const sumW = rows.filter(r => r.g === 'w').reduce((a, r) => a + r.sum, 0), sumC = rows.filter(r => r.g === 'c').reduce((a, r) => a + r.sum, 0);
  const sub = rows.reduce((a, r) => a + r.sum, 0), disc = Math.round(sub * Math.max(0, Math.min(100, +S.client.disc || 0)) / 100);
  return { lay, extra, per, rows, cut, ceil, area, joint, corner, edge, sumW, sumC, sub, disc, total: sub - disc };
}

export const fmt = (v, d = 2) => (+v).toFixed(d).replace('.', ',');
export const money = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const mm = v => Math.round(v * 1000);

// светильниклер торы: зона ишинде n дана, дийўаллардан бирдей аралықта
export function spotGrid(z, n) {
  n |= 0;
  if (n < 1) return [];
  const nx = Math.max(1, Math.min(n, Math.round(Math.sqrt(n * z.w / z.d)))), ny = Math.ceil(n / nx), out = [];
  for (let j = 0; j < ny; j++) {
    const m = j === ny - 1 ? n - nx * (ny - 1) : nx;
    for (let i = 0; i < m; i++) out.push([z.x0 + (i + 0.5) * z.w / m, z.y0 + (j + 0.5) * z.d / ny]);
  }
  return out;
}
