/* TAYHU 3D — smeta hám joybarlar. Baha hám joybarlar tek usı brauzerde saqlanadı. */
const $ = id => document.getElementById(id);
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
export const num = s => { const v = parseFloat(String(s ?? '').replace(/[\s\u00a0]/g, '').replace(',', '.')); return Number.isFinite(v) && v > 0 ? v : 0; };
const num1 = v => String(+(+v).toFixed(1)).replace('.', ',');
export const money = n => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ' ');
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* jeke rejim */ } };

export const rates = { price: {}, work: 0, ...get('tayhu3d-rates', {}) };
rates.cut = { kerf: 0, spare: 0, panel: 3000, rail: 2900, ...rates.cut };   // kesiw kartası: ara izi, zapas %, list hám reyka uzınlıǵı (mm)
export const keep = () => put('tayhu3d-rates', rates);
export const blank = () => ({ name: '', tel: '', ship: 0, extra: 0, off: 0 });
// items: [{id,name,n}], area m²
export function total(items, area, c) {
  const rows = items.map(x => ({ ...x, price: rates.price[x.id] || 0, sum: x.n * (rates.price[x.id] || 0) })), mat = rows.reduce((a, r) => a + r.sum, 0), work = area * rates.work;
  const all = mat + work + c.ship + c.extra, off = all * Math.min(100, c.off) / 100; return { rows, mat, work, all, off, sum: Math.round(all - off), miss: rows.filter(r => !r.price).map(r => r.name) };
}

// ctx: {info()→{items,area,title,size,link}, image()→url, client()→object, toast}
export function smeta(ctx) {
  const field = (label, val, set, o = {}) => { const i = el('input', { value: val, autocomplete: 'off', ...(o.text ? { maxLength: 80, type: o.tel ? 'tel' : 'text' } : { inputMode: 'decimal', placeholder: '0' }) }); i.oninput = () => { set(o.text ? i.value : num(i.value)); sums(); }; if (!o.text) i.onblur = () => { const n = num(i.value); i.value = n ? (o.pct ? String(n).replace('.', ',') : money(n)) : ''; }; return el('label', { className: 'fld' }, el('span', {}, label), i); };
  const m = n => n ? money(n) : '';
  let info;
  const calc = () => total(info.items, info.area, ctx.client());
  function sums() {
    put('tayhu3d-rates', rates); const t = calc();
    $('smsum').replaceChildren(...[['Материал', t.mat], ['Жумыс', t.work], ['Жеткизиў', ctx.client().ship], ['Қосымша', ctx.client().extra], ['Жеңиллик', -t.off]].filter(r => Math.abs(r[1]) >= .5).map(([k, v]) => el('li', {}, el('span', {}, k), el('b', {}, (v < 0 ? '−' : '') + money(Math.abs(v))))), el('li', { className: 'all' }, el('span', {}, 'Жәми'), el('b', {}, money(t.sum) + ' сум')));
    $('smmiss').hidden = !t.miss.length; $('smmiss').textContent = 'Баҳасы жазылмаған: ' + t.miss.join(', ');
  }
  function open() {
    info = ctx.info(); const c = ctx.client();
    $('smhead').textContent = `${info.title} · ${info.size}`;
    $('smrows').replaceChildren(...info.items.map(x => field(`${x.name} · ${num1(x.n)} ${x.unit || 'дана'}`, m(rates.price[x.id]), v => { rates.price[x.id] = v; })));
    $('smrest').replaceChildren(field(`Жумыс, 1 м² (${String(info.area.toFixed(1)).replace('.', ',')} м²)`, m(rates.work), v => { rates.work = v; }), field('Жеткизиў', m(c.ship), v => { c.ship = v; }), field('Профиль, LED, қосымша', m(c.extra), v => { c.extra = v; }), field('Жеңиллик, %', c.off || '', v => { c.off = Math.min(100, v); }, { pct: 1 }));
    $('smwho').replaceChildren(field('Клиент', c.name, v => { c.name = v; }, { text: 1 }), field('Телефон', c.tel, v => { c.tel = v; }, { text: 1, tel: 1 }));
    sums(); if (!$('sm').open) $('sm').showModal();
  }
  const text = () => { const t = calc(), c = ctx.client(); return ['TAYHU · смета', c.name && 'Клиент: ' + c.name, info.title, info.size, '', ...t.rows.map(r => `${r.name}: ${num1(r.n)} ${r.unit || 'дана'}` + (r.price ? ` × ${money(r.price)} = ${money(r.sum)}` : '')), t.work >= .5 && 'Жумыс: ' + money(t.work), c.ship && 'Жеткизиў: ' + money(c.ship), c.extra && 'Қосымша: ' + money(c.extra), t.off >= .5 && `Жеңиллик ${String(c.off).replace('.', ',')}%: −${money(t.off)}`, `Жәми: ${money(t.sum)} сум`, t.miss.length && 'Баҳасы жазылмаған: ' + t.miss.join(', '), info.link && '\n' + info.link].filter(x => x || x === '').join('\n'); };
  $('smeta').onclick = open; $('smclose').onclick = () => $('sm').close();
  $('smsend').onclick = async () => { try { if (navigator.share) await navigator.share({ text: text() }); else { await navigator.clipboard.writeText(text()); ctx.toast('Смета тексти көширилди. Telegram ға қойып жибериң.'); } } catch (e) { if (e.name !== 'AbortError') ctx.toast('Жиберилмеди. «PDF / басып шығарыў» түймесин басың.'); } };
  $('smprint').onclick = async () => {
    const t = calc(), c = ctx.client(), im = el('img', { src: ctx.image(), alt: '' }), row = (...a) => el('tr', {}, ...a.map(x => el('td', {}, x)));
    const sum = (k, v) => row(k, '', '', v);
    $('paper').replaceChildren(el('h1', {}, 'TAYHU · смета'), el('p', {}, new Date().toLocaleDateString('ru-RU') + (c.name ? ' · Клиент: ' + c.name : '') + (c.tel ? ' · ' + c.tel : '')), im, el('p', {}, `${info.title} · ${info.size}`),
      el('table', {}, el('thead', {}, el('tr', {}, ...['Аты', 'Саны', 'Баҳасы', 'Сумма'].map(x => el('th', {}, x)))), el('tbody', {}, ...t.rows.map(r => row(r.name, r.unit && r.unit !== 'дана' ? `${num1(r.n)} ${r.unit}` : String(r.n), r.price ? money(r.price) : '—', r.price ? money(r.sum) : '—')), ...(t.work >= .5 ? [row('Жумыс, м²', info.area.toFixed(1).replace('.', ','), money(rates.work), money(t.work))] : []), ...(c.ship ? [sum('Жеткизиў', money(c.ship))] : []), ...(c.extra ? [sum('Профиль, LED, қосымша', money(c.extra))] : []), ...(t.off >= .5 ? [sum(`Жеңиллик ${String(c.off).replace('.', ',')}%`, '−' + money(t.off))] : []))),
      el('p', { className: 'sum' }, 'Жәми: ' + money(t.sum) + ' сум'), ...(t.miss.length ? [el('p', {}, 'Баҳасы жазылмаған: ' + t.miss.join(', '))] : []));
    await im.decode().catch(() => {}); print();
  };
  return { total: () => { info = ctx.info(); return calc().sum; }, bill: () => { info = ctx.info(); const t = calc(), c = ctx.client(), serv = Math.round(t.work) + c.ship + c.extra; return { items: info.items, title: `${info.title} · ${info.size}`, client: c.name, tel: c.tel, serv, off: Math.max(0, Math.round(t.mat) + serv - t.sum) }; } };
}

/* ---------- joybarlar: IndexedDB ---------- */
let db;
const base = () => db ||= new Promise((ok, no) => { const r = indexedDB.open('tayhu3d', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; no(r.error); }; });
const run = async (mode, f) => { const d = await base(); return new Promise((ok, no) => { const t = d.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
// basqa qurılmadan kelgen joybar: tek belgili maydanlar alınadı
const DEAD = 'tayhu3d-prdel', str = (v, n) => typeof v === 'string' && v.length <= n, flat = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).filter(([k, v]) => /^\w{1,16}$/.test(k) && (str(v, 60000) || typeof v === 'boolean' || Number.isFinite(v)))) : {};
const jpg = v => typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
function guest(p, id, t) {
  if (!p || typeof p !== 'object' || p.id !== id || !str(p.name, 200) || !jpg(p.thumb)) return null; const o = p.own;
  const own = o && jpg(o.photo) && Array.isArray(o.q) && Array.isArray(o.strokes) && JSON.stringify([o.q, o.strokes]).length < 4e5 ? { photo: o.photo, q: o.q, strokes: o.strokes } : null;
  return { id, name: p.name, t, S: flat(p.S), own, client: flat(p.client), sum: Number.isFinite(p.sum) ? p.sum : 0, thumb: p.thumb };
}
// ctx: {pack()→{S,own,client,thumb,sum}, open(p), name(), toast, changed()}
export function projects(ctx) {
  let cur = null;
  async function list() {
    const a = (await run('readonly', s => s.getAll())).sort((x, y) => y.t - x.t);
    $('prlist').replaceChildren(...(a.length ? a.map(p => {
      const del = el('button', { type: 'button', onclick: async () => { if (!del.sure) { del.sure = 1; del.textContent = 'Анық өширейин бе?'; setTimeout(() => { del.sure = 0; del.textContent = 'Өшириў'; }, 4000); return; } try { await run('readwrite', s => s.delete(p.id)); put(DEAD, { ...get(DEAD, {}), [p.id]: Date.now() }); if (cur === p.id) cur = null; await list(); ctx.changed?.(); } catch { ctx.toast('Өшпеди. Қайта басып көриң.'); } } }, 'Өшириў');
      return el('li', {}, el('img', { src: p.thumb, alt: '' }), el('div', {}, el('b', {}, p.name), el('small', {}, new Date(p.t).toLocaleDateString('ru-RU') + (p.sum ? ' · ' + money(p.sum) + ' сум' : ''))), el('button', { type: 'button', className: 'go', onclick: async () => { try { await ctx.open(p); cur = p.id; $('pr').close(); } catch { ctx.toast('Жойбар ашылмады.'); } } }, 'Ашыў'), del);
    }) : [el('li', { className: 'none' }, 'Еле жойбар жоқ. Дизайнды таңлап, аты менен сақлаң.')]));
    const on = ctx.cloud?.(); $('prsy').replaceChildren(on ? '☁ Синхронлаў қосылған: жойбарлар телефон менен компьютерде бирдей болады.' : 'Жойбарлар ҳәзир тек усы қурылмада сақланады. Телефон менен компьютерде бирдей болыўы ушын синхронлаўды қосың.', ...(on ? [] : [el('button', { type: 'button', onclick: () => { $('pr').close(); ctx.cloudOn(); } }, 'Синхронлаўды қосыў')]));
    const c = a.find(p => p.id === cur); $('prsave').textContent = c ? 'Жаңалап сақлаў' : 'Сақлаў'; $('prnew').hidden = !c; return c;
  }
  async function save(id) {
    try { const p = { id: id || crypto.randomUUID?.() || String(Date.now()), name: $('prname').value.trim() || ctx.name(), t: Date.now(), ...await ctx.pack() }; await run('readwrite', s => s.put(p)); cur = p.id; await list(); ctx.toast('Жойбар сақланды: ' + p.name); ctx.changed?.(); }
    catch (e) { console.warn(e); ctx.toast('Сақланбады: браузерде орын жоқ ямаса жеке режим.'); }
  }
  $('proj').onclick = async () => { try { const c = await list(); $('prname').value = c ? c.name : ctx.name(); $('pr').showModal(); } catch { ctx.toast('Бул браузерде жойбар сақлаў ислемейди (жеке режим болыўы мүмкин).'); } };
  $('prform').onsubmit = e => { e.preventDefault(); save(cur); }; $('prnew').onclick = () => save(null); $('prclose').onclick = () => $('pr').close();
  const fresh = () => { if ($('pr').open) list().catch(() => {}); };
  // sinxronlaw ushın (sync.js shelf)
  return { shelf: { name: 'pr', list: async () => (await run('readonly', s => s.getAll())).map(p => ({ id: p.id, t: p.t })), text: async id => JSON.stringify(await run('readonly', s => s.get(id))),
    put: async (id, text, t) => { const p = guest(JSON.parse(text), id, t); if (!p) return false; await run('readwrite', s => s.put(p)); fresh(); return true; },
    drop: async id => { await run('readwrite', s => s.delete(id)); if (cur === id) cur = null; fresh(); }, dead: () => get(DEAD, {}), bury: m => put(DEAD, m) } };
}
