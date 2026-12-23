/* TAYHU 3D — tayar naǵıslar: panel súwretinen bóleklep jıynalǵan jańa list (1,22 × 3 m) jasaladı.
   Nátiyje ápiwayı panel súwreti bolǵanlıqtan 360° foto, 3D, «Óz bólmem» hám Real foto onı birdey kórsetedi. */
import { decode } from './decode.js';
const W = 1.22, H = 3, M = W / 2, D = Math.PI / 180;
// waste — kesindi ushın qosımsha list úlesi (shama menen)
export const NAGIS = [
  { id: '', n: 'Өз нағысы', waste: 1 }, { id: 'shirsha', n: 'Шырша', waste: 1.15 }, { id: 'romb', n: 'Ромб', waste: 1.15 }, { id: 'qiya', n: 'Қыя', waste: 1.15 },
  { id: 'jatiq', n: 'Жатық', waste: 1.05 }, { id: 'kvadrat', n: 'Квадрат', waste: 1.05 }, { id: 'kirpish', n: 'Кирпиш', waste: 1.05 }
];
export const waste = id => NAGIS.find(x => x.id === id)?.waste || 1;
const LINE = { gold: '#c79c5c', silver: '#cfd1d3', black: '#1b1b1c' };
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// bólekler: [kópmúyesh (metr, y — joqarıdan), naǵıstıń burılıwı]
function parts(id) {
  const a = [];
  if (id === 'jatiq') for (let i = 0; i < 6; i++) a.push([box(0, i * .5, W, .5), 90]);
  if (id === 'kvadrat') for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) a.push([box(j * M, i * .6, M, .6), (i + j) % 2 * 90]);
  if (id === 'kirpish') for (let i = 0; i < 10; i++) for (let j = -1; j < 2; j++) a.push([box(j * M + (i % 2 ? M / 2 : 0) + (i % 2 ? 0 : M), i * .3, M, .3), 90]);
  if (id === 'qiya') { const t = Math.atan2(1, W) / D; for (let i = 0; i < 9; i++) { const y = i * .5; a.push([[[0, y], [W, y - 1], [W, y - .5], [0, y + .5]], 90 - t]); } }
  if (id === 'shirsha') for (let i = 0; i < 10; i++) { const y = i * .375; a.push([[[0, y], [M, y - M], [M, y - M + .375], [0, y + .375]], 45], [[[W, y], [M, y - M], [M, y - M + .375], [W, y + .375]], -45]); }
  // ortası — tik, araları — jatıq romblar; araları tórt úshmúyeshten turadı, sızıq tek ortadaǵısında
  if (id === 'romb') for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const x = j * M, y = i * .75, w = M, h = .75, m = [x + w / 2, y + h / 2], p = [[m[0], y], [x + w, m[1]], [m[0], y + h], [x, m[1]]];
    [[x, y, 3, 0], [x + w, y, 0, 1], [x + w, y + h, 1, 2], [x, y + h, 2, 3]].forEach(([X, Y, e, f]) => a.push([[[X, Y], p[e], p[f]], 90, 1])); a.push([p, 0]);
  }
  return a;
}
// óz qolı menen jılıstırılǵan hám aylandırılǵan naǵıs: 'x,y,múyesh' (metr, metr, gradus); '' — orıninda
export const readM = v => { const a = String(v || '').split(',').map(Number); return a.length === 3 && a.every(Number.isFinite) ? a : [0, 0, 0]; };
export const fmtM = ([x, y, a]) => { x = Math.round(Math.min(50, Math.max(-50, x)) * 100) / 100 || 0; y = Math.round(Math.min(50, Math.max(-50, y)) * 100) / 100 || 0; a = Math.round(a) || 0; a = ((a + 180) % 360 + 360) % 360 - 180; return x || y || a ? [x, y, a].join() : ''; };
export const wasteM = (id, m) => Math.max(waste(id), m ? readM(m)[2] ? 1.15 : 1.05 : 1);
const small = matchMedia('(pointer: coarse)').matches || (navigator.deviceMemory || 8) <= 4;
// im — panel súwreti; k — bir metrge piksel; m berilse n list enindegi pútin diywal salınadı, naǵıs listten listke úzilmey ótedi
// naǵıstı W × ph torı menen kóp márte qaytalap, diywalǵa túsetuǵın bóleklerdi alıw
function spread(id, m, n) {
  const ph = id === 'kvadrat' ? 2.4 : H, one = [], seen = new Set(), md = (v, p) => Math.round(((v % p + p) % p) * 1000) % Math.round(p * 1000), [x, y, a] = readM(m), cs = Math.cos(a * D), sn = Math.sin(a * D), X = W * n / 2, Y = H / 2, out = [];
  (id ? parts(id) : [[box(0, 0, W, H), 0, 1]]).forEach((e, i) => { const P = e[0], k = md(P.reduce((s, q) => s + q[0], 0) / P.length, W) + '_' + md(P.reduce((s, q) => s + q[1], 0) / P.length, ph); if (!seen.has(k)) { seen.add(k); one.push([P, e[1], e[2], i]); } });
  const back = [[0, 0], [2 * X, 0], [2 * X, H], [0, H]].map(([u, v]) => { u -= X + x; v -= Y + y; return [u * cs + v * sn + X, v * cs - u * sn + Y]; }), lim = (k, p) => { const v = back.map(q => q[k] / p); return [Math.floor(Math.min(...v)) - 1, Math.ceil(Math.max(...v)) + 1]; };
  const [x0, x1] = lim(0, W), [y0, y1] = lim(1, ph);
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) for (const [P, d, f, no] of one) {
    const Q = P.map(q => [q[0] + i * W, q[1] + j * ph]), T = Q.map(([u, v]) => { u -= X; v -= Y; return [u * cs - v * sn + X + x, u * sn + v * cs + Y + y]; }), us = T.map(q => q[0]), vs = T.map(q => q[1]);
    if (Math.max(...us) > -.01 && Math.min(...us) < 2 * X + .01 && Math.max(...vs) > -.01 && Math.min(...vs) < H + .01) out.push([Q, d, f, no]);
  }
  return out;
}
export function compose(im, id, prof, k, m = '', n = 1) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(W * n * k); c.height = Math.round(H * k); g.scale(c.width / W / n, c.height / H); g.imageSmoothingQuality = k > 250 ? 'high' : 'low';
  if (!id && !m) { g.drawImage(im, 0, 0, W, H); return c; }
  const path = P => { g.beginPath(); P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.closePath(); }, all = m ? spread(id, m, n) : parts(id);
  if (m) { const d = document.createElement('canvas'), q = d.getContext('2d'), [x, y, a] = readM(m), X = W * n / 2; d.width = d.height = 1; q.drawImage(im, 0, 0, 1, 1); g.drawImage(d, 0, 0, W * n, H); g.translate(X + x, H / 2 + y); g.rotate(a * D); g.translate(-X, -H / 2); }
  all.forEach(([P, deg, plain, no], j) => {
    const i = no ?? j;
    const t = deg * D, cs = Math.cos(t), sn = Math.sin(t), x = P.reduce((s, q) => s + q[0], 0) / P.length, y = P.reduce((s, q) => s + q[1], 0) / P.length;
    // bólek panel listiniń qay jerinen kesilgeni: óz koordinatasında shetleri sıyatuǵın orın
    const u = P.map(q => (q[0] - x) * cs + (q[1] - y) * sn), v = P.map(q => -(q[0] - x) * sn + (q[1] - y) * cs), pick = (a, len, f) => { const lo = -Math.min(...a), hi = len - Math.max(...a); return hi > lo ? lo + (hi - lo) * f : len / 2; };
    const su = pick(u, W, i * .382 % 1), sv = pick(v, H, i * .618 % 1);
    g.save(); path(P); g.clip(); g.translate(x, y); g.rotate(t); g.drawImage(im, -su, -sv, W, H); g.restore();
    // haqıyqıy shpon hár baǵıtta basqasha jıltıraydı: bólekler sál ashıq yamasa sál qara
    if (!id) return;
    const l = plain ? -.07 : deg ? Math.sign(Math.sin(2 * t + .3)) * .07 + (i * .618 % 1 - .5) * .07 : (i * .618 % 1 - .5) * .09; path(P); g.fillStyle = l > 0 ? `rgba(255,255,255,${l})` : `rgba(0,0,0,${-l * 1.5})`; g.fill();
  });
  g.lineWidth = Math.max(.007, 1 / k); g.strokeStyle = LINE[prof] || 'rgba(0,0,0,.5)'; g.lineJoin = 'round';
  for (const [P, , none] of all) { if (none) continue; path(P); g.stroke(); }
  return c;
}
const made = new Map(), src = new Map();
const get = u => { if (!src.has(u)) src.set(u, decode(u).catch(e => { src.delete(u); throw e; })); return src.get(u); };
export const source = (p, id) => get(id && p.grain || p.img);
const key = (p, id, prof, m, n) => `${p.id}~${id}~${prof}${m ? `~${m}~${n}` : ''}`;
// tayar bolǵan panel (jıynalmaǵan bolsa — óz súwreti)
export const worn = (p, id, prof, m, n) => !id && !m || !p?.code ? p : made.get(key(p, id, prof, m, n))?.p || p;
export async function wear(p, id, prof, cat, m, n = 1) {
  if (!id && !m || !p?.code) return p; const k = key(p, id, prof, m, n); let e = made.get(k);
  if (e) { made.delete(k); made.set(k, e); }
  if (!e) {
    made.set(k, e = { p: null }); e.job = (async () => {
      const c = compose(await source(p, id), id, prof, m ? Math.min(800, (small ? 3072 : 4096) / W / n) : 800, m, m ? n : 1), b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .92)); if (!b) throw new Error('blob');
      e.p = { ...p, id: k, img: URL.createObjectURL(b), rib: 0, span: m ? n : 1 }; cat.set(k, e.p); return e.p;
    })().catch(x => { made.delete(k); throw x; });
  }
  return e.job;
}
// jılıstırǵan sayın jańa súwret jıynaladı: eskileri óshiriledi, sońǵı 8 i qaladı
export function tidy(cat, keep, drop) {
  const a = [...made].filter(([k, e]) => e.p && k.split('~').length > 3); let n = a.length - 8;
  for (const [k, e] of a) { if (n <= 0) break; if (keep.includes(k)) continue; made.delete(k); cat.delete(k); drop(e.p); URL.revokeObjectURL(e.p.img); n--; }
}
