import { holes, label } from './lay.js';
import { readM, fmtM } from './nagis.js';
/* TAYHU 3D — diywaldı bóleklerge bóliw. Saqlanıwı: diywallar «|», bólekler «~»: «2.4@sl-oak*1.38~b-342*2.44~sl-oak».
   «b-342!0.1,0,45*2.44» — naǵısı jıljıtılǵan hám burılǵan. Sońǵı bólek — qalǵanı; «0» — panelsiz jer; «2.4@» — panel biyikligi (joq bolsa tóbege shekem). */
export const MAXZ = 6, MINZ = .1;
const r2 = v => Math.round(v * 100) / 100, ru = v => String(r2(v)).replace('.', ',');
export function parse(str, cat) {
  const a = String(str || '').split('|').slice(0, 4).map(w => {
    const [, h, body] = /^(?:([\d.]+)@)?(.*)$/.exec(w);
    return { h: +h > 0 ? +h : 0, z: body ? body.split('~').slice(0, MAXZ).map(q => { const [b, v] = q.split('*'), [m, t] = b.split('!'), ok = m !== '0' && cat.get(m); return { m: ok ? m : '', t: ok?.code && t ? fmtM(readM(t)) : '', w: +v > 0 ? +v : 1 }; }) : [] };
  });
  while (a.length < 4) a.push({ h: 0, z: [] });
  return a;
}
export const format = a => a.map(w => (w.h && w.z.length ? w.h + '@' : '') + w.z.map((q, i) => (q.m || '0') + (q.m && q.t ? '!' + q.t : '') + (i < w.z.length - 1 ? '*' + r2(q.w) : '')).join('~')).join('|');
// haqıyqıy ólshemge túsiriw: [{h, z:[{m,x0,x1}]}]
export function fit(a, W, D, H) {
  return a.map((w, k) => { const L = k % 2 ? D : W; let x = 0; return { L, h: Math.min(H, w.h || H), z: w.z.map((q, i) => { const left = w.z.length - 1 - i, v = left ? Math.min(Math.max(MINZ, q.w), L - x - left * MINZ) : L - x, o = { m: q.m, t: q.t, x0: x, x1: x + v }; x += v; return o; }) }; });
}
export const written = z => z.map(q => ru(q.x1 - q.x0)).join(' + ');
// jazılǵan enler boyınsha bóliw: «1,22 + 2,44 + 1,22»; santimetr (122) hám millimetr (1220) de túsiniledi. Qátesi bolsa tekst qaytadı
export function write(w, L, str) {
  let v = (String(str).match(/(?<![\d.,])[.,]\d+|\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(',', '.')); if (!v.length) return 'Бөлеклердиң енин жазың. Мысалы: 1,22 + 2,44 + 1,22';
  const top = Math.max(...v), u = top > 900 ? 1000 : top >= 10 && top > L + .011 ? 100 : 1; v = v.map(x => r2(x / u)); const sum = r2(v.reduce((s, x) => s + x, 0));
  if (v.some(x => x < MINZ)) return `Бөлектиң ени ${ru(MINZ)} метрден кем болмаўы керек.`;
  if (sum > L + .011) return `Жыйындысы ${ru(sum)} м болды, дийўал ${ru(L)} м. ${ru(sum - L)} м артық.`;
  if (L - sum >= MINZ) v.push(r2(L - sum)); else v[v.length - 1] = r2(v[v.length - 1] + L - sum);
  if (v.length > MAXZ) return `Ең көби ${MAXZ} бөлек болады.`;
  const old = w.z, end = old[old.length - 1]; w.z = v.map((x, i) => ({ ...(old[i] || end), w: x })); return '';
}
// k-diywaldı qalǵan úshewine kóshiriw: enleri saqlanadı, artıǵı sońǵı bólekke (eki sheti birdey bolsa — ekewine teń) túsedi
export function spread(a, k, W, D, H) {
  const w = fit(a, W, D, H)[k], v = w.z.map(q => q.x1 - q.x0), n = v.length - 1, even = n > 1 && w.z[0].m === w.z[n].m && Math.abs(v[0] - v[n]) < .02;
  return a.map((o, i) => { if (i === k) return o; const L = i % 2 ? D : W, d = L - w.L, e = d / (even ? 2 : 1), ok = v[n] + e >= Math.min(.3, v[n]) && (!even || v[0] + e >= Math.min(.3, v[0])); return { h: a[k].h, z: a[k].z.map((q, j) => ({ ...q, w: r2(!ok ? v[j] * L / w.L : even && !j ? v[j] + e : v[j]) })) }; });
}
// eki shetine reyka. Eni: basqa diywaldıń shetinde reyka bar bolsa — sonıń eni (`ref`, dizayn birdey shıǵıwı ushın);
// bolmasa bir bólekli diywalda ortası pútin 1,22 m listlerden shıǵatuǵınday (5,4 m → 0,26 + 4 list + 0,26), kóp bólekli diywalda 0,32 m (eki reyka).
// Reykası bar shetke tiymeydi. Qaytaradı: {n, z} — n qosılatuǵın reyka sanı
export function sides(s, w, cat, main, slat, ref = 0) {
  const isR = q => cat.get(q.m)?.type === 'slat', v = w.z.map(q => r2(q.x1 - q.x0)), last = v.length - 1;
  if (!v.length) { const n = Math.floor((w.L - .32) / 1.22), d = ref > 0 ? r2(Math.min(ref, w.L / 4)) : n > 0 ? r2((w.L - n * 1.22) / 2) : r2(Math.min(.32, w.L / 4)); return { n: 2, z: [{ m: slat, w: d }, { m: main, w: r2(w.L - 2 * d) }, { m: slat, w: 1 }] }; }
  const one = last === 0 && !isR(w.z[0]), L = !isR(w.z[0]), R = !isR(w.z[last]), n = L + R; if (!n) return { n: 0 };
  if (one) return { n: 2, z: sides(s, { L: w.L, z: [] }, cat, s.z[0].m, slat, ref).z.map((q, i) => i === 1 ? { ...s.z[0], w: q.w } : q) };
  const dl = L ? Math.min(ref || .32, r2(v[0] / 2)) : 0, dr = R ? Math.min(ref || .32, r2(v[last] / 2)) : 0; if (L && dl < MINZ || R && dr < MINZ) return { n: 0 };
  const z = s.z.map((q, j) => ({ ...q, w: r2(v[j] - (j ? 0 : dl) - (j === last ? dr : 0)) }));
  return { n, z: [...(L ? [{ m: slat, w: dl }] : []), ...z, ...(R ? [{ m: slat, w: dr }] : [])] };
}
// shader ushın sanlar
export function pack(f, cat) {
  const n = new Float32Array(96), c = new Float32Array(72), h = new Float32Array(4), imgs = [];
  f.forEach((w, k) => { h[k] = w.z.length ? w.h : 0; w.z.forEach((q, i) => { const p = cat.get(q.m), j = k * 6 + i; let l = 0, t = 0; if (p?.type === 'slat') { t = 2; const v = [1, 3, 5].map(s => (parseInt(p.c.slice(s, s + 2), 16) / 255) ** 2.2), g = (v[0] + v[1] + v[2]) / 3; v.forEach((x, e) => { c[j * 3 + e] = (g + (x - g) * .72) * .95; }); } else if (p) { const s = p.span || 1, u = e => p.img + (s > 1 ? `#${e}/${s}` : ''); t = p.ost ? 1.25 : s > 1 ? 1.2 : 1; l = imgs.indexOf(u(0)); if (l < 0) { l = imgs.length; for (let e = 0; e < s; e++) imgs.push(u(e)); } } n.set([q.x0, i === w.z.length - 1 ? q.x1 + .004 : q.x1, l, t], j * 4); }); });
  return { n, c, h, imgs };
}

const NAME = ['алды', 'оң жақ', 'артқы', 'сол жақ'];
// ctx: {box, el, cat, panels, slats, fam, get()→a, set(a), dims()→[W,D,H], walls, sel, pick(w,z), look(w), main, slat}
export function cutUI(ctx) {
  const { el, cat } = ctx, a = ctx.get(), f = fit(a, ...ctx.dims()), H = ctx.dims()[2], keep = document.activeElement?.id;
  const opt = (v, t, cur) => el('option', { value: v, selected: v === cur }, t);
  const commit = () => ctx.set(a);
  // Tórt diywal bolsa — joqarıda diywal tańlaw túymeleri, tómende tek tańlanǵan diywaldıń kartochkası:
  // burın 2–4-diywallar 1-diywaldıń uzın diziminiń astında qalıp, kózge túspeytuǵın edi.
  const many = ctx.walls > 1, tabs = many ? [el('div', { className: 'wtabs' }, ...f.slice(0, ctx.walls).map((w, k) => {
    const full = w.z.some(q => q.m), b = el('button', { type: 'button', className: full ? 'has' : '', onclick: () => { ctx.pick(k, 0); ctx.turn(k); } }, el('b', {}, `${k + 1}-дийўал`), el('span', {}, full ? `${w.z.length} бөлек` : 'бос'));
    b.setAttribute('aria-pressed', ctx.sel[0] === k); b.title = `${NAME[k]} · ${ru(w.L)} × ${ru(H)} м`; return b; }))] : [];
  const railW = k => { for (const [j, x] of f.entries()) { if (j === k || j >= ctx.walls || x.z.length < 2) continue; const q = [x.z[0], x.z[x.z.length - 1]].find(q => cat.get(q.m)?.type === 'slat'); if (q) return r2(q.x1 - q.x0); } return 0; };
  ctx.box.replaceChildren(...tabs, ...f.slice(0, ctx.walls).map((w, k) => {
    if (many && ctx.sel[0] !== k) return '';
    const s = a[k], on = ctx.sel[0] === k, last = w.z.length - 1, area = w.z.reduce((v, q) => v + (q.m ? (q.x1 - q.x0) * w.h - holes(ctx.lay, k, q.x0, q.x1, w.h) : 0), 0);
    const opens = (ctx.lay?.open || []).map((o, n) => [o, n]).filter(([o]) => o.k === k), oBtn = (t, f) => el('button', { type: 'button', onclick: f }, t);
    const oRow = ctx.lay ? [el('div', { className: 'chips' }, ...opens.map(([o, n]) => oBtn(label(o), () => { ctx.pickO(n); ctx.look(k); })), oBtn('+ Терезе', () => ctx.addO('window', k)), oBtn('+ Есик', () => ctx.addO('door', k)))] : [];
    const card = el('div', { className: 'wall' + (on ? ' on' : '') }, el('div', { className: 'whead' }, el('button', { type: 'button', className: 'wname', onclick: () => { ctx.pick(k, 0); ctx.look(k); } }, el('b', {}, `${k + 1}-дийўал`), el('span', {}, `${NAME[k]} · ${ru(w.L)} × ${ru(H)} м`)), el('em', {}, ru(area) + ' м²')));
    if (!w.z.length) { const put = el('button', { type: 'button', className: many ? 'go' : '', onclick: () => { s.z = [{ m: ctx.main, w: 1 }]; ctx.pick(k, 0); commit(); ctx.look(k); } }, 'Панель қойыў'); // bos diywalǵa basqa diywaldıń bóleklewin kóshiriw: enleri saqlanadı, uzınlıq parqı `spread` qaǵıydası menen túsedi; keyin bólek ózgertiledi
      const from = many ? f.map((x, j) => j).filter(j => j !== k && j < ctx.walls && f[j].z.some(q => q.m)) : [];
      const copy = from.length ? [el('p', { className: 'hint' }, 'Ямаса таяр дийўалдан көширип, соң өзгертиң:'), el('div', { className: 'chips' }, ...from.map(j => el('button', { type: 'button', onclick: () => { a[k] = spread(a, j, ...ctx.dims())[k]; ctx.pick(k, 0); commit(); ctx.look(k); } }, `${j + 1}-дийўалдан көшириў`)))] : [];
      const both = el('button', { type: 'button', onclick: () => { s.z = sides(s, w, cat, ctx.main, ctx.slat, railW(k)).z; ctx.pick(k, 1); commit(); ctx.look(k); } }, 'Панель + еки шетине рейка');
      card.append(...(many ? [el('p', { className: 'hint' }, 'Бул дийўал ҳәзир бос. «Панель қойыў»ды басып, соң оны бөлеклерге бөлиң.')] : []), put, both, ...copy, ...oRow); return card; }
    const draw = el('div', { className: 'wdraw' }); draw.style.aspectRatio = `${w.L} / ${H}`;
    w.z.forEach((q, i) => {
      const p = cat.get(q.m), d = q.x1 - q.x0, b = el('button', { type: 'button', title: p ? p.code || (p.type === 'ost' ? '' : 'Рейка ') + p.name : 'Панельсиз', onclick: () => { ctx.pick(k, i); ctx.look(k); } });
      b.setAttribute('aria-label', `${i + 1}-бөлек`); b.setAttribute('aria-pressed', on && ctx.sel[1] === i);
      Object.assign(b.style, { left: q.x0 / w.L * 100 + '%', width: d / w.L * 100 + '%', height: (p ? w.h : H) / H * 100 + '%' });
      if (p?.type === 'slat') { b.style.background = `linear-gradient(90deg,${p.c} 62%,#2a1c12 62%)`; b.style.backgroundSize = `${100 / Math.max(1, Math.round(d / .085))}% 100%`; }
      else if (p) { b.style.backgroundImage = `url("${p.sw}")`; b.style.backgroundSize = `${122 / d}% ${Math.max(100, 300 / w.h)}%`; ctx.skin(b, k, i); }
      draw.append(b);
    });
    for (const [o] of opens) { const h = el('i', { className: 'whole ' + o.t }); Object.assign(h.style, { left: o.x / w.L * 100 + '%', width: o.w / w.L * 100 + '%', bottom: o.y / H * 100 + '%', height: o.h / H * 100 + '%' }); draw.append(h); }
    card.append(draw, el('label', { className: 'zh' }, el('span', {}, 'Бөлеклердиң енин жазың, м'), el('input', { id: `zs${k}`, value: written(w.z), autocomplete: 'off', onfocus: e => e.target.select(), onchange: e => ctx.write(k, e.target.value) })), ...w.z.flatMap((q, i) => {
      const id = `z${k}${i}`, sel = el('select', { id: id + 'm', onchange: e => { s.z[i].m = e.target.value; ctx.pick(k, i); commit(); } }, opt('', 'Панельсиз', q.m), ...(cat.get(q.m)?.type === 'ost' ? [opt(q.m, 'Қалдықтан дизайн', q.m)] : []), el('optgroup', { label: 'Рейка' }, ...ctx.slats.map(p => opt(p.id, 'Рейка, ' + p.name.toLowerCase(), q.m))), ...ctx.fam.map((n, t) => el('optgroup', { label: n }, ...ctx.panels.filter(p => p.f === t).map(p => opt(p.id, p.code, q.m)))));
      const wide = i < last ? el('input', { id: id + 'w', inputMode: 'decimal', value: ru(q.x1 - q.x0), onchange: e => { const v = parseFloat(e.target.value.replace(',', '.')); w.z.forEach((o, j) => { s.z[j].w = r2(o.x1 - o.x0); }); if (v > 0) { const free = w.z.slice(i + 1).reduce((t, o, j) => t + (i + 1 + j === last ? MINZ : o.x1 - o.x0), 0); s.z[i].w = Math.max(MINZ, Math.min(v, w.L - q.x0 - free)); } commit(); } }) : el('output', {}, ru(q.x1 - q.x0));
      const del = el('button', { type: 'button', className: 'x', onclick: () => { w.z.forEach((o, j) => { s.z[j].w = r2(o.x1 - o.x0); }); s.z.splice(i, 1); ctx.pick(k, Math.max(0, Math.min(ctx.sel[1], s.z.length - 1))); commit(); } }, '×'); del.setAttribute('aria-label', `${i + 1}-бөлекти алып таслаў`);
      const act = on && ctx.sel[1] === i && ctx.moving, mv = cat.get(q.m)?.code ? [el('button', { type: 'button', className: 'zmv', onclick: () => ctx.move(k, i) }, act ? 'Болды' : 'Нағысты жылжытыў ҳәм айландырыў')] : [];
      if (mv[0]) { mv[0].setAttribute('aria-pressed', act); if (act) mv.push(ctx.tools); }
      return [el('div', { className: 'zrow' + (on && ctx.sel[1] === i ? ' on' : '') }, el('label', {}, el('span', {}, `Бөлек ${i + 1}`), sel), el('label', {}, el('span', {}, i < last ? 'Ени, м' : 'Қалғаны, м'), wide), del), ...mv];
    }));
    const add = el('button', { type: 'button', className: 'split', disabled: w.z.length >= MAXZ, onclick: () => { w.z.forEach((o, j) => { s.z[j].w = r2(o.x1 - o.x0); }); const i = on ? Math.min(ctx.sel[1], last) : last, q = s.z[i], half = r2(q.w / 2); if (half < MINZ * 2) return; s.z.splice(i, 1, { m: q.m, t: q.t, w: half }, { m: cat.get(q.m)?.type === 'slat' ? ctx.main : ctx.slat, w: r2(q.w - half) }); ctx.pick(k, i + 1); commit(); } }, 'Бөлекке бөлиў');
    // eki shetine reyka (bir basıwda); reykası bar shetke tiymeydi, 6 bólekten aspaydı
    const sd = sides(s, w, cat, ctx.main, ctx.slat, railW(k)), rl = sd.n ? [el('button', { type: 'button', className: 'split', disabled: sd.z.length > MAXZ, title: sd.z.length > MAXZ ? `Ең көби ${MAXZ} бөлек болады.` : '', onclick: () => { const left = cat.get(w.z[0].m)?.type !== 'slat'; s.z = sd.z; ctx.pick(k, Math.min((on ? ctx.sel[1] : 0) + left, s.z.length - 1)); commit(); ctx.look(k); } }, sd.n === 2 ? 'Еки шетине рейка қойыў' : cat.get(w.z[0].m)?.type === 'slat' ? 'Оң шетине де рейка қойыў' : 'Шеп шетине де рейка қойыў')] : [];
    if (on && ctx.walls > 1) { const c = el('button', { type: 'button', className: 'zmv', onclick: ctx.same }, ctx.copied ? 'Көшириўди қайтарыў' : 'Қалған 3 дийўалды да усындай қылыў'); card.append(c); }
    // diywaldı bir basıwda bosatıw (eki basqısh: tosınnan basılmawı ushın); basqa diywalda panel bar bolǵanda ǵana
    const wipe = many && f.some((x, j) => j !== k && j < ctx.walls && x.z.some(q => q.m)) ? [el('button', { type: 'button', className: 'wipe', onclick: e => { const b = e.currentTarget; if (!b.on) { b.on = 1; b.textContent = `${k + 1}-дийўалды растан да босатайын ба?`; setTimeout(() => { b.on = 0; b.textContent = 'Бул дийўалды босатыў'; }, 4000); return; } s.z = []; s.h = 0; ctx.pick(k, 0); commit(); } }, 'Бул дийўалды босатыў')] : [];
    card.append(el('label', { className: 'zh' }, el('span', {}, 'Панель бийиклиги, м'), el('input', { id: `zh${k}`, inputMode: 'decimal', placeholder: 'Төбеге шекем', value: s.h && s.h < H ? ru(s.h) : '', onchange: e => { const v = parseFloat(e.target.value.replace(',', '.')); s.h = v > 0 && v < H ? Math.max(.3, r2(v)) : 0; commit(); } })), add, ...rl, ...oRow, ...wipe);
    return card;
  }).filter(Boolean));
  if (keep && /^z/.test(keep)) document.getElementById(keep)?.focus();
}
