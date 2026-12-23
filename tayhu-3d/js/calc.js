/* Bambuk panel — esap: panellerdiń jaylasıwı, kesiw kartası, profiller hám smeta.
   Taza funkciyalar (DOM joq), sonlıqtan Node-da da tekseriledi: node tools/bambuk-test.mjs

   Bólmeniń forması (room.shape):
     'rect'  — tuwrı tórtmúyesh: L (uzınlıǵı), W (eni), 4 diywal; 1- hám 3-diywal L, 2- hám 4-diywal W uzınlıqta
     'poly'  — durıs kópmúyesh: n tárep (3…12), hár tárepi a
     'round' — dóńgelek: diametri D, n bólekke (2…12) bólingen — hár bólegi óz aldına diywal
     'free'  — óz sızılǵanı: pts — múyeshleriniń ornı [[x, z], …] metrde, saat tili boyınsha (z — aldıǵa qaray)
   H — biyikligi. Diywallar saat tili boyınsha keledi: 1-diywaldıń oń shetinde 2-diywal baslanadı, h.t.b.
   (bólme ishinen qaraǵanda). 1-diywal artta.
   Diywal: { zones: [{ w, mat }], h, bend, open: [{ t: 'door'|'window', x, y, w, h }] }
     zones — diywaldı enine bólimlerge bóliw (sońǵısınıń eni — qalǵan bólegi); mat — tovar id, '' — panelsiz
     h — panel biyikligi (bos bolsa potolokqa shekem)
     bend — diywal sırtqa iyilgen: ortasındaǵı tereńligi, m ('rect' hám 'poly' ushın; 0 — tuwrı)
     open — esik/ayna: x — diywaldıń shep shetinen, y — poldan (esikte 0)
   Iyilgen diywaldıń uzınlıǵı — dóńgelek boyınsha (jayılǵan diywal): paneller sonday kesiledi. */

export const EPS = 0.005; // 5 mm

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
export const r2 = v => Math.round(v * 100) / 100;

/* ---------- the room's shape: walls round the floor ---------- */
export const SHAPES = ['rect', 'poly', 'round', 'free'];
// a drawn room needs three corners at least; without them it is a rectangle again
const freeOk = room => Array.isArray(room.pts) && room.pts.length >= 3 && room.pts.length <= 40;
export const shapeOf = room => room && SHAPES.includes(room.shape) && (room.shape !== 'free' || freeOk(room)) ? room.shape : 'rect';
export function wallCount(room) {
  const s = shapeOf(room);
  if (s === 'rect') return 4;
  if (s === 'free') return room.pts.length;
  return clamp(Math.round(num(room.n)) || (s === 'poly' ? 6 : 4), s === 'poly' ? 3 : 2, 12);
}

// a wall from p0 to p1 (chord c), bulging out by s in its middle: radius, half angle, length along the curve
function arcOf(c, s) {
  if (!(s > EPS) || !(c > EPS)) return { R: 0, al: 0, len: c };
  const R = (c * c / 4 + s * s) / (2 * s), al = 2 * Math.atan(2 * s / c);
  return { R, al, len: 2 * R * al };
}
/* a point t metres along wall w (0 … w.len), in the wall's own frame: u along the chord from p0, v into the room;
   tu, tv — the direction the wall runs there */
export function wallAt(w, t) {
  if (!w.R) return { u: t, v: 0, tu: 1, tv: 0 };
  const b = -w.al + t / w.R;
  return { u: w.c / 2 + w.R * Math.sin(b), v: -w.s + w.R * (1 - Math.cos(b)), tu: Math.cos(b), tv: Math.sin(b) };
}
// the wall's frame → plan coordinates (x, z): z grows towards the front of the room
export const toPlan = (w, u, v) => [w.p0[0] + w.d[0] * u + w.n[0] * v, w.p0[1] + w.d[1] * u + w.n[1] * v];

/* plan of a room: walls with their ends (p0 → p1), chord, bulge, radius and length; the outline of the floor
   (the curves as short straight pieces), its size (L × W round the outline), floor area and perimeter.
   The middle of the outline is at (0, 0). min — the smallest size the room may have (the 3D view uses 0.5 m) */
export function planOf(room, min = 0) {
  const s = shapeOf(room), n = wallCount(room), ws = (room && room.walls) || [];
  const sz = v => Math.max(min, num(v));
  let v, auto = 0;
  if (s === 'rect') {
    const L = sz(room.L), W = sz(room.W);
    v = [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]];
  } else if (s === 'free') {
    v = room.pts.map(p => [num(p[0]), num(p[1])]);
  } else {
    const R = s === 'poly' ? sz(room.a) / (2 * Math.sin(Math.PI / n)) : sz(room.D) / 2, f0 = -Math.PI / 2 - Math.PI / n;
    v = Array.from({ length: n }, (_, k) => [R * Math.cos(f0 + k * 2 * Math.PI / n), R * Math.sin(f0 + k * 2 * Math.PI / n)]);
    if (s === 'round') auto = R * (1 - Math.cos(Math.PI / n));
  }
  const walls = v.map((p0, i) => {
    const p1 = v[(i + 1) % n], c = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const d = c > 1e-9 ? [(p1[0] - p0[0]) / c, (p1[1] - p0[1]) / c] : [1, 0];
    const b = s === 'round' ? auto : clamp(num(ws[i] && ws[i].bend), 0, c / 2);
    const a = arcOf(c, b);
    return { i, p0, p1, c, s: a.R ? b : 0, R: a.R, al: a.al, len: a.len, d, n: [-d[1], d[0]] };
  });
  // the outline: each wall from its start, curves in steps of about 4°
  const pts = [];
  for (const w of walls) {
    const k = w.R ? Math.max(2, Math.ceil(w.al * 2 / 0.07)) : 1;
    for (let j = 0; j < k; j++) { const a = wallAt(w, w.len * j / k); pts.push(toPlan(w, a.u, a.v)); }
  }
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  if (!pts.length) x0 = x1 = z0 = z1 = 0;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, mv = p => [p[0] - cx, p[1] - cz];
  pts.forEach((p, i) => { pts[i] = mv(p); });
  walls.forEach(w => { w.p0 = mv(w.p0); w.p1 = mv(w.p1); });
  // floor area: the corners' polygon and the round pieces the curved walls add to it
  let area = 0;
  for (const w of walls) area += (w.p0[0] * w.p1[1] - w.p1[0] * w.p0[1]) / 2 + (w.R ? w.R * w.R * (2 * w.al - Math.sin(2 * w.al)) / 2 : 0);
  return { shape: s, n, walls, pts, L: x1 - x0, W: z1 - z0, mid: [-cx, -cz], area, per: walls.reduce((a, w) => a + w.len, 0) };
}

// a room told as walls clockwise from above (each wall's length in metres, the room's angle in degrees
// at its end: 90 a square corner, 135 a cut one, 270 one jutting in) to its corners, the first wall along x,
// centred, in metres to the centimetre. Measured or guessed sizes never quite close: the turns share what is left over
// to 360°, so the angles stay as told, then each wall gives or takes a little length, the long ones more,
// till the last corner meets the first. null when the walls are too far from closing.
export function closeWalls(len, angle) {
  const n = len.length;
  if (n < 3 || angle.length !== n || len.some(v => !(v >= 0.05 && v <= 60))) return null;
  let turn = angle.map(a => (a > 0 && a < 360 ? 180 - a : 90) * Math.PI / 180);
  const left = (2 * Math.PI - turn.reduce((s, v) => s + v, 0)) / n;
  turn = turn.map(v => v + left);
  const u = [];
  let dir = 0;
  for (let i = 0; i < n; i++) { u.push([Math.cos(dir), Math.sin(dir)]); dir += turn[i]; }
  // the gap e = Σ len·u; the smallest change δ, weighed by length, with Σ δ·u = −e
  const e = [0, 0], M = [0, 0, 0];
  u.forEach(([a, b], i) => { e[0] += len[i] * a; e[1] += len[i] * b; M[0] += len[i] * a * a; M[1] += len[i] * a * b; M[2] += len[i] * b * b; });
  const tot = len.reduce((s, v) => s + v, 0), det = M[0] * M[2] - M[1] * M[1];
  if (Math.hypot(e[0], e[1]) > tot * 0.35 || Math.abs(det) < 1e-9) return null;
  const lx = (M[2] * e[0] - M[1] * e[1]) / det, lz = (M[0] * e[1] - M[1] * e[0]) / det;
  const L2 = len.map((l, i) => l - l * (u[i][0] * lx + u[i][1] * lz));
  if (L2.some(v => !(v >= 0.05))) return null;
  const p = [[0, 0]];
  for (let i = 0; i < n - 1; i++) p.push([p[i][0] + L2[i] * u[i][0], p[i][1] + L2[i] * u[i][1]]);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return p.map(([x, z]) => [Math.round((x - (x0 + x1) / 2) * 100) / 100 || 0, Math.round((z - (z0 + z1) / 2) * 100) / 100 || 0]);
}

// corners going round clockwise: no two walls (other than ones side by side) cross
export function goodPlan(p) {
  const n = p.length, cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let area = 0;
  for (let i = 0; i < n; i++) area += p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1];
  if (!(area > 0)) return false;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const a = p[i], b = p[(i + 1) % n], c = p[j], d = p[(j + 1) % n];
    if (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) return false;
  }
  return true;
}

// a room told wall by wall as someone turns to the right inside it (the order a photo shows them from left to
// right), maybe without the walls behind the camera. With all of them (the angles add up to (n-2)·180°) the
// outline is closed as closeWalls does; with some missing, the walls told are laid end to end and one straight
// wall closes the room. Wall `first` ends up along x (the far wall at the top of the plan).
// → {pts, added} (added: the closing wall was made, it is the last one), or null
export function roomFromWalls(len, angle, first = 0) {
  const n = len.length;
  if (n < 2 || angle.length !== n || len.some(v => !(v >= 0.05 && v <= 60))) return null;
  const sum = angle.reduce((s, a) => s + a, 0), tot = len.reduce((s, v) => s + v, 0);
  let p = null, added = false;
  if (n >= 3 && Math.abs(sum - (n - 2) * 180) <= 20) p = closeWalls(len, angle);
  if (!p) {
    const q = [[0, 0]];
    let dir = 0;
    for (let i = 0; i < n; i++) {
      q.push([q[i][0] + len[i] * Math.cos(dir), q[i][1] + len[i] * Math.sin(dir)]);
      if (i < n - 1) dir += (180 - angle[i]) * Math.PI / 180;
    }
    const e = q.pop();
    if (Math.hypot(e[0], e[1]) < tot * 0.04) { if (n < 3) return null; p = closeWalls(len, angle) || q; }
    else {
      q.push(e);
      p = q; added = true;
      // the two corners of the closing wall, as laid: when about square (or a multiple of 45°), made exactly so
      const m = q.length, inner = i => { const a = q[(i + m - 1) % m], b = q[i], c = q[(i + 1) % m];
        let d = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
        while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; return 180 - d * 180 / Math.PI; };
      const snap = a => Math.abs(a - Math.round(a / 45) * 45) <= 5 ? Math.round(a / 45) * 45 : a;
      const L = len.concat([Math.hypot(e[0], e[1])]), A = angle.slice(0, n - 1).concat([snap(inner(n)), snap(inner(0))]);
      const sq = L.length >= 3 && Math.abs(A.reduce((s, a) => s + a, 0) - (L.length - 2) * 180) <= 1 ? closeWalls(L, A) : null;
      if (sq) p = sq;
    }
  }
  if (!p || p.length < 3 || !goodPlan(p)) return null;
  // wall `first` along x, its start first
  const m = p.length, k = Math.min(Math.max(first | 0, 0), m - 1), r = p.slice(k).concat(p.slice(0, k));
  const a = -Math.atan2(r[1][1] - r[0][1], r[1][0] - r[0][0]), c = Math.cos(a), s = Math.sin(a);
  const t = r.map(([x, z]) => [x * c - z * s, x * s + z * c]);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of t) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const pts = t.map(([x, z]) => [Math.round((x - (x0 + x1) / 2) * 100) / 100 || 0, Math.round((z - (z0 + z1) / 2) * 100) / 100 || 0]);
  return { pts, added, first: k };
}

// the angle (radians) the room turns at the corner where wall w ends and wall w2 starts:
// more than 0 — an ordinary (inner) corner, less than 0 — a corner that juts into the room (outer), about 0 — no corner
export function cornerTurn(w, w2) {
  const e = w.R ? [Math.cos(w.al), Math.sin(w.al)] : [1, 0], b = w2.R ? [Math.cos(w2.al), -Math.sin(w2.al)] : [1, 0];
  const t1 = [w.d[0] * e[0] + w.n[0] * e[1], w.d[1] * e[0] + w.n[1] * e[1]];
  const t2 = [w2.d[0] * b[0] + w2.n[0] * b[1], w2.d[1] * b[0] + w2.n[1] * b[1]];
  return Math.atan2(t1[0] * t2[1] - t1[1] * t2[0], t1[0] * t2[0] + t1[1] * t2[1]);
}
export const FLAT = 0.17; // below about 10° two walls go on as one surface: no corner between them

export const wallLen = (room, i) => { const w = planOf(room).walls[i]; return w ? w.len : 0; };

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
    return { k, t: o.t === 'door' ? 'door' : 'window', x0, x1, y0, y1, c: o.c };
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
  const cw = p.w, L = p.ost ? p.l : S.len ? p.type === 'slat' ? S.len.rail : S.len.panel : p.l, slat = p.type === 'slat';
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
        if (slat && S.len && y + h < e - EPS) out.cuts.push({ x0: a, x1: b, y: y + h, c: p.c });
        y += h;
      }
    }
    if (!slat && !p.ost && k > 0) { // joint between two columns, except where an opening touches the line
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
  const H = num(room.H), plan = planOf(room);
  const walls = plan.walls.map((pw, wi) => {
    const wall = (room.walls && room.walls[wi]) || {};
    const width = pw.len;
    const hc = coverH(room, wall);
    const opens = openingsOf(wall, width, H);
    const zones = zonesOf(wall, width).map(z => ({ ...z, prod: cat.get(z.mat) || null, area: 0 }));
    const out = { wi, width, H, hc, opens, zones, cols: [], pieces: [], prof: [], cuts: [], area: 0, bend: pw.s, R: pw.R };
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
  // corners: the end of wall i meets the start of wall i+1. Where two curved walls go on as one
  // (a round room), it is a plain joint between two panels, not a corner
  const n = walls.length;
  for (let i = 0; i < n; i++) {
    const A = walls[i], B = walls[(i + 1) % n];
    const za = A.zones[A.zones.length - 1], zb = B.zones[0];
    const ha = za && za.prod && za.x1 >= A.width - EPS ? A.hc : 0;
    const hb = zb && zb.prod && zb.x0 <= EPS ? B.hc : 0;
    const c = Math.min(ha, hb), turn = cornerTurn(plan.walls[i], plan.walls[(i + 1) % n]), kind = Math.abs(turn) < FLAT ? '' : turn > 0 ? 'inner' : 'outer';
    if (c > EPS) A.prof.push(!kind ? { t: za.prod.type === 'panel' && zb.prod.type === 'panel' ? 'joint' : 'edge', x0: A.width, y0: 0, x1: A.width, y1: c }
      : { t: kind, x0: A.width, y0: 0, x1: A.width, y1: c, corner: kind });
    if (ha > c + EPS) A.prof.push({ t: 'edge', x0: A.width, y0: c, x1: A.width, y1: ha });
    if (hb > c + EPS) B.prof.push({ t: 'edge', x0: 0, y0: c, x1: 0, y1: hb });
  }
  return { ri, L: plan.L, W: plan.W, H, walls, plan, area: walls.reduce((s, w) => s + w.area, 0) };
}

/* ---------- whole project → layout, cutting plan, estimate lines ---------- */
export function calcProject(prj, S) {
  const cat = new Map((S.catalog || []).map(p => [p.id, p]));
  const rooms = (prj.rooms || []).map((r, ri) => layRoom(r, ri, cat, S));
  const mats = new Map();
  const plen = { joint: [], inner: [], outer: [], edge: [] };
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
  for (const t of ['joint', 'inner', 'outer', 'edge']) {
    if (!plen[t].length) continue;
    const b = packBars(plen[t], bar);
    // an outer corner costs as an inner one, unless the shop gave it its own price
    add('p:' + t, 'prof', b.bars, num(t === 'outer' && P.outer == null ? P.inner : P[t]), { t, len: b.total });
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
