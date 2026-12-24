/* TAYHU 3D — bólmediń jaylasıwı: mebel, esik, ayna. Metr; x — ortadan ońǵa, y — aldıńǵı diywaldan artqa.
   Saqlanıwı (sm): «488.540|sofa.x.y.r.w.d.h~…|d.diywal.sol.pol.eni.biyikligi.perde~w.…». Bos qatar — fotodaǵı tayar jaylasıw.
   Diywallar: 0 aldı, 1 oń, 2 artqı, 3 sol; ornı ishten qaraǵanda shep jaqtan ólshenedi. */
import { SIZE } from './mebel.js';
export const KIND = {
  sofa: 'Диван', arm: 'Кресло', lounge: 'Кресло, ағаш', chair: 'Отырғыш', ctable: 'Журнал столы', ctable2: 'Журнал столы, қара', bed: 'Кроват', night: 'Тумба, лампа', tv: 'ТВ, тумба', console: 'Комод', dining: 'Асхана столы',
  desk: 'Жумыс столы', shelf: 'Китап шкафы', wardrobe: 'Кийим шкафы', side: 'Кишкене стол', plant: 'Гүл, үлкен', plant2: 'Гүл, кишкене', flamp: 'Торшер', pend: 'Аспа лампа', rug: 'Гилем', art: 'Сүўрет'
};
const SEAT = new Set(['sofa', 'arm', 'lounge', 'chair']), SNAP = new Set(['tv', 'console', 'shelf', 'wardrobe', 'bed', 'night', 'art', 'sofa']), CEIL = .18, MAXI = 24, MAXO = 8;
export const OPEN = { door: { n: 'Есик', w: .9, h: 2.1, y: 0 }, window: { n: 'Терезе', w: 1.5, h: 1.4, y: .9 } };
const cl = (v, a, b) => Math.min(Math.max(b, a), Math.max(a, v)), r2 = v => Math.round(v * 100) / 100, cm = v => Math.round(v * 100);
export const base = k => ({ w: SIZE[k].w, d: SIZE[k].d, h: SIZE[k].h });
const len = (k, W, D) => k % 2 ? D : W;
// artı qaysı diywalǵa qaraydı
const BACK = [0, 270, 180, 90], FLIP = { sofa: 180 }, turnOf = (k, w) => (BACK[w] + (FLIP[k] || 0)) % 360, wallOf = i => BACK.indexOf((i.r + (FLIP[i.k] || 0)) % 360);
export const DEEP = { d: .125, all: false };   // aldıńǵı diywaldaǵı kólemli dizayn ushın bos orın; all — tórt diywalda da (panno barlıq diywalda)
export const half = i => { const a = i.r * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return [(i.w * c + i.d * s) / 2, (i.w * s + i.d * c) / 2]; };

export function parse(str) {
  const [d, a, o] = String(str || '').split('|'); if (o === undefined) return null;
  const n = s => s.split('.').map(Number), [W, D] = n(d); if (!(W > 0 && D > 0)) return null;
  const L = { w: W / 100, d: D / 100, items: [], open: [] };
  for (const s of a.split('~').slice(0, MAXI)) { const [k, ...q] = s.split('.'), v = q.map(Number); if (!Object.hasOwn(KIND, k) || v.length < 6 || v.some(x => !Number.isFinite(x))) continue; L.items.push({ k, x: v[0] / 100, y: v[1] / 100, r: ((v[2] % 360) + 360) % 360, w: v[3] / 100, d: v[4] / 100, h: v[5] / 100, ...(k === 'art' ? { e: (v[6] ?? 118) / 100 } : {}) }); }
  for (const s of o.split('~').slice(0, MAXO)) { const [t, ...q] = s.split('.'), v = q.map(Number); if (!'dw'.includes(t) || !t || v.length < 5 || v.some(x => !Number.isFinite(x)) || !(v[0] in [0, 1, 2, 3])) continue; L.open.push({ t: t === 'd' ? 'door' : 'window', k: v[0], x: v[1] / 100, y: v[2] / 100, w: v[3] / 100, h: v[4] / 100, c: v[5] ? 1 : 0 }); }
  return L;
}
export const format = L => [`${cm(L.w)}.${cm(L.d)}`, L.items.map(i => [i.k, cm(i.x), cm(i.y), Math.round(i.r), cm(i.w), cm(i.d), cm(i.h), ...(i.k === 'art' ? [cm(i.e)] : [])].join('.')).join('~'), L.open.map(o => [o.t === 'door' ? 'd' : 'w', o.k, cm(o.x), cm(o.y), cm(o.w), cm(o.h), o.c].join('.')).join('~')].join('|');

// zat bólmeden shıqpasın; portal tusında aldıńǵı diywal 12 sm shıǵıp turadı
export function clampItem(i, W, D, H, mid = 0) {
  const b = base(i.k); i.w = cl(i.w, Math.max(.05, b.w * .4), Math.min(b.w * 2.5, i.r % 180 === 90 ? D - .04 : W - .04)); i.d = cl(i.d, i.k === 'art' ? b.d : b.d * .4, i.k === 'art' ? b.d : Math.min(b.d * 2.5, (i.r % 180 === 90 ? W : D) - .04)); i.h = cl(i.h, b.h * .4, Math.min(b.h * 2.5, H - CEIL - .02));
  let [hx, hy] = half(i); const f = Math.min(1, (W - .02) / (2 * hx), (D - .02) / (2 * hy)); if (f < 1) { i.w *= f; i.d *= f; hx *= f; hy *= f; }
  const a = DEEP.all ? Math.max(0, Math.min(DEEP.d, W / 2 - hx - .005, (D - 2 * hy - .015) / 2)) : 0;
  i.x = cl(i.x, -W / 2 + hx + .005 + a, W / 2 - hx - .005 - a); if (W < 2 * hx + .01) i.x = 0;
  i.y = cl(i.y, hy + (mid && Math.abs(i.x) < mid / 2 + hx ? DEEP.d : .01 + a), D - hy - .005 - a);
  if (i.k === 'art') { stick(i, W, D, mid); const [ax, ay] = half(i); i.x = cl(i.x, ax - W / 2, W / 2 - ax); i.y = cl(i.y, ay, D - ay); i.e = cl(i.e ?? 1.18, .02, H - CEIL - i.h - .02); }
  return i;
}
// artın eń jaqın diywalǵa jabıstırıw
export function stick(i, W, D, mid = 0, near = 99) {
  const [hx, hy] = half(i), a = DEEP.all ? DEEP.d : 0, m = mid && Math.abs(i.x) < mid / 2 + hx ? DEEP.d : .01 + a, q = [i.y - hy - m, W / 2 - i.x - hx - a, D - i.y - hy - a, W / 2 + i.x - hx - a], c = wallOf(i), lo = Math.min(...q), k = c >= 0 && q[c] <= lo + .03 ? c : q.indexOf(lo); if (q[k] > near) return false;
  i.r = turnOf(i.k, k); const t = i.d / 2 + .005; if (k === 0) i.y = t + m - .005; if (k === 1) i.x = W / 2 - t - a; if (k === 2) i.y = D - t - a; if (k === 3) i.x = -W / 2 + t + a; return true;
}
export const snaps = i => SNAP.has(i.k);
export function clampOpen(o, W, D, H) {
  const L = len(o.k, W, D), top = H - CEIL - .03; o.w = cl(o.w, .4, L - .1); o.h = cl(o.h, .3, o.t === 'door' ? top - .08 : top); o.x = cl(o.x, .05, L - o.w - .05); o.y = o.t === 'door' ? 0 : cl(o.y, .02, top - o.h); return o;
}
// jaylasıwdı házirgi ólshemge keltiriw: diywal janındaǵı zat óz diywalı menen birge jıljıydı
export function fit(L, W, D, H, mid = 0) {
  const ex = (W - L.w) / 2, ey = D - L.d;
  return { w: W, d: D, items: L.items.map(s => { const i = { ...s }, [hx, hy] = half(i); if (Math.abs(i.x) + hx > L.w / 2 - .7) i.x += Math.sign(i.x) * ex; if (L.d - i.y - hy < 1) i.y += ey; return clampItem(i, W, D, H, mid); }),
    open: L.open.map(s => { const o = { ...s }, a = len(o.k, L.w, L.d) - o.w, b = len(o.k, W, D) - o.w; if (a > .1) o.x = o.x / a * Math.max(0, b); return clampOpen(o, W, D, H); }) };
}
const it = (k, x, y, r = 0, o = {}) => ({ k, x, y, r, ...base(k), ...(k === 'art' ? { e: 1.18 } : {}), ...o });
const SETS = {
  divan: () => [it('rug', -.05, 1.9), it('sofa', 0, .62, 180), it('ctable', -.1, 2.07), it('arm', 1.65, 2.12, 62), it('plant', 1.98, .6), it('flamp', -1.68, .5), it('tv', -.35, 5.15, 180)],
  yatoq: () => [it('rug', 0, 2.05), it('bed', 0, 1.25), it('night', -1.42, .33), it('night', 1.42, .33), it('plant', 2, .7), it('wardrobe', -1.35, 5.1, 180), it('wardrobe', -.05, 5.1, 180)],
  tv: () => [it('rug', -.1, 2.47), it('tv', 0, .3), it('ctable2', -.1, 2.32), it('arm', 1.55, 2.47, 40), it('plant', 2, .62), it('sofa', -.2, 4.85), it('art', -.75, 5.38, 180, { w: .75, h: .95, e: 1.15 }), it('art', .35, 5.38, 180, { w: .75, h: .95, e: 1.15 })],
  as: () => [it('rug', 0, 1.9), it('dining', 0, 1.9), it('pend', -.35, 1.9), it('pend', .35, 1.9), it('plant', 1.95, .6), it('plant2', -1.95, .52), it('console', -.3, 5.1, 180), it('art', -.3, 5.38, 180, { w: 1.35, h: .9, e: 1.2 })],
  ofis: () => [it('rug', 0, 1.77), it('desk', 0, .9, 180), it('arm', -.95, 2.75, 335), it('plant', 1.95, .6), it('side', -1.85, .45), it('shelf', -.35, 5.2, 180)]
};
export function defaults(scene, W, D, H, mid = 0) {
  let a = [...SETS[scene](), it('art', 2.42, 2.3, 270)];
  if (W < 4.1) a = a.filter(i => !['flamp', 'side', 'plant2'].includes(i.k) && !(i.k === 'plant' && W < 3.7) && !(i.k === 'arm' && W < 3.9));
  if (W < 3.7) { let n = 0; a = a.filter(i => i.k !== 'night' || (W > 3.1 || n++ < 1)).map(i => i.k === 'bed' && W < 3 ? { ...i, w: 1.5 } : ['sofa', 'rug', 'tv'].includes(i.k) ? { ...i, w: Math.min(i.w, W - .7) } : i); }
  if (D < 4.4) a = a.filter(i => i.y < 4 || i.k === 'art');
  return fit({ w: 4.88, d: 5.4, items: a, open: [{ t: 'window', k: 3, x: 1.4, y: .12, w: 2.75, h: 2.5, c: 1 }, { t: 'door', k: 1, x: 3.85, y: 0, w: .9, h: 2.1, c: 0 }] }, W, D, H, mid);
}
export const MAX = { items: MAXI, open: MAXO };
// bos orın tabıw: basqa zatlar menen eń az qabatlasatuǵın jer
export function place(L, k, H, mid = 0) {
  const i = it(k, 0, L.d / 2, 0), skip = q => q.k === 'rug' || q.k === 'art' || q.k === 'pend'; let best = null;
  if (['rug', 'pend'].includes(k)) return clampItem(i, L.w, L.d, H, mid);
  for (const w of snaps(i) ? [0, 1, 2, 3] : [0]) for (let y = 0; y <= 10; y++) for (let x = 0; x <= 10; x++) {
    const c = { ...i, r: snaps(i) ? turnOf(k, w) : 0, x: (x / 10 - .5) * L.w, y: y / 10 * L.d }; if (snaps(i) && (w % 2 ? x !== (w === 1 ? 10 : 0) : y !== (w ? 10 : 0))) continue;
    clampItem(c, L.w, L.d, H, mid); const [hx, hy] = half(c); let s = Math.hypot(c.x, c.y - L.d * .5) * .02;
    for (const q of L.items) { if (k === 'art' ? q.k !== 'art' && q.h < 1.2 : skip(q)) continue; const [qx, qy] = half(q); s += Math.max(0, hx + qx - Math.abs(c.x - q.x)) * Math.max(0, hy + qy - Math.abs(c.y - q.y)); }
    if (snaps(c)) for (const o of L.open) { if (o.k !== w) continue; const t = along(w, c.x, c.y, L.w, L.d), q = w % 2 ? hy : hx; s += Math.max(0, Math.min(t + q, o.x + o.w) - Math.max(t - q, o.x)); }
    if (!best || s < best.s) best = { s, c };
  }
  return best.c;
}
export const along = (k, x, y, W, D) => [x + W / 2, y, W / 2 - x, D - y][k];
// diywaldaǵı t → bólme (x, y)
export const onWall = (k, t, W, D) => [[t - W / 2, 0], [W / 2, t], [W / 2 - t, D], [-W / 2, D - t]][k];
export function placeOpen(L, t, H, k) {
  const q = OPEN[t]; let best = null;
  for (const w of k === undefined ? [1, 2, 3, 0] : [k]) { const n = len(w, L.w, L.d); for (let x = .1; x < n - q.w - .05; x += .1) { const o = { t, k: w, x, y: q.y, w: q.w, h: q.h, c: 0 }, hit = L.open.filter(p => p.k === w).reduce((s, p) => s + Math.max(0, Math.min(x + q.w, p.x + p.w) - Math.max(x, p.x) + .1), 0) + (w === 0 ? .01 : 0) + Math.abs(x + q.w / 2 - n / 2) * .001; if (!best || hit < best.s) best = { s: hit, o }; } }
  return clampOpen(best ? best.o : { t, k: k ?? 1, x: .1, y: q.y, w: q.w, h: q.h, c: 0 }, L.w, L.d, H);
}
// diywal bólegi (x0…x1, biyikligi h) ishindegi esik-aynanıń maydanı
export const holes = (L, k, x0, x1, h) => L ? L.open.filter(o => o.k === k).reduce((s, o) => s + Math.max(0, Math.min(x1, o.x + o.w) - Math.max(x0, o.x)) * Math.max(0, Math.min(h, o.y + o.h) - o.y), 0) : 0;

/* ---------- jaylasıw paneli: joqarıdan kórinis, tańlanǵan zattıń ólshemleri, qosıw ---------- */
const NS = 'http://www.w3.org/2000/svg', svg = (t, a = {}, ...kids) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); e.append(...kids); return e; };
const ru = v => String(r2(v)).replace('.', ',');
export const label = (o, W, D) => `${OPEN[o.t].n} · ${ru(o.w)} × ${ru(o.h)} м`;
// ctx: {el, box, get()→L (nusqa), set(L, quiet), H, mid, pick(sel), sel: ['i'|'o', nomer]|null, toast, reset, custom}
export function layUI(ctx) {
  const { el, sel, H, mid } = ctx, L = ctx.get(), keep = document.activeElement?.id, W = L.w, D = L.d, w0 = .32;
  const plan = svg('svg', { viewBox: `${-W / 2 - w0} ${-w0} ${W + 2 * w0} ${D + 2 * w0}`, class: 'plan', role: 'img', 'aria-label': 'Бөлме жоқарыдан' });
  plan.style.aspectRatio = `${W + 2 * w0} / ${D + 2 * w0}`;
  plan.append(svg('rect', { x: -W / 2 - .06, y: -.06, width: W + .12, height: D + .12, class: 'pw' }), svg('rect', { x: -W / 2, y: 0, width: W, height: D, class: 'pf' }));
  [[0, -.13], [W / 2 + .19, D / 2], [0, D + .27], [-W / 2 - .19, D / 2]].forEach(([x, y], i) => plan.append(svg('text', { x, y, class: 'pn' }, String(i + 1))));
  const toM = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(plan.getScreenCTM().inverse()); return [p.x, p.y]; };
  const drag = (g, kind, n, obj, paint) => {
    let s = null, moved = false, at = null;
    g.onpointerdown = e => { e.preventDefault(); g.setPointerCapture(e.pointerId); const p = toM(e); s = kind === 'i' ? [obj.x - p[0], obj.y - p[1]] : along(obj.k, ...p, W, D) - obj.x; moved = false; at = [e.clientX, e.clientY]; };
    g.onpointermove = e => { if (s === null) return; const p = toM(e); if (!moved && Math.hypot(e.clientX - at[0], e.clientY - at[1]) < 4) return; moved = true;
      if (kind === 'i') move(obj, p[0] + s[0], p[1] + s[1], W, D, H, mid); else moveOpen(obj, p[0], p[1], s, W, D, H);
      paint(); ctx.set(L, true); };
    g.onpointerup = g.onpointercancel = () => { if (s === null) return; s = null; ctx.pick([kind, n]); if (moved) ctx.set(L); };
    g.onclick = e => e.preventDefault();
  };
  const order = L.items.map((i, n) => [i, n]).sort((a, b) => (b[0].k === 'rug') - (a[0].k === 'rug') || (a[0].k === 'pend') - (b[0].k === 'pend') || b[0].w * b[0].d - a[0].w * a[0].d);
  for (const [i, n] of order) {
    const g = svg('g', { class: 'pi' + (i.k === 'rug' ? ' rug' : '') + (sel?.[0] === 'i' && sel[1] === n ? ' on' : '') }), r = svg('rect', { rx: .05 }), b = svg('path', { class: 'pb' }), t = svg('text', {}, KIND[i.k].split(',')[0]);
    const paint = () => { g.setAttribute('transform', `translate(${i.x} ${i.y})`); for (const q of [r, b]) q.setAttribute('transform', `rotate(${-i.r})`); const w = Math.max(i.w, .08), d = Math.max(i.d, .08); for (const [k, v] of [['x', -w / 2], ['y', -d / 2], ['width', w], ['height', d]]) r.setAttribute(k, v); b.setAttribute('d', SEAT.has(i.k) ? `M${-w / 2 + .06} ${d / 2 - .05}H${w / 2 - .06}` : snaps(i) ? `M${-w / 2 + .06} ${-d / 2 + .05}H${w / 2 - .06}` : ''); };
    paint(); g.append(r, b); if (Math.max(...half(i)) > .42 && i.k !== 'rug' && i.k !== 'art') g.append(t); drag(g, 'i', n, i, paint); plan.append(g);
  }
  L.open.forEach((o, n) => {
    const g = svg('g', { class: 'po ' + o.t + (sel?.[0] === 'o' && sel[1] === n ? ' on' : '') }), hit = svg('path', { class: 'hit' }), b = svg('path', {});
    const paint = () => { const [x, y] = onWall(o.k, o.x, W, D), [u, v] = onWall(o.k, o.x + o.w, W, D), d = `M${x} ${y}L${u} ${v}`; hit.setAttribute('d', d); b.setAttribute('d', d); };
    paint(); g.append(hit, b); drag(g, 'o', n, o, paint); plan.append(g);
  });
  const num = (id, name, v, set) => el('label', {}, el('span', {}, name), el('input', { id, inputMode: 'decimal', value: ru(v), onchange: e => { const x = parseFloat(e.target.value.replace(',', '.')); if (Number.isFinite(x)) set(x); ctx.set(L); } }));
  const btn = (n, f, c = '') => el('button', { type: 'button', className: c, onclick: f }, n);
  let form = el('p', { className: 'hint' }, 'Өзгертиў ушын планнан ямаса дизимнен бир затты таңлаң. Планда сүйреп басқа жерге қойсаңыз болады.');
  const s = sel && (sel[0] === 'i' ? L.items : L.open)[sel[1]];
  if (s && sel[0] === 'i') {
    const f = (k, v) => { s[k] = v; clampItem(s, W, D, H, mid); };
    form = el('div', { className: 'lform' }, el('b', {}, KIND[s.k]), el('div', { className: 'three' }, num('lw', 'Ени, м', s.w, v => f('w', v)), s.k === 'art' ? num('le', 'Полдан, м', s.e, v => f('e', v)) : num('ld', 'Тереңлиги, м', s.d, v => f('d', v)), s.k === 'rug' ? '' : num('lh', 'Бийиклиги, м', s.h, v => f('h', v))),
      el('div', { className: 'row' }, ...(s.k === 'art' ? [] : [btn('Бурыў 45°', () => { act(L, sel, 'rot', H, mid); ctx.set(L); })]), btn('Көшириў', () => { const n = act(L, sel, 'copy', H, mid); if (n === null) return ctx.toast(`Ең көби ${MAXI} зат.`); ctx.pick(['i', n]); ctx.set(L); }), btn('Өшириў', () => { act(L, sel, 'del'); ctx.pick(null); ctx.set(L); }, 'del')));
  } else if (s) {
    const f = (k, v) => { s[k] = v; clampOpen(s, W, D, H); }, w = el('select', { id: 'lk', onchange: e => { f('k', +e.target.value); ctx.set(L); } }, ...[0, 1, 2, 3].map(k => el('option', { value: k, selected: k === s.k }, String(k + 1))));
    form = el('div', { className: 'lform' }, el('b', {}, OPEN[s.t].n), el('div', { className: 'three' }, num('lw', 'Ени, м', s.w, v => f('w', v)), num('lh', 'Бийиклиги, м', s.h, v => f('h', v)), el('label', {}, el('span', {}, 'Дийўалы'), w), num('lx', 'Шеп жақтан, м', s.x, v => f('x', v)), s.t === 'window' ? num('ly', 'Полдан, м', s.y, v => f('y', v)) : ''),
      el('div', { className: 'row' }, ...(s.t === 'window' ? [(() => { const b = btn('Перде', () => { s.c = +!s.c; ctx.set(L); }); b.setAttribute('aria-pressed', !!s.c); return b; })()] : []), btn('Өшириў', () => { act(L, sel, 'del'); ctx.pick(null); ctx.set(L); }, 'del')));
  }
  const chip = (kind, n, t) => { const b = btn(t, () => ctx.pick([kind, n])); b.setAttribute('aria-pressed', sel?.[0] === kind && sel[1] === n); return b; };
  const add = el('select', { id: 'ladd', onchange: e => { const k = e.target.value; e.target.value = ''; if (!k) return; if (L.items.length >= MAXI) return ctx.toast(`Ең көби ${MAXI} зат.`); L.items.push(place(L, k, H, mid)); ctx.pick(['i', L.items.length - 1]); ctx.set(L); } }, el('option', { value: '' }, '+ Мебель қосыў'), ...Object.keys(KIND).map(k => el('option', { value: k }, KIND[k])));
  add.setAttribute('aria-label', 'Мебель қосыў');
  const hole = t => { if (L.open.length >= MAXO) return ctx.toast(`Ең көби ${MAXO} есик-терезе.`); L.open.push(placeOpen(L, t, H)); ctx.pick(['o', L.open.length - 1]); ctx.set(L); };
  ctx.box.replaceChildren(plan, form, el('div', { className: 'row' }, btn('+ Есик', () => hole('door')), btn('+ Терезе', () => hole('window')), add),
    el('div', { className: 'chips' }, ...L.open.map((o, n) => chip('o', n, label(o))), ...L.items.map((i, n) => chip('i', n, KIND[i.k]))),
    ...(ctx.custom ? [el('div', { className: 'row' }, btn('Мебельди тазалаў', () => { L.items = []; ctx.pick(null); ctx.set(L); }), btn('Дәслепкиге қайтарыў', ctx.reset))] : []));
  if (keep && /^l[a-z]+$/.test(keep)) document.getElementById(keep)?.focus();
}
// kórinisten hám plannan birdey qozǵaw
export function move(i, x, y, W, D, H, mid) { i.x = x; i.y = y; clampItem(i, W, D, H, mid); if (snaps(i) && i.k !== 'art' && i.r % 90 === 0) stick(i, W, D, mid, .12) && clampItem(i, W, D, H, mid); return i; }
export function moveOpen(o, x, y, off, W, D, H) {
  const q = [Math.abs(y), Math.abs(W / 2 - x), Math.abs(D - y), Math.abs(W / 2 + x)], k = q.indexOf(Math.min(...q)); if (k !== o.k && q[k] + .25 < q[o.k]) o.k = k;
  o.x = along(o.k, x, y, W, D) - Math.min(o.w, Math.max(0, off)); return clampOpen(o, W, D, H);
}
export function act(L, sel, a, H, mid) {
  const l = sel[0] === 'i' ? L.items : L.open, s = l[sel[1]]; if (!s) return null;
  const go = () => sel[0] === 'i' ? clampItem(s, L.w, L.d, H, mid) : clampOpen(s, L.w, L.d, H);
  if (a === 'del') l.splice(sel[1], 1);
  else if (a === 'rot') { s.r = (Math.round(s.r / 45) * 45 + 45) % 360; go(); }
  else if (a === 'big' || a === 'small') { const f = a === 'big' ? 1.1 : 1 / 1.1; if (sel[0] === 'i') { s.w *= f; s.d *= f; s.h *= f; } else { s.x -= s.w * (f - 1) / 2; s.w *= f; s.h *= f; } go(); }
  else if (a === 'copy') { if (l.length >= MAXI) return null; const c = { ...s }, p = place({ ...L, items: l }, s.k, H, mid); c.x = p.x; c.y = p.y; if (snaps(c)) c.r = p.r; l.push(clampItem(c, L.w, L.d, H, mid)); return l.length - 1; }
  return sel[1];
}
