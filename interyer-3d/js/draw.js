/* Интерьер 3D — 2D чертёжлар (SVG): жоба, ҳәр дийўалдың развёрткасы, потолок, кесиў картасы.
   1 м = 100 бирлик. Өлшемлер мм де жазылады. */
import { botAt, zonesOf, mm, fmt, spotGrid } from './calc.js';
import { PROFS, FILMS } from './data.js';
import { sheetURL, texSize } from './tex.js';

export const K = 100; const T = 20;                       // масштаб; дийўал қалыңлығы (см)
const r1 = v => Math.round(v * 10) / 10;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-size="${o.fs || 15}" text-anchor="${o.a || 'middle'}" fill="${o.fill || '#111'}"${o.b ? ' font-weight="700"' : ''}${o.rot ? ` transform="rotate(${o.rot} ${r1(x)} ${r1(y)})"` : ''}>${esc(s)}</text>`;
const DEFS = `<defs>
<pattern id="hat" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fff"/><line x1="0" y1="0" x2="0" y2="8" stroke="#555" stroke-width="1.6"/></pattern>
<pattern id="hat2" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="10" height="10" fill="#f1f1f1"/><line x1="0" y1="0" x2="0" y2="10" stroke="#bdbdbd" stroke-width="1"/></pattern>
</defs>`;
const open = (x, y, w, h, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r1(x)} ${r1(y)} ${r1(w)} ${r1(h)}" font-family="Segoe UI, Roboto, Arial, sans-serif" ${extra}>${DEFS}<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="#fff"/>`;

/* өлшем сызығы: p1 → p2, сыртқа (nx, ny) бағытында off аралықта; текст сызық бойлап */
function dim(x1, y1, x2, y2, nx, ny, off, label, o = {}) {
  const ax = x1 + nx * off, ay = y1 + ny * off, bx = x2 + nx * off, by = y2 + ny * off, len = Math.hypot(bx - ax, by - ay);
  if (len < 1) return '';
  const dx = (bx - ax) / len, dy = (by - ay) / len, c = o.color || '#1d4ed8', k = 5;
  let ang = Math.atan2(dy, dx) * 180 / Math.PI;
  if (ang > 89.9 || ang <= -90.1) ang += ang > 0 ? -180 : 180;
  const rad = ang * Math.PI / 180, tx = (ax + bx) / 2 + Math.sin(rad) * 6, ty = (ay + by) / 2 - Math.cos(rad) * 6;
  const tick = (x, y) => `<line x1="${r1(x - k * (dx + nx))}" y1="${r1(y - k * (dy + ny))}" x2="${r1(x + k * (dx + nx))}" y2="${r1(y + k * (dy + ny))}" stroke="${c}" stroke-width="1.6"/>`;
  const ext = (x, y, X, Y) => `<line x1="${r1(x + nx * (o.gap ?? 6))}" y1="${r1(y + ny * (o.gap ?? 6))}" x2="${r1(X + nx * 6)}" y2="${r1(Y + ny * 6)}" stroke="${c}" stroke-width=".7"/>`;
  return `<g>${ext(x1, y1, ax, ay)}${ext(x2, y2, bx, by)}<line x1="${r1(ax)}" y1="${r1(ay)}" x2="${r1(bx)}" y2="${r1(by)}" stroke="${c}" stroke-width=".9"/>${tick(ax, ay)}${tick(bx, by)}`
    + txt(tx, ty, label, { fs: o.fs || 14, fill: c, rot: Math.round(ang) }) + `</g>`;
}

const visOps = st => (st.op || []).map((o, i) => ({ ...o, i }));

/* ---------------- жоба (үстинен көринис) ---------------- */
export function planSVG(O, S, sel, opt = {}) {
  const b = O.bbox, M = 150, x0 = b.x0 * K - M, y0 = b.y0 * K - M, w = (b.x1 - b.x0) * K + 2 * M, h = (b.y1 - b.y0) * K + 2 * M + 30;
  let s = open(x0, y0, w, h, 'class="plan"');
  O.zones.forEach(z => { s += `<rect x="${z.x0 * K}" y="${z.y0 * K}" width="${z.w * K}" height="${z.d * K}" fill="${opt.ceil ? '#fafafa' : '#fbf8f1'}"/>`; });
  if (!opt.ceil && !O.gen) {
    // гилем жоллары
    const A = O.zones[0], B = O.zones[1], Cz = O.zones[3];
    s += `<rect x="${(A.x0 + 1.2) * K}" y="${(A.y0 + 1.5) * K}" width="${(A.w - 1.2) * K}" height="${1.0 * K}" fill="#e3e3e3"/><rect x="${(B.x0 + 1.0) * K}" y="${(Cz.y1 + 0.2) * K}" width="${1.0 * K}" height="${(B.y1 - Cz.y1 - 0.4) * K}" fill="#e3e3e3"/>`;
    // тепкишек
    const st = O.stairs, n = 7, tr = st.run1 / n, tr2 = (O.X2 - st.w - st.xTop) / n;
    s += `<g stroke="#333" stroke-width="1" fill="#fff">`;
    for (let i = 0; i < n; i++) s += `<rect x="${st.x0 * K}" y="${r1((st.y0 - (i + 1) * tr) * K)}" width="${st.w * K}" height="${r1(tr * K)}"/>`;
    s += `<rect x="${st.x0 * K}" y="${O.yN * K}" width="${st.w * K}" height="${st.w * K}" fill="#f3efe6"/>`;
    for (let i = 0; i < n; i++) s += `<rect x="${r1((st.x0 - (i + 1) * tr2) * K)}" y="${O.yN * K}" width="${r1(tr2 * K)}" height="${st.w * K}"/>`;
    s += `</g>`;
    const mx = (st.x0 + st.w / 2) * K, my = (O.yN + st.w / 2) * K;
    s += `<path d="M${mx} ${st.y0 * K - 10} L${mx} ${my} L${st.xTop * K + 25} ${my}" fill="none" stroke="#b45309" stroke-width="1.6"/><path d="M${st.xTop * K + 25} ${my} l14 -6 v12z" fill="#b45309"/>` + txt(mx, st.y0 * K + 18, 'жоқарыға', { fs: 13, fill: '#b45309' });
    // зеркало
    s += `<rect x="${O.zones[1].x0 * K + 2}" y="${-2.3 * K}" width="5" height="${2.2 * K}" fill="#60a5fa"/>` + txt(O.zones[1].x0 * K + 22, -1.2 * K, 'зеркало', { fs: 12, fill: '#2563eb', rot: -90 });
  }
  // балка / потолок басқышы
  if (!O.gen) s += `<line x1="${O.zones[1].x0 * K}" y1="${O.yE * K}" x2="${O.X2 * K}" y2="${O.yE * K}" stroke="#777" stroke-width="1.2" stroke-dasharray="9 6"/><line x1="${O.zones[1].x0 * K}" y1="${(O.yE - 0.7) * K}" x2="${O.X2 * K}" y2="${(O.yE - 0.7) * K}" stroke="#777" stroke-width="1.2" stroke-dasharray="9 6"/>`
    + txt((O.zones[1].x0 + O.X2) / 2 * K + 40, (O.yE - 0.35) * K + 5, 'балка 700', { fs: 13, fill: '#555' });
  // дийўаллар
  O.walls.forEach(W => {
    const [ax, ay] = W.a.map(v => v * K), [bx, by] = W.b.map(v => v * K), [dx, dy] = W.d, [nx, ny] = W.nrm, on = sel === W.id;
    if (W.z0 > 0) {
      s += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${on ? '#c2410c' : '#333'}" stroke-width="${on ? 5 : 2.2}" stroke-dasharray="14 7"/>`;
    } else {
      const ea = W.ends.L && W.ends.L[2] === 'in' ? T : 0, eb = W.ends.R && W.ends.R[2] === 'in' ? T : 0;
      s += `<polygon points="${ax},${ay} ${bx},${by} ${r1(bx + dx * eb - nx * T)},${r1(by + dy * eb - ny * T)} ${r1(ax - dx * ea - nx * T)},${r1(ay - dy * ea - ny * T)}" fill="url(#hat)" stroke="#111" stroke-width="1.6"/>`;
      visOps(S.walls[W.id]).forEach(o => {
        if (o.t === 'open' && o.s > 1.5) return;
        const px = ax + dx * o.x * K, py = ay + dy * o.x * K, qx = px + dx * o.w * K, qy = py + dy * o.w * K;
        const quad = `${r1(px)},${r1(py)} ${r1(qx)},${r1(qy)} ${r1(qx - nx * T)},${r1(qy - ny * T)} ${r1(px - nx * T)},${r1(py - ny * T)}`;
        const high = o.s >= 2;
        s += `<polygon points="${quad}" fill="#fff" stroke="#111" stroke-width="1.2"${high ? ' stroke-dasharray="6 4"' : ''}/>`;
        if (o.t === 'win' || o.t === 'glass') {
          for (const f of [0.35, 0.65]) s += `<line x1="${r1(px - nx * T * f)}" y1="${r1(py - ny * T * f)}" x2="${r1(qx - nx * T * f)}" y2="${r1(qy - ny * T * f)}" stroke="#2563eb" stroke-width="1.3"${high ? ' stroke-dasharray="6 4"' : ''}/>`;
        }
        if (o.t === 'door' || o.t === 'glass') {
          const leaves = o.t === 'glass' ? [[px, py, 1, 0.28], [qx, qy, -1, 0.28]] : [[px, py, 1, 1]];
          leaves.forEach(([hx, hy, dir, f]) => {
            const R = o.w * K * (o.t === 'glass' ? f : 1), ex = hx + nx * R, ey = hy + ny * R, fx = hx + dx * dir * R, fy = hy + dy * dir * R;
            const cross = (dx * dir) * ny - (dy * dir) * nx;
            s += `<line x1="${r1(hx)}" y1="${r1(hy)}" x2="${r1(ex)}" y2="${r1(ey)}" stroke="#111" stroke-width="2"/><path d="M${r1(ex)} ${r1(ey)} A${r1(R)} ${r1(R)} 0 0 ${cross > 0 ? 0 : 1} ${r1(fx)} ${r1(fy)}" fill="none" stroke="#666" stroke-width=".9" stroke-dasharray="5 4"/>`;
          });
        }
      });
    }
    // номер
    const cx = (ax + bx) / 2 + nx * 34, cy = (ay + by) / 2 + ny * 34;
    s += `<g class="wn" data-w="${W.id}" style="cursor:pointer"><line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="transparent" stroke-width="46"/>`
      + (on ? `<line x1="${ax + nx * 3}" y1="${ay + ny * 3}" x2="${bx + nx * 3}" y2="${by + ny * 3}" stroke="#ea580c" stroke-width="6"/>` : '')
      + `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="17" fill="${on ? '#ea580c' : '#fff'}" stroke="${on ? '#ea580c' : '#111'}" stroke-width="1.6"/>` + txt(cx, cy + 6, W.n, { fs: 17, b: 1, fill: on ? '#fff' : '#111' }) + `</g>`;
    // өлшемлер (сыртта)
    if (W.z0 === 0 && !opt.ceil) {
      const ops = visOps(S.walls[W.id]).filter(o => !(o.t === 'open' && o.s > 1.5)).sort((p, q) => p.x - q.x);
      const P = u => [ax + dx * u * K, ay + dy * u * K];
      if (ops.length) {
        let u = 0;
        const seg = (u0, u1) => { if (u1 - u0 > 0.02) { const [p, q] = [P(u0), P(u1)]; s += dim(p[0], p[1], q[0], q[1], -nx, -ny, T + 32, mm(u1 - u0), { fs: 13, gap: T + 4 }); } };
        ops.forEach(o => { seg(u, o.x); seg(o.x, o.x + o.w); u = o.x + o.w; });
        seg(u, W.len);
      }
      s += dim(ax, ay, bx, by, -nx, -ny, T + (ops.length ? 70 : 36), mm(W.len), { fs: 15, gap: T + 4, color: '#111' });
    }
  });
  // қосылған дийўаллар: бармақ пенен услап жылжытыў ушын (денеси — жылжытыў, ушындағы дөңгелек — созыў / бурыў)
  if (!opt.ceil) O.walls.forEach(W => {
    if (!W.add) return;
    const [ax, ay] = W.a.map(v => v * K), [bx, by] = W.b.map(v => v * K), on = sel === W.id;
    s += `<line class="aw" data-w="${W.id}" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#ea580c" stroke-opacity="0.001" stroke-width="40" stroke-linecap="round"/>`
      + [[ax, ay, W.flip ? 1 : 0], [bx, by, W.flip ? 0 : 1]].map(([x, y, e]) => (on ? `<g class="awp" data-w="${W.id}" data-e="${e}"><circle class="awh" cx="${x}" cy="${y}" r="30" fill="#ea580c" fill-opacity=".001"/><circle class="awd" cx="${x}" cy="${y}" r="15" fill="#ea580c" stroke="#fff" stroke-width="3"/></g>` : `<circle class="awd" cx="${x}" cy="${y}" r="6" fill="#ea580c" stroke="#fff" stroke-width="2" pointer-events="none"/>`)).join('');
  });
  if (opt.ceil) s += ceilMarks(O, S);
  // зона жазыўлары
  O.zones.forEach(z => {
    const c = S.ceil[z.id], st = O.stairs, small = z.d < 2.6;
    let cx = (z.x0 + z.x1) / 2 * K, cy = (z.y0 + z.y1) / 2 * K + (z.id === 'B' ? 40 : z.id === 'A' ? -40 : 0);
    if (z.id === 'C' && !opt.ceil) { cx = (z.x0 + (z.w - st.w) / 2) * K; cy = (O.yN + st.w + O.yC) / 2 * K - 4; }
    if (z.id === 'C' && opt.ceil) cy += 62;
    const tight = z.id === 'C' && !opt.ceil;
    s += txt(cx, cy - (small ? 4 : 12), z.name, { fs: small ? 15 : 19, b: 1 });
    s += txt(cx, cy + (small ? 14 : 12), `${mm(z.w)} × ${mm(z.d)}`, { fs: 14, fill: '#333' });
    s += txt(cx, cy + (small ? 31 : 32), tight ? `S = ${fmt(z.w * z.d, 1)} м²` : `S = ${fmt(z.w * z.d, 1)} м², H = ${mm(z.h)}`, { fs: 14, fill: '#333' });
    if (tight) s += txt(cx, cy + 50, `H = ${mm(z.h)}`, { fs: 14, fill: '#333' });
    if (opt.ceil && c && c.on) s += txt(cx, cy + 52, `${FILMS[c.film]}${c.perim === 'float' ? ', парящий LED' : ''}`, { fs: 14, fill: '#b45309', b: 1 });
  });
  s += txt(x0 + w / 2, y0 + h - 14, opt.ceil ? 'Потолок жобасы — өлшемлер мм де' : 'Жоба (үстинен көринис) — өлшемлер мм де', { fs: 16, fill: '#444' });
  return s + '</svg>';
}

function ceilMarks(O, S) {
  let s = '';
  O.zones.forEach(z => {
    const c = S.ceil[z.id];
    if (!c || !c.on) { s += `<rect x="${z.x0 * K + 6}" y="${z.y0 * K + 6}" width="${z.w * K - 12}" height="${z.d * K - 12}" fill="url(#hat2)" opacity=".55"/>` + txt((z.x0 + z.x1) / 2 * K, z.y1 * K - 18, 'өзгермейди', { fs: 13, fill: '#777' }); return; }
    s += `<rect x="${z.x0 * K + 4}" y="${z.y0 * K + 4}" width="${z.w * K - 8}" height="${z.d * K - 8}" fill="${c.film === 'gloss' ? '#e0f2fe' : '#fffbeb'}" fill-opacity=".7" stroke="${c.perim === 'float' ? '#f59e0b' : '#111'}" stroke-width="${c.perim === 'float' ? 4 : 1.2}"${c.perim === 'float' ? ' stroke-dasharray="12 5"' : ''}/>`;
    const sp = spotGrid(z, c.spots);
    sp.forEach(([x, y]) => { s += `<g stroke="#111" stroke-width="1.3" fill="#fff"><circle cx="${r1(x * K)}" cy="${r1(y * K)}" r="9"/><path d="M${r1(x * K - 9)} ${r1(y * K)}h18M${r1(x * K)} ${r1(y * K - 9)}v18"/></g>`; });
    if (sp.length) {
      const [fx, fy] = sp[0];
      s += dim(z.x0 * K, fy * K, fx * K, fy * K, 0, -1, 26, mm(fx - z.x0), { fs: 12 }) + dim(fx * K, z.y0 * K, fx * K, fy * K, -1, 0, 0, mm(fy - z.y0), { fs: 12, gap: 0 });
    }
    if (c.lustre) { const x = (z.x0 + z.x1) / 2 * K, y = (z.y0 + z.y1) / 2 * K; s += `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="#b45309" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="5" fill="#b45309"/>`; }
  });
  return s;
}

/* ---------------- дийўал развёрткасы ---------------- */
export function wallSVG(W, st, R, S, opt = {}) {
  const ML = 95, MR = 40, MT = 62, MB = 118, H = W.z1, w = W.len * K + ML + MR, h = H * K + MT + MB;
  const X = u => ML + u * K, Y = z => MT + (H - z) * K;
  let s = open(0, 0, w, h, `class="elev" data-w="${W.id}"`);
  const pid = z => `pt-${W.id}-${z.i}-${z.j}`, many = R.zones.length > 1;
  // ҳәр листтиң сүўрети өз шеп шетинен басланады (листлер қәлеген ени менен қойылғанда да)
  const tw = z => r1(texSize(z.p)[0] * K), th = z => r1(texSize(z.p)[1] * K);
  s += '<defs>' + R.zones.filter(z => z.p).map(z => `<image id="${pid(z)}-im" href="${sheetURL(z.p)}" width="${tw(z)}" height="${th(z)}" preserveAspectRatio="none"/>`
    + (z.p.type === 'panel' ? z.strips : [{ k: 0, x0: z.x0 }]).map(sp => `<pattern id="${pid(z)}-${sp.k}" x="${r1(X(sp.x0))}" y="${r1(Y(z.y0))}" width="${tw(z)}" height="${th(z)}" patternUnits="userSpaceOnUse"><use href="#${pid(z)}-im"/></pattern>`).join('')).join('') + '</defs>';
  // дийўал
  const base = W.z0;
  if (base > 0) s += `<rect x="${X(0)}" y="${Y(base)}" width="${W.len * K}" height="${base * K}" fill="url(#hat2)" opacity=".5"/>` + txt(X(W.len / 2), Y(base / 2) + 5, `ашық өткел (полдан ${mm(base)})`, { fs: 14, fill: '#666' });
  s += `<rect x="${X(0)}" y="${Y(H)}" width="${W.len * K}" height="${(H - base) * K}" fill="${opt.now ? W.paint : '#faf6ee'}" stroke="#111" stroke-width="2"/>`;
  if (opt.photo) s += `<image href="${opt.photo}" x="${X(0)}" y="${Y(H)}" width="${W.len * K}" height="${(H - base) * K}" preserveAspectRatio="none" opacity=".55"/>`;
  // панельлер
  const prof = PROFS[S.prof][1];
  if (!opt.now) R.zones.forEach(z => {
    if (!z.p) { if (many) s += `<rect x="${r1(X(z.x0))}" y="${r1(Y(z.y1))}" width="${r1((z.x1 - z.x0) * K)}" height="${r1((z.y1 - z.y0) * K)}" fill="none" stroke="#777" stroke-width="1.2" stroke-dasharray="7 5"/>`; return; }
    z.strips.forEach(sp => sp.iv.forEach(([a, b]) => {
      s += `<rect x="${r1(X(sp.x0))}" y="${r1(Y(b))}" width="${r1(sp.w * K)}" height="${r1((b - a) * K)}" fill="url(#${pid(z)}-${z.p.type === 'panel' ? sp.k : 0})" stroke="${z.p.type === 'slat' ? 'rgba(0,0,0,.35)' : prof}" stroke-width="${z.p.type === 'slat' ? 0.6 : 2}"/>`;
    }));
    if (z.p.type === 'panel' && (!many || (z.y1 - z.y0) * K > 110)) z.strips.forEach(sp => { const top = sp.iv.length ? sp.iv[sp.iv.length - 1][1] : H; s += `<g><circle cx="${r1(X(sp.x0 + sp.w / 2))}" cy="${r1(Y(top) + 26)}" r="12" fill="#fff" fill-opacity=".85" stroke="#111" stroke-width=".8"/>` + txt(X(sp.x0 + sp.w / 2), Y(top) + 31, sp.k, { fs: 13, b: 1 }) + '</g>'; });
  });
  // тепкишек жабатуғын жери
  if (W.bot) {
    const pts = W.bot.map(([u, z]) => `${r1(X(u))},${r1(Y(z))}`).join(' ');
    s += `<polygon points="${X(0)},${Y(0)} ${pts} ${X(W.len)},${Y(0)}" fill="url(#hat2)" stroke="#555" stroke-width="1.4"/>`;
    const mid = W.bot[Math.floor(W.bot.length / 2) - 1] || W.bot[0];
    s += txt(X(mid[0]) + 60, Y(mid[1] / 2) + 5, 'тепкишек', { fs: 14, fill: '#555' });
  }
  // проёмлар
  visOps(st).forEach(o => {
    const x = X(o.x), y = Y(o.s + o.h), ow = o.w * K, oh = o.h * K;
    s += `<g class="op" data-i="${o.i}" style="cursor:${opt.drag ? 'ew-resize' : 'default'}"><rect x="${r1(x)}" y="${r1(y)}" width="${r1(ow)}" height="${r1(oh)}" fill="${o.t === 'open' ? '#33363b' : o.t === 'door' ? '#f4f1ea' : '#dbeafe'}" stroke="#111" stroke-width="2"/>`;
    if (o.t === 'win' || o.t === 'glass') s += `<path d="M${r1(x + ow / 2)} ${r1(y)}v${r1(oh)}${o.h > 0.8 ? `M${r1(x)} ${r1(y + oh * 0.3)}h${r1(ow)}` : ''}" stroke="#2563eb" stroke-width="1.2"/>`;
    if (o.t === 'door') s += `<rect x="${r1(x + 8)}" y="${r1(y + 8)}" width="${r1(ow - 16)}" height="${r1(oh - 8)}" fill="none" stroke="#777" stroke-width="1"/><circle cx="${r1(x + ow - 18)}" cy="${r1(y + oh * 0.52)}" r="4" fill="#111"/>`;
    const lab = o.t === 'door' ? 'Есик' : o.t === 'glass' ? 'Кириў' : o.t === 'open' ? 'Есик орны' : 'Айна';
    s += txt(x + ow / 2, y + oh / 2 - (oh > 60 ? 4 : -4), lab, { fs: oh > 60 ? 14 : 12, fill: o.t === 'open' ? '#fff' : '#1e3a8a', b: 1 });
    if (oh > 60) s += txt(x + ow / 2, y + oh / 2 + 14, `${mm(o.w)}×${mm(o.h)}`, { fs: 12, fill: o.t === 'open' ? '#eee' : '#1e3a8a' });
    else s += txt(x + ow / 2, y + oh + 14, `${mm(o.w)}×${mm(o.h)}`, { fs: 12, fill: '#1e3a8a' });
    if (o.s > 0.01) s += `<line x1="${r1(x + ow / 2)}" y1="${r1(y + oh + (oh > 60 ? 0 : 18))}" x2="${r1(x + ow / 2)}" y2="${Y(0)}" stroke="#2563eb" stroke-width=".7" stroke-dasharray="4 3"/>` + txt(x + ow / 2 + 5, (y + oh + Y(0)) / 2 + 12, '↕ ' + mm(o.s), { fs: 12, fill: '#1d4ed8', a: 'start' });
    s += '</g>';
  });
  // бөлеклердиң өлшеми: ени × бийиклиги (мм), проёмға ҳәм тепкишекке түспейтуғын жерде
  if (!opt.now && many) R.zones.forEach(z => {
    const xm = (z.x0 + z.x1) / 2, lo = Math.max(z.y0, botAt(W, xm));
    if (z.y1 - lo < 0.1) return;
    const t = `${mm(z.x1 - z.x0)} × ${mm(z.y1 - z.y0)}`, wpx = (z.x1 - z.x0) * K, fs = 13, tw = t.length * fs * 0.58 + 14, rot = tw > wpx - 4 && (z.y1 - lo) * K > tw;
    const clear = y => !(st.op || []).some(o => xm > o.x - 0.12 && xm < o.x + o.w + 0.12 && y > o.s - 0.14 && y < o.s + o.h + 0.14);
    const ys = [0.5, 0.3, 0.7, 0.16, 0.84].map(f => lo + (z.y1 - lo) * f), y = ys.find(clear) ?? ys[0], cx = X(xm), cy = Y(y);
    s += `<g${rot ? ` transform="rotate(-90 ${r1(cx)} ${r1(cy)})"` : ''}><rect x="${r1(cx - tw / 2)}" y="${r1(cy - 11)}" width="${r1(tw)}" height="22" rx="5" fill="#fff" fill-opacity=".93" stroke="#b45309" stroke-width="1.2"/>` + txt(cx, cy + 4.5, t, { fs, b: 1, fill: '#7c2d12' }) + '</g>';
  });
  s += `<line x1="${X(0) - 26}" y1="${Y(0)}" x2="${X(W.len) + 26}" y2="${Y(0)}" stroke="#111" stroke-width="3"/>`;
  // өлшемлер: жоқарыда лист енлери, төменде проёмлар ҳәм улыўма, шепте бийиклик
  if (!opt.now && R.cols.length > 1) R.cols.forEach(c => { s += dim(X(c.x0), Y(H), X(c.x1), Y(H), 0, -1, 44, mm(c.x1 - c.x0), { fs: 14, color: '#111' }); });
  if (!opt.now) R.zones.filter(z => H - z.y1 < 0.01).forEach(z => { if (z.p && z.p.type === 'panel') z.strips.forEach(sp => { s += dim(X(sp.x0), Y(H), X(sp.x1), Y(H), 0, -1, 20, mm(sp.w), { fs: 12, color: '#b45309' }); }); else if (z.p) s += dim(X(z.x0), Y(H), X(z.x1), Y(H), 0, -1, 20, `рейка ${mm(z.x1 - z.x0)}`, { fs: 12, color: '#b45309' }); });
  const ops = visOps(st).sort((p, q) => p.x - q.x);
  let u = 0;
  const seg = (u0, u1) => { if (u1 - u0 > 0.02) s += dim(X(u0), Y(0), X(u1), Y(0), 0, 1, 28, mm(u1 - u0), { fs: 13 }); };
  if (ops.length) { ops.forEach(o => { if (o.x >= u - 0.001) { seg(u, o.x); seg(o.x, o.x + o.w); u = o.x + o.w; } }); seg(u, W.len); }
  s += dim(X(0), Y(0), X(W.len), Y(0), 0, 1, ops.length ? 62 : 30, mm(W.len), { fs: 15, color: '#111' });
  s += dim(X(0), Y(base), X(0), Y(H), -1, 0, 34, mm(H - base), { fs: 15, color: '#111' });
  if (base > 0) s += dim(X(0), Y(0), X(0), Y(base), -1, 0, 34, mm(base), { fs: 13 });
  if (!opt.now) R.zones.forEach(z => (z.levels || []).forEach(lv => { if (z.p && z.p.type === 'panel') s += `<line x1="${X(z.x0)}" y1="${Y(lv)}" x2="${X(z.x1)}" y2="${Y(lv)}" stroke="${prof}" stroke-width="2.4"/>`; }));
  s += txt(w / 2, h - 12, `Д${W.n} — ${W.name} — ${mm(W.len)} × ${mm(H - base)}`, { fs: 16, b: 1 });
  return s + '</svg>';
}

/* ---------------- кесиў картасы ---------------- */
export function cutSVG(est) {
  if (!est.cut.length) return '';
  const k = 62, maxW = 1000;
  let y = 0, wAll = 0, body = '';
  est.cut.forEach(c => {
    const pw = c.p.w * k, L = c.p.l * k, slat = c.p.type === 'slat', gap = slat ? 8 : 26;
    body += txt(20, y + 26, `${c.p.name}${c.p.code ? ` (${c.p.code})` : ''} — ${c.sheets.length} дана`, { fs: 16, b: 1, a: 'start' });
    y += 42;
    let x = 20;
    c.sheets.forEach((sh, i) => {
      if (x + pw > maxW) { x = 20; y += L + 34; }
      body += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(pw)}" height="${r1(L)}" fill="url(#hat2)" stroke="#111" stroke-width="1.4"/>`;
      sh.used.forEach(u => {
        body += `<rect x="${r1(x + u.x * k)}" y="${r1(y + u.y * k)}" width="${r1(u.w * k)}" height="${r1(u.h * k)}" fill="#fde9c8" stroke="#92400e" stroke-width="1"/>`;
        if (!slat && u.h * k > 26) body += txt(x + (u.x + u.w / 2) * k, y + (u.y + u.h / 2) * k - 2, `Д${u.wall}-${u.strip}`, { fs: 12, b: 1 }) + (u.h * k > 44 ? txt(x + (u.x + u.w / 2) * k, y + (u.y + u.h / 2) * k + 13, `${mm(u.w)}×${mm(u.h)}`, { fs: 10, fill: '#444' }) : '');
      });
      body += txt(x + pw / 2, y + L + 15, slat ? i + 1 : '№' + (i + 1), { fs: slat ? 9 : 12, fill: '#555' });
      x += pw + gap; wAll = Math.max(wAll, x);
    });
    y += L + 40;
  });
  return open(0, 0, Math.max(wAll, 420), y + 4, 'class="cut"') + body + '</svg>';
}
