/* Neo Doors — Буйыртпалар: буйыртпа, өлшеў, жеткизиў, орнатыў, төлем ҳәм клиентлер.
   Мағлыўмат Claude артефакты ишинде бултта (db), басқа жерде усы браузерде (localStorage) сақланады. */
{
'use strict';

/* ================= жәрдемши функциялар ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n0 = v => { const x = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/[\s\u00a0]/g, '').replace(',', '.')); return isFinite(x) ? x : 0; };
const grp = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const fmtN = v => { const r = Math.round(n0(v)); return (r < 0 ? '−' : '') + grp(String(Math.abs(r))); };
/* валюта: буйыртпа сумда ямаса долларда болады */
const CUR = { UZS: 'сум', USD: '$' }, CURS = ['UZS', 'USD'];
const curOf = o => (o && o.cur === 'USD' ? 'USD' : 'UZS');
const fmtC = (v, cur) => { if (cur !== 'USD') return fmtN(v); const r = Math.round(n0(v) * 100) / 100, [i, d] = Math.abs(r).toFixed(2).split('.'); return (r < 0 ? '−' : '') + grp(i) + (d === '00' ? '' : ',' + d); };
const moneyT = (v, cur) => fmtC(v, cur) + '\u00a0' + CUR[cur === 'USD' ? 'USD' : 'UZS'];
const money = (v, cur) => esc(moneyT(v, cur));
const addCur = (m, cur, v) => { m[cur] = (m[cur] || 0) + n0(v); return m; };
const curList = m => CURS.filter(c => Math.abs(m[c] || 0) > 0.004);
const sumsT = m => { const l = curList(m).map(c => moneyT(m[c], c)); return l.length ? l.join(' · ') : moneyT(0); };
const sumBy = (a, f) => (a || []).reduce((s, x) => s + n0(f(x)), 0);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const digits = s => String(s || '').replace(/\D/g, '');
const clean = o => JSON.parse(JSON.stringify(o));

const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dstr(new Date());
const nowTs = () => { const d = new Date(); return dstr(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
const parseD = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return dstr(d); };
const addMonths = (s, n) => { const d = parseD(s); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return dstr(d); };
const dayDiff = (a, b) => Math.round((parseD(a) - parseD(b)) / 864e5);
const MON = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const WD = ['Жексенби', 'Дүйсенби', 'Сейсенби', 'Сәрсенби', 'Бейсенби', 'Жума', 'Сенби'];
const dHuman = s => { if (!s) return ''; const d = parseD(s); return d.getDate() + '-' + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); };
const dLong = s => WD[parseD(s).getDay()] + ', ' + dHuman(s);
/* «бүгин», «ертең», «3 күн кешикти» */
const rel = s => { const n = dayDiff(s, today()); return n === 0 ? 'Бүгин' : n === 1 ? 'Ертең' : n === -1 ? 'Кеше' : n < 0 ? -n + ' күн кешикти' : dHuman(s); };

/* излеў: латын ҳәм кирилл ҳәриплери бирдей табылады */
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', ң: 'n', о: 'o', ө: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ү: 'u', ў: 'w', ф: 'f', х: 'x', ҳ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'a', і: 'i' };
const norm = s => String(s ?? '').toLowerCase()
  .replace(/[а-яёғқңөүўҳәі]/g, c => CYR[c] ?? c)
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const match = (hay, q) => { const w = norm(q).split(' ').filter(Boolean); if (!w.length) return true; const h = ' ' + norm(hay) + ' '; return w.every(x => h.includes(x)); };
const hash36 = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h.toString(36); };

/* телефон: +998901234567 түринде сақланады, +998 90 123 45 67 түринде көрсетиледи */
const tel = p => { const d = digits(p); if (d.length < 7) return ''; return d.length === 9 ? '+998' + d : '+' + d; };
const telFmt = p => { const t = tel(p); return t ? t.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4') : ''; };

const IC = {
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 4h3.5l1.5 4.5-2 1.5a11 11 0 0 0 6 6l1.5-2 4.5 1.5V19a1.5 1.5 0 0 1-1.5 1.5A15.5 15.5 0 0 1 3.5 5.5 1.5 1.5 0 0 1 5 4z"/></svg>',
  tg: '<svg viewBox="0 0 24 24"><path d="M21 4.5L2.8 11.4c-1 .4-1 1.1.1 1.4l4.6 1.4 1.8 5.4c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8L22.9 5.6c.3-1.3-.5-1.9-1.9-1.1z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s6.5-5.8 6.5-11a6.5 6.5 0 0 0-13 0c0 5.2 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
  dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
  left: '<svg viewBox="0 0 24 24"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
  right: '<svg viewBox="0 0 24 24"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>',
  door: '<svg viewBox="0 0 24 24"><path d="M6 3.5h12v17H6z"/><path d="M15 12.5v1.5"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M5.5 15.5v-9a2 2 0 0 1 2-2h9"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="M20.5 3.5L3.5 10.5l6.5 3 3 6.5z"/><path d="M10 13.5l4.5-4.5"/></svg>',
  print: '<svg viewBox="0 0 24 24"><path d="M7 8V3.5h10V8M7 17H4.5V9.5h15V17H17"/><path d="M7 14h10v6.5H7z"/></svg>',
  money: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6.5" width="17" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
};

const IN_CLAUDE = !!(window.claude && typeof window.claude.use === 'function');
const TH = IN_CLAUDE ? 'img/thumbs/' : '../img/thumbs/';
const KAT = Array.isArray(window.NEO_KATALOG) ? window.NEO_KATALOG : [];
const thumb = n => (n ? `<img class="th" src="${TH}${pad(n)}.jpg" alt="" loading="lazy" width="48" height="72">` : `<span class="th none">${IC.door}</span>`);

/* басқышлар: буйыртпа усы жол менен жүреди */
const ST = [
  { k: 'new', t: 'Жаңа', go: 'Өлшеўге жазыў' },
  { k: 'measure', t: 'Өлшеў', dl: 'Өлшеў күни', who: 'Өлшеўши', go: 'Өлшенди' },
  { k: 'make', t: 'Таярлаў', dl: 'Таяр болатуғын күн', go: 'Есик таяр' },
  { k: 'deliver', t: 'Жеткизиў', dl: 'Жеткизиў күни', who: 'Жеткизиўши', go: 'Жеткизилди' },
  { k: 'install', t: 'Орнатыў', dl: 'Орнатыў күни', who: 'Уста', go: 'Орнатылды' },
  { k: 'done', t: 'Питти' },
];
ST.forEach((s, i) => { s.i = i; });
const STK = Object.fromEntries(ST.map(s => [s.k, s]));
const stName = k => (k === 'cancel' ? 'Бийкар етилди' : (STK[k] || STK.new).t);
const KIND = { measure: 'Өлшеў', make: 'Таяр болады', deliver: 'Жеткизиў', install: 'Орнатыў', call: 'Телефон', pay: 'Төлем' };
const HOW = [['naq', 'Нақ'], ['karta', 'Карта'], ['otk', 'Өткериў']];
const HOWT = Object.fromEntries(HOW);
const SRC = ['Дүкан', 'Сайт', 'Telegram', 'Instagram', 'Таныслар', 'Басқа'];
const SIDE = [['', '—'], ['on', 'Оңға'], ['shep', 'Шепке']];
const SIDE_T = v => (v && (SIDE.find(x => x[0] === v) || [])[1]) || '';
const SIDET = { on: 'оңға ашылады', shep: 'шепке ашылады' };

/* ================= мағлыўмат ================= */
const DEF = { name: 'Neo Doors', phone: '+998 90 897 33 77', address: 'Нөкис қаласы, Ағаш Базар', masters: '', nasPct: 30, nasMonths: 6, startNo: 1, cur: 'UZS', rate: 0, filials: '', hide: '' };
const LKEY = 'neo-buyirtpa-v1';
const S = {
  mode: 'boot', loaded: false, ro: false, ver: 0, settings: { ...DEF }, orders: new Map(),
  q: '', fst: 'open', ffil: '', cq: '', week: 0, who: '', form: null, pq: '', dq: '', dfil: '', dside: 'c', kper: 'd', kfil: '', sq: '', stab: 'prod', slq: '', dkq: '', scat: '', swh: '', sst: 'in', sfil: '', psrc: '', pcat: '', pload: false, perr: '',
};
let DB = null, DL = null;

const local = {
  works: true,
  load() {
    try {
      const raw = localStorage.getItem(LKEY);
      if (raw) {
        const d = JSON.parse(raw);
        (d.orders || []).forEach(r => { if (r && r.id) S.orders.set(r.id, r); });
        S.settings = { ...DEF, ...(d.settings || {}) };
      }
      localStorage.setItem(LKEY + '-t', '1'); localStorage.removeItem(LKEY + '-t');
    } catch (e) { this.works = false; }
  },
  save() {
    if (!this.works) return;
    try { localStorage.setItem(LKEY, JSON.stringify({ v: 1, settings: S.settings, orders: [...S.orders.values()] })); }
    catch (e) { this.works = false; note('Браузер мағлыўматты сақламады (орын жоқ ямаса жасырын режим). «Сазлаў» бетинен резерв нусқа алың.'); }
  },
};

const dbWrite = async fn => {
  try { await fn(); return true; } catch (e) {
    let err = e;
    if (err && err.code === 'unavailable') {
      await sleep(600 + Math.random() * 900);
      try { await fn(); return true; } catch (e2) { err = e2; }
    }
    const c = err && err.code;
    if (c === 'invalid_argument' || c === 'permission_denied') setRO();
    else if (c === 'quota_exceeded') note('База толып қалды: жаңа жазыў сақланбады. «Сазлаў» бетинен резерв нусқа алып, ески буйыртпаларды өшириң.');
    else toast('Сақланбады — интернет байланысын тексериң');
    return false;
  }
};
const putOrder = async o => {
  if (S.ro) { toast('Сизде өзгертиў ҳуқықы жоқ'); return false; }
  o = clean({ ...o, upd: nowTs() });
  S.orders.set(o.id, o); bump();
  if (S.mode === 'db') return dbWrite(() => DB.collection('orders').doc(o.id).set(o));
  local.save(); return true;
};
const delOrder = async id => {
  if (S.ro) { toast('Сизде өзгертиў ҳуқықы жоқ'); return false; }
  S.orders.delete(id); bump();
  if (S.mode === 'db') return dbWrite(() => DB.collection('orders').doc(id).delete());
  local.save(); return true;
};
const putSettings = async s => {
  if (S.ro) { toast('Сизде өзгертиў ҳуқықы жоқ'); return false; }
  S.settings = { ...S.settings, ...s }; bump();
  if (S.mode === 'db') return dbWrite(() => DB.doc('config/settings').set(clean(S.settings)));
  local.save(); return true;
};
/* көп жазыў: бир ўақытта 4 жазыўдан */
const putMany = async jobs => {
  let ok = true;
  const next = async () => { while (jobs.length) { const j = jobs.shift(); if (!(await j())) ok = false; } };
  await Promise.all([next(), next(), next(), next()]);
  return ok;
};
const setRO = () => {
  if (S.ro) return;
  S.ro = true; bump();
  note('Сизде бул программада өзгертиў ҳуқықы жоқ — тек көриў мүмкин. Ийесинен «Contributor» (ямаса Editor) ҳуқықын сораң.');
};
const splitList = v => String(v || '').split(/[,\n;]+/).map(x => x.trim()).filter(Boolean);
const masters = () => splitList(S.settings.masters);
const filials = () => splitList(S.settings.filials);
const rate = () => n0(S.settings.rate);

/* ================= есаплаў ================= */
const itemsTxt = o => (o.items || []).map(i => i.name + (n0(i.qty) > 1 ? ' ×' + n0(i.qty) : '')).join(', ');
const doorCount = o => sumBy(o.items, i => i.qty);
const ckey = o => { const d = digits(tel(o.cphone)); return d.length >= 7 ? d : 'n' + hash36(norm(o.cname)); };

/* төлем кестеси: насияда дәслепки төлем ҳәм айлық төлемлер, толық төлеўде — бир мүддет */
const calc = o => {
  const goods = sumBy(o.items, i => n0(i.qty) * n0(i.price));
  const total = Math.max(0, goods + n0(o.delivery) + n0(o.install) - n0(o.disc));
  const paid = sumBy(o.pays, p => p.sum);
  const bal = total - paid;
  const td = today();
  let rows = [];
  if (o.pay === 'nasiya' && total > 0) {
    const pct = Math.min(100, Math.max(0, n0(o.nas && o.nas.pct))), m = Math.max(1, Math.round(n0(o.nas && o.nas.months)) || 1);
    const start = (o.nas && o.nas.start) || String(o.created || td).slice(0, 10);
    const first = Math.round(total * pct / 100), rest = total - first, per = Math.round(rest / m);
    if (first > 0) rows.push({ t: 'Дәслепки төлем', date: start, sum: first });
    for (let i = 1; i <= m; i++) rows.push({ t: i + '-ай', date: addMonths(start, i), sum: i === m ? rest - per * (m - 1) : per });
  } else if (bal > 0 && o.payDue) rows.push({ t: 'Қалдық', date: o.payDue, sum: total });
  let left = paid, overdue = 0, nextPay = null;
  rows = rows.map(r => {
    const got = Math.min(r.sum, Math.max(0, left)); left -= got;
    const rem = r.sum - got, late = rem > 0 && r.date < td;
    if (late) overdue += rem;
    const x = { ...r, got, rem, late };
    if (rem > 0 && !nextPay) nextPay = x;
    return x;
  });
  const active = o.stage !== 'done' && o.stage !== 'cancel';
  const st = STK[o.stage] || STK.new;
  const sdate = active && st.dl ? (o.dt && o.dt[st.k]) || '' : '';
  return {
    goods, total, paid, bal, rows, overdue, nextPay, active, st,
    sdate, stime: (sdate && o.tm && o.tm[st.k]) || '', swho: (o.who && o.who[st.k]) || '',
    late: !!sdate && sdate < td, nodate: active && !!st.dl && !sdate,
  };
};

let D = null, Dver = -1;
const derive = () => {
  const td = today();
  if (D && Dver === S.ver && D.day === td) return D;
  const list = [...S.orders.values()].map(o => ({ o, c: calc(o) }));
  list.sort((a, b) => String(b.o.created || '').localeCompare(String(a.o.created || '')));
  const events = [], clients = new Map(), counts = { open: 0, debt: 0, done: 0, cancel: 0, all: list.length };
  ST.forEach(s => { counts[s.k] = counts[s.k] || 0; });
  const debt = {}, monthIn = {}, fils = new Set(filials());
  let demo = 0;
  const ym = td.slice(0, 7);
  for (const x of list) {
    const { o, c } = x;
    if (o.demo) demo++;
    counts[o.stage === 'cancel' ? 'cancel' : c.st.k]++;
    if (c.active) counts.open++;
    const cu = curOf(o);
    if (o.filial) fils.add(o.filial);
    /* түскен ақша: қайсы валютада берилсе, сол валютада есапланады */
    for (const p of o.pays || []) if (String(p.date).slice(0, 7) === ym) { if (p.orig) addCur(monthIn, p.orig.cur === 'USD' ? 'USD' : 'UZS', p.orig.sum); else addCur(monthIn, cu, p.sum); }
    if (o.stage !== 'cancel') {
      const k = ckey(o);
      let cl = clients.get(k);
      if (!cl) clients.set(k, cl = { key: k, name: '', phone: '', addr: '', orders: [], total: {}, bal: {}, owes: false, last: '' });
      if (!cl.name && o.cname) cl.name = o.cname;
      if (!cl.phone && o.cphone) cl.phone = o.cphone;
      if (!cl.addr && o.caddr) cl.addr = o.caddr;
      cl.orders.push(x); addCur(cl.total, cu, c.total); if (c.bal > 0) { addCur(cl.bal, cu, c.bal); cl.owes = true; }
      if (String(o.created || '') > cl.last) cl.last = String(o.created || '');
      if (c.bal > 0) { counts.debt++; addCur(debt, cu, c.bal); }
    }
    if (o.stage === 'cancel') continue;
    /* усы басқыштың ҳәм алдағы басқышлардың күнлери */
    if (c.active) ST.forEach(s => {
      const d = s.dl && o.dt && o.dt[s.k];
      if (d && s.i >= c.st.i) events.push({ kind: s.k, date: d, time: (o.tm && o.tm[s.k]) || '', who: (o.who && o.who[s.k]) || '', x, future: s.i > c.st.i });
    });
    if (o.call && o.call.date) events.push({ kind: 'call', date: o.call.date, time: '', who: '', note: o.call.note || '', x });
    if (c.nextPay && c.bal > 0) events.push({ kind: 'pay', date: c.nextPay.date, time: '', who: '', sum: c.overdue || c.nextPay.rem, x });
  }
  events.sort((a, b) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99')));
  const late = events.filter(e => e.date < td && !e.future);
  const now = events.filter(e => e.date === td);
  D = { day: td, list, events, clients, counts, debt, monthIn, demo, late, now, tasks: late.length + now.length, fils: [...fils] };
  Dver = S.ver;
  return D;
};
const lastPrice = (n, cur) => { if (!n) return ''; for (const { o } of derive().list) if (curOf(o) === cur) for (const i of o.items || []) if (i.n === n && n0(i.price) > 0) return n0(i.price); return ''; };
const nextNo = () => Math.max(n0(S.settings.startNo) - 1, 0, ...[...S.orders.values()].map(o => n0(o.no))) + 1;

/* ================= көринис бөлеклери ================= */
const pill = o => `<span class="pill st-${esc(o.stage === 'cancel' ? 'cancel' : (STK[o.stage] || STK.new).k)}">${esc(stName(o.stage))}</span>`;
const whenTxt = c => (c.sdate ? rel(c.sdate) + (c.stime ? ', ' + c.stime : '') : '');
const empty = (t, sub, extra = '') => `<div class="empty"><b>${esc(t)}</b>${sub ? `<p>${esc(sub)}</p>` : ''}${extra}</div>`;

const orderCard = ({ o, c }) => `<a class="ocard${c.late ? ' late' : ''}" href="#b-${esc(o.id)}">
  <span class="oc-top"><b class="num">№ ${esc(o.no)}</b>${pill(o)}${c.sdate ? `<span class="when${c.late ? ' bad' : ''}">${esc(whenTxt(c))}</span>` : c.nodate ? '<span class="when warn">Күни белгиленбеген</span>' : ''}${o.demo ? '<span class="demo">үлги</span>' : ''}</span>
  ${o.filial || o.ibx ? `<span class="oc-tags">${o.filial ? `<span class="oc-fil">${esc(o.filial)}</span>` : ''}${o.ibx ? '<span class="oc-fil ok">iBox</span>' : ''}</span>` : ''}
  <span class="oc-name">${esc(o.cname || 'Аты жазылмаған')}${o.cphone ? ` <small class="num">${esc(telFmt(o.cphone))}</small>` : ''}</span>
  <span class="oc-items">${esc(itemsTxt(o) || 'Есик еле таңланбаған')}</span>
  <span class="oc-money"><span class="num">${money(c.total, curOf(o))}</span>${c.bal > 0 && c.total > 0 ? `<b class="debt num${c.overdue ? ' bad' : ''}">Қалдық ${money(c.bal, curOf(o))}</b>` : c.total > 0 ? '<b class="paid">Төленген</b>' : ''}</span>
</a>`;

const evRow = e => {
  const { o, c } = e.x, td = today(), late = e.date < td && !e.future;
  const sub = e.kind === 'pay' ? (late ? 'Кешиккен төлем: ' : 'Төлем: ') + moneyT(e.sum, curOf(o))
    : e.kind === 'call' ? (e.note || 'Клиентке телефон қылыў')
    : [o.caddr, itemsTxt(o)].filter(Boolean).join(' · ');
  const act = S.ro ? '' : e.kind === 'pay' ? `<button type="button" class="ib ok" data-act="pay" data-id="${esc(o.id)}" title="Төлем қабыллаў" aria-label="Төлем қабыллаў">${IC.money}</button>`
    : e.kind === 'call' ? `<button type="button" class="ib ok" data-act="calldone" data-id="${esc(o.id)}" title="Телефон қылынды" aria-label="Телефон қылынды">${IC.ok}</button>`
    : !e.future ? `<button type="button" class="ib ok" data-act="go" data-id="${esc(o.id)}" title="${esc(STK[e.kind].go)}" aria-label="${esc(STK[e.kind].go)}">${IC.ok}</button>` : '';
  return `<div class="ev k-${e.kind}${late ? ' late' : ''}">
    <span class="ev-t num${e.time ? '' : ' no'}">${e.time ? esc(e.time) : '<i>—</i>'}</span>
    <a class="ev-main" href="#b-${esc(o.id)}">
      <span class="ev-h"><span class="tag k-${e.kind}">${esc(KIND[e.kind])}</span><b>${esc(o.cname || '№ ' + o.no)}</b>${e.who ? `<span class="who">${esc(e.who)}</span>` : ''}${late ? `<span class="bad">${esc(rel(e.date))}</span>` : ''}</span>
      <small>${esc(sub)}</small>
    </a>
    ${o.cphone ? `<a class="ib" href="tel:${esc(tel(o.cphone))}" title="${esc(telFmt(o.cphone))}" aria-label="Телефон қылыў: ${esc(telFmt(o.cphone))}">${IC.phone}</a>` : ''}
    ${act}
  </div>`;
};
/* тайлдағы сумма: сум ҳәм доллар бөлек қатарда */
const tileSum = m => (curList(m).length ? curList(m) : ['UZS']).map(c => `<b class="num">${fmtC(m[c] || 0, c)} <em>${CUR[c]}</em></b>`).join('');
const evList = (list, none) => (list.length ? `<div class="evs">${list.map(evRow).join('')}</div>` : none ? `<p class="none">${esc(none)}</p>` : '');
const demoBar = d => (d.demo && !S.ro ? `<div class="demobar"><span><b>Булар үлги буйыртпалар.</b> Программа қалай ислейтуғынын көрип шығың, кейин өширип таслаң.</span><button type="button" class="btn line sm" data-act="demodel">Үлгилерди өшириў</button></div>` : '');

/* ================= Бүгин ================= */
/* iBox-тағы бүгинги күн: сатыў, пайда, кассаға кирген ақша ҳәм қарыз — бир қатарда */
let TD = null, tdBusy = false;
const tdKey = () => IB.host + '|' + IB.fil + '|' + whCur(IB.fil) + '|' + today();
const tdLoad = async () => {
  if (!ibOn() || tdBusy) return;
  const fil = IB.fil, o = { host: IB.host, token: IB.token, filial: fil }, per = IBX.range('d');
  tdBusy = true;
  const part = async f => { try { return await f(); } catch (e) { if (e.ib === 'auth') throw e; return null; } };
  try {
    await whEnsure(o, fil);
    const key = tdKey(), wh = whObj(fil);
    const [prof, cash] = await Promise.all([part(() => IBX.profit(o, per, wh && wh.id)), part(() => IBX.cashbox(o, per, IB.base || 'UZS'))]);
    TD = { key, at: Date.now(), prof, cash, wh: wh ? wh.name : '', kb: fil + '|' + (wh ? wh.id : '') };
  } catch (e) { tdBusy = false; TD = { key: tdKey(), at: Date.now(), fail: 1 }; if (e.ib === 'auth') return ibFail(e); return; }
  tdBusy = false; if (route().r === 'bugin') { mounted = ''; refresh(); }
};
const ibToday = () => {
  if (!IB_CAN || !IB.token) return '';
  const ok = TD && TD.key === tdKey();
  if (!tdBusy && (!ok || Date.now() - TD.at > K_TTL)) setTimeout(tdLoad, 0);
  if (!ok) return '<section class="sec"><h2>iBox бүгин</h2><p class="none"><span class="spin"></span> iBox-тан алынып атыр…</p></section>';
  if (TD.fail || (!TD.prof && !TD.cash)) return '';
  const cu = bcur(), p = TD.prof, c = TD.cash ? kPick(TD.cash, TD.kb, TD.wh) : null;
  const one = v => `<b class="num">${esc((v < 0 ? '−' : '') + fmtC(Math.abs(v), cu))} <em>${CUR[cu]}</em></b>`;
  const debt = debtOk() && !IBD.fb ? debtSum(IBD.list) : null;
  return `<section class="sec"><h2>iBox бүгин${TD.wh ? ' · «' + esc(TD.wh) + '»' : ''}</h2><div class="tiles">
    <a class="tile hot" href="#satiw"><span>Бүгинги сатыў</span>${p ? one(p.rev) : '<b>—</b>'}<small>${p ? p.n + ' түрли товар' : 'iBox бермеди'}</small></a>
    <a class="tile good" href="#payda"><span>Бүгинги пайда</span>${p ? one(p.profit) : '<b>—</b>'}<small>${p && p.rev ? 'сатыўдың ' + Math.round(p.profit / p.rev * 100) + '%' : 'сатыўдан'}</small></a>
    <a class="tile" href="#kassa"><span>Кассада бар</span>${c && c.hasBal ? tileSum(mapSum(c.boxes, b => b.bal)) : '<b>—</b>'}<small>${c && c.hasMov ? 'бүгин кирди ' + esc(sumsT(mapSum(c.boxes, b => b.inc))) : 'ҳәзир'}</small></a>
    <a class="tile" href="#qarizlar"><span>Бизге қарыз</span>${debt ? tileSum(debt) : '<b>→</b>'}<small>${debt ? IBD.list.length + ' клиент' : 'көриў ушын басың'}</small></a>
  </div><p class="hint">Жаңаланды ${esc(agoT(TD.at))} · <button type="button" class="lnk" data-act="tdreload">жаңалаў</button></p></section>`;
};
const ibHub = () => (IB_CAN ? '<div class="row hubrow"><a class="btn line" href="#ibox">iBox-тың ҳәмме бөлими →</a></div>' : '');
const vToday = () => {
  const d = derive(), td = d.day, tm = addDays(td, 1);
  if (!d.list.length) return `<div class="head"><div><h1>Бүгин</h1><p>${esc(dLong(td))}</p></div></div>` + ibToday() + ibHub() + empty('Еле буйыртпа жоқ', 'Биринши буйыртпаны қосың: клиент, есиклер ҳәм өлшеў күни. Қалғанын программа еслетип турады.',
    S.ro ? '' : `<div class="row"><a class="btn red" href="#jana">${IC.plus}Жаңа буйыртпа</a><button type="button" class="btn line" data-act="demo">Үлги буйыртпаларды көриў</button></div>`);
  const tom = d.events.filter(e => e.date === tm);
  const fresh = d.list.filter(x => x.o.stage === 'new');
  const nodate = d.list.filter(x => x.c.nodate);
  return `<div class="head"><div><h1>Бүгин</h1><p>${esc(dLong(td))}</p></div></div>
  ${demoBar(d)}
  ${ibToday()}${ibHub()}
  <div class="tiles">
    <a class="tile${d.tasks ? ' hot' : ''}" href="#keste"><span>Бүгинги ислер</span><b class="num">${d.tasks}</b><small>${d.late.length ? esc(d.late.length + ' кешиккен') : 'кешиккени жоқ'}</small></a>
    <a class="tile" href="#buyirtpalar" data-act="fst" data-v="open"><span>Ашық буйыртпалар</span><b class="num">${d.counts.open}</b><small>${esc(d.counts.new + ' жаңа')}</small></a>
    <a class="tile" href="#buyirtpalar" data-act="fst" data-v="debt"><span>Алынатуғын қалдық</span>${tileSum(d.debt)}<small>${esc(d.counts.debt + ' буйыртпа')}</small></a>
    <div class="tile"><span>Усы айда түскен</span>${tileSum(d.monthIn)}<small>${esc(MON[parseD(td).getMonth()])}</small></div>
  </div>
  ${d.late.length ? `<section class="sec bad"><h2>Кешиккен <i>${d.late.length}</i></h2>${evList(d.late)}</section>` : ''}
  <section class="sec"><h2>Бүгин <i>${d.now.length}</i></h2>${evList(d.now, 'Бүгинге белгиленген ис жоқ.')}</section>
  ${fresh.length ? `<section class="sec"><h2>Жаңа буйыртпалар <i>${fresh.length}</i></h2><p class="hint">Клиент пенен сөйлесип, өлшеў күнин белгилең.</p><div class="ocards">${fresh.map(orderCard).join('')}</div></section>` : ''}
  ${nodate.length ? `<section class="sec"><h2>Күни белгиленбеген <i>${nodate.length}</i></h2><div class="ocards">${nodate.map(orderCard).join('')}</div></section>` : ''}
  <section class="sec"><h2>Ертең <i>${tom.length}</i></h2>${evList(tom, 'Ертеңге белгиленген ис жоқ.')}</section>`;
};

/* ================= Буйыртпалар ================= */
const FST = [['open', 'Ашық'], ...ST.slice(0, 5).map(s => [s.k, s.t]), ['debt', 'Қарызы бар'], ['done', 'Питти'], ['cancel', 'Бийкар'], ['all', 'Ҳәммеси']];
const lOrders = () => {
  const d = derive(), f = S.fst;
  const list = d.list.filter(({ o, c }) => (f === 'all' ? true : f === 'open' ? c.active : f === 'debt' ? c.bal > 0 && o.stage !== 'cancel' : o.stage === f)
    && (!S.ffil || o.filial === S.ffil) && match([o.no, o.cname, o.cphone, digits(o.cphone), o.caddr, itemsTxt(o), o.note, o.filial].join(' '), S.q));
  if (!list.length) return empty(d.list.length ? 'Табылмады' : 'Еле буйыртпа жоқ', d.list.length ? 'Излеў сөзин ямаса сүзгини өзгертиң.' : 'Жоқарыдағы «Жаңа буйыртпа» түймесин басың.');
  return `<div class="ocards">${list.map(orderCard).join('')}</div>`;
};
const vOrders = () => {
  const d = derive();
  if (S.ffil && !d.fils.includes(S.ffil)) S.ffil = '';
  return `<div class="head"><div><h1>Буйыртпалар</h1><p>${d.counts.all} буйыртпа, соннан ${d.counts.open} ашық</p></div>${S.ro ? '' : `<div class="acts"><a class="btn red" href="#jana">${IC.plus}Жаңа буйыртпа</a></div>`}</div>
  ${demoBar(d)}
  <div class="vhead">
    <label class="search">${IC.search}<input type="search" id="q" data-q="q" value="${esc(S.q)}" placeholder="Аты, телефон, № ямаса есик" autocomplete="off" aria-label="Буйыртпа излеў"></label>
    <div class="chips" role="group" aria-label="Сүзги">${FST.map(([k, t]) => `<button type="button" class="chip${S.fst === k ? ' on' : ''}" data-act="fst" data-v="${k}" aria-pressed="${S.fst === k}">${esc(t)}${d.counts[k] ? ` <i>${d.counts[k]}</i>` : ''}</button>`).join('')}</div>
    ${d.fils.length > 1 ? `<div class="chips" role="group" aria-label="Филиал бойынша">${['', ...d.fils].map(x => `<button type="button" class="chip${S.ffil === x ? ' on' : ''}" data-act="ffil" data-v="${esc(x)}" aria-pressed="${S.ffil === x}">${esc(x || 'Барлық филиаллар')}</button>`).join('')}</div>` : ''}
  </div>
  <div id="vlist">${lOrders()}</div>`;
};

/* ================= Кесте (ҳәпте) ================= */
const vWeek = () => {
  const d = derive(), start = addDays(d.day, S.week * 7), end = addDays(start, 6);
  const whos = [...new Set(d.events.map(e => e.who).filter(Boolean))].sort();
  if (S.who && !whos.includes(S.who)) S.who = '';
  const evs = d.events.filter(e => e.date >= start && e.date <= end && (!S.who || e.who === S.who));
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return `<div class="head"><div><h1>Кесте</h1><p>${esc(dHuman(start))} — ${esc(dHuman(end))}</p></div>
    <div class="acts"><button type="button" class="btn line sm" data-act="week" data-v="-1" aria-label="Алдыңғы ҳәпте">${IC.left}</button>
    <button type="button" class="btn line sm" data-act="week" data-v="0"${S.week ? '' : ' disabled'}>Бүгин</button>
    <button type="button" class="btn line sm" data-act="week" data-v="1" aria-label="Кейинги ҳәпте">${IC.right}</button></div></div>
  ${whos.length ? `<div class="chips" role="group" aria-label="Уста бойынша">${['', ...whos].map(w => `<button type="button" class="chip${S.who === w ? ' on' : ''}" data-act="who" data-v="${esc(w)}" aria-pressed="${S.who === w}">${esc(w || 'Ҳәмме')}</button>`).join('')}</div>` : ''}
  ${!S.week && d.late.length ? `<section class="sec bad"><h2>Кешиккен <i>${d.late.length}</i></h2>${evList(d.late.filter(e => !S.who || e.who === S.who))}</section>` : ''}
  <div class="days">${days.map(day => {
    const l = evs.filter(e => e.date === day);
    return `<section class="day${day === d.day ? ' today' : ''}${l.length ? '' : ' free'}"><h2><b>${esc(WD[parseD(day).getDay()])}</b><span>${esc(dHuman(day))}</span>${day === d.day ? '<em>бүгин</em>' : ''}${l.length ? `<i>${l.length}</i>` : ''}</h2>${evList(l, 'Ис жоқ')}</section>`;
  }).join('')}</div>`;
};

/* ================= Клиентлер ================= */
const lClients = () => {
  const d = derive();
  const list = [...d.clients.values()].filter(c => match([c.name, c.phone, digits(c.phone), c.addr].join(' '), S.cq)).sort((a, b) => b.last.localeCompare(a.last));
  if (!list.length) return empty(d.clients.size ? 'Табылмады' : 'Еле клиент жоқ', d.clients.size ? 'Излеў сөзин өзгертиң.' : 'Клиентлер буйыртпалардан өзи жыйналады.');
  return `<div class="clist">${list.map(c => `<a class="crow" href="#k-${esc(c.key)}">
    <span class="av" aria-hidden="true">${esc((c.name || '?').trim().charAt(0).toUpperCase())}</span>
    <span class="cr-main"><b>${esc(c.name || 'Аты жазылмаған')}</b><small class="num">${esc(telFmt(c.phone) || 'телефон жоқ')}</small></span>
    <span class="cr-n"><b class="num">${c.orders.length}</b><small>буйыртпа</small></span>
    <span class="cr-sum"><b class="num">${esc(sumsT(c.total))}</b>${c.owes ? `<small class="bad num">қарыз ${esc(sumsT(c.bal))}</small>` : '<small>қарызы жоқ</small>'}</span>
  </a>`).join('')}</div>`;
};
const vClients = () => {
  const d = derive();
  return `<div class="head"><div><h1>Клиентлер</h1><p>${d.clients.size} клиент${d.counts.debt ? ', улыўма қарыз ' + esc(sumsT(d.debt)) : ''}</p></div></div>
  <div class="vhead"><label class="search">${IC.search}<input type="search" id="cq" data-q="cq" value="${esc(S.cq)}" placeholder="Аты ямаса телефон" autocomplete="off" aria-label="Клиент излеў"></label></div>
  <div id="vlist">${lClients()}</div>`;
};
const contactBtns = (phone, addr) => `${phone ? `<a class="btn line sm" href="tel:${esc(tel(phone))}">${IC.phone}<span class="num">${esc(telFmt(phone))}</span></a>
    <a class="btn line sm" href="https://t.me/${esc(tel(phone))}" target="_blank" rel="noopener">${IC.tg}Telegram</a>` : ''}
  ${addr ? `<a class="btn line sm" href="https://yandex.uz/maps/?text=${encodeURIComponent(addr)}" target="_blank" rel="noopener">${IC.pin}Картада</a>` : ''}`;
const vClient = R => {
  const c = derive().clients.get(R.key);
  if (!c) return empty('Клиент табылмады', '', '<div class="row"><a class="btn line" href="#klientler">Клиентлер дизими</a></div>');
  return `<a class="back" href="#klientler">${IC.left}Клиентлер</a>
  <div class="head"><div><h1>${esc(c.name || 'Аты жазылмаған')}</h1>${c.addr ? `<p>${esc(c.addr)}</p>` : ''}</div>${S.ro ? '' : `<div class="acts"><button type="button" class="btn red" data-act="newfor" data-key="${esc(c.key)}">${IC.plus}Жаңа буйыртпа</button></div>`}</div>
  <div class="row">${contactBtns(c.phone, c.addr)}</div>
  <div class="tiles three">
    <div class="tile"><span>Буйыртпалар</span><b class="num">${c.orders.length}</b></div>
    <div class="tile"><span>Жәми сатып алған</span>${tileSum(c.total)}</div>
    <div class="tile${c.owes ? ' hot' : ''}"><span>Қарызы</span>${tileSum(c.bal)}</div>
  </div>
  <section class="sec"><h2>Буйыртпалары</h2><div class="ocards">${c.orders.map(orderCard).join('')}</div></section>`;
};

/* ================= бир буйыртпа ================= */
const vOrder = R => {
  const o = S.orders.get(R.id);
  if (!o) return empty('Буйыртпа табылмады', 'Ол өширилген болыўы мүмкин.', '<div class="row"><a class="btn line" href="#buyirtpalar">Буйыртпалар дизими</a></div>');
  const c = calc(o), ro = S.ro, cancel = o.stage === 'cancel', id = esc(o.id);
  const nxt = c.active ? ST[c.st.i + 1] : null;
  const step = s => {
    const d = o.dt && o.dt[s.k], t = o.tm && o.tm[s.k], w = o.who && o.who[s.k];
    const cls = cancel ? '' : s.i < c.st.i ? ' was' : s.i === c.st.i ? ' now' : '';
    return `<li class="${cls.trim()}"><button type="button" data-act="stage" data-id="${id}" data-v="${s.k}"${ro || cancel ? ' disabled' : ''}>
      <i>${s.i < c.st.i && !cancel ? IC.ok : s.i + 1}</i><b>${esc(s.t)}</b><small>${d ? esc(dHuman(d) + (t ? ', ' + t : '')) : s.k === 'done' && o.doneAt ? esc(dHuman(o.doneAt)) : s.dl ? '—' : ''}${w ? '<br>' + esc(w) : ''}</small></button></li>`;
  };
  const items = (o.items || []).map(i => `<li>${thumb(i.n)}<span class="it-main"><b>${esc(i.name)}</b><small>${esc([n0(i.w) && n0(i.h) ? n0(i.w) + '×' + n0(i.h) + ' мм' : 'өлшеми еле жоқ', SIDET[i.side], i.note].filter(Boolean).join(' · '))}</small></span>
    <span class="it-sum"><b class="num">${money(n0(i.qty) * n0(i.price), curOf(o))}</b><small class="num">${n0(i.qty)} дана × ${fmtC(i.price, curOf(o))}</small></span></li>`).join('');
  const pays = (o.pays || []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return `<a class="back" href="#buyirtpalar">${IC.left}Буйыртпалар</a>
  <div class="head ohead"><div><h1><span class="num">№ ${esc(o.no)}</span> ${pill(o)}${o.demo ? '<span class="demo">үлги</span>' : ''}</h1><p>${esc(dHuman(String(o.created || '').slice(0, 10)))} күни қабыл етилген${o.src ? ' · ' + esc(o.src) : ''}${o.filial ? ' · филиал: ' + esc(o.filial) : ''}</p></div>
    ${ro ? '' : `<div class="acts"><a class="btn line sm" href="#ozgert-${id}">${IC.edit}Өзгертиў</a></div>`}</div>

  <section class="card client"><div><h2>${esc(o.cname || 'Аты жазылмаған')}</h2>${o.caddr ? `<p>${IC.pin}${esc(o.caddr)}</p>` : ''}</div>
    <div class="row">${contactBtns(o.cphone, o.caddr)}${o.cphone || o.cname ? `<a class="btn line sm" href="#k-${esc(ckey(o))}">Клиент бети</a>` : ''}</div></section>

  <section class="card"><ol class="steps">${ST.map(step).join('')}</ol>
    ${cancel ? `<div class="row"><span class="bad">Буйыртпа бийкар етилген.</span>${ro ? '' : `<button type="button" class="btn line sm" data-act="restore" data-id="${id}">Қайта ашыў</button>`}</div>`
    : nxt && !ro ? `<div class="row"><button type="button" class="btn red" data-act="go" data-id="${id}">${IC.ok}${esc(c.st.go)}${nxt.k === 'done' ? ' — буйыртпаны жабыў' : ''}</button>
        ${c.st.dl ? `<button type="button" class="btn line" data-act="stage" data-id="${id}" data-v="${c.st.k}">${IC.cal}${c.sdate ? 'Күнин өзгертиў' : 'Күнин белгилеў'}</button>` : ''}</div>
        ${c.late ? `<p class="bad">${esc(c.st.dl)} өтип кетти: ${esc(rel(c.sdate))}.</p>` : c.nodate ? `<p class="warn">${esc(c.st.dl)} еле белгиленбеген.</p>` : ''}` : ''}
  </section>

  <section class="card"><h2>Есиклер <i>${doorCount(o)}</i></h2>
    ${items ? `<ul class="items">${items}</ul>` : '<p class="none">Есик еле таңланбаған.</p>'}
    <dl class="sums">
      ${n0(o.delivery) || n0(o.install) || n0(o.disc) ? `<div><dt>Есиклер</dt><dd class="num">${money(c.goods, curOf(o))}</dd></div>` : ''}
      ${n0(o.delivery) ? `<div><dt>Жеткизип бериў</dt><dd class="num">${money(o.delivery, curOf(o))}</dd></div>` : ''}
      ${n0(o.install) ? `<div><dt>Орнатыў</dt><dd class="num">${money(o.install, curOf(o))}</dd></div>` : ''}
      ${n0(o.disc) ? `<div><dt>Шегирме</dt><dd class="num">−${money(o.disc, curOf(o))}</dd></div>` : ''}
      <div class="tot"><dt>Жәми</dt><dd class="num">${money(c.total, curOf(o))}</dd></div>
      <div><dt>Төленди</dt><dd class="num">${money(c.paid, curOf(o))}</dd></div>
      <div class="${c.bal > 0 ? 'bal' : 'okk'}"><dt>${c.bal < 0 ? 'Артық төленген' : 'Қалдық'}</dt><dd class="num">${money(Math.abs(c.bal), curOf(o))}</dd></div>
    </dl>
  </section>

  <section class="card"><div class="chead"><h2>Төлемлер${o.pay === 'nasiya' ? ' <span class="pill nas">Насия</span>' : ''}</h2>${ro || cancel ? '' : `<button type="button" class="btn red sm" data-act="pay" data-id="${id}">${IC.plus}Төлем қабыллаў</button>`}</div>
    ${pays.length ? `<ul class="pays">${pays.map(p => `<li><span>${esc(dHuman(p.date))}<small>${esc(HOWT[p.how] || '')}${p.orig ? ' · ' + esc(moneyT(p.orig.sum, p.orig.cur) + ', курс ' + fmtN(p.orig.rate)) : ''}${p.note ? ' · ' + esc(p.note) : ''}</small></span><b class="num">${money(p.sum, curOf(o))}</b>${ro ? '' : `<button type="button" class="ib sm" data-act="paydel" data-id="${id}" data-v="${esc(p.id)}" title="Төлемди өшириў" aria-label="Төлемди өшириў">${IC.trash}</button>`}</li>`).join('')}</ul>` : '<p class="none">Еле төлем жоқ.</p>'}
    ${c.rows.length ? `<h3>${o.pay === 'nasiya' ? 'Насия кестеси' : 'Төлеў мүддети'}</h3><div class="scroll"><table class="plan"><tbody>${c.rows.map(r => `<tr class="${r.rem <= 0 ? 'done' : r.late ? 'late' : ''}"><td>${esc(r.t)}</td><td>${esc(dHuman(r.date))}</td><td class="num">${money(r.sum, curOf(o))}</td><td>${r.rem <= 0 ? 'төленди' : r.late ? 'кешикти: ' + money(r.rem, curOf(o)) : r.got > 0 ? 'қалды: ' + money(r.rem, curOf(o)) : 'күтилмекте'}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${c.overdue > 0 ? `<p class="bad">Кешиккен төлем: <b class="num">${money(c.overdue, curOf(o))}</b></p>` : ''}
  </section>

  <section class="card"><div class="chead"><h2>Еслетпе</h2>${ro ? '' : `<button type="button" class="btn line sm" data-act="call" data-id="${id}">${IC.bell}${o.call && o.call.date ? 'Өзгертиў' : 'Еслетпе қойыў'}</button>`}</div>
    ${o.call && o.call.date ? `<p class="${o.call.date < today() ? 'bad' : ''}"><b>${esc(rel(o.call.date))}</b> (${esc(dHuman(o.call.date))}): ${esc(o.call.note || 'клиентке телефон қылыў')}</p>` : '<p class="none">Клиентке қашан телефон қылыў кереклигин белгилең — сол күни «Бүгин» бетинде шығады.</p>'}
    ${o.note ? `<h3>Ескертиў</h3><p class="pre">${esc(o.note)}</p>` : ''}
  </section>

  <section class="card"><h2>Жибериў</h2>
    ${ibxLine(o)}
    <div class="row"><button type="button" class="btn line" data-act="tomaster" data-id="${id}">${IC.send}Устаға ўазыйпа</button>
    <button type="button" class="btn line" data-act="toclient" data-id="${id}">${IC.send}Клиентке хабар</button>
    ${IN_CLAUDE ? '' : `<button type="button" class="btn line" data-act="print">${IC.print}Басып шығарыў</button>`}</div>
  </section>

  ${(o.log || []).length ? `<details class="card log"><summary>Тарийх <i>${o.log.length}</i></summary><ul>${o.log.slice().reverse().map(l => `<li><small class="num">${esc(dHuman(String(l.t).slice(0, 10)))}, ${esc(String(l.t).slice(11, 16))}</small>${esc(l.s)}</li>`).join('')}</ul></details>` : ''}

  ${ro ? '' : `<div class="row danger">${cancel ? '' : `<button type="button" class="btn ghost sm" data-act="cancel" data-id="${id}">Буйыртпаны бийкар етиў</button>`}<button type="button" class="btn ghost sm" data-act="del" data-id="${id}">${IC.trash}Өшириў</button></div>`}`;
};

/* ================= буйыртпа формасы ================= */
/* товарды жазып қосыў (iBox-тағы «Товар» қатары сыяқлы): iBox товарлары, болмаса каталог; табылмаса — қолдан */
const OQ_MAX = 60;
let oqBusy = false, oqErr = '', OQ = { k: null, open: false, stock: false };
/* буйыртпа складтағы товардан: қалдық таңланған склад бойынша (iBox-тағы «Доступно») */
const oWh = () => { const f = S.form; if (!f || !ibOn()) return null; return f.wh ? whList(IB.fil).find(x => String(x.id) === String(f.wh)) || null : null; };
const oSplit = p => !!(p && oWh() && (p.wh || []).length);
const oStk = p => { if (!p) return null; if (!oSplit(p)) return p.qty === undefined ? null : p.qty; const x = p.wh.find(y => y[0] === oWh().name); return x ? x[1] : 0; };
const stkCls = q => (q === null ? '' : q > 0 ? ' ok' : ' zero');
const stkHtml = p => { if (!p) return '—'; const q = oStk(p), w = oWh(); return q === null ? '—' : `<b class="num${stkCls(q)}">${esc(qtyT(q, p.unit || 'шт'))}</b>${oSplit(p) ? `<small>${esc(w.name)}</small>` : w ? '<small>ҳәмме склад</small>' : ''}`; };
const stkPaint = () => { const f = S.form, rows = (IBP && IBP.rows) || []; if (!f) return; f.items.forEach((i, k) => { const e = $('#fSt' + k); if (e) e.innerHTML = stkHtml(i.ib ? rows.find(x => String(x.id) === String(i.ib)) : null); }); const n = $('#oinfo'); if (n) n.textContent = oInfo(); };
const oInfo = () => (oqErr ? 'iBox товарлары алынбады: ' + oqErr : !IBP ? 'iBox товарлары алынып атыр…' : IBP.rows.length + ' товар iBox-тан алынды · ' + new Date(IBP.at).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' }));
/* форма ашылғанда iBox товарлары ҳәм складлар дизими алдын ала алынады */
const oqLoad = async force => {
  if (!ibOn() || oqBusy) return; oqBusy = true; oqErr = ''; stkPaint(); oqFill();
  try {
    await Promise.all([ibProducts(force), whEnsure(ibOpt(), IB.fil, false).catch(e => { if (e.ib === 'auth') throw e; })]);
  } catch (e) { if (e.ib === 'auth') { oqBusy = false; return ibFail(e); } oqErr = ibMsg(e); }
  oqBusy = false;
  const f = S.form;
  if (f && !f.whSet && !f.wh && whCur(IB.fil)) { f.wh = whCur(IB.fil); formForce = true; const a = document.activeElement; if (!(a && a.matches && a.matches('#oform input'))) return refresh(); }
  const sel = $('#f-wh'); if (sel && f && sel.options.length <= 1 && whList(IB.fil).length) { formForce = true; return refresh(); }
  stkPaint(); oqFill();
};
const oqQuery = () => { const e = OQ.k === null ? $('#oq') : $('#fi-' + OQ.k + '-name'); return e ? e.value.trim() : ''; };
const oqList = () => {
  const f = S.form, q = oqQuery(); if (!f) return '';
  const free = q && OQ.k === null ? `<button type="button" class="oqr free" data-act="oqfree">${IC.plus}<span>«${esc(q)}» деп қолдан қосыў</span></button>` : '';
  if (ibOn()) {
    if (!IBP) return (oqErr ? `<p class="none bad">iBox товарлары алынбады: ${esc(oqErr)} <button type="button" class="btn line sm" data-act="oqreload">Қайта урыныў</button></p>` : '<p class="none"><span class="spin"></span> iBox товарлары алынып атыр…</p>') + free;
    const have = new Set(f.items.map(i => String(i.ib || ''))), w = oWh();
    const all = IBP.rows.filter(p => match(p.name + ' ' + p.sku, q) && (!OQ.stock || oStk(p) > 0)), l = all.slice(0, OQ_MAX);
    return `<div class="oqh"><span>${w ? '«' + esc(w.name) + '» складындағы қалдық' : 'Ҳәмме складлардағы қалдық'}</span><label class="chk sm"><input type="checkbox" id="oq-stock"${OQ.stock ? ' checked' : ''}><span>Тек складта бары</span></label></div>`
      + l.map(p => { const pr = ibPrice(p, f.cur), st = oStk(p); return `<button type="button" class="oqr${have.has(String(p.id)) ? ' on' : ''}" data-act="oqib" data-v="${esc(p.id)}"><span>${have.has(String(p.id)) ? '✓ ' : ''}${esc(p.name)}<small>${esc([p.sku ? 'Артикул: ' + p.sku : '', pr.v ? moneyT(pr.v, f.cur) : ''].filter(Boolean).join(' · '))}</small></span><b class="num${stkCls(st)}">${st === null ? '' : esc(qtyT(st, p.unit || 'шт'))}</b></button>`; }).join('')
      + (l.length ? '' : `<p class="none">${OQ.stock ? 'Бул складта бундай товар жоқ — «Тек складта бары» белгисин алып таслап көриң.' : 'iBox-та бундай товар табылмады.'}</p>`)
      + (all.length > l.length ? `<p class="none">Және ${all.length - l.length} товар бар — атын жазып излең.</p>` : '') + free;
  }
  const l = KAT.filter(k => match(k.name + ' ' + k.cat + ' ' + k.n, q)).slice(0, OQ_MAX);
  return l.map(k => `<button type="button" class="oqr" data-act="oqkat" data-v="${k.n}"><span>${esc(k.name)}<small>${esc(k.cat)}</small></span></button>`).join('') + free;
};
/* дизим басылған қатардың астында ашылады (iBox-тағы «Товар» қатары сыяқлы) */
const oqFill = () => {
  const r = $('#oq-res'); if (!r) return;
  if (!OQ.open) { r.hidden = true; return; }
  const row = OQ.k === null ? $('#otnew') : ($('#fi-' + OQ.k + '-name') || {}).closest ? $('#fi-' + OQ.k + '-name').closest('li') : null;
  if (!row) { r.hidden = true; return; }
  if (r.previousElementSibling !== row) row.after(r);
  const top = r.scrollTop; r.innerHTML = oqList(); r.hidden = !r.innerHTML; r.scrollTop = top;
};
const oqOpen = k => {
  const was = OQ.open && OQ.k === k, r = $('#oq-res');
  if (!was && r) r.scrollTop = 0;
  OQ.k = k; OQ.open = true; oqFill();
  if (!was && !oqPtr) oqScroll(); /* тышқан басылып турғанда бет жылжымайды — басыў басқа жерге түспеўи ушын */
};
/* дизим төмендеги «Сақлаў» жолағының астында қалмаўы ушын қатар жоқарыға көтериледи */
let oqPtr = false;
const oqScroll = () => { const r = $('#oq-res'); if (!r || r.hidden) return; const row = r.previousElementSibling, b = r.getBoundingClientRect(); if (row && b.bottom > innerHeight - 96) scrollBy({ top: Math.min(row.getBoundingClientRect().top - 84, b.bottom - innerHeight + 110), behavior: 'instant' }); };
const oqClose = () => { OQ.open = false; const r = $('#oq-res'); if (r) r.hidden = true; };
/* товар таңланғаннан кейин: форма қайта сызылады ҳәм сол қатардың «Саны» қутысы белгиленеди */
const oqAdd = it => {
  const f = S.form; if (!f) return;
  let k = OQ.k;
  if (k !== null && f.items[k]) { const old = f.items[k]; Object.assign(old, { n: it.n, ib: it.ib, name: it.name, price: it.price || old.price }); } else { f.items.push(it); k = f.items.length - 1; }
  OQ.k = null; OQ.open = false; formForce = true; refresh();
  requestAnimationFrame(() => requestAnimationFrame(() => { const e = $('#fi-' + k + '-qty'); if (e) { e.focus(); e.select(); e.scrollIntoView({ block: 'center' }); } }));
};
const blankItem = (n, name, cur) => ({ id: uid(), n: n || 0, ib: '', name: name || '', qty: '1', price: n && lastPrice(n, cur) ? fmtC(lastPrice(n, cur), cur) : '', w: '', h: '', side: '', note: '' });
const lastFil = () => { try { const v = localStorage.getItem(LKEY + '-fil') || ''; return filials().includes(v) ? v : ''; } catch (e) { return ''; } };
const blankForm = () => ({ id: null, wh: '', whSet: false, cur: S.settings.cur === 'USD' ? 'USD' : 'UZS', filial: lastFil() || (filials().length === 1 ? filials()[0] : ''), cname: '', cphone: '+998 ', caddr: '', src: SRC[0], items: [], delivery: '', install: '', disc: '', pay: 'naq', nasPct: String(S.settings.nasPct), nasMonths: String(S.settings.nasMonths), prepay: '', prepayHow: 'naq', payDue: '', mDate: '', mTime: '', mWho: '', note: '' });
const formOf = o => ({
  id: o.id, wh: o.ibwh ? String(o.ibwh) : '', whSet: !!o.ibwh, cur: curOf(o), filial: o.filial || '', cname: o.cname || '', cphone: telFmt(o.cphone) || '+998 ', caddr: o.caddr || '', src: o.src || SRC[0],
  items: (o.items || []).map(i => ({ id: i.id || uid(), n: i.n || 0, ib: i.ib || '', name: i.name || '', qty: String(n0(i.qty) || 1), price: n0(i.price) ? fmtC(i.price, curOf(o)) : '', w: i.w ? String(i.w) : '', h: i.h ? String(i.h) : '', side: i.side || '', note: i.note || '' })),
  delivery: n0(o.delivery) ? fmtC(o.delivery, curOf(o)) : '', install: n0(o.install) ? fmtC(o.install, curOf(o)) : '', disc: n0(o.disc) ? fmtC(o.disc, curOf(o)) : '',
  pay: o.pay === 'nasiya' ? 'nasiya' : 'naq', nasPct: String((o.nas && o.nas.pct) ?? S.settings.nasPct), nasMonths: String((o.nas && o.nas.months) ?? S.settings.nasMonths),
  prepay: '', prepayHow: 'naq', payDue: o.payDue || '', mDate: '', mTime: '', mWho: '', note: o.note || '',
});
const formDirty = f => !!(f && (f.cname.trim() || digits(f.cphone).length > 3 || f.caddr.trim() || f.items.length || f.note.trim()));
const formCalc = f => {
  const goods = sumBy(f.items, i => (n0(i.qty) || 0) * n0(i.price));
  const total = Math.max(0, goods + n0(f.delivery) + n0(f.install) - n0(f.disc));
  const first = Math.round(total * Math.min(100, Math.max(0, n0(f.nasPct))) / 100), m = Math.max(1, Math.round(n0(f.nasMonths)) || 1);
  return { goods, total, first, per: Math.round((total - first) / m), m };
};
const updTotals = () => {
  const f = S.form; if (!f) return;
  const c = formCalc(f), set = (id, t) => { const e = $(id); if (e) e.textContent = t; };
  set('#fGoods', moneyT(c.goods, f.cur)); set('#fTotal', moneyT(c.total, f.cur)); set('#fTotal2', moneyT(c.total, f.cur));
  set('#fNas', c.total ? `Дәслепки төлем ${moneyT(c.first, f.cur)}, кейин ${c.m} ай даўамында айына ${moneyT(c.per, f.cur)}` : 'Есиклердиң баҳасын жазың — төлемлер өзи есапланады.');
  f.items.forEach((i, k) => set('#fIt' + k, moneyT((n0(i.qty) || 0) * n0(i.price), f.cur)));
  set('#fCnt', f.items.length + ' түрли товар · саны ' + qtyT(sumBy(f.items, i => n0(i.qty) || 0))); set('#fGoods2', moneyT(c.goods, f.cur));
};
const optMasters = sel => ['', ...new Set([...masters(), sel].filter(Boolean))].map(m => `<option value="${esc(m)}"${m === (sel || '') ? ' selected' : ''}>${esc(m || 'таңланбаған')}</option>`).join('');
const vForm = () => {
  const f = S.form, isNew = !f.id, o = f.id ? S.orders.get(f.id) : null, cn = CUR[f.cur], fl = [...new Set([...filials(), f.filial].filter(Boolean))];
  const fld = (k, label, attrs = '', cls = '') => `<label class="f ${cls}"><span>${label}</span><input id="f-${k}" data-f="${k}" value="${esc(f[k])}" ${attrs}></label>`;
  /* товар қатары iBox-тағы заказ кестесиндей: аты, қалдық, саны, баҳа, сумма; өлшем ҳәм пикир «⋮» астында */
  const ibRows = (IBP && IBP.rows) || [], on = ibOn(), whs = on ? whList(IB.fil) : [];
  const item = (i, k) => {
    const p = i.ib ? ibRows.find(x => String(x.id) === String(i.ib)) : null, more = i.open || i.w || i.h || i.side || i.note;
    return `<li class="otr">
    <span class="otn">${k + 1}</span>
    <div class="otname">${i.ib && on ? `<b class="otnm" id="fi-${k}-name">${esc(i.name)}</b>` : `<input id="fi-${k}-name" data-i="${k}" data-f="name" value="${esc(i.name)}" placeholder="Товар — басып дизимнен таңлаң" autocomplete="off" aria-label="Товар аты">`}${p && p.sku ? `<small>Артикул: ${esc(p.sku)}</small>` : on && !i.ib && i.name ? '<small class="warn">iBox товары емес — iBox-қа жиберилмейди</small>' : ''}</div>
    <span class="otst" id="fSt${k}">${stkHtml(p)}</span>
    <label class="otq"><span>Саны</span><input id="fi-${k}-qty" data-i="${k}" data-f="qty" value="${esc(i.qty)}" inputmode="decimal" autocomplete="off" aria-label="Саны"></label>
    <label class="otp"><span>Баҳасы, ${cn}</span><input id="fi-${k}-price" class="mny" data-i="${k}" data-f="price" value="${esc(i.price)}" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="Баҳасы"></label>
    <b class="num ots" id="fIt${k}"></b>
    <span class="ota"><button type="button" class="ib sm" data-act="itmore" data-v="${k}" title="Өлшем ҳәм пикир" aria-label="Өлшем ҳәм пикир" aria-expanded="${more ? 'true' : 'false'}">⋮</button><button type="button" class="ib sm" data-act="itdel" data-v="${k}" title="Алып таслаў" aria-label="${esc(i.name || 'Қатарды')} алып таслаў">${IC.trash}</button></span>
    ${more ? `<div class="otx">
      <label class="f"><span>Ени, мм</span><input id="fi-${k}-w" data-i="${k}" data-f="w" value="${esc(i.w)}" inputmode="numeric" autocomplete="off" placeholder="900"></label>
      <label class="f"><span>Бийиклиги, мм</span><input id="fi-${k}-h" data-i="${k}" data-f="h" value="${esc(i.h)}" inputmode="numeric" autocomplete="off" placeholder="2050"></label>
      <label class="f"><span>Ашылыўы</span><select id="fi-${k}-side" data-i="${k}" data-f="side">${SIDE.map(([v, t]) => `<option value="${v}"${i.side === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <label class="f wide"><span>Пикир</span><input id="fi-${k}-note" data-i="${k}" data-f="note" value="${esc(i.note)}" placeholder="Реңи, добор, наличник…" autocomplete="off"></label>
    </div>` : ''}
  </li>`;
  };
  /* товарлар қайдан алынатуғыны анық көринип турады */
  const src = on ? `<div class="osrc"><label class="f"><span>Склад (iBox)</span><select id="f-wh"><option value="">Ҳәмме складлар</option>${whs.map(w => `<option value="${esc(w.id)}"${String(w.id) === String(f.wh) ? ' selected' : ''}>${esc(w.name)}</option>`).join('')}</select></label>
      <p class="hint"><span id="oinfo">${esc(oInfo())}</span> <button type="button" class="btn ghost sm" data-act="oqreload">Жаңалаў</button></p></div>`
    : IB_CAN ? `<div class="card note"><p><b>iBox-қа кирилмеген.</b> Товарлар, баҳа ҳәм складтағы қалдық iBox-тан шығыўы ушын дәслеп iBox-қа кириң.</p><div class="row"><a class="btn dark sm" href="#sazlaw">iBox-қа кириў</a></div></div>`
    : `<div class="card note"><p><b>Бул нусқа iBox-қа қосыла алмайды.</b> iBox складындағы товарлар тек сайттағы нусқада шығады; бул жерде каталог ямаса қолдан жазыў.</p></div>`;
  return `<a class="back" href="${o ? '#b-' + esc(o.id) : '#buyirtpalar'}">${IC.left}${o ? '№ ' + esc(o.no) : 'Буйыртпалар'}</a>
  <div class="head"><div><h1>${isNew ? 'Жаңа буйыртпа' : 'Буйыртпаны өзгертиў'}</h1>${isNew ? '<p>Тек клиенттиң аты ямаса телефоны жеткиликли — қалғанын кейин толтырыўға болады.</p>' : ''}</div>
    ${isNew ? `<div class="acts"><button type="button" class="btn line sm" data-act="paste">Сайттан келген буйыртпа</button>${formDirty(f) ? '<button type="button" class="btn ghost sm" data-act="formclear">Тазалаў</button>' : ''}</div>` : ''}</div>
  <form id="oform" class="form" novalidate>
    <section class="card"><h2>Клиент</h2><div class="grid">
      ${fld('cname', 'Аты', 'autocomplete="off" list="clNames" placeholder="Аты-фамилиясы"')}
      ${fld('cphone', 'Телефон', 'type="tel" inputmode="tel" autocomplete="off" placeholder="+998 90 123 45 67"')}
      ${fld('caddr', 'Мәнзил', 'autocomplete="off" placeholder="Қала, көше, үй"', 'wide')}
      <label class="f"><span>Қайдан келди</span><select id="f-src" data-f="src">${[...new Set([...SRC, f.src])].map(s => `<option${s === f.src ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
      ${fl.length ? `<label class="f"><span>Филиал</span><select id="f-filial" data-f="filial"><option value="">таңланбаған</option>${fl.map(x => `<option${x === f.filial ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>` : ''}
    </div><datalist id="clNames">${[...derive().clients.values()].filter(c => c.name).slice(0, 300).map(c => `<option value="${esc(c.name)}">`).join('')}</datalist></section>

    <section class="card"><h2>Товарлар <i>${f.items.length}</i></h2>
      ${src}
      <ul class="otb"><li class="oth"><span>#</span><span>Товар</span><span>Қалдық</span><span>Саны</span><span>Баҳасы, ${cn}</span><span>Сумма</span><span></span></li>${f.items.map(item).join('')}
        <li class="otr otnew" id="otnew"><span class="otn">${f.items.length + 1}</span><div class="otname"><input type="search" id="oq" value="" placeholder="${on ? 'Товар — басың ямаса атын, артикулын жазың' : 'Товар атын жазың'}" autocomplete="off" aria-label="Товар қосыў"></div></li>
        <li id="oq-res" hidden></li></ul>
      ${f.items.length ? '<p class="otsum"><span id="fCnt"></span><b class="num" id="fGoods2"></b></p>' : ''}
      <p class="hint">${on ? '«Товар» қатарын бассаңыз, iBox складындағы товарлар дизими ашылады.' : ''} Товарды таңлап санын жазың, Enter — келеси товар. Өлшем ҳәм пикир қатардағы «⋮» түймесинде.</p>
      ${on ? '' : `<div class="row"><button type="button" class="btn line sm" data-act="pick">${IC.door}Каталогтан таңлаў</button></div>`}
    </section>

    <section class="card"><div class="chead"><h2>Баҳа</h2>
      <div class="seg" role="radiogroup" aria-label="Валюта">${CURS.map(c => `<label><input type="radio" name="cur" id="f-cur-${c}" data-f="cur" value="${c}"${f.cur === c ? ' checked' : ''}><span>${c === 'USD' ? 'Доллар, $' : 'Сум'}</span></label>`).join('')}</div></div>
      <div class="grid">
      ${fld('delivery', 'Жеткизип бериў, ' + cn, 'class="mny" inputmode="numeric" autocomplete="off" placeholder="0"')}
      ${fld('install', 'Орнатыў, ' + cn, 'class="mny" inputmode="numeric" autocomplete="off" placeholder="0"')}
      ${fld('disc', 'Шегирме, ' + cn, 'class="mny" inputmode="numeric" autocomplete="off" placeholder="0"')}
    </div>
    <dl class="sums"><div><dt>Товарлар</dt><dd class="num" id="fGoods"></dd></div><div class="tot"><dt>Жәми</dt><dd class="num" id="fTotal"></dd></div></dl></section>

    <section class="card"><h2>Төлеў</h2>
      <div class="seg" role="radiogroup" aria-label="Төлеў түри">
        <label><input type="radio" name="pay" id="f-pay-naq" data-f="pay" value="naq"${f.pay === 'naq' ? ' checked' : ''}><span>Толық төлеў</span></label>
        <label><input type="radio" name="pay" id="f-pay-nasiya" data-f="pay" value="nasiya"${f.pay === 'nasiya' ? ' checked' : ''}><span>Насия</span></label>
      </div>
      <div class="grid">
      ${f.pay === 'nasiya' ? fld('nasPct', 'Дәслепки төлем, %', 'inputmode="numeric" autocomplete="off"') + fld('nasMonths', 'Неше айға', 'inputmode="numeric" autocomplete="off"')
        : fld('payDue', 'Қалдықты төлеў мүддети', 'type="date"')}
      ${isNew ? fld('prepay', 'Ҳәзир төленди, ' + cn, 'class="mny" inputmode="numeric" autocomplete="off" placeholder="0"') + `<label class="f"><span>Қалай төленди</span><select id="f-prepayHow" data-f="prepayHow">${HOW.map(([v, t]) => `<option value="${v}"${f.prepayHow === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>` : ''}
      </div>
      ${f.pay === 'nasiya' ? '<p class="hint" id="fNas"></p>' : ''}
    </section>

    ${isNew ? `<section class="card"><h2>Өлшеў</h2><p class="hint">Күни белгили болса жазың — буйыртпа бирден «Өлшеў» басқышына өтеди.</p><div class="grid">
      ${fld('mDate', 'Өлшеў күни', 'type="date"')}${fld('mTime', 'Саат', 'type="time"')}
      <label class="f"><span>Өлшеўши</span><select id="f-mWho" data-f="mWho">${optMasters(f.mWho)}</select></label>
    </div></section>` : ''}

    <section class="card"><label class="f wide"><span>Ескертиў</span><textarea id="f-note" data-f="note" rows="3" placeholder="Клиенттиң тилеклери, жол көрсетиў ҳ.т.б.">${esc(f.note)}</textarea></label></section>

    <div class="fbar"><span>Жәми <b class="num" id="fTotal2"></b></span><span class="grow"></span>
      <a class="btn line" href="${o ? '#b-' + esc(o.id) : '#buyirtpalar'}">Артқа</a><button type="submit" class="btn red">${IC.ok}Сақлаў</button></div>
  </form>`;
};
const saveForm = async () => {
  const f = S.form; if (!f) return;
  if (!f.cname.trim() && !tel(f.cphone.replace(/^\+998\s*$/, ''))) { toast('Клиенттиң атын ямаса телефонын жазың'); const e = $('#f-cname'); if (e) e.focus(); return; }
  const old = f.id ? S.orders.get(f.id) : null;
  if (f.id && !old) { toast('Буйыртпа табылмады'); return; }
  const items = f.items.filter(i => i.name.trim()).map(i => ({ id: i.id, n: i.n || 0, name: i.name.trim(), qty: Math.round(n0(i.qty) * 100) / 100 > 0 ? Math.round(n0(i.qty) * 100) / 100 : 1, price: n0(i.price), w: Math.round(n0(i.w)) || '', h: Math.round(n0(i.h)) || '', side: i.side || '', note: i.note.trim(), ...(i.ib ? { ib: i.ib } : {}) }));
  const ph = digits(f.cphone);
  const o = old ? { ...old } : { id: uid(), no: nextNo(), created: nowTs(), stage: 'new', dt: {}, tm: {}, who: {}, pays: [], log: [{ t: nowTs(), s: 'Буйыртпа қабыл етилди' }] };
  Object.assign(o, { cur: f.cur === 'USD' ? 'USD' : 'UZS', filial: f.filial || '', ibwh: f.wh || '', cname: f.cname.trim(), cphone: ph.length > 3 ? tel(f.cphone) : '', caddr: f.caddr.trim(), src: f.src, items, delivery: n0(f.delivery), install: n0(f.install), disc: n0(f.disc), pay: f.pay === 'nasiya' ? 'nasiya' : 'naq', note: f.note.trim() });
  if (o.pay === 'nasiya') { o.nas = { pct: Math.min(100, Math.max(0, n0(f.nasPct))), months: Math.min(60, Math.max(1, Math.round(n0(f.nasMonths)) || 1)), start: (old && old.nas && old.nas.start) || today() }; o.payDue = ''; }
  else { delete o.nas; o.payDue = f.payDue || ''; }
  if (!old) {
    if (n0(f.prepay) > 0) o.pays = [{ id: uid(), date: today(), sum: n0(f.prepay), how: f.prepayHow }];
    if (f.mDate) { o.stage = 'measure'; o.dt = { measure: f.mDate }; if (f.mTime) o.tm = { measure: f.mTime }; if (f.mWho) o.who = { measure: f.mWho }; }
  } else o.log = [...(old.log || []), { t: nowTs(), s: 'Буйыртпа өзгертилди' }].slice(-40);
  try { if (o.filial) localStorage.setItem(LKEY + '-fil', o.filial); } catch (e) { /* */ }
  if (await putOrder(o)) {
    S.form = null; toast('Сақланды'); mounted = ''; location.hash = 'b-' + o.id; bump();
    /* жаңа буйыртпа бирден iBox-қа усынылады */
    if (!old && ibOn() && o.items.length && o.items.every(i => i.ib)) setTimeout(() => { if (location.hash === '#b-' + o.id && !dlg.open) ibSendDlg(o.id); }, 450);
  }
};

/* сайттағы дүканнан Telegram арқалы келген буйыртпа тексти → форма */
const parseShopText = txt => {
  const f = blankForm(); f.src = 'Сайт';
  const notes = []; let last = null;
  for (const raw of String(txt).split(/\r?\n/)) {
    const l = raw.trim(); let m;
    if ((m = l.match(/^\d+[.)]\s*(.+?)\s*(?:\(([^)]*)\))?\s*[—–-]\s*(\d+)\s*dana(?:\s*,\s*[oó]lshemi\s*:\s*(.*))?$/i))) {
      last = blankItem(0, m[1], f.cur); last.qty = m[3];
      const sz = String(m[4] || '').match(/(\d{3,4})\D+(\d{3,4})/);
      if (sz) { last.w = sz[1]; last.h = sz[2]; } else if (m[4] && !/[oó]lshe/i.test(m[4])) last.note = m[4].trim();
      f.items.push(last);
    } else if (last && (m = l.match(/#\/p\/(\d+)\s*$/))) {
      const k = KAT.find(x => x.n === +m[1]);
      if (k) { last.n = k.n; last.name = k.name; const p = lastPrice(k.n, f.cur); if (p) last.price = fmtC(p, f.cur); }
    } else if ((m = l.match(/^At[ıi]m\s*:\s*(.*)$/i))) f.cname = m[1].trim();
    else if ((m = l.match(/^Telefon\s*:\s*(.*)$/i))) f.cphone = telFmt(m[1]) || m[1].trim();
    else if ((m = l.match(/^Al[ıi]w\s*:\s*(.*)$/i))) { const a = m[1].match(/[—–-]\s*(.+)$/); if (/jetkiz/i.test(m[1]) && a) f.caddr = a[1].trim(); else notes.push('Дүканнан өзи алып кетеди'); }
    else if ((m = l.match(/^Ornat[ıi]w\s*:\s*(.*)$/i))) notes.push(/emes/i.test(m[1]) ? 'Орнатыў керек емес' : 'Орнатыў керек');
    else if ((m = l.match(/^T[oó]lew\s*:\s*(.*)$/i))) { if (/nasiya/i.test(m[1])) f.pay = 'nasiya'; }
    else if ((m = l.match(/^Pikir\s*:\s*(.*)$/i))) notes.push(m[1].trim());
    else if ((m = l.match(/buy[ıi]rtpa\s*№\s*([\w-]+)/i))) notes.unshift('Сайттағы буйыртпа № ' + m[1]);
  }
  f.note = notes.filter(Boolean).join('. ');
  return f.items.length || f.cname || digits(f.cphone).length > 3 ? f : null;
};

/* ================= Сазлаў ================= */
/* ---------- түймелерди қосыў ҳәм алып таслаў: керек емес бет ямаса түйме жасырылады, мағлыўмат өшпейди ---------- */
const BTN_G = [
  ['Меню бетлери', [['n-buyirtpalar', 'Буйыртпалар', '.nav a[data-r="buyirtpalar"]'], ['n-keste', 'Кесте', '.nav a[data-r="keste"]'], ['n-klientler', 'Клиентлер', '.nav a[data-r="klientler"]'], ['n-satiw', 'Сатыў', '.nav a[data-r="satiw"]'],
    ['n-qarizlar', 'Қарызлар', '.nav a[data-r="qarizlar"]'], ['n-kassa', 'Касса', '.nav a[data-r="kassa"]'], ['n-sklad', 'Склад', '.nav a[data-r="sklad"]'], ['n-ibox', 'iBox бөлимлери', '.nav a[data-r="ibox"],.hubrow']]],
  ['iBox-қа жазатуғын түймелер', [['a-out', 'Расход жазыў', '[data-act="mvdlg"][data-v="out"]'], ['a-in', 'Кирис жазыў', '[data-act="mvdlg"][data-v="in"]'], ['a-ct', 'Кассалар арасы өткериў', '[data-act="ctdlg"]'], ['a-cx', 'Валюта алмастырыў', '[data-act="cxdlg"]'],
    ['a-pr', 'Товар келиўин жазыў', '[data-act="prdlg"]'], ['a-tr', 'Товар көшириў', '[data-act="trdlg"]'], ['a-iv', 'Инвентаризация', '[data-act="ivdlg"]'], ['a-pay', 'Қарыз төлемин қабыллаў', '[data-act="paydlg"]'], ['a-send', 'Буйыртпаны iBox-қа жибериў', '[data-act="ibsend"]']]],
];
const BTN_ALL = BTN_G.flatMap(g => g[1]);
const hidSet = () => new Set(String(S.settings.hide || '').split(',').filter(k => BTN_ALL.some(b => b[0] === k)));
let hidCss = null;
const applyHide = () => {
  const h = hidSet(), css = BTN_ALL.filter(b => h.has(b[0])).map(b => b[2]).join(',');
  if (css === hidCss) return; hidCss = css;
  let st = document.getElementById('hidecss');
  if (!st) { st = document.createElement('style'); st.id = 'hidecss'; document.head.appendChild(st); }
  st.textContent = css ? css + '{display:none !important}' : '';
};
const btnCard = () => {
  const h = hidSet(), ro = S.ro ? ' disabled' : '';
  return `<section class="card" id="btncard"><h2>Түймелер${h.size ? ` <i>${h.size} жасырылған</i>` : ''}</h2><p class="hint">Керек емес бет ямаса түймениң белгисин алып таслаң — ол жасырылады. Қайта керек болса, белгисин қойың. Мағлыўмат өшпейди, тек түйме көринбейди.</p>
    ${BTN_G.map(([g, l]) => `<h3>${g}</h3><div class="btng">${l.map(([k, n]) => `<label class="chk"><input type="checkbox" data-hide="${k}"${h.has(k) ? '' : ' checked'}${ro}><span>${n}</span></label>`).join('')}</div>`).join('')}
    ${h.size && !S.ro ? '<div class="row"><button type="button" class="btn line" data-act="hidereset">Ҳәммесин көрсетиў</button></div>' : ''}</section>`;
};
const hideSave = async set => {
  const ok = await putSettings({ hide: [...set].join(',') });
  applyHide(); const c = $('#btncard'); if (c) c.outerHTML = btnCard();
  if (ok !== false) toast(set.size ? 'Сақланды: ' + set.size + ' түйме жасырылған' : 'Ҳәмме түйме көринеди');
};
const vSettings = () => {
  const s = S.settings, d = derive(), ro = S.ro ? ' disabled' : '';
  return `<div class="head"><div><h1>Сазлаў</h1><p>${S.mode === 'db' ? 'Мағлыўмат бултта сақланады: қәлеген қурылмадан ашсаңыз да бирдей.' : 'Мағлыўмат усы қурылманың браузеринде сақланады. Резерв нусқа алып турың.'}</p></div></div>
  <form id="sform" class="form" novalidate>
    <section class="card"><h2>Дүкан</h2><div class="grid">
      <label class="f"><span>Аты</span><input id="s-name" name="name" value="${esc(s.name)}"${ro} autocomplete="off"></label>
      <label class="f"><span>Телефон</span><input id="s-phone" name="phone" value="${esc(s.phone)}"${ro} autocomplete="off"></label>
      <label class="f wide"><span>Мәнзил</span><input id="s-address" name="address" value="${esc(s.address)}"${ro} autocomplete="off"></label>
    </div></section>
    <section class="card"><h2>Усталар</h2><p class="hint">Өлшеўши, жеткизиўши ҳәм орнатыўшы усталардың атларын үтир менен ажыратып жазың. Олар күн белгилегенде дизимде шығады.</p>
      <label class="f wide"><span>Атлары</span><input id="s-masters" name="masters" value="${esc(s.masters)}"${ro} placeholder="Азамат, Берик, Жеңис" autocomplete="off"></label></section>
    <section class="card"><h2>Насия шәртлери</h2><p class="hint">Жаңа буйыртпада усы шәртлер турады, ҳәр буйыртпада өзгертиўге болады.</p><div class="grid">
      <label class="f"><span>Дәслепки төлем, %</span><input id="s-nasPct" name="nasPct" value="${esc(s.nasPct)}"${ro} inputmode="numeric" autocomplete="off"></label>
      <label class="f"><span>Неше айға</span><input id="s-nasMonths" name="nasMonths" value="${esc(s.nasMonths)}"${ro} inputmode="numeric" autocomplete="off"></label>
      <label class="f"><span>Буйыртпа номери неден басланады</span><input id="s-startNo" name="startNo" value="${esc(s.startNo)}"${ro} inputmode="numeric" autocomplete="off"></label>
    </div></section>
    <section class="card"><h2>Валюта ҳәм филиаллар</h2><p class="hint">Буйыртпа сумда ямаса долларда болады. Клиент басқа валютада төлесе, төлем усы курс пенен есапланады.</p><div class="grid">
      <label class="f"><span>Жаңа буйыртпа валютасы</span><select id="s-cur" name="cur"${ro}>${CURS.map(c => `<option value="${c}"${(s.cur === 'USD' ? 'USD' : 'UZS') === c ? ' selected' : ''}>${c === 'USD' ? 'Доллар, $' : 'Сум'}</option>`).join('')}</select></label>
      <label class="f"><span>Доллар курсы: 1 $ = … сум</span><input id="s-rate" name="rate" class="mny" value="${rate() ? esc(fmtN(rate())) : ''}"${ro} inputmode="numeric" autocomplete="off" placeholder="Мысалы: 12 800"></label>
      <label class="f wide"><span>Филиаллар (үтир менен ажыратып${ibOn() ? '; iBox-тан алынады' : ''})</span><input id="s-filials" name="filials" value="${esc(s.filials || '')}"${ro} placeholder="Мысалы: Ағаш базар, Хожели" autocomplete="off"></label>
    </div></section>
    ${S.ro ? '' : `<div class="row"><button type="submit" class="btn red">${IC.ok}Сақлаў</button></div>`}
  </form>
  ${btnCard()}
  ${ibCard()}
  <section class="card"><h2>Резерв нусқа</h2><p class="hint">Барлық буйыртпалар бир файлға жазылады. Оны Telegram'да «Сақланғанлар»ға жиберип қойыңыз.</p>
    <div class="row"><button type="button" class="btn line" data-act="export">${IC.dl}Нусқа алыў (${d.counts.all} буйыртпа)</button>
    ${S.ro ? '' : `<label class="btn line">${IC.up}Нусқадан қайта тиклеў<input type="file" id="impFile" accept=".json,application/json" hidden></label>`}</div>
  </section>
  ${S.ro ? '' : `<section class="card"><h2>Үлги</h2><p class="hint">Программаны сынап көриў ушын бир неше үлги буйыртпа қосыўға болады. Олар «үлги» деп белгиленеди ҳәм бир түйме менен өшириледи.</p>
    <div class="row">${d.demo ? `<button type="button" class="btn line" data-act="demodel">Үлгилерди өшириў (${d.demo})</button>` : '<button type="button" class="btn line" data-act="demo">Үлги буйыртпаларды қосыў</button>'}</div></section>`}
  <p class="foot">Neo Doors · Буйыртпалар. Каталог ҳәм онлайн дүкан: <a href="https://neodoors-uz.github.io/" target="_blank" rel="noopener">neodoors-uz.github.io</a></p>`;
};

/* ================= бетлер ҳәм сүўретлеў ================= */
const VIEW = { ibox: R => vIbox(R), satiw: () => vSales(), sklad: () => vSklad(), qarizlar: () => vDebts(), kassa: R => vKassa(R), bugin: vToday, buyirtpalar: vOrders, keste: vWeek, klientler: vClients, client: vClient, order: vOrder, form: vForm, sazlaw: vSettings };
const LIST = { ibox: R => lDocList(R.kind), buyirtpalar: lOrders, klientler: lClients, qarizlar: () => lDebts(), sklad: () => lSklad(), satiw: () => lSales() };
const route = () => {
  const h = location.hash.slice(1); let m;
  if ((m = h.match(/^b-([a-z0-9]+)$/))) return { r: 'order', id: m[1], nav: 'buyirtpalar' };
  if ((m = h.match(/^k-([a-z0-9]+)$/))) return { r: 'client', key: m[1], nav: 'klientler' };
  if ((m = h.match(/^ozgert-([a-z0-9]+)$/))) return { r: 'form', id: m[1], nav: 'buyirtpalar' };
  if (h === 'jana') return { r: 'form', id: null, nav: 'buyirtpalar' };
  if (['buyirtpalar', 'keste', 'klientler', 'qarizlar', 'sklad', 'satiw', 'sazlaw'].includes(h)) return { r: h, nav: h };
  if (['kassa', 'rasxod', 'payda'].includes(h)) return { r: 'kassa', tab: h, nav: 'kassa' };
  if ((m = h.match(/^ibox(?:-([a-z-]+))?$/))) return { r: 'ibox', kind: m[1] || '', nav: 'ibox' };
  return { r: 'bugin', nav: 'bugin' };
};
let mounted = '', raf = 0, formForce = false;
const bump = () => { S.ver++; if (!raf) raf = requestAnimationFrame(render); };
const refresh = () => { if (!raf) raf = requestAnimationFrame(render); };
const render = () => {
  raf = 0;
  const R = route(), key = location.hash || '#bugin', app = $('#app');
  $$('#nav a').forEach(a => { const on = a.dataset.r === R.nav; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('#topNew').hidden = S.ro || R.r === 'form';
  if (S.loaded) applyHide();
  if (!S.loaded) { app.innerHTML = '<div class="loading"><span class="spin"></span>Жүкленип атыр…</div>'; mounted = ''; return; }
  const d = derive(), cnt = $('#cntToday');
  cnt.hidden = !d.tasks; cnt.textContent = d.tasks; cnt.classList.toggle('bad', d.late.length > 0);
  if (R.r === 'form') {
    if (S.ro) { location.hash = 'buyirtpalar'; return; }
    if (R.id) { const o = S.orders.get(R.id); if (!o) { app.innerHTML = empty('Буйыртпа табылмады', ''); mounted = key; return; } if (!S.form || S.form.id !== R.id) { S.form = formOf(o); formForce = true; } }
    else if (!S.form || S.form.id) { S.form = blankForm(); formForce = true; }
    if (mounted === key && !formForce) return; /* жазып атырғанда форма қайта сызылмайды */
    const keep = mounted === key ? scrollY : 0;
    if (ibOn() && !S.form.wh && !S.form.whSet) S.form.wh = whCur(IB.fil) || '';
    OQ.open = false; OQ.k = null;
    app.innerHTML = vForm(); mounted = key; formForce = false; updTotals(); scrollTo(0, keep);
    if (ibOn() && (!IBP || !whInfo(IB.fil)) && !oqBusy && !oqErr) oqLoad(false);
    return;
  }
  const ae = document.activeElement;
  if (mounted === key && ae && app.contains(ae)) {
    if (ae.matches('[data-q]') && LIST[R.r]) { const l = $('#vlist'); if (l) { l.innerHTML = LIST[R.r](R); return; } }
    if (R.r === 'sazlaw' && ae.matches('input,textarea,select')) return;
  }
  const same = mounted === key;
  app.innerHTML = VIEW[R.r](R);
  if (!same) scrollTo(0, 0);
  mounted = key;
};

const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); };
const note = t => { const e = $('#note'); e.textContent = t || ''; e.hidden = !t; };
const syncBadge = () => { const e = $('#sync'); e.textContent = S.mode === 'db' ? 'Бултта' : S.mode === 'local' ? 'Усы қурылмада' : ''; e.className = 'sync ' + S.mode; };

/* ================= диалоглар ================= */
const dlg = $('#dlg');
let dlgSubmit = null;
const openDlg = (html, onSubmit, cls = '') => {
  dlg.className = cls; dlg.innerHTML = html; dlgSubmit = onSubmit || null;
  if (!dlg.open) dlg.showModal();
  const f = $('[autofocus]', dlg); if (f) f.focus();
};
const closeDlg = () => { dlgSubmit = null; SND = null; DG = null; CACT = null; IPY = null; DOCD = null; MVS = null; PRS = null; TRS = null; CTS = null; CXS = null; IVS = null; if (dlg.open) dlg.close(); dlg.innerHTML = ''; };
dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
dlg.addEventListener('close', () => { dlgSubmit = null; dlg.innerHTML = ''; });
const dhead = t => `<div class="dh"><h2>${esc(t)}</h2><button type="button" class="ib" data-act="close" aria-label="Жабыў">${IC.x}</button></div>`;
const confirmDlg = (title, text, okLabel, fn, danger = true) => openDlg(`<form method="dialog" class="dform">${dhead(title)}${text ? `<p>${esc(text)}</p>` : ''}
  <div class="dbar"><button type="button" class="btn line" data-act="close">Жоқ</button><button type="submit" class="btn ${danger ? 'red' : 'dark'}" autofocus>${esc(okLabel)}</button></div></form>`, async () => { closeDlg(); await fn(); });

const logAdd = (o, s) => [...(o.log || []), { t: nowTs(), s }].slice(-40);
/* басқышты өзгертиў: күни, сааты ҳәм ким баратуғыны */
const stageDlg = (id, k, done) => {
  const o = S.orders.get(id); if (!o) return;
  const s = STK[k]; if (!s) return;
  const c = calc(o);
  if (k === 'done') {
    return confirmDlg('Буйыртпаны жабыў', (done ? done + '. ' : '') + (c.bal > 0 ? 'Дыққат: клиенттиң еле ' + moneyT(c.bal, curOf(o)) + ' қалдығы бар — ол «Қарызы бар» дизиминде қалады. ' : '') + 'Буйыртпа «Питти» деп белгиленеди.', 'Питти', () =>
      putOrder({ ...o, stage: 'done', doneAt: today(), log: logAdd(o, 'Буйыртпа питти') }), false);
  }
  if (k === 'new') return confirmDlg('«Жаңа» басқышына қайтарыў', 'Буйыртпа қайтадан «Жаңа» дизимине түседи. Белгиленген күнлер сақланады.', 'Қайтарыў', () => putOrder({ ...o, stage: 'new', log: logAdd(o, 'Басқыш: Жаңа') }), false);
  const cur = (o.dt && o.dt[k]) || '', same = o.stage === k;
  openDlg(`<form method="dialog" class="dform">${dhead(same ? s.dl : 'Басқыш: ' + s.t)}
    ${done ? `<p class="okline">${IC.ok}${esc(done)}. Енди кейинги басқыш — «${esc(s.t)}».</p>` : !same ? `<p>Буйыртпа «${esc(s.t)}» басқышына өтеди.</p>` : ''}
    <div class="grid">
      <label class="f"><span>${esc(s.dl)}</span><input type="date" id="d-date" name="date" value="${esc(cur)}" autofocus></label>
      ${k === 'make' ? '' : `<label class="f"><span>Саат</span><input type="time" id="d-time" name="time" value="${esc((o.tm && o.tm[k]) || '')}"></label>`}
      ${s.who ? `<label class="f wide"><span>${esc(s.who)}</span><select id="d-who" name="who">${optMasters(o.who && o.who[k])}</select></label>` : ''}
    </div>
    <div class="quick">${[[0, 'Бүгин'], [1, 'Ертең'], [2, 'Бүрсигүни'], [7, 'Бир ҳәптеден']].map(([n, t]) => `<button type="button" class="chip" data-act="setdate" data-v="${addDays(today(), n)}">${t}</button>`).join('')}</div>
    ${s.who && !masters().length ? '<p class="hint">Усталардың атларын «Сазлаў» бетинде жазып қойсаңыз, усы жерде таңлаўға болады.</p>' : ''}
    <div class="dbar"><button type="button" class="btn line" data-act="close">Бийкарлаў</button><button type="submit" class="btn red">Сақлаў</button></div></form>`,
  async fd => {
    const n = { ...o, stage: k, dt: { ...(o.dt || {}) }, tm: { ...(o.tm || {}) }, who: { ...(o.who || {}) } };
    const date = fd.get('date') || '', time = fd.get('time') || '', who = fd.get('who') || '';
    if (date) n.dt[k] = date; else delete n.dt[k];
    if (time && date) n.tm[k] = time; else delete n.tm[k];
    if (who) n.who[k] = who; else delete n.who[k];
    n.log = logAdd(o, (same ? s.dl : 'Басқыш: ' + s.t) + (date ? ' — ' + dHuman(date) + (time ? ', ' + time : '') : '') + (who ? ' (' + who + ')' : ''));
    closeDlg(); if (await putOrder(n)) toast(date ? s.t + ': ' + rel(date).toLowerCase() : 'Сақланды');
  });
};
/* төлем: буйыртпа валютасында ямаса басқа валютада (курс пенен) */
const payConv = (sum, pc, oc, rt) => (pc === oc ? sum : !(rt > 0) ? 0 : oc === 'USD' ? Math.round(sum / rt * 100) / 100 : Math.round(sum * rt));
const payHint = () => {
  const e = $('#d-conv', dlg); if (!e) return;
  const oc = e.dataset.cur, pc = $('#d-pcur', dlg).value, diff = pc !== oc;
  $('#d-ratew', dlg).hidden = !diff; $('#d-sumlab', dlg).textContent = 'Сумма, ' + CUR[pc];
  const v = payConv(n0($('#d-sum', dlg).value), pc, oc, n0($('#d-rate', dlg).value));
  e.hidden = !diff; e.textContent = diff ? (v > 0 ? 'Буйыртпа есабына ' + moneyT(v, oc) + ' болып жазылады.' : 'Курсты жазың.') : '';
};
const payDlg = id => {
  const o = S.orders.get(id); if (!o) return;
  const cu = curOf(o), c = calc(o), sug = c.overdue > 0 ? c.overdue : c.nextPay && o.pay === 'nasiya' ? c.nextPay.rem : Math.max(0, c.bal);
  openDlg(`<form method="dialog" class="dform">${dhead('Төлем қабыллаў')}
    <p>${esc(o.cname || '№ ' + o.no)} · қалдық <b class="num">${money(Math.max(0, c.bal), cu)}</b></p>
    <div class="grid">
      <label class="f wide"><span id="d-sumlab">Сумма, ${CUR[cu]}</span><input id="d-sum" name="sum" class="mny big" inputmode="decimal" autocomplete="off" value="${sug ? esc(fmtC(sug, cu)) : ''}" autofocus></label>
      <label class="f"><span>Қайсы валютада берди</span><select id="d-pcur" name="pcur">${CURS.map(x => `<option value="${x}"${x === cu ? ' selected' : ''}>${x === 'USD' ? 'Доллар, $' : 'Сум'}</option>`).join('')}</select></label>
      <label class="f" id="d-ratew" hidden><span>Курс: 1 $ = … сум</span><input id="d-rate" name="rate" class="mny" inputmode="numeric" autocomplete="off" value="${rate() ? esc(fmtN(rate())) : ''}"></label>
      <label class="f"><span>Күни</span><input type="date" id="d-pdate" name="date" value="${today()}"></label>
      <label class="f"><span>Қалай төленди</span><select id="d-how" name="how">${HOW.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></label>
      <label class="f wide"><span>Пикир</span><input id="d-pnote" name="note" autocomplete="off"></label>
    </div>
    <p class="hint" id="d-conv" data-cur="${cu}" hidden></p>
    ${c.bal > 0 && sug !== c.bal ? `<div class="quick"><button type="button" class="chip" data-act="setsum" data-v="${c.bal}" data-cur="${cu}">Қалдықтың ҳәммеси: ${money(c.bal, cu)}</button></div>` : ''}
    <div class="dbar"><button type="button" class="btn line" data-act="close">Бийкарлаў</button><button type="submit" class="btn red">Қабыллаў</button></div></form>`,
  async fd => {
    const raw = n0(fd.get('sum')), pc = fd.get('pcur') === 'USD' ? 'USD' : 'UZS', rt = n0(fd.get('rate'));
    if (!(raw > 0)) { toast('Сумманы жазың'); return; }
    if (pc !== cu && !(rt > 0)) { toast('Доллар курсын жазың'); const e = $('#d-rate', dlg); if (e) e.focus(); return; }
    const sum = payConv(raw, pc, cu, rt);
    const p = { id: uid(), date: fd.get('date') || today(), sum, how: fd.get('how') || 'naq', note: String(fd.get('note') || '').trim() };
    if (pc !== cu) p.orig = { sum: raw, cur: pc, rate: rt };
    const txt = moneyT(raw, pc) + (pc !== cu ? ' = ' + moneyT(sum, cu) : '');
    closeDlg();
    if (pc !== cu && rt !== rate() && !S.ro) putSettings({ rate: rt }); /* соңғы курс еслеп қалынады */
    if (await putOrder({ ...o, pays: [...(o.pays || []), p], log: logAdd(o, 'Төлем: ' + txt + ' (' + HOWT[p.how] + ')') })) toast('Төлем қабылланды: ' + txt);
  });
};
const callDlg = id => {
  const o = S.orders.get(id); if (!o) return;
  const has = o.call && o.call.date;
  openDlg(`<form method="dialog" class="dform">${dhead('Еслетпе')}
    <div class="grid">
      <label class="f wide"><span>Қашан еслетиў</span><input type="date" id="d-date" name="date" value="${esc(has ? o.call.date : addDays(today(), 1))}" autofocus></label>
      <label class="f wide"><span>Не ушын</span><input id="d-cnote" name="note" value="${esc((o.call && o.call.note) || '')}" placeholder="Мысалы: баҳаны айтыў, төлемди еслетиў" autocomplete="off"></label>
    </div>
    <div class="quick">${[[0, 'Бүгин'], [1, 'Ертең'], [3, '3 күннен'], [7, 'Бир ҳәптеден']].map(([n, t]) => `<button type="button" class="chip" data-act="setdate" data-v="${addDays(today(), n)}">${t}</button>`).join('')}</div>
    <div class="dbar">${has ? '<button type="button" class="btn ghost" data-act="callclear" data-id="' + esc(id) + '">Алып таслаў</button>' : ''}<span class="grow"></span><button type="button" class="btn line" data-act="close">Бийкарлаў</button><button type="submit" class="btn red">Сақлаў</button></div></form>`,
  async fd => {
    const date = fd.get('date'); if (!date) { toast('Күнин таңлаң'); return; }
    closeDlg(); if (await putOrder({ ...o, call: { date, note: String(fd.get('note') || '').trim() } })) toast('Еслетпе: ' + rel(date).toLowerCase());
  });
};

/* устаға ҳәм клиентке таяр текст */
const itemLines = o => (o.items || []).map((i, k) => `${k + 1}. ${i.name} — ${n0(i.qty)} дана${n0(i.w) && n0(i.h) ? ', ' + n0(i.w) + '×' + n0(i.h) + ' мм' : ''}${SIDET[i.side] ? ', ' + SIDET[i.side] : ''}${i.note ? ' (' + i.note + ')' : ''}`);
const masterText = o => {
  const c = calc(o), k = c.st.dl ? c.st.k : 'install', s = STK[k], d = o.dt && o.dt[k], t = o.tm && o.tm[k];
  return [
    `${S.settings.name} — ${s.t.toLowerCase()}`, `Буйыртпа № ${o.no}`,
    d ? `Күни: ${dLong(d)}${t ? ', саат ' + t : ''}` : 'Күни: еле белгиленбеген',
    `Клиент: ${o.cname || '—'}${o.cphone ? ', ' + telFmt(o.cphone) : ''}`,
    o.caddr ? `Мәнзил: ${o.caddr}` : '', '',
    ...(itemLines(o).length ? ['Есиклер:', ...itemLines(o)] : []),
    '', o.note ? 'Ескертиў: ' + o.note : '',
    '', c.bal > 0 ? `Клиенттен алынатуғын қалдық: ${moneyT(c.bal, curOf(o))}` : '',
  ].filter((x, i, a) => x !== '' || (i > 0 && a[i - 1] !== '')).join('\n').trim();
};
const clientText = o => {
  const c = calc(o), s = c.st;
  const when = c.sdate ? `${s.dl}: ${dLong(c.sdate)}${c.stime ? ', саат ' + c.stime : ''}.` : '';
  return [
    `Ассалаўма әлейкум${o.cname ? ', ' + o.cname : ''}! ${S.settings.name}.`, `Буйыртпаңыз № ${o.no}:`,
    ...itemLines(o), '',
    c.total ? `Жәми: ${moneyT(c.total, curOf(o))}. Төленди: ${moneyT(c.paid, curOf(o))}.${c.bal > 0 ? ' Қалдық: ' + moneyT(c.bal, curOf(o)) + '.' : ''}` : '',
    c.nextPay && o.pay === 'nasiya' ? `Кейинги төлем: ${dHuman(c.nextPay.date)} — ${moneyT(c.nextPay.rem, curOf(o))}.` : '',
    when, '', `Сораўлар болса: ${S.settings.phone}`,
  ].filter((x, i, a) => x !== '' || (i > 0 && a[i - 1] !== '')).join('\n').trim();
};
const shareDlg = (title, text, phone) => openDlg(`<div class="dform">${dhead(title)}
  <textarea id="shareTxt" rows="11" aria-label="Хабар тексти">${esc(text)}</textarea>
  <p class="hint">Текстти өзгертиўге болады. Көширип алып, Telegram ямаса WhatsApp'қа қойың.</p>
  <div class="dbar"><button type="button" class="btn red" data-act="copy">${IC.copy}Көширип алыў</button>
  <a class="btn line" id="shareTg" data-phone="${esc(tel(phone))}" href="${esc(tgUrl(text, phone))}" target="_blank" rel="noopener">${IC.tg}Telegram${phone ? '' : ' арқалы'}</a></div></div>`);
const tgUrl = (text, phone) => (tel(phone) ? 'https://t.me/' + tel(phone) + '?text=' + encodeURIComponent(text) : 'https://t.me/share/url?url=' + encodeURIComponent(S.settings.name) + '&text=' + encodeURIComponent(text));

/* ================= iBox ================= */
/* iBox-қа тек сайттағы нусқадан шығыўға болады: Claude ишиндеги бет басқа сайтларға жибере алмайды */
const SITE = 'https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/buyirtpa/';
const FRAMED = (() => { try { return window.top !== window; } catch (e) { return true; } })();
const IBX = window.IBX, IB_CAN = !IN_CLAUDE && !FRAMED && !!IBX;
const IBK = LKEY + '-ib', IBPK = LKEY + '-ibp', IBP_TTL = 6 * 3600e3;
/* усы қурылмада тек кириў белгиси (token) ҳәм анықламалар сақланады, парол сақланбайды */
let IB = (() => { try { const x = JSON.parse(localStorage.getItem(IBK) || '{}'); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } })();
let IBP = null, ibBusy = '';
const saveIb = () => { try { localStorage.setItem(IBK, JSON.stringify(IB)); } catch (e) { /* */ } };
const ibOn = () => IB_CAN && !!IB.token;
const ibOpt = () => ({ host: IB.host, token: IB.token, filial: IB.fil });
const IB_MSG = {
  login: 'Логин ямаса парол қәте.', host: 'iBox мәнзили қәте. Мысалы: neodoors.ibox.io',
  auth: 'iBox кириўи ескирген — қайта кириң.', perm: 'Бул логинге iBox-та буған рухсат берилмеген.',
  net: 'iBox-қа қосылып болмады. Интернетти тексериң.', timeout: 'iBox узақ жуўап бермеди. Қайта урынып көриң.',
  pay: 'iBox есабыңыздың төлеми тоқтаған.', shape: 'iBox күтилмеген жуўап қайтарды.', none: 'iBox-та бундай бет табылмады.',
};
const ibMsg = e => (e && IB_MSG[e.ib]) || ('iBox қәтеси' + (e && e.status ? ' (' + e.status + ')' : '') + (e && e.info ? ': ' + e.info : '.'));
const ibFail = e => { if (e && e.ib === 'auth') { IB = { host: IB.host, login: IB.login }; IBP = null; saveIb(); } toast(ibMsg(e)); refresh(); };
/* филиаллар, валюталар ҳәм категориялар iBox-тан алынады */
const ibSync = async quiet => {
  if (!ibOn() || ibBusy) return false;
  ibBusy = 'sync'; refresh();
  try {
    const inf = await IBX.info({ host: IB.host, token: IB.token });
    const def = inf.filials.find(f => String(f.id) === String(inf.def)) || inf.filials[0];
    IB.user = inf.user || IB.login; IB.filials = inf.filials; IB.base = inf.base; IB.fil = (inf.filials.find(f => MY_SHOP.test(f.name)) || def || {}).id ?? '';
    const [curs, cats] = await Promise.all([IBX.currencies(ibOpt(), inf), IBX.categories(ibOpt())]);
    if (!IB.base) IB.base = CURS.find(c => curs[c] && curs[c].base) || '';
    if (curs.USD && IB.base !== 'USD') { try { const r = await IBX.rateNear(ibOpt(), curs.USD.id); if (r) curs.USD.rate = r.type === -1 ? 1 / r.rate : r.rate; } catch (e) { if (e.ib === 'auth') throw e; } }
    IB.curs = curs; IB.cats = cats; IB.at = Date.now(); saveIb();
    const names = inf.filials.map(f => f.name).join(', '), patch = {};
    if (names && names !== (S.settings.filials || '')) patch.filials = names;
    if (curs.USD && curs.USD.rate > 0 && curs.USD.rate !== rate()) patch.rate = Math.round(curs.USD.rate);
    if (Object.keys(patch).length && !S.ro) await putSettings(patch);
    if (!quiet) toast('iBox-тан алынды: ' + inf.filials.length + ' филиал, ' + cats.length + ' категория');
    return true;
  } catch (e) { if (!quiet || e.ib === 'auth') ibFail(e); return false; } finally { ibBusy = ''; refresh(); }
};
const ibLoginDlg = () => {
  if (!IB_CAN) return;
  openDlg(`<form method="dialog" class="dform">${dhead('iBox-қа кириў')}
    <p class="hint">iBox-тағы логин ҳәм паролыңызды жазың. Парол тек iBox сайтына жибериледи ҳәм ҳеш жерде сақланбайды: усы қурылмада тек кириў белгиси қалады.</p>
    <div class="grid">
      <label class="f wide"><span>Логин</span><input id="ib-login" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(IB.login || '')}"${IB.login ? '' : ' autofocus'}></label>
      <label class="f wide"><span>Парол</span><input id="ib-pass" name="password" type="password" autocomplete="current-password"${IB.login ? ' autofocus' : ''}></label>
      <label class="f wide"><span>iBox мәнзили</span><input id="ib-host" name="host" autocapitalize="none" spellcheck="false" value="${esc(IB.host || IBX.DEF_HOST)}"></label>
    </div>
    <p class="bad" id="ib-err" hidden></p>
    <div class="dbar"><button type="button" class="btn line" data-act="close">Бийкарлаў</button><button type="submit" class="btn red" id="ib-go">Кириў</button></div></form>`,
  async fd => {
    const go = $('#ib-go', dlg), er = $('#ib-err', dlg); if (!go || go.disabled) return;
    const login = String(fd.get('username') || '').trim(), password = String(fd.get('password') || '');
    const host = String(fd.get('host') || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, '');
    const fail = m => { er.textContent = m; er.hidden = false; };
    if (!login) return void $('#ib-login', dlg).focus();
    if (!password) return void $('#ib-pass', dlg).focus();
    if (!IBX.HOST_RE.test(host)) return fail(IB_MSG.host);
    go.disabled = true; go.textContent = 'Кирип атыр…'; er.hidden = true;
    try {
      const token = await IBX.login(host, login, password);
      IB = { host, login, token }; IBP = null; try { localStorage.removeItem(IBPK); } catch (e) { /* */ }
      IBD = null; ibdErr = ''; KR.clear(); SK.clear(); SL.clear(); try { localStorage.removeItem(IBDK); } catch (e) { /* */ }
      saveIb(); closeDlg(); toast('iBox-қа кирилди'); mounted = ''; ibSync();
    } catch (e) { if (go.isConnected) { fail(ibMsg(e) + (e && e.ib === 'login' && e.info ? ' iBox жуўабы: ' + e.info : '')); go.disabled = false; go.textContent = 'Кириў'; } }
  });
};
const ibLogout = () => confirmDlg('iBox-тан шығыў', 'Усы қурылмада iBox кириўи өшириледи. Буйыртпалар ҳәм филиал атлары программада қалады.', 'Шығыў', async () => {
  if (IB.token) IBX.logout(ibOpt());
  IB = { host: IB.host, login: IB.login, ...(IB.xdir ? { xdir: IB.xdir } : {}), ...(IB.dwh ? { dwh: IB.dwh } : {}) }; IBP = null; IBD = null; KR.clear(); SK.clear(); SL.clear(); saveIb(); try { localStorage.removeItem(IBPK); localStorage.removeItem(IBDK); } catch (e) { /* */ }
  toast('iBox-тан шығылды'); mounted = ''; refresh();
});
const agoT = ms => { const d = new Date(ms); return (dstr(d) === today() ? 'бүгин ' : dHuman(dstr(d)) + ', ') + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const ibCard = () => {
  if (!IB_CAN) return `<section class="card"><h2>iBox</h2><p class="hint">iBox пенен байланыс тек программаның сайттағы нусқасында ислейди: Claude ишиндеги бет басқа сайтларға жибере алмайды.</p>
    <p class="hint">Сайттағы нусқа: <a href="${SITE}" target="_blank" rel="noopener">${SITE.replace('https://', '')}</a></p></section>`;
  if (!IB.token) return `<section class="card"><h2>iBox</h2><p class="hint">iBox-қа кирсеңиз, филиаллар, товар категориялары, товарлар ҳәм баҳалар (сум ҳәм доллар) iBox-тан алынады, ал буйыртпаны бир түйме менен iBox-қа «Заказ» етип жибериўге болады.</p>
    <div class="row"><button type="button" class="btn dark" data-act="iblogin">iBox-қа кириў</button></div></section>`;
  const cu = IB.curs || {}, curT = CURS.filter(c => cu[c]).map(c => CUR[c] + (c === 'USD' && cu[c].rate ? ' (курс ' + fmtN(cu[c].rate) + ')' : '')).join(', ');
  return `<section class="card"><h2>iBox</h2>
    <dl class="kv">
      <div><dt>Пайдаланыўшы</dt><dd>${esc(IB.user || IB.login || '')} · ${esc(IB.host || '')}</dd></div>
      <div><dt>Филиаллар</dt><dd>${(IB.filials || []).length ? esc(IB.filials.map(f => f.name).join(', ')) : '—'}</dd></div>
      <div><dt>Категориялар</dt><dd>${(IB.cats || []).length ? esc(IB.cats.length + ': ' + IB.cats.slice(0, 8).map(c => c.name).join(', ') + (IB.cats.length > 8 ? ' …' : '')) : '—'}</dd></div>
      <div><dt>Валюталар</dt><dd>${esc(curT || '—')}</dd></div>
      ${IB.at ? `<div><dt>Жаңаланды</dt><dd>${esc(agoT(IB.at))}</dd></div>` : ''}
    </dl>
    <div class="row"><button type="button" class="btn line" data-act="ibsync"${ibBusy ? ' disabled' : ''}>${ibBusy === 'sync' ? 'Алынып атыр…' : 'iBox-тан жаңалаў'}</button><button type="button" class="btn line" data-act="ibdiag">iBox-та не барын көриў</button><button type="button" class="btn ghost" data-act="iblogout">Шығыў</button></div></section>`;
};
/* ---------- iBox қарызлары: клиентлердиң бизге қарызы («Должники») ---------- */
const IBDK = LKEY + '-ibd', IBD_TTL = 10 * 60e3;
let IBD = (() => { try { const x = JSON.parse(localStorage.getItem(IBDK) || 'null'); return x && Array.isArray(x.list) ? x : null; } catch (e) { return null; } })();
let ibdBusy = false, ibdErr = '';
const debtFil = () => { const f = (IB.filials || []).find(x => String(x.id) === String(S.dfil)); return f ? f.id : IB.fil; };
/* дүкан = iBox склады. Таңлаў қурылмада сақланады; басында — логинниң өз склады ямаса «Ақ дүкан» */
const MY_SHOP = /а[қк]\s*-?\s*д[уү]к[аә]н/i;
const whInfo = fil => (IB.whs || {})[fil];
const whList = fil => (whInfo(fil) || {}).list || [];
const whCur = fil => {
  const w = whInfo(fil); if (!w) return null;
  const l = w.list || [], sv = (IB.dwh || {})[fil], has = id => l.some(x => String(x.id) === String(id));
  if (sv === 'all') return '';
  if (sv && has(sv)) return String(sv);
  if (l.length > 1 && w.def != null && has(w.def)) return String(w.def);
  const mine = l.length > 1 ? l.find(x => MY_SHOP.test(x.name)) : null;
  if (mine) return String(mine.id);
  /* логин тек бир складты көрсе — ол усы логинниң дүканы (iBox қарызларды өзи бөлмейди) */
  if (l.length === 1) return String(l[0].id);
  return '';
};
const whObj = fil => { const id = whCur(fil); return id ? whList(fil).find(x => String(x.id) === id) || null : null; };
const whEnsure = async (o, fil, force) => {
  const w0 = whInfo(fil);
  if (!force && w0 && Date.now() - w0.at < (w0.err ? 60e3 : 12 * 3600e3)) return;
  const w = { at: Date.now(), list: (w0 && w0.list) || [], def: w0 ? w0.def ?? null : null };
  /* склад дизими ҳәм логин мағлыўматы бөлек: бири алынбаса, екиншиси қалады */
  const [l, inf] = await Promise.all([IBX.warehouses(o).then(v => ({ v }), e => ({ e })), IBX.info(o).then(v => ({ v }), e => ({ e }))]);
  for (const x of [l, inf]) if (x.e && x.e.ib === 'auth') throw x.e;
  if (l.v) w.list = l.v.map(x => ({ id: x.id, name: x.name })); else w.err = ibMsg(l.e);
  if (inf.v) w.def = inf.v.cfg.wh ?? null;
  IB.whs = { ...(IB.whs || {}), [fil]: w }; saveIb();
};
/* дүкан түймелери шықпаса — себеби ҳәм тексериў түймеси */
const shopWhy = fil => {
  const w = whInfo(fil); if (!w) return '';
  const l = w.list || [];
  if (l.length) return '';
  return `<div class="card note"><p><b>Дүкан бойынша бөлинбеди.</b></p><p class="hint">${w.err ? 'iBox складлар дизимин бермеди: ' + esc(w.err) : 'iBox бул логинге ҳеш бир склад көрсетпеди.'}</p>
    <div class="row"><button type="button" class="btn dark" data-act="ibdiag">iBox-та не барын көриў</button></div></div>`;
};
let DG = null;
const dgList = (t, x, def) => {
  const hit = n => MY_SHOP.test(n) || (DG.q.length > 1 && norm(n).includes(norm(DG.q)));
  return `<div><dt>${t}</dt><dd>${!x ? 'алынбады' : x.err ? 'алынбады — ' + esc(ibMsg(x.err)) : !x.list.length ? 'жоқ' : x.list.length + ': ' + x.list.slice(0, 40).map(i => (hit(i.name) ? '<mark>' : '') + esc(i.name) + (def != null && String(i.id) === String(def) ? ' (логинниң өзиники)' : '') + (hit(i.name) ? '</mark>' : '')).join(', ') + (x.list.length > 40 ? ' …' : '')}</dd></div>`;
};
const dgFill = () => {
  const b = $('#dg-body'); if (!b || !DG) return;
  if (DG.busy) { b.innerHTML = '<p class="none"><span class="spin"></span> iBox-тан алынып атыр…</p>'; return; }
  if (DG.err) { b.innerHTML = `<p class="bad">${esc(DG.err)}</p>`; return; }
  const d = DG.d, has = (x, n) => x && x.list && x.list.some(i => MY_SHOP.test(i.name) || (DG.q.length > 1 && norm(i.name).includes(norm(DG.q))));
  const where = [has(d.filials && { list: d.filials }) && 'филиал', has(d.wh) && 'склад', has(d.box) && 'касса', has(d.cat) && 'клиент категориясы', has(d.cli) && 'клиент'].filter(Boolean);
  b.innerHTML = `<p><b>${where.length ? '«' + esc(DG.q) + '» iBox-та табылды: ' + where.join(', ') + '.' : '«' + esc(DG.q) + '» деген ат iBox-та табылмады.'}</b></p>
    <dl class="kv">
      <div><dt>Логин</dt><dd>${esc(d.user || IB.user || IB.login || '')}</dd></div>
      ${dgList('Филиаллар', d.filials ? { list: d.filials } : null, d.defFil)}${dgList('Складлар', d.wh, d.defWh)}${dgList('Кассалар', d.box)}${dgList('Клиент категориялары', d.cat)}${dgList('Усы атлы клиентлер', d.cli)}
    </dl>${d.shape ? `<details open><summary>Аккаунт дүзилиси</summary><pre class="dgraw">${esc(JSON.stringify(d.shape, null, 1).replace(/\n\s*/g, ' ').slice(0, 2600))}</pre></details>` : ''}${dgProbeHtml()}<p class="hint">Усы терезениң скриншотын жиберсеңиз, программа дүканыңызды дурыс айыратуғын болады. Бул жерде тек атлар көрсетиледи, iBox-та ҳеш нәрсе өзгермейди.</p>`;
};
const dgProbe = async () => {
  if (!ibOn() || !DG || DG.pbusy) return;
  DG.pbusy = true; dgFill();
  try { DG.probe = await IBX.probe({ host: IB.host, token: IB.token, filial: debtFil() }); }
  catch (e) { if (!DG) return; DG.pbusy = false; if (e.ib === 'auth') { closeDlg(); return ibFail(e); } DG.probe = []; return dgFill(); }
  if (!DG) return;
  DG.pbusy = false; dgFill();
};
const dgProbeHtml = () => (DG.pbusy ? '<p class="none"><span class="spin"></span> Тексерилип атыр…</p>' : DG.probe ? `<pre class="dgraw">${esc(DG.probe.map(x => x.p + ' — ' + (x.ok ? 'бар (' + x.n + '): ' + x.keys.join(', ') : 'жоқ ' + x.st)).join('\n'))}</pre>` : '<div class="row"><button type="button" class="btn line" data-act="dgprobe">Ҳүжжет түрлерин тексериў</button></div><p class="hint">Төлем, приход ҳәм көшириўди қосыў ушын iBox-та қандай ҳүжжет дизимлери бар екени керек. Тек оқылады, ҳеш нәрсе жазылмайды.</p>');
const dgRun = async () => {
  if (!ibOn() || !DG || DG.busy) return;
  DG.q = (($('#dg-q') || {}).value || DG.q).trim() || 'Ақ дүкан'; DG.busy = true; DG.err = ''; dgFill();
  try { DG.d = await IBX.diag({ host: IB.host, token: IB.token, filial: debtFil() }, DG.q); await whEnsure({ host: IB.host, token: IB.token, filial: debtFil() }, debtFil(), true); }
  catch (e) { if (!DG) return; DG.busy = false; if (e.ib === 'auth') { closeDlg(); return ibFail(e); } DG.err = ibMsg(e); return dgFill(); }
  if (!DG) return;
  DG.busy = false; dgFill();
};
const ibDiagDlg = () => {
  if (!ibOn()) return;
  DG = { q: 'Ақ дүкан', busy: false, err: '', d: null };
  openDlg(`<form method="dialog" class="dform">${dhead('iBox-та не бар')}<div class="grid"><label class="f wide"><span>Дүканыңыздың iBox-тағы аты</span><input type="text" id="dg-q" value="Ақ дүкан" autocomplete="off"></label></div><div class="row"><button type="submit" class="btn dark">Излеў</button></div><div id="dg-body"></div></form>`, () => dgRun(), 'wide');
  dgRun();
};
const shopChips = fil => {
  const l = whList(fil), wh = whCur(fil) || '';
  if (!l.length) return '';
  return `<div class="chips" role="group" aria-label="Дүкан">${l.map(x => `<button type="button" class="chip${String(x.id) === wh ? ' on' : ''}" data-act="dwh" data-f="${esc(fil)}" data-v="${esc(x.id)}" aria-pressed="${String(x.id) === wh}">${esc(x.name)}</button>`).join('')}<button type="button" class="chip${wh ? '' : ' on'}" data-act="dwh" data-f="${esc(fil)}" data-v="all" aria-pressed="${!wh}">Ҳәмме дүкан (общий)</button></div>`;
};
const debtWhs = () => whList(debtFil());
const debtWh = () => whCur(debtFil());
/* «Дүкан» iBox-та склад болмаўы мүмкин: территория, клиент категориясы, офис ямаса жуўаплы сатыўшы.
   Усылардың дизими алынады; «Ақ дүкан» аты складларда жоқ, бирақ усыларда бар болса — өзи таңланады. */
const SPL_T = { d: ['Территория', 'outlet_district', 'outlet_district_ids'], c: ['Клиент категориясы', 'outlet_category', 'outlet_category_ids'], f: ['Офис', 'filial_office', 'office.id'], u: ['Жуўаплы сатыўшы', 'user_user', 'sales_user.id'] };
const splLists = fil => (IB.spl || {})[fil] || null;
const splEnsure = async (o, fil) => {
  const x = splLists(fil); if (x && Date.now() - x.at < 12 * 3600e3) return;
  const soft = p => p.catch(e => { if (e.ib === 'auth') throw e; return []; });
  const [d, c, f, u] = await Promise.all(Object.keys(SPL_T).map(k => soft(IBX.dir(o, SPL_T[k][1]))));
  IB.spl = { ...(IB.spl || {}), [fil]: { at: Date.now(), d, c, f, u } }; saveIb();
};
const splCur = fil => {
  const L = splLists(fil); if (!L) return null;
  const sv = (IB.dsp || {})[fil];
  if (sv) { if (!sv.t || !SPL_T[sv.t]) return null; const it = (L[sv.t] || []).find(x => String(x.id) === String(sv.id)); return it ? { t: sv.t, id: it.id, name: it.name } : null; }
  /* iBox-та клиентлер дүкан бойынша категорияға («клиент Ак Дукан») бөлинген: бул iBox-тың өз «Должники» дизими менен бирдей шығады, сонлықтан складтан алдын турады */
  const hasWh = whList(fil).some(w => MY_SHOP.test(w.name));
  for (const t of ['c', 'd', 'f', 'u']) { if (hasWh && t !== 'c' && t !== 'd') continue; const it = (L[t] || []).find(x => MY_SHOP.test(x.name)); if (it) return { t, id: it.id, name: it.name, auto: true }; }
  return null;
};
const debtKey = () => { const sp = splCur(debtFil()); return sp ? 's:' + sp.t + ':' + sp.id : debtWh(); };
const splBar = fil => {
  const L = splLists(fil); if (!L) return '';
  const ts = Object.keys(SPL_T).filter(t => (L[t] || []).length); if (!ts.length) return '';
  const sv = (IB.dsp || {})[fil], sp = splCur(fil), t = sp ? sp.t : sv && sv.t && ts.includes(sv.t) ? sv.t : '';
  return `<div class="spl"><label><span>Қарызды басқаша бөлиў:</span><select id="spl-t" data-f="${esc(fil)}"><option value="">Склад бойынша</option>${ts.map(k => `<option value="${k}"${k === t ? ' selected' : ''}>${SPL_T[k][0]} (${L[k].length})</option>`).join('')}</select></label>
    ${t ? `<label><span>${SPL_T[t][0]}:</span><select id="spl-v" data-f="${esc(fil)}" data-t="${t}"><option value="">таңлаң</option>${L[t].map(x => `<option value="${esc(x.id)}"${sp && String(sp.id) === String(x.id) ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}</div>`;
};
const debtOk = () => !!IBD && IBD.host === IB.host && String(IBD.fil) === String(debtFil()) && debtWh() !== null && String(IBD.wh || '') === debtKey();
const ibDebts = async () => {
  if (!ibOn() || ibdBusy) return;
  const fil = debtFil();
  ibdBusy = true; ibdErr = ''; refresh();
  try {
    const o = { host: IB.host, token: IB.token, filial: fil };
    await whEnsure(o, fil); await splEnsure(o, fil);
    const sp = splCur(fil), wh = sp ? 's:' + sp.t + ':' + sp.id : debtWh() || '', cur = IB.base || 'UZS';
    let r;
    /* дүкан бойынша алынбаса (рухсат жоқ ҳ.т.б.) — қәте орнына улыўма дизим ҳәм себеби */
    const one = async () => (sp ? (sp.t === 'd' || sp.t === 'c' ? { list: await IBX.debtors(o, cur, { [SPL_T[sp.t][2]]: [sp.id] }, [1]) } : IBX.shopDebts(o, sp.id, cur, SPL_T[sp.t][2])) : IBX.shopDebts(o, whObj(fil).id, cur));
    if (wh) { try { r = await one(); } catch (e) { if (e.ib === 'auth') throw e; r = { list: await IBX.debtors(o, cur, null, [1]), fb: ibMsg(e) }; } }
    else r = { list: await IBX.debtors(o, cur, null, [1]) };
    IBD = { host: IB.host, fil, wh, sp: sp ? { t: sp.t, name: sp.name, auto: !!sp.auto } : null, at: Date.now(), list: r.list, gone: r.gone || 0, cut: r.cut || 0, checked: r.checked !== false, fb: r.fb || '', st: r.st || null };
    try { localStorage.setItem(IBDK, JSON.stringify(IBD)); } catch (e) { /* */ }
  } catch (e) { if (e.ib === 'auth') { ibdBusy = false; return ibFail(e); } ibdErr = ibMsg(e); }
  ibdBusy = false; mounted = ''; refresh();
};
const debtW = d => n0(d.bal.UZS) + n0(d.bal.USD) * (rate() || 12800);
const debtSum = l => l.reduce((m, d) => { for (const c in d.bal) addCur(m, c, d.bal[c]); return m; }, {});
const debtT = d => Object.keys(d.bal).sort((a, b) => (a === 'USD') - (b === 'USD')).map(c => moneyT(d.bal[c], c === 'USD' ? 'USD' : 'UZS') + (CUR[c] ? '' : ' ' + c)).join(' · ');
/* биз қарыз болған жеткерип бериўшилер (iBox «Кредиторы») — пүткил филиал бойынша */
const CRD = new Map();
let crdBusy = false;
const crdKey = () => IB.host + '|' + debtFil();
const crdLoad = async () => {
  if (!ibOn() || crdBusy) return;
  const k = crdKey(); crdBusy = true; refresh();
  try { CRD.set(k, { at: Date.now(), list: await IBX.creditors({ host: IB.host, token: IB.token, filial: debtFil() }, IB.base || 'UZS') }); }
  catch (e) { crdBusy = false; if (e.ib === 'auth') return ibFail(e); CRD.set(k, { at: Date.now(), err: ibMsg(e) }); mounted = ''; return refresh(); }
  crdBusy = false; mounted = ''; refresh();
};
/* ---------- iBox-тағы «Должники» бетиндей кесте: Клиент · Баланс · Телефон · Создал · Дата последней оплаты ---------- */
const MON_RU = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
const dIbox = s => { if (!s) return ''; const d = parseD(s); return String(d.getDate()).padStart(2, '0') + ' ' + MON_RU[d.getMonth()] + ' ' + d.getFullYear(); };
// iBox сыяқлы сан: «-10 556 632», «-194.17», «-77.4»
const ibxNum = (n, sign) => { const [a, b] = (Math.round(Math.abs(n) * 100) / 100).toFixed(2).split('.'); return sign + a.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (+b ? '.' + b.replace(/0$/, '') : ''); };
const ibxCurs = bal => Object.keys(bal).sort((a, b) => (a === 'USD') - (b === 'USD') || a.localeCompare(b));
const ibxBal = (bal, sign) => ibxCurs(bal).map(c => `<span class="dtb-bal">${ibxNum(bal[c], sign)}<small>${esc(c || '')}</small></span>`).join('');
const IBX_IC = {
  ava: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="3.6"/><path d="M5 19.5c0-3.6 3.1-5.6 7-5.6s7 2 7 5.6z"/></svg>',
  act: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12.5A8 8 0 1 1 12 4"/><path d="M12 8v4.5l3 2"/><path d="M19 2v6M16 5h6"/></svg>',
  pay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h8"/><path d="M3 10h18"/><path d="M19 15v6M16 18h6"/></svg>',
  tg: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path fill="#fff" d="M17.4 7.2 5.7 11.7c-.6.2-.6.8 0 1l2.9.9 1.1 3.5c.1.4.6.5.9.2l1.7-1.6 3 2.2c.4.3.9.1 1-.4l1.9-9.4c.1-.7-.3-1.1-.8-.9zM9.4 13.4l5.6-3.6-4.3 4.3-.2 2.1z"/></svg>'
};
const ibxSortL = (l, w) => {
  const k = S.dsort || '', dir = k.endsWith('-') ? -1 : 1, f = k.replace('-', '');
  if (!f) return l;
  const v = { name: d => norm(d.name), bal: w, date: d => d.date || d.d0 || '', by: d => norm(d.by || (d.who || []).join(', ')), phone: d => digits(d.phone) }[f];
  return v ? l.slice().sort((a, b) => { const x = v(a), y = v(b); return (x < y ? -1 : x > y ? 1 : 0) * dir; }) : l;
};
// o: {all — толық дизим, cred — биз қарызбыз (белгисиз минус ҳәм қызыл рең жоқ), acts — қатар түймелери}
const ibxTable = (l, o) => {
  const sign = o.cred ? '' : '-', sum = debtSum(l), th = (k, t, c = '') => { const on = (S.dsort || '').replace('-', '') === k; return `<th${c ? ` class="${c}"` : ''} aria-sort="${on ? (S.dsort.endsWith('-') ? 'descending' : 'ascending') : 'none'}"><button type="button" data-act="dsort" data-v="${k}">${t}${on ? `<i>${S.dsort.endsWith('-') ? '↓' : '↑'}</i>` : ''}</button></th>`; };
  return `<div class="dtb${o.cred ? ' cred' : ''}"><div class="dtb-scroll"><table>
    <thead><tr>${th('name', o.cred ? 'Поставщик' : 'Клиент')}${th('bal', 'Баланс')}${th('phone', 'Основной номер телефона')}${th('by', 'Создал')}${th('date', 'Дата последней оплаты')}<th class="dtb-a"><span class="vh">Ҳәрекетлер</span></th></tr></thead>
    <tbody>${l.map(d => { const v = esc(d.id ?? 'i' + o.all.indexOf(d)), ph = telFmt(d.phone) || d.phone; return `<tr>
      <td class="dtb-n"><div><span class="dtb-ava">${IBX_IC.ava}</span><span>${o.acts ? `<button type="button" data-act="debtact" data-v="${v}" title="Клиенттиң есап-кесабы (акт сверки)">${esc(d.name)}</button>` : `<b>${esc(d.name)}</b>`}${d.n ? `<small>${d.n} төленбеген сатыў</small>` : ''}</span></div></td>
      <td class="dtb-b">${ibxBal(d.bal, sign)}</td>
      <td class="dtb-p">${d.phone ? `<a href="tel:${esc(tel(d.phone) || d.phone)}">${esc(ph)}</a>` : ''}</td>
      <td class="dtb-u">${esc(d.by || (d.who && d.who.length ? d.who.join(', ') : ''))}</td>
      <td class="dtb-d">${esc(dIbox(d.date))}</td>
      <td class="dtb-a">${o.acts ? `<button type="button" class="a1" data-act="debtact" data-v="${v}" title="Есап-кесап (акт сверки)" aria-label="Есап-кесап: ${esc(d.name)}">${IBX_IC.act}</button><button type="button" class="a2" data-act="paydlg" data-v="${v}" title="Төлем қабыллаў" aria-label="Төлем қабыллаў: ${esc(d.name)}">${IBX_IC.pay}</button><button type="button" class="a3" data-act="debtmsg" data-v="${v}" title="Клиентке хабар жазыў" aria-label="Клиентке хабар: ${esc(d.name)}">${IBX_IC.tg}</button>` : ''}</td></tr>`; }).join('')}</tbody>
    <tfoot><tr><td></td><td class="dtb-b">${ibxBal(sum, sign)}</td><td colspan="4"></td></tr></tfoot></table></div>
    <div class="dtb-foot">Всего - ${l.length}${l.length !== o.all.length ? ` <small>(${o.all.length} ишинен)</small>` : ''}</div></div>`;
};
const lCred = () => {
  const d = CRD.get(crdKey());
  if (!d) return '<p class="none"><span class="spin"></span> iBox-тан алынып атыр…</p>';
  if (d.err) return `<div class="card"><p class="bad">${esc(d.err)}</p><div class="row"><button type="button" class="btn dark" data-act="crdreload">Қайта урыныў</button></div></div>`;
  if (!d.list.length) return empty('Қарызымыз жоқ', 'iBox-та биз қарыз болған жеткерип бериўши табылмады.');
  const l = ibxSortL(d.list.filter(x => match(x.name + ' ' + x.phone + ' ' + digits(x.phone), S.dq)), debtW);
  if (!l.length) return '<p class="none">Табылмады.</p>';
  return ibxTable(l, { all: d.list, cred: true });
};
const dSeg = () => `<div class="seg" role="group" aria-label="Қарыз түри">${[['c', 'Бизге қарыз'], ['s', 'Биз қарызбыз']].map(([k, t]) => `<button type="button" class="${S.dside === k ? 'on' : ''}" data-act="dside" data-v="${k}" aria-pressed="${S.dside === k}">${t}</button>`).join('')}</div>`;
const vCred = head => {
  const d = CRD.get(crdKey()), fl = IB.filials || [], ok = d && d.list;
  if (!crdBusy && (!d || Date.now() - d.at > IBD_TTL)) setTimeout(crdLoad, 0);
  return `${head('Жеткерип бериўшилерге бизиң қарызымыз' + (d ? ' · жаңаланды ' + esc(agoT(d.at)) : ''))}<div class="acts"><button type="button" class="btn line" data-act="crdreload"${crdBusy ? ' disabled' : ''}>${crdBusy ? 'Алынып атыр…' : 'Жаңалаў'}</button></div></div>
  <div class="vhead">${dSeg()}</div>
  <div class="vhead">
    ${fl.length > 1 ? `<div class="chips" role="group" aria-label="Филиал">${fl.map(f => `<button type="button" class="chip${String(f.id) === String(debtFil()) ? ' on' : ''}" data-act="dfil" data-v="${esc(f.id)}">${esc(f.name)}</button>`).join('')}</div>` : ''}
    ${ok ? `<label class="search">${IC.search}<input type="search" id="dq" data-q="dq" value="${esc(S.dq)}" placeholder="Поиск" autocomplete="off" aria-label="Излеў"></label>` : ''}
  </div>
  <div id="vlist">${lCred()}</div>
  <p class="foot">Дизим iBox-тағы «Кредиторы» бетинен алынады ҳәм пүткил филиал бойынша көрсетиледи — iBox оны дүкан бойынша бөлмейди. Программа iBox-та бул жерде ҳеш нәрсе өзгертпейди.</p>`;
};
const lDebts = () => {
  if (S.dside === 's') return lCred();
  if (!debtOk()) return ibdBusy ? '<p class="none"><span class="spin"></span> iBox-тан қарызлар алынып атыр…</p>' : '';
  if (!IBD.list.length) return empty('Қарыз жоқ', IBD.wh ? 'iBox-та бул дүканда төленбеген сатыў табылмады.' : 'iBox-та қарызы бар клиент табылмады.');
  // тәртиби iBox «Должники» бетиндегидей (iBox берген тәртипте); баған атын басса — сол бойынша
  const l = ibxSortL(IBD.list.filter(d => match(d.name + ' ' + d.phone + ' ' + digits(d.phone) + ' ' + (d.by || ''), S.dq)), debtW);
  if (!l.length) return '<p class="none">Табылмады.</p>';
  return ibxTable(l, { all: IBD.list, acts: true });
};
const vDebts = () => {
  const head = sub => `<div class="head"><div><h1>${S.dside === 's' ? 'Кредиторы' : 'Должники'}</h1><p>${sub}</p></div>`;
  if (!IB_CAN) return head('Клиентлердиң бизге қарызы') + `</div>${empty('Бул жерде көринбейди', 'iBox-қа тек программаның сайттағы нусқасынан шығыўға болады. Қарызларды көриў ушын сайттағы нусқаны ашың.', `<div class="row"><a class="btn red" href="${SITE}#qarizlar" target="_blank" rel="noopener">Сайттағы нусқаны ашыў</a></div>`)}`;
  if (!IB.token) return head('Клиентлердиң бизге қарызы') + `</div>${empty('Дәслеп iBox-қа кириң', 'iBox-тағы логин ҳәм паролыңыз бенен кирсеңиз, қарызы бар клиентлер усы жерде шығады.', '<div class="row"><button type="button" class="btn red" data-act="iblogin">iBox-қа кириў</button></div>')}`;
  if (S.dside === 's') return vCred(head);
  const ok = debtOk();
  if (!ibdBusy && !ibdErr && (!ok || Date.now() - IBD.at > IBD_TTL || !splLists(debtFil()))) setTimeout(ibDebts, 0);
  const sp = splCur(debtFil()), bar = splBar(debtFil());
  const fl = IB.filials || [], sum = ok ? debtSum(IBD.list) : {}, whs = debtWhs(), wh = sp ? 's:' + sp.t + ':' + sp.id : debtWh() || '', whN0 = sp ? sp.name : wh ? (whs.find(x => String(x.id) === wh) || {}).name || '' : '', fb = ok && IBD.fb ? IBD.fb : '', whN = fb ? '' : whN0;
  return `${head((whN ? '«' + esc(whN) + '» дүканының қарызлары' : 'Клиентлердиң бизге қарызы') + (ok ? ' · жаңаланды ' + esc(agoT(IBD.at)) : ''))}<div class="acts"><button type="button" class="btn line" data-act="ibdebts"${ibdBusy ? ' disabled' : ''}>${ibdBusy ? 'Алынып атыр…' : 'Жаңалаў'}</button></div></div>
  <div class="vhead">${dSeg()}</div>
  ${ibdErr ? `<div class="card"><p class="bad">${esc(ibdErr)}</p>${wh ? '<p class="hint">Дүкан қарызы төленбеген сатыўлардан есапланады, iBox оларды бермеди. Улыўма дизимди көриў ушын төмендеги «Ҳәмме дүкан (общий)» түймесин басың.</p>' : ''}<div class="row"><button type="button" class="btn dark" data-act="ibdebts">Қайта урыныў</button><button type="button" class="btn line" data-act="ibdiag">iBox-та не барын көриў</button></div></div>` : ''}
  ${whs.length || bar ? `<div class="shopbar"><b>Дүканды таңлаң (iBox складлары: ${whs.length})</b>${sp ? shopChips(debtFil()).replace(/class="chip on"/g, 'class="chip"') : shopChips(debtFil())}${bar}${sp && ok && !fb ? `<small>${sp.auto ? 'iBox-та «' + esc(sp.name) + '» деген ' + SPL_T[sp.t][0].toLowerCase() + ' бар — қарызлар iBox-тағы «Должники» дизиминен усы бойынша алынды. Склад бойынша көриў ушын төменнен «Склад бойынша» дегенди таңлаң.' : 'Қарызлар «' + SPL_T[sp.t][0] + ': ' + esc(sp.name) + '» бойынша алынды.'}</small>` : ''}${!sp && ok && IBD.st && !fb ? `<small>iBox-та төленбеген сатыў: усы складта ${IBD.st.rows - IBD.st.skip}${IBD.st.all !== null ? ', ҳәмме складта ' + IBD.st.all : ''}${whs.length > 1 && IBD.st.all !== null && IBD.st.all === IBD.st.rows && !IBD.st.skip ? ' — iBox складты айырмаған болыўы мүмкин' : ''}</small>` : ''}</div>` : ''}
  ${fb ? `<div class="card note"><p><b>«${esc(whN0)}» бойынша бөлип болмады — улыўма (общий) дизим көрсетилди.</b></p><p class="hint">Дүкан қарызы iBox-тағы сатыўлар («Отгрузки») дизиминен есапланады, ал iBox оны бермеди: ${esc(fb)}</p><div class="row"><button type="button" class="btn dark" data-act="ibdiag">iBox-та не барын көриў</button></div></div>` : ''}
  <div class="vhead">
    ${fl.length > 1 ? `<div class="chips" role="group" aria-label="Филиал">${fl.map(f => `<button type="button" class="chip${String(f.id) === String(debtFil()) ? ' on' : ''}" data-act="dfil" data-v="${esc(f.id)}">${esc(f.name)}</button>`).join('')}</div>` : ''}
    ${shopWhy(debtFil())}
    ${ok ? `<label class="search">${IC.search}<input type="search" id="dq" data-q="dq" value="${esc(S.dq)}" placeholder="Поиск" autocomplete="off" aria-label="Қарыздарды излеў"></label>` : ''}
  </div>
  <div id="vlist">${lDebts()}</div>
  ${ok && IBD.sp && 'dc'.includes(IBD.sp.t) && !fb ? `<p class="foot">Бул дизим iBox-тағы «Должники» бетинен, «${SPL_T[IBD.sp.t][0]}: ${esc(IBD.sp.name)}» сүзгиси менен алынды. Программадағы насия ҳәм қалдықлар оған кирмейди.</p>` : ok && IBD.wh && !fb ? `<p class="foot">Дүкан қарызы iBox-тағы усы складтан жиберилген, еле төленбеген сатыўлардан («Отгрузки») есапланады${IBD.checked ? ' ҳәм клиенттиң улыўма қарызынан аспайды' : ''}.${IBD.gone ? ' ' + IBD.gone + ' клиенттиң улыўма қарызы жоқ болғаны ушын дизимге кирмеди.' : ''}${IBD.cut ? ' ' + IBD.cut + ' клиенттиң қарызы алдын ала төлеми есабынан кемейтилди.' : ''} Программадағы насия ҳәм қалдықлар оған кирмейди.</p>${IBD.st ? `<details class="dgd"><summary>Тексериў мағлыўматы</summary><pre class="dgraw">${esc('склад: ' + whN0 + ' (' + IBD.wh + ') · қатар: ' + IBD.st.rows + ' · складлы қатар: ' + IBD.st.withWh + ' · басқа склад: ' + IBD.st.skip + ' · жәми: ' + IBD.st.all + '\nсатқанлар: ' + (Object.entries(IBD.st.who).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0] + ' ' + x[1]).join(', ') || '—') + '\nмайданлар: ' + (IBD.st.keys || []).join(', '))}</pre></details>` : ''}` : ok ? '<p class="foot">Бул дизим iBox-тағы «Должники» бетинен алынады. Программадағы насия ҳәм қалдықлар оған кирмейди — олар «Буйыртпалар → Қарызы бар» дизиминде.</p>' : ''}`;
};
/* клиенттиң есап-кесабы: iBox-тағы «Акт сверки» — не алды, қанша төледи, қалдық */
let CACT = null;
const actFill = () => {
  const b = $('#act-body'); if (!b || !CACT) return;
  if (CACT.busy) { b.innerHTML = '<p class="none"><span class="spin"></span> iBox-тан алынып атыр…</p>'; return; }
  if (CACT.err) { b.innerHTML = `<p class="bad">${esc(CACT.err)}</p><div class="row"><button type="button" class="btn dark" data-act="actretry">Қайта урыныў</button></div>`; return; }
  const parts = CACT.parts.filter(x => x.a.rows.length);
  if (!parts.length) { b.innerHTML = '<p class="none">iBox-та бул клиент бойынша ҳүжжет табылмады.</p>'; return; }
  const N = 60, balT = (v, c) => (v === null || v === undefined ? '' : v < -0.005 ? 'қарызы ' + moneyT(-v, c) : v > 0.005 ? 'алдын төлеген ' + moneyT(v, c) : 'қарызы жоқ');
  b.innerHTML = parts.map(({ c, a }) => `<section class="acts-c"><div class="tiles three">
      <div class="tile"><span>Алғаны</span><b class="num">${fmtC(a.tot.got, c)} <em>${CUR[c]}</em></b></div>
      <div class="tile"><span>Төлегени</span><b class="num">${fmtC(a.tot.paid, c)} <em>${CUR[c]}</em></b></div>
      <div class="tile${a.tot.bal < -0.005 ? ' hot' : ' good'}"><span>${a.tot.bal < -0.005 ? 'Қарызы' : a.tot.bal > 0.005 ? 'Алдын төлеген' : 'Қалдық'}</span><b class="num">${fmtC(Math.abs(a.tot.bal || 0), c)} <em>${CUR[c]}</em></b></div></div>
    <ul class="krows">${a.rows.slice(-N).reverse().map(r => `<li><span class="kr-n"><b>${esc(r.type || 'Ҳүжжет')}${r.num ? ' № ' + esc(r.num) : ''}</b><small>${esc([r.date ? dHuman(r.date) : '', r.note].filter(Boolean).join(' · '))}</small></span>
      <span class="kr-v">${r.got ? `<b class="num bad">алды ${esc(moneyT(r.got, c))}</b>` : ''}${r.paid ? `<b class="num okk">төледи ${esc(moneyT(r.paid, c))}</b>` : ''}<small>${esc(balT(r.bal, c))}</small></span></li>`).join('')}</ul>
    ${a.rows.length > N ? `<p class="hint">Соңғы ${N} ҳүжжет көрсетилди (жәми ${a.rows.length}).</p>` : ''}</section>`).join('');
};
const actRun = async () => {
  if (!CACT || CACT.busy || !ibOn()) return;
  CACT.busy = true; CACT.err = ''; actFill();
  const me = CACT, o = { host: IB.host, token: IB.token, filial: debtFil() };
  try {
    const parts = [];
    for (const c of CURS) { const ci = (IB.curs || {})[c]; if (!ci || ci.id == null) continue; if (!(c in me.d.bal) && c !== (IB.base || 'UZS')) continue; parts.push({ c, a: await IBX.act(o, me.d.cid ?? me.d.id, ci.id) }); }
    if (CACT !== me) return;
    me.parts = parts;
  } catch (e) { if (CACT !== me) return; me.busy = false; if (e.ib === 'auth') { closeDlg(); return ibFail(e); } me.err = ibMsg(e); return actFill(); }
  me.busy = false; actFill();
};
const debtActDlg = v => {
  const d = debtOk() && IBD.list.find((x, i) => String(x.id ?? 'i' + i) === v); if (!d) return;
  if ((d.cid ?? d.id) == null) return toast('iBox бул клиенттиң номерин бермеди — есап-кесапты ашып болмайды.');
  CACT = { d, busy: false, err: '', parts: [] };
  openDlg(`<div class="dform">${dhead(d.name)}<p class="hint">iBox-тағы есап-кесап: не алды, қанша төледи ҳәм қалдық.${d.phone ? ` · <a href="tel:${esc(tel(d.phone) ? '+' + tel(d.phone) : d.phone)}">${esc(telFmt(d.phone) || d.phone)}</a>` : ''}</p><div id="act-body"></div>
    <div class="dbar"><button type="button" class="btn line" data-act="close">Жабыў</button><button type="button" class="btn line" data-act="debtmsg" data-v="${esc(v)}">Еслетпе жазыў</button><button type="button" class="btn red" data-act="paydlg" data-v="${esc(v)}">Төлем қабыллаў</button></div></div>`, null, 'wide');
  actRun();
};
/* ---------- клиенттен төлем қабыллаў: iBox-қа «Приход» болып жазылады ---------- */
const IP_ST = [[73, 'Өткерилди — қарыз азаяды'], [71, 'Қаралама — тексериў ушын, қарыз өзгермейди']];
let IPY = null;
const ipOpt = () => ({ host: IB.host, token: IB.token, filial: IPY.fil });
const ipNum = v => { const n = parseFloat(String(v ?? '').replace(/[\s\u00a0]/g, '').replace(',', '.')); return isFinite(n) ? Math.round(n * 100) / 100 : 0; };
const ipFill = () => { const e = $('#pay', dlg); if (e && IPY) e.innerHTML = ipBody(); };
const ipDlg = v => {
  const d = debtOk() && IBD.list.find((x, i) => String(x.id ?? 'i' + i) === v); if (!d || !ibOn()) return;
  const cur = curList(d.bal)[0] || bcur();
  IPY = { d, fil: debtFil(), load: true, err: '', fail: '', busy: false, done: null, cl: [], pick: '', boxes: [], box: '', cur, amt: d.bal[cur] ? String(d.bal[cur]) : '', st: 73, note: '', inf: null, rate: null, needRate: false, inv: null };
  openDlg(`<form method="dialog" class="dform">${dhead('Төлем қабыллаў')}<div id="pay" class="snd"></div></form>`, ipGo, 'wide');
  ipPrep();
};
const ipPrep = async () => {
  const p = IPY, d = p.d;
  p.load = true; p.err = ''; p.fail = ''; ipFill();
  try {
    const opt = ipOpt(), wh = whObj(p.fil), [inf, boxes] = await Promise.all([IBX.info(opt), IBX.dir(opt, 'finance_cashbox')]);
    if (IPY !== p) return;
    p.inf = inf; p.boxes = boxes;
    const saved = (IB.pbox || {})[p.fil], byName = wh ? boxes.find(b => norm(b.name).includes(norm(wh.name))) : null;
    p.box = String((boxes.find(b => String(b.id) === String(saved)) || byName || boxes.find(b => String(b.id) === String(inf.cfg.cashbox)) || (boxes.length === 1 ? boxes[0] : {})).id ?? '');
    if ([71, 73].includes(+inf.cfg.payDef)) p.st = +inf.cfg.payDef;
    /* клиент: iBox-тағы номери бойынша, табылмаса телефоны ямаса аты бойынша */
    const ph = digits(d.phone).slice(-9), found = new Map();
    for (const q of [ph.length === 9 ? ph : '', d.name]) { if (!q) continue; for (const c of await IBX.clients(opt, q)) found.set(String(c.id), c); if (found.has(String(d.cid ?? d.id))) break; }
    if (IPY !== p) return;
    const me = found.get(String(d.cid ?? d.id)), same = [...found.values()].filter(c => norm(c.name) === norm(d.name));
    p.cl = me ? [me] : same.length ? same.slice(0, 8) : [...found.values()].slice(0, 8);
    p.pick = p.cl.length === 1 ? String(p.cl[0].id) : '';
    await ipCur();
  } catch (e) {
    if (IPY !== p) return;
    if (e.ib === 'auth') { IPY = null; closeDlg(); return ibFail(e); }
    p.err = ibMsg(e);
  }
  if (IPY !== p) return;
  p.load = false; ipFill();
};
/* валюта ямаса клиент өзгергенде: курс ҳәм төленбеген сатыўлар қайта алынады */
const ipCur = async () => {
  const p = IPY, opt = ipOpt(), ci = (IB.curs || {})[p.cur];
  p.rate = null; p.inv = null; p.needRate = p.cur !== (p.inf.base || IB.base || 'UZS');
  if (!ci || ci.id == null) return;
  if (p.needRate) p.rate = await IBX.rateNear(opt, ci.id);
  if (p.pick && p.inf.cfg.alloc !== 1) { try { p.inv = await IBX.payInvoices(opt, p.pick, ci.id); } catch (e) { if (e.ib === 'auth') throw e; p.inv = null; } }
};
const ipRead = () => { const p = IPY, g = id => $('#' + id, dlg); if (!p) return; if (g('pay-amt')) p.amt = g('pay-amt').value; if (g('pay-note')) p.note = g('pay-note').value; if (g('pay-box')) p.box = g('pay-box').value; if (g('pay-st')) p.st = +g('pay-st').value || 73; };
const ipSum = () => {
  const p = IPY, d = p.d, amt = ipNum(p.amt), debt = d.bal[p.cur] || 0, boxN = (p.boxes.find(b => String(b.id) === p.box) || {}).name || '', cl = p.cl.find(c => String(c.id) === p.pick);
  return `${amt > 0 && debt && amt > debt + 0.005 ? `<p class="hint">Сумма қарыздан ${esc(moneyT(amt - debt, p.cur))} көп — артығы клиенттиң алдын ала төлеми болып қалады.</p>` : ''}
    <div class="card note"><p><b>iBox-қа жазылады:</b> ${cl ? esc(cl.name) : 'клиент таңланбаған'} — ${amt > 0 ? esc(moneyT(amt, p.cur)) : 'сумма жоқ'}${boxN ? ', «' + esc(boxN) + '» кассасына' : ''}.</p><p class="hint">${p.st === 71 ? 'Қаралама болып сақланады: iBox-та көринеди, бирақ касса ҳәм қарыз өзгермейди.' : 'Касса көбейеди, клиенттиң қарызы азаяды. Қәте жазылса, оны iBox-тағы «Приход» дизиминен өширесиз.'}</p></div>`;
};
const ipBody = () => {
  const p = IPY, d = p.d, close = '<button type="button" class="btn line" data-act="close">Жабыў</button>';
  if (p.done) return `<p><b>Төлем iBox-қа жазылды${p.done.number ? ' — № ' + esc(p.done.number) : ''}.</b></p><p class="hint">${esc(p.done.txt)}</p><div class="dbar">${close}</div>`;
  if (p.load) return '<p class="none"><span class="spin"></span> iBox-тан мағлыўмат алынып атыр…</p>';
  if (p.err) return `<p class="bad">${esc(p.err)}</p><div class="dbar">${close}<button type="button" class="btn dark" data-act="payretry">Қайта урыныў</button></div>`;
  const curs = CURS.filter(c => (IB.curs || {})[c] && IB.curs[c].id != null), amt = ipNum(p.amt), debt = d.bal[p.cur] || 0;
  const noPerm = p.inf.access && !p.inf.admin && !p.inf.access['document.payment-received.create'];
  const badRate = p.needRate && !p.rate, can = !badRate && !p.busy;
  const opts = (list, sel, ph) => (ph ? `<option value="">${ph}</option>` : '') + list.map(x => `<option value="${esc(x.id)}"${String(x.id) === String(sel) ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
  if (!p.cl.length) return `<p class="bad">«${esc(d.name)}» iBox клиентлери арасынан табылмады.</p><p class="hint">Төлемди iBox-тың өзинде киргизиң.</p><div class="dbar">${close}</div>`;
  if (!p.boxes.length) return `<p class="bad">iBox касса дизимин бермеди.</p><p class="hint">Бул логинге кассаларды көриў рухсаты керек.</p><div class="dbar">${close}</div>`;
  return `${noPerm ? '<p class="bad">Бул логинге iBox-та төлем («Приход») жаратыўға рухсат берилмеген болыўы мүмкин. Жазып көриң; болмаса, iBox-та рольге сол рухсатты қосың.</p>' : ''}
    <fieldset class="sndc"${p.busy ? ' disabled' : ''}><legend>Клиент</legend>
      ${p.cl.map(c => `<label><input type="radio" name="paycl" value="${esc(c.id)}"${String(c.id) === p.pick ? ' checked' : ''}><span><b>${esc(c.name)}</b><small>${esc([c.phone, c.addr].filter(Boolean).join(' · ') || 'iBox клиенти')}</small></span></label>`).join('')}
      ${p.cl.length > 1 ? '<p class="hint">iBox-та усындай бир неше клиент бар — дурысын таңлаң.</p>' : ''}
    </fieldset>
    <div class="grid">
      <label class="f"><span>Сумма${debt ? ' (қарызы ' + esc(moneyT(debt, p.cur)) + ')' : ''}</span><input type="text" inputmode="decimal" id="pay-amt" value="${esc(p.amt)}" autocomplete="off"${p.busy ? ' disabled' : ''}></label>
      <label class="f"><span>Валюта</span><select id="pay-cur"${p.busy || curs.length < 2 ? ' disabled' : ''}>${curs.map(c => `<option value="${c}"${c === p.cur ? ' selected' : ''}>${CUR[c]}</option>`).join('')}</select></label>
      <label class="f"><span>Қайсы кассаға</span><select id="pay-box"${p.busy ? ' disabled' : ''}>${opts(p.boxes, p.box, p.boxes.length === 1 ? '' : 'таңлаң')}</select></label>
      <label class="f"><span>iBox-тағы статусы</span><select id="pay-st"${p.busy ? ' disabled' : ''}>${IP_ST.map(([v, t]) => `<option value="${v}"${v === p.st ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="f wide"><span>Пикир (шәрт емес)</span><input type="text" id="pay-note" value="${esc(p.note)}" maxlength="200" autocomplete="off"${p.busy ? ' disabled' : ''}></label>
    </div>
    ${p.rate ? `<p class="hint">iBox курсы: ${p.rate.type === -1 ? '1 ' + esc(CUR[p.inf.base || IB.base] || '') + ' = ' + esc(String(p.rate.rate)) + ' ' + CUR[p.cur] : '1 ' + CUR[p.cur] + ' = ' + fmtN(p.rate.rate) + ' ' + esc(CUR[p.inf.base || IB.base] || '')}</p>` : ''}
    ${badRate ? '<p class="bad">iBox-та бул валютаның бүгинги курсы табылмады. Курсты iBox-та киргизиң.</p>' : ''}
    <div id="pay-sum">${ipSum()}</div>
    ${p.fail ? `<p class="bad">${esc(p.fail)}</p>` : ''}
    <div class="dbar"><button type="button" class="btn line" data-act="close"${p.busy ? ' disabled' : ''}>Бийкарлаў</button><button type="submit" class="btn red"${can ? '' : ' disabled'}>${p.busy ? 'Жазылып атыр…' : 'iBox-қа жазыў'}</button></div>`;
};
/* ---------- iBox-қа товар келиўин («Приход») жазыў ---------- */
let PRS = null;
const prFill = () => { const e = $('#pr', dlg); if (e && PRS) e.innerHTML = prBody(); };
const prOpt = () => ({ host: IB.host, token: IB.token, filial: PRS.fil });
const prDlg = () => {
  if (!ibOn()) return;
  PRS = { fil: skFil(), load: true, err: '', fail: '', busy: false, done: null, sup: [], supId: '', whs: [], wh: '', cur: bcur(), draft: false, note: '', q: '', prods: [], lines: [], inf: null, rate: null, needRate: false };
  openDlg(`<form method="dialog" class="dform">${dhead('Товар келиўин жазыў')}<div id="pr" class="snd"></div></form>`, prGo, 'wide');
  prPrep();
};
const prRate = async () => {
  const p = PRS, ci = (IB.curs || {})[p.cur];
  p.rate = null; p.needRate = p.cur !== (p.inf.base || IB.base || 'UZS');
  if (p.needRate && ci && ci.id != null) p.rate = await IBX.rateNear(prOpt(), ci.id);
};
const prPrep = async () => {
  const p = PRS;
  p.load = true; p.err = ''; p.fail = ''; prFill();
  try {
    const opt = prOpt();
    await whEnsure(opt, p.fil);
    const [inf, sup, prods] = await Promise.all([IBX.info(opt), IBX.suppliers(opt), ibProducts()]);
    if (PRS !== p) return;
    p.inf = inf; p.sup = sup; p.prods = prods; p.whs = whList(p.fil);
    const cw = whObj(p.fil), ss = (IB.psup || {})[p.fil];
    p.wh = String((cw || (p.whs.length === 1 ? p.whs[0] : {})).id ?? '');
    p.supId = String((sup.find(x => String(x.id) === String(ss)) || (sup.length === 1 ? sup[0] : {})).id ?? '');
    await prRate();
  } catch (e) {
    if (PRS !== p) return;
    if (e.ib === 'auth') { PRS = null; closeDlg(); return ibFail(e); }
    p.err = ibMsg(e);
  }
  if (PRS !== p) return;
  p.load = false; prFill();
};
const prRead = () => {
  const p = PRS, g = id => $('#' + id, dlg); if (!p) return;
  if (g('pr-sup')) p.supId = g('pr-sup').value; if (g('pr-wh')) p.wh = g('pr-wh').value; if (g('pr-note')) p.note = g('pr-note').value; if (g('pr-st')) p.draft = g('pr-st').value === 'd'; if (g('pr-q')) p.q = g('pr-q').value;
  for (const l of p.lines) { const q = $(`[data-pq="${l.id}"]`, dlg), c = $(`[data-pp="${l.id}"]`, dlg); if (q) l.qty = q.value; if (c) l.price = c.value; }
};
const prTot = () => PRS.lines.reduce((a, l) => a + ipNum(l.qty) * ipNum(l.price), 0);
const prRes = () => {
  const p = PRS, q = p.q.trim(); if (q.length < 2) return '<p class="hint">Товар атынан кеминде 2 ҳәрип жазың.</p>';
  const have = new Set(p.lines.map(l => String(l.id))), l = p.prods.filter(x => match(x.name + ' ' + x.sku, q)).slice(0, 8);
  return l.length ? `<ul class="prres">${l.map(x => `<li><span>${esc(x.name)}<small>${esc([x.sku, x.qty !== null ? 'қалдық ' + qtyT(x.qty, x.unit) : ''].filter(Boolean).join(' · '))}</small></span><button type="button" class="btn line" data-act="pradd" data-v="${esc(x.id)}"${have.has(String(x.id)) ? ' disabled' : ''}>${have.has(String(x.id)) ? 'Қосылған' : '+ Қосыў'}</button></li>`).join('')}</ul>` : '<p class="hint">Бундай товар iBox-та табылмады. Жаңа товарды дәслеп iBox-тың өзинде ашың.</p>';
};
const prSum = () => {
  const p = PRS, n = p.lines.length, t = prTot(), sup = p.sup.find(x => String(x.id) === p.supId), wh = p.whs.find(x => String(x.id) === p.wh);
  return `<div class="card note"><p><b>iBox-қа жазылады:</b> ${n ? n + ' түрли товар, жәми ' + esc(moneyT(t, p.cur)) : 'товар қосылмаған'}${sup ? ' — «' + esc(sup.name) + '»' : ''}${wh ? ', «' + esc(wh.name) + '» складына' : ''}.</p><p class="hint">${p.draft ? 'Қаралама болып сақланады: iBox-та көринеди, бирақ склад ҳәм қарыз өзгермейди.' : 'Складтағы товар көбейеди ҳәм жеткерип бериўшиге қарызыңыз усы суммаға артады. Қәте жазылса, оны iBox-тағы «Приход» (закупки) дизиминен өширесиз.'}</p></div>`;
};
const prLines = () => (PRS.lines.length ? `<ul class="prl">${PRS.lines.map(l => `<li><b>${esc(l.name)}</b><div><label><span>Саны</span><input type="text" inputmode="decimal" data-pq="${esc(l.id)}" value="${esc(l.qty)}" autocomplete="off"></label><label><span>Баҳасы (${CUR[PRS.cur]})</span><input type="text" inputmode="decimal" data-pp="${esc(l.id)}" value="${esc(l.price)}" autocomplete="off"></label><button type="button" class="btn line" data-act="prdel" data-v="${esc(l.id)}" aria-label="Өшириў">×</button></div></li>`).join('')}</ul>` : '');
const prBody = () => {
  const p = PRS, close = '<button type="button" class="btn line" data-act="close">Жабыў</button>';
  if (p.done) return `<p><b>Товар келиўи iBox-қа жазылды${p.done.number ? ' — № ' + esc(p.done.number) : ''}.</b></p><p class="hint">${esc(p.done.txt)}</p><div class="dbar">${close}</div>`;
  if (p.load) return '<p class="none"><span class="spin"></span> iBox-тан мағлыўмат алынып атыр…</p>';
  if (p.err) return `<p class="bad">${esc(p.err)}</p><div class="dbar">${close}<button type="button" class="btn dark" data-act="prretry">Қайта урыныў</button></div>`;
  if (!p.sup.length) return `<p class="bad">iBox жеткерип бериўшилер дизимин бермеди.</p><p class="hint">iBox-та кеминде бир жеткерип бериўши ашылған болыўы ҳәм логинге оны көриў рухсаты болыўы керек.</p><div class="dbar">${close}</div>`;
  if (!p.whs.length) return `<p class="bad">iBox склад дизимин бермеди.</p><div class="dbar">${close}</div>`;
  const curs = CURS.filter(c => (IB.curs || {})[c] && IB.curs[c].id != null), badRate = p.needRate && !p.rate, dis = p.busy ? ' disabled' : '';
  const opts = (list, sel, ph) => (ph ? `<option value="">${ph}</option>` : '') + list.map(x => `<option value="${esc(x.id)}"${String(x.id) === String(sel) ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
  return `<fieldset class="prf"${dis}><div class="grid">
      <label class="f"><span>Кимнен келди (жеткерип бериўши)</span><select id="pr-sup">${opts(p.sup, p.supId, p.sup.length === 1 ? '' : 'таңлаң')}</select></label>
      <label class="f"><span>Қайсы складқа</span><select id="pr-wh">${opts(p.whs, p.wh, p.whs.length === 1 ? '' : 'таңлаң')}</select></label>
      <label class="f"><span>Валюта</span><select id="pr-cur"${curs.length < 2 ? ' disabled' : ''}>${curs.map(c => `<option value="${c}"${c === p.cur ? ' selected' : ''}>${CUR[c]}</option>`).join('')}</select></label>
      <label class="f"><span>iBox-тағы статусы</span><select id="pr-st"><option value="o"${p.draft ? '' : ' selected'}>Қабылланды — склад көбейеди</option><option value="d"${p.draft ? ' selected' : ''}>Қаралама — тексериў ушын, склад өзгермейди</option></select></label>
    </div>
    <label class="f"><span>Товар қосыў</span><input type="search" id="pr-q" value="${esc(p.q)}" placeholder="Товар аты ямаса артикулы" autocomplete="off"></label>
    <div id="pr-res">${prRes()}</div>
    <div id="pr-lines">${prLines()}</div>
    <label class="f"><span>Пикир (шәрт емес)</span><input type="text" id="pr-note" value="${esc(p.note)}" maxlength="200" autocomplete="off"></label></fieldset>
    ${p.rate ? `<p class="hint">iBox курсы: ${p.rate.type === -1 ? '1 ' + esc(CUR[p.inf.base || IB.base] || '') + ' = ' + esc(String(p.rate.rate)) + ' ' + CUR[p.cur] : '1 ' + CUR[p.cur] + ' = ' + fmtN(p.rate.rate) + ' ' + esc(CUR[p.inf.base || IB.base] || '')}</p>` : ''}
    ${badRate ? '<p class="bad">iBox-та бул валютаның бүгинги курсы табылмады. Курсты iBox-та киргизиң.</p>' : ''}
    <div id="pr-sum">${prSum()}</div>
    ${p.fail ? `<p class="bad">${esc(p.fail)}</p>` : ''}
    <div class="dbar"><button type="button" class="btn line" data-act="close"${dis}>Бийкарлаў</button><button type="submit" class="btn red"${badRate || p.busy ? ' disabled' : ''}>${p.busy ? 'Жазылып атыр…' : 'iBox-қа жазыў'}</button></div>`;
};
const prAdd = id => {
  const p = PRS; if (!p || p.busy) return; prRead();
  const x = p.prods.find(y => String(y.id) === String(id)); if (!x || p.lines.some(l => String(l.id) === String(id))) return;
  p.lines.push({ id: x.id, name: x.name, qty: '1', price: x.buy != null && x.buyCur === p.cur ? String(x.buy) : '' });
  p.q = ''; prFill(); const q = $(`[data-pp="${x.id}"]`, dlg); if (q && !q.value) q.focus();
};
const prDel = id => { const p = PRS; if (!p || p.busy) return; prRead(); p.lines = p.lines.filter(l => String(l.id) !== String(id)); prFill(); };
const prGo = async () => {
  const p = PRS; if (!p || p.busy || p.load || p.err || p.done) return;
  prRead();
  const ci = (IB.curs || {})[p.cur], sup = p.sup.find(x => String(x.id) === p.supId), wh = p.whs.find(x => String(x.id) === p.wh);
  const lines = p.lines.map(l => ({ productId: l.id, qty: ipNum(l.qty), price: ipNum(l.price), name: l.name }));
  if (!sup) return toast('Жеткерип бериўшини таңлаң');
  if (!wh) return toast('Складты таңлаң');
  if (!lines.length) return toast('Кеминде бир товар қосың');
  const bad = lines.find(l => !(l.qty > 0) || !(l.price > 0));
  if (bad) return toast('«' + bad.name + '»: саны менен баҳасын жазың');
  if (!ci || ci.id == null || (p.needRate && !p.rate)) return;
  p.busy = true; p.fail = ''; prFill();
  try {
    const tot = prTot(), r = await IBX.createPurchase(prOpt(), { supplierId: sup.id, warehouseId: wh.id, currencyId: ci.id, status: p.draft ? IBX.PUR_ST.draft : IBX.PUR_ST.done, comment: p.note, userId: p.inf.userId, rate: p.rate, lines });
    if (PRS !== p) return;
    IB.psup = { ...(IB.psup || {}), [p.fil]: sup.id }; saveIb();
    p.busy = false; p.done = { number: r.number, txt: lines.length + ' түрли товар, жәми ' + moneyT(tot, p.cur) + ' — «' + sup.name + '», «' + wh.name + '» складына' + (p.draft ? ' (қаралама)' : '') + '.' };
    SK.clear(); DC.clear(); CRD.clear(); TD = null; IBP = null; try { localStorage.removeItem(IBPK); } catch (e) { /* */ }
    prFill();
  } catch (e) {
    if (PRS !== p) return;
    p.busy = false;
    if (e.ib === 'auth') { PRS = null; closeDlg(); return ibFail(e); }
    /* жуўап келмесе, ҳүжжет жазылған болыўы мүмкин: еки рет жазылмаўы ушын алдын тексериў керек */
    p.fail = e.ib === 'net' || e.ib === 'timeout' ? 'iBox-тан жуўап келмеди. Приход жазылған болыўы мүмкин — қайта жазбастан бурын iBox-тағы «Приход» (закупки) дизимин тексериң.' : 'Жазылмады. ' + ibMsg(e);
    prFill();
  }
};

/* ---------- iBox-қа товар көшириўди жазыў (складтан складқа) ---------- */
let TRS = null;
const trFill = () => { const e = $('#tr', dlg); if (e && TRS) e.innerHTML = trBody(); };
const trOpt = () => ({ host: IB.host, token: IB.token, filial: TRS.fil });
const trDlg = () => {
  if (!ibOn()) return;
  TRS = { fil: skFil(), load: true, err: '', fail: '', busy: false, done: null, whs: [], from: '', to: '', draft: false, note: '', q: '', prods: [], lines: [], inf: null };
  openDlg(`<form method="dialog" class="dform">${dhead('Товар көшириў')}<div id="tr" class="snd"></div></form>`, trGo, 'wide');
  trPrep();
};
const trPrep = async () => {
  const p = TRS;
  p.load = true; p.err = ''; p.fail = ''; trFill();
  try {
    const opt = trOpt();
    await whEnsure(opt, p.fil);
    const [inf, prods] = await Promise.all([IBX.info(opt), ibProducts()]);
    if (TRS !== p) return;
    p.inf = inf; p.prods = prods; p.whs = whList(p.fil);
    const cw = whObj(p.fil); p.from = String((cw || {}).id ?? '');
    if (p.whs.length === 2 && p.from) p.to = String(p.whs.find(w => String(w.id) !== p.from).id);
  } catch (e) {
    if (TRS !== p) return;
    if (e.ib === 'auth') { TRS = null; closeDlg(); return ibFail(e); }
    p.err = ibMsg(e);
  }
  if (TRS !== p) return;
  p.load = false; trFill();
};
const trRead = () => {
  const p = TRS, g = id => $('#' + id, dlg); if (!p) return;
  if (g('tr-from')) p.from = g('tr-from').value; if (g('tr-to')) p.to = g('tr-to').value; if (g('tr-note')) p.note = g('tr-note').value; if (g('tr-st')) p.draft = g('tr-st').value === 'd'; if (g('tr-q')) p.q = g('tr-q').value;
  for (const l of p.lines) { const q = $(`[data-tq="${l.id}"]`, dlg); if (q) l.qty = q.value; }
};
/* товардың «қайсы складтан» складындағы қалдығы (iBox склад бойынша берген болса) */
const trHave = x => { const w = TRS.whs.find(y => String(y.id) === TRS.from); if (!w || !x.wh || !x.wh.length) return null; const r = x.wh.find(y => norm(y[0]) === norm(w.name)); return r ? r[1] : 0; };
const trRes = () => {
  const p = TRS, q = p.q.trim(); if (q.length < 2) return '<p class="hint">Товар атынан кеминде 2 ҳәрип жазың.</p>';
  const have = new Set(p.lines.map(l => String(l.id))), l = p.prods.filter(x => match(x.name + ' ' + x.sku, q)).slice(0, 8);
  return l.length ? `<ul class="prres">${l.map(x => { const h = trHave(x); return `<li><span>${esc(x.name)}<small>${esc([x.sku, h !== null ? 'усы складта ' + qtyT(h, x.unit) : x.qty !== null ? 'жәми қалдық ' + qtyT(x.qty, x.unit) : ''].filter(Boolean).join(' · '))}</small></span><button type="button" class="btn line" data-act="tradd" data-v="${esc(x.id)}"${have.has(String(x.id)) ? ' disabled' : ''}>${have.has(String(x.id)) ? 'Қосылған' : '+ Қосыў'}</button></li>`; }).join('')}</ul>` : '<p class="hint">Бундай товар iBox-та табылмады.</p>';
};
const trSum = () => {
  const p = TRS, n = p.lines.length, cnt = p.lines.reduce((a, l) => a + ipNum(l.qty), 0), f = p.whs.find(x => String(x.id) === p.from), t = p.whs.find(x => String(x.id) === p.to);
  const over = p.lines.filter(l => { const x = p.prods.find(y => String(y.id) === String(l.id)), h = x ? trHave(x) : null; return h !== null && ipNum(l.qty) > h + 1e-9; });
  return `${p.from && p.from === p.to ? '<p class="bad">Еки склад бирдей — басқа складты таңлаң.</p>' : ''}${over.length ? `<p class="bad">«${esc(f ? f.name : '')}» складында жетпейди: ${esc(over.map(l => l.name).join(', '))}. iBox қабылламаўы мүмкин.</p>` : ''}
    <div class="card note"><p><b>iBox-қа жазылады:</b> ${n ? n + ' түрли товар, жәми ' + esc(qtyT(cnt)) + ' дана' : 'товар қосылмаған'}${f && t ? ' — «' + esc(f.name) + '» → «' + esc(t.name) + '»' : ''}.</p><p class="hint">${p.draft ? 'Қаралама болып сақланады: iBox-та көринеди, бирақ складлар өзгермейди.' : 'Товар биринши складта кемейеди, екиншисинде көбейеди. Қәте жазылса, оны iBox-тағы «Перемещения» дизиминен өширесиз.'}</p></div>`;
};
const trLines = () => (TRS.lines.length ? `<ul class="prl">${TRS.lines.map(l => `<li><b>${esc(l.name)}</b><div><label><span>Саны</span><input type="text" inputmode="decimal" data-tq="${esc(l.id)}" value="${esc(l.qty)}" autocomplete="off"></label><button type="button" class="btn line" data-act="trdel" data-v="${esc(l.id)}" aria-label="Өшириў">×</button></div></li>`).join('')}</ul>` : '');
const trBody = () => {
  const p = TRS, close = '<button type="button" class="btn line" data-act="close">Жабыў</button>';
  if (p.done) return `<p><b>Көшириў iBox-қа жазылды${p.done.number ? ' — № ' + esc(p.done.number) : ''}.</b></p><p class="hint">${esc(p.done.txt)}</p><div class="dbar">${close}</div>`;
  if (p.load) return '<p class="none"><span class="spin"></span> iBox-тан мағлыўмат алынып атыр…</p>';
  if (p.err) return `<p class="bad">${esc(p.err)}</p><div class="dbar">${close}<button type="button" class="btn dark" data-act="trretry">Қайта урыныў</button></div>`;
  if (p.whs.length < 2) return `<p class="bad">Көшириў ушын iBox-та кеминде еки склад керек${p.whs.length ? ' — бул логин тек «' + esc(p.whs[0].name) + '» складын көреди' : ''}.</p><div class="dbar">${close}</div>`;
  const dis = p.busy ? ' disabled' : '';
  const opts = (list, sel) => '<option value="">таңлаң</option>' + list.map(x => `<option value="${esc(x.id)}"${String(x.id) === String(sel) ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
  return `<fieldset class="prf"${dis}><div class="grid">
      <label class="f"><span>Қайсы складтан</span><select id="tr-from">${opts(p.whs, p.from)}</select></label>
      <label class="f"><span>Қайсы складқа</span><select id="tr-to">${opts(p.whs, p.to)}</select></label>
      <label class="f"><span>iBox-тағы статусы</span><select id="tr-st"><option value="o"${p.draft ? '' : ' selected'}>Қабылланды — складлар өзгереди</option><option value="d"${p.draft ? ' selected' : ''}>Қаралама — тексериў ушын, складлар өзгермейди</option></select></label>
    </div>
    <label class="f"><span>Товар қосыў</span><input type="search" id="tr-q" value="${esc(p.q)}" placeholder="Товар аты ямаса артикулы" autocomplete="off"></label>
    <div id="tr-res">${trRes()}</div>
    <div id="tr-lines">${trLines()}</div>
    <label class="f"><span>Пикир (шәрт емес)</span><input type="text" id="tr-note" value="${esc(p.note)}" maxlength="200" autocomplete="off"></label></fieldset>
    <div id="tr-sum">${trSum()}</div>
    ${p.fail ? `<p class="bad">${esc(p.fail)}</p>` : ''}
    <div class="dbar"><button type="button" class="btn line" data-act="close"${dis}>Бийкарлаў</button><button type="submit" class="btn red"${dis}>${p.busy ? 'Жазылып атыр…' : 'iBox-қа жазыў'}</button></div>`;
};
const trAdd = id => {
  const p = TRS; if (!p || p.busy) return; trRead();
  const x = p.prods.find(y => String(y.id) === String(id)); if (!x || p.lines.some(l => String(l.id) === String(id))) return;
  p.lines.push({ id: x.id, name: x.name, qty: '1' });
  p.q = ''; trFill(); const q = $(`[data-tq="${x.id}"]`, dlg); if (q) q.select();
};
const trDel = id => { const p = TRS; if (!p || p.busy) return; trRead(); p.lines = p.lines.filter(l => String(l.id) !== String(id)); trFill(); };
const trGo = async () => {
  const p = TRS; if (!p || p.busy || p.load || p.err || p.done) return;
  trRead();
  const f = p.whs.find(x => String(x.id) === p.from), t = p.whs.find(x => String(x.id) === p.to), lines = p.lines.map(l => ({ productId: l.id, qty: ipNum(l.qty), name: l.name }));
  if (!f) return toast('Қайсы складтан екенин таңлаң');
  if (!t) return toast('Қайсы складқа екенин таңлаң');
  if (p.from === p.to) return toast('Еки склад бирдей болмаўы керек');
  if (!lines.length) return toast('Кеминде бир товар қосың');
  const bad = lines.find(l => !(l.qty > 0));
  if (bad) return toast('«' + bad.name + '»: санын жазың');
  p.busy = true; p.fail = ''; trFill();
  try {
    const r = await IBX.createTransfer(trOpt(), { fromId: f.id, toId: t.id, status: p.draft ? IBX.TR_ST.draft : IBX.TR_ST.done, comment: p.note, userId: p.inf.userId, lines });
    if (TRS !== p) return;
    p.busy = false; p.done = { number: r.number, txt: lines.length + ' түрли товар — «' + f.name + '» → «' + t.name + '»' + (p.draft ? ' (қаралама)' : '') + '.' };
    SK.clear(); DC.clear(); IBP = null; try { localStorage.removeItem(IBPK); } catch (e) { /* */ }
    trFill();
  } catch (e) {
    if (TRS !== p) return;
    p.busy = false;
    if (e.ib === 'auth') { TRS = null; closeDlg(); return ibFail(e); }
    /* жуўап келмесе, ҳүжжет жазылған болыўы мүмкин: еки рет жазылмаўы ушын алдын тексериў керек */
    p.fail = e.ib === 'net' || e.ib === 'timeout' ? 'iBox-тан жуўап келмеди. Көшириў жазылған болыўы мүмкин — қайта жазбастан бурын iBox-тағы «Перемещения» дизимин тексериң.' : 'Жазылмады. ' + ibMsg(e);
    trFill();
  }
};

/* ---------- iBox-қа кассалар арасы ақша өткериўди жазыў ---------- */
let CTS = null;
const ctFill = () => { const e = $('#ct', dlg); if (e && CTS) e.innerHTML = ctBody(); };
const ctOpt = () => ({ host: IB.host, token: IB.token, filial: CTS.fil });
const ctDlg = () => {
  if (!ibOn()) return;
  CTS = { fil: kFil(), load: true, err: '', fail: '', busy: false, done: null, boxes: [], from: '', to: '', cur: bcur(), amt: '', draft: false, note: '' };
  openDlg(`<form method="dialog" class="dform">${dhead('Кассалар арасы өткериў')}<div id="ct" class="snd"></div></form>`, ctGo, 'wide');
  ctPrep();
};
const ctPrep = async () => {
  const p = CTS;
  p.load = true; p.err = ''; p.fail = ''; ctFill();
  try {
    const opt = ctOpt();
    await whEnsure(opt, p.fil);
    const boxes = await IBX.dir(opt, 'finance_cashbox');
    if (CTS !== p) return;
    p.boxes = boxes;
    const wh = whObj(p.fil), saved = (IB.pbox || {})[p.fil], byName = wh ? boxes.find(b => norm(b.name).includes(norm(wh.name))) : null;
    p.from = String((boxes.find(b => String(b.id) === String(saved)) || byName || {}).id ?? '');
    if (boxes.length === 2 && p.from) p.to = String(boxes.find(b => String(b.id) !== p.from).id);
  } catch (e) {
    if (CTS !== p) return;
    if (e.ib === 'auth') { CTS = null; closeDlg(); return ibFail(e); }
    p.err = ibMsg(e);
  }
  if (CTS !== p) return;
  p.load = false; ctFill();
};
const ctRead = () => { const p = CTS, g = id => $('#' + id, dlg); if (!p) return; if (g('ct-amt')) p.amt = g('ct-amt').value; if (g('ct-note')) p.note = g('ct-note').value; if (g('ct-from')) p.from = g('ct-from').value; if (g('ct-to')) p.to = g('ct-to').value; if (g('ct-cur')) p.cur = g('ct-cur').value; if (g('ct-st')) p.draft = g('ct-st').value === 'd'; };
const ctSum = () => {
  const p = CTS, amt = ipNum(p.amt), f = p.boxes.find(b => String(b.id) === p.from), t = p.boxes.find(b => String(b.id) === p.to);
  return `${p.from && p.from === p.to ? '<p class="bad">Еки касса бирдей — басқа кассаны таңлаң.</p>' : ''}
    <div class="card note"><p><b>iBox-қа жазылады:</b> ${amt > 0 ? esc(moneyT(amt, p.cur)) : 'сумма жоқ'}${f && t ? ' — «' + esc(f.name) + '» → «' + esc(t.name) + '»' : ''}.</p><p class="hint">${p.draft ? 'Қаралама болып сақланады: iBox-та көринеди, бирақ кассалар өзгермейди.' : 'Биринши кассадағы ақша азаяды, екиншисинде көбейеди. Бул расход емес — улыўма ақша өзгермейди. Қәте жазылса, оны iBox-тағы «Перемещение денег» дизиминен өширесиз.'}</p></div>`;
};
const ctBody = () => {
  const p = CTS, close = '<button type="button" class="btn line" data-act="close">Жабыў</button>';
  if (p.done) return `<p><b>Өткериў iBox-қа жазылды${p.done.number ? ' — № ' + esc(p.done.number) : ''}.</b></p><p class="hint">${esc(p.done.txt)}</p><div class="dbar">${close}</div>`;
  if (p.load) return '<p class="none"><span class="spin"></span> iBox-тан мағлыўмат алынып атыр…</p>';
  if (p.err) return `<p class="bad">${esc(p.err)}</p><div class="dbar">${close}<button type="button" class="btn dark" data-act="ctretry">Қайта урыныў</button></div>`;
  if (p.boxes.length < 2) return `<p class="bad">Өткериў ушын iBox-та кеминде еки касса керек${p.boxes.length ? ' — бул логин тек «' + esc(p.boxes[0].name) + '» кассасын көреди' : ''}.</p><div class="dbar">${close}</div>`;
  const curs = CURS.filter(c => (IB.curs || {})[c] && IB.curs[c].id != null), dis = p.busy ? ' disabled' : '';
  const opts = (list, sel) => '<option value="">таңлаң</option>' + list.map(x => `<option value="${esc(x.id)}"${String(x.id) === String(sel) ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
  return `<div class="grid">
      <label class="f"><span>Қайсы кассадан</span><select id="ct-from"${dis}>${opts(p.boxes, p.from)}</select></label>
      <label class="f"><span>Қайсы кассаға</span><select id="ct-to"${dis}>${opts(p.boxes, p.to)}</select></label>
      <label class="f"><span>Сумма</span><input type="text" inputmode="decimal" id="ct-amt" value="${esc(p.amt)}" autocomplete="off"${dis}></label>
      <label class="f"><span>Валюта</span><select id="ct-cur"${p.busy || curs.length < 2 ? ' disabled' : ''}>${curs.map(c => `<option value="${c}"${c === p.cur ? ' selected' : ''}>${CUR[c]}</option>`).join('')}</select></label>
      <label class="f"><span>iBox-тағы статусы</span><select id="ct-st"${dis}><option value="o"${p.draft ? '' : ' selected'}>Өткерилди — кассалар өзгереди</option><option value="d"${p.draft ? ' selected' : ''}>Қаралама — тексериў ушын, кассалар өзгермейди</option></select></label>
      <label class="f"><span>Пикир (шәрт емес)</span><input type="text" id="ct-note" value="${esc(p.note)}" maxlength="200" autocomplete="off"${dis}></label>
    </div>
    <div id="ct-sum">${ctSum()}</div>
    ${p.fail ? `<p class="bad">${esc(p.fail)}</p>` : ''}
    <div class="dbar"><button type="button" class="btn line" data-act="close"${dis}>Бийкарлаў</button><button type="submit" class="btn red"${dis}>${p.busy ? 'Жазылып атыр…' : 'iBox-қа жазыў'}</button></div>`;
};
const ctGo = async () => {
  const p = CTS; if (!p || p.busy || p.load || p.err || p.done) return;
  ctRead();
  const amt = ipNum(p.amt), ci = (IB.curs || {})[p.cur], f = p.boxes.find(b => String(b.id) === p.from), t = p.boxes.find(b => String(b.id) === p.to);
  if (!f) return toast('Қайсы кассадан екенин таңлаң');
  if (!t) return toast('Қайсы кассаға екенин таңлаң');
  if (p.from === p.to) return toast('Еки касса бирдей болмаўы керек');
  if (!(amt > 0)) return toast('Сумманы жазың');
  if (!ci || ci.id == null) return;
  p.busy = true; p.fail = ''; ctFill();
  try {
    const r = await IBX.createCashMove(ctOpt(), { fromId: f.id, toId: t.id, currencyId: ci.id, amount: amt, status: p.draft ? IBX.CT_ST.draft : IBX.CT_ST.done, comment: p.note });
    if (CTS !== p) return;
    p.busy = false; p.done = { number: r.number, txt: moneyT(amt, p.cur) + ' — «' + f.name + '» → «' + t.name + '»' + (p.draft ? ' (қаралама)' : '') + '.' };
    KR.clear(); TD = null; DC.clear(); ctFill();
  } catch (e) {
    if (CTS !== p) return;
    p.busy = false;
    if (e.ib === 'auth') { CTS = null; closeDlg(); return ibFail(e); }
    /* жуўап келмесе, ҳүжжет жазылған болыўы мүмкин: еки рет жазылмаўы ушын алдын тексериў керек */
    p.fail = e.ib === 'net' || e.ib === 'timeout' ? 'iBox-тан жуўап келмеди. Өткериў жазылған болыўы мүмкин — қайта жазбастан бурын iBox-тағы «Перемещение денег» дизимин тексериң.' : 'Жазылмады. ' + ibMsg(e);
    ctFill();
  }
};

/* ---------- iBox-қа инвентаризация жазыў: складтағы товарды санап, iBox қалдығы менен салыстырыў ---------- */
let IVS = null;
const ivFill = () => { const e = $('#iv', dlg); if (e && IVS) e.innerHTML = ivBody(); };
const ivOpt = () => ({ host: IB.host, token: IB.token, filial: IVS.fil });
const ivDlg = () => {
  if (!ibOn()) return;
  IVS = { fil: skFil(), load: true, err: '', fail: '', busy: false, done: null, whs: [], wh: '', draft: true, note: '', q: '', prods: [], lines: [], sure: false };
  openDlg(`<form method="dialog" class="dform">${dhead('Инвентаризация')}<div id="iv" class="snd"></div></form>`, ivGo, 'wide');
  ivPrep();
};
const ivPrep = async () => {
  const p = IVS;
  p.load = true; p.err = ''; p.fail = ''; ivFill();
  try {
    await whEnsure(ivOpt(), p.fil);
    /* қалдық ең жаңа болыўы керек: товарлар iBox-тан қайта алынады */
    const prods = await ibProducts(true);
    if (IVS !== p) return;
    p.prods = prods; p.whs = whList(p.fil);
    p.wh = String((whObj(p.fil) || (p.whs.length === 1 ? p.whs[0] : {})).id ?? '');
  } catch (e) {
    if (IVS !== p) return;
    if (e.ib === 'auth') { IVS = null; closeDlg(); return ibFail(e); }
    p.err = ibMsg(e);
  }
  if (IVS !== p) return;
  p.load = false; ivFill();
};
/* товардың таңланған складтағы iBox қалдығы; iBox склад бойынша бермесе ҳәм склад жалғыз болса — улыўма қалдық */
const ivHave = x => {
  const w = IVS.whs.find(y => String(y.id) === IVS.wh); if (!w) return null;
  if (x.wh && x.wh.length) { const r = x.wh.find(y => norm(y[0]) === norm(w.name)); return r ? r[1] : 0; }
  return IVS.whs.length === 1 && x.qty !== null ? x.qty : null;
};
const ivRead = () => {
  const p = IVS, g = id => $('#' + id, dlg); if (!p) return;
  if (g('iv-wh')) p.wh = g('iv-wh').value; if (g('iv-note')) p.note = g('iv-note').value; if (g('iv-st')) p.draft = g('iv-st').value === 'd'; if (g('iv-q')) p.q = g('iv-q').value; if (g('iv-sure')) p.sure = g('iv-sure').checked;
  for (const l of p.lines) { const q = $(`[data-iq="${l.id}"]`, dlg), pr = $(`[data-ip="${l.id}"]`, dlg); if (q) l.act = q.value; if (pr) l.price = pr.value; }
};
const ivDiff = l => (String(l.act).trim() === '' || l.plan === null ? null : Math.round((ipNum(l.act) - l.plan) * 10000) / 10000);
const ivDiffT = l => { const d = ivDiff(l); return d === null ? (l.plan === null ? 'iBox усы складтағы қалдықты бермеди' : 'санын жазың') : d === 0 ? 'дурыс — айырма жоқ' : d > 0 ? 'артық: +' + qtyT(d, l.unit) : 'кем: −' + qtyT(-d, l.unit); };
const ivRes = () => {
  const p = IVS, q = p.q.trim(); if (!p.wh) return '<p class="hint">Алдын складты таңлаң.</p>';
  if (q.length < 2) return '<p class="hint">Товар атынан кеминде 2 ҳәрип жазың.</p>';
  const have = new Set(p.lines.map(l => String(l.id))), l = p.prods.filter(x => match(x.name + ' ' + x.sku, q)).slice(0, 8);
  return l.length ? `<ul class="prres">${l.map(x => { const h = ivHave(x); return `<li><span>${esc(x.name)}<small>${esc([x.sku, h !== null ? 'iBox-та усы складта ' + qtyT(h, x.unit) : 'қалдығы белгисиз'].filter(Boolean).join(' · '))}</small></span><button type="button" class="btn line" data-act="ivadd" data-v="${esc(x.id)}"${have.has(String(x.id)) ? ' disabled' : ''}>${have.has(String(x.id)) ? 'Қосылған' : '+ Қосыў'}</button></li>`; }).join('')}</ul>` : '<p class="hint">Бундай товар iBox-та табылмады.</p>';
};
const ivSum = () => {
  const p = IVS, ds = p.lines.map(ivDiff), up = ds.filter(d => d > 0).length, dn = ds.filter(d => d < 0).length, eq = ds.filter(d => d === 0).length, w = p.whs.find(x => String(x.id) === p.wh);
  return `<div class="card note"><p><b>iBox-қа жазылады:</b> ${p.lines.length ? p.lines.length + ' түрли товар саналды — ' + up + ' артық, ' + dn + ' кем, ' + eq + ' дурыс' : 'товар қосылмаған'}${w ? ', «' + esc(w.name) + '» складында' : ''}.</p><p class="hint">${p.draft ? 'Қаралама болып сақланады: iBox-тағы «Инвентаризация» дизиминде көринеди, бирақ склад қалдығы өзгермейди. Тексерип, iBox-тың өзинде тамамлайсыз.' : 'Тамамланған болып жазылады: iBox-тағы қалдық бирден саналған санға теңлестириледи.'} Санап атырған ўақытта усы товарлардан сатыў ямаса приход болса, айырма қәте шығады.</p></div>`;
};
const ivLines = () => (IVS.lines.length ? `<ul class="prl">${IVS.lines.map(l => { const d = ivDiff(l); return `<li><b>${esc(l.name)}<small>iBox-та: ${l.plan === null ? 'белгисиз' : esc(qtyT(l.plan, l.unit))}</small></b><div><label><span>Саналды</span><input type="text" inputmode="decimal" data-iq="${esc(l.id)}" value="${esc(l.act)}" autocomplete="off"></label><label data-ipl="${esc(l.id)}"${d > 0 ? '' : ' hidden'}><span>1 данасының өзине түсер баҳасы, ${CUR[bcur()]}</span><input type="text" inputmode="decimal" data-ip="${esc(l.id)}" value="${esc(l.price)}" autocomplete="off"></label><button type="button" class="btn line" data-act="ivdel" data-v="${esc(l.id)}" aria-label="Өшириў">×</button></div><em class="ivd${d > 0 ? ' up' : d < 0 ? ' dn' : ''}" data-ivd="${esc(l.id)}">${esc(ivDiffT(l))}</em></li>`; }).join('')}</ul>` : '');
/* сан жазылғанда: қатардың айырмасы, баҳа қутысы ҳәм жуўмақ орнында жаңаланады (қуты фокусын жоғалтпаўы ушын) */
const ivTick = () => {
  ivRead();
  for (const l of IVS.lines) { const d = ivDiff(l), e = $(`[data-ivd="${l.id}"]`, dlg), pl = $(`[data-ipl="${l.id}"]`, dlg); if (e) { e.textContent = ivDiffT(l); e.className = 'ivd' + (d > 0 ? ' up' : d < 0 ? ' dn' : ''); } if (pl) pl.hidden = !(d > 0); }
  const m = $('#iv-sum', dlg); if (m) m.innerHTML = ivSum();
};
const ivBody = () => {
  const p = IVS, close = '<button type="button" class="btn line" data-act="close">Жабыў</button>';
  if (p.done) return `<p><b>Инвентаризация iBox-қа жазылды${p.done.number ? ' — № ' + esc(p.done.number) : ''}.</b></p><p class="hint">${esc(p.done.txt)}</p><div class="dbar">${close}</div>`;
  if (p.load) return '<p class="none"><span class="spin"></span> iBox-тан ең жаңа қалдық алынып атыр…</p>';
  if (p.err) return `<p class="bad">${esc(p.err)}</p><div class="dbar">${close}<button type="button" class="btn dark" data-act="ivretry">Қайта урыныў</button></div>`;
  if (!p.whs.length) return `<p class="bad">iBox склад дизимин бермеди.</p><div class="dbar">${close}</div>`;
  if (!((IB.curs || {})[bcur()] && IB.curs[bcur()].id != null)) return `<p class="bad">iBox валюта дизимин бермеди — iBox-тан шығып, қайта кириң.</p><div class="dbar">${close}</div>`;
  const dis = p.busy ? ' disabled' : '';
  return `<fieldset class="prf"${dis}><div class="grid">
      <label class="f"><span>Қайсы складта саналды</span><select id="iv-wh">${p.whs.length === 1 ? '' : '<option value="">таңлаң</option>'}${p.whs.map(x => `<option value="${esc(x.id)}"${String(x.id) === p.wh ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      <label class="f"><span>iBox-тағы статусы</span><select id="iv-st"><option value="d"${p.draft ? ' selected' : ''}>Қаралама — тексериў ушын, қалдық өзгермейди</option><option value="o"${p.draft ? '' : ' selected'}>Тамамланды — қалдық бирден өзгереди</option></select></label>
    </div>
    <label class="f"><span>Саналған товарды қосыў</span><input type="search" id="iv-q" value="${esc(p.q)}" placeholder="Товар аты ямаса артикулы" autocomplete="off"></label>
    <div id="iv-res">${ivRes()}</div>
    <div id="iv-lines">${ivLines()}</div>
    <label class="f"><span>Пикир (шәрт емес)</span><input type="text" id="iv-note" value="${esc(p.note)}" maxlength="200" autocomplete="off"></label></fieldset>
    <div id="iv-sum">${ivSum()}</div>
    <label class="chk"><input type="checkbox" id="iv-sure"${p.sure ? ' checked' : ''}${dis}><span>Саналған санларды тексердим</span></label>
    ${p.fail ? `<p class="bad">${esc(p.fail)}</p>` : ''}
    <div class="dbar"><button type="button" class="btn line" data-act="close"${dis}>Бийкарлаў</button><button type="submit" class="btn red"${dis}>${p.busy ? 'Жазылып атыр…' : 'iBox-қа жазыў'}</button></div>`;
};
const ivAdd = id => {
  const p = IVS; if (!p || p.busy) return; ivRead();
  const x = p.prods.find(y => String(y.id) === String(id)); if (!x || p.lines.some(l => String(l.id) === String(id))) return;
  p.lines.push({ id: x.id, name: x.name, unit: x.unit, plan: ivHave(x), act: '', price: '' });
  p.q = ''; ivFill(); const q = $(`[data-iq="${x.id}"]`, dlg); if (q) q.focus();
};
const ivDel = id => { const p = IVS; if (!p || p.busy) return; ivRead(); p.lines = p.lines.filter(l => String(l.id) !== String(id)); ivFill(); };
const ivGo = async () => {
  const p = IVS; if (!p || p.busy || p.load || p.err || p.done) return;
  ivRead();
  const w = p.whs.find(x => String(x.id) === p.wh);
  if (!w) return toast('Складты таңлаң');
  if (!p.lines.length) return toast('Кеминде бир товар қосың');
  for (const l of p.lines) {
    if (l.plan === null) return toast('«' + l.name + '»: iBox қалдығын бермеди — бул товарды дизимнен алып таслаң');
    if (String(l.act).trim() === '' || !(ipNum(l.act) >= 0)) return toast('«' + l.name + '»: саналған санын жазың (жоқ болса 0)');
    if (ivDiff(l) > 0 && !(ipNum(l.price) > 0)) return toast('«' + l.name + '»: артық шыққан товардың баҳасын жазың');
  }
  if (!p.sure) return toast('Алдын «Саналған санларды тексердим» дегенди белгилең');
  const lines = p.lines.map(l => ({ productId: l.id, plan: l.plan, actual: ipNum(l.act), price: ipNum(l.price) }));
  p.busy = true; p.fail = ''; ivFill();
  try {
    const r = await IBX.createInventory(ivOpt(), { whId: w.id, currencyId: IB.curs[bcur()].id, status: p.draft ? IBX.IV_ST.draft : IBX.IV_ST.done, comment: p.note, lines });
    if (IVS !== p) return;
    p.busy = false; p.done = { number: r.number, txt: lines.length + ' түрли товар, «' + w.name + '» складында' + (p.draft ? ' (қаралама — iBox-та тексерип тамамлаң)' : '') + '.' };
    SK.clear(); DC.clear(); IBP = null; try { localStorage.removeItem(IBPK); } catch (e) { /* */ }
    ivFill();
  } catch (e) {
    if (IVS !== p) return;
    p.busy = false;
    if (e.ib === 'auth') { IVS = null; closeDlg(); return ibFail(e); }
    /* жуўап келмесе, ҳүжжет жазылған болыўы мүмкин: еки рет жазылмаўы ушын алдын тексериў керек */
    p.fail = e.ib === 'net' || e.ib === 'timeout' ? 'iBox-тан жуўап келмеди. Инвентаризация жазылған болыўы мүмкин — қайта жазбастан бурын iBox-тағы «Инвентаризация» дизимин тексериң.' : 'Жазылмады. ' + ibMsg(e);
    ivFill();
  }
};

/* ---------- iBox-қа валюта алмастырыўды жазыў (бир кассаның ишинде: сум ↔ доллар) ---------- */
let CXS = null;
const cxFill = () => { const e = $('#cx', dlg); if (e && CXS) e.innerHTML = cxBody(); };
const cxOpt = () => ({ host: IB.host, token: IB.token, filial: CXS.fil });
const cxDlg = () => {
  if (!ibOn()) return;
  CXS = { fil: kFil(), load: true, err: '', fail: '', busy: false, done: null, boxes: [], box: '', dir: 'UZS', amt: '', rt: '', note: '', sure: false };
  openDlg(`<form method="dialog" class="dform">${dhead('Валюта алмастырыў')}<div id="cx" class="snd"></div></form>`, cxGo, 'wide');
  cxPrep();
};
const cxPrep = async () => {
  const p = CXS;
  p.load = true; p.err = ''; p.fail = ''; cxFill();
  try {
    const opt = cxOpt();
    await whEnsure(opt, p.fil);
    const boxes = await IBX.dir(opt, 'finance_cashbox');
    if (CXS !== p) return;
    p.boxes = boxes;
    const wh = whObj(p.fil), saved = (IB.pbox || {})[p.fil], byName = wh ? boxes.find(b => norm(b.name).includes(norm(wh.name))) : null;
    p.box = String((boxes.find(b => String(b.id) === String(saved)) || byName || (boxes.length === 1 ? boxes[0] : {})).id ?? '');
    /* курс: iBox-тағы бүгинги курс, болмаса программадағы курс */
    const usd = (IB.curs || {}).USD; let r = null;
    if (usd && usd.id != null && (IB.base || 'UZS') === 'UZS') { try { r = await IBX.rateNear(opt, usd.id); } catch (e) { if (e.ib === 'auth') throw e; } }
    if (CXS !== p) return;
    p.rt = String(r && r.type === 1 && r.rate > 0 ? r.rate : rate() || '');
  } catch (e) {
    if (CXS !== p) return;
    if (e.ib === 'auth') { CXS = null; closeDlg(); return ibFail(e); }
    p.err = ibMsg(e);
  }
  if (CXS !== p) return;
  p.load = false; cxFill();
};
const cxRead = () => { const p = CXS, g = id => $('#' + id, dlg); if (!p) return; if (g('cx-amt')) p.amt = g('cx-amt').value; if (g('cx-rt')) p.rt = g('cx-rt').value; if (g('cx-note')) p.note = g('cx-note').value; if (g('cx-box')) p.box = g('cx-box').value; if (g('cx-dir')) p.dir = g('cx-dir').value; if (g('cx-sure')) p.sure = g('cx-sure').checked; };
/* берилетуғын валюта p.dir; алынатуғын сумма: сум → $ бөлинеди, $ → сум көбейтиледи */
const cxCalc = () => { const p = CXS, a = ipNum(p.amt), r = ipNum(p.rt), to = p.dir === 'UZS' ? 'USD' : 'UZS'; return { a, r, to, get: a > 0 && r > 0 ? Math.round((p.dir === 'UZS' ? a / r : a * r) * 100) / 100 : 0 }; };
const cxSum = () => {
  const p = CXS, c = cxCalc(), box = p.boxes.find(b => String(b.id) === p.box);
  return `<div class="card note"><p><b>iBox-қа жазылады:</b> ${c.get > 0 ? esc(moneyT(c.a, p.dir)) + ' бериледи → ' + esc(moneyT(c.get, c.to)) + ' алынады' : 'сумма ямаса курс жоқ'}${box ? ', «' + esc(box.name) + '» кассасында' : ''}.</p><p class="hint">Кассада бир валюта азаяды, екиншиси көбейеди. Бул ҳүжжетте қаралама жоқ — iBox-қа бирден өткериледи. Қәте жазылса, оны iBox-тағы «Обмен валют» дизиминен өширесиз.</p></div>`;
};
const cxBody = () => {
  const p = CXS, close = '<button type="button" class="btn line" data-act="close">Жабыў</button>';
  if (p.done) return `<p><b>Алмастырыў iBox-қа жазылды${p.done.number ? ' — № ' + esc(p.done.number) : ''}.</b></p><p class="hint">${esc(p.done.txt)}</p><div class="dbar">${close}</div>`;
  if (p.load) return '<p class="none"><span class="spin"></span> iBox-тан мағлыўмат алынып атыр…</p>';
  if (p.err) return `<p class="bad">${esc(p.err)}</p><div class="dbar">${close}<button type="button" class="btn dark" data-act="cxretry">Қайта урыныў</button></div>`;
  const cu = IB.curs || {};
  if (!(cu.UZS && cu.UZS.id != null && cu.USD && cu.USD.id != null)) return `<p class="bad">iBox-та сум ҳәм доллар екеўи де ашылған болыўы керек.</p><div class="dbar">${close}</div>`;
  if (!p.boxes.length) return `<p class="bad">iBox касса дизимин бермеди.</p><p class="hint">Бул логинге кассаларды көриў рухсаты керек.</p><div class="dbar">${close}</div>`;
  const dis = p.busy ? ' disabled' : '';
  return `<div class="grid">
      <label class="f"><span>Қайсы кассада</span><select id="cx-box"${dis}>${p.boxes.length === 1 ? '' : '<option value="">таңлаң</option>'}${p.boxes.map(x => `<option value="${esc(x.id)}"${String(x.id) === p.box ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      <label class="f"><span>Не ислейсиз</span><select id="cx-dir"${dis}><option value="UZS"${p.dir === 'UZS' ? ' selected' : ''}>Сум берип, доллар аламан</option><option value="USD"${p.dir === 'USD' ? ' selected' : ''}>Доллар берип, сум аламан</option></select></label>
      <label class="f"><span id="cx-amtl">Қанша ${p.dir === 'UZS' ? 'сум' : 'доллар'} бересиз</span><input type="text" inputmode="decimal" id="cx-amt" value="${esc(p.amt)}" autocomplete="off"${dis}></label>
      <label class="f"><span>Курс: 1 $ = неше сум</span><input type="text" inputmode="decimal" id="cx-rt" value="${esc(p.rt)}" autocomplete="off"${dis}></label>
      <label class="f wide"><span>Пикир (шәрт емес)</span><input type="text" id="cx-note" value="${esc(p.note)}" maxlength="200" autocomplete="off"${dis}></label>
    </div>
    <div id="cx-sum">${cxSum()}</div>
    <label class="chk"><input type="checkbox" id="cx-sure"${p.sure ? ' checked' : ''}${dis}><span>Сумма менен курсты тексердим</span></label>
    ${p.fail ? `<p class="bad">${esc(p.fail)}</p>` : ''}
    <div class="dbar"><button type="button" class="btn line" data-act="close"${dis}>Бийкарлаў</button><button type="submit" class="btn red"${dis}>${p.busy ? 'Жазылып атыр…' : 'iBox-қа жазыў'}</button></div>`;
};
const cxGo = async () => {
  const p = CXS; if (!p || p.busy || p.load || p.err || p.done) return;
  cxRead();
  const c = cxCalc(), cu = IB.curs || {}, box = p.boxes.find(b => String(b.id) === p.box);
  if (!box) return toast('Кассаны таңлаң');
  if (!(c.a > 0)) return toast('Сумманы жазың');
  if (!(c.r > 0)) return toast('Курсты жазың');
  if (!p.sure) return toast('Алдын «Сумма менен курсты тексердим» дегенди белгилең');
  p.busy = true; p.fail = ''; cxFill();
  try {
    const r = await IBX.createExchange(cxOpt(), { cashboxId: box.id, amount: c.a, fromId: cu[p.dir].id, toId: cu[c.to].id, rate: c.r, rateType: p.dir === 'UZS' ? 1 : -1, comment: p.note });
    if (CXS !== p) return;
    p.busy = false; p.done = { number: r.number, txt: moneyT(c.a, p.dir) + ' → ' + moneyT(c.get, c.to) + ', «' + box.name + '» кассасында.' };
    KR.clear(); TD = null; DC.clear(); cxFill();
  } catch (e) {
    if (CXS !== p) return;
    p.busy = false;
    if (e.ib === 'auth') { CXS = null; closeDlg(); return ibFail(e); }
    /* жуўап келмесе, ҳүжжет жазылған болыўы мүмкин: еки рет жазылмаўы ушын алдын тексериў керек */
    p.fail = e.ib === 'net' || e.ib === 'timeout' ? 'iBox-тан жуўап келмеди. Алмастырыў жазылған болыўы мүмкин — қайта жазбастан бурын iBox-тағы «Обмен валют» дизимин тексериң.' : 'Жазылмады. ' + ibMsg(e);
    cxFill();
  }
};

/* ---------- iBox-қа расход ҳәм кирис жазыў (клиентсиз ақша қозғалысы) ---------- */
const MV_T = { out: { h: 'Расход жазыў', dirL: 'Расход түри', boxL: 'Қайсы кассадан', ok: 'Расход iBox-қа жазылды', eff: 'Кассадағы ақша азаяды ҳәм расход есабатқа түседи. Қәте жазылса, оны iBox-тағы «Расход» дизиминен өширесиз.', lst: '«Расход»', kind: 'payment-made-other' },
  in: { h: 'Кирис жазыў', dirL: 'Кирис түри', boxL: 'Қайсы кассаға', ok: 'Кирис iBox-қа жазылды', eff: 'Кассадағы ақша көбейеди. Бул клиент төлеми емес — клиент төлемин «Қарыз» бетинен қабыллаң. Қәте жазылса, оны iBox-тағы «Приход» дизиминен өширесиз.', lst: '«Приход»', kind: 'payment-received-other' } };
let MVS = null;
const mvFill = () => { const e = $('#mv', dlg); if (e && MVS) e.innerHTML = mvBody(); };
const mvDlg = kind => {
  if (!MV_T[kind] || !ibOn()) return;
  MVS = { kind, fil: kFil(), load: true, err: '', fail: '', busy: false, done: null, boxes: [], dirs: [], box: '', dir: '', cur: bcur(), amt: '', draft: false, note: '', inf: null, rate: null, needRate: false };
  openDlg(`<form method="dialog" class="dform">${dhead(MV_T[kind].h)}<div id="mv" class="snd"></div></form>`, mvGo, 'wide');
  mvPrep();
};
const mvOpt = () => ({ host: IB.host, token: IB.token, filial: MVS.fil });
const mvRate = async () => {
  const p = MVS, ci = (IB.curs || {})[p.cur];
  p.rate = null; p.needRate = p.cur !== (p.inf.base || IB.base || 'UZS');
  if (p.needRate && ci && ci.id != null) p.rate = await IBX.rateNear(mvOpt(), ci.id);
};
const mvPrep = async () => {
  const p = MVS;
  p.load = true; p.err = ''; p.fail = ''; mvFill();
  try {
    const opt = mvOpt();
    await whEnsure(opt, p.fil);
    const wh = whObj(p.fil), [inf, boxes, dirs] = await Promise.all([IBX.info(opt), IBX.dir(opt, 'finance_cashbox'), IBX.moveDirs(opt, p.kind)]);
    if (MVS !== p) return;
    p.inf = inf; p.boxes = boxes; p.dirs = dirs;
    const saved = (IB.pbox || {})[p.fil], byName = wh ? boxes.find(b => norm(b.name).includes(norm(wh.name))) : null;
    p.box = String((boxes.find(b => String(b.id) === String(saved)) || byName || boxes.find(b => String(b.id) === String(inf.cfg.cashbox)) || (boxes.length === 1 ? boxes[0] : {})).id ?? '');
    const sd = ((IB.mdir || {})[p.kind] || {})[p.fil];
    p.dir = String((dirs.find(x => String(x.id) === String(sd)) || (dirs.length === 1 ? dirs[0] : {})).id ?? '');
    await mvRate();
  } catch (e) {
    if (MVS !== p) return;
    if (e.ib === 'auth') { MVS = null; closeDlg(); return ibFail(e); }
    p.err = ibMsg(e);
  }
  if (MVS !== p) return;
  p.load = false; mvFill();
};
const mvRead = () => { const p = MVS, g = id => $('#' + id, dlg); if (!p) return; if (g('mv-amt')) p.amt = g('mv-amt').value; if (g('mv-note')) p.note = g('mv-note').value; if (g('mv-box')) p.box = g('mv-box').value; if (g('mv-dir')) p.dir = g('mv-dir').value; if (g('mv-st')) p.draft = g('mv-st').value === 'd'; };
const mvSum = () => {
  const p = MVS, T = MV_T[p.kind], amt = ipNum(p.amt), boxN = (p.boxes.find(b => String(b.id) === p.box) || {}).name || '', dirN = (p.dirs.find(x => String(x.id) === p.dir) || {}).name || '';
  return `<div class="card note"><p><b>iBox-қа жазылады:</b> ${p.kind === 'out' ? 'расход' : 'кирис'} — ${amt > 0 ? esc(moneyT(amt, p.cur)) : 'сумма жоқ'}${dirN ? ', «' + esc(dirN) + '»' : ''}${boxN ? ', «' + esc(boxN) + '» кассасы' : ''}.</p><p class="hint">${p.draft ? 'Қаралама болып сақланады: iBox-та көринеди, бирақ касса өзгермейди.' : T.eff}</p></div>`;
};
const mvBody = () => {
  const p = MVS, T = MV_T[p.kind], close = '<button type="button" class="btn line" data-act="close">Жабыў</button>';
  if (p.done) return `<p><b>${T.ok}${p.done.number ? ' — № ' + esc(p.done.number) : ''}.</b></p><p class="hint">${esc(p.done.txt)}</p><div class="dbar">${close}<button type="button" class="btn line" data-act="mvdlg" data-v="${p.kind}">Және биреўин жазыў</button></div>`;
  if (p.load) return '<p class="none"><span class="spin"></span> iBox-тан мағлыўмат алынып атыр…</p>';
  if (p.err) return `<p class="bad">${esc(p.err)}</p><div class="dbar">${close}<button type="button" class="btn dark" data-act="mvretry">Қайта урыныў</button></div>`;
  if (!p.boxes.length) return `<p class="bad">iBox касса дизимин бермеди.</p><p class="hint">Бул логинге кассаларды көриў рухсаты керек.</p><div class="dbar">${close}</div>`;
  if (!p.dirs.length) return `<p class="bad">iBox «${T.dirL.toLowerCase()}» дизимин бермеди.</p><p class="hint">iBox-та кеминде бир ${p.kind === 'out' ? 'расход' : 'кирис'} түри ашылған болыўы ҳәм логинге оны көриў рухсаты болыўы керек.</p><div class="dbar">${close}</div>`;
  const curs = CURS.filter(c => (IB.curs || {})[c] && IB.curs[c].id != null), badRate = p.needRate && !p.rate, can = !badRate && !p.busy, dis = p.busy ? ' disabled' : '';
  const opts = (list, sel, ph) => (ph ? `<option value="">${ph}</option>` : '') + list.map(x => `<option value="${esc(x.id)}"${String(x.id) === String(sel) ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
  return `<div class="grid">
      <label class="f"><span>Сумма</span><input type="text" inputmode="decimal" id="mv-amt" value="${esc(p.amt)}" autocomplete="off"${dis}></label>
      <label class="f"><span>Валюта</span><select id="mv-cur"${p.busy || curs.length < 2 ? ' disabled' : ''}>${curs.map(c => `<option value="${c}"${c === p.cur ? ' selected' : ''}>${CUR[c]}</option>`).join('')}</select></label>
      <label class="f"><span>${T.dirL}</span><select id="mv-dir"${dis}>${opts(p.dirs, p.dir, p.dirs.length === 1 ? '' : 'таңлаң')}</select></label>
      <label class="f"><span>${T.boxL}</span><select id="mv-box"${dis}>${opts(p.boxes, p.box, p.boxes.length === 1 ? '' : 'таңлаң')}</select></label>
      <label class="f"><span>iBox-тағы статусы</span><select id="mv-st"${dis}><option value="o"${p.draft ? '' : ' selected'}>Өткерилди — касса өзгереди</option><option value="d"${p.draft ? ' selected' : ''}>Қаралама — тексериў ушын, касса өзгермейди</option></select></label>
      <label class="f"><span>Пикир (не ушын)</span><input type="text" id="mv-note" value="${esc(p.note)}" maxlength="200" autocomplete="off"${dis}></label>
    </div>
    ${p.rate ? `<p class="hint">iBox курсы: ${p.rate.type === -1 ? '1 ' + esc(CUR[p.inf.base || IB.base] || '') + ' = ' + esc(String(p.rate.rate)) + ' ' + CUR[p.cur] : '1 ' + CUR[p.cur] + ' = ' + fmtN(p.rate.rate) + ' ' + esc(CUR[p.inf.base || IB.base] || '')}</p>` : ''}
    ${badRate ? '<p class="bad">iBox-та бул валютаның бүгинги курсы табылмады. Курсты iBox-та киргизиң.</p>' : ''}
    <div id="mv-sum">${mvSum()}</div>
    ${p.fail ? `<p class="bad">${esc(p.fail)}</p>` : ''}
    <div class="dbar"><button type="button" class="btn line" data-act="close"${dis}>Бийкарлаў</button><button type="submit" class="btn red"${can ? '' : ' disabled'}>${p.busy ? 'Жазылып атыр…' : 'iBox-қа жазыў'}</button></div>`;
};
const mvGo = async () => {
  const p = MVS; if (!p || p.busy || p.load || p.err || p.done) return;
  mvRead();
  const T = MV_T[p.kind], M = IBX.MOVE[p.kind], amt = ipNum(p.amt), ci = (IB.curs || {})[p.cur], box = p.boxes.find(b => String(b.id) === p.box), dr = p.dirs.find(x => String(x.id) === p.dir);
  if (!(amt > 0)) return toast('Сумманы жазың');
  if (!dr) return toast(T.dirL + 'н таңлаң');
  if (!box) return toast('Кассаны таңлаң');
  if (!ci || ci.id == null || (p.needRate && !p.rate)) return;
  p.busy = true; p.fail = ''; mvFill();
  try {
    const r = await IBX.createMove(mvOpt(), p.kind, { currencyId: ci.id, currencyCode: p.cur, cashboxId: box.id, cashboxName: box.name, directionId: dr.id, amount: amt, status: p.draft ? M.draft : M.done, comment: p.note, userId: p.inf.userId, rate: p.rate });
    if (MVS !== p) return;
    IB.pbox = { ...(IB.pbox || {}), [p.fil]: box.id }; IB.mdir = { ...(IB.mdir || {}), [p.kind]: { ...((IB.mdir || {})[p.kind] || {}), [p.fil]: dr.id } }; saveIb();
    p.busy = false; p.done = { number: r.number, txt: moneyT(amt, p.cur) + ' — «' + dr.name + '», «' + box.name + '» кассасы' + (p.draft ? ' (қаралама)' : '') + '.' };
    KR.clear(); TD = null; DC.clear(); mvFill();
  } catch (e) {
    if (MVS !== p) return;
    p.busy = false;
    if (e.ib === 'auth') { MVS = null; closeDlg(); return ibFail(e); }
    /* жуўап келмесе, ҳүжжет жазылған болыўы мүмкин: еки рет жазылмаўы ушын алдын тексериў керек */
    p.fail = e.ib === 'net' || e.ib === 'timeout' ? 'iBox-тан жуўап келмеди. Ҳүжжет жазылған болыўы мүмкин — қайта жазбастан бурын iBox-тағы ' + T.lst + ' дизимин тексериң.' : 'Жазылмады. ' + ibMsg(e);
    mvFill();
  }
};
const mvBtns = () => '<button type="button" class="btn dark" data-act="mvdlg" data-v="out">− Расход жазыў</button><button type="button" class="btn line" data-act="mvdlg" data-v="in">+ Кирис жазыў</button><button type="button" class="btn line" data-act="ctdlg">⇄ Кассалар арасы</button><button type="button" class="btn line" data-act="cxdlg">$ Валюта алмастырыў</button>';
const ipGo = async () => {
  const p = IPY; if (!p || p.busy || p.load || p.err || p.done) return;
  ipRead();
  const amt = ipNum(p.amt), ci = (IB.curs || {})[p.cur], box = p.boxes.find(b => String(b.id) === p.box), cl = p.cl.find(c => String(c.id) === p.pick);
  if (!cl) return toast('Клиентти таңлаң');
  if (!(amt > 0)) return toast('Сумманы жазың');
  if (!box) return toast('Кассаны таңлаң');
  if (!ci || ci.id == null || (p.needRate && !p.rate)) return;
  p.busy = true; p.fail = ''; ipFill();
  try {
    const r = await IBX.createPayment(ipOpt(), { outletId: cl.id, currencyId: ci.id, currencyCode: p.cur, cashboxId: box.id, cashboxName: box.name, amount: amt, status: p.st, comment: p.note, userId: p.inf.userId, rate: p.rate, comp: p.inf.cfg.alloc !== 1 ? IBX.payAlloc(p.inv, amt) : [] });
    if (IPY !== p) return;
    IB.pbox = { ...(IB.pbox || {}), [p.fil]: box.id }; saveIb();
    p.busy = false; p.done = { number: r.number, txt: cl.name + ' — ' + moneyT(amt, p.cur) + ', «' + box.name + '» кассасына' + (p.st === 71 ? ' (қаралама)' : '') + '.' };
    KR.clear(); TD = null; ipFill();
    if (p.st !== 71) ibDebts();
  } catch (e) {
    if (IPY !== p) return;
    p.busy = false;
    if (e.ib === 'auth') { IPY = null; closeDlg(); return ibFail(e); }
    /* жуўап келмесе, төлем жазылған болыўы мүмкин: еки рет жазылмаўы ушын алдын тексериў керек */
    p.fail = e.ib === 'net' || e.ib === 'timeout' ? 'iBox-тан жуўап келмеди. Төлем жазылған болыўы мүмкин — қайта жазбастан бурын iBox-тағы «Приход» дизимин тексериң.' : 'Төлем жазылмады. ' + ibMsg(e);
    ipFill();
  }
};
const debtMsg = v => {
  const d = debtOk() && IBD.list.find((x, i) => String(x.id ?? 'i' + i) === v); if (!d) return;
  const s = S.settings;
  shareDlg('Клиентке еслетпе', [`Ассалаўма әлейкум, ${d.name}! ${s.name}.`, `Сизиң қарызыңыз: ${debtT(d)}.`, 'Төлеп қойыўыңызды сораймыз.', '', s.phone ? 'Сораўлар болса: ' + s.phone : ''].filter((x, i, a) => x || (i && a[i - 1])).join('\n').trim(), d.phone);
};

/* ---------- iBox склады: товар қалдықлары ---------- */
const SK = new Map(), SK_TTL = 10 * 60e3, SK_LOW = 2, SK_MAX = 150;
const SK_ST = [['in', 'Складта бар'], ['low', 'Аз қалды'], ['out', 'Таўсылған'], ['all', 'Ҳәммеси']];
let skBusy = '';
const skFil = () => { const f = (IB.filials || []).find(x => String(x.id) === String(S.sfil)); return f ? f.id : IB.fil; };
const skKey = () => IB.host + '|' + skFil() + '|' + whCur(skFil());
const skLoad = async () => {
  if (!ibOn() || skBusy) return;
  const fil = skFil(), o = { host: IB.host, token: IB.token, filial: fil }, base = IB.base || 'UZS';
  let key = skKey();
  skBusy = '1'; refresh();
  try {
    await whEnsure(o, fil); key = skKey();
    const wh = whObj(fil);
    /* товарлар дизими — тийкарғы; баҳа есабаты бөлек: оған рухсат болмаса да қалдықлар көринеди */
    const [rows, rep] = await Promise.all([IBX.products(o, null, base), IBX.stockReport(o, base, wh && wh.id).then(v => ({ v }), e => { if (e.ib === 'auth') throw e; return { e: ibMsg(e) }; })]);
    SK.set(key, { at: Date.now(), rows, rep, wh: wh ? wh.name : '' });
    if (String(fil) === String(IB.fil)) { IBP = { at: Date.now(), host: IB.host, rows }; try { localStorage.setItem(IBPK, JSON.stringify(IBP)); } catch (e) { /* */ } }
  } catch (e) { skBusy = ''; if (e.ib === 'auth') return ibFail(e); SK.set(key, { at: Date.now(), err: ibMsg(e), rows: [], rep: { e: '' } }); }
  skBusy = ''; mounted = ''; refresh();
};
const skQty = p => { if (!S.swh) return n0(p.qty); const w = (p.wh || []).find(x => x[0] === S.swh); return w ? w[1] : 0; };
const skRows = d => {
  const cat = S.scat ? (IB.cats || []).find(c => String(c.id) === String(S.scat)) : null;
  return d.rows.filter(p => {
    const q = skQty(p);
    return (S.sst === 'all' || (S.sst === 'in' ? q > 0 : S.sst === 'low' ? q > 0 && q <= SK_LOW : q <= 0))
      && (!cat || String(p.catId) === String(cat.id) || p.cat === cat.name) && match(p.name + ' ' + p.sku + ' ' + p.cat, S.sq);
  }).sort((a, b) => (S.sst === 'low' ? skQty(a) - skQty(b) : 0) || a.name.localeCompare(b.name, 'ru'));
};
const qtyT = (q, u) => fmtC(q, 'USD') + (u ? ' ' + u : '');
const lSklad = () => {
  const d = SK.get(skKey()); if (!d || d.err) return '';
  const l = skRows(d), cu = S.settings.cur === 'USD' ? 'USD' : 'UZS';
  if (!d.rows.length) return empty('Товар жоқ', 'iBox-та бул филиалда актив товар табылмады.');
  if (!l.length) return '<p class="none">Бул сүзги бойынша товар табылмады.</p>';
  const byId = (d.rep.v && d.rep.v.byId) || {};
  return `<p class="hint">${l.length} товар · жәми ${qtyT(sumBy(l, skQty))} дана</p><ul class="slist">${l.slice(0, SK_MAX).map(p => {
    const q = skQty(p), pr = (p.prices || []).find(x => x.v > 0), c = byId[p.id], wh = (p.wh || []).filter(w => w[1]);
    return `<li><span class="sl-n"><b>${esc(p.name)}</b><small>${esc([p.cat, p.sku].filter(Boolean).join(' · '))}</small>
      ${!S.swh && wh.length > 1 ? `<small class="sl-w">${wh.map(w => `<i>${esc(w[0])}: <b>${qtyT(w[1])}</b></i>`).join('')}</small>` : !S.swh && wh.length === 1 ? `<small>${esc(wh[0][0])}</small>` : ''}</span>
      <span class="sl-v"><b class="num ${q <= 0 ? 'bad' : q <= SK_LOW ? 'low' : ''}">${qtyT(q, p.unit || 'дана')}</b>
      ${pr ? `<small class="num">сатыў: ${esc(moneyT(pr.v, pr.cur === 'USD' ? 'USD' : 'UZS'))}</small>` : ''}${c && c.avg ? `<small class="num">өзине түсер: ${esc(moneyT(c.avg, c.cur === 'USD' ? 'USD' : 'UZS'))}</small>` : ''}</span></li>`; }).join('')}</ul>
    ${l.length > SK_MAX ? `<p class="none">Және ${l.length - SK_MAX} товар бар — излеў ямаса категория менен анықлаң.</p>` : ''}`;
};
const vSklad = () => {
  const head = (sub, act = '') => `<div class="head"><div><h1>Склад</h1><p>${sub}</p></div>${act}</div>`;
  if (!IB_CAN) return head('iBox-тағы товар қалдықлары') + empty('Бул жерде көринбейди', 'iBox-қа тек программаның сайттағы нусқасынан шығыўға болады. Складты көриў ушын сайттағы нусқаны ашың.', `<div class="row"><a class="btn red" href="${SITE}#sklad" target="_blank" rel="noopener">Сайттағы нусқаны ашыў</a></div>`);
  if (!IB.token) return head('iBox-тағы товар қалдықлары') + empty('Дәслеп iBox-қа кириң', 'iBox-тағы логин ҳәм паролыңыз бенен кирсеңиз, складтағы товарлар усы жерде шығады.', '<div class="row"><button type="button" class="btn red" data-act="iblogin">iBox-қа кириў</button></div>');
  const d = SK.get(skKey()), busy = !!skBusy, fl = IB.filials || [];
  if (!skBusy && (!d || (!d.err && Date.now() - d.at > SK_TTL))) setTimeout(skLoad, 0);
  const act = `<div class="acts"><button type="button" class="btn dark" data-act="prdlg">+ Товар келиўин жазыў</button><button type="button" class="btn line" data-act="trdlg">⇄ Товар көшириў</button><button type="button" class="btn line" data-act="ivdlg">☑ Инвентаризация</button><button type="button" class="btn line" data-act="skreload"${skBusy ? ' disabled' : ''}>${busy ? 'Алынып атыр…' : 'Жаңалаў'}</button></div>`;
  const fils = fl.length > 1 ? `<div class="chips" role="group" aria-label="Филиал">${fl.map(f => `<button type="button" class="chip${String(f.id) === String(skFil()) ? ' on' : ''}" data-act="sfil" data-v="${esc(f.id)}">${esc(f.name)}</button>`).join('')}</div>` : '';
  if (!d) return head('iBox-тағы товар қалдықлары', act) + `<div class="vhead">${fils}</div><p class="none"><span class="spin"></span> iBox-тан товарлар алынып атыр…</p>`;
  if (d.err) return head('iBox-тағы товар қалдықлары', act) + `<div class="vhead">${fils}</div><div class="card"><p class="bad">${esc(d.err)}</p><div class="row"><button type="button" class="btn dark" data-act="skreload">Қайта урыныў</button></div></div>`;
  const whs = [...new Set(d.rows.flatMap(p => (p.wh || []).map(w => w[0])))].sort((a, b) => a.localeCompare(b, 'ru'));
  if (S.swh && !whs.includes(S.swh)) S.swh = '';
  /* басында — таңланған дүканның склады */
  if (!S.swhT && d.wh) { const w = whs.find(x => norm(x) === norm(d.wh)); if (w) S.swh = w; }
  const repOk = norm(S.swh) === norm(d.wh || '');
  const cats = (IB.cats || []).filter(c => d.rows.some(p => String(p.catId) === String(c.id) || p.cat === c.name));
  if (S.scat && !cats.some(c => String(c.id) === String(S.scat))) S.scat = '';
  const inS = d.rows.filter(p => skQty(p) > 0), low = inS.filter(p => skQty(p) <= SK_LOW).length, out = d.rows.length - inS.length;
  const cnt = { in: inS.length, low, out, all: d.rows.length }, r = repOk ? d.rep.v : null;
  /* есабат болмаса — қалдық сатыў баҳасында есапланады */
  const sale = inS.reduce((m, p) => { const pr = (p.prices || []).find(x => x.v > 0 && (x.cur === 'UZS' || x.cur === 'USD')); if (pr) addCur(m, pr.cur, pr.v * skQty(p)); return m; }, {});
  return `${head((S.swh ? '«' + esc(S.swh) + '» · ' : '') + 'iBox-тағы товар қалдықлары · жаңаланды ' + esc(agoT(d.at)), act)}
  <div class="tiles">
    <div class="tile"><span>Складта бар</span><b class="num">${inS.length}</b><small>товар түри</small></div>
    <div class="tile"><span>Жәми</span><b class="num">${qtyT(sumBy(inS, skQty))}</b><small>дана</small></div>
    <div class="tile"><span>Склад баҳасы</span>${r ? tileSum(r.cost) : '<b>—</b>'}<small>${r ? 'өзине түсер баҳада' : repOk ? 'есабат алынбады' : 'тек ' + (d.wh ? '«' + esc(d.wh) + '»' : 'ҳәмме склад') + ' ушын бар'}</small></div>
    <div class="tile"><span>Сатылса түседи</span>${tileSum(r && curList(r.rev).length ? r.rev : sale)}<small>сатыў баҳасында</small></div>
  </div>
  ${low || out ? `<div class="row">${low ? `<button type="button" class="chip warn" data-act="sst" data-v="low">Аз қалды: ${low} товар</button>` : ''}${out ? `<button type="button" class="chip" data-act="sst" data-v="out">Таўсылған: ${out}</button>` : ''}</div>` : ''}
  <div class="vhead">
    ${fils}
    <label class="search">${IC.search}<input type="search" id="sq" data-q="sq" value="${esc(S.sq)}" placeholder="Товар аты ямаса артикули" autocomplete="off" aria-label="Товар излеў"></label>
    <div class="chips" role="group" aria-label="Қалдық">${SK_ST.map(([k, t]) => `<button type="button" class="chip${S.sst === k ? ' on' : ''}" data-act="sst" data-v="${k}" aria-pressed="${S.sst === k}">${t}${k === 'low' ? ' (' + SK_LOW + ' ҳәм кем)' : ''} <i>${cnt[k]}</i></button>`).join('')}</div>
    ${cats.length > 1 ? `<div class="chips" role="group" aria-label="Категория">${[{ id: '', name: 'Барлық категория' }, ...cats].map(c => `<button type="button" class="chip${String(S.scat) === String(c.id) ? ' on' : ''}" data-act="scat" data-v="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div>` : ''}
    ${whs.length > 1 ? `<div class="chips" role="group" aria-label="Склад">${['', ...whs].map(w => `<button type="button" class="chip${S.swh === w ? ' on' : ''}" data-act="swh" data-v="${esc(w)}">${esc(w || 'Барлық склад')}</button>`).join('')}</div>` : ''}
  </div>
  <div id="vlist">${lSklad()}</div>
  <p class="foot">Қалдықлар iBox-тағы «Товары» дизиминен, склад баҳасы «Остатки» есабатынан алынады. Программа iBox складында ҳеш нәрсе өзгертпейди.${d.rep.e ? ' Склад баҳасы алынбады: ' + esc(d.rep.e) : ''}</p>`;
};

/* ---------- iBox сатыўлары ---------- */
const SL = new Map(), SL_MAX = 150;
const SL_TAB = [['prod', 'Товарлар'], ['doc', 'Чеклер'], ['cli', 'Клиентлер'], ['emp', 'Сатыўшылар']];
let slBusy = '';
const slLoad = async () => {
  if (!ibOn() || slBusy) return;
  const fil = kFil(), o = { host: IB.host, token: IB.token, filial: fil }, per = IBX.range(S.kper);
  slBusy = '1'; refresh();
  const part = async f => { try { return { v: await f() }; } catch (e) { if (e.ib === 'auth') throw e; return { e: ibMsg(e) }; } };
  try {
    await whEnsure(o, fil);
    const key = kKey(), wh = whObj(fil), wid = wh && wh.id;
    const [prod, cli, emp, doc] = await Promise.all([part(() => IBX.profit(o, per, wid)), part(() => IBX.party(o, per, 'cli', wid)), part(() => IBX.party(o, per, 'emp', wid)), part(() => IBX.sales(o, per, wid, bcur()))]);
    /* iBox клиент ҳәм сатыўшы есабатын дүкан бойынша бөлмесе — жәми товарлар жәмине туўра келмейди */
    const off = x => !!(wh && prod.v && x.v && Math.abs(sumBy(x.v, r => r.rev) - prod.v.rev) > Math.max(1, Math.abs(prod.v.rev) * 0.01));
    SL.set(key, { at: Date.now(), per: per.label, prod, cli, emp, doc, wh: wh ? wh.name : '', all: { cli: off(cli), emp: off(emp) } });
  } catch (e) { slBusy = ''; return ibFail(e); }
  slBusy = ''; mounted = ''; refresh();
};
/* ҳәр бир сатыў ҳүжжети: ким алды, қаншаға, төленди ме */
const lDocs = d => {
  const x = d.doc; if (!x) return ''; if (x.e) return kErr(x.e);
  const all = x.v.rows, l = all.filter(r => match([r.name, r.no, r.who, r.note].join(' '), S.slq));
  if (!all.length) return '<div class="card"><p class="none">Усы дәўирде сатыў ҳүжжети жоқ.</p></div>';
  if (!l.length) return '<p class="none">Излеў бойынша ҳеш нәрсе табылмады.</p>';
  const sum = mapSum(l, r => ({ [r.cur]: r.sum })), un = mapSum(l, r => ({ [r.cur]: r.un }));
  return `<p class="hint">${l.length} чек · жәми ${esc(sumsT(sum))}${mapHas(un) ? ' · төленбегени ' + esc(sumsT(un)) : ' · ҳәммеси төленген'}</p>
    <ul class="slist">${l.slice(0, SL_MAX).map(r => `<li><span class="sl-n"><b>${esc(r.name)}</b>
      <small>${esc([r.no ? '№ ' + r.no : '', r.date ? dHuman(r.date) + (r.tm ? ' ' + r.tm : '') : '', r.who ? 'сатқан: ' + r.who : '', r.ret ? 'қайтарылды ' + moneyT(r.ret, r.cur) : '', r.note].filter(Boolean).join(' · '))}</small></span>
      <span class="sl-v"><b class="num">${esc(moneyT(r.sum, r.cur))}</b><small class="num ${r.un > 0.005 ? 'bad' : 'okk'}">${r.un > 0.005 ? 'қарыз ' + esc(moneyT(r.un, r.cur)) : 'төленди'}</small></span></li>`).join('')}</ul>
    ${l.length > SL_MAX ? `<p class="none">Және ${l.length - SL_MAX} чек бар — излеў менен анықлаң.</p>` : ''}${x.v.partial ? '<p class="hint">Чеклер жүдә көп: дизим толық емес. Қысқарақ дәўир таңлаң.</p>' : ''}`;
};
const lSales = () => {
  const d = SL.get(kKey()); if (!d) return '';
  if (S.stab === 'doc') return lDocs(d);
  const cu = bcur(), x = d[S.stab]; if (x.e) return kErr(x.e);
  const all = (S.stab === 'prod' ? x.v.lines : x.v).slice().sort((a, b) => b.rev - a.rev), top = all.length ? Math.abs(all[0].rev) || 1 : 1;
  const l = all.filter(r => match(r.name + ' ' + (r.cat || '') + ' ' + (r.sku || ''), S.slq));
  if (!all.length) return '<div class="card"><p class="none">Усы дәўирде сатыў болмаған.</p></div>';
  if (!l.length) return '<p class="none">Излеў бойынша ҳеш нәрсе табылмады.</p>';
  return `${d.all[S.stab] ? `<div class="card note"><p class="hint">iBox бул дизимди дүкан бойынша бөлмейди — бул жерде ҳәмме дүкан бирге көрсетилген. Жоқарыдағы жәми ҳәм «Товарлар» дизими тек «${esc(d.wh)}» бойынша.</p></div>` : ''}<p class="hint">${l.length} ${S.stab === 'prod' ? 'товар' : S.stab === 'cli' ? 'клиент' : 'сатыўшы'} · сатыў ${esc(moneyT(sumBy(l, r => r.rev), cu))}</p><ul class="slist">${l.slice(0, SL_MAX).map(r => `<li><span class="sl-n"><b>${esc(r.name || 'Аты көрсетилмеген')}</b>
      <small>${esc([r.qty ? qtyT(r.qty) + ' дана' : '', r.cat, r.sku].filter(Boolean).join(' · '))}</small><span class="bar"><i style="width:${Math.max(2, Math.round(Math.abs(r.rev) / top * 100))}%"></i></span></span>
      <span class="sl-v"><b class="num">${esc(monS(r.rev, cu))}</b><small class="num ${r.profit < 0 ? 'bad' : 'okk'}">пайда ${esc(monS(r.profit, cu))}</small></span></li>`).join('')}</ul>
    ${l.length > SL_MAX ? `<p class="none">Және ${l.length - SL_MAX} қатар бар — излеў менен анықлаң.</p>` : ''}`;
};
const vSales = () => {
  const head = (sub, act = '') => `<div class="head"><div><h1>Сатыў</h1><p>${sub}</p></div>${act}</div>`, sub0 = 'iBox-та не, кимге ҳәм қаншаға сатылды';
  if (!IB_CAN) return head(sub0) + empty('Бул жерде көринбейди', 'iBox-қа тек программаның сайттағы нусқасынан шығыўға болады. Сатыўларды көриў ушын сайттағы нусқаны ашың.', `<div class="row"><a class="btn red" href="${SITE}#satiw" target="_blank" rel="noopener">Сайттағы нусқаны ашыў</a></div>`);
  if (!IB.token) return head(sub0) + empty('Дәслеп iBox-қа кириң', 'iBox-тағы логин ҳәм паролыңыз бенен кирсеңиз, сатыўлар усы жерде шығады.', '<div class="row"><button type="button" class="btn red" data-act="iblogin">iBox-қа кириў</button></div>');
  const d = SL.get(kKey()), busy = !!slBusy, fl = IB.filials || [], cu = bcur();
  if (!slBusy && (!d || Date.now() - d.at > K_TTL)) setTimeout(slLoad, 0);
  const p = d && d.prod.v, c = d && !d.all.cli && d.cli.v;
  const rev = p ? p.rev : c ? sumBy(c, r => r.rev) : undefined, prof = p ? p.profit : c ? sumBy(c, r => r.profit) : undefined;
  const tile = (t, v, sm, cls = '') => `<div class="tile${cls}"><span>${t}</span><b class="num">${v === undefined ? '—' : esc((v < 0 ? '−' : '') + fmtC(Math.abs(v), cu)) + ' <em>' + CUR[cu] + '</em>'}</b><small>${sm}</small></div>`;
  return `${head((d && d.wh ? '«' + esc(d.wh) + '» · ' : '') + sub0 + (d ? ' · ' + esc(d.per.from === d.per.to ? d.per.from : d.per.from + ' – ' + d.per.to) + ' · жаңаланды ' + esc(agoT(d.at)) : ''), `<div class="acts"><button type="button" class="btn line" data-act="slreload"${slBusy ? ' disabled' : ''}>${busy ? 'Алынып атыр…' : 'Жаңалаў'}</button></div>`)}
  <div class="vhead">
    <div class="chips" role="group" aria-label="Дәўир">${K_PER.map(([k, t]) => `<button type="button" class="chip${S.kper === k ? ' on' : ''}" data-act="kper" data-v="${k}" aria-pressed="${S.kper === k}">${t}</button>`).join('')}</div>
    ${fl.length > 1 ? `<div class="chips" role="group" aria-label="Филиал">${fl.map(f => `<button type="button" class="chip${String(f.id) === String(kFil()) ? ' on' : ''}" data-act="kfil" data-v="${esc(f.id)}">${esc(f.name)}</button>`).join('')}</div>` : ''}
    ${shopChips(kFil())}
  </div>
  ${!d ? '<p class="none"><span class="spin"></span> iBox-тан алынып атыр…</p>' : `<div class="tiles">
    ${tile('Сатыў', rev, 'усы дәўирде', ' hot')}${tile('Пайда', prof, rev ? 'сатыўдың ' + Math.round(prof / rev * 100) + '%' : 'өзине түсер баҳасыз', prof < 0 ? '' : ' good')}
    <div class="tile"><span>Сатылған товар</span><b class="num">${p ? qtyT(sumBy(p.lines, r => r.qty)) : '—'}</b><small>${p ? p.n + ' түрли товар' : ''}</small></div>
    <div class="tile"><span>Клиентлер</span><b class="num">${c ? c.length : '—'}</b><small>${c && c.length && rev ? 'орташа ' + esc(moneyT(rev / c.length, cu)) : 'сатып алған'}</small></div>
  </div>
  <div class="vhead">
    <div class="seg" role="group" aria-label="Бөлим">${SL_TAB.map(([k, t]) => `<button type="button" class="${S.stab === k ? 'on' : ''}" data-act="stab" data-v="${k}" aria-pressed="${S.stab === k}">${t}</button>`).join('')}</div>
    <label class="search">${IC.search}<input type="search" id="slq" data-q="slq" value="${esc(S.slq)}" placeholder="${S.stab === 'prod' ? 'Товар аты' : S.stab === 'doc' ? 'Клиент аты ямаса чек номери' : S.stab === 'cli' ? 'Клиент аты' : 'Сатыўшы аты'}" autocomplete="off" aria-label="Излеў"></label>
  </div>
  <div id="vlist">${lSales()}</div>
  <p class="foot">Санлар iBox-тағы «Рентабельность» есабатынан алынады (қайтарылған товарлар алып тасланған) ҳәм iBox-тың тийкарғы валютасында (${CUR[cu]}) көрсетиледи. Программа iBox-та бул жерде ҳеш нәрсе өзгертпейди.</p>`}`;
};

/* ---------- iBox бөлимлери: ҳәр бир ҳүжжет түриниң дизими ҳәм ҳүжжеттиң өзи (тек оқыў) ---------- */
const DOCS = [
  ['Сатыў', [['order', 'Заказлар', 'Клиентлерден қабылланған заказлар'], ['shipment', 'Сатыўлар', 'Клиентке жиберилген товар («Отгрузки»)'], ['return', 'Клиент қайтарған товар', 'Қайтарыўлар («Возвраты»)'], ['installment', 'Бөлип төлеў', 'Бөлип төлеўге сатылған товар']]],
  ['Сатып алыў', [['purchase-order', 'Жеткерип бериўшиге заказ', 'Заводқа берилген заказлар'], ['purchase', 'Товар келиўи', 'Складқа келген товар («Приход»)'], ['supplier-return', 'Жеткерип бериўшиге қайтарыў', 'Заводқа қайтарылған товар']]],
  ['Ақша', [['payment-received', 'Кирген төлемлер', 'Кассаға кирген ақша'], ['payment-made', 'Шыққан төлемлер', 'Кассадан шыққан ақша'], ['payment-transfer', 'Кассалар арасы өткериў', 'Бир кассадан екиншисине'], ['currency-exchange', 'Валюта алмастырыў', 'Сум ↔ доллар'], ['salary', 'Айлық', 'Есапланған айлықлар'], ['payment-received-other', 'Басқа кирислер', 'Клиенттен емес кирген ақша'], ['payment-made-other', 'Расходлар', 'Басқа шығыслар: ижара, жол, айлық ҳ.т.б.'], ['cashbox-balance-adjustment', 'Касса қалдығын дүзетиў', 'Кассадағы ақшаны дурыслаў'], ['counter-party-balance-adjustment', 'Клиент қалдығын дүзетиў', 'Қарызды қолдан дурыслаў'], ['cashback-adjustment', 'Кэшбэкти дүзетиў', 'Клиент бонусын дурыслаў']]],
  ['Склад', [['transfer', 'Товар көшириў', 'Бир складтан екиншисине'], ['inventory', 'Инвентаризация', 'Товарды санап шығыў'], ['stock-adjustment', 'Қалдықты дүзетиў', 'Артық ҳәм кем шыққан товар'], ['filial-transfer-outgoing', 'Филиалға жиберилген товар', 'Басқа филиалға көшириў'], ['filial-transfer-incoming', 'Филиалдан келген товар', 'Басқа филиалдан қабыллаў'], ['filial-transfer-outgoing-request', 'Филиалға жибериў сораўы', 'Жибериўге берилген сораўлар'], ['filial-transfer-incoming-request', 'Филиалдан алыў сораўы', 'Алыўға берилген сораўлар']]],
];
const DOC_T = Object.fromEntries(DOCS.flatMap(g => g[1].map(x => [x[0], x])));
/* iBox-тың өз менюиниң тәртиби: [бөлим гилти ямаса сілтеме, iBox-тағы аты, атамасы (сілтеме ушын), әмел, мәниси] */
const MENU = [
  ['Товарлар', 'Товары', [['#sklad', 'Товары', 'Товарлар ҳәм қалдығы'], ['services', 'Услуги'], ['prices', 'Прайс-листы']]],
  ['Склад', 'Склад', [['#sklad', '', 'Склад қалдығы'], ['transfer', ''], ['inventory', ''], ['stock-adjustment', '']]],
  ['Клиентлер', 'Клиенты', [['clients', 'Клиенты'], ['#qarizlar', 'Должники', 'Бизге қарызлар', 'dside', 'c'], ['routes', 'Маршруты']]],
  ['Жеткерип бериўшилер', 'Поставщики', [['suppliers', 'Поставщики'], ['#qarizlar', 'Кредиторы', 'Бизиң қарызымыз', 'dside', 's']]],
  ['Сатыў', 'Продажи', [['order', 'Заказы'], ['shipment', 'Отгрузки'], ['return', 'Возвраты']]],
  ['Сатып алыў', 'Закупки', [['purchase', 'Закупки'], ['supplier-return', 'Возвраты поставщикам']]],
  ['Ақша', 'Деньги', [['payment-received', 'Приходы'], ['payment-made', 'Расходы'], ['payment-transfer', 'Перемещения'], ['currency-exchange', 'Конвертации'], ['cashbox-balance-adjustment', 'Корректировки баланса'], ['#kassa', 'Остатки денег', 'Кассадағы ақша']]],
  ['Есабатлар', 'Отчеты', [['r-products', 'Продажи по товарам'], ['r-retship', 'Возвраты покупателей'], ['r-orders', 'Заказы'], ['r-ship', 'Отгрузки'], ['r-clients', 'Покупательское поведение клиентов'],
    ['r-stock', 'Остатки по складам'], ['r-days', 'Анализ остатков'], ['r-allstock', 'Доступные остатки'], ['r-prodio', 'Обороты по товарам'], ['r-adjust', 'Корректировка остатков'],
    ['r-buy', 'Закупки'], ['r-retbuy', 'Возвраты поставщикам'],
    ['r-io', 'Обороты с клиентами ҳәм по поставщикам'], ['#kassa', 'Кассовые обороты', 'Касса айланысы'], ['r-pay', 'Кассовые поступления'], ['r-daily', 'Отчет по должникам'], ['r-settle', 'Взаиморасчеты'], ['r-cashmove', 'Движения по кассе']]],
  ['Сазлаўлар', 'Настройки', [['whs', ''], ['cashboxes', ''], ['users', ''], ['rates', ''], ['#sazlaw', '', 'Программа сазлаўлары']]],
];
/* қалған бөлимлер: дизимлер ҳәм есабатлар — қатарлары улыўма түрде шығады */
const GLS = [
  ['Клиентлер ҳәм шериклер', [['clients', 'Клиентлер базасы', 'iBox-тағы ҳәмме клиент'], ['suppliers', 'Жеткерип бериўшилер', 'Заводлар ҳәм шериклер'], ['employees', 'Хызметкерлер', 'Есап-кесабы бар хызметкерлер'], ['contracts', 'Шәртнамалар', 'Клиентлер менен шәртнамалар'], ['deals', 'Питимлер', 'Сөйлесиўдеги клиентлер'], ['tasks', 'Тапсырмалар', 'Клиент бойынша ислер'], ['routes', 'Маршрутлар', 'Жеткерип бериў жоллары'], ['districts', 'Территориялар', 'Клиент аймақлары'], ['ocats', 'Клиент категориялары', 'Клиент топарлары'], ['scontracts', 'Жеткерип бериўши шәртнамалары', 'Заводлар менен шәртнамалар'], ['promos', 'Акциялар', 'Шегирме ҳәм акциялар'], ['channels', 'Сатыў каналлары', 'Клиент қайдан келди'], ['tags', 'Белгилер', 'Ҳүжжет ҳәм клиент белгилери']]],
  ['Товар анықламалары', [['services', 'Хызметлер', 'Орнатыў, жеткерип бериў ҳ.т.б.'], ['pcats', 'Товар категориялары', 'Товар топарлары'], ['brands', 'Брендлер', 'Ислеп шығарыўшылар'], ['prices', 'Баҳа түрлери', 'Опт, розница ҳ.т.б.'], ['units', 'Өлшем бирликлери', 'Дана, метр ҳ.т.б.'], ['bundles', 'Комплектлер', 'Бирге сатылатуғын товарлар'], ['pgroups', 'Товар топарлары', 'Товарды топарлаў'], ['folders', 'Товар папкалары', 'Каталог папкалары'], ['collections', 'Коллекциялар', 'Товар коллекциялары'], ['templates', 'Ислеп шығарыў үлгилери', 'Жыйнаў рецептлери']]],
  ['Касса ҳәм валюта', [['cashboxes', 'Кассалар', 'Ҳәмме касса'], ['shifts', 'Касса сменалары', 'Ашылған ҳәм жабылған сменалар'], ['outflow', 'Расход түрлери', 'Шығыс статьялары'], ['inflow', 'Кирис түрлери', 'Кирис статьялары'], ['paytypes', 'Төлем түрлери', 'Нақ, карта, өткерме'], ['rates', 'Валюта курслары', 'Доллар курсының тарийхы'], ['currencies', 'Валюталар', 'Қолланылатуғын валюталар'], ['outcats', 'Расход категориялары', 'Расход түрлериниң топарлары'], ['incats', 'Кирис категориялары', 'Кирис түрлериниң топарлары']]],
  ['Есабатлар', [['r-products', 'Товар бойынша сатыў', 'Қайсы есик қанша сатылды'], ['r-clients', 'Клиентлер есабаты', 'Клиент бойынша сатыў'], ['r-stock', 'Қалдық есабаты', 'Складтағы товар'], ['r-abc', 'ABC анализ', 'Ең көп пайда беретуғын товар'], ['r-ship', 'Сатыўлар есабаты', 'Отгрузкалар бойынша'], ['r-pay', 'Төлемлер есабаты', 'Кирген ҳәм шыққан ақша'], ['r-buy', 'Сатып алыў есабаты', 'Приход бойынша'], ['r-move', 'Көшириў есабаты', 'Складлар арасы'], ['r-overdue', 'Мүддети өткен төлемлер', 'Бөлип төлеў бойынша'], ['r-sleep', 'Келмей қойған клиентлер', 'Узақ ўақыт алмағанлар'], ['r-io', 'Клиент айланысы', 'Алды-берди клиент бойынша'], ['r-prodio', 'Товар айланысы', 'Товар кирим-шығымы'], ['r-daily', 'Күнделик есап', 'Шериклер бойынша күнлик'], ['r-settle', 'Өз-ара есап', 'Клиент пенен есап-кесап'], ['r-adjust', 'Дүзетиўлер есабаты', 'Артық ҳәм кем товар'], ['r-shift', 'Сменалар есабаты', 'Касса сменалары бойынша'], ['r-orders', 'Заказлар есабаты', 'Заказлар бойынша толық есабат'], ['r-cashmove', 'Касса қозғалысы', 'Кассаға кирген ҳәм шыққан ақша'], ['r-profit', 'Пайдалылық', 'Сатыўдан түскен пайда'], ['r-emp', 'Сатыўшылар пайдасы', 'Хызметкер бойынша пайда'], ['r-outlet', 'Клиентлер пайдасы', 'Клиент бойынша пайда'], ['r-turn', 'Капитал айланысы', 'Ақша қаншелли тез айланады'], ['r-days', 'Складта жатқан күнлер', 'Товар қанша күн турды'], ['r-fifo', 'Өзине түсер баҳа қатламлары', 'FIFO бойынша'], ['r-fil', 'Филиаллар есабаты', 'Филиал бойынша жуўмақ'], ['r-user', 'Хызметкер айланысы', 'Алды-берди хызметкер бойынша'], ['r-landed', 'Қосымша шығынлар', 'Товарға түскен шығынлар'], ['r-serial', 'Серия номерлери', 'Серия бойынша товар'], ['r-allstock', 'Толық қалдық', 'Ҳәмме складтағы товар'], ['r-reco', 'Заказ бериў усынысы', 'Қайсы товар таўсылып атыр'], ['r-retbuy', 'Заводқа қайтарыў есабаты', 'Жеткерип бериўшиге қайтарылған'], ['r-retship', 'Клиент қайтарыў есабаты', 'Клиент қайтарған товар'], ['r-cashstock', 'Касса қалдығы есабаты', 'Кассалардағы ақша'], ['r-avg', 'Валютаның орташа баҳасы', 'Долларды орташа қаншадан алдық'], ['r-cashback', 'Кэшбэк тарийхы', 'Клиент бонуслары'], ['r-sms', 'SMS есабаты', 'Жиберилген SMS-лер']]],
  ['Компания', [['whs', 'Складлар', 'Ҳәмме склад ҳәм дүкан'], ['offices', 'Офислер', 'Филиал офислери'], ['users', 'Пайдаланыўшылар', 'iBox-қа киретуғын адамлар'], ['roles', 'Лаўазымлар', 'Рухсат топарлары'], ['teams', 'Командалар', 'Сатыўшы топарлары'], ['regions', 'Регионлар', 'Филиал регионлары'], ['sms', 'SMS үлгилери', 'Клиентке жиберилетуғын текстлер']]],
];
const GL_T = Object.fromEntries(GLS.flatMap(g => g[1].map(x => [x[0], x])));
const hubTile = (href, name, sub, ru, act, v) => `<a href="${href}" data-s="${esc(norm(name + ' ' + (ru || '') + ' ' + (sub || '')))}"${act ? ` data-act="${act}" data-v="${v}"` : ''}><b>${name}</b><small>${ru ? 'iBox-та: «' + ru + '»' : sub || ''}</small></a>`;
const hubMenu = () => {
  const used = new Set();
  const main = MENU.map(([g, ru, l]) => `<section class="sec"><h2>${g}${ru && ru !== g ? ` <i>${ru}</i>` : ''}</h2><div class="hub">${l.map(([k, r, n, act, v]) => {
    if (k[0] === '#') return hubTile(k, n, '', r, act, v);
    const t = DOC_T[k] || GL_T[k]; used.add(k);
    return hubTile('#ibox-' + k, t[1], t[2], r);
  }).join('')}</div></section>`).join('');
  const rest = [...DOCS, ...GLS].map(([g, l]) => [g, l.filter(x => !used.has(x[0]))]).filter(x => x[1].length);
  const n = rest.reduce((a, x) => a + x[1].length, 0);
  return { main, n: n + used.size, rest: `<details class="more"><summary>Қалған бөлимлер <i>${n}</i></summary>${rest.map(([g, l]) => `<section class="sec"><h2>${g}</h2><div class="hub">${l.map(([k, nm, sub]) => hubTile('#ibox-' + k, nm, sub)).join('')}</div></section>`).join('')}</details>` };
};

/* ---------- дашборд (iBox-тағы «Дашборд» сыяқлы): бүгин, кеше, қарызлар, ең көп сатылған товар, кассадағы ақша ---------- */
let DSH = null, dbBusy = false;
const dbKey = () => { const sp = splCur(IB.fil); return IB.host + '|' + IB.fil + '|' + whCur(IB.fil) + '|' + (sp ? sp.t + sp.id : '') + '|' + today(); };
const d30 = () => { const n = new Date(); return { from: new Date(n.getFullYear(), n.getMonth(), n.getDate() - 29).toISOString(), to: new Date(n.getFullYear(), n.getMonth(), n.getDate(), 23, 59, 59, 999).toISOString() }; };
const dbPaint = () => { const e = $('#dash'); if (e) e.innerHTML = ibDash(); };
const dbLoad = async () => {
  if (!ibOn() || dbBusy) return;
  const fil = IB.fil, o = { host: IB.host, token: IB.token, filial: fil }, cur = IB.base || 'UZS';
  dbBusy = true;
  const part = async f => { try { return await f(); } catch (e) { if (e.ib === 'auth') throw e; return null; } };
  try {
    await whEnsure(o, fil); await part(() => splEnsure(o, fil));
    const wh = whObj(fil), sp = splCur(fil), wid = wh ? wh.id : null;
    const day = async p => {
      const per = IBX.range(p), [s, c] = await Promise.all([part(() => IBX.docs(o, 'shipment', per, wid, cur)), part(() => IBX.cashbox(o, per, cur))]);
      return { s: s ? { n: s.rows.length, sum: mapSum(s.rows.filter(r => r.total !== null), r => ({ [r.cur || cur]: r.total })) } : null, c };
    };
    /* қарыз: «Қарыз» бетиндегидей — категория/территория болса iBox-тың «Должники» дизиминен, болмаса дүкан складының төленбеген сатыўларынан */
    const debt = async () => {
      if (debtOk() && String(debtFil()) === String(fil) && !IBD.fb) return IBD.list;
      if (sp && (sp.t === 'c' || sp.t === 'd')) return IBX.debtors(o, cur, { [SPL_T[sp.t][2]]: [sp.id] }, [1]);
      if (sp) return (await IBX.shopDebts(o, sp.id, cur, SPL_T[sp.t][2])).list;
      return wh ? (await IBX.shopDebts(o, wh.id, cur)).list : IBX.debtors(o, cur, null, [1]);
    };
    const [td, yd, deb, cred, top] = await Promise.all([day('d'), day('d-1'), part(debt), part(() => IBX.creditors(o, cur)), part(() => IBX.profit(o, d30(), wid))]);
    DSH = { key: dbKey(), at: Date.now(), td, yd, deb, cred, top, wh: wh ? wh.name : '', sp: sp ? sp.name : '', kb: fil + '|' + (wh ? wh.id : '') };
  } catch (e) { dbBusy = false; DSH = { key: dbKey(), at: Date.now(), fail: 1 }; if (e.ib === 'auth') return ibFail(e); return dbPaint(); }
  dbBusy = false; dbPaint();
};
const ibDash = () => {
  const ok = DSH && DSH.key === dbKey();
  if (!dbBusy && (!ok || Date.now() - DSH.at > K_TTL)) setTimeout(dbLoad, 0);
  if (!ok) return '<h2>Дашборд</h2><p class="none"><span class="spin"></span> iBox-тан алынып атыр…</p>';
  const again = '<button type="button" class="lnk" data-act="dbreload">жаңалаў</button>';
  if (DSH.fail) return `<h2>Дашборд</h2><p class="hint">iBox мағлыўмат бермеди · ${again}</p>`;
  const cu = bcur(), cash = DSH.td.c ? kPick(DSH.td.c, DSH.kb, DSH.wh) : null;
  const day = (x, t, per, cls) => {
    const c = x.c ? kPick(x.c, DSH.kb, DSH.wh) : null, inc = c && c.hasMov ? mapSum(c.boxes, b => b.inc) : null;
    return `<a class="tile${cls}" href="#ibox-shipment" data-act="kper" data-v="${per}"><span>${t}</span>${x.s ? tileSum(x.s.sum) : '<b>—</b>'}<small>${x.s ? x.s.n + ' сатыў' : 'iBox сатыўларды бермеди'}${inc ? ' · кассаға кирди ' + esc(sumsT(inc)) : ''}</small></a>`;
  };
  const top = DSH.top ? [...DSH.top.lines].filter(l => l.qty > 0).sort((a, b) => b.qty - a.qty).slice(0, 8) : [];
  return `<h2>Дашборд${DSH.wh ? ' · «' + esc(DSH.wh) + '»' : ''}</h2>
    <div class="tiles">
      ${day(DSH.td, 'Бүгин', 'd', ' hot')}${day(DSH.yd, 'Кеше', 'd-1', '')}
      <a class="tile" href="#qarizlar" data-act="dside" data-v="c"><span>Бизге қарыз${DSH.sp ? ' · ' + esc(DSH.sp) : ''}</span>${DSH.deb ? tileSum(debtSum(DSH.deb)) : '<b>→</b>'}<small>${DSH.deb ? DSH.deb.length + ' клиент' : 'көриў ушын басың'}</small></a>
      <a class="tile" href="#qarizlar" data-act="dside" data-v="s"><span>Бизиң қарызымыз</span>${DSH.cred ? tileSum(debtSum(DSH.cred)) : '<b>→</b>'}<small>${DSH.cred ? DSH.cred.length + ' жеткерип бериўши · пүткил филиал' : 'көриў ушын басың'}</small></a>
    </div>
    <div class="dash2">
      <div class="card"><h3>Ең көп сатылған товарлар · соңғы 30 күн</h3>${top.length ? `<ul class="sndl">${top.map(l => `<li><span>${esc(l.name)}${l.cat ? `<small>${esc(l.cat)}</small>` : ''}</span><b class="num">${esc(qtyT(l.qty))} · ${esc(moneyT(l.rev, cu))}</b></li>`).join('')}</ul><p class="hint"><a class="lnk" href="#satiw">Сатыў ҳәм пайда бети →</a></p>` : `<p class="hint">${DSH.top ? 'Бул дәўирде сатыў жоқ.' : 'iBox бул есабатты бермеди (логинге «пайдалылық» есабатының рухсаты керек).'}</p>`}</div>
      <div class="card"><h3>Кассадағы ақша</h3>${cash && cash.hasBal && cash.boxes.length ? `<ul class="sndl">${cash.boxes.map(b => `<li><span>${esc(b.name)}</span><b class="num">${esc(sumsT(b.bal || {}))}</b></li>`).join('')}<li class="tot"><span>Жәми</span><b class="num">${esc(sumsT(mapSum(cash.boxes, b => b.bal)))}</b></li></ul><p class="hint"><a class="lnk" href="#kassa">Касса бети →</a></p>` : '<p class="hint">iBox касса қалдығын бермеди.</p>'}</div>
    </div>
    <p class="hint">Жаңаланды ${esc(agoT(DSH.at))} · ${again}</p>`;
};
const FLD = { name: 'Аты', main_phone: 'Телефон', phone: 'Телефон', phones: 'Телефон', address: 'Мәнзил', comment: 'Пикир', note: 'Пикир', description: 'Түсиндирме', total: 'Жәми', totals: 'Жәми', balance: 'Қалдық', balances: 'Қалдық', quantity: 'Саны', qty: 'Саны', count: 'Саны', price: 'Баҳа', amount: 'Сумма', date: 'Күни', status: 'Статус', category: 'Категория', outlet_category: 'Категория', product_category: 'Категория', code: 'Коды', number: 'Номери', active: 'Ислеп тур', currency: 'Валюта', warehouse: 'Склад', warehouses: 'Складлар', cashbox: 'Касса', outlet: 'Клиент', client: 'Клиент', counter_party: 'Клиент', supplier: 'Жеткерип бериўши', product: 'Товар', user: 'Хызметкер', sales_user: 'Жуўаплы', created_user: 'Жазған', owner: 'Ийеси', rate: 'Курс', exchange_rate: 'Курс', email: 'Email', inn: 'ИНН', profit: 'Пайда', cost: 'Өзине түсер баҳа', revenue: 'Түсим', income: 'Кирис', outcome: 'Шығыс', role: 'Лаўазым', roles: 'Лаўазым', unit: 'Өлшем', due_date: 'Мүддет', district: 'Территория', outlet_district: 'Территория', type: 'Түри', brand: 'Бренд', login: 'Логин', username: 'Логин', office: 'Офис', filial: 'Филиал', start_date: 'Басланыўы', end_date: 'Тамамланыўы', opened_date: 'Ашылды', closed_date: 'Жабылды', birthday: 'Туўылған күни', percent: 'Процент', discount: 'Шегирме', margin: 'Үстеме', sku: 'Артикул', bar_code: 'Штрих-код', tags: 'Белгилер', paid: 'Төленди', unpaid_total: 'Төленбеген', debt: 'Қарыз', credit: 'Кредит', debit: 'Дебет', contract: 'Шәртнама', deal: 'Питим', route: 'Маршрут', routes: 'Маршрут', team: 'Команда', region: 'Регион', symbol: 'Белги', weight: 'Салмағы', volume: 'Көлеми' };
const fldN = k => FLD[k] || k.replace(/_/g, ' ');
const fldV = v => (typeof v === 'number' ? fmtC(v, 'USD') : String(v));
const lGl = (k, d) => {
  const all = d.v.rows, l = all.map((r, i) => [r, i]).filter(([r]) => match(r.title + ' ' + r.f.map(x => x[1]).join(' '), S.dkq));
  if (!all.length) return '<div class="card"><p class="none">iBox бул бөлимде ҳеш нәрсе бермеди.</p></div>';
  if (d.v.one) { const r = all[0]; return `<div class="card"><dl class="kv">${r.f.map(([n, v]) => `<div><dt>${esc(fldN(n))}</dt><dd>${esc(fldV(v))}</dd></div>`).join('')}</dl></div>`; }
  if (!l.length) return '<p class="none">Излеў бойынша ҳеш нәрсе табылмады.</p>';
  return `<p class="hint">${l.length} қатар</p>
    <ul class="slist">${l.slice(0, SL_MAX).map(([r, i]) => `<li><span class="sl-n"><button type="button" class="dl-b" data-act="glopen" data-k="${esc(k)}" data-v="${i}">${esc(r.title || 'Қатар')}</button>
      <small>${esc(r.f.slice(0, 5).map(([n, v]) => fldN(n) + ': ' + fldV(v)).join(' · '))}</small></span></li>`).join('')}</ul>
    ${l.length > SL_MAX ? `<p class="none">Және ${l.length - SL_MAX} қатар бар — излеў менен анықлаң.</p>` : ''}${d.v.partial ? '<p class="hint">Қатарлар жүдә көп: дизим толық емес.</p>' : ''}`;
};
const glDlg = (k, i) => {
  const d = DC.get(dcKey(k)), r = d && d.v ? d.v.rows[+i] : null; if (!r) return;
  openDlg(`<div class="dform">${dhead(r.title || GL_T[k][1])}<dl class="kv">${r.f.map(([n, v]) => `<div><dt>${esc(fldN(n))}</dt><dd>${esc(fldV(v))}</dd></div>`).join('') || '<div><dd>Қосымша мағлыўмат жоқ.</dd></div>'}</dl><div class="dbar"><button type="button" class="btn line" data-act="close">Жабыў</button></div></div>`, null, 'wide');
};
const DOC_STT = { 21: 'қаралама', 25: 'бийкар етилген', 41: 'қаралама', 42: 'күтилмекте', 43: 'қабылланды', 71: 'қаралама', 72: 'күтилмекте', 73: 'өткерилди', 74: 'бийкар етилген', 81: 'қаралама', 82: 'өткерилди', 83: 'күтилмекте', 161: 'қаралама', 162: 'жиберилди', 163: 'қабылланбады', 164: 'қабылланды', 171: 'қаралама', 172: 'күтилмекте', 173: 'қабылланбады', 174: 'қабылланды', 311: 'қаралама', 312: 'исленип атыр', 313: 'питти' };
const DC = new Map();
let dcBusy = '', DOCD = null;
const dcKey = k => IB.host + '|' + kFil() + '|' + whCur(kFil()) + '|' + S.kper + '|' + k;
const dcLoad = async k => {
  if (!ibOn() || dcBusy || !(DOC_T[k] || GL_T[k])) return;
  const fil = kFil(), o = { host: IB.host, token: IB.token, filial: fil }, per = IBX.range(S.kper);
  dcBusy = k; refresh();
  try {
    await whEnsure(o, fil);
    const key = dcKey(k), wh = whObj(fil);
    let v = null, e1 = '';
    try { v = GL_T[k] ? await IBX.list(o, k, per) : await IBX.docs(o, k, per, wh && wh.id, bcur()); } catch (e) { if (e.ib === 'auth') throw e; e1 = ibMsg(e); }
    DC.set(key, { at: Date.now(), per: per.label, v, e: e1, wh: wh ? wh.name : '' });
  } catch (e) { dcBusy = ''; return ibFail(e); }
  dcBusy = ''; mounted = ''; refresh();
};
const lDocList = k => {
  const d = DC.get(dcKey(k)); if (!d) return '';
  if (d.e) return `<div class="card"><p class="bad">${esc(d.e)}</p><p class="hint">Бул бөлимди көриў ушын iBox логинине рухсат керек болыўы мүмкин.</p><div class="row"><button type="button" class="btn dark" data-act="dcreload" data-v="${esc(k)}">Қайта урыныў</button></div></div>`;
  if (GL_T[k]) return lGl(k, d);
  const all = d.v.rows, l = all.filter(r => match([r.party, r.no, r.where, r.who, r.note].join(' '), S.dkq));
  if (!all.length) return `<div class="card"><p class="none">Усы дәўирде бул бөлимде ҳүжжет жоқ.</p>${d.v.raw ? `<p class="hint">iBox ${d.v.raw} қатар берди, бирақ олар таңланған дәўирге ямаса дүканға туўра келмеди.</p>` : ''}</div>`;
  if (!l.length) return '<p class="none">Излеў бойынша ҳеш нәрсе табылмады.</p>';
  const sum = mapSum(l.filter(r => r.total !== null), r => ({ [r.cur]: r.total }));
  return `<p class="hint">${l.length} ҳүжжет${mapHas(sum) ? ' · жәми ' + esc(sumsT(sum)) : ''}</p>
    <ul class="slist">${l.slice(0, SL_MAX).map(r => `<li><span class="sl-n">${r.id != null ? `<button type="button" class="dl-b" data-act="docopen" data-k="${esc(k)}" data-v="${esc(r.id)}">${esc(r.party || r.where || (r.no ? '№ ' + r.no : 'Ҳүжжет'))}</button>` : `<b>${esc(r.party || r.where || 'Ҳүжжет')}</b>`}
      <small>${esc([r.no ? '№ ' + r.no : '', r.date ? dHuman(r.date) + (r.tm ? ' ' + r.tm : '') : '', r.party ? r.where : '', DOC_STT[r.status] || '', r.who, r.note].filter(Boolean).join(' · '))}</small></span>
      <span class="sl-v">${r.total !== null ? `<b class="num">${esc(moneyT(r.total, r.cur))}</b>` : ''}${r.un > 0.005 ? `<small class="num bad">қарыз ${esc(moneyT(r.un, r.cur))}</small>` : ''}</span></li>`).join('')}</ul>
    ${l.length > SL_MAX ? `<p class="none">Және ${l.length - SL_MAX} ҳүжжет бар — излеў менен анықлаң.</p>` : ''}${d.v.partial ? '<p class="hint">Ҳүжжетлер жүдә көп: дизим толық емес. Қысқарақ дәўир таңлаң.</p>' : ''}`;
};
const vIbox = R => {
  const head = (t, sub, act = '') => `<div class="head"><div><h1>${t}</h1><p>${sub}</p></div>${act}</div>`;
  if (!IB_CAN) return head('iBox бөлимлери', 'iBox-тағы ҳәмме ҳүжжет') + empty('Бул жерде көринбейди', 'iBox-қа тек программаның сайттағы нусқасынан шығыўға болады.', `<div class="row"><a class="btn red" href="${SITE}#ibox" target="_blank" rel="noopener">Сайттағы нусқаны ашыў</a></div>`);
  if (!IB.token) return head('iBox бөлимлери', 'iBox-тағы ҳәмме ҳүжжет') + empty('Дәслеп iBox-қа кириң', 'iBox-тағы логин ҳәм паролыңыз бенен кирсеңиз, ҳәмме бөлим усы жерде шығады.', '<div class="row"><button type="button" class="btn red" data-act="iblogin">iBox-қа кириў</button></div>');
  const k = R.kind, t = DOC_T[k] || GL_T[k], gl = !!GL_T[k], rp = gl && k.startsWith('r-');
  if (!t) {
    const h = hubMenu();
    return `${head('iBox бөлимлери', 'iBox-тағыдай тәртипте: ҳәр бөлимниң астында оның iBox-тағы аты жазылған')}
    <section class="sec" id="dash">${ibDash()}</section>
    <label class="search hubq">${IC.search}<input type="search" id="hq" placeholder="Бөлимди излеў: мысалы «расход» ямаса «должники»" autocomplete="off" aria-label="Бөлимди излеў"></label>
    <div id="hubs">${h.main}${h.rest}<p class="none" id="hq-none" hidden>Бундай бөлим табылмады.</p></div>
    <p class="foot">Жәми ${h.n} бөлим. Бул бөлимлер iBox-тан тек оқылады. iBox-қа жазылатуғынлары: буйыртпаны жибериў (буйыртпа бетинде), төлем қабыллаў («Қарыз» бетинде), расход, кирис, кассалар арасы өткериў ҳәм валюта алмастырыўды жазыў («Касса» бетинде), товар келиўин, товар көшириўди ҳәм инвентаризацияны жазыў («Склад» бетинде).</p>`;
  }
  const d = DC.get(dcKey(k)), busy = dcBusy === k, fl = IB.filials || [];
  if (!dcBusy && (!d || Date.now() - d.at > K_TTL)) setTimeout(() => dcLoad(k), 0);
  return `${head(t[1], (d && d.wh && !gl ? '«' + esc(d.wh) + '» · ' : '') + esc(t[2]) + (d ? (gl && !rp ? '' : ' · ' + esc(d.per.from === d.per.to ? d.per.from : d.per.from + ' – ' + d.per.to)) + ' · жаңаланды ' + esc(agoT(d.at)) : ''), `<div class="acts"><a class="btn line" href="#ibox">← Бөлимлер</a>${k === 'inventory' ? '<button type="button" class="btn dark" data-act="ivdlg">☑ Инвентаризация жазыў</button>' : k === 'currency-exchange' ? '<button type="button" class="btn dark" data-act="cxdlg">$ Валюта алмастырыў</button>' : k === 'payment-transfer' ? '<button type="button" class="btn dark" data-act="ctdlg">⇄ Кассалар арасы өткериў</button>' : k === 'transfer' ? '<button type="button" class="btn dark" data-act="trdlg">⇄ Товар көшириў</button>' : k === 'purchase' ? '<button type="button" class="btn dark" data-act="prdlg">+ Товар келиўин жазыў</button>' : k === 'payment-made-other' ? '<button type="button" class="btn dark" data-act="mvdlg" data-v="out">− Расход жазыў</button>' : k === 'payment-received-other' ? '<button type="button" class="btn dark" data-act="mvdlg" data-v="in">+ Кирис жазыў</button>' : ''}<button type="button" class="btn line" data-act="dcreload" data-v="${esc(k)}"${dcBusy ? ' disabled' : ''}>${busy ? 'Алынып атыр…' : 'Жаңалаў'}</button></div>`)}
  <div class="vhead">
    ${gl && !rp ? '' : `<div class="chips" role="group" aria-label="Дәўир">${K_PER.map(([kk, tt]) => `<button type="button" class="chip${S.kper === kk ? ' on' : ''}" data-act="kper" data-v="${kk}" aria-pressed="${S.kper === kk}">${tt}</button>`).join('')}</div>`}
    ${fl.length > 1 ? `<div class="chips" role="group" aria-label="Филиал">${fl.map(f => `<button type="button" class="chip${String(f.id) === String(kFil()) ? ' on' : ''}" data-act="kfil" data-v="${esc(f.id)}">${esc(f.name)}</button>`).join('')}</div>` : ''}
    ${gl ? '' : shopChips(kFil())}
    ${d && d.v && d.v.rows.length > 5 && !d.v.one ? `<label class="search">${IC.search}<input type="search" id="dkq" data-q="dkq" value="${esc(S.dkq)}" placeholder="Аты, номери ямаса пикири" autocomplete="off" aria-label="Излеў"></label>` : ''}
  </div>
  <div id="vlist">${!d ? '<p class="none"><span class="spin"></span> iBox-тан алынып атыр…</p>' : lDocList(k)}</div>
  ${d && d.v && gl ? '<p class="foot">Бул бөлим iBox-тан тек оқылады ҳәм пүткил филиал бойынша шығады (дүкан бойынша бөлинбейди). Майдан атларының бир бөлеги iBox-тағыдай инглисше қалыўы мүмкин.</p>' : d && d.v ? `<p class="foot">Дизим iBox-тан тек оқылады. Ҳүжжетте склад көрсетилген болса, тек таңланған дүканның ҳүжжетлери қалдырылады; склад көрсетилмеген ҳүжжетлер (мысалы, төлемлер) пүткил филиал бойынша шығады.</p>` : ''}`;
};
/* бир ҳүжжет: ишиндеги товарлар ҳәм төлемлер */
const docFill = () => {
  const b = $('#doc-body'); if (!b || !DOCD) return;
  if (DOCD.busy) { b.innerHTML = '<p class="none"><span class="spin"></span> iBox-тан алынып атыр…</p>'; return; }
  if (DOCD.err) { b.innerHTML = `<p class="bad">${esc(DOCD.err)}</p>`; return; }
  const x = DOCD.v, r = x.row, c = r.cur || DOCD.cur;
  b.innerHTML = `<dl class="kv">${[['Номери', r.no], ['Күни', r.date ? dHuman(r.date) + (r.tm ? ' ' + r.tm : '') : ''], ['Ким менен', r.party], ['Қай жерде', r.where], ['Статусы', DOC_STT[r.status] || ''], ['Жазған', r.who], ['Пикир', r.note]].filter(y => y[1]).map(([n, v]) => `<div><dt>${n}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    ${x.lines.length ? `<ul class="sndl">${x.lines.map(i => `<li><span>${esc(i.name)}${i.wh ? `<small>${esc(i.wh)}</small>` : ''}</span><b class="num">${i.qty !== null ? esc(qtyT(i.qty)) + (i.unit ? ' ' + esc(i.unit) : '') : ''}${i.price !== null ? ' × ' + esc(fmtC(i.price, c)) : ''}${i.total !== null ? ' = ' + esc(moneyT(i.total, c)) : ''}</b></li>`).join('')}
      ${r.total !== null ? `<li class="tot"><span>Жәми</span><b class="num">${esc(moneyT(r.total, c))}</b></li>` : ''}</ul>` : r.total !== null ? `<p><b class="num">Жәми: ${esc(moneyT(r.total, c))}</b></p>` : ''}
    ${x.pays.length ? `<p class="hint">Төлем: ${esc(x.pays.map(p => moneyT(p.amount, p.cur || c) + (p.box ? ' («' + p.box + '»)' : '')).join(', '))}</p>` : ''}
    ${r.un > 0.005 ? `<p class="bad">Төленбеген: ${esc(moneyT(r.un, c))}</p>` : ''}
    ${!x.lines.length && !x.pays.length && r.total === null ? '<p class="hint">iBox бул ҳүжжеттиң ишки қатарларын бермеди.</p>' : ''}`;
};
const docDlg = async (k, id) => {
  const t = DOC_T[k]; if (!t || !ibOn()) return;
  const d = DC.get(dcKey(k)), row = d && d.v ? d.v.rows.find(r => String(r.id) === String(id)) : null;
  const me = DOCD = { busy: true, err: '', v: null, cur: row ? row.cur : bcur() };
  openDlg(`<div class="dform">${dhead(t[1] + (row && row.no ? ' № ' + row.no : ''))}<div id="doc-body"></div><div class="dbar"><button type="button" class="btn line" data-act="close">Жабыў</button></div></div>`, null, 'wide');
  docFill();
  try { me.v = await IBX.docOne({ host: IB.host, token: IB.token, filial: kFil() }, k, id); }
  catch (e) { if (DOCD !== me) return; me.busy = false; if (e.ib === 'auth') { closeDlg(); return ibFail(e); } me.err = ibMsg(e); return docFill(); }
  if (DOCD !== me) return;
  me.busy = false; docFill();
};

/* ---------- iBox касса, расход ҳәм пайда ---------- */
const K_PER = [['d', 'Бүгин'], ['d-1', 'Кеше'], ['mf', 'Усы ай'], ['m-1', 'Өткен ай']];
const K_TAB = [['kassa', 'Касса'], ['rasxod', 'Расход'], ['payda', 'Пайда']];
const K_SUB = { kassa: 'Кассаларда қанша ақша бар, қанша кирди ҳәм шықты', rasxod: 'Дүканның шығынлары', payda: 'Сатыўдан қанша пайда қалды' };
const EXP_T = { salary: 'Айлық', cashback: 'Кешбэк', opex: 'Күнделикли шығынлар', other_exp: 'Басқа шығынлар', other_inc: 'Басқа кирислер', op_inc: 'Қосымша кирислер', adjust: 'Склад ҳәм касса дүзетиўлери', fx: 'Курс айырмасы' };
const KR = new Map(), K_TTL = 5 * 60e3, K_OPS = 150;
let kBusy = '';
const kFil = () => { const f = (IB.filials || []).find(x => String(x.id) === String(S.kfil)); return f ? f.id : IB.fil; };
const kKey = () => IB.host + '|' + kFil() + '|' + whCur(kFil()) + '|' + S.kper;
const kLoad = async () => {
  if (!ibOn() || kBusy) return;
  const fil = kFil(), o = { host: IB.host, token: IB.token, filial: fil }, per = IBX.range(S.kper), base = IB.base || 'UZS';
  kBusy = '1'; refresh();
  /* үш бөлек бир-бирине байланыссыз: бирине рухсат болмаса, қалғанлары көринеди */
  const part = async f => { try { return { v: await f() }; } catch (e) { if (e.ib === 'auth') throw e; return { e: ibMsg(e) }; } };
  try {
    await whEnsure(o, fil);
    const key = kKey(), wh = whObj(fil);
    /* дүкан таңланса: iBox «пайда ҳәм зиян» есабатын дүкан бойынша бөлмейди — расход дүкан кассаларынан алынады */
    const [cash, pnl, prof] = await Promise.all([part(() => IBX.cashbox(o, per, base)), wh ? { e: 'shop', shop: 1 } : part(() => IBX.pnl(o, per)), part(() => IBX.profit(o, per, wh && wh.id))]);
    KR.set(key, { at: Date.now(), per: per.label, cash, pnl, prof, wh: wh ? wh.name : '', kb: fil + '|' + (wh ? wh.id : '') });
  } catch (e) { kBusy = ''; return ibFail(e); }
  kBusy = ''; mounted = ''; refresh();
};
const bcur = () => (IB.base === 'USD' ? 'USD' : 'UZS');
const monS = (v, cur) => (v < 0 ? '−' : '') + moneyT(Math.abs(v), cur);
const mapSum = (l, f) => l.reduce((m, x) => { const b = f(x) || {}; for (const c in b) addCur(m, c, b[c]); return m; }, {});
const mapHas = m => !!m && Object.values(m).some(v => Math.abs(v) > 0.004);
const kErr = t => `<div class="card"><p class="bad">${esc(t)}</p><p class="hint">Бул бөлим ушын iBox логинине есабатларды көриў рухсаты керек болыўы мүмкин.</p></div>`;
/* қайсы кассалар усы дүкандики: басында аты бойынша, кейин пайдаланыўшы белгилегени (қурылмада сақланады) */
const kPick = (c, kb, shop) => {
  const m = (IB.kbox || {})[kb] || {}, nk = v => norm(v), sk = nk(shop || '');
  const all = c.boxes.filter(b => b.name && (mapHas(b.bal) || mapHas(b.inc) || mapHas(b.out)));
  const auto = sk ? all.filter(b => nk(b.name).includes(sk) || (nk(b.name).length > 2 && sk.includes(nk(b.name)))) : [];
  const def = n => (auto.length ? auto.some(b => b.name === n) : true);
  const on = new Set(all.filter(b => (b.name in m ? !!m[b.name] : def(b.name))).map(b => b.name));
  const dm = new Map();
  for (const x of c.moves || []) { if (!on.has(x.box)) continue; const d = dm.get(x.name) || { name: x.name, inc: {}, out: {}, n: 0 }; for (const k in x.inc) addCur(d.inc, k, x.inc[k]); for (const k in x.out) addCur(d.out, k, x.out[k]); d.n += x.n; dm.set(x.name, d); }
  return { ...c, all, on, ops: (c.ops || []).filter(x => !all.length || on.has(x.box)), boxes: all.filter(b => on.has(b.name)), dirs: c.moves && c.moves.length ? [...dm.values()] : c.dirs, guess: !!sk && !auto.length && !Object.keys(m).length };
};
const kCash = x => {
  if (x.e) return kErr(x.e);
  const c = x.v, bal = mapSum(c.boxes, b => b.bal), inc = mapSum(c.boxes, b => b.inc), out = mapSum(c.boxes, b => b.out);
  const boxes = c.all, pick = boxes.length > 1;
  const dirs = c.dirs.filter(d => mapHas(d.inc) || mapHas(d.out)).sort((a, b) => (n0(b.inc.UZS) + n0(b.out.UZS)) - (n0(a.inc.UZS) + n0(a.out.UZS)));
  const io = d => `${mapHas(d.inc) ? `<b class="okk num">+ ${esc(sumsT(d.inc))}</b>` : ''}${mapHas(d.out) ? `<b class="bad num">− ${esc(sumsT(d.out))}</b>` : ''}`;
  return `<div class="tiles three">
      <div class="tile"><span>Кассадағы ақша</span>${c.hasBal ? tileSum(bal) : '<b>—</b>'}<small>ҳәзир</small></div>
      <div class="tile"><span>Кирим</span>${c.hasMov ? tileSum(inc) : '<b>—</b>'}<small>усы дәўирде</small></div>
      <div class="tile"><span>Шығым</span>${c.hasMov ? tileSum(out) : '<b>—</b>'}<small>усы дәўирде</small></div>
    </div>
    <section class="card"><h2>Кассалар</h2>${pick ? `<p class="hint">${c.guess ? 'Қайсы касса усы дүкандики екенин iBox айтпайды — ' : ''}Белгиленген кассалар есапқа киреди; расход ҳәм пайда да солар бойынша.</p>` : ''}${boxes.length ? `<ul class="krows">${boxes.map(b => `<li>${pick ? `<label class="xd"><input type="checkbox" data-kbox="${esc(b.name)}"${c.on.has(b.name) ? ' checked' : ''}>` : ''}<span class="kr-n"><b>${esc(b.name)}</b><small>${c.hasMov ? (b.n ? b.n + ' операция' : 'усы дәўирде операция жоқ') : ''}</small></span>${pick ? '</label>' : ''}
      <span class="kr-v">${b.bal ? `<b class="num">${esc(sumsT(b.bal))}</b>` : ''}<small>${io(b)}</small></span></li>`).join('')}</ul>` : '<p class="none">Касса табылмады.</p>'}</section>
    ${c.hasMov ? `<section class="card"><h2>Ақша қайдан келди ҳәм қайда кетти</h2>${dirs.length ? `<ul class="krows">${dirs.map(d => `<li><span class="kr-n"><b>${esc(d.name || 'Көрсетилмеген')}</b><small>${d.n} операция</small></span><span class="kr-v"><small>${io(d)}</small></span></li>`).join('')}</ul>` : '<p class="none">Усы дәўирде кассада операция болмаған.</p>'}
      ${c.partial ? '<p class="hint">Операциялар жүдә көп: дизим толық емес болыўы мүмкин. Қысқарақ дәўир таңлаң.</p>' : ''}</section>` + (c.ops && c.ops.length ? `<section class="card"><h2>Ҳәр бир төлем</h2><p class="hint">Кассаға кирген ҳәм шыққан ҳәр бир ақша: ким, не ушын, қайсы касса. Жасыл — кирди, қызыл — шықты.</p><ul class="krows">${c.ops.slice(0, K_OPS).map(p => `<li><span class="kr-n"><b>${esc(p.who || p.dir || 'Көрсетилмеген')}</b><small>${esc([p.date ? dHuman(p.date) + (p.tm ? ' ' + p.tm : '') : '', p.who ? p.dir : '', p.box, p.note].filter(Boolean).join(' · '))}</small></span><span class="kr-v">${p.inc ? `<b class="okk num">+ ${esc(moneyT(p.inc, p.cur))}</b>` : ''}${p.out ? `<b class="bad num">− ${esc(moneyT(p.out, p.cur))}</b>` : ''}</span></li>`).join('')}</ul>${c.ops.length > K_OPS ? `<p class="hint">Соңғы ${K_OPS} төлем көрсетилди (жәми ${c.ops.length}). Қысқарақ дәўир таңлаң.</p>` : ''}</section>` : '') : '<div class="card"><p class="hint">Кирим-шығым дизими iBox-тан алынбады; тек қалдық көрсетилди.</p></div>'}`;
};
/* iBox пайда-зиян есабатына рухсат бермесе: расход кассадан шыққан ақша бойынша есапланады.
   Қайсы бағдар расход екенин пайдаланыўшы өзи белгилейди (усы қурылмада сақланады). */
const XD_SKIP = /поставщ|постачал|supplier|жеткизип бериўши|перемещ|между касс|инкасс|конверт|обмен|возврат|qaytar|қайтар/i;
const xdOn = n => { const m = IB.xdir || {}; return n in m ? !!m[n] : !XD_SKIP.test(n); };
const xdName = d => d.name || 'Көрсетилмеген';
const cashExp = c => (c && c.v && c.v.hasMov ? c.v.dirs.filter(d => mapHas(d.out)).map(d => ({ name: xdName(d), out: d.out, n: d.n, on: xdOn(xdName(d)) })) : null);
const toBase = m => { const b = bcur(), r = rate(); let v = n0(m[b]); const o = b === 'UZS' ? 'USD' : 'UZS'; if (m[o]) { if (!r) return null; v += b === 'UZS' ? m[o] * r : m[o] / r; } return v; };
const kExpCash = (c, shop) => {
  const l = cashExp(c), on = l.filter(d => d.on), tot = mapSum(on, d => d.out);
  l.sort((a, b) => (n0(b.out.UZS) + n0(b.out.USD) * (rate() || 1)) - (n0(a.out.UZS) + n0(a.out.USD) * (rate() || 1)));
  return `<div class="card note"><p><b>Расход кассадан шыққан ақша бойынша есапланды.</b></p><p class="hint">${shop ? 'Дүкан бойынша расход усы дүкан кассаларынан («Касса» бөлиминде белгиленген) шыққан ақшадан алынады.' : 'iBox бул логинге расход есабатын көрсетпейди.'} Товар алыўға кеткен ақша расход емес — төмендеги дизимде оның белгисин алып таслаң.</p></div>
    <div class="tiles two"><div class="tile hot"><span>Жәми расход</span>${mapHas(tot) ? tileSum(tot) : '<b>0</b>'}<small>белгиленгенлери</small></div>
      <div class="tile"><span>Кассадан шыққаны</span>${tileSum(mapSum(l, d => d.out))}<small>ҳәммеси</small></div></div>
    ${l.length ? `<section class="card"><h2>Неге жумсалды</h2><ul class="krows">${l.map(d => `<li><label class="xd"><input type="checkbox" data-xdir="${esc(d.name)}"${d.on ? ' checked' : ''}><span class="kr-n"><b>${esc(d.name)}</b><small>${d.n} операция${d.on ? '' : ' · расходқа қосылмайды'}</small></span></label>
      <span class="kr-v"><b class="num${d.on ? '' : ' off'}">${esc(sumsT(d.out))}</b></span></li>`).join('')}</ul></section>` : empty('Расход жоқ', 'Усы дәўирде кассадан ақша шықпаған.')}`;
};
const kExp = (x, cash) => {
  if (x.e) return cashExp(cash) ? kExpCash(cash, x.shop) : kErr(x.shop ? (cash.e || 'Касса операциялары алынбады.') : x.e);
  const cu = bcur(), name = i => i.art || EXP_T[i.key] || 'Басқа';
  const exp = x.v.list.filter(i => i.amt > 0).sort((a, b) => b.amt - a.amt), inc = x.v.list.filter(i => i.amt < 0).sort((a, b) => a.amt - b.amt);
  const tot = sumBy(exp, i => i.amt);
  if (!exp.length && !inc.length) return empty('Расход жоқ', 'Усы дәўирде iBox-та шығын жазылмаған.');
  return `<div class="tiles two"><div class="tile hot"><span>Жәми расход</span><b class="num">${fmtC(tot, cu)} <em>${CUR[cu]}</em></b></div>
      <div class="tile"><span>Ең үлкен расход</span><b class="num">${exp.length ? fmtC(exp[0].amt, cu) + ' <em>' + CUR[cu] + '</em>' : '—'}</b><small>${exp.length ? esc(name(exp[0])) : ''}</small></div></div>
    ${exp.length ? `<section class="card"><h2>Неге жумсалды</h2><ul class="krows">${exp.map(i => `<li><span class="kr-n"><b>${esc(name(i))}</b><span class="bar"><i style="width:${Math.max(2, Math.round(i.amt / exp[0].amt * 100))}%"></i></span></span>
      <span class="kr-v"><b class="num">${money(i.amt, cu)}</b><small>${tot ? Math.round(i.amt / tot * 100) : 0}%</small></span></li>`).join('')}</ul></section>` : ''}
    ${inc.length ? `<section class="card"><h2>Қосымша кирислер</h2><p class="hint">Сатыўдан тыс түскен ақша; таза пайдаға қосылады.</p><ul class="krows">${inc.map(i => `<li><span class="kr-n"><b>${esc(name(i))}</b></span><span class="kr-v"><b class="okk num">+ ${money(-i.amt, cu)}</b></span></li>`).join('')}</ul></section>` : ''}`;
};
const kProfit = (p, f, cash) => {
  if (p.e && f.e) return kErr(f.e);
  const ce = p.e ? cashExp(cash) : null, cev = ce ? toBase(mapSum(ce.filter(d => d.on), d => d.out)) : null, apx = ce && cev !== null;
  const cu = bcur(), pv = p.v || { list: [] }, fv = f.v || null;
  const rev = fv ? fv.rev : pv.rev, cost = fv ? fv.cost : undefined, gross = pv.gross !== undefined ? pv.gross : fv ? fv.profit : undefined;
  /* расход ҳәм қосымша кирис бөлек: «Расход» бетиндеги жәми менен бирдей болыўы ушын */
  const exp = p.v ? sumBy(pv.list.filter(i => i.amt > 0), i => i.amt) : apx ? cev : undefined, inc = p.v ? -sumBy(pv.list.filter(i => i.amt < 0), i => i.amt) : 0;
  const net = pv.net !== undefined ? pv.net : gross !== undefined && exp !== undefined ? gross - exp + inc : undefined;
  const row = (t, v, cls = '', sign = '') => (v === undefined ? '' : `<div class="${cls}"><span>${t}</span><b class="num">${sign}${esc(monS(v, cu))}</b></div>`);
  const tile = (t, v, cls = '') => `<div class="tile${cls}"><span>${t}</span><b class="num">${v === undefined ? '—' : esc((v < 0 ? '−' : '') + fmtC(Math.abs(v), cu)) + ' <em>' + CUR[cu] + '</em>'}</b></div>`;
  return `<div class="tiles three">${tile(apx ? 'Таза пайда (шама менен)' : 'Таза пайда', net, net !== undefined && net < 0 ? ' hot' : ' good')}${tile('Сатыў', rev)}${tile('Расход', exp)}</div>
    <section class="card"><h2>Пайда қалай шықты</h2><div class="sums">
      ${row('Сатыў', rev)}${row('Товарлардың өзине түсер баҳасы', cost, '', cost ? '− ' : '')}${row('Жалпы пайда', gross, 'tot')}${row(apx ? 'Расходлар (кассадан)' : 'Расходлар', exp, '', exp > 0 ? '− ' : '')}${inc ? row('Қосымша кирислер', inc, '', '+ ') : ''}${row(apx ? 'Таза пайда (шама менен)' : 'Таза пайда', net, net !== undefined && net < 0 ? 'tot bal' : 'tot okk')}
    </div>${apx ? '<p class="hint">' + (p.shop ? 'Дүкан бойынша' : 'iBox «пайда ҳәм зиян» есабатына рухсат бермеди, сонлықтан') + ' расход «Расход» бөлиминде белгиленген кассадан шыққан ақша бойынша алынды. Таза пайда шама менен.</p>' : p.e ? `<p class="hint">Расходлар алынбады${p.shop ? '' : ': ' + esc(p.e)}.${ce ? ' Доллар менен сумды қосыў ушын сазлаўда курсты киргизиң.' : ''}</p>` : ''}${f.e ? `<p class="hint">Товарлар бойынша пайда алынбады: ${esc(f.e)}</p>` : ''}</section>
    ${fv && fv.top.length ? `<section class="card"><h2>Ең көп пайда берген товарлар</h2><ul class="krows">${fv.top.map(l => `<li><span class="kr-n"><b>${esc(l.name)}</b><small>${fmtC(l.qty, 'USD')} дана · сатыў ${money(l.rev, cu)}</small></span><span class="kr-v"><b class="num ${l.profit < 0 ? 'bad' : 'okk'}">${esc(monS(l.profit, cu))}</b></span></li>`).join('')}</ul>
      ${fv.n > fv.top.length ? `<p class="hint">Жәми ${fv.n} товар сатылған; дизимде дәслепки ${fv.top.length}.</p>` : ''}</section>` : fv ? '<div class="card"><p class="none">Усы дәўирде сатыў болмаған.</p></div>' : ''}`;
};
const vKassa = R => {
  const tab = R.tab || 'kassa', ttl = K_TAB.find(x => x[0] === tab)[1];
  const tabs = `<nav class="segl" aria-label="Бөлим">${K_TAB.map(([k, t]) => `<a href="#${k}"${k === tab ? ' class="on" aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  const head = (sub, act = '') => `<div class="head"><div><h1>${ttl}</h1><p>${sub}</p></div>${act}</div>`;
  if (!IB_CAN) return head(K_SUB[tab]) + tabs + empty('Бул жерде көринбейди', 'iBox-қа тек программаның сайттағы нусқасынан шығыўға болады. Касса, расход ҳәм пайданы көриў ушын сайттағы нусқаны ашың.', `<div class="row"><a class="btn red" href="${SITE}#${tab}" target="_blank" rel="noopener">Сайттағы нусқаны ашыў</a></div>`);
  if (!IB.token) return head(K_SUB[tab]) + tabs + empty('Дәслеп iBox-қа кириң', 'iBox-тағы логин ҳәм паролыңыз бенен кирсеңиз, касса, расход ҳәм пайда усы жерде шығады.', '<div class="row"><button type="button" class="btn red" data-act="iblogin">iBox-қа кириў</button></div>');
  const d0 = KR.get(kKey()), busy = !!kBusy, fl = IB.filials || [];
  if (!kBusy && (!d0 || Date.now() - d0.at > K_TTL)) setTimeout(kLoad, 0);
  const d = d0 && d0.cash.v ? { ...d0, cash: { v: kPick(d0.cash.v, d0.kb, d0.wh) } } : d0;
  return `${head((d && d.wh ? '«' + esc(d.wh) + '» · ' : '') + K_SUB[tab] + (d ? ' · ' + esc(d.per.from === d.per.to ? d.per.from : d.per.from + ' – ' + d.per.to) + ' · жаңаланды ' + esc(agoT(d.at)) : ''), `<div class="acts">${tab === 'payda' ? '' : mvBtns()}<button type="button" class="btn line" data-act="kreload"${kBusy ? ' disabled' : ''}>${busy ? 'Алынып атыр…' : 'Жаңалаў'}</button></div>`)}
  ${tabs}
  <div class="vhead">
    <div class="chips" role="group" aria-label="Дәўир">${K_PER.map(([k, t]) => `<button type="button" class="chip${S.kper === k ? ' on' : ''}" data-act="kper" data-v="${k}" aria-pressed="${S.kper === k}">${t}</button>`).join('')}</div>
    ${fl.length > 1 ? `<div class="chips" role="group" aria-label="Филиал">${fl.map(f => `<button type="button" class="chip${String(f.id) === String(kFil()) ? ' on' : ''}" data-act="kfil" data-v="${esc(f.id)}">${esc(f.name)}</button>`).join('')}</div>` : ''}
    ${shopChips(kFil())}
  </div>
  ${!d ? '<p class="none"><span class="spin"></span> iBox-тан алынып атыр…</p>' : tab === 'kassa' ? kCash(d.cash) : tab === 'rasxod' ? kExp(d.pnl, d.cash) : kProfit(d.pnl, d.prof, d.cash)}
  ${d ? `<p class="foot">Санлар iBox есабатларынан алынады${tab === 'kassa' || (tab === 'rasxod' && d.pnl.e) ? '' : ' ҳәм iBox-тың тийкарғы валютасында (' + CUR[bcur()] + ') көрсетиледи'}. Программа iBox-та бул жерде ҳеш нәрсе өзгертпейди.</p>` : ''}`;
};

/* ---------- буйыртпаны iBox-қа жибериў («Заказ» болып) ---------- */
const IB_ST = [[41, 'Қаралама (черновик)'], [42, 'Күтилмекте'], [43, 'Қабылланды']];
let SND = null;
const sndOpt = () => ({ host: IB.host, token: IB.token, filial: SND.fil });
const itemNote = i => [i.w && i.h ? i.w + '×' + i.h + ' мм' : '', SIDE_T(i.side), i.note].filter(Boolean).join(', ');
const ibComment = o => {
  const cu = curOf(o), ex = [n0(o.delivery) ? 'жеткизип бериў ' + moneyT(o.delivery, cu) : '', n0(o.install) ? 'орнатыў ' + moneyT(o.install, cu) : '', n0(o.disc) ? 'шегирме ' + moneyT(o.disc, cu) : ''].filter(Boolean);
  return ['Neo Doors буйыртпа № ' + o.no, ex.join(', '), o.pay === 'nasiya' ? 'насия' : '', o.note].filter(Boolean).join('. ');
};
const ibSendDlg = id => {
  const o = S.orders.get(id); if (!o || !ibOn()) return;
  const f = (IB.filials || []).find(x => x.name === o.filial);
  SND = { id, fil: f ? f.id : IB.fil, load: true, err: '', fail: '', busy: false, cl: [], pick: '', st: IB.st || 41, wh: '', whs: [], off: '', offs: [], inf: null, rate: null, needRate: false };
  openDlg(`<form method="dialog" class="dform">${dhead('iBox-қа жибериў')}<div id="snd" class="snd"></div></form>`, sendGo, 'wide');
  sendPrep();
};
const sendFill = () => { const e = $('#snd', dlg); if (e && SND) e.innerHTML = sendBody(); };
const sendPrep = async () => {
  const s = SND, o = S.orders.get(s.id), cu = curOf(o);
  s.load = true; s.err = ''; s.fail = ''; sendFill();
  if (!(IB.curs && IB.curs[cu]) && !s.synced) { s.synced = true; await ibSync(true); if (SND !== s) return; }
  const cid = IB.curs && IB.curs[cu] ? IB.curs[cu].id : null;
  if (o.items.some(i => !i.ib) || cid === null) { s.load = false; return sendFill(); }
  try {
    const opt = sndOpt(), [inf, whs] = await Promise.all([IBX.info(opt), IBX.warehouses(opt)]);
    if (SND !== s) return;
    s.inf = inf; s.whs = whs;
    s.wh = o.ibwh && whs.some(w => String(w.id) === String(o.ibwh)) ? String(o.ibwh) : whs.some(w => String(w.id) === String(inf.cfg.wh)) ? String(inf.cfg.wh) : whs.length === 1 ? String(whs[0].id) : String((whs.find(w => MY_SHOP.test(w.name)) || {}).id ?? '');
    /* iBox заказында «Филиал» майданы (АК ДУКАН ҳ.т.б.) миннетли: офислер дизиминен алынады */
    s.offs = await IBX.dir(opt, 'filial_office').catch(e => { if (e.ib === 'auth') throw e; return []; });
    if (SND !== s) return;
    s.off = String((s.offs.find(x => norm(x.name) === norm(o.filial)) || s.offs.find(x => MY_SHOP.test(x.name)) || (s.offs.length === 1 ? s.offs[0] : {})).id ?? '');
    if (s.st === 42 && !inf.cfg.statuses) s.st = 41;
    s.needRate = cu !== (inf.base || IB.base || 'UZS'); s.rate = s.needRate ? await IBX.rateNear(opt, cid) : null;
    /* клиент: дәслеп телефоны, табылмаса аты бойынша изленеди */
    const ph = digits(o.cphone).slice(-9), found = new Map();
    for (const q of [ph.length === 9 ? ph : '', o.cname]) { if (!q || found.size) continue; for (const c of await IBX.clients(opt, q)) found.set(String(c.id), c); }
    if (SND !== s) return;
    s.cl = [...found.values()].slice(0, 8);
    s.pick = s.cl.length === 1 ? String(s.cl[0].id) : s.cl.length ? '' : 'new';
  } catch (e) {
    if (SND !== s) return;
    if (e.ib === 'auth') { SND = null; closeDlg(); return ibFail(e); }
    s.err = ibMsg(e);
  }
  s.load = false; sendFill();
};
const sendBody = () => {
  const s = SND, o = S.orders.get(s.id); if (!o) return '';
  const cu = curOf(o), miss = o.items.filter(i => !i.ib), close = '<button type="button" class="btn line" data-act="close">Жабыў</button>';
  if (!o.items.length) return `<p class="bad">Буйыртпада товар жоқ.</p><div class="dbar">${close}</div>`;
  if (miss.length) return `<p class="bad">Бул товарлар iBox товары менен байланыспаған:</p><ul class="sndl">${miss.map(i => `<li>${esc(i.name)}</li>`).join('')}</ul>
    <p class="hint">iBox буйыртпасында ҳәр қатар iBox товары болыўы керек. Буйыртпаны өзгертип, бул қатардың атын басың ҳәм товарды iBox дизиминен таңлаң.</p>
    <div class="dbar">${close}<a class="btn dark" href="#ozgert-${esc(o.id)}">Буйыртпаны өзгертиў</a></div>`;
  if (!(IB.curs && IB.curs[cu])) return `<p class="bad">iBox-та бул валюта табылмады: ${esc(CUR[cu])}.</p><p class="hint">iBox-тан қайта сорап көрдик, бирақ бул валюта логиниңизге көринбеди. «Сазлаў» бетинде «iBox-тан жаңалаў»ды басып көриң; болмаса усы айнаның сүўретин жибериң.</p><div class="dbar">${close}</div>`;
  if (s.load) return '<p class="none"><span class="spin"></span> iBox-тан мағлыўмат алынып атыр…</p>';
  if (s.err) return `<p class="bad">${esc(s.err)}</p><div class="dbar">${close}<button type="button" class="btn dark" data-act="sndretry">Қайта урыныў</button></div>`;
  const goods = sumBy(o.items, i => n0(i.qty) * n0(i.price)), extra = n0(o.delivery) || n0(o.install) || n0(o.disc);
  const noPerm = s.inf.access && !s.inf.admin && !s.inf.access['document.order.create'];
  const sts = IB_ST.filter(([v]) => v !== 42 || s.inf.cfg.statuses);
  const badRate = s.needRate && !s.rate, can = s.wh && s.pick && !badRate && !s.busy;
  const opts = (list, sel, ph) => (ph ? `<option value="">${ph}</option>` : '') + list.map(x => `<option value="${esc(x.id)}"${String(x.id) === String(sel) ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
  return `${noPerm ? '<p class="bad">Бул логинге iBox-та заказ жаратыўға рухсат берилмеген болыўы мүмкин. Жиберип көриң; болмаса, iBox-та рольге «Заказы → создание» рухсатын қосың.</p>' : ''}
    <div class="grid">
      <label class="f"><span>Филиал</span><select id="snd-fil"${s.busy ? ' disabled' : ''}>${opts(IB.filials || [], s.fil)}</select></label>
      ${s.offs.length ? `<label class="f"><span>Филиал (iBox-тағы «Филиал»)</span><select id="snd-off"${s.busy ? ' disabled' : ''}>${opts(s.offs, s.off, s.offs.length === 1 ? '' : 'таңлаң')}</select></label>` : ''}
      <label class="f"><span>Склад</span><select id="snd-wh"${s.busy ? ' disabled' : ''}>${opts(s.whs, s.wh, s.whs.length === 1 ? '' : 'таңлаң')}</select></label>
      <label class="f"><span>iBox-тағы статусы</span><select id="snd-st"${s.busy ? ' disabled' : ''}>${sts.map(([v, t]) => `<option value="${v}"${v === s.st ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    </div>
    <fieldset class="sndc"${s.busy ? ' disabled' : ''}><legend>Клиент</legend>
      ${s.cl.map(c => `<label><input type="radio" name="sndcl" value="${esc(c.id)}"${String(c.id) === s.pick ? ' checked' : ''}><span><b>${esc(c.name)}</b><small>${esc([c.phone, c.addr].filter(Boolean).join(' · ') || 'iBox-та бар клиент')}</small></span></label>`).join('')}
      <label><input type="radio" name="sndcl" value="new"${s.pick === 'new' ? ' checked' : ''}><span><b>Жаңа клиент жаратыў</b><small>${esc([o.cname, telFmt(o.cphone)].filter(Boolean).join(' · '))}</small></span></label>
      ${s.cl.length ? '' : '<p class="hint">iBox-та бундай телефонлы ямаса атлы клиент табылмады.</p>'}
    </fieldset>
    <ul class="sndl">${o.items.map(i => `<li><span>${esc(i.name)}${itemNote(i) ? `<small>${esc(itemNote(i))}</small>` : ''}</span><b class="num">${n0(i.qty)} × ${fmtC(i.price, cu)} = ${money(n0(i.qty) * n0(i.price), cu)}</b></li>`).join('')}
      <li class="tot"><span>Жәми</span><b class="num">${money(goods, cu)}</b></li></ul>
    ${s.rate ? `<p class="hint">iBox курсы: ${s.rate.type === -1 ? '1 ' + esc(CUR[s.inf.base || IB.base] || '') + ' = ' + esc(String(s.rate.rate)) + ' ' + CUR[cu] : '1 ' + CUR[cu] + ' = ' + fmtN(s.rate.rate) + ' ' + esc(CUR[s.inf.base || IB.base] || '')}</p>` : ''}
    ${badRate ? '<p class="bad">iBox-та бул валютаның бүгинги курсы табылмады. Курсты iBox-та киргизиң.</p>' : ''}
    <p class="hint">${extra ? 'Жеткизип бериў, орнатыў ҳақы ҳәм шегирме iBox-қа товар қатары болып жиберилмейди — олар заказдың пикирине жазылады. ' : ''}Төлемлер буйыртпа менен бирге жиберилмейди: клиенттен төлемди «Қарыз» бетинде оның атын басып қабыллайсыз.</p>
    ${s.fail ? `<p class="bad">${esc(s.fail)}</p>` : ''}
    <div class="dbar"><button type="button" class="btn line" data-act="close"${s.busy ? ' disabled' : ''}>Бийкарлаў</button><button type="submit" class="btn red"${can ? '' : ' disabled'}>${s.busy ? 'Жиберилип атыр…' : 'iBox-қа жибериў'}</button></div>`;
};
const sendGo = async () => {
  const s = SND; if (!s || s.busy || s.load || s.err) return;
  const o = S.orders.get(s.id); if (!o || o.ibx) return;
  if (s.offs.length && !s.off) return toast('Филиалды таңлаң');
  if (!s.wh) return toast('Складты таңлаң');
  if (!s.pick) return toast('Клиентти таңлаң');
  const opt = sndOpt(), cu = curOf(o);
  s.busy = true; s.fail = ''; sendFill();
  let step = 'client';
  try {
    if (s.pick === 'new') { /* клиент жаратылғаннан кейин қайта урынғанда екинши рет жаратылмайды */
      const c = await IBX.createClient(opt, { name: o.cname, phone: o.cphone ? '+' + digits(o.cphone) : '', addr: o.caddr });
      s.cl = [{ id: c.id, name: c.name, phone: telFmt(o.cphone), addr: o.caddr }, ...s.cl]; s.pick = String(c.id);
    }
    const cl = s.cl.find(c => String(c.id) === s.pick), wh = s.whs.find(w => String(w.id) === String(s.wh));
    step = 'order';
    const r = await IBX.createOrder(opt, {
      outletId: cl.id, status: s.st, currencyId: IB.curs[cu].id, rate: s.needRate ? s.rate : null, warehouseId: wh.id, officeId: s.off ? (s.offs.find(x => String(x.id) === String(s.off)) || {}).id ?? null : null, userId: s.inf.userId, reserve: s.inf.cfg.reserve,
      comment: ibComment(o), address: o.caddr, shipDate: (o.dt && o.dt.deliver) || '',
      lines: o.items.map(i => ({ productId: i.ib, qty: n0(i.qty), price: n0(i.price), comment: itemNote(i) })),
    });
    IB.st = s.st; saveIb();
    const cur = S.orders.get(s.id) || o;
    await putOrder({ ...cur, ibx: { id: r.id, number: r.number, at: nowTs(), host: IB.host, fil: s.fil, outlet: cl.id }, log: logAdd(cur, 'iBox-қа жиберилди' + (r.number ? ': заказ № ' + r.number : '')) });
    SND = null; closeDlg(); toast('iBox-қа жиберилди' + (r.number ? ': заказ № ' + r.number : ''));
  } catch (e) {
    if (e.ib === 'auth') { SND = null; closeDlg(); return ibFail(e); }
    s.busy = false;
    s.fail = step === 'order' && (e.ib === 'timeout' || e.ib === 'net')
      ? 'iBox жуўап бермеди. Қайта жибермей турып iBox-тағы «Заказы» дизимин тексериң: заказ жаратылған болыўы мүмкин.'
      : (step === 'client' ? 'Клиент жаратылмады. ' : 'Заказ жаратылмады. ') + ibMsg(e);
    sendFill();
  }
};
const ibxLine = o => (o.ibx ? `<p class="ibx">${IC.ok}<span>iBox-қа жиберилди${o.ibx.number ? ': заказ № ' + esc(o.ibx.number) : ''} · ${esc(dHuman(String(o.ibx.at).slice(0, 10)))}<small>Буйыртпаны бул жерде өзгертсеңиз, iBox-тағысы өзгермейди.</small></span></p>`
  : ibOn() && !S.ro && o.stage !== 'cancel' ? `<div class="row"><button type="button" class="btn dark" data-act="ibsend" data-id="${esc(o.id)}">${IC.send}iBox-қа жибериў</button></div>` : '');

/* iBox товарлары: бир рет жүкленеди ҳәм 6 саатқа усы қурылмада еслеп қалынады */
const ibProducts = async force => {
  if (!force && IBP) return IBP.rows;
  if (!force) { try { const x = JSON.parse(localStorage.getItem(IBPK) || 'null'); if (x && x.host === IB.host && Array.isArray(x.rows) && Date.now() - x.at < IBP_TTL) { IBP = x; return x.rows; } } catch (e) { /* */ } }
  const rows = await IBX.products(ibOpt(), null, IB.base);
  IBP = { at: Date.now(), host: IB.host, rows };
  try { localStorage.setItem(IBPK, JSON.stringify(IBP)); } catch (e) { /* орын жетпесе тек ядта турады */ }
  return rows;
};
/* товардың буйыртпа валютасындағы баҳасы; басқа валютада болса — курс пенен */
const ibPrice = (p, cur) => {
  const ps = p.prices || [], own = ps.find(x => x.cur === cur && x.v > 0);
  if (own) return { v: own.v, conv: false };
  const oth = ps.find(x => (x.cur === 'USD' || x.cur === 'UZS') && x.v > 0), rt = rate();
  if (!oth || !(rt > 0)) return { v: 0, conv: false, oth };
  return { v: cur === 'USD' ? Math.round(oth.v / rt * 100) / 100 : Math.round(oth.v * rt), conv: true };
};
const PK_MAX = 120;
const ibPickList = () => {
  if (S.pload) return '<p class="none"><span class="spin"></span> iBox товарлары жүкленип атыр…</p>';
  if (S.perr) return `<p class="none bad">${esc(S.perr)}</p>`;
  const rows = (IBP && IBP.rows) || [], cur = S.form ? S.form.cur : 'UZS';
  const hasCat = rows.some(p => p.catId !== '' || p.cat), cat = S.pcat ? (IB.cats || []).find(c => String(c.id) === String(S.pcat)) : null;
  const l = rows.filter(p => (!cat || !hasCat || String(p.catId) === String(cat.id) || (p.catId === '' && p.cat === cat.name)) && match(p.name + ' ' + p.sku + ' ' + p.cat, S.pq));
  if (!l.length) return `<p class="none">${rows.length ? 'Табылмады.' : 'iBox-та товар табылмады.'} Атын «Товар» қатарына жазып, қолдан қосыўға болады.</p>`;
  return l.slice(0, PK_MAX).map(p => { const pr = ibPrice(p, cur); return `<button type="button" class="pkr" data-act="pickib" data-v="${esc(p.id)}"><span class="pkr-n">${esc(p.name)}<small>${esc([p.cat, p.sku, p.qty !== null && p.qty !== undefined ? 'қалдық ' + fmtC(p.qty, 'USD') + (p.unit ? ' ' + p.unit : '') : ''].filter(Boolean).join(' · '))}</small></span><b class="num">${pr.v ? money(pr.v, cur) + (pr.conv ? '<small>курс пенен</small>' : '') : pr.oth ? esc(moneyT(pr.oth.v, pr.oth.cur)) + '<small>курс жазылмаған</small>' : '<small>баҳасы жоқ</small>'}</b></button>`; }).join('')
    + (l.length > PK_MAX ? `<p class="none">Және ${l.length - PK_MAX} товар бар — излеўди анықлаң.</p>` : '');
};
const ibPickLoad = async force => {
  S.pload = true; S.perr = ''; pickFill();
  try { await ibProducts(force); } catch (e) { S.perr = ibMsg(e); if (e.ib === 'auth') ibFail(e); }
  S.pload = false; pickFill();
};

/* каталогтан есик таңлаў */
const katPickList = () => {
  const l = KAT.filter(k => match(k.name + ' ' + k.cat + ' ' + k.n, S.pq));
  if (!l.length) return '<p class="none">Табылмады. Атын «Товар» қатарына жазып, қолдан қосыўға болады.</p>';
  let cat = '';
  return l.map(k => `${k.cat !== cat ? `<h3>${esc(cat = k.cat)}</h3>` : ''}<button type="button" class="pk" data-act="pickone" data-v="${k.n}">${thumb(k.n)}<span>${esc(k.name)}</span></button>`).join('');
};
const pickList = () => (S.psrc === 'ib' ? ibPickList() : katPickList());
const pickFill = () => {
  const l = $('#pks', dlg); if (!l) return;
  l.className = S.psrc === 'ib' ? 'pkl' : 'pks'; l.innerHTML = pickList();
  const c = $('#pcats', dlg); if (c) { c.hidden = S.psrc !== 'ib' || !(IB.cats || []).length; c.innerHTML = [{ id: '', name: 'Ҳәммеси' }, ...(IB.cats || [])].map(x => `<button type="button" class="chip${String(S.pcat) === String(x.id) ? ' on' : ''}" data-act="pcat" data-v="${esc(x.id)}">${esc(x.name)}</button>`).join(''); }
  const r = $('#pkre', dlg); if (r) r.hidden = S.psrc !== 'ib';
};
const pickDlg = () => {
  S.pq = ''; S.pcat = ''; S.perr = ''; S.pload = false; S.psrc = ibOn() ? (S.psrc || 'ib') : 'kat';
  openDlg(`<div class="dform pick">${dhead(ibOn() ? 'Товар таңлаў' : 'Каталогтан есик таңлаў')}
  ${ibOn() ? `<div class="chead"><div class="seg" role="radiogroup" aria-label="Қайдан">${[['ib', 'iBox товарлары'], ['kat', 'Каталог']].map(([v, t]) => `<label><input type="radio" name="psrc" value="${v}"${S.psrc === v ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>
    <button type="button" class="btn ghost sm" id="pkre" data-act="pkreload">Жаңалаў</button></div>` : ''}
  <label class="search">${IC.search}<input type="search" id="pq" value="" placeholder="${ibOn() ? 'Товар аты ямаса артикули' : 'Модель аты ямаса номери'}" autocomplete="off" aria-label="Товар излеў" autofocus></label>
  <div class="chips" id="pcats" role="group" aria-label="Категория" hidden></div>
  <div class="pks" id="pks"></div></div>`, null, 'wide');
  pickFill();
  if (S.psrc === 'ib' && !IBP) ibPickLoad(false);
};

/* ================= үлги мағлыўмат ================= */
const demoOrders = () => {
  const td = today(), kn = n => (KAT.find(k => k.n === n) || { name: 'Есик ' + n }).name;
  const it = (n, qty, price, w, h, side, note) => ({ id: uid(), n, name: kn(n), qty, price, w: w || '', h: h || '', side: side || '', note: note || '' });
  const mk = (no, back, o) => ({ id: uid(), no, created: addDays(td, -back) + 'T10:00:00', demo: true, dt: {}, tm: {}, who: {}, pays: [], log: [{ t: addDays(td, -back) + 'T10:00:00', s: 'Буйыртпа қабыл етилди' }], src: 'Дүкан', delivery: 0, install: 0, disc: 0, pay: 'naq', note: '', ...o });
  const base = nextNo();
  return [
    mk(base, 0, { stage: 'new', cname: 'Алишер Төреев', cphone: '+998900000001', caddr: 'Нөкис, Достлық гүзары 12', src: 'Instagram', items: [it(5, 1, 4200000)], note: 'Кеште телефон қылыўды сорады' }),
    mk(base + 1, 1, { stage: 'measure', cname: 'Гүлнара Сейтова', cphone: '+998900000002', caddr: 'Нөкис, 26-киши район, 14-үй, 8-квартира', src: 'Сайт', dt: { measure: td }, tm: { measure: '15:00' }, who: { measure: 'Азамат' }, items: [it(33, 3, 1650000), it(48, 1, 1450000)], delivery: 100000, install: 600000 }),
    mk(base + 2, 5, { stage: 'make', cname: 'Бахтияр Ережепов', cphone: '+998900000003', caddr: 'Хожели, Әмиўдәрья көшеси 40', dt: { measure: addDays(td, -4), make: addDays(td, 3) }, cur: 'USD', items: [it(12, 1, 450, 960, 2050, 'on')], install: 25, pays: [{ id: uid(), date: addDays(td, -4), sum: 250, how: 'naq' }], payDue: addDays(td, 5) }),
    mk(base + 3, 9, { stage: 'deliver', cname: 'Мадина Қалбаева', cphone: '+998900000004', caddr: 'Нөкис, Ерназар Алакөз 7', dt: { measure: addDays(td, -8), make: addDays(td, -1), deliver: addDays(td, 1) }, tm: { deliver: '11:00' }, who: { deliver: 'Берик' }, pay: 'nasiya', nas: { pct: 30, months: 6, start: addDays(td, -8) }, items: [it(21, 4, 1800000, 800, 2000, 'shep'), it(0, 4, 250000)].map((x, i) => (i ? { ...x, name: 'Наличник комплекти' } : x)), delivery: 150000, install: 800000, pays: [{ id: uid(), date: addDays(td, -8), sum: 2750000, how: 'karta' }] }),
    mk(base + 4, 12, { stage: 'install', cname: 'Жеңис Отарбаев', cphone: '+998900000005', caddr: 'Нөкис, Гарезсизлик 55', dt: { measure: addDays(td, -11), make: addDays(td, -5), deliver: addDays(td, -2), install: addDays(td, -1) }, tm: { install: '09:00' }, who: { install: 'Азамат' }, items: [it(8, 1, 7800000, 1300, 2100, 'on', 'Еки қанатлы')], install: 500000, pays: [{ id: uid(), date: addDays(td, -11), sum: 4000000, how: 'naq' }], call: { date: td, note: 'Қалдық төлемди еслетиў' } }),
    mk(base + 5, 70, { stage: 'done', doneAt: addDays(td, -55), cname: 'Сәўле Нурымбетова', cphone: '+998900000006', caddr: 'Нөкис, Шымбай жолы 3', pay: 'nasiya', nas: { pct: 30, months: 6, start: addDays(td, -70) }, items: [it(2, 1, 4900000, 960, 2050, 'shep'), it(60, 2, 1300000, 800, 2000, 'on')], install: 700000, pays: [{ id: uid(), date: addDays(td, -70), sum: 2460000, how: 'naq' }, { id: uid(), date: addDays(td, -38), sum: 957000, how: 'karta' }] }),
  ];
};

/* ================= резерв нусқа ================= */
const exportData = async () => {
  const data = JSON.stringify({ app: 'neo-buyirtpa', v: 1, at: nowTs(), settings: S.settings, orders: [...S.orders.values()] }, null, 1);
  const filename = 'neo-doors-buyirtpalar-' + today() + '.json';
  if (DL) { try { await DL.save({ filename, data }); toast('Нусқа сақланды'); return; } catch (e) { /* төменде басқа жол */ } }
  else if (!IN_CLAUDE) {
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Файл жүклеп алынды'); return; } catch (e) { /* */ }
  }
  shareDlg('Резерв нусқа', data, '');
};
const importData = async file => {
  let d;
  try { d = JSON.parse(await file.text()); } catch (e) { toast('Бул файл оқылмады'); return; }
  const list = d && Array.isArray(d.orders) ? d.orders.filter(o => o && typeof o.id === 'string' && /^[a-z0-9]+$/.test(o.id)) : null;
  if (!list || d.app !== 'neo-buyirtpa') { toast('Бул Neo Doors буйыртпалар нусқасы емес'); return; }
  confirmDlg('Нусқадан қайта тиклеў', `Файлда ${list.length} буйыртпа бар (${dHuman(String(d.at || '').slice(0, 10))}). Номери бирдей буйыртпалар файлдағысы менен алмасады, қалғанлары өзгермейди.`, 'Қайта тиклеў', async () => {
    const ok = await putMany(list.map(o => () => putOrder(o)));
    if (d.settings && typeof d.settings === 'object') await putSettings({ ...DEF, ...d.settings });
    toast(ok ? list.length + ' буйыртпа тикленди' : 'Айырым буйыртпалар сақланбады');
  }, false);
};

/* ================= ўақыялар ================= */
const ACT = {
  close: () => closeDlg(),
  fst: b => { S.fst = b.dataset.v; refresh(); },
  who: b => { S.who = b.dataset.v; refresh(); },
  ffil: b => { S.ffil = b.dataset.v; refresh(); },
  week: b => { const v = +b.dataset.v; S.week = v ? S.week + v : 0; refresh(); },
  go: b => { const o = S.orders.get(b.dataset.id); if (!o) return; const c = calc(o), n = ST[c.st.i + 1]; if (n) stageDlg(o.id, n.k, c.st.i ? c.st.go : ''); },
  stage: b => stageDlg(b.dataset.id, b.dataset.v),
  setdate: b => { const e = $('#d-date', dlg); if (e) e.value = b.dataset.v; },
  setsum: b => { const e = $('#d-sum', dlg), c = $('#d-pcur', dlg); if (!e) return; if (c) c.value = b.dataset.cur; e.value = fmtC(b.dataset.v, b.dataset.cur); payHint(); },
  pay: b => payDlg(b.dataset.id),
  paydel: b => { const o = S.orders.get(b.dataset.id); if (!o) return; const p = (o.pays || []).find(x => x.id === b.dataset.v); if (!p) return;
    confirmDlg('Төлемди өшириў', `${dHuman(p.date)} күнги ${moneyT(p.sum, curOf(o))} төлем өшириледи.`, 'Өшириў', () => putOrder({ ...o, pays: o.pays.filter(x => x.id !== p.id), log: logAdd(o, 'Төлем өширилди: ' + moneyT(p.sum, curOf(o))) })); },
  call: b => callDlg(b.dataset.id),
  callclear: b => { const o = S.orders.get(b.dataset.id); closeDlg(); if (o) { const n = { ...o }; delete n.call; putOrder(n); } },
  calldone: b => { const o = S.orders.get(b.dataset.id); if (!o) return; const n = { ...o, log: logAdd(o, 'Телефон қылынды' + (o.call && o.call.note ? ': ' + o.call.note : '')) }; delete n.call; putOrder(n).then(ok => ok && toast('Белгиленди')); },
  cancel: b => { const o = S.orders.get(b.dataset.id); if (!o) return; confirmDlg('Буйыртпаны бийкар етиў', 'Буйыртпа «Бийкар» дизимине өтеди, кестеде шықпайды. Кейин қайта ашыўға болады.', 'Бийкар етиў', () => putOrder({ ...o, stage: 'cancel', was: o.stage, log: logAdd(o, 'Буйыртпа бийкар етилди') })); },
  restore: b => { const o = S.orders.get(b.dataset.id); if (!o) return; const n = { ...o, stage: STK[o.was] ? o.was : 'new', log: logAdd(o, 'Буйыртпа қайта ашылды') }; delete n.was; putOrder(n); },
  del: b => { const o = S.orders.get(b.dataset.id); if (!o) return; confirmDlg('Буйыртпаны өшириў', `№ ${o.no} буйыртпа төлемлери менен бирге пүткиллей өшириледи. Оны қайтарып болмайды.`, 'Өшириў', async () => { if (await delOrder(o.id)) { toast('Өширилди'); location.hash = 'buyirtpalar'; } }); },
  tomaster: b => { const o = S.orders.get(b.dataset.id); if (o) shareDlg('Устаға ўазыйпа', masterText(o), ''); },
  toclient: b => { const o = S.orders.get(b.dataset.id); if (o) shareDlg('Клиентке хабар', clientText(o), o.cphone); },
  copy: async () => { const e = $('#shareTxt'); if (!e) return; try { await navigator.clipboard.writeText(e.value); toast('Көширип алынды'); } catch (x) { e.focus(); e.select(); toast('Текст белгиленди — «Көшириў»ди басың'); } },
  print: () => { try { window.print(); } catch (e) { /* */ } },
  newfor: b => { const c = derive().clients.get(b.dataset.key); S.form = blankForm(); if (c) { S.form.cname = c.name; S.form.cphone = telFmt(c.phone) || '+998 '; S.form.caddr = c.addr; } formForce = true; location.hash = 'jana'; refresh(); },
  formclear: () => { S.form = blankForm(); formForce = true; refresh(); },
  pick: () => pickDlg(),
  pickib: b => {
    const p = ((IBP && IBP.rows) || []).find(x => String(x.id) === b.dataset.v); if (!p || !S.form) return;
    const it = blankItem(0, p.name, S.form.cur), pr = ibPrice(p, S.form.cur);
    it.ib = p.id; if (pr.v) it.price = fmtC(pr.v, S.form.cur);
    S.form.items.push(it); closeDlg(); formForce = true; refresh(); toast(p.name + ' қосылды');
  },
  pcat: b => { S.pcat = b.dataset.v; pickFill(); },
  pkreload: () => ibPickLoad(true),
  ibsend: b => ibSendDlg(b.dataset.id),
  sndretry: () => { if (SND) sendPrep(); },
  slreload: () => { SL.delete(kKey()); slLoad(); },
  stab: b => { S.stab = b.dataset.v; S.slq = ''; mounted = ''; refresh(); },
  skreload: () => { SK.delete(skKey()); skLoad(); },
  sfil: b => { S.sfil = b.dataset.v; S.swh = ''; S.swhT = false; mounted = ''; refresh(); },
  sst: b => { S.sst = b.dataset.v; mounted = ''; refresh(); },
  scat: b => { S.scat = b.dataset.v; mounted = ''; refresh(); },
  swh: b => { S.swh = b.dataset.v; S.swhT = true; mounted = ''; refresh(); },
  kreload: () => { KR.delete(kKey()); kLoad(); },
  kper: b => { S.kper = b.dataset.v; mounted = ''; refresh(); },
  dcreload: b => { DC.delete(dcKey(b.dataset.v)); dcLoad(b.dataset.v); },
  docopen: b => docDlg(b.dataset.k, b.dataset.v),
  glopen: b => glDlg(b.dataset.k, b.dataset.v),
  kfil: b => { S.kfil = b.dataset.v; mounted = ''; refresh(); },
  ibdebts: () => ibDebts(),
  dwh: b => { IB.dwh = { ...(IB.dwh || {}), [b.dataset.f]: b.dataset.v }; IB.dsp = { ...(IB.dsp || {}), [b.dataset.f]: { t: '' } }; saveIb(); S.dq = ''; S.slq = ''; S.swhT = false; S.swh = ''; ibdErr = ''; mounted = ''; refresh(); },
  dfil: b => { S.dfil = b.dataset.v; S.dq = ''; ibdErr = ''; mounted = ''; refresh(); },
  dside: b => { S.dside = b.dataset.v === 's' ? 's' : 'c'; S.dq = ''; S.dsort = ''; mounted = ''; refresh(); },
  // баған атын басыў: өсиў → кемейиў → iBox тәртиби
  dsort: b => { const k = b.dataset.v; S.dsort = S.dsort === k ? k + '-' : S.dsort === k + '-' ? '' : k; const l = $('#vlist'); if (l && LIST.qarizlar) l.innerHTML = LIST.qarizlar(); },
  crdreload: () => { CRD.delete(crdKey()); crdLoad(); },
  tdreload: () => { TD = null; tdLoad(); },
  hidereset: () => hideSave(new Set()),
  dbreload: () => { if (dbBusy) return; DSH = null; dbPaint(); },
  dgprobe: () => dgProbe(),
  debtmsg: b => debtMsg(b.dataset.v),
  debtact: b => debtActDlg(b.dataset.v),
  paydlg: b => ipDlg(b.dataset.v),
  mvdlg: b => mvDlg(b.dataset.v),
  cxdlg: () => cxDlg(),
  cxretry: () => cxPrep(),
  ctdlg: () => ctDlg(),
  ctretry: () => ctPrep(),
  prdlg: () => prDlg(),
  ivdlg: () => ivDlg(),
  ivretry: () => ivPrep(),
  ivadd: b => ivAdd(b.dataset.v),
  ivdel: b => ivDel(b.dataset.v),
  trdlg: () => trDlg(),
  trretry: () => trPrep(),
  tradd: b => trAdd(b.dataset.v),
  trdel: b => trDel(b.dataset.v),
  prretry: () => prPrep(),
  pradd: b => prAdd(b.dataset.v),
  prdel: b => prDel(b.dataset.v),
  mvretry: () => mvPrep(),
  payretry: () => ipPrep(),
  actretry: () => actRun(),
  iblogin: () => ibLoginDlg(),
  ibsync: () => ibSync(false),
  iblogout: () => ibLogout(),
  ibdiag: () => ibDiagDlg(),
  pickone: b => { const k = KAT.find(x => x.n === +b.dataset.v); if (!k || !S.form) return; S.form.items.push(blankItem(k.n, k.name, S.form.cur)); closeDlg(); formForce = true; refresh(); toast(k.name + ' қосылды'); },
  oqib: b => { const p = ((IBP && IBP.rows) || []).find(x => String(x.id) === b.dataset.v), f = S.form; if (!p || !f) return; const it = blankItem(0, p.name, f.cur), pr = ibPrice(p, f.cur); it.ib = p.id; if (pr.v) it.price = fmtC(pr.v, f.cur); oqAdd(it); },
  oqkat: b => { const k = KAT.find(x => x.n === +b.dataset.v); if (k && S.form) oqAdd(blankItem(k.n, k.name, S.form.cur)); },
  oqfree: () => { const q = oqQuery(); if (q && S.form) { OQ.k = null; oqAdd(blankItem(0, q, S.form.cur)); } },
  oqreload: () => oqLoad(true),
  itmore: b => { const it = S.form && S.form.items[+b.dataset.v]; if (!it) return; it.open = !(it.open || it.w || it.h || it.side || it.note); if (!it.open) { it.w = ''; it.h = ''; it.side = ''; it.note = ''; } formForce = true; refresh(); },
  itadd: () => { if (!S.form) return; S.form.items.push(blankItem(0, '', S.form.cur)); formForce = true; refresh(); requestAnimationFrame(() => requestAnimationFrame(() => { const e = $('#fi-' + (S.form.items.length - 1) + '-name'); if (e) e.focus(); })); },
  itdel: b => { if (!S.form) return; S.form.items.splice(+b.dataset.v, 1); OQ.k = null; OQ.open = false; formForce = true; refresh(); },
  paste: () => openDlg(`<form method="dialog" class="dform">${dhead('Сайттан келген буйыртпа')}
    <p class="hint">Онлайн дүканнан Telegram'ға келген буйыртпа текстин толық көширип, усы жерге қойың. Клиент ҳәм есиклер өзи толтырылады.</p>
    <textarea id="pasteTxt" name="txt" rows="9" placeholder="Sálem! Neo Doors saytınan buyırtpa № …" aria-label="Буйыртпа тексти" autofocus></textarea>
    <div class="dbar"><button type="button" class="btn line" data-act="close">Бийкарлаў</button><button type="submit" class="btn red">Толтырыў</button></div></form>`,
  fd => { const f = parseShopText(fd.get('txt')); if (!f) { toast('Бул тексттен буйыртпа табылмады'); return; } closeDlg(); S.form = f; formForce = true; refresh(); toast('Толтырылды — тексерип, сақлаң'); }),
  export: () => exportData(),
  demo: async () => { const ok = await putMany(demoOrders().map(o => () => putOrder(o))); if (!String(S.settings.masters || '').trim()) await putSettings({ masters: 'Азамат, Берик' }); toast(ok ? 'Үлги буйыртпалар қосылды' : 'Үлгилер толық қосылмады'); },
  demodel: () => { const ids = [...S.orders.values()].filter(o => o.demo).map(o => o.id); confirmDlg('Үлгилерди өшириў', ids.length + ' үлги буйыртпа өшириледи. Өзиңиз қосқан буйыртпаларға тиймейди.', 'Өшириў', async () => { await putMany(ids.map(id => () => delOrder(id))); toast('Үлгилер өширилди'); }); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const fn = ACT[b.dataset.act]; if (!fn) return;
  if (b.tagName !== 'A') e.preventDefault();
  fn(b, e);
});
/* сумма қутысы: санлар топарланады; тийин ушын бир үтир ҳәм еки сан */
const fmtMoneyInput = t => { const m = String(t.value).replace(/\./g, ',').match(/^([^,]*)(,?)(.*)$/), d = digits(m[1]).replace(/^0+(?=\d)/, ''); const v = (d ? grp(d) : m[2] ? '0' : '') + (m[2] ? ',' + digits(m[3]).slice(0, 2) : ''); if (t.value !== v) t.value = v; };
document.addEventListener('input', e => {
  const t = e.target;
  if (t.classList.contains('mny')) fmtMoneyInput(t);
  if (t.id === 'd-sum' || t.id === 'd-rate') payHint();
  if (PRS && t.closest('#pr')) {
    if (t.id === 'pr-q') { PRS.q = t.value; const r = $('#pr-res', dlg); if (r) r.innerHTML = prRes(); return; }
    if (t.dataset.pq !== undefined || t.dataset.pp !== undefined) { prRead(); const m = $('#pr-sum', dlg); if (m) m.innerHTML = prSum(); return; }
  }
  if (IVS && t.closest('#iv')) {
    if (t.id === 'iv-q') { IVS.q = t.value; const r = $('#iv-res', dlg); if (r) r.innerHTML = ivRes(); return; }
    if (t.dataset.iq !== undefined || t.dataset.ip !== undefined) { ivTick(); return; }
  }
  if (TRS && t.closest('#tr')) {
    if (t.id === 'tr-q') { TRS.q = t.value; const r = $('#tr-res', dlg); if (r) r.innerHTML = trRes(); return; }
    if (t.dataset.tq !== undefined) { trRead(); const m = $('#tr-sum', dlg); if (m) m.innerHTML = trSum(); return; }
  }
  if (t.id === 'hq') {
    const q = norm(t.value).trim(), root = $('#hubs'); if (!root) return;
    root.querySelectorAll('a[data-s]').forEach(a => { a.hidden = !!q && !a.dataset.s.includes(q); });
    root.querySelectorAll('section.sec').forEach(x => { x.hidden = !x.querySelector('a[data-s]:not([hidden])'); });
    const more = root.querySelector('details'), none = $('#hq-none');
    if (more) { more.hidden = !more.querySelector('a[data-s]:not([hidden])'); if (q) more.open = true; }
    if (none) none.hidden = !!root.querySelector('a[data-s]:not([hidden])');
    return;
  }
  if ((t.id === 'cx-amt' || t.id === 'cx-rt') && CXS) { cxRead(); const m = $('#cx-sum', dlg); if (m) m.innerHTML = cxSum(); }
  if (t.id === 'ct-amt' && CTS) { CTS.amt = t.value; const m = $('#ct-sum', dlg); if (m) m.innerHTML = ctSum(); }
  if (t.id === 'mv-amt' && MVS) { MVS.amt = t.value; const m = $('#mv-sum', dlg); if (m) m.innerHTML = mvSum(); }
  if (t.id === 'pay-amt' && IPY) { IPY.amt = t.value; const m = $('#pay-sum', dlg); if (m) m.innerHTML = ipSum(); }
  if (t.id === 'oq') return void oqOpen(null);
  if (t.id === 'pq') { S.pq = t.value; const l = $('#pks'); if (l) l.innerHTML = pickList(); return; }
  if (t.id === 'shareTxt') { const a = $('#shareTg'); if (a) a.href = tgUrl(t.value, a.dataset.phone); return; }
  if (t.dataset.q) { S[t.dataset.q] = t.value; const l = $('#vlist'), R = route(); if (l && LIST[R.r]) l.innerHTML = LIST[R.r](R); return; }
  const f = S.form;
  if (f && t.dataset.f && t.closest('#oform')) {
    if (t.type === 'radio') return;
    if (t.dataset.i != null) { const it = f.items[+t.dataset.i]; if (it) { it[t.dataset.f] = t.value; if (t.dataset.f === 'name' && !it.ib && ibOn()) oqOpen(+t.dataset.i); } } else f[t.dataset.f] = t.value;
    updTotals();
  }
});
document.addEventListener('change', e => {
  const t = e.target, f = S.form;
  if (t.dataset && t.dataset.hide !== undefined) { const h = hidSet(); if (t.checked) h.delete(t.dataset.hide); else h.add(t.dataset.hide); return void hideSave(h); }
  if (t.id === 'f-wh' && f) { f.wh = t.value; f.whSet = true; stkPaint(); return void oqFill(); }
  if (t.id === 'oq-stock') { OQ.stock = t.checked; return void oqFill(); }
  if (t.id === 'd-pcur') return void payHint();
  if (t.dataset && t.dataset.kbox !== undefined) { const d = KR.get(kKey()); if (d) { IB.kbox = { ...(IB.kbox || {}), [d.kb]: { ...((IB.kbox || {})[d.kb] || {}), [t.dataset.kbox]: t.checked ? 1 : 0 } }; saveIb(); } mounted = ''; return void refresh(); }
  if (t.dataset && t.dataset.xdir !== undefined) { IB.xdir = { ...(IB.xdir || {}), [t.dataset.xdir]: t.checked ? 1 : 0 }; saveIb(); mounted = ''; return void refresh(); }
  if (t.id === 'spl-t' || t.id === 'spl-v') {
    const fil = t.dataset.f, L = splLists(fil) || {};
    if (t.id === 'spl-t') { const it = (L[t.value] || []).find(x => MY_SHOP.test(x.name)); IB.dsp = { ...(IB.dsp || {}), [fil]: { t: t.value, id: it ? it.id : '' } }; }
    else IB.dsp = { ...(IB.dsp || {}), [fil]: { t: t.dataset.t, id: t.value } };
    saveIb(); S.dq = ''; ibdErr = ''; mounted = ''; return void refresh();
  }
  if (PRS && t.closest('#pr')) {
    prRead();
    if (t.id === 'pr-cur') {
      const p = PRS; p.cur = t.value; p.load = true; prFill();
      return void prRate().catch(e => { if (PRS !== p) return; if (e.ib === 'auth') { PRS = null; closeDlg(); return ibFail(e); } p.err = ibMsg(e); }).then(() => { if (PRS === p) { p.load = false; prFill(); } });
    }
    const m = $('#pr-sum', dlg); if (m) m.innerHTML = prSum();
    return;
  }
  if (IVS && t.closest('#iv')) {
    ivRead();
    /* склад өзгерсе, қосылған товарлардың iBox қалдығы да жаңа склад бойынша алынады */
    if (t.id === 'iv-wh') { for (const l of IVS.lines) { const x = IVS.prods.find(y => String(y.id) === String(l.id)); l.plan = x ? ivHave(x) : null; } return ivFill(); }
    const m = $('#iv-sum', dlg); if (m) m.innerHTML = ivSum(); return;
  }
  if (TRS && t.closest('#tr')) {
    trRead();
    if (t.id === 'tr-from') { const r = $('#tr-res', dlg); if (r) r.innerHTML = trRes(); }
    const m = $('#tr-sum', dlg); if (m) m.innerHTML = trSum();
    return;
  }
  if (CXS && t.closest('#cx')) { cxRead(); const l = $('#cx-amtl', dlg); if (l) l.textContent = 'Қанша ' + (CXS.dir === 'UZS' ? 'сум' : 'доллар') + ' бересиз'; const m = $('#cx-sum', dlg); if (m) m.innerHTML = cxSum(); return; }
  if (CTS && t.closest('#ct')) { ctRead(); const m = $('#ct-sum', dlg); if (m) m.innerHTML = ctSum(); return; }
  if (MVS && t.closest('#mv')) {
    mvRead();
    if (t.id === 'mv-cur') {
      const p = MVS; p.cur = t.value; p.load = true; mvFill();
      return void mvRate().catch(e => { if (MVS !== p) return; if (e.ib === 'auth') { MVS = null; closeDlg(); return ibFail(e); } p.err = ibMsg(e); }).then(() => { if (MVS === p) { p.load = false; mvFill(); } });
    }
    const m = $('#mv-sum', dlg); if (m) m.innerHTML = mvSum();
    return;
  }
  if (IPY && t.closest('#pay')) {
    ipRead();
    if (t.id === 'pay-cur' || t.name === 'paycl') {
      const p = IPY;
      if (t.id === 'pay-cur') { p.cur = t.value; p.amt = p.d.bal[t.value] ? String(p.d.bal[t.value]) : ''; } else p.pick = t.value;
      p.load = true; ipFill();
      return void ipCur().catch(e => { if (IPY !== p) return; if (e.ib === 'auth') { IPY = null; closeDlg(); return ibFail(e); } p.err = ibMsg(e); }).then(() => { if (IPY === p) { p.load = false; ipFill(); } });
    }
    const m = $('#pay-sum', dlg); if (m) m.innerHTML = ipSum();
    return;
  }
  if (SND && t.closest('#snd')) {
    if (t.id === 'snd-fil') { const f = (IB.filials || []).find(x => String(x.id) === t.value); SND.fil = f ? f.id : IB.fil; return void sendPrep(); }
    if (t.id === 'snd-off') SND.off = t.value; else if (t.id === 'snd-wh') SND.wh = t.value; else if (t.id === 'snd-st') SND.st = +t.value; else if (t.name === 'sndcl') SND.pick = t.value;
    return void sendFill();
  }
  if (t.name === 'psrc') { S.psrc = t.value; pickFill(); if (S.psrc === 'ib' && !IBP && !S.pload) ibPickLoad(false); return; }
  if (t.id === 'impFile') { const file = t.files && t.files[0]; t.value = ''; if (file) importData(file); return; }
  if (!f || !t.closest('#oform')) return;
  if (t.type === 'radio' && (t.dataset.f === 'pay' || t.dataset.f === 'cur')) { f[t.dataset.f] = t.value; formForce = true; refresh(); return; }
  /* таныс клиент: аты таңланса, телефоны ҳәм мәнзили өзи толады */
  if (t.dataset.f === 'cname' && digits(f.cphone).length <= 3) {
    const c = [...derive().clients.values()].find(x => x.name && norm(x.name) === norm(t.value));
    if (c) { f.cphone = telFmt(c.phone) || f.cphone; if (!f.caddr.trim()) f.caddr = c.addr; formForce = true; refresh(); }
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const t = e.target;
  if (t.id === 'oform') return void saveForm();
  if (t.id === 'sform') {
    const fd = new FormData(t);
    return void putSettings({ name: String(fd.get('name') || '').trim() || DEF.name, phone: String(fd.get('phone') || '').trim(), address: String(fd.get('address') || '').trim(), masters: String(fd.get('masters') || '').trim(),
      nasPct: Math.min(100, Math.max(0, n0(fd.get('nasPct')))), nasMonths: Math.min(60, Math.max(1, Math.round(n0(fd.get('nasMonths'))) || 1)), startNo: Math.max(1, Math.round(n0(fd.get('startNo'))) || 1),
      cur: fd.get('cur') === 'USD' ? 'USD' : 'UZS', rate: Math.max(0, Math.round(n0(fd.get('rate')))), filials: String(fd.get('filials') || '').trim() }).then(ok => { if (ok) { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); toast('Сақланды'); refresh(); } });
  }
  if (t.closest('#dlg') && dlgSubmit) dlgSubmit(new FormData(t));
});
/* Enter формада қәте сақлап жибермесин: тек «Сақлаў» түймеси сақлайды */
/* «Товар» қатарын басқанда дизим дәрҳәл ашылады; сыртын басқанда ямаса Esc — жабылады */
document.addEventListener('focusin', e => {
  const t = e.target; if (!t.matches || !S.form) return;
  if (t.id === 'oq') return oqOpen(null);
  if (t.matches('#oform input[data-f="name"][data-i]')) { const it = S.form.items[+t.dataset.i]; if (it && !it.ib && ibOn()) oqOpen(+t.dataset.i); else oqClose(); }
});
document.addEventListener('pointerdown', () => { oqPtr = true; }, true);
document.addEventListener('pointercancel', () => { oqPtr = false; }, true);
document.addEventListener('click', e => {
  oqPtr = false; if (!OQ.open || !e.target.closest) return;
  if (e.target.closest('#otnew, .otname')) return oqScroll();
  if (!e.target.closest('#oq-res')) oqClose();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && OQ.open) { oqClose(); return; }
  const t = e.target; if (e.key !== 'Enter' || !t.matches || !t.matches('#oform input')) return;
  e.preventDefault();
  /* iBox-тағыдай тез толтырыў: излеўде Enter — биринши товар; «Саны»да Enter — келеси товарды жазыўға */
  if (t.id === 'oq' || (t.dataset.f === 'name' && OQ.open)) { const b = $('#oq-res .oqr'); if (b && oqQuery()) b.click(); return; }
  if (t.dataset.i != null && (t.dataset.f === 'qty' || t.dataset.f === 'price')) { const q = $('#oq'); if (q) { q.focus(); q.scrollIntoView({ block: 'center' }); } }
});
addEventListener('hashchange', () => { if (dlg.open) closeDlg(); refresh(); });
/* түн ортасынан кейин «бүгин» жаңаланады */
setInterval(() => { if (D && D.day !== today()) refresh(); }, 60e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden && D && D.day !== today()) refresh(); });

/* ================= иске түсириў ================= */
const useLocal = () => {
  S.mode = 'local'; local.load(); syncBadge();
  if (!local.works) note('Бул жерде мағлыўмат сақланбайды: бет жабылса жоғалады. «Сазлаў» бетинен резерв нусқа алып турың.');
  S.loaded = true; bump();
};
const startDb = d => {
  DB = d; S.mode = 'db'; syncBadge();
  const wait = new Set(['orders', 'settings']), fresh = new Set();
  const timer = setTimeout(() => {
    if (fresh.size < 2) note('Булт базасы менен байланыс әсте — көрсетилген мағлыўмат ески болыўы мүмкин.');
    if (!S.loaded) { S.loaded = true; bump(); }
  }, 10000);
  const got = (k, snap) => {
    wait.delete(k);
    if (snap && !snap.metadata.fromCache) fresh.add(k);
    if (fresh.size === 2) { clearTimeout(timer); if ($('#note').textContent.startsWith('Булт')) note(''); }
    if (!wait.size) S.loaded = true;
    bump();
  };
  const fail = k => e => {
    note(e && e.code === 'revoked' ? 'База менен байланыс үзилди. Бетти қайта ашың.' : 'Базадан мағлыўмат алынбады. Бетти қайта ашып көриң.');
    got(k, null);
  };
  d.collection('orders').onSnapshot(snap => { S.orders = new Map(snap.docs.map(x => [x.id, { ...x.data(), id: x.id }])); got('orders', snap); }, fail('orders'));
  d.doc('config/settings').onSnapshot(snap => { S.settings = { ...DEF, ...(snap.exists ? snap.data() : {}) }; got('settings', snap); }, fail('settings'));
};
const boot = data => {
  if (data && data.form && Array.isArray(data.form.items)) S.form = { ...blankForm(), ...data.form };
  if (data) ['q', 'fst', 'ffil', 'cq', 'who'].forEach(k => { if (typeof data[k] === 'string') S[k] = data[k]; });
  if (!IN_CLAUDE) { useLocal(); if (ibOn() && Date.now() - (IB.at || 0) > 12 * 3600e3) setTimeout(() => ibSync(true), 1500); return; }
  syncBadge(); render();
  window.claude.use('downloads').then(x => { DL = x; }, () => {});
  window.claude.use('user').then(u => (u && u.can ? u.can('data.write') : null)).then(w => { if (w === false) setRO(); }, () => {});
  window.claude.use('db').then(d => (d ? startDb(d) : useLocal()), useLocal);
};
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ form: S.form, q: S.q, fst: S.fst, ffil: S.ffil, cq: S.cq, who: S.who }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data ? hot.data : {});
}
