/* TAYHU 3D — paneldi kesiw quralları: tómendegi sızılma (svg) hám 360° foto ústinde birdey isleydi. Maǵlıwmat hám esap — cut.js */
import { label } from './lay.js';
import { MAX, clip, fit, sheets, at, split, frame, drop, move, side, count, leaf, seen, r2 } from './cut.js';
const NAME = ['алды', 'оң жақ', 'артқы', 'сол жақ'], ru = v => String(r2(v)).replace('.', ',');
export const TOOLS = [['', 'Таңлаў'], ['v', 'Тик'], ['h', 'Жатық'], ['d', 'Қыя'], ['r', 'Рамка']];
const HELP = { '': 'Бөлекти басып таңлаң, сызықты сүйреп жылжытың.', v: 'Кесетуғын жерди басып, сызықты қойың да, қолыңызды жибериң.', h: 'Кесетуғын жерди басып, сызықты қойың да, қолыңызды жибериң.', d: 'Сызықты бир шетинен екинши шетине қарай сүйреп сызың.', r: 'Кесип алатуғын жерди мүйешинен мүйешине сүйреп көрсетиң.' };
export const help = t => HELP[t];

// c: {a — diywallar, dims, sel, commit(), toast, holes(k)}
export class Cutter {
  constructor(c) { this.c = c; this.p0 = null; }
  get fit() { return fit(this.c.a(), ...this.c.dims()); }
  wall(k) { const f = this.fit[k]; return { f, w: this.c.a()[k] }; }
  // jaqın sızıq, esik-ayna sheti yamasa bólektiń ortasına jabısadı, bolmasa 5 sm qádem
  snap(k, f, z, v, o) {
    const n = [...f.cuts.filter(q => q.n.a === o).map(q => q.p), ...this.c.holes(k).flatMap(h => o ? [h.y, h.y + h.h] : [h.x, h.x + h.w]), o ? (z.z0 + z.z1) / 2 : (z.x0 + z.x1) / 2].filter(q => Math.abs(q - v) < .035).sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0];
    return n ?? Math.round(v * 20) / 20;
  }
  // tool — qural, a — basılǵan noqat, b — házirgi: {k, z, lines, text, cut()}
  plan(tool, k, a, b) {
    const { f, w } = this.wall(k), z = at(f, ...(tool === 'v' || tool === 'h' ? b : a)); if (!z) return null;
    const line = (n, p) => { const q = clip(z.P, Math.cos(n), Math.sin(n), p, -1).filter(v => Math.abs(v[0] * Math.cos(n) + v[1] * Math.sin(n) - p) < 1e-5); return q.length > 1 ? [q[0], q[q.length - 1]] : null; };
    if (tool === 'v' || tool === 'h') {
      const o = tool === 'v' ? 0 : 90, p = this.snap(k, f, z, b[o ? 1 : 0], o), l = line(o * Math.PI / 180, p); if (!l) return null;
      const lo = o ? z.z0 : z.x0, hi = o ? z.z1 : z.x1; return { k, z, lines: [l], text: `${ru(p - lo)} | ${ru(hi - p)} м`, at: b, cut: () => split(w, z, o, p) };
    }
    if (tool === 'd') {
      const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y); if (d < .1) return null;
      let g = Math.atan2(y, x) * 180 / Math.PI; const m = Math.round(g / 45) * 45; g = Math.abs(g - m) < 4 ? m : Math.round(g); const n = (g + 90) * Math.PI / 180, p = a[0] * Math.cos(n) + a[1] * Math.sin(n), l = line(n, p); if (!l) return null;
      const t = ((g % 180) + 180) % 180; return { k, z, lines: [l], text: `${t > 90 ? 180 - t : t}°`, at: b, cut: () => split(w, z, g + 90, p) };
    }
    const c = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), s = (q, o) => this.snap(k, f, z, q, o), X = [c(s(a[0], 0), z.x0, z.x1), c(s(b[0], 0), z.x0, z.x1)].sort((q, e) => q - e), Z = [c(s(a[1], 90), z.z0, z.z1), c(s(b[1], 90), z.z0, z.z1)].sort((q, e) => q - e);
    // bólek shetine az qalsa, sheti menen birge
    const e = .07, r = { x0: X[0] - z.x0 < e ? z.x0 : X[0], x1: z.x1 - X[1] < e ? z.x1 : X[1], z0: Z[0] - z.z0 < e ? z.z0 : Z[0], z1: z.z1 - Z[1] < e ? z.z1 : Z[1] }; if (r.x1 - r.x0 < .1 || r.z1 - r.z0 < .1) return null;
    const q = [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]]; return { k, z, lines: q.map((v, i) => [v, q[(i + 1) % 4]]), text: `${ru(r.x1 - r.x0)} × ${ru(r.z1 - r.z0)} м`, at: b, cut: () => frame(w, ...this.c.dims(), k, z, r) };
  }
  apply(p) {
    const w = this.c.a()[p.k], n = p.cut(), full = count(w.t) + (n ? 0 : 1) > MAX || (!n && count(w.t) + 4 > MAX);
    if (!n) return this.c.toast(full ? `Бир дийўалда ең көби ${MAX} бөлек болады.` : 'Бул жерден кесип болмайды: бөлек жүдә киши.');
    // kesilgen eki bólektiń kishisi tańlanadı: panelin birden almastırıwǵa boladı
    const f = this.fit[p.k]; let t = n; if (n.A) { const s = q => f.z.filter(z => { for (let c = z.up; c; c = c.up) if (c.n === n) return (n.A === z.n) === (q === n.A); return false; }).reduce((v, z) => v + seen(z), 0); t = s(n.A) < s(n.B) - 1e-6 ? n.A : n.B; }
    this.choose(p.k, t); this.c.commit(); return true;
  }
  choose(k, n) { const i = this.fit[k].z.findIndex(z => z.n === n); this.c.pick(k, Math.max(0, i)); }
  cur() { const [k, i] = this.c.sel(), z = this.fit[k]?.z[i]; return z ? { k, z } : null; }
  turn() { const s = this.cur(); if (!s?.z.m) return; const n = s.z.n, slat = this.c.cat.get(n.m)?.type === 'slat'; n.r = (n.r + 1) % (slat ? 2 : 4); n.g = null; this.c.commit(); }
  del() { const s = this.cur(); if (!s) return; this.choose(s.k, drop(this.c.a()[s.k], s.z.n)); this.c.commit(); }
  size(o, v) { const s = this.cur(), c = s && side(s.z, o); if (!c || !(v > 0)) return this.c.commit(); const n = s.z.n; move(this.c.a(), this.c.dims(), s.k, c[0], c[1] > 0 ? (o ? s.z.z0 : s.z.x0) + v : (o ? s.z.z1 : s.z.x1) - v); this.choose(s.k, n); this.c.commit(); }
}

let uid = 0;
// diywal sızılması: hár list óz naǵısı menen
function draw(k, w, H, ctx, on) {
  const y = v => H - v, pts = P => P.map(q => `${q[0].toFixed(4)},${y(q[1]).toFixed(4)}`).join(' '); let defs = '', g = '';
  for (const z of w.z) {
    const p = ctx.cat.get(z.m); if (!p) continue;
    if (p.type === 'slat') {
      const id = 'k' + uid++, o = z.r % 2, [u0, uw] = z.n.g || (o ? [z.z0, z.z1 - z.z0] : [z.x0, z.x1 - z.x0]), n = Math.max(1, Math.floor(uw / .0425 + .5)), s = uw / n; let d = '';
      for (let v = u0 + (Math.floor(((o ? z.z0 : z.x0) - u0) / s)) * s; v < (o ? z.z1 : z.x1); v += s) { const m = v + s * .36; d += o ? `M${z.x0} ${y(m)}H${z.x1}` : `M${m} ${y(z.z0)}V${y(z.z1)}`; }
      defs += `<clipPath id="${id}"><polygon points="${pts(z.P)}"/></clipPath>`; g += `<g clip-path="url(#${id})"><polygon points="${pts(z.P)}" fill="#2a1c12"/><path d="${d}" stroke="${p.c}" stroke-width="${s * .66}"/></g>`; continue;
    }
    for (const s of sheets(z)) {
      const id = 'k' + uid++, m = [s.u[0], -s.u[1], -s.v[0], s.v[1], s.o[0] + 3 * s.v[0], H - s.o[1] - 3 * s.v[1]].map(v => +v.toFixed(4));
      defs += `<clipPath id="${id}"><polygon points="${pts(s.P)}"/></clipPath>`; g += `<g clip-path="url(#${id})"><image href="${p.sw}" width="1.22" height="3" preserveAspectRatio="none" transform="matrix(${m})"/></g>`;
      for (const e of s.seam) g += `<line class="sm" x1="${e[0][0]}" y1="${y(e[0][1])}" x2="${e[1][0]}" y2="${y(e[1][1])}"/>`;
    }
  }
  for (const o of ctx.holes(k)) g += `<rect class="op ${o.t}" x="${o.x}" y="${y(o.y + o.h)}" width="${o.w}" height="${o.h}"/>`;
  w.z.forEach((z, i) => { g += `<polygon class="pc" role="button" tabindex="0" aria-label="${i + 1}-бөлек" aria-pressed="${on && ctx.sel()[1] === i}" data-i="${i}" points="${pts(z.P)}"/>`; });
  const c = on && w.z[ctx.sel()[1]]; if (c) g += `<polygon class="cu" points="${pts(c.P)}"/>`;
  return `<defs>${defs}</defs>${g}<g class="pv"></g>`;
}
// aldın ala kórinis: sızıqlar hám ólshem
const preview = (p, X, s, w = 0) => !p ? '' : p.lines.map(([a, b]) => { const c = X(a), d = X(b); return `<path class="b" d="M${c}L${d}"/><path d="M${c}L${d}"/>`; }).join('') + (() => { let [x, y] = X(p.at); if (w) { const m = Math.min(w / 2, 70 * s); x = Math.min(w - m, Math.max(m, x)); } y = Math.max(44 * s, y); return `<text x="${x}" y="${y - 26 * s}" font-size="${17 * s}" stroke-width="${4 * s}">${p.text}</text>`; })();

export function cutUI(ctx) {
  const { el, cat, cutter } = ctx, f = cutter.fit, a = ctx.a(), H = ctx.dims()[2], keep = document.activeElement?.id, tool = ctx.tool();
  ctx.box.replaceChildren(...f.slice(0, ctx.walls).map((w, k) => {
    const on = ctx.sel()[0] === k, area = w.z.reduce((v, q) => v + (q.m ? seen(q, ctx.holes(k)) : 0), 0), btn = (t, f, o = {}) => el('button', { type: 'button', onclick: f, ...o }, t);
    const opens = (ctx.lay?.open || []).map((o, n) => [o, n]).filter(([o]) => o.k === k);
    const oRow = ctx.lay ? [el('div', { className: 'chips' }, ...opens.map(([o, n]) => btn(label(o), () => { ctx.pickO(n); ctx.look(k); })), btn('+ Терезе', () => ctx.addO('window', k)), btn('+ Есик', () => ctx.addO('door', k)))] : [];
    const card = el('div', { className: 'wall' + (on ? ' on' : '') }, el('div', { className: 'whead' }, btn('', () => { ctx.pick(k, 0); ctx.show(); ctx.look(k); }, { className: 'wname' }), el('em', {}, ru(area) + ' м²')));
    card.querySelector('.wname').append(el('b', {}, `${k + 1}-дийўал`), el('span', {}, `${NAME[k]} · ${ru(w.L)} × ${ru(H)} м`));
    if (!a[k].t) { card.append(btn('Панель қойыў', () => { a[k].t = leaf(ctx.main); ctx.pick(k, 0); ctx.commit(); ctx.look(k); }), ...oRow); return card; }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `0 0 ${w.L} ${H}`); svg.setAttribute('class', 'wsvg' + (on && tool ? ' tool' : '')); svg.style.cssText = `aspect-ratio:${w.L}/${H};width:min(100%,${Math.round(300 * w.L / H)}px)`; svg.innerHTML = draw(k, w, H, ctx, on);
    gesture(svg, k, w, H, ctx, on);
    if (on) card.append(bar(ctx), el('p', { className: 'hint' }, help(tool)));
    card.append(svg);
    if (on) { const c = cutter.cur(); if (c) card.append(piece(c, ctx)); }
    const top = el('input', { id: `zh${k}`, inputMode: 'decimal', placeholder: 'Төбеге шекем', value: a[k].h && a[k].h < H ? ru(a[k].h) : '', onchange: e => { const v = parseFloat(e.target.value.replace(',', '.')); a[k].h = v > 0 && v < H ? Math.max(.3, r2(v)) : 0; ctx.pick(k, 0); ctx.commit(); } });
    if (on) card.append(el('label', { className: 'zh' }, el('span', {}, 'Панель бийиклиги, м'), top)); card.append(...oRow);
    return card;
  }));
  if (keep && /^z/.test(keep)) document.getElementById(keep)?.focus({ preventScroll: true });
}
export function bar(ctx) {
  const { el } = ctx, b = (t, f, o = {}) => el('button', { type: 'button', onclick: f, ...o }, t);
  const r = el('div', { className: 'chips ctools' }, ...TOOLS.map(([id, n]) => { const x = b(n, () => ctx.setTool(id)); x.setAttribute('aria-pressed', ctx.tool() === id); return x; }), b('Кери', ctx.undo, { disabled: !ctx.canUndo() })); return r;
}
// tańlanǵan bólek: paneli, ólshemi, burıw, óshiriw
function piece({ k, z }, ctx) {
  const { el, cat, cutter } = ctx, opt = (v, t) => el('option', { value: v, selected: v === z.m }, t), i = z.i;
  const sel = el('select', { id: 'zm', onchange: e => ctx.put(e.target.value) }, opt('', 'Панельсиз'), el('optgroup', { label: 'Рейка' }, ...ctx.slats.map(p => opt(p.id, 'Рейка, ' + p.name.toLowerCase()))), ...ctx.fam.map((n, t) => el('optgroup', { label: n }, ...ctx.panels.filter(p => p.f === t).map(p => opt(p.id, p.code)))));
  const num = (id, t, o) => { const v = o ? z.z1 - z.z0 : z.x1 - z.x0, can = side(z, o); return el('label', {}, el('span', {}, t), can ? el('input', { id, inputMode: 'decimal', value: ru(v), onchange: e => cutter.size(o, parseFloat(e.target.value.replace(',', '.'))) }) : el('output', {}, ru(v))); };
  return el('div', { className: 'piece' }, el('label', { className: 'wide' }, el('span', {}, `${i + 1}-бөлек, панели`), sel), num('zw', 'Ени, м', 0), num('zt', 'Бийиклиги, м', 90),
    el('button', { type: 'button', disabled: !z.m, onclick: () => cutter.turn() }, 'Нағысты бурыў'), el('button', { type: 'button', className: 'del', onclick: () => cutter.del() }, 'Бөлекти өшириў'));
}
// sızılmada barmaq penen islew
function gesture(svg, k, w, H, ctx, on) {
  const pos = e => { const r = svg.getBoundingClientRect(); return [Math.min(w.L - .001, Math.max(.001, (e.clientX - r.left) / r.width * w.L)), Math.min(H - .001, Math.max(.001, (1 - (e.clientY - r.top) / r.height) * H))]; };
  const pv = svg.querySelector('.pv'), X = q => [q[0], H - q[1]], scale = () => w.L / svg.getBoundingClientRect().width; let a = null, p = null, line = null;
  const near = q => { const d = 13 * scale(); let b = null; for (const c of w.cuts) { const g = c.n.a * Math.PI / 180, v = Math.abs(q[0] * Math.cos(g) + q[1] * Math.sin(g) - c.p); if (v > d || (b && v >= b.v)) continue; const e = clip(c.P, Math.cos(g), Math.sin(g), c.p, -1).filter(t => Math.abs(t[0] * Math.cos(g) + t[1] * Math.sin(g) - c.p) < 1e-5); if (e.length < 2) continue; const u = [-Math.sin(g), Math.cos(g)], s = e.map(t => t[0] * u[0] + t[1] * u[1]), t = q[0] * u[0] + q[1] * u[1]; if (t > Math.min(...s) - d && t < Math.max(...s) + d) b = { v, c, g }; } return b; };
  svg.addEventListener('touchstart', e => { if ((on && ctx.tool()) || line) e.preventDefault(); }, { passive: false });
  svg.onpointerdown = e => {
    const t = ctx.tool(), q = pos(e); line = null; a = q;
    if (on && t) { svg.setPointerCapture(e.pointerId); p = ctx.cutter.plan(t, k, a, q); pv.innerHTML = preview(p, X, scale(), w.L); return; }
    line = on ? near(q) : null; if (line) { svg.setPointerCapture(e.pointerId); line.moved = false; line.n = ctx.cutter.cur()?.z.n; }
  };
  svg.onpointermove = e => {
    if (!a) { if (on && !ctx.tool()) { const c = near(pos(e)); svg.style.cursor = c ? c.c.n.a ? c.c.n.a === 90 ? 'row-resize' : 'move' : 'col-resize' : ''; } return; } const q = pos(e);
    if (line) { if (!line.moved && Math.hypot(q[0] - a[0], q[1] - a[1]) < 5 * scale()) return; if (!line.moved) ctx.mark(); line.moved = true;
      const v = q[0] * Math.cos(line.g) + q[1] * Math.sin(line.g); if (move(ctx.a(), ctx.dims(), k, line.c, line.c.n.a % 90 ? v : Math.round(v * 50) / 50)) { const f = ctx.cutter.fit[k]; svg.innerHTML = draw(k, f, H, ctx, true); const c = f.cuts.find(c => c.n === line.c.n), o = line.c.n.a; svg.lastElementChild.innerHTML = o % 90 ? '' : preview({ lines: [], at: q, text: `${ru(c.p)} м` }, X, scale(), w.L); ctx.live(); } return; }
    if (on && ctx.tool()) { p = ctx.cutter.plan(ctx.tool(), k, a, q); pv.innerHTML = preview(p, X, scale(), w.L); }
  };
  svg.onpointerup = e => {
    const q = pos(e), s = a, l = line; a = null; line = null; if (!s) return; if (l?.moved) { ctx.cutter.choose(k, l.n); return ctx.commit(true); }
    if (on && ctx.tool()) { pv.innerHTML = ''; if (p) { const r = p; p = null; ctx.cutter.apply(r); } return; }
    if (Math.hypot(q[0] - s[0], q[1] - s[1]) < 9 * scale()) { const z = at(w, ...q); ctx.pick(k, z ? z.i : 0); ctx.show(); ctx.look(k); }
  };
  svg.onpointercancel = () => { if (line?.moved) ctx.commit(true); a = p = line = null; pv.innerHTML = ''; };
  svg.onkeydown = e => { if (e.key !== 'Enter' && e.key !== ' ') return; const i = e.target.dataset?.i; if (i === undefined) return; e.preventDefault(); ctx.pick(k, +i); ctx.show(); };
}

// 360° fotoda kesiw: O — Pano
export function photoTool(O, ctx) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'pcut'); O.host.append(svg); let a = null, p = null, k = 0;
  const X = q => { const r = O.outline(k, [q]); return r[0] || [-99, -99]; }, wall = (x, y) => { const h = O.rs && O.ready ? O.wall(x, y) : null; return h && { k: h.k, q: [h.x, h.z] }; };
  // jup noqat boyınsha emes, diywal tegisligi boyınsha: barmaq diywaldan shıqsa, sońǵı ornı qaladı
  const show = () => {
    svg.setAttribute('viewBox', `0 0 ${O.cv.clientWidth} ${O.cv.clientHeight}`); const c = ctx.cutter.cur(); let g = '';
    if (c && !p && O.rs?.s) g += `<polygon class="cu" points="${O.outline(c.k, c.z.P.map(q => [q[0], Math.min(q[1], O.rs.s.h - .18)])).map(q => q.map(v => v.toFixed(1))).join(' ')}"/>`;
    svg.innerHTML = g + `<g class="pv">${preview(p, X, 1, O.cv.clientWidth)}</g>`;
  };
  const go = (x, y) => { const h = wall(x, y); if (h && h.k === k) p = ctx.cutter.plan(ctx.tool(), k, a, h.q); show(); };
  return {
    show, clear() { svg.innerHTML = ''; }, svg,
    down(x, y) { if (!ctx.tool()) return false; const h = wall(x, y); if (!h) return true; k = h.k; if (!ctx.a()[k].t) { ctx.toast('Бул дийўалда панель жоқ. Төменде «Панель қойыў» ды басың.'); a = null; return true; } a = h.q; go(x, y); return true; },
    move(x, y) { if (a) go(x, y); },
    up() { const q = p; a = p = null; if (q) ctx.cutter.apply(q); show(); },
    stop() { a = p = null; show(); },
    tap(x, y) { const h = wall(x, y); if (!h) return; const z = at(ctx.cutter.fit[h.k], ...h.q); if (z) { ctx.pick(h.k, z.i); ctx.show(); show(); } }
  };
}
