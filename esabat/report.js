/* Neo Doors — Есабат: iBox есабатларын таныў.
   Файлдың қатарлары (parse.js оқыйды) → есабат түри ҳәм мағлыўматлары:
   sales — сатыў (товар бойынша пайда), debts — қарызлар (алыс-берис),
   pnl — пайда ҳәм зиян, exp — расходлар, stock — склад қалдығы.
   Браузерде ҳәм Node-та (тест ушын) ислейди. */
(function (root, factory) {
  const P = root.SkladParse || (typeof require === 'function' ? require('./parse.js') : null);
  const api = factory(P);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Report = api;
})(typeof self !== 'undefined' ? self : this, function (P) {
  'use strict';

  const fail = code => Object.assign(new Error(code), { code });
  const normH = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/[ʻ’‘`ʼ]/g, "'").replace(/[\s\u00a0]+/g, ' ').trim();
  const str = v => (v == null ? '' : String(v)).replace(/\r/g, '').trim();
  const one = v => str(v).replace(/\s*\n\s*/g, ' ');
  const CUR_TOK = /(us\$|\$|usd|uzs|сум|сўм|so['ʻ’‘]?m|руб\.?|₽|€|eur)/gi;
  const DATE_ONLY = /^\s*\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|^\s*\d{4}-\d{2}-\d{2}/;
  const isNum = v => typeof v === 'number' || (typeof v === 'string' && !DATE_ONLY.test(v) &&
    P.parseNum(v.replace(CUR_TOK, '').replace(/^\((.*)\)$/, '-$1').replace(/[\s\u00a0\u202f]/g, '')) !== null);

  /* ---------- бағаналар сөзлиги (тәртиби әҳмийетли: анығырағы алдында) ---------- */
  const STORE = /магазин|склад|филиал|точк|ombor|омбор|do'?kon|дукан|дүкан|store|shop|branch|warehouse|filial/;
  const NAME = /товар|наимен|назван|номенклат|product|mahsulot|маҳсулот|махсулот|продукц|nomi|модел|атама/;
  const TAIL = [
    ['sku', /артикул|sku|article|^код|код\s+товар|^code|^kod/],
    ['barcode', /штрих|barcode|shtrix/],
    ['unit', /^ед(\.|\s|$)|ед\.?\s*изм|единиц|unit|o'lchov|ўлчов|бирлик/],
    ['cat', /категор|kategor|category|turkum|туркум/],
    ['group', /групп|group|guruh|гуруҳ|гурух|топар/],
    ['brand', /бренд|brend|brand|марка|производител/],
    ['store', STORE],
    ['name', NAME],
  ];
  const DICT = {
    sales: [
      ['ret', /возврат|qaytar|қайтар|return/],
      ['disc', /скидк|chegirma|чегирма|discount/],
      ['stockq', /остат|на\s*склад|qoldiq|қолдиқ|қалдық|in\s*stock/],
      ['pct', /%|марж|рентаб|margin/],
      ['profit', /прибыл|foyda|фойда|пайда|profit|валов|наценк/],
      ['ucost', /(себест|tannarx|таннарх|закуп|kirim|өзиндик)\S*.*(ед\b|ед\.|шт|средн|dona|birlik|бирлик)|(средн|за\s*ед|цен|narx|нарх).*(себест|закуп|tannarx|kirim)|(себест|закуп|kirim)\S*\s*(цен|narx)/],
      ['cost', /себест|tannarx|таннарх|закуп|kirim|өзиндик|cost/],
      ['price', /цен|narx|нарх|баҳа|баха|price/],
      ['rev', /сумм|summa|выручк|оборот|tushum|тушум|түсим|revenue/],
      ['qty', /кол-?во|количеств|продан|qty|quantity|soni|сони|miqdor|миқдор|саны|\bшт|dona/],
      ['rev', /продаж|savdo|sotuv|sales|итого/],
      ['date', /^дата|^sana|^сана|^date|^время/],
      ...TAIL,
    ],
    debts: [
      ['recv', /нам\s*должн|должен\s*нам|дебитор|^дебет|bizga|бизге|долг\s*клиент|клиент\S*\s*долг/],
      ['pay', /мы\s*должн|должны\s*мы|кредитор|^кредит|biz\s*qarz|биз\s*қарыз|долг\s*поставщ|наш\s*долг/],
      ['debt', /долг|задолж|qarz|қарыз|карз|баланс|сальдо|balance|debt|к\s*оплат|остаток/],
      ['date', /^дата|^sana|^сана|^date|последн|^срок|muddat|муддат/],
      ['paid', /оплач|оплат|to'?lov|төлен|тўлов|погаш/],
      ['total', /покуп|сумм|xarid|харид|отгруж|продаж|закуп/],
      ['type', /^тип|^вид|роль|^turi|^тури|^түри/],
      ['phone', /тел|phone|номер|raqam/],
      ['store', STORE],
      ['note', /коммент|примеч|izoh|изоҳ|ескерт/],
      ['party', /клиент|покупател|поставщ|контрагент|мижоз|mijoz|ta'?minot|yetkaz|етказ|харидор|xaridor|фио|ф\.и\.о|^имя|organiz|организ|партн|customer|supplier|kontragent|наимен|назван|^name|nomi|^кто/],
    ],
    exp: [
      ['date', /^дата|^sana|^сана|^date|время/],
      ['art', /стать|тип\s*расх|вид\s*расх|категор|назнач|xarajat\s*tur|turi|тури|түри|наимен|назван|^name|^nomi/],
      ['amt', /сумм|summa|amount|итого|^расход|^xarajat|qiymat/],
      ['store', STORE],
      ['note', /коммент|примеч|izoh|изоҳ|описан|ескерт|основан/],
      ['cash', /касс|kassa|способ|оплат|сч[её]т/],
      ['who', /сотрудн|кассир|пользоват|xodim|ходим|автор/],
    ],
  };
  const HINT = {
    pnl: /прибыл\S*\s*и\s*убыт|убытк|опиу|p\s*&\s*l|доход\S*\s*и\s*расход|foyda\s*va\s*zarar|финанс\S*\s*результ|пайда.{0,3}зиян|profit\s*(and|&)\s*loss/,
    debts: /долг|задолж|взаиморасч|qarz|қарыз|дебитор|кредитор|контрагент|сверк|nasiya|насия/,
    exp: /расход|затрат|xarajat|харажат|expense/,
    sales: /продаж|продан|выручк|прибыл|sotuv|savdo|сатыў|сатыл|sales/,
    stock: /остат|qoldiq|қалдық|stock|инвентар/,
  };
  const SIDE_S = /поставщ|кредитор|ta'?minot|yetkaz|етказ|supplier/;
  const SIDE_C = /клиент|покупат|дебитор|mijoz|мижоз|харидор|xaridor|nasiya|насия|customer/;

  function fieldOf(dict, h, taken) {
    for (const [f, re] of dict) if (!(taken && f in taken) && re.test(h)) return f;
    return null;
  }
  function mapHeader(dict, row) {
    const map = {}, cols = {};
    (row || []).forEach((c, i) => {
      if (typeof c !== 'string') return;
      const h = normH(c);
      if (!h || h.length > 70) return;
      const f = fieldOf(dict, h, map);
      if (f) { map[f] = i; cols[f] = one(c); }
    });
    return { map, cols };
  }

  /* ---------- баслықтан жоқарыдағы қатарлар: атама, дәўир, магазин ---------- */
  const DATE_RE = /(\d{1,2})[./-](\d{1,2})[./-](\d{4})|(\d{4})-(\d{2})-(\d{2})/g;
  const dateOf = m => (m[4] ? `${m[6]}.${m[5]}.${m[4]}` : `${m[1].padStart(2, '0')}.${m[2].padStart(2, '0')}.${m[3]}`);
  const STORE_LINE = /(?:^|\s)(магазин|склад|филиал|точка(?:\s+продаж)?|do'?kon|ombor|омбор|дүкан|store|shop|branch)\s*[:：]\s*(.*)$/i;
  const NOT_STORE = /^(все|всё|все магазины|все склады|barcha|барча|ҳәммеси|all|не выбран|не указан|-|—)?$/i;

  function preInfo(rows, upto, name) {
    const texts = [];
    let store = '';
    for (let r = 0; r < Math.min(upto, rows.length); r++) {
      const row = rows[r] || [];
      for (let c = 0; c < row.length; c++) {
        const v = row[c];
        if (typeof v !== 'string' || !v.trim()) continue;
        texts.push(v);
        if (!store) {
          const m = one(v).match(STORE_LINE);
          if (m) {
            let val = m[2].trim();
            if (!val) for (let k = c + 1; k < row.length && !val; k++) val = str(row[k]);
            val = one(val).replace(/[;,.]+$/, '');
            if (val && !NOT_STORE.test(val) && !DATE_RE.test(val)) store = val;
            DATE_RE.lastIndex = 0;
          }
        }
      }
    }
    const all = texts.join(' \n ') + ' \n ' + (name || '');
    const dates = [];
    DATE_RE.lastIndex = 0;
    let m;
    while ((m = DATE_RE.exec(all)) && dates.length < 4) dates.push(dateOf(m));
    const period = dates.length >= 2 ? { from: dates[0], to: dates[1] } : dates.length ? { to: dates[0] } : null;
    return { title: normH(texts.slice(0, 8).join(' ')), store, period };
  }

  /* ---------- есабат түрин анықлаў ---------- */
  const PNL_KEYS = [
    ['net', /чист\S*\s*(прибыл|доход|убыт)|итог\S*\s*прибыл|прибыль\s*\(?убыт|убыток|^net|sof\s*foyda|соф\s*фойда|финанс\S*\s*результ|таза\s*пайда/],
    ['gross', /валов|маржинал|gross|yalpi|ялпи|жалпы\s*пайда/],
    ['cogs', /себест|tannarx|таннарх|cost\s*of|өзиндик/],
    ['rev', /^выручк|^доход\S*\s*от\s*продаж|^продаж|^tushum|^тушум|^savdo|^түсим|^revenue|^оборот|^доходы$/],
    ['exp', /^расход|^затрат|^xarajat|^харажат|операц\S*\s*расход|^expenses|^издерж/],
  ];
  const pnlKey = label => { const h = normH(label); for (const [k, re] of PNL_KEYS) if (re.test(h)) return k; return null; };
  const firstText = row => { for (const c of row || []) if (typeof c === 'string' && c.trim() && !isNum(c)) return c; return ''; };

  function detect(rows, name) {
    const fn = normH(name || '');
    const cands = [];
    const scan = Math.min(rows.length, 40);
    for (const kind of ['sales', 'debts', 'exp']) {
      for (let r = 0; r < scan; r++) {
        const { map } = mapHeader(DICT[kind], rows[r]);
        const has = f => f in map;
        let ok, score = Object.keys(map).length;
        if (kind === 'sales') {
          ok = (has('name') || has('sku')) && (has('rev') || has('profit') || has('price'));
          score += (has('profit') ? 2 : 0) + (has('qty') ? 1 : 0) - (has('stockq') && !has('profit') && !has('qty') ? 5 : 0);
        } else if (kind === 'debts') {
          ok = has('party') && (has('debt') || has('recv') || has('pay'));
          score -= (has('qty') || has('sku') ? 3 : 0);
        } else {
          ok = has('amt') && (has('art') || has('note'));
        }
        if (!ok) continue;
        const pre = preInfo(rows, r, name);
        const hay = pre.title + ' ' + fn + ' ' + normH((rows[r] || []).filter(c => typeof c === 'string').join(' '));
        if (HINT[kind].test(pre.title + ' ' + fn)) score += 3;
        if (kind === 'exp' && !HINT.exp.test(hay)) continue;
        if (kind === 'sales' && HINT.pnl.test(pre.title + ' ' + fn)) score -= 4;
        cands.push({ kind, head: r, score, pre });
      }
    }
    // склад қалдығы: «На складе / Остаток» бағанасы
    for (let r = 0; r < scan; r++) {
      const { map } = mapHeader(DICT.sales, rows[r]);
      if (!('stockq' in map) || !('name' in map || 'sku' in map)) continue;
      const pre = preInfo(rows, r, name);
      let score = Object.keys(map).length + 2 - ('profit' in map ? 3 : 0) - ('qty' in map ? 2 : 0);
      if (HINT.stock.test(pre.title + ' ' + fn)) score += 3;
      cands.push({ kind: 'stock', head: r, score, pre });
    }
    // пайда ҳәм зиян: атамасы ямаса қатарлары (Выручка, Себестоимость, Чистая прибыль…)
    const keys = new Set();
    for (let r = 0; r < Math.min(rows.length, 120); r++) {
      const row = rows[r] || [];
      const lab = firstText(row);
      if (lab && row.some(isNum)) { const k = pnlKey(lab); if (k) keys.add(k); }
    }
    const pre0 = preInfo(rows, 8, name);
    const pnlHint = HINT.pnl.test(pre0.title + ' ' + fn);
    if (pnlHint || keys.size >= 3) cands.push({ kind: 'pnl', head: -1, score: (pnlHint ? 9 : 5) + keys.size, pre: pre0 });

    cands.sort((a, b) => b.score - a.score || a.head - b.head);
    // бир түрдиң бир неше баслық қатары болса — ең жоқары баллысы (тең болса жоқарыдағысы)
    return cands[0] || null;
  }

  /* ---------- жәрдемшилер ---------- */
  const TOTAL_RE = /^(итого|итог|всего|жами|jami|жәми|барлығы|барлыгы|total|сумма итог)(\s|:|$)/;
  const money = (v, hint) => P.parseMoney(v, hint);
  const headCur = h => (/usd|\$|доллар/.test(h) ? 'USD' : /uzs|сум(?![а-яё])|сўм|so'?m(?![a-z])/.test(h) ? 'UZS' : '');
  const empty = m => !m || !Object.keys(m).length;
  const mul = (m, k) => { const o = {}; for (const c in m) o[c] = m[c] * k; return o; };
  const sub = (a, b) => { const o = Object.assign({}, a); for (const c in b) o[c] = (o[c] || 0) - b[c]; return o; };
  const absMax = m => Math.max(0, ...Object.values(m || {}).map(Math.abs));

  function rowsAfter(rows, head) {
    const out = [];
    for (let r = head + 1; r < rows.length; r++) if (rows[r] && rows[r].some(c => c !== '' && c != null)) out.push(rows[r]);
    return out;
  }

  /* ---------- сатыў ---------- */
  function readSales(rows, head) {
    const { map, cols } = mapHeader(DICT.sales, rows[head]);
    const hcur = {};
    for (const f in map) hcur[f] = headCur(normH(rows[head][map[f]]));
    const get = (row, f) => (map[f] === undefined ? '' : row[map[f]]);
    const body = rowsAfter(rows, head);
    // «Маржа» сумма болса (% емес) — пайда орнына
    let pctIsProfit = false;
    if (!('profit' in map) && 'pct' in map && !/%/.test(cols.pct)) {
      pctIsProfit = body.some(row => absMax(money(get(row, 'pct'))) > 100);
    }
    const lines = [];
    for (const row of body) {
      let name = one(get(row, 'name'));
      let sku = one(get(row, 'sku'));
      if (!name && !sku) continue;
      if (TOTAL_RE.test(normH(name || sku))) continue;
      name = name.replace(/\s*артикул\s*[:：]\s*(\S+)/i, (m, v) => { if (!sku) sku = v; return ''; }).trim() || sku;
      const q = P.parseQty(get(row, 'qty'));
      const L = { name, sku, qty: q.n || 0, unit: one(get(row, 'unit')) || q.unit };
      const m = f => money(get(row, f), hcur[f]);
      let rev = m('rev'), cost = m('cost'), profit = pctIsProfit ? m('pct') : m('profit');
      const price = m('price'), ucost = m('ucost');
      if (empty(rev) && !empty(price) && L.qty) rev = mul(price, L.qty);
      if (empty(cost) && !empty(ucost) && L.qty) cost = mul(ucost, L.qty);
      if (empty(profit) && !empty(rev) && !empty(cost)) profit = sub(rev, cost);
      if (empty(cost) && !empty(rev) && !empty(profit)) cost = sub(rev, profit);
      if (empty(rev) && !empty(cost) && !empty(profit)) rev = sub(cost, mul(profit, -1));
      if (empty(rev) && empty(profit) && !q.n) continue; // бөлим баслықлары
      L.rev = rev; L.cost = cost; L.profit = profit;
      const disc = m('disc');
      if (!empty(disc)) L.disc = disc;
      const bc = one(get(row, 'barcode'));
      if (bc) L.barcode = bc;
      for (const f of ['cat', 'group', 'brand', 'store']) { const v = one(get(row, f)); if (v) L[f] = v; }
      const d = one(get(row, 'date'));
      if (d) L.date = d;
      lines.push(L);
    }
    if (!lines.length) throw fail('empty');
    return { cols, lines, has: { cost: lines.some(l => !empty(l.cost)), profit: lines.some(l => !empty(l.profit)) } };
  }

  /* ---------- қарызлар (алыс-берис) ---------- */
  function readDebts(rows, head, pre, name, opt) {
    const { map, cols } = mapHeader(DICT.debts, rows[head]);
    const hcur = {};
    for (const f in map) hcur[f] = headCur(normH(rows[head][map[f]]));
    const get = (row, f) => (map[f] === undefined ? '' : row[map[f]]);
    const body = rowsAfter(rows, head);
    const hay = pre.title + ' ' + normH(name) + ' ' + normH(cols.party || '');
    const autoSide = SIDE_S.test(hay) && !SIDE_C.test(hay) ? 's' : 'c';
    // белги: «Долг» — оң сан қарыз; «Баланс / Сальдо» — көбиси минус болса, минус қарыз
    let autoSign = 1;
    if ('debt' in map && !/долг|задолж|qarz|қарыз|карз|к\s*оплат/.test(normH(cols.debt))) {
      let neg = 0, pos = 0;
      for (const row of body) for (const v of Object.values(money(get(row, 'debt')))) { if (v < 0) neg++; else if (v > 0) pos++; }
      if (neg > pos) autoSign = -1;
    }
    const sign = opt && opt.sign ? opt.sign : autoSign;
    const fileSide = opt && opt.side ? opt.side : autoSide;
    const parties = [];
    for (const row of body) {
      const party = one(get(row, 'party'));
      if (!party || TOTAL_RE.test(normH(party))) continue;
      const tv = normH(get(row, 'type'));
      const side = SIDE_S.test(tv) ? 's' : SIDE_C.test(tv) ? 'c' : fileSide;
      const D = { party, side, debt: {}, adv: {} };
      const put = (m, s) => { for (const c in m) { const v = m[c] * s; if (v > 0) D.debt[c] = (D.debt[c] || 0) + v; else if (v < 0) D.adv[c] = (D.adv[c] || 0) - v; } };
      if ('recv' in map || 'pay' in map) {
        // бөлек бағаналар: «Нам должны» ҳәм «Мы должны»
        const rv = money(get(row, 'recv'), hcur.recv), pv = money(get(row, 'pay'), hcur.pay);
        const net = sub(rv, pv);
        if (absMax(rv) && !absMax(pv)) D.side = 'c';
        else if (absMax(pv) && !absMax(rv)) D.side = 's';
        put(D.side === 's' ? mul(net, -1) : net, 1);
      } else put(money(get(row, 'debt'), hcur.debt), sign);
      const ph = one(get(row, 'phone'));
      if (ph) D.phone = ph;
      for (const f of ['store', 'date', 'note']) { const v = one(get(row, f)); if (v) D[f] = v; }
      const paid = money(get(row, 'paid'), hcur.paid), total = money(get(row, 'total'), hcur.total);
      if (!empty(paid)) D.paid = paid;
      if (!empty(total)) D.total = total;
      parties.push(D);
    }
    if (!parties.length) throw fail('empty');
    return { cols, parties, sign, autoSign, side: fileSide, autoSide, signed: !('recv' in map || 'pay' in map) };
  }

  /* ---------- расходлар ---------- */
  function readExp(rows, head) {
    const { map, cols } = mapHeader(DICT.exp, rows[head]);
    const hc = 'amt' in map ? headCur(normH(rows[head][map.amt])) : '';
    const get = (row, f) => (map[f] === undefined ? '' : row[map[f]]);
    const list = [];
    for (const row of rowsAfter(rows, head)) {
      const art = one(get(row, 'art')) || one(get(row, 'note'));
      if (TOTAL_RE.test(normH(art || firstText(row)))) continue;
      const amt = money(get(row, 'amt'), hc);
      if (empty(amt)) continue;
      // расход — оң сан болып сақланады
      for (const c in amt) amt[c] = Math.abs(amt[c]);
      const E = { art: art || '—', amt };
      for (const f of ['date', 'store', 'note']) { const v = one(get(row, f)); if (v && !(f === 'note' && v === art)) E[f] = v; }
      list.push(E);
    }
    if (!list.length) throw fail('empty');
    return { cols, list };
  }

  /* ---------- пайда ҳәм зиян ---------- */
  function readPnl(rows) {
    // атама бағанасы — текст ең көп болған бағана (әдетте биринши)
    const W = Math.max(0, ...rows.map(r => (r ? r.length : 0)));
    const txt = new Array(W).fill(0), num = new Array(W).fill(0);
    for (const row of rows) (row || []).forEach((c, i) => {
      if (c === '' || c == null) return;
      if (isNum(c)) num[i]++; else if (typeof c === 'string' && pnlKey(c)) txt[i] += 3; else if (typeof c === 'string') txt[i]++;
    });
    let lc = 0;
    for (let i = 1; i < W; i++) if (txt[i] > txt[lc]) lc = i;
    const dataRows = rows.filter(r => r && firstTextAt(r, lc) && r.some((c, i) => i !== lc && isNum(c)));
    if (!dataRows.length) throw fail('empty');
    const vc = [];
    for (let i = 0; i < W; i++) if (i !== lc && num[i] >= Math.max(1, dataRows.length * 0.3)) vc.push(i);
    if (!vc.length) throw fail('empty');
    // бағана атлары: биринши сан қатарынан жоқарыдағы ең жақын текстли қатар
    const first = rows.indexOf(dataRows[0]);
    let labels = vc.map(() => '');
    for (let r = first - 1; r >= 0; r--) {
      const row = rows[r] || [];
      const ls = vc.map(i => (typeof row[i] === 'string' && !isNum(row[i]) ? one(row[i]) : ''));
      if (ls.some(Boolean)) { labels = ls; break; }
    }
    const total = labels.findIndex(l => TOTAL_RE.test(normH(l)) || /итог|всего|total|jami|жами|барлығы/.test(normH(l)));
    const lines = [];
    let inExp = false;
    for (let r = first; r < rows.length; r++) {
      const row = rows[r] || [];
      const raw = row[lc];
      const label = one(raw);
      if (!label) continue;
      const vals = vc.map(i => {
        let c = row[i];
        if (!isNum(c)) return null;
        if (typeof c === 'string' && /^\s*\(.*\)\s*$/.test(c)) c = '-' + c.replace(/[()]/g, '');
        const m = money(c);
        return empty(m) ? null : m;
      });
      const key = pnlKey(label);
      const indent = typeof raw === 'string' && /^\s{2,}|^[-–•·]\s/.test(raw);
      if (key) inExp = key === 'exp';
      lines.push({ label: label.replace(/^[-–•·]\s*/, ''), vals, key, sub: !key && (indent || inExp), head: vals.every(v => !v) });
    }
    return { cols: labels.map((l, i) => l || (vc.length > 1 ? '#' + (i + 1) : '')), total, lines };
  }
  function firstTextAt(row, i) { const c = row[i]; return typeof c === 'string' && c.trim() && !isNum(c); }

  /* ---------- склад ---------- */
  function readStock(rows) {
    const r = P.toItems(rows);
    return { cols: r.cols, items: r.items };
  }

  /* ---------- бас функция ---------- */
  const KINDS = ['sales', 'debts', 'pnl', 'exp', 'stock'];
  function analyze(rows, name, opt) {
    opt = opt || {};
    rows = (rows || []).map(r => r || []);
    let d = detect(rows, name);
    if (opt.kind && (!d || d.kind !== opt.kind)) {
      // қолдан таңланған түр: сол түрдиң баслығын излеймиз
      const forced = detectKind(rows, name, opt.kind);
      if (forced) d = forced;
    }
    if (!d) throw fail(rows.some(r => r.length) ? 'unknown' : 'empty');
    const pre = d.head >= 0 ? d.pre : preInfo(rows, Math.min(rows.length, 8), name);
    const out = { kind: d.kind, head: d.head, period: pre.period, store: pre.store };
    if (d.kind === 'sales') Object.assign(out, readSales(rows, d.head));
    else if (d.kind === 'debts') Object.assign(out, readDebts(rows, d.head, pre, name, opt));
    else if (d.kind === 'exp') Object.assign(out, readExp(rows, d.head));
    else if (d.kind === 'stock') Object.assign(out, readStock(rows));
    else Object.assign(out, readPnl(rows));
    const rowStores = (out.lines || out.parties || out.list || out.items || []).some(x => x.store);
    out.rowStores = rowStores;
    return out;
  }
  function detectKind(rows, name, kind) {
    if (kind === 'pnl') return { kind, head: -1, score: 0, pre: preInfo(rows, 8, name) };
    const dict = DICT[kind === 'stock' ? 'sales' : kind];
    let best = null;
    for (let r = 0; r < Math.min(rows.length, 40); r++) {
      const { map } = mapHeader(dict, rows[r]);
      const n = Object.keys(map).length;
      if (n >= 2 && (!best || n > best.n)) best = { kind, head: r, n, score: n, pre: preInfo(rows, r, name) };
    }
    return best;
  }

  return { analyze, detect, KINDS, normH, pnlKey };
});
