/* TAYHU 3D — iBox skladınan bambuk panellerdi alıw («Dekor» hám «A-Bazar» skladları).
   Tek oqıydı: kiriw (POST user/login), shıǵıw hám GET sorawlar — iBox-qa hesh nárse jazılmaydı.
   Sorawlar sayttaǵı «Sklad» baǵdarlamasınıki menen birdey: core/directory (skladlar dizimi),
   report/days-in-stock/by-product (qaldıq, hár sklad bólek; filters — JSON qatar).
   Kiriw belgisi (token) usı brauzerde saqlanadı (`tayhu3d-ibox`), parol saqlanbaydı.
   Usı brauzerde sayttaǵı «Sklad», «Esap» yamasa «Laminat / Esikler / Bahalar» betleriniń birine kirilgen bolsa (`OWNERS`),
   qayta kiriw soralmaydı — sol kiriw qollanıladı (bir sayt, bir localStorage). */
const HOST = 'neodoors.ibox.io', HOST_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(ibox\.io|iboxteam\.uz)$/, KEY = 'tayhu3d-ibox', OWNERS = ['sklad.ibox', 'neo-sawda-esap-ibox', 'satiw.ibox'], REPORT = 'report/days-in-stock/by-product';
const READ = new Set(['user/info', 'user/logout', 'core/directory', REPORT]);
const fail = (ib, status = 0) => Object.assign(new Error('iBox: ' + ib), { ib, status });
const get = k => { try { const o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : null; } catch { return null; } };
const mine = () => get(KEY) || {}, put = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* jeke rejim */ } };
const fils = a => (Array.isArray(a) ? a : []).filter(f => f && f.id != null).map(f => ({ id: f.id, name: String(f.name || f.id) }));

// kiriw: ózimizdiki, bolmasa sayttıń basqa baǵdarlamasınıki (shared); dead — iBox qabıl etpegen yamasa paydalanıwshı shıqqan sonday tokenler
function ses() {
  const my = mine(), fil = f => my.fil !== undefined && my.fil !== null ? my.fil : f;
  if (typeof my.token === 'string' && my.token) return { host: HOST, token: my.token, filial: fil(my.filial), user: my.user || '', filials: fils(my.filials) };
  const dead = Array.isArray(my.dead) ? my.dead : [];
  for (const k of OWNERS) { const o = get(k); if (o && typeof o.token === 'string' && o.token && !dead.includes(o.token) && HOST_RE.test(o.host || HOST)) return { host: o.host || HOST, token: o.token, filial: fil(o.filial), user: String(o.user || o.login || ''), filials: fils(o.filials), shared: true }; }
  return null;
}
function drop(s) { const my = mine(); if (s.shared) my.dead = [...(Array.isArray(my.dead) ? my.dead : []), s.token].slice(-8); else delete my.token; put(my); }

async function api(path, s, o = {}) {
  const post = path === 'user/login'; if (!post && (o.body || !READ.has(path))) throw new Error('iBox: tek oqıw — ' + path);
  if (!HOST_RE.test(s.host)) throw fail('host');
  const url = new URL(`https://${s.host}/api/${path}`);
  for (const [k, v] of Object.entries(o.params || {})) if (v !== undefined && v !== null) url.searchParams.set(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
  const headers = { Accept: 'application/json' }; if (post) headers['Content-Type'] = 'application/json'; if (s.token) headers.Authorization = 'Bearer ' + s.token;
  if (s.filial !== undefined && s.filial !== null && s.filial !== '') headers['Filial-Id'] = String(s.filial);
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 60000); let res, data = null;
  try { res = await fetch(url, { method: post ? 'POST' : 'GET', headers, body: post ? JSON.stringify(o.body) : undefined, signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); data = await res.json().catch(() => null); }
  catch { throw fail(ac.signal.aborted ? 'timeout' : 'net'); } finally { clearTimeout(tm); }
  if (!res.ok) { const st = res.status; if (st === 401 && !post) drop(s); throw fail(st === 401 ? 'auth' : st === 403 ? 'perm' : st === 402 ? 'pay' : 'http', st); }
  return data;
}
const need = () => ses() || (() => { throw fail('auth'); })();
const rowsOf = x => Array.isArray(x) ? x : Array.isArray(x?.data) ? x.data : Array.isArray(x?.data?.data) ? x.data.data : null;
const str = v => v === null || v === undefined ? '' : String(v).replace(/\s+/g, ' ').trim();
const numOf = v => typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'));
const person = u => u && typeof u === 'object' ? [u.first_name, u.last_name].filter(Boolean).join(' ') || u.name || u.login || u.email || u.phone || '' : '';

export const signed = () => !!ses(), user = () => ses()?.user || '', filials = () => ses()?.filials || [], filial = () => ses()?.filial ?? '';
export function setFilial(id) { put({ ...mine(), fil: id }); }
export async function login(name, pass) {
  const s = { host: HOST }; let r;
  try { r = await api('user/login', s, { body: { login: name, password: pass } }); } catch (e) { if ([400, 401, 404, 422].includes(e.status)) e.ib = 'login'; throw e; }
  const token = r && (r.token || r.data && r.data.token); if (!token || typeof token !== 'string') throw fail('login');
  const info = await api('user/info', { ...s, token }), fs = fils(info?.filials), def = fs.find(f => String(f.id) === String(info?.default_filial_id)) || fs[0], my = mine();
  delete my.dead; delete my.fil; put({ ...my, token, filial: def ? def.id : '', filials: fs, user: String(person(info?.user) || name) });
}
export function logout() { const s = ses(); if (!s) return; if (!s.shared) api('user/logout', s).catch(() => {}); drop(s); const my = mine(); delete my.fil; put(my); }

/* ---------- skladlar ---------- */
const WH_RE = /декор|dekor|decor|базар|bazar|бамбук|bambuk|bamboo/i;
export async function warehouses() {
  const s = need(), out = [];
  for (let pg = 1; pg <= 20; pg++) { const res = await api('core/directory', s, { params: { data: 'core_warehouse', per_page: 100, page: pg } }), a = rowsOf(res) || []; for (const w of a) if (w && w.id != null) out.push({ id: w.id, name: str(w.name || w.id) }); if (!a.length || !(+res?.last_page > pg)) break; }
  return out;
}
// tańlanǵan skladlar: aldın tańlanǵanı (atı boyınsha), bolmasa atında «dekor» yamasa «bazar» barları
export const picked = whs => { const w = mine().wh, a = Array.isArray(w) ? whs.filter(x => w.includes(x.name)) : []; return (a.length ? a : whs.filter(x => WH_RE.test(x.name))).map(x => x.id); };
export function pick(names) { put({ ...mine(), wh: names }); }

/* ---------- qaldıq ---------- */
async function report(s, wid, pt) {
  const params = { desc: 1, filters: { warehouse_ids: [wid] } }; if (pt !== undefined && pt !== null && pt !== '') params.price_type_id = pt;
  const res = await api(REPORT, s, { params }); let rows = rowsOf(res); if (!rows) throw fail('shape');
  Object.defineProperty(rows, 'pt', { value: res && typeof res === 'object' && !Array.isArray(res) && 'price_type' in res ? res.price_type : undefined, writable: true });
  const total = +res?.total;   // betlerge bólingen bolsa (házir iBox hámmesin birden beredi)
  if (total > rows.length && (res.last_page || res.current_page || res.per_page)) for (let pg = 2; rows.length < total && pg <= 200; pg++) { const more = rowsOf(await api(REPORT, s, { params: { ...params, page: pg } })) || []; if (!more.length || more[0]?.id !== undefined && more[0].id === rows[0]?.id) break; const pt = rows.pt; rows = rows.concat(more); Object.defineProperty(rows, 'pt', { value: pt }); }
  return rows;
}
const BAMB = /бамбук|bambuk|bamboo|tayhu|тайху/i;
/* pul — sayttaǵı «Sklad» baǵdarlamasındaǵıday oqıladı: san, «150 000 UZS» teksti, {income|total|amount, currency_code} yamasa solardıń dizimi.
   Valyuta belgisiz bolsa '' (shamalamaymız). Satıw bahası = expected_income / quantity (iBox usı esabatta bahanıń ózin bermeydi). */
export const curOf = x => { const s = str(x && typeof x === 'object' ? x.code || x.short_name || x.name : x).toLowerCase(); return !s ? '' : s.includes('$') || s === 'usd' ? 'USD' : s === 'uzs' || /^(су|сў|so)/.test(s) ? 'UZS' : /^[a-z]{3}$/.test(s) ? s.toUpperCase() : ''; };
function money(v, cur, keys) {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? { [cur]: v } : null;
  if (typeof v === 'string') { const m = v.match(/^\s*([^\d\s-]*)\s*(-?[\d\s\u00a0\u202f.,']*\d)\s*(\S*)\s*$/), t = m ? m[2].replace(/'/g, '').replace(/,(\d{3})(?=[,.]|$)/g, '$1') : '', n = m ? numOf((t.match(/\./g) || []).length > 1 ? t.replace(/\./g, '') : t) : NaN; return Number.isFinite(n) ? { [curOf(m[1] || m[3]) || cur]: n } : null; }
  if (Array.isArray(v)) { const out = {}; for (const x of v) { const m = money(x, cur, keys); if (m) for (const c in m) out[c] = (out[c] || 0) + m[c]; } return Object.keys(out).length ? out : null; }
  if (typeof v === 'object') { const c = curOf(v.currency_code || v.code || v.currency) || cur; for (const k of keys) { const m = v[k] === null || typeof v[k] === 'object' ? null : money(v[k], c, keys); if (m) return m; } }
  return null;
}
const SUB = ['data', 'children', 'currencies', 'values', 'items'], INC = ['income', 'total', 'amount', 'value', 'sum', 'price'];
function income(r) {
  const rc = curOf(r.currency_code), out = money(r.expected_income, rc, INC) || {};
  if (!Object.keys(out).length) for (const k of SUB) { const a = r[k]; if (Array.isArray(a) && a.length && a.every(x => x && typeof x === 'object' && (x.currency_code || x.code))) { for (const x of a) { const n = numOf(x.income); if (Number.isFinite(n)) { const c = curOf(x.currency_code || x.code); out[c] = (out[c] || 0) + n; } } break; } }
  return out;
}
// bir tovar hár valyuta ushın bólek qatarda keliwi múmkin — sanı birinshisinen alınadı
export function parse(rows) {
  const m = new Map();
  for (const r of rows || []) {
    if (!r || typeof r !== 'object') continue; const p = r.product && typeof r.product === 'object' ? r.product : {}, name = str(r.name ?? r.product_name ?? p.name); if (!name) continue;
    const key = String(r.id ?? r.product_id ?? name), inc = income(r); if (m.has(key)) { const o = m.get(key).inc; for (const c in inc) if (!(c in o)) o[c] = inc[c]; continue; } const q = numOf(r.quantity), cat = str(r.product_category_name) || str(r.product_group_name);
    m.set(key, { key, name, sku: str(r.sku ?? p.sku ?? r.vendor_code), cat, unit: str(r.unit_short_name ?? r.unit?.short_name ?? r.unit?.name ?? p.unit_short_name), q: Number.isFinite(q) ? Math.max(0, +q.toFixed(3)) : 0, inc, bamb: BAMB.test([cat, r.product_group_name, r.product_brand_name, name].map(str).join(' ')) });
  }
  return [...m.values()];
}
export const stock = async wid => parse(await report(need(), wid));
/* ---------- satıw bahaları ---------- */
// baha túrleri (iBox-taǵı «Тип цены», satıwda qollanılatuǵınları) hám kompaniyanıń ádettegi satıw baha túri
export async function priceTypes() {
  const s = need(), a = rowsOf(await api('core/directory', s, { params: { data: 'product_price_type', use_in_sale: 1, per_page: 100, page: 1 } })) || [], info = await api('user/info', s).catch(e => { if (e.ib === 'auth') throw e; return null; }), c = info?.config || {}, g = info?.global_config || {}, d = c.default_sale_price_type;
  return { list: a.filter(x => x && x.id != null).map(x => ({ id: x.id, name: str(x.name || x.id) })), def: d && typeof d === 'object' ? d.id : d ?? null, cur: curOf(g.base_currency) || curOf(g.main_currency) || curOf(c.default_currency) };
}
export const pickedType = () => mine().pt ?? null;
export function pickType(id) { put({ ...mine(), pt: id }); }
// bir skladtıń tovarları bahası menen: sale — {valyuta: 1 dana bahası}; pt — iBox qaysı baha túri boyınsha sanaǵanı (null — satıw bahası emes, ózindik baha)
export async function priced(wid, pt, cur = '') {
  const rows = await report(need(), wid, pt), items = parse(rows);
  for (const it of items) { it.sale = {}; if (it.q > 0) for (const c in it.inc) { const v = it.inc[c] / it.q; if (Number.isFinite(v) && v > 0) it.sale[c || cur] = v; } }
  return { items, pt: rows.pt };
}

/* ---------- katalog penen sáykeslendiriw ---------- */
// «B-227», «B 227», «В-227» (kirill), «Б227», «B-286-1» → ['b-286-1', 'b-286']; kirill háripinen keyin bos orın bolsa alınbaydı («в 5 мм»)
export function codes(text) {
  const out = [];
  for (const m of String(text).matchAll(/(?<![a-zа-яё0-9])(?:b\s*[-–—._]?\s*|[вб][-–—._]?)(\d{1,4})(?:\s*[-–—]\s*(\d)(?!\d))?(?!\d)/gi)) { if (m[2]) out.push(`b-${m[1]}-${m[2]}`); out.push('b-' + m[1]); }
  return out;
}
// per: [{wh, items}] → tek bambuk paneller, hár katalog materialı bir qatar (skladlar qosıladı); katalogta joqları — óz atı menen
export function merge(per, has) {
  const m = new Map(), cats = new Map(); let other = 0;
  for (const { wh, items } of per) for (const it of items) {
    if (!it.bamb) { other++; if (it.cat) cats.set(it.cat, (cats.get(it.cat) || 0) + 1); continue; }
    const id = codes(it.sku + ' ' + it.name).find(has), k = id || 'ibox:' + it.name.toLowerCase().slice(0, 150);
    const x = m.get(k) || { id: k, known: !!id, name: it.name, src: [], q: 0, by: {}, unit: it.unit }; m.set(k, x);
    if (!x.src.includes(it.name)) x.src.push(it.name); if (it.sale) for (const c in it.sale) if (!(c in (x.sale ||= {}))) x.sale[c] = it.sale[c]; x.q = +(x.q + it.q).toFixed(3); x.by[wh] = +((x.by[wh] || 0) + it.q).toFixed(3);
  }
  const ord = new Intl.Collator('ru', { numeric: true });
  return { list: [...m.values()].sort((a, b) => b.known - a.known || ord.compare(a.known ? a.id : a.name, b.known ? b.id : b.name)), other, cats: [...cats].sort((a, b) => b[1] - a[1]).map(c => c[0]) };
}
