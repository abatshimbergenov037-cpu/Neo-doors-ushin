/* Bambuk panel — esap: panellerdiń jaylasıwı, kesiw kartası, profiller hám smeta.
   Taza funkciyalar (DOM joq), sonlıqtan Node-da da tekseriledi: node tools/bambuk-test.mjs

   Bólme — tuwrı tórtmúyesh: L (uzınlıǵı), W (eni), H (biyikligi), 4 diywal.
   1- hám 3-diywal L uzınlıqta, 2- hám 4-diywal W uzınlıqta. Diywallar saat tili boyınsha keledi:
   1-diywaldıń oń shetinde 2-diywal baslanadı, h.t.b. (bólme ishinen qaraǵanda).
   Diywal: { zones: [{ w, mat }], h, open: [{ t: 'door'|'window', x, y, w, h }] }
     zones — diywaldı enine bólimlerge bóliw (sońǵısınıń eni — qalǵan bólegi); mat — tovar id, '' — panelsiz
     h — panel biyikligi (bos bolsa potolokqa shekem)
     open — esik/ayna: x — diywaldıń shep shetinen, y — poldan (esikte 0) */

export const EPS = 0.005; // 5 mm

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
export const r2 = v => Math.round(v * 100) / 100;

export const wallLen = (room, i) => num(i % 2 ? room.W : room.L);

export function coverH(room, wall) {
  const H = num(room.H), h = num(wall && wall.h);
  return clamp(h > 0 ? h : H, 0, H);
}

export function zonesOf(wall, width) {
  const zs = wall && wall.zones && wall.zones.length ? wall.zones : [{ mat: '' }];
  const out = [];
  let x = 0;
  zs.forEach((z, i) => {
    const last = i === zs.length - 1;
    const w = last ? width - x : clamp(num(z.w), 0, width - x);
    if (w > EPS) out.push({ i, x0: x, x1: x + w, mat: z.mat || '' });
    x += w;
  });
  return out;
}

export function openingsOf(wall, width, H) {
  return ((wall && wall.open) || []).map((o, k) => {
    const x0 = clamp(num(o.x), 0, width), x1 = clamp(x0 + num(o.w), 0, width);
    const y0 = clamp(o.t === 'door' ? 0 : num(o.y), 0, H), y1 = clamp(y0 + num(o.h), 0, H);
    return { k, t: o.t === 'door' ? 'door' : 'window', x0, x1, y0, y1 };
  }).filter(o => o.x1 - o.x0 > EPS && o.y1 - o.y0 > EPS);
}

// [s, e] interval minus the [a, b] cuts → free intervals
export function subtract(s, e, cuts) {
  let out = [[s, e]];
  for (const [a, b] of cuts) {
    const nx = [];
    for (const [p, q] of out) {
      if (b <= p + EPS || a >= q - EPS) { nx.push([p, q]); continue; }
      if (a > p + EPS) nx.push([p, a]);
      if (b < q - EPS) nx.push([b, q]);
    }
    out = nx;
  }
  return out.filter(([p, q]) => q - p > EPS);
}

/* ---------- 2D packing: pieces into sheets (MaxRects, best short side fit, no rotation:
   the panel's pattern runs along its length) ---------- */
const T = 1e-6;
const inside = (a, b) => a.x >= b.x - T && a.y >= b.y - T && a.x + a.w <= b.x + b.w + T && a.y + a.h <= b.y + b.h + T;

class Sheet {
  constructor(W, H) { this.W = W; this.H = H; this.free = [{ x: 0, y: 0, w: W, h: H }]; this.items = []; }
  fit(w, h) {
    let best = null;
    for (const f of this.free) {
      if (w > f.w + T || h > f.h + T) continue;
      const a = Math.min(f.w - w, f.h - h), b = Math.max(f.w - w, f.h - h);
      if (!best || a < best.a - T || (Math.abs(a - best.a) <= T && b < best.b)) best = { x: f.x, y: f.y, a, b };
    }
    return best;
  }
  place(it, pos) {
    const r = { x: pos.x, y: pos.y, w: it.w, h: it.h };
    this.items.push({ ...it, px: r.x, py: r.y });
    const nf = [];
    for (const f of this.free) {
      if (r.x >= f.x + f.w - T || r.x + r.w <= f.x + T || r.y >= f.y + f.h - T || r.y + r.h <= f.y + T) { nf.push(f); continue; }
      if (r.x > f.x + T) nf.push({ x: f.x, y: f.y, w: r.x - f.x, h: f.h });
      if (r.x + r.w < f.x + f.w - T) nf.push({ x: r.x + r.w, y: f.y, w: f.x + f.w - r.x - r.w, h: f.h });
      if (r.y > f.y + T) nf.push({ x: f.x, y: f.y, w: f.w, h: r.y - f.y });
      if (r.y + r.h < f.y + f.h - T) nf.push({ x: f.x, y: r.y + r.h, w: f.w, h: f.y + f.h - r.y - r.h });
    }
    this.free = nf.filter((a, i) => a.w > 0.01 && a.h > 0.01 &&
      !nf.some((b, j) => j !== i && inside(a, b) && (!inside(b, a) || j < i)));
  }
  used() { return this.items.reduce((s, p) => s + p.w * p.h, 0); }
}

export function pack(pieces, W, H) {
  const items = pieces.slice().sort((a, b) => (b.h - a.h) || (b.w - a.w));
  const sheets = [];
  for (const it of items) {
    let best = null;
    for (const s of sheets) {
      const f = s.fit(it.w, it.h);
      if (f && (!best || f.a < best.f.a - T || (Math.abs(f.a - best.f.a) <= T && f.b < best.f.b))) best = { s, f };
    }
    if (!best) {
      const s = new Sheet(W, H);
      sheets.push(s);
      best = { s, f: s.fit(it.w, it.h) || { x: 0, y: 0 } };
    }
    best.s.place(it, best.f);
  }
  return sheets.map(s => ({ W, H, items: s.items, used: s.used() }));
}

// 1D: profile lines into bars of length L (first fit decreasing)
export function packBars(lens, L) {
  const pieces = [];
  for (let l of lens) {
    while (l > L + EPS) { pieces.push(L); l -= L; }
    if (l > EPS) pieces.push(l);
  }
  pieces.sort((a, b) => b - a);
  const bars = [];
  for (const p of pieces) {
    const i = bars.findIndex(r => r >= p - EPS);
    if (i < 0) bars.push(L - p); else bars[i] -= p;
  }
  return { bars: bars.length, total: pieces.reduce((s, p) => s + p, 0) };
}

/* ---------- one zone of a wall: columns of panels (or slats), pieces, profile lines ---------- */
function layZone(z, hc, H, opens, p, tag, S, out) {
  const cw = p.w, L = p.l, slat = p.type === 'slat';
  const zo = opens.map(o => ({ ...o, x0: Math.max(o.x0, z.x0), x1: Math.min(o.x1, z.x1), y0: Math.max(o.y0, 0), y1: Math.min(o.y1, hc) }))
    .filter(o => o.x1 - o.x0 > EPS && o.y1 - o.y0 > EPS);
  const n = Math.max(1, Math.ceil((z.x1 - z.x0 - EPS) / cw));
  for (let k = 0; k < n; k++) {
    const a = z.x0 + k * cw, b = Math.min(z.x1, a + cw);
    if (b - a <= EPS) continue;
    // an opening as wide as the whole column leaves pieces above and below it; a narrower one is cut out of the piece
    const block = zo.filter(o => o.x0 <= a + EPS && o.x1 >= b - EPS).map(o => [o.y0, o.y1]);
    const free = subtract(0, hc, block);
    out.cols.push({ zi: z.i, k, a, b, free });
    for (const [s, e] of free) {
      let y = s;
      while (e - y > EPS) {
        const h = Math.min(L, e - y);
        out.pieces.push({ mat: p.id, w: slat ? cw : b - a, h, cw: b - a, x: a, y, tag: tag + (k + 1) });
        if (!slat && y + h < e - EPS) out.prof.push({ t: 'joint', x0: a, y0: y + h, x1: b, y1: y + h });
        y += h;
      }
    }
    if (!slat && k > 0) { // joint between two columns, except where an opening touches the line
      const cut = zo.filter(o => o.x0 <= a + EPS && o.x1 >= a - EPS).map(o => [o.y0, o.y1]);
      for (const [s, e] of subtract(0, hc, cut)) out.prof.push({ t: 'joint', x0: a, y0: s, x1: a, y1: e });
    }
  }
  // finishing edge around each opening, where it is not the zone's own border
  for (const o of zo) {
    if (o.x0 > z.x0 + EPS) out.prof.push({ t: 'edge', x0: o.x0, y0: o.y0, x1: o.x0, y1: o.y1 });
    if (o.x1 < z.x1 - EPS) out.prof.push({ t: 'edge', x0: o.x1, y0: o.y0, x1: o.x1, y1: o.y1 });
    if (o.y0 > EPS) out.prof.push({ t: 'edge', x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y0 });
    if (o.y1 < hc - EPS) out.prof.push({ t: 'edge', x0: o.x0, y0: o.y1, x1: o.x1, y1: o.y1 });
  }
  // top edge: always when the panels stop below the ceiling, at the ceiling if the settings say so
  if (hc < H - EPS || S.edgeTop) {
    const cut = zo.filter(o => o.y1 >= hc - EPS).map(o => [o.x0, o.x1]);
    for (const [s, e] of subtract(z.x0, z.x1, cut)) out.prof.push({ t: 'edge', x0: s, y0: hc, x1: e, y1: hc });
  }
  if (S.edgeBottom) {
    const cut = zo.filter(o => o.y0 <= EPS).map(o => [o.x0, o.x1]);
    for (const [s, e] of subtract(z.x0, z.x1, cut)) out.prof.push({ t: 'edge', x0: s, y0: 0, x1: e, y1: 0 });
  }
  const area = (z.x1 - z.x0) * hc - zo.reduce((s, o) => s + (o.x1 - o.x0) * (o.y1 - o.y0), 0);
  return Math.max(0, area);
}

/* ---------- one room ---------- */
export function layRoom(room, ri, cat, S) {
  const H = num(room.H);
  const walls = [0, 1, 2, 3].map(wi => {
    const wall = (room.walls && room.walls[wi]) || {};
    const width = wallLen(room, wi);
    const hc = coverH(room, wall);
    const opens = openingsOf(wall, width, H);
    const zones = zonesOf(wall, width).map(z => ({ ...z, prod: cat.get(z.mat) || null, area: 0 }));
    const out = { wi, width, H, hc, opens, zones, cols: [], pieces: [], prof: [], area: 0 };
    zones.forEach(z => {
      if (!z.prod || hc <= EPS) return;
      z.area = layZone(z, hc, H, opens, z.prod, `${ri + 1}.${wi + 1}-`, S, out);
      out.area += z.area;
    });
    // borders between neighbouring zones of one wall
    for (let i = 1; i < zones.length; i++) {
      const A = zones[i - 1].prod, B = zones[i].prod, x = zones[i].x0;
      if ((!A && !B) || hc <= EPS) continue;
      const t = A && B && A.type === 'panel' && B.type === 'panel' ? 'joint' : 'edge';
      const cut = opens.filter(o => o.x0 <= x + EPS && o.x1 >= x - EPS).map(o => [o.y0, o.y1]);
      for (const [s, e] of subtract(0, hc, cut)) out.prof.push({ t, x0: x, y0: s, x1: x, y1: e });
    }
    return out;
  });
  // corners: the end of wall i meets the start of wall i+1
  for (let i = 0; i < 4; i++) {
    const A = walls[i], B = walls[(i + 1) % 4];
    const za = A.zones[A.zones.length - 1], zb = B.zones[0];
    const ha = za && za.prod && za.x1 >= A.width - EPS ? A.hc : 0;
    const hb = zb && zb.prod && zb.x0 <= EPS ? B.hc : 0;
    const c = Math.min(ha, hb);
    if (c > EPS) A.prof.push({ t: 'inner', x0: A.width, y0: 0, x1: A.width, y1: c, corner: true });
    if (ha > c + EPS) A.prof.push({ t: 'edge', x0: A.width, y0: c, x1: A.width, y1: ha });
    if (hb > c + EPS) B.prof.push({ t: 'edge', x0: 0, y0: c, x1: 0, y1: hb });
  }
  return { ri, L: num(room.L), W: num(room.W), H, walls, area: walls.reduce((s, w) => s + w.area, 0) };
}

/* ---------- whole project → layout, cutting plan, estimate lines ---------- */
export function calcProject(prj, S) {
  const cat = new Map((S.catalog || []).map(p => [p.id, p]));
  const rooms = (prj.rooms || []).map((r, ri) => layRoom(r, ri, cat, S));
  const mats = new Map();
  const plen = { joint: [], inner: [], edge: [] };
  let area = 0;
  for (const r of rooms) {
    area += r.area;
    for (const w of r.walls) {
      for (const pc of w.pieces) {
        if (!mats.has(pc.mat)) mats.set(pc.mat, { prod: cat.get(pc.mat), pieces: [], area: 0 });
        mats.get(pc.mat).pieces.push(pc);
      }
      for (const z of w.zones) if (z.prod && z.area > 0) {
        if (!mats.has(z.prod.id)) mats.set(z.prod.id, { prod: z.prod, pieces: [], area: 0 });
        mats.get(z.prod.id).area += z.area;
      }
      for (const l of w.prof) plen[l.t].push(Math.hypot(l.x1 - l.x0, l.y1 - l.y0));
    }
  }
  const o = prj.opts || {};
  const reserve = Math.max(0, num(o.reserve));
  const over = prj.over || {};
  const lines = [];
  const add = (key, kind, calc, price, extra) => {
    const q = over[key] != null && over[key] !== '' ? num(over[key]) : calc;
    lines.push({ key, kind, calc, qty: q, price, sum: Math.round(q * price), ...extra });
  };
  const cut = [];
  // the catalog's order, so the estimate does not jump around while you type
  for (const p of S.catalog || []) {
    const m = mats.get(p.id);
    if (!m || !m.pieces.length) continue;
    const sheets = pack(m.pieces, p.w, p.l);
    const n = Math.ceil(sheets.length * (1 + reserve / 100) - 1e-9);
    cut.push({ prod: p, sheets });
    add('m:' + p.id, 'mat', n, num(p.price), { prod: p, area: m.area, sheets: sheets.length });
  }
  const P = S.prof || {};
  const bar = num(P.len) || 2.8;
  for (const t of ['joint', 'inner', 'edge']) {
    if (!plen[t].length) continue;
    const b = packBars(plen[t], bar);
    add('p:' + t, 'prof', b.bars, num(P[t]), { t, len: b.total });
  }
  const G = S.glue || {};
  if (area > EPS && num(G.m2) > 0) add('glue', 'glue', Math.ceil(area / num(G.m2) - 1e-9), num(G.price));
  (prj.extras || []).forEach((x, i) => { if (x && (x.name || num(x.qty) || num(x.price))) add('x:' + i, 'extra', num(x.qty), num(x.price), { name: x.name || '', i }); });
  if (o.labor && num(S.labor) > 0 && area > EPS) add('labor', 'labor', r2(area), num(S.labor));
  if (num(o.delivery) > 0) add('deliv', 'deliv', 1, num(o.delivery));
  const sub = lines.reduce((s, l) => s + l.sum, 0);
  const disc = Math.round(sub * clamp(num(o.discount), 0, 100) / 100);
  return { rooms, lines, cut, area, sub, disc, total: sub - disc };
}
