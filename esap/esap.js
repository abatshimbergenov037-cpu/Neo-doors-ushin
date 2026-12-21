/* Neo Doors — Sawda esap: satıw (kassa), sklad, qarızlar, rasxodlar hám esabat.
   Maǵlıwmat Claude artefaktı ishinde bulıtta (db), basqa jerde usı brauzerde (localStorage) saqlanadı. */
{
'use strict';

/* ================= járdemshi funkciyalar ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n0 = v => { const x = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/[\s\u00a0]/g, '').replace(',', '.')); return isFinite(x) ? x : 0; };
const grp = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const fmtN = v => { const r = Math.round(n0(v) * 1000) / 1000; const [i, d] = Math.abs(r).toString().split('.'); return (r < 0 ? '−' : '') + grp(i) + (d ? ',' + d : ''); };
const fmtIn = v => { const r = Math.round(n0(v) * 1000) / 1000; return String(r).replace('.', ','); };
const moneyT = v => { const r = Math.round(n0(v)); return (r < 0 ? '−' : '') + grp(String(Math.abs(r))) + '\u00a0' + (S.settings.cur || 'swm'); };
const money = v => esc(moneyT(v));
const sumBy = (a, f) => a.reduce((s, x) => s + n0(f(x)), 0);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const digits = s => String(s || '').replace(/\D/g, '');

const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dstr(new Date());
const nowTs = () => { const d = new Date(); return dstr(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
const parseD = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return dstr(d); };
const addMonths = (s, n) => { const d = parseD(s); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return dstr(d); };
const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const MONS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
const dHuman = s => { if (!s) return ''; const d = parseD(s); return d.getDate() + '-' + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); };
const tHuman = ts => String(ts || '').slice(11, 16);
const monthName = ym => { const [y, m] = ym.split('-').map(Number); return MON[m - 1][0].toUpperCase() + MON[m - 1].slice(1) + ' ' + y; };

/* izlew: latın, qaraqalpaq háripleri hám kirill birdey tabıladı */
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', ң: 'n', о: 'o', ө: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ү: 'u', ў: 'w', ф: 'f', х: 'x', ҳ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'a', і: 'i' };
const norm = s => String(s ?? '').toLowerCase()
  .replace(/[а-яёғқңөүўҳәі]/g, c => CYR[c] ?? c)
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const match = (hay, q) => { const w = norm(q).split(' ').filter(Boolean); if (!w.length) return true; const h = ' ' + norm(hay) + ' '; return w.every(x => h.includes(x)); };

const IC = {
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  box: '<svg viewBox="0 0 24 24"><path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
};

const IN_CLAUDE = !!(window.claude && typeof window.claude.use === 'function');
const FRAMED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const SITE = 'https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/esap/';
const UNITS = ['dana', 'kg', 'm', 'm²', 'komplekt', 'quti', 'litr'];
const PAY = [['naqd', 'Naqd'], ['karta', 'Karta'], ['otk', 'Ótkeriw'], ['qariz', 'Qarızǵa']];
const PAYT = { naqd: 'Naqd', karta: 'Karta', otk: 'Ótkeriw', qariz: 'Qarız' };
const ECATS = ['Ijara', 'Aylıq (jumısshılar)', 'Transport, jetkiziw', 'Kommunal (svet, gaz, suw)', 'Salıq', 'Reklama', 'Tovar ákeliw', 'Basqa'];

/* ================= maǵlıwmat ================= */
const KINDS = ['products', 'sales', 'payments', 'expenses', 'stockins'];
const DEF = { name: 'Neo Doors', phone: '+998 90 897 33 77', address: 'Nókis qalası, Aǵash Bazar', cur: 'swm', thanks: 'Satıp alǵanıńız ushın raxmet! Jáne kelińiz.', nasPct: 30, nasMonths: 6 };
const LKEY = 'neo-sawda-esap-v1', CKEY = 'neo-sawda-esap-cart';
const emptyCart = () => ({ lines: [], disc: '', method: 'naqd', paid: '', paidBy: 'naqd', cname: '', cphone: '', due: '', note: '' });
const S = {
  mode: 'boot', loaded: false, ro: false, busy: false, ver: 0, settings: { ...DEF },
  cart: emptyCart(), pq: '', pcat: '', tq: '', tcat: '', dq: '', dall: false, dtab: '', dside: 'c', dshop: '', dfrom: '', dto: '', asof: '', asofD: null, iq: '', ibdBusy: false, kshop: '', kall: false, rtab: '', cp: { k: 'bugin', from: '', to: '' }, cop: '', call: false,
  ef: { date: '', cat: ECATS[0], amt: '', note: '' }, em: '', rp: { k: 'ay', from: '', to: '' }, sf: {},
};
KINDS.forEach(k => { S[k] = new Map(); });

const local = {
  works: true,
  load() {
    try {
      const raw = localStorage.getItem(LKEY);
      if (raw) {
        const d = JSON.parse(raw);
        KINDS.forEach(k => (d[k] || []).forEach(r => { if (r && r.id) S[k].set(r.id, r); }));
        S.settings = { ...DEF, ...(d.settings || {}) };
      }
      localStorage.setItem(LKEY + '-t', '1'); localStorage.removeItem(LKEY + '-t');
    } catch (e) { this.works = false; }
  },
  save() {
    if (!this.works) return;
    try {
      const d = { v: 1, settings: S.settings };
      KINDS.forEach(k => { d[k] = [...S[k].values()]; });
      localStorage.setItem(LKEY, JSON.stringify(d));
    } catch (e) { this.works = false; note('Brauzer maǵlıwmattı saqlamadı (orın joq yamasa jasırın rejim). Sazlawlar betinen rezerv nusqa alıń.'); }
  },
};
const saveCart = () => { try { localStorage.setItem(CKEY, JSON.stringify(S.cart)); } catch (e) { /* hot snapshot keeps it */ } };

let DB = null, DL = null;
const clean = o => JSON.parse(JSON.stringify(o));

const dbWrite = async fn => {
  try { await fn(); return true; } catch (e) {
    let err = e;
    if (err && err.code === 'unavailable') {
      await sleep(600 + Math.random() * 900);
      try { await fn(); return true; } catch (e2) { err = e2; }
    }
    const c = err && err.code;
    if (c === 'invalid_argument') { setRO(); }
    else if (c === 'quota_exceeded') note('Baza tolıp qaldı: jańa jazıw saqlanbadı. Sazlawlar betinen rezerv nusqa alıp, eski maǵlıwmatlardı óshiriń.');
    else toast('Saqlanbadı — internet baylanısın tekseriń');
    return false;
  }
};
const put = async (k, rec) => {
  if (S.ro) { toast('Sizde ózgertiw huqıqı joq'); return false; }
  rec = clean(rec);
  S[k].set(rec.id, rec); bump();
  if (S.mode === 'db') return dbWrite(() => DB.collection(k).doc(rec.id).set(rec));
  local.save(); return true;
};
const del = async (k, id) => {
  if (S.ro) { toast('Sizde ózgertiw huqıqı joq'); return false; }
  S[k].delete(id); bump();
  if (S.mode === 'db') return dbWrite(() => DB.collection(k).doc(id).delete());
  local.save(); return true;
};
const putSettings = async s => {
  if (S.ro) { toast('Sizde ózgertiw huqıqı joq'); return false; }
  S.settings = { ...S.settings, ...s }; bump();
  if (S.mode === 'db') return dbWrite(() => DB.doc('config/settings').set(clean(S.settings)));
  local.save(); return true;
};
/* kóp jazıw: bir waqıtta 4 jazıwdan */
const putMany = async (jobs, label) => {
  let done = 0, ok = true;
  const next = async () => {
    while (jobs.length) {
      const j = jobs.shift();
      if (!(await j())) ok = false;
      done++;
      if (label && done % 5 === 0) toast(label + ': ' + done);
    }
  };
  await Promise.all([next(), next(), next(), next()]);
  return ok;
};
const setRO = () => {
  if (S.ro) return;
  S.ro = true; bump();
  note('Sizde bul programmada ózgertiw huqıqı joq — tek kóriw múmkin. Iyesinen «Contributor» (yamasa Editor) huqıqın sorań.');
};

/* ================= esaplawlar ================= */
const ckey = c => { const d = digits(c && c.phone); return d.length >= 7 ? 't' + d.slice(-9) : 'n' + norm(c && c.name); };
let D = null, Dver = -1;
const calc = () => {
  if (D && Dver === S.ver) return D;
  const stock = new Map(), sold = new Map(), tracked = new Set();
  for (const p of S.products.values()) { stock.set(p.id, n0(p.start)); if (p.track || n0(p.start)) tracked.add(p.id); }
  for (const s of S.stockins.values()) if (stock.has(s.pid)) { stock.set(s.pid, stock.get(s.pid) + n0(s.qty)); tracked.add(s.pid); }
  const sales = [...S.sales.values()].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : n0(b.no) - n0(a.no)));
  const clients = new Map();
  const cl = c => {
    const key = ckey(c);
    if (!clients.has(key)) clients.set(key, { key, name: '', phone: '', debt: 0, paid: 0, sales: [], pays: [], due: '', last: '' });
    const o = clients.get(key);
    if (!o.name && c.name) o.name = c.name;
    if (!o.phone && c.phone) o.phone = c.phone;
    return o;
  };
  for (const s of sales) {
    if (s.ret) continue;
    for (const it of s.items || []) {
      if (!it.pid) continue;
      if (stock.has(it.pid)) stock.set(it.pid, stock.get(it.pid) - n0(it.qty));
      sold.set(it.pid, (sold.get(it.pid) || 0) + n0(it.qty));
    }
    const q = n0(s.pay && s.pay.qariz);
    if (q > 0 && s.client) { const o = cl(s.client); o.debt += q; o.sales.push(s); if (s.at > o.last) o.last = s.at; }
  }
  for (const p of S.payments.values()) { const o = cl(p.client || {}); o.paid += n0(p.amount); o.pays.push(p); if (p.at > o.last) o.last = p.at; }
  for (const o of clients.values()) {
    o.left = o.debt - o.paid;
    o.pays.sort((a, b) => (a.at < b.at ? 1 : -1));
    /* múddet: tólemler eń eski qarızdı jabadı, jabılmaǵan birinshisiniń múddeti */
    let cover = o.paid;
    for (const s of [...o.sales].reverse()) {
      const q = n0(s.pay.qariz);
      if (cover >= q - 0.5) { cover -= q; continue; }
      o.due = s.due || ''; break;
    }
  }
  D = { stock, sold, tracked, sales, clients }; Dver = S.ver;
  return D;
};
const lowOf = p => n0(p.min ?? 1);
const costOf = s => sumBy(s.items || [], i => n0(i.buy) * n0(i.qty));
const stats = (a, b) => {
  const d = calc();
  const r = { rev: 0, cost: 0, n: 0, disc: 0, naqd: 0, karta: 0, otk: 0, qariz: 0, back: 0, backNaqd: 0, exp: 0, expBy: new Map(), items: new Map(), days: new Map(), list: [] };
  for (const s of d.sales) {
    const day = s.at.slice(0, 10);
    if (day < a || day > b || s.old) continue;
    r.list.push(s);
    if (s.ret) continue;
    r.n++; r.rev += n0(s.total); r.cost += costOf(s); r.disc += n0(s.disc);
    const p = s.pay || {};
    r.naqd += n0(p.naqd); r.karta += n0(p.karta); r.otk += n0(p.otk); r.qariz += n0(p.qariz);
    r.days.set(day, (r.days.get(day) || 0) + n0(s.total));
    const share = n0(s.sum) > 0 ? n0(s.total) / n0(s.sum) : 1;
    for (const i of s.items || []) {
      const key = i.pid || 'x:' + i.name;
      const o = r.items.get(key) || { name: i.name, unit: i.unit, qty: 0, sum: 0, profit: 0 };
      const line = n0(i.qty) * n0(i.price) * share;
      o.qty += n0(i.qty); o.sum += line; o.profit += line - n0(i.qty) * n0(i.buy);
      r.items.set(key, o);
    }
  }
  for (const p of S.payments.values()) {
    const day = String(p.at).slice(0, 10);
    if (day < a || day > b) continue;
    r.back += n0(p.amount); if ((p.method || 'naqd') === 'naqd') r.backNaqd += n0(p.amount);
  }
  for (const e of S.expenses.values()) {
    const day = String(e.at).slice(0, 10);
    if (day < a || day > b) continue;
    r.exp += n0(e.amount); r.expBy.set(e.cat, (r.expBy.get(e.cat) || 0) + n0(e.amount));
  }
  r.gross = r.rev - r.cost; r.net = r.gross - r.exp; r.cash = r.naqd + r.backNaqd - r.exp;
  return r;
};
const catsOf = () => [...new Set([...S.products.values()].map(p => p.cat || '').filter(Boolean))].sort((a, b) => a.localeCompare(b));
const nextNo = () => 1 + Math.max(0, ...[...S.sales.values()].map(s => n0(s.no)));

/* ================= kishi UI bólimleri ================= */
const note = msg => { const n = $('#note'); n.textContent = msg || ''; n.hidden = !msg; };
let tt = 0;
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600); };
const empty = (title, text, btns = '') => `<div class="empty"><b>${title}</b>${text}${btns ? '<div>' + btns + '</div>' : ''}</div>`;
const bars = list => {
  const mx = Math.max(1, ...list.map(x => x.v));
  return `<div class="bars">${list.map(x => `<div class="b${x.on ? ' today' : ''}${x.v ? '' : ' zero'}" title="${esc(x.tip)}"><i style="height:${(x.v / mx * 100).toFixed(1)}%"></i><em>${esc(x.l)}</em></div>`).join('')}</div>`;
};
const hbars = list => {
  const mx = Math.max(1, ...list.map(x => x.v));
  return list.map(x => `<div class="hbar"><span class="t">${esc(x.t)}</span><span class="v num">${x.vh}</span><span class="track"><i style="width:${(Math.max(0, x.v) / mx * 100).toFixed(1)}%"></i></span></div>`).join('');
};
const kpi = (label, value, small = '', cls = '') => {
  const cur = esc(S.settings.cur || 'swm'), v = String(value);
  const big = v.endsWith('\u00a0' + cur) ? v.slice(0, -cur.length - 1) + ' <i class="cur">' + cur + '</i>' : v;
  return `<div class="kpi ${cls}"><span>${label}</span><b>${big}</b>${small ? `<small>${small}</small>` : ''}</div>`;
};
const itemsText = s => (s.items || []).map(i => i.name + (n0(i.qty) !== 1 ? ' ×' + fmtN(i.qty) : '')).join(', ');
const payTag = s => s.ret ? '<span class="tag red">Qaytarıldı</span>' : n0(s.pay && s.pay.qariz) > 0 ? '<span class="tag warn">Qarız</span>' : `<span class="tag">${esc(PAYT[s.method] || '')}</span>`;

/* ================= dialog ================= */
const dlg = $('#dlg');
let dlgClose = null, dlgSubmit = null;
const openDlg = (title, body, foot, onSubmit, onClose) => {
  dlg.innerHTML = `<form id="dform" novalidate autocomplete="off"><div class="dh"><h2>${title}</h2><button type="button" class="x" data-act="dclose" aria-label="Jabıw">${IC.x}</button></div><div class="db">${body}</div><div class="df">${foot}</div></form>`;
  if (dlg.open) finishDlg();
  dlgSubmit = onSubmit || null; dlgClose = onClose || null;
  if (!dlg.open) dlg.showModal();
  const f = dlg.querySelector('.db input:not([type=hidden]):not([type=checkbox]),.db select');
  if (f && !matchMedia('(pointer:coarse)').matches) f.focus();
};
const finishDlg = () => { const f = dlgClose; dlgClose = null; dlgSubmit = null; if (f) f(); };
const closeDlg = () => { if (dlg.open) dlg.close(); finishDlg(); };
/* Esc bilan jabılǵanda; jańa dialog ashılıp úlgergen bolsa, eskisiniń kesh kelgen waqıyası esapqa alınbaydı */
dlg.addEventListener('close', () => { if (!dlg.open) finishDlg(); });
const ask = (title, text, ok = 'Awa', extra = '') => new Promise(res => {
  let done = false;
  openDlg(title, `<p style="margin:0">${text}</p>${extra}`,
    `<button type="button" class="btn line sm" data-act="dclose">Bas tartıw</button><button type="submit" class="btn red sm">${ok}</button>`,
    fd => { done = fd || true; closeDlg(); },
    () => res(done));
});

/* ================= Bas bet ================= */
const vHome = () => {
  const d = calc(), t = today(), st = stats(t, t), mon = stats(t.slice(0, 8) + '01', t);
  const open = [...d.clients.values()].filter(c => c.left > 0.5);
  const debt = sumBy(open, c => c.left), over = open.filter(c => c.due && c.due < t);
  let sv = 0, pn = 0; const low = [];
  for (const p of S.products.values()) {
    const q = d.stock.get(p.id) || 0;
    if (q > 0) { sv += q * n0(p.buy); pn++; }
    if (d.tracked.has(p.id) && q <= lowOf(p)) low.push([p, q]);
  }
  low.sort((a, b) => a[1] - b[1]);
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const day = addDays(t, -i), v = sumBy(d.sales.filter(s => !s.ret && !s.old && s.at.startsWith(day)), s => s.total);
    days.push({ l: String(parseD(day).getDate()), v, on: i === 0, tip: dHuman(day) + ': ' + moneyT(v) });
  }
  const week = sumBy(days.slice(7), x => x.v);
  const fresh = !S.products.size && !S.sales.size;
  const recent = d.sales.filter(s => !s.old).slice(0, 6);
  const soon = open.filter(c => c.due).sort((a, b) => (a.due < b.due ? -1 : 1)).slice(0, 5);
  const ik = kToday(), cb = kCashHome();
  return `<div class="head"><div><h1>Búgin, ${dHuman(t)}</h1><p>${esc(S.settings.name)} — satıw, sklad hám qarızlar esabı</p></div>
    <div class="acts"><a class="btn red" href="#satiw">${IC.plus}Jańa satıw</a><button type="button" class="btn line" data-act="kirim">${IC.box}Tovar keldi</button><a class="btn line" href="#rasxod">Rasxod</a></div></div>
  ${fresh ? `<div class="card" style="margin-bottom:16px"><h2>Xosh keldińiz! Baslaw ushın tovarlardı qosıń</h2>
    <p style="margin:0 0 14px;color:var(--soft)">Neo Doors katalogındaǵı 71 esik modelin bir basıwda qosıwǵa boladı, keyin olardıń baxası hám skladtaǵı sanın jazasız. Basqa tovarlardı (tutqa, qulıp, nalichnik) «Tovar qosıw» menen qosıń.</p>
    <div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" class="btn red" data-act="import">Neo Doors katalogınan 71 model</button><button type="button" class="btn line" data-act="pnew">${IC.plus}Tovar qosıw</button></div></div>` : ''}
  <div class="kpis">
    ${ik ? kpi('Búgingi satıw (iBox)', money(ik.rev), `payda ${money(ik.profit)}${ik.exp !== null ? ' · rasxod ' + money(ik.exp) : ''} · <a href="#esabat" data-act="rtab" data-v="ib">Esabat</a>`, 'main')
      : kpi('Búgingi satıw', money(st.rev), `${st.n} chek · payda ${money(st.gross)}`, 'main')}
    ${cb ? debtKpi('Kassalarda házir (iBox)', [{ bal: curSum(cb) }], `${cb.length} kassa · <a href="#kassa">Kassa</a>`)
      : kpi('Búgin kassaǵa naqd', money(st.naqd + st.backNaqd), `Karta ${money(st.karta)} · Ótkeriw ${money(st.otk)}`)}
    ${IBDebt ? debtKpi('Qarızlar (iBox)', IBDebt.c, `${IBDebt.c.length} adam bizge qarız${IBDebt.shops ? ` · ${IBDebt.shops.length} dúkan` : ''}`, IBDebt.c.length ? 'bad' : '')
      : kpi('Qarızlar', money(debt), `${open.length} klient${over.length ? ` · <b style="display:inline;font-size:inherit;color:var(--redink)">${over.length} múddeti ótken</b>` : ''}`, debt > 0 ? 'bad' : '')}
    ${kpi('Usı ay taza payda', money(mon.net), `Satıw ${money(mon.rev)} · Rasxod ${money(mon.exp)}`, mon.net >= 0 ? 'good' : 'bad')}
    ${kpi('Skladta (alıw bahası)', money(sv), `${pn} túrli tovar bar`)}
  </div>
  <div class="grid2">
    <section class="card"><h2>Sońǵı 14 kún<a class="more" href="#esabat">Esabat</a></h2>${bars(days)}
      <div class="barcap"><span>Sońǵı 7 kún: <b>${money(week)}</b></span><span>${dHuman(addDays(t, -13))} — búgin</span></div></section>
    <section class="card"><h2>Sońǵı satıwlar<a class="more" href="#esabat">Barlıǵı</a></h2>
      ${recent.length ? `<ul class="rows">${recent.map(s => `<li><button type="button" class="t" data-act="rc" data-id="${esc(s.id)}"><b>№ ${esc(s.no)} · ${esc(itemsText(s))}</b><small>${dHuman(s.at)}, ${tHuman(s.at)}${s.client ? ' · ' + esc(s.client.name) : ''}</small></button>${payTag(s)}<span class="v num">${money(s.total)}</span></li>`).join('')}</ul>`
        : empty('Ele satıw joq', 'Birinshi satıwdı «Jańa satıw» túymesi menen jazıń.')}</section>
    ${IBDebt ? `<section class="card"><h2>Eń kóp qarızlar (iBox)<a class="more" href="#qarizlar" data-act="dtab" data-v="ib">Barlıǵı</a></h2>
      ${IBDebt.c.length ? `<ul class="rows">${IBDebt.c.slice().sort((a, b) => sortVal(b.bal) - sortVal(a.bal)).slice(0, 6).map(x => `<li><span class="t"><b>${esc(x.party)}</b><small>${[(x.shops || []).map(esc).join(', '), x.phone ? `<a href="${esc(telHref(x.phone))}">${esc(x.phone)}</a>` : '', x.date ? 'aqırǵı tólem ' + dHuman(x.date) : ''].filter(Boolean).join(' · ')}</small></span><span class="v num" style="color:var(--redink)">${esc(curText(x.bal))}</span></li>`).join('')}</ul>`
        : empty('Qarız joq', 'iBox-ta hesh kim qarız emes.')}</section>` : `<section class="card"><h2>Qarızı bar klientler<a class="more" href="#qarizlar">Barlıǵı</a></h2>
      ${soon.length || open.length ? `<ul class="rows">${(soon.length ? soon : open.slice(0, 5)).map(c => `<li><button type="button" class="t" data-act="client" data-id="${esc(c.key)}"><b>${esc(c.name || c.phone)}</b><small>${esc(c.phone)}${c.due ? ' · múddeti ' + dHuman(c.due) : ''}</small></button>${c.due && c.due < t ? '<span class="tag red">Ótip ketti</span>' : ''}<span class="v num">${money(c.left)}</span></li>`).join('')}</ul>`
        : empty('Qarız joq', 'Qarızǵa (nasiyaǵa) satılǵanda bul jerde kórinedi.')}</section>`}
    <section class="card"><h2>Az qalǵan tovarlar<a class="more" href="#tovarlar">Sklad</a></h2>
      ${low.length ? `<ul class="rows">${low.slice(0, 6).map(([p, q]) => `<li><button type="button" class="t" data-act="pedit" data-id="${esc(p.id)}"><b>${esc(p.name)}</b><small>${esc(p.code || '')}${p.cat ? ' · ' + esc(p.cat) : ''}</small></button><span class="tag ${q <= 0 ? 'red' : 'warn'}">${q <= 0 ? 'Joq' : fmtN(q) + ' ' + esc(p.unit || 'dana')}</span><button type="button" class="btn line xs" data-act="kirim" data-id="${esc(p.id)}">Kirim</button></li>`).join('')}</ul>`
        : empty('Hámmesi jeterli', 'Tovar azayıp qalsa (minimal sanınan tómen), bul jerde eskertiledi.')}</section>
  </div>`;
};

/* ================= Satıw (kassa) ================= */
const cartTot = () => {
  const c = S.cart;
  const sum = sumBy(c.lines, l => n0(l.qty) * n0(l.price));
  const disc = Math.min(Math.max(0, n0(c.disc)), sum), total = sum - disc;
  const paid = c.method === 'qariz' ? Math.min(Math.max(0, n0(c.paid)), total) : total;
  return { sum, disc, total, paid, left: total - paid };
};
const posGrid = () => {
  const d = calc();
  if (!S.products.size) return empty('Tovarlar ele joq', 'Aldın «Tovarlar» betinde tovar qosıń. Xızmet (ornatıw, jetkiziw) ushın «+ Xızmet / basqa» túymesin basıń.', '<a class="btn red" href="#tovarlar">Tovarlar betine</a>');
  let list = [...S.products.values()];
  if (S.pcat) list = list.filter(p => (p.cat || '') === S.pcat);
  if (S.pq.trim()) list = list.filter(p => match([p.name, p.code, p.cat].join(' '), S.pq));
  const ex = norm(S.pq);
  list.sort((a, b) => (norm(b.code) === ex) - (norm(a.code) === ex) || (d.sold.get(b.id) || 0) - (d.sold.get(a.id) || 0) || String(a.name).localeCompare(b.name));
  if (!list.length) return `<div class="empty" style="grid-column:1/-1">«${esc(S.pq)}» boyınsha tovar tabılmadı</div>`;
  const inCart = new Map();
  S.cart.lines.forEach(l => { if (l.pid) inCart.set(l.pid, (inCart.get(l.pid) || 0) + n0(l.qty)); });
  return list.slice(0, 150).map(p => {
    const q = d.stock.get(p.id) || 0, tr = d.tracked.has(p.id);
    return `<button type="button" class="pc${inCart.has(p.id) ? ' in' : ''}" data-act="add" data-id="${esc(p.id)}">
      <span class="nm">${esc(p.name)}</span><span class="cd">${esc(p.code || '')}${p.cat ? ' · ' + esc(p.cat) : ''}</span>
      ${tr ? `<span class="st tag ${q <= 0 ? 'red' : q <= lowOf(p) ? 'warn' : 'ok'}">${q <= 0 ? 'Skladta joq' : fmtN(q) + ' ' + esc(p.unit || 'dana')}</span>` : ''}
      <span class="pr">${n0(p.sell) ? money(p.sell) : '<span class="muted" style="font-weight:600;font-size:14px">baxası jazılmaǵan</span>'}</span>
      ${inCart.has(p.id) ? `<span class="qn">${fmtN(inCart.get(p.id))}</span>` : ''}</button>`;
  }).join('') + (list.length > 150 ? `<div class="empty" style="grid-column:1/-1">Jáne ${list.length - 150} tovar bar — izlewge jazıń</div>` : '');
};
const lineHtml = (l, d) => {
  const q = l.pid ? (d.stock.get(l.pid) || 0) : 0;
  const warn = l.pid && d.tracked.has(l.pid) && n0(l.qty) > q;
  return `<div class="cl" data-k="${l.k}">
    <div class="nm">${l.pid ? esc(l.name) + (l.code ? ` <small class="muted">${esc(l.code)}</small>` : '') : `<input id="n-${l.k}" data-f="name" data-k="${l.k}" value="${esc(l.name)}" placeholder="Atı: ornatıw, jetkiziw…" aria-label="Xızmet atı">`}</div>
    <button type="button" class="x" data-act="rm" data-k="${l.k}" aria-label="Sebetten alıw">${IC.x}</button>
    <div class="qp"><span class="qty"><button type="button" data-act="dec" data-k="${l.k}" aria-label="Azaytıw">−</button><input id="q-${l.k}" data-f="qty" data-k="${l.k}" inputmode="decimal" value="${fmtIn(l.qty)}" aria-label="Muǵdarı"><button type="button" data-act="inc" data-k="${l.k}" aria-label="Kóbeytiw">+</button></span>
      <span class="muted">${esc(l.unit || 'dana')} ×</span>
      <input class="pi" id="p-${l.k}" data-f="price" data-k="${l.k}" inputmode="decimal" value="${n0(l.price) ? fmtIn(l.price) : ''}" placeholder="baxası" aria-label="Baxası">
      <b class="lt num" id="t-${l.k}">${money(n0(l.qty) * n0(l.price))}</b></div>
    ${warn ? `<div class="warnline" id="w-${l.k}">Skladta tek ${fmtN(q)} ${esc(l.unit || 'dana')} bar</div>` : ''}
  </div>`;
};
const debtBox = () => {
  const c = S.cart, st = S.settings, d = calc();
  const names = [...d.clients.values()].filter(x => x.name).slice(0, 300);
  return `<div class="debtbox">
    <div class="row"><label class="fld"><span>Klient atı *</span><input id="cName" value="${esc(c.cname)}" list="clist" placeholder="Atı, familiyası"></label>
      <label class="fld"><span>Telefon</span><input id="cPhone" type="tel" inputmode="tel" value="${esc(c.cphone)}" placeholder="90 123 45 67"></label></div>
    <datalist id="clist">${names.map(x => `<option value="${esc(x.name)}">${esc(x.phone)}</option>`).join('')}</datalist>
    <div class="row"><label class="fld"><span>Aldın tóledi</span><input id="cPaid" inputmode="decimal" value="${esc(c.paid)}" placeholder="0"></label>
      <label class="fld"><span>Qalay tóledi</span><select id="cPaidBy">${PAY.slice(0, 3).map(([k, t]) => `<option value="${k}"${c.paidBy === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
    <div class="row"><label class="fld"><span>Qarızdı tólew múddeti</span><input id="cDue" type="date" value="${esc(c.due)}"></label>
      <div class="fld"><span>Nasiya shárti</span><button type="button" class="btn line sm wide" data-act="nasiya">${esc(n0(st.nasPct))}% aldın, ${esc(n0(st.nasMonths))} ay</button></div></div>
    <div class="sub"><span>Qarızǵa qaladı</span><b class="num" id="cLeft">${money(cartTot().left)}</b></div>
  </div>`;
};
const cartHtml = () => {
  const c = S.cart, L = c.lines, d = calc(), t = cartTot();
  if (!L.length) return `<h2>Sebet</h2>${empty('Sebet bos', 'Tovardı basıń yamasa kodın izlewge jazıp Enter basıń.')}`;
  return `<h2>Sebet <span class="muted">· ${L.length}</span><button type="button" class="btn ghost xs" style="margin-left:auto" data-act="cclear">Tazalaw</button></h2>
    ${L.map(l => lineHtml(l, d)).join('')}
    <div class="sub" style="border-top:1px solid var(--line);padding-top:10px"><span>Tovarlar summası</span><b class="num" id="cSum">${money(t.sum)}</b></div>
    <div class="sub" style="align-items:center"><label for="cDisc">Shegirme</label><input id="cDisc" class="inp" style="width:150px;height:40px;text-align:right" inputmode="decimal" value="${esc(c.disc)}" placeholder="0"></div>
    <div class="tot"><span>Tólewge</span><b class="num" id="cTot">${money(t.total)}</b></div>
    <div class="seg pay" role="group" aria-label="Tólew túri">${PAY.map(([k, tt]) => `<button type="button" data-act="meth" data-v="${k}" aria-pressed="${c.method === k}">${tt}</button>`).join('')}</div>
    ${c.method === 'qariz' ? debtBox() : ''}
    <label class="fld" style="margin-top:12px"><span>Eskertpe (qálesez)</span><input id="cNote" value="${esc(c.note)}" placeholder="Mısalı: ólshemi 90×205, ornatıw menen"></label>
    <button type="button" class="btn red big wide" style="margin-top:14px" data-act="sell"${S.ro || S.busy ? ' disabled' : ''}>Satıwdı juwmaqlaw · <span id="cBtn">${money(t.total)}</span></button>`;
};
const cartBar = () => {
  if (!S.cart.lines.length) return '';
  return `<div class="cartbar" id="cbar"><span>Sebet · ${S.cart.lines.length}</span><b class="num" id="cbarSum">${money(cartTot().total)}</b><a class="btn red sm" href="#satiw" data-act="tocart">Tólew</a></div>`;
};
const vPos = () => {
  const cats = catsOf();
  return `<div class="head"><div><h1>Satıw</h1><p>Tovardı basıń — sebetke túsedi. Kodın jazıp Enter bassańız da boladı.</p></div></div>
  <div class="pos">
    <section>
      <div class="bar"><label class="search">${IC.search}<input id="pq" type="search" placeholder="Tovar atı yamasa kodı" value="${esc(S.pq)}" autocomplete="off" enterkeyhint="done" aria-label="Tovar izlew"></label>
        <button type="button" class="btn line sm" data-act="custom">${IC.plus}Xızmet / basqa</button></div>
      ${cats.length > 1 ? `<div class="chips">${['', ...cats].map(c => `<button type="button" data-act="pcat" data-v="${esc(c)}" aria-pressed="${S.pcat === c}">${esc(c || 'Barlıǵı')}</button>`).join('')}</div>` : ''}
      <div class="pgrid" id="pgrid">${posGrid()}</div>
    </section>
    <aside class="card cart" id="cart">${cartHtml()}</aside>
  </div>${cartBar()}`;
};
const refreshCart = () => {
  saveCart();
  const c = $('#cart'); if (!c) return;
  c.innerHTML = cartHtml();
  const g = $('#pgrid'); if (g) g.innerHTML = posGrid();
  const old = $('#cbar'); const nb = cartBar();
  if (old) old.outerHTML = nb || '<span hidden></span>'; else if (nb) $('#app').insertAdjacentHTML('beforeend', nb);
};
const updTotals = () => {
  const t = cartTot(), set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  set('cSum', moneyT(t.sum)); set('cTot', moneyT(t.total)); set('cBtn', moneyT(t.total)); set('cLeft', moneyT(t.left)); set('cbarSum', moneyT(t.total));
  saveCart();
};
const addToCart = id => {
  const p = S.products.get(id); if (!p) return;
  const l = S.cart.lines.find(x => x.pid === id);
  if (l) l.qty = n0(l.qty) + 1;
  else S.cart.lines.push({ k: uid(), pid: p.id, name: p.name, code: p.code || '', unit: p.unit || 'dana', qty: 1, price: n0(p.sell), buy: n0(p.buy) });
  refreshCart();
  if (!n0(p.sell)) { const l2 = S.cart.lines.find(x => x.pid === id); const e = l2 && document.getElementById('p-' + l2.k); if (e) e.focus(); toast('Baxasın jazıń'); }
};
const sell = async () => {
  if (S.busy) return;
  const c = S.cart, lines = c.lines.filter(l => n0(l.qty) > 0);
  if (!lines.length) return toast('Sebet bos');
  if (lines.some(l => !l.pid && !String(l.name).trim())) return toast('Xızmettiń atın jazıń');
  if (c.method === 'qariz' && !c.cname.trim()) { toast('Qarızǵa satıw ushın klient atın jazıń'); const e = $('#cName'); if (e) e.focus(); return; }
  if (lines.some(l => !n0(l.price)) && !(await ask('Baxası jazılmaǵan', 'Sebette baxası 0 bolǵan tovar bar. Solay satıla bersin be?', 'Awa, satıw'))) return;
  const t = cartTot();
  const pay = { naqd: 0, karta: 0, otk: 0, qariz: 0 };
  if (c.method === 'qariz') { pay[c.paidBy || 'naqd'] += t.paid; pay.qariz = t.left; } else pay[c.method] = t.total;
  const sale = {
    id: uid(), no: nextNo(), at: nowTs(),
    items: lines.map(l => ({ pid: l.pid || null, name: String(l.name).trim() || 'Xızmet', code: l.code || '', unit: l.unit || 'dana', qty: n0(l.qty), price: n0(l.price), buy: n0(l.buy) })),
    sum: t.sum, disc: t.disc, total: t.total, method: c.method, pay, note: c.note.trim(),
  };
  if (c.method === 'qariz' || c.cname.trim()) sale.client = { name: c.cname.trim(), phone: c.cphone.trim() };
  if (c.method === 'qariz') sale.due = c.due || '';
  S.busy = true;
  const ok = await put('sales', sale);
  S.busy = false;
  if (!ok) { S.sales.delete(sale.id); bump(); return; }
  S.cart = emptyCart(); saveCart(); render();
  showReceipt(sale.id, true);
};

/* ================= chek ================= */
const rcText = s => {
  const st = S.settings, L = [st.name, st.address, st.phone, '', `Chek № ${s.no}   ${dHuman(s.at)} ${tHuman(s.at)}`];
  if (s.client && s.client.name) L.push('Klient: ' + s.client.name + (s.client.phone ? ', ' + s.client.phone : ''));
  L.push('');
  (s.items || []).forEach(i => L.push(`${i.name}\n  ${fmtN(i.qty)} ${i.unit} × ${moneyT(i.price)} = ${moneyT(n0(i.qty) * n0(i.price))}`));
  if (n0(s.disc)) L.push('Shegirme: −' + moneyT(s.disc));
  L.push('', 'JÁMI: ' + moneyT(s.total));
  const p = s.pay || {};
  ['naqd', 'karta', 'otk'].forEach(k => { if (n0(p[k])) L.push(PAYT[k] + ': ' + moneyT(p[k])); });
  if (n0(p.qariz)) L.push('Qarızǵa: ' + moneyT(p.qariz) + (s.due ? ' (múddeti ' + dHuman(s.due) + ')' : ''));
  if (s.note) L.push('Eskertpe: ' + s.note);
  if (s.ret) L.push('', 'QAYTARILDI');
  L.push('', st.thanks || '');
  return L.join('\n').trim();
};
const rcHtml = s => {
  const st = S.settings, p = s.pay || {};
  return `<div class="rc"><div class="rh"><b>${esc(st.name)}</b>${st.address ? `<div>${esc(st.address)}</div>` : ''}${st.phone ? `<div>${esc(st.phone)}</div>` : ''}</div>
    <div class="sub" style="margin-top:8px"><span>Chek № ${esc(s.no)}</span><span>${dHuman(s.at)}, ${tHuman(s.at)}</span></div>
    ${s.client && s.client.name ? `<div class="sub"><span>Klient</span><b>${esc(s.client.name)}${s.client.phone ? ', ' + esc(s.client.phone) : ''}</b></div>` : ''}
    <table><tbody>${(s.items || []).map(i => `<tr><td>${esc(i.name)}<small>${fmtN(i.qty)} ${esc(i.unit)} × ${money(i.price)}</small></td><td class="r num">${money(n0(i.qty) * n0(i.price))}</td></tr>`).join('')}</tbody></table>
    ${n0(s.disc) ? `<div class="sub"><span>Shegirme</span><b class="num">−${money(s.disc)}</b></div>` : ''}
    <div class="tot"><span>Jámi</span><b class="num">${money(s.total)}</b></div>
    ${['naqd', 'karta', 'otk'].filter(k => n0(p[k])).map(k => `<div class="sub"><span>${PAYT[k]}</span><b class="num">${money(p[k])}</b></div>`).join('')}
    ${n0(p.qariz) ? `<div class="sub"><span>Qarızǵa</span><b class="num" style="color:var(--redink)">${money(p.qariz)}</b></div>${s.due ? `<div class="sub"><span>Tólew múddeti</span><b>${dHuman(s.due)}</b></div>` : ''}` : ''}
    ${s.note ? `<div class="sub"><span>Eskertpe</span><span style="text-align:right">${esc(s.note)}</span></div>` : ''}
    ${s.ret ? `<p style="text-align:center;margin:12px 0 0"><span class="stamp">QAYTARILDI ${dHuman(s.retAt)}</span></p>` : ''}
    ${st.thanks ? `<div class="foot">${esc(st.thanks)}</div>` : ''}</div>`;
};
const tgShare = text => 'https://t.me/share/url?url=' + encodeURIComponent(S.settings.name || 'Chek') + '&text=' + encodeURIComponent(text);
const showReceipt = (id, fresh) => {
  const s = S.sales.get(id); if (!s) return;
  openDlg(fresh ? 'Satıldı ✓' : `Chek № ${esc(s.no)}`, rcHtml(s),
    `${!s.ret && !S.ro && !s.old ? `<button type="button" class="btn danger sm left" data-act="ret" data-id="${esc(s.id)}">Qaytarıw</button>` : ''}
     <button type="button" class="btn line sm" data-act="rcopy" data-id="${esc(s.id)}">Kóshiriw</button>
     <a class="btn line sm" href="${esc(tgShare(rcText(s)))}" target="_blank" rel="noopener">Telegram</a>
     ${!IN_CLAUDE ? '<button type="button" class="btn line sm" data-act="print">Basıp shıǵarıw</button>' : ''}
     <button type="button" class="btn red sm" data-act="dclose">${fresh ? 'Jańa satıw' : 'Jabıw'}</button>`);
};
const copyText = async text => {
  try { await navigator.clipboard.writeText(text); toast('Kóshirildi'); }
  catch (e) { openDlg('Kóshirip alıń', `<textarea class="inp" style="height:260px;padding:10px;font-family:inherit" readonly>${esc(text)}</textarea>`, '<button type="button" class="btn red sm" data-act="dclose">Jabıw</button>'); const ta = dlg.querySelector('textarea'); ta.focus(); ta.select(); }
};

/* ================= Tovarlar hám sklad ================= */
const prodRows = () => {
  const d = calc();
  let list = [...S.products.values()];
  if (S.tcat) list = list.filter(p => (p.cat || '') === S.tcat);
  if (S.tq.trim()) list = list.filter(p => match([p.name, p.code, p.cat].join(' '), S.tq));
  list.sort((a, b) => String(a.cat || '').localeCompare(b.cat || '') || String(a.name).localeCompare(b.name));
  if (!list.length) return `<tr><td colspan="6" class="empty">Tabılmadı</td></tr>`;
  return list.map(p => {
    const q = d.stock.get(p.id) || 0, tr = d.tracked.has(p.id);
    return `<tr class="click${tr && q <= 0 ? ' out' : tr && q <= lowOf(p) ? ' low' : ''}" data-act="pedit" data-id="${esc(p.id)}">
      <td><b>${esc(p.name)}</b><small>${esc(p.code || '')}</small></td><td>${esc(p.cat || '—')}</td>
      <td class="r num">${tr ? `<b>${fmtN(q)}</b> ${esc(p.unit || 'dana')}` : '<span class="muted">—</span>'}</td>
      <td class="r num">${n0(p.buy) ? money(p.buy) : '<span class="muted">—</span>'}</td>
      <td class="r num"><b>${n0(p.sell) ? money(p.sell) : '<span class="muted">—</span>'}</b></td>
      <td class="r"><div class="acts"><button type="button" class="btn line xs" data-act="kirim" data-id="${esc(p.id)}">${IC.plus}Kirim</button></div></td></tr>`;
  }).join('');
};
const vProducts = () => {
  const d = calc(), cats = catsOf();
  let sv = 0, ss = 0, n = 0;
  for (const p of S.products.values()) { const q = d.stock.get(p.id) || 0; if (q > 0) { sv += q * n0(p.buy); ss += q * n0(p.sell); n++; } }
  const tabs = `<nav class="tabs"><a href="#tovarlar" class="on">Tovarlar</a><a href="#kirimler">Kirim tariyxı</a></nav>`;
  if (!S.products.size) return `<div class="head"><div><h1>Tovarlar hám sklad</h1></div></div>${tabs}
    <div class="card">${empty('Tovarlar ele joq', 'Neo Doors katalogındaǵı 71 esik modelin bir basıwda qosıń yamasa tovardı ózińiz jazıń.',
      `<button type="button" class="btn red" data-act="import">Neo Doors katalogınan 71 model</button> <button type="button" class="btn line" data-act="pnew">${IC.plus}Tovar qosıw</button>`)}</div>`;
  return `<div class="head"><div><h1>Tovarlar hám sklad</h1><p>${S.products.size} tovar · skladta ${n} túri · alıw bahasında <b>${money(sv)}</b>, satıw bahasında <b>${money(ss)}</b></p></div>
    <div class="acts"><button type="button" class="btn line" data-act="kirim">${IC.box}Tovar keldi (kirim)</button><button type="button" class="btn red" data-act="pnew">${IC.plus}Tovar qosıw</button></div></div>
  ${tabs}
  <div class="bar"><label class="search">${IC.search}<input id="tq" type="search" placeholder="Atı yamasa kodı boyınsha izlew" value="${esc(S.tq)}" autocomplete="off" aria-label="Tovar izlew"></label>
    ${cats.length ? `<select id="tcat" aria-label="Kategoriya"><option value="">Barlıq kategoriyalar</option>${cats.map(c => `<option${S.tcat === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>` : ''}</div>
  <div class="card" style="padding:6px 8px"><table class="stack"><thead><tr><th>Tovar</th><th>Kategoriya</th><th class="r">Skladta</th><th class="r">Alıw baxası</th><th class="r">Satıw baxası</th><th></th></tr></thead><tbody id="ptb">${prodRows()}</tbody></table></div>
  <p class="muted" style="font-size:14px">Qatardı basıp, baxasın, sanın yamasa atın ózgertiń. Sarı belgi — az qaldı, sur — skladta joq.</p>`;
};
const vStockins = () => {
  const list = [...S.stockins.values()].sort((a, b) => (a.at < b.at ? 1 : -1));
  const m = today().slice(0, 7), mon = list.filter(s => s.at.startsWith(m));
  return `<div class="head"><div><h1>Tovarlar hám sklad</h1><p>Usı ay kirim: <b>${money(sumBy(mon, s => n0(s.qty) * n0(s.buy)))}</b> · ${mon.length} ret</p></div>
    <div class="acts"><button type="button" class="btn red" data-act="kirim">${IC.box}Tovar keldi (kirim)</button></div></div>
  <nav class="tabs"><a href="#tovarlar">Tovarlar</a><a href="#kirimler" class="on">Kirim tariyxı</a></nav>
  <div class="card" style="padding:6px 8px">${list.length ? `<table class="stack"><thead><tr><th>Sáne</th><th>Tovar</th><th class="r">Muǵdarı</th><th class="r">Baxası</th><th class="r">Summa</th><th>Jetkiziwshi</th><th></th></tr></thead><tbody>
    ${list.slice(0, 300).map(s => { const p = S.products.get(s.pid); return `<tr><td>${dHuman(s.at)}</td><td><b>${esc(p ? p.name : s.name)}</b><small>${esc(p ? p.code || '' : 'óshirilgen tovar')}</small></td><td class="r num">${fmtN(s.qty)} ${esc(p ? p.unit || 'dana' : '')}</td><td class="r num">${money(s.buy)}</td><td class="r num"><b>${money(n0(s.qty) * n0(s.buy))}</b></td><td>${esc(s.supplier || '')}${s.note ? `<small>${esc(s.note)}</small>` : ''}</td>
      <td class="r"><div class="acts"><button type="button" class="btn danger xs" data-act="sidel" data-id="${esc(s.id)}" aria-label="Óshiriw">${IC.trash}</button></div></td></tr>`; }).join('')}</tbody></table>`
    : empty('Kirim ele joq', 'Tovar kelgende «Tovar keldi (kirim)» túymesin basıń — skladtaǵı sanı ózi kóbeyedi.')}</div>`;
};
const productForm = id => {
  const p = id ? S.products.get(id) : null, d = calc();
  const q = p ? (d.stock.get(p.id) || 0) : 0, cats = catsOf();
  openDlg(p ? 'Tovardı ózgertiw' : 'Jańa tovar', `<div class="form">
      <label class="fld full"><span>Atı *</span><input name="name" required value="${esc(p ? p.name : '')}" placeholder="Mısalı: Ishki esik Bella 3"></label>
      <label class="fld"><span>Kodı / artikulı</span><input name="code" value="${esc(p ? p.code || '' : '')}"></label>
      <label class="fld"><span>Kategoriya</span><input name="cat" list="catlist" value="${esc(p ? p.cat || '' : S.tcat)}" placeholder="Mısalı: Tutqalar"><datalist id="catlist">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <label class="fld"><span>Alıw baxası (ózine túsiwi)</span><input name="buy" inputmode="decimal" value="${p && n0(p.buy) ? fmtIn(p.buy) : ''}" placeholder="0"></label>
      <label class="fld"><span>Satıw baxası</span><input name="sell" inputmode="decimal" value="${p && n0(p.sell) ? fmtIn(p.sell) : ''}" placeholder="0"></label>
      <label class="fld"><span>Skladta bar</span><input name="qty" inputmode="decimal" value="${p ? fmtIn(q) : ''}" placeholder="0"><em>Sanap shıqqanda dúzetiw ushın</em></label>
      <label class="fld"><span>Ólshem birligi</span><select name="unit">${UNITS.map(u => `<option${(p ? p.unit || 'dana' : 'dana') === u ? ' selected' : ''}>${u}</option>`).join('')}</select></label>
      <label class="fld"><span>Az qaldı dep eskertiw</span><input name="min" inputmode="decimal" value="${p ? fmtIn(lowOf(p)) : '1'}"><em>Sanı usınnan tómen bolsa eskertedi</em></label>
      ${p ? `<div class="fld"><span>Satılǵanı (barlıǵı)</span><b>${fmtN(d.sold.get(p.id) || 0)} ${esc(p.unit || 'dana')}</b></div>` : ''}
    </div>`,
    `${p ? `<button type="button" class="btn danger sm left" data-act="pdel" data-id="${esc(p.id)}">${IC.trash}Óshiriw</button>` : ''}
     <button type="button" class="btn line sm" data-act="dclose">Bas tartıw</button><button type="submit" class="btn red sm">Saqlaw</button>`,
    async fd => {
      const name = String(fd.get('name') || '').trim();
      if (!name) { toast('Tovar atın jazıń'); dlg.querySelector('[name=name]').focus(); return; }
      const rec = p ? { ...p } : { id: uid(), at: nowTs(), start: 0 };
      Object.assign(rec, { name, code: String(fd.get('code') || '').trim(), cat: String(fd.get('cat') || '').trim(), unit: fd.get('unit') || 'dana', buy: n0(fd.get('buy')), sell: n0(fd.get('sell')), min: n0(fd.get('min')) });
      const typed = String(fd.get('qty') || '').trim();
      if (typed !== '') { const now = p ? (d.stock.get(p.id) || 0) : 0; rec.start = n0(rec.start) + (n0(typed) - now); rec.track = true; }
      closeDlg();
      if (await put('products', rec)) toast(p ? 'Saqlandı' : 'Tovar qosıldı');
    });
};
const kirimForm = pid => {
  if (!S.products.size) { toast('Aldın tovar qosıń'); location.hash = 'tovarlar'; return; }
  const list = [...S.products.values()].sort((a, b) => String(a.name).localeCompare(b.name));
  const p0 = S.products.get(pid) || null;
  openDlg('Tovar keldi (kirim)', `<div class="form">
      <label class="fld full"><span>Tovar *</span><select name="pid" id="kPid">${p0 ? '' : '<option value="">— saylań —</option>'}${list.map(p => `<option value="${esc(p.id)}"${p0 && p0.id === p.id ? ' selected' : ''}>${esc(p.name)}${p.code ? ' · ' + esc(p.code) : ''}</option>`).join('')}</select></label>
      <label class="fld"><span>Muǵdarı *</span><input name="qty" inputmode="decimal" placeholder="0"></label>
      <label class="fld"><span>Alıw baxası (birewiniń)</span><input name="buy" id="kBuy" inputmode="decimal" value="${p0 && n0(p0.buy) ? fmtIn(p0.buy) : ''}" placeholder="0"></label>
      <label class="fld"><span>Jetkizip beriwshi</span><input name="supplier" list="suplist" placeholder="Firma yamasa adam"><datalist id="suplist">${[...new Set([...S.stockins.values()].map(s => s.supplier).filter(Boolean))].map(s => `<option value="${esc(s)}">`).join('')}</datalist></label>
      <label class="fld"><span>Sáne</span><input name="date" type="date" value="${today()}"></label>
      <label class="fld full"><span>Eskertpe</span><input name="note" placeholder="Qálesez"></label>
      <label class="check full"><input type="checkbox" name="upd" checked>Tovardıń alıw baxasın usı baxaǵa jańalaw</label>
    </div>`,
    `<button type="button" class="btn line sm" data-act="dclose">Bas tartıw</button><button type="submit" class="btn red sm">Skladqa qosıw</button>`,
    async fd => {
      const p = S.products.get(fd.get('pid')), qty = n0(fd.get('qty')), buy = n0(fd.get('buy'));
      if (!p) return toast('Tovardı saylań');
      if (qty <= 0) { toast('Muǵdarın jazıń'); dlg.querySelector('[name=qty]').focus(); return; }
      const date = fd.get('date') || today();
      const rec = { id: uid(), at: date + (date === today() ? nowTs().slice(10) : 'T12:00:00'), pid: p.id, name: p.name, qty, buy, supplier: String(fd.get('supplier') || '').trim(), note: String(fd.get('note') || '').trim() };
      closeDlg();
      const ok = await put('stockins', rec);
      if (ok && fd.get('upd') && buy && buy !== n0(p.buy)) await put('products', { ...p, buy });
      if (ok) toast(`${p.name}: +${fmtN(qty)} ${p.unit || 'dana'}`);
    });
  const sel = $('#kPid');
  sel.addEventListener('change', () => { const p = S.products.get(sel.value); if (p) $('#kBuy').value = n0(p.buy) ? fmtIn(p.buy) : ''; });
};
const importCatalog = async () => {
  const K = window.NEO_KATALOG || [];
  const have = new Set([...S.products.values()].map(p => norm(p.code)));
  const add = K.filter(k => !have.has(norm(k.code)));
  if (!add.length) return toast('Katalogtaǵı modellerdiń hámmesi bar');
  if (!(await ask('Katalogtan qosıw', `Neo Doors katalogınan ${add.length} esik modeli qosıladı. Baxası hám skladtaǵı sanı keyin jazıladı.`, 'Qosıw'))) return;
  const at = nowTs();
  const ok = await putMany(add.map(k => () => put('products', { id: uid(), at, name: k.name, code: k.code, cat: k.cat, unit: 'dana', buy: 0, sell: 0, start: 0, min: 1 })), 'Qosılıp atır');
  toast(ok ? `${add.length} model qosıldı. Endi baxaların jazıń.` : 'Bir bólimi qosılmadı — qaytadan basıń');
};

/* ================= Qarızlar ================= */
/* «Qarızlar»: sayttaǵı nusqada eki bet — iBox qarızları hám usı programmadaǵı nasiya */
const dtabOf = () => (S.dtab === 'esap' || S.dtab === 'ib' ? S.dtab : IB_CAN || IBDebt ? 'ib' : 'esap');
const vDebts = () => {
  const showIb = IB_CAN || !!IBDebt, tab = showIb ? dtabOf() : 'esap';
  const tabs = showIb ? `<nav class="tabs"><button type="button" data-act="dtab" data-v="ib" class="${tab === 'ib' ? 'on' : ''}">iBox qarızları</button><button type="button" data-act="dtab" data-v="esap" class="${tab === 'esap' ? 'on' : ''}">Usı programmadaǵı nasiya</button></nav>` : '';
  if (tab === 'ib') return vIbDebts(tabs);
  const d = calc(), t = today();
  const all = [...d.clients.values()].filter(c => c.debt > 0 || c.paid > 0);
  const open = all.filter(c => c.left > 0.5), over = open.filter(c => c.due && c.due < t);
  return `<div class="head"><div><h1>Qarızlar (nasiya)</h1><p>Qarızǵa satılǵanda klient bul jerge ózi túsedi. Klient tólegende «Tólem» túymesin basıń.</p></div>
    <div class="acts">${!showIb && IN_CLAUDE ? `<button type="button" class="btn line" data-act="ibhere">iBox qarızları</button>` : ''}<button type="button" class="btn line" data-act="olddebt">${IC.plus}Eski qarızdı jazıw</button></div></div>
  ${tabs}
  <div class="kpis">${kpi('Jámi qarız', money(sumBy(open, c => c.left)), `${open.length} klient`, 'main')}
    ${kpi('Múddeti ótken', money(sumBy(over, c => c.left)), `${over.length} klient`, over.length ? 'bad' : '')}
    ${kpi('Usı ay qaytarıldı', money(sumBy([...S.payments.values()].filter(p => String(p.at).startsWith(t.slice(0, 7))), p => p.amount)), 'qarızdan túsken pul')}</div>
  <div class="bar"><label class="search">${IC.search}<input id="dq" type="search" placeholder="Klient atı yamasa telefonı" value="${esc(S.dq)}" autocomplete="off" aria-label="Klient izlew"></label>
    <div class="seg" role="group"><button type="button" data-act="dall" data-v="0" aria-pressed="${!S.dall}">Ashıq qarızlar</button><button type="button" data-act="dall" data-v="1" aria-pressed="${S.dall}">Barlıǵı</button></div></div>
  <div class="card" style="padding:6px 8px" id="dlist">${debtList()}</div>`;
};
const debtList = () => {
  const d = calc(), t = today();
  const all = [...d.clients.values()].filter(c => c.debt > 0 || c.paid > 0);
  let list = S.dall ? all : all.filter(c => c.left > 0.5);
  if (S.dq.trim()) list = list.filter(c => match(c.name + ' ' + c.phone + ' ' + digits(c.phone), S.dq));
  list.sort((a, b) => (b.left > 0.5) - (a.left > 0.5) || ((a.due || '9') < (b.due || '9') ? -1 : (a.due || '9') > (b.due || '9') ? 1 : 0) || b.left - a.left);
  return `${list.length ? `<table class="stack"><thead><tr><th>Klient</th><th class="r">Qarız alǵan</th><th class="r">Tólegen</th><th class="r">Qaldı</th><th>Múddeti</th><th></th></tr></thead><tbody>
    ${list.map(c => `<tr class="click" data-act="client" data-id="${esc(c.key)}"><td><b>${esc(c.name || '—')}</b><small>${esc(c.phone)}</small></td><td class="r num">${money(c.debt)}</td><td class="r num">${money(c.paid)}</td>
      <td class="r num"><b style="color:${c.left > 0.5 ? 'var(--redink)' : 'var(--ok)'}">${c.left > 0.5 ? money(c.left) : c.left < -0.5 ? 'Artıq tólegen ' + money(-c.left) : 'Tólendi'}</b></td>
      <td>${c.left > 0.5 && c.due ? `${dHuman(c.due)} ${c.due < t ? '<span class="tag red">Ótip ketti</span>' : ''}` : ''}</td>
      <td class="r"><div class="acts">${c.left > 0.5 ? `<button type="button" class="btn red xs" data-act="pay" data-id="${esc(c.key)}">Tólem</button>` : ''}</div></td></tr>`).join('')}</tbody></table>`
    : empty(S.dq ? 'Tabılmadı' : 'Qarız joq', S.dq ? 'Basqasha jazıp kóriń.' : 'Satıwda «Qarızǵa» saylansa, klient bul jerde kórinedi.')}`;
};
const clientDlg = key => {
  const c = calc().clients.get(key); if (!c) return;
  const t = today();
  openDlg(esc(c.name || c.phone || 'Klient'), `
    <div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))">${kpi('Qarız', money(c.debt))}${kpi('Tólegen', money(c.paid))}${kpi('Qaldı', money(Math.max(0, c.left)), '', c.left > 0.5 ? 'bad' : 'good')}</div>
    ${c.phone ? `<p style="margin:0 0 10px">Telefon: <a href="tel:${esc(digits(c.phone).length === 9 ? '+998' + digits(c.phone) : c.phone)}"><b>${esc(c.phone)}</b></a>${c.due && c.left > 0.5 ? ` · múddeti <b${c.due < t ? ' style="color:var(--redink)"' : ''}>${dHuman(c.due)}</b>` : ''}</p>` : ''}
    <h3 style="font-size:15px;margin:14px 0 4px">Qarızǵa alǵanları</h3>
    <ul class="rows">${c.sales.map(s => `<li><button type="button" class="t" data-act="rc" data-id="${esc(s.id)}"><b>${s.old ? 'Eski qarız' : '№ ' + esc(s.no) + ' · ' + esc(itemsText(s))}</b><small>${dHuman(s.at)}${s.due ? ' · múddeti ' + dHuman(s.due) : ''}${s.note ? ' · ' + esc(s.note) : ''}</small></button><span class="v num">${money(s.pay.qariz)}</span></li>`).join('')}</ul>
    <h3 style="font-size:15px;margin:14px 0 4px">Tólemler</h3>
    ${c.pays.length ? `<ul class="rows">${c.pays.map(p => `<li><span class="t"><b>${money(p.amount)}</b><small>${dHuman(p.at)} · ${esc(PAYT[p.method] || 'Naqd')}${p.note ? ' · ' + esc(p.note) : ''}</small></span>${!S.ro ? `<button type="button" class="btn danger xs" data-act="paydel" data-id="${esc(p.id)}" aria-label="Tólemdi óshiriw">${IC.trash}</button>` : ''}</li>`).join('')}</ul>` : '<p class="muted" style="margin:4px 0">Ele tólem joq</p>'}`,
    `<button type="button" class="btn line sm" data-act="dclose">Jabıw</button>${c.left > 0.5 && !S.ro ? `<button type="button" class="btn red sm" data-act="pay" data-id="${esc(c.key)}">Tólem qabıllaw</button>` : ''}`);
};
const payForm = key => {
  const c = calc().clients.get(key); if (!c) return;
  openDlg('Tólem qabıllaw', `<p style="margin:0 0 12px"><b>${esc(c.name || c.phone)}</b> — qarızı <b style="color:var(--redink)">${money(c.left)}</b></p>
    <div class="form"><label class="fld"><span>Summa *</span><input name="amount" inputmode="decimal" value="${fmtIn(Math.max(0, Math.round(c.left)))}"></label>
      <label class="fld"><span>Qalay tóledi</span><select name="method">${PAY.slice(0, 3).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
      <label class="fld"><span>Sáne</span><input name="date" type="date" value="${today()}"></label>
      <label class="fld"><span>Eskertpe</span><input name="note" placeholder="Qálesez"></label></div>`,
    `<button type="button" class="btn line sm" data-act="dclose">Bas tartıw</button><button type="submit" class="btn red sm">Tólemdi jazıw</button>`,
    async fd => {
      const amount = n0(fd.get('amount'));
      if (amount <= 0) { toast('Summanı jazıń'); return; }
      const date = fd.get('date') || today();
      const rec = { id: uid(), at: date + (date === today() ? nowTs().slice(10) : 'T12:00:00'), client: { name: c.name, phone: c.phone }, amount, method: fd.get('method') || 'naqd', note: String(fd.get('note') || '').trim() };
      closeDlg();
      if (await put('payments', rec)) toast(`${moneyT(amount)} qabıllandı`);
    });
};
const oldDebtForm = () => {
  openDlg('Eski qarızdı jazıw', `<p class="muted" style="margin:0 0 12px">Dápterdegi burınǵı qarızlardı kóshiriw ushın. Bul summa satıw esabatına kirmeydi.</p>
    <div class="form"><label class="fld"><span>Klient atı *</span><input name="name" list="clist2"><datalist id="clist2">${[...calc().clients.values()].map(x => `<option value="${esc(x.name)}">`).join('')}</datalist></label>
      <label class="fld"><span>Telefon</span><input name="phone" type="tel" inputmode="tel" placeholder="90 123 45 67"></label>
      <label class="fld"><span>Qarız summası *</span><input name="amount" inputmode="decimal"></label>
      <label class="fld"><span>Tólew múddeti</span><input name="due" type="date"></label>
      <label class="fld full"><span>Eskertpe</span><input name="note" placeholder="Mısalı: 2 esik, oktyabr"></label></div>`,
    `<button type="button" class="btn line sm" data-act="dclose">Bas tartıw</button><button type="submit" class="btn red sm">Saqlaw</button>`,
    async fd => {
      const name = String(fd.get('name') || '').trim(), amt = n0(fd.get('amount'));
      if (!name || amt <= 0) { toast('Atın hám summasın jazıń'); return; }
      const rec = { id: uid(), no: 0, at: nowTs(), old: true, items: [{ pid: null, name: 'Eski qarız', code: '', unit: 'dana', qty: 1, price: amt, buy: amt }], sum: amt, disc: 0, total: amt, method: 'qariz', pay: { naqd: 0, karta: 0, otk: 0, qariz: amt }, client: { name, phone: String(fd.get('phone') || '').trim() }, due: fd.get('due') || '', note: String(fd.get('note') || '').trim() };
      closeDlg();
      if (await put('sales', rec)) toast('Qarız jazıldı');
    });
};

/* ================= Rasxodlar ================= */
const vExp = (tabs = '') => {
  if (!S.ef.date) S.ef.date = today();
  if (!S.em) S.em = today().slice(0, 7);
  const months = [...new Set([today().slice(0, 7), ...[...S.expenses.values()].map(e => String(e.at).slice(0, 7))])].sort().reverse();
  const list = [...S.expenses.values()].filter(e => String(e.at).startsWith(S.em)).sort((a, b) => (a.at < b.at ? 1 : -1));
  const by = new Map(); list.forEach(e => by.set(e.cat, (by.get(e.cat) || 0) + n0(e.amount)));
  const total = sumBy(list, e => e.amount);
  return `<div class="head"><div><h1>Rasxodlar</h1><p>Ijara, aylıq, transport hám basqa shıǵınlar. Taza payda esaplanǵanda alıp taslanadı.</p></div>${IN_CLAUDE ? `<div class="acts"><button type="button" class="btn line" data-act="ibhere" data-v="kassa">iBox kassası</button></div>` : ''}</div>
  ${tabs}
  <form class="card" id="expform" style="margin-bottom:16px" novalidate autocomplete="off"><h2>Jańa rasxod</h2>
    <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));align-items:end">
      <label class="fld"><span>Sáne</span><input id="eDate" type="date" value="${esc(S.ef.date)}"></label>
      <label class="fld"><span>Túri</span><select id="eCat">${ECATS.map(c => `<option${S.ef.cat === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label class="fld"><span>Summa *</span><input id="eAmt" inputmode="decimal" value="${esc(S.ef.amt)}" placeholder="0"></label>
      <label class="fld"><span>Eskertpe</span><input id="eNote" value="${esc(S.ef.note)}" placeholder="Qálesez"></label>
      <button type="submit" class="btn red"${S.ro ? ' disabled' : ''}>${IC.plus}Qosıw</button></div></form>
  <div class="grid2">
    <section class="card"><h2>${monthName(S.em)}<select id="em" class="inp" style="margin-left:auto;width:auto;height:38px;font-size:14px" aria-label="Ay">${months.map(m => `<option value="${m}"${m === S.em ? ' selected' : ''}>${monthName(m)}</option>`).join('')}</select></h2>
      <div class="kpi main" style="margin-bottom:10px"><span>Ay boyınsha jámi</span><b>${money(total)}</b><small>${list.length} jazıw</small></div>
      ${by.size ? hbars([...by].sort((a, b) => b[1] - a[1]).map(([t, v]) => ({ t, v, vh: money(v) }))) : ''}</section>
    <section class="card" style="padding:6px 8px">${list.length ? `<table class="stack"><thead><tr><th>Sáne</th><th>Túri</th><th class="r">Summa</th><th></th></tr></thead><tbody>
      ${list.map(e => `<tr><td>${dHuman(e.at)}</td><td><b>${esc(e.cat)}</b>${e.note ? `<small>${esc(e.note)}</small>` : ''}</td><td class="r num"><b>${money(e.amount)}</b></td><td class="r"><div class="acts">${!S.ro ? `<button type="button" class="btn danger xs" data-act="edel" data-id="${esc(e.id)}" aria-label="Óshiriw">${IC.trash}</button>` : ''}</div></td></tr>`).join('')}</tbody></table>`
      : empty('Bul ayda rasxod joq', 'Joqarıdaǵı formadan qosıń.')}</section></div>`;
};

/* ================= Esabat ================= */
const PER = [['bugin', 'Búgin'], ['keshe', 'Keshe'], ['h7', 'Sońǵı 7 kún'], ['ay', 'Usı ay'], ['otken', 'Ótken ay'], ['jil', 'Usı jıl'], ['basqa', 'Basqa']];
const period = (p = S.rp) => {
  const t = today(), k = p.k;
  if (k === 'bugin') return [t, t];
  if (k === 'keshe') { const y = addDays(t, -1); return [y, y]; }
  if (k === 'h7') return [addDays(t, -6), t];
  if (k === 'ay') return [t.slice(0, 8) + '01', t];
  if (k === 'otken') { const d = parseD(t); return [dstr(new Date(d.getFullYear(), d.getMonth() - 1, 1)), dstr(new Date(d.getFullYear(), d.getMonth(), 0))]; }
  if (k === 'jil') return [t.slice(0, 5) + '01-01', t];
  const a = p.from || t.slice(0, 8) + '01', b = p.to || t;
  return a <= b ? [a, b] : [b, a];
};
const rtabOf = () => (S.rtab === 'esap' || S.rtab === 'ib' ? S.rtab : IB_CAN ? 'ib' : 'esap');
const vReport = () => {
  const tab = IB_CAN ? rtabOf() : 'esap';
  const tabs = IB_CAN ? `<nav class="tabs"><button type="button" data-act="rtab" data-v="ib" class="${tab === 'ib' ? 'on' : ''}">iBox: satıw, rasxod</button><button type="button" data-act="rtab" data-v="esap" class="${tab === 'esap' ? 'on' : ''}">Usı programma</button></nav>` : '';
  if (tab === 'ib') return vIbDay(tabs);
  const [a, b] = period(), r = stats(a, b), t = today();
  const nd = Math.round((parseD(b) - parseD(a)) / 864e5) + 1;
  let chart = [];
  if (nd <= 62) {
    const step = nd > 20 ? Math.ceil(nd / 10) : 1;
    for (let i = 0; i < nd; i++) { const day = addDays(a, i), v = r.days.get(day) || 0; chart.push({ l: i % step === 0 ? String(parseD(day).getDate()) : '', v, on: day === t, tip: dHuman(day) + ': ' + moneyT(v) }); }
  } else {
    const ms = new Map(); r.days.forEach((v, day) => ms.set(day.slice(0, 7), (ms.get(day.slice(0, 7)) || 0) + v));
    let d = parseD(a); d.setDate(1);
    while (dstr(d) <= b) { const m = dstr(d).slice(0, 7), v = ms.get(m) || 0; chart.push({ l: MONS[d.getMonth()], v, on: m === t.slice(0, 7), tip: monthName(m) + ': ' + moneyT(v) }); d.setMonth(d.getMonth() + 1); }
  }
  const top = [...r.items.values()].sort((x, y) => y.sum - x.sum).slice(0, 10);
  const margin = r.rev ? Math.round(r.gross / r.rev * 100) : 0;
  return `<div class="head"><div><h1>Esabat</h1><p>${a === b ? dHuman(a) : dHuman(a) + ' — ' + dHuman(b)}</p></div>
    <div class="acts">${IN_CLAUDE ? `<button type="button" class="btn line sm" data-act="ibhere" data-v="esabat">iBox satıwı</button>` : ''}<button type="button" class="btn line sm" data-act="csvsales">${IC.dl}Satıwlar (Excel CSV)</button></div></div>
  ${tabs}
  <div class="seg" role="group" aria-label="Dáwir" style="margin-bottom:12px">${PER.map(([k, l]) => `<button type="button" data-act="per" data-v="${k}" aria-pressed="${S.rp.k === k}">${l}</button>`).join('')}</div>
  ${S.rp.k === 'basqa' ? `<div class="bar"><label class="fld"><span>Baslap</span><input id="rf" type="date" value="${esc(a)}"></label><label class="fld"><span>Shekem</span><input id="rt" type="date" value="${esc(b)}"></label></div>` : ''}
  <div class="kpis">
    ${kpi('Taza payda', money(r.net), 'jalpı payda − rasxodlar', 'main')}
    ${kpi('Satıw', money(r.rev), `${r.n} chek${r.n ? ' · ortasha ' + money(r.rev / r.n) : ''}`)}
    ${kpi('Jalpı payda', money(r.gross), `marja ${margin}% · ózine túsiwi ${money(r.cost)}`, r.gross >= 0 ? 'good' : 'bad')}
    ${kpi('Rasxodlar', money(r.exp), r.expBy.size ? [...r.expBy].sort((x, y) => y[1] - x[1]).slice(0, 2).map(([c]) => esc(c)).join(', ') : 'joq')}
    ${kpi('Kassaǵa naqd', money(r.naqd + r.backNaqd), `rasxodtan keyin ${money(r.cash)}`)}
  </div>
  <div class="grid2">
    <section class="card"><h2>${nd <= 62 ? 'Kúnler boyınsha satıw' : 'Aylar boyınsha satıw'}</h2>${r.rev ? bars(chart) : empty('Bul dáwirde satıw joq', '')}</section>
    <section class="card"><h2>Pul qalay tústi</h2>${hbars([
      { t: 'Naqd', v: r.naqd, vh: money(r.naqd) }, { t: 'Karta', v: r.karta, vh: money(r.karta) }, { t: 'Ótkeriw', v: r.otk, vh: money(r.otk) },
      { t: 'Qarızǵa berildi', v: r.qariz, vh: money(r.qariz) }, { t: 'Qarızdan qaytıp tústi', v: r.back, vh: money(r.back) }])}
      ${r.disc ? `<p class="muted" style="font-size:14px;margin:8px 0 0">Shegirmeler: ${money(r.disc)}</p>` : ''}</section>
  </div>
  <section class="card" style="margin-top:16px"><h2>Eń kóp satılǵan tovarlar</h2>
    ${top.length ? `<div class="scroll"><table><thead><tr><th>Tovar</th><th class="r">Sanı</th><th class="r">Summa</th><th class="r">Payda</th></tr></thead><tbody>${top.map(i => `<tr><td><b>${esc(i.name)}</b></td><td class="r num">${fmtN(i.qty)} ${esc(i.unit || '')}</td><td class="r num">${money(i.sum)}</td><td class="r num" style="color:${i.profit >= 0 ? 'var(--ok)' : 'var(--redink)'}">${money(i.profit)}</td></tr>`).join('')}</tbody></table></div>` : empty('Satıw joq', '')}</section>
  <section class="card" style="margin-top:16px;padding:18px 8px 6px"><h2 style="padding:0 10px">Satıwlar · ${r.list.length}</h2>
    ${r.list.length ? `<table class="stack"><thead><tr><th>№</th><th>Waqtı</th><th>Tovarlar</th><th>Tólew</th><th class="r">Summa</th></tr></thead><tbody>
      ${r.list.slice(0, 400).map(s => `<tr class="click${s.ret ? ' out' : ''}" data-act="rc" data-id="${esc(s.id)}"><td><b>${esc(s.no)}</b></td><td>${dHuman(s.at)}, ${tHuman(s.at)}</td><td>${esc(itemsText(s))}${s.client && s.client.name ? `<small>${esc(s.client.name)}</small>` : ''}</td><td>${payTag(s)}</td><td class="r num"><b>${money(s.total)}</b></td></tr>`).join('')}</tbody></table>`
      : empty('Bul dáwirde satıw joq', '')}</section>`;
};

/* ================= fayl saqlaw (Excel CSV, rezerv) ================= */
const csv = rows => '\ufeff' + rows.map(r => r.map(v => { const s = String(v ?? ''); return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';')).join('\r\n');
const saveFile = async (filename, text, mime) => {
  if (IN_CLAUDE) {
    if (!DL) return copyText(text);
    try { await DL.save({ filename, data: text }); toast('Fayl saqlandı'); }
    catch (e) { if (!e || e.code !== 'declined') { toast('Fayl saqlanbadı — tekst kóshiriledi'); copyText(text); } }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: mime }));
  a.download = filename; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
};
const csvSales = () => {
  const [a, b] = period(), r = stats(a, b);
  const rows = [['№', 'Sáne', 'Waqtı', 'Tovar', 'Kodı', 'Sanı', 'Birlik', 'Baxası', 'Summa', 'Ózine túsiwi', 'Tólew', 'Klient', 'Telefon', 'Qaytarıldı']];
  r.list.forEach(s => (s.items || []).forEach(i => rows.push([s.no, s.at.slice(0, 10), tHuman(s.at), i.name, i.code, i.qty, i.unit, i.price, n0(i.qty) * n0(i.price), n0(i.qty) * n0(i.buy), PAYT[s.method] || '', s.client ? s.client.name : '', s.client ? s.client.phone : '', s.ret ? 'awa' : ''])));
  saveFile(`satiwlar-${a}-${b}.csv`, csv(rows), 'text/csv');
};
const csvProducts = () => {
  const d = calc();
  const rows = [['Atı', 'Kodı', 'Kategoriya', 'Birlik', 'Skladta', 'Alıw baxası', 'Satıw baxası', 'Satılǵanı']];
  [...S.products.values()].sort((a, b) => String(a.name).localeCompare(b.name)).forEach(p => rows.push([p.name, p.code, p.cat, p.unit, d.stock.get(p.id) || 0, p.buy, p.sell, d.sold.get(p.id) || 0]));
  saveFile(`tovarlar-${today()}.csv`, csv(rows), 'text/csv');
};
const backup = () => {
  const d = { app: 'sawda-esap', v: 1, at: nowTs(), settings: S.settings };
  KINDS.forEach(k => { d[k] = [...S[k].values()]; });
  saveFile(`sawda-esap-rezerv-${today()}.json`, JSON.stringify(d), 'application/json');
};
const restore = async file => {
  let d;
  try { d = JSON.parse(await file.text()); } catch (e) { return toast('Bul fayl rezerv nusqa emes'); }
  if (!d || d.app !== 'sawda-esap') return toast('Bul fayl Sawda esap rezervi emes');
  const n = KINDS.reduce((s, k) => s + (Array.isArray(d[k]) ? d[k].length : 0), 0);
  if (!(await ask('Rezervten tiklew', `Fayldaǵı ${n} jazıw qosıladı (bar bolǵanları jańalanadı). Házirgi maǵlıwmat óshirilmeydi.`, 'Tiklew'))) return;
  const jobs = [];
  KINDS.forEach(k => (Array.isArray(d[k]) ? d[k] : []).forEach(r => { if (r && typeof r.id === 'string' && /^[\w.~:@+-]{1,120}$/.test(r.id)) jobs.push(() => put(k, r)); }));
  if (d.settings && typeof d.settings === 'object') await putSettings(d.settings);
  const ok = await putMany(jobs, 'Tiklenip atır');
  toast(ok ? 'Rezervten tiklendi' : 'Bir bólimi tiklenbedi');
};
const wipe = async () => {
  const fd = await ask('Barlıq maǵlıwmattı óshiriw', 'Barlıq tovarlar, satıwlar, qarızlar hám rasxodlar óshiriledi. Aldın rezerv nusqa alıń. Dawam etiw ushın tómenge <b>ÓSHIRIW</b> dep jazıń.', 'Óshiriw',
    '<label class="fld" style="margin-top:12px"><input name="w" autocomplete="off"></label>');
  if (!fd || String(fd.get && fd.get('w') || '').trim().toUpperCase() !== 'ÓSHIRIW') { if (fd) toast('Óshirilmedi'); return; }
  const jobs = [];
  KINDS.forEach(k => [...S[k].keys()].forEach(id => jobs.push(() => del(k, id))));
  const ok = await putMany(jobs, 'Óshirilip atır');
  toast(ok ? 'Hámmesi óshirildi' : 'Bir bólimi óshirilmedi');
};

/* ================= iBox: qarızlar =================
   Sayttaǵı nusqada (Claude-tan tısqarı) iBox-qa tuwrıdan-tuwrı kiriledi: user/login → token, keyin tek oqıw sorawları.
   iBox-tan alınadı: qarızlar — «Должники» (bizge qarız) hám «Кредиторы» (biz qarızdarmız), kúndelik satıw, payda hám rasxodlar
   («Esabat» beti), kassalar hám kirim-shıǵım («Kassa» beti). iBox-qa hesh nárse jazılmaydı.
   Claude ishinde bet basqa saytqa jibere almaydı — onda sayttaǵı nusqaǵa silteme kórsetiledi. */
const IBK = 'neo-sawda-esap-ibox', IBD = 'neo-sawda-esap-ibdebt';
const VER = '21.12-8'; /* programma nusqası: skrinshottan qaysı nusqa ashılǵanın kóriw ushın */
const IB_HOST = 'neodoors.ibox.io';
const IB_HOST_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(ibox\.io|iboxteam\.uz)$/;
const IB_CAN = !IN_CLAUDE && !FRAMED && typeof fetch === 'function';
const readLS = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
let IB = readLS(IBK) || {}, IBDebt = readLS(IBD);
const saveIb = () => { try { localStorage.setItem(IBK, JSON.stringify(IB)); } catch (e) { /* jasırın rejim */ } };
/* «Sklad» betinde (usı saytta) iBox-qa kirilgen bolsa, sol kiriwdi alamız — paroldı qayta jazıw kerek emes */
const adoptSklad = () => {
  if (!IB_CAN || IB.token) return false;
  const o = readLS('sklad.ibox');
  if (!o || typeof o.token !== 'string' || !o.token || o.token === IB.noOwn || !IB_HOST_RE.test(o.host || IB_HOST)) return false;
  IB = { host: o.host || IB_HOST, login: o.login, token: o.token, user: o.user, filials: o.filials, filial: o.filial, filialName: o.filialName, cur: o.cur, own: true, noOwn: IB.noOwn };
  saveIb();
  return true;
};
const IB_READ = new Set(['user/info', 'user/logout', 'outlet/client/debtors', 'outlet/supplier/creditors', 'core/directory', 'document/shipment', 'report/profitability', 'report/profitability/share', 'report/profit-and-loss/v2', 'dashboard/dashboard/cashbox-stock', 'report/by-cashbox/stock', 'report/by-payment/movement-by-cashbox']);
const ibErr = (code, status, info) => Object.assign(new Error('iBox: ' + code), { ib: code, status, info });
const ibApi = async (path, o = {}) => {
  const post = path === 'user/login';
  if (!post && !IB_READ.has(path)) throw new Error('iBox: tek oqıw — ' + path);
  const url = new URL(`https://${o.host || IB.host || IB_HOST}/api/${path}`);
  for (const [k, v] of Object.entries(o.params || {})) if (v !== undefined && v !== null) url.searchParams.set(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
  const headers = { Accept: 'application/json' };
  if (post) headers['Content-Type'] = 'application/json';
  const tok = o.token !== undefined ? o.token : IB.token;
  if (tok) headers.Authorization = 'Bearer ' + tok;
  const fil = o.filial !== undefined ? o.filial : IB.filial;
  if (fil !== undefined && fil !== null && fil !== '') headers['Filial-Id'] = String(fil);
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 90000);
  let res, data = null;
  try {
    res = await fetch(url, { method: post ? 'POST' : 'GET', headers, body: post ? JSON.stringify(o.body || {}) : undefined, signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    data = await res.json().catch(() => null);
  } catch (e) { throw ibErr(ac.signal.aborted ? 'timeout' : 'net'); } finally { clearTimeout(tm); }
  if (!res.ok) {
    const st = res.status;
    throw ibErr(st === 401 ? 'auth' : st === 403 ? 'perm' : st === 402 ? 'pay' : 'http', st, data && typeof data.message === 'string' ? data.message.slice(0, 200) : '');
  }
  return data;
};
const IB_MSG = {
  login: 'Login yamasa parol qáte.', auth: 'iBox-qa kiriw múddeti pitti — qaytadan kiriń.', net: 'iBox-qa jetip bolmadı. Internetti tekseriń.',
  timeout: 'iBox uzaq juwap bermedi. Keyinirek qaytadan kóriń.', perm: 'Bul akkauntqa iBox-ta qarızlardı kóriw ruxsatı berilmegen.',
  pay: 'iBox jazılıwı tólenbegen.', http: 'iBox qátelik qaytardı', shape: 'iBox juwabı tanılmadı.', host: 'Mánzil «atıńız.ibox.io» túrinde bolıwı kerek.',
};
const ibMsg = e => { const c = e && e.ib; if (!c) return IB_MSG.shape; return (IB_MSG[c] || IB_MSG.http) + (c === 'http' ? ` (${e.status || ''}${e.info ? ': ' + e.info : ''})` : ''); };
const pickRows = x => (Array.isArray(x) ? x : x && Array.isArray(x.data) ? x.data : x && x.data && Array.isArray(x.data.data) ? x.data.data : null);
const ibUser = u => (u && typeof u === 'object' && ([u.first_name, u.last_name].filter(Boolean).join(' ') || u.name || u.login || u.email || u.phone)) || '';
const ibCur = x => {
  if (!x) return '';
  if (typeof x === 'object') return ibCur(x.code || x.short_name || x.name || x.symbol);
  const v = String(x).trim().toLowerCase();
  if (/^(uzs|sum|so'?m|сум|сўм|сом)\.?$/.test(v)) return 'UZS';
  if (/^(usd|\$|у\.?е\.?|доллар)$/.test(v)) return 'USD';
  return /^[a-z]{3}$/.test(v) ? v.toUpperCase() : '';
};
const ibInfo = async o => {
  const info = await ibApi('user/info', o);
  if (!info || typeof info !== 'object') throw ibErr('shape');
  const g = info.global_config || {}, c = info.config || {};
  return {
    user: String(ibUser(info.user) || ''),
    filials: (Array.isArray(info.filials) ? info.filials : []).filter(f => f && f.id != null).map(f => ({ id: f.id, name: String(f.name || f.id) })),
    def: info.default_filial_id,
    cur: ibCur(g.base_currency) || ibCur(g.main_currency) || ibCur(c.default_currency) || '',
    /* iBox sazlawı: eski rentabellik esabatı (report/profitability/share) */
    old: c.use_old_profitability === true || c.use_old_profitability === 1 || c.use_old_profitability === '1' ? true : c.use_old_profitability === undefined || c.use_old_profitability === null ? null : false,
  };
};

/* iBox belgisi: minus — bizge qarız, plus — biz qarızdarmız. Bul jerde ekewinde de plus — qarız summası. */
const ibNum = v => {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  if (typeof v !== 'string') return null;
  let t = v.replace(/[\s\u00a0\u202f']/g, '').replace(/[−–]/g, '-');
  if (/^-?\d+,\d+$/.test(t)) t = t.replace(',', '.'); else t = t.replace(/,/g, '');
  const n = parseFloat(t);
  return isFinite(n) ? n : null;
};
const ibBal = (v, cur) => {
  const out = {};
  const add = (n, c) => { if (n) { c = ibCur(c) || cur || ''; out[c] = (out[c] || 0) + n; } };
  if (Array.isArray(v)) { for (const x of v) if (x && typeof x === 'object') add(ibNum(x.balance ?? x.amount ?? x.total), x.currency_code ?? x.code ?? x.currency); }
  else if (typeof v === 'string') { for (const part of v.split(/,\s+|;\s*/)) { const m = part.trim().match(/^([+\-−–]?[\d\s\u00a0.,]+)\s*(.*)$/); if (m) add(ibNum(m[1]), m[2]); } }
  else if (typeof v === 'number') add(v, cur);
  else if (v && typeof v === 'object') for (const [c, n] of Object.entries(v)) add(ibNum(n), c);
  return out;
};
const isoDay = v => { const t = String(v || '').trim(); let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0]; m = t.match(/^(\d{2})\.(\d{2})\.(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
const ibDebtList = (rows, role) => {
  const cur = IB.cur || 'UZS';
  let pos = 0, neg = 0;
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const v = Object.values(ibBal(r.total ?? r.balances ?? r.balance, cur)).reduce((a, n) => a + Math.sign(n), 0);
    if (v > 0) pos++; else if (v < 0) neg++;
  }
  /* «Должники»de kópshiligi minus bolıwı kerek, «Кредиторы»da plus; basqasha kelse belgini awdaramız */
  const k = role === 'c' ? (pos > neg ? 1 : -1) : (neg > pos ? -1 : 1);
  const list = [], seen = new Set();
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const cp = r.counter_party && typeof r.counter_party === 'object' ? r.counter_party : {};
    const party = String(r.name || r.counter_party_name || cp.name || '').replace(/\s+/g, ' ').trim();
    if (!party) continue;
    if (r.id != null) { if (seen.has(r.id)) continue; seen.add(r.id); }
    const bal = ibBal(r.total ?? r.balances ?? r.balance, ibCur(r.currency_code) || cur);
    for (const c of Object.keys(bal)) { bal[c] = Math.round(bal[c] * k * 100) / 100; if (!(bal[c] > 0.005)) delete bal[c]; }
    if (!Object.keys(bal).length) continue;
    const ph = r.phone ?? r.phone_number ?? (Array.isArray(r.phones) ? r.phones[0] : r.phones) ?? cp.phone;
    const o = { id: r.id ?? null, party, bal, phone: String((ph && typeof ph === 'object' ? ph.phone || ph.number : ph) || '').trim() };
    const date = isoDay(r.last_payment_date || r.last_transaction_date), due = isoDay(r.due_date || cp.due_date);
    if (date) o.date = date;
    if (due) o.due = due;
    if (role === 'c' ? r.as_supplier && !r.as_client : r.as_client && !r.as_supplier) o.other = true; /* «Должники»de jetkiziwshi, «Кредиторы»da klient */
    list.push(o);
  }
  return list;
};
const ibDebtRows = async (path, rel, filial, extra = {}) => {
  const get = async plain => {
    let rows = [];
    for (let pg = 1; pg <= 100; pg++) {
      const params = plain ? { per_page: 500, page: pg, ...(Object.keys(extra).length ? { filters: extra } : {}) } : { sort_by: 'counter_party.due_date', available: 1, per_page: 500, page: pg, filters: { relation_types: rel, ...extra } };
      const res = await ibApi(path, { params, filial });
      const r = pickRows(res);
      if (!r) throw ibErr('shape');
      rows = rows.concat(r);
      const last = res && !Array.isArray(res) ? +res.last_page || (res.total && res.per_page ? Math.ceil(res.total / res.per_page) : 0) : 0;
      if (!r.length || !(last > pg)) break;
    }
    return rows;
  };
  let rows = null, e1 = null;
  try { rows = await get(false); } catch (e) { if (e.ib === 'auth' || e.ib === 'timeout' || e.ib === 'net') throw e; e1 = e; }
  if (!rows || !rows.length) { /* súzgishsiz de sorap kóremiz (iBox nusqası basqasha bolsa) */
    try { const r2 = await get(true); if (r2.length || !rows) rows = r2; } catch (e) { if (e.ib === 'auth') throw e; if (!rows) throw e1 || e; }
  }
  return rows;
};
/* Dúkanlar — iBox skladları. Dúkannıń qarızı — sol skladtan tólenbegen satıwlar (Отгрузки),
   klienttiń iBox-taǵı haqıyqıy qarızına sáykeslengen («Есабат» betindegidey). */
const nameKey = v => String(v || '').toLowerCase().replace(/[«»"'`]/g, '').replace(/\s+/g, ' ').trim();
const ibRowsAll = async (path, params, filial) => {
  let rows = [];
  for (let pg = 1; pg <= 100; pg++) {
    const res = await ibApi(path, { params: { ...params, per_page: 500, page: pg }, filial });
    const r = pickRows(res);
    if (!r) throw ibErr('shape');
    rows = rows.concat(r);
    const last = res && !Array.isArray(res) ? +res.last_page || (res.total && res.per_page ? Math.ceil(res.total / res.per_page) : 0) : 0;
    if (!r.length || !(last > pg)) break;
  }
  return rows;
};
const ibWarehouses = async () => {
  const out = [];
  for (let pg = 1; pg <= 20; pg++) {
    const res = await ibApi('core/directory', { params: { data: 'core_warehouse', per_page: 100, page: pg } });
    const list = pickRows(res) || [];
    for (const w of list) if (w && w.id != null && w.active !== false && w.active !== 0) out.push({ id: w.id, name: String(w.name || w.id).replace(/\s+/g, ' ').trim() });
    if (!list.length || !res || !(+res.last_page > pg)) break;
  }
  const cnt = {};
  for (const w of out) cnt[w.name] = (cnt[w.name] || 0) + 1;
  for (const w of out) if (cnt[w.name] > 1) w.name += ' #' + w.id;
  return out;
};
const fld = (r, k) => (r[k] !== undefined ? r[k] : k.split('.').reduce((a, x) => (a && typeof a === 'object' ? a[x] : undefined), r));
/* bir skladtıń tólenbegen (4) hám jartılay tólengen (3) satıwları → klientler */
/* satıwdıń óz skladı (súzgish islemese, satıwlardı usı boyınsha bólemiz) */
const shipWh = r => {
  const w = fld(r, 'warehouse'), d = Array.isArray(r.shipment_details) ? r.shipment_details.find(x => x && (x.warehouse || x.warehouse_id != null)) : null;
  const o = w && typeof w === 'object' ? w : d && d.warehouse && typeof d.warehouse === 'object' ? d.warehouse : null;
  const id = o ? o.id : fld(r, 'warehouse_id') ?? (d ? d.warehouse_id : null);
  const name = String((o && o.name) || fld(r, 'warehouse_name') || '').replace(/\s+/g, ' ').trim();
  return id != null || name ? { id: id ?? name, name } : null;
};
const ibShipDebts = async (w, rowsOut) => {
  const by = new Map(), ids = new Set();
  for (const st of [4, 3]) {
    const rows = await ibRowsAll('document/shipment', { available: 1, filters: w ? { payment_state: st, 'shipment_details.warehouse.id': [w.id] } : { payment_state: st } });
    if (rowsOut) { rowsOut.push(...rows); continue; }
    shipAdd(by, ids, rows);
  }
  return [...by.values()];
};
const shipAdd = (by, ids, rows) => {
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    if (r.id != null) { if (ids.has(r.id)) continue; ids.add(r.id); }
    const stt = +fld(r, 'status');
    if (stt === 21 || stt === 25) continue; /* qoralama, biykar etilgen */
    let un = ibNum(fld(r, 'unpaid_total'));
    if (un === null) { const tt = ibNum(fld(r, 'total')); if (tt !== null) un = tt - (ibNum(fld(r, 'return_total')) || 0) + (ibNum(fld(r, 'total_cashback_used')) || 0) - (ibNum(fld(r, 'payment_total')) || 0); }
    if (!(un > 0.005)) continue;
    const party = String(fld(r, 'outlet.name') || fld(r, 'outlet_name') || '').replace(/\s+/g, ' ').trim();
    if (!party) continue;
    const c = ibCur(fld(r, 'currency.code') || fld(r, 'currency_code')) || IB.cur || 'UZS';
    const id = fld(r, 'outlet.id') ?? null, key = id ?? party;
    let x = by.get(key);
    if (!x) by.set(key, x = { id, party, sh: [] });
    x.sh.push([isoDay(fld(r, 'shipment_date') || fld(r, 'date')), c, Math.round(un * 100) / 100]);
  }
};
const ibShipDebtsFrom = rows => { const by = new Map(); shipAdd(by, new Set(), rows); return [...by.values()]; };
/* klient satıwdan keyin kassaǵa bólek tólese, iBox satıwdı «tólenbegen» dep qaldıradı: tólem eń eski satıwlardan baslap
   esaplanadı — qarız retinde tek eń jańa satıwlar qaladı, jámi — klienttiń haqıyqıy qarızı. Qarızı joq klient shıǵadı. */
const ibReconcile = (per, truth) => {
  const byId = new Map(), byName = new Map();
  for (const d of truth) {
    if (d.id != null) byId.set(String(d.id), d);
    const k = nameKey(d.party), o = byName.get(k) || {};
    for (const [c, n] of Object.entries(d.bal)) o[c] = (o[c] || 0) + n;
    byName.set(k, o);
  }
  let hit = 0, agree = 0;
  for (const s of per) for (const d of s.list) if (d.id != null && byId.has(String(d.id))) { hit++; if (nameKey(byId.get(String(d.id)).party) === nameKey(d.party)) agree++; }
  const useId = hit > 0 && agree / hit >= 0.6;
  const keyOf = d => (useId && d.id != null ? 'i' + d.id : 'n' + nameKey(d.party));
  const truthOf = d => (useId && d.id != null ? (byId.get(String(d.id)) || {}).bal || {} : byName.get(nameKey(d.party)) || {});
  const groups = new Map(), keep = new Map();
  for (const s of per) for (const d of s.list) {
    const k = keyOf(d);
    let g = groups.get(k);
    if (!g) groups.set(k, g = { t: truthOf(d), xs: [] });
    g.xs.push(...d.sh);
  }
  for (const g of groups.values()) for (const c of new Set(g.xs.map(x => x[1]))) {
    let left = g.t[c] || 0;
    for (const x of g.xs.filter(y => y[1] === c).sort((a, b) => String(b[0]).localeCompare(String(a[0])))) {
      const v = Math.max(0, Math.min(x[2], left));
      left -= v;
      if (v > 0.005) keep.set(x, Math.round(v * 100) / 100);
    }
  }
  const tk = d => (useId && d.id != null ? 'i' + d.id : 'n' + nameKey(d.party));
  const tByKey = new Map(truth.map(d => [tk(d), d]));
  const shops = per.map(s => ({ id: s.w.id, name: s.w.name, c: s.list.map(d => {
    const sh = d.sh.filter(x => keep.has(x));
    if (!sh.length) return null;
    const bal = {};
    let d0 = '';
    for (const x of sh) { bal[x[1]] = Math.round(((bal[x[1]] || 0) + keep.get(x)) * 100) / 100; if (x[0] && (!d0 || x[0] < d0)) d0 = x[0]; }
    const t = tByKey.get(keyOf(d)) || {};
    const o = { id: d.id ?? t.id ?? null, party: d.party, bal, phone: t.phone || '', n: sh.length, key: keyOf(d), sh: sh.map(x => [x[0], x[1], keep.get(x)]) };
    if (d0) o.sale = d0;
    return o;
  }).filter(Boolean) }));
  /* hesh bir dúkannıń satıwına baylanıspaǵan qarız (qoldan jazılǵan eski qarız, xızmet hám t.b.) */
  const got = new Map();
  for (const s of shops) for (const d of s.c) { const o = got.get(d.key) || {}; for (const [c, n] of Object.entries(d.bal)) o[c] = (o[c] || 0) + n; got.set(d.key, o); }
  const rest = [];
  for (const d of truth) {
    const g = got.get(tk(d)) || {}, bal = {};
    for (const [c, n] of Object.entries(d.bal)) { const r = Math.round((n - (g[c] || 0)) * 100) / 100; if (r > 0.5) bal[c] = r; }
    if (Object.keys(bal).length) rest.push({ ...d, bal });
    d.shops = shops.filter(s => s.c.some(x => x.key === tk(d))).map(s => s.name);
  }
  return { shops, rest };
};
/* dúkanlarǵa bóliw; nátiyje — sebebi (bólinbese) yamasa '' */
const ibSplit = async (d, manual, cBad) => {
  if (cBad) return 'nodebt';
  let whs = Array.isArray(IB.whs) ? IB.whs : [], whErr = null;
  try {
    if (manual || !Array.isArray(IB.whs) || IB.whsF !== IB.filial || Date.now() - (IB.whsAt || 0) > 6 * 3600e3) { whs = await ibWarehouses(); IB.whs = whs; IB.whsAt = Date.now(); IB.whsF = IB.filial; saveIb(); }
  } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox skladlar', e); whErr = e; }
  if (whs.length === 1) return 'one:' + whs[0].name;
  try {
    let per = null;
    if (whs.length > 1) {
      per = [];
      for (const w of whs) per.push({ w, list: await ibShipDebts(w) });
      const sig = l => JSON.stringify(l.map(x => [x.party, x.sh]).sort());
      if (per.every(x => x.list.length && sig(x.list) === sig(per[0].list))) per = null; /* sklad súzgishi islemedi */
    }
    if (!per) {
      /* súzgishsiz: barlıq tólenbegen satıwlar, hár satıwdıń óz skladı boyınsha */
      const rows = [];
      await ibShipDebts(null, rows);
      const byW = new Map();
      let hit = 0;
      for (const r of rows) { const w = r && typeof r === 'object' && shipWh(r); if (!w) continue; hit++; const k = String(w.id); if (!byW.has(k)) byW.set(k, { id: w.id, name: w.name || (whs.find(x => String(x.id) === k) || {}).name || 'Sklad ' + w.id, rows: [] }); byW.get(k).rows.push(r); }
      d.diag = { whs: whs.length, ships: rows.length, withWh: hit };
      if (!rows.length) return whErr ? 'whs:' + ibMsg(whErr) : 'noships';
      if (byW.size < 2 || hit < rows.length * 0.6) return whErr ? 'whs:' + ibMsg(whErr) : whs.length > 1 ? 'same' : 'nowhs';
      per = [];
      for (const w of byW.values()) {
        const one = ibShipDebtsFrom(w.rows);
        per.push({ w: { id: w.id, name: w.name }, list: one });
      }
      for (const w of whs) if (!byW.has(String(w.id))) per.push({ w, list: [] });
    }
    Object.assign(d, ibReconcile(per, d.c));
    return '';
  } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox dúkanlar', e); return 'err:' + ibMsg(e); }
};
let ibDRun = null;
const ibDebts = (manual = false) => {
  if (!IB_CAN || !IB.token) return Promise.resolve(false);
  if (ibDRun) return ibDRun;
  S.ibdBusy = true; bump();
  if (manual) toast('iBox-tan alınıp atır…');
  ibDRun = (async () => {
    try {
      if (!IB.user || manual) {
        try { const inf = await ibInfo(); if (inf.user) IB.user = inf.user; if (inf.cur) IB.cur = inf.cur; if (inf.filials.length) IB.filials = inf.filials; if (inf.old !== null || IB.oldP !== true) IB.oldP = inf.old; saveIb(); }
        catch (e) { if (e.ib === 'auth') throw e; }
      }
      const d = { v: 4, at: Date.now(), c: [], s: [], err: '', filial: IB.filial, shops: null, rest: [], note: '' };
      let bad = null, cBad = false;
      for (const [path, role, rel] of [['outlet/client/debtors', 'c', [1, 2, 4]], ['outlet/supplier/creditors', 's', [1, 2]]]) {
        try { d[role] = ibDebtList(await ibDebtRows(path, rel), role); }
        catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox qarız', path, e); bad = bad || e; if (role === 'c') cBad = true; if (IBDebt && IBDebt[role]) d[role] = IBDebt[role]; }
      }
      if (bad) d.err = ibMsg(bad);
      /* dúkanlar (skladlar) boyınsha */
      d.note = await ibSplit(d, manual, cBad);
      IBDebt = d;
      try { localStorage.setItem(IBD, JSON.stringify(d)); } catch (e) { /* */ }
      IB.err = ''; saveIb();
      if (manual) toast(d.err || `iBox-tan qarızlar alındı: ${d.c.length} adam${d.shops ? ', ' + d.shops.length + ' dúkan' : ''}`);
      return true;
    } catch (e) { ibFail(e, manual); return false; }
    finally { ibDRun = null; S.ibdBusy = false; bump(); }
  })();
  return ibDRun;
};
const ibFail = (e, manual) => {
  console.warn('iBox', e);
  if (e && e.ib === 'auth') {
    if (IB.own) IB.noOwn = IB.token;
    IB.token = ''; IB.err = IB_MSG.auth; saveIb(); toast(IB_MSG.auth);
    return;
  }
  if (!manual && e && (e.ib === 'net' || e.ib === 'timeout') && !navigator.onLine) return;
  IB.err = ibMsg(e); saveIb();
  if (manual || !IBDebt) toast(IB.err);
};
/* ashılǵanda hám 5 minutta bir ret ózi jańalanadı */
const ibAuto = () => {
  if (!IB_CAN || !S.loaded) return;
  adoptSklad();
  if (!IB.token || document.visibilityState === 'hidden' || ibDRun) return;
  if (!IBDebt || IBDebt.v !== 4 || IBDebt.filial !== IB.filial || Date.now() - (IBDebt.at || 0) > 5 * 60e3) ibDebts(false);
};
const ibLoginForm = (msg = '') => {
  if (!IB_CAN) return ibHere();
  openDlg('iBox-qa kiriw', `<p style="margin:0 0 14px;color:var(--soft)">iBox-taǵı login hám parolıńızdı jazıń. Programma iBox-tan qarızlardı, satıw, kassa hám rasxodlardı tek oqıydı — iBox-qa hesh nárse jazbaydı.</p>
    <div class="form">
      <label class="fld full"><span>Login</span><input id="ibLogin" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(IB.login || '')}"></label>
      <label class="fld full"><span>Parol</span><input id="ibPass" name="password" type="password" autocomplete="current-password"></label>
      <label class="fld full"><span>iBox mánzili</span><input id="ibHost" autocapitalize="none" spellcheck="false" value="${esc(IB.host || IB_HOST)}"></label>
    </div>
    <p class="ferr" id="ibErr"${msg ? '' : ' hidden'}>${esc(msg)}</p>
    <p class="muted" style="font-size:13px;margin:12px 0 0">Parol tek iBox saytına jiberiledi hám hesh jerde saqlanbaydı. Usı qurılmada tek kiriw belgisi (token) qaladı.</p>`,
    `<button type="button" class="btn line sm" data-act="dclose">Bas tartıw</button><button type="submit" class="btn red sm" id="ibGo">Kiriw</button>`,
    () => ibDoLogin());
  const f = $(IB.login ? '#ibPass' : '#ibLogin'); if (f) f.focus();
};
const ibDoLogin = async () => {
  const go = $('#ibGo');
  if (!go || go.disabled) return;
  const login = $('#ibLogin').value.trim(), password = $('#ibPass').value;
  const host = $('#ibHost').value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, '');
  const err = m => { const el = $('#ibErr'); if (el) { el.textContent = m; el.hidden = false; } };
  if (!login) return $('#ibLogin').focus();
  if (!password) return $('#ibPass').focus();
  if (!IB_HOST_RE.test(host)) return err(IB_MSG.host);
  go.disabled = true; go.textContent = 'Kirip atır…'; $('#ibErr').hidden = true;
  try {
    let r;
    try { r = await ibApi('user/login', { host, token: '', filial: '', body: { login, password } }); }
    catch (e) { if ([400, 401, 404, 422].includes(e.status)) e.ib = 'login'; throw e; }
    const token = r && (r.token || (r.data && r.data.token));
    if (!token || typeof token !== 'string') throw ibErr('login');
    const inf = await ibInfo({ host, token, filial: '' });
    const def = inf.filials.find(f => String(f.id) === String(inf.def)) || inf.filials[0];
    IB = { host, login, token, user: inf.user || login, filials: inf.filials, cur: inf.cur, oldP: inf.old, filial: def ? def.id : '', filialName: def ? def.name : '', noOwn: IB.noOwn };
    saveIb();
    closeDlg();
    toast('iBox-qa kirildi');
    ibDebts(true);
  } catch (e) {
    err(ibMsg(e));
    if (go.isConnected) { go.disabled = false; go.textContent = 'Kiriw'; }
  }
};
const ibLogout = async () => {
  if (!(await ask('iBox-tan shıǵıw', 'Usı qurılmada iBox kiriwi hám iBox qarızları óshiriledi. Programmadaǵı satıwlar hám nasiyalar óshirilmeydi.', 'Shıǵıw'))) return;
  const tok = IB.token, own = IB.own, host = IB.host;
  if (tok && !own) ibApi('user/logout', { token: tok, host, filial: '' }).catch(() => {});
  IB = { host, login: IB.login, noOwn: own ? tok : IB.noOwn };
  IBDebt = null; try { localStorage.removeItem(IBD); localStorage.removeItem(IBC); localStorage.removeItem(IBQ); } catch (e) { /* */ }
  IBDay = { v: 1, e: {} }; if (KR) KR.cancel = true; KR = null;
  IBCash = { v: 1, bal: null, at: 0, fil: '' }; MOV.clear(); if (CR) CR.cancel = true; CR = null;
  S.asof = ''; S.asofD = null;
  saveIb(); bump(); toast('iBox-tan shıǵıldı');
};
/* Claude ishinde: sayttaǵı nusqaǵa silteme */
const ibHere = (h = 'qarizlar') => openDlg(h === 'esabat' ? 'iBox satıw hám rasxodları' : h === 'kassa' ? 'iBox kassası' : 'iBox qarızları', `<p style="margin:0 0 10px">iBox-qa tuwrıdan-tuwrı jalǵaw bul jerde islemeydi: Claude ishindegi bet basqa saytlarǵa jibere almaydı.</p>
    <p style="margin:0">Programmanıń sayttaǵı nusqasın ashıń — sol jerde iBox-qa kirseńiz, ${h === 'esabat' ? 'kúndelik satıw hám rasxodlar' : h === 'kassa' ? 'kassa hám rasxodlar' : 'qarızlar'} ózi kórinedi:<br><a href="${SITE}#${h}" target="_blank" rel="noopener">${SITE}</a></p>`,
  `<button type="button" class="btn red sm" data-act="dclose">Jabıw</button>`);
const agoText = ms => { const d = new Date(ms); return (dstr(d) === today() ? 'búgin ' : dHuman(dstr(d)) + ', ') + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const curText = m => {
  const parts = Object.entries(m || {}).filter(([, n]) => Math.abs(n) > 0.005).sort(([a], [b]) => (a === 'USD') - (b === 'USD'));
  if (!parts.length) return moneyT(0);
  return parts.map(([c, n]) => (c === 'UZS' || c === '' ? moneyT(n) : c === 'USD' ? fmtN(Math.round(n * 100) / 100) + '\u00a0$' : fmtN(n) + '\u00a0' + c)).join(' + ');
};
const curSum = list => { const o = {}; for (const x of list) for (const [c, n] of Object.entries(x.bal || {})) o[c] = (o[c] || 0) + n; return o; };
const USD = 12200; /* tek dizimdi tártiplew ushın: dollar qarızın swm menen salıstırıw */
const sortVal = m => n0((m || {}).UZS) + n0((m || {})['']) + n0((m || {}).USD) * USD;
const telHref = ph => { const d = digits(ph); return 'tel:' + (d.length === 9 ? '+998' + d : d.length === 12 && d.startsWith('998') ? '+' + d : d || ph); };
/* qarız KPI: swm úlken, dollar kishi jazıwda */
const debtKpi = (label, list, small, cls) => {
  const m = curSum(list), rest = Object.fromEntries(Object.entries(m).filter(([c]) => c !== 'UZS' && c !== ''));
  return kpi(label, money(n0(m.UZS) + n0(m[''])), (Object.keys(rest).length ? '+ ' + esc(curText(rest)) + ' · ' : '') + small, cls);
};
/* qaysı dúkan saylanǵan: '' — barlıǵı, '-' — dúkansız */
const ibSel = () => {
  const D = IBDebt;
  if (!D || !D.shops || S.dshop === '') return null;
  if (S.dshop === '-') return D.rest.length && !dateOn() ? { id: '-', name: 'Dúkansız', c: D.rest, rest: true } : null;
  return D.shops.find(x => String(x.id) === String(S.dshop)) || null;
};
/* satıw sánesi boyınsha súzgish: tek sol kúnlerdegi tólenbegen satıwlar */
const dateOn = () => !!(IBDebt && IBDebt.shops && (S.dfrom || S.dto));
const inDate = d => !!d && (!S.dfrom || d >= S.dfrom) && (!S.dto || d <= S.dto);
const dateText = () => { const a = S.dfrom, b = S.dto; return a && b ? (a === b ? dHuman(a) : `${dHuman(a)} — ${dHuman(b)}`) : a ? dHuman(a) + ' dan' : b ? dHuman(b) + ' shekem' : 'Barlıq kúnler'; };
const shopByDate = sh => {
  if (!dateOn()) return sh;
  return { ...sh, c: sh.c.map(d => {
    const xs = (d.sh || []).filter(x => inDate(x[0]));
    if (!xs.length) return null;
    const bal = {};
    for (const x of xs) bal[x[1]] = Math.round(((bal[x[1]] || 0) + x[2]) * 100) / 100;
    return { ...d, bal, n: xs.length, sale: xs.map(x => x[0]).sort()[0] };
  }).filter(Boolean) };
};
/* barlıq dúkanlar birge (sáne súzgishi menen): hár klient bir qatarda, qaysı dúkanlarda qarızı bar ekeni menen */
const shopsMerged = shops => {
  const m = new Map();
  for (const s of shops) for (const d of s.c) {
    let x = m.get(d.key);
    if (!x) m.set(d.key, x = { ...d, bal: {}, n: 0, sale: '', shops: [] });
    for (const [c, n] of Object.entries(d.bal)) x.bal[c] = Math.round(((x.bal[c] || 0) + n) * 100) / 100;
    x.n += d.n || 0;
    if (d.sale && (!x.sale || d.sale < x.sale)) x.sale = d.sale;
    x.shops.push(s.name);
  }
  return [...m.values()];
};
/* házir kórinip turǵan dizim */
const ibNow = () => {
  const D = IBDebt || { c: [], s: [] };
  if (S.asof) return { D, asOn: true, A: S.asofD && S.asofD.date === S.asof ? S.asofD : null, sel: null, dOn: false, shops: null, one: null, list: null, sales: false };
  const sel = ibSel(), dOn = dateOn();
  const shops = D.shops ? D.shops.map(shopByDate) : null;
  const one = sel && !sel.rest ? shops.find(x => String(x.id) === String(sel.id)) : sel;
  const list = one ? one.c : dOn ? shopsMerged(shops) : null;
  return { D, sel, dOn, shops, one, list, sales: !!(one ? !one.rest : dOn) };
};
const ibDebtRowsHtml = () => {
  const { D, A, asOn, sel, dOn, list: L, sales } = ibNow(), side = L ? 'c' : S.dside === 's' ? 's' : 'c';
  let list = (L || (asOn ? A || { c: [], s: [] } : D)[side] || []).slice();
  if (S.iq.trim()) list = list.filter(x => match(x.party + ' ' + x.phone + ' ' + digits(x.phone) + ' ' + (x.shops || []).join(' '), S.iq));
  list.sort((a, b) => sortVal(b.bal) - sortVal(a.bal));
  const where = (sel ? (sel.rest ? ' dúkansız' : ` «${esc(sel.name)}» dúkanında`) : '') + (dOn ? ` ${dateText()} kúnleri satılǵan tovarlar ushın` : '') + (asOn ? ` ${dHuman(S.asof)} kúni` : '');
  if (!list.length) return empty(S.iq ? 'Tabılmadı' : 'Qarız joq', S.iq ? 'Basqasha jazıp kóriń.' : side === 'c' ? `iBox-ta${where} hesh kim qarız emes.` : `iBox-ta${asOn ? ` ${dHuman(S.asof)} kúni` : ''} siz hesh kimge qarız emessiz.`);
  const t = today();
  return `<table class="stack"><thead><tr><th>${side === 'c' ? 'Kim qarız' : 'Kimge qarızbız'}</th><th>Telefon</th><th>${sales ? 'Tólenbegen satıw' : 'Aqırǵı tólem'}</th><th class="r">Qarız</th></tr></thead><tbody>
    ${list.slice(0, 500).map(x => {
      const sub = [!sel && (x.shops || []).length ? x.shops.map(esc).join(', ') : '', x.other ? (side === 'c' ? 'jetkiziwshi' : 'klient') : ''].filter(Boolean).join(' · ');
      const when = sales ? (x.sale ? dHuman(x.sale) : '<span class="muted">—</span>') + (x.n > 1 ? `<small>${x.n} satıw</small>` : '')
        : (x.date ? dHuman(x.date) : '<span class="muted">—</span>') + (x.due ? `<small>múddeti ${dHuman(x.due)}${x.due < t ? ' <span class="tag red">Ótip ketti</span>' : ''}</small>` : '');
      return `<tr><td><b>${esc(x.party)}</b>${sub ? `<small>${sub}</small>` : ''}</td>
      <td>${x.phone ? `<a href="${esc(telHref(x.phone))}">${esc(x.phone)}</a>` : '<span class="muted">—</span>'}</td>
      <td>${when}</td>
      <td class="r num"><b style="color:${side === 'c' ? 'var(--redink)' : 'var(--ink)'}">${esc(curText(x.bal))}</b></td></tr>`;
    }).join('')}</tbody></table>`;
};
/* «Barlıq dúkanlar» saylanǵanda: hár dúkannıń qarızı bir kestede */
const ibShopTable = (shops, rest) => {
  const rows = [...shops.map(x => ({ id: x.id, name: x.name, c: x.c })), ...(rest.length ? [{ id: '-', name: 'Dúkansız', c: rest, rest: true }] : [])];
  return `<section class="card" style="padding:6px 8px;margin-bottom:16px"><table class="stack"><thead><tr><th>Dúkan</th><th class="r">Bizge qarız</th></tr></thead><tbody>
  ${rows.map(x => `<tr class="click" data-act="dshop" data-v="${esc(x.id)}"><td><b>${esc(x.name)}</b><small>${x.c.length ? x.c.length + ' adam' : 'qarız joq'}${x.rest ? ' · hesh bir dúkannıń satıwına baylanıspaǵan' : ''}</small></td>
    <td class="r num"><b style="color:${x.c.length ? 'var(--redink)' : 'var(--mute)'}">${esc(curText(curSum(x.c)))}</b></td></tr>`).join('')}</tbody></table></section>`;
};
/* sáne saylaw */
const DPER = [['bugin', 'Búgin'], ['keshe', 'Keshe'], ['h7', 'Sońǵı 7 kún'], ['ay', 'Usı ay'], ['otken', 'Ótken ay'], ['jil', 'Usı jıl']];
const dperRange = k => {
  const t = today(), d = parseD(t);
  if (k === 'bugin') return [t, t];
  if (k === 'keshe') { const y = addDays(t, -1); return [y, y]; }
  if (k === 'h7') return [addDays(t, -6), t];
  if (k === 'ay') return [t.slice(0, 8) + '01', t];
  if (k === 'otken') return [dstr(new Date(d.getFullYear(), d.getMonth() - 1, 1)), dstr(new Date(d.getFullYear(), d.getMonth(), 0))];
  return [t.slice(0, 5) + '01-01', t];
};
const setDates = (a, b) => { if (a && b && a > b) [a, b] = [b, a]; S.dfrom = a || ''; S.dto = b || ''; if (S.dfrom || S.dto) { S.dtab = 'ib'; S.asof = ''; S.asofD = null; if (S.dshop === '-') S.dshop = ''; } };
const dateDlg = () => {
  if (!IBDebt || !IBDebt.shops) return toast('Sáne boyınsha kóriw ushın qarızlar dúkanlarǵa bólingen bolıwı kerek');
  openDlg('Satıw sánesi', `<p style="margin:0 0 12px;color:var(--soft)">Sol kúnleri nasiyaǵa satılıp, ele tólenbegen satıwlar kórinedi.</p>
    <div class="seg" role="group" aria-label="Dáwir" style="margin-bottom:14px">${DPER.map(([k, l]) => { const [a, b] = dperRange(k); return `<button type="button" data-act="dper" data-v="${k}" aria-pressed="${S.dfrom === a && S.dto === b}">${l}</button>`; }).join('')}</div>
    <div class="form"><label class="fld"><span>Baslap</span><input id="dFrom" type="date" value="${esc(S.dfrom)}"></label><label class="fld"><span>Shekem</span><input id="dTo" type="date" value="${esc(S.dto)}"></label></div>`,
    `<button type="button" class="btn line sm" data-act="dclear">Barlıq kúnler</button><button type="submit" class="btn red sm">Kórsetiw</button>`,
    () => { setDates($('#dFrom').value, $('#dTo').value); closeDlg(); render(); });
};
/* saylanǵan kúngi qarız: iBox óz esaplaydı («Должники» / «Кредиторы» betindegi «На дату» súzgishi) */
let ibARun = null;
const ibDebtsAt = (date, manual = false) => {
  if (!IB_CAN || !IB.token || !date) return Promise.resolve(false);
  if (ibARun && ibARun.date === date) return ibARun.p;
  if (manual) S.asofD = null;
  const p = (async () => {
    try {
      const a = { date, at: Date.now(), c: [], s: [], err: '', n: {}, keys: '' };
      let bad = null;
      for (const [path, role, rel] of [['outlet/client/debtors', 'c', [1, 2, 4]], ['outlet/supplier/creditors', 's', [1, 2]]]) {
        try {
          const rows = await ibDebtRows(path, rel, undefined, { to_date: date });
          a[role] = ibDebtList(rows, role); a.n[role] = rows.length;
          /* qatarlar keldi, biraq summa tanılmadı — tek baǵana atları (adam atları emes) */
          if (rows.length && !a[role].length && !a.keys && rows[0] && typeof rows[0] === 'object') a.keys = Object.keys(rows[0]).slice(0, 16).join(', ') + ' | total: ' + String(JSON.stringify(rows[0].total ?? rows[0].balance ?? null)).slice(0, 60);
        }
        catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox qarız (kún)', path, e); bad = bad || e; }
      }
      if (bad) a.err = ibMsg(bad);
      if (S.asof === date) S.asofD = a;
      if (manual && S.asof === date) toast(a.err || `${dHuman(date)} kúngi qarızlar alındı`);
      return true;
    } catch (e) { ibFail(e, true); return false; }
    finally { if (ibARun && ibARun.date === date) ibARun = null; bump(); }
  })();
  ibARun = { date, p };
  return p;
};
const setAsof = d => {
  S.asof = d && d < today() ? d : '';
  S.asofD = null;
  if (S.asof) { S.dfrom = S.dto = ''; S.dshop = ''; S.dtab = 'ib'; ibDebtsAt(S.asof); }
};
const APER = [['keshe', 'Keshe'], ['h7', '7 kún aldın'], ['h30', '30 kún aldın'], ['otken', 'Ótken ay aqırı'], ['jil', 'Ótken jıl aqırı']];
const asofDay = k => {
  const t = today(), d = parseD(t);
  if (k === 'keshe') return addDays(t, -1);
  if (k === 'h7') return addDays(t, -7);
  if (k === 'h30') return addDays(t, -30);
  if (k === 'otken') return dstr(new Date(d.getFullYear(), d.getMonth(), 0));
  return (d.getFullYear() - 1) + '-12-31';
};
const asofDlg = () => {
  if (!IB_CAN || !IB.token) return toast('Bunıń ushın iBox-qa kiriń');
  openDlg('Qaysı kúngi qarız', `<p style="margin:0 0 12px;color:var(--soft)">Kúndi saylań — iBox sol kúnniń aqırındaǵı qarızlardı ózi esaplap beredi.</p>
    <div class="seg" role="group" aria-label="Kún" style="margin-bottom:14px">${APER.map(([k, l]) => `<button type="button" data-act="aper" data-v="${k}" aria-pressed="${S.asof === asofDay(k)}">${l}</button>`).join('')}</div>
    <div class="form"><label class="fld"><span>Kún</span><input id="aDay" type="date" max="${today()}" value="${esc(S.asof)}"></label></div>`,
    `<button type="button" class="btn line sm" data-act="dasofclear">Búgin</button><button type="submit" class="btn red sm">Kórsetiw</button>`,
    () => { setAsof($('#aDay').value); closeDlg(); render(); });
};
const vIbAsof = (head, tabs, dbtn) => {
  const D = IBDebt, A = S.asofD && S.asofD.date === S.asof ? S.asofD : null, side = S.dside === 's' ? 's' : 'c';
  if (!A && !IB.token) return `${head}${tabs}${dbtn}<div class="card">${empty('iBox-qa qaytadan kiriń', `${dHuman(S.asof)} kúngi qarızdı kóriw ushın iBox-qa kiriw kerek.` + (IB.err ? `<br><span class="ferr">${esc(IB.err)}</span>` : ''), '<button type="button" class="btn red" data-act="iblogin">iBox-qa kiriw</button>')}</div>`;
  if (!A && !ibARun) ibDebtsAt(S.asof);
  if (!A) return `${head}${tabs}${dbtn}<div class="card"><div class="loading"><span class="spin"></span>iBox-tan ${dHuman(S.asof)} kúngi qarızlar alınıp atır… Bul bir neshe minut alıwı múmkin.</div>
    <div class="btnrow" style="justify-content:center;margin-top:4px"><button type="button" class="btn line sm" data-act="dasofclear">Búgingi qarızǵa qaytıw</button></div></div>`;
  const hint = !A.c.length && !A.s.length && !A.err ? `<div class="card" style="padding:12px 16px;margin-bottom:16px;font-size:14px"><b>${dHuman(S.asof)} kúni qarız tabılmadı.</b> iBox qaytarǵan qatarlar: bizge qarız — ${A.n ? A.n.c || 0 : 0}, biz qarızdarmız — ${A.n ? A.n.s || 0 : 0}.${A.keys ? `<span class="muted"> (${esc(A.keys)})</span>` : ''} Ekrandı súwretke alıp jiberiń.</div>` : '';
  return `${head}${tabs}${dbtn}
  ${!IB.token ? `<p class="ferr" style="margin:0 0 12px">${esc(IB.err || IB_MSG.auth)} <button type="button" class="btn line xs" data-act="iblogin">iBox-qa kiriw</button></p>` : A.err ? `<p class="ferr" style="margin:0 0 12px">${esc(A.err)} <button type="button" class="btn line xs" data-act="ibdebts">Qaytadan</button></p>` : ''}
  ${hint}
  <div class="kpis">${debtKpi(`Bizge qarız · ${dHuman(S.asof)}`, A.c, `${A.c.length} adam · búgin ${esc(curText(curSum(D.c)))}`, 'main')}${debtKpi(`Biz qarızdarmız · ${dHuman(S.asof)}`, A.s, `${A.s.length} adam · búgin ${esc(curText(curSum(D.s)))}`)}</div>
  <div class="bar"><label class="search">${IC.search}<input id="iq" type="search" placeholder="Atı yamasa telefonı" value="${esc(S.iq)}" autocomplete="off" aria-label="Izlew"></label>
    <div class="seg" role="group"><button type="button" data-act="dside" data-v="c" aria-pressed="${side === 'c'}">Bizge qarız · ${A.c.length}</button><button type="button" data-act="dside" data-v="s" aria-pressed="${side === 's'}">Biz qarızdarmız · ${A.s.length}</button></div></div>
  <div class="card" style="padding:6px 8px" id="ilist">${ibDebtRowsHtml()}</div>
  <p class="muted" style="font-size:14px">Bul — iBox esaplaǵan ${dHuman(S.asof)} kúniniń aqırındaǵı qarız (iBox «Должники» betindegi «На дату» sıyaqlı). Dúkanlar boyınsha bóliw tek búgingi qarız ushın. <span style="white-space:nowrap">Nusqa ${VER}</span></p>`;
};
const vIbDebts = tabs => {
  const D = IBDebt;
  const { sel, dOn, shops, one, list } = D && D.v === 4 ? ibNow() : {};
  const head = `<div class="head"><div><h1>Qarızlar</h1><p>${D ? (S.asof ? `iBox-tan · ${dHuman(S.asof)} kúngi qarız` : `iBox-tan · ${agoText(D.at)}${sel ? ' · ' + esc(sel.name) : D.shops ? ` · ${D.shops.length} dúkan` : IB.filialName ? ' · ' + esc(IB.filialName) : ''}`) : 'iBox-taǵı qarızlar'}</p></div>
    <div class="acts">${IB.token ? `<button type="button" class="btn line" data-act="ibdebts"${S.ibdBusy ? ' disabled' : ''}>${S.ibdBusy ? '<span class="spin sm"></span>Alınıp atır…' : 'Jańalaw'}</button>` : ''}</div></div>`;
  if (!IB.token && (!D || D.v !== 4)) return head + tabs + `<div class="card">${empty('iBox-qa kirilmegen', 'iBox-taǵı qarızlardı kóriw ushın iBox-qa kiriń.' + (IB.err ? `<br><span class="ferr">${esc(IB.err)}</span>` : ''), '<button type="button" class="btn red" data-act="iblogin">iBox-qa kiriw</button>')}</div>`;
  if (!D || D.v !== 4) return head + tabs + `<div class="card"><div class="loading"><span class="spin"></span>iBox-tan qarızlar alınıp atır…</div></div>`;
  const asOn = !!S.asof;
  const dbtn = `<div class="btnrow" style="margin:0 0 14px;align-items:center">${D.shops && !asOn ? `<button type="button" class="btn ${dOn ? 'red' : 'line'} sm" data-act="ddate">${IC.cal}Satıw sánesi: ${esc(dateText())}</button>${dOn ? `<button type="button" class="btn line sm" data-act="dclear" aria-label="Satıw sánesin alıp taslaw">${IC.x}Barlıq kúnler</button>` : ''}` : ''}${IB.token || asOn ? `<button type="button" class="btn ${asOn ? 'red' : 'line'} sm" data-act="dasof">${IC.cal}Qarız kúni: ${asOn ? dHuman(S.asof) : 'búgin'}</button>${asOn ? `<button type="button" class="btn line sm" data-act="dasofclear" aria-label="Búgingi qarızǵa qaytıw">${IC.x}Búgin</button>` : ''}` : ''}</div>`;
  if (asOn) return vIbAsof(head, tabs, dbtn);
  const side = list ? 'c' : S.dside === 's' ? 's' : 'c';
  const chips = D.shops ? `<div class="chips" role="group" aria-label="Dúkan">${[{ id: '', name: 'Barlıq dúkanlar' }, ...D.shops, ...(D.rest.length && !dOn ? [{ id: '-', name: 'Dúkansız' }] : [])].map(x => `<button type="button" data-act="dshop" data-v="${esc(x.id)}" aria-pressed="${x.id === '' ? !sel : !!sel && String(sel.id) === String(x.id)}">${esc(x.name)}</button>`).join('')}</div>` : '';
  const n = list ? list.reduce((a, x) => a + (x.n || 0), 0) : 0, d0 = list ? list.map(x => x.sale).filter(Boolean).sort()[0] : '';
  const L = list || D.c;
  const kpis = !list ? `${debtKpi('Bizge qarız', D.c, `${D.c.length} adam`, 'main')}${debtKpi('Biz qarızdarmız', D.s, `${D.s.length} adam`)}`
    : `${debtKpi('Bizge qarız', L, `${L.length} adam${dOn ? ' · ' + esc(dateText()) : ''}`, 'main')}${one && one.rest ? kpi('Dúkansız qarız', fmtN(L.length) + ' adam', 'hesh bir dúkannıń satıwına baylanıspaǵan: qoldan jazılǵan eski qarız, xızmet hám t.b.') : kpi('Tólenbegen satıwlar', fmtN(n), d0 ? 'eń eskisi ' + dHuman(d0) : 'joq')}`;
  const why = { same: 'iBox satıwlardı sklad boyınsha súzbedi hám satıwlarda sklad kórsetilmegen.', nodebt: 'iBox-tan qarızlar dizimi alınbadı.', noships: 'iBox-tan tólenbegen satıwlar tabılmadı.', nowhs: 'iBox-tan skladlar dizimi kelmedi hám satıwlarda sklad kórsetilmegen.' };
  const nt = D.note || '', reason = !D.shops && nt ? (why[nt] || (nt.startsWith('one:') ? `iBox-ta tek bir sklad bar: ${esc(nt.slice(4))}.` : nt.startsWith('whs:') ? `iBox skladlar dizimi alınbadı: ${esc(nt.slice(4))}` : nt.startsWith('err:') ? `iBox satıwları alınbadı: ${esc(nt.slice(4))}` : esc(nt))) : '';
  const dg = D.diag ? ` (skladlar: ${D.diag.whs}, tólenbegen satıwlar: ${D.diag.ships}, skladı bar: ${D.diag.withWh})` : '';
  return `${head}${tabs}${chips}${dbtn}
  ${!IB.token ? `<p class="ferr" style="margin:0 0 12px">${esc(IB.err || IB_MSG.auth)} <button type="button" class="btn line xs" data-act="iblogin">iBox-qa kiriw</button></p>` : D.err ? `<p class="ferr" style="margin:0 0 12px">${esc(D.err)}</p>` : ''}
  ${reason ? `<div class="card" style="padding:12px 16px;margin-bottom:16px;font-size:14px"><b>Dúkanlar boyınsha bólinbedi.</b> ${reason}<span class="muted">${dg}</span></div>` : ''}
  <div class="kpis">${kpis}</div>
  ${shops && !sel ? ibShopTable(shops, dOn ? [] : D.rest) : ''}
  <div class="bar"><label class="search">${IC.search}<input id="iq" type="search" placeholder="Atı yamasa telefonı" value="${esc(S.iq)}" autocomplete="off" aria-label="Izlew"></label>
    ${list ? '' : `<div class="seg" role="group"><button type="button" data-act="dside" data-v="c" aria-pressed="${side === 'c'}">Bizge qarız · ${D.c.length}</button><button type="button" data-act="dside" data-v="s" aria-pressed="${side === 's'}">Biz qarızdarmız · ${D.s.length}</button></div>`}</div>
  <div class="card" style="padding:6px 8px" id="ilist">${ibDebtRowsHtml()}</div>
  <p class="muted" style="font-size:14px">Qarızlar iBox-tan alınadı hám 5 minutta bir ret ózi jańalanadı. Tólemdi iBox-qa kirgiziń — bul jerde keyingi jańalawda kórinedi.${D.shops ? ' Dúkannıń qarızı — sol dúkan skladınan tólenbegen satıwlar. Klient tólemdi bólek tólese, ol eń eski satıwlardan baslap esaplanadı, jámi — klienttiń iBox-taǵı qarızı.' : ''}${dOn ? ' Sáne saylanǵanda tek sol kúnleri satılǵan tovarlardıń tólenbegen bólegi kórinedi; dúkansız qarız hám «Biz qarızdarmız» kórinbeydi.' : ''} <span style="white-space:nowrap">Nusqa ${VER}</span></p>`;
};
/* ================= iBox: kúndelik satıw hám rasxod =================
   Satıw hám payda — report/profitability (kún boyınsha; dúkan saylansa — sol sklad boyınsha),
   rasxodlar — report/profit-and-loss/v2 («Esabat» programmasındaǵıday). Taza payda = jalpı payda − rasxodlar.
   Ótken kúnler usı qurılmada saqlanadı (12 saat), búgin hám keshe 5 minutta bir qayta alınadı. Tek oqıw. */
const IBC = 'neo-sawda-esap-ibday';
let IBDay = readLS(IBC);
if (!IBDay || IBDay.v !== 1 || !IBDay.e || typeof IBDay.e !== 'object') IBDay = { v: 1, e: {} };
const saveDay = () => {
  const e = IBDay.e, old = () => Object.keys(e).sort((a, b) => (e[a].at || 0) - (e[b].at || 0));
  const ks = Object.keys(e);
  if (ks.length > 700) old().slice(0, ks.length - 600).forEach(k => delete e[k]);
  try { localStorage.setItem(IBC, JSON.stringify(IBDay)); }
  catch (x) { /* orın tolsa — eskilerdiń yarımın óshirip qaytadan */ const o = old(); o.slice(0, Math.ceil(o.length / 2)).forEach(k => delete e[k]); try { localStorage.setItem(IBC, JSON.stringify(IBDay)); } catch (y) { /* */ } }
};
/* jergilikli kúnniń bası hám aqırı (iBox ózi saǵat poyasın esapqa aladı) */
const dayISO = (a, b) => { const f = parseD(a), t = parseD(b); return [f.toISOString(), new Date(t.getFullYear(), t.getMonth(), t.getDate(), 23, 59, 59, 999).toISOString()]; };
const PROF = ['report/profitability', 'report/profitability/share'];
const ibProfRows = async (a, b, wid) => {
  const [from, to] = dayISO(a, b);
  const filters = { date: { from, to } };
  if (wid) filters.warehouse_ids = [isNaN(+wid) ? wid : +wid];
  const get = async old => {
    let rows = [];
    for (let pg = 1; pg <= 30; pg++) {
      const res = await ibApi(PROF[old ? 1 : 0], { params: pg > 1 ? { filters, page: pg } : { filters } });
      const r = pickRows(res);
      if (!r) throw ibErr('shape');
      rows = rows.concat(r);
      if (!r.length || !(res && !Array.isArray(res) && +res.last_page > pg)) break;
    }
    return rows;
  };
  if (IB.oldP === true) return get(true);
  try { return await get(false); } catch (e) {
    /* iBox sazlawında «eski rentabellik» qosılǵan bolsa jańa jol islemeydi */
    if (IB.oldP === false || !['perm', 'http'].includes(e.ib)) throw e;
    const rows = await get(true); IB.oldP = true; saveIb(); return rows;
  }
};
const r2 = v => Math.round(v * 100) / 100;
const profSum = (rows, items = true) => {
  let rev = 0, cost = 0, profit = 0;
  const by = new Map();
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const p = r.product && typeof r.product === 'object' ? r.product : {};
    const name = String(r.name ?? r.product_name ?? p.name ?? '').replace(/\s+/g, ' ').trim();
    if (!name) continue;
    const rv = ibNum(r.net_sale), cs = ibNum(r.net_cost);
    let pr = ibNum(r.profit);
    if (pr === null && rv !== null && cs !== null) pr = rv - cs;
    if (rv === null && pr === null) continue;
    rev += rv || 0; cost += cs || 0; profit += pr || 0;
    if (!items) continue;
    const k = String(r.id ?? r.product_id ?? p.id ?? name);
    const it = by.get(k) || { k, n: name, q: 0, u: String(r.storage_unit ?? r.unit_short_name ?? p.unit_short_name ?? '').trim(), r: 0, p: 0 };
    it.q += ibNum(r.quantity) || 0; it.r += rv || 0; it.p += pr || 0;
    by.set(k, it);
  }
  const o = { rev: r2(rev), cost: r2(cost), profit: r2(profit) };
  if (items) o.it = [...by.values()].sort((x, y) => y.r - x.r).slice(0, 80).map(i => [i.k, i.n, r2(i.q), i.u, Math.round(i.r), Math.round(i.p)]);
  return o;
};
const PNL_K = { salary: 'Ayliq (zarplata)', cashback: 'Keshbek', opex: 'Operaciyalıq rasxodlar', other_exp: 'Basqa rasxodlar', other_inc: 'Basqa kirisler', op_inc: 'Operaciyalıq kirisler', adjust: 'Sklad hám kassa dúzetiwleri', fx: 'Valyuta kursı ayırması' };
/* rasxodlar: plus — rasxod, minus — kiris (taza paydaǵa qosıladı) */
const ibPnl = async (a, b) => {
  const [from, to] = dayISO(a, b);
  const res = await ibApi('report/profit-and-loss/v2', { params: { date_from: from, date_to: to } });
  const d = res && typeof res === 'object' && res.net_profit === undefined && res.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : res;
  if (!d || typeof d !== 'object' || (d.net_profit === undefined && d.gross_profit === undefined)) throw ibErr('shape');
  const x = {};
  const put = (name, v, sign) => { const n = ibNum(v); if (n) x[name] = r2((x[name] || 0) + n * sign); };
  const arr = (list, sign, key, total) => {
    if (Array.isArray(list) && list.length) { for (const c of list) if (c && typeof c === 'object') put(String(c.name || '').replace(/\s+/g, ' ').trim() || PNL_K[key], c.total, sign); }
    else put(PNL_K[key], total, sign);
  };
  put(PNL_K.salary, d.salary, 1);
  put(PNL_K.cashback, d.used_cashback, 1);
  arr(d.operating_expenses, 1, 'opex', d.total_operating_expenses);
  arr(d.other_expenses, 1, 'other_exp', d.total_other_expenses);
  arr(d.other_incomes, -1, 'other_inc', d.total_other_incomes);
  arr(d.operating_incomes, -1, 'op_inc', d.total_operating_income);
  put(PNL_K.adjust, d.net_adjustments, -1);
  put(PNL_K.fx, d.total_fx_difference, -1);
  for (const k of Object.keys(x)) if (!x[k]) delete x[k];
  return { x };
};
/* dáwirdi bóliw: 62 kúnge shekem — kúnler, onnan kóp — aylar */
const kBuckets = (a, b) => {
  const nd = Math.round((parseD(b) - parseD(a)) / 864e5) + 1, t = today(), out = [];
  if (nd <= 62) { for (let i = 0; i < nd; i++) { const d = addDays(a, i); if (d <= t) out.push({ k: d, a: d, b: d }); } return { unit: 'd', list: out }; }
  let d = parseD(a.slice(0, 8) + '01');
  while (dstr(d) <= b && out.length < 36) {
    const first = dstr(d), last = dstr(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    const x = { k: first.slice(0, 7), a: first < a ? a : first, b: last > b ? b : last };
    if (x.a <= t) out.push(x);
    d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  }
  return { unit: 'm', list: out };
};
const kFresh = (e, b) => !!e && Date.now() - (e.at || 0) < (b < addDays(today(), -1) ? 12 * 3600e3 : 5 * 60e3);
const kWhsOk = () => Array.isArray(IB.whs) && IB.whsF === IB.filial && Date.now() - (IB.whsAt || 0) < 6 * 3600e3;
const kJobs = (a, b, wid, shops) => {
  const B = kBuckets(a, b), f = IB.filial || '', jobs = [];
  for (const x of B.list) {
    jobs.push({ key: `s|${f}|${wid}|${x.a}|${x.b}`, b: x.b, run: async () => profSum(await ibProfRows(x.a, x.b, wid)) });
    if (!wid) jobs.push({ key: `p|${f}|${x.a}|${x.b}`, b: x.b, run: () => ibPnl(x.a, x.b) });
  }
  if (shops && !wid && kWhsOk() && IB.whs.length > 1) {
    const e = b > today() ? today() : b;
    for (const w of IB.whs) jobs.push({ key: `s|${f}|${w.id}|${a}|${e}`, b: e, w, run: async () => profSum(await ibProfRows(a, e, String(w.id)), false) });
  }
  return { B, jobs };
};
let KR = null; /* házirgi alıw: {q, busy, done, total, err, at, cancel} */
const kQ = (a, b, wid, shops) => [IB.filial || '', wid, a, b, shops ? 1 : 0].join('|');
const ibDay = (a, b, wid = '', shops = true, force = false, soft = false) => {
  if (!IB_CAN || !IB.token) return;
  const q = kQ(a, b, wid, shops);
  if (KR && KR.busy) { if (KR.q === q || soft) return; KR.cancel = true; }
  else if (!force && KR && KR.q === q && Date.now() - KR.at < 60e3) return; /* jańa ǵana alındı (yamasa qáte boldı) — qaytalamaymız */
  const R = KR = { q, busy: true, done: 0, total: 0, err: '', at: Date.now(), cancel: false };
  if (force === true) toast('iBox-tan alınıp atır…');
  bump();
  (async () => {
    let fail = null;
    try {
      if (shops && !wid && (force || !kWhsOk())) {
        try { const w = await ibWarehouses(); IB.whs = w; IB.whsAt = Date.now(); IB.whsF = IB.filial; saveIb(); }
        catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox skladlar', e); }
      }
      const todo = kJobs(a, b, wid, shops).jobs.filter(j => force || !kFresh(IBDay.e[j.key], j.b));
      R.total = todo.length; bump();
      let i = 0;
      const work = async () => {
        while (i < todo.length && !R.cancel) {
          const j = todo[i++];
          try { IBDay.e[j.key] = Object.assign(await j.run(), { at: Date.now() }); }
          catch (e) { if (e.ib === 'auth') { R.cancel = true; throw e; } console.warn('iBox kúndelik', j.key, e); fail = fail || e; }
          R.done++;
          if (R.done % 4 === 0) bump();
        }
      };
      await Promise.all(Array.from({ length: Math.max(1, Math.min(4, todo.length)) }, work));
      R.err = fail ? ibMsg(fail) : '';
      if (force === true && KR === R) toast(R.err || 'iBox-tan satıw hám rasxod alındı');
    } catch (e) {
      R.err = ibMsg(e);
      if (e && e.ib === 'auth') ibFail(e, true);
    } finally { saveDay(); R.busy = false; R.at = Date.now(); bump(); }
  })();
};
/* kesh boyınsha jıynaw */
const kData = (a, b, wid) => {
  const { B, jobs } = kJobs(a, b, wid, true), E = IBDay.e, f = IB.filial || '';
  const rows = B.list.map(x => {
    const s = E[`s|${f}|${wid}|${x.a}|${x.b}`], p = wid ? null : E[`p|${f}|${x.a}|${x.b}`];
    const exp = p ? Object.values(p.x || {}).reduce((m, v) => m + v, 0) : 0;
    return { ...x, s, p, rev: s ? s.rev : 0, cost: s ? s.cost : 0, profit: s ? s.profit : 0, exp, net: (s ? s.profit : 0) - exp };
  });
  const T = { rev: 0, cost: 0, profit: 0, exp: 0, net: 0, ns: 0, np: 0, x: {} }, items = new Map();
  for (const r of rows) {
    if (r.s) { T.ns++; T.rev += r.rev; T.cost += r.cost; T.profit += r.profit; for (const [k, n, q, u, rv, pr] of r.s.it || []) { const it = items.get(k) || { n, q: 0, u, r: 0, p: 0 }; it.q += q; it.r += rv; it.p += pr; items.set(k, it); } }
    if (r.p) { T.np++; T.exp += r.exp; for (const [k, v] of Object.entries(r.p.x || {})) T.x[k] = (T.x[k] || 0) + v; }
  }
  T.net = T.profit - T.exp;
  const shops = jobs.filter(j => j.w).map(j => ({ w: j.w, s: E[j.key] }));
  return { B, rows, T, items: [...items.values()].sort((x, y) => y.r - x.r), shops, jobs };
};
const mnum = v => { const t = moneyT(v), i = t.lastIndexOf('\u00a0'); return esc(t.slice(0, i)) + `<span class="u">${esc(t.slice(i))}</span>`; };
const kShopName = wid => { const w = (IB.whs || []).find(x => String(x.id) === String(wid)); return w ? w.name : 'Sklad ' + wid; };
const kCur = () => { const [a, b] = period(); return [a, b, S.kshop && kWhsOk() && IB.whs.some(w => String(w.id) === S.kshop) ? S.kshop : '']; };
const vIbDay = tabs => {
  const [a, b, wid] = kCur(), t = today();
  const D = kData(a, b, wid), q = kQ(a, b, wid, true);
  const stale = D.jobs.some(j => !kFresh(IBDay.e[j.key], j.b)) || (!wid && !kWhsOk());
  if (IB.token && stale && D.rows.length) ibDay(a, b, wid);
  const busy = !!(KR && KR.q === q && KR.busy), Rn = KR && KR.q === q ? KR : null;
  const ptext = a === b ? dHuman(a) : dHuman(a) + ' — ' + dHuman(b);
  const head = `<div class="head"><div><h1>Esabat</h1><p>iBox-tan · satıw hám rasxod · ${ptext}${wid ? ' · ' + esc(kShopName(wid)) : ''}</p></div>
    <div class="acts">${IB.token ? `<button type="button" class="btn line" data-act="kref"${busy ? ' disabled' : ''}>${busy ? '<span class="spin sm"></span>Alınıp atır…' : 'Jańalaw'}</button>` : ''}</div></div>`;
  const per = `<div class="seg" role="group" aria-label="Dáwir" style="margin-bottom:12px">${PER.map(([k, l]) => `<button type="button" data-act="per" data-v="${k}" aria-pressed="${S.rp.k === k}">${l}</button>`).join('')}</div>
  ${S.rp.k === 'basqa' ? `<div class="bar"><label class="fld"><span>Baslap</span><input id="rf" type="date" max="${t}" value="${esc(a)}"></label><label class="fld"><span>Shekem</span><input id="rt" type="date" max="${t}" value="${esc(b)}"></label></div>` : ''}`;
  if (!D.rows.length) return head + tabs + per + `<div class="card">${empty('Bul dáwir ele kelmegen', 'Búgin yamasa ótken kúnlerdi saylań.')}</div>`;
  const has = D.T.ns > 0;
  if (!IB.token && !has) return head + tabs + per + `<div class="card">${empty('iBox-qa kirilmegen', 'iBox-taǵı kúndelik satıw hám rasxodlardı kóriw ushın iBox-qa kiriń.' + (IB.err ? `<br><span class="ferr">${esc(IB.err)}</span>` : ''), '<button type="button" class="btn red" data-act="iblogin">iBox-qa kiriw</button>')}</div>`;
  const whs = kWhsOk() ? IB.whs : [];
  const chips = whs.length > 1 ? `<div class="chips" role="group" aria-label="Dúkan">${[{ id: '', name: 'Barlıq dúkanlar' }, ...whs].map(x => `<button type="button" data-act="kshop" data-v="${esc(x.id)}" aria-pressed="${String(x.id) === wid}">${esc(x.name)}</button>`).join('')}</div>` : '';
  const prog = busy ? `<p class="muted" style="margin:0 0 12px;font-size:14px"><span class="spin sm"></span> iBox-tan alınıp atır…${Rn.total ? ` ${Rn.done} / ${Rn.total}` : ''}</p>` : '';
  const errl = !IB.token ? `<p class="ferr" style="margin:0 0 12px">${esc(IB.err || IB_MSG.auth)} <button type="button" class="btn line xs" data-act="iblogin">iBox-qa kiriw</button></p>`
    : Rn && Rn.err && !busy ? `<p class="ferr" style="margin:0 0 12px">${esc(Rn.err)} <button type="button" class="btn line xs" data-act="kref">Qaytadan</button></p>` : '';
  if (!has) return head + tabs + per + chips + errl + (busy || !errl ? `<div class="card"><div class="loading"><span class="spin"></span>iBox-tan satıw hám rasxodlar alınıp atır…${Rn && Rn.total ? ` ${Rn.done} / ${Rn.total}` : ''}</div></div>` : '');
  const T = D.T, unit = D.B.unit, missS = D.rows.length - T.ns, missP = wid ? 0 : D.rows.length - T.np;
  const margin = T.rev ? Math.round(T.profit / T.rev * 100) : 0;
  const xs = Object.entries(T.x).filter(([, v]) => Math.abs(v) >= 0.5).sort((x, y) => y[1] - x[1]);
  const expOnly = xs.filter(([, v]) => v > 0);
  const nd = D.rows.length, avg = unit === 'd' && nd > 1 ? T.rev / nd : 0;
  const kpis = `<div class="kpis">
    ${wid ? kpi('Satıw', money(T.rev), `${unit === 'd' ? nd + ' kún' : nd + ' ay'}${avg ? ' · kúnine ortasha ' + money(avg) : ''}`, 'main') : kpi('Taza payda', money(T.net), 'jalpı payda − rasxodlar', 'main')}
    ${wid ? '' : kpi('Satıw', money(T.rev), `${unit === 'd' ? nd + ' kún' : nd + ' ay'}${avg ? ' · kúnine ortasha ' + money(avg) : ''}`)}
    ${kpi('Jalpı payda', money(T.profit), `marja ${margin}% · ózine túsiwi ${money(T.cost)}`, T.profit >= 0 ? 'good' : 'bad')}
    ${wid ? '' : kpi('Rasxodlar', money(T.exp), expOnly.length ? expOnly.slice(0, 2).map(([k]) => esc(k)).join(', ') : T.np ? 'joq' : 'alınbadı')}
  </div>`;
  const step = nd > 20 ? Math.ceil(nd / 10) : 1;
  const chart = D.rows.map((r, i) => ({ l: unit === 'd' ? (i % step ? '' : String(parseD(r.a).getDate())) : MONS[parseD(r.a).getMonth()], v: Math.max(0, r.rev), on: unit === 'd' ? r.a === t : r.k === t.slice(0, 7), tip: (unit === 'd' ? dHuman(r.a) : monthName(r.k)) + ': ' + moneyT(r.rev) }));
  const expCard = wid ? `<section class="card"><h2>Rasxodlar</h2><p class="muted" style="margin:0;font-size:14px">iBox rasxodlardı dúkanlarǵa bólmeydi. Rasxod hám taza paydanı kóriw ushın «Barlıq dúkanlar»dı saylań.</p></section>`
    : expCardHtml(T);
  /* dúkanlar boyınsha (dáwir ushın) */
  let shopCard = '';
  if (!wid && D.shops.length > 1 && D.shops.every(x => x.s)) {
    const sum = D.shops.reduce((m, x) => m + x.s.rev, 0), allSame = D.shops.every(x => Math.abs(x.s.rev - T.rev) < 1) && T.rev;
    if (allSame) shopCard = `<section class="card" style="margin-top:16px;padding:12px 16px;font-size:14px"><b>Dúkanlar boyınsha bólinbedi.</b> iBox satıwlardı sklad boyınsha súzbedi.</section>`;
    else {
      const rest = T.rev - sum, list = D.shops.slice().sort((x, y) => y.s.rev - x.s.rev);
      shopCard = `<section class="card" style="margin-top:16px;padding:18px 8px 6px"><h2 style="padding:0 10px">Dúkanlar boyınsha<span class="mob"> · ${esc(S.settings.cur || 'swm')}</span></h2><table class="days"><thead><tr><th>Dúkan</th><th class="r">Satıw</th><th class="r">Jalpı payda</th><th class="r">Úlesi</th></tr></thead><tbody>
        ${list.map(x => `<tr class="click" data-act="kshop" data-v="${esc(x.w.id)}"><td data-l="Dúkan"><b>${esc(x.w.name)}</b></td><td class="r num" data-l="Satıw">${mnum(x.s.rev)}</td><td class="r num" data-l="Jalpı payda" style="color:${x.s.profit >= 0 ? 'var(--ok)' : 'var(--redink)'}">${mnum(x.s.profit)}</td><td class="r num" data-l="Úlesi">${T.rev ? Math.round(x.s.rev / T.rev * 100) : 0}%</td></tr>`).join('')}
        ${Math.abs(rest) >= 1 && D.T.ns === D.rows.length ? `<tr><td data-l="Dúkan"><b>Dúkansız</b><small>sklad kórsetilmegen satıw (xızmet hám t.b.)</small></td><td class="r num" data-l="Satıw">${mnum(rest)}</td><td class="r num" data-l="Jalpı payda">${mnum(T.profit - D.shops.reduce((m, x) => m + x.s.profit, 0))}</td><td class="r num" data-l="Úlesi">${T.rev ? Math.round(rest / T.rev * 100) : 0}%</td></tr>` : ''}
        </tbody></table></section>`;
    }
  }
  const dayRows = D.rows.slice().reverse();
  const cell = (v, l, col) => `<td class="r num" data-l="${l}"${col ? ` style="color:${v >= 0 ? 'var(--ok)' : 'var(--redink)'}"` : ''}>${v === null ? '—' : mnum(v)}</td>`;
  const dayCard = `<section class="card" style="margin-top:16px;padding:18px 8px 6px"><h2 style="padding:0 10px">${unit === 'd' ? 'Kúnler boyınsha' : 'Aylar boyınsha'}<span class="mob"> · ${esc(S.settings.cur || 'swm')}</span></h2>
    <table class="days"><thead><tr><th>${unit === 'd' ? 'Kún' : 'Ay'}</th><th class="r">Satıw</th><th class="r">Jalpı payda</th>${wid ? '' : '<th class="r">Rasxod</th><th class="r">Taza payda</th>'}</tr></thead><tbody>
    ${dayRows.map(r => `<tr${unit === 'd' && nd > 1 ? ` class="click" data-act="kday" data-v="${r.a}"` : ''}><td data-l="${unit === 'd' ? 'Kún' : 'Ay'}"><b>${unit === 'd' ? (r.a === t ? 'Búgin, ' : r.a === addDays(t, -1) ? 'Keshe, ' : '') + dHuman(r.a) : monthName(r.k)}</b></td>${cell(r.s ? r.rev : null, 'Satıw')}${cell(r.s ? r.profit : null, 'Jalpı payda', !!r.s)}${wid ? '' : cell(r.p ? r.exp : null, 'Rasxod') + cell(r.s && r.p ? r.net : null, 'Taza payda', !!(r.s && r.p))}</tr>`).join('')}
    </tbody>${nd > 1 ? `<tfoot><tr><td data-l=""><b>Jámi</b></td><td class="r num" data-l="Satıw"><b>${mnum(T.rev)}</b></td><td class="r num" data-l="Jalpı payda"><b>${mnum(T.profit)}</b></td>${wid ? '' : `<td class="r num" data-l="Rasxod"><b>${mnum(T.exp)}</b></td><td class="r num" data-l="Taza payda"><b>${mnum(T.net)}</b></td>`}</tr></tfoot>` : ''}</table></section>`;
  const its = D.items, top = S.kall ? its.slice(0, 300) : its.slice(0, 15);
  const itemCard = `<section class="card" style="margin-top:16px"><h2>Satılǵan tovarlar${its.length ? ' · ' + its.length : ''}</h2>
    ${top.length ? `<div class="scroll"><table><thead><tr><th>Tovar</th><th class="r">Sanı</th><th class="r">Summa</th><th class="r">Payda</th></tr></thead><tbody>${top.map(i => `<tr><td><b>${esc(i.n)}</b></td><td class="r num">${fmtN(i.q)} ${esc(i.u)}</td><td class="r num">${money(i.r)}</td><td class="r num" style="color:${i.p >= 0 ? 'var(--ok)' : 'var(--redink)'}">${money(i.p)}</td></tr>`).join('')}</tbody></table></div>
      ${its.length > 15 ? `<div class="btnrow" style="margin-top:10px"><button type="button" class="btn line sm" data-act="kall">${S.kall ? 'Azıraq kórsetiw' : `Hámmesin kórsetiw (${its.length})`}</button></div>` : ''}` : empty('Bul dáwirde satıw joq', '')}</section>`;
  const miss = missS || missP ? `<p class="ferr" style="margin:0 0 12px;font-size:14px">${busy ? '' : 'Bazı kúnler alınbadı: '}${missS ? `satıw — ${missS}` : ''}${missS && missP ? ', ' : ''}${missP ? `rasxod — ${missP}` : ''} ${unit === 'd' ? 'kún' : 'ay'}${busy ? ' ele alınıp atır' : ''}.</p>` : '';
  return `${head}${tabs}${per}${chips}${prog}${errl}${miss}${kpis}
  <div class="grid2"><section class="card"><h2>${unit === 'd' ? 'Kúnler boyınsha satıw' : 'Aylar boyınsha satıw'}</h2>${T.rev ? bars(chart) : empty('Bul dáwirde satıw joq', '')}</section>${expCard}</div>
  ${shopCard}${dayCard}${itemCard}
  <p class="muted" style="font-size:14px">Satıw hám payda iBox-tıń tovarlar boyınsha payda esabatınan (qaytarılǵanlar shegerilgen), rasxodlar — iBox payda-zıyan esabatınan alınadı. Taza payda = jalpı payda − rasxodlar.${unit === 'd' ? ' Kúndi basıp, sol kúnniń tovarların kóriw múmkin.' : ''} Búgin hám keshe 5 minutta bir jańalanadı. <span style="white-space:nowrap">Nusqa ${VER}</span></p>`;
};
/* bas bet ushın: búgingi iBox satıwı (kesh bolsa) */
const kToday = () => {
  if (!IB_CAN) return null;
  const t = today(), f = IB.filial || '', s = IBDay.e[`s|${f}||${t}|${t}`], p = IBDay.e[`p|${f}|${t}|${t}`];
  if (IB.token && (!kFresh(s, t) || !kFresh(p, t))) ibDay(t, t, '', false, false, true);
  if (!s) return null;
  const exp = p ? Object.values(p.x || {}).reduce((m, v) => m + v, 0) : null;
  return { rev: s.rev, profit: s.profit, exp, n: (s.it || []).length };
};
/* ================= iBox: kassa =================
   Kassalardaǵı házirgi qaldıq — dashboard/dashboard/cashbox-stock (bolmasa report/by-cashbox/stock),
   dáwir ishindegi kirim-shıǵım — report/by-payment/movement-by-cashbox, rasxodlar — payda-zıyan esabatı (joqarıdaǵı).
   «Esabat» programmasındaǵıday. Tek oqıw. */
const IBQ = 'neo-sawda-esap-ibcash';
let IBCash = readLS(IBQ);
if (!IBCash || IBCash.v !== 1) IBCash = { v: 1, bal: null, at: 0, fil: '' };
const MOV = new Map(); /* `${filial}|${a}|${b}` → {at, ops, partial} — tek usı ashılıwda */
const sq = v => (v === null || v === undefined || typeof v === 'object' ? '' : String(v)).replace(/\s+/g, ' ').trim();
const ibBoxes = res => {
  const rows = pickRows(res);
  if (!rows) throw ibErr('shape');
  const cs = Array.isArray(res && res.currencies) ? res.currencies : [], cur = IB.cur || 'UZS';
  return rows.filter(r => r && typeof r === 'object').map(r => {
    let bal = {};
    const v = r.total ?? r.balances ?? r.balance;
    if (v !== undefined && v !== null) bal = ibBal(v, cur);
    else for (const c of cs) { if (!c || typeof c !== 'object') continue; const code = ibCur(c) || cur, n = ibNum(r[c.code] ?? r[c.id] ?? r['currency_' + c.id]); if (n) bal[code] = (bal[code] || 0) + n; }
    for (const k of Object.keys(bal)) { bal[k] = r2(bal[k]); if (!bal[k]) delete bal[k]; }
    return { id: r.id ?? r.cashbox_id ?? null, name: sq(r.name ?? r.cashbox_name) || 'Kassa', bal };
  });
};
const balOk = () => !!IBCash.bal && IBCash.fil === String(IB.filial || '');
const balFresh = () => balOk() && Date.now() - (IBCash.at || 0) < 2 * 60e3;
const ibCashBal = async () => {
  let boxes;
  try { boxes = ibBoxes(await ibApi('dashboard/dashboard/cashbox-stock')); }
  catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox kassa qaldıǵı', e); boxes = ibBoxes(await ibApi('report/by-cashbox/stock', { params: { filters: {} } })); }
  IBCash = { v: 1, bal: boxes, at: Date.now(), fil: String(IB.filial || '') };
  try { localStorage.setItem(IBQ, JSON.stringify(IBCash)); } catch (e) { /* */ }
  return boxes;
};
const ibMoves = async (a, b) => {
  const [from, to] = dayISO(a, b), filters = { date: { from, to } }, ops = [];
  let partial = false;
  for (let pg = 1; pg <= 40; pg++) {
    const res = await ibApi('report/by-payment/movement-by-cashbox', { params: { per_page: 100, page: pg, filters } });
    const rows = pickRows(res);
    if (!rows) throw ibErr('shape');
    for (const r of rows) {
      if (!r || typeof r !== 'object') continue;
      const inc = Math.abs(ibNum(r.income) || 0), out = Math.abs(ibNum(r.outcome) || 0);
      if (!inc && !out) continue;
      const o = (x, k) => (x && typeof x === 'object' ? x[k] : undefined);
      ops.push({
        d: sq(r.date ?? r.payment_date ?? r.created_at), box: sq(r.cashbox_name ?? o(r.cashbox, 'name')),
        dir: sq(r.cash_flow_direction_name ?? o(r.cash_flow_direction, 'name') ?? r.source ?? r.type),
        c: ibCur(r.currency_code ?? r.currency) || IB.cur || 'UZS', inc, out,
        who: sq(r.outlet_name ?? r.counter_party_name ?? o(r.outlet, 'name') ?? o(r.counter_party, 'name') ?? r.employee_name),
        note: sq(r.comment ?? r.description ?? r.note), no: sq(r.number ?? r.document_number),
      });
    }
    const last = res && !Array.isArray(res) ? +res.last_page || (res.total && res.per_page ? Math.ceil(res.total / res.per_page) : 0) : 0;
    if (!rows.length || !(last > pg)) break;
    if (pg === 40) partial = true;
  }
  /* jańaları joqarıda (sáne tanılsa) */
  const key = d => { const x = isoDay(d), tm = (d.match(/(\d{1,2}):(\d{2})/) || []); return x ? x + ' ' + (tm[1] || '').padStart(2, '0') + ':' + (tm[2] || '') : ''; };
  if (ops.every(x => key(x.d))) ops.sort((x, y) => (key(x.d) < key(y.d) ? 1 : key(x.d) > key(y.d) ? -1 : 0));
  return { ops, partial };
};
let CR = null; /* kassa alıw: {q, busy, err, at, cancel} */
const ibCash = (a, b, force = false) => {
  if (!IB_CAN || !IB.token) return;
  const q = [IB.filial || '', a, b].join('|');
  if (CR && CR.busy) { if (CR.q === q) return; CR.cancel = true; }
  else if (!force && CR && CR.q === q && Date.now() - CR.at < 60e3) return;
  const R = CR = { q, busy: true, err: '', at: Date.now(), cancel: false };
  if (force) toast('iBox-tan alınıp atır…');
  bump();
  (async () => {
    let fail = null;
    const soft = e => { if (e && e.ib === 'auth') throw e; console.warn('iBox kassa', e); fail = fail || e; };
    try {
      const jobs = [];
      if (force || !balFresh()) jobs.push(ibCashBal().catch(soft));
      if (force || !kFresh(MOV.get(q), b)) jobs.push(ibMoves(a, b).then(m => { MOV.set(q, { ...m, at: Date.now() }); if (MOV.size > 20) MOV.delete(MOV.keys().next().value); }).catch(soft));
      await Promise.all(jobs);
      R.err = fail ? ibMsg(fail) : '';
      if (force && CR === R) toast(R.err || 'iBox-tan kassa alındı');
    } catch (e) { R.err = ibMsg(e); if (e && e.ib === 'auth') ibFail(e, true); }
    finally { R.busy = false; R.at = Date.now(); bump(); }
  })();
};
const addCur = (m, c, n) => { if (n) m[c] = (m[c] || 0) + n; return m; };
const subCur = (a, b) => { const o = { ...a }; for (const [c, n] of Object.entries(b)) o[c] = (o[c] || 0) - n; return o; };
const curHtml = (m, sign = '') => { const t = curText(m); return esc(sign && t !== moneyT(0) ? sign + t.replace(/ \+ /g, ' ' + sign) : t); };
/* keste katakshası: swm belgisi telefonda jasırınadı (kesteniń atında jazılǵan) */
const curCell = (m, sign = '') => {
  const parts = Object.entries(m || {}).filter(([, n]) => Math.abs(n) > 0.005).sort(([a], [b]) => (a === 'USD') - (b === 'USD'));
  if (!parts.length) return mnum(0);
  return parts.map(([c, n]) => sign + (c === 'UZS' || c === '' ? mnum(n) : esc(fmtN(Math.round(n * 100) / 100) + '\u00a0' + (c === 'USD' ? '$' : c)))).join(sign ? ' ' : ' + ');
};
const opTime = d => { const x = isoDay(d), tm = d.match(/(\d{1,2}):(\d{2})/); return x ? dHuman(x) + (tm ? ', ' + tm[1].padStart(2, '0') + ':' + tm[2] : '') : esc(d); };
/* rasxodlar kartası (payda-zıyan esabatı boyınsha) — «Esabat» hám «Kassa» betlerinde */
const expCardHtml = T => {
  const xs = Object.entries(T.x).filter(([, v]) => Math.abs(v) >= 0.5).sort((x, y) => y[1] - x[1]);
  const ex = xs.filter(([, v]) => v > 0), inc = xs.filter(([, v]) => v < 0);
  return `<section class="card"><h2>Rasxodlar${T.exp ? ` · ${money(T.exp)}` : ''}</h2>${ex.length ? hbars(ex.map(([k, v]) => ({ t: k, v, vh: money(v) }))) : empty(T.np ? 'Bul dáwirde rasxod joq' : 'Rasxodlar alınbadı', '')}
    ${inc.length ? `<p class="muted" style="font-size:14px;margin:10px 0 0">Rasxodtan shegerildi (kirisler): ${inc.map(([k, v]) => `${esc(k)} ${money(-v)}`).join(' · ')}</p>` : ''}</section>`;
};
const CPER = PER;
const vIbCash = tabs => {
  const [a, b] = period(S.cp), t = today(), q = [IB.filial || '', a, b].join('|');
  const M = MOV.get(q), bal = balOk() ? IBCash.bal : null;
  if (IB.token && (!balFresh() || !kFresh(M, b))) ibCash(a, b);
  const D = kData(a, b, '');
  if (IB.token && D.rows.length && kJobs(a, b, '', false).jobs.some(j => !kFresh(IBDay.e[j.key], j.b))) ibDay(a, b, '', false);
  const busy = !!(CR && CR.q === q && CR.busy), R = CR && CR.q === q ? CR : null;
  const kq = kQ(a, b, '', false), kbusy = !!(KR && KR.q === kq && KR.busy);
  const ptext = a === b ? dHuman(a) : dHuman(a) + ' — ' + dHuman(b);
  const head = `<div class="head"><div><h1>Kassa</h1><p>iBox-tan · kassa hám rasxod · ${ptext}</p></div>
    <div class="acts">${IB.token ? `<button type="button" class="btn line" data-act="cref"${busy ? ' disabled' : ''}>${busy ? '<span class="spin sm"></span>Alınıp atır…' : 'Jańalaw'}</button>` : ''}</div></div>`;
  const per = `<div class="seg" role="group" aria-label="Dáwir" style="margin-bottom:12px">${CPER.map(([k, l]) => `<button type="button" data-act="cper" data-v="${k}" aria-pressed="${S.cp.k === k}">${l}</button>`).join('')}</div>
  ${S.cp.k === 'basqa' ? `<div class="bar"><label class="fld"><span>Baslap</span><input id="cf" type="date" max="${t}" value="${esc(a)}"></label><label class="fld"><span>Shekem</span><input id="ct" type="date" max="${t}" value="${esc(b)}"></label></div>` : ''}`;
  if (!IB.token && !bal && !M) return head + tabs + per + `<div class="card">${empty('iBox-qa kirilmegen', 'iBox-taǵı kassa hám rasxodlardı kóriw ushın iBox-qa kiriń.' + (IB.err ? `<br><span class="ferr">${esc(IB.err)}</span>` : ''), '<button type="button" class="btn red" data-act="iblogin">iBox-qa kiriw</button>')}</div>`;
  const errl = !IB.token ? `<p class="ferr" style="margin:0 0 12px">${esc(IB.err || IB_MSG.auth)} <button type="button" class="btn line xs" data-act="iblogin">iBox-qa kiriw</button></p>`
    : R && R.err && !busy ? `<p class="ferr" style="margin:0 0 12px">${esc(R.err)} <button type="button" class="btn line xs" data-act="cref">Qaytadan</button></p>` : '';
  if (!bal && !M) return head + tabs + per + errl + (busy || !errl ? `<div class="card"><div class="loading"><span class="spin"></span>iBox-tan kassa alınıp atır…</div></div>` : '');
  /* jıynaw */
  const ops = M ? M.ops : [], inc = {}, out = {}, boxes = new Map(), dIn = new Map(), dOut = new Map();
  let nIn = 0, nOut = 0;
  const box = name => { const k = name.toLowerCase(); let x = boxes.get(k); if (!x) boxes.set(k, x = { name, bal: null, inc: {}, out: {}, n: 0 }); return x; };
  for (const x of bal || []) box(x.name).bal = x.bal;
  for (const o of ops) {
    const bx = box(o.box || 'Kassa kórsetilmegen'); bx.n++;
    if (o.inc) { nIn++; addCur(inc, o.c, o.inc); addCur(bx.inc, o.c, o.inc); const k = o.dir || 'Basqa'; dIn.set(k, addCur(dIn.get(k) || {}, o.c, o.inc)); }
    if (o.out) { nOut++; addCur(out, o.c, o.out); addCur(bx.out, o.c, o.out); const k = o.dir || 'Basqa'; dOut.set(k, addCur(dOut.get(k) || {}, o.c, o.out)); }
  }
  const total = bal ? curSum(bal) : null;
  const T = D.T, xs = Object.entries(T.x).filter(([, v]) => v > 0.5).sort((x, y) => y[1] - x[1]);
  const kpis = `<div class="kpis">
    ${total ? debtKpi('Kassalarda házir', [{ bal: total }], `${bal.length} kassa · ${agoText(IBCash.at)}`, 'main') : kpi('Kassalarda házir', '—', 'iBox qaldıqtı bermedi', 'main')}
    ${M ? debtKpi('Kirim', [{ bal: inc }], `${nIn} operaciya`, 'good') : kpi('Kirim', '—', busy ? 'alınıp atır…' : 'alınbadı')}
    ${M ? debtKpi('Shıǵım', [{ bal: out }], `${nOut} operaciya`) : kpi('Shıǵım', '—', busy ? 'alınıp atır…' : 'alınbadı')}
    ${kpi('Rasxodlar', T.np ? money(T.exp) : '—', T.np ? (xs.length ? xs.slice(0, 2).map(([k]) => esc(k)).join(', ') : 'joq') : kbusy ? 'alınıp atır…' : 'alınbadı', T.exp > 0 ? 'bad' : '')}
  </div>`;
  const bl = [...boxes.values()].filter(x => x.bal || x.n).sort((x, y) => sortVal(y.bal) - sortVal(x.bal));
  const boxCard = bl.length ? `<section class="card" style="padding:18px 8px 6px"><h2 style="padding:0 10px">Kassalar<span class="mob"> · ${esc(S.settings.cur || 'swm')}</span></h2><table class="days"><thead><tr><th>Kassa</th><th class="r">Házir</th><th class="r">Kirim · ${a === b ? dHuman(a) : 'dáwir'}</th><th class="r">Shıǵım</th></tr></thead><tbody>
    ${bl.map(x => `<tr><td data-l="Kassa"><b>${esc(x.name)}</b>${x.n ? `<small>${x.n} operaciya</small>` : ''}</td><td class="r num" data-l="Házir">${x.bal ? curCell(x.bal) : '—'}</td><td class="r num" data-l="Kirim" style="color:var(--ok)">${M ? curCell(x.inc, '+') : '—'}</td><td class="r num" data-l="Shıǵım">${M ? curCell(x.out, '−') : '—'}</td></tr>`).join('')}
    </tbody>${bl.length > 1 ? `<tfoot><tr><td data-l=""><b>Jámi</b></td><td class="r num" data-l="Házir"><b>${total ? curCell(total) : '—'}</b></td><td class="r num" data-l="Kirim"><b>${M ? curCell(inc, '+') : '—'}</b></td><td class="r num" data-l="Shıǵım"><b>${M ? curCell(out, '−') : '—'}</b></td></tr></tfoot>` : ''}</table></section>` : '';
  const dirBars = m => [...m].sort((x, y) => sortVal(y[1]) - sortVal(x[1])).map(([k, v]) => ({ t: k, v: sortVal(v), vh: curHtml(v) }));
  const flow = M ? `<div class="grid2" style="margin-top:16px"><section class="card"><h2>Pul qayaqtan keldi</h2>${dIn.size ? hbars(dirBars(dIn)) : empty('Kirim joq', '')}</section>
    <section class="card"><h2>Pul qayda ketti</h2>${dOut.size ? hbars(dirBars(dOut)) : empty('Shıǵım joq', '')}</section></div>` : '';
  const exp = `<div style="margin-top:16px">${expCardHtml(T)}</div>`;
  const f = S.cop === 'in' ? ops.filter(o => o.inc) : S.cop === 'out' ? ops.filter(o => o.out) : ops;
  const shown = S.call ? f.slice(0, 1500) : f.slice(0, 60);
  const opCard = M ? `<section class="card" style="margin-top:16px;padding:18px 8px 6px"><h2 style="padding:0 10px">Operaciyalar · ${ops.length}</h2>
    <div class="seg" role="group" aria-label="Operaciyalar" style="margin:0 10px 10px"><button type="button" data-act="cop" data-v="" aria-pressed="${!S.cop}">Barlıǵı</button><button type="button" data-act="cop" data-v="in" aria-pressed="${S.cop === 'in'}">Kirim · ${nIn}</button><button type="button" data-act="cop" data-v="out" aria-pressed="${S.cop === 'out'}">Shıǵım · ${nOut}</button></div>
    ${shown.length ? `<table class="stack"><thead><tr><th>Waqtı</th><th>Túri</th><th>Kassa</th><th class="r">Summa</th></tr></thead><tbody>
      ${shown.map(o => `<tr><td>${o.d ? opTime(o.d) : '—'}${o.no ? `<small>№ ${esc(o.no)}</small>` : ''}</td><td><b>${esc(o.dir || '—')}</b>${o.who || o.note ? `<small>${esc([o.who, o.note].filter(Boolean).join(' · '))}</small>` : ''}</td><td>${esc(o.box || '—')}</td><td class="r num"><b style="color:${o.inc ? 'var(--ok)' : 'var(--redink)'}">${o.inc ? curHtml({ [o.c]: o.inc }, '+') : curHtml({ [o.c]: o.out }, '−')}</b></td></tr>`).join('')}</tbody></table>
      ${f.length > 60 ? `<div class="btnrow" style="margin:10px"><button type="button" class="btn line sm" data-act="call">${S.call ? 'Azıraq kórsetiw' : `Hámmesin kórsetiw (${f.length})`}</button></div>` : ''}` : empty('Operaciya joq', '')}
    ${M.partial ? `<p class="ferr" style="margin:8px 10px;font-size:14px">Operaciyalar kóp — tek dáslepki 4000 operaciya alındı. Qısqaraq dáwir saylań.</p>` : ''}</section>` : '';
  const missP = D.rows.length - T.np;
  const miss = missP && !kbusy ? `<p class="ferr" style="margin:0 0 12px;font-size:14px">Rasxodlar bazı kúnler ushın alınbadı: ${missP} ${D.B.unit === 'd' ? 'kún' : 'ay'}.${KR && KR.q === kq && KR.err ? ' ' + esc(KR.err) : ''}</p>` : '';
  return `${head}${tabs}${per}${busy || kbusy ? `<p class="muted" style="margin:0 0 12px;font-size:14px"><span class="spin sm"></span> iBox-tan alınıp atır…</p>` : ''}${errl}${miss}${kpis}
  ${boxCard}${flow}${exp}${opCard}
  <p class="muted" style="font-size:14px">Kassalardaǵı qaldıq hám kirim-shıǵım iBox-tıń kassa esabatlarınan, rasxodlar — iBox payda-zıyan esabatınan (ayliq, ijara hám t.b.; jetkiziwshige tovar ushın tólem rasxod emes). Kassa 2 minutta, búgingi kirim-shıǵım 5 minutta bir jańalanadı. <span style="white-space:nowrap">Nusqa ${VER}</span></p>`;
};
const kTabs = r => (IB_CAN ? `<nav class="tabs"><a href="#kassa" class="${r === 'kassa' ? 'on' : ''}">iBox: kassa, rasxod</a><a href="#rasxod" class="${r === 'rasxod' ? 'on' : ''}">Usı programma</a></nav>` : '');
const vKassa = () => (IB_CAN ? vIbCash(kTabs('kassa')) : vExp(''));
const vRasxod = () => vExp(kTabs('rasxod'));
/* bas bet ushın: kassalardaǵı házirgi qaldıq */
let cbAt = 0;
const kCashHome = () => {
  if (!IB_CAN) return null;
  if (IB.token && !balFresh() && !(CR && CR.busy) && Date.now() - cbAt > 60e3) { cbAt = Date.now(); ibCashBal().catch(e => { if (e && e.ib === 'auth') ibFail(e, false); else console.warn('iBox kassa', e); }).finally(bump); }
  return balOk() ? IBCash.bal : null;
};
const ibCard = () => {
  let top;
  if (!IB_CAN) top = `<p style="margin:0;color:var(--soft)">Bul jerde (Claude ishinde) iBox-qa jalǵaw islemeydi. iBox qarızların hám kúndelik satıwın kóriw ushın programmanıń <a href="${SITE}#qarizlar" target="_blank" rel="noopener">sayttaǵı nusqasın</a> ashıń.</p>`;
  else if (IB.token) {
    const whs = Array.isArray(IB.whs) ? IB.whs : [];
    const fil = ((IB.filials || []).length > 1 ? `<div class="form" style="margin-top:14px"><label class="fld"><span>Filial</span><select id="ibFil">${IB.filials.map(f => `<option value="${esc(f.id)}"${String(f.id) === String(IB.filial) ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label></div>` : '')
      + (whs.length ? `<p class="muted" style="margin:12px 0 0;font-size:14px">Dúkanlar (iBox skladları): ${whs.map(w => esc(w.name)).join(', ')}.${whs.length > 1 ? ' Hár dúkannıń qarızı «Qarızlar» betinde bólek kórinedi.' : ''}</p>` : '');
    top = `<p style="margin:0 0 4px">Jalǵanǵan: <b>${esc(IB.user || IB.login || '')}</b>${IB.filialName ? ' · ' + esc(IB.filialName) : ''}${IB.own ? ' <span class="tag">«Sklad» kiriwi</span>' : ''}</p>
      <p class="muted" style="margin:0 0 12px;font-size:14px">${IBDebt ? 'Qarızlar jańalandı: ' + agoText(IBDebt.at) : 'Qarızlar ele alınbaǵan'}</p>
      ${IB.err ? `<p class="ferr" style="margin:0 0 12px">${esc(IB.err)}</p>` : ''}
      <div class="btnrow"><button type="button" class="btn red sm" data-act="ibdebts"${S.ibdBusy ? ' disabled' : ''}>${S.ibdBusy ? 'Alınıp atır…' : 'Qarızlardı jańalaw'}</button><button type="button" class="btn line sm" data-act="ibout">Shıǵıw</button></div>${fil}`;
  } else top = `<p style="margin:0 0 12px;color:var(--soft)">iBox-qa kirseńiz, iBox-taǵı qarızlar (kim bizge qarız, biz kimge qarızbız) «Qarızlar» betinde, kúndelik satıw hám rasxodlar «Esabat» betinde, kassalar «Kassa» betinde kórinedi.</p>
      ${IB.err ? `<p class="ferr" style="margin:0 0 12px">${esc(IB.err)}</p>` : ''}
      <div class="btnrow"><button type="button" class="btn red sm" data-act="iblogin">iBox-qa kiriw</button></div>`;
  return `<section class="card"><h2>iBox</h2>${top}<p class="muted" style="font-size:13px;margin:12px 0 0">Programma iBox-tan qarızlardı, kúndelik satıw, kassa hám rasxodlardı tek oqıydı, iBox-qa hesh nárse jazbaydı. Nusqa ${VER}.</p></section>`;
};
/* aldınǵı nusqa iBox-tan sklad tovarların júklegen edi — olar kerek emes: óshiremiz (satıwlar hám chekler saqlanadı) */
const dropIbGoods = async () => {
  if (S.ro) return;
  const ids = [...S.products.values()].filter(p => p.ib).map(p => p.id);
  const st = S.settings, extra = ['ibWh', 'ibWhs', 'ibAt', 'usd'].filter(k => k in st);
  if (!ids.length && !extra.length) return;
  if (S.mode === 'db') {
    await putMany(ids.map(id => () => del('products', id)));
    if (extra.length) { const s2 = { ...S.settings }; extra.forEach(k => delete s2[k]); S.settings = s2; dbWrite(() => DB.doc('config/settings').set(clean(s2))); }
  } else {
    ids.forEach(id => S.products.delete(id));
    extra.forEach(k => delete S.settings[k]);
    local.save(); bump();
  }
  if (ids.length) toast(`iBox-tan júklengen ${ids.length} sklad tovarı alıp taslandı`);
};

/* ================= Sazlawlar ================= */
const vSettings = () => {
  const st = { ...S.settings };
  [['sName', 'name'], ['sPhone', 'phone'], ['sCur', 'cur'], ['sAddr', 'address'], ['sThanks', 'thanks'], ['sPct', 'nasPct'], ['sMon', 'nasMonths']].forEach(([id, k]) => { if (id in S.sf) st[k] = S.sf[id]; });
  const where = S.mode === 'db' ? 'Bulıtta (Claude) saqlanadı — telefon hám kompyuterde birdey kórinedi. Xızmetkerge kirgiziw ushın artefakttı oǵan «Contributor» huqıqı menen bólisiń.'
    : local.works ? 'Usı brauzerde saqlanadı. Basqa telefon yamasa kompyuterde kórinbeydi, sonlıqtan jiyi rezerv nusqa alıp turıń.'
      : 'Diqqat: bul jerde maǵlıwmat saqlanbaydı. Bet jabılsa hámmesi joǵaladı — rezerv nusqa alıń.';
  return `<div class="head"><div><h1>Sazlawlar</h1><p>Dúkan maǵlıwmatları chekte kórinedi.</p></div></div>
  <div class="grid2">
    <form class="card" id="setform" novalidate autocomplete="off"><h2>Dúkan</h2><div class="form">
      <label class="fld full"><span>Dúkan atı</span><input id="sName" value="${esc(st.name)}"></label>
      <label class="fld"><span>Telefon</span><input id="sPhone" value="${esc(st.phone)}"></label>
      <label class="fld"><span>Valyuta</span><input id="sCur" value="${esc(st.cur)}"></label>
      <label class="fld full"><span>Mánzil</span><input id="sAddr" value="${esc(st.address)}"></label>
      <label class="fld full"><span>Chek tómenindegi tekst</span><input id="sThanks" value="${esc(st.thanks)}"></label>
      <label class="fld"><span>Nasiya: aldın tólew, %</span><input id="sPct" inputmode="numeric" value="${esc(st.nasPct)}"></label>
      <label class="fld"><span>Nasiya: neshe ay</span><input id="sMon" inputmode="numeric" value="${esc(st.nasMonths)}"></label>
      <div class="full"><button type="submit" class="btn red"${S.ro ? ' disabled' : ''}>Saqlaw</button></div></div></form>
    <div class="stack16">
      ${ibCard()}
      <section class="card"><h2>Maǵlıwmat</h2><p style="margin:0 0 12px;color:var(--soft)">${where}</p>
        <p style="margin:0 0 14px">${S.products.size} tovar · ${S.sales.size} satıw · ${S.payments.size} tólem · ${S.expenses.size} rasxod · ${S.stockins.size} kirim</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <button type="button" class="btn line sm" data-act="backup">${IC.dl}Rezerv nusqa alıw</button>
          <label class="btn line sm"${S.ro ? ' hidden' : ''}>${IC.up}Rezervten tiklew<input type="file" id="restore" accept=".json,application/json" hidden></label>
          <button type="button" class="btn line sm" data-act="csvprod">${IC.dl}Tovarlar (Excel CSV)</button>
          ${!S.ro ? `<button type="button" class="btn line sm" data-act="import">Katalogtan modeller qosıw</button>` : ''}
        </div></section>
      <section class="card"><h2>Qalay paydalanıw</h2><ol style="margin:0;padding-left:20px;color:var(--soft)">
        <li><b>Tovarlar</b> betinde tovarlardı qosıń, alıw hám satıw baxasın jazıń.</li>
        <li>Tovar kelgende <b>Tovar keldi (kirim)</b> — skladtaǵı sanı ózi kóbeyedi.</li>
        <li><b>Satıw</b>: tovardı basıń, tólew túrin saylań, «Satıwdı juwmaqlaw». Sklad ózi azayadı, chek shıǵadı.</li>
        <li>Nasiyaǵa satılsa «Qarızǵa» saylań — klient <b>Qarızlar</b> betine túsedi, tólegende «Tólem» basıń.</li>
        <li>Ijara, aylıq sıyaqlı shıǵınlardı <b>Rasxod</b> betine jazıń — <b>Esabat</b> taza paydanı kórsetedi.</li></ol></section>
      ${!S.ro ? `<section class="card"><h2>Qáwipli</h2><button type="button" class="btn danger sm" data-act="wipe">${IC.trash}Barlıq maǵlıwmattı óshiriw</button></section>` : ''}
    </div></div>`;
};
const saveSettingsForm = async () => {
  const v = id => String($('#' + id).value || '').trim();
  if (await putSettings({ name: v('sName') || DEF.name, phone: v('sPhone'), cur: v('sCur') || 'swm', address: v('sAddr'), thanks: v('sThanks'), nasPct: Math.min(100, Math.max(0, n0(v('sPct')))), nasMonths: Math.max(1, Math.round(n0(v('sMon'))) || 6) })) { S.sf = {}; toast('Saqlandı'); }
};

/* ================= jol (bet) hám kórsetiw ================= */
const VIEWS = { bas: vHome, satiw: vPos, tovarlar: vProducts, kirimler: vStockins, qarizlar: vDebts, kassa: vKassa, rasxod: vRasxod, esabat: vReport, sazlaw: vSettings };
const NAVOF = { kirimler: 'tovarlar', rasxod: 'kassa', sazlaw: '' };
const TITLES = { bas: 'Bas bet', satiw: 'Satıw', tovarlar: 'Tovarlar', kirimler: 'Kirim tariyxı', qarizlar: 'Qarızlar', kassa: IB_CAN ? 'Kassa' : 'Rasxodlar', rasxod: 'Rasxodlar', esabat: 'Esabat', sazlaw: 'Sazlawlar' };
/* Claude ishinde iBox joq — «Kassa» ornına burınǵıday «Rasxod» */
if (!IB_CAN) { const n = $('#nav a[data-r=kassa] span'); if (n) n.textContent = 'Rasxod'; }
const route = () => { const h = location.hash.slice(1); return VIEWS[h] ? h : 'bas'; };
const app = $('#app');
let rq = 0;
const bump = () => { S.ver++; if (!rq) rq = requestAnimationFrame(() => { rq = 0; render(); }); };
const syncBadge = () => {
  const s = $('#sync');
  s.className = 'sync ' + (S.mode === 'db' ? 'on' : S.mode === 'boot' ? '' : 'off');
  s.innerHTML = `<span>${S.mode === 'boot' ? 'Baylanısıw…' : S.ro ? 'Tek kóriw' : S.mode === 'db' ? 'Bulıtta saqlanadı' : local.works ? 'Usı qurılmada' : 'Saqlanbaydı'}</span>`;
};
const render = () => {
  if (!S.loaded) return;
  const r = route();
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === (r in NAVOF ? NAVOF[r] : r)));
  const ae = document.activeElement;
  const keep = ae && app.contains(ae) && ae.id ? { id: ae.id, s: ae.selectionStart, e: ae.selectionEnd } : null;
  app.innerHTML = VIEWS[r]();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(keep.s, keep.e); } catch (e) { /* date/select */ } } }
  document.title = TITLES[r] + ' — Sawda esap';
  syncBadge();
};
addEventListener('hashchange', () => { closeDlg(); render(); scrollTo(0, 0); app.focus({ preventScroll: true }); });

/* jadwal katakshalarına mobil ushın atı */
new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } }).observe(document.body, { childList: true, subtree: true });

/* ================= háreketler ================= */
const lineOf = k => S.cart.lines.find(l => l.k === k);
const setQty = (k, v) => {
  const l = lineOf(k); if (!l) return;
  l.qty = Math.max(0, Math.round(v * 1000) / 1000);
  const q = document.getElementById('q-' + k); if (q && document.activeElement !== q) q.value = fmtIn(l.qty);
  const t = document.getElementById('t-' + k); if (t) t.textContent = moneyT(n0(l.qty) * n0(l.price));
  if (l.pid) { const d = calc(), st = d.stock.get(l.pid) || 0, w = document.getElementById('w-' + k), over = d.tracked.has(l.pid) && l.qty > st;
    if (over && !w) document.querySelector(`.cl[data-k="${k}"]`)?.insertAdjacentHTML('beforeend', `<div class="warnline" id="w-${k}">Skladta tek ${fmtN(st)} ${esc(l.unit || 'dana')} bar</div>`);
    if (!over && w) w.remove(); }
  updTotals();
};
const ACT = {
  dclose: () => closeDlg(),
  add: b => addToCart(b.dataset.id),
  custom: () => { S.cart.lines.push({ k: uid(), pid: null, name: '', code: '', unit: 'dana', qty: 1, price: 0, buy: 0 }); refreshCart(); const l = S.cart.lines[S.cart.lines.length - 1]; const e = document.getElementById('n-' + l.k); if (e) e.focus(); },
  rm: b => { S.cart.lines = S.cart.lines.filter(l => l.k !== b.dataset.k); refreshCart(); },
  inc: b => { const l = lineOf(b.dataset.k); if (l) setQty(l.k, n0(l.qty) + 1); },
  dec: b => { const l = lineOf(b.dataset.k); if (l) { if (n0(l.qty) <= 1) { S.cart.lines = S.cart.lines.filter(x => x !== l); refreshCart(); } else setQty(l.k, n0(l.qty) - 1); } },
  cclear: async () => { if (await ask('Sebetti tazalaw', 'Sebettegi barlıq tovarlar alıp taslanadı.', 'Tazalaw')) { S.cart = emptyCart(); refreshCart(); } },
  meth: b => { S.cart.method = b.dataset.v; if (b.dataset.v === 'qariz' && !S.cart.due) S.cart.due = addMonths(today(), 1); refreshCart(); },
  nasiya: () => { const t = cartTot(), st = S.settings; S.cart.paid = String(Math.round(t.total * n0(st.nasPct) / 100)); S.cart.due = addMonths(today(), n0(st.nasMonths) || 6); refreshCart(); },
  sell: () => sell(),
  tocart: (b, e) => { e.preventDefault(); $('#cart')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  dtab: b => { S.dtab = b.dataset.v; if (location.hash !== '#qarizlar') location.hash = 'qarizlar'; else render(); },
  dside: b => { S.dside = b.dataset.v; render(); },
  dshop: b => { S.dshop = b.dataset.v; S.dtab = 'ib'; render(); },
  ddate: () => dateDlg(),
  dper: b => { const [a, z] = dperRange(b.dataset.v); setDates(a, z); closeDlg(); render(); },
  dclear: () => { setDates('', ''); closeDlg(); render(); },
  dasof: () => asofDlg(),
  aper: b => { setAsof(asofDay(b.dataset.v)); closeDlg(); render(); },
  dasofclear: () => { setAsof(''); closeDlg(); render(); },
  iblogin: () => ibLoginForm(),
  ibdebts: () => { if (!IB_CAN) return ibHere(); if (!IB.token) return ibLoginForm(); ibDebts(true); if (S.asof) ibDebtsAt(S.asof, true); },
  ibout: () => ibLogout(),
  ibhere: b => ibHere(b.dataset.v || 'qarizlar'),
  rtab: b => { S.rtab = b.dataset.v; if (location.hash !== '#esabat') location.hash = 'esabat'; else render(); },
  kshop: b => { S.kshop = b.dataset.v; S.kall = false; render(); },
  kall: () => { S.kall = !S.kall; render(); },
  kday: b => { S.rp = { k: 'basqa', from: b.dataset.v, to: b.dataset.v }; S.kall = false; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
  cper: b => { S.cp.k = b.dataset.v; S.call = false; render(); },
  cop: b => { S.cop = b.dataset.v; S.call = false; render(); },
  call: () => { S.call = !S.call; render(); },
  cref: () => { if (!IB_CAN) return ibHere('kassa'); if (!IB.token) return ibLoginForm(); const [a, b] = period(S.cp); ibCash(a, b, true); ibDay(a, b, '', false, 2); },
  kref: () => { if (!IB_CAN) return ibHere('esabat'); if (!IB.token) return ibLoginForm(); const [a, b, w] = kCur(); ibDay(a, b, w, true, true); },
  pcat: b => { S.pcat = b.dataset.v; $$('.chips button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#pgrid').innerHTML = posGrid(); },
  rc: b => showReceipt(b.dataset.id),
  rcopy: b => { const s = S.sales.get(b.dataset.id); if (s) copyText(rcText(s)); },
  print: () => { try { window.print(); } catch (e) { toast('Basıp shıǵarıw bul jerde islemeydi'); } },
  ret: async b => {
    const s = S.sales.get(b.dataset.id); if (!s) return;
    closeDlg();
    if (!(await ask('Satıwdı qaytarıw', `Chek № ${esc(s.no)} (${money(s.total)}) qaytarıladı: tovarlar skladqa qaytadı, satıw esabattan shıǵadı${n0(s.pay && s.pay.qariz) ? ', qarızı da óshedi' : ''}.`, 'Qaytarıw'))) return showReceipt(s.id);
    if (await put('sales', { ...s, ret: true, retAt: nowTs() })) { toast('Qaytarıldı'); showReceipt(s.id); }
  },
  pnew: () => productForm(null),
  pedit: b => productForm(b.dataset.id),
  pdel: async b => {
    const p = S.products.get(b.dataset.id); if (!p) return;
    closeDlg();
    if (await ask('Tovardı óshiriw', `«${esc(p.name)}» óshiriledi. Burınǵı satıwlar hám chekler saqlanıp qaladı.`, 'Óshiriw')) { if (await del('products', p.id)) toast('Óshirildi'); }
  },
  kirim: b => kirimForm(b.dataset.id),
  sidel: async b => { const s = S.stockins.get(b.dataset.id); if (s && await ask('Kirimdi óshiriw', `${esc(s.name)}: ${fmtN(s.qty)} — bul kirim óshirilip, skladtan alınadı.`, 'Óshiriw')) del('stockins', s.id); },
  import: () => importCatalog(),
  client: b => clientDlg(b.dataset.id),
  pay: b => payForm(b.dataset.id),
  paydel: async b => { const p = S.payments.get(b.dataset.id); if (!p) return; const key = ckey(p.client || {}); closeDlg(); if (await ask('Tólemdi óshiriw', `${money(p.amount)} (${dHuman(p.at)}) tólemi óshiriledi, qarız qaytadan kóbeyedi.`, 'Óshiriw')) await del('payments', p.id); clientDlg(key); },
  olddebt: () => oldDebtForm(),
  dall: b => { S.dall = b.dataset.v === '1'; render(); },
  edel: async b => { const e = S.expenses.get(b.dataset.id); if (e && await ask('Rasxodtı óshiriw', `${esc(e.cat)}: ${money(e.amount)} óshiriledi.`, 'Óshiriw')) del('expenses', e.id); },
  per: b => { S.rp.k = b.dataset.v; render(); },
  csvsales: () => csvSales(),
  csvprod: () => csvProducts(),
  backup: () => backup(),
  wipe: () => wipe(),
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const f = ACT[b.dataset.act];
  if (f) f(b, e);
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'dform') { if (dlgSubmit) dlgSubmit(new FormData(f)); }
  else if (f.id === 'expform') addExpense();
  else if (f.id === 'setform') saveSettingsForm();
});
const addExpense = async () => {
  const amt = n0(S.ef.amt);
  if (amt <= 0) { toast('Rasxod summasın jazıń'); $('#eAmt')?.focus(); return; }
  const date = S.ef.date || today();
  const rec = { id: uid(), at: date + (date === today() ? nowTs().slice(10) : 'T12:00:00'), cat: S.ef.cat || ECATS[0], amount: amt, note: S.ef.note.trim() };
  S.ef.amt = ''; S.ef.note = ''; S.em = date.slice(0, 7);
  if (await put('expenses', rec)) toast('Rasxod qosıldı');
};
document.addEventListener('input', e => {
  const t = e.target, v = t.value, c = S.cart;
  if (t.dataset.f && t.dataset.k) {
    const l = lineOf(t.dataset.k); if (!l) return;
    if (t.dataset.f === 'name') { l.name = v; saveCart(); return; }
    if (t.dataset.f === 'qty') return setQty(l.k, n0(v));
    if (t.dataset.f === 'price') { l.price = n0(v); setQty(l.k, n0(l.qty)); return; }
  }
  switch (t.id) {
    case 'pq': S.pq = v; $('#pgrid').innerHTML = posGrid(); return;
    case 'cDisc': c.disc = v; return updTotals();
    case 'cPaid': c.paid = v; return updTotals();
    case 'cName': {
      c.cname = v;
      const k = [...calc().clients.values()].find(x => x.name === v);
      if (k && k.phone && !c.cphone) { c.cphone = k.phone; $('#cPhone').value = k.phone; }
      return saveCart();
    }
    case 'cPhone': c.cphone = v; return saveCart();
    case 'cNote': c.note = v; return saveCart();
    case 'tq': S.tq = v; $('#ptb').innerHTML = prodRows(); return;
    case 'dq': S.dq = v; $('#dlist').innerHTML = debtList(); return;
    case 'iq': S.iq = v; $('#ilist').innerHTML = ibDebtRowsHtml(); return;
    case 'eAmt': S.ef.amt = v; return;
    case 'sName': case 'sPhone': case 'sCur': case 'sAddr': case 'sThanks': case 'sPct': case 'sMon': S.sf[t.id] = v; return;
    case 'eNote': S.ef.note = v; return;
  }
});
document.addEventListener('change', e => {
  const t = e.target, v = t.value;
  switch (t.id) {
    case 'cPaidBy': S.cart.paidBy = v; return saveCart();
    case 'cDue': S.cart.due = v; return saveCart();
    case 'tcat': S.tcat = v; $('#ptb').innerHTML = prodRows(); return;
    case 'eDate': S.ef.date = v; return;
    case 'eCat': S.ef.cat = v; return;
    case 'em': S.em = v; return render();
    case 'rf': S.rp.from = v; return render();
    case 'rt': S.rp.to = v; return render();
    case 'cf': S.cp.from = v; return render();
    case 'ct': S.cp.to = v; return render();
    case 'restore': if (t.files && t.files[0]) restore(t.files[0]); t.value = ''; return;
    case 'ibFil': { const f = (IB.filials || []).find(x => String(x.id) === v); if (f) { IB.filial = f.id; IB.filialName = f.name; saveIb(); ibDebts(true); } return; }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'pq') {
    e.preventDefault();
    const first = $('#pgrid .pc');
    if (first) { addToCart(first.dataset.id); S.pq = ''; e.target.value = ''; $('#pgrid').innerHTML = posGrid(); }
  }
});

/* ================= iske túsiriw ================= */
const useLocal = () => {
  S.mode = 'local'; local.load();
  if (!local.works) note('Bul jerde maǵlıwmat saqlanbaydı: bet jabılsa joǵaladı. Sazlawlar betinen rezerv nusqa alıp turıń.');
  S.loaded = true; bump();
  dropIbGoods();
  if (IB_CAN) {
    ibAuto();
    document.addEventListener('visibilitychange', ibAuto);
    setInterval(ibAuto, 60e3);
  }
};
const startDb = d => {
  DB = d; S.mode = 'db';
  const keys = [...KINDS, 'settings'], wait = new Set(keys), fresh = new Set();
  const timer = setTimeout(() => {
    if (fresh.size < keys.length) note('Bult bazası menen baylanıs áste — kórsetilgen maǵlıwmat eski bolıwı múmkin.');
    if (!S.loaded) { S.loaded = true; bump(); }
  }, 10000);
  const got = (k, snap) => {
    wait.delete(k);
    if (snap && !snap.metadata.fromCache) fresh.add(k);
    if (fresh.size === keys.length && !S.cleaned) { S.cleaned = true; clearTimeout(timer); if ($('#note').textContent.startsWith('Bult')) note(''); dropIbGoods(); }
    if (!wait.size) S.loaded = true;
    bump();
  };
  const fail = k => e => {
    if (e && e.code === 'revoked') note('Baza menen baylanıs úzildi. Betti qayta ashıń.');
    else note('Bazadan maǵlıwmat alınbadı. Betti qayta ashıp kóriń.');
    got(k, null);
  };
  KINDS.forEach(k => d.collection(k).onSnapshot(snap => {
    S[k] = new Map(snap.docs.map(x => [x.id, { ...x.data(), id: x.id }]));
    got(k, snap);
  }, fail(k)));
  d.doc('config/settings').onSnapshot(snap => {
    S.settings = { ...DEF, ...(snap.exists ? snap.data() : {}) };
    got('settings', snap);
  }, fail('settings'));
};
const boot = data => {
  if (data && data.cart && Array.isArray(data.cart.lines)) S.cart = data.cart;
  else { try { const c = JSON.parse(localStorage.getItem(CKEY) || 'null'); if (c && Array.isArray(c.lines)) S.cart = { ...emptyCart(), ...c }; } catch (e) { /* */ } }
  if (data && data.ef) S.ef = { ...S.ef, ...data.ef };
  if (data && data.rp) S.rp = { ...S.rp, ...data.rp };
  if (data && data.sf) S.sf = { ...data.sf };
  if (!IN_CLAUDE) return useLocal();
  syncBadge();
  window.claude.use('downloads').then(x => { DL = x; }, () => {});
  window.claude.use('user').then(u => (u && u.can ? u.can('data.write') : null)).then(w => { if (w === false) setRO(); }, () => {});
  window.claude.use('db').then(d => (d ? startDb(d) : useLocal()), useLocal);
};
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ cart: S.cart, ef: S.ef, rp: S.rp, sf: S.sf }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data ? hot.data : {});
}
