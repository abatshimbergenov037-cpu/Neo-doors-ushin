/* Neo Doors 3D zal — zaldıń jobası (diywallar, bólimler, esiklerdiń ornı) hám onıń 3D kórinisi.
   Ólshemler metrde. Kiriw esigi z = +5.6 tárepinde, zal -z qaray sozıladı; x = 0 — ortadaǵı jol. */
import * as T from './vendor/three.module.min.js';

export const SECTIONS = [
  { id: 'sirtqi', s: 'entrance', title: 'Sirtqi esikler', wall: '#cfc4b4' },
  { id: 'eko', s: 'eko-shpon', title: 'Eko shpon', wall: '#56645c' },
  { id: 'rossiya', s: 'rossiya-krashenye', title: 'Rossiya krashenye', wall: '#75503f' },
  { id: 'bella', s: 'bella', title: 'Bella', wall: '#8c4030' },
  { id: 'mestnye', s: 'mestnye-krashenye', title: 'Mestnye krashenye', wall: '#46525f' },
  { id: 'skinovyy', s: 'skinovyy', title: 'Skinovyy', wall: '#3a312b' }
];
const TRIMC = '#efe8dd', RED = '#d93a2b', INK = '#1c1714';
const AISLE = 4.2, WALL_H = 2.75, CEIL = 3.45, TH = 0.16, GAP = 0.34, LOBBY = 5.6, LOUNGE = 3.9;
const EYE = 1.55;

/* ---------------- plan ---------------- */
export function makePlan(items, sizes) {
  const by = s => items.filter(i => i.s === s).map(i => i.n);
  const S = id => SECTIONS.find(x => x.id === id);
  // each bay: doors on three walls, listed left to right as the visitor sees them from the aisle
  const bay = (id, side, list, l, b) => ({ sec: S(id), side, rows: [list.slice(0, l), list.slice(l, l + b), list.slice(l + b)] });
  const e = by('entrance'), k = by('eko-shpon'), r = by('rossiya-krashenye'), bl = by('bella'), m = by('mestnye-krashenye'), sk = by('skinovyy');
  const left = [bay('sirtqi', -1, e.slice(0, 10), 3, 4), bay('sirtqi', -1, e.slice(10), 3, 4), bay('rossiya', -1, r.slice(0, 7), 2, 3), bay('rossiya', -1, r.slice(7), 2, 2)];
  const right = [bay('eko', 1, k.slice(0, 10), 3, 4), bay('eko', 1, k.slice(10), 3, 4), bay('bella', 1, bl, 2, 4), bay('mestnye', 1, m, 2, 2)];

  const rowLen = q => q.reduce((a, n) => a + sizes[n].w + GAP, GAP);
  const D = Math.max(...[...left, ...right].flatMap(b => [rowLen(b.rows[0]), rowLen(b.rows[2])])) + 0.1;
  const need = q => q.reduce((a, b) => a + (b.w = Math.max(rowLen(b.rows[1]), 3.9)), 0) + (q.length - 1) * TH;
  const L = Math.max(need(left), need(right));
  for (const q of [left, right]) { const extra = (L - need(q)) / q.length; q.forEach(b => (b.w += extra)); }

  const xi = AISLE / 2, xo = xi + D, walls = [], doors = [], solids = [], bays = [];
  const wall = (a, b, color, list = [], o = {}) => { // a -> b: left to right for someone facing the wall
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), r = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [-r[1], r[0]];
    const w = { a, b, len, r, n, color, th: Math.atan2(-r[1], r[0]), doors: [], h: o.h || WALL_H, sec: o.sec, bay: o.bay };
    const gap = (len - list.reduce((s, q) => s + sizes[q].w, 0)) / (list.length + 1);
    let t = gap;
    for (const q of list) {
      const { w: dw, h: dh, c } = sizes[q], u = t + dw / 2;
      const d = { n: q, w: dw, h: dh, c, u, x: a[0] + r[0] * u, z: a[1] + r[1] * u, nx: n[0], nz: n[1], th: w.th, sec: o.sec, bay: o.bay, room: o.room || 3 };
      w.doors.push(d); doors.push(d); t += dw + gap;
    }
    walls.push(w); return w;
  };

  for (const q of [left, right]) {
    let z = 0;
    q.forEach((b, i) => {
      const s = b.side, z0 = z, z1 = z - b.w, I = s * xi, O = s * xo, c = b.sec.wall;
      const id = bays.length, o = { sec: b.sec, bay: id };
      const side = { ...o, room: b.w - 0.45 }, back = { ...o, room: D + AISLE - 0.6 };
      if (s < 0) { wall([I, z0], [O, z0], c, b.rows[0], side); wall([O, z0], [O, z1], c, b.rows[1], back); wall([O, z1], [I, z1], c, b.rows[2], side); }
      else { wall([I, z1], [O, z1], c, b.rows[0], side); wall([O, z1], [O, z0], c, b.rows[1], back); wall([O, z0], [I, z0], c, b.rows[2], side); }
      bays.push({ id, sec: b.sec, side: s, x0: Math.min(I, O), x1: Math.max(I, O), z0, z1, gate: [0, (z0 + z1) / 2], mouth: I });
      // partition after the bay (and one before the first)
      if (!i) solids.push([Math.min(I, O), z0, Math.max(I, O), z0 + TH]);
      solids.push([Math.min(I, O), z1 - TH, Math.max(I, O), z1]);
      z = z1 - TH;
    });
  }
  const zEnd = -L - TH, zFar = zEnd - LOUNGE;
  // partition ends towards the aisle
  for (const s of [-1, 1]) {
    const cap = (z0, z1) => s < 0 ? wall([-xi, z0], [-xi, z1], TRIMC) : wall([xi, z1], [xi, z0], TRIMC);
    cap(TH, 0); bays.filter(b => b.side === s).forEach(b => cap(b.z1, b.z1 - TH));
  }
  // lobby: the first partitions seen from the entrance, side walls, shop front
  const brand = wall([-xo, TH], [-xi, TH], RED), info = wall([xi, TH], [xo, TH], TRIMC);
  wall([-xo, LOBBY], [-xo, TH], '#e2d9cb', [], { h: CEIL }); wall([xo, TH], [xo, LOBBY], '#e2d9cb', [], { h: CEIL });
  const front = wall([xo, LOBBY], [-xo, LOBBY], '#d9d0c2', [], { h: CEIL });
  // lounge with the last series on the far wall
  const lounge = bays.length, sk0 = S('skinovyy');
  wall([-xi, zEnd], [-xo, zEnd], TRIMC); wall([xo, zEnd], [xi, zEnd], TRIMC);
  wall([-xo, zEnd], [-xo, zFar], '#d9cfc0', [], { h: CEIL }); wall([xo, zFar], [xo, zEnd], '#d9cfc0', [], { h: CEIL });
  const skl = rowLen(sk) + 1.2;
  wall([-xo, zFar], [-skl / 2, zFar], '#d9cfc0', [], { h: CEIL });
  wall([-skl / 2, zFar], [skl / 2, zFar], sk0.wall, sk, { h: CEIL, sec: sk0, bay: lounge, room: LOUNGE + 1.5 });
  wall([skl / 2, zFar], [xo, zFar], '#d9cfc0', [], { h: CEIL });
  bays.push({ id: lounge, sec: sk0, side: 0, x0: -xo, x1: xo, z0: zEnd, z1: zFar, gate: [0, zEnd + 0.4] });

  const desk = [xi + 0.75, 0.95, xi + 3.15, 1.6], sofas = [[-xo + 0.25, zFar + 0.8, -xo + 1.15, zFar + 3.0], [xo - 1.15, zFar + 0.8, xo - 0.25, zFar + 3.0]];
  const pots = [[-xo + 0.65, LOBBY - 0.75], [xo - 0.65, LOBBY - 0.75], [-xi - 0.55, zEnd - 0.55], [xi + 0.55, zEnd - 0.55]];
  solids.push(desk, ...sofas, ...pots.map(([x, z]) => [x - 0.3, z - 0.3, x + 0.3, z + 0.3]));
  const bounds = [-xo, zFar, xo, LOBBY];

  /* where a visitor stands, and the way from place to place (through the aisle) */
  const region = (x, z) => {
    if (z > 0) return { k: 'lobby', gate: [0, 0.6] };
    const b = bays.find(q => q.side && z <= q.z0 && z >= q.z1 - TH && (q.side < 0 ? x < q.mouth : x > q.mouth));
    if (b) return { k: 'b' + b.id, gate: b.gate };
    return z < zEnd ? { k: 'lounge', gate: [0, zEnd + 0.2] } : { k: 'aisle' };
  };
  const route = (a, b) => {
    const A = region(...a), B = region(...b);
    if (A.k === B.k) return [a, b];
    const p = [a, A.gate, B.gate, b].filter(Boolean);
    return p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > 0.25);
  };
  const R = 0.32, hit = (x, z) => solids.some(s => x > s[0] - R && x < s[2] + R && z > s[1] - R && z < s[3] + R);
  const free = (x, z) => x > bounds[0] + R && x < bounds[2] - R && z > bounds[1] + R && z < bounds[3] - R && !hit(x, z);

  return { walls, doors, bays, solids, bounds, desk, sofas, pots, brand, info, front, xi, xo, L, zEnd, zFar, region, route, free, EYE };
}

/* ---------------- drawing helpers ---------------- */
const lin = c => { const q = new T.Color(c); return [q.r, q.g, q.b]; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, aniso = 4) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t; };
const FONT = "'Manrope', system-ui, sans-serif";
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

class Batch { // many coloured quads in one mesh; light is painted into the vertex colours
  constructor() { this.p = []; this.c = []; this.i = []; this.uv = []; }
  quad(P, C, U) { const k = this.p.length / 3; for (let j = 0; j < 4; j++) { this.p.push(...P[j]); this.c.push(...(Array.isArray(C[0]) ? C[j] : C)); this.uv.push(...(U ? U[j] : [0, 0])); } this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  grid(nu, nv, at) { // at(u, v) -> [x, y, z, r, g, b, tu, tv]
    const k = this.p.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = at(i / nu, j / nv); this.p.push(q[0], q[1], q[2]); this.c.push(q[3], q[4], q[5]); this.uv.push(q[6] || 0, q[7] || 0); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = k + j * (nu + 1) + i; this.i.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); }
  }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.i); return g;
  }
  mesh(m) { return new T.Mesh(this.geo(), m); }
}
const box = (B, x0, y0, z0, x1, y1, z1, col, k = [0.86, 1, 0.55]) => { // k: sides, top, underside
  const c = lin(col), s = f => c.map(v => v * f), S = s(k[0]), S2 = s(k[0] * 0.9);
  B.quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], S); B.quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], S);
  B.quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], S2); B.quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], S2);
  B.quad([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], s(k[1])); B.quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], s(k[2]));
};

/* ---------------- the hall ---------------- */
export function buildHall(P, items, opt) {
  const scene = new T.Scene(); scene.background = new T.Color('#171210');
  const world = new T.Group(); // everything the floor reflects
  const vc = new T.MeshBasicMaterial({ vertexColors: true });
  const at = (w, u, y, off = 0) => [w.a[0] + w.r[0] * u + w.n[0] * off, y, w.a[1] + w.r[1] * u + w.n[1] * off];

  // walls: plaster with a pool of light from the spot above every door
  const W = new Batch();
  for (const w of P.walls) {
    const c = lin(w.color), nu = Math.max(1, Math.round(w.len / 0.14)), nv = Math.round(w.h / 0.14);
    W.grid(nu, nv, (s, t) => {
      const u = s * w.len, y = t * w.h; let L = 0.62 + 0.12 * smooth(0, w.h, y);
      if (w.doors.length) for (const d of w.doors) { const q = Math.max(0, WALL_H + 0.1 - y), sg = 0.2 + q * 0.34, dx = u - d.u; L += 0.62 * Math.exp(-dx * dx / (2 * sg * sg)) / (1 + q * 0.55); }
      else L += 0.3 * Math.exp(-(((y - 2.1) / 1.3) ** 2));
      if (w.len > 0.5) L *= (1 - 0.3 * Math.exp(-u / 0.2)) * (1 - 0.3 * Math.exp(-(w.len - u) / 0.2));
      L *= 1 - 0.34 * Math.exp(-y / 0.14); if (w.h > WALL_H) L *= 1 - 0.55 * smooth(2.5, w.h, y);
      return [...at(w, u, y), c[0] * L, c[1] * L, c[2] * L];
    });
  }
  // partition tops, plinth line
  for (const s of P.solids.slice(0, P.bays.length + 1)) W.quad([[s[0], WALL_H, s[3]], [s[2], WALL_H, s[3]], [s[2], WALL_H, s[1]], [s[0], WALL_H, s[1]]], lin('#6d6258'));
  for (const w of P.walls) if (w.len > 0.5) { const c = lin(INK); W.quad([at(w, 0, 0, 0.012), at(w, w.len, 0, 0.012), at(w, w.len, 0.07, 0.012), at(w, 0, 0.07, 0.012)], c); }
  const walls = W.mesh(vc); world.add(walls);

  // doors: the photo on the front, frame depth on the sides
  const doorGroup = new T.Group(), frames = new Batch(), DEP = 0.075, plane = new T.PlaneGeometry(1, 1), fronts = [];
  for (const d of P.doors) {
    const mat = new T.MeshBasicMaterial({ color: '#8d857c' }), m = new T.Mesh(plane, mat);
    m.position.set(d.x + d.nx * DEP, d.h / 2, d.z + d.nz * DEP); m.rotation.y = d.th; m.scale.set(d.w, d.h, 1); m.userData.n = d.n; d.mesh = m;
    doorGroup.add(m); fronts.push(m);
    const c = lin(d.c), rx = Math.cos(d.th), rz = -Math.sin(d.th), q = (u, y, o) => [d.x + rx * u + d.nx * o, y, d.z + rz * u + d.nz * o], h = d.w / 2, k = f => c.map(v => v * f);
    frames.quad([q(-h, 0, 0), q(-h, 0, DEP), q(-h, d.h, DEP), q(-h, d.h, 0)], k(0.62)); frames.quad([q(h, 0, DEP), q(h, 0, 0), q(h, d.h, 0), q(h, d.h, DEP)], k(0.62)); frames.quad([q(-h, d.h, DEP), q(h, d.h, DEP), q(h, d.h, 0), q(-h, d.h, 0)], k(1.15));
  }
  world.add(doorGroup, frames.mesh(vc));

  // soft shadow the door frame throws on the wall
  const [sc, sx] = canvas(128, 128); { const im = sx.createImageData(128, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) im.data[(j * 128 + i) * 4 + 3] = 125 * smooth(0, 0.11, Math.min(i, 127 - i) / 127) * smooth(0, 0.07, j / 127); sx.putImageData(im, 0, 0); }
  const shadowMat = new T.MeshBasicMaterial({ map: tex(sc), transparent: true, depthWrite: false }), SH = new Batch();
  for (const d of P.doors) { const rx = Math.cos(d.th), rz = -Math.sin(d.th), h = d.w / 2 + 0.15, q = (u, y) => [d.x + rx * u + d.nx * 0.006, y, d.z + rz * u + d.nz * 0.006]; SH.quad([q(-h, 0.0), q(h, 0.0), q(h, d.h + 0.03), q(-h, d.h + 0.03)], [1, 1, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]); }
  world.add(SH.mesh(shadowMat));

  // name plate above each door
  const byN = new Map(items.map(i => [i.n, i])), COL = 4, CW = 512, CH = 72, rows = Math.ceil(P.doors.length / COL), [lc, lx] = canvas(CW * COL, CH * rows), LB = new Batch();
  lx.textAlign = 'center'; lx.textBaseline = 'middle';
  P.doors.forEach((d, k) => {
    const x = (k % COL) * CW, y = Math.floor(k / COL) * CH, dark = d.sec.id === 'sirtqi', name = byN.get(d.n).name.replace('Neo Doors — ', '');
    let px = 46; do { lx.font = `700 ${px}px ${FONT}`; px -= 2; } while (lx.measureText(name).width > CW - 24 && px > 20);
    lx.fillStyle = dark ? '#2b231e' : '#f7f1e8'; lx.fillText(name, x + CW / 2, y + CH / 2 + 2);
    const rx = Math.cos(d.th), rz = -Math.sin(d.th), h = 0.52, H = h * 2 * CH / CW, y0 = d.h + 0.05, q = (u, v) => [d.x + rx * u + d.nx * 0.012, v, d.z + rz * u + d.nz * 0.012];
    const u0 = x / lc.width, u1 = (x + CW) / lc.width, v1 = 1 - y / lc.height, v0 = 1 - (y + CH) / lc.height;
    LB.quad([q(-h, y0), q(h, y0), q(h, y0 + H), q(-h, y0 + H)], [1, 1, 1], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  });
  world.add(LB.mesh(new T.MeshBasicMaterial({ map: tex(lc, 8), transparent: true, depthWrite: false })));

  // text on walls and hanging signs
  const sign = (w, h, px, draw, bg) => { const [c, x] = canvas(Math.round(w * px), Math.round(h * px)); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); } draw(x, c.width, c.height); return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex(c, 8), transparent: !bg })); };
  const put = (m, w, u, y, off) => { const p = at(w, u, y, off); m.position.set(...p); m.rotation.y = w.th; world.add(m); return m; };
  put(sign(2.0, 1.02, 380, (x, w, h) => {
    x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.font = `800 ${h * 0.5}px ${FONT}`; x.fillText('NEO', 0, h * 0.44); x.fillText('DOORS', 0, h * 0.93);
  }), P.brand, P.brand.len - 1.3, 1.95, 0.02);
  put(sign(2.3, 0.72, 380, (x, w, h) => {
    x.fillStyle = INK; x.textBaseline = 'alphabetic'; x.font = `800 ${h * 0.3}px ${FONT}`; x.fillText(opt.lines[0], 0, h * 0.32); x.fillStyle = '#6b5f56'; x.font = `600 ${h * 0.17}px ${FONT}`; opt.lines.slice(1).forEach((t, i) => x.fillText(t, 0, h * (0.62 + i * 0.25)));
  }), P.info, 1.5, 2.05, 0.02);
  const rods = new Batch();
  for (const b of P.bays) {
    const w = b.side ? 1.3 : 1.7, h = b.side ? 0.31 : 0.4, dark = b.sec.id === 'sirtqi', x = b.side * (P.xi - 0.05 - w / 2) || 0, z = b.side ? b.z0 - 0.35 : P.zFar + 0.02, y = b.side ? 2.62 : 2.86;
    for (const f of b.side ? [0, Math.PI] : [0]) {
      const m = sign(w, h, 300, (c, W2, H2) => { let px = H2 * 0.5; c.fillStyle = dark ? INK : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; do { c.font = `800 ${px}px ${FONT}`; px -= 2; } while (c.measureText(b.sec.title).width > W2 * 0.88); c.fillText(b.sec.title, W2 / 2, H2 / 2 + 4); }, b.sec.wall);
      m.position.set(x, y, z + (f ? -0.02 : 0.02)); m.rotation.y = f; world.add(m);
    }
    if (b.side) for (const k of [-0.5, 0.5]) box(rods, x + k - 0.006, y + h / 2, z - 0.006, x + k + 0.006, CEIL, z + 0.006, '#0f0c0a');
  }

  world.add(rods.mesh(vc));

  // shop front behind the visitor: daylight through tall glass
  {
    const w = P.front, g = sign(w.len - 0.6, 2.75, 90, (x, W2, H2) => {
      const q = x.createLinearGradient(0, 0, 0, H2); q.addColorStop(0, '#dfe9ee'); q.addColorStop(0.6, '#f6f3ea'); q.addColorStop(1, '#d8cdbb'); x.fillStyle = q; x.fillRect(0, 0, W2, H2);
      x.fillStyle = INK; for (let i = 0; i <= 8; i++) x.fillRect(Math.min(W2 - 6, i * W2 / 8 - 3), 0, 6, H2); x.fillRect(0, 0, W2, 7); x.fillRect(0, H2 * 0.24, W2, 5); x.fillRect(W2 / 2 - 22, H2 * 0.5, 6, H2 * 0.22); x.fillRect(W2 / 2 + 16, H2 * 0.5, 6, H2 * 0.22);
    }, '#fff'); put(g, w, w.len / 2, 1.38, 0.03);
  }

  // furniture
  const F = new Batch(), [dx0, dz0, dx1, dz1] = P.desk;
  box(F, dx0 + 0.05, 0, dz0 + 0.05, dx1 - 0.05, 0.08, dz1 - 0.05, INK); box(F, dx0, 0.08, dz0, dx1, 1.02, dz1, '#b98d62', [0.8, 1, 0.5]); box(F, dx0 - 0.05, 1.02, dz0 - 0.05, dx1 + 0.05, 1.07, dz1 + 0.05, '#f3ede3');
  for (let x = dx0 + 0.06; x < dx1 - 0.05; x += 0.11) box(F, x, 0.1, dz1, x + 0.06, 1.0, dz1 + 0.022, '#cda275', [0.9, 1, 0.5]);
  box(F, dx1 - 0.85, 1.07, dz0 + 0.2, dx1 - 0.6, 1.09, dz0 + 0.38, INK); box(F, dx1 - 1.02, 1.17, dz0 + 0.27, dx1 - 0.42, 1.52, dz0 + 0.3, '#2a2420');
  for (const s of P.sofas) {
    const back = s[0] < 0 ? [s[0], s[0] + 0.24] : [s[2] - 0.24, s[2]];
    box(F, s[0] + 0.05, 0, s[1] + 0.05, s[2] - 0.05, 0.12, s[3] - 0.05, INK); box(F, s[0], 0.12, s[1], s[2], 0.42, s[3], '#a94534', [0.72, 0.95, 0.4]); box(F, back[0], 0.42, s[1], back[1], 0.84, s[3], '#a94534', [0.8, 1, 0.4]);
    const mid = (s[1] + s[3]) / 2, tx = s[0] < 0 ? s[2] + 0.75 : s[0] - 0.75; box(F, tx - 0.3, 0.38, mid - 0.45, tx + 0.3, 0.42, mid + 0.45, '#3a312b'); box(F, tx - 0.05, 0, mid - 0.05, tx + 0.05, 0.38, mid + 0.05, INK);
  }
  // plants: pot, trunk, crown of leaves
  const rnd = (s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296)(7);
  for (const [x, z] of P.pots) {
    box(F, x - 0.21, 0, z - 0.21, x + 0.21, 0.42, z + 0.21, '#e9e1d4'); box(F, x - 0.18, 0.42, z - 0.18, x + 0.18, 0.425, z + 0.18, '#2b211b'); box(F, x - 0.018, 0.42, z - 0.018, x + 0.018, 1.25, z + 0.018, '#5b4636');
    for (let i = 0; i < 420; i++) {
      const a = rnd() * 6.283, v = rnd() * 2 - 1, q = 0.2 + 0.32 * Math.cbrt(rnd()), cx = x + Math.cos(a) * Math.sqrt(1 - v * v) * q * 0.85, cy = 1.55 + v * q * 1.25, cz = z + Math.sin(a) * Math.sqrt(1 - v * v) * q * 0.85;
      const b = rnd() * 6.283, l = 0.075 + rnd() * 0.05, wd = 0.022, up = rnd() * 0.09 - 0.02, col = lin(['#59683f', '#6d7d4d', '#46552f', '#7f8c5c'][i & 3]).map(k => k * (0.62 + 0.45 * smooth(1.0, 2.1, cy))), ux = Math.cos(b) * l, uz = Math.sin(b) * l, px = -Math.sin(b) * wd, pz = Math.cos(b) * wd;
      F.quad([[cx - ux, cy - up, cz - uz], [cx + px, cy, cz + pz], [cx + ux, cy + up, cz + uz], [cx - px, cy, cz - pz]], col);
    }
  }
  const furniture = F.mesh(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })); world.add(furniture);

  // ceiling lights: two lines along the aisle, a frame over every bay, a spot for every door
  const G = new Batch(), wt = [1, 0.95, 0.86], D2 = new Batch();
  const lamp = (x0, z0, x1, z1, y) => { G.quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], wt); box(D2, x0 - 0.02, y + 0.004, z0 - 0.02, x1 + 0.02, y + 0.07, z1 + 0.02, '#0f0c0a'); };
  for (const s of [-1, 1]) lamp(s * 1.25 - 0.035, P.zFar + 0.6, s * 1.25 + 0.035, 5, 3.2);
  for (const b of P.bays) if (b.side) { const m = 1.0, x0 = b.x0 + m, x1 = b.x1 - m, z1 = b.z0 - m, z0 = b.z1 + m, k = 0.05; lamp(x0, z0, x1, z0 + k, 3.05); lamp(x0, z1 - k, x1, z1, 3.05); lamp(x0, z0, x0 + k, z1, 3.05); lamp(x1 - k, z0, x1, z1, 3.05); }
  world.add(G.mesh(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })), D2.mesh(vc));
  const spots = new T.InstancedMesh(new T.CylinderGeometry(0.035, 0.045, 0.16, 12), new T.MeshBasicMaterial({ color: '#0d0a09' }), P.doors.length), bulbs = new T.InstancedMesh(new T.CircleGeometry(0.036, 12), new T.MeshBasicMaterial({ color: '#fff3dc', side: T.DoubleSide }), P.doors.length), M = new T.Matrix4();
  P.doors.forEach((d, i) => { const x = d.x + d.nx * 0.62, z = d.z + d.nz * 0.62; spots.setMatrixAt(i, M.makeTranslation(x, 3.0, z)); bulbs.setMatrixAt(i, M.makeRotationX(Math.PI / 2).setPosition(x, 2.915, z)); });
  world.add(spots, bulbs);
  { const [a, b, c, d] = P.bounds, C = new Batch(), k = lin('#2f2722'); C.grid(46, 40, (s, t) => { const x = a + s * (c - a), L = 0.72 + 1.5 * Math.exp(-(((Math.abs(x) - 1.25) / 0.45) ** 2)) + 0.35 * Math.exp(-(((Math.abs(x) - 4.4) / 1.6) ** 2)); return [x, CEIL, b + t * (d - b), k[0] * L, k[1] * L, k[2] * L]; }); world.add(C.mesh(vc)); }
  scene.add(world);

  // the floor: polished, so the hall stands on its own faint reflection
  const mirror = world.clone(); mirror.scale.y = -1; scene.add(mirror);
  const [fc, fx] = canvas(512, 512); { fx.fillStyle = '#b8aa99'; fx.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { const s = 0.6 + rnd() * 2.6; fx.fillStyle = ['rgba(92,74,60,.35)', 'rgba(244,236,224,.5)', 'rgba(150,120,98,.4)', 'rgba(58,46,38,.3)'][i & 3]; fx.beginPath(); fx.ellipse(rnd() * 512, rnd() * 512, s, s * (0.5 + rnd() * 0.5), rnd() * 3, 0, 7); fx.fill(); } fx.strokeStyle = 'rgba(60,48,40,.28)'; fx.lineWidth = 1.5; fx.strokeRect(0, 0, 512, 512); }
  const ft = tex(fc, 8); ft.wrapS = ft.wrapT = T.RepeatWrapping;
  const FL = new Batch(), [bx0, bz0, bx1, bz1] = P.bounds, nx = Math.round((bx1 - bx0) / 0.16), nz = Math.round((bz1 - bz0) / 0.16), segs = P.walls.filter(w => w.len > 0.5);
  FL.grid(nx, nz, (s, t) => {
    const x = bx0 + s * (bx1 - bx0), z = bz1 - t * (bz1 - bz0); let near = 9, L = 0.74;
    for (const w of segs) { const ox = x - w.a[0], oz = z - w.a[1], o = ox * w.n[0] + oz * w.n[1], u = ox * w.r[0] + oz * w.r[1]; if (o < -0.02 || u < -0.3 || u > w.len + 0.3) continue; near = Math.min(near, o); if (o < 2.4) for (const d of w.doors) L += 0.4 * Math.exp(-((u - d.u) ** 2) / 0.5 - ((o - 0.75) ** 2) / 0.5); }
    for (const q of P.solids.slice(P.bays.length + 1)) { const ex = Math.max(q[0] - x, 0, x - q[2]), ez = Math.max(q[1] - z, 0, z - q[3]); near = Math.min(near, Math.hypot(ex, ez) * 0.8); }
    L += 0.22 * Math.exp(-((Math.abs(x) - 1.1) ** 2) / 0.5) + (z > 1.5 ? 0.25 * smooth(1.5, 5.6, z) : 0);
    L *= 1 - 0.55 * Math.exp(-near / 0.16);
    return [x, 0, z, L, L, L, x / 1.2, z / 1.2];
  });
  const floor = FL.mesh(new T.ShaderMaterial({
    transparent: true, uniforms: { map: { value: ft } },
    vertexShader: 'attribute vec3 color; varying vec3 vC; varying vec2 vU; varying vec3 vP; void main(){ vC=color; vU=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying vec2 vU; varying vec3 vP; void main(){ vec3 v=normalize(cameraPosition-vP); float f=pow(1.-clamp(v.y,0.,1.),2.6); gl_FragColor=vec4(texture2D(map,vU).rgb*vC,mix(.93,.62,f));\n#include <colorspace_fragment>\n}'
  }));
  floor.renderOrder = 1; scene.add(floor);
  // what is see-through in the hall itself is drawn after the floor
  world.traverse(o => { if (o.material && o.material.transparent) o.renderOrder = 2; }); mirror.traverse(o => { if (o.material && o.material.transparent) o.renderOrder = 0; });

  // the spot a tap sends you to
  const ring = new T.Mesh(new T.RingGeometry(0.2, 0.26, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: RED, transparent: true, depthWrite: false })); ring.position.y = 0.012; ring.renderOrder = 3; ring.visible = false; scene.add(ring);
  // the sticker on a door that is in the visitor's list
  const [kc, kx] = canvas(128, 128); kx.fillStyle = RED; kx.beginPath(); kx.arc(64, 64, 60, 0, 7); kx.fill(); kx.strokeStyle = '#fff'; kx.lineWidth = 13; kx.lineCap = kx.lineJoin = 'round'; kx.beginPath(); kx.moveTo(38, 66); kx.lineTo(57, 85); kx.lineTo(92, 46); kx.stroke();
  const tagMat = new T.MeshBasicMaterial({ map: tex(kc), transparent: true }), tagGeo = new T.CircleGeometry(0.1, 32), tags = new Map();
  const mark = set => { for (const d of P.doors) { const on = set.has(d.n); let t = tags.get(d.n); if (on && !t) { t = new T.Mesh(tagGeo, tagMat); const rx = Math.cos(d.th), rz = -Math.sin(d.th), u = d.w / 2 - 0.17; t.position.set(d.x + rx * u + d.nx * (DEP + 0.01), d.h - 0.2, d.z + rz * u + d.nz * (DEP + 0.01)); t.rotation.y = d.th; t.renderOrder = 3; scene.add(t); tags.set(d.n, t); } if (t) t.visible = on; } };

  return { scene, fronts, walls, floor, furniture, ring, mark };
}
