/* TAYHU 3D — dúkan isi: buyırtpalar, sklad, payda, katalog hám bahalar, tez esap. Hámmesi tek usı brauzerde (localStorage `tayhu3d-kassa`);
   bambuk panellerdiń sanı iBox-tan ózi alınıp turadı (`sync()`: bet ashılǵanda hám ashıq turǵanda; `ibox.js`, tek oqıydı; `stock[id].ib` — skladlar boyınsha sanı, `ib` — qashan hám qaysı skladlardan);
   satıw bahası — smetanıki menen birdey (`rates.price`). Hár ózgeris aldın eń jańa nusqanı oqıydı, sonlıqtan eki aynada ashıq tursa da joǵalmaydı. */
import { rates, keep, num, money } from './work.js';
import { engine, puterCloud, why } from './sync.js';
import * as IB from './ibox.js';
const $ = id => document.getElementById(id), KEY = 'tayhu3d-kassa';
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids.filter(k => k !== null && k !== undefined && k !== false)); return e; };
const bad = m => { throw Object.assign(new Error(m), { say: 1 }); };
const int = s => { const v = String(s ?? '').replace(/[\s\u00a0]/g, ''); return /^\d{1,12}$/.test(v) ? +v : NaN; };
const uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
const sum = v => (v < 0 ? '−' : '') + money(Math.abs(v)) + ' сум', day = t => new Date(t).toLocaleDateString('ru-RU');
const cnt = v => String(+(+v).toFixed(3)).replace('.', ','), stamp = t => day(t) + ' ' + new Date(t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

/* ---------- maǵlıwmat ---------- */
const empty = () => ({ v: 1, no: 0, orders: [], stock: {}, moves: [], cost: {} });
const n0 = v => Number.isFinite(v) && v >= 0, t0 = v => String(v ?? '').slice(0, 200);
// basqa brauzerden kelgen yamasa buzılǵan fayl baǵdarlamanı toqtatpawı kerek
export function clean(x) {
  if (!x || typeof x !== 'object' || !Array.isArray(x.orders)) return null; const d = empty();
  for (const o of x.orders) {
    if (!o || !Array.isArray(o.lines) || !['open', 'sold', 'off'].includes(o.st)) return null;
    const lines = o.lines.filter(l => l && l.id && n0(l.n) && n0(l.price)).map(l => ({ id: t0(l.id), name: t0(l.name), n: l.n, price: l.price, ...(n0(l.cost) ? { cost: l.cost } : {}), ...(l.took ? { took: 1 } : {}) }));
    d.orders.push({ id: t0(o.id) || uid(), no: n0(o.no) ? o.no : 0, st: o.st, at: n0(o.at) ? o.at : 0, ...(n0(o.u) ? { u: o.u } : {}), ...(n0(o.sold) ? { sold: o.sold } : {}), client: t0(o.client), tel: t0(o.tel), title: t0(o.title), link: /^#/.test(o.link || '') ? String(o.link) : '', lines, serv: n0(o.serv) ? o.serv : 0, off: n0(o.off) ? o.off : 0, exp: n0(o.exp) ? o.exp : 0, pays: (Array.isArray(o.pays) ? o.pays : []).filter(p => p && n0(p.sum)).map(p => ({ at: n0(p.at) ? p.at : 0, sum: p.sum })) });
  }
  for (const [k, s] of Object.entries(x.stock || {})) if (s && n0(s.q)) d.stock[k] = { name: t0(s.name), q: s.q, ...(s.ib ? { ib: t0(s.ib) } : {}) };
  for (const [k, v] of Object.entries(x.cost || {})) if (n0(v)) d.cost[k] = v;
  // k — hárekettiń óz belgisi, o — buyırtpa id (eski jazıwlarda joq: nomeri boyınsha tabıladı)
  const byNo = new Map(d.orders.map(o => [o.no, o.id]));
  d.moves = (Array.isArray(x.moves) ? x.moves : []).filter(m => m && m.id && Number.isFinite(m.d) && n0(m.q)).map(m => ({ id: t0(m.id), t: t0(m.t), d: m.d, q: m.q, at: n0(m.at) ? m.at : 0, k: m.k ? t0(m.k) : [m.id, m.at, m.t, m.d, m.no || ''].join('|'), ...(m.no ? { no: +m.no || 0 } : {}), ...(m.o ? { o: t0(m.o) } : byNo.has(+m.no) ? { o: byNo.get(+m.no) } : {}) }));
  if (n0(x.cut) && x.cut) d.cut = x.cut; if (x.ib && n0(x.ib.at)) d.ib = { at: x.ib.at, wh: (Array.isArray(x.ib.wh) ? x.ib.wh : []).slice(0, 20).map(t0) };
  d.no = Math.max(n0(x.no) ? x.no : 0, ...d.orders.map(o => o.no)); return d;
}
function load() {
  let raw = null; try { raw = localStorage.getItem(KEY); } catch { /* jeke rejim */ } if (!raw) return empty();
  let d = null; try { d = clean(JSON.parse(raw)); } catch { /* buzılǵan */ } if (d) return d;
  try { localStorage.setItem(KEY + '-buzilgan', raw); } catch { /* orın joq */ } return empty();
}
let hook = null;   // hár ózgeristen keyin: sinxronlaw
// skladta esapta turǵan materiallardıń sanı {id: q} — panel dizimi hám «Керекли панель» ushın; bet hár sızılǵanda soraladı,
// sonlıqtan saqlanǵan qatar ózgermese qayta oqılmaydı (obyekt te sol boladı)
let seen = [null, {}];
export function inStock() { let raw = null; try { raw = localStorage.getItem(KEY); } catch { /* jeke rejim */ } if (raw !== seen[0]) seen = [raw, Object.fromEntries(Object.entries(load().stock).map(([k, x]) => [k, x.q]))]; return seen[1]; }
function change(f) {
  const d = load(), r = f(d); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { bad('Сақланбады: браузерде орын жоқ ямаса жеке режим.'); }
  navigator.storage?.persist?.().catch(() => {}); hook?.(); return r;
}
export const mats = o => o.lines.reduce((v, l) => v + l.n * l.price, 0), total = o => mats(o) + o.serv - o.off, paid = o => o.pays.reduce((v, p) => v + p.sum, 0);
export const spent = o => o.lines.reduce((v, l) => v + l.n * (l.cost || 0), 0) + o.exp, due = o => o.st === 'off' ? 0 : total(o) - paid(o);
const take = (d, id, by, t, o) => { const s = d.stock[id], q = s.q + by; if (q < 0) bad(`Складта жетиспейди: ${s.name} (бар ${s.q}, керек ${-by}).`); s.q = q; d.moves.push({ id, t, d: by, q, at: Date.now(), k: uid(), ...(o ? { no: o.no, o: o.id } : {}) }); };
const find = (d, id, st) => { const o = d.orders.find(x => x.id === id); if (!o || st && !st.includes(o.st)) bad('Бул буйыртпа басқа терезеде өзгерген. Қайта ашың.'); return o; };
function putOrder(o) {
  if (!o.lines.length && !(o.serv > 0)) bad('Материал қосың.');
  for (const l of o.lines) { if (!(l.n > 0) || l.n > 1e5) bad(`${l.name}: санын жазың.`); if (!(l.price > 0)) bad(`${l.name}: сатыў баҳасын жазың.`); }
  if (![o.serv, o.off, o.pay || 0].every(n0)) bad('Сумманы сан менен жазың.'); if (o.off > mats(o) + o.serv) bad('Жеңиллик суммадан көп болмаўы керек.');
  return change(d => {
    const v = { client: o.client.trim(), tel: o.tel.trim(), title: o.title, link: o.link, lines: o.lines.map(({ id, name, n, price }) => ({ id, name, n, price })), serv: o.serv, off: o.off, u: Date.now() }; let x;
    if (o.id) { x = find(d, o.id, ['open']); Object.assign(x, v); } else { x = { id: uid(), no: ++d.no, st: 'open', at: Date.now(), exp: 0, pays: [], ...v }; d.orders.push(x); if (o.pay) x.pays.push({ at: Date.now(), sum: o.pay }); }
    if (paid(x) > total(x)) bad('Төленген сумма буйыртпа суммасынан көп.'); return x.id;
  });
}
const sell = (id, costs, exp) => change(d => {
  const o = find(d, id, ['open']); o.lines.forEach((l, i) => { if (!n0(costs[i])) bad(`${l.name}: сатып алыў баҳасын жазың.`); l.cost = d.cost[l.id] = costs[i]; if (d.stock[l.id]) { take(d, l.id, -l.n, 'sale', o); l.took = 1; } });
  if (!n0(exp)) bad('Қосымша шығынды сан менен жазың.'); o.exp = exp; o.st = 'sold'; o.sold = o.u = Date.now();
});
const cancel = id => change(d => { const o = find(d, id, ['open', 'sold']); if (o.st === 'sold') for (const l of o.lines) if (l.took) { d.stock[l.id] ||= { name: l.name, q: 0 }; take(d, l.id, l.n, 'back', o); delete l.took; } o.st = 'off'; o.u = Date.now(); });
const store = (p, t, n, cost) => change(d => {
  if (!n0(n) || n > 1e6 || (t !== 'set' && !n)) bad('Санын жазың.'); if (cost !== null && !n0(cost)) bad('Баҳаны сан менен жазың.');
  if (!d.stock[p.id] && t !== 'set') d.stock[p.id] = { name: p.name, q: 0 }; const s = d.stock[p.id] ||= { name: p.name, q: 0 }; s.name = p.name; take(d, p.id, t === 'in' ? n : t === 'out' ? -n : n - s.q, t); if (cost === null) delete d.cost[p.id]; else d.cost[p.id] = cost;
});
// iBox-taǵı san skladqa jazıladı: list — [{id, name, q, ib}]. Aldın iBox-tan alınıp, házir iBox-ta joq paneller 0 boladı;
// qoldan jazılǵan basqa materiallarǵa tiymeydi
const fromIbox = (list, whs) => change(d => {
  const at = Date.now(), now = new Set(list.map(x => x.id)); let n = 0; const set = (id, s, q) => { if (s.q !== q) { n++; d.moves.push({ id, t: 'ibox', d: +(q - s.q).toFixed(3), q, at, k: uid() }); } s.q = q; };
  for (const [id, s] of Object.entries(d.stock)) if (s.ib && !now.has(id)) { set(id, s, 0); s.ib = 'iBox-та жоқ'; }
  for (const x of list) { const s = d.stock[x.id]; if (!s) { d.stock[x.id] = { name: x.name, q: x.q, ib: x.ib }; n++; if (x.q) d.moves.push({ id: x.id, t: 'ibox', d: x.q, q: x.q, at, k: uid() }); continue; } s.name = x.name; set(x.id, s, x.q); s.ib = x.ib; }
  d.ib = { at, wh: whs }; if (d.moves.length > 4000) { d.cut = Math.max(d.cut || 0, d.moves.at(-3001).at); d.moves = d.moves.slice(-3000); } return n;
});

/* ---------- interfeys ----------
   ctx: {mats()→[{id,name,note,sw,c}], bill()→{items,serv,off,title,link,client,tel}, calc([{id,w,h}])→[{id,name,n,buy}], size()→[w,h], go(hash), toast} */
const ICON = { orders: 'M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M8 2h8v4H8zM8 11h8M8 15h8M8 19h4', stock: 'M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5M12 12v10', profit: 'M3 20h18M6 16v-5m6 5V7m6 9V3', prices: 'M3 5h18M3 12h18M3 19h11m4-2 3 3-3 3', calc: 'M5 2v20l3-2 2 2 2-2 2 2 2-2 3 2V2l-3 2-2-2-2 2-2-2-2 2zM9 9h6M9 13h6' };
const TABS = [['orders', 'Буйыртпалар'], ['stock', 'Склад'], ['profit', 'Пайда'], ['prices', 'Каталог ҳәм баҳалар', 'Баҳалар'], ['calc', 'Есап']];
const STAT = { open: 'Ашық', sold: 'Сатылды', off: 'Бийкарланды' }, MOVE = { in: 'Кирис', out: 'Шығыс', set: 'Дүзетиў', sale: 'Сатылды', back: 'Қайтарылды', ibox: 'iBox' };
const icon = k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[k]); s.append(p); return s; };

export function kassa(ctx) {
  const box = $('kassa'), host = $('kbox'), err = $('kerr'); let tab = 'orders', q = '', flt = '', per = 'month', rows = null, vid = 0;
  const btn = (t, f, c = '') => el('button', { type: 'button', className: c, onclick: f }, t);
  const say = e => { if (!e.say) console.error(e); err.textContent = e.say ? e.message : 'Қәте шықты. Бетти жаңалап көриң.'; err.hidden = false; err.scrollIntoView({ block: 'nearest' }); };
  const act = f => () => { err.hidden = true; try { f(); } catch (e) { say(e); } };
  // qaytıp bolmaytuǵın is — eki ret basıladı
  const sure = (t, ask, f, c = '') => { const b = btn(t, () => { if (!b.on) { b.on = 1; b.textContent = ask; setTimeout(() => { b.on = 0; b.textContent = t; }, 4000); return; } act(f)(); }, c); return b; };
  const fmt = i => { const v = int(i.value); if (Number.isFinite(v)) i.value = money(v); };
  const field = (label, v, o = {}) => { const i = el('input', { value: o.text ? v || '' : v || v === 0 && o.zero ? money(v) : '', autocomplete: 'off', placeholder: o.ph ?? (o.text ? '' : '0'), ...(o.text ? { maxLength: 80, type: o.tel ? 'tel' : 'text' } : { inputMode: 'numeric', maxLength: 16 }) }); if (!o.text) i.onblur = () => fmt(i); return { i, e: el('label', { className: 'kf' }, el('span', {}, label), i) }; };
  const val = i => i.value.trim() ? int(i.value) : 0, opt = i => i.value.trim() ? int(i.value) : null;
  const pic = m => m?.sw ? el('img', { src: m.sw, alt: '', loading: 'lazy' }) : Object.assign(el('i', { className: 'kp' }), { style: m?.c ? `background:${m.c}` : '' });
  const stats = (...a) => el('div', { className: 'kst' }, ...a.map(([k, v, c]) => el('div', { className: c || '' }, el('span', {}, k), el('b', {}, v))));
  const none = (t, s, ...b) => el('div', { className: 'kno' }, el('b', {}, t), s && el('p', {}, s), ...b), back = f => btn('‹ Артқа', f, 'kb');
  const mat = () => new Map(ctx.mats().map(m => [m.id, m])), norm = s => String(s).toLowerCase().replace(/[\s-]/g, '');
  const search = (ph, f) => { const i = el('input', { type: 'search', className: 'kq', placeholder: ph, value: q, autocomplete: 'off' }); i.setAttribute('aria-label', ph); i.oninput = () => { q = i.value; f(); }; return i; };
  const pick = (id, skip = [], wall) => { const s = el('select', {}, ...(id ? [] : [el('option', { value: '' }, '＋ Материал қосыў')]), ...ctx.mats().filter(m => !skip.includes(m.id) && !(wall && m.serv)).map(m => el('option', { value: m.id }, `${m.name} · ${m.note}`))); if (id) s.value = id; s.setAttribute('aria-label', 'Материал'); return s; };
  const chips = (list, on, f) => el('div', { className: 'kch' }, ...list.map(([k, n]) => { const b = btn(n, () => f(k)); b.setAttribute('aria-pressed', k === on); return b; }));
  let live = '';   // ashıq turǵan dizim: basqa qurılmadan ózgeris kelse qayta sızıladı
  const show = (...a) => { live = ''; vid++; err.hidden = true; host.replaceChildren(...a.filter(Boolean)); box.scrollTop = 0; };   // vid — kútip turǵan soraw eski betke jazbawı ushın

  /* --- buyırtpalar --- */
  function orders() {
    const list = el('div', { className: 'kl' }), head = el('div', {});
    const draw = () => {
      const d = load(), hit = (o, k) => k === 'due' ? due(o) > 0 : !k || o.st === k, all = d.orders;
      head.replaceChildren(chips([['', 'Барлығы'], ['due', 'Қарызы бар'], ...Object.entries(STAT)].map(([k, n]) => [k, `${n} ${all.filter(o => hit(o, k)).length}`]), flt, k => { flt = k; draw(); }));
      const a = all.filter(o => hit(o, flt) && norm([o.client, o.tel, o.title, '№' + o.no].join(' ')).includes(norm(q))).reverse(), debt = a.reduce((v, o) => v + Math.max(0, due(o)), 0);
      list.replaceChildren(...(a.length ? [debt > 0 ? el('p', { className: 'kdebt' }, `Клиентлердиң қарызы: ${sum(debt)}`) : null, ...a.map(o => el('button', { type: 'button', className: 'ko', onclick: () => detail(o.id) }, el('span', {}, el('b', {}, o.client || o.title || 'Буйыртпа'), el('small', {}, [`№${o.no}`, day(o.at), o.tel].filter(Boolean).join(' · '))), el('i', { className: 'ks ' + o.st }, STAT[o.st]), el('span', { className: 'kr' }, el('b', {}, sum(total(o))), el('small', { className: due(o) > 0 ? 'red' : '' }, o.st === 'off' ? '' : due(o) > 0 ? `Қарызы ${sum(due(o))}` : 'Төленген'))))].filter(Boolean) : [none(all.length ? 'Буйыртпа табылмады' : 'Ҳәзирше буйыртпа жоқ', all.length ? '' : 'Дизайнды таңлап, «Сметадан алыў» түймесин басың: панельлер, саны ҳәм баҳасы өзи жазылады.')]));
    };
    show(el('div', { className: 'kt' }, search('Клиент, телефон ямаса №', draw), btn('Сметадан алыў', () => fromBill(), 'go'), btn('Жаңа буйыртпа', () => form({ client: '', tel: '', title: '', link: '', lines: [], serv: 0, off: 0 }))), head, list, saver()); draw(); live = 'orders';
  }
  const fromBill = () => { const b = ctx.bill(); form({ client: b.client, tel: b.tel, title: b.title, link: b.link, lines: b.items.filter(x => x.n > 0).map(x => ({ id: x.id, name: x.name, n: x.n, price: rates.price[x.id] || 0 })), serv: b.serv, off: b.off }); };
  function form(o) {
    o = structuredClone(o); const m = mat(), box = el('div', { className: 'kl' }), all = el('b', {}), add = el('div', {});
    const c = field('Клиент', o.client, { text: 1 }), t = field('Телефон', o.tel, { text: 1, tel: 1, ph: '+998' }), s = field('Жумыс, жеткизиў, сум', o.serv), f = field('Жеңиллик, сум', o.off), p = o.id ? null : field('Алдын ала төлем, сум', 0);
    const sync = () => { Object.assign(o, { client: c.i.value, tel: t.i.value, serv: val(s.i), off: val(f.i), pay: p ? val(p.i) : 0 }); const v = total(o); all.textContent = Number.isFinite(v) ? sum(v) : '—'; };
    const draw = () => {
      box.replaceChildren(...o.lines.map((l, i) => {
        const n = field('Саны, дана', l.n), pr = field('Баҳасы, сум', l.price), r = el('b', { className: 'kr' }), upd = () => { l.n = val(n.i); l.price = val(pr.i); r.textContent = l.n * l.price > 0 ? sum(l.n * l.price) : '—'; pr.i.classList.toggle('need', !(l.price > 0)); sync(); }; n.i.oninput = pr.i.oninput = upd; upd();
        const x = btn('×', () => { o.lines.splice(i, 1); draw(); }, 'kx'); x.setAttribute('aria-label', 'Алып таслаў: ' + l.name); return el('div', { className: 'kln' }, pic(m.get(l.id)), el('b', {}, l.name), n.e, pr.e, r, x);
      }));
      const a = pick('', o.lines.map(l => l.id)); a.onchange = () => { const x = m.get(a.value); o.lines.push({ id: x.id, name: x.name, n: 1, price: rates.price[x.id] || 0 }); draw(); }; add.replaceChildren(a); sync();
    };
    for (const x of [c, t, s, f, p]) if (x) x.i.oninput = sync; draw();
    const cancelTo = () => o.id ? detail(o.id) : orders();
    show(el('div', { className: 'kt' }, back(cancelTo), el('h3', {}, o.id ? `Буйыртпа №${o.no}` : 'Жаңа буйыртпа')), o.title && el('p', { className: 'hint' }, o.title), el('div', { className: 'k2' }, c.e, t.e), box, add, el('div', { className: 'k2' }, s.e, f.e, p?.e), el('div', { className: 'ktot' }, el('span', {}, 'Жәми ', all), btn('Сақлаў', act(() => { sync(); const id = putOrder(o); let n = 0; for (const l of o.lines) if (!rates.price[l.id]) { rates.price[l.id] = l.price; n++; } if (n) keep(); ctx.toast('Буйыртпа сақланды.'); q = flt = ''; detail(id); }), 'go')));
  }
  function detail(id) {
    const d = load(), o = d.orders.find(x => x.id === id); if (!o) return orders(); const m = mat(), open = o.st === 'open', rows = [], again = () => detail(id);
    const lines = o.lines.map(l => {
      const s = d.stock[l.id], c = open ? field('Сатып алыў, 1 дана', d.cost[l.id], { zero: 1, ph: '—' }) : null; if (c) { rows.push(c.i); c.i.oninput = net; }
      return el('div', { className: 'kln kd' }, pic(m.get(l.id)), el('span', {}, el('b', {}, l.name), el('small', {}, `${l.n} дана × ${sum(l.price)}`), open && el('small', { className: s && s.q < l.n ? 'red' : '' }, s ? `Складта: ${s.q} дана` : 'Складта есапта жоқ')), c ? c.e : l.cost !== undefined ? el('small', {}, `Сатып алыў: ${sum(l.cost)}`) : el('span', {}), el('b', { className: 'kr' }, sum(l.n * l.price)));
    });
    const e = open ? field('Қосымша шығын (уста, жол), сум', o.exp) : null, out = el('b', {}), hot = () => o.st !== 'off'; if (e) e.i.oninput = net;
    function net() { const v = open ? rows.reduce((a, i, k) => a + o.lines[k].n * (opt(i) ?? NaN), val(e.i)) : spent(o), p = total(o) - v; out.textContent = Number.isFinite(p) ? sum(p) : '—'; out.className = p < 0 ? 'red' : ''; }
    const line = (k, v) => v ? el('li', {}, el('span', {}, k), el('b', {}, sum(v))) : null, pay = field('Төлем қосыў, сум', 0), left = due(o);
    const pays = hot() || o.pays.length ? el('div', { className: 'kpay' }, el('h3', {}, 'Төлемлер'), el('ul', { className: 'count' }, ...[...o.pays.map((p, i) => el('li', {}, el('span', {}, day(p.at)), el('b', {}, sum(p.sum)), hot() && sure('×', 'Өшириў?', () => { change(d => { const x = find(d, id, ['open', 'sold']); if (x.pays[i]?.at !== p.at || x.pays[i].sum !== p.sum) bad('Бул буйыртпа басқа терезеде өзгерген. Қайта ашың.'); x.pays.splice(i, 1); x.u = Date.now(); }); again(); }, 'kx'))), hot() ? el('li', { className: 'all' }, el('span', {}, left > 0 ? 'Қарызы' : 'Толық төленген'), el('b', { className: left > 0 ? 'red' : '' }, left > 0 ? sum(left) : '✓')) : null].filter(Boolean)),
      hot() && left > 0 && el('div', { className: 'kadd' }, pay.e, btn('Толығы', () => { pay.i.value = money(left); }), btn('Қосыў', act(() => { const v = opt(pay.i); if (!(v > 0)) bad('Төлем суммасын жазың.'); change(d => { const x = find(d, id, ['open', 'sold']); if (v > due(x)) bad(`Қарызынан көп: қалғаны ${sum(due(x))}.`); x.pays.push({ at: Date.now(), sum: v }); x.u = Date.now(); }); again(); }), 'go'))) : null;
    show(el('div', { className: 'kt' }, back(() => tab === 'profit' ? profit() : orders()), el('h3', {}, `Буйыртпа №${o.no}`), el('i', { className: 'ks ' + o.st }, STAT[o.st]), el('em'), o.link && btn('Дизайнды ашыў', () => { box.close(); ctx.go(o.link); }), open && btn('Өзгертиў', () => form(o))),
      el('p', { className: 'hint' }, [o.client, o.tel, o.title, day(o.sold || o.at)].filter(Boolean).join(' · ')), el('div', { className: 'kl' }, ...lines),
      el('ul', { className: 'count' }, ...[line('Жумыс, жеткизиў', o.serv), line('Жеңиллик', -o.off), !open && line('Қосымша шығын', o.exp)].filter(Boolean)), e && e.e,
      el('div', { className: 'ktot' }, el('span', {}, 'Жәми ', el('b', {}, sum(total(o)))), hot() && el('span', {}, 'Пайда ', out), open && btn('Сатылды', act(() => { sell(id, rows.map(opt), val(e.i)); ctx.toast('Сатылды. Складтағы сан азайтылды.'); again(); }), 'go')), pays,
      el('div', { className: 'kt kbot' }, el('em'), hot() ? sure(open ? 'Буйыртпаны бийкарлаў' : 'Сатыўды қайтарыў', paid(o) ? `Төленген ${sum(paid(o))} өзи қайтпайды. Анық па?` : 'Анық па?', () => { cancel(id); again(); }, 'kdel') : sure('Өшириў', 'Анық өширейин бе?', () => { change(d => { find(d, id, ['off']); d.orders = d.orders.filter(x => x.id !== id); }); orders(); }, 'kdel'))); net();
  }
  // brauzer tazalansa maǵlıwmat joǵaladı: nusqası fayl bolıp saqlanadı
  function saver() {
    const f = el('input', { type: 'file', accept: '.json,application/json', hidden: true }), w = el('div', { className: 'kt ksv' });
    const base = () => w.replaceChildren(el('small', {}, SY.meta().on ? 'Мағлыўмат усы браузерде ҳәм Puter аккаунтыңызда сақланады. Нусқасын да алып турың.' : 'Мағлыўмат тек усы браузерде сақланады. Ўақты-ўақты нусқасын алып турың.'), el('em'), btn('Нусқа алыў', () => { const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ tayhu: 1, kassa: load(), price: rates.price, work: rates.work })], { type: 'application/json' })), download: `TAYHU-kassa-${new Date().toISOString().slice(0, 10)}.json` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }), btn('Нусқадан тиклеў', () => f.click()), f);
    f.onchange = async () => { const file = f.files[0]; f.value = ''; if (!file) return; let j = null, d = null; try { j = JSON.parse(await file.text()); d = clean(j.kassa); } catch { /* basqa fayl */ } if (!d) return say({ say: 1, message: 'Бул файл TAYHU 3D нусқасы емес.' });
      w.replaceChildren(el('small', { className: 'red' }, `Файлда ${d.orders.length} буйыртпа бар. Ҳәзирги мағлыўмат ҳәм баҳалар усы файлдағыға алмасады.`), el('em'), btn('Бийкарлаў', base), btn('Алмастырыў', act(() => { change(x => { Object.assign(x, d); }); rates.price = Object.fromEntries(Object.entries(j.price || {}).filter(([, v]) => n0(v))); if (n0(j.work)) rates.work = j.work; keep(); SY.force(); ctx.toast('Мағлыўмат тикленди.'); q = flt = ''; orders(); }), 'go')); };
    base(); return w;
  }

  /* --- sklad --- */
  let only = false;
  function stock() {
    const d = load(), S = Object.entries(d.stock), m = ctx.mats(), ids = new Set(m.map(x => x.id)), lost = S.filter(([k]) => !ids.has(k)).map(([id, s]) => ({ id, name: s.name, note: 'Каталогта жоқ' })), wait = {}, list = el('div', { className: 'kl' });
    for (const o of d.orders) if (o.st === 'open') for (const l of o.lines) wait[l.id] = (wait[l.id] || 0) + l.n; const nc = S.filter(([k, s]) => s.q && d.cost[k] === undefined).length;
    const draw = () => { const a = [...m, ...lost].filter(x => (!only || d.stock[x.id]) && norm(x.name + x.note).includes(norm(q))).sort((x, y) => !!d.stock[y.id] - !!d.stock[x.id]); list.replaceChildren(...(a.length ? a.map(x => { const s = d.stock[x.id], w = wait[x.id]; return el('button', { type: 'button', className: 'ko', onclick: () => item(x) }, pic(x), el('span', {}, el('b', {}, x.name), el('small', {}, s?.ib ? `${x.note} · ${s.ib}` : x.note)), w ? el('small', { className: s && s.q < w ? 'red' : '' }, `Буйыртпада: ${w}`) : el('span', {}), el('span', { className: 'kr' }, el('b', { className: s && !s.q ? 'red' : '' }, s ? `${cnt(s.q)} дана` : '＋ Қосыў'), el('small', {}, d.cost[x.id] !== undefined ? sum(d.cost[x.id]) : ''))); }) : [none('Материал табылмады')])); };
    const c = el('input', { type: 'checkbox', checked: only }); c.onchange = () => { only = c.checked; draw(); };
    show(stats(['Есаптағы түрлер', S.length], ['Складта', cnt(S.reduce((v, [, s]) => v + s.q, 0)) + ' дана'], ['Сатып алыў қуны', sum(S.reduce((v, [k, s]) => v + s.q * (d.cost[k] || 0), 0)), 'acc']), nc ? el('p', { className: 'hint' }, `${nc} материалдың сатып алыў баҳасы жазылмаған, қунына кирмеди.`) : null,
      el('div', { className: 'kt kib' }, el('small', {}, IB.signed() ? d.ib ? `Бамбук панельлердиң саны iBox-тан өзи алынып турады. Соңғы рет: ${stamp(d.ib.at)}${d.ib.wh.length ? ' · ' + d.ib.wh.join(', ') : ''}` : 'iBox-тан алып атырман… Сан шықпаса, «Складларды таңлаў»ды басың.' : d.ib ? `iBox-қа қайта кириў керек. Соңғы рет алынған: ${stamp(d.ib.at)}` : '«Декор» ҳәм «А-Базар» складындағы бамбук панельлердиң саны iBox-тан өзи алынып турады. Буның ушын iBox-қа бир рет кириң.'), btn(IB.signed() ? 'Складларды таңлаў' : 'iBox-қа кириў', () => ibox(), IB.signed() ? '' : 'go')),
      el('div', { className: 'kt' }, search('Аты ямаса номери', draw), el('label', { className: 'kc' }, c, 'Тек есаптағылар')), list); draw(); listVid = vid; sync(); live = 'stock';
  }
  function item(x) {
    const d = load(), s = d.stock[x.id]; let t = s ? 'in' : 'set'; const n = field('', 0, { zero: 0 }), c = field('Сатып алыў баҳасы, 1 дана, сум', d.cost[x.id], { zero: 1, ph: '—' }), ops = el('div', {}), out = el('output', {}), lab = n.e.firstChild;
    const upd = () => { const v = opt(n.i), r = t === 'in' ? (s?.q || 0) + v : t === 'out' ? s.q - v : v; out.textContent = v !== null && Number.isFinite(r) ? r < 0 ? 'Складта жетиспейди' : `Жаңа қалдық: ${r} дана` : ''; out.className = r < 0 ? 'red' : ''; };
    const set = k => { t = k; lab.textContent = (k === 'set' ? s ? 'Жаңа қалдық' : 'Складта ҳәзир бар' : MOVE[k]) + ', дана'; if (s) ops.replaceChildren(chips(['in', 'out', 'set'].map(k => [k, MOVE[k]]), t, set)); upd(); }; n.i.oninput = upd; set(t);
    const mv = d.moves.filter(m => m.id === x.id).reverse().slice(0, 60), ono = new Map(d.orders.map(o => [o.id, o.no])), no = m => ono.get(m.o) || m.no;
    show(el('div', { className: 'kt' }, back(stock), pic(x), el('h3', {}, x.name), el('em'), el('b', {}, s ? `${cnt(s.q)} дана` : 'Есапта жоқ')), ops, el('div', { className: 'k2' }, n.e, c.e), el('div', { className: 'ktot' }, out, btn('Сақлаў', act(() => { const v = opt(n.i); if (v === null) bad('Санын жазың.'); store(x, t, v, opt(c.i)); ctx.toast('Склад жаңаланды.'); stock(); }), 'go')),
      mv.length ? el('h3', {}, 'Склад ҳәрекетлери') : null, mv.length ? el('ul', { className: 'count' }, ...mv.map(m => el('li', {}, el('span', {}, `${day(m.at)} · ${MOVE[m.t] || ''}${no(m) ? ' №' + no(m) : ''}`), el('b', { className: m.d < 0 ? 'red' : '' }, `${m.d > 0 ? '+' : m.d < 0 ? '−' : ''}${Math.abs(m.d)} → ${m.q}`)))) : null);
    n.i.focus({ preventScroll: true });
  }

  /* --- iBox: «Декор» ҳәм «А-Базар» складларынан тек бамбук панельлер --- */
  const IBE = { login: 'Логин ямаса парол қәте.', auth: 'iBox-қа кириў мүддети питти. Қайта кириң.', net: 'iBox-қа жетип болмады. Интернетти тексериң.', timeout: 'iBox узақ жуўап бермеди. Кейинирек қайта көриң.', perm: 'Бул аккаунтқа iBox-та «Анализ остатков» есабатын көриў рухсаты берилмеген.', pay: 'iBox жазылыўы төленбеген.', shape: 'iBox жуўабы танылмады.' };
  const ibSay = e => e.ib ? IBE[e.ib] || `iBox қәтелик қайтарды${e.status ? ` (${e.status})` : ''}.` : (console.error(e), 'Қәте шықты. Бетти жаңалап көриң.');
  function ibLogin(msg, ret) {
    const l = field('iBox логини', '', { text: 1, ph: 'E-mail ямаса телефон' }), p = field('Парол', '', { text: 1 }), go = el('button', { className: 'go' }, 'Кириў'); let busy = false;
    Object.assign(l.i, { maxLength: 120, autocomplete: 'username', autocapitalize: 'off', spellcheck: false, name: 'username' }); Object.assign(p.i, { maxLength: 200, type: 'password', autocomplete: 'current-password', name: 'password' });
    const f = el('form', { onsubmit: async e => {
      e.preventDefault(); if (busy) return; const name = l.i.value.trim(), pass = p.i.value; if (!name) return l.i.focus(); if (!pass) return p.i.focus();
      const me = vid; busy = go.disabled = true; go.textContent = 'Кирип атырман…'; err.hidden = true;
      try { await IB.login(name, pass); go.textContent = 'iBox-тан алып атырман…'; const n = await sync(true); if (me !== vid) return; if (ret) return ret(); if (n === null) return ibox(); ctx.toast('iBox-қа жалғанды. Панельлердиң саны өзи алынып турады.'); only = true; stock(); } catch (x) { if (me !== vid) return; busy = go.disabled = false; go.textContent = 'Кириў'; say({ say: 1, message: ibSay(x) }); }
    } }, el('div', { className: 'k2' }, l.e, p.e), el('div', { className: 'ktot' }, el('em'), go));
    show(el('div', { className: 'kt' }, back(ret ? prices : stock), el('h3', {}, 'iBox-қа кириў')), el('p', { className: 'hint' }, 'Бир рет кириң: «Декор» ҳәм «А-Базар» складындағы бамбук панельлердиң саны усы жерге алынады. Парол сақланбайды. Программа iBox-қа ҳеш нәрсе жазбайды, тек оқыйды. Усы телефонда сайттағы «Склад», «Есап» ямаса «Ламинат» бетине кирген болсаңыз, парол соралмайды.'), f);
    if (msg) say({ say: 1, message: msg }); l.i.focus({ preventScroll: true });
  }
  const ibList = (r, names, m) => r.list.map(x => ({ id: x.id, name: x.known ? m.get(x.id).name : x.name, q: x.q, ib: names.length > 1 ? names.filter(n => x.by[n]).map(n => `${n} ${cnt(x.by[n])}`).join(' · ') || 'iBox' : names[0], x }));
  // iBox-tan ózi alıw: bet ashılǵanda hám ashıq turǵanda (app.js shaqıradı), «Sklad» beti ashılǵanda. Kirilmegen bolsa hesh nárse sorap jibermeydi.
  // Bos juwap skladtı nolge túsirmeydi. Qaytaradı: neshe materialdıń sanı ózgerdi (0 — ózgermedi, null — alınbadı)
  let syncing = null, synced = 0, whs = null, listVid = -1;
  async function pull() {
    if (!whs || Date.now() - whs.at > 6 * 3600e3) whs = { at: Date.now(), list: await IB.warehouses() };
    const on = IB.picked(whs.list), use = whs.list.filter(w => on.includes(w.id)), per = []; if (!use.length) return null;
    for (const w of use) per.push({ wh: w.name, items: await IB.stock(w.id) });
    const names = use.map(w => w.name), list = ibList(IB.merge(per, id => mat().has(id)), names, mat()); if (!list.length) return null;
    const n = fromIbox(list.map(({ id, name, q, ib }) => ({ id, name, q, ib })), names); if (box.open && vid === listVid) stock(); return n;
  }
  function sync(force) {
    if (!IB.signed()) return Promise.resolve(null); if (syncing) return syncing; if (!force && Date.now() - synced < 60000) return Promise.resolve(0);
    return syncing = pull().catch(e => { whs = null; if (!e.ib) console.error(e); else if (e.ib === 'auth' && box.open && vid === listVid) stock(); return null; }).finally(() => { syncing = null; synced = Date.now(); });
  }
  async function ibox() {
    if (!IB.signed()) return ibLogin();
    const body = el('div', {}), m = mat(), cache = new Map(), wait = t => body.replaceChildren(el('div', { className: 'kno' }, el('b', {}, t)));
    show(el('div', { className: 'kt' }, back(stock), el('h3', {}, 'iBox-тан алыў'), el('em'), el('small', {}, IB.user()), sure('Шығыў', 'iBox-тан шығайын ба?', () => { IB.logout(); ctx.toast('iBox-тан шықтыңыз.'); stock(); })), body);
    const me = vid, stop = e => { if (me !== vid) return; if (e.ib === 'auth') return IB.signed() ? ibox() : ibLogin(IBE.auth); body.replaceChildren(none(ibSay(e), '', btn('Қайта көриў', () => ibox()))); };
    let whs = [], on = [];   // bul bettiń óz dizimi (joqarıdaǵı whs — ózi alıwdıń yadı)
    const fil = () => { const a = IB.filials(); return a.length > 1 ? chips(a.map(f => [String(f.id), f.name]), String(IB.filial()), k => { IB.setFilial(a.find(f => String(f.id) === k).id); ibox(); }) : null; };
    async function draw() {
      const use = whs.filter(w => on.includes(w.id)), tabs = el('div', { className: 'kch' }, ...whs.map(w => { const b = btn(w.name, () => { on = on.includes(w.id) ? on.filter(i => i !== w.id) : [...on, w.id]; IB.pick(whs.filter(x => on.includes(x.id)).map(x => x.name)); draw(); }); b.setAttribute('aria-pressed', on.includes(w.id)); return b; }));
      const head = [fil(), el('p', { className: 'hint' }, 'Қайсы складлардан алынсын:'), tabs];
      if (!use.length) return body.replaceChildren(...head.filter(Boolean), none(whs.length ? 'Складты таңлаң' : 'iBox-та склад табылмады', whs.length ? 'Атында «Декор» ямаса «Базар» бар склад табылмады. Жоқарыдан керекли складларды белгилең.' : ''));
      if (use.some(w => !cache.has(w.id))) { body.replaceChildren(...head.filter(Boolean), el('div', { className: 'kno' }, el('b', {}, 'iBox-тан алып атырман…'))); try { for (const w of use) if (!cache.has(w.id)) { const a = await IB.stock(w.id); if (me !== vid) return; cache.set(w.id, a); } } catch (e) { return stop(e); } if (use.map(w => w.id).join() !== whs.filter(w => on.includes(w.id)).map(w => w.id).join()) return; }
      const r = IB.merge(use.map(w => ({ wh: w.name, items: cache.get(w.id) })), id => m.has(id)), d = load(), names = use.map(w => w.name);
      const list = ibList(r, names, m), gone = Object.entries(d.stock).filter(([id, s]) => s.ib && s.q && !list.some(x => x.id === id));
      if (!list.length) return body.replaceChildren(...head.filter(Boolean), none('Бамбук панель табылмады', r.other ? `Бул складларда ${r.other} басқа товар бар${r.cats.length ? ': ' + r.cats.slice(0, 8).join(', ') : ''}. Панельдиң iBox-тағы категориясында ямаса атында «бамбук» сөзи болыўы керек.` : 'Бул складларда товар жоқ.'));
      const row = ({ id, name, q, x }) => { const s = d.stock[id], c = m.get(id); return el('div', { className: 'ko kiv' }, pic(c), el('span', {}, el('b', {}, name), el('small', {}, [x.known ? x.src.join(' · ') : 'Каталогта жоқ', names.length > 1 ? names.filter(n => x.by[n]).map(n => `${n}: ${cnt(x.by[n])}`).join(' · ') : '', x.unit && !/^(шт|дана|pcs|sht|dona)\.?$/i.test(x.unit) ? `iBox бирлиги: ${x.unit}` : ''].filter(Boolean).join(' · '))), el('span', { className: 'kr' }, el('b', { className: q ? '' : 'red' }, `${cnt(q)} дана`), el('small', {}, s && s.q !== q ? `бурын ${cnt(s.q)}` : s ? 'өзгермеди' : 'жаңа'))); };
      body.replaceChildren(...head.filter(Boolean), stats(['Бамбук панель', `${list.length} түр`], ['Жәми', cnt(list.reduce((v, x) => v + x.q, 0)) + ' дана'], ['Каталогтан табылды', `${list.filter(x => x.x.known).length} түр`, 'acc']),
        el('p', { className: 'hint' }, `«Складқа жазыў» басылса, усы панельлердиң саны iBox-тағыдай болады. Қолдан жазылған басқа материалларға ҳәм сатып алыў баҳаларына тиймейди.${gone.length ? ` Алдын iBox-тан алынып, ҳәзир бул складларда жоқ ${gone.length} панель 0 болады.` : ''}${r.other ? ` Бамбук емес ${r.other} товар алынбайды.` : ''}`),
        el('div', { className: 'kl' }, ...list.map(row)), el('div', { className: 'ktot' }, el('em'), btn('Складқа жазыў', act(() => { fromIbox(list.map(({ id, name, q, ib }) => ({ id, name, q, ib })), names); synced = Date.now(); ctx.toast(`iBox-тан ${list.length} панель алынды.`); only = true; q = ''; stock(); }), 'go')));
    }
    wait('iBox-тан алып атырман…');
    try { whs = await IB.warehouses(); if (me !== vid) return; on = IB.picked(whs); await draw(); } catch (e) { stop(e); }
  }

  /* --- iBox: satıw bahaları. Ózi jazılmaydı — aldın dizimi kórsetiledi, «Баҳаларды жазыў» basılǵanda ǵana `rates.price` ózgeredi.
     Baha = expected_income / quantity (tańlanǵan baha túri boyınsha), sonlıqtan tek skladta bar panellerdiń bahası shıǵadı. --- */
  async function ibPrices() {
    if (!IB.signed()) return ibLogin('', ibPrices);
    const body = el('div', {}), m = mat(), wait = () => body.replaceChildren(el('div', { className: 'kno' }, el('b', {}, 'iBox-тан алып атырман…')));
    show(el('div', { className: 'kt' }, back(prices), el('h3', {}, 'iBox-тан баҳалар'), el('em'), el('small', {}, IB.user())), body);
    const me = vid, stop = e => { if (me !== vid) return; if (e.ib === 'auth') return IB.signed() ? ibPrices() : ibLogin(IBE.auth, ibPrices); body.replaceChildren(none(ibSay(e), '', btn('Қайта көриў', () => ibPrices()))); };
    let T, use = [], pt = null, mode = 'new', turn = 0;
    async function draw() {
      const my = ++turn, per = [], types = T.list.length > 1 ? [el('p', { className: 'hint' }, 'iBox-тағы баҳа түри:'), chips(T.list.map(t => [String(t.id), t.name]), String(pt), k => { pt = T.list.find(t => String(t.id) === k).id; IB.pickType(pt); draw(); })] : [];
      wait(); try { for (const w of use) { const r = await IB.priced(w.id, pt, T.cur); if (me !== vid || my !== turn) return; per.push({ wh: w.name, items: r.items, pt: r.pt }); } } catch (e) { return stop(e); }
      const r = IB.merge(per, id => m.has(id)), known = r.list.filter(x => x.known), ok = c => c === 'UZS' || c === '', val = x => { const c = Object.keys(x.sale || {}).find(ok); return c === undefined ? 0 : Math.round(x.sale[c]); };
      const list = known.map(x => ({ id: x.id, x, v: val(x), now: rates.price[x.id] || 0 })).filter(x => x.v > 0 && x.v < 1e10), other = known.filter(x => !val(x) && Object.keys(x.sale || {}).length).length, zero = known.filter(x => !Object.keys(x.sale || {}).length).length;
      const nosale = per.some(p => p.pt === null), named = per.map(p => p.pt).find(p => p && typeof p === 'object' && p.name), blind = list.some(x => !('UZS' in x.x.sale));
      if (nosale) return body.replaceChildren(...types, none('iBox сатыў баҳасын бермеди', 'iBox-та сатыў баҳа түри таңланбаған. iBox сазлаўларында сатыў баҳа түрин белгилең ямаса баҳаларды қолдан жазың.', btn('Қайта көриў', () => draw())));
      if (!list.length) return body.replaceChildren(...types, none('Баҳа табылмады', other ? `${other} панельдиң баҳасы сумда емес — алынбады. Басқа баҳа түрин таңлап көриң.` : known.length ? 'Баҳа тек складта бар панельлер ушын шығады. Бул складларда ҳәзир бамбук панель жоқ.' : 'Бул складларда каталогтағы бамбук панель табылмады.', btn('Қайта көриў', () => draw())));
      const todo = () => list.filter(x => mode === 'all' ? x.v !== x.now : !x.now), go = btn('', act(() => { const a = todo(); for (const x of a) rates.price[x.id] = x.v; keep(); SY.soon(); ctx.toast(`${a.length} панельдиң баҳасы iBox-тан жазылды.`); q = ''; prices(); }), 'go'), rows = el('div', { className: 'kl' });
      const modes = el('div', {}), pickMode = () => { modes.replaceChildren(chips([['new', 'Тек бос баҳаларды толтырыў'], ['all', 'Ҳәммесин iBox-тағыдай қылыў']], mode, k => { mode = k; pickMode(); })); fill(); };
      const fill = () => { const n = todo().length; go.textContent = n ? `Баҳаларды жазыў (${n})` : 'Жазатуғын баҳа жоқ'; go.disabled = !n;
        rows.replaceChildren(...list.map(({ id, x, v, now }) => el('div', { className: 'ko kiv' }, pic(m.get(id)), el('span', {}, el('b', {}, m.get(id).name), el('small', {}, x.src.join(' · '))), el('span', { className: 'kr' }, el('b', {}, sum(v)), el('small', {}, !now ? 'жаңа' : now === v ? 'өзгермеди' : mode === 'all' ? `ҳәзир ${money(now)} → өзгереди` : `ҳәзир ${money(now)} · қалады`))))); };
      body.replaceChildren(...types, stats(['iBox-та баҳасы бар', `${list.length} панель`], ['Баҳасы бос', `${list.filter(x => !x.now).length} панель`, 'acc'], ['Баҳасы басқаша', `${list.filter(x => x.now && x.now !== x.v).length} панель`]),
        el('p', { className: 'hint' }, `${named ? `Баҳа түри: ${named.name}. ` : ''}Склад: ${use.map(w => w.name).join(', ')}. Баҳа тек складта бар панельлер ушын шығады.${blind ? ' iBox валютаны көрсетпеди — баҳалар сумда деп алынды, жазбастан алдын тексерип алың.' : ''}${other ? ` ${other} панельдиң баҳасы сумда емес — алынбады.` : ''}${zero ? ` ${zero} панель складта жоқ — баҳасы шықпады.` : ''}`),
        modes, rows, el('div', { className: 'ktot' }, el('em'), go)); pickMode();
    }
    wait();
    try { const [t, w] = await Promise.all([IB.priceTypes(), IB.warehouses()]); if (me !== vid) return; T = t; const on = IB.picked(w); use = w.filter(x => on.includes(x.id));
      if (!use.length) return body.replaceChildren(none('Склад таңланбаған', '«Склад» бөлиминде «Складларды таңлаў»ды басып, керекли складларды белгилең.'));
      const has = id => id !== null && id !== undefined && id !== '' && (!T.list.length || T.list.some(x => String(x.id) === String(id))), saved = IB.pickedType(); pt = has(saved) ? saved : has(T.def) ? T.def : T.list[0]?.id ?? null; await draw(); } catch (e) { stop(e); }
  }

  /* --- payda --- */
  function profit() {
    const now = new Date(), a = load().orders.filter(o => { if (o.st !== 'sold') return false; const t = new Date(o.sold); return per === 'all' || t.getFullYear() === now.getFullYear() && (per === 'year' || t.getMonth() === now.getMonth() && (per === 'month' || t.getDate() === now.getDate())); }).sort((x, y) => y.sold - x.sold), S = f => a.reduce((v, o) => v + f(o), 0), net = S(total) - S(spent);
    show(chips([['day', 'Бүгин'], ['month', 'Усы ай'], ['year', 'Усы жыл'], ['all', 'Барлығы']], per, k => { per = k; profit(); }), stats(['Сатыў суммасы', sum(S(total))], ['Шығын', sum(S(spent))], ['Пайда', sum(net), net < 0 ? 'acc neg' : 'acc']),
      a.length ? el('p', { className: 'hint' }, `Материаллар: ${sum(S(o => spent(o) - o.exp))} · Қосымша шығын: ${sum(S(o => o.exp))} · Клиентлер еле төлемеген: ${sum(S(o => Math.max(0, due(o))))}`) : null,
      el('div', { className: 'kl' }, ...(a.length ? a.map(o => { const v = total(o) - spent(o); return el('button', { type: 'button', className: 'ko', onclick: () => detail(o.id) }, el('span', {}, el('b', {}, o.client || o.title || 'Буйыртпа'), el('small', {}, `№${o.no} · ${day(o.sold)}`)), el('small', {}, `Сатыў ${sum(total(o))}`), el('span', { className: 'kr' }, el('b', { className: v < 0 ? 'red' : '' }, sum(v)), el('small', {}, 'пайда'))); }) : [none('Сатылған буйыртпа жоқ', 'Буйыртпаны ашып, «Сатылды» түймесин басқаннан кейин пайдасы усы жерде шығады.')]))); live = 'profit';
  }

  /* --- katalog hám bahalar --- */
  function prices() {
    const m = ctx.mats(), list = el('div', { className: 'kl' }), draw = () => { const d = load(), a = m.filter(x => norm(x.name + x.note).includes(norm(q)));
      list.replaceChildren(...(a.length ? a.map(x => { const s = field('Сатыў', rates.price[x.id], { ph: '—' }), c = field('Сатып алыў', d.cost[x.id], { zero: 1, ph: '—' }), r = el('small', { className: 'kr' }), upd = () => { const a = rates.price[x.id], b = d.cost[x.id], v = a - b; r.textContent = a && b !== undefined ? `Пайда ${sum(v)}` : ''; r.classList.toggle('red', v < 0); };
        const put = (f, i) => () => act(() => { const v = opt(i); if (v !== null && !n0(v)) bad(`${x.name}: баҳаны сан менен жазың.`); fmt(i); f(v); upd(); })();
        s.i.onchange = put(v => { if (v) rates.price[x.id] = v; else if (x.id === 'b-342') rates.price[x.id] = 0; else delete rates.price[x.id]; keep(); SY.soon(); }, s.i); c.i.onchange = put(v => { change(z => { if (v === null) delete z.cost[x.id]; else z.cost[x.id] = v; }); if (v === null) delete d.cost[x.id]; else d.cost[x.id] = v; }, c.i); upd();
        return el('div', { className: 'kln kc4' }, pic(x), el('span', {}, el('b', {}, x.name), el('small', {}, x.note)), s.e, c.e, r); }) : [none('Материал табылмады')])); };
    const w = field('Жумыс баҳасы, 1 м²', rates.work); w.i.onchange = act(() => { const v = val(w.i); if (!n0(v)) bad('Баҳаны сан менен жазың.'); rates.work = v; keep(); SY.soon(); });
    show(el('div', { className: 'kt kib' }, el('small', {}, 'Бамбук панельлердиң сатыў баҳасын iBox-тан алыўға болады. Алдын дизими көрсетиледи, өзи жазылмайды.'), btn('iBox-тан баҳаларды алыў', () => ibPrices())),
      el('div', { className: 'kt' }, search('Аты ямаса номери', draw), w.e), el('p', { className: 'hint' }, 'Баҳа 1 дана ушын, сум. Жазғаныңыз өзи сақланады, сметаға да усы сатыў баҳасы түседи.'), list); draw(); live = 'prices';
  }

  /* --- tez esap: ólshem jazıladı, neshe list ketetuǵını shıǵadı --- */
  function calc() {
    if (!rows) { const [w, h] = ctx.size(), b = ctx.bill().items[0]; rows = [{ id: b?.id && mat().has(b.id) ? b.id : ctx.mats()[0].id, w, h }]; } for (const r of rows) if (!mat().has(r.id) || mat().get(r.id).serv) r.id = ctx.mats()[0].id;
    const list = el('div', { className: 'kl' }), res = el('div', { className: 'kres' }), m1 = v => String(v).replace('.', ','); let out = [], ok = [];
    const sync = () => { ok = rows.filter(r => r.w >= .1 && r.w <= 100 && r.h >= .1 && r.h <= 10); out = ok.length ? ctx.calc(ok) : []; const all = out.reduce((v, x) => v + x.n * (rates.price[x.id] || 0), 0), miss = out.filter(x => !rates.price[x.id]).map(x => x.name), m2 = ok.reduce((v, r) => v + r.w * r.h, 0);
      res.replaceChildren(...(out.length ? [stats(...out.map(x => [x.name, `${x.n} дана`, 'acc'])), el('ul', { className: 'count' }, el('li', {}, el('span', {}, 'Дийўал майданы'), el('b', {}, m1(+m2.toFixed(2)) + ' м²')), el('li', {}, el('span', {}, 'Материал баҳасы'), el('b', {}, all ? sum(all) : '—'))), miss.length ? el('p', { className: 'hint' }, 'Баҳасы жазылмаған: ' + miss.join(', ')) : null, ok.length < rows.length ? el('p', { className: 'red' }, 'Өлшеми дурыс жазылмаған қатар есапқа кирмеди.') : null].filter(Boolean) : [el('p', { className: 'hint' }, 'Дийўалдың ени менен бийиклигин метрде жазың: ени 100, бийиклиги 10 метрге шекем.')])); foot.hidden = !out.length; };
    const draw = () => { list.replaceChildren(...rows.map((r, i) => { const s = pick(r.id, [], true), dim = (k, n) => { const f = field(n, 0); f.i.inputMode = 'decimal'; f.i.value = r[k] ? m1(r[k]) : ''; f.i.onblur = null; f.i.oninput = () => { r[k] = num(f.i.value); sync(); }; return f.e; }; s.onchange = () => { r.id = s.value; sync(); }; const x = btn('×', () => { rows.splice(i, 1); draw(); }, 'kx'); x.setAttribute('aria-label', `${i + 1}-дийўалды алып таслаў`); x.hidden = rows.length < 2; return el('div', { className: 'kln kw' }, el('label', { className: 'kf' }, el('span', {}, `${i + 1}-дийўал`), s), dim('w', 'Ени, м'), dim('h', 'Бийиклиги, м'), x); })); sync(); };
    const text = () => ['TAYHU · есап', ...ok.map((r, i) => `${i + 1}) ${m1(r.w)} × ${m1(r.h)} м — ${mat().get(r.id).name}`), '', ...out.map(x => `${x.name}: ${x.n} дана` + (rates.price[x.id] ? ` × ${money(rates.price[x.id])} = ${sum(x.n * rates.price[x.id])}` : ''))].join('\n');
    const foot = el('div', { className: 'ktot' }, el('em'), btn('Көшириў', async () => { try { await navigator.clipboard.writeText(text()); ctx.toast('Есап көширилди.'); } catch { ctx.toast('Көширилмеди.'); } }), btn('Буйыртпа ашыў', () => { tab = 'orders'; mark(); form({ client: '', tel: '', title: 'Есап: ' + ok.map(r => `${m1(r.w)} × ${m1(r.h)}`).join(', ') + ' м', link: '', lines: out.map(x => ({ id: x.id, name: x.name, n: x.n, price: rates.price[x.id] || 0 })), serv: 0, off: 0 }); }, 'go'));
    show(el('p', { className: 'hint' }, 'Дизайнға тиймей, өлшем бойынша неше лист кететуғынын есаплайды. Есик ҳәм терезе орны шегерилмейди. Лист узынлығы ҳәм запас — «Кесиў картасы» дағыдай.'), list, btn('＋ Дийўал қосыў', () => { rows.push({ id: rows.at(-1).id, w: 0, h: rows.at(-1).h }); draw(); }), res, foot); draw();
  }

  /* --- sinxronlaw: telefon hám kompyuterde birdey --- */
  const cloud = puterCloud(), bar = $('ksyn'), lst = { orders, stock, profit, prices }; let step = 0, who = null;
  const SY = engine({ cloud, more: c => ctx.more?.(c), show: () => draw(), doc: () => ({ kassa: load(), price: { ...rates.price }, work: rates.work || 0 }),
    valid: x => { const k = x && clean(x.kassa); return k && x.price && typeof x.price === 'object' ? { kassa: k, price: Object.fromEntries(Object.entries(x.price).filter(([, v]) => n0(v))), work: n0(x.work) ? x.work : 0 } : null; },
    apply: m => { try { localStorage.setItem(KEY, JSON.stringify(m.kassa)); } catch { throw Object.assign(new Error('full'), { full: 1 }); } rates.price = { ...m.price }; rates.work = m.work; keep(); if (!box.open) return; const a = document.activeElement; if (live && !(host.contains(a) && a.matches('input,select'))) { const y = box.scrollTop; lst[live](); box.scrollTop = y; } else ctx.toast('Басқа қурылмадан жаңа мағлыўмат келди.'); } });
  const clock = t => new Date(t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  const login = o => { err.hidden = true; cloud.signIn(o).then(async () => { who = await cloud.user(); if (who.is_temp) return draw(); step = 0; SY.on(); }).catch(e => say({ say: 1, message: why(e) })); };
  function draw() {
    const m = SY.meta(), s = SY.state(), note = t => el('small', { className: 'red' }, t), put = (...a) => bar.replaceChildren(...a.filter(Boolean));
    if (m.on) return put(el('span', {}, el('b', {}, '☁ ' + (m.user || 'Puter')), el('small', { className: s.err || s.need ? 'red' : '' }, s.busy ? 'Жаңаланып атыр…' : s.need ? 'Puter аккаунтына қайта кириў керек.' : s.err || (m.rev ? `Синхронланды: ${clock(m.at)}` : ''))), el('em'),
      s.need ? btn('Қайта кириў', () => login(), 'go') : btn('Ҳәзир жаңалаў', () => SY.run()), btn('Өшириў', () => { SY.off(); step = 0; draw(); }), m.temp ? note('Бул ўақытша аккаунт: басқа қурылмада оған кире алмайсыз. Өширип, турақлы аккаунт пенен кириң.') : null);
    if (!step) return put(el('small', {}, 'Телефон менен компьютерде мағлыўмат бирдей болыўы ушын синхронлаўды қосың.'), el('em'), btn('Синхронлаўды қосыў', () => { step = 1; draw(); cloud.ready().then(async () => { who = cloud.signedIn() ? await cloud.user().catch(() => null) : null; step = 2; draw(); }).catch(e => { step = 0; draw(); say({ say: 1, message: why(e) }); }); }));
    const ok = who && !who.is_temp, link = el('a', { href: 'https://developer.puter.com', target: '_blank', rel: 'noopener' }, 'Powered by Puter');
    put(el('p', {}, 'Буйыртпалар, склад, баҳалар, жойбарлар ҳәм өз панеллериңиз Puter (puter.com) хызметиндеги сизиң аккаунтыңызда сақланады. Аккаунт бийпул. Телефонда да, компьютерде де усы түймени басып, бир аккаунт пенен кириң. ', link),
      who?.is_temp ? note('Ҳәзир ўақытша аккаунт пенен кирилген, ол басқа қурылмада ислемейди. Турақлы аккаунт ашың ямаса өз аккаунтыңыз бенен кириң.') : null, el('em'), btn('Бийкарлаў', () => { step = 0; draw(); }),
      ...(step < 2 ? [el('small', {}, 'Жүкленип атыр…')] : ok ? [btn('Басқа аккаунт', () => login({ request_auth: true })), btn(`«${who.username}» менен даўам етиў`, () => { step = 0; SY.on(); }, 'go')] : [btn('Puter аккаунты менен кириў', () => login(who ? { request_auth: true } : undefined), 'go')]));
  }
  hook = () => SY.soon(); draw(); if (SY.meta().on) setTimeout(SY.run, 2500);
  setInterval(() => { if (!document.hidden) SY.run(); }, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) SY.soon(300); });
  const PAGE = { orders, stock, profit, prices, calc };
  const nav = (host, f) => host.replaceChildren(...TABS.map(([k, n, s]) => { const b = el('button', { type: 'button', onclick: () => f(k) }, icon(k), ...(s ? [el('span', { className: 'lg' }, n), el('span', { className: 'sh' }, s)] : [el('span', {}, n)])); if (s) b.setAttribute('aria-label', n); b.dataset.k = k; return b; }));
  const mark = () => { for (const b of $('ktabs').children) b.setAttribute('aria-pressed', b.dataset.k === tab); box.setAttribute('aria-label', TABS.find(t => t[0] === tab)[1]); };
  const open = k => { tab = k; q = ''; mark(); try { PAGE[k](); } catch (e) { say(e); } if (!box.open) { box.showModal(); box.scrollTop = 0; SY.soon(200); } };
  nav($('kbar'), open); nav($('ktabs'), open); $('ksx').onclick = () => box.close();
  return { open, order: () => { open('orders'); fromBill(); }, sync, soon: () => SY.soon(), on: () => !!SY.meta().on, link: () => { open('orders'); bar.scrollIntoView({ block: 'end' }); bar.querySelector('button')?.focus(); } };
}
