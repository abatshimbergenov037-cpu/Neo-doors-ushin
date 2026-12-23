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
// im — panel súwreti; k — bir metrge piksel
export function compose(im, id, prof, k) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(W * k); c.height = Math.round(H * k); g.scale(c.width / W, c.height / H); g.imageSmoothingQuality = 'high';
  if (!id) { g.drawImage(im, 0, 0, W, H); return c; }
  const path = P => { g.beginPath(); P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.closePath(); }, all = parts(id);
  all.forEach(([P, deg, plain], i) => {
    const t = deg * D, cs = Math.cos(t), sn = Math.sin(t), x = P.reduce((s, q) => s + q[0], 0) / P.length, y = P.reduce((s, q) => s + q[1], 0) / P.length;
    // bólek panel listiniń qay jerinen kesilgeni: óz koordinatasında shetleri sıyatuǵın orın
    const u = P.map(q => (q[0] - x) * cs + (q[1] - y) * sn), v = P.map(q => -(q[0] - x) * sn + (q[1] - y) * cs), pick = (a, len, f) => { const lo = -Math.min(...a), hi = len - Math.max(...a); return hi > lo ? lo + (hi - lo) * f : len / 2; };
    const su = pick(u, W, i * .382 % 1), sv = pick(v, H, i * .618 % 1);
    g.save(); path(P); g.clip(); g.translate(x, y); g.rotate(t); g.drawImage(im, -su, -sv, W, H); g.restore();
    // haqıyqıy shpon hár baǵıtta basqasha jıltıraydı: bólekler sál ashıq yamasa sál qara
    const l = plain ? -.07 : deg ? Math.sign(Math.sin(2 * t + .3)) * .07 + (i * .618 % 1 - .5) * .07 : (i * .618 % 1 - .5) * .09; path(P); g.fillStyle = l > 0 ? `rgba(255,255,255,${l})` : `rgba(0,0,0,${-l * 1.5})`; g.fill();
  });
  g.lineWidth = Math.max(.007, 1 / k); g.strokeStyle = LINE[prof] || 'rgba(0,0,0,.5)'; g.lineJoin = 'round';
  for (const [P, , none] of all) { if (none) continue; path(P); g.stroke(); }
  return c;
}
const made = new Map(), src = new Map();
const get = u => { if (!src.has(u)) src.set(u, decode(u).catch(e => { src.delete(u); throw e; })); return src.get(u); };
export const source = (p, id) => get(id && p.grain || p.img);
const key = (p, id, prof) => `${p.id}~${id}~${prof}`;
// tayar bolǵan panel (jıynalmaǵan bolsa — óz súwreti)
export const worn = (p, id, prof) => !id || !p?.code ? p : made.get(key(p, id, prof))?.p || p;
export async function wear(p, id, prof, cat) {
  if (!id || !p?.code) return p; const k = key(p, id, prof); let e = made.get(k);
  if (!e) {
    made.set(k, e = { p: null }); e.job = (async () => {
      const c = compose(await source(p, id), id, prof, 800), b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .92)); if (!b) throw new Error('blob');
      e.p = { ...p, id: k, img: URL.createObjectURL(b), rib: 0 }; cat.set(k, e.p); return e.p;
    })().catch(x => { made.delete(k); throw x; });
  }
  return e.job;
}
