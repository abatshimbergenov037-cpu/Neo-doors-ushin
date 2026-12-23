/* TAYHU 3D — qaldıqtan dizayn. Barlıq listten qalǵan bólekler birdey kvadrat taqtashalarǵa kesiledi, reykanıń qaldıqları — bir biyik belbewge;
   olardan bir diywalǵa bir panno jıynaladı. Jańa list kerek emes, sonlıqtan smetaǵa kirmeydi.
   Bólek ataması: «ost-<list enine neshe taqtasha>-<jaylasıwı>-<reyka biyikligi, sm>», mısalı «ost-4-c-30»; 0 — joq. */
export const SIZES = [2, 3, 4, 5, 6, 8, 10], BANDS = [60, 50, 40, 30, 25, 20, 15, 10], side = n => 1.22 / n, cutS = n => Math.floor(1220 / n);
export const STYLES = [['c', 'Шахмат'], ['q', 'Қатарлап'], ['a', 'Араластырып']];
const RE = /^ost-(\d+)-([cqa])-(\d+)$/, TOP = 3;
export const read = id => { const m = RE.exec(id || ''); if (!m) return null; const n = +m[1], b = +m[3]; return (!n || SIZES.includes(n)) && (!b || BANDS.includes(b)) && (n || b) ? { n, st: m[2], b: b / 100 } : null; };
const DOT = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><path fill="#cbb79a" d="M0 0h4v4H0z"/><path fill="#8a6a49" d="M0 0h2v2H0zM2 2h2v2H2z"/></svg>');
export const base = id => read(id) && { id, type: 'ost', name: 'Қалдықтан дизайн', w: 1.22, l: TOP, c: '#b49a78', sw: DOT, img: DOT };

// listlerdegi qaldıqtan shıǵatuǵın bólekler. bins[i].free — kesiw kartasındaǵı bos tórtmúyeshler (mm)
export function offcuts(plan, set, n, band, rail) {
  const k = set.kerf, s = n ? cutS(n) : 0, h = Math.round(band * 1000), tiles = [], bits = [];
  for (const m of plan.mats) m.bins.forEach((b, sheet) => { for (const f of b.free) {
    const w = f.w - k, t = f.h - k, r = rail(m.id);
    if (r ? !h || w < m.w - .5 || t < h : !s || w < s || t < s) continue;
    const cw = r ? m.w : s, ch = r ? h : s, X = r ? 1 : Math.floor((w + k) / (cw + k)), Y = Math.floor((t + k) / (ch + k));
    for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) (r ? bits : tiles).push({ id: m.id, sheet, x: f.x + i * (cw + k), y: f.y + j * (ch + k), w: cw, h: ch });
  } });
  return { tiles, bits };
}
export const left = plan => plan.mats.reduce((v, m) => v + m.base * m.w * m.h - m.list.reduce((a, p) => a + p.net, 0), 0) / 1e6;

// pannodaǵı orınlar: z — {id, x0, x1} , h — biyikligi, open — esik-aynalar. Esik-ayna tolıq japqan orınǵa taqtasha kerek emes
export function grid(id, x0, x1, h, open) {
  const { n, b } = read(id), w = x1 - x0, H = Math.min(h, TOP), s = n ? side(n) : 0, cells = [], rails = [];
  const hid = (x, y, a, c) => open.some(o => o.x <= x + .005 && o.x + o.w >= x + a - .005 && o.y <= y + .005 && o.y + o.h >= y + c - .005);
  const put = (L, y, a, c) => { for (let i = 0; i * a < w - .02; i++) { const e = Math.min(a, w - i * a); if (!hid(x0 + i * a, y, e, c)) L.push({ c: i, r: L.r, x: i * a, y, w: a, h: c }); } };
  const rows = n ? Math.max(0, Math.floor((H - b) / s + .06)) : 0; for (let r = 0; r < rows; r++) { cells.r = r; put(cells, r * s, s, s); }
  if (b) for (let y = rows * s, r = 0; y + b < H + .02 && (!n || !r); y += b, r++) { rails.r = r; put(rails, y, .16, b); }
  return { cells, rails, w, h: H, n, b };
}

const rnd = seed => () => (seed = seed * 1103515245 + 12345 & 0x7fffffff) / 0x7fffffff;
// taqtashalardı orınlarǵa bóliw; pool dan alınadı, jetpegen orın bos qaladı
export function deal(g, st, pool) {
  const count = new Map(); pool.tiles.forEach(t => count.set(t.id, (count.get(t.id) || 0) + 1)); const mats = [...count].sort((a, b) => b[1] - a[1]).map(x => x[0]), need = Math.min(g.cells.length, pool.tiles.length);
  // hár materialdan úlesine qaray alınadı, aldın — kóp taqtasha shıǵatuǵın listler
  const total = pool.tiles.length, by = new Map(mats.map(id => [id, pool.tiles.filter(t => t.id === id)])), take = new Map(mats.map(id => [id, Math.floor(count.get(id) * need / (total || 1))]));
  for (let d = need - [...take.values()].reduce((a, b) => a + b, 0); d > 0;) for (const id of mats) if (d && take.get(id) < count.get(id)) { take.set(id, take.get(id) + 1); d--; }
  const pile = new Map(mats.map(id => [id, by.get(id).slice(0, take.get(id))])), used = new Set([...pile.values()].flat()); pool.tiles = pool.tiles.filter(t => !used.has(t));
  const R = rnd(7), one = mats.length < 2, out = []; let mix = st === 'a' ? [...used].map(t => [R(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : null;
  const pop = ids => { for (const id of ids) { const a = pile.get(id); if (a?.length) return a.shift(); } return null; };
  // shaxmatta basqa panelden shıqqan taqtashalar taq orınlarǵa teń shashıladı
  const odds = g.cells.filter(c => (c.c + c.r) % 2).length, others = mats.slice(1).reduce((v, id) => v + pile.get(id).length, 0), part = odds ? Math.min(1, others / odds) : 0; let no = 0;
  for (const c of g.cells) {
    const odd = (c.c + c.r) % 2, use = odd && Math.floor((no + 1) * part + 1e-9) > Math.floor(no * part + 1e-9), rest = [...mats].sort((a, b) => pile.get(b).length - pile.get(a).length);
    const t = mix ? mix.shift() : st === 'c' && !one ? pop(odd && use ? rest.filter(x => x !== mats[0]).concat(mats[0]) : rest.includes(mats[0]) && pile.get(mats[0]).length ? [mats[0]] : rest) : pop(mats);
    if (odd) no++; if (t) out.push({ ...c, t, turn: st === 'a' ? R() < .5 : st === 'c' ? !!odd && one : false });
  }
  const railsBy = pool.bits.splice(0, g.rails.length), rs = g.rails.slice(0, railsBy.length).map((c, i) => ({ ...c, t: railsBy[i], turn: false }));
  return { ...g, put: [...out, ...rs], miss: g.cells.length - out.length + g.rails.length - rs.length, area: [...out, ...rs].reduce((v, c) => v + c.w * c.h, 0) };
}

// diywalǵa eń jaqsı sıyatuǵın panno. n — taqtasha (0 — ózi tańlaydı)
export function best(plan, set, L, H, open, rail, st, want = 0) {
  const top = Math.min(H - .2, TOP), all = [], room = L - .2;
  const hidden = open.length ? (id, x0, w, h) => grid(id, x0, x0 + w, h, open) : null;
  for (const n of want ? [want, 0] : [...SIZES, 0]) {
    if (want && !n && all.length) break;
    for (const b of [0, ...BANDS]) {
      if (!n && !b) continue; const o = offcuts(plan, set, n, b / 100, rail), id = `ost-${n}-${st}-${b}`, s = n ? side(n) : .16, step = n ? s : b / 100; if (n && !o.tiles.length || b && !o.bits.length) continue;
      const C = Math.floor(room / s + 1e-6), Rm = Math.floor((top - (n ? b / 100 : 0)) / step + 1e-6);
      for (let c = 1; c <= C; c++) {
        const w = Math.floor(c * s * 100 + 1e-6) / 100, x0 = Math.round((L - w) * 50) / 100; let hit = null;
        for (let r = Rm; r > 0; r--) {
          const h = Math.floor((r * step + (n ? b / 100 : 0)) * 100 + 1e-6) / 100, bits = b ? (n ? 1 : r) * Math.ceil((w - .02) / .16) : 0; if (h < .3) break;
          const g = hidden ? hidden(id, x0, w, h) : null; if ((g ? g.cells.length : n ? c * r : 0) > o.tiles.length || (g ? g.rails.length : bits) > o.bits.length) continue;
          hit = { id, n, b, x0, w, h, area: g ? [...g.cells, ...g.rails].reduce((v, q) => v + q.w * q.h, 0) : w * h }; break;
        }
        if (hit) { const a = hit.w / hit.h; hit.score = hit.area * (hit.h < .9 ? .55 + .5 * hit.h : 1) * (a > 4 ? .85 : a < .6 ? .7 : 1) * (hit.w < .6 ? .7 : 1) * ({ 6: .95, 8: .8, 10: .65 }[n] || 1); all.push(hit); }
      }
    }
  }
  if (!all.length) return null; const m = Math.max(...all.map(x => x.score));
  // ulken taqtasha — az kesiw: sál ǵana az jawsa da sol jaqsı
  return all.filter(x => x.score >= m * (want ? 1 : .88)).sort((a, b) => (b.n && a.n ? a.n - b.n : b.n - a.n) || b.score - a.score)[0];
}

const LINE = { gold: '#c79c5c', silver: '#cfd1d3', black: '#1b1b1c' };
// pannonıń súwreti: eni span list, biyikligi 3 m (poldan)
export function paint(d, imgs, cat, prof, k, span = Math.ceil(d.w / 1.22 - .0041), H = TOP) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = 1.22 * span; c.width = Math.round(W * k); c.height = Math.round(H * k); g.scale(c.width / W, c.height / H); g.imageSmoothingQuality = 'high'; g.fillStyle = '#e9e4da'; g.fillRect(0, 0, W, H);
  const R = rnd(3);
  for (const q of d.put) {
    const y = H - q.y - q.h, p = cat.get(q.t.id), im = imgs.get(q.t.id); g.save(); g.beginPath(); g.rect(q.x, y, q.w, q.h); g.clip();
    if (p.type === 'slat') for (let i = 0; i < 4; i++) { const e = q.w / 4, l = g.createLinearGradient(q.x + i * e, 0, q.x + (i + 1) * e, 0); l.addColorStop(0, p.c); l.addColorStop(.64, p.c); l.addColorStop(.68, '#2a1c12'); l.addColorStop(1, '#2a1c12'); g.fillStyle = l; g.fillRect(q.x + i * e, y, e + .001, q.h); }
    else if (im) { const u = im.width / 1220, v = im.height / 3000, sy = Math.max(0, 3000 - q.t.y % 3000 - q.t.h); g.translate(q.x + q.w / 2, y + q.h / 2); if (q.turn) g.rotate(Math.PI / 2); g.drawImage(im, q.t.x * u, sy * v, q.t.w * u, q.t.h * v, -q.w / 2, -q.h / 2, q.w, q.h); const s = (R() - .5) * .07 + (q.turn ? .05 : 0); g.fillStyle = s > 0 ? `rgba(255,255,255,${s})` : `rgba(0,0,0,${-s * 1.5})`; g.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); }
    g.restore();
  }
  g.lineWidth = Math.max(.005, 1 / k); g.strokeStyle = LINE[prof] || 'rgba(0,0,0,.45)'; for (const q of d.put) if (cat.get(q.t.id).type !== 'slat') g.strokeRect(q.x, H - q.y - q.h, q.w, q.h);
  if (d.b && d.n) { const y = H - Math.min(...d.rails.map(q => q.y)); g.beginPath(); g.moveTo(0, y); g.lineTo(d.w, y); g.stroke(); }
  return c;
}
