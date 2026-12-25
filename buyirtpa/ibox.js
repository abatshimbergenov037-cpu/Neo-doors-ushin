/* Neo Doors буйыртпалар — iBox пенен байланыс.
   iBox сайтының өз API-ы қолланылады (сайттағы «Склад», «Есабат» программалары сыяқлы):
     user/login → токен, user/info → филиаллар ҳәм тийкарғы валюта,
     core/currency → валюталар (сум, доллар), core/directory → товар категориялары ҳәм баҳа түрлери,
     product/product → товарлар ҳәм сатыў баҳалары.
   Бул файлда тек кириў (POST user/login), шығыў ҳәм оқыў (GET) бар. */
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.IBX = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEF_HOST = 'neodoors.ibox.io';
  const HOST_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(ibox\.io|iboxteam\.uz)$/;
  const READ = new Set(['user/info', 'user/logout', 'core/directory', 'core/currency', 'product/product']);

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
    const post = path === 'user/login';
    if (!post && (o.body || !READ.has(path))) throw new Error('iBox: тек оқыў — ' + path);
    const host = o.host || DEF_HOST;
    if (!HOST_RE.test(host)) throw err('host');
    const url = new URL(`https://${host}/api/${path}`);
    for (const [k, v] of Object.entries(o.params || {})) addParams(url.searchParams, v, k);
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
      const msg = data && typeof data.message === 'string' ? data.message.slice(0, 200) : '';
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
    const g = x.global_config || {}, c = x.config || {};
    return {
      user: str(userName(x.user)),
      filials: (Array.isArray(x.filials) ? x.filials : []).filter(f => f && f.id != null).map(f => ({ id: f.id, name: str(f.name || f.id) })),
      def: x.default_filial_id,
      base: curOf(g.base_currency) || curOf(g.main_currency) || curOf(c.base_currency) || curOf(c.main_currency) || curOf(c.default_currency) || '',
    };
  }
  const logout = o => api('user/logout', o).catch(() => {});

  /* ---------- анықламалар ---------- */
  // бетлеп оқыў (iBox сайтындағыдай: per_page ≤ 500)
  async function pages(path, o, params, per, max = 100) {
    let rows = [];
    for (let pg = 1; pg <= max; pg++) {
      const res = await api(path, { ...o, params: { ...params, per_page: per, page: pg } });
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
      const rt = num(r.rate ?? r.course ?? r.exchange_rate ?? (r.currency_rate && typeof r.currency_rate === 'object' ? r.currency_rate.rate : r.currency_rate) ?? null);
      m[c] = { id: r.id, rate: rt && rt > 1 ? rt : 0 };
    }
    return m;
  }
  // анықлама дизими: data = 'product_category', 'product_price_type', …
  async function dir(o, data, extra) {
    const rows = await pages('core/directory', o, { data, ...extra }, 100, 20);
    return rows.filter(w => w && w.id != null && w.active !== false && w.active !== 0).map(w => ({ id: w.id, name: str(w.name || w.id) }));
  }
  const categories = o => dir(o, 'product_category');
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

  return { DEF_HOST, HOST_RE, api, login, info, logout, currencies, dir, categories, priceTypes, products, salePrices, product, curOf, num };
});
