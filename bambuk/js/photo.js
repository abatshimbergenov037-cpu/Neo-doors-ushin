/* Bambuk panel — paneller klienttiń óz súwretindegi diywallarǵa.
   Diywal súwrette tórt múyeshli (q: [shep-joqarı, oń-joqarı, oń-tómen, shep-tómen], piksel), ol perspektiva
   menen kórinedi: paneldiń súwreti sol tórt múyeshke «sozıladı» (gomografiya). Súwrettegi jarıq saqlanadı:
   diywaldıń qay jeri qarańǵı bolsa, panel de sol jerde qarańǵı. Oyıqlar (ayna, esik) — panel salınbaytuǵın jerler. */

// u (right) and v (down) of the unit square → the quad's picture point: [[a, b, c], [d, e, f], [g, h, 1]]
export function squareToQuad(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) return [x1 - x0, x3 - x0, x0, y1 - y0, y3 - y0, y0, 0, 0, 1];
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1];
}
export function invert3(m) {
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
  if (!det) return null;
  return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
}
export function apply3(m, x, y) {
  const w = m[6] * x + m[7] * y + m[8];
  return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w];
}

/* width : height of the real rectangle a quad shows. The camera looks from the picture's middle;
   f — its focal length in pixels (a phone: about 0.73 of the long side). The two vanishing points of the
   quad's sides, seen through that camera, give the rectangle's real sides (Zhang & He, 2007). */
export function quadAspect(q, W, H, f = 0.73 * Math.max(W, H)) {
  const [tl, tr, br, bl] = q.map(([x, y]) => [x, y, 1]);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const c14 = cross(tl, br), k2 = dot(c14, bl) / dot(cross(tr, br), bl), k3 = dot(c14, tr) / dot(cross(bl, br), tr);
  if (!Number.isFinite(k2) || !Number.isFinite(k3)) return null;
  const n2 = tr.map((v, i) => k2 * v - tl[i]), n3 = bl.map((v, i) => k3 * v - tl[i]);
  const u0 = W / 2, v0 = H / 2, back = n => [(n[0] - u0 * n[2]) / f, (n[1] - v0 * n[2]) / f, n[2]];
  const a = back(n2), b = back(n3), r = Math.sqrt(dot(a, a) / dot(b, b));
  return Number.isFinite(r) && r > 0.05 && r < 20 ? r : null;
}

// is the point inside the quad (any order of turning)
export function inQuad(q, x, y) {
  let s = 0;
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = q[i], [bx, by] = q[(i + 1) % 4], c = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    if (c) { if (s && Math.sign(c) !== s) return false; s = Math.sign(c); }
  }
  return true;
}
// the quad's area (shoelace), positive when it turns clockwise on the picture
export const quadArea = q => q.reduce((a, p, i) => { const n = q[(i + 1) % 4]; return a + p[0] * n[1] - n[0] * p[1]; }, 0) / 2;

/* how the light falls: brightness of the picture, smoothed (marks, holes and cables on the wall go away,
   the light from the window and the lamp stays), k times smaller than the picture */
export function lightMap(src, k = 8, r = 2, passes = 2) {
  const { width: W, height: H, data } = src, w = Math.max(1, Math.ceil(W / k)), h = Math.max(1, Math.ceil(H / k));
  let m = new Float32Array(w * h);
  const n = new Float32Array(w * h);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, j = ((y / k) | 0) * w + ((x / k) | 0);
    m[j] += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; n[j]++;
  }
  for (let j = 0; j < m.length; j++) m[j] /= n[j] || 1;
  // a box blur, twice each way
  const tmp = new Float32Array(w * h);
  for (let pass = 0; pass < passes; pass++) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0, c = 0;
      for (let d = -r; d <= r; d++) { const xx = x + d; if (xx >= 0 && xx < w) { s += m[y * w + xx]; c++; } }
      tmp[y * w + x] = s / c;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0, c = 0;
      for (let d = -r; d <= r; d++) { const yy = y + d; if (yy >= 0 && yy < h) { s += tmp[yy * w + x]; c++; } }
      m[y * w + x] = s / c;
    }
  }
  return { w, h, k, m };
}
const lightAt = (L, x, y) => {
  const fx = Math.min(L.w - 1.001, Math.max(0, x / L.k - 0.5)), fy = Math.min(L.h - 1.001, Math.max(0, y / L.k - 0.5));
  const x0 = fx | 0, y0 = fy | 0, ax = fx - x0, ay = fy - y0, w = L.w, m = L.m;
  const x1 = Math.min(L.w - 1, x0 + 1), y1 = Math.min(L.h - 1, y0 + 1);
  return (m[y0 * w + x0] * (1 - ax) + m[y0 * w + x1] * ax) * (1 - ay) + (m[y1 * w + x0] * (1 - ax) + m[y1 * w + x1] * ax) * ay;
};

/* the light on one surface, smooth: a quadratic over the picture fitted to its brightness. Dark marks
   (stains on bare concrete, cables, a ladder in front, its shadow) are left out of the fit, so they do not
   come onto the panels; the light from the window and the lamp stays. inside(x, y) — the surface's points. */
export function fitLight(L, box, inside) {
  const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, S = Math.max(1, box.x1 - box.x0, box.y1 - box.y0) / 2;
  const pts = [];
  const st = Math.max(L.k, Math.sqrt((box.x1 - box.x0) * (box.y1 - box.y0) / 3000));
  for (let y = box.y0 + st / 2; y < box.y1; y += st) for (let x = box.x0 + st / 2; x < box.x1; x += st) {
    if (inside(x, y)) pts.push([(x - cx) / S, (y - cy) / S, lightAt(L, x, y)]);
  }
  const base = (X, Y) => [1, X, Y, X * X, X * Y, Y * Y];
  let c = null;
  if (pts.length >= 12) {
    const wt = pts.map(() => 1);
    for (let it = 0; it < 4; it++) {
      const A = Array.from({ length: 6 }, () => new Float64Array(7));
      pts.forEach(([X, Y, l], i) => {
        const b = base(X, Y), w = wt[i];
        for (let r = 0; r < 6; r++) { for (let k = 0; k < 6; k++) A[r][k] += w * b[r] * b[k]; A[r][6] += w * b[r] * l; }
      });
      for (let r = 0; r < 6; r++) A[r][r] += 1e-6 * (A[0][0] || 1);
      const sol = solve6(A);
      if (!sol) break;
      c = sol;
      pts.forEach(([X, Y, l], i) => {
        const f = base(X, Y).reduce((a, v, k) => a + v * c[k], 0), r = l / Math.max(1, f) - 1;
        wt[i] = r < -0.1 ? 0.05 : r > 0.25 ? 0.4 : 1;
      });
    }
  }
  const at = c ? (x, y) => { const X = (x - cx) / S, Y = (y - cy) / S; return Math.max(8, c[0] + c[1] * X + c[2] * Y + c[3] * X * X + c[4] * X * Y + c[5] * Y * Y); } : null;
  const vals = pts.map(([X, Y, l]) => at ? at(X * S + cx, Y * S + cy) : l).sort((a, b) => a - b);
  const ref = vals.length ? Math.max(30, vals[Math.floor(vals.length * 0.8)]) : 200;
  return { at: at || (() => ref), ref };
}
function solve6(A) {
  const n = 6;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    if (Math.abs(A[p][i]) < 1e-12) return null;
    [A[i], A[p]] = [A[p], A[i]];
    for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let k = i; k <= n; k++) A[r][k] -= f * A[i][k]; }
  }
  return A.map((row, i) => row[n] / row[i]);
}

/* the photo's own light over the smooth one, on a grid over the box: thin bright things (a trestle's legs, a cable)
   and thin dark ones (their shadows) are taken out (opening and closing, R cells), wide patches stay */
function detailGrid(LF, box, at, R) {
  const k = LF.k, gx0 = Math.floor(box.x0 / k), gy0 = Math.floor(box.y0 / k);
  const gw = Math.max(1, Math.ceil(box.x1 / k) - gx0), gh = Math.max(1, Math.ceil(box.y1 / k) - gy0), n = gw * gh;
  const up = new Float32Array(n), dn = new Float32Array(n);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const cx = Math.min(LF.w - 1, gx0 + i), cy = Math.min(LF.h - 1, gy0 + j);
    const r = LF.m[cy * LF.w + cx] / at((gx0 + i + 0.5) * k, (gy0 + j + 0.5) * k);
    up[j * gw + i] = Math.max(1, r); dn[j * gw + i] = Math.min(1, r);
  }
  const tmp = new Float32Array(n);
  const pass = (a, big) => {
    const pick = big ? Math.max : Math.min;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      let v = a[j * gw + i];
      for (let d = Math.max(0, i - R); d <= Math.min(gw - 1, i + R); d++) v = pick(v, a[j * gw + d]);
      tmp[j * gw + i] = v;
    }
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      let v = tmp[j * gw + i];
      for (let d = Math.max(0, j - R); d <= Math.min(gh - 1, j + R); d++) v = pick(v, tmp[d * gw + i]);
      a[j * gw + i] = v;
    }
  };
  pass(up, false); pass(up, true); // opening: bright things narrower than the window go
  pass(dn, true); pass(dn, false); // closing: dark ones too
  const v = up.map((x, i) => x * dn[i]);
  // softened, so the window's square leaves no square marks
  for (let it = 0; it < 2; it++) {
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      let a = 0, c = 0;
      for (let d = Math.max(0, i - R); d <= Math.min(gw - 1, i + R); d++) { a += v[j * gw + d]; c++; }
      tmp[j * gw + i] = a / c;
    }
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      let a = 0, c = 0;
      for (let d = Math.max(0, j - R); d <= Math.min(gh - 1, j + R); d++) { a += tmp[d * gw + i]; c++; }
      v[j * gw + i] = a / c;
    }
  }
  return (x, y) => {
    const fx = Math.min(gw - 1.001, Math.max(0, x / k - gx0 - 0.5)), fy = Math.min(gh - 1.001, Math.max(0, y / k - gy0 - 0.5));
    const x0 = fx | 0, y0 = fy | 0, ax = fx - x0, ay = fy - y0, x1 = Math.min(gw - 1, x0 + 1), y1 = Math.min(gh - 1, y0 + 1);
    return (v[y0 * gw + x0] * (1 - ax) + v[y0 * gw + x1] * ax) * (1 - ay) + (v[y1 * gw + x0] * (1 - ax) + v[y1 * gw + x1] * ax) * ay;
  };
}

/* where a wall stands, seen from the camera (camera axes: x right, y down, z ahead): the wall (its quad q on the
   picture, Hm metres high) gives r1 — along it from its left corner, r2 — down it, t — its top left corner, Wm — its
   width in metres. f — the camera's focal length in pixels (a phone: about 0.73 of the long side). */
export function wallFrame(q, Hm, W, H, f = 0.73 * Math.max(W, H)) {
  const m = squareToQuad(q), u0 = W / 2, v0 = H / 2;
  const back = (x, y, z) => [(x - u0 * z) / f, (y - v0 * z) / f, z];
  const h1 = back(m[0], m[3], m[6]), h2 = back(m[1], m[4], m[7]), h3 = back(m[2], m[5], m[8]);
  const len = v => Math.hypot(...v), n1 = len(h1), n2 = len(h2);
  if (!n1 || !n2) return null;
  const s = n2 / Hm, t = h3.map(v => v / s), r1 = h1.map(v => v / n1);
  let r2 = h2.map(v => v / n2);
  const d = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2];
  r2 = r2.map((v, i) => v - d * r1[i]);
  const l2 = len(r2);
  if (!l2 || t[2] <= 0) return null;
  return { r1, r2: r2.map(v => v / l2), t, Wm: n1 / s, f, u0, v0 };
}
/* the corner between two walls next to each other on the photo, left to right, in degrees inside the room:
   90 — an ordinary corner, 135 — a slanted one, 270 — a corner jutting into the room, 180 — no corner.
   Near a multiple of 45° it is taken as that. */
export function innerAngle(a, b) {
  if (!a || !b) return 90;
  // the up-down line both walls share; the floor's two directions square to it
  let v = a.r2.map((x, i) => x + b.r2[i]);
  const lv = Math.hypot(...v); v = v.map(x => x / lv);
  const ex = [1, 0, 0].map((x, i) => x - v[0] * v[i]), le = Math.hypot(...ex), hx = ex.map(x => x / le);
  const hz = [hx[1] * v[2] - hx[2] * v[1], hx[2] * v[0] - hx[0] * v[2], hx[0] * v[1] - hx[1] * v[0]];
  const ang = r => Math.atan2(r[0] * hz[0] + r[1] * hz[1] + r[2] * hz[2], r[0] * hx[0] + r[1] * hx[1] + r[2] * hx[2]);
  let turn = (ang(b.r1) - ang(a.r1)) * 180 / Math.PI;
  while (turn > 180) turn -= 360; while (turn <= -180) turn += 360;
  const a0 = 180 + turn, k = Math.round(a0 / 45) * 45;
  return Math.abs(a0 - k) <= 14 ? (k <= 0 ? 360 + k : k) : Math.round(a0);
}

/* the floor under a wall: the plane at the wall's foot, square to it. Returns the matrix from the picture to the
   floor in metres: a along the wall from its left corner, b away from the camera (b = 0 at the wall). */
export function floorMap(q, Hm, W, H, f = 0.73 * Math.max(W, H)) {
  const F = wallFrame(q, Hm, W, H, f);
  if (!F) return null;
  const { r1, r2, t, u0, v0 } = F;
  const r3 = [r1[1] * r2[2] - r1[2] * r2[1], r1[2] * r2[0] - r1[0] * r2[2], r1[0] * r2[1] - r1[1] * r2[0]];
  const o = t.map((v, i) => v + Hm * r2[i]);
  // picture = K · [r1 r3 o] · (a, b, 1)
  const K = [f, 0, u0, 0, f, v0, 0, 0, 1], M = [r1[0], r3[0], o[0], r1[1], r3[1], o[1], r1[2], r3[2], o[2]];
  const G = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) G.push(K[i * 3] * M[j] + K[i * 3 + 1] * M[3 + j] + K[i * 3 + 2] * M[6 + j]);
  return invert3(G);
}
// a repeating picture made smaller step by step, for the far floor (no ripples)
export function mips(T) {
  const out = [T];
  while (out.length < 5) {
    const a = out[out.length - 1], w = a.width >> 1, h = a.height >> 1;
    if (w < 8 || h < 8) break;
    const b = new ImageData(w, h), s = a.data, d = b.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * 2 * a.width + x * 2) * 4, j = (y * w + x) * 4, r = a.width * 4;
      for (let c = 0; c < 4; c++) d[j + c] = (s[i + c] + s[i + 4 + c] + s[i + r + c] + s[i + r + 4 + c]) / 4;
    }
    out.push(b);
  }
  return out;
}

/* the picture with the panels: src — the photo (ImageData); walls: [{q, tex: ImageData of the whole wall}] and
   floors: [{q, tex: [ImageData…] from mips, map: picture → floor in tiles (repeats), wrap: true}] (a floor first,
   walls over it); holes: [q] — left as they are; o.block — every wall's quad, the floor keeps off them;
   o.fine — a sharper light map (sun patches on the floor). Returns a new ImageData. */
export function renderPhoto(src, walls, holes = [], L = lightMap(src), o = {}) {
  const W = src.width, H = src.height, out = new ImageData(new Uint8ClampedArray(src.data), W, H), px8 = out.data;
  const hinv = holes.map(q => ({ q, box: bbox(q, W, H) }));
  const blk = (o.block || []).map(q => ({ q, box: bbox(q, W, H) }));
  const inBox = (h, x, y) => x >= h.box.x0 && x < h.box.x1 && y >= h.box.y0 && y < h.box.y1 && inQuad(h.q, x, y);
  for (const wl of walls) {
    const q = wl.q, qi = invert3(squareToQuad(q)), T = wl.tex;
    if (!qi || !T) continue;
    // a floor: fm — picture → metres on the floor (a across, b away from the camera); its planks run away from the camera
    const wrap = !!wl.wrap, fm = wl.fm, levels = wrap ? T : [T], back = wl.back ?? 0.8;
    if (wrap && !fm) continue;
    const [fw, fh] = wl.size || [1, 1];
    const tileAt = (x, y) => { const d = fm[6] * x + fm[7] * y + fm[8]; return d > 0 ? [(fm[3] * x + fm[4] * y + fm[5]) / d, (fm[0] * x + fm[1] * y + fm[2]) / d] : null; }; // [b, a]
    const box = bbox(q, W, H);
    // pixels across the quad near each side: soft edges a pixel wide
    const pu = (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2;
    const pv = (Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) + Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1])) / 2;
    const uvOf = (x, y) => apply3(qi, x, y);
    const mine = (x, y) => {
      const [u, v] = uvOf(x, y);
      if (!(u > 0.01 && u < 0.99 && v > 0.01 && v < 0.99)) return false;
      if (hinv.some(h => inBox(h, x, y))) return false;
      if (wrap && (blk.some(h => inBox(h, x, y)) || !onFloor(x, y))) return false;
      return true;
    };
    // the floor: only in front of the camera, not behind the wall it was taken from
    const onFloor = (x, y) => { const ba = tileAt(x, y); return !!ba && ba[0] < back; };
    // what is left of the photo's own light over the smooth one: only strong bright patches (the sun through the
    // window) and a little of the dark; a thing that stood there (a trestle, a bag) and its shadow go
    const lf = fitLight(L, box, mine), LF = o.fine || L, dg = detailGrid(LF, box, lf.at, Math.max(1, Math.round(W / 90 / LF.k)));
    const [lo, knee, hi] = wrap ? [0.92, 1.2, 1.9] : [0.95, 1.15, 1.25];
    const keep = r => r >= 1 ? Math.min(hi, 1 + Math.max(0, r - knee) * 1.4) : Math.max(lo, 1 - Math.max(0, 1 - r - 0.05));
    for (let y = box.y0; y < box.y1; y++) {
      for (let x = box.x0; x < box.x1; x++) {
        const px = x + 0.5, py = y + 0.5, den = qi[6] * px + qi[7] * py + qi[8];
        const u = (qi[0] * px + qi[1] * py + qi[2]) / den, v = (qi[3] * px + qi[4] * py + qi[5]) / den;
        if (u < -0.01 || u > 1.01 || v < -0.01 || v > 1.01) continue;
        let cov = Math.min(1, Math.max(0, Math.min(u * pu, (1 - u) * pu, v * pv, (1 - v) * pv) + 0.5));
        if (cov <= 0) continue;
        if (hinv.length && hinv.some(h => inBox(h, px, py))) continue;
        let tu = u, tv = v, lv = 0;
        if (wrap) {
          if (blk.length && blk.some(h => inBox(h, px, py))) continue;
          const ba = tileAt(px, py), bb = tileAt(px + 1, py);
          if (!ba || !bb || ba[0] > back) continue; // behind the wall: not this floor
          tu = ba[0] / fw; tv = ba[1] / fh;
          // how many texels one pixel covers: the smaller copy for the far floor
          const span = Math.hypot((bb[0] - ba[0]) / fw * T[0].width, (bb[1] - ba[1]) / fh * T[0].height);
          lv = Math.max(0, Math.min(levels.length - 1, Math.floor(Math.log2(Math.max(1, span)))));
        }
        const A = levels[lv], td = A.data, tw = A.width, th = A.height;
        let i00, i10, i01, i11, ax, ay;
        if (wrap) {
          let fx = tu * tw - 0.5, fy = tv * th - 0.5;
          fx -= Math.floor(fx / tw) * tw; fy -= Math.floor(fy / th) * th;
          const x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % tw, y1 = (y0 + 1) % th;
          ax = fx - x0; ay = fy - y0;
          i00 = (y0 * tw + x0) * 4; i10 = (y0 * tw + x1) * 4; i01 = (y1 * tw + x0) * 4; i11 = (y1 * tw + x1) * 4;
        } else {
          const fx = Math.min(tw - 1.001, Math.max(0, u * tw - 0.5)), fy = Math.min(th - 1.001, Math.max(0, v * th - 0.5));
          const x0 = fx | 0, y0 = fy | 0;
          ax = fx - x0; ay = fy - y0;
          i00 = (y0 * tw + x0) * 4; i10 = i00 + 4; i01 = i00 + tw * 4; i11 = i01 + 4;
        }
        const a = (td[i00 + 3] * (1 - ax) + td[i10 + 3] * ax) * (1 - ay) + (td[i01 + 3] * (1 - ax) + td[i11 + 3] * ax) * ay;
        if (a < 8) continue; // no panel here: the photo stays
        cov *= a / 255;
        // the light: the smooth one, with the bright patches (sun) and a little of the dark kept
        const sm = lf.at(px, py), det = keep(dg(px, py));
        const s = Math.min(hi, Math.max(0.18, sm * det / lf.ref)) ** 0.9, j = (y * W + x) * 4;
        for (let c = 0; c < 3; c++) {
          const t = ((td[i00 + c] * (1 - ax) + td[i10 + c] * ax) * (1 - ay) + (td[i01 + c] * (1 - ax) + td[i11 + c] * ax) * ay) * s;
          px8[j + c] = px8[j + c] * (1 - cov) + t * cov;
        }
      }
    }
  }
  return out;
}
function bbox(q, W, H) {
  const xs = q.map(p => p[0]), ys = q.map(p => p[1]);
  return { x0: Math.max(0, Math.floor(Math.min(...xs))), x1: Math.min(W, Math.ceil(Math.max(...xs)) + 1), y0: Math.max(0, Math.floor(Math.min(...ys))), y1: Math.min(H, Math.ceil(Math.max(...ys)) + 1) };
}
// the part of the quad inside the picture (W × H): its area
export function clipArea(q, W, H) {
  let poly = q.map(p => p.slice());
  const edges = [[p => p[0] >= 0, (a, b) => cut(a, b, 0, 0)], [p => p[0] <= W, (a, b) => cut(a, b, 0, W)], [p => p[1] >= 0, (a, b) => cut(a, b, 1, 0)], [p => p[1] <= H, (a, b) => cut(a, b, 1, H)]];
  function cut(a, b, k, v) { const f = (v - a[k]) / (b[k] - a[k]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
  for (const [ins, at] of edges) {
    const out = [];
    poly.forEach((p, i) => {
      const prev = poly[(i + poly.length - 1) % poly.length];
      if (ins(p)) { if (!ins(prev)) out.push(at(prev, p)); out.push(p); } else if (ins(prev)) out.push(at(prev, p));
    });
    poly = out;
    if (!poly.length) return 0;
  }
  return Math.abs(poly.reduce((a, p, i) => { const n = poly[(i + 1) % poly.length]; return a + p[0] * n[1] - n[0] * p[1]; }, 0) / 2);
}
// how squarely the wall faces the camera: 1 — straight on (its top and bottom level), less — turned away
export function facing(q) {
  const c = (a, b) => Math.abs(b[0] - a[0]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
  return (c(q[0], q[1]) + c(q[3], q[2])) / 2;
}
