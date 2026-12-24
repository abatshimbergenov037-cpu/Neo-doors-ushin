/* TAYHU 3D — kesiw kartası. Barlıq diywaldıń bólekleri birge listlerge salınadı: bir diywaldan qalǵan bólek basqa diywalda isletiledi.
   Ólshem — millimetr. Bólek tik turadı (naǵısı burılmaydı), kesiw — shetten-shetke tuwrı (pilada kesiletuǵın).
   Taza esap (DOM joq): pieces(), fill(), plan(). Kórinisi: mapUI(). */
export const TOL = 5;   // 5 mm den kishi qaldıq profil astında qaladı
const mm = v => Math.round(v * 1000);

// diywallar: [{ k, name, h, z:[{m, x0, x1, more}], open:[{x,y,w,h}] }] (metr) → bólekler. stock(id) → {w,h} mm
export function pieces(walls, stock) {
  const out = [];
  for (const w of walls) {
    let no = 0; const top = mm(w.h), open = (w.open || []).map(o => ({ x0: mm(o.x), x1: mm(o.x + o.w), y0: mm(o.y), y1: Math.min(top, mm(o.y + o.h)) }));
    for (const q of w.z) {
      const s = q.m && stock(q.m); if (!s) continue; const X1 = mm(q.x1);
      for (let x = mm(q.x0); X1 - x > TOL;) {
        const e = X1 - x - s.w <= TOL ? X1 : x + s.w, cw = Math.min(s.w, e - x);
        // esik-ayna baǵananı tolıq jawsa, bólek onıń astında hám ústinde óz aldına kesiledi
        let runs = [[0, q.h ? mm(q.h) : top]]; const cross = open.filter(o => o.x0 < e && o.x1 > x);
        for (const o of cross) if (o.x0 <= x + TOL && o.x1 >= e - TOL) runs = runs.flatMap(([a, b]) => [[a, Math.min(b, o.y0)], [Math.max(a, o.y1), b]]);
        for (const [a, b] of runs) for (let y = a; b - y > TOL;) {
          const t = b - y - s.h <= TOL ? b : y + s.h, ch = Math.min(s.h, t - y);
          const cut = cross.map(o => ({ x0: Math.max(0, o.x0 - x), x1: Math.min(cw, o.x1 - x), y0: Math.max(0, o.y0 - y), y1: Math.min(ch, o.y1 - y) })).filter(o => o.x1 > o.x0 && o.y1 > o.y0);
          out.push({ id: q.m, wall: w.k, no: ++no, x, y, w: cw, h: ch, cut, net: cw * ch - cut.reduce((v, o) => v + (o.x1 - o.x0) * (o.y1 - o.y0), 0), more: q.more || 0, ...(q.part ? { part: q.part, real: q.real } : {}) }); y = t;
        }
        x = e;
      }
    }
  }
  return out;
}

const SORT = [(a, b) => b.h - a.h || b.w - a.w, (a, b) => b.w - a.w || b.h - a.h, (a, b) => b.w * b.h - a.w * a.h, (a, b) => b.w + b.h - a.w - a.h, (a, b) => Math.max(b.w / 1220, b.h / 3000) - Math.max(a.w / 1220, a.h / 3000)];
const FIT = [(f, p) => f.w * f.h - p.w * p.h, (f, p) => Math.min(f.w - p.w, f.h - p.h), (f, p) => f.w - p.w, (f, p) => f.h - p.h];
function once(list, W, H, k, fit, split) {
  const bins = [], free = [];
  for (const p of list) {
    const w = p.w + k, h = p.h + k; let best = null, bv = Infinity;
    for (const f of free) if (f.w >= w && f.h >= h) { const v = fit(f, { w, h }); if (v < bv) { bv = v; best = f; } }
    if (!best) { best = { b: bins.length, x: 0, y: 0, w: W + k, h: H + k }; bins.push([]); } else free.splice(free.indexOf(best), 1);
    bins[best.b].push({ p, x: best.x, y: best.y });
    // esik-ayna ornınan shıqqan bólek te isletiledi
    for (const o of p.cut) if (o.x1 - o.x0 > 2 * k + TOL && o.y1 - o.y0 > 2 * k + TOL) free.push({ b: best.b, x: best.x + o.x0 + k, y: best.y + o.y0 + k, w: o.x1 - o.x0 - k, h: o.y1 - o.y0 - k });
    const rw = best.w - w, rh = best.h - h, up = split === 0 ? rw < rh : split === 1 ? rw >= rh : split === 2;   // up: ústindegi qaldıq pútin enli
    if (rw > k) free.push({ b: best.b, x: best.x + w, y: best.y, w: rw, h: up ? h : best.h });
    if (rh > k) free.push({ b: best.b, x: best.x, y: best.y + h, w: up ? best.w : w, h: rh });
  }
  bins.forEach((b, i) => { b.free = free.filter(f => f.b === i); });
  return bins;
}
// bóleklerdi eń az listke salıw; k — ara izi
export function fill(list, W, H, k = 0) {
  if (!list.length) return []; const low = Math.ceil(list.reduce((v, p) => v + p.net, 0) / (W * H) - 1e-9); let best = null;
  for (const s of SORT) { const a = [...list].sort(s); for (const f of FIT) for (let c = 0; c < 4; c++) { const b = once(a, W, H, k, f, c); if (!best || b.length < best.length) best = b; if (best.length <= low) return best; } }
  return best;
}
// set: {kerf mm, spare %}. Nátiyje: materiallar boyınsha listler hám jámi
export function plan(walls, stock, set) {
  const by = new Map(), all = pieces(walls, stock); for (const p of all) by.has(p.id) ? by.get(p.id).push(p) : by.set(p.id, [p]);
  const mats = [...by].map(([id, list]) => {
    const s = stock(id), apart = [...new Set(list.map(p => p.wall))].flatMap(k => fill(list.filter(p => p.wall === k), s.w, s.h, set.kerf)); let bins = fill(list, s.w, s.h, set.kerf); if (apart.length < bins.length) bins = apart;
    const first = b => Math.min(...b.map(q => q.p.wall * 1000 + q.p.no)); bins.sort((a, b) => first(a) - first(b));
    const base = bins.length, turn = list.reduce((v, p) => v + p.w * p.h * p.more, 0) / (s.w * s.h), spare = Math.ceil(base * set.spare / 100 + turn - 1e-6), net = list.reduce((v, p) => v + p.net, 0) / 1e6;
    return { id, ...s, list, bins, base, spare, turn: turn > 0, n: base + spare, saved: apart.length - base, net, buy: (base + spare) * s.w * s.h / 1e6 };
  });
  // nomerlew: hár listtiń óz nomeri bar, bir listten shıqqan bólekler — 6A, 6B…; reykalar — Р1, Р2…
  const no = {}; for (const m of mats) { m.pre = stock(m.id).pre || ''; m.from = no[m.pre] || 0; no[m.pre] = m.from + m.base; m.bins.forEach((b, i) => { const s = order(b); s.forEach((q, j) => { q.p.nn = m.from + i + 1; q.p.tag = m.pre + q.p.nn + (s.length > 1 ? abc(j) : ''); q.p.kus = q.p.w < m.w - TOL || q.p.h < m.h * .6; }); }); }
  const sum = f => mats.reduce((v, m) => v + m[f], 0);
  return { all, mats, net: sum('net'), buy: sum('buy') };
}
export const abc = j => String.fromCharCode(65 + j % 26) + (j > 25 ? j / 26 | 0 : '');
const order = b => [...b].sort((a, c) => !a.p.cut.length - !c.p.cut.length || a.y - c.y || a.x - c.x);
// bir qıylı kesiletuǵın listlerdi biriktiriw
export function groups(bins, each) {   // each — kesiletuǵın hár list óz aldına kórsetiledi
  const g = new Map(); bins.forEach((b, i) => { const s = order(b), key = (each && (s.length > 1 || s[0].p.kus || s[0].p.cut.length || b.tiles?.length) ? i + '#' : '') + s.map(q => [q.x, q.y, q.p.w, q.p.h, ...q.p.cut.map(o => [o.x0, o.x1, o.y0, o.y1].join('_'))].join()).join(';') + '|' + (b.tiles || []).map(t => [t.x, t.y, t.w].join()).join(';'); g.has(key) ? g.get(key).push([i + 1, s, b]) : g.set(key, [[i + 1, s, b]]); });
  return [...g.values()].map(a => ({ tiles: a[0][2].tiles || [], nos: a.map(x => x[0]), at: a[0][1], codes: a[0][1].map((_, j) => a.map(x => x[1][j].p)) }));
}
export const runs = a => { const s = [...a].sort((x, y) => x - y), o = []; for (const v of s) { const l = o[o.length - 1]; if (l && l[1] === v - 1) l[1] = v; else o.push([v, v]); } return o.map(([x, y]) => x === y ? `${x}` : `${x}–${y}`).join(', '); };
// «diywal» nomerleri: 0…3 — ózi, 4 — portal; bir diywallı panno: 8 — jayılǵanı, 9/10 — qıya reyka; tórt diywallı panno: 20+k — k-diywaldıń jayılǵanı, 30+2k(+1) — qıya reykası
export const host = w => w < 4 ? w : w >= 30 ? (w - 30) >> 1 : w >= 20 ? w - 20 : 0, lathWall = w => w === 9 || w === 10 || w >= 30;
const wname = w => w === 7 ? 'потолок' : w === 4 ? 'портал' : w === 8 ? 'жайылған' : w === 9 || w === 10 ? (w === 9 ? 'сол' : 'оң') + ' қыя рейка' : w >= 30 ? `${host(w) + 1}\u2011дийўал, ${w % 2 ? 'оң' : 'сол'} қыя рейка` : w >= 20 ? `${host(w) + 1}\u2011дийўал, жайылған` : w + 1 + '\u2011дийўал';
const names = ps => [...new Set(ps.map(p => p.wall))].map(w => `${wname(w)}: ${runs(ps.filter(p => p.wall === w).map(p => p.nn))}`).join('\n');

const mt = v => (v / 1000).toFixed(2).replace('.', ',') + ' м';
// nomer jazılatuǵın orın (bólektiń ishinde, mm): esik-ayna tesiginiń ústine túspeydi
export const seat = p => {
  if (!p.cut?.length) return null; const o = p.cut.reduce((a, b) => (b.x1 - b.x0) * (b.y1 - b.y0) > (a.x1 - a.x0) * (a.y1 - a.y0) ? b : a);
  return [[o.x0 / 2, p.h / 2, o.x0 * 2.2, p.h], [(o.x1 + p.w) / 2, p.h / 2, (p.w - o.x1) * 2.2, p.h], [p.w / 2, (o.y1 + p.h) / 2, p.w, (p.h - o.y1) * 2.6], [p.w / 2, o.y0 / 2, p.w, o.y0 * 2.6]].sort((a, b) => Math.min(b[2], b[3]) - Math.min(a[2], a[3]))[0].slice(0, 2);
};
// nomer astında bólektiń kesiletuǵın ólshemi (mm); tar bólekte tigine jazıladı. a, b — bólektiń diywal sızılmasındaǵı shama menen eni hám biyikligi (px)
export const dims = p => `${Math.round(p.w)}×${Math.round(p.h)}`;
// esik-aynanıń qasındaǵı bólekte jazıwǵa qalǵan bos orınnıń úlesi: [eni, biyikligi]
export const gap = p => { const s = p.cut && seat(p); return s ? [2 * Math.min(s[0], p.w - s[0]) / p.w, 2 * Math.min(s[1], p.h - s[1]) / p.h] : [1, 1]; };
const tagged = (cls, tag, p, L) => { const r = gap(p), a = p.w / L * 340 * r[0], b = p.h / L * 340, s = dims(p), n = s.length * 6.2 + 12, t = tag.length * 7 + 6, m = a >= n && b >= 36 ? 'mm2' : a >= (cls ? n : n + t) && b >= (cls ? 6 : 14) ? 'mm1' : a >= 15 && b * r[1] >= n + t + 8 ? 'thin' : ''; return el('b', { className: `${cls} ${m || (a < 27 ? 'thin' : '')}`.trim() }, tag, ...(m ? [el('small', {}, s)] : [])); };
const sit = (b, p) => { const s = seat(p); if (s) Object.assign(b.style, { position: 'absolute', left: pc(s[0] / p.w), bottom: pc(s[1] / p.h), transform: 'translate(-50%,50%)' }); return b; };
// bólek diywaldıń qay jerinde
export const place = (w, x, y, part) => w === 7 ? `потолок, ${x > TOL ? 'шетинен ' + mt(x) : 'шетинде'}${y > TOL ? ', басынан ' + mt(y) : ''}` : part ? `${host(w) + 1}\u2011дийўал, ${part}${y > TOL ? ', полдан ' + mt(y) : ''}` : `${w === 4 ? 'портал' : w + 1 + '\u2011дийўал'}, ${x > TOL ? 'шептен ' + mt(x) : 'шеп шетинде'}${y > TOL ? ', полдан ' + mt(y) : ''}`;

/* ---------- kórinisi ---------- */
const $ = id => document.getElementById(id);
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
const n0 = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ' '), m2 = v => v.toFixed(2).replace('.', ',') + ' м²', pc = v => v * 100 + '%';
// ctx: {plan()→{walls,plan}, set, save(), price(id), money, cat, title(), toast}
export function mapUI(ctx) {
  const box = (cls, x, y, w, h, W, H) => { const i = el('i', { className: cls }); Object.assign(i.style, { left: pc(x / W), bottom: pc(y / H), width: pc(w / W), height: pc(h / H) }); return i; };
  function sheet(m, g) {
    const p = ctx.cat.get(m.id), b = el('div', { className: 'cmb' }), rail = p.type === 'slat'; b.style.aspectRatio = `${rail ? 2.2 * m.w : m.w} / ${m.h}`;
    g.at.forEach((q, j) => {
      const c = box('cmp1', q.x, q.y, q.p.w, q.p.h, m.w, m.h); if (rail) c.style.background = `linear-gradient(90deg,${p.c} 66%,#2a1c12 66%) 0 0/${pc(40 / q.p.w)} 100%`; else { c.style.backgroundImage = `url("${p.sw}")`; c.style.backgroundSize = `${pc(m.w / q.p.w)} ${pc(m.h / q.p.h)}`; c.style.backgroundPosition = `${m.w > q.p.w ? pc(q.x / (m.w - q.p.w)) : 0} ${m.h > q.p.h ? pc(1 - q.y / (m.h - q.p.h)) : 0}`; }
      for (const o of q.p.cut) c.append(box('cmh', o.x0, o.y0, o.x1 - o.x0, o.y1 - o.y0, q.p.w, q.p.h));
      if (q.p.h < m.h * .1) c.classList.add(j % 2 ? 'low' : 'lowr'); c.append(sit(el('b', { className: q.p.kus && !rail ? 'kus' : '' }, g.nos.length > 1 ? (g.at.length > 1 ? abc(j) : rail ? '' : runs(g.nos.map(n => n + m.from))) : rail && g.at.length > 1 ? abc(j) : q.p.tag), q.p)); if (!c.lastChild.textContent) c.lastChild.remove(); b.append(c);
    });
    for (const t of g.tiles) { const i = box('cmo', t.x, t.y, t.w, t.h, m.w, m.h); i.append(el('b', {}, t.tag)); b.append(i); }
    // bir ólshemli bólekler bir qatarda
    const cap = g.at.map((q, j) => el('span', {}, el('b', {}, g.nos.length > 1 ? (g.at.length > 1 ? abc(j) + ' · ' : '') + names(g.codes[j]) : `${q.p.tag} → ${q.p.kus ? place(q.p.wall, q.p.x, q.p.y, q.p.part) : names([q.p]).split(':')[0]}`), el('small', {}, `${n0(q.p.w)} × ${n0(q.p.h)}${q.p.cut.length ? ' *' : ''}`)));
    return el('figure', { className: 'cms' }, b, el('figcaption', {}, el('strong', {}, `№ ${m.pre}${runs(g.nos.map(n => n + m.from))}${g.nos.length > 1 ? ' · ×' + g.nos.length : ''}`), ...cap, ...(g.tiles.length ? [el('span', { className: 'cmoc' }, el('b', {}, `Дизайнға: ${g.tiles.length}`), el('small', {}, `${n0(g.tiles[0].w)} × ${n0(g.tiles[0].h)}`))] : [])));
  }
  function wall(w, all) {
    const L = w.L * 1000, H = w.H * 1000, d = el('div', { className: 'cmw' }); d.style.aspectRatio = `${L} / ${H}`;
    for (const p of all.filter(p => p.wall === w.k)) { const c = ctx.cat.get(p.id), i = box('cmp1', p.x, p.y, p.w, p.h, L, H); if (c.type === 'slat') i.style.background = `linear-gradient(90deg,${c.c} 66%,#2a1c12 66%) 0 0/${pc(40 / p.w)} 100%`; else { i.style.backgroundImage = `url("${c.sw}")`; i.style.backgroundSize = `${pc(1220 / p.w)} ${pc(3000 / p.h)}`; } const rl = c.type === 'slat'; if (!rl || p.w / L > .05 && p.h / H > .06) { if (p.kus && !rl) i.classList.add('kusb'); if (p.h < H * .1 && !p.y) i.classList.add('floor'); i.append(sit(tagged(p.kus && !rl ? 'kus' : '', p.tag, p, L), p)); } d.append(i); }
    for (const o of ctx.osts?.(w.k) || []) { const i = box('cmp1', o.x * 1000, 0, o.d.w * 1000, o.d.h * 1000, L, H); i.style.backgroundImage = `url("${o.url}")`; i.style.backgroundSize = '100% 100%'; d.append(i); for (const q of o.d.put) { const j = box('cmp1 kusb', (o.x + q.x) * 1000, q.y * 1000, q.w * 1000, q.h * 1000, L, H); j.append(tagged('kus', q.t.tag, { w: q.w * 1000, h: q.h * 1000 }, L)); d.append(j); } }
    for (const o of w.open || []) d.append(box('cmh', o.x * 1000, o.y * 1000, o.w * 1000, o.h * 1000, L, H));
    return el('figure', { className: 'cmwf' }, d, el('figcaption', {}, el('strong', {}, w.name), el('small', {}, `${n0(L)} × ${n0(H)}`)));
  }
  function body() {
    const { walls, plan: r } = ctx.plan(), kind = r.mats.map(m => ({ ...m, rail: ctx.cat.get(m.id).type === 'slat', sum: m.n * ctx.price(m.id) })), out = [];
    if (!kind.length) return [el('p', {}, 'Кесилетуғын панель жоқ. Алдын дийўалға панель қойың.')];
    const row = (t, a) => a.length ? [el('tr', {}, el('td', {}, t), ...['base', 'spare', 'n', 'saved'].map(k => el('td', {}, n0(a.reduce((v, m) => v + m[k], 0)))))] : [];
    const miss = kind.filter(m => !m.sum), money = kind.reduce((v, m) => v + m.sum, 0), li = (a, b, c = '') => el('li', { className: c }, el('span', {}, a), el('b', {}, b));
    out.push(el('div', { className: 'cmt' }, el('table', {}, el('thead', {}, el('tr', {}, ...['Материал', 'Кесиўге', 'Запас', 'Жәми', 'Үнем'].map(x => el('th', {}, x)))), el('tbody', {}, ...row('Рейкалар', kind.filter(m => m.rail)), ...row('Панельлер', kind.filter(m => !m.rail)))),
      el('ul', { className: 'count' }, li('Сатып алыў майданы', m2(r.buy)), li('Таза майдан', m2(r.net)), li('Улыўма қалдық', m2(r.buy - r.net)), ...(r.ost ? [li('Қалдықтан дизайнға кетти', m2(r.ost)), li('Дизайннан соң қалғаны', m2(r.buy - r.net - r.ost))] : []), ...(money ? [li('Панель ҳәм рейка', ctx.money(money) + ' сум', 'all')] : [])),
      ...(miss.length ? [el('p', { className: 'miss' }, 'Баҳасы «Смета» да жазылмаған: ' + miss.map(m => m.name || ctx.name(m.id)).join(', '))] : [])),
    el('p', { className: 'hint' }, '«Үнем» — ҳәр дийўалды бөлек кескенге қарағанда неше дана аз кетеди. Қалдық барлық дийўалға улыўма есапланған.'),
    el('h3', {}, 'Қайсы бөлек қай жерге'), el('div', { className: 'cmws' }, ...walls.map(w => wall(w, r.all))),
    el('p', { className: 'hint' }, 'Номер — листтиң номери, астында кесилетуғын өлшеми (ени×бийиклиги). Бир листтен шыққан бөлеклер: 6A, 6B… Дийўалда да, листте де номери бирдей; қызғыш сары — кусок. Өлшемлер миллиметрде. Сызықланған жер — қалдық. * — есик ямаса терезе орны кесиледи, оннан шыққан бөлек те исленеди.'));
    const kl = [...r.all.filter(p => p.kus && !p.tag.startsWith('Р')).map(p => ({ tag: p.tag, nn: p.nn, w: p.w, h: p.h, wall: p.wall, x: p.x, y: p.y, part: p.part })), ...walls.flatMap(w => (ctx.osts?.(w.k) || []).flatMap(o => o.d.put.map(q => ({ tag: q.t.tag, nn: q.t.nn, w: Math.round(q.w * 1000), h: Math.round(q.h * 1000), wall: w.k, x: (o.x + q.x) * 1000, y: q.y * 1000 }))))].sort((a, b) => a.nn - b.nn || (a.tag < b.tag ? -1 : 1));
    if (kl.length) out.push(el('h3', {}, 'Кусоклар қайда қойылады'), el('p', { className: 'hint' }, 'Бассаңыз, көринисте орны көрсетиледи.'), el('div', { className: 'kusl' }, ...kl.map(p => el('button', { type: 'button', onclick: () => { $('km').close(); ctx.show(p); } }, el('b', { className: 'kus' }, p.tag), el('span', {}, place(p.wall, p.x, p.y, p.part)), el('small', {}, `${n0(p.w)} × ${n0(p.h)}`)))));
    for (const m of kind) out.push(el('section', { className: 'cmm' }, el('div', { className: 'cmtt' }, el('h3', {}, ctx.name(m.id)), el('b', {}, `${m.n} ${m.rail ? 'рейка' : 'лист'}`)), el('p', { className: 'hint' }, `${n0(m.w)} × ${n0(m.h)} мм` + (m.sum ? ` · ${ctx.money(m.sum)} сум` : '') + ` · Кесиўге ${m.base}` + (m.spare ? ` · запас ${m.spare}` + (m.turn ? ' (нағысы жылжытылған ямаса бурылған)' : '') : '') + ` · қалдық ${m2(m.buy - m.net)}`), el('div', { className: 'cmg' + (m.rail ? ' rail' : '') }, ...groups(m.bins, !m.rail).map(g => sheet(m, g)))));
    return out;
  }
  const draw = () => { $('kbody').replaceChildren(...body()); };
  for (const [id, k, a, b] of [['kkerf', 'kerf', 0, 20], ['kspare', 'spare', 0, 50], ['kpan', 'panel', 1000, 4000], ['krail', 'rail', 1000, 4000]]) $(id).onchange = e => { let v = parseFloat(e.target.value.replace(/\s/g, '').replace(',', '.')); if (k === 'panel' || k === 'rail') { if (v < 10) v *= 1000; else if (v < 1000) v *= 10; } ctx.set[k] = Number.isFinite(v) ? Math.min(b, Math.max(a, k === 'spare' ? v : Math.round(v))) : ctx.set[k]; show(); ctx.save(); draw(); };
  const show = () => { $('kkerf').value = ctx.set.kerf; $('kspare').value = String(ctx.set.spare).replace('.', ','); $('kpan').value = n0(ctx.set.panel); $('krail').value = n0(ctx.set.rail); };
  $('kesiw').onclick = () => { $('khead').textContent = ctx.title(); show(); draw(); $('km').showModal(); $('km').scrollTop = 0; };
  $('kclose').onclick = () => $('km').close();
  $('kprint').onclick = async () => { $('paper').replaceChildren(el('h1', {}, 'TAYHU · кесиў картасы'), el('p', {}, new Date().toLocaleDateString('ru-RU') + ' · ' + ctx.title()), ...body()); await Promise.all([...new Set([...$('paper').querySelectorAll('.cmp1')].map(e => /url\("(.+?)"\)/.exec(e.style.backgroundImage)?.[1]).filter(Boolean))].map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); })); print(); };
}
