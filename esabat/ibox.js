/* Neo Doors — Есабат: iBox-тан есабатларды өзи алыў.
   iBox сайтының өз API-ы (сайттағы «Склад» бети де соны қолланады):
     user/login → токен, user/info → филиаллар ҳәм тийкарғы валюта,
     report/profitability → товарлар бойынша сатыў ҳәм пайда (ҳәр склад бөлек),
     report/profit-and-loss/v2 → шығынлар, outlet/client/debtors ҳәм outlet/supplier/creditors → қарызлар,
     report/days-in-stock/by-product → склад қалдығы.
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

  // бир неше бетке бөлинген дизим
  async function allRows(path, o, params, json) {
    const first = await api(path, { ...o, params: { per_page: -1, ...params }, json });
    let rows = rowsOf(first);
    if (!rows) throw err('shape', 0, path + ': ' + (first && typeof first === 'object' ? Object.keys(first).join(', ') : typeof first));
    const last = first && +first.last_page;
    if (last > 1 && rows.length) {
      for (let pg = 2; pg <= Math.min(last, 200); pg++) {
        const more = rowsOf(await api(path, { ...o, params: { per_page: first.per_page || 100, ...params, page: pg }, json })) || [];
        if (!more.length) break;
        rows = rows.concat(more);
      }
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
    const res = await api(old ? P.profitOld : P.profit, { ...o, params: { filters } });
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
  function debtList(rows, role, cur) {
    const list = [];
    for (const r of rows || []) {
      if (!r || typeof r !== 'object') continue;
      const cp = r.counter_party && typeof r.counter_party === 'object' ? r.counter_party : {};
      const party = str(r.name || r.counter_party_name || cp.name);
      if (!party) continue;
      const bal = balances(r.total ?? r.balances ?? r.balance, cur);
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

  /* ---------- барлығын алыў ---------- */
  // o: {host, token, filial}; per: range(); cur: тийкарғы валюта; whs: складлар; step(name) — ҳәр қадамда
  async function fetchAll(o, per, opts = {}) {
    const cur = opts.cur || 'UZS';
    const whs = opts.whs || [];
    const step = opts.step || (() => {});
    const out = [], warn = [];
    const period = per.label;
    const soft = (part, e) => { if (e && e.ib === 'auth') throw e; console.warn('iBox', part, e); warn.push({ part, code: (e && e.ib) || 'shape', info: e && e.info }); };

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
    } catch (e) { soft('pnl', e); }

    // 3) қарызлар
    step('debts');
    const seen = new Set();
    for (const [path, role] of [[P.debtors, 'c'], [P.creditors, 's']]) {
      try {
        const { rows } = await allRows(path, o);
        const list = debtList(rows, role, cur).filter(d => { if (d.id == null) return true; if (seen.has(d.id)) return false; seen.add(d.id); return true; });
        for (const side of ['c', 's']) {
          const part = list.filter(d => d.role === side);
          if (part.length) {
            const f = out.find(x => x.kind === 'debts' && x.side === side);
            if (f) f.list.push(...part); else out.push({ kind: 'debts', store: '', side, cur, list: part });
          }
        }
      } catch (e) { soft(role === 'c' ? 'debtors' : 'creditors', e); }
    }

    // 4) склад — ҳәр склад бөлек
    step('stock');
    try {
      if (whs.length > 1) {
        for (const w of whs) {
          const items = stockItems(await stockRows(o, w.id), cur);
          if (items.length) out.push({ kind: 'stock', store: w.name, cur, items });
        }
      } else {
        const items = stockItems(await stockRows(o, null), cur);
        if (items.length) out.push({ kind: 'stock', store: whs.length === 1 ? whs[0].name : '', cur, items });
      }
    } catch (e) { soft('stock', e); }

    return { files: out, warn };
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
      out.sign = out.autoSign = 1;
      out.signed = false;
      out.parties = x.list.map(d => {
        const D = { party: d.party, side: d.role || x.side, debt: {}, adv: {} };
        const s = D.side === 's' ? 1 : -1; // клиент: минус — бизге қарыз; поставщик: оң — биз қарызбыз
        for (const [cc, n] of Object.entries(d.bal || {})) {
          const v = n * s, k = cc || c;
          if (v > 0) D.debt[k] = (D.debt[k] || 0) + v; else if (v < 0) D.adv[k] = (D.adv[k] || 0) - v;
        }
        for (const f of ['phone', 'date', 'note']) if (d[f]) D[f] = d[f];
        return D;
      });
    } else if (x.kind === 'stock') {
      out.items = x.items.map((it, i) => Object.assign({ k: i + '|' + it.name }, it));
    } else throw Object.assign(new Error('iBox file'), { code: 'format' });
    return out;
  }

  return { DEF_HOST, HOST_RE, api, login, info, logout, warehouses, fetchAll, range, result, setLabel, curOf, _: { salesLines, pnlExp, debtList, balances, stockItems, addParams } };
});
