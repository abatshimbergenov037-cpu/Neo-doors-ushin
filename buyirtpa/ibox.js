/* Neo Doors буйыртпалар — iBox пенен байланыс.
   iBox сайтының өз API-ы қолланылады (сайттағы «Склад», «Есабат» программалары сыяқлы):
     user/login → токен, user/info → филиаллар ҳәм тийкарғы валюта,
     core/currency → валюталар (сум, доллар), core/directory → товар категориялары ҳәм баҳа түрлери,
     product/product → товарлар ҳәм сатыў баҳалары,
     core/exchange-rate/by-near-date → валюта курсы,
     outlet/client/debtors → клиентлердиң қарызлары («Должники»).
   iBox-қа тек еки нәрсе жазылады, екеўи де пайдаланыўшы «Жибериў» түймесин басқанда ғана:
     POST document/order → клиент буйыртпасы («Заказ»), POST outlet/client → жаңа клиент.
   Буйыртпа денеси iBox сайтының өз «Заказ» формасы жиберетуғын денедей дүзилген. */
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.IBX = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEF_HOST = 'neodoors.ibox.io';
  const HOST_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(ibox\.io|iboxteam\.uz)$/;
  const READ = new Set(['user/info', 'user/logout', 'core/directory', 'core/currency', 'product/product', 'core/exchange-rate/by-near-date', 'outlet/client/debtors']);
  const WRITE = new Set(['document/order', 'outlet/client']);

  const err = (code, status, info) => Object.assign(new Error('iBox: ' + code), { ib: code, status, info });
  const str = v => (v === undefined || v === null ? '' : String(v)).replace(/\s+/g, ' ').trim();
  function num(v) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    if (typeof v !== 'string') return null;
    let s = v.replace(/[\s\u00a0\u202f']/g, '').replace(/[−–]/g, '-');
    if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.');
    else s = s.replace(/,/g, '');
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : null;
  }
  const numLead = v => {
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    const m = String(v === undefined || v === null ? '' : v).match(/^\s*-?[\d\s\u00a0.,]*\d/);
    return m ? num(m[0]) : null;
  };
  function curOf(x) {
    if (!x) return '';
    if (typeof x === 'object') return curOf(x.code || x.short_name || x.name || x.symbol);
    const s = String(x).trim().toLowerCase();
    if (/^(uzs|sum|so'?m|сум|сўм|сом)\.?$/.test(s)) return 'UZS';
    if (/^(usd|\$|у\.?е\.?|доллар)$/.test(s)) return 'USD';
    return /^[a-z]{3}$/.test(s) ? s.toUpperCase() : '';
  }
  const rowsOf = x => (Array.isArray(x) ? x : x && Array.isArray(x.data) ? x.data : x && x.data && Array.isArray(x.data.data) ? x.data.data : null);

  // axios сыяқлы: {filters: {active: [true]}} → filters[active][]=1
  function addParams(sp, v, key) {
    if (v === undefined || v === null) return;
    if (Array.isArray(v)) { for (const x of v) addParams(sp, x, key + '[]'); return; }
    if (typeof v === 'object') { for (const k of Object.keys(v)) addParams(sp, v[k], key ? `${key}[${k}]` : k); return; }
    sp.append(key, typeof v === 'boolean' ? (v ? '1' : '0') : String(v));
  }

  async function api(path, o = {}) {
    const post = path === 'user/login' || (o.write === true && WRITE.has(path));
    if (!post && (o.body || !READ.has(path))) throw new Error('iBox: рухсат етилмеген жол — ' + path);
    const host = o.host || DEF_HOST;
    if (!HOST_RE.test(host)) throw err('host');
    const url = new URL(`https://${host}/api/${path}`);
    for (const [k, v] of Object.entries(o.params || {})) addParams(url.searchParams, v, k);
    // дизим сүзгишлери iBox сайтындағыдай JSON қатар болып жибериледи
    for (const [k, v] of Object.entries(o.json || {})) if (v !== undefined && v !== null) url.searchParams.set(k, JSON.stringify(v));
    const headers = { Accept: 'application/json' };
    if (post) headers['Content-Type'] = 'application/json';
    if (o.token) headers.Authorization = 'Bearer ' + o.token;
    if (o.filial !== undefined && o.filial !== null && o.filial !== '') headers['Filial-Id'] = String(o.filial);
    const ac = new AbortController();
    const tm = setTimeout(() => ac.abort(), o.timeout || 60000);
    let res, data = null;
    try {
      res = await fetch(url, {
        method: post ? 'POST' : 'GET', headers, body: post ? JSON.stringify(o.body || {}) : undefined,
        signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
      });
      data = await res.json().catch(() => null);
    } catch (e) {
      throw err(ac.signal.aborted ? 'timeout' : 'net');
    } finally { clearTimeout(tm); }
    if (!res.ok) {
      const st = res.status;
      let msg = data && typeof data.message === 'string' ? data.message.slice(0, 200) : '';
      // 422: {message, errors: {field: [..]}}
      if (data && data.errors && typeof data.errors === 'object') {
        const l = Object.entries(data.errors).map(([k, v]) => k + ': ' + (Array.isArray(v) ? v[0] : v)).slice(0, 6).join('; ');
        if (l) msg = (msg ? msg + ' — ' : '') + l.slice(0, 400);
      }
      throw err(st === 401 ? 'auth' : st === 403 ? 'perm' : st === 402 ? 'pay' : st === 404 ? 'none' : 'http', st, msg);
    }
    if (data && data.error && typeof data.error !== 'object') throw err('http', res.status, typeof data.error === 'string' ? data.error : '');
    return data;
  }

  /* ---------- кириў ---------- */
  const userName = u => (u && typeof u === 'object' && ([u.first_name, u.last_name].filter(Boolean).join(' ') || u.name || u.login || u.email || u.phone)) || '';
  async function login(host, loginName, password) {
    let r;
    try { r = await api('user/login', { host, body: { login: loginName, password } }); } catch (e) {
      if ([400, 401, 404, 422].includes(e.status)) e.ib = 'login';
      throw e;
    }
    const token = r && (r.token || (r.data && r.data.token));
    if (!token || typeof token !== 'string') throw err('login');
    return token;
  }
  async function info(o) {
    const x = await api('user/info', o);
    if (!x || typeof x !== 'object') throw err('shape', 0, 'user/info');
    const g = x.global_config || {}, c = x.config || {}, u = x.user || {};
    const idOf = v => (v && typeof v === 'object' ? v.id : v) ?? null;
    const on = v => v === true || v === 1 || v === '1';
    return {
      userId: u.id ?? null, admin: on(u.is_superadmin),
      // рухсатлар: {'document.order.create': true, …}; қатар болмаса тексерилмейди
      access: x.access && typeof x.access === 'object' && !Array.isArray(x.access) ? x.access : null,
      cfg: {
        wh: idOf(c.default_warehouse), cur: idOf(c.default_currency), status: idOf(c.default_order_status),
        statuses: on(c.use_order_statuses), reserve: c.default_order_reserve === undefined || c.default_order_reserve === null ? true : on(c.default_order_reserve),
        ptype: idOf(c.default_sale_price_type),
      },
      user: str(userName(x.user)),
      filials: (Array.isArray(x.filials) ? x.filials : []).filter(f => f && f.id != null).map(f => ({ id: f.id, name: str(f.name || f.id) })),
      def: x.default_filial_id,
      base: curOf(g.base_currency) || curOf(g.main_currency) || curOf(c.base_currency) || curOf(c.main_currency) || curOf(c.default_currency) || '',
    };
  }
  const logout = o => api('user/logout', o).catch(() => {});

  /* ---------- анықламалар ---------- */
  // бетлеп оқыў (iBox сайтындағыдай: per_page ≤ 500)
  async function pages(path, o, params, per, max = 100, json) {
    let rows = [];
    for (let pg = 1; pg <= max; pg++) {
      const res = await api(path, { ...o, params: { ...params, per_page: per, page: pg }, json });
      const r = rowsOf(res);
      if (!r) throw err('shape', 0, path + ': ' + (res && typeof res === 'object' ? Object.keys(res).join(', ') : typeof res));
      if (pg > 1 && r.length && rows.length && r[0] && r[0].id !== undefined && r[0].id === rows[0].id) break; // бетлеў жоқ: сол беттиң өзи қайтты
      rows = rows.concat(r);
      const total = +(res && res.total), last = +(res && res.last_page);
      if (!r.length || (total ? rows.length >= total : last ? pg >= last : r.length < (+(res && res.per_page) || per))) break;
    }
    return rows;
  }
  // валюталар: {UZS: {id, rate}, USD: {id, rate}}; rate — iBox қатарында курс болса ғана
  async function currencies(o) {
    const rows = await pages('core/currency', o, {}, 100, 5);
    const m = {};
    for (const r of rows) {
      const c = curOf(r && (r.code || r.short_name || r.name));
      if (!c || r.id == null || m[c]) continue;
      const rt = num(r.default_exchange_rate ?? r.rate ?? r.exchange_rate ?? null), ty = +r.exchange_rate_type === -1 ? -1 : 1;
      m[c] = { id: r.id, base: r.is_base === true || r.is_base === 1, rate: rt && rt > 0 ? (ty === -1 ? 1 / rt : rt) : 0 };
    }
    return m;
  }
  // анықлама дизими: data = 'product_category', 'product_price_type', …
  async function dir(o, data, extra) {
    const rows = await pages('core/directory', o, { data, ...extra }, 100, 20);
    return rows.filter(w => w && w.id != null && w.active !== false && w.active !== 0).map(w => ({ id: w.id, name: str(w.name || w.id) }));
  }
  const categories = o => dir(o, 'product_category');
  const warehouses = o => dir(o, 'core_warehouse');
  // усы күнги курс: {rate, type}; type 1 → «1 валюта = rate тийкарғы валюта», −1 → керисинше
  async function rateNear(o, currencyId, date) {
    const x = await api('core/exchange-rate/by-near-date', { ...o, params: { date: date || new Date().toISOString(), currency_id: currencyId } });
    const d = x && x.rate === undefined && x.data && typeof x.data === 'object' ? x.data : x;
    const rate = num(d && d.rate);
    return rate && rate > 0 ? { rate, type: +d.type === -1 ? -1 : 1 } : null;
  }

  /* ---------- қарызлар ---------- */
  // қалдық: [{balance, currency_code}], «-1 500 000 UZS, -200 USD» тексти, сан ямаса {UZS: n}
  function balances(v, cur) {
    const out = {};
    const add = (n, c) => { if (n) { c = curOf(c) || cur || ''; out[c] = (out[c] || 0) + n; } };
    if (Array.isArray(v)) for (const x of v) { if (x && typeof x === 'object') add(num(x.balance ?? x.amount ?? x.total), x.currency_code ?? x.code ?? x.currency); }
    else if (typeof v === 'string') for (const part of v.split(/,\s+|;\s*/)) { const m = part.trim().match(/^([+\-−–]?[\d\s\u00a0.,]+)\s*(.*)$/); if (m) add(num(m[1]), m[2]); }
    else if (typeof v === 'number') add(v, cur);
    else if (v && typeof v === 'object') for (const [c, n] of Object.entries(v)) add(num(n), c);
    return out;
  }
  // «Должники» қатарлары → [{id, name, phone, date, bal: {UZS, USD}}]; bal оң болса — клиент бизге қарыз
  function debtRows(rows, cur) {
    // iBox-та бизге қарыз көбинесе минус пенен келеди: көпшилик белгиге қарап оңға аўдарамыз
    let pos = 0, neg = 0;
    const raw = [];
    for (const r of rows || []) {
      if (!r || typeof r !== 'object') continue;
      const cp = r.counter_party && typeof r.counter_party === 'object' ? r.counter_party : {};
      const name = str(r.name || r.counter_party_name || cp.name);
      if (!name) continue;
      const bal = balances(r.total ?? r.balances ?? r.balance, curOf(r.currency_code) || cur);
      const sg = Object.values(bal).reduce((a, n) => a + Math.sign(n), 0);
      if (sg > 0) pos++; else if (sg < 0) neg++;
      const ph = r.main_phone ?? r.phone ?? r.phone_number ?? (Array.isArray(r.phones) ? r.phones[0] : r.phones) ?? cp.phone;
      const dt = str(r.last_payment_date || r.last_transaction_date || '').match(/^(\d{4}-\d{2}-\d{2})/);
      raw.push({ id: r.id ?? null, name, phone: str(ph && typeof ph === 'object' ? ph.phone || ph.number : ph), date: dt ? dt[1] : '', bal });
    }
    const k = neg > pos ? -1 : 1, seen = new Set(), out = [];
    for (const d of raw) {
      if (d.id != null) { if (seen.has(d.id)) continue; seen.add(d.id); }
      for (const c of Object.keys(d.bal)) { d.bal[c] *= k; if (!(d.bal[c] > 0.004)) delete d.bal[c]; }
      if (Object.keys(d.bal).length) out.push(d);
    }
    return out;
  }
  async function debtors(o, cur) {
    let rows = null, e1 = null;
    // iBox «Должники» бети сыяқлы: қарым-қатнас 1 клиент, 2 поставщик, 4 екеўи де
    try { rows = await pages('outlet/client/debtors', o, { sort_by: 'counter_party.due_date', available: 1 }, 500, 100, { filters: { relation_types: [1, 2, 4] } }); } catch (e) { if (e.ib === 'auth') throw e; e1 = e; }
    if (!rows || !rows.length) {
      try { const r2 = await pages('outlet/client/debtors', o, {}, 500, 100); if (r2.length || !rows) rows = r2; } catch (e) { if (e.ib === 'auth' || !rows) throw e.ib === 'auth' ? e : e1 || e; }
    }
    return debtRows(rows, cur);
  }

  /* ---------- клиентлер ---------- */
  // iBox-тағы клиент таңлаў қутысы сыяқлы излейди (кеминде 2 ҳәрип)
  async function clients(o, search) {
    const q = str(search);
    if (q.length < 2) return [];
    const res = await api('core/directory', { ...o, params: { data: 'outlet_client', per_page: 35, page: 1, search: q } });
    return (rowsOf(res) || []).filter(r => r && r.id != null).map(r => ({
      id: r.id, name: str(r.name || (r.counter_party && r.counter_party.name) || r['counter_party.name'] || r.id),
      phone: str(r.main_phone || r.phone || ''), addr: str(r.address || ''),
    }));
  }
  // жаңа клиент (жеке адам): iBox-тың клиент формасындағы әдеттеги мәнислер менен
  async function createClient(o, c) {
    const name = str(c.name);
    if (!name) throw err('shape', 0, 'клиент аты жоқ');
    const r = await api('outlet/client', { ...o, write: true, body: {
      name, main_phone: str(c.phone) || null, address: str(c.addr) || null, as_client: true, as_supplier: false,
      counter_party: { type: 3, name }, outlet_contacts: [], initial_balances: [], routes: [],
      outlet_category_id: null, outlet_district_id: null, order: 0, in_black_list: false, no_cashback: false,
    } });
    const d = r && r.id == null && r.data && typeof r.data === 'object' ? r.data : r;
    if (!d || d.id == null) throw err('shape', 0, 'outlet/client');
    return { id: d.id, name: str(d.name || name) };
  }

  /* ---------- буйыртпа ---------- */
  const ORDER_ST = { draft: 41, pending: 42, accepted: 43 };
  const r2 = v => Math.round(v * 100) / 100;
  // d: {outletId, date, status, currencyId, rate:{rate,type}|null, warehouseId, userId, reserve, comment, address, shipDate, lines:[{productId, qty, price, priceTypeId, comment}]}
  function orderBody(d) {
    const b = {
      number: null, comment: str(d.comment) || null, total_cashback: null, delivery_address: str(d.address) || null,
      outlet_id: d.outletId, sales_user_id: d.userId ?? null, broker_id: null, delivery_user_id: null, contract_id: null, tag_id: null, sales_channel_id: null,
      status: d.status, payment_type_id: null, preferred_shipment_date: d.shipDate || null,
      received_payments: [], currency_id: d.currencyId, date: d.date || new Date().toISOString(),
      delivery_gps_lat: null, delivery_gps_lon: null, is_reserved: d.reserve !== false, promotions: [],
      order_details: d.lines.map(l => ({
        price_type_id: l.priceTypeId ?? null, price: l.price, product_id: l.productId, unit_id: null,
        quantity: l.qty, total: r2(l.price * l.qty), warehouse_id: d.warehouseId, comment: str(l.comment) || null,
      })),
    };
    if (d.rate) { b.exchange_rate = d.rate.rate; b.exchange_rate_type = d.rate.type; }
    return b;
  }
  async function createOrder(o, d) {
    if (d.outletId == null || d.currencyId == null || d.warehouseId == null || !Object.values(ORDER_ST).includes(d.status)) throw err('shape', 0, 'буйыртпа толық емес');
    if (!d.lines.length || d.lines.some(l => l.productId == null || !(l.qty > 0) || !(l.price >= 0))) throw err('shape', 0, 'товар қатарлары толық емес');
    const r = await api('document/order', { ...o, write: true, body: orderBody(d), timeout: 90000 });
    const x = r && r.id == null && r.data && typeof r.data === 'object' ? r.data : r;
    if (!x || x.id == null) throw err('shape', 0, 'document/order');
    return { id: x.id, number: str(x.number) };
  }

  const priceTypes = o => dir(o, 'product_price_type', { use_in_sale: 1 });

  /* ---------- товарлар ---------- */
  const nm = x => (x && typeof x === 'object' ? x.name : x);
  // «Цена продажи»: «150000 UZS (Розничная), 140000 UZS (Оптовая)» ямаса [{price, currency_code, price_type}]
  function salePrices(v, base) {
    const out = [];
    if (v === null || v === undefined || v === '') return out;
    if (typeof v === 'number') { if (Number.isFinite(v)) out.push({ type: '', cur: base || '', v }); return out; }
    if (Array.isArray(v)) {
      for (const x of v) {
        if (!x || typeof x !== 'object') { out.push(...salePrices(x, base)); continue; }
        const n = numLead(x.price ?? x.amount ?? x.value ?? '');
        if (n === null) continue;
        out.push({ type: str(nm(x.price_type) ?? x.price_type_name ?? x.name ?? ''), cur: curOf(x.currency_code || x.currency || x.unit) || base || '', v: n });
      }
      return out;
    }
    if (typeof v === 'object') return salePrices([v], base);
    for (const e of String(v).split(', ')) {
      const parts = e.split('::::');
      let s = (parts[1] || parts[0] || '').trim(), type = '';
      const m = s.match(/\(([^)]*)\)/);
      if (m) { type = m[1].trim(); s = s.replace(m[0], '').trim(); } else if (parts.length > 1 && !/^\d+$/.test(parts[0].trim())) type = parts[0].trim();
      const mm = s.match(/^(-?[\d\s\u00a0.,]*\d)\s*(.*)$/);
      if (!mm) continue;
      const n = num(mm[1]);
      if (n === null) continue;
      out.push({ type, cur: curOf(mm[2]) || base || '', v: n });
    }
    return out;
  }
  const pick = (r, keys) => { for (const k of keys) { let v = r; for (const p of k.split('.')) v = v && typeof v === 'object' ? v[p] : undefined; if (v !== undefined && v !== null && v !== '') return v; } return ''; };
  function product(r, base) {
    if (!r || typeof r !== 'object' || r.id == null) return null;
    const name = str(r.name).replace(/\s*\n\s*/g, ' ');
    if (!name) return null;
    const q = numLead(r.stock ?? r.quantity ?? '');
    return {
      id: r.id, name, sku: str(pick(r, ['sku', 'article', 'vendor_code'])),
      cat: str(pick(r, ['product_category.name', 'product_category_name', 'category.name'])),
      catId: pick(r, ['product_category_id', 'product_category.id', 'category.id']),
      unit: str(pick(r, ['storage_unit.short_name', 'default_unit.short_name', 'unit_short_name', 'storage_unit.name'])),
      qty: q === null ? null : q,
      prices: salePrices(r.sale_price ?? r.sale_prices, base),
    };
  }
  // актив товарлар; filters — мысалы {product_category_id: [12]}
  async function products(o, filters, base) {
    const rows = await pages('product/product', o, { filters: { active: [true], ...(filters || {}) }, sort_by: 'order', desc: 1 }, 500, 200);
    return rows.map(r => product(r, base)).filter(Boolean);
  }

  return { DEF_HOST, HOST_RE, ORDER_ST, api, login, info, logout, currencies, dir, categories, priceTypes, warehouses, rateNear, balances, debtRows, debtors, clients, createClient, orderBody, createOrder, products, salePrices, product, curOf, num };
});
