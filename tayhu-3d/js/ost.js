/* TAYHU 3D — qaldıqtan dizayn. Diywaldaǵı bir panel alınıp, onıń ornı qalǵan listlerdiń qaldıǵınan jıynaladı: bir list az satıp alınadı.
   Bólek ataması: «ost-<qatarda neshe>-<neshe qatar>-<biyikligi, mm>-<jaylasıwı>-<ornındaǵı panel>», mısalı «ost-1-9-300-c-b-342».
   Qaldıq tolıq jappasa, qatarlar teń aralıq penen qoyıladı, arasında diywaldıń ózi kórinedi. */
export const STYLES = [['c', 'Гезек пенен'], ['q', 'Қатарлап'], ['a', 'Араластырып']];
const RE = /^ost-(\d)-(\d+)-(\d+)-([cqa])-(b-[\w-]+)$/, TOP = 3, mm = v => Math.round(v * 1000);
export const read = id => { const m = RE.exec(id || ''); return m && +m[1] > 0 && +m[2] > 0 && +m[2] < 40 && +m[3] >= 50 && +m[3] <= 3000 ? { n: +m[1], r: +m[2], h: +m[3], st: m[4], m: m[5] } : null; };
const DOT = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><path fill="#cbb79a" d="M0 0h4v4H0z"/><path fill="#8a6a49" d="M0 0h4v1H0zM0 2h4v1H0z"/></svg>');
export const base = id => read(id) && { id, type: 'ost', name: 'Қалдықтан дизайн', w: 1.22, l: TOP, c: '#b49a78', sw: DOT, img: DOT };
export const left = plan => plan.mats.reduce((v, m) => v + m.base * m.w * m.h - m.list.reduce((a, p) => a + p.net, 0), 0) / 1e6;

// panel listleriniń qaldıǵınan shıǵatuǵın w × h (mm) bólekler; kerek bolsa jatqarıp kesiledi (turn). bins[i].free — kesiw kartasındaǵı bos tórtmúyeshler
export function offcuts(plan, k, w, h, rail) {
  const out = [];
  for (const m of plan.mats) if (!rail(m.id)) m.bins.forEach((b, sheet) => { for (const f of b.free) {
    const W = f.w - k + .01, H = f.h - k + .01, num = (a, b) => Math.max(0, Math.floor((W + k) / (a + k))) * Math.max(0, Math.floor((H + k) / (b + k))), turn = num(h, w) > num(w, h), a = turn ? h : w, c = turn ? w : h;
    for (let j = 0; (j + 1) * (c + k) - k <= H; j++) for (let i = 0; (i + 1) * (a + k) - k <= W; i++) out.push({ id: m.id, sheet, x: f.x + i * (a + k), y: f.y + j * (c + k), w: a, h: c, turn });
  } });
  return out;
}
const rnd = seed => () => (seed = seed * 1103515245 + 12345 & 0x7fffffff) / 0x7fffffff;
export const size = (id, w) => { const { n, h } = read(id); return [Math.floor(mm(w) / n + 1e-6), h]; };
// bóleklerdi orınlarǵa qoyıw; pool dan alınadı
export function deal(id, w, H, pool) {
  const { n, r, h, st } = read(id), hh = h / 1000, gap = r > 1 ? Math.max(0, (H - r * hh) / (r - 1)) : 0, full = H - r * hh < .012, ch = full ? H / r : hh, cells = [];
  for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) cells.push({ c: i, r: j, x: i * w / n, y: full ? j * ch : j * (hh + gap), w: w / n, h: ch });
  const by = new Map(); pool.slice(0, cells.length).forEach(t => by.has(t.id) ? by.get(t.id).push(t) : by.set(t.id, [t])); let L = [...by.values()].sort((a, b) => b.length - a.length), q = L.flat();
  if (st === 'a') { const R = rnd(7); q = q.map(t => [R(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]); }
  // gezek penen: hár panel barlıq qatarlarǵa teń bólinedi
  if (st === 'c') q = L.flatMap(a => a.map((t, i) => [(i + .5) / a.length, t])).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const put = cells.slice(0, q.length).map((c, i) => ({ ...c, t: q[i] }));
  return { put, used: put.map(p => p.t), miss: cells.length - put.length, w, h: H, full, cover: put.length * w / n * ch / (w * H), area: put.reduce((v, p) => v + p.t.w * p.t.h, 0) / 1e6 };
}
// w × H (metr) orındı jabatuǵın usıllar, jaqsısı birinshi. Tolıq japqanı artıq, soń iri bólek artıq
export function ways(plan, k, w, H, m, rail) {
  const all = [], W = mm(w), T = mm(H); if (T > TOP * 1000 + 5) return all;
  const hs = new Set(); for (let r = 1; r <= 15; r++) hs.add(Math.floor(T / r)); for (const p of plan.mats) if (!rail(p.id)) for (const b of p.bins) for (const f of b.free) for (const v of [f.w - k, f.h - k]) if (v >= 100 && v < 900) hs.add(Math.floor(v)); for (const v of [100, 150, 200, 250, 300, 400]) hs.add(v);
  for (let n = 1; n <= 4; n++) { const a = Math.floor(W / n); if (a < 150) break; for (const h of hs) {
    if (h < 100 || h > T) continue; const c = offcuts(plan, k, a, h, rail).length, r = Math.min(Math.floor(T / h), Math.floor(c / n)); if (!r) continue; const free = T - r * h, full = free < 12, gap = r > 1 ? free / (r - 1) : 1e9;
    if (!full && (r < 3 || r * h < T * .35 || gap > h * 2 || gap < 25)) continue;
    all.push({ n, r, h, full, cover: full ? 1 : r * h / T, id: s => `ost-${n}-${r}-${h}-${s}-${m}` });
  } }
  const v = x => (x.full ? 10 : 6 * x.cover) - .05 * x.n * x.r - .15 * x.n; all.sort((a, b) => v(b) - v(a));
  const out = []; for (const x of all) if (!out.some(o => o.n === x.n && Math.abs(o.h - x.h) < 30)) out.push(x); return out.slice(0, 5);
}

const LINE = { gold: '#c79c5c', silver: '#cfd1d3', black: '#1b1b1c' };
// dizaynnıń súwreti: eni span list, biyikligi 3 m (poldan)
export function paint(d, imgs, cat, prof, k, span = Math.ceil(d.w / 1.22 - .0041), H = TOP) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = 1.22 * span; c.width = Math.round(W * k); c.height = Math.round(H * k); g.scale(c.width / W, c.height / H); g.imageSmoothingQuality = 'high'; g.fillStyle = '#e9e4da'; g.fillRect(0, 0, W, H);
  const R = rnd(3);
  for (const q of d.put) {
    const y = H - q.y - q.h, im = imgs.get(q.t.id); if (!im) continue;
    if (!d.full) { g.save(); g.shadowColor = 'rgba(40,28,16,.45)'; g.shadowBlur = .02 * k; g.shadowOffsetY = .008 * k; g.fillStyle = '#8a7a66'; g.fillRect(q.x, y, q.w, q.h); g.restore(); }
    g.save(); g.beginPath(); g.rect(q.x, y, q.w, q.h); g.clip(); g.translate(q.x + q.w / 2, y + q.h / 2);
    // naǵısı listtiń tap sol kesilgen jerinen alınadı
    const u = im.width / 1220, v = im.height / 3000, sy = Math.max(0, 3000 - q.t.y % 3000 - q.t.h), [a, b] = q.t.turn ? [q.h, q.w] : [q.w, q.h]; if (q.t.turn) g.rotate(Math.PI / 2);
    g.drawImage(im, q.t.x * u, sy * v, q.t.w * u, q.t.h * v, -a / 2, -b / 2, a, b); const s = (R() - .5) * .06; g.fillStyle = s > 0 ? `rgba(255,255,255,${s})` : `rgba(0,0,0,${-s * 1.5})`; g.fillRect(-a / 2, -b / 2, a, b); g.restore();
  }
  g.lineWidth = Math.max(.006, 1 / k); g.strokeStyle = LINE[prof] || 'rgba(0,0,0,.45)'; for (const q of d.put) g.strokeRect(q.x, H - q.y - q.h, q.w, q.h);
  return c;
}
