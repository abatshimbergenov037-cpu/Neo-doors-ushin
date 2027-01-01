/* Neo Doors — Склад: iBox «Анализ остатков» есабатын оқыў.
   Файл (xlsx / csv / html-кесте) ямаса көширилген кесте → қатарлар → товарлар дизими.
   Браузерде ҳәм Node-та (тест ушын) ислейди; сыртқы китапханасыз. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SkladParse = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const fail = code => Object.assign(new Error(code), { code });

  /* ---------- zip (xlsx — бул zip архив) ---------- */
  function unzip(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw fail('format');
    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const files = new Map();
    const td = new TextDecoder();
    for (let k = 0; k < count; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw fail('format');
      const method = dv.getUint16(p + 10, true);
      const csize = dv.getUint32(p + 20, true);
      const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
      const off = dv.getUint32(p + 42, true);
      const name = td.decode(u8.subarray(p + 46, p + 46 + nl)).replace(/\\/g, '/').replace(/^\//, '');
      const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
      files.set(name.toLowerCase(), { method, data: u8.subarray(start, start + csize) });
      p += 46 + nl + el + cl;
    }
    return files;
  }

  async function inflate(entry) {
    if (entry.method === 0) return entry.data;
    if (entry.method !== 8) throw fail('format');
    if (typeof DecompressionStream === 'undefined') throw fail('old-browser');
    const s = new Blob([entry.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }

  /* ---------- xlsx ---------- */
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  const decodeXml = s => s
    .replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => e[0] === '#'
      ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1))
      : (ENT[e] !== undefined ? ENT[e] : m))
    .replace(/_x([0-9a-f]{4})_/gi, (m, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\r\n?/g, '\n');
  const attr = (s, name) => {
    const m = s.match(new RegExp('(?:^|\\s)' + name + '="([^"]*)"'));
    return m ? m[1] : null;
  };
  // <si> / <is>: бир ямаса бир неше <t> бөлеги (rich text)
  const richText = xml => {
    let out = '';
    const clean = xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '');
    for (const m of clean.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) out += m[1];
    return decodeXml(out);
  };
  const colIndex = ref => {
    let n = 0;
    for (const ch of ref.replace(/\d+$/, '').toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64;
    return n - 1;
  };

  async function readXlsx(u8) {
    const zip = unzip(u8);
    const text = async name => {
      const e = zip.get(name.toLowerCase());
      return e ? new TextDecoder().decode(await inflate(e)) : null;
    };
    const strings = [];
    const sst = await text('xl/sharedStrings.xml');
    if (sst) for (const m of sst.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>|<si\s*\/>/g)) strings.push(m[1] ? richText(m[1]) : '');

    // биринши бет (sheet): workbook.xml → rels → жол
    let path = null;
    const wb = await text('xl/workbook.xml'), rels = await text('xl/_rels/workbook.xml.rels');
    const sheetTag = wb && wb.match(/<sheet\b[^>]*>/);
    const rid = sheetTag && (sheetTag[0].match(/\s\w+:id="([^"]+)"/) || [])[1];
    if (rid && rels) {
      for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) {
        if (attr(m[0], 'Id') === rid) {
          const target = attr(m[0], 'Target') || '';
          path = target.startsWith('/') ? target.slice(1) : 'xl/' + target.replace(/^\.\//, '');
        }
      }
    }
    if (!path || !zip.has(path.toLowerCase())) {
      path = [...zip.keys()].filter(n => /^xl\/worksheets\/[^/]+\.xml$/.test(n)).sort()[0];
    }
    if (!path) throw fail('format');
    return sheetRows(await text(path), strings);
  }

  function sheetRows(xml, strings) {
    const rows = [];
    let rAuto = 0;
    for (const rm of xml.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      const r = attr(rm[1], 'r');
      const ri = r ? +r - 1 : rAuto;
      rAuto = ri + 1;
      const row = [];
      let cAuto = 0;
      if (rm[2]) for (const cm of rm[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const ref = attr(cm[1], 'r');
        const ci = ref ? colIndex(ref) : cAuto;
        cAuto = ci + 1;
        const t = attr(cm[1], 't');
        const inner = cm[2] || '';
        let v = null;
        if (t === 'inlineStr') v = richText(inner);
        else {
          const vm = inner.match(/<v>([\s\S]*?)<\/v>/);
          if (vm) {
            const raw = decodeXml(vm[1]);
            if (t === 's') v = strings[+raw] !== undefined ? strings[+raw] : '';
            else if (t === 'str' || t === 'e') v = raw;
            else if (t === 'b') v = raw === '1';
            else v = raw.trim() === '' ? null : Number(raw);
          }
        }
        if (v !== null && v !== '') row[ci] = v;
      }
      rows[ri] = row;
    }
    return Array.from(rows, r => (r ? Array.from(r, c => (c === undefined ? '' : c)) : []));
  }

  /* ---------- csv / tsv ---------- */
  function decodeText(u8) {
    if (u8[0] === 0xff && u8[1] === 0xfe) return new TextDecoder('utf-16le').decode(u8.subarray(2));
    if (u8[0] === 0xfe && u8[1] === 0xff) return new TextDecoder('utf-16be').decode(u8.subarray(2));
    try { return new TextDecoder('utf-8', { fatal: true }).decode(u8).replace(/^\uFEFF/, ''); }
    catch (e) { return new TextDecoder('windows-1251').decode(u8); }
  }

  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, '');
    const head = text.split(/\r?\n/, 5).join('\n').replace(/"[^"]*"/g, '');
    const count = ch => head.split(ch).length - 1;
    const d = ['\t', ';', ','].reduce((a, b) => (count(b) > count(a) ? b : a));
    const rows = [];
    let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += ch;
      } else if (ch === '"' && cell === '') q = true;
      else if (ch === d) { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  /* ---------- html кесте (көширилген ямаса .xls атлы html) ---------- */
  function cellText(el) {
    let s = '';
    const walk = node => {
      for (const c of node.childNodes) {
        if (c.nodeType === 3) s += c.nodeValue;
        else if (c.nodeType === 1) {
          const tag = c.tagName.toUpperCase();
          if (tag === 'BR') { s += '\n'; continue; }
          if (/^(SCRIPT|STYLE|SVG|BUTTON|IMG|TEMPLATE)$/.test(tag)) continue;
          const block = /^(DIV|P|LI|UL|OL|H\d|SECTION|ARTICLE|TABLE|TR)$/.test(tag);
          if (block && s && !s.endsWith('\n')) s += '\n';
          walk(c);
          if (block && s && !s.endsWith('\n')) s += '\n';
        }
      }
    };
    walk(el);
    return s.replace(/[ \t\u00a0\u202f]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n+/g, '\n').trim();
  }

  function htmlRows(html) {
    if (typeof DOMParser === 'undefined') throw fail('format');
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const tables = [...doc.querySelectorAll('table')];
    if (!tables.length) return null;
    // ең көп қатарлы кесте; бир неше кесте болса (баслық бөлек, денеси бөлек) — бәрин бирге
    const rows = [];
    for (const tb of tables) {
      for (const tr of tb.querySelectorAll('tr')) {
        if (tr.closest('table') !== tb) continue;
        const row = [];
        for (const td of tr.children) {
          if (!/^(TD|TH)$/i.test(td.tagName)) continue;
          row.push(cellText(td));
          const span = Math.min(+td.getAttribute('colspan') || 1, 50);
          for (let k = 1; k < span; k++) row.push('');
        }
        if (row.some(c => c !== '')) rows.push(row);
      }
    }
    return rows;
  }

  /* ---------- файлды таныў ---------- */
  async function readFile(name, u8) {
    if (u8[0] === 0x50 && u8[1] === 0x4b) return readXlsx(u8);
    if (u8[0] === 0xd0 && u8[1] === 0xcf && u8[2] === 0x11 && u8[3] === 0xe0) throw fail('xls');
    const utf16 = (u8[0] === 0xff && u8[1] === 0xfe) || (u8[0] === 0xfe && u8[1] === 0xff);
    if (!utf16 && u8.subarray(0, 4096).includes(0)) throw fail('format'); // сүўрет ямаса басқа бинар файл
    const text = decodeText(u8);
    if (/<table[\s>]/i.test(text.slice(0, 200000))) {
      const rows = htmlRows(text);
      if (rows && rows.length) return rows;
    }
    if (/\.(xlsx|xlsm|ods)$/i.test(name)) throw fail('format');
    return parseCSV(text);
  }

  function readPaste(html, text) {
    if (html && /<t[dh][\s>]/i.test(html)) {
      const rows = htmlRows(html);
      if (rows && rows.length) return rows;
    }
    return parseCSV(text || '');
  }

  /* ---------- бағаналарды таныў ---------- */
  // тәртиби әҳмийетли: анығырақ белгилер алдында турады
  const FIELDS = [
    ['cost', /сумм\S*\s+себест|себест\S*\s+сумм|итого\s+себест|total\s*cost|cost\s*(sum|total)|таннарх\S*\s+сумм|жами\s+таннарх|tannarx\S*\s+summ|(jami|umumiy)\s+tannarx/],
    ['avg', /себест|таннарх|tannarx|өзиндик|cost/],
    ['revenue', /выручк|revenue|тушум|түсим|tushum/],
    ['price', /цен|price|нарх|narx|баҳа|баха/],
    ['qty', /на\s*склад|остат|кол-?во|количеств|qty|quantity|in\s*stock|qoldiq|қолдиқ|миқдор|miqdor|omborda|омборда|саны/],
    ['barcode', /штрих|barcode|shtrix/],
    ['sku', /артикул|sku|article|^код|код\s+товар|^code|^kod/],
    ['unit', /^ед(\.|\s|$)|ед\.?\s*изм|единиц|unit|ўлчов|o.lchov|бирлик/],
    ['cat', /категор|kategor|category|turkum|туркум/],
    ['group', /групп|group|guruh|гуруҳ|гурух|топар/],
    ['brand', /бренд|brend|brand|марка|производител|ishlab/],
    ['store', /склад|warehouse|ombor|омбор|магазин|филиал|filial/],
    ['name', /товар|наимен|назван|номенклат|product|name|mahsulot|маҳсулот|махсулот|продукц|nomi/],
  ];
  const MONEY = ['cost', 'avg', 'revenue', 'price'];
  const normH = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/[\s\u00a0]+/g, ' ').trim();
  function fieldOf(h, taken) {
    for (const [f, re] of FIELDS) if (!(taken && f in taken) && re.test(h)) return f;
    return null;
  }

  /* ---------- санлар ҳәм пул ---------- */
  function parseNum(s) {
    s = String(s).replace(/[\s\u00a0\u202f']/g, '').replace(/[−–]/g, '-');
    if (!/^-?[\d.,]+$/.test(s) || !/\d/.test(s)) return null;
    const dot = s.lastIndexOf('.'), com = s.lastIndexOf(',');
    if (dot >= 0 && com >= 0) s = dot > com ? s.replace(/,/g, '') : s.replace(/\./g, '').replace(',', '.');
    else if (com >= 0) s = /^-?\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(/,/g, '.');
    else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '');
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  const CUR = '(US\\$|\\$|USD|UZS|сум|сўм|so[\'ʻ’‘]?m|RUB|руб\\.?|₽|EUR|€)';
  const NUM = '(-?\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+(?:[.,]\\d+)?|-?\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|-?\\d+(?:[.,]\\d+)?)';
  const MONEY_RE = new RegExp(CUR + '?\\s*' + NUM + '\\s*' + CUR + '?', 'gi');
  function curCode(s) {
    if (!s) return '';
    s = s.toLowerCase();
    if (s.includes('$') || s === 'usd') return 'USD';
    if (s === 'uzs' || s.startsWith('су') || s.startsWith('сў') || s.startsWith('so')) return 'UZS';
    if (s === 'rub' || s.startsWith('руб') || s === '₽') return 'RUB';
    if (s === 'eur' || s === '€') return 'EUR';
    return '';
  }
  const headCur = h => (/usd|\$|доллар/.test(h) ? 'USD' : /uzs|сум|сўм|so.?m/.test(h) ? 'UZS' : '');

  function parseMoney(v, hint) {
    const out = {};
    const add = (cur, n) => { out[cur] = (out[cur] || 0) + n; };
    if (typeof v === 'number') { if (Number.isFinite(v)) add(hint || '', v); return out; }
    if (v == null || v === '') return out;
    for (const line of String(v).split(/\n/)) {
      MONEY_RE.lastIndex = 0;
      let m;
      while ((m = MONEY_RE.exec(line))) {
        const n = parseNum(m[2]);
        if (n === null) continue;
        add(curCode(m[1] || m[3]) || hint || '', n);
      }
    }
    return out;
  }

  function parseQty(v) {
    if (typeof v === 'number') return { n: v, unit: '' };
    const s = String(v == null ? '' : v).trim();
    const m = s.match(/^(-?\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d+)?|-?\d+(?:[.,]\d+)?)\s*(.*)$/);
    if (!m) return { n: null, unit: '' };
    return { n: parseNum(m[1]), unit: m[2].split('\n')[0].trim().slice(0, 12) };
  }

  /* ---------- излеў ушын бир түрге келтириў ---------- */
  // латын ҳәриплери кириллге уқсас болса (M / М, C / С ...) — бирдей деп есаплаймыз
  const LOOK = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', i: 'і', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у', 'ё': 'е' };
  const fold = s => String(s == null ? '' : s).toLowerCase().replace(/[abcehikmoptxyё]/g, c => LOOK[c]).replace(/\s+/g, ' ').trim();

  /* ---------- қатарлар → товарлар ---------- */
  const TOTAL_RE = /^(итого|итог|всего|жами|jami|жәми|барлығы|total)(\s|:|$)/;
  const str = v => (v == null ? '' : typeof v === 'number' ? String(v) : String(v)).replace(/\r/g, '').trim();
  const DATE_RE = /(\d{1,2})[./](\d{1,2})[./](\d{4})/;

  function toItems(rows) {
    rows = (rows || []).map(r => r || []);
    // 1) баслық қатары: бағана атлары ең көп танылған қатар
    let head = -1, best = 1;
    for (let r = 0; r < Math.min(rows.length, 40); r++) {
      let score = 0, named = false;
      const taken = {};
      for (const c of rows[r]) {
        if (typeof c !== 'string') continue;
        const h = normH(c);
        if (!h || h.length > 60) continue;
        const f = fieldOf(h, taken);
        if (!f) continue;
        taken[f] = 1; score++;
        if (f === 'name' || f === 'sku') named = true;
      }
      if (named && score > best) { best = score; head = r; }
    }
    if (head < 0) throw fail(rows.some(r => r.length) ? 'no-header' : 'empty');

    const map = {}, cols = {}, hint = {}, extra = [];
    rows[head].forEach((c, i) => {
      const h = normH(c);
      if (!h) return;
      const f = fieldOf(h, map);
      if (f) { map[f] = i; cols[f] = str(c).replace(/\s+/g, ' '); hint[f] = headCur(h); }
      else extra.push(i);
    });
    const extraCols = extra.map(i => str(rows[head][i]).replace(/\s+/g, ' '));

    // есабат сәнеси (баслықтан жоқарыда «На дату: 18.12.2026» сыяқлы)
    let reportDate = '';
    for (let r = 0; r < head && !reportDate; r++) {
      for (const c of rows[r]) { const m = typeof c === 'string' && c.match(DATE_RE); if (m) { reportDate = m[0]; break; } }
    }

    const items = [], seen = new Map();
    const get = (row, f) => (map[f] === undefined ? '' : row[map[f]]);
    for (let r = head + 1; r < rows.length; r++) {
      const row = rows[r];
      let name = str(get(row, 'name'));
      let sku = str(get(row, 'sku'));
      let barcode = str(get(row, 'barcode'));
      if (!name && !sku) continue;
      if (TOTAL_RE.test(normH(name || sku))) continue;
      // «Атамасы\nАртикул: M3» — iBox бир ұяшыққа жазыўы мүмкин
      name = name.replace(/\s*(?:^|\n)?\s*артикул\s*[:：]\s*([^\n]*)/i, (m, v) => { if (!sku) sku = v.trim(); return ''; });
      name = name.replace(/\s*(?:^|\n)?\s*штрих-?код\s*[:：]\s*([^\n]*)/i, (m, v) => { if (!barcode) barcode = v.trim(); return ''; });
      name = name.replace(/\s*\n\s*/g, ' ').trim() || sku;

      const q = parseQty(get(row, 'qty'));
      const it = { name, sku, qty: q.n === null ? 0 : q.n, unit: str(get(row, 'unit')) || q.unit };
      let numbers = q.n !== null;
      for (const f of MONEY) {
        if (!(f in map)) continue;
        const m = parseMoney(get(row, f), hint[f]);
        if (Object.keys(m).length) { it[f] = m; numbers = true; }
      }
      if (!numbers) continue; // бөлим баслықлары, қайталанған баслықлар
      if (barcode) it.barcode = barcode;
      for (const f of ['cat', 'group', 'brand', 'store']) {
        const v = str(get(row, f)).replace(/\s*\n\s*/g, ' ');
        if (v) it[f] = v;
      }
      const x = extra.map(i => str(row[i]));
      if (x.some(Boolean)) it.x = x;
      let k = fold(it.sku) + '|' + fold(it.name) + '|' + fold(it.store || '');
      const dup = seen.get(k) || 0;
      seen.set(k, dup + 1);
      if (dup) k += '#' + (dup + 1);
      it.k = k;
      items.push(it);
    }
    if (!items.length) throw fail('empty');
    return { items, cols, extraCols, reportDate };
  }

  /* ---------- iBox API жуўабы (report/days-in-stock/by-product) → товарлар ---------- */
  // валюта коды: 'USD', 'сум', {code:'USD'} → 'USD'; басқасы (id саны) → ''
  const curOf = x => {
    if (!x) return '';
    if (typeof x === 'string') { const s = x.trim(); return curCode(s) || (/^[a-z]{3}$/i.test(s) ? s.toUpperCase() : ''); }
    if (typeof x !== 'object') return '';
    return curOf(x.code || x.short_name || x.name || '');
  };
  // пул: сан, «12 625 USD» тексти, {total|income|amount, currency_code|code} ямаса солардың дизими
  function moneyFrom(v, cur) {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number') return Number.isFinite(v) ? { [cur || '']: v } : null;
    if (typeof v === 'string') { const m = parseMoney(v, cur); return Object.keys(m).length ? m : null; }
    if (Array.isArray(v)) {
      const out = {};
      for (const x of v) { const m = moneyFrom(x, cur); if (m) for (const c in m) out[c] = (out[c] || 0) + m[c]; }
      return Object.keys(out).length ? out : null;
    }
    if (typeof v === 'object') {
      const c = curOf(v.currency_code || v.code || v.currency) || cur || '';
      for (const k of ['total', 'income', 'amount', 'value', 'sum', 'price']) {
        if (v[k] === null || v[k] === undefined || v[k] === '') continue;
        const n = typeof v[k] === 'number' ? v[k] : parseNum(v[k]);
        if (n !== null) return { [c]: n };
      }
    }
    return null;
  }
  // валюта бойынша ишки қатарлар: [{currency_code, total, income}, …]
  const subRows = r => {
    for (const k of ['data', 'children', 'currencies', 'values', 'items']) {
      const a = r[k];
      if (Array.isArray(a) && a.length && a.every(x => x && typeof x === 'object' && (x.currency_code || x.code))) return a;
    }
    return null;
  };
  // store берилсе — бир складтың қатарлары (ачқыш файлдағыдай: артикул|аты|склад)
  function fromIbox(rows, cur, store) {
    const items = [], seen = new Map(), byId = new Map();
    const cols = { name: 'name', qty: 'quantity' };
    for (const r of rows || []) {
      if (!r || typeof r !== 'object') continue;
      const p = r.product && typeof r.product === 'object' ? r.product : {};
      const name = str(r.name ?? r.product_name ?? p.name ?? '').replace(/\s*\n\s*/g, ' ');
      if (!name) continue;
      const it = { name, sku: str(r.sku ?? p.sku ?? r.vendor_code ?? '') };
      const q = typeof r.quantity === 'number' ? r.quantity : parseNum(r.quantity ?? '');
      it.qty = q === null ? 0 : q;
      it.unit = str(r.unit_short_name ?? (r.unit && (r.unit.short_name || r.unit.name)) ?? p.unit_short_name ?? '');
      const rc = curOf(r.currency_code) || cur || '';
      for (const [f, k] of [['avg', 'avg_cost'], ['cost', 'total_cost'], ['revenue', 'expected_income']]) {
        const m = moneyFrom(r[k], f === 'avg' ? cur || rc : rc);
        if (m) { it[f] = m; cols[f] = k; }
      }
      const sub = subRows(r);
      if (sub) {
        const cost = {}, rev = {};
        for (const x of sub) {
          const c = curOf(x.currency_code || x.code);
          const tc = typeof x.total === 'number' ? x.total : parseNum(x.total ?? '');
          const ti = typeof x.income === 'number' ? x.income : parseNum(x.income ?? '');
          if (tc !== null) cost[c] = (cost[c] || 0) + tc;
          if (ti !== null) rev[c] = (rev[c] || 0) + ti;
        }
        if (!it.cost && Object.keys(cost).length) { it.cost = cost; cols.cost = 'total_cost'; }
        if (!it.revenue && Object.keys(rev).length) { it.revenue = rev; cols.revenue = 'expected_income'; }
      }
      for (const [f, k] of [['brand', 'product_brand_name'], ['cat', 'product_category_name'], ['group', 'product_group_name']]) {
        const v = str(r[k] ?? '');
        if (v) { it[f] = v; cols[f] = k; }
      }
      const bc = str(r.bar_code ?? r.barcode ?? '');
      if (bc) it.barcode = bc;
      // бир товар бир неше қатарда келсе (ҳәр валюта ушын) — бириктиремиз
      const id = r.id ?? r.product_id;
      if (id !== undefined && id !== null && byId.has(id)) {
        const o = byId.get(id);
        for (const f of ['cost', 'revenue']) if (it[f]) { o[f] = o[f] || {}; for (const c in it[f]) if (!(c in o[f])) o[f][c] = it[f][c]; }
        continue;
      }
      if (store) it.store = store;
      let k = fold(it.sku) + '|' + fold(it.name) + '|' + fold(store || '');
      const dup = seen.get(k) || 0;
      seen.set(k, dup + 1);
      if (dup) k += '#' + (dup + 1);
      it.k = k;
      if (id !== undefined && id !== null) byId.set(id, it);
      items.push(it);
    }
    return { items, cols, extraCols: [], reportDate: '' };
  }

  // iBox «Товары» дизими (product/product) — «Анализ остатков» есабаты жабық аккаунтлар ушын.
  // Қатарда бағаналар «product_category.name» сыяқлы тегис ат пенен ямаса ишки объект болып келиўи мүмкин
  const gv = (r, k) => {
    if (r[k] !== undefined && r[k] !== null) return r[k];
    let o = r;
    for (const p of k.split('.')) { if (!o || typeof o !== 'object') return undefined; o = o[p]; }
    return o;
  };
  const nm = v => (v && typeof v === 'object' ? (v.name ?? v.short_name ?? '') : v);
  const first = (r, keys) => {
    for (const k of keys) { const v = nm(gv(r, k)); if (v !== undefined && v !== null && typeof v !== 'object') { const s = str(v); if (s) return s; } }
    return '';
  };
  const numLead = v => {
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    const m = String(v ?? '').match(/^\s*-?[\d\s\u00a0.,]*\d/);
    return m ? parseNum(m[0]) : null;
  };
  // «Цена продажи»: «150000 UZS (Розничная), 140000 UZS (Оптовая)» ямаса [{price, currency_code, price_type}]
  function salePrices(v, cur) {
    const out = [];
    if (v === null || v === undefined || v === '') return out;
    if (typeof v === 'number') { if (Number.isFinite(v)) out.push({ type: '', m: { [cur || '']: v } }); return out; }
    if (Array.isArray(v)) {
      for (const x of v) {
        if (!x || typeof x !== 'object') { out.push(...salePrices(x, cur)); continue; }
        const n = numLead(x.price ?? x.amount ?? x.value ?? '');
        if (n === null) continue;
        const c = curOf(x.currency_code || x.currency || x.unit) || cur || '';
        out.push({ type: str(nm(x.price_type) ?? x.price_type_name ?? x.name ?? ''), m: { [c]: n } });
      }
      return out;
    }
    if (typeof v === 'object') return salePrices([v], cur);
    for (const e of String(v).split(', ')) {
      const parts = e.split('::::');
      let s = (parts[1] || parts[0] || '').trim(), type = '';
      const m = s.match(/\(([^)]*)\)/);
      if (m) { type = m[1].trim(); s = s.replace(m[0], '').trim(); } else if (parts.length > 1 && !/^\d+$/.test(parts[0].trim())) type = parts[0].trim();
      const mm = s.match(/^(-?[\d\s\u00a0.,]*\d)\s*(.*)$/);
      if (!mm) continue;
      const n = parseNum(mm[1]);
      if (n === null) continue;
      out.push({ type, m: { [curOf(mm[2]) || cur || '']: n } });
    }
    return out;
  }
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
  // pt — таңланған баҳа түриниң аты (бир неше баҳа болса соны аламыз)
  // товардың iBox-тағы сүўрети (бар болса): толық https адрес ямаса «/…jpg» жол; кишкене нусқасы бар болса — сол
  const IMG_F = ['thumbnail', 'thumbnail_url', 'thumb', 'image_url', 'photo_url', 'main_image', 'image', 'photo', 'picture', 'images', 'photos', 'files'];
  const IMG_IN = ['thumbnail', 'thumb', 'small', 'medium', 'preview', 'url', 'path', 'src', 'link', 'original', 'large', 'file'];
  function imgUrl(v, d) {
    if (!v || d > 3) return '';
    if (typeof v === 'string') {
      const s = v.trim();
      return s.length < 600 && (/^https?:\/\/[^\s"'<>]+$/i.test(s) || /^\/[^\s"'<>]+\.(jpe?g|png|webp|gif|avif)(\?[^\s"'<>]*)?$/i.test(s)) ? s : '';
    }
    if (Array.isArray(v)) { for (const x of v.slice(0, 5)) { const u = imgUrl(x, d + 1); if (u) return u; } return ''; }
    if (typeof v === 'object') for (const k of IMG_IN) { const u = imgUrl(v[k], d + 1); if (u) return u; }
    return '';
  }
  function imgOf(r) {
    for (const k of IMG_F) { const u = imgUrl(r[k], 0); if (u) return u; }
    return '';
  }
  function fromProducts(rows, cur, pt) {
    const items = [], per = [], whs = [], seen = new Map();
    const cols = { name: 'name', qty: 'stock' };
    const ptf = pt ? fold(pt) : '';
    let ptName = '';
    const key = (it, store) => {
      let k = fold(it.sku) + '|' + fold(it.name) + '|' + fold(store || '');
      const dup = seen.get(k) || 0;
      seen.set(k, dup + 1);
      return dup ? k + '#' + (dup + 1) : k;
    };
    const rev = (o, p) => { if (p && o.qty > 0) { o.revenue = {}; for (const c in p) o.revenue[c] = p[c] * o.qty; } else delete o.revenue; };
    for (const r of rows || []) {
      if (!r || typeof r !== 'object') continue;
      const name = str(r.name ?? '').replace(/\s*\n\s*/g, ' ');
      if (!name) continue;
      const it = { name, sku: first(r, ['sku', 'article', 'vendor_code']) };
      const q = numLead(r.stock ?? r.quantity ?? '');
      it.qty = q === null ? 0 : q;
      it.unit = first(r, ['storage_unit.short_name', 'default_unit.short_name', 'unit_short_name', 'storage_unit.name', 'default_unit.name']);
      for (const [f, keys] of [['brand', ['product_brand.name', 'product_brand_name', 'brand.name', 'brand']],
        ['cat', ['product_category.name', 'product_category_name', 'category.name', 'category']],
        ['group', ['product_group.name', 'product_group_name']]]) {
        const v = first(r, keys);
        if (v) { it[f] = v; cols[f] = keys[0]; }
      }
      const bc = first(r, ['bar_code', 'barcode', 'barcodes']);
      if (bc) it.barcode = bc.split(', ')[0];
      const im = imgOf(r);
      if (im) it.img = im;
      const ps = salePrices(r.sale_price ?? r.sale_prices, cur);
      let p = null;
      if (ps.length) {
        const x = (ptf && ps.find(y => fold(y.type) === ptf)) || ps[0];
        p = x.m;
        it.price = p;
        if (!ptName && x.type) ptName = x.type;
        cols.price = 'sale_price';
        cols.revenue = 'sale_price × stock';
      }
      rev(it, p);
      it.k = key(it);
      items.push(it);
      for (const [w, wq] of stockDetail(r.stock_detail)) {
        if (!whs.includes(w)) whs.push(w);
        const o = { ...it, qty: wq, store: w };
        rev(o, p);
        o.k = key(o, w);
        per.push(o);
      }
    }
    return { items, per, whs, cols, ptName, extraCols: [], reportDate: '' };
  }

  return { readFile, readPaste, toItems, fromIbox, fromProducts, moneyFrom, curOf, parseMoney, parseQty, parseNum, parseCSV, fold, _unzip: unzip, _sheetRows: sheetRows };
});
