/* Neo Doors буйыртпалар — iBox пенен байланыс.
   iBox сайтының өз API-ы қолланылады (сайттағы «Склад», «Есабат» программалары сыяқлы):
     user/login → токен, user/info → филиаллар ҳәм тийкарғы валюта,
     core/currency → валюталар (сум, доллар), core/directory → товар категориялары ҳәм баҳа түрлери,
     product/product → товарлар ҳәм сатыў баҳалары,
     core/exchange-rate/by-near-date → валюта курсы,
     outlet/client/debtors → клиентлердиң қарызлары («Должники»),
     dashboard/dashboard/cashbox-stock ҳәм report/by-payment/movement-by-cashbox → касса қалдығы ҳәм кирим-шығымы,
     report/profit-and-loss/v2 → шығынлар ҳәм таза пайда, report/profitability → сатыў ҳәм пайда,
     report/days-in-stock/by-product → склад қалдығының өзине түсер баҳасы,
     report/profitability/by-employee ҳәм by-outlet → сатыўшылар ҳәм клиентлер бойынша сатыў,
     document/shipment (тек оқыў) → бир дүканның төленбеген сатыўлары,
     outlet/client/act → клиенттиң есап-кесабы (акт сверки).
   iBox-қа тек үш нәрсе жазылады, ҳәммеси пайдаланыўшы түймени өзи басқанда ғана:
     POST document/order → клиент буйыртпасы («Заказ»), POST outlet/client → жаңа клиент,
     POST document/payment-received → клиенттен қабылланған төлем («Приход»).
   Буйыртпа ҳәм төлем денеси iBox сайтының өз формалары жиберетуғын денедей дүзилген. */
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.IBX = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEF_HOST = 'neodoors.ibox.io';
  const HOST_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(ibox\.io|iboxteam\.uz)$/;
  const READ = new Set(['user/info', 'user/logout', 'core/directory', 'core/currency', 'product/product', 'core/exchange-rate/by-near-date', 'outlet/client/debtors',
    'dashboard/dashboard/cashbox-stock', 'report/by-cashbox/stock', 'report/by-payment/movement-by-cashbox', 'report/profit-and-loss/v2', 'report/profitability', 'report/profitability/share', 'report/profitability/by-employee', 'report/profitability/employee',
    'report/profitability/by-outlet', 'report/profitability/outlet', 'document/shipment', 'outlet/client/act', 'outlet/supplier/creditors', 'report/days-in-stock/by-product']);
  // тексериў ушын: iBox-та және қандай ҳүжжет дизимлери бар екенин билиў (тек GET, ҳеш нәрсе жазылмайды)
  const PROBE = ['document/payment', 'finance/payment', 'document/purchase', 'document/supply', 'document/income', 'document/transfer', 'document/movement', 'document/return', 'document/shipment-return', 'document/write-off', 'document/inventory', 'finance/expense', 'finance/transfer', 'outlet/supplier'];
  for (const p of PROBE) READ.add(p);
  const WRITE = new Set(['document/order', 'outlet/client', 'document/payment-received', 'document/payment-made-other', 'document/payment-received-other', 'document/purchase', 'document/transfer', 'document/payment-transfer', 'document/currency-exchange', 'document/inventory']);
  READ.add('document/payment-received/invoice');
  const PAY_ST = { draft: 71, pending: 72, done: 73 };
  // iBox ҳүжжет бөлимлери: дизими ҳәм бир ҳүжжеттиң өзи тек оқылады (GET)
  const DOC_KINDS = ['order', 'shipment', 'return', 'installment', 'purchase-order', 'purchase', 'supplier-return', 'payment-received', 'payment-made', 'payment-transfer', 'currency-exchange', 'salary', 'transfer', 'inventory', 'stock-adjustment',
    'payment-received-other', 'payment-made-other', 'cashbox-balance-adjustment', 'counter-party-balance-adjustment', 'filial-transfer-incoming', 'filial-transfer-outgoing',
    'cashback-adjustment', 'filial-transfer-incoming-request', 'filial-transfer-outgoing-request'];
  for (const k of DOC_KINDS) READ.add('document/' + k);
  // iBox-тың қалған бөлимлери: дизимлер ҳәм есабатлар (тек GET; қатарлары улыўма түрде көрсетиледи)
  const LISTS = { clients: 'outlet/client', suppliers: 'outlet/supplier', employees: 'outlet/employee', contracts: 'outlet/client/contract', tasks: 'outlet/task', deals: 'outlet/deal', routes: 'outlet/route', districts: 'outlet/district', ocats: 'outlet/category',
    services: 'product/service', pcats: 'product/category', brands: 'product/brand', prices: 'product/price-type', units: 'product/unit', bundles: 'product/bundle',
    cashboxes: 'finance/cashbox', shifts: 'finance/cashbox-shift', outflow: 'finance/cash-flow-direction-outflow', inflow: 'finance/cash-flow-direction-inflow', paytypes: 'core/payment-type', rates: 'core/exchange-rate',
    whs: 'core/warehouse', users: 'user/user', roles: 'user/role', teams: 'user/team', offices: 'filial/office',
    'r-products': 'report/sale-by-product', 'r-clients': 'report/customer', 'r-stock': 'report/stock', 'r-abc': 'report/abc', 'r-ship': 'report/by-shipment', 'r-pay': 'report/by-payment', 'r-buy': 'report/by-purchase', 'r-move': 'report/by-transfer',
    'r-overdue': 'report/installment/overdue', 'r-sleep': 'report/customer/dormancy', 'r-io': 'report/income-outcome-by-outlet', 'r-prodio': 'report/product-income-outcome', 'r-daily': 'report/counter-party-daily', 'r-settle': 'report/outlet-report/mutual-settlement', 'r-adjust': 'report/stock-adjustment', 'r-shift': 'report/cashbox-shift',
    scontracts: 'outlet/supplier/contract', pgroups: 'product/group', folders: 'product/folder', collections: 'product/collection', promos: 'promotion/promotion', templates: 'production/template',
    channels: 'core/sales-channel', tags: 'core/tag', currencies: 'core/currency', regions: 'filial/region', outcats: 'finance/cash-flow-direction-category-outflow', incats: 'finance/cash-flow-direction-category-inflow', sms: 'sms-gateway/template',
    'r-profit': 'report/profitability', 'r-emp': 'report/profitability/by-employee', 'r-outlet': 'report/profitability/by-outlet', 'r-turn': 'report/capital-turnover/v2', 'r-days': 'report/days-in-stock', 'r-fifo': 'report/fifo-cost-layer', 'r-fil': 'report/filial',
    'r-user': 'report/income-outcome-by-user', 'r-landed': 'report/landed-cost-summary', 'r-serial': 'report/serial-number', 'r-sms': 'report/sms', 'r-allstock': 'report/stock/all', 'r-reco': 'report/stock/recommended',
    'r-orders': 'report/by-order/detail', 'r-cashmove': 'report/by-payment/movement-by-cashbox', 'r-retbuy': 'report/by-purchase-return', 'r-retship': 'report/by-shipment-return', 'r-cashstock': 'report/by-cashbox/stock', 'r-avg': 'report/currency/average-cost', 'r-cashback': 'report/cashback-report/history' };
  for (const k in LISTS) READ.add(LISTS[k]);
  const DOC_RE = new RegExp('^document/(' + DOC_KINDS.join('|') + ')(/detail)?/\\d+$');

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

  // кириў белгиси еле жарамлы ма: user/info жуўап берсе — аўа (бир ўақытта келген сораўлар ушын 3 секунд есте турады)
  const live = new Map();
  function alive(host, token) {
    const k = host + '|' + token, c = live.get(k);
    if (c && Date.now() - c.at < 3000) return c.p;
    const p = api('user/info', { host, token, timeout: 20000 }).then(() => true, e => e.ib !== 'auth');
    live.set(k, { at: Date.now(), p });
    return p;
  }
  async function api(path, o = {}) {
    const post = path === 'user/login' || (o.write === true && WRITE.has(path));
    if (!post && (o.body || !(READ.has(path) || DOC_RE.test(path)))) throw new Error('iBox: рухсат етилмеген жол — ' + path);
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
      // 401 еки түрли болады: кириў ескирген ямаса тек усы бетке рухсат жоқ. user/info ислесе — кириў тири.
      if (st === 401 && o.token && path !== 'user/info' && path !== 'user/login' && path !== 'user/logout' && await alive(host, o.token)) throw err('perm', st, msg);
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
        // төлемлер: 1 — iBox төлемди сатыўларға өзи бөледи; басқа жағдайда бөлиў төлем менен бирге жибериледи
        alloc: num(idOf(c.payment_allocation)), payStatuses: on(c.use_payment_statuses), payDef: idOf(c.default_payment_received_status), cashbox: idOf(c.default_cashbox),
      },
      user: str(userName(x.user)),
      filials: (Array.isArray(x.filials) ? x.filials : []).filter(f => f && f.id != null).map(f => ({ id: f.id, name: str(f.name || f.id) })),
      def: x.default_filial_id,
      // логин мағлыўматындағы валюталар (тийкарғы валюта «core/currency» дизиминде болмаўы мүмкин)
      curs: [[g.base_currency, true], [g.main_currency, true], [c.base_currency, true], [c.main_currency, true], [c.default_currency, false]]
        .filter(([v]) => v && typeof v === 'object' && v.id != null && curOf(v)).map(([v, b]) => ({ id: v.id, code: curOf(v), base: b })),
      base: curOf(g.base_currency) || curOf(g.main_currency) || curOf(c.base_currency) || curOf(c.main_currency) || curOf(c.default_currency) || '',
    };
  }
  // аккаунт дүзилиси (тексериў ушын): тек майдан атлары ҳәм қысқа мәнислер; токен, телефон, почта жоқ
  function shapeOf(v, depth = 0) {
    const HIDE = /token|password|secret|phone|email|mail|login|inn|passport|birth|address|avatar|photo|image/i;
    if (v === null || v === undefined) return null;
    if (typeof v !== 'object') return typeof v === 'string' ? (v.length > 40 ? v.slice(0, 40) + '…' : v) : v;
    if (Array.isArray(v)) {
      if (!v.length) return [];
      if (v.every(x => x && typeof x === 'object')) return v.slice(0, 12).map(x => (x.name !== undefined ? `${x.id ?? ''}:${str(x.name).slice(0, 30)}` : depth < 1 ? shapeOf(x, depth + 1) : '{…}')).concat(v.length > 12 ? ['… +' + (v.length - 12)] : []);
      return v.slice(0, 12).map(x => shapeOf(x, depth + 1));
    }
    if (v.name !== undefined && v.id !== undefined && depth > 0) return `${v.id}:${str(v.name).slice(0, 30)}`;
    const out = {};
    for (const k of Object.keys(v)) {
      if (HIDE.test(k)) continue;
      out[k] = depth >= 2 ? (v[k] && typeof v[k] === 'object' ? '{…}' : shapeOf(v[k], depth + 1)) : shapeOf(v[k], depth + 1);
    }
    return out;
  }
  async function infoShape(o) {
    const x = await api('user/info', o);
    if (!x || typeof x !== 'object') return null;
    const out = {};
    for (const k of Object.keys(x)) {
      if (k === 'access') { const a = x.access; out.access = a && typeof a === 'object' ? Object.keys(a).length + ' рухсат' : a; continue; }
      if (k === 'global_config') { out.global_config = Object.keys(x[k] || {}).length + ' майдан'; continue; }
      out[k] = shapeOf(x[k], 0);
    }
    return out;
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
  // валюталар үш жерден жыйналады: «core/currency» (курс валюталары — тийкарғы валюта онда болмаўы мүмкин),
  // «core_currency» анықламасы (iBox формаларындағы «Валюта документа» дизими) ҳәм логин мағлыўматы
  async function currencies(o, inf) {
    const m = {};
    const soft = p => p.then(v => v, e => { if (e.ib === 'auth') throw e; return []; });
    const [rows, sel] = await Promise.all([soft(pages('core/currency', o, {}, 100, 5)), soft(pages('core/directory', o, { data: 'core_currency' }, 100, 5))]);
    for (const r of rows) {
      const c = curOf(r && (r.code || r.short_name || r.name));
      if (!c || r.id == null || m[c]) continue;
      const rt = num(r.default_exchange_rate ?? r.rate ?? r.exchange_rate ?? null), ty = +r.exchange_rate_type === -1 ? -1 : 1;
      m[c] = { id: r.id, base: r.is_base === true || r.is_base === 1, rate: rt && rt > 0 ? (ty === -1 ? 1 / rt : rt) : 0 };
    }
    for (const r of sel) {
      const c = r && (curOf(r.code) || curOf(r.short_name) || curOf(r.name) || curOf(r.symbol));
      if (c && r.id != null && !m[c]) m[c] = { id: r.id, base: r.is_base === true || r.is_base === 1, rate: 0 };
    }
    for (const x of (inf && inf.curs) || []) { if (!m[x.code]) m[x.code] = { id: x.id, base: x.base, rate: 0 }; else if (x.base) m[x.code].base = true; }
    // соңғы запас: бар заказ ҳәм сатыўлардағы валюта (ҳәр ҳүжжетте валютаның id ҳәм коды жазылған)
    if (!m.UZS || !m.USD) {
      for (const path of ['document/order', 'document/shipment']) {
        if (m.UZS && m.USD) break;
        const res = await api(path, { ...o, params: { per_page: 50, page: 1, sort_by: 'id', desc: 1 } }).then(v => v, e => { if (e.ib === 'auth') throw e; return null; });
        const l = Array.isArray(res) ? res : res && Array.isArray(res.data) ? res.data : [];
        for (const r of l) {
          if (!r || typeof r !== 'object') continue;
          const cu = r.currency && typeof r.currency === 'object' ? r.currency : null;
          const c = cu ? curOf(cu) : curOf(r.currency_code), id = cu ? cu.id : r.currency_id;
          if (c && id != null && !m[c]) m[c] = { id, base: false, rate: 0 };
        }
      }
    }
    if (!Object.keys(m).length) throw err('shape', 0, 'core/currency');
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
      // «Создал»: ким жаратқаны — объект ({name}) ямаса текст болып келеди; тек номер келсе көрсетилмейди
      const cb = r.created_by ?? r.creator ?? r.created_user ?? r.author ?? r.user ?? cp.created_by ?? cp.creator;
      const by = str(cb && typeof cb === 'object' ? cb.name || cb.full_name || cb.fio || [cb.first_name, cb.last_name].filter(Boolean).join(' ') || cb.login : cb);
      raw.push({ id: r.id ?? null, name, phone: str(ph && typeof ph === 'object' ? ph.phone || ph.number : ph), date: dt ? dt[1] : '', by: /\D/.test(by) ? by : '', bal });
    }
    const k = neg > pos ? -1 : 1, seen = new Set(), out = [];
    for (const d of raw) {
      if (d.id != null) { if (seen.has(d.id)) continue; seen.add(d.id); }
      for (const c of Object.keys(d.bal)) { d.bal[c] *= k; if (!(d.bal[c] > 0.004)) delete d.bal[c]; }
      if (Object.keys(d.bal).length) out.push(d);
    }
    return out;
  }
  // extra — iBox «Должники» бетиниң өз сүзгилери: {outlet_district_ids: [id]}, {outlet_category_ids: [id]}; rel — қарым-қатнас түрлери
  async function debtors(o, cur, extra, rel) {
    let rows = null, e1 = null;
    // iBox «Должники» бети сыяқлы: қарым-қатнас 1 клиент, 2 поставщик, 4 екеўи де
    try { rows = await pages('outlet/client/debtors', o, { sort_by: 'counter_party.due_date', available: 1 }, 500, 100, { filters: { relation_types: rel || [1, 2, 4], ...(extra || {}) } }); } catch (e) { if (e.ib === 'auth') throw e; e1 = e; }
    if (extra && Object.keys(extra).length) { if (!rows) throw e1; return debtRows(rows, cur); } // сүзги менен: сүзгисиз дизимге өтпеймиз
    if (!rows || !rows.length) {
      try { const r2 = await pages('outlet/client/debtors', o, {}, 500, 100); if (r2.length || !rows) rows = r2; } catch (e) { if (e.ib === 'auth' || !rows) throw e.ib === 'auth' ? e : e1 || e; }
    }
    return debtRows(rows, cur);
  }
  // биз қарыз болған жеткерип бериўшилер (iBox «Кредиторы»)
  async function creditors(o, cur) {
    let rows;
    try { rows = await pages('outlet/supplier/creditors', o, { sort_by: 'counter_party.due_date', available: 1 }, 500, 100, { filters: { relation_types: [1, 2] } }); }
    catch (e) { if (e.ib === 'auth') throw e; rows = await pages('outlet/supplier/creditors', o, {}, 500, 100); }
    return debtRows(rows, cur);
  }
  /* ---------- клиенттиң есап-кесабы (акт сверки): ҳәр ҳүжжет — алды / төледи / қалдық ---------- */
  function actRows(res) {
    const rows = rowsOf(res) || [];
    const out = [];
    for (const r of rows) {
      if (!r || typeof r !== 'object') continue;
      const got = num(r.debt), paid = num(r.payment), bal = num(r.balance);
      if (got === null && paid === null && bal === null) continue;
      const dt = str(r.document_date || r.date || r.created_at).match(/^(\d{4}-\d{2}-\d{2})/);
      out.push({ date: dt ? dt[1] : '', num: str(r.number || r.document_number || r.name), type: str(r.payment_type_name || r.type_name || r.document_type_name), note: str(r.comment), got: got || 0, paid: paid || 0, bal });
    }
    const T = res && typeof res === 'object' && !Array.isArray(res) ? (res.totals && typeof res.totals === 'object' && !Array.isArray(res.totals) ? res.totals : res) : {};
    const tot = { got: num(T.total_debt), paid: num(T.total_payment), bal: num(T.total_balance) };
    if (tot.got === null) tot.got = out.reduce((a, x) => a + x.got, 0);
    if (tot.paid === null) tot.paid = out.reduce((a, x) => a + x.paid, 0);
    if (tot.bal === null && out.length) tot.bal = out[out.length - 1].bal;
    return { rows: out, tot };
  }
  // бир клиенттиң бир валютадағы есап-кесабы
  async function act(o, id, currencyId) {
    return actRows(await api('outlet/client/act', { ...o, json: { filters: { counter_party_id: id, currency_id: currencyId, sort_by: 'date' } } }));
  }

  // iBox-та және қандай ҳүжжет дизимлери ашық: жол, жуўап ҳәм бир қатардың майдан атлары (мәнислерсиз)
  async function probe(o) {
    const out = [];
    for (const p of PROBE) {
      try { const res = await api(p, { ...o, params: { per_page: 1, page: 1 }, timeout: 15000 }); const rows = rowsOf(res); out.push({ p, ok: true, n: res && !Array.isArray(res) ? +res.total || 0 : (rows || []).length, keys: rows && rows[0] && typeof rows[0] === 'object' ? Object.keys(rows[0]).slice(0, 50) : [] }); }
      catch (e) { if (e.ib === 'auth') throw e; out.push({ p, ok: false, st: e.status || e.ib || '' }); }
    }
    return out;
  }

  /* ---------- iBox-та не бар: дүканды табыў ушын (тек оқыў) ---------- */
  async function diag(o, name) {
    const soft = p => p.then(v => ({ list: v }), e => { if (e.ib === 'auth') throw e; return { err: e }; });
    const [inf, wh, box, cat, cli, shape] = await Promise.all([
      info(o).then(v => v, e => { if (e.ib === 'auth') throw e; return null; }),
      soft(warehouses(o)), soft(dir(o, 'finance_cashbox')), soft(dir(o, 'outlet_category')), soft(clients(o, name)),
      infoShape(o).catch(e => { if (e.ib === 'auth') throw e; return null; }),
    ]);
    return { user: inf && inf.user, filials: inf ? inf.filials : null, defFil: inf && inf.def, defWh: inf && inf.cfg.wh, wh, box, cat, cli, shape };
  }

  /* ---------- бир дүканның (складтың) қарызлары ---------- */
  // қатардан майдан: «outlet.name» тегис ямаса {outlet:{name}} ишки болыўы мүмкин
  const fld = (r, k) => (r[k] !== undefined ? r[k] : k.split('.').reduce((a, x) => (a && typeof a === 'object' ? a[x] : undefined), r));
  const nameKey = v => str(v).toLowerCase().replace(/[«»"'`]/g, '').replace(/\s+/g, ' ').trim();
  // «Отгрузки»: payment_state 4 — төленбеген, 3 — жартылай төленген → клиентлер бойынша
  // сатыўдың складлары: {warehouse}, warehouse_id ямаса shipment_details ишинде
  function shipWhs(r) {
    const out = new Set(), add = v => { if (v != null && v !== '') out.add(String(v)); };
    const w = fld(r, 'warehouse');
    add(w && typeof w === 'object' ? w.id : fld(r, 'warehouse_id'));
    for (const d of Array.isArray(r.shipment_details) ? r.shipment_details : []) if (d && typeof d === 'object') add(d.warehouse && typeof d.warehouse === 'object' ? d.warehouse.id : d.warehouse_id);
    return out;
  }
  // сатыўды ким ислегени: майдан аты iBox нусқасына қарап ҳәр қыйлы
  function shipWho(r) {
    for (const k of ['sales_user', 'seller', 'employee', 'user', 'created_by', 'creator', 'author']) {
      const v = fld(r, k);
      if (v && typeof v === 'object') { const n = userName(v); if (n) return str(n); }
      else if (typeof v === 'string' && v && !/^\d+$/.test(v)) return str(v);
    }
    return str(fld(r, 'sales_user_name') || fld(r, 'user_name') || fld(r, 'created_by_name') || '');
  }
  function shipRows(rows, cur, by, ids, whId, stat) {
    for (const r of rows || []) {
      if (!r || typeof r !== 'object') continue;
      if (stat) {
        stat.rows++;
        if (!stat.keys) stat.keys = Object.keys(r).slice(0, 70);
        const ws0 = shipWhs(r); if (ws0.size) stat.withWh++;
        const who0 = shipWho(r); if (who0) stat.who[who0] = (stat.who[who0] || 0) + 1;
      }
      // iBox сүзгини елестирмесе: сатыўда басқа склад көрсетилген болса — алмаймыз
      if (whId != null && whId !== '') { const ws = shipWhs(r); if (ws.size && !ws.has(String(whId))) { if (stat) stat.skip++; continue; } }
      if (r.id != null) { if (ids.has(r.id)) continue; ids.add(r.id); }
      const st = +fld(r, 'status');
      if (st === 21 || st === 25) continue; // қаралама, бийкар етилген
      let un = num(fld(r, 'unpaid_total'));
      if (un === null) {
        const tt = num(fld(r, 'total'));
        if (tt !== null) un = tt - (num(fld(r, 'return_total')) || 0) + (num(fld(r, 'total_cashback_used')) || 0) - (num(fld(r, 'payment_total')) || 0);
      }
      if (!(un > 0.005)) continue;
      const name = str(fld(r, 'outlet.name') || fld(r, 'outlet_name'));
      if (!name) continue;
      const c = curOf(fld(r, 'currency.code') || fld(r, 'currency_code')) || cur, oid = fld(r, 'outlet.id') ?? fld(r, 'outlet_id') ?? null;
      const key = oid ?? 'n:' + name;
      let x = by.get(key);
      if (!x) by.set(key, x = { id: oid, name, phone: str(fld(r, 'outlet.main_phone') || fld(r, 'outlet.phone') || ''), date: '', bal: {}, n: 0, d0: '', who: [] });
      const who = shipWho(r); if (who && !x.who.includes(who) && x.who.length < 3) x.who.push(who);
      x.bal[c] = Math.round(((x.bal[c] || 0) + un) * 100) / 100;
      x.n++;
      const d = str(fld(r, 'shipment_date') || fld(r, 'date') || '').match(/^(\d{4}-\d{2}-\d{2})/);
      if (d && (!x.d0 || d[1] < x.d0)) x.d0 = d[1];
    }
    return by;
  }
  /* ---------- iBox ҳүжжетлери: қәлеген бөлимниң дизими ҳәм бир ҳүжжеттиң ишки қатарлары ---------- */
  const nameOf = v => (v && typeof v === 'object' ? str(v.name || (v.counter_party && v.counter_party.name) || userName(v) || '') : '');
  // ҳүжжетте аталған складлар: {id → аты}
  function docWhs(r) {
    const out = new Map(), add = w => { if (w && typeof w === 'object' && w.id != null) out.set(String(w.id), str(w.name)); };
    for (const k of Object.keys(r)) {
      const v = r[k];
      if (/warehouse/.test(k)) { if (v && typeof v === 'object' && !Array.isArray(v)) add(v); else if (v != null && v !== '' && /_id$/.test(k) && typeof v !== 'object') out.set(String(v), out.get(String(v)) || ''); }
      else if (/_details$/.test(k) && Array.isArray(v)) for (const d of v) if (d && typeof d === 'object') { add(d.warehouse); if (d.warehouse_id != null && !d.warehouse) out.set(String(d.warehouse_id), ''); }
    }
    return out;
  }
  function docRow(r, cur) {
    let dv = r.date;
    if (dv == null) for (const k of Object.keys(r)) if (/_date$/.test(k) && !/^(created|updated|deleted|due|preferred|closing)/.test(k) && r[k]) { dv = r[k]; break; }
    const w = whenOf(dv ?? r.created_at), whs = docWhs(r);
    const ft = [nameOf(r.from_warehouse) || nameOf(r.warehouse_from) || nameOf(r.from_cashbox) || nameOf(r.cashbox_from), nameOf(r.to_warehouse) || nameOf(r.warehouse_to) || nameOf(r.to_cashbox) || nameOf(r.cashbox_to)].filter(Boolean).join(' → ');
    const pd = Array.isArray(r.payment_details) ? [...new Set(r.payment_details.map(p => nameOf(p && p.cashbox)).filter(Boolean))].join(', ') : '';
    const un = num(r.unpaid_total);
    return { id: r.id ?? null, no: str(r.number), date: w[0], tm: w[1], status: +r.status || null,
      party: nameOf(r.outlet) || str(r.outlet_name) || nameOf(r.supplier) || str(r.supplier_name) || nameOf(r.counter_party) || nameOf(r.employee) || '',
      where: ft || pd || nameOf(r.cashbox) || [...whs.values()].filter(Boolean).join(', '), whs: [...whs.keys()],
      cur: curOf(fld(r, 'currency.code') || r.currency_code) || cur, total: num(r.total ?? r.amount ?? r.payment_total ?? r.sum), un: un > 0 ? un : 0,
      who: shipWho(r), note: str(r.comment || r.description || '') };
  }
  // қатарды улыўма түрге келтириў: {id, title, f: [[майдан, мәниси]]}. Пароль, токен, сүўрет ҳәм ишки id-лер алынбайды.
  const F_SKIP = /^(id|uuid|guid|order|sort|lft|rgt|depth|level|photo|thumbnail|image|images|avatar|logo|icon|color|config|settings|permissions|meta|extra|translations)$|(_id|_ids|_url|_uuid|_at|_path)$|pass|token|secret|hash|pin_code|^is_|^has_|^can_|^use_/i;
  function cellOf(v) {
    if (v == null || v === '') return '';
    if (typeof v === 'boolean') return v ? 'аўа' : 'яқ';
    if (typeof v === 'number') return Number.isFinite(v) ? v : '';
    if (typeof v === 'string') { const w = /^\d{4}-\d{2}-\d{2}/.test(v) ? whenOf(v) : null; const t = w && w[0] ? w[0].split('-').reverse().join('.') + (w[1] && w[1] !== '00:00' ? ' ' + w[1] : '') : str(v); return t.length > 90 ? t.slice(0, 90) + '…' : t; }
    if (Array.isArray(v)) {
      const o = v.filter(x => x && typeof x === 'object');
      if (o.length && o.every(x => num(x.total ?? x.amount ?? x.balance) !== null && (x.currency_code || x.unit || x.code || (x.currency && x.currency.code)))) return o.map(x => num(x.total ?? x.amount ?? x.balance).toLocaleString('ru-RU').replace(/,/g, '.') + ' ' + str(x.currency_code || x.unit || x.code || x.currency.code)).join(', ');
      const n = (o.length ? o.map(nameOf) : v.filter(x => typeof x === 'string' || typeof x === 'number').map(str)).filter(Boolean);
      return n.slice(0, 4).join(', ') + (n.length > 4 ? ' …' : '');
    }
    return typeof v === 'object' ? nameOf(v) || str(v.code || v.title || v.number || '') : '';
  }
  function flatRow(r, max = 14) {
    if (!r || typeof r !== 'object') return { id: null, title: str(r), f: [] };
    const tk = ['name', 'title', 'full_name', 'number', 'code'].find(k => str(r[k])), f = [];
    let title = tk ? str(r[tk]) : '';
    if (!title) for (const k of ['outlet', 'client', 'counter_party', 'supplier', 'product', 'user', 'cashbox', 'warehouse', 'currency']) { const n = cellOf(r[k]); if (n) { title = String(n); break; } }
    if (!title) title = userName(r) || '';
    for (const k of Object.keys(r)) { if (k === tk || F_SKIP.test(k) || /^(first|last|middle)_name$/.test(k)) continue; const c = cellOf(r[k]); if (c !== '' && String(c) !== title && f.length < max) f.push([k, c]); }
    return { id: r.id ?? null, title: title || (r.id != null ? '№ ' + r.id : ''), f };
  }
  // per — тек есабатлар ушын (дәўир)
  async function list(o, key, per) {
    const path = LISTS[key]; if (!path) throw err('shape', 0, key);
    const rep = path.startsWith('report/'), MAXP = 5, p = rep && per ? { date_from: per.from, date_to: per.to } : {};
    let rows, res;
    try {
      if (rep && per) { try { rows = await pages(path, o, p, 100, MAXP, { filters: { date: { from: per.from, to: per.to } } }); } catch (e) { if (![400, 422, 500].includes(e.status)) throw e; rows = await pages(path, o, p, 100, MAXP); } }
      else rows = await pages(path, o, p, 100, MAXP);
    } catch (e) {
      if (e.ib !== 'shape') throw e;
      // дизим емес: бир объект (мысалы, жуўмақлаўшы есабат) — майданлары бир қатар болып шығады
      res = await api(path, { ...o, params: p });
      const x = res && res.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : res;
      const sub = x && typeof x === 'object' ? Object.keys(x).find(k => Array.isArray(x[k]) && x[k].length && typeof x[k][0] === 'object') : null;
      rows = sub ? x[sub] : [x];
      return { rows: rows.map(r => flatRow(r, 40)), partial: false, one: !sub };
    }
    return { rows: rows.map(r => flatRow(r)), partial: rows.length >= 100 * MAXP };
  }

  async function docs(o, kind, per, whId, cur) {
    if (!DOC_KINDS.includes(kind)) throw err('shape', 0, kind);
    const has = whId != null && whId !== '', f = { date: { from: per.from, to: per.to } }, MAXP = 6, path = 'document/' + kind;
    if (has && kind === 'shipment') f['shipment_details.warehouse.id'] = [whId];
    const base = kind === 'shipment' ? { available: 1 } : {};
    let rows;
    // ең жаңасы биринши; iBox бул тәртипти қабылламаса — тәртипсиз сораймыз
    try { rows = await pages(path, o, { ...base, sort_by: 'date', desc: 1 }, 500, MAXP, { filters: f }); }
    catch (e) { if (e.ib === 'auth' || e.ib === 'perm' || (e.status !== 422 && e.status !== 400 && e.status !== 500)) throw e; rows = await pages(path, o, base, 500, MAXP, { filters: f }); }
    const out = [], ids = new Set(), d0 = whenOf(per.from)[0], d1 = whenOf(per.to)[0];
    let keys = null;
    for (const r of rows) {
      if (!r || typeof r !== 'object') continue;
      if (r.id != null) { if (ids.has(r.id)) continue; ids.add(r.id); }
      if (!keys) keys = Object.keys(r).slice(0, 60);
      const x = docRow(r, cur);
      if (x.date && (x.date < d0 || x.date > d1)) continue; // iBox сүзгини елестирмесе де — тек усы дәўир
      if (has && x.whs.length && !x.whs.includes(String(whId))) continue;
      out.push(x);
    }
    out.sort((a, b) => (a.date + a.tm < b.date + b.tm ? 1 : a.date + a.tm > b.date + b.tm ? -1 : 0));
    return { rows: out, partial: rows.length >= 500 * MAXP, keys: keys || [], raw: rows.length };
  }
  // бир ҳүжжет: товар қатарлары ҳәм төлем қатарлары
  async function docOne(o, kind, id) {
    if (!DOC_KINDS.includes(kind) || !/^\d+$/.test(String(id))) throw err('shape', 0, kind);
    let res;
    try { res = await api('document/' + kind + '/detail/' + id, o); }
    catch (e) { if (e.ib === 'auth') throw e; res = await api('document/' + kind + '/' + id, o); }
    const x = res && res.id == null && res.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : res;
    if (!x || typeof x !== 'object') throw err('shape', 0, 'document/' + kind);
    const lines = [], pays = [];
    for (const k of Object.keys(x)) {
      if (!/_details$|^details$|^products$|^items$/.test(k) || !Array.isArray(x[k])) continue;
      for (const d of x[k]) {
        if (!d || typeof d !== 'object') continue;
        if (k === 'payment_details') { const a = num(d.amount); if (a) pays.push({ box: nameOf(d.cashbox), cur: curOf(fld(d, 'currency.code') || d.currency_code) || '', amount: a }); continue; }
        const name = nameOf(d.product) || str(d.product_name || d.name), qty = num(d.quantity ?? d.qty), price = num(d.price);
        if (!name && qty === null) continue;
        lines.push({ name: name || '—', qty, price, total: num(d.total) ?? (qty !== null && price !== null ? r2(qty * price) : null), unit: nameOf(d.unit) || str(d.unit_name), wh: nameOf(d.warehouse) });
      }
    }
    return { row: docRow(x, ''), lines, pays };
  }

  // сатыў ҳүжжетлери (iBox «Отгрузки»): таңланған дәўир ҳәм склад бойынша ҳәр бир чек
  async function sales(o, per, whId, cur) {
    const has = whId != null && whId !== '', f = { date: { from: per.from, to: per.to } }, MAXP = 10;
    if (has) f['shipment_details.warehouse.id'] = [whId];
    const rows = await pages('document/shipment', o, { available: 1 }, 500, MAXP, { filters: f });
    const out = [], ids = new Set(), r2 = v => Math.round(v * 100) / 100, d0 = whenOf(per.from)[0], d1 = whenOf(per.to)[0];
    for (const r of rows) {
      if (!r || typeof r !== 'object') continue;
      if (r.id != null) { if (ids.has(r.id)) continue; ids.add(r.id); }
      const st = +fld(r, 'status');
      if (st === 21 || st === 25) continue;
      if (has) { const ws = shipWhs(r); if (ws.size && !ws.has(String(whId))) continue; }
      const w = whenOf(fld(r, 'shipment_date') ?? fld(r, 'date'));
      if (w[0] && (w[0] < d0 || w[0] > d1)) continue; // iBox сүзгини елестирмесе де — тек усы дәўир
      const total = num(fld(r, 'total')) || 0, ret = num(fld(r, 'return_total')) || 0, sum = r2(total - ret);
      let un = num(fld(r, 'unpaid_total'));
      if (un === null) un = sum + (num(fld(r, 'total_cashback_used')) || 0) - (num(fld(r, 'payment_total')) || 0);
      un = r2(Math.min(Math.max(0, un), Math.max(0, sum)));
      out.push({ id: r.id ?? null, no: str(fld(r, 'number')), date: w[0], tm: w[1], name: str(fld(r, 'outlet.name') || fld(r, 'outlet_name')) || 'Клиент көрсетилмеген', oid: fld(r, 'outlet.id') ?? fld(r, 'outlet_id') ?? null,
        cur: curOf(fld(r, 'currency.code') || fld(r, 'currency_code')) || cur, sum, ret: r2(ret), un, profit: num(fld(r, 'profit')), who: shipWho(r), note: str(fld(r, 'comment') || fld(r, 'description') || '') });
    }
    out.sort((a, b) => (a.date + a.tm < b.date + b.tm ? 1 : a.date + a.tm > b.date + b.tm ? -1 : 0));
    return { rows: out, partial: rows.length >= 500 * MAXP };
  }
  // field — сатыўлар дизиминиң сүзгиси: склад (әдеттеги), 'office.id' ямаса 'sales_user.id'
  async function shipDebts(o, whId, cur, st, field) {
    const by = new Map(), ids = new Set(), has = whId != null && whId !== '';
    for (const ps of [4, 3]) {
      const f = { payment_state: ps };
      if (has) f[field || 'shipment_details.warehouse.id'] = [whId];
      shipRows(await pages('document/shipment', o, { available: 1 }, 500, 100, { filters: f }), cur, by, ids, field ? null : whId, st);
      // салыстырыў ушын: склад сүзгисиз неше сатыў бар (iBox сүзгини елестирмесе — санлар бирдей шығады)
      if (st && has) { try { const res = await api('document/shipment', { ...o, params: { available: 1, per_page: 1, page: 1 }, json: { filters: { payment_state: ps } } }); const t = +(res && res.total); if (t >= 0) st.all = (st.all || 0) + t; } catch (e) { if (e.ib === 'auth') throw e; } }
    }
    return [...by.values()];
  }
  // дүкан қарызы клиенттиң улыўма қарызынан («Должники») аспаўы керек: алдын ала төлем болса кемейтемиз
  function shopFit(sh, all) {
    if (!all) return { list: sh, gone: 0, cut: 0, checked: false };
    const byId = new Map(all.filter(d => d.id != null).map(d => [String(d.id), d])), byName = new Map(all.map(d => [nameKey(d.name), d]));
    const find = d => (d.id != null && byId.get(String(d.id))) || byName.get(nameKey(d.name));
    if (sh.length && !sh.some(find)) return { list: sh, gone: 0, cut: 0, checked: false }; // салыстырып болмады
    const list = [];
    let gone = 0, cut = 0;
    for (const d of sh) {
      const g = find(d);
      if (!g) { gone++; continue; }
      const bal = {};
      for (const c of Object.keys(d.bal)) {
        const v = Math.min(d.bal[c], g.bal[c] || 0);
        if (v > 0.004) bal[c] = Math.round(v * 100) / 100;
        if (d.bal[c] - v > 0.004) cut++;
      }
      if (!Object.keys(bal).length) { gone++; continue; }
      list.push({ ...d, bal, phone: d.phone || g.phone, date: g.date, cid: g.id ?? d.id });
    }
    return { list, gone, cut, checked: true };
  }
  async function shopDebts(o, whId, cur, field) {
    const st = { rows: 0, withWh: 0, skip: 0, all: null, who: {}, keys: null };
    const [sh, all] = await Promise.all([shipDebts(o, whId, cur, st, field), debtors(o, cur).catch(e => { if (e.ib === 'auth') throw e; return null; })]);
    return { ...shopFit(sh, all), st };
  }

  /* ---------- дәўир ---------- */
  const pad = n => String(n).padStart(2, '0');
  const dmy = d => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  // 'd' бүгин, 'd-1' кеше, 'mf' усы ай, 'm-1' өткен ай
  function range(p, now = new Date()) {
    const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
    let a, b;
    if (p === 'd') { a = new Date(y, m, d); b = a; }
    else if (p === 'd-1') { a = new Date(y, m, d - 1); b = a; }
    else if (p === 'm-1') { a = new Date(y, m - 1, 1); b = new Date(y, m, 0); }
    else { a = new Date(y, m, 1); b = new Date(y, m, d); }
    const from = new Date(a.getFullYear(), a.getMonth(), a.getDate(), 0, 0, 0, 0);
    const to = new Date(b.getFullYear(), b.getMonth(), b.getDate(), 23, 59, 59, 999);
    return { from: from.toISOString(), to: to.toISOString(), label: { from: dmy(from), to: dmy(to) } };
  }

  /* ---------- касса ---------- */
  // ҳәзирги қалдық: [{id, name, total: [{total, currency_code}]}]
  function boxBalances(res, cur) {
    const rows = rowsOf(res);
    if (!rows) throw err('shape', 0, 'cashbox-stock: ' + (res && typeof res === 'object' ? Object.keys(res).join(', ') : typeof res));
    const cs = Array.isArray(res && res.currencies) ? res.currencies : [];
    return rows.filter(r => r && typeof r === 'object').map(r => {
      let bal = {};
      const v = r.total ?? r.balances ?? r.balance;
      if (v !== undefined && v !== null) bal = balances(v, cur);
      else for (const c of cs) { const code = curOf(c) || str(c && c.code); const n = num(r[c && c.code] ?? r[c && c.id] ?? r['currency_' + (c && c.id)]); if (n) bal[code || cur] = (bal[code || cur] || 0) + n; }
      return { id: r.id ?? r.cashbox_id ?? null, name: str(r.name ?? r.cashbox_name), bal };
    });
  }
  // дәўир ишиндеги кирим-шығым (бетлерге бөлинген операциялар дизими)
  // iBox күн-ўақытты ҳәр қыйлы береди: «2026-12-25 14:30:00» ямаса «2026-12-25T09:30:00Z» → [күн, саат:минут] (жергиликли ўақыт)
  function whenOf(v) {
    const t = str(v), m = t.match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/);
    if (!m) return ['', ''];
    if (/T.*(Z|[+-]\d{2}:?\d{2})$/.test(t)) { const d = new Date(t); if (!isNaN(d)) { const p = n => String(n).padStart(2, '0'); return [d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()), p(d.getHours()) + ':' + p(d.getMinutes())]; } }
    return [m[1], m[2] || ''];
  }
  async function cashMoves(o, per, cur) {
    const filters = { date: { from: per.from, to: per.to } };
    const boxes = new Map(), dirs = new Map(), bd = new Map(), ops = [];
    const MAXP = 40;
    let n = 0, partial = false;
    for (let pg = 1; pg <= MAXP; pg++) {
      const res = await api('report/by-payment/movement-by-cashbox', { ...o, params: { per_page: 100, page: pg }, json: { filters } });
      const rows = rowsOf(res);
      if (!rows) throw err('shape', 0, 'movement-by-cashbox: ' + (res && typeof res === 'object' ? Object.keys(res).join(', ') : typeof res));
      for (const r of rows) {
        if (!r || typeof r !== 'object') continue;
        const c = curOf(r.currency_code ?? r.currency) || cur;
        const inc = num(r.income) || 0, out = num(r.outcome) || 0;
        if (!inc && !out) continue;
        n++;
        const bk = str(r.cashbox_name), dk = str(r.cash_flow_direction_name ?? r.source ?? r.type);
        const b = boxes.get(bk) || { name: bk, inc: {}, out: {}, n: 0 };
        const d = dirs.get(dk) || { name: dk, inc: {}, out: {}, n: 0 };
        const m = bd.get(bk + '\n' + dk) || { box: bk, name: dk, inc: {}, out: {}, n: 0 };
        bd.set(bk + '\n' + dk, m);
        for (const x of [b, d, m]) { if (inc) x.inc[c] = (x.inc[c] || 0) + inc; if (out) x.out[c] = (x.out[c] || 0) + Math.abs(out); x.n++; }
        if (ops.length < 800) { const w = whenOf(r.date ?? r.payment_date ?? r.created_at); ops.push({ date: w[0], tm: w[1], who: str(r.outlet_name ?? r.counter_party_name), dir: dk, box: bk, cur: c, inc, out: Math.abs(out), by: str(r.sales_user_name ?? r.user_name), note: str(r.comment) }); }
        boxes.set(bk, b); dirs.set(dk, d);
      }
      const last = res && !Array.isArray(res) ? +res.last_page || (res.total && res.per_page ? Math.ceil(res.total / res.per_page) : 0) : 0;
      if (!rows.length || !(last > pg)) break;
      if (pg === MAXP) partial = true;
    }
    ops.sort((a, b) => (a.date + a.tm < b.date + b.tm ? 1 : a.date + a.tm > b.date + b.tm ? -1 : 0));
    return { boxes: [...boxes.values()], dirs: [...dirs.values()], moves: [...bd.values()], ops, n, partial };
  }
  async function cashbox(o, per, cur) {
    let bal = null, mov = null, e1 = null;
    try { bal = boxBalances(await api('dashboard/dashboard/cashbox-stock', o), cur); } catch (e) {
      if (e.ib === 'auth') throw e;
      try { bal = boxBalances(await api('report/by-cashbox/stock', { ...o, json: { filters: {} } }), cur); } catch (e2) { if (e2.ib === 'auth') throw e2; e1 = e; }
    }
    try { mov = await cashMoves(o, per, cur); } catch (e) { if (e.ib === 'auth') throw e; e1 = e1 || e; }
    if (!bal && !mov) throw e1 || err('shape', 0, 'cashbox');
    // қалдық ҳәм қозғалыс бир кесте: касса аты бойынша
    const map = new Map();
    const get = (name, id) => { const k = name.toLowerCase(); let x = map.get(k); if (!x) map.set(k, x = { id: id ?? null, name, bal: null, inc: {}, out: {}, n: 0 }); return x; };
    for (const b of bal || []) { const x = get(b.name, b.id); x.bal = b.bal; }
    for (const m of (mov && mov.boxes) || []) { const x = get(m.name); x.inc = m.inc; x.out = m.out; x.n = m.n; }
    return { boxes: [...map.values()], dirs: mov ? mov.dirs : [], moves: mov ? mov.moves : [], ops: mov ? mov.ops : [], hasBal: !!bal, hasMov: !!mov, partial: !!(mov && mov.partial), n: mov ? mov.n : 0 };
  }

  /* ---------- шығынлар ҳәм пайда ---------- */
  // пайда-зиян есабаты → шығынлар дизими (amt оң — шығын, терис — қосымша кирис), жалпы ҳәм таза пайда
  function pnlExp(res) {
    const d = res && typeof res === 'object' && res.net_profit === undefined && res.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : res;
    if (!d || typeof d !== 'object' || (d.net_profit === undefined && d.gross_profit === undefined)) throw err('shape', 0, 'profit-and-loss: ' + (d && typeof d === 'object' ? Object.keys(d).slice(0, 12).join(', ') : typeof d));
    const list = [];
    const put = (key, v, sign = 1) => { const n = num(v); if (n) list.push({ key, amt: n * sign }); };
    const cats = (arr, sign, key) => { for (const c of Array.isArray(arr) ? arr : []) { const n = num(c && c.total); if (n) list.push({ art: str(c.name) || '', key: str(c.name) ? '' : key, amt: n * sign }); } };
    put('salary', d.salary);
    put('cashback', d.used_cashback);
    if (Array.isArray(d.operating_expenses) && d.operating_expenses.length) cats(d.operating_expenses, 1, 'opex'); else put('opex', d.total_operating_expenses);
    if (Array.isArray(d.other_expenses) && d.other_expenses.length) cats(d.other_expenses, 1, 'other_exp'); else put('other_exp', d.total_other_expenses);
    if (Array.isArray(d.other_incomes) && d.other_incomes.length) cats(d.other_incomes, -1, 'other_inc'); else put('other_inc', d.total_other_incomes, -1);
    if (Array.isArray(d.operating_incomes) && d.operating_incomes.length) cats(d.operating_incomes, -1, 'op_inc'); else put('op_inc', d.total_operating_income, -1);
    put('adjust', d.net_adjustments, -1);
    put('fx', d.total_fx_difference, -1);
    const pick = k => { const n = num(d[k]); return n === null ? undefined : n; };
    return { list, net: pick('net_profit'), gross: pick('gross_profit'), rev: pick('net_sale') ?? pick('net_revenue') };
  }
  const pnl = async (o, per) => pnlExp(await api('report/profit-and-loss/v2', { ...o, params: { date_from: per.from, date_to: per.to } }));
  // товарлар бойынша сатыў ҳәм пайда (тийкарғы валютада): жәми ҳәм ең көп пайда берген товарлар
  async function profit(o, per, wid) {
    const get = async path => {
      const res = await api(path, { ...o, json: { filters: { date: { from: per.from, to: per.to }, ...(wid != null && wid !== '' ? { warehouse_ids: [wid] } : {}) } } });
      const rows = rowsOf(res);
      if (!rows) throw err('shape', 0, 'profitability: ' + (res && typeof res === 'object' ? Object.keys(res).join(', ') : typeof res));
      return rows;
    };
    let rows;
    try { rows = await get('report/profitability'); } catch (e) { if (!['none', 'perm', 'http'].includes(e.ib)) throw e; rows = await get('report/profitability/share'); }
    const lines = [];
    let rev = 0, cost = 0, prof = 0;
    for (const r of rows) {
      if (!r || typeof r !== 'object') continue;
      const p = r.product && typeof r.product === 'object' ? r.product : {};
      const name = str(r.name ?? r.product_name ?? p.name);
      if (!name) continue;
      const rv = num(r.net_sale), cs = num(r.net_cost);
      let pf = num(r.profit);
      if (pf === null && rv !== null && cs !== null) pf = rv - cs;
      if (rv === null && pf === null) continue;
      rev += rv || 0; cost += cs || 0; prof += pf || 0;
      lines.push({ name, qty: num(r.quantity) || 0, rev: rv || 0, profit: pf || 0, cat: str(r.product_category_name ?? p.product_category_name), sku: str(r.sku ?? r.vendor_code ?? p.sku) });
    }
    lines.sort((a, b) => b.profit - a.profit);
    return { rev, cost, profit: prof, n: lines.length, top: lines.slice(0, 15), lines };
  }
  // сатыўшылар ('emp') ямаса клиентлер ('cli') бойынша сатыў ҳәм пайда
  async function party(o, per, kind, wid) {
    const get = async path => {
      const res = await api(path, { ...o, json: { filters: { date: { from: per.from, to: per.to }, ...(wid != null && wid !== '' ? { warehouse_ids: [wid] } : {}) } } });
      const rows = rowsOf(res);
      if (!rows) throw err('shape', 0, path + ': ' + (res && typeof res === 'object' ? Object.keys(res).join(', ') : typeof res));
      return rows;
    };
    const P = kind === 'emp' ? ['report/profitability/by-employee', 'report/profitability/employee'] : ['report/profitability/by-outlet', 'report/profitability/outlet'];
    let rows;
    try { rows = await get(P[0]); } catch (e) { if (!['none', 'http'].includes(e.ib)) throw e; rows = await get(P[1]); }
    const out = [];
    for (const r of rows) {
      if (!r || typeof r !== 'object') continue;
      const rv = num(r.net_sale), cs = num(r.net_cost);
      let pf = num(r.profit);
      if (pf === null && rv !== null && cs !== null) pf = rv - cs;
      if (!rv && !pf) continue;
      const name = str(r.name ?? r.counter_party_name ?? r.outlet_name ?? r.employee_name);
      out.push({ id: r.id ?? null, name, rev: rv || 0, profit: pf || 0, qty: num(r.quantity) || 0, cat: str(r.category_name ?? r.outlet_category_name) });
    }
    return out.sort((a, b) => b.rev - a.rev);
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
  /* ---------- клиенттен төлем қабыллаў (iBox «Приход») ---------- */
  // клиенттиң усы валютадағы төленбеген сатыўлары: төлемди соларға бөлиў ушын
  async function payInvoices(o, outletId, currencyId) {
    const res = await api('document/payment-received/invoice', { ...o, params: { currency_id: currencyId, outlet_id: outletId, per_page: 500, page_size: -1 } });
    return (rowsOf(res) || []).filter(r => r && r.id != null).map(r => ({ id: r.id, no: str(r.number), date: whenOf(r.date)[0], bal: num(r.balance) || 0 })).filter(r => r.bal > 0);
  }
  // iBox сайтындағыдай: төлем сатыўларға берилген тәртипте, қалдығына шекем бөлинеди
  function payAlloc(inv, amount) {
    let left = r2(amount);
    const out = [];
    for (const i of inv || []) { const a = r2(Math.min(i.bal, left)); if (!(a > 0)) continue; left = r2(left - a); out.push({ id: i.id, amount: a }); }
    return out;
  }
  function payBody(d) {
    const b = {
      number: null, outlet_id: d.outletId, currency_id: d.currencyId, office_id: null, date: d.date || new Date().toISOString(), tag_id: null,
      payment_details: [{ amount: d.amount, cashbox_id: d.cashboxId, cashbox: { id: d.cashboxId, name: str(d.cashboxName) }, currency_id: d.currencyId, currency: { id: d.currencyId, code: str(d.currencyCode) } }],
      cash_flow_direction_code: 1, status: d.status, comment: str(d.comment) || null, sales_user_id: d.userId ?? null, delivery_user_id: null,
      compensations: (d.comp || []).map(c => ({ invoice_id: c.id, amount: c.amount })),
    };
    if (d.rate) { b.exchange_rate = d.rate.rate; b.exchange_rate_type = d.rate.type; }
    return b;
  }
  async function createPayment(o, d) {
    if (d.outletId == null || d.currencyId == null || d.cashboxId == null || !Object.values(PAY_ST).includes(d.status)) throw err('shape', 0, 'төлем толық емес');
    if (!(d.amount > 0) || !isFinite(d.amount)) throw err('shape', 0, 'сумма надурыс');
    const r = await api('document/payment-received', { ...o, write: true, body: payBody(d), timeout: 90000 });
    const x = r && r.id == null && r.data && typeof r.data === 'object' ? r.data : r;
    return { id: x && x.id != null ? x.id : null, number: str(x && x.number) };
  }

  /* Расход ҳәм басқа кирис (клиентсиз ақша қозғалысы). iBox сайтының сол форманың өзи (PaymentForm) жиберетуғын майданлар:
     клиент жоқ, cash_flow_direction_id — расход/кирис түри (шәрт), статус: расход 81 қаралама / 82 өткерилди, кирис 71 / 73. */
  const MOVE = { out: { api: 'document/payment-made-other', dir: 'finance_cash_flow_direction_outflow', draft: 81, done: 82 }, in: { api: 'document/payment-received-other', dir: 'finance_cash_flow_direction_inflow', draft: 71, done: 73 } };
  function moveBody(d) {
    const b = { number: null, currency_id: d.currencyId, office_id: null, date: d.date || new Date().toISOString(), tag_id: null,
      payment_details: [{ amount: d.amount, cashbox_id: d.cashboxId, cashbox: { id: d.cashboxId, name: str(d.cashboxName) }, currency_id: d.currencyId, currency: { id: d.currencyId, code: str(d.currencyCode) } }],
      cash_flow_direction_id: d.directionId, status: d.status, comment: str(d.comment) || null, sales_user_id: d.userId ?? null, compensations: [] };
    if (d.rate) { b.exchange_rate = d.rate.rate; b.exchange_rate_type = d.rate.type; }
    return b;
  }
  const moveDirs = (o, kind) => dir(o, MOVE[kind].dir);
  async function createMove(o, kind, d) {
    const m = MOVE[kind]; if (!m) throw err('shape', 0, kind);
    if (d.currencyId == null || d.cashboxId == null || d.directionId == null || ![m.draft, m.done].includes(d.status)) throw err('shape', 0, 'ҳүжжет толық емес');
    if (!(d.amount > 0) || !isFinite(d.amount)) throw err('shape', 0, 'сумма надурыс');
    const r = await api(m.api, { ...o, write: true, body: moveBody(d), timeout: 90000 });
    const x = r && r.id == null && r.data && typeof r.data === 'object' ? r.data : r;
    return { id: x && x.id != null ? x.id : null, number: str(x && x.number) };
  }

  /* Товар келиўи («Приход»): iBox сайтының PurchaseForm формасы жиберетуғын майданлар.
     Статус: 11 қаралама, 13 қабылланды (склад көбейеди, жеткерип бериўшиге қарыз пайда болады). */
  const PUR_ST = { draft: 11, done: 13 };
  function purchaseBody(d) {
    const b = { number: null, comment: str(d.comment) || null, outlet_id: d.supplierId, contract_id: null, tag_id: null, broker_id: null, payment_type_id: null,
      currency_id: d.currencyId, office_id: null, date: d.date || new Date().toISOString(), status: d.status, expenses: null, sales_user_id: d.userId ?? null,
      purchase_details: d.lines.map(l => ({ price: l.price, price_type_id: null, discount_amount: 0, discount_percent: 0, product_id: l.productId, comment: null,
        quantity: l.qty, total: r2(l.price * l.qty), unit_id: null, vat_percent: null, warehouse_id: d.warehouseId })) };
    if (d.rate) { b.exchange_rate = d.rate.rate; b.exchange_rate_type = d.rate.type; }
    return b;
  }
  const suppliers = o => dir(o, 'outlet_supplier');
  async function createPurchase(o, d) {
    if (d.supplierId == null || d.currencyId == null || d.warehouseId == null || !Object.values(PUR_ST).includes(d.status)) throw err('shape', 0, 'приход толық емес');
    if (!d.lines.length || d.lines.some(l => l.productId == null || !(l.qty > 0) || !(l.price >= 0) || !isFinite(l.price))) throw err('shape', 0, 'товар қатарлары толық емес');
    const r = await api('document/purchase', { ...o, write: true, body: purchaseBody(d), timeout: 90000 });
    const x = r && r.id == null && r.data && typeof r.data === 'object' ? r.data : r;
    return { id: x && x.id != null ? x.id : null, number: str(x && x.number) };
  }

  /* Товар көшириў (складтан складқа): iBox сайтының TransferForm формасы жиберетуғын майданлар.
     Статус: 51 қаралама, 53 қабылланды (товар бир складтан кемейип, екиншисинде көбейеди). */
  const TR_ST = { draft: 51, done: 53 };
  function transferBody(d) {
    return { number: null, date: d.date || new Date().toISOString(), from_warehouse_id: d.fromId, to_warehouse_id: d.toId, comment: str(d.comment) || null, status: d.status,
      sales_user_id: d.userId ?? null, tag_id: null, transfer_details: d.lines.map(l => ({ product_id: l.productId, comment: null, quantity: l.qty, unit_id: null })) };
  }
  async function createTransfer(o, d) {
    if (d.fromId == null || d.toId == null || String(d.fromId) === String(d.toId) || !Object.values(TR_ST).includes(d.status)) throw err('shape', 0, 'көшириў толық емес');
    if (!d.lines.length || d.lines.some(l => l.productId == null || !(l.qty > 0) || !isFinite(l.qty))) throw err('shape', 0, 'товар қатарлары толық емес');
    const r = await api('document/transfer', { ...o, write: true, body: transferBody(d), timeout: 90000 });
    const x = r && r.id == null && r.data && typeof r.data === 'object' ? r.data : r;
    return { id: x && x.id != null ? x.id : null, number: str(x && x.number) };
  }

  /* Кассалар арасы ақша өткериў: iBox сайтының PaymentTransferForm формасы жиберетуғын майданлар.
     Статус: 141 қаралама, 143 өткерилди (биринши касса азаяды, екиншиси көбейеди). */
  const CT_ST = { draft: 141, done: 143 };
  const cashMoveBody = d => ({ total: d.amount, status: d.status, from_cashbox_id: d.fromId, to_cashbox_id: d.toId, comment: str(d.comment) || null, date: d.date || new Date().toISOString(), number: null, currency_id: d.currencyId });
  async function createCashMove(o, d) {
    if (d.fromId == null || d.toId == null || String(d.fromId) === String(d.toId) || d.currencyId == null || !Object.values(CT_ST).includes(d.status)) throw err('shape', 0, 'өткериў толық емес');
    if (!(d.amount > 0) || !isFinite(d.amount)) throw err('shape', 0, 'сумма надурыс');
    const r = await api('document/payment-transfer', { ...o, write: true, body: cashMoveBody(d), timeout: 90000 });
    const x = r && r.id == null && r.data && typeof r.data === 'object' ? r.data : r;
    return { id: x && x.id != null ? x.id : null, number: str(x && x.number) };
  }

  /* Инвентаризация: iBox сайтының формасы (StockAdjustmentForm, detailsKey inventory_details) жиберетуғын майданлар.
     quantity — айырма (саналғаны − iBox-тағы қалдық), actual_quantity — саналғаны; price тек артық шыққан товарға (quantity > 0) қойылады.
     Статуслар: 271 қаралама, 272 басланған, 273 тамамланған. */
  const IV_ST = { draft: 271, done: 273 };
  const r4 = v => Math.round(v * 10000) / 10000;
  const inventoryBody = d => ({ date: d.date || new Date().toISOString(), number: null, warehouse_id: d.whId, comment: str(d.comment) || null, currency_id: d.currencyId, status: d.status,
    inventory_details: d.lines.map(l => { const q = r4(l.actual - l.plan), t = { product_id: l.productId, actual_quantity: l.actual, extra_actual_quantity: null }; if (q > 0) t.price = l.price; t.quantity = q; t.quantity_in_extra_unit = null; t.comment = null; return t; }) });
  async function createInventory(o, d) {
    if (d.whId == null || d.currencyId == null || !Object.values(IV_ST).includes(d.status)) throw err('shape', 0, 'инвентаризация толық емес');
    if (!d.lines.length || d.lines.some(l => l.productId == null || !(l.actual >= 0) || !isFinite(l.actual) || !isFinite(l.plan) || (l.actual - l.plan > 1e-9 && !(l.price > 0)))) throw err('shape', 0, 'товар қатарлары толық емес');
    const r = await api('document/inventory', { ...o, write: true, body: inventoryBody(d), timeout: 90000 });
    const x = r && r.id == null && r.data && typeof r.data === 'object' ? r.data : r;
    return { id: x && x.id != null ? x.id : null, number: str(x && x.number) };
  }

  /* Валюта алмастырыў (бир кассаның ишинде): iBox сайтының CurrencyExchangeForm формасы жиберетуғын майданлар.
     total — берилетуғын сумма; exchange_rate_type 1 → алынады = total / курс, −1 → алынады = total × курс. Бул ҳүжжетте статус (қаралама) жоқ. */
  const exchangeBody = d => ({ cashbox_id: d.cashboxId, total: d.amount, from_currency_id: d.fromId, to_currency_id: d.toId, exchange_rate: d.rate, exchange_rate_type: d.rateType, comment: str(d.comment) || null, number: null, date: d.date || new Date().toISOString() });
  async function createExchange(o, d) {
    if (d.cashboxId == null || d.fromId == null || d.toId == null || String(d.fromId) === String(d.toId) || ![1, -1].includes(d.rateType)) throw err('shape', 0, 'алмастырыў толық емес');
    if (!(d.amount > 0) || !isFinite(d.amount) || !(d.rate > 0) || !isFinite(d.rate)) throw err('shape', 0, 'сумма ямаса курс надурыс');
    const r = await api('document/currency-exchange', { ...o, write: true, body: exchangeBody(d), timeout: 90000 });
    const x = r && r.id == null && r.data && typeof r.data === 'object' ? r.data : r;
    return { id: x && x.id != null ? x.id : null, number: str(x && x.number) };
  }

  function orderBody(d) {
    const b = {
      number: null, comment: str(d.comment) || null, total_cashback: null, delivery_address: str(d.address) || null,
      outlet_id: d.outletId, office_id: d.officeId ?? null, sales_user_id: d.userId ?? null, broker_id: null, delivery_user_id: null, contract_id: null, tag_id: null, sales_channel_id: null,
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
  // «Детализация остатков»: «Склад 1: 10 шт, Склад 2: 5 шт» ямаса [{warehouse, quantity}]
  function stockDetail(v) {
    const out = [];
    if (!v) return out;
    if (Array.isArray(v)) {
      for (const x of v) {
        if (!x || typeof x !== 'object') continue;
        const w = str(nm(x.warehouse) ?? x.warehouse_name ?? x.name ?? '');
        const q = numLead(x.quantity ?? x.stock ?? x.value ?? '');
        if (w && q !== null) out.push([w, q]);
      }
      return out;
    }
    if (typeof v !== 'string') return out;
    for (const e of v.split(', ')) {
      const i = e.lastIndexOf(': ');
      if (i < 0) continue;
      const w = e.slice(0, i).trim(), q = numLead(e.slice(i + 2));
      if (w && q !== null) out.push([w, q]);
    }
    return out;
  }
  // склад есабаты: ҳәр товардың өзине түсер баҳасы ҳәм сатылса түсетуғын ақша
  async function stockReport(o, cur, wid) {
    const res = await api('report/days-in-stock/by-product', { ...o, params: { desc: 1 }, json: { filters: wid != null && wid !== '' ? { warehouse_ids: [wid] } : {} } });
    const rows = rowsOf(res);
    if (!rows) throw err('shape', 0, 'days-in-stock');
    const byId = {}, cost = {}, rev = {};
    const add = (m, c, n) => { if (n) m[c] = (m[c] || 0) + n; };
    for (const r of rows) {
      if (!r || typeof r !== 'object') continue;
      const id = r.id ?? r.product_id, rc = curOf(r.currency_code) || cur || '';
      const tc = num(r.total_cost) || 0, ei = num(r.expected_income) || 0, avg = num(r.avg_cost) || 0;
      add(cost, rc, tc); add(rev, rc, ei);
      if (id == null) continue;
      const x = byId[id] || (byId[id] = { cost: {}, avg: 0, cur: cur || rc });
      add(x.cost, rc, tc); if (avg && !x.avg) x.avg = avg;
    }
    return { byId, cost, rev, n: rows.length };
  }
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
      wh: stockDetail(r.stock_detail),
      prices: salePrices(r.sale_price ?? r.sale_prices, base),
    };
  }
  // актив товарлар; filters — мысалы {product_category_id: [12]}
  async function products(o, filters, base) {
    const f = { active: [true], ...(filters || {}) };
    let rows;
    // iBox сүзгини JSON қатар етип күтеди; ески нусқалары filters[active][]=1 түринде қабыллаған
    try { rows = await pages('product/product', o, { sort_by: 'order', desc: 1 }, 500, 200, { filters: f }); }
    catch (e) { if (e.status !== 422 && e.status !== 400) throw e; rows = await pages('product/product', o, { filters: f, sort_by: 'order', desc: 1 }, 500, 200); }
    return rows.map(r => product(r, base)).filter(Boolean);
  }

  return { DEF_HOST, HOST_RE, ORDER_ST, api, login, info, logout, currencies, dir, categories, priceTypes, warehouses, rateNear, stockDetail, stockReport, range, cashbox, pnl, profit, party, pnlExp, boxBalances, balances, MOVE, moveBody, moveDirs, createMove, PUR_ST, purchaseBody, suppliers, createPurchase, TR_ST, transferBody, createTransfer, CT_ST, cashMoveBody, createCashMove, exchangeBody, createExchange, IV_ST, inventoryBody, createInventory, DOC_KINDS, docRow, LISTS, flatRow, list, docs, docOne, PAY_ST, payInvoices, payAlloc, payBody, createPayment, debtRows, debtors, creditors, actRows, act, diag, probe, sales, whenOf, shapeOf, shipRows, shopFit, shopDebts, clients, createClient, orderBody, createOrder, products, salePrices, product, curOf, num };
});
