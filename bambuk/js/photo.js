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
export function lightMap(src, k = 8) {
  const { width: W, height: H, data } = src, w = Math.max(1, Math.ceil(W / k)), h = Math.max(1, Math.ceil(H / k));
  let m = new Float32Array(w * h);
  const n = new Float32Array(w * h);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, j = ((y / k) | 0) * w + ((x / k) | 0);
    m[j] += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; n[j]++;
  }
  for (let j = 0; j < m.length; j++) m[j] /= n[j] || 1;
  // a box blur, twice each way
  const r = 2, tmp = new Float32Array(w * h);
  for (let pass = 0; pass < 2; pass++) {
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

/* the picture with the panels: src — the photo (ImageData), walls: [{q, tex: ImageData of the whole wall}],
   holes: [q] — left as they are. Returns a new ImageData. */
export function renderPhoto(src, walls, holes = [], L = lightMap(src)) {
  const W = src.width, H = src.height, out = new ImageData(new Uint8ClampedArray(src.data), W, H), o = out.data;
  const hinv = holes.map(q => ({ q, box: bbox(q, W, H) }));
  for (const wl of walls) {
    const inv = invert3(squareToQuad(wl.q)), T = wl.tex;
    if (!inv || !T) continue;
    const box = bbox(wl.q, W, H), q = wl.q;
    // pixels across the quad near each side: soft edges a pixel wide
    const pu = (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2;
    const pv = (Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) + Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1])) / 2;
    // the wall's own light: most of the wall is this bright, a panel there keeps its colour
    const ls = [];
    for (let y = box.y0; y < box.y1; y += L.k) for (let x = box.x0; x < box.x1; x += L.k) {
      const [u, v] = apply3(inv, x, y);
      if (u > 0.02 && u < 0.98 && v > 0.02 && v < 0.98 && !hinv.some(h => inQuad(h.q, x, y))) ls.push(lightAt(L, x, y));
    }
    ls.sort((a, b) => a - b);
    const ref = ls.length ? Math.max(30, ls[Math.floor(ls.length * 0.8)]) : 200;
    const td = T.data, tw = T.width, th = T.height;
    for (let y = box.y0; y < box.y1; y++) {
      for (let x = box.x0; x < box.x1; x++) {
        const px = x + 0.5, py = y + 0.5, den = inv[6] * px + inv[7] * py + inv[8];
        const u = (inv[0] * px + inv[1] * py + inv[2]) / den, v = (inv[3] * px + inv[4] * py + inv[5]) / den;
        if (u < -0.01 || u > 1.01 || v < -0.01 || v > 1.01) continue;
        let cov = Math.min(1, Math.max(0, Math.min(u * pu, (1 - u) * pu, v * pv, (1 - v) * pv) + 0.5));
        if (cov <= 0) continue;
        if (hinv.length && hinv.some(h => x >= h.box.x0 && x < h.box.x1 && y >= h.box.y0 && y < h.box.y1 && inQuad(h.q, px, py))) continue;
        // the wall picture, bilinear
        const fx = Math.min(tw - 1.001, Math.max(0, u * tw - 0.5)), fy = Math.min(th - 1.001, Math.max(0, v * th - 0.5));
        const x0 = fx | 0, y0 = fy | 0, ax = fx - x0, ay = fy - y0, i00 = (y0 * tw + x0) * 4, i10 = i00 + 4, i01 = i00 + tw * 4, i11 = i01 + 4;
        const a = (td[i00 + 3] * (1 - ax) + td[i10 + 3] * ax) * (1 - ay) + (td[i01 + 3] * (1 - ax) + td[i11 + 3] * ax) * ay;
        if (a < 8) continue; // no panel here: the photo stays
        cov *= a / 255;
        const s = Math.min(1.15, Math.max(0.18, lightAt(L, px, py) / ref)) ** 0.9, j = (y * W + x) * 4;
        for (let c = 0; c < 3; c++) {
          const t = ((td[i00 + c] * (1 - ax) + td[i10 + c] * ax) * (1 - ay) + (td[i01 + c] * (1 - ax) + td[i11 + c] * ax) * ay) * s;
          o[j + c] = o[j + c] * (1 - cov) + t * cov;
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
