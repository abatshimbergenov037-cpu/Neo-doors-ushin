/* Neo Doors — Есабат: iBox-тан есабатларды өзи алыў.
   iBox сайтының өз API-ы (сайттағы «Склад» бети де соны қолланады):
     user/login → токен, user/info → филиаллар ҳәм тийкарғы валюта,
     report/profitability → товарлар бойынша сатыў ҳәм пайда (ҳәр склад бөлек),
     report/profit-and-loss/v2 → шығынлар, outlet/client/debtors ҳәм outlet/supplier/creditors → қарызлар,
     report/days-in-stock/by-product → склад қалдығы,
     report/profitability/by-employee ҳәм by-outlet → сатыўшылар ҳәм клиентлер бойынша сатыў,
     dashboard/dashboard/cashbox-stock ҳәм report/by-payment/movement-by-cashbox → касса қалдығы ҳәм кирим-шығымы.
   Дизим сүзгишлери (filters) iBox сайтындағыдай JSON қатар болып жибериледи.
   Программа iBox-қа ҳеш нәрсе жазбайды: тек кириў (POST user/login), шығыў ҳәм оқыў (GET). */
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else root.IBX = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEF_HOST = 'neodoors.ibox.io';
  const HOST_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(ibox\.io|iboxteam\.uz)$/;
  const P = {
    stock: 'report/days-in-stock/by-product',
    profit: 'report/profitability',
    profitOld: 'report/profitability/share',
    pnl: 'report/profit-and-loss/v2',
    debtors: 'outlet/client/debtors',
    creditors: 'outlet/supplier/creditors',
    emp: 'report/profitability/by-employee',
    empOld: 'report/profitability/employee',
    cli: 'report/profitability/by-outlet',
    cliOld: 'report/profitability/outlet',
    cashBal: 'dashboard/dashboard/cashbox-stock',
    dstat: 'dashboard/dashboard/daily-statistic',
    ship: 'document/shipment',
    ms: 'report/outlet-report/mutual-settlement',
    act: 'outlet/client/act',
    curs: 'core/currency',
    cashBal2: 'report/by-cashbox/stock',
    cashMov: 'report/by-payment/movement-by-cashbox',
  };
  const READ = new Set(['user/info', 'user/logout', 'core/directory', ...Object.values(P)]);

  const err = (code, status, info) => Object.assign(new Error('iBox: ' + code), { ib: code, status, info });

  // axios сыяқлы: {filters: {date: {from}}, ids: [1]} → filters[date][from]=…&ids[]=1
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
    for (const [k, v] of Object.entries(o.json || {})) if (v !== undefined && v !== null) url.searchParams.set(k, JSON.stringify(v));
    const headers = { Accept: 'application/json' };
    if (post) headers['Content-Type'] = 'application/json';
    if (o.token) headers.Authorization = 'Bearer ' + o.token;
    if (o.filial !== undefined && o.filial !== null && o.filial !== '') headers['Filial-Id'] = String(o.filial);
    const ac = new AbortController();
    const tm = setTimeout(() => ac.abort(), o.timeout || 120000);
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

  /* ---------- жәрдемшилер ---------- */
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
  function curOf(x) {
    if (!x) return '';
    if (typeof x === 'object') return curOf(x.code || x.short_name || x.name || x.symbol);
    const s = String(x).trim().toLowerCase();
    if (/^(uzs|sum|so'?m|сум|сўм|сом)\.?$/.test(s) || s === "so'm") return 'UZS';
    if (/^(usd|\$|у\.?е\.?|доллар)$/.test(s)) return 'USD';
    return /^[a-z]{3}$/.test(s) ? s.toUpperCase() : '';
  }
  const rowsOf = x => (Array.isArray(x) ? x : x && Array.isArray(x.data) ? x.data : x && x.data && Array.isArray(x.data.data) ? x.data.data : null);
  const pad = n => String(n).padStart(2, '0');
  const dmy = d => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;

  // дәўир: 'd' бүгин, 'd-1' кеше, 'mf' усы ай, 'm-1' өткен ай, 'yf' усы жыл, {from:'2026-12-01', to:'2026-12-19'} — қолдан
  function range(p, now = new Date()) {
    const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
    let a, b;
    if (p && typeof p === 'object') {
      const pd = s => { const x = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return x ? new Date(+x[1], +x[2] - 1, +x[3]) : null; };
      a = pd(p.from); b = pd(p.to);
      if (!a || !b) return range('mf', now);
      if (a > b) [a, b] = [b, a];
    } else if (p === 'd') { a = new Date(y, m, d); b = a; }
    else if (p === 'd-1') { a = new Date(y, m, d - 1); b = a; }
    else if (p === 'm-1') { a = new Date(y, m - 1, 1); b = new Date(y, m, 0); }
    else if (p === 'yf') { a = new Date(y, 0, 1); b = new Date(y, m, d); }
    else { a = new Date(y, m, 1); b = new Date(y, m, d); }
    const from = new Date(a.getFullYear(), a.getMonth(), a.getDate(), 0, 0, 0, 0);
    const to = new Date(b.getFullYear(), b.getMonth(), b.getDate(), 23, 59, 59, 999);
    return { from: from.toISOString(), to: to.toISOString(), label: { from: dmy(from), to: dmy(to) } };
  }

  // бир неше бетке бөлинген дизим. iBox сайтындағыдай: бетлеп (per_page ≤ 500), per_page=-1 емес —
  // қарызлар дизими -1 ди қабыл етпейди
  async function allRows(path, o, params, json, per = 500) {
    let rows = [], first = null;
    for (let pg = 1; pg <= 100; pg++) {
      const res = await api(path, { ...o, params: { ...params, per_page: per, page: pg }, json });
      const r = rowsOf(res);
      if (!r) throw err('shape', 0, path + ': ' + (res && typeof res === 'object' ? Object.keys(res).join(', ') : typeof res));
      if (!first) first = res;
      rows = rows.concat(r);
      const last = res && !Array.isArray(res) ? +res.last_page || (res.total && res.per_page ? Math.ceil(res.total / res.per_page) : 0) : 0;
      if (!r.length || !(last > pg)) break;
    }
    return { rows, res: first };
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
      cur: curOf(g.base_currency) || curOf(g.main_currency) || curOf(c.base_currency) || curOf(c.main_currency) || curOf(c.default_currency) || '',
      oldProfit: c.use_old_profitability === true || c.use_old_profitability === 1 || c.use_old_profitability === '1' ? true
        : c.use_old_profitability === undefined || c.use_old_profitability === null ? null : false,
    };
  }
  const logout = o => api('user/logout', o).catch(() => {});

  async function warehouses(o) {
    const out = [];
    for (let pg = 1; pg <= 20; pg++) {
      const res = await api('core/directory', { ...o, params: { data: 'core_warehouse', per_page: 100, page: pg } });
      const list = rowsOf(res) || [];
      for (const w of list) if (w && w.id != null && w.active !== false && w.active !== 0) out.push({ id: w.id, name: str(w.name || w.id) });
      if (!list.length || !res || !(+res.last_page > pg)) break;
    }
    const cnt = {};
    for (const w of out) cnt[w.name] = (cnt[w.name] || 0) + 1;
    for (const w of out) if (cnt[w.name] > 1) w.name += ' #' + w.id;
    return out;
  }

  /* ---------- есабатлар ---------- */
  // товарлар бойынша сатыў ҳәм пайда (тийкарғы валютада)
  async function profitRows(o, per, wid, old) {
    const filters = { date: { from: per.from, to: per.to } };
    if (wid != null) filters.warehouse_ids = [wid];
    const res = await api(old ? P.profitOld : P.profit, { ...o, json: { filters } });
    const rows = rowsOf(res);
    if (!rows) throw err('shape', 0, 'profitability: ' + (res && typeof res === 'object' ? Object.keys(res).join(', ') : typeof res));
    return { rows, totals: res && res.totals };
  }
  function salesLines(rows, cur) {
    const lines = [];
    for (const r of rows || []) {
      if (!r || typeof r !== 'object') continue;
      const p = r.product && typeof r.product === 'object' ? r.product : {};
      const name = str(r.name ?? r.product_name ?? p.name);
      if (!name) continue;
      const rev = num(r.net_sale), cost = num(r.net_cost);
      let profit = num(r.profit);
      if (profit === null && rev !== null && cost !== null) profit = rev - cost;
      if (rev === null && profit === null) continue;
      const L = { id: r.id ?? r.product_id ?? null, name, sku: str(r.sku ?? r.vendor_code ?? p.sku), qty: num(r.quantity) || 0, unit: str(r.storage_unit ?? r.unit_short_name ?? p.unit_short_name) };
      L.rev = rev || 0; L.cost = cost || 0; L.profit = profit || 0;
      for (const [f, k] of [['cat', 'product_category_name'], ['group', 'product_group_name'], ['brand', 'product_brand_name']]) { const v = str(r[k] ?? p[k]); if (v) L[f] = v; }
      if (r.is_correct_cost === false || r.is_correct_cost === 0) L.badCost = 1;
      lines.push(L);
    }
    return { cur, lines };
  }
  const sumRev = ls => ls.reduce((a, l) => a + l.rev, 0);

  // пайда-зиян → шығынлар (Есабат таза пайданы «жалпы пайда − шығынлар» деп есаплайды)
  function pnlExp(res, cur) {
    const d = res && typeof res === 'object' && res.net_profit === undefined && res.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : res;
    if (!d || typeof d !== 'object' || (d.net_profit === undefined && d.gross_profit === undefined)) throw err('shape', 0, 'profit-and-loss: ' + (d && typeof d === 'object' ? Object.keys(d).slice(0, 12).join(', ') : typeof d));
    const list = [];
    const put = (key, v, sign = 1) => { const n = num(v); if (n) list.push({ key, amt: n * sign }); };
    const cats = (arr, sign, key) => { for (const c of Array.isArray(arr) ? arr : []) { const n = num(c && c.total); if (n) list.push({ art: str(c.name) || '', key: str(c.name) ? '' : key, amt: n * sign }); } };
    put('salary', d.salary);
    put('cashback', d.used_cashback);
    if (Array.isArray(d.operating_expenses) && d.operating_expenses.length) cats(d.operating_expenses, 1, 'opex');
    else put('opex', d.total_operating_expenses);
    // басқа кирис/шығыс, склад/касса дүзетиўлери, курс айырмасы — таза пайда iBox-тағыдай болыўы ушын
    if (Array.isArray(d.other_expenses) && d.other_expenses.length) cats(d.other_expenses, 1, 'other_exp'); else put('other_exp', d.total_other_expenses);
    if (Array.isArray(d.other_incomes) && d.other_incomes.length) cats(d.other_incomes, -1, 'other_inc'); else put('other_inc', d.total_other_incomes, -1);
    if (Array.isArray(d.operating_incomes) && d.operating_incomes.length) cats(d.operating_incomes, -1, 'op_inc'); else put('op_inc', d.total_operating_income, -1);
    put('adjust', d.net_adjustments, -1);
    put('fx', d.total_fx_difference, -1);
    const pick = k => { const n = num(d[k]); return n === null ? undefined : n; };
    return { cur, list, net: pick('net_profit'), gross: pick('gross_profit'), rev: pick('net_sale') ?? pick('net_revenue') };
  }

  // қарызлар: баланс оң — биз қарызбыз, минус — бизге қарыз (iBox-тағы белгилер)
  function balances(v, cur) {
    const out = {};
    const add = (n, c) => { if (n) { c = curOf(c) || cur || ''; out[c] = (out[c] || 0) + n; } };
    if (Array.isArray(v)) for (const x of v) { if (x && typeof x === 'object') add(num(x.balance ?? x.amount ?? x.total), x.currency_code ?? x.code ?? x.currency); }
    else if (typeof v === 'string') for (const part of v.split(/,\s+|;\s*/)) { const m = part.trim().match(/^([+\-−–]?[\d\s\u00a0.,]+)\s*(.*)$/); if (m) add(num(m[1]), m[2]); }
    else if (typeof v === 'number') add(v, cur);
    else if (v && typeof v === 'object') for (const [c, n] of Object.entries(v)) add(num(n), c);
    return out;
  }
  function debtList(rows, role, cur, k = 1) {
    const list = [];
    for (const r of rows || []) {
      if (!r || typeof r !== 'object') continue;
      const cp = r.counter_party && typeof r.counter_party === 'object' ? r.counter_party : {};
      const party = str(r.name || r.counter_party_name || cp.name);
      if (!party) continue;
      const bal = balances(r.total ?? r.balances ?? r.balance, curOf(r.currency_code) || cur);
      if (k !== 1) for (const c of Object.keys(bal)) bal[c] *= k;
      if (!Object.values(bal).some(Boolean)) continue;
      const ph = r.phone ?? r.phone_number ?? (Array.isArray(r.phones) ? r.phones[0] : r.phones) ?? cp.phone;
      const D = { id: r.id ?? null, party, bal, role: r.as_supplier && !r.as_client ? 's' : r.as_client && !r.as_supplier ? 'c' : role };
      const phone = str(ph && typeof ph === 'object' ? ph.phone || ph.number : ph);
      if (phone) D.phone = phone;
      const dt = str(r.last_payment_date || r.last_transaction_date || '');
      if (dt) D.date = dt.replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, '$3.$2.$1');
      const cn = str(r.counter_party_name);
      if (cn && cn !== party) D.note = cn;
      list.push(D);
    }
    return list;
  }

  // склад: days-in-stock/by-product қатарлары → Склад программасындағы товарлар
  function stockItems(rows, cur) {
    const items = [], byId = new Map();
    for (const r of rows || []) {
      if (!r || typeof r !== 'object') continue;
      const p = r.product && typeof r.product === 'object' ? r.product : {};
      const name = str(r.name ?? r.product_name ?? p.name);
      if (!name) continue;
      const rc = curOf(r.currency_code) || cur || '';
      const money = (v, c) => { const n = num(v); return n ? { [c]: n } : null; };
      const it = { name, sku: str(r.sku ?? p.sku ?? r.vendor_code), qty: num(r.quantity) || 0, unit: str(r.unit_short_name ?? (r.unit && (r.unit.short_name || r.unit.name)) ?? p.unit_short_name) };
      const avg = money(r.avg_cost, cur || rc), cost = money(r.total_cost, rc), rev = money(r.expected_income, rc);
      if (avg) it.avg = avg;
      if (cost) it.cost = cost;
      if (rev) it.revenue = rev;
      for (const [f, k] of [['brand', 'product_brand_name'], ['cat', 'product_category_name'], ['group', 'product_group_name']]) { const v = str(r[k]); if (v) it[f] = v; }
      const id = r.id ?? r.product_id;
      if (id != null && byId.has(id)) { // ҳәр валюта бөлек қатарда келсе
        const o = byId.get(id);
        for (const f of ['cost', 'revenue']) if (it[f]) { o[f] = o[f] || {}; for (const c in it[f]) if (!(c in o[f])) o[f][c] = it[f][c]; }
        continue;
      }
      if (id != null) byId.set(id, it);
      items.push(it);
    }
    return items;
  }
  async function stockRows(o, wid) {
    const filters = wid == null ? {} : { warehouse_ids: [wid] };
    const res = await api(P.stock, { ...o, params: { desc: 1 }, json: { filters } });
    const rows = rowsOf(res);
    if (!rows) throw err('shape', 0, 'days-in-stock');
    return rows;
  }

  /* ---------- сатыўшылар ҳәм клиентлер бойынша ---------- */
  async function partyRows(o, per, kind, old) {
    const path = kind === 'emp' ? (old ? P.empOld : P.emp) : (old ? P.cliOld : P.cli);
    const res = await api(path, { ...o, json: { filters: { date: { from: per.from, to: per.to } } } });
    const rows = rowsOf(res);
    if (!rows) throw err('shape', 0, path + ': ' + (res && typeof res === 'object' ? Object.keys(res).join(', ') : typeof res));
    return rows;
  }
  function partyList(rows) {
    const out = [];
    for (const r of rows || []) {
      if (!r || typeof r !== 'object') continue;
      const rev = num(r.net_sale), cost = num(r.net_cost);
      let profit = num(r.profit);
      if (profit === null && rev !== null && cost !== null) profit = rev - cost;
      if (!rev && !profit) continue;
      const x = { id: r.id ?? null, name: str(r.name ?? r.counter_party_name ?? r.outlet_name ?? r.employee_name), rev: rev || 0, cost: cost || 0, profit: profit || 0, qty: num(r.quantity) || 0 };
      const cat = str(r.category_name ?? r.outlet_category_name);
      if (cat) x.cat = cat;
      out.push(x);
    }
    return out;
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
  async function cashMoves(o, per, cur) {
    const filters = { date: { from: per.from, to: per.to } };
    const boxes = new Map(), dirs = new Map();
    const MAXP = 40;
    let n = 0, partial = false;
    for (let pg = 1; pg <= MAXP; pg++) {
      const res = await api(P.cashMov, { ...o, params: { per_page: 100, page: pg }, json: { filters } });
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
        for (const x of [b, d]) { if (inc) x.inc[c] = (x.inc[c] || 0) + inc; if (out) x.out[c] = (x.out[c] || 0) + Math.abs(out); x.n++; }
        boxes.set(bk, b); dirs.set(dk, d);
      }
      const last = res && !Array.isArray(res) ? +res.last_page || (res.total && res.per_page ? Math.ceil(res.total / res.per_page) : 0) : 0;
      if (!rows.length || !(last > pg)) break;
      if (pg === MAXP) partial = true;
    }
    return { boxes: [...boxes.values()], dirs: [...dirs.values()], n, partial };
  }
  async function cashbox(o, per, cur) {
    let bal = null, mov = null, e1 = null;
    try { bal = boxBalances(await api(P.cashBal, o), cur); } catch (e) {
      if (e.ib === 'auth') throw e;
      try { bal = boxBalances(await api(P.cashBal2, { ...o, json: { filters: {} } }), cur); } catch (e2) { if (e2.ib === 'auth') throw e2; e1 = e; console.warn('iBox касса қалдығы', e, e2); }
    }
    try { mov = await cashMoves(o, per, cur); } catch (e) { if (e.ib === 'auth') throw e; e1 = e1 || e; console.warn('iBox касса кирим-шығымы', e); }
    if (!bal && !mov) throw e1 || err('shape', 0, 'cashbox');
    // қалдық ҳәм қозғалыс бир кесте: касса аты бойынша
    const map = new Map();
    const get = (name, id) => { const k = name.toLowerCase(); let x = map.get(k); if (!x) map.set(k, x = { id: id ?? null, name, bal: null, inc: {}, out: {}, n: 0 }); return x; };
    for (const b of bal || []) { const x = get(b.name, b.id); x.bal = b.bal; }
    for (const m of (mov && mov.boxes) || []) { const x = get(m.name); x.inc = m.inc; x.out = m.out; x.n = m.n; }
    return { boxes: [...map.values()], dirs: mov ? mov.dirs : [], hasBal: !!bal, hasMov: !!mov, partial: !!(mov && mov.partial), n: mov ? mov.n : 0 };
  }

  /* ---------- күнлер (ямаса айлар) бойынша түсим ҳәм пайда ---------- */
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function buckets(per) {
    const a = new Date(per.from), b = new Date(per.to);
    const start = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    const end = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    const days = Math.round((end - start) / 864e5) + 1;
    const out = [];
    if (days <= 62) {
      for (let i = 0; i < days; i++) { const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i); out.push({ key: ymd(d), from: d, to: d }); }
      return { unit: 'd', list: out };
    }
    let m = new Date(start.getFullYear(), start.getMonth(), 1);
    while (m <= end && out.length < 36) {
      const f = m < start ? start : m;
      const lastDay = new Date(m.getFullYear(), m.getMonth() + 1, 0);
      out.push({ key: ymd(m).slice(0, 7), from: f, to: lastDay > end ? end : lastDay });
      m = new Date(m.getFullYear(), m.getMonth() + 1, 1);
    }
    return { unit: 'm', list: out };
  }
  async function pool(n, items, fn) {
    let i = 0;
    const run = async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } };
    await Promise.all(Array.from({ length: Math.min(n, items.length) }, run));
  }
  // cache: {ключ: {at, rev, cost, profit}} — бурынғы күнлер қайта сораўсыз алынады
  async function fetchDaily(o, per, opts = {}) {
    const cur = opts.cur || 'UZS', old = opts.oldProfit === true, cache = opts.cache || {};
    const now = opts.now || Date.now();
    const B = buckets(per);
    const today = new Date(now); const y0 = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    const rows = B.list.map(b => ({ key: b.key, from: ymd(b.from), to: ymd(b.to), rev: 0, cost: 0, profit: 0, future: b.from > today }));
    let fail = null;
    await pool(4, B.list, async (b, k) => {
      const r = rows[k];
      if (r.future) return;
      const ck = (old ? 'o|' : '') + r.from + '|' + r.to;
      const c = cache[ck];
      // кеше ҳәм бүгин ҳәр сапары жаңадан; бурынғылар — 12 саат сақланады
      if (c && b.to < y0 && now - c.at < 12 * 3600e3) { r.rev = c.rev; r.cost = c.cost; r.profit = c.profit; return; }
      const f = new Date(b.from.getFullYear(), b.from.getMonth(), b.from.getDate(), 0, 0, 0, 0);
      const t = new Date(b.to.getFullYear(), b.to.getMonth(), b.to.getDate(), 23, 59, 59, 999);
      try {
        const ls = salesLines((await profitRows(o, { from: f.toISOString(), to: t.toISOString() }, null, old)).rows, cur).lines;
        for (const l of ls) { r.rev += l.rev; r.cost += l.cost; r.profit += l.profit; }
        cache[ck] = { at: now, rev: r.rev, cost: r.cost, profit: r.profit };
      } catch (e) { if (e.ib === 'auth') throw e; fail = fail || e; r.miss = true; }
    });
    if (fail && rows.every(r => r.miss || r.future)) throw fail;
    // ескилерин тазалаў
    const keys = Object.keys(cache);
    if (keys.length > 500) keys.sort((a, b) => cache[a].at - cache[b].at).slice(0, keys.length - 500).forEach(k => delete cache[k]);
    return { kind: 'day', store: '', period: per.label, cur, unit: B.unit, days: rows.map(({ future, ...r }) => r).filter((r, i) => !rows[i].future), miss: rows.some(r => r.miss) };
  }

  /* ---------- барлығын алыў ---------- */
  // o: {host, token, filial}; per: range(); cur: тийкарғы валюта; whs: складлар; step(name) — ҳәр қадамда
  // қатардан майдан: «outlet.name» тегис ямаса {outlet:{name}} ишки болыўы мүмкин
  const fld = (r, k) => (r[k] !== undefined ? r[k] : k.split('.').reduce((a, x) => (a && typeof a === 'object' ? a[x] : undefined), r));
  const ymd2dmy = v => str(v).replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, '$3.$2.$1');
  // сатыў сәнеси → жергиликли күн 'YYYY-MM-DD' (UTC ўақыт берилсе — өз ўақтымызға аўдарамыз)
  const dayOf = v => {
    const s0 = str(v);
    if (!s0) return '';
    if (/\d[T ]\d{2}:\d{2}.*(Z|[+-]\d{2}:?\d{2})$/.test(s0)) { const dt = new Date(s0); if (!isNaN(dt)) return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`; }
    return /^\d{4}-\d{2}-\d{2}/.test(s0) ? s0.slice(0, 10) : '';
  };

  // бир склад бойынша төленбеген сатыўлар (Отгрузки: payment_state 4 — төленбеген, 3 — жартылай) → клиентлер
  async function shipDebts(o, w, cur) {
    const by = new Map(), ids = new Set();
    let n = 0;
    for (const st of [4, 3]) {
      const f = { payment_state: st };
      if (w) f['shipment_details.warehouse.id'] = [w.id];
      const { rows } = await allRows(P.ship, o, { available: 1 }, { filters: f });
      for (const r of rows) {
        if (!r || typeof r !== 'object') continue;
        if (r.id != null) { if (ids.has(r.id)) continue; ids.add(r.id); }
        const stt = +fld(r, 'status');
        if (stt === 21 || stt === 25) continue; // черновик, бийкар етилген
        let un = num(fld(r, 'unpaid_total'));
        if (un === null) {
          const tt = num(fld(r, 'total'));
          if (tt !== null) un = tt - (num(fld(r, 'return_total')) || 0) + (num(fld(r, 'total_cashback_used')) || 0) - (num(fld(r, 'payment_total')) || 0);
        }
        if (!(un > 0.005)) continue;
        const name = str(fld(r, 'outlet.name') || fld(r, 'outlet_name'));
        if (!name) continue;
        const c = curOf(fld(r, 'currency.code') || fld(r, 'currency_code')) || cur;
        const key = fld(r, 'outlet.id') ?? name;
        let x = by.get(key);
        if (!x) by.set(key, x = { id: fld(r, 'outlet.id') ?? null, party: name, bal: {}, n: 0, d0: '', sh: [] });
        x.bal[c] = (x.bal[c] || 0) - un; // минус — бизге қарыз (Должники сыяқлы)
        x.n++;
        const d = dayOf(fld(r, 'shipment_date') || fld(r, 'date'));
        if (d && (!x.d0 || d < x.d0)) x.d0 = d;
        x.sh.push([d, c, Math.round(un * 100) / 100]); // ҳәр төленбеген сатыў: күн, валюта, сумма
        n++;
      }
    }
    const list = [...by.values()].map(x => { const D = { id: x.id, party: x.party, bal: x.bal, role: 'c', ships: x.n, sh: x.sh }; if (x.d0) D.date = ymd2dmy(x.d0); return D; });
    return { list, n };
  }

  // атлардың салыстырыўы ушын: кишкене ҳәрип, артық бос орынсыз
  const nameKey = v => str(v).toLowerCase().replace(/[«»"'`]/g, '').replace(/\s+/g, ' ').trim();
  const pkey = d => (d.id != null ? 'i' + d.id : '');

  // «Взаиморасчёты» (report/outlet-report/mutual-settlement): ҳәр клиент ҳәм валюта бойынша
  // debt — жәми алғаны (жибериленген), payment — жәми төлегени, balance — бүгинги қалдық (минус — бизге қарыз)
  function msList(rows, cur) {
    const m = new Map();
    for (const r of rows || []) {
      if (!r || typeof r !== 'object') continue;
      const io = r.id && typeof r.id === 'object' ? r.id : null;
      const id = io ? io.id ?? null : r.id ?? r.outlet_id ?? r.counter_party_id ?? null;
      const party = str(r.name || r.outlet_name || r.counter_party_name || (io && io.name));
      if (!party) continue;
      const c = curOf(r.currency_code || fld(r, 'currency.code')) || cur;
      const got = num(r.debt), paid = num(r.payment), b = num(r.balance);
      if (got === null && paid === null && b === null) continue;
      const key = id != null ? 'i' + id : 'n' + nameKey(party);
      let x = m.get(key);
      if (!x) m.set(key, x = { id, party, got: {}, paid: {}, bal: {}, cid: {} });
      x.got[c] = (x.got[c] || 0) + (got || 0);
      x.paid[c] = (x.paid[c] || 0) + (paid || 0);
      x.bal[c] = (x.bal[c] || 0) + (b !== null ? b : (paid || 0) - (got || 0));
      const cid = r.currency_id ?? fld(r, 'currency.id') ?? (io && io.currency_id);
      if (cid != null) x.cid[c] = cid;
    }
    return [...m.values()];
  }

  // Клиенттиң ҳақыйқый қарызы (валюта бойынша, оң сан) — iBox «Должники» ямаса «Взаиморасчёты» қалдығынан
  function truthMap(list) {
    const byId = new Map(), byName = new Map();
    for (const d of list || []) {
      const t = {};
      for (const [c, n] of Object.entries(d.bal || {})) if (n < -0.005) t[c] = -n;
      if (d.id != null) byId.set(String(d.id), { t, name: nameKey(d.party) });
      const nk = nameKey(d.party);
      if (nk) { const o = byName.get(nk) || {}; for (const [c, n] of Object.entries(t)) o[c] = (o[c] || 0) + n; byName.set(nk, o); }
    }
    return { byId, byName };
  }

  // Магазинлер бойынша (төленбеген сатыўлардан) қарызларды клиенттиң iBox-тағы ҳақыйқый қалдығына сәйкеслеў.
  // Клиент сатыўдан кейин кассаға бөлек төлесе, iBox сатыўды «төленбеген» деп қалдырады. Бундай төлемлер
  // ең ески сатыўлардан баслап есапқа алынады: қарыз ретинде тек ең жаңа сатыўлар қалады (жәми — ҳақыйқый қалдық).
  // Қалдығы жоқ клиент дизимнен шығады.
  function reconcile(per1, T) {
    // id-лер бир түрли ме (сатыўдағы клиент id = «Должники» id): атлары сәйкес келиўи керек
    let hit = 0, agree = 0;
    for (const s of per1) for (const d of s.list) if (d.id != null && T.byId.has(String(d.id))) { hit++; if (T.byId.get(String(d.id)).name === nameKey(d.party)) agree++; }
    const useId = hit > 0 && agree / hit >= 0.6;
    const truthOf = d => {
      if (useId && d.id != null) { const x = T.byId.get(String(d.id)); return x ? x.t : {}; }
      return T.byName.get(nameKey(d.party)) || {};
    };
    const groups = new Map();
    for (const s of per1) for (const d of s.list) {
      const k = useId && d.id != null ? 'i' + d.id : 'n' + nameKey(d.party);
      let g = groups.get(k);
      if (!g) groups.set(k, g = { t: truthOf(d), xs: [] });
      for (const x of d.sh || []) g.xs.push(x);
    }
    const keep = new Map();
    let cut = 0, gone = 0;
    for (const g of groups.values()) {
      for (const c of new Set(g.xs.map(x => x[1]))) {
        let left = g.t[c] || 0;
        const xs = g.xs.filter(x => x[1] === c).sort((a, b) => String(b[0] || '').localeCompare(String(a[0] || '')));
        for (const x of xs) {
          const v = Math.max(0, Math.min(x[2], left));
          left -= v;
          if (v > 0.005) keep.set(x, Math.round(v * 100) / 100);
          if (x[2] - v > 0.005) cut += x[2] - v;
        }
      }
    }
    for (const s of per1) {
      s.list = s.list.map(d => {
        const sh = (d.sh || []).filter(x => keep.has(x)).map(x => [x[0], x[1], keep.get(x)]);
        if (!sh.length) { gone++; return null; }
        const bal = {};
        let d0 = '';
        for (const x of sh) { bal[x[1]] = (bal[x[1]] || 0) - x[2]; if (x[0] && (!d0 || x[0] < d0)) d0 = x[0]; }
        const D = Object.assign({}, d, { bal, sh, ships: sh.length });
        if (d0) D.date = ymd2dmy(d0);
        return D;
      }).filter(Boolean);
    }
    return { useId, gone, cut: Math.round(cut) };
  }

  // клиенттиң есап-кесабы (акт сверки): ҳәр ҳүжжет — алды / берди / қалдық
  function actRows(res) {
    const rows = rowsOf(res) || [];
    const out = [];
    for (const r of rows) {
      if (!r || typeof r !== 'object') continue;
      const got = num(r.debt), paid = num(r.payment), bal = num(r.balance);
      if (got === null && paid === null && bal === null) continue;
      out.push({ date: ymd2dmy(r.document_date || r.date || r.created_at), num: str(r.number || r.document_number || r.name), type: str(r.payment_type_name || r.type_name || r.document_type_name), note: str(r.comment), got: got || 0, paid: paid || 0, bal });
    }
    const T = res && typeof res === 'object' && !Array.isArray(res) ? (res.totals && typeof res.totals === 'object' && !Array.isArray(res.totals) ? res.totals : res) : {};
    const tot = { got: num(T.total_debt), paid: num(T.total_payment), bal: num(T.total_balance) };
    if (tot.got === null) tot.got = out.reduce((a, x) => a + x.got, 0);
    if (tot.paid === null) tot.paid = out.reduce((a, x) => a + x.paid, 0);
    if (tot.bal === null && out.length) tot.bal = out[out.length - 1].bal;
    return { rows: out, tot };
  }
  async function currencies(o) {
    const { rows } = await allRows(P.curs, o, {}, undefined, 100);
    const m = {};
    for (const r of rows) { const c = curOf(r && (r.code || r.name)); if (c && r.id != null && m[c] == null) m[c] = r.id; }
    return m;
  }
  // бир клиенттиң бир валютадағы есап-кесабы
  async function act(o, id, cid) {
    return actRows(await api(P.act, { ...o, json: { filters: { counter_party_id: id, currency_id: cid, sort_by: 'date' } } }));
  }

  // dashboard/daily-statistic → {debtors:{client:{count,total:[{total,currency_code}]}, supplier}, creditors:{client, supplier}}
  function dashDebts(res, cur) {
    const b = res && typeof res === 'object' ? (res.debtors || res.creditors ? res : res.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : null) : null;
    if (!b || !(b.debtors || b.creditors)) return null;
    const g = x => {
      if (!x || typeof x !== 'object') return null;
      const m = {};
      for (const [c, n] of Object.entries(balances(x.total ?? x.totals ?? x.balance, cur))) if (n) m[c] = Math.abs(n);
      const n = num(typeof x.count === 'number' ? x.count : str(x.count));
      return { n: n || 0, m };
    };
    const d = b.debtors || {}, c = b.creditors || {};
    const r = { c: g(d.client), sd: g(d.supplier), ca: g(c.client), s: g(c.supplier) };
    return Object.values(r).some(Boolean) ? r : null;
  }

  async function fetchAll(o, per, opts = {}) {
    const cur = opts.cur || 'UZS';
    const whs = opts.whs || [];
    const step = opts.step || (() => {});
    const out = [], warn = [], diag = [];
    const period = per.label;
    const soft = (part, e) => {
      if (e && e.ib === 'auth') throw e;
      console.warn('iBox', part, e);
      const w = { part, code: (e && e.ib) || 'shape', status: e && e.status, info: e && e.info };
      warn.push(w); diag.push(Object.assign({ fail: true }, w));
    };

    // 1) сатыў ҳәм пайда — ҳәр склад бөлек
    step('sales');
    let old = opts.oldProfit === true;
    let total = null;
    try {
      try { total = await profitRows(o, per, null, old); } catch (e) {
        if (old || opts.oldProfit === false || !['none', 'perm', 'http'].includes(e.ib)) throw e;
        old = true; total = await profitRows(o, per, null, true);
      }
    } catch (e) { soft('sales', e); }
    if (total) {
      const all = salesLines(total.rows, cur).lines;
      diag.push({ part: 'sales', n: all.length });
      let per1 = null;
      if (whs.length > 1) {
        try {
          per1 = [];
          for (const w of whs) {
            const ls = salesLines((await profitRows(o, per, w.id, old)).rows, cur).lines;
            if (ls.length) per1.push({ w, lines: ls });
          }
          // складлар бойынша сүзгиш исламаса (ҳәммеси жәми менен бирдей) — бөлмеймиз
          const t0 = sumRev(all);
          if (per1.length > 1 && per1.every(x => Math.abs(sumRev(x.lines) - t0) < 0.5)) per1 = null;
        } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox складлар бойынша сатыў', e); per1 = null; }
      }
      if (per1 && per1.length) {
        for (const x of per1) out.push({ kind: 'sales', store: x.w.name, period, cur, lines: x.lines });
        // ҳеш бир складқа кирмеген сатыў (хызметлер ҳәм т.б.)
        const rest = new Map(all.map(l => [l.id ?? l.name, Object.assign({}, l)]));
        for (const x of per1) for (const l of x.lines) {
          const r = rest.get(l.id ?? l.name);
          if (r) { r.rev -= l.rev; r.cost -= l.cost; r.profit -= l.profit; r.qty -= l.qty; }
        }
        const left = [...rest.values()].filter(l => Math.abs(l.rev) > 0.5 || Math.abs(l.profit) > 0.5);
        if (left.length) out.push({ kind: 'sales', store: '', period, cur, lines: left });
      } else if (all.length) out.push({ kind: 'sales', store: whs.length === 1 ? whs[0].name : '', period, cur, lines: all });
    }

    // 2) шығынлар (пайда-зиян есабатынан)
    step('pnl');
    try {
      const x = pnlExp(await api(P.pnl, { ...o, params: { date_from: per.from, date_to: per.to } }), cur);
      out.push({ kind: 'exp', store: '', period, cur, list: x.list, net: x.net, gross: x.gross });
      diag.push({ part: 'pnl', n: x.list.length });
    } catch (e) { soft('pnl', e); }

    // 3) қарызлар
    step('debts');
    const seen = new Set();
    let gList = null; // «Должники» — клиентлердиң ҳақыйқый қалдығы
    // iBox «Должники»: қарым-қатнас 1 тек клиент, 2 тек поставщик, 4 екеўи де; «Кредиторы»: 1 клиент, 2 поставщик
    const DEBT_Q = { sort_by: 'counter_party.due_date', available: 1 };
    for (const [path, role, rel] of [[P.debtors, 'c', [1, 2, 4]], [P.creditors, 's', [1, 2]]]) {
      const part = role === 'c' ? 'debtors' : 'creditors';
      try {
        let rows = null, e1 = null, how = '';
        try { rows = (await allRows(path, o, DEBT_Q, { filters: { relation_types: rel } })).rows; } catch (e) { if (e.ib === 'auth') throw e; e1 = e; }
        if (!rows || !rows.length) {
          // сүзгишсиз де сорап көремиз (iBox нусқасы басқаша болса)
          try {
            const r2 = (await allRows(path, o, {})).rows;
            if (r2.length || !rows) { rows = r2; how = 'plain'; }
          } catch (e) { if (e.ib === 'auth') throw e; if (!rows) throw e1 || e; }
        }
        // белги: «Должники» дизиминде көпшилиги бизге қарыз (iBox-та минус), «Кредиторы» — биз қарызбыз (плюс).
        // Басқаша келсе — белгини аўдарамыз.
        let pos = 0, neg = 0;
        for (const r of rows) {
          if (!r || typeof r !== 'object') continue;
          const v = Object.values(balances(r.total ?? r.balances ?? r.balance, cur)).reduce((a, n) => a + Math.sign(n), 0);
          if (v > 0) pos++; else if (v < 0) neg++;
        }
        const k = (role === 'c' ? pos > neg : neg > pos) ? -1 : 1;
        const list = debtList(rows, role, cur, k).filter(d => { if (d.id == null) return true; if (seen.has(d.id)) return false; seen.add(d.id); return true; });
        if (role === 'c') gList = list;
        const dg = { part, n: rows.length, m: list.length };
        if (how) dg.how = how;
        if (k < 0) dg.flip = true;
        // қатарлар келип, сумма табылмаса — дизимниң түри (атлары емес, тек бағана атлары)
        if (rows.length && !list.length && rows[0] && typeof rows[0] === 'object') dg.keys = Object.keys(rows[0]).slice(0, 16).join(', ') + ' | total: ' + str(JSON.stringify(rows[0].total ?? null)).slice(0, 60);
        diag.push(dg);
        for (const side of ['c', 's']) {
          const pt = list.filter(d => d.role === side);
          if (pt.length) {
            const f = out.find(x => x.kind === 'debts' && x.side === side);
            if (f) f.list.push(...pt); else out.push({ kind: 'debts', store: '', side, cur, list: pt });
          }
        }
      } catch (e) { soft(part, e); }
    }
    // iBox бас бетиндеги жәми қарызлар (Должники / Кредиторы) — тексериў ушын ҳәм дизим алынбаса
    try {
      const x = dashDebts(await api(P.dstat, o), cur);
      if (x) { out.push(Object.assign({ kind: 'dsum', cur, at: Date.now() }, x)); diag.push({ part: 'dsum', n: ['c', 'sd', 'ca', 's'].reduce((a, q) => a + (x[q] ? x[q].n || 0 : 0), 0) }); }
      else diag.push({ part: 'dsum', fail: true, code: 'shape' });
    } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox dashboard', e); diag.push({ part: 'dsum', fail: true, code: e.ib || 'shape', status: e.status, info: e.info }); }

    // 3а) «Взаиморасчёты»: ҳәр клиенттиң жәми алғаны, төлегени ҳәм бүгинги қалдығы
    let ms = null;
    try {
      let rows;
      try { rows = (await allRows(P.ms, o, {}, { filters: { outlet: 1, balance: 2 } }, 100)).rows; } catch (e) {
        if (e.ib === 'auth' || !['http', 'shape'].includes(e.ib)) throw e;
        rows = (await allRows(P.ms, o, {}, { filters: { outlet: 1 } }, 100)).rows;
      }
      ms = msList(rows, cur);
      const dg = { part: 'ms', n: rows.length, m: ms.filter(x => Object.values(x.bal).some(n => n < -0.005)).length };
      if (rows.length && !ms.length && rows[0] && typeof rows[0] === 'object') dg.keys = Object.keys(rows[0]).slice(0, 16).join(', ');
      diag.push(dg);
    } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox взаиморасчёты', e); diag.push({ part: 'ms', fail: true, code: e.ib || 'shape', status: e.status, info: e.info }); }
    // «Должники» алынбаса — қарызлар дизими «Взаиморасчёты»дан
    if ((!gList || !gList.length) && ms && ms.length) {
      const list = ms.filter(x => Object.values(x.bal).some(n => n < -0.005)).map(x => ({ id: x.id, party: x.party, bal: Object.assign({}, x.bal), role: 'c' }));
      if (list.length) {
        gList = list;
        const f = out.find(x => x.kind === 'debts' && x.side === 'c' && !x.bs);
        if (f) f.list = list.concat(f.list.filter(d => d.role !== 'c')); else out.push({ kind: 'debts', store: '', side: 'c', cur, list });
        diag.push({ part: 'debtors', n: list.length, m: list.length, how: 'ms' });
      }
    }
    const msBy = new Map();
    for (const x of ms || []) { if (x.id != null) msBy.set('i' + x.id, x); msBy.set('n' + nameKey(x.party), x); }
    const msOf = d => (d.id != null && msBy.get('i' + d.id)) || msBy.get('n' + nameKey(d.party));
    const T = truthMap(gList && gList.length ? gList : null);
    // ҳәр клиентке: жәми алғаны / төлегени (барлық магазинлер), валюта id (есап-кесап ушын)
    const enrich = d => {
      const x = msOf(d);
      if (x) { d.got = Object.assign({}, x.got); d.paid = Object.assign({}, x.paid); d.cid = Object.assign({}, x.cid); if (d.id == null && x.id != null) d.id = x.id; }
      return d;
    };
    for (const f of out) if (f.kind === 'debts' && f.side === 'c') f.list.forEach(enrich);

    // 3б) ҳәр магазинниң клиент қарызлары — склад бойынша төленбеген сатыўлардан
    if (whs.length > 1) {
      try {
        const per1 = [];
        let n = 0;
        for (const w of whs) {
          const x = await shipDebts(o, w, cur);
          n += x.n;
          per1.push({ w, list: x.list });
        }
        // склад сүзгиши исламаса (ҳәммеси бирдей) — магазинлерге бөлмеймиз
        const sig = l => JSON.stringify(l.map(d => [d.party, d.bal]).sort());
        const same = per1.length > 1 && per1.every(x => x.list.length && sig(x.list) === sig(per1[0].list));
        if (same) diag.push({ part: 'sdebt', n, same: true });
        else {
          // ҳақыйқый қалдыққа сәйкеслеў (бөлек төленген сатыўлар — қарыз емес)
          if (gList && gList.length) {
            const r = reconcile(per1, T);
            diag.push({ part: 'recon', n: r.gone, m: r.cut, how: r.useId ? 'id' : 'name' });
          } else diag.push({ part: 'recon', fail: true, code: 'none' });
          for (const x of per1) for (const d of x.list) {
            enrich(d);
            // клиенттиң барлық магазинлердеги бүгинги қарызы
            const xi = d.id != null && T.byId.get(String(d.id));
            const tb = xi && xi.name === nameKey(d.party) ? xi.t : T.byName.get(nameKey(d.party));
            if (tb && Object.keys(tb).length) d.tb = Object.assign({}, tb);
          }
          for (const x of per1) if (x.list.length) out.push({ kind: 'debts', store: x.w.name, side: 'c', bs: true, cur, list: x.list });
          diag.push({ part: 'sdebt', n, m: per1.reduce((a, x) => a + x.list.length, 0) });
        }
      } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox магазин қарызлары', e); diag.push({ part: 'sdebt', fail: true, code: e.ib || 'shape', status: e.status, info: e.info }); }
    }

    // 4) склад — ҳәр склад бөлек
    step('stock');
    try {
      let n = 0;
      if (whs.length > 1) {
        for (const w of whs) {
          const items = stockItems(await stockRows(o, w.id), cur);
          n += items.length;
          if (items.length) out.push({ kind: 'stock', store: w.name, cur, items });
        }
      } else {
        const items = stockItems(await stockRows(o, null), cur);
        n = items.length;
        if (items.length) out.push({ kind: 'stock', store: whs.length === 1 ? whs[0].name : '', cur, items });
      }
      diag.push({ part: 'stock', n });
    } catch (e) { soft('stock', e); }

    // 5) сатыўшылар ҳәм клиентлер (барлық магазинлер бойынша)
    for (const kind of ['emp', 'cli']) {
      step(kind);
      try {
        const list = partyList(await partyRows(o, per, kind, old));
        if (list.length) out.push({ kind, store: '', period, cur, list });
        diag.push({ part: kind, n: list.length });
      } catch (e) { soft(kind, e); }
    }

    // 6) касса
    step('cash');
    try { const c = await cashbox(o, per, cur); out.push(Object.assign({ kind: 'cash', store: '', period, cur, at: Date.now() }, c)); diag.push({ part: 'cash', n: c.boxes.length }); } catch (e) { soft('cash', e); }

    return { files: out, warn, diag };
  }

  /* ---------- Есабат ушын нәтийже (Report.analyze сыяқлы) ---------- */
  let label = k => k;
  const setLabel = fn => { label = fn; };
  const M = (n, c) => (n ? { [c]: n } : {});
  function result(x) {
    if (!x || typeof x !== 'object' || !x.kind) throw Object.assign(new Error('iBox file'), { code: 'format' });
    const c = x.cur || 'UZS';
    const out = { kind: x.kind, head: -1, period: x.period || null, store: x.store || '', rowStores: false, cols: {}, ibox: true };
    if (x.kind === 'sales') {
      out.lines = x.lines.map(l => {
        const L = { name: l.name, sku: l.sku || '', qty: l.qty, unit: l.unit || '', rev: M(l.rev, c), cost: M(l.cost, c), profit: M(l.profit, c) };
        for (const f of ['cat', 'group', 'brand']) if (l[f]) L[f] = l[f];
        return L;
      });
      out.has = { cost: true, profit: true };
    } else if (x.kind === 'exp') {
      out.list = x.list.map(e => ({ art: e.art || label('ibx_' + e.key), amt: M(e.amt, c), note: 'iBox' }));
      if (x.net !== undefined) out.net = M(x.net, c);
    } else if (x.kind === 'debts') {
      out.side = out.autoSide = x.side;
      if (x.bs) out.bs = true;
      out.sign = out.autoSign = 1;
      out.signed = false;
      out.parties = x.list.map(d => {
        const D = { party: d.party, side: d.role || x.side, debt: {}, adv: {} };
        const s = D.side === 's' ? 1 : -1; // клиент: минус — бизге қарыз; поставщик: оң — биз қарызбыз
        for (const [cc, n] of Object.entries(d.bal || {})) {
          const v = n * s, k = cc || c;
          if (v > 0) D.debt[k] = (D.debt[k] || 0) + v; else if (v < 0) D.adv[k] = (D.adv[k] || 0) - v;
        }
        for (const f of ['phone', 'date', 'note', 'ships']) if (d[f]) D[f] = d[f];
        if (d.id != null) D.id = d.id;
        for (const f of ['got', 'paid', 'cid', 'tb']) if (d[f] && Object.keys(d[f]).length) D[f] = Object.assign({}, d[f]);
        if (Array.isArray(d.sh)) D.sh = d.sh.map(x => [x[0], x[1] || c, x[2]]);
        return D;
      });
    } else if (x.kind === 'stock') {
      out.items = x.items.map((it, i) => Object.assign({ k: i + '|' + it.name }, it));
    } else if (x.kind === 'emp' || x.kind === 'cli') {
      out.list = (x.list || []).map(p => ({ id: p.id, name: p.name || '', cat: p.cat || '', qty: p.qty || 0, rev: M(p.rev, c), cost: M(p.cost, c), profit: M(p.profit, c) }));
    } else if (x.kind === 'cash') {
      out.at = x.at || 0;
      out.hasBal = !!x.hasBal; out.hasMov = !!x.hasMov; out.partial = !!x.partial; out.n = x.n || 0;
      out.boxes = (x.boxes || []).map(b => ({ name: b.name || '', bal: b.bal ? Object.assign({}, b.bal) : null, inc: Object.assign({}, b.inc), out: Object.assign({}, b.out), n: b.n || 0 }));
      out.dirs = (x.dirs || []).map(d => ({ name: d.name || '', inc: Object.assign({}, d.inc), out: Object.assign({}, d.out), n: d.n || 0 }));
    } else if (x.kind === 'dsum') {
      out.at = x.at || 0;
      for (const q of ['c', 'sd', 'ca', 's']) out[q] = x[q] ? { n: x[q].n || 0, m: Object.assign({}, x[q].m) } : null;
    } else if (x.kind === 'day') {
      out.unit = x.unit === 'm' ? 'm' : 'd';
      out.miss = !!x.miss;
      out.days = (x.days || []).map(d => ({ key: d.key, from: d.from, to: d.to, rev: M(d.rev, c), cost: M(d.cost, c), profit: M(d.profit, c), miss: !!d.miss }));
    } else throw Object.assign(new Error('iBox file'), { code: 'format' });
    return out;
  }

  return { DEF_HOST, HOST_RE, api, login, info, logout, warehouses, fetchAll, fetchDaily, range, result, setLabel, curOf, act, currencies, _: { msList, truthMap, reconcile, actRows, salesLines, pnlExp, debtList, dashDebts, shipDebts, balances, stockItems, addParams, partyList, boxBalances, buckets } };
});
