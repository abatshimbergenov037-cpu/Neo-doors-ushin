/* Bambuk panel — interfeys: ólshemler, dizayn (3D), smeta, katalog, saqlanǵan esaplar. */
import { calcProject, wallLen, zonesOf, r2, wallCount, shapeOf, wallAt, toPlan, planOf, roomFromWalls, goodPlan } from './calc.js';
import { t, tx, setLang, getLang, LANGS, latin } from './i18n.js';
import { swatchURL, productCanvas, texSize, FLOORS, floorSwatch, floorCanvas, shrinkPhoto } from './tex.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const fm = v => { const n = Math.round(num(v) * 100) / 100; return n.toFixed(2).replace(/\.?0+$/, ''); };
const uid = () => Math.random().toString(36).slice(2, 9);
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dmy = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? `${m[3]}.${m[2]}.${m[1]}` : ''; };
const clone = o => JSON.parse(JSON.stringify(o));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const K = { gpt: 'bambuk-gpt', s: 'bambuk-settings', prj: 'bambuk-project', list: 'bambuk-saved', lang: 'bambuk-lang', no: 'bambuk-no', send: 'bambuk-send', stock: 'bambuk-stock', exp: 'bambuk-exp' };

const sv = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  x: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
  plus: sv('<path d="M12 5v14M5 12h14"/>'),
  minus: sv('<path d="M5 12h14"/>'),
  count: sv('<path d="M9 5H6v16h12V5h-3"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 14l2 2 4-4"/>'),
  door: sv('<path d="M6 21V3h12v18M4 21h16"/><circle cx="14.5" cy="12" r="1"/>'),
  win: sv('<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M12 4v16M4 12h16"/>'),
  split: sv('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M10 5v14M15 5v14"/>'),
  img: sv('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'),
  zoom: sv('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8.5v5M8.5 11h5"/>'),
  pdf: sv('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>'),
  down: sv('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  share: sv('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>'),
  rect: sv('<rect x="3" y="6" width="18" height="12" rx="1"/>'),
  floor: sv('<path d="M7 9h10l4 10H3z"/><path d="M10.5 9 9 19M13.5 9l1.5 10M5 14h14"/>'),
  poly: sv('<path d="M7.5 4h9l4.5 8-4.5 8h-9L3 12z"/>'),
  round: sv('<circle cx="12" cy="12" r="8.5"/>'),
  free: sv('<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3M4 20h6"/>'),
  cut: sv('<path d="M4 20V9l5-5h11v16z"/><path d="M4 9l5-5" stroke-dasharray="2 2.5"/>'),
  cam: sv('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  sofa: sv('<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 13a2 2 0 0 1 4 0v1h10v-1a2 2 0 0 1 4 0v5H3z"/><path d="M5 18v2M19 18v2"/>'),
  rotl: sv('<path d="M4 4v5h5"/><path d="M4.6 9A8 8 0 1 1 6 16.5"/>'),
  rotr: sv('<path d="M20 4v5h-5"/><path d="M19.4 9A8 8 0 1 0 18 16.5"/>'),
  copy: sv('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  trash: sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  ok: sv('<path d="M5 12.5l4.5 4.5L19 7"/>'),
  spark: sv('<path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z"/><path d="M18.5 14.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>'),
  eye: sv('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')
};
const TYPES = ['zal', 'yatoq', 'as', 'ofis', 'koridor', 'bos'];
const PAINTS = ['#efebe4', '#e4dac9', '#d2d5d3', '#c9d2c1', '#a3adb4', '#3b4045'];
const PROFS = { gold: '#c9a45a', silver: '#c8ccd1', black: '#1c1c1e', white: '#f2f2f0' };
// ready designs: c — centre of the accent wall, s — its sides, b — the other walls
const PRESETS = [
  { id: 'gold', c: 'mr-calacatta', s: 'sl-walnut', b: 'sd-sand', prof: 'gold', floor: 'lam-oak', paint: '#efebe4' },
  { id: 'black', c: 'mr-black', s: 'sl-black', b: 'wd-ash', prof: 'gold', floor: 'tile-grey', paint: '#d2d5d3' },
  { id: 'white', c: 'mr-white', s: 'sl-white', b: 'sd-white', prof: 'silver', floor: 'lam-oak', paint: '#efebe4' },
  { id: 'wood', c: 'wd-walnut', s: 'sl-oak', b: 'wd-oak', prof: 'black', floor: 'lam-walnut', paint: '#e4dac9' },
  { id: 'green', c: 'mr-green', s: 'sl-oak', b: 'sd-sand', prof: 'gold', floor: 'lam-oak', paint: '#efebe4' },
  { id: 'onyx', c: 'mr-onyx', s: 'wd-walnut', b: 'fb-linen', prof: 'gold', floor: 'tile-white', paint: '#efebe4' },
  { id: 'mirror', c: 'mi-gold', s: 'mr-black', b: 'sd-graphite', prof: 'gold', floor: 'tile-grey', paint: '#3b4045' }
];

/* ---------------- settings: config.js + what this device changed ---------------- */
const DEF = window.BAMBUK || { shop: {}, catalog: [] };
// own designs from storage or a file: keep only whole ones
const okDesigns = list => (Array.isArray(list) ? list : []).filter(d => d && d.id && Array.isArray(d.walls) && d.walls.length >= 2 && d.walls.length <= 12
  && d.walls.every(w => w && Array.isArray(w.zones) && w.zones.length)).map(d => ({ ...d, name: String(d.name ?? '') }));
function loadSettings() {
  const base = clone(DEF), s = store.get(K.s, null) || {};
  const out = {
    shop: { ...base.shop, ...(s.shop || {}) },
    // an outer corner profile costs as an inner one until the shop gives it its own price
    prof: (p => ({ ...p, outer: p.outer ?? p.inner }))({ len: 2.8, joint: 0, inner: 0, edge: 0, ...base.prof, ...(s.prof || {}) }),
    glue: { price: 0, m2: 2.5, ...base.glue, ...(s.glue || {}) },
    labor: s.labor ?? base.labor ?? 0,
    laborCost: s.laborCost ?? base.laborCost ?? 0, // what the shop pays the installer, 1 m²
    edgeTop: s.edgeTop ?? base.edgeTop ?? true,
    edgeBottom: s.edgeBottom ?? base.edgeBottom ?? false,
    del: s.del || [],
    catalog: s.catalog ? s.catalog.slice() : (base.catalog || []),
    designs: okDesigns(s.designs || base.designs), // the shop's own designs
    hidePs: (s.hidePs || base.hidePs || []).slice() // ready designs the shop does not want to see
  };
  // products added to config.js later still show up
  if (s.catalog) for (const p of base.catalog || []) if (!out.catalog.some(q => q.id === p.id) && !out.del.includes(p.id)) out.catalog.push(p);
  return out;
}
let S = loadSettings();
const prodById = id => S.catalog.find(p => p.id === id);
const pname = p => p ? tx(p.name) || p.code || '—' : t('noPanel');

/* ---------------- project ---------------- */
const newWall = () => ({ zones: [{ mat: '' }], h: '', open: [] });
function newRoom(type = 'zal') {
  return { id: uid(), name: t('room_' + type), type, L: '4', W: '3.5', H: '2.8', walls: [newWall(), newWall(), newWall(), newWall()], floor: type === 'as' ? 'tile-white' : 'lam-oak', paint: PAINTS[0] };
}
function newProject() {
  return { id: uid(), date: today(), client: { name: '', phone: '', addr: '' }, rooms: [newRoom('zal')], cur: 0, prof: 'gold', opts: { labor: false, delivery: '', discount: '', reserve: '' }, extras: [], over: {} };
}
function sampleProject() {
  const p = newProject();
  p.sample = true;
  p.opts.labor = true;
  const R = p.rooms[0];
  Object.assign(R, { L: '5.2', W: '4', H: '2.8', floor: 'lam-oak', paint: '#efebe4' });
  R.walls = [
    { zones: [{ w: '1.38', mat: 'sl-walnut' }, { w: '2.44', mat: 'mr-calacatta' }, { mat: 'sl-walnut' }], h: '', open: [] },
    { zones: [{ mat: 'sd-sand' }], h: '', open: [{ t: 'window', x: '1.3', y: '0.85', w: '1.4', h: '1.5' }] },
    { zones: [{ mat: 'fb-linen' }], h: '', open: [] },
    { zones: [{ mat: 'sd-sand' }], h: '', open: [{ t: 'door', x: '2.75', w: '0.9', h: '2.1' }] }
  ];
  return p;
}
function fixProject(p) {
  p.id = p.id || uid();
  p.date = p.date || today();
  p.client = { name: '', phone: '', addr: '', ...(p.client || {}) };
  p.rooms = Array.isArray(p.rooms) && p.rooms.length ? p.rooms : [newRoom()];
  for (const r of p.rooms) {
    r.id = r.id || uid();
    r.type = TYPES.includes(r.type) ? r.type : 'bos';
    r.walls = Array.from({ length: wallCount(r) }, (_, i) => {
      const w = (r.walls && r.walls[i]) || newWall();
      w.zones = Array.isArray(w.zones) && w.zones.length ? w.zones : [{ mat: '' }];
      w.open = Array.isArray(w.open) ? w.open : [];
      return w;
    });
    if (Array.isArray(r.pts)) r.pts = r.pts.filter(q => Array.isArray(q) && q.length >= 2).map(q => [num(q[0]), num(q[1])]);
    // furniture the user placed: {t: room type, a: [{k, x, z, r, w?, d?, s?, seed?}]}
    if (r.furn && Array.isArray(r.furn.a)) {
      r.furn = { t: String(r.furn.t || ''), a: r.furn.a.filter(o => o && typeof o.k === 'string').slice(0, 80).map(o => {
        const q = { k: o.k, x: num(o.x), z: num(o.z), r: num(o.r) };
        for (const f of ['w', 'd', 's']) if (o[f] != null) q[f] = num(o[f]);
        if (o.seed != null) q.seed = num(o.seed) | 0;
        return q;
      }) };
    } else delete r.furn;
    r.floor = FLOORS[r.floor] ? r.floor : 'lam-oak';
    r.paint = r.paint || PAINTS[0];
  }
  p.cur = Math.min(Math.max(0, p.cur | 0), p.rooms.length - 1);
  p.prof = PROFS[p.prof] ? p.prof : 'gold';
  p.opts = { labor: false, delivery: '', discount: '', reserve: '', ...(p.opts || {}) };
  p.extras = Array.isArray(p.extras) ? p.extras : [];
  p.over = p.over || {};
  return p;
}

// the room got another shape or number of walls: new walls take the last wall's panel, so a room
// panelled all round stays so
function reshape(r) {
  const n = wallCount(r), old = r.walls, last = old[old.length - 1], mat = last ? last.zones[last.zones.length - 1].mat || '' : '';
  r.walls = Array.from({ length: n }, (_, i) => old[i] || { ...newWall(), zones: [{ mat }] });
  if (shapeOf(r) === 'round') r.walls.forEach(w => { delete w.bend; });
  if (sel.wi >= n) sel = { wi: 0, zi: -1 };
  if (fe.ci >= n) fe.ci = -1;
}
// the room's size in one line: 5.2 × 4 × 2.8 m, a six-sided room 2 m a side, a round one ⌀ 4 m
function dimsOf(r) {
  const sh = shapeOf(r), h = `${t('H').toLowerCase()} ${fm(r.H)} ${t('m')}`;
  if (sh === 'poly') return `${t('polyN', { n: wallCount(r) })}, ${t('side').toLowerCase()} ${fm(r.a)} ${t('m')}, ${h}`;
  if (sh === 'round') return `${t('sh_round').toLowerCase()} ⌀ ${fm(r.D)} ${t('m')}, ${h}`;
  if (sh === 'free') { const P = planOf(r); return `${t('dimsFree', { a: fm(P.area), p: fm(P.per) })}, ${h}`; }
  return `${fm(r.L)} × ${fm(r.W)} × ${fm(r.H)} ${t('m')}`;
}

let prj, view = 'olshem', sel = { wi: 0, zi: -1 }, calc = null, r3d = null, r3dState = '';
const hist = [];
let histT = 0;
const R = () => prj.rooms[prj.cur];

/* ---------------- toast and question ---------------- */
let toastT = 0;
function toast(msg) {
  const el = byId('toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('on'), 2400);
}
function ask(text, yes) {
  const d = byId('dlgAsk');
  byId('askText').textContent = text;
  byId('askYes').onclick = () => { d.close(); yes(); };
  d.showModal();
}

/* ---------------- undo and saving ---------------- */
function remember() {
  const now = Date.now(), s = JSON.stringify(prj);
  if (now - histT > 800 && s !== hist[hist.length - 1]) { hist.push(s); if (hist.length > 60) hist.shift(); }
  histT = now;
  byId('undoBtn').disabled = !hist.length;
}
function undo() {
  const s = hist.pop();
  byId('undoBtn').disabled = !hist.length;
  if (!s) return;
  prj = fixProject(JSON.parse(s));
  histT = 0;
  sel.zi = -1;
  renderAll();
  saveSoon();
}
let saveT = 0, warned = false;
let syncT = 0;
function saveSoon() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { if (!store.set(K.prj, prj) && !warned) { warned = true; toast(t('storage')); } }, 300);
  // an estimate already in the orders keeps its order up to date
  clearTimeout(syncT);
  syncT = setTimeout(() => { if (!prj.sample && calc && getOrders().some(x => x.id === prj.id)) saveToList(true); }, 1200);
}
let sSaveT = 0;
function saveSettings() {
  clearTimeout(sSaveT);
  sSaveT = setTimeout(() => {
    const { shop, prof, glue, labor, laborCost, edgeTop, edgeBottom, catalog, del, designs, hidePs } = S;
    if (!store.set(K.s, { shop, prof, glue, labor, laborCost, edgeTop, edgeBottom, catalog, del, designs, hidePs })) toast(t('storage'));
  }, 300);
}

/* ---------------- views (tabs) ---------------- */
function setView(v, push) {
  if (!['olshem', 'dizayn', 'smeta'].includes(v)) v = 'olshem';
  view = v;
  document.body.dataset.view = v;
  $$('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === v || (v === 'dizayn' && a.dataset.v === 'olshem' && innerWidth >= 900)));
  if (push && location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
  requestAnimationFrame(ensure3D);
}
addEventListener('hashchange', () => setView(location.hash.slice(1)));

/* ---------------- calculation ---------------- */
function recalc() { calc = calcProject(prj, S); }

function changed(kind) {
  if (prj.sample) delete prj.sample;
  recalc();
  if (kind === 'room') renderRoom();
  else if (kind === 'walls') renderWalls();
  renderDerived();
  if (kind !== 'paint') renderDesign();
  schedule3D();
  saveSoon();
}

/* ---------------- material options ---------------- */
function matOptions(cur) {
  const grp = type => S.catalog.filter(p => p.type === type).map(p => `<option value="${esc(p.id)}"${p.id === cur ? ' selected' : ''}>${esc(pname(p))}${p.code ? ' · ' + esc(p.code) : ''}</option>`).join('');
  return `<option value=""${cur === '' ? ' selected' : ''}>${esc(t('noPanel'))}</option><optgroup label="${esc(t('panels'))}">${grp('panel')}</optgroup><optgroup label="${esc(t('slats'))}">${grp('slat')}</optgroup>`;
}
// SVG pattern image for a product: one panel (or one slat) per tile
const tileCache = new Map();
function tileURL(p) {
  if (p.img) return p.img;
  if (p.type !== 'slat') return swatchURL(p);
  const k = JSON.stringify([p.id, p.tex, p.w, p.l]);
  if (!tileCache.has(k)) tileCache.set(k, productCanvas(p, 'sw').toDataURL('image/jpeg', 0.85));
  return tileCache.get(k);
}

/* ---------------- Ólshemler: client, rooms, walls ---------------- */
function unitInput(id, k, label, val, ph = '') {
  return `<label class="unit" data-u="${esc(t('m'))}"><span>${esc(label)}</span><input id="${id}" data-k="${k}" data-m value="${esc(val)}" inputmode="decimal" placeholder="${esc(ph)}" autocomplete="off"></label>`;
}
function renderRoomTabs() {
  byId('roomTabs').innerHTML = prj.rooms.map((r, i) => `<button type="button" class="chip${i === prj.cur ? ' on' : ''}" data-act="room" data-i="${i}">${esc(r.name || t('room_' + r.type))}</button>`).join('')
    + `<button type="button" class="chip add" data-act="addroom">${IC.plus}${esc(t('addRoom'))}</button>`;
}
function renderRoom() {
  const r = R(), sh = shapeOf(r), n = wallCount(r);
  const nSel = (lo, hi) => `<label><span>${esc(t(sh === 'poly' ? 'sides' : 'parts'))}</span><select id="rN" data-k="r.n">${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map(k => `<option value="${k}"${k === n ? ' selected' : ''}>${k}</option>`).join('')}</select></label>`;
  renderRoomTabs();
  byId('roomForm').innerHTML = `
    ${prj.sample ? `<p class="hint">${esc(t('sample'))}</p>` : ''}
    <div class="rform">
      <label><span>${esc(t('roomName'))}</span><input id="rName" data-k="r.name" value="${esc(r.name)}" autocomplete="off"></label>
      <label><span>${esc(t('roomType'))}</span><select id="rType" data-k="r.type">${TYPES.map(x => `<option value="${x}"${x === r.type ? ' selected' : ''}>${esc(t('room_' + x))}</option>`).join('')}</select></label>
    </div>
    <div class="shapes" role="group" aria-label="${esc(t('shape'))}">${['rect', 'poly', 'round', 'free'].map(k => `<button type="button" class="chip${sh === k ? ' on' : ''}" data-act="shape" data-v="${k}" aria-pressed="${sh === k}">${IC[k]}<span>${esc(t('sh_' + k))}</span></button>`).join('')}</div>
    <div id="faibox" class="aibox"></div>
    <div class="rdims">${sh === 'poly' ? nSel(3, 12) + unitInput('rA', 'r.a', t('side'), r.a) : sh === 'round' ? unitInput('rD', 'r.D', t('diam'), r.D) + nSel(2, 8)
      : sh === 'free' ? '' : unitInput('rL', 'r.L', t('L'), r.L) + unitInput('rW', 'r.W', t('W'), r.W)}${unitInput('rH', 'r.H', t('H'), r.H)}
    </div>
    ${sh === 'free' ? `<div class="fed">
      <div class="chips small ftpl"><span>${esc(t('fTpl'))}</span>${['rect', 'cut', 'L'].map(k => `<button type="button" class="chip" data-act="ftpl" data-v="${k}">${esc(t('tpl_' + k))}</button>`).join('')}</div>
      <svg id="fsvg" aria-label="${esc(t('planT'))}"></svg>
      <div id="ftools"></div>
      <p class="fwarn" id="fwarn" hidden>${esc(t('fBad'))}</p>
      <div id="fwalls"></div>
      <p id="rpinfo"></p>
    </div>` : `<div class="plan"><svg id="rplan" viewBox="0 0 100 100" aria-label="${esc(t('planT'))}"></svg><p id="rpinfo"></p></div>`}
    <div class="allw">
      <label><span>${esc(t('allWalls'))}</span><select id="allMat">${matOptions('-')}</select></label>
      <button type="button" class="btn" data-act="allw">${esc(t('apply'))}</button>
    </div>
    ${prj.rooms.length > 1 ? `<button type="button" class="lnk btn-del" data-act="delroom">${IC.x}${esc(t('delRoom'))}</button>` : ''}`;
  renderWalls();
  if (sh === 'free') freeHooks();
  renderAI();
}
function renderWalls() {
  const r = R(), round = shapeOf(r) === 'round';
  byId('walls').innerHTML = r.walls.map((w, wi) => {
    const n = w.zones.length;
    const zones = w.zones.map((z, zi) => `
      <div class="zrow${n === 1 ? ' one' : ''}">
        <label><span>${esc(n > 1 ? t('zone') + ' ' + (zi + 1) : t('t_panel'))}</span><select id="z${wi}_${zi}m" data-k="z.${wi}.${zi}.mat">${matOptions(z.mat || '')}</select></label>
        ${n > 1 ? (zi === n - 1 ? `<div class="zrest" id="zr${wi}"></div>` : unitInput(`z${wi}_${zi}w`, `z.${wi}.${zi}.w`, t('zoneW'), z.w))
          + `<button type="button" class="ib" data-act="delzone" data-wi="${wi}" data-zi="${zi}" aria-label="${esc(t('remove'))}">${IC.x}</button>` : ''}
      </div>`).join('');
    const opens = w.open.map((o, oi) => `
      <div class="orow">
        <div class="ot">${o.t === 'door' ? IC.door : IC.win}${esc(o.t === 'door' ? t('door') : t('window'))} ${oi + 1}</div>
        ${unitInput(`o${wi}_${oi}w`, `o.${wi}.${oi}.w`, t('ow'), o.w)}
        ${unitInput(`o${wi}_${oi}h`, `o.${wi}.${oi}.h`, t('oh'), o.h)}
        ${unitInput(`o${wi}_${oi}x`, `o.${wi}.${oi}.x`, t('ox'), o.x)}
        ${o.t === 'door' ? '<div></div>' : unitInput(`o${wi}_${oi}y`, `o.${wi}.${oi}.y`, t('oy'), o.y)}
        <button type="button" class="ib" data-act="delopen" data-wi="${wi}" data-oi="${oi}" aria-label="${esc(t('remove'))}">${IC.x}</button>
      </div>`).join('');
    return `<div class="wcard${sel.wi === wi ? ' sel' : ''}" id="wc${wi}">
      <div class="whead"><b>${esc(t('wall', { n: wi + 1 }))}</b><span class="wlen" id="wl${wi}"></span><span class="wsum" id="ws${wi}"></span></div>
      <svg class="elev" id="el${wi}" data-act="pickwall" data-wi="${wi}" viewBox="0 0 100 60" preserveAspectRatio="xMidYMid meet"></svg>
      ${zones}
      <div class="wfoot">
        <div class="ph${round ? '' : ' two'}">${unitInput(`w${wi}h`, `w.${wi}.h`, t('panelH'), w.h, t('toCeil'))}${round ? '' : unitInput(`w${wi}b`, `w.${wi}.bend`, t('bend'), w.bend, t('straight'))}</div>
        <button type="button" class="lnk" data-act="split" data-wi="${wi}">${IC.split}${esc(t('split'))}</button>
        <button type="button" class="lnk" data-act="door" data-wi="${wi}">${IC.door}${esc(t('addDoor'))}</button>
        <button type="button" class="lnk" data-act="win" data-wi="${wi}">${IC.win}${esc(t('addWin'))}</button>
      </div>
      ${opens}
    </div>`;
  }).join('');
  renderElevs();
}

// wall drawing: paint, panels with their picture, profiles, doors and windows, sizes
function elevSVG(lay, wi, room) {
  const w = lay.walls[wi], s = 100, W = Math.max(0.1, w.width), H = Math.max(0.1, w.H);
  const fs = Math.max(W, H) * s * 0.05, m = fs * 1.6;
  const y = v => (H - v) * s;
  let defs = '', body = `<rect x="0" y="0" width="${W * s}" height="${H * s}" fill="${esc(room.paint || '#eee')}"/>`;
  w.zones.forEach(z => {
    if (!z.prod || w.hc <= 0) return;
    const p = z.prod, id = `pt${wi}_${z.i}_${Math.random().toString(36).slice(2, 6)}`, [tw, th] = texSize(p);
    defs += `<pattern id="${id}" patternUnits="userSpaceOnUse" x="${z.x0 * s}" y="${H * s}" width="${tw * s}" height="${th * s}"><image href="${tileURL(p)}" width="${tw * s}" height="${th * s}" preserveAspectRatio="${p.img ? 'xMidYMid slice' : 'none'}"/></pattern>`;
    body += `<rect x="${z.x0 * s}" y="${y(w.hc)}" width="${(z.x1 - z.x0) * s}" height="${w.hc * s}" fill="url(#${id})"/>`;
  });
  const pc = PROFS[prj.prof] || PROFS.gold;
  for (const l of w.prof) body += `<line x1="${l.x0 * s}" y1="${y(l.y0)}" x2="${l.x1 * s}" y2="${y(l.y1)}" stroke="${pc}" stroke-width="${fs * 0.22}"/>`;
  for (const o of w.opens) {
    const door = o.t === 'door';
    body += `<rect x="${o.x0 * s}" y="${y(o.y1)}" width="${(o.x1 - o.x0) * s}" height="${(o.y1 - o.y0) * s}" fill="${door ? '#f1ece3' : '#cfe3f1'}" stroke="#7d8781" stroke-width="${fs * 0.12}"/>`;
    if (door) body += `<circle cx="${(o.x1 - 0.1) * s}" cy="${y(1)}" r="${fs * 0.25}" fill="#7d8781"/>`;
    else body += `<line x1="${(o.x0 + o.x1) / 2 * s}" y1="${y(o.y1)}" x2="${(o.x0 + o.x1) / 2 * s}" y2="${y(o.y0)}" stroke="#7d8781" stroke-width="${fs * 0.1}"/>`;
  }
  const ink = 'currentColor';
  body += `<text x="${W * s / 2}" y="${H * s + fs * 1.25}" text-anchor="middle" font-size="${fs}" fill="${ink}" font-weight="600">${fm(W)} ${esc(t('m'))}</text>`;
  body += `<text x="${-fs * 0.5}" y="${H * s / 2}" text-anchor="middle" font-size="${fs}" fill="${ink}" font-weight="600" transform="rotate(-90 ${-fs * 0.5} ${H * s / 2})">${fm(H)}</text>`;
  if (w.hc > 0 && w.hc < H - 0.005) body += `<text x="${W * s + fs * 0.3}" y="${y(w.hc) + fs * 0.35}" font-size="${fs * 0.85}" fill="${ink}">${fm(w.hc)}</text>`;
  return { vb: `${-m} ${-fs * 0.6} ${W * s + m * 2} ${H * s + m + fs * 0.6}`, html: `<defs>${defs}</defs>${body}` };
}
/* the room from above: its walls with their numbers, doors and windows; a tap picks a wall */
function renderPlan() {
  if (byId('fsvg')) return renderFree();
  const svg = byId('rplan');
  if (!svg || !calc) return;
  const lay = calc.rooms[prj.cur], P = lay.plan, k = 100 / Math.max(0.5, P.L, P.W), fs = 7.5;
  const pt = (w, x, off = 0) => { const a = wallAt(w, x), [px, pz] = toPlan(w, a.u - off * a.tv, a.v + off * a.tu); return `${(px * k).toFixed(1)},${(pz * k).toFixed(1)}`; };
  const along = (w, a, b, off = 0) => { const m = Math.max(1, Math.ceil((b - a) / Math.max(0.05, w.len / 40))); return Array.from({ length: m + 1 }, (_, i) => pt(w, a + (b - a) * i / m, off)).join(' '); };
  let body = `<polygon points="${P.pts.map(([x, z]) => `${(x * k).toFixed(1)},${(z * k).toFixed(1)}`).join(' ')}" class="pfl"/>`;
  P.walls.forEach((w, wi) => {
    const L = lay.walls[wi], on = wi === sel.wi, has = L.zones.some(z => z.prod);
    body += `<g class="pw${on ? ' on' : ''}${has ? ' pan' : ''}" data-act="selwall" data-wi="${wi}"><polyline points="${along(w, 0, w.len)}" class="hit"/><polyline points="${along(w, 0, w.len)}" class="pl"/>`;
    for (const o of L.opens) body += `<polyline points="${along(w, o.x0, o.x1)}" class="${o.t === 'door' ? 'pd' : 'pwn'}"/>`;
    const [cx, cz] = pt(w, w.len / 2, Math.min(0.45, Math.max(P.L, P.W) * 0.09)).split(',');
    body += `<circle cx="${cx}" cy="${cz}" r="${fs * 0.85}"/><text x="${cx}" y="${cz}" font-size="${fs}">${wi + 1}</text></g>`;
  });
  const m = fs * 1.4;
  svg.setAttribute('viewBox', `${(-P.L / 2 * k - m).toFixed(1)} ${(-P.W / 2 * k - m).toFixed(1)} ${(P.L * k + m * 2).toFixed(1)} ${(P.W * k + m * 2).toFixed(1)}`);
  svg.innerHTML = body;
  byId('rpinfo').innerHTML = `${esc(t('size'))}: <b>${fm(P.L)} × ${fm(P.W)} ${esc(t('m'))}</b><br>${esc(t('floorA'))}: <b>${fm(P.area)} ${esc(t('m2'))}</b><br>${esc(t('perim'))}: <b>${fm(P.per)} ${esc(t('m'))}</b>`
    + (P.walls.some(w => w.R) ? `<small>${esc(t('curveHint'))}</small>` : '');
}
/* ---------------- a room drawn by hand ----------------
   r.pts — corners in metres; wall i runs from corner i to corner i+1, the last one back to corner 0.
   Corners are dragged with a finger (5 cm steps, in line with the next corners), a + in a wall's middle
   adds a corner, a tapped corner can be cut off (a short wall across it, as in many houses) or taken away.
   The list under the drawing gives each wall's exact length and the angle at its end; the last wall closes the room. */
const FK = 100; // drawing units: centimetres
const fe = { ci: -1, drag: null, vb: null, cut: '0.6', quiet: 0, ro: null };
const r3 = v => Math.round(v * 1000) / 1000;
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const turnAt = (p, i) => { const n = p.length, a = ang(p[(i + n - 1) % n], p[i]), b = ang(p[i], p[(i + 1) % n]); let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; return d; };
// the room's own angle at corner i, as a builder measures it: 90° — square, 135° — a cut corner, 270° — jutting in
const cornerDeg = (p, i) => Math.round((180 - turnAt(p, i) * 180 / Math.PI) * 10) / 10;
const badPlan = p => !goodPlan(p);
function renderFree() {
  const svg = byId('fsvg');
  if (!svg || !calc) return;
  const r = R(), lay = calc.rooms[prj.cur], P = lay.plan, n = P.walls.length, [mx, mz] = P.mid;
  // the plan has its middle at 0, 0; the drawing is in the stored corners' own centimetres, so a 5 cm step lies on the grid
  const S = (x, z) => [(x - mx) * FK, (z - mz) * FK], f1 = v => v.toFixed(1);
  if (fe.ci >= n) fe.ci = -1;
  const cw = svg.clientWidth || 340, ch = svg.clientHeight || 300;
  if (!fe.drag || !fe.vb) { // fit the room with room for the labels; while a corner moves, the view stays put
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of P.pts) { const [a, b] = S(x, z); x0 = Math.min(x0, a); x1 = Math.max(x1, a); z0 = Math.min(z0, b); z1 = Math.max(z1, b); }
    const k = Math.max((x1 - x0) / Math.max(60, cw - 100), (z1 - z0) / Math.max(60, ch - 90), 0.3);
    fe.vb = [(x0 + x1 - cw * k) / 2, (z0 + z1 - ch * k) / 2, cw * k, ch * k];
    svg.setAttribute('viewBox', fe.vb.map(f1).join(' '));
  }
  const [vx, vz, vw, vh] = fe.vb, u = vw / cw, px = v => v * u;
  let g = '';
  for (let x = Math.ceil(vx / 50) * 50; x <= vx + vw; x += 50) g += `<line x1="${x}" y1="${f1(vz)}" x2="${x}" y2="${f1(vz + vh)}" class="${x % 100 ? 'g1' : 'g2'}"/>`;
  for (let z = Math.ceil(vz / 50) * 50; z <= vz + vh; z += 50) g += `<line x1="${f1(vx)}" y1="${z}" x2="${f1(vx + vw)}" y2="${z}" class="${z % 100 ? 'g1' : 'g2'}"/>`;
  // the floor under a see-through grid: 50 cm lines, every metre darker
  let body = `<rect x="${f1(vx)}" y="${f1(vz)}" width="${f1(vw)}" height="${f1(vh)}" class="fbg" data-act="fsel"/>`;
  body += `<polygon points="${P.pts.map(([x, z]) => S(x, z).map(f1).join(',')).join(' ')}" class="pfl" data-act="fsel"/>${g}`;
  const at = (w, x, off = 0) => { const a = wallAt(w, x), [qx, qz] = toPlan(w, a.u - off * a.tv, a.v + off * a.tu); return S(qx, qz); };
  const along = (w, a, b) => { const m = Math.max(1, Math.ceil((b - a) / Math.max(0.05, w.len / 40))); return Array.from({ length: m + 1 }, (_, i) => at(w, a + (b - a) * i / m).map(f1).join(',')).join(' '); };
  P.walls.forEach((w, wi) => {
    const L = lay.walls[wi], on = wi === sel.wi;
    body += `<g class="pw${on ? ' on' : ''}${L.zones.some(z => z.prod) ? ' pan' : ''}" data-act="selwall" data-wi="${wi}"><polyline points="${along(w, 0, w.len)}" class="hit"/><polyline points="${along(w, 0, w.len)}" class="pl"/>`;
    for (const o of L.opens) body += `<polyline points="${along(w, o.x0, o.x1)}" class="${o.t === 'door' ? 'pd' : 'pwn'}"/>`;
    // the number inside the room, the length outside, as far off the wall as the text is wide
    const a = wallAt(w, w.len / 2), nx0 = -a.tv * w.d[0] + a.tu * w.n[0], ts = fm(w.len);
    const [nx, nz] = at(w, w.len / 2, px(24) / FK), [lx, lz] = at(w, w.len / 2, -px(12 + Math.abs(nx0) * ts.length * 3.6 + (1 - Math.abs(nx0)) * 7) / FK);
    body += `<circle cx="${f1(nx)}" cy="${f1(nz)}" r="${f1(px(10))}"/><text x="${f1(nx)}" y="${f1(nz)}" font-size="${f1(px(12))}">${wi + 1}</text></g>`;
    body += `<text x="${f1(lx)}" y="${f1(lz)}" font-size="${f1(px(12))}" class="flen">${ts}</text>`;
    // a + in the middle of a wall long enough for it
    if (w.len * FK / u > 76 && !fe.drag) { const [ax, az] = at(w, w.len / 2); body += `<g class="fadd" data-act="fadd" data-wi="${wi}"><circle cx="${f1(ax)}" cy="${f1(az)}" r="${f1(px(10))}"/><path d="M${f1(ax - px(5))} ${f1(az)}h${f1(px(10))}M${f1(ax)} ${f1(az - px(5))}v${f1(px(10))}"/></g>`; }
  });
  P.walls.forEach((w, ci) => {
    const [x, z] = S(w.p0[0], w.p0[1]);
    body += `<g class="fpt${ci === fe.ci ? ' on' : ''}" data-ci="${ci}"><circle cx="${f1(x)}" cy="${f1(z)}" r="${f1(px(22))}" class="fh"/><circle cx="${f1(x)}" cy="${f1(z)}" r="${f1(px(ci === fe.ci ? 9 : 7))}"/></g>`;
  });
  svg.innerHTML = body;
  byId('fwarn').hidden = !badPlan(r.pts);
  byId('rpinfo').innerHTML = `${esc(t('size'))}: <b>${fm(P.L)} × ${fm(P.W)} ${esc(t('m'))}</b> · ${esc(t('floorA'))}: <b>${fm(P.area)} ${esc(t('m2'))}</b> · ${esc(t('perim'))}: <b>${fm(P.per)} ${esc(t('m'))}</b>`
    + (P.walls.some(w => w.R) ? `<small>${esc(t('curveHint'))}</small>` : '');
  renderFreeTools();
  if (!document.activeElement || !document.activeElement.closest('#fwalls')) renderFreeList();
}
function renderFreeTools() {
  const box = byId('ftools'), p = R().pts;
  if (!box || !p) return;
  const n = p.length, ci = fe.ci;
  if (ci < 0 || ci >= n) { box.innerHTML = `<p class="hint">${esc(t('fHint'))}</p>`; return; }
  box.innerHTML = `<div class="ftool"><div class="fth"><b>${esc(t('cornerOf', { a: (ci + n - 1) % n + 1, b: ci + 1 }))}</b><span>${fm(cornerDeg(p, ci))}°</span>
      <button type="button" class="ib" data-act="fsel" aria-label="${esc(t('close'))}">${IC.x}</button></div>
    <div class="ftr">${unitInput('fcutv', '', t('cutBy'), fe.cut)}<button type="button" class="btn" data-act="fcut">${IC.cut}${esc(t('cutCorner'))}</button>
    ${n > 3 ? `<button type="button" class="btn del" data-act="fdel">${IC.x}${esc(t('delCorner'))}</button>` : ''}</div></div>`;
  const inp = byId('fcutv');
  inp.removeAttribute('data-k');
}
function renderFreeList() {
  const box = byId('fwalls'), p = R().pts;
  if (!box || !p) return;
  const n = p.length, len = i => Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]);
  box.innerHTML = `<div class="fw fwh"><span>№</span><span>${esc(t('fLen'))}</span><span>${esc(t('fAng'))}</span></div>`
    + p.map((_, i) => `<div class="fw"><b>${i + 1}</b>`
      + (i <= n - 2 ? `<label class="unit" data-u="${esc(t('m'))}"><input data-fl="${i}" value="${fm(len(i))}" inputmode="decimal" autocomplete="off" aria-label="${esc(t('wall', { n: i + 1 }))}: ${esc(t('fLen'))}"></label>` : `<span class="fauto">${fm(len(i))} ${esc(t('m'))}</span>`)
      + (i <= n - 3 ? `<label class="unit" data-u="°"><input data-fa="${i}" value="${fm(cornerDeg(p, i + 1))}" inputmode="decimal" autocomplete="off" aria-label="${esc(t('wall', { n: i + 1 }))}: ${esc(t('fAng'))}"></label>` : `<span class="fauto">${fm(cornerDeg(p, (i + 1) % n))}°</span>`)
      + '</div>').join('')
    + `<p class="hint">${esc(t('fAuto'))}</p>`;
}
// a wall's length or the angle at its end typed in: the walls after it keep their own lengths and turns,
// the last wall closes the room
function freeTyped(kind, i, v) {
  const r = R(), p = r.pts, n = p.length;
  if (kind === 'l' && v > 30) v /= 100; // 520 is centimetres
  if (!(v > 0) || (kind === 'a' && v >= 360)) return renderFreeList();
  const len = [], dir = [];
  for (let k = 0; k < n - 1; k++) { len.push(Math.hypot(p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1])); dir.push(ang(p[k], p[k + 1])); }
  remember();
  if (kind === 'l') len[i] = v;
  else { const d = (180 - v) * Math.PI / 180 - turnAt(p, i + 1); for (let k = i + 1; k < n - 1; k++) dir[k] += d; }
  const out = [p[0]];
  for (let k = 0; k < n - 1; k++) out.push([r3(out[k][0] + len[k] * Math.cos(dir[k])), r3(out[k][1] + len[k] * Math.sin(dir[k]))]);
  r.pts = out;
  changed('room');
}
// templates to start from, as big as the room is now
function freeTemplate(k) {
  const r = R(), P = calc.rooms[prj.cur].plan, q = v => Math.round(v * 20) / 20;
  const L = q(Math.max(1.5, P.L)), W = q(Math.max(1.5, P.W)), c = q(Math.min(0.8, L / 4, W / 4)), a = q(L * 0.55), b = q(W * 0.5);
  const T = { rect: [[0, 0], [L, 0], [L, W], [0, W]], cut: [[c, 0], [L, 0], [L, W], [0, W], [0, c]], L: [[0, 0], [L, 0], [L, b], [a, b], [a, W], [0, W]] }[k];
  if (!T) return;
  remember();
  r.pts = T.map(([x, z]) => [r3(x - L / 2), r3(z - W / 2)]);
  r.walls.forEach(w => { delete w.bend; });
  reshape(r);
  fe.ci = -1; sel = { wi: 0, zi: -1 };
  changed('room');
}
// a new corner in the middle of wall wi: the doors and windows past the middle go to the new wall
function freeAdd(wi) {
  const r = R(), p = r.pts, n = p.length, a = p[wi], b = p[(wi + 1) % n], w = r.walls[wi], half = (calc.rooms[prj.cur].walls[wi] || {}).width / 2 || 0;
  remember();
  p.splice(wi + 1, 0, [r3((a[0] + b[0]) / 2), r3((a[1] + b[1]) / 2)]);
  const nw = { ...newWall(), zones: [{ mat: w.zones[w.zones.length - 1].mat || '' }], h: w.h || '' };
  nw.open = w.open.filter(o => num(o.x) >= half).map(o => ({ ...o, x: fm(num(o.x) - half) }));
  w.open = w.open.filter(o => num(o.x) < half);
  delete w.bend;
  r.walls.splice(wi + 1, 0, nw);
  fe.ci = wi + 1; sel = { wi: wi + 1, zi: -1 };
  changed('room');
}
// corner ci taken away: the two walls become one, the second one's doors and windows move along
function freeDel(ci) {
  const r = R(), p = r.pts, n = p.length;
  if (n <= 3) return;
  const pv = (ci + n - 1) % n, wp = r.walls[pv], w = r.walls[ci], lp = calc.rooms[prj.cur].walls[pv].width;
  remember();
  wp.open = wp.open.concat(w.open.map(o => ({ ...o, x: fm(num(o.x) + lp) })));
  delete wp.bend;
  p.splice(ci, 1); r.walls.splice(ci, 1);
  fe.ci = -1; sel = { wi: 0, zi: -1 };
  changed('room');
}
// corner ci cut off by c metres along both walls: a short wall goes across it
function freeCut(ci, c) {
  const r = R(), p = r.pts, n = p.length, pv = (ci + n - 1) % n, C = p[ci], A0 = p[pv], B0 = p[(ci + 1) % n];
  const lp = Math.hypot(A0[0] - C[0], A0[1] - C[1]), ln = Math.hypot(B0[0] - C[0], B0[1] - C[1]);
  if (!(c >= 0.05) || c > Math.min(lp, ln) - 0.05) return toast(t('fCutBad'));
  remember();
  const A = [r3(C[0] + (A0[0] - C[0]) / lp * c), r3(C[1] + (A0[1] - C[1]) / lp * c)], B = [r3(C[0] + (B0[0] - C[0]) / ln * c), r3(C[1] + (B0[1] - C[1]) / ln * c)];
  const wp = r.walls[pv], w = r.walls[ci];
  w.open = w.open.map(o => ({ ...o, x: fm(Math.max(0, num(o.x) - c)) }));
  delete wp.bend; delete w.bend;
  const nw = { ...newWall(), zones: [{ mat: wp.zones[wp.zones.length - 1].mat || '' }], h: wp.h || '' };
  if (ci === 0) { p[0] = B; p.push(A); r.walls.push(nw); fe.ci = -1; sel = { wi: n, zi: -1 }; }
  else { p.splice(ci, 1, A, B); r.walls.splice(ci, 0, nw); fe.ci = -1; sel = { wi: ci, zi: -1 }; }
  changed('room');
}
// dragging a corner
function freeHooks() {
  const svg = byId('fsvg');
  if (!svg) return;
  // drawn again when its size changes: a phone turned, the tab shown again
  if (fe.ro) fe.ro.disconnect();
  if (window.ResizeObserver) { let wh = ''; fe.ro = new ResizeObserver(() => { const k = svg.clientWidth + 'x' + svg.clientHeight; if (k !== wh && svg.clientWidth && !fe.drag) { wh = k; renderFree(); } }); fe.ro.observe(svg); }
  // a finger on a corner moves the corner, not the page
  svg.addEventListener('touchstart', e => { if (e.target.closest('[data-ci]')) e.preventDefault(); }, { passive: false });
  svg.onpointerdown = e => {
    const c = e.target.closest('[data-ci]');
    if (!c) return;
    e.preventDefault();
    fe.ci = +c.dataset.ci;
    fe.drag = { ci: fe.ci, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    try { svg.setPointerCapture(e.pointerId); } catch (er) { /* the pointer is gone */ }
    // the corner stays in the page until the finger moves: the touchstart after this must still reach the svg
    // to keep the page from scrolling
    svg.querySelectorAll('.fpt').forEach(g => g.classList.toggle('on', g === c));
    renderFreeTools();
  };
  svg.onpointermove = e => {
    const d = fe.drag;
    if (!d || e.pointerId !== d.id) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    if (!d.moved) { d.moved = true; remember(); }
    const m = svg.getScreenCTM();
    if (!m) return;
    // the drawing is in stored centimetres: back to metres, in 5 cm steps, in line with the corners on either side when close to it
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    let x = Math.round(q.x / FK * 20) / 20, z = Math.round(q.y / FK * 20) / 20;
    const r = R(), n = r.pts.length, th = 14 * fe.vb[2] / Math.max(1, svg.clientWidth) / FK;
    for (const o of [r.pts[(d.ci + n - 1) % n], r.pts[(d.ci + 1) % n]]) { if (Math.abs(x - o[0]) < th) x = o[0]; if (Math.abs(z - o[1]) < th) z = o[1]; }
    r.pts[d.ci] = [r3(x), r3(z)];
    recalc();
    renderFree();
    renderEst();
    schedule3D();
  };
  const up = e => {
    const d = fe.drag;
    if (!d || e.pointerId !== d.id) return;
    fe.drag = null;
    fe.quiet = Date.now();
    if (d.moved) changed('room'); else renderFree();
  };
  svg.onpointerup = up;
  svg.onpointercancel = up;
}
/* ---------------- a room drawn by Claude from a client's photos ----------------
   In the copy of this page inside the Claude app, the page may ask Claude (on the shop owner's own Claude
   account) to look at the photos and give the walls in order: length, the room's angle at the end, doors and
   windows. Sizes read off a photo are a guess, so the owner measures and corrects them in the list.
   Anywhere else the button says where it works. */
const ai = { fn: null, max: 1, state: 'wait', run: null, t0: 0, tick: 0, files: [], photos: [], big: -1, res: null, err: '', info: false, hint: '' };
// state: wait — still asking whether Claude is here, off — not here, ready, busy, done, err
(async () => {
  try {
    const s = window.claude && window.claude.use ? await window.claude.use('sample') : null;
    const lim = s ? await s.limits().catch(() => null) : null;
    if (s && lim && lim.images) { ai.fn = s; ai.max = Math.max(1, Math.min(4, lim.images.maxCount || 1)); ai.state = 'ready'; }
    else ai.state = 'off';
  } catch (e) { ai.state = 'off'; }
  renderAI();
  Promise.resolve().then(renderAuto);
})();
function renderAI() {
  const box = byId('faibox');
  if (!box) return;
  const st = ai.state, sec = () => esc(t('aiWork', { s: Math.round((Date.now() - ai.t0) / 1000) }));
  const thumbs = ai.photos.length ? `<div class="aiph">${ai.photos.map((u, i) => `<button type="button" data-act="aiview" data-i="${i}"${i === ai.big ? ' class="on"' : ''}><img src="${u}" alt="${esc(t('aiPhoto'))} ${i + 1}"></button>`).join('')}</div>`
    + (ai.big >= 0 && ai.photos[ai.big] ? `<button type="button" class="aibig" data-act="aiview" data-i="-1"><img src="${ai.photos[ai.big]}" alt="${esc(t('aiPhoto'))} ${ai.big + 1}"></button>` : '') : '';
  let html;
  if (st === 'busy') html = `<div class="aist"><i class="spin"></i><span id="aitime">${sec()}</span><button type="button" class="btn" data-act="aistop">${esc(t('aiStop'))}</button></div>`;
  else {
    const can = st === 'ready' || st === 'done' || st === 'err';
    // what the owner already knows about the room (the client's words, a size) goes to Claude with the photo
    html = (can ? `<label class="aihint"><span>${esc(t('aiHint'))}</span><input id="aihint" value="${esc(ai.hint)}" placeholder="${esc(t('aiHintPh'))}" maxlength="300" autocomplete="off"></label>` : '')
      + (can ? `<label class="btn aibtn">${IC.cam}<span>${esc(t(ai.photos.length ? 'aiNew' : 'aiBtn'))}</span><input type="file" id="aifile" accept="image/jpeg,image/png,image/webp,image/gif"${ai.max > 1 ? ' multiple' : ''} class="sr"></label>`
      : `<button type="button" class="btn aibtn" data-act="aiinfo">${IC.cam}<span>${esc(t('aiBtn'))}</span></button>`)
      + (can && !ai.photos.length ? `<p class="hint">${esc(t(ai.max > 1 ? 'aiTip' : 'aiSub'))}</p>` : '');
    if (ai.info && !can) html += `<div class="aiinfo"><p>${esc(ai.err || t(st === 'wait' ? 'aiWait' : 'aiNo'))}</p>${st === 'off' && DEF.aiLink && /^https:\/\//.test(DEF.aiLink) ? `<a class="btn" href="${esc(DEF.aiLink)}" target="_blank" rel="noopener">${esc(t('aiOpen'))}</a>` : ''}</div>`;
    if (st === 'err') html += `<p class="fwarn">${esc(ai.err)}</p>`;
    if (st === 'done' && ai.res) html += `<div class="aires"><p><b>${esc(t('aiDone'))}</b></p>${ai.res.note ? `<p class="ainote">${esc(ai.res.note)}</p>` : ''}
      <ol>${ai.res.walls.map(w => `<li>${esc(w.what || '—')}${w.seen ? '' : ` <small>${esc(t('aiGuess'))}</small>`}</li>`).join('')}</ol>
      <div class="acts2"><button type="button" class="btn" data-act="aiagain">${esc(t('aiAgain'))}</button><button type="button" class="btn aibtn" data-act="phfromai">${IC.cam}<span>${esc(t('phFromAI'))}</span></button></div></div>`;
  }
  box.innerHTML = html + thumbs;
}
const AI_LANG = { kk: 'Karakalpak in Cyrillic script', kl: 'Karakalpak in Latin script', ru: 'Russian' };
function aiPrompt(n, hint) {
  const L = AI_LANG[getLang()] || AI_LANG.kk;
  return `You help a shop that sells and fits wall panels draw a client's room. Attached ${n > 1 ? 'are ' + n + ' photos' : 'is a photo'} of ONE room taken from inside${n > 1 ? ' (they may show different sides of the same room)' : ''}. Work out the shape of the room's floor as seen from above.
${hint ? `\nThe shop owner adds (trust this over what the photo seems to show): «${hint}»\n` : ''}
How to read the photo:
- Go through the walls in the order the first photo shows them FROM LEFT TO RIGHT. Then keep turning right past the right edge of the photo: list the walls behind the camera too, as far as you can tell (usually one wall, parallel to the wall straight ahead), until you are back at the first wall. If you cannot tell anything about the walls behind the camera, leave them out: they will be closed with a straight wall.
- Every flat piece of wall is a wall of its own, however short. Look hard at each corner: where the ceiling cornice, the floor skirting or a pipe bends, there is a corner. A short wall set at a slant across a corner (often with an air conditioner on it) is a wall of its own between two "slant" corners: do not merge it into the walls beside it. Columns and parts of the wall that jut into the room are walls too.
- Mark the wall straight ahead of the camera in the first photo with "ahead": true.

For each wall, in that order, give:
- "what": 2-5 words in ${L} saying which wall it is, for example "left wall with the window", "slanted corner with the air conditioner", "wall straight ahead", "right wall", "wall behind the camera";
- "seen": true if it can be seen in a photo, false if you guessed it;
- "len": its length along the floor in metres;
- "end": the corner where this wall meets the NEXT wall in your list (the wall to its right): "square" for an ordinary inside corner of about 90 degrees, "slant" where a slanted corner wall meets a wall (about 135 degrees inside the room), "outer" for a corner that juts into the room (about 270 degrees inside the room), "straight" if the wall goes on flat, or a number of degrees measured inside the room for anything else;
- "open": its windows and doors, each {"type": "window" or "door", "x": metres from the wall's LEFT end, as you face the wall from inside the room, to the nearer edge of the opening, "w": width in metres, "h": height in metres, "y": for a window, metres from the floor to its bottom}; an empty list if none.

Judge sizes from things of known size: an interior door is about 0.9 x 2.05 m, a window sill is usually 0.8-0.9 m above the floor, a wall air conditioner is about 0.8-0.9 m wide and 0.3 m high, a power socket is about 0.3 m above the floor, a radiator is about 0.5-0.6 m high, a ceiling is usually 2.6-3.0 m high. Walls opposite each other in a rectangular room are equal; a slanted corner takes its share off both walls next to it.

Reply with only one JSON object, in this order:
{"look": "in English, what you see from left to right, corner by corner", "height": 2.8, "walls": [{"what": "...", "seen": true, "ahead": false, "len": 4.2, "end": "slant", "open": [{"type": "window", "x": 1.6, "w": 0.9, "h": 1.5, "y": 0.85}]}], "note": "one or two short sentences in ${L} for the shop owner: which sizes are least certain and should be measured with a tape"}
If the photos do not show the inside of a room, reply {"error": "a short reason in ${L}"}.`;
}
// Claude's walls, left to right as the photo shows them, to corners: the wall straight ahead goes to the top
const AI_CORNER = { square: 90, slant: 135, outer: 270, straight: 180 };
function aiPlan(d) {
  let W = d && Array.isArray(d.walls) ? d.walls.filter(w => w && typeof w === 'object') : [];
  if (W.length < 2 || W.length > 40) return null;
  const len = W.map(w => num(w.len));
  const angle = W.map(w => { const e = w.end ?? w.angle, a = AI_CORNER[String(e).trim().toLowerCase()] ?? num(e); return a > 0 && a < 360 ? a : 90; });
  const R0 = roomFromWalls(len, angle, Math.max(0, W.findIndex(w => w.ahead === true)));
  if (!R0) return null;
  // a closing wall made for the walls Claude could not see: the last one, before the turn to the wall ahead
  if (R0.added) W = W.concat([{ what: t('aiBehind'), seen: false, open: [] }]);
  W = W.slice(R0.first).concat(W.slice(0, R0.first));
  const pts = R0.pts, n = pts.length;
  const H = num(d.height), h = H >= 2 && H <= 6 ? H : num(R().H) || 2.8;
  const walls = W.map((w, i) => {
    const a = pts[i], b = pts[(i + 1) % n], wl = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const open = (Array.isArray(w.open) ? w.open : []).filter(o => o && (o.type === 'door' || o.type === 'window')).slice(0, 6).map(o => {
      const door = o.type === 'door', ow = Math.min(Math.max(num(o.w) || (door ? 0.9 : 1.2), 0.3), Math.max(0.3, wl - 0.1));
      const oh = Math.min(Math.max(num(o.h) || (door ? 2.05 : 1.4), 0.3), h - 0.05), x = Math.min(Math.max(num(o.x), 0), Math.max(0, wl - ow));
      const out = { t: door ? 'door' : 'window', x: fm(r2(x)), w: fm(r2(ow)), h: fm(r2(oh)) };
      if (!door) out.y = fm(r2(Math.min(Math.max(num(o.y) || 0.85, 0), Math.max(0, h - oh))));
      return out;
    }).filter(o => num(o.w) < wl);
    return { what: String(w.what ?? '').slice(0, 60), seen: w.seen !== false, open };
  });
  return { pts, walls, H: H >= 2 && H <= 6 ? r2(H) : 0, note: typeof d.note === 'string' ? d.note.slice(0, 400) : '' };
}
// the drawn room takes the place of the room's shape; its panels stay on the walls they were on
function applyAI(P) {
  const r = R(), old = r.walls, last = old[old.length - 1], mat = last ? last.zones[last.zones.length - 1].mat || '' : '';
  remember();
  r.shape = 'free';
  delete r.n;
  r.pts = P.pts;
  r.walls = P.walls.map((w, i) => { const o = old[i] ? { ...old[i] } : { ...newWall(), zones: [{ mat }] }; delete o.bend; o.open = w.open; return o; });
  if (P.H) r.H = fm(P.H);
  fe.ci = -1; fe.vb = null; sel = { wi: 0, zi: -1 };
  changed('room');
}
async function aiDraw(files, fresh) {
  if (!ai.fn || ai.state === 'busy') return;
  if (files) { ai.photos.forEach(u => URL.revokeObjectURL(u)); ai.files = files; ai.photos = files.map(f => URL.createObjectURL(f)); }
  if (!ai.files.length) return;
  const ctl = new AbortController();
  Object.assign(ai, { run: ctl, state: 'busy', t0: Date.now(), err: '', res: null, big: -1 });
  clearInterval(ai.tick);
  ai.tick = setInterval(() => { const el = byId('aitime'); if (el) el.textContent = t('aiWork', { s: Math.round((Date.now() - ai.t0) / 1000) }); }, 1000);
  renderAI();
  try {
    // the most careful model: a plan read off a photo is hard work; a new try asks again
    const d = await ai.fn.json(aiPrompt(ai.files.length, ai.hint.trim()), { images: ai.files, modelTier: 'complex', signal: ctl.signal, ...(fresh ? { cache: false } : {}) });
    if (d && typeof d.error === 'string' && !Array.isArray(d.walls)) throw { code: 'no_room', message: d.error };
    const plan = aiPlan(d);
    if (!plan) throw { code: 'bad_plan' };
    ai.res = plan; ai.state = 'done';
    applyAI(plan);
  } catch (e) {
    const c = e && e.code;
    if (c === 'cancelled') ai.state = 'ready';
    else if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed', 'images_unavailable'].includes(c)) {
      Object.assign(ai, { fn: null, state: 'off', info: true, err: t('aiOff') });
    } else {
      ai.state = 'err';
      ai.err = c === 'rate_limited' ? t('aiBusy') : c === 'image_rejected' ? t('aiImg') : c === 'session_expired' ? t('aiSign')
        : c === 'no_room' && e.message ? String(e.message).slice(0, 300) : t('aiErr');
    }
  } finally {
    clearInterval(ai.tick);
    if (ai.run === ctl) ai.run = null;
    renderAI();
  }
}
function renderElevs() {
  if (!calc) return;
  renderPlan();
  const lay = calc.rooms[prj.cur], r = R();
  lay.walls.forEach((w, wi) => {
    const el = byId('el' + wi);
    if (!el) return;
    const e = elevSVG(lay, wi, r);
    el.setAttribute('viewBox', e.vb);
    el.innerHTML = e.html;
    const n = r.walls[wi].zones.length;
    if (n > 1) { const zr = byId('zr' + wi), z = w.zones[w.zones.length - 1]; if (zr) zr.textContent = `${t('rest')} ${z && z.i === n - 1 ? fm(z.x1 - z.x0) : 0} ${t('m')}`; }
    byId('wl' + wi).textContent = `${fm(w.width)} × ${fm(w.H)} ${t('m')}` + (w.R ? ` · ⌒ R ${fm(w.R)}` : '');
    byId('ws' + wi).textContent = w.area > 0 ? `${fm(w.area)} ${t('m2')}` : '';
  });
}

/* ---------------- Dizayn: material strip and room look ---------------- */
function targetMat() {
  const w = R().walls[sel.wi];
  if (sel.zi >= 0 && w.zones[sel.zi]) return w.zones[sel.zi].mat || '';
  const m = w.zones.map(z => z.mat || '');
  return m.every(x => x === m[0]) ? m[0] : null;
}
function renderDesign() {
  const r = R(), w = r.walls[sel.wi];
  if (sel.zi >= w.zones.length) sel.zi = -1;
  byId('selTitle').textContent = t('selWall', { w: t('wall', { n: sel.wi + 1 }) });
  byId('selZones').innerHTML = w.zones.length > 1
    ? [-1, ...w.zones.map((_, i) => i)].map(i => `<button type="button" class="chip${sel.zi === i ? ' on' : ''}" data-act="selzone" data-zi="${i}">${esc(i < 0 ? t('wholeWall') : t('zone') + ' ' + (i + 1))}</button>`).join('')
    : '';
  const cur = targetMat();
  byId('presets').innerHTML = `<button type="button" class="add" data-act="savedesign"><i>${IC.plus}</i><span>${esc(t('saveDesign'))}</span></button>`
    + `<label class="add" title="${esc(t('fromPhotoHint'))}"><i>${IC.img}</i><span>${esc(t('fromPhoto'))}</span><input type="file" accept="image/*" id="dsFromPhoto" class="sr"></label>`
    + `<label class="add" title="${esc(t('phTileHint'))}"><i>${IC.cam}</i><span>${esc(t('phTile'))}</span><input type="file" accept="image/*" id="phFile" class="sr"></label>`
    + S.designs.map(d => `<div class="ps"><button type="button" data-act="design" data-v="${esc(d.id)}"><img src="${esc(d.img || designURL(d))}" alt=""><span>${esc(d.name)}</span></button>`
      + (d.photo ? `<button type="button" class="psv" data-act="viewdesign" data-v="${esc(d.id)}" aria-label="${esc(t('view'))}">${IC.zoom}</button>` : '')
      + `<button type="button" class="psx" data-act="deldesign" data-v="${esc(d.id)}" aria-label="${esc(t('remove'))}">${IC.x}</button></div>`).join('')
    + PRESETS.filter(ps => prodById(ps.c) && !S.hidePs.includes(ps.id)).map(ps => `<button type="button" data-act="preset" data-v="${ps.id}"><img src="${presetURL(ps)}" alt=""><span>${esc(t('ps_' + ps.id))}</span></button>`).join('');
  byId('swatches').innerHTML = `<label class="add" title="${esc(t('addPanelHint'))}"><i>${IC.plus}</i><span>${esc(t('addPanel'))}</span><input type="file" accept="image/*" id="newPanel" class="sr"></label>`
    + `<button type="button" data-act="mat" data-id=""${cur === '' ? ' class="on"' : ''}><i class="ns"></i><span>${esc(t('noPanel'))}</span></button>`
    + S.catalog.map(p => `<button type="button" data-act="mat" data-id="${esc(p.id)}"${cur === p.id ? ' class="on"' : ''} title="${esc(pname(p))}"><img src="${swatchURL(p)}" alt="" loading="lazy"><span>${esc(pname(p))}</span></button>`).join('');
  byId('profChips').innerHTML = Object.keys(PROFS).map(k => `<button type="button" class="chip${prj.prof === k ? ' on' : ''}" data-act="prof" data-v="${k}"><i style="background:${PROFS[k]}"></i>${esc(t(k))}</button>`).join('');
  byId('typeChips').innerHTML = TYPES.map(k => `<button type="button" class="chip${r.type === k ? ' on' : ''}" data-act="type" data-v="${k}">${esc(t('room_' + k))}</button>`).join('');
  byId('floorSw').innerHTML = Object.entries(FLOORS).map(([k, f]) => `<button type="button" data-act="floor" data-v="${k}"${r.floor === k ? ' class="on"' : ''} title="${esc(tx(f.n))}"><img src="${floorSwatch(k)}" alt=""><span>${esc(tx(f.n).split(',')[0])}</span></button>`).join('');
  byId('paintSw').innerHTML = PAINTS.map(c => `<button type="button" data-act="paint" data-v="${c}"${r.paint === c ? ' class="on"' : ''} aria-label="${c}"><i style="background:${c}"></i></button>`).join('')
    + `<label class="pick" title="${esc(t('paint'))}"><i></i><input type="color" id="paintPick" data-k="r.paint" value="${esc(r.paint)}" class="sr"></label>`;
  renderLabels();
  renderAuto();
}
/* ---------------- furniture: a tap on a piece in 3D chooses it, then it is dragged across the floor ---------------- */
const fu = { keys: [], it: null, menu: false };
function renderFbar() {
  const bar = byId('fbar'), it = fu.it;
  byId('stage').classList.toggle('fon', !!it);
  bar.hidden = !it;
  if (!it) { bar.innerHTML = ''; return; }
  bar.innerHTML = `<div class="fbn"><b>${esc(t('fu_' + it.k))}</b><small>${esc(t('fuHint'))}</small></div>`
    + [['furot', 45, 'rotl', 'fuRotL'], ['furot', -45, 'rotr', 'fuRotR'], ['fucopy', '', 'copy', 'fuCopy'], ['fudel', '', 'trash', 'fuDel'], ['fudone', '', 'ok', 'fuDone']]
      .map(([a, v, ic, k]) => `<button type="button" data-act="${a}" data-v="${v}" title="${esc(t(k))}" aria-label="${esc(t(k))}"${a === 'fudone' ? ' class="ok"' : ''}>${IC[ic]}</button>`).join('');
}
function renderFmenu() {
  const m = byId('fmenu'), b = byId('furnBtn');
  m.hidden = !fu.menu;
  b.setAttribute('aria-expanded', String(fu.menu));
  b.classList.toggle('on', fu.menu);
  if (!fu.menu) return;
  m.innerHTML = `<p>${esc(t('fuTip'))}</p><div class="fgrid">${fu.keys.map(k => `<button type="button" data-act="fuadd" data-v="${k}">${IC.plus}<span>${esc(t('fu_' + k))}</span></button>`).join('')}</div>`
    + `<button type="button" class="freset" data-act="fureset">${IC.rotl}<span>${esc(t('fuReset'))}</span></button>`;
}
const fuMenu = on => { fu.menu = on; renderFmenu(); };
document.addEventListener('pointerdown', e => { if (fu.menu && !e.target.closest('#fmenu,#furnBtn')) fuMenu(false); });

let labelPos = [];
function renderLabels() {
  const box = byId('wlabels');
  const n = R().walls.length;
  if (box.children.length !== n) box.innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" data-act="selwall" data-wi="${i}">${i + 1}</button>`).join('');
  [...box.children].forEach((b, i) => {
    const p = labelPos[i];
    b.hidden = !p || !p.vis;
    if (p) { b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; }
    b.classList.toggle('on', i === sel.wi);
    b.setAttribute('aria-label', t('wall', { n: i + 1 }));
  });
}
function selectWall(wi, zi = -1, scroll) {
  sel = { wi, zi };
  $$('.wcard').forEach((c, i) => c.classList.toggle('sel', i === wi));
  renderPlan();
  if (scroll) { const c = byId('wc' + wi); if (c && c.offsetParent) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  renderDesign();
  schedule3D();
}
function applyMat(id) {
  remember();
  const w = R().walls[sel.wi];
  if (sel.zi >= 0 && w.zones[sel.zi]) w.zones[sel.zi].mat = id;
  else w.zones.forEach(z => { z.mat = id; });
  changed('walls');
}

// a design picture: the accent wall in the middle, the side walls at the edges, the floor below.
// cols: [product id, width in px] from left to right (264 px in all)
const presetCache = new Map();
let presetT = 0;
function compositeURL(cols, prof, floor) {
  const k = JSON.stringify([cols, prof, floor, cols.map(([id]) => { const p = prodById(id); return p ? [p.tex, p.type, p.img ? p.img.length : 0, p.imgW] : 0; })]);
  if (presetCache.has(k)) return presetCache.get(k);
  const cv = document.createElement('canvas'); cv.width = 264; cv.height = 192;
  const g = cv.getContext('2d'), H = 156;
  let waiting = false;
  const fill = (id, x, w) => {
    const p = prodById(id);
    if (!p) { g.fillStyle = '#ddd'; g.fillRect(x, 0, w, H); return; }
    // a photo still loading: draw again once it is there
    const src = productCanvas(p, 'sw', () => { presetCache.delete(k); clearTimeout(presetT); presetT = setTimeout(renderDesign, 50); });
    if (src.wait) waiting = true;
    if (p.type === 'slat') for (let xx = x; xx < x + w; xx += 12) g.drawImage(src, xx, 0, Math.min(12, x + w - xx), H);
    else g.drawImage(src, 0, 0, src.width, src.height * 0.75, x, 0, w, H);
  };
  let x = 0;
  const seams = [];
  cols.forEach(([id, w], i) => { fill(id, x, w); if (i) seams.push(x); x += w; });
  g.fillStyle = PROFS[prof] || PROFS.gold;
  for (const sx of seams) g.fillRect(sx - 1.5, 0, 3, H);
  const fc = floorCanvas(FLOORS[floor] ? floor : 'lam-oak');
  g.drawImage(fc, 0, 0, fc.width, fc.height * 0.3, 0, H, 264, 192 - H);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, H, 264, 3);
  const url = cv.toDataURL('image/jpeg', 0.85);
  if (!waiting) presetCache.set(k, url);
  return url;
}
const presetURL = ps => compositeURL([[ps.b, 40], [ps.s, 50], [ps.c, 84], [ps.s, 50], [ps.b, 40]], ps.prof, ps.floor);
// own design without a 3D picture: its accent wall zones to scale between the two side walls
function designURL(d) {
  const [a, right] = d.walls, left = d.walls.length > 2 ? d.walls[d.walls.length - 1] : null, side = w => w ? w.zones[w.zones.length - 1].mat : '';
  const tot = a.width || a.zones.length, cols = [[side(left), 40]];
  let used = 0;
  a.zones.forEach((z, i) => {
    const last = i === a.zones.length - 1, w = last ? 184 - used : Math.round(184 * (z.w ? num(z.w) : 1) / tot);
    used += w; cols.push([z.mat, Math.max(1, w)]);
  });
  cols.push([right ? right.zones[0].mat : '', 40]);
  return compositeURL(cols, d.prof, d.floor);
}
function applyPreset(id) {
  const ps = PRESETS.find(p => p.id === id), r = R();
  if (!ps) return;
  remember();
  recipeOn(r, ps, sel.wi);
  prj.prof = ps.prof;
  sel.zi = -1;
  changed('walls');
}

/* ---------------- own designs ---------------- */
// the room as a design: walls from the selected one (the accent wall) round the room
function roomDesign() {
  const r = R();
  return {
    prof: prj.prof, floor: r.floor, paint: r.paint,
    walls: r.walls.map((_, k) => {
      const wi = (sel.wi + k) % r.walls.length, w = r.walls[wi], width = wallLen(r, wi), zs = zonesOf(w, width);
      return {
        width: r2(width), h: w.h || '',
        zones: zs.length ? zs.map((z, j) => j === zs.length - 1 ? { mat: z.mat } : { w: fm(z.x1 - z.x0), mat: z.mat }) : [{ mat: '' }]
      };
    })
  };
}
// zones made for a wall ow metres wide, on a wall nw wide: whole panels keep their size,
// slats and empty parts take up the difference; if they cannot, everything stretches evenly
function fitZones(zones, ow, nw) {
  const out = zones.map(z => ({ ...z })), n = out.length;
  if (n < 2 || !(ow > 0) || !(nw > 0) || Math.abs(ow - nw) < 0.05) return out;
  const ws = out.map(z => num(z.w));
  ws[n - 1] = Math.max(0, ow - ws.slice(0, -1).reduce((a, b) => a + b, 0));
  const fixed = out.map(z => { const p = prodById(z.mat); return !!p && p.type === 'panel'; });
  const fs = ws.reduce((a, w, i) => a + (fixed[i] ? w : 0), 0), xs = ow - fs, nf = fixed.filter(f => !f).length;
  const k = nf && xs > 0.01 && nw - fs >= 0.1 * nf ? (nw - fs) / xs : 0;
  out.forEach((z, i) => {
    if (i === n - 1) { delete z.w; return; }
    z.w = fm(k ? (fixed[i] ? ws[i] : ws[i] * k) : ws[i] * nw / ow);
  });
  return out;
}
let dsReading = false;
// the saved walls' accent already looks like the recipe's
async function looksLike(d, rc) {
  const zs = (d.walls[0] || {}).zones || [], mid = (zs[zs.length >> 1] || {}).mat || '';
  if (!mid || !prodById(mid)) return false;
  if (mid === rc.c) return true;
  const a = await lookOf(prodById(mid)), b = await lookOf(prodById(rc.c));
  return dLook(a.c, b.c) < 12 && (a.kind === b.kind || dLook(a.c, b.c) < 6);
}
async function applyDesign(id) {
  const d = S.designs.find(x => x.id === id);
  if (!d) return;
  // made from a picture before pictures were read: read it now, once; a room already decorated like the
  // picture before it was saved keeps its own walls
  if (d.photo && !d.rc && !d.own) {
    if (dsReading) return;
    dsReading = true;
    toast(t('dsWorking'));
    try {
      const rc = await designRecipe(d.photo);
      if (rc && !(await looksLike(d, rc))) d.rc = rc; else d.own = true;
      saveSettings();
    } catch (e) { console.error(e); }
    dsReading = false;
  }
  const r = R();
  remember();
  if (d.rc) {
    recipeOn(r, d.rc, sel.wi);
    if (PROFS[d.rc.prof]) prj.prof = d.rc.prof;
    sel.zi = -1;
    changed('walls');
    return;
  }
  const have = x => x && prodById(x) ? x : '';
  // the design's walls go round from the selected one; a room with more walls than the design
  // gives the extra ones the wall across from the accent wall, its last wall stays the left one
  const n = r.walls.length, m = d.walls.length;
  r.walls.forEach((w, wi) => {
    const k = (wi - sel.wi + n) % n, src = d.walls[k === 0 ? 0 : k === n - 1 && m > 2 ? m - 1 : Math.min(k, Math.max(1, m - 2))];
    if (!src) return;
    w.zones = fitZones(src.zones, src.width, wallLen(r, wi)).map(z => ({ ...z, mat: have(z.mat) }));
    w.h = src.h || '';
  });
  if (PROFS[d.prof]) prj.prof = d.prof;
  if (FLOORS[d.floor]) r.floor = d.floor;
  if (d.paint) r.paint = d.paint;
  sel.zi = -1;
  changed('walls');
}
// a picture cut to the design strip size
function thumbOf(url) {
  return new Promise(res => {
    const im = new Image();
    im.onerror = () => res(null);
    im.onload = () => {
      const cv = document.createElement('canvas'); cv.width = 264; cv.height = 192;
      const g = cv.getContext('2d'), k = Math.max(264 / im.width, 192 / im.height);
      g.drawImage(im, (264 - im.width * k) / 2, (192 - im.height * k) / 2, im.width * k, im.height * k);
      res(cv.toDataURL('image/jpeg', 0.8));
    };
    im.src = url;
  });
}
// the 3D view as it is now
function designShot() {
  const url = shot3D();
  return url ? thumbOf(url) : Promise.resolve(null);
}
// a picture from the internet or the phone: kept whole to show the client, and as the strip picture
async function designPhoto(d, file) {
  const ph = await shrinkPhoto(file, 1000);
  d.photo = ph.url;
  d.img = await thumbOf(ph.url) || d.img;
}
let draftDesign = null, draftShot = '';
function draftShow(note) {
  const d = draftDesign;
  byId('dsImg').src = d.photo || d.img;
  byId('ds3d').hidden = !d.photo;
  const n = byId('dsNote');
  n.hidden = !note;
  n.innerHTML = note === 'busy' ? `<i class="spin"></i><span>${esc(t('dsWorking'))}</span>` : note ? `<span>${esc(t(note))}</span>` : '';
}
async function saveDesignDlg(file) {
  const d = { id: 'd' + uid(), name: '', ...roomDesign() };
  draftShot = d.img = await designShot() || designURL(d);
  draftDesign = d;
  if (file) { try { await designPhoto(d, file); } catch (e) { toast(t('badFile')); } }
  draftShow(d.photo ? 'busy' : '');
  const name = byId('dsName');
  name.value = t('designN', { n: S.designs.length + 1 });
  byId('dlgDesign').showModal();
  if (matchMedia('(pointer:fine)').matches) name.select();
  if (d.photo) draftRead(d);
}
// the design in the picture: its panels from the catalog, put on the room to be seen in 3D
async function draftRead(d) {
  draftShow('busy');
  let rc = null;
  try { rc = await designRecipe(d.photo); } catch (e) { console.error(e); }
  if (!rc) { if (draftDesign === d) draftShow(''); return; }
  d.rc = rc;
  const r = R();
  remember();
  recipeOn(r, rc, sel.wi);
  if (PROFS[rc.prof]) prj.prof = rc.prof;
  sel.zi = -1;
  changed('walls');
  Object.assign(d, roomDesign(), { rc });
  const shot = await designShot() || designURL(d);
  if (draftDesign === d) draftShot = shot;
  if (S.designs.includes(d)) saveSettings();
  if (draftDesign === d) draftShow('dsMatched');
}
byId('dsSave').addEventListener('click', () => {
  const d = draftDesign;
  if (!d) return;
  d.name = byId('dsName').value.trim() || t('designN', { n: S.designs.length + 1 });
  S.designs.unshift(d);
  draftDesign = null;
  saveSettings();
  byId('dlgDesign').close();
  renderDesign();
  byId('presets').scrollLeft = 0;
  toast(t('designSaved'));
});
byId('dsName').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); byId('dsSave').click(); } });
byId('ds3d').addEventListener('click', () => { const d = draftDesign; if (!d) return; delete d.photo; d.img = draftShot; draftShow(); });

/* ---------------- a design in a picture, matched to the shop's catalog ----------------
   In the Claude app Claude looks at the picture and picks the products. Anywhere else the picture is read by its
   colours: the middle of the wall in it gives the accent panels, its sides the slats (if they are striped up and
   down) or panels, its far edges the calm panel for the other walls, the bottom the floor. */
const toLab = (r, g, b) => {
  const f = v => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; };
  const R0 = f(r), G0 = f(g), B0 = f(b);
  const x = (0.4124 * R0 + 0.3576 * G0 + 0.1805 * B0) / 0.9505, y = 0.2126 * R0 + 0.7152 * G0 + 0.0722 * B0, z = (0.0193 * R0 + 0.1192 * G0 + 0.9505 * B0) / 1.089;
  const h = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  return [116 * h(y) - 16, 500 * (h(x) - h(y)), 200 * (h(y) - h(z))];
};
const hexLab = c => toLab(parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16));
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// for a picture: the light's own brightness and tint count less than the colour itself
const dLook = (a, b) => Math.hypot((a[0] - b[0]) * (a[0] > 45 && b[0] > 45 ? 0.5 : 1), (a[1] - b[1]) * 1.2, (a[2] - b[2]) * 1.2);
const median = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
// a part of a picture: its usual colour (Lab), how striped up and down, how busy
function partOf(g, W, H, [x0, y0, x1, y1]) {
  const X = Math.round(x0 * W), Y = Math.round(y0 * H), w = Math.max(2, Math.round((x1 - x0) * W)), h = Math.max(2, Math.round((y1 - y0) * H));
  const d = g.getImageData(X, Y, w, h).data, Ls = [], As = [], Bs = [];
  let gx = 0, gy = 0;
  const lum = i => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, c = toLab(d[i], d[i + 1], d[i + 2]);
    Ls.push(c[0]); As.push(c[1]); Bs.push(c[2]);
    if (x + 1 < w) gx += Math.abs(lum(i) - lum(i + 4));
    if (y + 1 < h) gy += Math.abs(lum(i) - lum(i + w * 4));
  }
  // sp: how far its bright streaks stand out (marble veins far, wood grain little)
  const Lsort = Ls.slice().sort((x, y) => x - y), q = k => Lsort[Math.min(Lsort.length - 1, Math.floor(Lsort.length * k))];
  return { c: [median(Ls), median(As), median(Bs)], st: (gx + 1) / (gy + 1), busy: (gx + gy) / (w * h), sp: q(0.95) - q(0.5) };
}
// a product's usual colour, off its own picture (kept)
const lookCache = new Map();
async function lookOf(p) {
  if (lookCache.has(p.id)) return lookCache.get(p.id);
  let src = null;
  try { src = p.img ? await loadImage(p.img) : productCanvas(p, 'sw'); } catch (e) { src = null; }
  let c = null, sp = 0;
  if (src && (src.width || src.naturalWidth)) {
    const cv = document.createElement('canvas'); cv.width = 24; cv.height = 40;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(src, 0, 0, 24, 40);
    const pt = partOf(g, 24, 40, [0, 0, 1, 1]);
    c = pt.c; sp = pt.sp;
  } else if (p.tex && p.tex.c && /^#[0-9a-f]{6}$/i.test(p.tex.c[0])) c = hexLab(p.tex.c[0]);
  const look = { c: c || [70, 0, 10], sp, kind: texKind(p) };
  lookCache.set(p.id, look);
  return look;
}
async function photoRecipe(url) {
  const im = await loadImage(url), W = 128, H = Math.max(32, Math.round(128 * im.naturalHeight / im.naturalWidth));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0, W, H);
  // the light's tint taken away: the brightest of each colour is made equal (warm lamps make white look cream)
  const img = g.getImageData(0, 0, W, H), px = img.data, ref = [0, 1, 2].map(k => { const v = []; for (let i = k; i < px.length; i += 4) v.push(px[i]); v.sort((x, y) => x - y); return v[Math.floor(v.length * 0.98)] || 255; });
  const top = Math.max(...ref), mul = ref.map(v => Math.min(1.6, top / Math.max(1, v)));
  for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) px[i + k] = Math.min(255, px[i + k] * mul[k]);
  g.putImageData(img, 0, 0);
  // the middle high up (a TV usually hangs lower), the sides, the far edges, the floor
  // the middle in two halves: a joint between two panels down the very middle is no grain
  const m1 = partOf(g, W, H, [0.38, 0.12, 0.48, 0.34]), m2 = partOf(g, W, H, [0.52, 0.12, 0.62, 0.34]), m0 = partOf(g, W, H, [0.38, 0.12, 0.62, 0.34]);
  const mid = { ...m0, st: Math.min(m1.st, m2.st) };
  const sides = [partOf(g, W, H, [0.16, 0.14, 0.32, 0.6]), partOf(g, W, H, [0.68, 0.14, 0.84, 0.6])];
  const edges = [partOf(g, W, H, [0, 0.15, 0.04, 0.6]), partOf(g, W, H, [0.96, 0.15, 1, 0.6])];
  const floor = partOf(g, W, H, [0.25, 0.9, 0.75, 0.99]);
  const panels = S.catalog.filter(p => p.type === 'panel'), slats = S.catalog.filter(p => p.type === 'slat');
  if (!panels.length) return null;
  const looks = new Map();
  for (const p of S.catalog) looks.set(p.id, await lookOf(p));
  const PAT = ['marble', 'onyx', 'stone', 'wood', 'photo', 'mirror'];
  // nearest by colour; a busy part wants a patterned panel, a calm one a plain panel
  const best = (part, list) => {
    let top = null, sc = Infinity;
    for (const p of list) {
      const lk = looks.get(p.id), pat = PAT.includes(lk.kind);
      // wood runs up and down, stone does not
      const grain = !pat || part.busy <= 3.2 ? 0 : lk.kind === 'wood' ? (part.st < 1.25 ? 8 : 0) : (part.st > 1.4 ? 8 : 0);
      const s = dLook(part.c, lk.c) + (part.busy > 3.2 ? (pat ? 0 : 14) : (pat ? 8 : 0)) + grain + Math.abs((part.sp || 0) - (lk.sp || 0)) * 0.25;
      if (s < sc) { sc = s; top = p; }
    }
    return top;
  };
  const c = best(mid, panels);
  // a side striped up and down: slats
  const sd = sides.reduce((a, b) => a.busy * a.st >= b.busy * b.st ? a : b);
  const striped = sd.st > 1.5 && sd.busy > 2.5;
  const s = striped && slats.length ? best(sd, slats) : (dE(sd.c, mid.c) < 12 ? c : best(sd, panels));
  // the calmer far edge: another wall seen from the side
  const ed = edges.reduce((a, b) => a.busy <= b.busy ? a : b);
  const b = best({ ...ed, busy: Math.min(ed.busy, 3) }, panels.filter(p => p !== c && looks.get(p.id).kind !== 'mirror'));
  // the floor and the paint nearest to what is seen
  const flc = k => { const F = FLOORS[k], cs = F.c || (F.tex && F.tex.c) || ['#cdb08a']; const a = hexLab(cs[0]), z = hexLab(cs[1] || cs[0]); return F.plank ? a.map((v, i) => (v + z[i]) / 2) : a; };
  const floorK = Object.keys(FLOORS).reduce((a, k) => dLook(floor.c, flc(k)) < dLook(floor.c, flc(a)) ? k : a, 'lam-oak');
  const paint = PAINTS.reduce((a, x) => dLook(ed.c, hexLab(x)) < dLook(ed.c, hexLab(a)) ? x : a, PAINTS[0]);
  // the profile: gold with gold veins or dark panels, black with light wood, silver with white
  const lc = lumOf(c), kc = texKind(c), vein = c.tex && c.tex.c && /^#[0-9a-f]{6}$/i.test(c.tex.c[1] || '') ? hexLab(c.tex.c[1])[2] : 0;
  const prof = kc === 'wood' ? (lc < 0.4 ? 'gold' : 'black') : lc < 0.35 || vein > 18 ? 'gold' : lc > 0.8 ? 'silver' : warmOf(c) ? 'gold' : 'silver';
  return { c: c.id, s: (s || c).id, b: (b || c).id, prof, floor: floorK, paint };
}
async function claudeRecipe(url) {
  const L = AI_LANG[getLang()] || AI_LANG.kk;
  const cat = S.catalog.map(p => `${p.id} | ${p.type === 'slat' ? '3D slat' : 'panel'} | ${tx(p.name)} | ${p.img ? 'photo of the real product' : `${(p.tex && p.tex.k) || 'solid'} ${((p.tex && p.tex.c) || []).join(' ')}`}`).join('\n');
  const prompt = `The client likes the interior in the attached picture. Recreate its wall design with ONLY products from the wall-panel shop's catalog below, as close to the picture as the catalog allows.
"c" — the panels in the middle of the feature wall (behind the TV or the bed head); "s" — what covers its two sides (a 3D slat if there are vertical slats there, else a panel); "b" — a calm panel for the other walls, in the picture's tone; "prof" — the colour of the thin metal lines between the panels: gold, silver, black or white (as in the picture, else what suits); "floor": one of ${AI_FLOORS.join(', ')}; "paint": #rrggbb for plain wall parts; "name": 1-3 words in ${L}.
Catalog (id | kind | name | look):
${cat}
Answer only JSON: {"c":"id","s":"id","b":"id","prof":"gold","floor":"lam-oak","paint":"#efebe4","name":""}`;
  const x = await ai.fn.json(prompt, { images: [dataFile(url, 'design.jpg')], modelTier: 'complex' });
  const ok = id => typeof id === 'string' && prodById(id) ? id : '';
  if (!x || !ok(x.c)) return null;
  return { c: ok(x.c), s: ok(x.s) || ok(x.c), b: ok(x.b) || ok(x.c), prof: PROFS[x.prof] ? x.prof : 'gold', floor: FLOORS[x.floor] ? x.floor : 'lam-oak', paint: /^#[0-9a-f]{6}$/i.test(x.paint || '') ? x.paint : '#efebe4' };
}
// Claude where it is here, the colours otherwise (or when Claude cannot)
async function designRecipe(url) {
  if (ai.fn) { try { const rc = await claudeRecipe(url); if (rc) return rc; } catch (e) { console.error(e); } }
  return photoRecipe(url);
}

/* ---------------- designs for any room: recipes ----------------
   A recipe: c — the middle of the accent wall, s — its sides, b — the other walls, the profile, floor and paint.
   The ready designs are recipes; more are made from the catalog, Claude can make them too. */
const texKind = p => p.img ? 'photo' : (p.tex && p.tex.k) || 'solid';
// how light a product is, 0…1 (an uploaded photo: middling)
function lumOf(p) {
  const c = p && !p.img && p.tex && p.tex.c && p.tex.c[0];
  if (!c || !/^#[0-9a-f]{6}$/i.test(c)) return 0.55;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const warmOf = p => { const c = p && p.tex && p.tex.c && p.tex.c[0]; if (!c || !/^#[0-9a-f]{6}$/i.test(c)) return true; const r = parseInt(c.slice(1, 3), 16), b = parseInt(c.slice(5, 7), 16); return r >= b; };
const presetRecipes = () => PRESETS.filter(ps => prodById(ps.c) && !S.hidePs.includes(ps.id)).map(ps => ({ ...ps, name: t('ps_' + ps.id) }));
// new combinations out of the shop's own catalog: the shop's photographed panels first
function autoRecipes(n, seed, skip = new Set()) {
  let a = seed | 0;
  const rnd = () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const pick = l => l[Math.floor(rnd() * l.length)];
  const P = S.catalog.filter(p => p.type === 'panel'), SL = S.catalog.filter(p => p.type === 'slat');
  const C = P.filter(p => ['photo', 'marble', 'onyx', 'mirror', 'wood', 'stone'].includes(texKind(p)));
  const B = P.filter(p => ['solid', 'fabric', 'wood', 'stone'].includes(texKind(p)) && lumOf(p) > 0.55);
  const Sd = SL.length ? SL : P.filter(p => texKind(p) === 'wood');
  const own = C.filter(p => p.img);
  if (!C.length) return [];
  const out = [];
  for (let k = 0; out.length < n && k < 200; k++) {
    const c = own.length && rnd() < 0.5 ? pick(own) : pick(C), bl = B.filter(x => x !== c), b = bl.length ? pick(bl) : c;
    // dark slats with a dark middle, light ones with a light middle, any with wood
    const sl = Sd.filter(x => x !== c && (texKind(c) === 'wood' || Math.abs(lumOf(x) - lumOf(c)) < 0.5)), s = sl.length ? pick(sl) : Sd.length ? pick(Sd) : b;
    const key = [c.id, s.id, b.id].join();
    if (skip.has(key)) continue;
    skip.add(key);
    const lc = lumOf(c), kc = texKind(c);
    const prof = kc === 'wood' ? (lc < 0.4 ? 'gold' : 'black') : lc < 0.35 ? 'gold' : warmOf(c) ? 'gold' : 'silver';
    const floor = lc < 0.35 ? pick(['lam-oak', 'tile-white', 'lam-grey']) : pick(['lam-oak', 'lam-walnut', 'tile-white', 'lam-oak']);
    const paint = lc < 0.35 ? pick(['#d2d5d3', '#efebe4']) : pick(['#efebe4', '#e4dac9']);
    out.push({ id: 'a' + key, c: c.id, s: s.id, b: b.id, prof, floor, paint, name: tx(c.name).split(',')[0] || c.code || '' });
  }
  return out;
}
// the accent wall of a drawn room: the widest free one (doors count more than windows); the first wall,
// where the TV stands, a little more
function accentWall(r) {
  let best = 0, bs = -Infinity;
  r.walls.forEach((w, wi) => {
    const s = wallLen(r, wi) - w.open.reduce((a, o) => a + num(o.w) * (o.t === 'door' ? 2 : 1.2), 0) + (wi === 0 ? 0.8 : 0);
    if (s > bs) { bs = s; best = wi; }
  });
  return best;
}
// the accent wall's zones: whole panels in the middle (two on a wide wall), slats either side
function accentZones(rc, width) {
  const have = x => prodById(x) ? x : '';
  const c = width >= 3.6 ? 2.44 : width >= 2.4 ? 1.22 : 0, side = (width - c) / 2;
  return c && side > 0.15 ? [{ w: fm(side), mat: have(rc.s) }, { w: fm(c), mat: have(rc.c) }, { mat: have(rc.s) }] : [{ mat: have(rc.c) }];
}
// a recipe on the room: wi — the accent wall
function recipeOn(r, rc, wi) {
  r.walls.forEach((w, k) => {
    w.zones = k === wi ? accentZones(rc, wallLen(r, k)) : [{ mat: prodById(rc.b) ? rc.b : '' }];
    w.h = '';
  });
  if (FLOORS[rc.floor]) r.floor = rc.floor;
  if (rc.paint) r.paint = rc.paint;
}

/* ---------------- "Design for me": new designs for the room, with their 3D pictures ---------------- */
const au = { list: [], shots: new Map(), busy: false, seed: 1, skip: new Set(), hint: '', ai: '', err: '', run: null, t0: 0, tick: 0, cur: '', done: 0 };
// the wall the recipe's accent goes on in this room
const accentOf = (r, rc) => Number.isInteger(rc.wi) && rc.wi >= 0 && rc.wi < r.walls.length ? rc.wi : accentWall(r);
function renderAuto() {
  const box = byId('autoD');
  if (!box) return;
  const can = ai.fn && au.ai !== 'busy';
  let h = `<div class="aurow"><button type="button" class="btn aibtn" data-act="autod"${au.busy ? ' disabled' : ''}>${IC.spark}<span>${esc(t('autoD'))}</span></button>`
    + (ai.fn ? `<button type="button" class="btn" data-act="autoai"${can && !au.busy ? '' : ' disabled'}>${IC.spark}<span>${esc(t('autoAI'))}</span></button>` : '') + '</div>';
  if (ai.fn) h += `<label class="aihint"><span>${esc(t('autoWish'))}</span><input id="auhint" value="${esc(au.hint)}" placeholder="${esc(t('autoWishPh'))}" maxlength="300" autocomplete="off"></label>`;
  if (au.ai === 'busy') h += `<div class="aist"><i class="spin"></i><span id="autime">${esc(t('autoAIWork', { s: Math.round((Date.now() - au.t0) / 1000) }))}</span><button type="button" class="btn" data-act="autostop">${esc(t('aiStop'))}</button></div>`;
  else if (au.busy) h += `<div class="aist"><i class="spin"></i><span>${esc(t('autoWork', { n: au.done, m: au.list.length }))}</span></div>`;
  if (au.err) h += `<p class="fwarn">${esc(au.err)}</p>`;
  if (au.list.length) {
    h += `<div class="sw presets aulist">${au.list.map(rc => `<button type="button" data-act="auapply" data-v="${esc(rc.id)}"${au.cur === rc.id ? ' class="on"' : ''}><img src="${esc(au.shots.get(rc.id) || presetURL(rc))}" alt=""><span>${esc(rc.name || '')}</span></button>`).join('')}</div>`;
    const idea = (au.list.find(x => x.id === au.cur) || {}).idea;
    if (idea) h += `<p class="ainote">${esc(idea)}</p>`;
  } else h += `<p class="hint">${esc(t('autoHint'))}</p>`;
  box.innerHTML = h;
}
// the room with the recipe on it, as the 3D view shows it: a picture for the card
async function variantShot(rc) {
  if (!r3d || r3dState !== 'ok' || r3d.photoing || !calc) return null;
  const r = clone(R());
  recipeOn(r, rc, accentOf(r, rc));
  const p = { ...prj, rooms: [r], cur: 0, prof: PROFS[rc.prof] ? rc.prof : prj.prof };
  r3d.update(r, calcProject(p, S).rooms[0], { sel: -1, prof: p.prof });
  await new Promise(res => requestAnimationFrame(res));
  try { return await thumbOf(r3d.shot()); } catch (e) { return null; }
}
async function auShots() {
  au.busy = true; au.done = 0;
  renderAuto();
  if (r3d && r3d.lastView === 'top') r3d.view('in', null, true);
  for (const rc of au.list) {
    if (!au.shots.has(rc.id)) { const u = await variantShot(rc); if (u) au.shots.set(rc.id, u); }
    au.done++;
    renderAuto();
  }
  au.busy = false;
  update3D();
  renderAuto();
}
function autoDesign() {
  if (au.busy) return;
  let list = autoRecipes(4, au.seed++, au.skip);
  // a small catalog runs out of new combinations: the ready designs then
  if (list.length < 4) list = list.concat(presetRecipes().filter(p => !list.some(x => x.id === p.id))).slice(0, 4);
  au.list = list; au.err = ''; au.cur = '';
  auShots();
}
function applyRecipe(rc) {
  const r = R();
  remember();
  const wi = accentOf(r, rc);
  recipeOn(r, rc, wi);
  if (PROFS[rc.prof]) prj.prof = rc.prof;
  sel = { wi, zi: -1 };
  au.cur = rc.id;
  changed('walls');
  renderAuto();
}
const AI_FLOORS = Object.keys(FLOORS);
// Claude designs the room out of the shop's catalog (the client's photo and wishes, if there are)
async function autoAI() {
  if (!ai.fn || au.ai === 'busy' || au.busy) return;
  const r = R(), L = AI_LANG[getLang()] || AI_LANG.kk, ctl = new AbortController();
  const walls = r.walls.map((w, wi) => `${wi + 1}: ${fm(wallLen(r, wi))} m${w.open.length ? ' (' + w.open.map(o => `${o.t === 'door' ? 'door' : 'window'} ${fm(o.w)} m`).join(', ') + ')' : ''}`).join('; ');
  const cat = S.catalog.map(p => `${p.id} | ${p.type === 'slat' ? '3D slat' : 'panel'} | ${tx(p.name)} | ${p.img ? 'photo of the real product' : `${(p.tex && p.tex.k) || 'solid'} ${((p.tex && p.tex.c) || []).join(' ')}`} | ${num(p.price)}`).join('\n');
  const photo = phd.file || ai.files[0] || null;
  const prompt = `You are an interior designer for a shop that sells and fits wall panels (panels that look like marble, onyx, wood, stone, fabric or mirror, and 3D slats). Suggest 3 clearly different designs for this room using ONLY products from the shop's catalog below.
Room: ${t('room_' + r.type)}, ceiling ${fm(r.H)} m, walls in order round the room — ${walls}.
${photo ? 'Attached is a photo of the client\'s room as it is now: take its light, windows and feel into account.\n' : ''}${au.hint.trim() ? `The client wants: «${au.hint.trim()}» — follow this first.\n` : ''}
Each design: an accent wall — its middle gets whole panels "c", its two sides "s" (3D slats look best there); every other wall gets "b" (calm, usually light); "prof" — the colour of the aluminium profiles between panels: gold, silver, black or white; "floor": one of ${AI_FLOORS.join(', ')}; "paint": #rrggbb for the wall parts without panels; "accent": the number of the accent wall — the widest wall without a door, where a TV or a bed head would stand.
Make the designs differ: for example light and calm, dark and rich, warm wood. "name": 1-3 words, "idea": one short sentence for the client; both in ${L}.
Catalog (id | kind | name | look | price):
${cat}
Answer only JSON: {"designs":[{"name":"","idea":"","accent":1,"c":"id","s":"id","b":"id","prof":"gold","floor":"lam-oak","paint":"#efebe4"}]}`;
  Object.assign(au, { ai: 'busy', run: ctl, t0: Date.now(), err: '' });
  clearInterval(au.tick);
  au.tick = setInterval(() => { const el = byId('autime'); if (el) el.textContent = t('autoAIWork', { s: Math.round((Date.now() - au.t0) / 1000) }); }, 1000);
  renderAuto();
  try {
    const d = await ai.fn.json(prompt, { ...(photo ? { images: [photo] } : {}), modelTier: 'complex', signal: ctl.signal });
    const ok = id => typeof id === 'string' && prodById(id) ? id : '';
    const calm = (S.catalog.find(p => p.type === 'panel' && texKind(p) === 'solid' && lumOf(p) > 0.6) || {}).id || '';
    const list = (d && Array.isArray(d.designs) ? d.designs : []).slice(0, 4).map((x, i) => ({
      id: 'ai' + Date.now() + i, name: String(x.name || '').slice(0, 40), idea: String(x.idea || '').slice(0, 300),
      c: ok(x.c), s: ok(x.s) || ok(x.c), b: ok(x.b) || calm, prof: PROFS[x.prof] ? x.prof : 'gold',
      floor: FLOORS[x.floor] ? x.floor : 'lam-oak', paint: /^#[0-9a-f]{6}$/i.test(x.paint || '') ? x.paint : '#efebe4',
      wi: Number.isInteger(x.accent) ? x.accent - 1 : null
    })).filter(x => x.c);
    if (!list.length) throw { code: 'no_design' };
    au.ai = 'done'; au.list = list; au.cur = '';
    clearInterval(au.tick);
    auShots();
  } catch (e) {
    au.ai = '';
    const c = e && e.code;
    if (c !== 'cancelled') au.err = c === 'rate_limited' ? t('aiBusy') : c === 'image_rejected' ? t('aiImg') : c === 'session_expired' ? t('aiSign') : t('aiErr');
  } finally {
    clearInterval(au.tick);
    if (au.run === ctl) au.run = null;
    renderAuto();
  }
}

/* ---------------- panels on the client's own photo ----------------
   Each wall of the photo is a quad (its corners on the picture); the panels follow it in perspective, the photo's
   light stays on them. Windows and doors marked on it stay as they are. */
const phd = { url: '', file: null, W: 0, H: 0, img: null, walls: [], holes: [], floors: [], Lf: null, sel: null, orig: false, src: null, L: null, k: 1, raf: 0, prof: 'gold', Hm: 2.8, ai: '', aiErr: '', run: null, t0: 0, tick: 0, tex: new Map(), cur: '' };
let PH = null;
const PH_M = 0.1; // the margin round the photo where corners can go, part of its size
const phShots = new Map(); // room id → the photo with panels, for the estimate
const loadImage = url => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
async function phOpen(file) {
  try {
    PH = PH || await import('./photo.js');
    const p = await shrinkPhoto(file, 1600), im = await loadImage(p.url);
    Object.assign(phd, { url: p.url, file, img: im, W: im.naturalWidth, H: im.naturalHeight, walls: [], holes: [], floors: [], est: null, sel: null, orig: false, aiErr: '', cur: '', prof: prj.prof, Hm: num(R().H) || 2.8 });
    phd.tex.clear();
    Object.assign(gpt, { chat: '', url: '', err: '' });
  } catch (e) { toast(t('badFile')); return; }
  byId('dlgPh').showModal();
  renderPhTools();
  requestAnimationFrame(() => {
    phFit();
    // Claude finds the walls when it is here; else one wall to start with
    if (ai.fn) phFind(); else { phAddWall(); phRecipe(au.list[0] || presetRecipes()[0]); phSvg(); phDraw(); renderPhTools(); }
  });
}
function phFit() {
  const box = byId('phBox'), wrap = byId('phWrap');
  if (!phd.img || !wrap.clientWidth) return;
  const maxH = Math.max(220, innerHeight * (innerWidth < 700 ? 0.46 : 0.58));
  const M = 1 + 2 * PH_M;
  let w = wrap.clientWidth / M, h = w * phd.H / phd.W;
  if (h * M > maxH) { h = maxH / M; w = h * phd.W / phd.H; }
  const px = Math.min(phd.W, Math.round(w * Math.min(2, devicePixelRatio || 1))), cv = byId('phCv');
  phd.k = px / phd.W;
  cv.width = px; cv.height = Math.max(1, Math.round(phd.H * phd.k));
  box.style.width = w + 'px'; box.style.height = h + 'px';
  box.style.margin = `${h * PH_M}px ${w * PH_M}px`;
  const sv = byId('phSvg'), mx = phd.W * PH_M, my = phd.H * PH_M;
  sv.setAttribute('viewBox', `${-mx} ${-my} ${phd.W + 2 * mx} ${phd.H + 2 * my}`);
  Object.assign(sv.style, { left: -w * PH_M + 'px', top: -h * PH_M + 'px', width: w * M + 'px', height: h * M + 'px' });
  const g = cv.getContext('2d');
  g.drawImage(phd.img, 0, 0, cv.width, cv.height);
  phd.src = g.getImageData(0, 0, cv.width, cv.height);
  phd.L = PH.lightMap(phd.src, Math.max(4, Math.round(cv.width / 160)));
  phd.Lf = PH.lightMap(phd.src, Math.max(2, Math.round(cv.width / 320)), 1, 1);
  phd.tex.clear();
  phDraw(); phSvg();
}
// the wall's real width: typed, or worked out from its shape on the photo and the ceiling height
function phWidth(w) {
  const m = num(w.m);
  if (m >= 0.3) return m;
  const a = PH && PH.quadAspect(w.q, phd.W, phd.H);
  return a ? Math.round(a * phd.Hm * 10) / 10 : 3;
}
// the wall's picture: its zones side by side, panels and slats to scale, the profiles between them
function phTex(w, k) {
  if (!w.zones.some(z => prodById(z.mat))) return null;
  const wm = Math.max(0.3, phWidth(w)), q = w.q;
  const pu = (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2 * k;
  const tw = Math.max(32, Math.min(2048, Math.round(pu * 1.3))), key = JSON.stringify([w.zones, wm, phd.Hm, phd.prof, tw, S.edgeTop]);
  if (phd.tex.has(key)) return phd.tex.get(key);
  const th = Math.max(16, Math.min(4096, Math.round(tw * phd.Hm / wm))), ppm = tw / wm;
  const cv = document.createElement('canvas'); cv.width = tw; cv.height = th;
  const g = cv.getContext('2d'), pc = PROFS[phd.prof] || PROFS.gold, line = Math.max(1, 0.012 * ppm);
  const tot = w.zones.reduce((a, z) => a + (num(z.f) || 0), 0) || 1;
  let x = 0, wait = false;
  const zs = w.zones.map(z => { const x0 = x; x += (num(z.f) || 0) / tot * tw; return { x0, x1: x, p: prodById(z.mat) }; });
  for (const z of zs) {
    if (!z.p) continue;
    const src = productCanvas(z.p, 'full', () => { phd.tex.clear(); phSoon(); });
    if (src.wait) wait = true;
    const [mw, mh] = texSize(z.p), sw = mw * ppm, sh = mh * ppm;
    g.save(); g.beginPath(); g.rect(z.x0, 0, z.x1 - z.x0, th); g.clip();
    for (let xx = z.x0; xx < z.x1; xx += sw) for (let yy = 0; yy < th; yy += sh) g.drawImage(src, xx, yy, sw + 0.5, sh + 0.5);
    g.fillStyle = pc;
    if (z.p.type === 'panel') for (let xx = z.x0 + sw; xx < z.x1 - line; xx += sw) g.fillRect(xx - line / 2, 0, line, th);
    if (S.edgeTop) g.fillRect(z.x0, 0, z.x1 - z.x0, line * 1.3);
    g.restore();
  }
  g.fillStyle = pc;
  zs.forEach((z, i) => { if (i && (z.p || zs[i - 1].p)) g.fillRect(z.x0 - line / 2, 0, line, th); });
  const data = g.getImageData(0, 0, tw, th);
  if (!wait) { if (phd.tex.size > 40) phd.tex.clear(); phd.tex.set(key, data); }
  return data;
}
function phDraw() {
  const cv = byId('phCv');
  if (!phd.src || !cv) return;
  const g = cv.getContext('2d'), k = phd.k, sc = q => q.map(([x, y]) => [x * k, y * k]);
  if (phd.orig) { g.putImageData(phd.src, 0, 0); return; }
  const sf = phSurfaces(k);
  g.putImageData(sf.list.length ? PH.renderPhoto(phd.src, sf.list, sf.holes, phd.L, { block: sf.block, fine: phd.Lf }) : phd.src, 0, 0);
}
// what goes on the photo at scale k: the floor first, the walls over it
function phSurfaces(k) {
  const sc = q => q.map(([x, y]) => [x * k, y * k]), list = [];
  if (phd.floors.some(f => FLOORS[f.mat])) {
    const rw = phRefWall();
    let fm = rw && PH.floorMap(sc(rw.q), phd.Hm, phd.W * k, phd.H * k);
    for (const f of phd.floors) {
      if (!FLOORS[f.mat]) continue;
      let m = fm;
      // the wall drawn badly (the floor comes out behind it or above the horizon): the floor's own corners then
      const ok = m && [[0.5, 0.97], [0.15, 0.9], [0.85, 0.9]].every(([u, v]) => {
        const [x, y] = PH.apply3(PH.squareToQuad(sc(f.q)), u, v), d = m[6] * x + m[7] * y + m[8];
        return d > 0 && (m[3] * x + m[4] * y + m[5]) / d < 0.8;
      });
      if (!ok) m = null;
      if (!m) {
        // no wall to go by: the floor's own corners, a room 4 m wide; b ≤ 0 in front of its far edge
        const A = PH.quadAspect(f.q, phd.W, phd.H) || 1, i = PH.invert3(PH.squareToQuad(sc(f.q))), D = Math.min(10, 4 / A);
        m = i && [i[0] * 4, i[1] * 4, i[2] * 4, (i[3] - i[6]) * D, (i[4] - i[7]) * D, (i[5] - i[8]) * D, i[6], i[7], i[8]];
      }
      if (m) list.push({ q: sc(f.q), tex: phFloorTex(f.mat), fm: m, size: FLOORS[f.mat].size, wrap: true });
    }
  }
  for (const w of phd.walls) { const tex = phTex(w, k); if (tex) list.push({ q: sc(w.q), tex }); }
  return { list, block: phd.walls.map(w => sc(w.q)), holes: phd.holes.map(h => sc(h.q)) };
}
function phFloorTex(id) {
  const key = 'fl:' + id;
  if (!phd.tex.has(key)) { const cv = floorCanvas(id); phd.tex.set(key, PH.mips(cv.getContext('2d').getImageData(0, 0, cv.width, cv.height))); }
  return phd.tex.get(key);
}
// the wall the floor is laid from: the one straight ahead, else the biggest facing the camera
function phRefWall() {
  let best = null, bs = -Infinity;
  for (const w of phd.walls) { const a = (w.ahead ? 1e12 : 0) + PH.clipArea(w.q, phd.W, phd.H) * PH.facing(w.q) ** 2; if (a > bs) { bs = a; best = w; } }
  return best;
}
// the floor: from the foot of the walls down to the bottom of the photo
function phAddFloor() {
  if (!phd.floors.length) {
    const W = phd.W, H = phd.H, w = phRefWall();
    let yl = H * 0.72, yr = H * 0.72;
    if (w) { const [, , br, bl] = w.q, k = (br[1] - bl[1]) / ((br[0] - bl[0]) || 1); yl = bl[1] - k * bl[0]; yr = yl + k * W; }
    const cl = y => Math.min(H * 0.97, Math.max(H * 0.35, y - H * 0.03));
    const rc = [...au.list, ...presetRecipes()].find(x => x.id === phd.cur);
    phd.floors.push({ q: [[0, cl(yl)], [W, cl(yr)], [W, H], [0, H]], mat: rc && FLOORS[rc.floor] ? rc.floor : 'lam-oak' });
  }
  phd.sel = ['f', 0];
}
const phSoon = () => { if (!phd.raf) phd.raf = requestAnimationFrame(() => { phd.raf = 0; phDraw(); }); };
// the outlines over the photo: walls with their numbers, windows and doors dashed, the chosen one's corners
function phSvg() {
  const s = byId('phSvg');
  if (!s || !phd.W) return;
  const mx = phd.W * PH_M, my = phd.H * PH_M, k = (phd.W + 2 * mx) / (s.clientWidth || phd.W), R0 = (s.clientWidth < 520 ? 8.5 : 11) * k, on = (tp, i) => phd.sel && phd.sel[0] === tp && phd.sel[1] === i;
  // a corner far outside the photo: its handle at the edge of the margin, dragging brings it in
  const inV = ([x, y]) => [Math.min(phd.W + mx * 0.92, Math.max(-mx * 0.92, x)), Math.min(phd.H + my * 0.92, Math.max(-my * 0.92, y))];
  const pts = q => q.map(p => p.map(v => v.toFixed(1)).join(',')).join(' '), mid = q => [q.reduce((a, p) => a + p[0], 0) / 4, q.reduce((a, p) => a + p[1], 0) / 4];
  // the margin, shaded: corners may go there
  let h = `<path class="phm" fill-rule="evenodd" d="M${-mx} ${-my}H${phd.W + mx}V${phd.H + my}H${-mx}Z M0 0V${phd.H}H${phd.W}V0Z"/>`;
  phd.floors.forEach((f, i) => {
    const [cx, cy] = inV([(f.q[2][0] + f.q[3][0]) / 2 * 0.5 + (f.q[0][0] + f.q[1][0]) / 2 * 0.5, Math.min(phd.H - R0 * 2, (f.q[2][1] + f.q[3][1]) / 2 * 0.4 + (f.q[0][1] + f.q[1][1]) / 2 * 0.6)]);
    h += `<polygon class="phf${on('f', i) ? ' on' : ''}" data-pm="f:${i}" points="${pts(f.q)}"/>`
      + `<g class="phn fl${on('f', i) ? ' on' : ''}" data-pm="f:${i}"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R0 * 1.35).toFixed(1)}"/><text x="${cx.toFixed(1)}" y="${(cy + R0 * 0.5).toFixed(1)}" font-size="${(R0 * 1.4).toFixed(1)}">${esc(t('phFloor').slice(0, 1))}</text></g>`;
  });
  phd.walls.forEach((w, i) => {
    const [cx, cy] = inV(mid(w.q));
    h += `<polygon class="phw${on('w', i) ? ' on' : ''}" data-pm="w:${i}" points="${pts(w.q)}"/>`
      + `<g class="phn${on('w', i) ? ' on' : ''}" data-pm="w:${i}"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R0 * 1.35).toFixed(1)}"/><text x="${cx.toFixed(1)}" y="${(cy + R0 * 0.5).toFixed(1)}" font-size="${(R0 * 1.4).toFixed(1)}">${i + 1}</text></g>`;
  });
  phd.holes.forEach((o, i) => { h += `<polygon class="phh${on('h', i) ? ' on' : ''}" data-pm="h:${i}" points="${pts(o.q)}"/>`; });
  const it = phItem();
  if (it) it.q.forEach((p, c) => {
    const [x, y] = inV(p);
    h += `<g class="phc" data-pc="${phd.sel[0]}:${phd.sel[1]}:${c}"><circle class="fh" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(R0 * 2.6).toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R0.toFixed(1)}"/></g>`;
  });
  s.innerHTML = h;
}
const phList = tp => tp === 'w' ? phd.walls : tp === 'f' ? phd.floors : phd.holes;
const phItem = () => phd.sel && phList(phd.sel[0])[phd.sel[1]];
function renderPhTools() {
  const box = byId('phTools');
  if (!box) return;
  const it = phItem(), w = it && phd.sel[0] === 'w' ? it : null, busy = phd.ai === 'busy';
  let h = `<div class="phrow">
    <button type="button" class="btn" data-act="phaddw">${IC.plus}<span>${esc(t('phWall'))}</span></button>
    <button type="button" class="btn" data-act="phaddh">${IC.win}<span>${esc(t('phHole'))}</span></button>
    <button type="button" class="btn" data-act="phaddf">${IC.floor}<span>${esc(t('phFloor'))}</span></button>
    ${it ? `<button type="button" class="btn" data-act="phdel">${IC.trash}<span>${esc(t('remove'))}</span></button>` : ''}
    <button type="button" class="btn" id="phOrig">${IC.eye}<span>${esc(t('phBefore'))}</span></button>
    ${ai.fn && !busy ? `<button type="button" class="btn aibtn" data-act="phai">${IC.spark}<span>${esc(t('phFind'))}</span></button>` : ''}
  </div>`;
  if (busy) h += `<div class="aist"><i class="spin"></i><span id="phtime">${esc(t('phWork', { s: Math.round((Date.now() - phd.t0) / 1000) }))}</span><button type="button" class="btn" data-act="phstop">${esc(t('aiStop'))}</button></div>`;
  h += `<p class="hint">${esc(t(!phd.walls.length ? 'phHint0' : it && phd.sel[0] === 'h' ? 'phHintH' : it && phd.sel[0] === 'f' ? 'phHintF' : 'phHintW'))}</p>`;
  if (phd.aiErr) h += `<p class="fwarn">${esc(phd.aiErr)}</p>`;
  if (w) {
    h += `<div class="phwall"><b>${esc(t('wall', { n: phd.sel[1] + 1 }))}</b><label><span>${esc(t('W'))}</span><input id="phM" inputmode="decimal" value="${esc(w.m || '')}" placeholder="≈ ${fm(phWidth(w))}" autocomplete="off"><i>${esc(t('m'))}</i></label></div>`
      + `<div class="sw mini phmat"><button type="button" data-act="phmat" data-id=""${!w.zones.some(z => prodById(z.mat)) ? ' class="on"' : ''}><i class="ns"></i><span>${esc(t('noPanel'))}</span></button>`
      + S.catalog.map(p => `<button type="button" data-act="phmat" data-id="${esc(p.id)}"${w.zones.length === 1 && w.zones[0].mat === p.id ? ' class="on"' : ''} title="${esc(pname(p))}"><img src="${swatchURL(p)}" alt="" loading="lazy"><span>${esc(pname(p))}</span></button>`).join('') + '</div>';
  }
  if (it && phd.sel[0] === 'f') h += `<div class="phwall"><b>${esc(t('phFloor'))}</b></div><div class="sw mini phmat"><button type="button" data-act="phfl" data-v=""${!FLOORS[it.mat] ? ' class="on"' : ''}><i class="ns"></i><span>${esc(t('phFloorKeep'))}</span></button>`
    + Object.entries(FLOORS).map(([k, f]) => `<button type="button" data-act="phfl" data-v="${k}"${it.mat === k ? ' class="on"' : ''}><img src="${floorSwatch(k)}" alt=""><span>${esc(tx(f.n))}</span></button>`).join('') + '</div>';
  const rcs = [...au.list, ...presetRecipes()];
  if (phd.walls.length) h += `<h3>${esc(t('ideas'))}</h3><div class="sw presets phps"><button type="button" class="add" data-act="phauto"><i>${IC.spark}</i><span>${esc(t('autoD'))}</span></button>`
    + rcs.map(rc => `<button type="button" data-act="phrc" data-v="${esc(rc.id)}"${phd.cur === rc.id ? ' class="on"' : ''}><img src="${esc(presetURL(rc))}" alt=""><span>${esc(rc.name || '')}</span></button>`).join('') + '</div>';
  h += `<div class="acts2"><button type="button" class="btn pri" data-act="phsave"${phd.walls.length ? '' : ' disabled'}>${IC.down}<span>${esc(t('phSave'))}</span></button><button type="button" class="btn" data-act="phba"${phd.walls.length ? '' : ' disabled'}>${IC.split}<span>${esc(t('phBA'))}</span></button></div>`;
  // how many pieces: the walls on the photo become the room, the estimate counts them
  h += `<div class="phest"><div class="phwall"><b>${esc(t('phToEstT'))}</b><label><span>${esc(t('H'))}</span><input id="phH" inputmode="decimal" value="${esc(fm(phd.Hm))}" autocomplete="off"><i>${esc(t('m'))}</i></label></div>`
    + `<button type="button" class="btn" data-act="phest"${phd.walls.length ? '' : ' disabled'}>${IC.count}<span>${esc(t('phToEst'))}</span></button>`;
  if (phd.est) {
    const e = phd.est;
    h += `<div class="phres"><div class="facts">${[[t('panels'), e.sheets], [t('slats'), e.slats], [t('prof'), e.profs]].filter(f => f[1]).map(f => `<span>${esc(f[0])}: <b>${esc(f[1])}</b></span>`).join('')}</div>`
      + `<ul>${e.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul><p class="tot"><span>${esc(t('toPay'))}</span><b>${esc(fmt(e.total))} ${esc(t('cur'))}</b></p>`
      + (e.part.length ? `<p class="fwarn">${esc(t('phEstPart', { w: e.part.join(', ') }))}</p>` : '')
      + `<p class="hint">${esc(t('phEstNote', { h: fm(phd.Hm) }))}</p><button type="button" class="btn pri" data-act="phestopen">${esc(t('phEstOpen'))}</button></div>`;
  }
  h += '</div>' + gptBox();
  box.innerHTML = h;
}
/* the walls on the photo become the room: its plan from where the walls stand (the corners between them),
   their widths, windows and doors, the panels on them; the estimate then counts the pieces */
function phToRoom() {
  const n = phd.walls.length;
  if (!n) return false;
  const Hm = phd.Hm, fr = phd.walls.map(w => PH.wallFrame(w.q, Hm, phd.W, phd.H));
  const len = phd.walls.map(w => Math.max(0.3, phWidth(w)));
  const ang = phd.walls.slice(1).map((w, i) => PH.innerAngle(fr[i], fr[i + 1]));
  const ahead = Math.max(0, phd.walls.indexOf(phRefWall()));
  let plan = null, src = null;
  // the usual photo: the wall ahead with the walls left and right of it — a rectangle, the walls not seen as long as those seen
  if (n <= 3 && ang.every(a => a === 90) && ahead <= 1 && ahead + (n - 1 - ahead) <= 2 && (n < 3 || ahead === 1)) {
    const li = ahead > 0 ? ahead - 1 : -1, ri = ahead < n - 1 ? ahead + 1 : -1;
    const sides = [li, ri].filter(i => i >= 0).map(i => len[i]), S = sides.length ? Math.max(...sides) : num(R().W) || 3.5, F = len[ahead];
    const R0 = roomFromWalls([S, F, S, F], [90, 90, 90, 90], 1);
    if (R0) { plan = R0; src = [li, ahead, ri, -1]; }
  }
  if (!plan) {
    const R0 = n >= 2 ? roomFromWalls(len, ang.concat([90]), ahead) : roomFromWalls([len[0], num(R().W) || 3.5, len[0], num(R().W) || 3.5], [90, 90, 90, 90], 0);
    if (!R0) return false;
    plan = R0;
    src = n >= 2 ? phd.walls.map((_, i) => i).concat(R0.added ? [-1] : []) : [0, -1, -1, -1];
  }
  const m = src.length, k = plan.first || 0, order = src.slice(k).concat(src.slice(0, k)), pts = plan.pts;
  if (order.length !== pts.length) return false;
  const mid = q => [q.reduce((a, p) => a + p[0], 0) / 4, q.reduce((a, p) => a + p[1], 0) / 4];
  const walls = order.map((si, j) => {
    const a = pts[j], b = pts[(j + 1) % pts.length], wl = Math.hypot(b[0] - a[0], b[1] - a[1]), w = si >= 0 ? phd.walls[si] : null;
    if (!w) return { zones: [{ mat: '' }], h: '', open: [] };
    const tot = w.zones.reduce((s, z) => s + (num(z.f) || 0), 0) || 1;
    const zones = w.zones.map((z, i) => i < w.zones.length - 1 ? { w: fm(r2(num(z.f) / tot * wl)), mat: z.mat || '' } : { mat: z.mat || '' });
    // its windows and doors: the openings marked on it, in metres along it and up from the floor; a low
    // piece standing on the floor (a radiator, a cupboard) is no opening: the panels are counted behind it
    const inv = PH.invert3(PH.squareToQuad(w.q));
    const open = inv ? phd.holes.filter(o => PH.inQuad(w.q, ...mid(o.q))).map(o => {
      const uv = o.q.map(p => PH.apply3(inv, p[0], p[1])), us = uv.map(p => Math.min(1, Math.max(0, p[0]))), vs = uv.map(p => Math.min(1, Math.max(0, p[1])));
      const x = Math.min(...us) * wl, ow = (Math.max(...us) - Math.min(...us)) * wl, top = Math.min(...vs) * Hm, bot = Math.max(...vs) * Hm;
      const low = Hm - bot < 0.25;
      if (low && Hm - top < 1.5) return null;
      const out = { t: low ? 'door' : 'window', x: fm(r2(x)), w: fm(r2(ow)), h: fm(r2((low ? Hm : bot) - top)) };
      if (!low) out.y = fm(r2(Hm - bot));
      return out;
    }).filter(o => o && num(o.w) >= 0.3 && num(o.w) < wl - 0.05 && num(o.h) >= 0.3) : [];
    return { zones, h: '', open };
  });
  remember();
  const r = R();
  r.shape = 'free'; delete r.n; r.pts = pts; r.walls = walls; r.H = fm(r2(Hm));
  const fl = phd.floors.find(f => FLOORS[f.mat]);
  if (fl) r.floor = fl.mat;
  if (PROFS[phd.prof]) prj.prof = phd.prof;
  fe.ci = -1; fe.vb = null; sel = { wi: 0, zi: -1 };
  changed('room');
  // what the estimate says, and which walls the photo does not show whole
  const c = calc, sum = f => c.lines.filter(f).reduce((a, l) => a + l.qty, 0);
  phd.est = {
    sheets: sum(l => l.kind === 'mat' && l.prod.type === 'panel'), slats: sum(l => l.kind === 'mat' && l.prod.type === 'slat'), profs: sum(l => l.kind === 'prof'),
    lines: c.lines.filter(l => l.kind === 'mat').map(l => `${lineName(l)} — ${fm(l.qty)} ${unitOf(l)}`), total: c.total,
    part: phd.walls.map((w, i) => !num(w.m) && PH.clipArea(w.q, phd.W, phd.H) < Math.abs(PH.quadArea(w.q)) * 0.93 ? t('wall', { n: i + 1 }) : '').filter(Boolean)
  };
  return true;
}

/* GPT: the whole interior — furniture, ceiling, curtains, light — drawn by OpenAI's picture model over the photo
   with the panels on it. The shop's own OpenAI key, kept on this device only. */
const gpt = { key: '', model: '', q: 'medium', hint: '', busy: false, t0: 0, tick: 0, run: null, err: '', url: '', edit: false, chat: '' };
Object.assign(gpt, (({ key, model, q }) => ({ key: key || '', model: model || '', q: q || 'medium' }))(store.get(K.gpt, {}) || {}));
const gptSave = () => store.set(K.gpt, { key: gpt.key, model: gpt.model, q: gpt.q });
function gptBox() {
  const ok = phd.walls.length ? '' : ' disabled';
  let h = `<div class="gptbox"><h3>${IC.spark}<span>${esc(t('gptTitle'))}</span></h3><p class="hint">${esc(t('gptLead'))}</p>`
    + `<label class="aihint"><span>${esc(t('gptWish'))}</span><input id="gptHint" value="${esc(gpt.hint)}" placeholder="${esc(t('gptWishPh'))}" maxlength="300" autocomplete="off"></label>`;
  // with the shop's ChatGPT subscription: the photo and the words go to ChatGPT by hand, nothing more to pay
  h += `<button type="button" class="btn aibtn" data-act="gptchat"${ok}>${IC.spark}<span>${esc(t('gptChat'))}</span></button>`;
  if (gpt.chat) h += `<div class="gptsteps"><ol><li>${esc(t('gptS1'))}</li><li>${esc(t('gptS2'))}</li><li>${esc(t('gptS3'))}</li></ol>`
    + `<img src="${gpt.chat}" alt="">`
    + `<div class="phrow"><button type="button" class="btn" data-act="gptsend">${esc(t(navigator.canShare ? 'share' : 'download'))}</button><button type="button" class="btn" data-act="gptcopy">${esc(t('gptCopy'))}</button>`
    + `<a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT ↗</a></div></div>`;
  h += `<p class="hint">${esc(t('gptChatNote'))}</p>`;
  // or by itself, with an OpenAI API key: paid apart from the subscription
  h += `<details class="gptapi"${gpt.key || gpt.busy || gpt.url ? ' open' : ''}><summary>${esc(t('gptApiT'))}</summary><p class="hint">${esc(t('gptAbout'))}</p>`;
  if (!gpt.key || gpt.edit) h += `<div class="phrow"><input id="gptKey" type="password" autocomplete="off" spellcheck="false" placeholder="sk-…" aria-label="${esc(t('gptKey'))}"><button type="button" class="btn" data-act="gptsave">${esc(t('gptSave'))}</button></div>`;
  else if (gpt.busy) h += `<div class="aist"><i class="spin"></i><span id="gpttime">${esc(t('gptWork', { s: Math.round((Date.now() - gpt.t0) / 1000) }))}</span><button type="button" class="btn" data-act="gptstop">${esc(t('aiStop'))}</button></div>`;
  else h += `<div class="phrow"><select id="gptQ" aria-label="${esc(t('gptQ'))}">${['low', 'medium', 'high'].map(v => `<option value="${v}"${gpt.q === v ? ' selected' : ''}>${esc(t('gptQ_' + v))}</option>`).join('')}</select>`
    + `<button type="button" class="btn aibtn" data-act="gptgo"${ok}>${IC.spark}<span>${esc(t('gptGo'))}</span></button>`
    + `<button type="button" class="btn" data-act="gptkey">${esc(t('gptChange'))}</button></div>`;
  if (gpt.err) h += `<p class="fwarn">${esc(gpt.err)}</p>`;
  if (gpt.url && !gpt.busy) h += `<button type="button" class="aibig" data-act="gptview"><img src="${gpt.url}" alt="${esc(t('gptTitle'))}"></button>`;
  return h + '</details></div>';
}
const GPT_ROOM = { zal: 'living room', yatoq: 'bedroom', as: 'kitchen with a dining table', ofis: 'home office', koridor: 'entrance hall', bos: 'living room' };
function gptPrompt() {
  const type = GPT_ROOM[R().type] || 'living room', wish = gpt.hint.trim();
  return `This is a photo of a client's room${phd.floors.some(f => FLOORS[f.mat]) ? ' with the wall panels and the floor' : ' with the wall panels'} our shop will install already shown on it. Turn it into a photo of the same room fully finished and furnished by a professional interior designer, as a ${type}.
Keep exactly: the camera position, lens and framing; the shape of the room, its walls, corners, columns and niches; the windows and door openings in the same places and sizes; the wall panels as shown — their colours, patterns, the joints and the thin metal profile lines between them${phd.floors.some(f => FLOORS[f.mat]) ? '; the floor as shown' : ''}.
Finish everything else: a smooth white ceiling (stretch or plasterboard) with recessed spotlights and a soft hidden LED strip; cover bare beams, pipes and cables; neat skirting; curtains on the windows; a radiator under a window may stay; furniture, lighting and decor that suit a ${type} and go with the colours of the panels; a rug, a few plants. Remove all building mess.
${wish ? `The client wants: «${wish}».\n` : ''}Make it look like a real high-end interior photograph: natural daylight from the windows, soft shadows, true perspective, sharp detail. No text, no watermark, no people.`;
}
// the same words for ChatGPT itself: it is asked for a picture back
const gptChatPrompt = () => chatAsk(gptPrompt());
const dataFile = (url, name) => {
  const b = atob(url.split(',')[1]), a = new Uint8Array(b.length), type = (url.match(/^data:([^;,]+)/) || [, 'image/jpeg'])[1];
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return new File([a], type === 'image/png' ? name.replace(/\.jpe?g$/, '.png') : name, { type });
};
const chatAsk = p => 'Edit the attached picture and give me the new picture (an image, not text), the same framing and aspect ratio.\n' + p;
// the photo with the panels goes out (the share sheet on a phone: ChatGPT is picked there; a file on a computer)
function gptSend() {
  if (!gpt.chat) return;
  const file = dataFile(gpt.chat, `bambuk-room-${String(prj.date).replace(/[^\d]+/g, '-')}.jpg`);
  if (canShare([file])) navigator.share({ files: [file] }).catch(e => { if (e && e.name === 'NotAllowedError') toast(t('gptTapSend')); });
  else download(file);
}
function gptChat() {
  if (!phd.walls.length) return;
  copyText(gptChatPrompt());
  try { gpt.chat = phFull().toDataURL('image/jpeg', 0.9); } catch (e) { toast(t('noFile')); return; }
  renderPhTools();
  gptSend();
}
// the newest picture model this key can use
async function gptModel(signal) {
  if (gpt.model) return gpt.model;
  let ids = [];
  try {
    const r = await fetch('https://api.openai.com/v1/models', { headers: { Authorization: 'Bearer ' + gpt.key }, signal });
    if (r.status === 401) throw { code: 'key' };
    const j = await r.json();
    ids = (j.data || []).map(m => String(m.id)).filter(id => /^gpt-image-\d/.test(id) && !/mini|nano/.test(id));
  } catch (e) { if (e.code === 'key' || e.name === 'AbortError') throw e; }
  const ver = id => (id.match(/^gpt-image-([\d.]+)/) || [, '0'])[1].split('.').map(Number);
  ids.sort((a, b) => { const x = ver(a), y = ver(b); for (let i = 0; i < 3; i++) if ((y[i] || 0) !== (x[i] || 0)) return (y[i] || 0) - (x[i] || 0); return /\d{4}-\d\d-\d\d$/.test(a) - /\d{4}-\d\d-\d\d$/.test(b) || a.length - b.length; });
  gpt.model = ids[0] || 'gpt-image-1';
  gptSave();
  return gpt.model;
}
// OpenAI picture editing: a picture (w x h) and the words in, a new picture out as a data URL
async function openaiEdit(blob, prompt, w, h, signal) {
  const model = await gptModel(signal);
  const size = w >= h * 1.15 ? '1536x1024' : h >= w * 1.15 ? '1024x1536' : '1024x1024';
  const body = { model, prompt, size, quality: gpt.q, n: '1', output_format: 'jpeg', ...(/^gpt-image-1(\.5)?$/.test(model) ? { input_fidelity: 'high' } : {}) };
  const drop = new Set();
  let field = 'image[]';
  // a model that does not take one of the settings says so: sent again without it
  for (let i = 0; i < 4; i++) {
    const fd = new FormData();
    fd.append(field, blob, 'room.jpg');
    for (const [k, v] of Object.entries(body)) if (!drop.has(k)) fd.append(k, v);
    let r;
    try { r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + gpt.key }, body: fd, signal }); }
    catch (e) { if (e.name === 'AbortError') throw e; throw { code: 'net' }; }
    const j = await r.json().catch(() => ({})), err = j.error || {}, msg = String(err.message || ''), p = String(err.param || '');
    if (r.ok) {
      const b64 = j.data && j.data[0] && j.data[0].b64_json;
      if (!b64) throw { code: 'api', message: 'empty' };
      return `data:image/${drop.has('output_format') ? 'png' : 'jpeg'};base64,${b64}`;
    }
    if (r.status === 400) {
      const named = [p, ...Object.keys(body)].find(k => k && k !== 'model' && k !== 'prompt' && body[k] !== undefined && !drop.has(k) && (k === p || msg.includes(`'${k}'`) || msg.includes(`"${k}"`) || msg.includes(` ${k} `)));
      if (named) { drop.add(named); continue; }
      if (/image/i.test(p + msg) && /(missing|required)/i.test(msg) && field !== 'image') { field = 'image'; continue; }
    }
    if (/model/i.test(p) || (r.status === 404 && /model/i.test(msg))) { gpt.model = ''; gptSave(); }
    throw { code: r.status === 401 ? 'key' : r.status === 429 || /quota|billing|credit/i.test(msg) ? 'pay' : r.status === 403 && /verif/i.test(msg) ? 'org' : 'api', message: msg };
  }
  throw { code: 'api', message: 'rejected' };
}
const gptErrText = e => { const c = e && e.code; return c === 'key' ? t('gptErrKey') : c === 'pay' ? t('gptErrPay') : c === 'org' ? t('gptErrOrg') : c === 'net' ? t('gptErrNet') : t('gptErr', { m: String((e && e.message) || '').slice(0, 200) }); };
async function gptGo() {
  if (!gpt.key || gpt.busy || !phd.walls.length) return;
  const ctl = new AbortController();
  Object.assign(gpt, { busy: true, run: ctl, t0: Date.now(), err: '' });
  clearInterval(gpt.tick);
  gpt.tick = setInterval(() => { const el = byId('gpttime'); if (el) el.textContent = t('gptWork', { s: Math.round((Date.now() - gpt.t0) / 1000) }); }, 1000);
  renderPhTools();
  try {
    const cv = phFull();
    const blob = await new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('jpeg')), 'image/jpeg', 0.92));
    const url = await openaiEdit(blob, gptPrompt(), phd.W, phd.H, ctl.signal);
    gpt.url = url;
    phShots.set(R().id, url);
    showShot(url, 'gptTitle');
    toast(t('gptDone'));
  } catch (e) {
    if (!(e && e.name === 'AbortError')) gpt.err = gptErrText(e);
  } finally {
    clearInterval(gpt.tick);
    gpt.busy = false;
    if (gpt.run === ctl) gpt.run = null;
    renderPhTools();
  }
}

// a new wall beside the chosen (or the last) one, sharing its edge; the first one in the middle
function phAddWall() {
  const W = phd.W, H = phd.H, last = phd.sel && phd.sel[0] === 'w' ? phd.walls[phd.sel[1]] : phd.walls[phd.walls.length - 1];
  let q;
  if (!last) q = [[W * 0.22, H * 0.14], [W * 0.78, H * 0.14], [W * 0.78, H * 0.86], [W * 0.22, H * 0.86]];
  else {
    const [, tr, br] = last.q, d = W * 0.22;
    q = tr[0] + d < W * 1.05 ? [tr.slice(), [tr[0] + d, tr[1] - H * 0.04], [br[0] + d, br[1] + H * 0.04], br.slice()]
      : [[last.q[0][0] - d, last.q[0][1] - H * 0.04], last.q[0].slice(), last.q[3].slice(), [last.q[3][0] - d, last.q[3][1] + H * 0.04]];
  }
  phd.walls.push({ q, zones: [{ f: 1, mat: '' }], m: '' });
  phd.sel = ['w', phd.walls.length - 1];
}
// a window in the chosen wall's middle, in its perspective
function phAddHole() {
  const w = phd.sel && phd.sel[0] === 'w' ? phd.walls[phd.sel[1]] : phd.walls[0];
  const m = w ? PH.squareToQuad(w.q) : null;
  const q = m ? [[0.35, 0.25], [0.65, 0.25], [0.65, 0.7], [0.35, 0.7]].map(([u, v]) => PH.apply3(m, u, v))
    : [[phd.W * 0.4, phd.H * 0.3], [phd.W * 0.6, phd.H * 0.3], [phd.W * 0.6, phd.H * 0.6], [phd.W * 0.4, phd.H * 0.6]];
  phd.holes.push({ q });
  phd.sel = ['h', phd.holes.length - 1];
}
// a design on the photo: the accent on the chosen wall (or on the biggest one)
function phRecipe(rc) {
  if (!rc || !phd.walls.length) return;
  let ai0 = phd.sel && phd.sel[0] === 'w' ? phd.sel[1] : -1;
  if (ai0 < 0) ai0 = phd.walls.findIndex(w => w.ahead);
  if (ai0 < 0) {
    let best = -Infinity;
    phd.walls.forEach((w, i) => {
      const holes = phd.holes.filter(o => PH.inQuad(w.q, ...o.q.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0])));
      const a = (PH.clipArea(w.q, phd.W, phd.H) - holes.reduce((s, o) => s + Math.abs(PH.quadArea(o.q)) * 3, 0)) * PH.facing(w.q) ** 2;
      if (a > best) { best = a; ai0 = i; }
    });
  }
  const have = x => prodById(x) ? x : '';
  phd.walls.forEach((w, i) => {
    if (i !== ai0) { w.zones = [{ f: 1, mat: have(rc.b) }]; return; }
    const wm = phWidth(w), c = wm >= 3.6 ? 2.44 : wm >= 2.4 ? 1.22 : 0, side = (wm - c) / 2;
    w.zones = c && side > 0.15 ? [{ f: side / wm, mat: have(rc.s) }, { f: c / wm, mat: have(rc.c) }, { f: side / wm, mat: have(rc.s) }] : [{ f: 1, mat: have(rc.c) }];
  });
  if (FLOORS[rc.floor]) phd.floors.forEach(f => { f.mat = rc.floor; });
  if (PROFS[rc.prof]) phd.prof = rc.prof;
  phd.cur = rc.id;
}
const AI_PH = L => `You help a shop that fits wall panels show a client their own room with panels on the walls. Attached is a photo of the room.
Find every wall that can be seen in the photo, from left to right. Every flat piece of wall is a wall of its own (a short wall set at a slant across a corner, often with an air conditioner on it, is one too). The room may be under repair: bare concrete, brick and plasterboard are walls too. Columns and niches: the front face of a column, each of its side faces, the back of a niche and each of its sides are walls of their own, even when narrow. A beam or a lowered ceiling box running along the top is not a wall: the walls end under it.
Mark the wall straight ahead of the camera with "ahead": true.
For each wall give the four corners of the whole wall surface as points on the photo: "tl" where its left edge meets the ceiling, "tr" where its right edge meets the ceiling, "br" where its right edge meets the floor, "bl" where its left edge meets the floor. The left and right edges are the vertical corners where this wall meets the next wall, or the edge of the photo if the wall goes on out of the picture. The top edge is where the wall meets the ceiling (just under a ceiling cornice), the bottom edge where it meets the floor (just above the skirting). Furniture, ladders, bags and people in front of a wall do not change its corners: follow the lines of the ceiling and the floor behind them.
A point is [x, y]: x from the left edge of the photo, y from the top edge, both as a fraction of the photo's width and height, from 0 to 1. A corner outside the photo: continue the wall's edges as straight lines and give where they would meet, even if that is well below 0 or above 1 (a wall running out of the side of the photo often has its far corners far outside it).
Also give every window, door and doorway (an opening without a door too) in those walls with its four corners the same way (the whole opening with its frame).
"floor": the floor that can be seen — "tl" and "tr" where the floor meets the walls at the left and the right edge of the photo (the highest points of the floor there), "br" and "bl" the bottom corners of the photo, [1, 1] and [0, 1]. Leave "floor" out if no floor is seen.
"what": 2-4 words in ${L}.
Answer only JSON: {"walls":[{"what":"","ahead":false,"tl":[0,0],"tr":[0,0],"br":[0,0],"bl":[0,0]}],"openings":[{"what":"window","tl":[0,0],"tr":[0,0],"br":[0,0],"bl":[0,0]}],"floor":{"tl":[0,0],"tr":[0,0],"br":[1,1],"bl":[0,1]}}
If the photo shows no room, answer {"error":"…"} in ${L}.`;
async function phFind() {
  if (!ai.fn || phd.ai === 'busy' || !phd.file) return;
  const ctl = new AbortController();
  Object.assign(phd, { ai: 'busy', run: ctl, t0: Date.now(), aiErr: '' });
  clearInterval(phd.tick);
  phd.tick = setInterval(() => { const el = byId('phtime'); if (el) el.textContent = t('phWork', { s: Math.round((Date.now() - phd.t0) / 1000) }); }, 1000);
  renderPhTools();
  try {
    const d = await ai.fn.json(AI_PH(AI_LANG[getLang()] || AI_LANG.kk), { images: [phd.file], modelTier: 'complex', signal: ctl.signal });
    const okp = p => Array.isArray(p) && p.length >= 2 && Number.isFinite(+p[0]) && Number.isFinite(+p[1]);
    const quad = o => {
      if (!o || ![o.tl, o.tr, o.br, o.bl].every(okp)) return null;
      let q = [o.tl, o.tr, o.br, o.bl].map(([x, y]) => [Math.min(2, Math.max(-1, +x)) * phd.W, Math.min(2, Math.max(-1, +y)) * phd.H]);
      // left on the left, top on the top, whatever order it came in
      if (q[0][0] + q[3][0] > q[1][0] + q[2][0]) q = [q[1], q[0], q[3], q[2]];
      if (q[0][1] + q[1][1] > q[2][1] + q[3][1]) q = [q[3], q[2], q[1], q[0]];
      return PH.clipArea(q, phd.W, phd.H) > phd.W * phd.H * 0.004 ? q : null;
    };
    const walls = (d && Array.isArray(d.walls) ? d.walls : []).map(o => ({ q: quad(o), ahead: !!(o && o.ahead) })).filter(o => o.q).slice(0, 16);
    if (!walls.length) throw { code: 'no_walls', message: d && d.error };
    phd.walls = walls.map(o => ({ q: o.q, ahead: o.ahead, zones: [{ f: 1, mat: '' }], m: '' }));
    phd.holes = (Array.isArray(d.openings) ? d.openings : []).map(quad).filter(Boolean).slice(0, 12).map(q => ({ q }));
    const fq = d.floor && quad(d.floor);
    phd.floors = fq ? [{ q: fq, mat: 'lam-oak' }] : [];
    phd.sel = null;
    // a design straight away: the client sees the room with panels at once
    phRecipe(au.list[0] || presetRecipes()[0]);
    phd.ai = '';
  } catch (e) {
    phd.ai = '';
    const c = e && e.code;
    if (c !== 'cancelled') phd.aiErr = c === 'no_walls' ? (e.message ? String(e.message).slice(0, 300) : t('phNoWalls')) : c === 'rate_limited' ? t('aiBusy') : c === 'image_rejected' ? t('aiImg') : c === 'session_expired' ? t('aiSign') : t('aiErr');
    if (!phd.walls.length) phAddWall();
  } finally {
    clearInterval(phd.tick);
    if (phd.run === ctl) phd.run = null;
    renderPhTools(); phSvg(); phDraw();
  }
}
// the photo with the panels at its full size
function phFull() {
  const cv = document.createElement('canvas'); cv.width = phd.W; cv.height = phd.H;
  const g = cv.getContext('2d');
  g.drawImage(phd.img, 0, 0);
  const src = g.getImageData(0, 0, phd.W, phd.H), sf = phSurfaces(1);
  g.putImageData(PH.renderPhoto(src, sf.list, sf.holes, PH.lightMap(src, Math.max(4, Math.round(phd.W / 160))), { block: sf.block, fine: PH.lightMap(src, Math.max(2, Math.round(phd.W / 320)), 1, 1) }), 0, 0);
  return cv;
}
// before and after, one under the other (a tall photo: side by side)
function phBefore(after) {
  const tall = phd.H > phd.W, W = tall ? phd.W * 2 + 24 : phd.W, H = tall ? phd.H : phd.H * 2 + 24;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  g.drawImage(phd.img, 0, 0);
  g.drawImage(after, tall ? phd.W + 24 : 0, tall ? 0 : phd.H + 24);
  const tag = (s, x, y) => {
    const f = Math.round(Math.max(18, phd.W / 32));
    g.font = `800 ${f}px system-ui, sans-serif`;
    const w = g.measureText(s).width + f;
    g.fillStyle = 'rgba(23,63,46,.88)'; g.fillRect(x, y, w, f * 1.6);
    g.fillStyle = '#ffffff'; g.fillText(s, x + f / 2, y + f * 1.15);
  };
  tag(t('phBeforeL'), 16, 16);
  tag(t('phAfterL'), (tall ? phd.W + 24 : 0) + 16, (tall ? 0 : phd.H + 24) + 16);
  return cv.toDataURL('image/jpeg', 0.88);
}
// the overlay: corners dragged, a chosen quad dragged whole, a tap chooses
(() => {
  const svg = byId('phSvg');
  if (!svg) return;
  let drag = null;
  const pt = e => { const r = svg.getBoundingClientRect(), mx = phd.W * PH_M, my = phd.H * PH_M; return [(e.clientX - r.left) / r.width * (phd.W + 2 * mx) - mx, (e.clientY - r.top) / r.height * (phd.H + 2 * my) - my]; };
  svg.addEventListener('pointerdown', e => {
    const c = e.target.closest('[data-pc]'), m = e.target.closest('[data-pm]'), p = pt(e);
    if (c) { const [tp, i, k] = c.dataset.pc.split(':'); drag = { kind: 'c', tp, i: +i, c: +k, p0: p, id: e.pointerId }; }
    else if (m) {
      const [tp, i] = m.dataset.pm.split(':'), on = phd.sel && phd.sel[0] === tp && phd.sel[1] === +i, it = phList(tp)[+i];
      drag = { kind: on ? 'm' : 'tap', tp, i: +i, p0: p, q0: it ? clone(it.q) : null, id: e.pointerId };
    } else drag = { kind: 'bg', p0: p, id: e.pointerId };
    if (drag.kind === 'c' || drag.kind === 'm') { svg.setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  svg.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const p = pt(e), k = phd.W / (svg.getBoundingClientRect().width || phd.W);
    if (!drag.moved && Math.hypot(p[0] - drag.p0[0], p[1] - drag.p0[1]) < 4 * k) return;
    drag.moved = true;
    const it = phList(drag.tp)[drag.i];
    if (!it || (drag.kind !== 'c' && drag.kind !== 'm')) return;
    const cl = ([x, y]) => [Math.min(phd.W * (1 + PH_M), Math.max(-phd.W * PH_M, x)), Math.min(phd.H * (1 + PH_M), Math.max(-phd.H * PH_M, y))];
    if (drag.kind === 'c') {
      // a corner near another wall's corner joins it
      let best = 16 * k, at = cl(p);
      for (const o of [...phd.walls, ...phd.holes, ...phd.floors]) if (o !== it) for (const q of o.q) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < best) { best = d; at = q.slice(); } }
      it.q[drag.c] = at;
    } else it.q = drag.q0.map(([x, y]) => cl([x + p[0] - drag.p0[0], y + p[1] - drag.p0[1]]));
    phSvg(); phSoon();
  });
  const up = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (d.kind === 'tap' && !d.moved) { phd.sel = [d.tp, d.i]; phSvg(); renderPhTools(); }
    else if (d.kind === 'bg' && !d.moved) { phd.sel = null; phSvg(); renderPhTools(); }
    else if (d.moved && d.tp === 'w') { const el = byId('phM'); const w = phItem(); if (el && w && phd.sel[0] === 'w') el.placeholder = '≈ ' + fm(phWidth(w)); }
  };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  // "Before": held down, the photo as it was
  const hold = on => { if (phd.orig === on) return; phd.orig = on; phDraw(); };
  document.addEventListener('pointerdown', e => { if (e.target.closest('#phOrig')) hold(true); });
  ['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, () => hold(false)));
  byId('dlgPh').addEventListener('close', () => { if (phd.run) phd.run.abort(); });
  addEventListener('resize', () => { if (byId('dlgPh').open) phFit(); });
})();

/* ---------------- 3D ---------------- */
const stageShown = () => { const p = byId('p-dizayn'); return p && getComputedStyle(p).display !== 'none'; };
async function ensure3D() {
  if (r3d) { r3d.resize(); return; }
  if (r3dState || !stageShown()) return;
  r3dState = 'loading';
  const msg = byId('stageMsg');
  try {
    const c = document.createElement('canvas');
    if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('no webgl');
    const m = await import('./room3d.js');
    r3d = new m.Room3D(byId('stage'), {
      onPick: (wi, zi, x) => {
        const w = R().walls[wi];
        if (zi < 0 && w.zones.length > 1 && calc) {
          const z = calc.rooms[prj.cur].walls[wi].zones.find(z => x >= z.x0 && x <= z.x1);
          zi = z ? z.i : -1;
        }
        selectWall(wi, w.zones.length > 1 ? zi : -1, true);
      },
      onLabels: list => { labelPos = list; renderLabels(); },
      onFurnSel: (i, it) => { fu.it = it; renderFbar(); },
      onFurn: list => {
        remember();
        const r = R();
        r.furn = { t: r.type, a: list };
        if (prj.sample) delete prj.sample;
        saveSoon();
      }
    });
    fu.keys = m.FURN;
    byId('stage').insertBefore(r3d.r.domElement, byId('stage').firstChild);
    msg.hidden = true;
    r3dState = 'ok';
    update3D();
  } catch (e) {
    console.error(e);
    r3dState = 'fail';
    msg.hidden = false;
    msg.textContent = t('noGL');
  }
}
let t3 = 0, pend3D = false;
function schedule3D() { clearTimeout(t3); pend3D = true; t3 = setTimeout(update3D, 90); }
function update3D() {
  pend3D = false;
  if (!r3d || !calc) return;
  r3d.update(R(), calc.rooms[prj.cur], { sel: view === 'dizayn' || innerWidth >= 900 ? sel.wi : -1, prof: prj.prof });
}

// pictures of the rooms for the estimate: taken when leaving a room, a "real photo" is kept while the room stays the same
const roomShots = new Map();
const roomSig = r => JSON.stringify([r, prj.prof]);
function shot3D(min) {
  if (!r3d || r3dState !== 'ok' || r3d.photoing || !calc) return null;
  if (pend3D) { clearTimeout(t3); update3D(); }
  try { return r3d.shot(min); } catch (e) { return null; }
}
function keepShot() {
  const r = R(), k = roomShots.get(r.id), sig = roomSig(r);
  if (k && k.real && k.sig === sig) return;
  const url = shot3D();
  if (url) roomShots.set(r.id, { url, sig });
}
function shotOf(r) {
  const k = roomShots.get(r.id), ok = k && k.sig === roomSig(r);
  if (ok && k.real) return k.url;
  if (r === R()) return shot3D() || (ok ? k.url : null);
  return ok ? k.url : null;
}

/* ---------------- AI render: the 3D view made into a real photograph ----------------
   The view is cut to the picture model's shape (3:2, 1:1 or 2:3), so the render lies exactly over it; a line
   dragged across shows the 3D on its left and the render on its right. Each render is a variant to go back to. */
const air = { room: '', sig: '', before: '', list: [], cur: -1, busy: false, run: null, t0: 0, tick: 0, err: '', pos: 0.5, set: false, est: -1 };
function arCut(url) {
  return loadImage(url).then(im => {
    const a = im.naturalWidth / im.naturalHeight, k = [1.5, 1, 2 / 3].reduce((b, x) => Math.abs(Math.log(a / x)) < Math.abs(Math.log(a / b)) ? x : b);
    const w = a > k ? Math.round(im.naturalHeight * k) : im.naturalWidth, h = a > k ? im.naturalHeight : Math.round(im.naturalWidth / k);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    cv.getContext('2d').drawImage(im, (im.naturalWidth - w) / 2, (im.naturalHeight - h) / 2, w, h, 0, 0, w, h);
    return { url: cv.toDataURL('image/jpeg', 0.92), w, h };
  });
}
async function arOpen() {
  if (!r3d || r3d.photoing) return;
  // a render still on its way (the window was closed meanwhile): back to it
  if (air.busy) { renderAr(); byId('dlgAi').showModal(); return; }
  const url = shot3D(1500);
  if (!url) { toast(t('arNo3D')); return; }
  const r = R(), sig = roomSig(r), same = air.room === r.id && air.sig === sig;
  const cut = await arCut(url);
  // the same room as last time: its variants stay, a new one is asked for
  Object.assign(air, { room: r.id, sig, before: cut.url, w: cut.w, h: cut.h, err: '', pos: 0.5 });
  if (!same) Object.assign(air, { list: [], cur: -1, est: -1, set: false });
  renderAr();
  byId('dlgAi').showModal();
  if (gpt.key && !air.list.length) arGo();
}
function arPrompt(n) {
  const type = GPT_ROOM[R().type] || 'living room', wish = gpt.hint.trim();
  return `This is a 3D visualisation of a ${type} made in our wall-panel shop's room planner. Turn it into a real photograph of the same room, as a professional interior photographer would take it.
Keep exactly: the camera position, lens and framing; the room's shape and size; the windows and doors in the same places; every piece of furniture in the same place, size, kind and colour; the wall panels as shown — their colours, patterns, the joints and the thin metal profile lines between them; the floor material and colour.
Make it real: true-to-life materials and textures (fabric weave, wood grain, stone veining, brushed metal), natural daylight from the windows with soft realistic shadows and bounced light, a finished ceiling with recessed spotlights, neat skirting, curtains hanging naturally, a few small decor items and a plant that suit the room.${n ? ' This is another variant: change the light and the small decor a little, keep everything listed above.' : ''}
${wish ? `The client wants: «${wish}».\n` : ''}A high-end interior photograph: sharp, true perspective. No text, no watermark, no people.`;
}
async function arGo() {
  if (!gpt.key || air.busy || !air.before) return;
  const ctl = new AbortController(), before = air.before, room = air.room;
  Object.assign(air, { busy: true, run: ctl, t0: Date.now(), err: '' });
  clearInterval(air.tick);
  air.tick = setInterval(() => { const el = byId('arTime'); if (el) el.textContent = t('gptWork', { s: Math.round((Date.now() - air.t0) / 1000) }); }, 1000);
  renderAr();
  try {
    const blob = await (await fetch(before)).blob();
    const url = await openaiEdit(blob, arPrompt(air.list.length), air.w, air.h, ctl.signal);
    if (air.room === room) { air.list.push({ before, url }); air.cur = air.list.length - 1; air.pos = 0.5; }
    toast(t('arDone'));
  } catch (e) {
    if (!(e && e.name === 'AbortError')) { air.err = gptErrText(e); air.set = true; }
  } finally {
    clearInterval(air.tick);
    air.busy = false;
    if (air.run === ctl) air.run = null;
    renderAr();
  }
}
// a picture made in ChatGPT, brought back: it becomes a variant over the view it was made from
function arAdd(url) {
  if (!air.before || !/^data:image\//.test(url)) return;
  air.list.push({ before: air.before, url, chat: true }); air.cur = air.list.length - 1; air.pos = 0.5; air.err = '';
  renderAr();
}
function renderAr() {
  const it = air.list[air.cur], before = it ? it.before : air.before, ok = !!it;
  const sub = byId('arSub');
  if (sub) sub.textContent = t(ok ? 'arSub' : 'arSub0');
  let h = `<div class="aicmp${ok ? '' : ' one'}" id="arCmp" style="--p:${(air.pos * 100).toFixed(1)}%;aspect-ratio:${air.w || 3} / ${air.h || 2}">`
    + `<img class="a0" src="${before}" alt="3D">`
    + (ok ? `<img class="a1" src="${it.url}" alt="${esc(t('arAfter'))}"><span class="tag l">3D</span><span class="tag r">${esc(t('arAfter'))}</span><div class="aibar"><button type="button" class="aihand" id="arHand" aria-label="${esc(t('arSub'))}">⇆</button></div>` : '<span class="tag l">3D</span>');
  if (air.busy) h += `<div class="aiwait"><i class="spin"></i><span id="arTime">${esc(t('gptWork', { s: Math.round((Date.now() - air.t0) / 1000) }))}</span><button type="button" class="btn" data-act="arstop">${esc(t('aiStop'))}</button></div>`;
  h += '</div>';
  if (air.list.length > 1) h += `<div class="aivars">${air.list.map((v, i) => `<button type="button" class="${i === air.cur ? 'on' : ''}" data-act="arvar" data-i2="${i}"><img src="${v.url}" alt="${i + 1}"><b>${i + 1}</b></button>`).join('')}</div>`;
  if (air.err) h += `<p class="fwarn">${esc(air.err)}</p>`;
  // the actions: as on the picture; with no key yet, the ways to make one
  h += '<div class="aiacts">';
  if (ok) h += `<button type="button" class="btn pri" data-act="ardl">${IC.down}<span>${esc(t('download'))}</span></button>`;
  if (gpt.key && !air.busy) h += `<button type="button" class="btn" data-act="argo">${IC.spark}<span>${esc(t(ok ? 'arMore' : 'arGo'))}</span></button>`;
  if (ok && navigator.canShare) h += `<button type="button" class="btn" data-act="arshare">${esc(t('share'))}</button>`;
  if (ok) h += `<button type="button" class="btn" data-act="arest">${esc(t(air.est === air.cur ? 'arEstOk' : 'arEst'))}</button>`;
  h += `<p class="hint">${esc(t('arNote', { shop: S.shop.name || t('app') }))}</p></div>`;
  // settings: the wish, the quality, the key; the ChatGPT way
  const open = air.set || !gpt.key || gpt.edit;
  h += `<details class="aiset"${open ? ' open' : ''}><summary>${esc(t('arSet'))}</summary>`
    + `<label class="aihint"><span>${esc(t('gptWish'))}</span><input id="arHint" value="${esc(gpt.hint)}" placeholder="${esc(t('gptWishPh'))}" maxlength="300" autocomplete="off"></label>`;
  if (!gpt.key || gpt.edit) h += `<p class="hint">${esc(t('arNeedKey'))}</p><div class="phrow"><input id="arKey" type="password" autocomplete="off" spellcheck="false" placeholder="sk-…" aria-label="${esc(t('gptKey'))}"><button type="button" class="btn" data-act="arkeysave">${esc(t('gptSave'))}</button></div>`;
  else h += `<div class="phrow"><select id="arQ" aria-label="${esc(t('gptQ'))}">${['low', 'medium', 'high'].map(v => `<option value="${v}"${gpt.q === v ? ' selected' : ''}>${esc(t('gptQ_' + v))}</option>`).join('')}</select><button type="button" class="btn" data-act="gptkey">${esc(t('gptChange'))}</button></div>`;
  h += `<div class="aichat"><b>${esc(t('arChatT'))}</b><p class="hint">${esc(t('arChatHint'))}</p><div class="phrow">`
    + `<button type="button" class="btn" data-act="archat">${IC.spark}<span>${esc(t('gptChat'))}</span></button>`
    + `<label class="btn">${esc(t('arChatAdd'))}<input type="file" accept="image/*" id="arFile" class="sr"></label>`
    + `<a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT ↗</a></div></div></details>`;
  byId('arBody').innerHTML = h;
}
// the line: dragged, or put where tapped; arrows move it from the keyboard
(() => {
  let drag = false;
  const at = e => {
    const c = byId('arCmp'), b = c && c.getBoundingClientRect();
    if (!b || !b.width) return;
    air.pos = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width));
    c.style.setProperty('--p', (air.pos * 100).toFixed(1) + '%');
  };
  const body = byId('arBody');
  body.addEventListener('pointerdown', e => { if (!e.target.closest('#arCmp') || !air.list[air.cur] || e.target.closest('.aiwait')) return; drag = true; at(e); try { e.target.setPointerCapture(e.pointerId); } catch (er) { /* fine */ } e.preventDefault(); });
  body.addEventListener('pointermove', e => { if (drag) at(e); });
  ['pointerup', 'pointercancel'].forEach(n => body.addEventListener(n, () => { drag = false; }));
  body.addEventListener('keydown', e => {
    if (e.target.id !== 'arHand' || !/Arrow(Left|Right)/.test(e.key)) return;
    e.preventDefault();
    air.pos = Math.min(1, Math.max(0, air.pos + (e.key === 'ArrowLeft' ? -0.05 : 0.05)));
    byId('arCmp').style.setProperty('--p', (air.pos * 100).toFixed(1) + '%');
  });
  body.addEventListener('change', e => {
    if (e.target.id === 'arQ') { gpt.q = e.target.value; gptSave(); return; }
    if (e.target.id !== 'arFile' || !e.target.files[0]) return;
    const f = e.target.files[0], rd = new FileReader();
    rd.onload = () => arAdd(String(rd.result));
    rd.readAsDataURL(f);
  });
  body.addEventListener('input', e => { if (e.target.id === 'arHint') gpt.hint = e.target.value.slice(0, 300); });
  // a picture pasted while the window is open (copied from ChatGPT on a computer)
  addEventListener('paste', e => {
    if (!byId('dlgAi').open || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    const f = [...(e.clipboardData ? e.clipboardData.files : [])].find(x => /^image\//.test(x.type));
    if (!f) return;
    e.preventDefault();
    const rd = new FileReader();
    rd.onload = () => arAdd(String(rd.result));
    rd.readAsDataURL(f);
  });
})();
const arName = () => `bambuk-ai-render-${String(prj.date).replace(/[^\d]+/g, '-')}-${air.cur + 1}.jpg`;
function arAct(a, b) {
  const it = air.list[air.cur];
  switch (a) {
    case 'argo': arGo(); break;
    case 'arstop': if (air.run) air.run.abort(); break;
    case 'arvar': air.cur = +b.dataset.i2; air.pos = 0.5; renderAr(); break;
    case 'ardl': if (it) download(dataFile(it.url, arName())); break;
    case 'arshare': if (it) { const f = dataFile(it.url, arName()); if (canShare([f])) navigator.share({ files: [f], text: S.shop.name || '' }).catch(() => {}); else download(f); } break;
    case 'arest': if (it) { roomShots.set(air.room, { url: it.url, sig: air.sig, real: true }); air.est = air.cur; toast(t('arEstOk')); renderAr(); } break;
    case 'arkeysave': { const v = (byId('arKey').value || '').trim(); if (v.length > 20) { gpt.key = v; gpt.model = ''; gpt.edit = false; gptSave(); air.err = ''; renderAr(); if (!air.list.length) arGo(); } else toast(t('gptErrKey')); break; }
    case 'archat': {
      copyText(chatAsk(arPrompt(air.list.length)));
      const f = dataFile(air.before, `bambuk-3d-${String(prj.date).replace(/[^\d]+/g, '-')}.jpg`);
      if (canShare([f])) navigator.share({ files: [f] }).catch(() => {}); else download(f);
      break;
    }
    default: return false;
  }
  return true;
}
byId('arBtn').addEventListener('click', arOpen);

/* ---------------- Smeta ---------------- */
const unitOf = l => l.kind === 'labor' ? t('m2') : t('pcs');
function lineName(l) {
  if (l.kind === 'mat') return pname(l.prod);
  if (l.kind === 'prof') return `${t('p_' + l.t)}, ${t(prj.prof).toLowerCase()}`;
  if (l.kind === 'glue') return t('glue');
  if (l.kind === 'labor') return t('labor');
  if (l.kind === 'deliv') return t('deliv');
  return l.name || t('extras');
}
function lineSub(l) {
  if (l.kind === 'mat') return [l.prod.code, `${Math.round(l.prod.w * 1000)}×${Math.round(l.prod.l * 1000)} ${latinIf('мм')}`, `${fm(l.area)} ${t('m2')}`].filter(Boolean).join(' · ');
  if (l.kind === 'prof') return `${fm(l.len)} ${t('m')} · ${fm(S.prof.len)} ${t('m')}`;
  if (l.kind === 'glue') return `1 / ${fm(S.glue.m2)} ${t('m2')}`;
  return '';
}
const latinIf = s => getLang() === 'kl' ? latin(s) : s;
let estSig = '';
function renderEst() {
  const c = calc, tb = byId('est');
  const sig = c.lines.map(l => l.key).join('|') + getLang();
  if (sig !== estSig) {
    estSig = sig;
    tb.innerHTML = `<thead><tr><th>${esc(t('name'))}</th><th class="n">${esc(t('qty'))}</th><th></th><th class="n">${esc(t('price'))}</th><th class="n">${esc(t('sum'))}</th></tr></thead><tbody>`
      + c.lines.map((l, i) => {
        const pic = l.kind === 'mat' ? `<img src="${swatchURL(l.prod)}" alt="">` : '<i></i>';
        const nameCell = l.kind === 'extra'
          ? `<input class="nmi" id="xn${l.i}" data-k="x.${l.i}.name" value="${esc(l.name)}" placeholder="${esc(t('extraName'))}">`
          : `<div class="nm">${pic}<div><b id="en${i}"></b><small id="eb${i}"></small><em class="stk" id="ek${i}"></em></div></div>`;
        const qty = l.kind === 'extra'
          ? `<input id="xq${l.i}" data-k="x.${l.i}.qty" value="${esc(prj.extras[l.i].qty)}" inputmode="decimal">`
          : `<input id="eq${i}" data-k="over.${l.key}" inputmode="decimal"><span class="mq" id="em${i}"></span><button type="button" class="rst" id="er${i}" data-act="rst" data-key="${esc(l.key)}"></button>`;
        const price = l.kind === 'extra'
          ? `<input class="pr" id="xp${l.i}" data-k="x.${l.i}.price" value="${esc(prj.extras[l.i].price)}" inputmode="numeric">`
          : `<span id="ep${i}"></span>`;
        return `<tr><td class="c1">${nameCell}</td><td class="n cq">${qty}</td><td class="cu">${esc(unitOf(l))}</td><td class="n cp">${price}</td><td class="n cs"><b class="sum" id="es${i}"></b>${l.kind === 'extra' ? ` <button type="button" class="rst" data-act="delx" data-i="${l.i}">${esc(t('remove'))}</button>` : ''}</td></tr>`;
      }).join('') + '</tbody>';
  }
  const hint = stockHinter();
  c.lines.forEach((l, i) => {
    const set = (id, v) => { const e = byId(id); if (e) e.textContent = v; };
    const ek = byId('ek' + i);
    if (ek) { const h = hint(l); ek.textContent = h ? h.txt : ''; ek.className = 'stk ' + (h ? h.cls : ''); }
    set('en' + i, lineName(l));
    set('eb' + i, lineSub(l));
    set('ep' + i, fmt(l.price));
    set('es' + i, fmt(l.sum));
    set('em' + i, `${unitOf(l)} × ${fmt(l.price)}`);
    const q = byId('eq' + i);
    if (q) {
      const over = prj.over[l.key] != null && prj.over[l.key] !== '';
      if (document.activeElement !== q) q.value = over ? prj.over[l.key] : String(l.calc);
      q.classList.toggle('ov', over);
      const r = byId('er' + i);
      r.hidden = !over;
      r.textContent = t('calcQ', { n: l.calc });
    }
  });
  byId('estTotal').textContent = fmt(c.total);
  byId('estCur').textContent = t('cur');
  byId('tabSum').textContent = c.total ? fmt(c.total) : '';
  renderOrdLine();
  const cl = prj.client;
  byId('estMeta').textContent = [dmy(prj.date), cl.name].filter(Boolean).join(' · ');
  const sheets = c.lines.filter(l => l.kind === 'mat' && l.prod.type === 'panel').reduce((s, l) => s + l.qty, 0);
  const slats = c.lines.filter(l => l.kind === 'mat' && l.prod.type === 'slat').reduce((s, l) => s + l.qty, 0);
  const profs = c.lines.filter(l => l.kind === 'prof').reduce((s, l) => s + l.qty, 0);
  byId('facts').innerHTML = [
    [t('totalArea'), `${fm(c.area)} ${t('m2')}`], [t('panels'), sheets], [t('slats'), slats], [t('prof'), profs]
  ].filter(f => f[1] !== 0).map(f => `<span>${esc(f[0])}: <b>${esc(f[1])}</b></span>`).join('');
  const o = prj.opts;
  const optsBox = byId('opts');
  if (!optsBox.dataset.lang || optsBox.dataset.lang !== getLang()) {
    optsBox.dataset.lang = getLang();
    optsBox.innerHTML = `
      <label class="ck"><input type="checkbox" id="oLabor" data-k="opts.labor"><span id="oLaborT"></span></label>
      <label><span>${esc(t('reserve'))}, %</span><input id="oRes" data-k="opts.reserve" inputmode="decimal" placeholder="0"></label>
      <label><span>${esc(t('discount'))}, %</span><input id="oDisc" data-k="opts.discount" inputmode="decimal" placeholder="0"></label>
      <label style="grid-column:1/-1"><span>${esc(t('deliv'))}, ${esc(t('cur'))}</span><input id="oDel" data-k="opts.delivery" inputmode="numeric" placeholder="0"></label>`;
  }
  const setv = (id, v) => { const e = byId(id); if (e && document.activeElement !== e) { if (e.type === 'checkbox') e.checked = !!v; else e.value = v ?? ''; } };
  setv('oLabor', o.labor); setv('oRes', o.reserve); setv('oDisc', o.discount); setv('oDel', o.delivery);
  byId('oLaborT').textContent = `${t('withLabor')} (${fmt(S.labor)} ${t('cur')} / ${t('m2')})`;
  byId('tot').innerHTML = (c.disc ? `<div><span>${esc(t('subtotal'))}</span><span>${fmt(c.sub)} ${esc(t('cur'))}</span></div><div><span>${esc(t('discount'))} ${esc(fm(o.discount))}%</span><span>−${fmt(c.disc)} ${esc(t('cur'))}</span></div>` : '')
    + `<div class="big"><span>${esc(t('toPay'))}</span><b>${fmt(c.total)} ${esc(t('cur'))}</b></div>`;
  renderCut();
}

// cutting plan: each sheet with its pieces; sheets cut the same way are shown once with ×N
function sheetSVG(sh, p) {
  const s = 100, W = sh.W * s, H = sh.H * s, fs = Math.min(W, H) * 0.2;
  let out = `<svg viewBox="-4 -4 ${W + 8} ${H + 8}" role="img"><defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="14" height="14" patternTransform="rotate(45)"><rect width="14" height="14" fill="#efe8e4"/><line x1="0" y1="0" x2="0" y2="14" stroke="#e0b9a8" stroke-width="5"/></pattern></defs><rect x="0" y="0" width="${W}" height="${H}" fill="url(#hatch)" stroke="#8c958f" stroke-width="3"/>`;
  for (const it of sh.items) {
    const x = it.px * s, y = H - (it.py + it.h) * s, w = it.w * s, h = it.h * s;
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.type === 'slat' ? '#e7dccb' : '#dfece3'}" stroke="#2f5b45" stroke-width="3"/>`;
    if (Math.min(w, h) > fs * 0.5) {
      const vert = h > w * 1.6 && w < fs * 4, lab = it.tag + (h < H * 0.98 ? ' · ' + fm(it.h) : '');
      out += `<text x="${x + w / 2}" y="${y + h / 2}" font-size="${Math.min(fs, (vert ? h : w) / (lab.length * 0.62), (vert ? w : h) * 0.8)}" text-anchor="middle" dominant-baseline="middle" fill="#173f2e" font-weight="700"${vert ? ` transform="rotate(-90 ${x + w / 2} ${y + h / 2})"` : ''}>${esc(lab)}</text>`;
    }
  }
  return out + '</svg>';
}
let cutSig = '';
function renderCut() {
  const box = byId('cutList');
  const sig = JSON.stringify(calc.cut.map(c => [c.prod.id, c.sheets.map(s => s.items.map(i => [i.tag, r2(i.px), r2(i.py), r2(i.w), r2(i.h)]))])) + getLang();
  if (sig === cutSig) return;
  cutSig = sig;
  box.innerHTML = calc.cut.map(c => {
    const groups = new Map();
    for (const sh of c.sheets) {
      const k = sh.items.map(i => [r2(i.px), r2(i.py), r2(i.w), r2(i.h)].join(',')).sort().join(';');
      if (!groups.has(k)) groups.set(k, { sh, n: 0, tags: [] });
      const g = groups.get(k); g.n++; g.tags.push(...sh.items.map(i => i.tag));
    }
    const waste = c.sheets.reduce((s, sh) => s + sh.W * sh.H - sh.used, 0);
    return `<div class="cutm"><h3>${esc(pname(c.prod))} — ${c.sheets.length} ${esc(c.prod.type === 'slat' ? t('pcs') : t('sheets').toLowerCase())} <span class="hint">· ${esc(t('waste'))} ${fm(waste)} ${esc(t('m2'))}</span></h3><div class="sheets">`
      + [...groups.values()].map(g => `<div class="sheet">${sheetSVG(g.sh, c.prod)}<b>×${g.n}</b>${g.n > 1 && g.sh.items.length === 1 ? `<br>${esc(g.tags.slice(0, 6).join(', '))}${g.tags.length > 6 ? '…' : ''}` : ''}</div>`).join('')
      + '</div></div>';
  }).join('');
}

// texts for the client in another language than the screen: switch, take the words, switch back
function withLang(l, fn) {
  const old = getLang();
  setLang(l || old);
  try { return fn(); } finally { setLang(old); }
}
// o: { lang, wa } — wa: WhatsApp shows *text* in bold
function shareText(o = {}) {
  return withLang(o.lang, () => {
    const c = calc, cl = prj.client, L = [], b = x => o.wa ? `*${x}*` : x;
    L.push(`${b(S.shop.name || t('app'))} — ${t('smeta')}${prj.no ? ' № ' + prj.no : ''} (${dmy(prj.date)})`);
    if (cl.name || cl.phone) L.push(`${t('client')}: ${[cl.name, cl.phone].filter(Boolean).join(', ')}`);
    prj.rooms.forEach(r => L.push(`${r.name || t('room_' + r.type)}: ${dimsOf(r)}`));
    L.push(`${t('totalArea')}: ${fm(c.area)} ${t('m2')}`, '');
    c.lines.forEach((l, i) => L.push(`${i + 1}. ${lineName(l)} — ${fm(l.qty)} ${unitOf(l)} × ${fmt(l.price)} = ${fmt(l.sum)}`));
    L.push('');
    if (c.disc) L.push(`${t('subtotal')}: ${fmt(c.sub)} ${t('cur')}`, `${t('discount')} ${fm(prj.opts.discount)}%: −${fmt(c.disc)} ${t('cur')}`);
    L.push(`${t('toPay')}: ${b(fmt(c.total) + ' ' + t('cur'))}`);
    if ((S.shop.note || '').trim()) L.push('', S.shop.note.trim());
    const sh = [S.shop.phone, S.shop.address].filter(Boolean).join(', ');
    if (sh) L.push('', `${S.shop.name || ''} ${sh}`.trim());
    return L.join('\n');
  });
}
// a few words that go with the picture or the PDF
const sendCaption = o => withLang(o.lang, () => [`${S.shop.name || t('app')} — ${t('smeta')} № ${prj.no}`, `${t('toPay')}: ${fmt(calc.total)} ${t('cur')}`, S.shop.phone].filter(Boolean).join('\n'));
// everything the estimate pages show, in the chosen language
function estimateDoc(o) {
  return withLang(o.lang, () => {
    const c = calc, cl = prj.client, sh = S.shop, name = sh.name || t('app'), line = [sh.phone, sh.address].filter(Boolean).join(' · ');
    return {
      shop: { name, line },
      title: t('smeta').toUpperCase(),
      sub: `№ ${prj.no} · ${dmy(prj.date)}`,
      client: [[t('client'), cl.name], [t('cPhone'), cl.phone], [t('cAddr'), cl.addr], [t('totalArea'), `${fm(c.area)} ${t('m2')}`]].filter(x => String(x[1] || '').trim()),
      rooms: prj.rooms.map((r, ri) => ({
        title: r.name || t('room_' + r.type),
        dims: dimsOf(r),
        shot: o.pic ? shotOf(r) : null,
        ph: o.pic ? phShots.get(r.id) || null : null,
        walls: o.walls ? c.rooms[ri].walls.filter(w => w.area > 0).map(w => ({ title: t('wall', { n: w.wi + 1 }) + (w.R ? ' ⌒' : ''), w: `${fm(w.width)} ${t('m')}`, h: fm(w.H), lay: w, paint: r.paint || PAINTS[0], prof: PROFS[prj.prof] || PROFS.gold })) : []
      })),
      head: ['№', t('name'), t('qty'), t('price'), t('sum')],
      lines: c.lines.map(l => ({ name: lineName(l), sub: lineSub(l), qty: `${fm(l.qty)} ${unitOf(l)}`, price: fmt(l.price), sum: fmt(l.sum), prod: l.kind === 'mat' ? l.prod : null })),
      totals: c.disc ? [[t('subtotal'), `${fmt(c.sub)} ${t('cur')}`], [`${t('discount')} ${fm(prj.opts.discount)}%`, `−${fmt(c.disc)} ${t('cur')}`]] : [],
      pay: [t('toPay'), `${fmt(c.total)} ${t('cur')}`],
      note: (sh.note || '').trim(),
      foot: [name, line].filter(Boolean).join(' · '),
      // file names in plain Latin letters: some phones drop other names
      file: latin(`${t('smeta')}-${prj.no}${cl.name ? '-' + cl.name : ''}`).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^A-Za-z\d]+/g, '-').replace(/^-+|-+$/g, '') || 'smeta'
    };
  });
}
// each estimate gets the next number on this device
function assignNo() {
  if (prj.no) return;
  prj.no = (+store.get(K.no, 0) || 0) + 1;
  store.set(K.no, prj.no);
  saveSoon();
}
const sendOpt = () => ({ pic: true, walls: true, lang: getLang(), ...store.get(K.send, {}) });
async function estimateFiles(o) {
  const E = await import('./estimate.js');
  const doc = estimateDoc(o), pages = await E.estimatePages(doc);
  const jpgs = await Promise.all(pages.map(cv => new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('jpeg')), 'image/jpeg', 0.88))));
  const pdf = await E.makePDF(jpgs, `${doc.shop.name} — ${doc.title} ${doc.sub}`);
  return { doc, jpgs, pdf };
}

/* ---------------- sending to the client ---------------- */
let sendGen = 0, sendOut = null, sendURLs = [], sendT = 0;
const canShare = files => { try { return !!(navigator.canShare && navigator.canShare({ files })); } catch (e) { return false; } };
function openSend() {
  assignNo();
  const o = sendOpt();
  byId('soPic').checked = o.pic !== false;
  byId('soWalls').checked = o.walls !== false;
  byId('soLang').innerHTML = LANGS.map(([k, n]) => `<option value="${k}"${k === o.lang ? ' selected' : ''}>${n}</option>`).join('');
  byId('soNote').value = S.shop.note || '';
  byId('soNote').placeholder = t('estNotePh');
  byId('sendPrev').innerHTML = '';
  byId('sendHint').textContent = '';
  byId('dlgSend').showModal();
  saveToList(true); // what was sent stays in "Saved"
  buildSend();
}
function readSendOpt() {
  const o = { pic: byId('soPic').checked, walls: byId('soWalls').checked, lang: byId('soLang').value };
  store.set(K.send, o);
  return o;
}
async function buildSend() {
  const o = readSendOpt(), my = ++sendGen;
  const ph = (prj.client.phone || '').replace(/\D/g, '');
  byId('sendWa').href = 'https://wa.me/' + (ph.length >= 9 ? (ph.length === 9 ? '998' + ph : ph) : '') + '?text=' + encodeURIComponent(shareText({ ...o, wa: true }));
  byId('sendTg').href = 'https://t.me/share/url?url=' + encodeURIComponent(shareText(o));
  sendOut = null;
  ['sendImg', 'sendPdf', 'dlImg', 'dlPdf'].forEach(id => { byId(id).disabled = true; });
  byId('sendState').hidden = false;
  byId('sendState').textContent = t('making');
  try {
    const { doc, jpgs, pdf } = await estimateFiles(o);
    if (my !== sendGen) return;
    sendURLs.forEach(u => URL.revokeObjectURL(u));
    sendURLs = jpgs.map(b => URL.createObjectURL(b));
    sendOut = {
      caption: sendCaption(o),
      imgs: jpgs.map((b, i) => new File([b], `${doc.file}${jpgs.length > 1 ? '-' + (i + 1) : ''}.jpg`, { type: 'image/jpeg' })),
      pdf: new File([pdf], doc.file + '.pdf', { type: 'application/pdf' })
    };
    byId('sendPrev').innerHTML = sendURLs.map((u, i) => `<img src="${u}" alt="${esc(t('smeta'))} ${i + 1}">`).join('');
    byId('sendImg').hidden = !canShare(sendOut.imgs);
    byId('sendPdf').hidden = !canShare([sendOut.pdf]);
    byId('sendHint').textContent = t(byId('sendImg').hidden && byId('sendPdf').hidden ? 'dlHint' : 'sendHint');
    ['sendImg', 'sendPdf', 'dlImg', 'dlPdf'].forEach(id => { byId(id).disabled = false; });
    byId('sendState').hidden = true;
  } catch (e) {
    console.error(e);
    if (my === sendGen) byId('sendState').textContent = t('sendFail');
  }
}
async function shareFiles(files) {
  try { await navigator.share({ files, title: files[0].name, text: sendOut.caption }); }
  catch (e) { if (e.name !== 'AbortError') { console.error(e); toast(t('noShare')); } }
}
function download(file) {
  try {
    const a = document.createElement('a'), u = URL.createObjectURL(file);
    a.href = u; a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 10000);
    if (window.top !== window.self) toast(t('noFile'));
  } catch (e) { toast(t('noFile')); }
}
byId('sendBtn').addEventListener('click', openSend);
byId('sendTop').addEventListener('click', openSend);
byId('sendImg').addEventListener('click', () => { if (sendOut) shareFiles(sendOut.imgs); });
byId('sendPdf').addEventListener('click', () => { if (sendOut) shareFiles([sendOut.pdf]); });
byId('dlImg').addEventListener('click', () => { if (sendOut) sendOut.imgs.forEach((f, i) => setTimeout(() => download(f), i * 400)); });
byId('dlPdf').addEventListener('click', () => { if (sendOut) download(sendOut.pdf); });
byId('sendCopy').addEventListener('click', () => copyText(shareText(readSendOpt())));
['soPic', 'soWalls', 'soLang'].forEach(id => byId(id).addEventListener('change', buildSend));
byId('soNote').addEventListener('input', e => {
  S.shop.note = e.target.value;
  saveSettings();
  clearTimeout(sendT);
  sendT = setTimeout(buildSend, 500);
});

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast(t('copied')); return; } catch (e) { /* fall back */ }
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast(t('copied')); } catch (e) { /* nothing more to try */ }
  ta.remove();
}

async function printEstimate() {
  assignNo();
  const btn = byId('printBtn');
  btn.disabled = true;
  try {
    const { jpgs } = await estimateFiles(sendOpt());
    const urls = jpgs.map(b => URL.createObjectURL(b));
    byId('printArea').innerHTML = urls.map(u => `<img class="pg" src="${u}" alt="">`).join('');
    const imgs = $$('#printArea img');
    await Promise.all(imgs.map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
    try { window.print(); } catch (e) { /* sandboxed */ }
    if (window.top !== window.self) toast(t('printFail'));
    setTimeout(() => urls.forEach(u => URL.revokeObjectURL(u)), 60000);
  } catch (e) { console.error(e); toast(t('sendFail')); }
  btn.disabled = false;
}

/* ---------------- orders: every saved or sent estimate, with its status and payments ---------------- */
const STS = ['new', 'ok', 'work', 'done', 'lost']; // estimate, agreed, installing, finished, declined
const OWE = ['ok', 'work', 'done']; // once agreed, the client owes what is not paid yet
let ordList = null, ordOpen = null, ordFilt = 'all', ordQ = '';
function fixOrder(x) {
  x.st = STS.includes(x.st) ? x.st : 'new';
  x.pays = Array.isArray(x.pays) ? x.pays.filter(p => p && num(p.sum) > 0) : [];
  x.exp = Array.isArray(x.exp) ? x.exp.filter(e => e && num(e.sum) > 0) : [];
  return x;
}
const getOrders = () => ordList || (ordList = (Array.isArray(store.get(K.list, [])) ? store.get(K.list, []) : []).filter(x => x && x.id).map(fixOrder));
function setOrders(l) {
  ordList = l;
  stkVer++;
  if (!store.set(K.list, l)) { toast(t('storage')); return false; }
  return true;
}
const paidOf = x => x.pays.reduce((a, p) => a + num(p.sum), 0);
const leftOf = (x, total = num(x.total)) => OWE.includes(x.st) ? Math.max(0, total - paidOf(x)) : 0;
const cliOf = x => (x.prj && x.prj.client) || {};
const nameOf = x => cliOf(x).name || x.title || '—';
const phoneOf = x => cliOf(x).phone || '';
const telOf = ph => { const d = String(ph || '').replace(/\D/g, ''); return d.length === 9 ? '998' + d : d.length >= 10 ? d : ''; };
const dayNum = d => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5 : null; };

function saveToList(quiet) {
  const list = getOrders(), i = list.findIndex(x => x.id === prj.id);
  const item = fixOrder({
    ...(i >= 0 ? list[i] : {}), // status, payments and notes stay
    id: prj.id, no: prj.no, date: prj.date,
    title: prj.client.name || prj.rooms.map(r => r.name).join(', '),
    total: calc.total, prj: clone(prj), upd: Date.now()
  });
  if (i >= 0) list[i] = item; else list.unshift(item);
  if (setOrders(list) && !quiet) toast(t('savedOk'));
  renderOrdLine();
}
function updOrder(id, fn, again = true) {
  const list = getOrders(), x = list.find(o => o.id === id);
  if (!x) return;
  fn(x);
  x.upd = Date.now();
  setOrders(list);
  if (again) renderOrders();
  if (id === prj.id) renderOrdLine();
}
// installation day: today, tomorrow, or already gone by
function dayTag(x) {
  if (!x.day || !['ok', 'work'].includes(x.st)) return '';
  const k = dayNum(x.day) - dayNum(today());
  const [cls, txt] = k === 0 ? ['soon', t('mToday')] : k === 1 ? ['soon', t('mTomorrow')] : [k < 0 ? 'late' : '', `${t('st_work')} ${dmy(x.day)}`];
  return `<em class="${cls}">${esc(txt)}</em>`;
}
function ordShown() {
  const q = ordQ.trim().toLowerCase(), qd = q.replace(/\D/g, '');
  return getOrders().filter(x => (ordFilt === 'all' || x.st === ordFilt)
    && (!q || nameOf(x).toLowerCase().includes(q) || (qd.length >= 3 && phoneOf(x).replace(/\D/g, '').includes(qd)) || String(x.no || '') === q.replace(/^№\s*/, '')));
}
function ordRow(x) {
  const open = ordOpen === x.id, tot = num(x.total), left = leftOf(x);
  return `<div class="ord st-${x.st}${open ? ' open' : ''}" id="ord-${esc(x.id)}">
    <button type="button" class="ohead" data-act="ordx" data-id="${esc(x.id)}" aria-expanded="${open}">
      <div class="o1"><b>${esc(nameOf(x))}</b><small>${[x.no ? '№ ' + x.no : '', dmy(x.date), phoneOf(x)].filter(Boolean).map(esc).join(' · ')}</small>${dayTag(x)}</div>
      <div class="o2"><span class="stc">${esc(t('st_' + x.st))}</span><b>${fmt(tot)}</b>${left ? `<small class="lft">${esc(t('left'))} ${fmt(left)}</small>` : OWE.includes(x.st) && tot ? `<small class="okp">${esc(t('paidFull'))}</small>` : ''}</div>
    </button>
    ${open ? ordBody(x) : ''}
  </div>`;
}
function ordBody(x) {
  const id = esc(x.id), tel = telOf(phoneOf(x)), paid = paidOf(x), rest = Math.max(0, num(x.total) - paid);
  return `<div class="obody">
    <div class="chips small">${STS.map(s => `<button type="button" class="chip st-${s}${x.st === s ? ' on' : ''}" data-act="ost" data-id="${id}" data-v="${s}">${esc(t('st_' + s))}</button>`).join('')}</div>
    <div class="ogrid">
      <label><span>${esc(t('mDay'))}</span><input type="date" id="od-${id}" data-o="${id}.day" value="${esc(x.day || '')}"></label>
      <div class="osum"><span>${esc(t('sum'))}: <b>${fmt(num(x.total))}</b></span><span>${esc(t('paid'))}: <b>${fmt(paid)}</b></span><span>${esc(t('left'))}: <b class="${rest ? 'lft' : 'okp'}">${fmt(rest)}</b></span></div>
    </div>
    ${ordStockLine(x)}
    <h4>${esc(t('pays'))}</h4>
    ${x.pays.map((p, i) => `<div class="opay"><span>${esc(dmy(p.d))}</span><b>${fmt(num(p.sum))} ${esc(t('cur'))}</b><button type="button" class="ib" data-act="delpay" data-id="${id}" data-i="${i}" aria-label="${esc(t('remove'))}">${IC.x}</button></div>`).join('')}
    <div class="oadd">
      <label><span>${esc(t('paySum'))}</span><input id="oa-${id}" inputmode="numeric" placeholder="${rest ? fmt(rest) : '0'}" autocomplete="off"></label>
      <label><span>${esc(t('payDate'))}</span><input type="date" id="ob-${id}" value="${today()}"></label>
      <button type="button" class="btn" data-act="addpay" data-id="${id}">${IC.plus}${esc(t('addPay'))}</button>
    </div>
    ${ordProfit(x)}
    <label class="onote"><span>${esc(t('oNote'))}</span><textarea id="on-${id}" data-o="${id}.note" rows="2">${esc(x.note || '')}</textarea></label>
    <div class="acts2">
      <button type="button" class="btn pri" data-act="openp" data-id="${id}">${esc(t('openEst'))}</button>
      ${tel ? `<a class="btn" href="tel:+${tel}">${esc(t('call'))}</a><a class="btn wa" href="https://wa.me/${tel}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
      <button type="button" class="btn del" data-act="delp" data-id="${id}">${esc(t('remove'))}</button>
    </div>
  </div>`;
}
function renderOrderList() {
  const shown = ordShown();
  byId('olist').innerHTML = shown.length ? shown.map(ordRow).join('') : `<p class="hint">${esc(t(getOrders().length ? 'ordNone' : 'ordHint'))}</p>`;
}
function renderOrders() {
  const body = byId('savedBody'), top = body.scrollTop, list = getOrders(), month = today().slice(0, 7);
  const debt = list.reduce((a, x) => a + leftOf(x), 0);
  const income = list.reduce((a, x) => a + x.pays.filter(p => String(p.d || '').startsWith(month)).reduce((s, p) => s + num(p.sum), 0), 0);
  const active = list.filter(x => x.st === 'ok' || x.st === 'work').length;
  const cnt = st => st === 'all' ? list.length : list.filter(x => x.st === st).length;
  body.innerHTML = `
    <div class="ostats">
      <div class="debt"><span>${esc(t('debtAll'))}</span><b>${fmt(debt)} ${esc(t('cur'))}</b></div>
      <div><span>${esc(t('incomeMonth'))}</span><b>${fmt(income)}</b></div>
      <div><span>${esc(t('activeN'))}</span><b>${active}</b></div>
    </div>
    <div class="otools"><button type="button" class="btn pri" data-act="new">${IC.plus}${esc(t('newPrj'))}</button><input id="oq" type="search" placeholder="${esc(t('ordSearch'))}" value="${esc(ordQ)}" autocomplete="off"></div>
    <div class="chips small ofilt">${['all', ...STS].map(st => `<button type="button" class="chip${ordFilt === st ? ' on' : ''}" data-act="ofilt" data-v="${st}">${esc(t(st === 'all' ? 'all' : 'st_' + st))}<i>${cnt(st)}</i></button>`).join('')}</div>
    <div class="olist" id="olist"></div>
    <div class="acts2"><button type="button" class="btn" data-act="expord">${IC.down}${esc(t('exportF'))}</button><label class="btn">${esc(t('importF'))}<input type="file" accept=".json,application/json,text/plain" id="imporders" class="sr"></label></div>
    <p class="hint">${esc(t('ordBackup'))}</p>`;
  renderOrderList();
  body.scrollTop = top;
}
function openOrders(id) {
  if (id) { ordOpen = id; ordFilt = 'all'; ordQ = ''; }
  renderOrders();
  const d = byId('dlgSaved');
  d.open || d.showModal();
  const row = id && byId('ord-' + id);
  if (row) row.scrollIntoView({ block: 'start' });
}
// the order of the open estimate, on the green card of "Smeta"
function renderOrdLine() {
  const el = byId('ordLine');
  if (!el || !calc) return;
  const x = getOrders().find(o => o.id === prj.id);
  el.hidden = !x;
  if (!x) return;
  const paid = paidOf(x), left = leftOf(x, calc.total);
  el.className = 'ordline st-' + x.st;
  el.innerHTML = `<span class="stc">${esc(t('st_' + x.st))}</span>${paid ? `<span>${esc(t('paid'))}: <b>${fmt(paid)}</b></span>` : ''}${left ? `<span>${esc(t('left'))}: <b>${fmt(left)}</b></span>` : ''}${dayTag(x)}<span class="go">${esc(t('saved'))} ›</span>`;
}
function newPrj() {
  if (!prj.sample) saveToList(true);
  remember();
  prj = newProject();
  sel = { wi: 0, zi: -1 };
  byId('dlgSaved').close();
  renderAll();
  saveSoon();
  setView('olshem', true);
}

/* ---------------- stock: what is in the shop, what agreed orders hold ---------------- */
// moves: in — goods came, out — went without an estimate, fix — counted (items keep the difference).
// An order takes its goods when it becomes "installing" or "done" (x.stock = that day), and holds them while "agreed".
const PTYPES = ['joint', 'inner', 'outer', 'edge'];
const GROUPS = ['panel', 'slat', 'acc'];
let stk = null, stkVer = 0, stkMemo = null, stkFilt = 'all', stkQ = '', stkOpen = null, stkForm = null, stkHistN = 20;
const needCache = new Map();
function getStock() {
  if (!stk) {
    const s = store.get(K.stock, null) || {};
    stk = {
      moves: (Array.isArray(s.moves) ? s.moves : []).filter(m => m && m.id && m.items && typeof m.items === 'object'),
      min: { ...(s.min || {}) }, cost: { ...(s.cost || {}) }
    };
  }
  return stk;
}
function setStock() {
  stkVer++;
  if (!store.set(K.stock, getStock())) toast(t('storage'));
}
const stockOn = () => getStock().moves.length > 0;
const outSt = st => st === 'work' || st === 'done'; // the goods are at the client's
const taken = x => outSt(x.st) && typeof x.stock === 'string';
const lineKey = (l, prof) => l.kind === 'mat' ? 'm:' + l.prod.id : l.kind === 'prof' ? `p:${l.t}:${prof}` : l.kind === 'glue' ? 'glue' : '';
// what one order takes from the shop, by its estimate as it is now
const needOf = x => ordCalc(x).need;
function ordCalc(x) {
  const c = needCache.get(x.id);
  if (c && c.prj === x.prj) return c;
  const o = { prj: x.prj, need: {}, labor: 0, sold: {} };
  try {
    const p = fixProject(clone(x.prj));
    for (const l of calcProject(p, S).lines) {
      const k = lineKey(l, p.prof);
      if (k && l.qty > 0) { o.need[k] = (o.need[k] || 0) + l.qty; const s2 = o.sold[k] || (o.sold[k] = { q: 0, sum: 0 }); s2.q += l.qty; s2.sum += l.sum; }
      if (l.kind === 'labor') o.labor += l.qty;
    }
  } catch (e) { /* a broken old record takes nothing */ }
  needCache.set(x.id, o);
  return o;
}
function stockState() {
  if (stkMemo && stkMemo.ver === stkVer) return stkMemo;
  const have = {}, resv = {}, by = {}, add = (o, k, n) => { o[k] = (o[k] || 0) + n; };
  for (const m of getStock().moves) for (const [k, n] of Object.entries(m.items)) add(have, k, m.k === 'out' ? -num(n) : num(n));
  for (const x of getOrders()) {
    if (taken(x)) for (const [k, n] of Object.entries(needOf(x))) add(have, k, -n);
    else if (x.st === 'ok') for (const [k, n] of Object.entries(needOf(x))) { add(resv, k, n); (by[k] = by[k] || []).push([x, n]); }
  }
  return (stkMemo = { ver: stkVer, have, resv, by });
}
// every thing the shop keeps: catalog products, profiles of each colour, glue
function stockItems() {
  const out = S.catalog.map(p => ({
    key: 'm:' + p.id, g: p.type === 'slat' ? 'slat' : 'panel', name: pname(p), code: p.code || '', price: num(p.price),
    sub: [p.code, `${Math.round(p.w * 1000)}×${Math.round(p.l * 1000)} ${latinIf('мм')}`].filter(Boolean).join(' · '),
    pic: `<img src="${swatchURL(p)}" alt="">`
  }));
  for (const c of Object.keys(PROFS)) for (const tp of PTYPES) out.push({ key: `p:${tp}:${c}`, g: 'acc', name: `${t('p_' + tp)}, ${t(c).toLowerCase()}`, code: '', price: num(S.prof[tp]), sub: `${fm(S.prof.len)} ${t('m')}`, pic: `<i class="pf" style="--pc:${PROFS[c]}"></i>` });
  out.push({ key: 'glue', g: 'acc', name: t('glue'), code: '', price: num(S.glue.price), sub: '', pic: '<i class="gl"></i>' });
  return out.sort((a, b) => GROUPS.indexOf(a.g) - GROUPS.indexOf(b.g));
}
const itemNames = () => new Map(stockItems().map(it => [it.key, it.name]));
function itemNums(it, st = stockState()) {
  const have = st.have[it.key] || 0, resv = st.resv[it.key] || 0, free = have - resv, min = num(getStock().min[it.key]);
  return { have, resv, free, need: Math.max(0, min - free) };
}
const findItem = (it, q) => !q || it.name.toLowerCase().includes(q) || it.code.toLowerCase().includes(q);

// true when the goods just left the shop; an order already out before the stock was started takes nothing
function stockOnStatus(x, was) {
  if (!outSt(x.st)) { delete x.stock; delete x.stockAt; return false; }
  if (x.stock === undefined && !outSt(was) && stockOn()) { x.stock = today(); x.stockAt = Date.now(); return true; }
  return false;
}
function stockChanged() {
  if (calc) renderEst();
  if (byId('dlgStock').open && !stkForm) renderStock();
}
// "in stock 12" under a line of the open estimate; goods of other agreed orders are not free
function stockHinter() {
  if (!stockOn()) return () => null;
  const st = stockState(), me = getOrders().find(o => o.id === prj.id);
  if (me && taken(me)) return () => null;
  const mine = me && me.st === 'ok' ? needOf(me) : {};
  return l => {
    const k = lineKey(l, prj.prof);
    if (!k) return null;
    const free = (st.have[k] || 0) - (st.resv[k] || 0) + (mine[k] || 0);
    return { txt: t('stkInHint', { n: fm(Math.max(0, free)) }), cls: free >= l.qty ? 'ok' : 'bad' };
  };
}
function ordStockLine(x) {
  if (!stockOn()) return '';
  if (taken(x)) return `<p class="ostk ok">${esc(t('stkTakenOn', { d: dmy(x.stock) }))}</p>`;
  if (x.st !== 'new' && x.st !== 'ok') return '';
  const st = stockState(), names = itemNames(), short = [];
  for (const [k, n] of Object.entries(needOf(x))) {
    const free = (st.have[k] || 0) - (st.resv[k] || 0) + (x.st === 'ok' ? n : 0);
    if (free < n && names.has(k)) short.push(`${names.get(k)} — ${fm(n - Math.max(0, free))} ${t('pcs')}`);
  }
  return short.length ? `<p class="ostk bad"><b>${esc(t('stkShortL'))}:</b> ${esc(short.join('; '))}</p>` : `<p class="ostk ok">✓ ${esc(t('stkAll'))}</p>`;
}

/* the stock window */
function openStock() {
  renderStock();
  const d = byId('dlgStock');
  d.open || d.showModal();
}
function renderStock() {
  const body = byId('stockBody');
  if (stkForm) { body.innerHTML = stockFormHTML(); renderFormRows(); return; }
  const top = body.scrollTop, st = stockState(), items = stockItems(), cost = getStock().cost;
  let val = 0, valC = 0, anyC = false, resvV = 0, needN = 0;
  for (const it of items) {
    const n = itemNums(it, st), c = num(cost[it.key]);
    if (n.have > 0) { val += n.have * it.price; if (c > 0) { valC += n.have * c; anyC = true; } }
    resvV += n.resv * it.price;
    if (n.need > 0) needN++;
  }
  const cnt = g => g === 'all' ? items.length : g === 'need' ? needN : items.filter(it => it.g === g).length;
  body.innerHTML = `
    <div class="ostats">
      <div class="debt"><span>${esc(t('stkValue'))}</span><b>${fmt(val)} ${esc(t('cur'))}</b>${anyC ? `<small>${esc(t('stkCost'))}: ${fmt(valC)}</small>` : ''}</div>
      <div title="${esc(t('stkResvT'))}"><span>${esc(t('stkResv'))}</span><b>${fmt(resvV)}</b></div>
      <button type="button" class="${needN ? 'bad' : ''}" data-act="sfilt" data-v="need"><span>${esc(t('stkNeed'))}</span><b>${needN}</b></button>
    </div>
    <div class="acts2 sacts">
      <button type="button" class="btn pri" data-act="sform" data-v="in">${IC.plus}${esc(t('stkIn'))}</button>
      <button type="button" class="btn" data-act="sform" data-v="out">${IC.minus}${esc(t('stkOut'))}</button>
      <button type="button" class="btn" data-act="sform" data-v="fix">${IC.count}${esc(t('stkFix'))}</button>
    </div>
    ${stockOn() ? '' : `<p class="sstart">${esc(t('stkStart'))}</p>`}
    <div class="otools"><input id="sq" type="search" placeholder="${esc(t('stkSearch'))}" value="${esc(stkQ)}" autocomplete="off"></div>
    <div class="chips small ofilt">${['all', ...GROUPS, 'need'].map(g => `<button type="button" class="chip${stkFilt === g ? ' on' : ''}" data-act="sfilt" data-v="${g}">${esc(t({ all: 'all', panel: 'panels', slat: 'slats', acc: 'g_acc', need: 'stkNeed' }[g]))}<i>${cnt(g)}</i></button>`).join('')}</div>
    <div class="olist" id="slist"></div>
    <div id="sneed"></div>
    <h3 class="shh">${esc(t('stkHist'))}</h3>
    <div id="shist"></div>
    <div class="acts2"><button type="button" class="btn" data-act="expord">${IC.down}${esc(t('exportF'))}</button><label class="btn">${esc(t('importF'))}<input type="file" accept=".json,application/json,text/plain" id="impstock" class="sr"></label></div>
    <p class="hint">${esc(t('ordBackup'))}</p>`;
  renderStockList();
  renderStockHist();
  body.scrollTop = top;
}
function renderStockList() {
  const st = stockState(), q = stkQ.trim().toLowerCase();
  const rows = stockItems().map(it => ({ it, n: itemNums(it, st) }))
    .filter(({ it, n }) => (stkFilt === 'all' || (stkFilt === 'need' ? n.need > 0 : it.g === stkFilt)) && findItem(it, q));
  byId('slist').innerHTML = rows.length ? rows.map(stockRow).join('') : `<p class="hint">${esc(t(stkFilt === 'need' ? 'stkNeedNone' : 'ordNone'))}</p>`;
  const nb = byId('sneed');
  if (stkFilt === 'need' && rows.length) {
    const txt = wa => [`${wa ? '*' : ''}${S.shop.name || t('app')}${wa ? '*' : ''} — ${t('stkNeedT')} (${dmy(today())}):`, ...rows.map(({ it, n }) => `• ${it.name}${it.code ? ` (${it.code})` : ''} — ${fm(n.need)} ${t('pcs')}`)].join('\n');
    nb.innerHTML = `<p class="hint" style="margin:12px 0 0">${esc(t('stkSendTo'))}</p><div class="acts2" style="margin-top:8px">
      <a class="btn wa" href="https://wa.me/?text=${encodeURIComponent(txt(true))}" target="_blank" rel="noopener">WhatsApp</a>
      <a class="btn tg" href="https://t.me/share/url?url=${encodeURIComponent(txt(false))}" target="_blank" rel="noopener">Telegram</a>
      <button type="button" class="btn" id="needCopy">${esc(t('copy'))}</button></div>`;
    byId('needCopy').onclick = () => copyText(txt(false));
  } else nb.innerHTML = '';
}
function stockRow({ it, n }) {
  const open = stkOpen === it.key, cls = n.free < 0 ? 'bad' : n.need > 0 ? 'low' : n.have <= 0 && !n.resv ? 'zero' : '';
  const line2 = n.free < 0 ? `<small class="lft">${esc(t('stkShort'))} ${fm(-n.free)}</small>`
    : n.need > 0 ? `<small class="lowt">${esc(t('stkLow'))}</small>` : '';
  return `<div class="sit ${cls}${open ? ' open' : ''}" id="si-${esc(it.key)}">
    <button type="button" class="ohead" data-act="sitx" data-k="${esc(it.key)}" aria-expanded="${open}">
      <div class="s1">${it.pic}<div><b>${esc(it.name)}</b><small>${esc(it.sub)}</small>${n.resv ? `<small>${esc(t('stkResv'))} ${fm(n.resv)} · ${esc(t('stkFree'))} ${fm(Math.max(0, n.free))}</small>` : ''}</div></div>
      <div class="o2"><b class="sq">${fm(n.have)}<small> ${esc(t('pcs'))}</small></b>${line2}</div>
    </button>
    ${open ? stockBody(it) : ''}
  </div>`;
}
function stockBody(it) {
  const k = esc(it.key), S2 = getStock(), st = stockState();
  const by = (st.by[it.key] || []).map(([x, q]) => `<div class="opay"><span>${esc(dmy(x.day || x.date))}</span><button type="button" class="lnk" data-act="sgo" data-id="${esc(x.id)}">${esc(nameOf(x))}${x.no ? ' № ' + x.no : ''} ›</button><b>${fm(q)} ${esc(t('pcs'))}</b></div>`).join('');
  const hist = stockHist().filter(h => h.items[it.key] != null).slice(0, 8)
    .map(h => `<div class="opay"><span>${esc(dmy(h.d))}</span><span>${esc(histTitle(h))}</span><b class="${sign(h, it.key) < 0 ? 'lft' : 'okp'}">${qtyTxt(h, it.key)}</b></div>`).join('');
  return `<div class="obody">
    <div class="kgrid two" style="margin-top:12px">
      <label><span>${esc(t('stkMin'))}</span><input id="smin-${k}" data-sm="${k}" value="${esc(S2.min[it.key] ?? '')}" inputmode="numeric" placeholder="0" autocomplete="off"></label>
      <label><span>${esc(t('stkCost1'))}</span><input id="scost-${k}" data-sc="${k}" value="${esc(S2.cost[it.key] ?? '')}" inputmode="numeric" placeholder="—" autocomplete="off"></label>
    </div>
    ${by ? `<h4>${esc(t('stkResvBy'))}</h4>${by}` : ''}
    <h4>${esc(t('stkHist'))}</h4>${hist || `<p class="hint">${esc(t('stkNoHist'))}</p>`}
  </div>`;
}
// moves and the orders that took goods, newest first
function stockHist() {
  const out = getStock().moves.map(m => ({ ...m, at: m.at || 0 }));
  for (const x of getOrders()) if (taken(x)) out.push({ id: x.id, k: 'ord', d: x.stock, at: x.stockAt || 0, items: needOf(x), x });
  return out.sort((a, b) => String(b.d).localeCompare(String(a.d)) || b.at - a.at);
}
const histTitle = h => h.k === 'ord' ? `${t('stkOrd')}${h.x.no ? ' № ' + h.x.no : ''} · ${nameOf(h.x)}` : t({ in: 'stkIn', out: 'stkOut', fix: 'stkFix' }[h.k] || 'stkFix');
const sign = (h, k) => h.k === 'in' ? 1 : h.k === 'fix' ? Math.sign(num(h.items[k])) : -1;
function qtyTxt(h, k) {
  const n = num(h.items[k]);
  if (h.k === 'fix') return `${fm(h.set && h.set[k] != null ? h.set[k] : n)} (${n < 0 ? '−' : '+'}${fm(Math.abs(n))})`;
  return (h.k === 'in' ? '+' : '−') + fm(Math.abs(n));
}
function renderStockHist() {
  const all = stockHist(), names = itemNames();
  byId('shist').innerHTML = all.length ? all.slice(0, stkHistN).map(h => {
    const ks = Object.keys(h.items).filter(k => names.has(k));
    const list = ks.slice(0, 4).map(k => `${esc(names.get(k))} <b>${qtyTxt(h, k)}</b>`).join(', ') + (ks.length > 4 ? ` +${ks.length - 4}` : '');
    return `<div class="shrow k-${h.k}"><div><b>${esc(histTitle(h))}</b><small>${[dmy(h.d), h.note].filter(Boolean).map(esc).join(' · ')}</small><p>${list}</p></div><button type="button" class="ib" data-act="delmove" data-id="${esc(h.id)}" data-k="${h.k}" aria-label="${esc(t('remove'))}">${IC.x}</button></div>`;
  }).join('') + (all.length > stkHistN ? `<button type="button" class="btn" data-act="smore" style="margin-top:10px">${esc(t('stkMore'))}</button>` : '')
    : `<p class="hint">${esc(t('stkNoHist'))}</p>`;
}

/* goods came / went / counted: one form, a line for every product */
function stockFormHTML() {
  const f = stkForm, title = { in: 'stkIn', out: 'stkOut', fix: 'stkFix' }[f.k], hint = { in: 'stkHintIn', out: 'stkHintOut', fix: 'stkHintFix' }[f.k];
  return `<div class="sform k-${f.k}">
    <div class="sfh"><button type="button" class="btn" data-act="sback">‹ ${esc(t('back'))}</button><h3>${esc(t(title))}</h3></div>
    <p class="hint">${esc(t(hint))}</p>
    <div class="sfmeta${f.k === 'fix' ? ' one' : ''}">
      <label><span>${esc(t('payDate'))}</span><input type="date" id="sf-d" data-sf="d" value="${esc(f.d)}"></label>
      ${f.k !== 'fix' ? `<label><span>${esc(t('oNote'))}</span><input id="sf-note" data-sf="note" value="${esc(f.note)}" placeholder="${esc(t(f.k === 'in' ? 'stkNoteIn' : 'stkNoteOut'))}" autocomplete="off"></label>` : ''}
    </div>
    <input id="sfq" type="search" placeholder="${esc(t('stkSearch'))}" value="${esc(f.f)}" autocomplete="off">
    <div class="sfr sfhd"><span></span><span></span><span>${esc(t(f.k === 'fix' ? 'stkCounted' : 'stkQty'))}</span>${f.k === 'in' ? `<span>${esc(t('price'))}</span>` : ''}</div>
    <div id="sfrows" class="sfrows"></div>
    <div class="sfoot"><span id="sfsum"></span><button type="button" class="btn pri" data-act="ssave">${esc(t('save'))}</button></div>
  </div>`;
}
function renderFormRows() {
  const f = stkForm, st = stockState(), q = f.f.trim().toLowerCase(), cost = getStock().cost;
  let g0 = '';
  byId('sfrows').innerHTML = stockItems().filter(it => findItem(it, q)).map(it => {
    const have = st.have[it.key] || 0, k = esc(it.key), v = f.q[it.key] ?? '';
    const head = it.g !== g0 ? `<h4>${esc(t({ panel: 'panels', slat: 'slats', acc: 'g_acc' }[it.g]))}</h4>` : '';
    g0 = it.g;
    return head + `<div class="sfr${String(v).trim() ? ' on' : ''}">${it.pic}<div class="sfn"><b>${esc(it.name)}</b><small>${esc(t('stkHave'))}: ${fm(have)}${it.code ? ' · ' + esc(it.code) : ''}</small></div>
      <input id="sfq-${k}" data-sq="${k}" value="${esc(v)}" inputmode="decimal" placeholder="${f.k === 'fix' ? fm(have) : '0'}" autocomplete="off" aria-label="${esc(it.name)}: ${esc(t(f.k === 'fix' ? 'stkCounted' : 'stkQty'))}">
      ${f.k === 'in' ? `<input id="sfc-${k}" data-scf="${k}" value="${esc(f.c[it.key] ?? '')}" inputmode="numeric" placeholder="${cost[it.key] ? fmt(cost[it.key]) : '—'}" autocomplete="off" aria-label="${esc(it.name)}: ${esc(t('price'))}">` : ''}
    </div>`;
  }).join('');
  formSum();
}
function formSum() {
  const f = stkForm, ks = Object.keys(f.q).filter(k => String(f.q[k]).trim() !== '');
  let q = 0, money = 0;
  const cost = getStock().cost;
  for (const k of ks) { const n = num(f.q[k]); q += n; money += n * (num(f.c[k]) || num(cost[k])); }
  const el = byId('sfsum');
  if (el) el.textContent = ks.length ? t('stkSumN', { n: ks.length, q: fm(q) }) + (f.k === 'in' && money ? ` · ${fmt(money)} ${t('cur')}` : '') : '';
}
function saveStockForm() {
  const f = stkForm, st = stockState(), items = {}, set = {}, cost = {};
  for (const [k, raw] of Object.entries(f.q)) {
    if (String(raw).trim() === '') continue;
    const n = Math.round(num(raw) * 100) / 100;
    if (f.k === 'fix') { if (n < 0) continue; set[k] = n; items[k] = Math.round((n - (st.have[k] || 0)) * 100) / 100; }
    else if (n > 0) { items[k] = n; const c = num(f.c[k]); if (f.k === 'in' && c > 0) cost[k] = Math.round(c); }
  }
  if (!Object.keys(items).length) { toast(t('stkEmpty')); return; }
  const S2 = getStock(), m = { id: uid(), k: f.k, d: f.d || today(), at: Date.now(), items };
  if (f.note.trim()) m.note = f.note.trim();
  if (f.k === 'fix') m.set = set;
  if (Object.keys(cost).length) { m.cost = cost; Object.assign(S2.cost, cost); }
  S2.moves.push(m);
  setStock();
  stkForm = null;
  renderStock();
  byId('stockBody').scrollTop = 0;
  stockChanged();
  toast(t('savedOk'));
}

/* ---------------- profit: what an order leaves after goods, installer and its costs; the month's report ---------------- */
// An order is sold the day it goes to "installing" or "done" (x.sold); the purchase prices of its goods are kept that day (x.cst),
// so a later purchase at another price does not change a month that is over.
let expData = null, prM = '';
const profOpen = new Set();
const MONTH_CATS = ['rent', 'salary', 'util', 'tax', 'ads', 'car'];
function getExp() {
  if (!expData) { const s = store.get(K.exp, null) || {}; expData = { list: (Array.isArray(s.list) ? s.list : []).filter(e => e && e.id && num(e.sum) > 0) }; }
  return expData;
}
function setExp() { if (!store.set(K.exp, getExp())) toast(t('storage')); }
const ymOf = d => String(d || '').slice(0, 7);
const soldDay = x => outSt(x.st) ? (x.sold || x.day || x.date || '') : '';
const money = v => (v < 0 ? '−' : '') + fmt(Math.abs(v));
const pctOf = (a, b) => b ? Math.round(a / b * 100) : 0;
function saleOnStatus(x, was) {
  if (!outSt(x.st)) { delete x.sold; delete x.cst; return; }
  if (outSt(was) || x.sold) return;
  x.sold = today();
  const cost = getStock().cost, c = {};
  for (const k of Object.keys(needOf(x))) if (num(cost[k]) > 0) c[k] = num(cost[k]);
  x.cst = c;
}
function profitOf(x) {
  const oc = ordCalc(x), cost = getStock().cost, cst = x.cst || {};
  let mat = 0;
  const miss = [];
  for (const [k, n] of Object.entries(oc.need)) { const c = num(cst[k] ?? cost[k]); if (c > 0) mat += n * c; else miss.push(k); }
  const instAuto = Math.round(oc.labor * num(S.laborCost));
  const inst = x.inst != null && String(x.inst).trim() !== '' ? num(x.inst) : instAuto;
  const exp = (x.exp || []).reduce((a, e) => a + num(e.sum), 0), sale = num(x.total);
  const profit = Math.round(sale - mat - inst - exp);
  return { sale, mat: Math.round(mat), miss, inst, instAuto, exp, profit, area: oc.labor };
}
const missText = keys => { const names = itemNames(); return keys.map(k => names.get(k)).filter(Boolean).join(', '); };

// in the order: one line, the details open on a tap
function ordProfit(x) {
  if (x.st === 'lost' || !num(x.total)) return '';
  const p = profitOf(x), id = esc(x.id);
  return `<details class="oprof"${profOpen.has(x.id) ? ' open' : ''} data-id="${id}">
    <summary>${esc(t(outSt(x.st) ? 'profit' : 'prExpected'))}: <b id="opf-${id}" class="${p.profit < 0 ? 'lft' : 'okp'}">${money(p.profit)} (${pctOf(p.profit, p.sale)}%)</b>${p.miss.length ? ' <i class="pw">⚠</i>' : ''}</summary>
    <div class="oprb">
      <div class="prl"><span>${esc(t('prSales'))}</span><b>${fmt(p.sale)}</b></div>
      <div class="prl"><span>−&nbsp;${esc(t('prMat'))}</span><b>${fmt(p.mat)}</b></div>
      ${p.miss.length ? `<p class="pwarn">⚠ ${esc(t('prMiss', { l: missText(p.miss) }))}</p>` : ''}
      <label class="prl"><span>−&nbsp;${esc(t('prInstL'))}${p.area ? `<small>${fm(p.area)} ${esc(t('m2'))}${num(S.laborCost) ? ` × ${fmt(num(S.laborCost))}` : ''}</small>` : ''}</span><input id="oi-${id}" data-o="${id}.inst" value="${esc(x.inst ?? '')}" placeholder="${fmt(p.instAuto)}" inputmode="numeric" autocomplete="off"></label>
      ${x.exp.map((e, i) => `<div class="prl"><span>−&nbsp;${esc(e.name || t('prExp'))}</span><b>${fmt(num(e.sum))}</b><button type="button" class="ib" data-act="delexp" data-id="${id}" data-i="${i}" aria-label="${esc(t('remove'))}">${IC.x}</button></div>`).join('')}
      <div class="oadd"><label><span>${esc(t('prExpName'))}</span><input id="oxn-${id}" placeholder="${esc(t('prExpPh'))}" autocomplete="off"></label><label><span>${esc(t('paySum'))}</span><input id="oxs-${id}" inputmode="numeric" autocomplete="off"></label><button type="button" class="btn" data-act="addexp" data-id="${id}">${IC.plus}${esc(t('prAddExp'))}</button></div>
      <div class="prl tot"><span>${esc(t('profit'))}</span><b id="opt-${id}" class="${p.profit < 0 ? 'lft' : ''}">${money(p.profit)} ${esc(t('cur'))}</b></div>
    </div>
  </details>`;
}
// the installer's sum typed in place: only the numbers change, the field keeps its focus
function profUpdate(id) {
  const x = getOrders().find(o => o.id === id);
  if (!x) return;
  const p = profitOf(x), a = byId('opf-' + id), b2 = byId('opt-' + id);
  if (a) { a.textContent = `${money(p.profit)} (${pctOf(p.profit, p.sale)}%)`; a.className = p.profit < 0 ? 'lft' : 'okp'; }
  if (b2) { b2.textContent = `${money(p.profit)} ${t('cur')}`; b2.className = p.profit < 0 ? 'lft' : ''; }
}

function monthData(ym) {
  const ords = getOrders().filter(x => ymOf(soldDay(x)) === ym).map(x => ({ x, p: profitOf(x) }))
    .sort((a, b) => String(soldDay(b.x)).localeCompare(String(soldDay(a.x))));
  const sum = f => ords.reduce((a, o) => a + o.p[f], 0);
  const shop = getExp().list.filter(e => ymOf(e.d) === ym).sort((a, b) => String(b.d).localeCompare(String(a.d)));
  const shopSum = shop.reduce((a, e) => a + num(e.sum), 0), ordProfit = sum('profit');
  const cash = getOrders().reduce((a, x) => a + x.pays.filter(p => ymOf(p.d) === ym).reduce((s, p) => s + num(p.sum), 0), 0);
  return { ords, shop, shopSum, ordProfit, net: ordProfit - shopSum, cash, sale: sum('sale'), mat: sum('mat'), inst: sum('inst'), exp: sum('exp'), miss: [...new Set(ords.flatMap(o => o.p.miss))] };
}
const ymAdd = (ym, k) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + k, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const ymName = ym => { const [y, m] = ym.split('-').map(Number); return `${t('mon' + m)} ${y}`; };
function openProfit() {
  if (!prM) prM = today().slice(0, 7);
  renderProfit();
  const d = byId('dlgProfit');
  d.open || d.showModal();
}
function renderProfit() {
  const body = byId('profitBody'), top = body.scrollTop, ym = prM, cur = today().slice(0, 7), d = monthData(ym);
  const row = (label, v, cls = '') => `<tr class="${cls}"><td>${label}</td><td class="n">${money(v)}</td></tr>`;
  // what sold best this month
  const sold = {};
  for (const { x } of d.ords) for (const [k, s] of Object.entries(ordCalc(x).sold)) { const o = sold[k] || (sold[k] = { q: 0, sum: 0 }); o.q += s.q; o.sum += s.sum; }
  const names = itemNames(), best = Object.entries(sold).filter(([k]) => names.has(k)).sort((a, b) => b[1].sum - a[1].sum).slice(0, 5);
  const six = [5, 4, 3, 2, 1, 0].map(i => ymAdd(cur, -i)).map(m => ({ m, d: m === ym ? d : monthData(m) }));
  const dayIn = ym === cur ? today() : `${ym}-01`;
  body.innerHTML = `
    <div class="pmon"><button type="button" class="ib" data-act="pm" data-v="${ymAdd(ym, -1)}" aria-label="${esc(ymName(ymAdd(ym, -1)))}">‹</button><b>${esc(ymName(ym))}</b><button type="button" class="ib" data-act="pm" data-v="${ymAdd(ym, 1)}" aria-label="${esc(ymName(ymAdd(ym, 1)))}"${ym >= cur ? ' disabled' : ''}>›</button></div>
    <div class="ostats pst"><div class="debt${d.net < 0 ? ' neg' : ''}"><span>${esc(t('prNet'))}</span><b>${money(d.net)} ${esc(t('cur'))}</b></div><div><span>${esc(t('prCash'))}</span><b>${fmt(d.cash)}</b></div></div>
    <table class="ptab">
      ${row(esc(t('prSalesN', { n: d.ords.length })), d.sale)}
      ${row('− ' + esc(t('prMat')), -d.mat)}
      ${d.inst ? row('− ' + esc(t('prInst')), -d.inst) : ''}
      ${d.exp ? row('− ' + esc(t('prExp')), -d.exp) : ''}
      ${row(`${esc(t('prOrd'))}${d.sale ? ` <small>${pctOf(d.ordProfit, d.sale)}%</small>` : ''}`, d.ordProfit, 'sub')}
      ${row('− ' + esc(t('prShop')), -d.shopSum)}
      ${row(esc(t('prNet')), d.net, 'tot')}
    </table>
    ${d.miss.length ? `<p class="pwarn">⚠ ${esc(t('prMiss', { l: missText(d.miss) }))}</p>` : ''}
    <h3 class="shh">${esc(t('prSoldOrders'))}</h3>
    ${d.ords.length ? `<div class="olist">${d.ords.map(({ x, p }) => `<button type="button" class="ord pord st-${x.st}" data-act="pgo" data-id="${esc(x.id)}"><div class="o1"><b>${esc(nameOf(x))}${x.no ? ' № ' + x.no : ''}</b><small>${esc(dmy(soldDay(x)))} · ${esc(t('st_' + x.st))}${p.miss.length ? ' · ⚠' : ''}</small></div><div class="o2"><b>${fmt(p.sale)}</b><small class="${p.profit < 0 ? 'lft' : 'okp'}">${esc(t('profit'))} ${money(p.profit)} · ${pctOf(p.profit, p.sale)}%</small></div></button>`).join('')}</div>` : `<p class="hint">${esc(t('prNone'))}</p>`}
    ${best.length ? `<h3 class="shh">${esc(t('prTop'))}</h3>${best.map(([k, s]) => `<div class="opay"><span>${fm(s.q)} ${esc(t('pcs'))}</span><span>${esc(names.get(k))}</span><b>${fmt(s.sum)}</b></div>`).join('')}` : ''}
    <h3 class="shh">${esc(t('prShop'))}</h3>
    <p class="hint">${esc(t('prShopHint'))}</p>
    ${d.shop.map(e => `<div class="pexp"><span>${esc(dmy(e.d))}</span><b>${esc(e.name)}</b><span>${fmt(num(e.sum))}</span><button type="button" class="ib" data-act="delsexp" data-id="${esc(e.id)}" aria-label="${esc(t('remove'))}">${IC.x}</button></div>`).join('')}
    <div class="chips small pcats">${MONTH_CATS.map(c => `<button type="button" class="chip" data-act="pcat" data-v="${esc(t('ex_' + c))}">${esc(t('ex_' + c))}</button>`).join('')}</div>
    <div class="oadd pnew">
      <label><span>${esc(t('prExpName'))}</span><input id="pxn" autocomplete="off"></label>
      <label><span>${esc(t('paySum'))}</span><input id="pxs" inputmode="numeric" autocomplete="off"></label>
      <label><span>${esc(t('payDate'))}</span><input type="date" id="pxd" value="${dayIn}"></label>
      <button type="button" class="btn" data-act="addsexp">${IC.plus}${esc(t('prAddExp'))}</button>
    </div>
    <h3 class="shh">${esc(t('prMonths'))}</h3>
    <table class="ptab six"><thead><tr><th>${esc(t('prMonth'))}</th><th class="n">${esc(t('prSales'))}</th><th class="n">${esc(t('prNet'))}</th></tr></thead><tbody>
      ${six.map(({ m, d: md }) => `<tr class="${m === ym ? 'on' : ''}" data-act="pm" data-v="${m}"><td>${esc(ymName(m))}</td><td class="n">${fmt(md.sale)}</td><td class="n${md.net < 0 ? ' lft' : ''}">${money(md.net)}</td></tr>`).join('')}
    </tbody></table>
    <div class="acts2"><button type="button" class="btn" data-act="expord">${IC.down}${esc(t('exportF'))}</button><label class="btn">${esc(t('importF'))}<input type="file" accept=".json,application/json,text/plain" id="impprofit" class="sr"></label></div>
    <p class="hint">${esc(t('ordBackup'))}</p>`;
  body.scrollTop = top;
}

/* ---------------- catalog and prices ---------------- */
let editId = null;
const newProd = () => ({ id: 'u' + uid(), name: t('newItem'), code: '', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 0, tex: { k: 'solid', c: ['#d9cbb4'], gloss: 0.3 } });
// open the catalog on one product's card
function openEditor(id) {
  editId = id;
  renderKat();
  const d = byId('dlgKat');
  d.open || d.showModal();
  const e = byId('pi-' + id);
  if (e) e.closest('.prow').scrollIntoView({ block: 'start' });
}
function prodRow(p) {
  return `<button type="button" class="prow" data-act="editp" data-id="${esc(p.id)}"><img id="pi-${esc(p.id)}" src="${swatchURL(p)}" alt=""><div><b id="pn-${esc(p.id)}">${esc(pname(p))}</b><small id="ps-${esc(p.id)}">${esc(prodSub(p))}</small></div><span class="pp" id="pp-${esc(p.id)}">${fmt(num(p.price))}</span></button>`
    + (editId === p.id ? prodEdit(p) : '');
}
const prodSub = p => [p.code, t('t_' + p.type), `${Math.round(p.w * 1000)}×${Math.round(p.l * 1000)}×${p.t || ''} ${latinIf('мм')}`].filter(Boolean).join(' · ');
function prodEdit(p) {
  const tex = p.tex || { k: 'solid', c: ['#dddddd'] }, cols = (tex.c || []).slice(0, 3);
  const kinds = ['marble', 'onyx', 'wood', 'stone', 'fabric', 'solid', 'mirror'];
  const f = (k, label, v, mode = 'decimal') => `<label><span>${esc(label)}</span><input id="pe-${k}" data-p="${esc(p.id)}.${k}" value="${esc(v)}" inputmode="${mode}" autocomplete="off"></label>`;
  return `<div class="pedit">
    <p class="hint">${esc(t('photoNote'))}</p>
    <div class="acts2" style="margin:8px 0 12px">
      <label class="btn${p.img ? '' : ' pri'}">${esc(t(p.img ? 'photoNew' : 'photo'))}<input type="file" accept="image/*" id="pe-photo" data-photo="${esc(p.id)}" class="sr"></label>
      ${p.img ? `<button type="button" class="btn" data-act="nophoto" data-id="${esc(p.id)}">${esc(t('photoDel'))}</button>` : ''}
    </div>
    <div class="kgrid">
      ${p.img ? `<label class="wrap" style="grid-column:1/-1"><span>${esc(t('imgcm'))}</span><input id="pe-imgcm" data-p="${esc(p.id)}.imgcm" value="${p.imgW > 0 ? Math.round(p.imgW * 100) : ''}" placeholder="${esc(t('wholePanel'))}" inputmode="numeric" autocomplete="off"></label>` : ''}
      <label style="grid-column:1/-1"><span>${esc(t('name'))}</span><input id="pe-name" data-p="${esc(p.id)}.name" value="${esc(tx(p.name))}" autocomplete="off"></label>
      ${f('code', t('code'), p.code || '', 'text')}
      <label><span>${esc(t('type'))}</span><select id="pe-type" data-p="${esc(p.id)}.type"><option value="panel"${p.type === 'panel' ? ' selected' : ''}>${esc(t('t_panel'))}</option><option value="slat"${p.type === 'slat' ? ' selected' : ''}>${esc(t('t_slat'))}</option></select></label>
      ${f('price', t('price1'), p.price, 'numeric')}
      ${f('wmm', t('wmm'), Math.round(p.w * 1000), 'numeric')}
      ${f('lmm', t('lmm'), Math.round(p.l * 1000), 'numeric')}
      ${f('t', t('tmm'), p.t || '', 'numeric')}
    </div>
    <div class="kgrid">
      <label><span>${esc(t('look'))}</span><select id="pe-k" data-p="${esc(p.id)}.k">${kinds.map(k => `<option value="${k}"${tex.k === k ? ' selected' : ''}>${esc(t('k_' + k))}</option>`).join('')}</select></label>
      <div><span class="hint">${esc(t('colors'))}</span><div class="pcols">${[0, 1, 2].map(i => `<input type="color" id="pe-c${i}" data-p="${esc(p.id)}.c${i}" value="${esc(cols[i] || cols[0] || '#cccccc')}" aria-label="${esc(t('colors'))} ${i + 1}">`).join('')}</div></div>
      <label><span>${esc(t('gloss'))}</span><input type="range" id="pe-g" min="0" max="1" step="0.05" data-p="${esc(p.id)}.gloss" value="${tex.gloss ?? (tex.k === 'marble' ? 0.85 : 0.3)}" style="height:44px;padding:0;background:none;border:0"></label>
    </div>
    <div class="acts2" style="margin:4px 0 0">
      <button type="button" class="btn del" data-act="delprod" data-id="${esc(p.id)}">${esc(t('remove'))}</button>
    </div>
  </div>`;
}
function renderKat() {
  const sh = S.shop, P = S.prof, G = S.glue;
  const f = (id, k, label, v, mode = 'numeric') => `<label><span>${esc(label)}</span><input id="${id}" data-s="${k}" value="${esc(v)}" inputmode="${mode}" autocomplete="off"></label>`;
  byId('katBody').innerHTML = `
    <div class="ksec"><h3>${esc(t('shop'))}</h3><div class="kgrid">
      ${f('sName', 'shop.name', t('shopName'), sh.name || '', 'text')}${f('sPhone', 'shop.phone', t('cPhone'), sh.phone || '', 'tel')}${f('sAddr', 'shop.address', t('cAddr'), sh.address || '', 'text')}
    </div></div>
    <div class="ksec"><h3>${esc(t('accs'))}</h3><p class="hint">${esc(t('samplePrices'))}</p><div class="kgrid">
      ${f('sPl', 'prof.len', t('profLen'), P.len, 'decimal')}${f('sPj', 'prof.joint', t('pj'), P.joint)}${f('sPi', 'prof.inner', t('pi'), P.inner)}${f('sPo', 'prof.outer', t('po'), P.outer)}
      ${f('sPe', 'prof.edge', t('pe'), P.edge)}${f('sGp', 'glue.price', t('glueP'), G.price)}${f('sGm', 'glue.m2', t('glueM2'), G.m2, 'decimal')}
      ${f('sLb', 'labor', t('laborP'), S.labor)}${f('sLc', 'laborCost', t('laborCost'), S.laborCost)}
      <label class="ck"><input type="checkbox" id="sEt" data-s="edgeTop"${S.edgeTop ? ' checked' : ''}><span>${esc(t('edgeTop'))}</span></label>
      <label class="ck"><input type="checkbox" id="sEb" data-s="edgeBottom"${S.edgeBottom ? ' checked' : ''}><span>${esc(t('edgeBottom'))}</span></label>
    </div></div>
    <div class="ksec"><h3>${esc(t('panels'))} · ${esc(t('slats'))}</h3><div class="plist" id="plist">${S.catalog.map(prodRow).join('')}</div>
      <div class="acts2"><button type="button" class="btn pri" data-act="addprod">${IC.plus}${esc(t('newItem'))}</button></div></div>
    <div class="ksec"><h3>${esc(t('ideas'))}</h3><p class="hint">${esc(t('designsHint'))}</p>
      <div class="plist">${S.designs.map(d => `<div class="drow2"><img src="${esc(d.img || designURL(d))}" alt=""><label><span>${esc(t('designName'))}</span><input id="dn-${esc(d.id)}" data-dn="${esc(d.id)}" value="${esc(d.name)}" autocomplete="off"></label><label class="ib pic" title="${esc(t('dPhoto'))}">${IC.img}<input type="file" accept="image/*" data-dimg="${esc(d.id)}" class="sr" aria-label="${esc(t('dPhoto'))}"></label><button type="button" class="ib" data-act="deldesign" data-v="${esc(d.id)}" aria-label="${esc(t('remove'))}">${IC.x}</button></div>`).join('')}</div>
      <div class="kgrid pss" style="margin-top:10px">${PRESETS.map(ps => `<label class="ck"><input type="checkbox" id="hp-${ps.id}" data-ps="${ps.id}"${S.hidePs.includes(ps.id) ? '' : ' checked'}><span>${esc(t('ps_' + ps.id))}</span></label>`).join('')}</div></div>
    <div class="ksec"><div class="acts2">
      <button type="button" class="btn" data-act="expcat">${esc(t('exportF'))}</button>
      <button type="button" class="btn" data-act="copycat">${esc(t('copy'))}</button>
      <label class="btn">${esc(t('importF'))}<input type="file" accept=".json,application/json,text/plain" id="impcat" class="sr"></label>
      <button type="button" class="btn del" data-act="resetcat">${esc(t('resetCat'))}</button>
    </div></div>`;
}
function catJSON() { const { shop, prof, glue, labor, laborCost, edgeTop, edgeBottom, catalog, designs, hidePs } = S; return JSON.stringify({ shop, prof, glue, labor, laborCost, edgeTop, edgeBottom, catalog, designs, hidePs }, null, 1); }
function catalogChanged(id, look) {
  saveSettings();
  needCache.clear(); stkVer++;
  recalc();
  estSig = ''; cutSig = '';
  renderDerived();
  if (look) { renderDesign(); renderElevs(); }
  schedule3D();
  if (id) {
    const p = prodById(id);
    if (p) {
      const set = (k, v) => { const e = byId(k + id); if (e) e.textContent = v; };
      set('pn-', pname(p)); set('ps-', prodSub(p)); set('pp-', fmt(num(p.price)));
      if (look) { const im = byId('pi-' + id); if (im) im.src = swatchURL(p); }
    }
  }
}

/* ---------------- render ---------------- */
function renderStatic() {
  document.documentElement.lang = getLang() === 'ru' ? 'ru' : 'kaa';
  $$('[data-i]').forEach(e => { e.textContent = t(e.dataset.i); });
  // on phones the top buttons show only their icons: the name stays for a long press and screen readers
  $$('.top .hb').forEach(b => { const n = b.querySelector('span'); if (n) { b.title = n.textContent; b.setAttribute('aria-label', n.textContent); } });
  byId('shopName').textContent = S.shop.name || t('app');
  document.title = S.shop.name || t('app');
  const ls = byId('lang');
  ls.innerHTML = LANGS.map(([k, n]) => `<option value="${k}"${k === getLang() ? ' selected' : ''}>${n}</option>`).join('');
  byId('cName').value = prj.client.name; byId('cPhone').value = prj.client.phone; byId('cAddr').value = prj.client.addr;
  $$('.views button').forEach(b => b.classList.toggle('on', r3d && r3d.lastView === b.dataset.view3));
  renderFbar(); renderFmenu();
}
function renderDerived() { renderElevs(); renderEst(); }
function renderAll() {
  recalc();
  estSig = ''; cutSig = '';
  byId('opts').dataset.lang = '';
  renderStatic();
  renderRoom();
  renderDerived();
  renderDesign();
  schedule3D();
}

/* ---------------- input ---------------- */
const M_FIELDS = /^(r\.[LWHaD]|w\.\d+\.(h|bend)|z\.\d+\.\d+\.w|o\.\d+\.\d+\.[whxy])$/;
function setPath(k, v) {
  const [a, ...p] = k.split('.'), r = R();
  if (a === 'c') prj.client[p[0]] = v;
  else if (a === 'r') r[p[0]] = v;
  else if (a === 'w') r.walls[+p[0]][p[1]] = v;
  else if (a === 'z') r.walls[+p[0]].zones[+p[1]][p[2]] = v;
  else if (a === 'o') r.walls[+p[0]].open[+p[1]][p[2]] = v;
  else if (a === 'opts') prj.opts[p[0]] = v;
  else if (a === 'x') prj.extras[+p[0]][p[1]] = v;
  else if (a === 'over') { const key = p.join('.'); if (v === '' || v == null) delete prj.over[key]; else prj.over[key] = v; }
}
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'aihint') { ai.hint = el.value.slice(0, 300); return; }
  if (el.id === 'auhint') { au.hint = el.value.slice(0, 300); return; }
  if (el.id === 'phM') { const w = phItem(); if (w && phd.sel[0] === 'w') { w.m = el.value.trim(); phSoon(); } return; }
  if (el.id === 'phH') { const v = num(el.value); if (v >= 1.8 && v <= 8) { phd.Hm = v; phd.tex.clear(); phSoon(); const m = byId('phM'), w = phItem(); if (m && w && phd.sel[0] === 'w') m.placeholder = '≈ ' + fm(phWidth(w)); } return; }
  if (el.id === 'gptHint') { gpt.hint = el.value.slice(0, 300); return; }
  if (el.dataset.k) {
    remember();
    setPath(el.dataset.k, el.type === 'checkbox' ? el.checked : el.value);
    const k = el.dataset.k;
    if (k === 'r.name') renderRoomTabs();
    if (k === 'r.n') { reshape(R()); changed('room'); return; }
    changed(k === 'r.paint' ? 'paint' : '');
    if (k.startsWith('c.')) renderEst();
  } else if (el.dataset.s) {
    const [a, b] = el.dataset.s.split('.');
    const v = el.type === 'checkbox' ? el.checked : (a === 'shop' ? el.value : num(el.value));
    if (b) S[a][b] = v; else S[a] = v;
    if (a === 'shop') renderStatic();
    catalogChanged();
  } else if (el.dataset.p) {
    const [id, f] = el.dataset.p.split('.'), p = prodById(id);
    if (!p) return;
    let look = false;
    if (f === 'name' || f === 'code') p[f] = el.value;
    else if (f === 'price' || f === 't') p[f] = num(el.value);
    else if (f === 'wmm' || f === 'lmm') { const v = num(el.value) / 1000; if (v > 0.02) { p[f === 'wmm' ? 'w' : 'l'] = v; look = true; } }
    else if (f === 'type') { p.type = el.value; look = true; }
    else if (f === 'imgcm') { const v = num(el.value); if (v >= 1) p.imgW = v / 100; else delete p.imgW; look = true; }
    else if (f === 'k' || /^c\d$/.test(f) || f === 'gloss') {
      p.tex = { ...(p.tex || {}), c: (p.tex && p.tex.c ? p.tex.c.slice() : ['#cccccc']) };
      if (f === 'k') p.tex.k = el.value;
      else if (f === 'gloss') p.tex.gloss = num(el.value);
      else { const i = +f[1]; while (p.tex.c.length <= i) p.tex.c.push(p.tex.c[0]); p.tex.c[i] = el.value; }
      look = true;
    }
    catalogChanged(id, look);
  } else if (el.dataset.o) {
    const [id, f] = el.dataset.o.split('.');
    updOrder(id, x => { x[f] = el.value; }, false);
    if (f === 'inst') profUpdate(id);
    if (f === 'day') { // the row's day mark changes in place: redrawing would close the phone's date picker
      const o1 = byId('ord-' + id) && byId('ord-' + id).querySelector('.o1'), x = getOrders().find(o => o.id === id);
      if (o1 && x) { const em = o1.querySelector('em'); if (em) em.remove(); o1.insertAdjacentHTML('beforeend', dayTag(x)); }
    }
  } else if (el.id === 'oq') {
    ordQ = el.value;
    renderOrderList();
  } else if (el.id === 'sq') {
    stkQ = el.value;
    renderStockList();
  } else if (stkForm && el.id === 'sfq') {
    stkForm.f = el.value;
    renderFormRows();
  } else if (stkForm && el.dataset.sq) {
    stkForm.q[el.dataset.sq] = el.value;
    el.closest('.sfr').classList.toggle('on', el.value.trim() !== '');
    formSum();
  } else if (stkForm && el.dataset.scf) {
    stkForm.c[el.dataset.scf] = el.value;
    formSum();
  } else if (stkForm && el.dataset.sf) {
    stkForm[el.dataset.sf] = el.value;
  } else if (el.dataset.sm || el.dataset.sc) {
    const S2 = getStock(), o = el.dataset.sm ? S2.min : S2.cost, k = el.dataset.sm || el.dataset.sc, v = el.value.trim();
    if (v === '' || !(num(v) > 0)) delete o[k]; else o[k] = num(v);
    setStock();
  } else if (el.dataset.dn) {
    const d = S.designs.find(x => x.id === el.dataset.dn);
    if (d) { d.name = el.value; saveSettings(); }
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'gptQ') { gpt.q = e.target.value; gptSave(); return; }
  const el = e.target;
  if (el.id === 'aifile' && el.files && el.files.length) { aiDraw([...el.files].slice(0, ai.max)); return; }
  if (el.dataset.fl != null || el.dataset.fa != null) { freeTyped(el.dataset.fl != null ? 'l' : 'a', +(el.dataset.fl ?? el.dataset.fa), num(el.value)); return; }
  // sizes typed in centimetres (520) become metres (5.2)
  if (el.dataset.k && M_FIELDS.test(el.dataset.k) && el.value.trim() !== '') {
    let v = num(el.value);
    // a curve deeper than 5 m is not a curve: it is centimetres
    if (v > (el.dataset.k.endsWith('.bend') ? 5 : 30)) v = v / 100;
    const s = fm(v);
    if (s !== el.value) { el.value = s; setPath(el.dataset.k, s); changed(); }
  }
  if (el.id === 'impcat' && el.files && el.files[0]) {
    el.files[0].text().then(txt => {
      const d = JSON.parse(txt);
      if (!d || !Array.isArray(d.catalog)) throw new Error('catalog');
      Object.assign(S, { shop: { ...S.shop, ...d.shop }, prof: { ...S.prof, ...d.prof }, glue: { ...S.glue, ...d.glue }, labor: d.labor ?? S.labor, laborCost: d.laborCost ?? S.laborCost, edgeTop: d.edgeTop ?? S.edgeTop, edgeBottom: d.edgeBottom ?? S.edgeBottom, catalog: d.catalog,
        designs: Array.isArray(d.designs) ? okDesigns(d.designs) : S.designs, hidePs: Array.isArray(d.hidePs) ? d.hidePs : S.hidePs });
      editId = null;
      renderKat(); renderStatic(); catalogChanged(null, true); renderWalls();
      toast(t('loaded'));
    }).catch(() => toast(t('badFile')));
  }
  if (el.dataset.photo && el.files && el.files[0]) {
    const p = prodById(el.dataset.photo);
    shrinkPhoto(el.files[0]).then(ph => { p.img = ph.url; p.imgA = ph.a; renderKat(); catalogChanged(p.id, true); }).catch(() => toast(t('badFile')));
  }
  // "Add panel" in the design strip: the photo becomes a new product on the selected wall
  if (el.id === 'newPanel' && el.files && el.files[0]) {
    shrinkPhoto(el.files[0]).then(ph => {
      const n = S.catalog.filter(p => /^u/.test(p.id)).length + 1;
      const p = { ...newProd(), name: `${t('myPanel')} ${n}`, img: ph.url, imgA: ph.a };
      S.catalog.unshift(p);
      catalogChanged(p.id, true);
      applyMat(p.id);
      byId('swatches').scrollLeft = 0;
      openEditor(p.id);
    }).catch(() => toast(t('badFile')));
    el.value = '';
  }
  if (el.id === 'phFile' && el.files && el.files[0]) { phOpen(el.files[0]); el.value = ''; return; }
  if (el.id === 'dsFromPhoto' && el.files && el.files[0]) { saveDesignDlg(el.files[0]); el.value = ''; }
  if (el.id === 'dsPhoto' && el.files && el.files[0] && draftDesign) {
    const d = draftDesign;
    designPhoto(d, el.files[0]).then(() => draftRead(d)).catch(() => toast(t('badFile')));
    el.value = '';
  }
  if (el.dataset.dimg && el.files && el.files[0]) {
    const d = S.designs.find(x => x.id === el.dataset.dimg);
    if (d) designPhoto(d, el.files[0]).then(() => { saveSettings(); renderKat(); renderDesign(); }).catch(() => toast(t('badFile')));
  }
  if ((el.dataset.sm || el.dataset.sc) && byId('dlgStock').open) renderStock();
  // one backup file holds the orders and the stock
  if (['imporders', 'impstock', 'impprofit'].includes(el.id) && el.files && el.files[0]) {
    el.files[0].text().then(txt => {
      const d = JSON.parse(txt), got = (d && Array.isArray(d.orders) ? d.orders : Array.isArray(d) ? d : []).filter(x => x && x.id && x.prj).map(fixOrder);
      const gs = d && d.stock && Array.isArray(d.stock.moves) ? d.stock : null;
      const ge = d && d.exp && Array.isArray(d.exp.list) ? d.exp : null;
      if (!got.length && !gs && !ge) throw new Error('orders');
      if (got.length) {
        const list = getOrders().slice();
        for (const x of got) { const i = list.findIndex(o => o.id === x.id); if (i < 0) list.push(x); else if ((x.upd || 0) >= (list[i].upd || 0)) list[i] = x; }
        list.sort((a, b2) => (b2.upd || 0) - (a.upd || 0));
        setOrders(list);
      }
      if (gs) {
        const S2 = getStock();
        for (const m of gs.moves) if (m && m.id && m.items && typeof m.items === 'object' && !S2.moves.some(o => o.id === m.id)) S2.moves.push(m);
        Object.assign(S2.min, gs.min || {}); Object.assign(S2.cost, gs.cost || {});
        setStock();
      }
      if (ge) {
        const E = getExp();
        for (const e of ge.list) if (e && e.id && num(e.sum) > 0 && !E.list.some(o => o.id === e.id)) E.list.push(e);
        setExp();
      }
      if (byId('dlgSaved').open) renderOrders();
      if (byId('dlgProfit').open) renderProfit();
      renderOrdLine(); stockChanged();
      toast(`${t('loaded')}: ${got.length || (gs ? gs.moves.length : ge.list.length)}`);
    }).catch(() => toast(t('badFile')));
    el.value = '';
  }
  if (el.dataset.ps) {
    S.hidePs = S.hidePs.filter(x => x !== el.dataset.ps);
    if (!el.checked) S.hidePs.push(el.dataset.ps);
    saveSettings(); renderDesign();
  }
  if (el.id === 'lang') {
    setLang(el.value);
    store.set(K.lang, el.value);
    renderAll();
    if (byId('dlgKat').open) renderKat();
    if (byId('dlgSaved').open) renderOrders();
    if (byId('dlgStock').open) renderStock();
    if (byId('dlgProfit').open) renderProfit();
  }
});

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-close],[data-view3]');
  if (!b) return;
  if (b.hasAttribute('data-close')) { b.closest('dialog').close(); return; }
  if (b.dataset.view3) {
    if (!r3d) return;
    r3d.view(b.dataset.view3, sel.wi);
    $$('.views button').forEach(x => x.classList.toggle('on', x === b));
    return;
  }
  const a = b.dataset.act, r = R(), wi = +b.dataset.wi;
  if (/^ar/.test(a) && arAct(a, b)) return;
  switch (a) {
    case 'room': keepShot(); prj.cur = +b.dataset.i; sel = { wi: 0, zi: -1 }; saveSoon(); renderAll(); break;
    case 'addroom': keepShot(); remember(); prj.rooms.push(newRoom('yatoq')); prj.cur = prj.rooms.length - 1; sel = { wi: 0, zi: -1 }; renderAll(); saveSoon(); break;
    case 'delroom': ask(t('delQ') + ' ' + (r.name || ''), () => { remember(); prj.rooms.splice(prj.cur, 1); prj.cur = Math.max(0, prj.cur - 1); renderAll(); saveSoon(); }); break;
    case 'allw': { remember(); const m = byId('allMat').value; r.walls.forEach(w => { w.zones = [{ mat: m }]; }); sel.zi = -1; changed('walls'); break; }
    case 'split': {
      remember();
      const w = r.walls[wi], width = wallLen(r, wi), zs = zonesOf(w, width), last = zs[zs.length - 1];
      const lw = last ? last.x1 - last.x0 : width;
      w.zones[w.zones.length - 1].w = fm(Math.max(0.1, Math.min(1.22, lw / 2)));
      w.zones.push({ mat: w.zones[w.zones.length - 1].mat || '' });
      changed('walls');
      break;
    }
    case 'delzone': { remember(); const w = r.walls[wi]; w.zones.splice(+b.dataset.zi, 1); if (!w.zones.length) w.zones = [{ mat: '' }]; sel.zi = -1; changed('walls'); break; }
    case 'door': case 'win': {
      remember();
      const width = wallLen(r, wi), d = a === 'door';
      const o = d ? { t: 'door', w: '0.9', h: '2.1', x: fm(Math.max(0, Math.min(width - 0.9, 0.3))) } : { t: 'window', w: '1.4', h: '1.5', y: '0.85', x: fm(Math.max(0, (width - 1.4) / 2)) };
      r.walls[wi].open.push(o);
      changed('walls');
      break;
    }
    case 'delopen': remember(); r.walls[wi].open.splice(+b.dataset.oi, 1); changed('walls'); break;
    case 'pickwall': selectWall(wi, -1); if (r3d && innerWidth >= 900) r3d.view('wall', wi); break;
    case 'selwall': selectWall(wi, -1, true); break;
    case 'selzone': sel.zi = +b.dataset.zi; renderDesign(); break;
    case 'mat': applyMat(b.dataset.id); break;
    case 'preset': applyPreset(b.dataset.v); break;
    case 'design': applyDesign(b.dataset.v); break;
    case 'savedesign': saveDesignDlg(); break;
    case 'viewdesign': { const d = S.designs.find(x => x.id === b.dataset.v); if (d && d.photo) showShot(d.photo, d.name, true); break; }
    case 'deldesign': {
      const d = S.designs.find(x => x.id === b.dataset.v), inKat = byId('dlgKat').open;
      if (d) ask(t('delQ') + ' ' + d.name, () => {
        S.designs = S.designs.filter(x => x !== d);
        saveSettings(); renderDesign();
        if (inKat) { renderKat(); byId('dlgKat').open || byId('dlgKat').showModal(); }
      });
      break;
    }
    case 'prof': remember(); prj.prof = b.dataset.v; changed(); break;
    case 'type': remember(); r.type = b.dataset.v; changed('room'); break;
    case 'furn': if (r3d) fuMenu(!fu.menu); break;
    case 'autod': autoDesign(); break;
    case 'autoai': autoAI(); break;
    case 'autostop': if (au.run) au.run.abort(); break;
    case 'auapply': { const rc = au.list.find(x => x.id === b.dataset.v); if (rc) applyRecipe(rc); break; }
    case 'phfromai': if (ai.files[0]) phOpen(ai.files[0]); break;
    case 'phaddw': phAddWall(); phSvg(); phDraw(); renderPhTools(); break;
    case 'phaddh': phAddHole(); phSvg(); phDraw(); renderPhTools(); break;
    case 'phaddf': phAddFloor(); phSvg(); phDraw(); renderPhTools(); break;
    case 'phest': if (phToRoom()) renderPhTools(); else toast(t('phEstBad')); break;
    case 'phestopen': byId('dlgPh').close(); setView('smeta', true); scrollTo(0, 0); break;
    case 'gptsave': { const v = (byId('gptKey').value || '').trim(); if (v.length > 20) { gpt.key = v; gpt.model = ''; gpt.edit = false; gpt.err = ''; gptSave(); renderPhTools(); } else toast(t('gptErrKey')); break; }
    case 'gptkey': gpt.edit = true; renderPhTools(); if (byId('dlgAi').open) renderAr(); break;
    case 'gptgo': gptGo(); break;
    case 'gptstop': if (gpt.run) gpt.run.abort(); break;
    case 'gptview': if (gpt.url) showShot(gpt.url, 'gptTitle'); break;
    case 'gptchat': gptChat(); break;
    case 'gptsend': gptSend(); break;
    case 'gptcopy': copyText(gptChatPrompt()); break;
    case 'phfl': { const f = phItem(); if (f && phd.sel[0] === 'f') { f.mat = b.dataset.v; phDraw(); renderPhTools(); } break; }
    case 'phdel': { const s = phd.sel; if (s) { phList(s[0]).splice(s[1], 1); phd.sel = null; phSvg(); phDraw(); renderPhTools(); } break; }
    case 'phai': phFind(); break;
    case 'phstop': if (phd.run) phd.run.abort(); break;
    case 'phmat': { const w = phItem(); if (w && phd.sel[0] === 'w') { w.zones = [{ f: 1, mat: b.dataset.id }]; phd.cur = ''; phDraw(); renderPhTools(); } break; }
    case 'phauto': {
      const list = autoRecipes(1, au.seed++, au.skip);
      const rc = list[0] || presetRecipes()[Math.floor(Math.random() * presetRecipes().length)];
      if (rc) { if (list[0]) au.list = [rc, ...au.list].slice(0, 8); phRecipe(rc); phDraw(); renderPhTools(); renderAuto(); }
      break;
    }
    case 'phrc': { const rc = [...au.list, ...presetRecipes()].find(x => x.id === b.dataset.v); if (rc) { phRecipe(rc); phDraw(); renderPhTools(); } break; }
    case 'phsave': {
      const url = phFull().toDataURL('image/jpeg', 0.9);
      phShots.set(R().id, url);
      showShot(url, 'phTitle');
      toast(t('phEst'));
      break;
    }
    case 'phba': showShot(phBefore(phFull()), 'phBA'); break;
    case 'fuadd': fuMenu(false); if (r3d) r3d.furnAdd(b.dataset.v); break;
    case 'fureset':
      fuMenu(false);
      if (r3d) r3d.furnSel(-1);
      if (r.furn) { remember(); delete r.furn; saveSoon(); update3D(); }
      break;
    case 'furot': if (r3d) r3d.furnRot(+b.dataset.v); break;
    case 'fucopy': if (r3d) r3d.furnAdd(null, true); break;
    case 'fudel': if (r3d) r3d.furnDel(); break;
    case 'fudone': if (r3d) r3d.furnSel(-1); break;
    case 'shape': {
      const v = b.dataset.v;
      if (shapeOf(r) === v) break;
      remember();
      // a drawn room starts from the room as it is: its corners, round walls keep their curve
      if (v === 'free') {
        const P = planOf(r), round = shapeOf(r) === 'round';
        r.pts = P.walls.map(w => [r3(w.p0[0]), r3(w.p0[1])]);
        if (round) P.walls.forEach((w, i) => { if (r.walls[i]) r.walls[i].bend = fm(r3(w.s)); });
        fe.ci = -1;
      } else {
        // another shape is drawn anew: no curves left from the old one; a drawn room gives a rectangle its size
        if (shapeOf(r) === 'free' && v === 'rect') { const P = planOf(r); r.L = fm(r2(P.L)); r.W = fm(r2(P.W)); }
        r.walls.forEach(w => { delete w.bend; });
      }
      r.shape = v;
      // a new shape about as big as the room was
      if (v === 'poly') { r.n = '6'; if (!(num(r.a) > 0)) r.a = fm(Math.max(1, Math.round(num(r.L) / 2 * 10) / 10)); }
      else if (v === 'round') { r.n = '4'; if (!(num(r.D) > 0)) r.D = fm(Math.max(1, num(r.L))); }
      else delete r.n;
      reshape(r);
      changed('room');
      break;
    }
    case 'floor': remember(); r.floor = b.dataset.v; changed(); break;
    case 'ftpl': freeTemplate(b.dataset.v); break;
    case 'aiinfo': ai.info = !ai.info; renderAI(); break;
    case 'aistop': if (ai.run) ai.run.abort(); break;
    case 'aiagain': aiDraw(null, true); break;
    case 'aiview': ai.big = +b.dataset.i === ai.big ? -1 : +b.dataset.i; renderAI(); break;
    case 'fadd': freeAdd(wi); break;
    case 'fdel': freeDel(fe.ci); break;
    case 'fcut': { fe.cut = byId('fcutv').value; const c = num(fe.cut); freeCut(fe.ci, c > 5 ? c / 100 : c); break; }
    case 'fsel': if (Date.now() - fe.quiet > 300) { fe.ci = -1; renderFree(); } break;
    case 'paint': remember(); r.paint = b.dataset.v; changed('walls'); break;
    case 'rst': remember(); delete prj.over[b.dataset.key]; changed(); break;
    case 'delx': remember(); prj.extras.splice(+b.dataset.i, 1); estSig = ''; changed(); break;
    case 'new': newPrj(); break;
    case 'openp': {
      const x = getOrders().find(i => i.id === b.dataset.id);
      if (x && x.prj) { if (!prj.sample && x.id !== prj.id) saveToList(true); remember(); prj = fixProject(clone(x.prj)); sel = { wi: 0, zi: -1 }; renderAll(); saveSoon(); byId('dlgSaved').close(); }
      break;
    }
    case 'delp': {
      const x = getOrders().find(i => i.id === b.dataset.id);
      if (x) ask(`${t('delQ')} ${nameOf(x)}${x.no ? ' № ' + x.no : ''}`, () => {
        if (taken(x)) { getStock().moves.push({ id: uid(), k: 'out', d: x.stock, at: x.stockAt || Date.now(), items: { ...needOf(x) }, note: `${t('stkOrd')}${x.no ? ' № ' + x.no : ''} · ${nameOf(x)}` }); setStock(); }
        setOrders(getOrders().filter(i => i !== x)); renderOrders(); renderOrdLine(); stockChanged(); byId('dlgSaved').open || byId('dlgSaved').showModal();
      });
      break;
    }
    case 'ordx': {
      const id = b.dataset.id;
      ordOpen = ordOpen === id ? null : id;
      renderOrders();
      const row = byId('ord-' + id);
      if (row && ordOpen) row.scrollIntoView({ block: 'nearest' });
      break;
    }
    case 'ofilt': ordFilt = b.dataset.v; renderOrders(); break;
    case 'ost': {
      let took = false;
      updOrder(b.dataset.id, x => { const was = x.st; x.st = b.dataset.v; took = stockOnStatus(x, was); saleOnStatus(x, was); });
      if (took) toast(t('stkTaken'));
      if (calc) renderEst();
      break;
    }
    case 'addpay': {
      const id = b.dataset.id, x = getOrders().find(o => o.id === id);
      if (!x) break;
      const inp = byId('oa-' + id), raw = inp.value.trim();
      // empty: the rest of the sum, as the field shows
      const sum = raw ? num(raw) : Math.max(0, num(x.total) - paidOf(x));
      if (!(sum > 0)) { inp.focus(); break; }
      updOrder(id, o => {
        o.pays.push({ d: byId('ob-' + id).value || today(), sum: Math.round(sum) });
        o.pays.sort((p, q) => String(p.d).localeCompare(String(q.d)));
        if (o.st === 'new' || o.st === 'lost') o.st = 'ok';
      });
      toast(t('payAdded'));
      break;
    }
    case 'delpay': ask(t('delQ'), () => { updOrder(b.dataset.id, o => { o.pays.splice(+b.dataset.i, 1); }); byId('dlgSaved').open || byId('dlgSaved').showModal(); }); break;
    case 'gotoord': openOrders(prj.id); break;
    case 'expord': download(new File([JSON.stringify({ orders: getOrders(), stock: getStock(), exp: getExp() })], `bambuk-backup-${today()}.json`, { type: 'application/json' })); break;
    case 'addexp': {
      const id = b.dataset.id, nm = byId('oxn-' + id), sm = byId('oxs-' + id), v = num(sm.value);
      if (!(v > 0)) { sm.focus(); break; }
      updOrder(id, x => { x.exp.push({ name: nm.value.trim(), sum: Math.round(v) }); });
      toast(t('savedOk'));
      break;
    }
    case 'delexp': ask(t('delQ'), () => { updOrder(b.dataset.id, x => { x.exp.splice(+b.dataset.i, 1); }); byId('dlgSaved').open || byId('dlgSaved').showModal(); }); break;
    case 'pm': prM = b.dataset.v; renderProfit(); byId('profitBody').scrollTop = 0; break;
    case 'pgo': byId('dlgProfit').close(); profOpen.add(b.dataset.id); openOrders(b.dataset.id); break;
    case 'pcat': { const n = byId('pxn'); n.value = b.dataset.v; byId('pxs').focus(); break; }
    case 'addsexp': {
      const n = byId('pxn'), sm = byId('pxs'), v = num(sm.value);
      if (!n.value.trim()) { n.focus(); break; }
      if (!(v > 0)) { sm.focus(); break; }
      const e2 = { id: uid(), d: byId('pxd').value || today(), name: n.value.trim(), sum: Math.round(v) };
      getExp().list.push(e2); setExp();
      prM = ymOf(e2.d); renderProfit(); toast(t('savedOk'));
      break;
    }
    case 'delsexp': {
      const e2 = getExp().list.find(e => e.id === b.dataset.id);
      if (e2) ask(`${t('delQ')} ${e2.name} ${fmt(e2.sum)}`, () => { getExp().list = getExp().list.filter(e => e !== e2); setExp(); renderProfit(); byId('dlgProfit').open || byId('dlgProfit').showModal(); });
      break;
    }
    case 'sfilt': stkFilt = b.dataset.v; stkOpen = null; renderStock(); break;
    case 'sitx': {
      const k = b.dataset.k;
      stkOpen = stkOpen === k ? null : k;
      renderStock();
      const row = byId('si-' + k);
      if (row && stkOpen) row.scrollIntoView({ block: 'nearest' });
      break;
    }
    case 'sform': stkForm = { k: b.dataset.v, d: today(), note: '', q: {}, c: {}, f: '' }; renderStock(); byId('stockBody').scrollTop = 0; break;
    case 'sback': stkForm = null; renderStock(); byId('stockBody').scrollTop = 0; break;
    case 'ssave': saveStockForm(); break;
    case 'smore': stkHistN += 30; renderStockHist(); break;
    case 'sgo': byId('dlgStock').close(); openOrders(b.dataset.id); break;
    case 'delmove': {
      const id = b.dataset.id;
      const again = () => { stockChanged(); byId('dlgStock').open || byId('dlgStock').showModal(); };
      if (b.dataset.k === 'ord') ask(t('stkUnQ'), () => { updOrder(id, x => { x.stock = false; }, false); again(); });
      else ask(t('delQ'), () => { const S2 = getStock(); S2.moves = S2.moves.filter(m => m.id !== id); setStock(); again(); });
      break;
    }
    case 'editp': editId = editId === b.dataset.id ? null : b.dataset.id; renderKat(); { const e2 = byId('pi-' + b.dataset.id); if (e2) e2.closest('.prow').scrollIntoView({ block: 'nearest' }); } break;
    case 'addprod': {
      const p = newProd();
      S.catalog.push(p); editId = p.id; renderKat(); catalogChanged(p.id, true);
      byId('pe-name') && byId('pe-name').focus();
      break;
    }
    case 'delprod': ask(t('delQ') + ' ' + pname(prodById(b.dataset.id)), () => {
      const id = b.dataset.id;
      S.catalog = S.catalog.filter(p => p.id !== id);
      if (!S.del.includes(id)) S.del.push(id);
      editId = null; renderKat(); catalogChanged(null, true); renderWalls();
      byId('dlgKat').open || byId('dlgKat').showModal();
    }); break;
    case 'nophoto': { const p = prodById(b.dataset.id); delete p.img; renderKat(); catalogChanged(p.id, true); break; }
    case 'expcat': {
      try {
        const a2 = document.createElement('a');
        a2.href = URL.createObjectURL(new Blob([catJSON()], { type: 'application/json' }));
        a2.download = 'bambuk-katalog.json';
        document.body.appendChild(a2); a2.click(); a2.remove();
        if (window.top !== window.self) toast(t('noFile'));
      } catch (er) { toast(t('noFile')); }
      break;
    }
    case 'copycat': copyText(catJSON()); break;
    case 'resetcat': ask(t('resetQ'), () => {
      try { localStorage.removeItem(K.s); } catch (er) { /* private mode */ }
      const { designs, hidePs } = S; // the catalog goes back, the shop's own designs stay
      S = loadSettings(); Object.assign(S, { designs, hidePs }); saveSettings();
      editId = null; renderKat(); renderStatic(); catalogChanged(null, true); renderWalls();
      byId('dlgKat').open || byId('dlgKat').showModal();
    }); break;
  }
});

byId('undoBtn').addEventListener('click', undo);
byId('savedBtn').addEventListener('click', () => openOrders());
byId('stockBtn').addEventListener('click', openStock);
byId('profitBtn').addEventListener('click', openProfit);
// an order's profit stays open while the list is redrawn
document.addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('oprof')) { if (d.open) profOpen.add(d.dataset.id); else profOpen.delete(d.dataset.id); } }, true);
byId('katBtn').addEventListener('click', () => { renderKat(); byId('dlgKat').showModal(); });
byId('dlgKat').addEventListener('close', () => { renderDesign(); renderWalls(); });
byId('saveBtn').addEventListener('click', () => saveToList());
byId('printBtn').addEventListener('click', printEstimate);
byId('addExtra').addEventListener('click', () => { remember(); prj.extras.push({ name: '', qty: '1', price: '' }); changed(); const n = byId('xn' + (prj.extras.length - 1)); if (n) n.focus(); });
function showShot(url, title, raw) {
  const name = `${(raw ? title : S.shop.name || 'bambuk').replace(/[^\p{L}\d]+/gu, '-') || 'bambuk'}-${prj.date}.jpg`;
  byId('shotTitle').textContent = raw ? title : t(title);
  byId('shotImg').src = url;
  byId('shotActs').innerHTML = `<a class="btn pri" href="${url}" download="${esc(name)}">${esc(t('download'))}</a>` + (navigator.canShare ? `<button type="button" class="btn" id="shareShot">${esc(t('share'))}</button>` : '');
  byId('dlgShot').showModal();
  const sb = byId('shareShot');
  if (sb) sb.onclick = async () => {
    try {
      const blob = await (await fetch(url)).blob(), file = new File([blob], name, { type: 'image/jpeg' });
      if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: S.shop.name || '' });
    } catch (er) { /* cancelled or not allowed */ }
  };
}
byId('shotBtn').addEventListener('click', () => { if (r3d && !r3d.photoing) showShot(r3d.shot(), 'shot'); });
// the path traced picture: progress on the stage, "Done" keeps what is there so far
byId('photoBtn').addEventListener('click', async () => {
  if (!r3d || r3d.photoing) return;
  const bar = byId('ptBar'), txt = byId('ptText'), prog = byId('ptProg'), done = byId('ptDone'), btn = byId('photoBtn');
  bar.hidden = false; btn.disabled = true; done.disabled = true;
  txt.textContent = t('realWait') + '…'; prog.style.width = '0%';
  try {
    const url = await r3d.photo(k => {
      prog.style.width = (k * 100).toFixed(1) + '%';
      txt.textContent = `${t('realWait')}… ${Math.round(k * 100)}%`;
      done.disabled = k < 0.25;
    });
    if (url) { roomShots.set(R().id, { url, sig: roomSig(R()), real: true }); showShot(url, 'real'); } else toast(t('realStopped'));
  } catch (e) {
    // this graphics card could not trace the picture: give the ordinary snapshot instead
    console.error(e);
    if (r3d && !r3d.photoing) showShot(r3d.shot(), 'shot');
    toast(t('realFail'));
  }
  bar.hidden = true; btn.disabled = false;
});
byId('ptDone').addEventListener('click', () => { if (r3d && r3d.stopPhoto) r3d.stopPhoto(true); });
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
addEventListener('keydown', e => {
  // the chosen piece of furniture: Delete takes it away, Esc lets it go
  if (r3d && r3d.fsel >= 0 && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !document.querySelector('dialog[open]')) {
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); r3d.furnDel(); return; }
    if (e.key === 'Escape') { r3d.furnSel(-1); return; }
  }
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); }
});
addEventListener('resize', () => { setView(view); });

/* ---------------- start ---------------- */
function start(d) {
  setLang(store.get(K.lang, 'kk'));
  prj = fixProject((d && d.prj) || store.get(K.prj, null) || sampleProject());
  renderAll();
  setView(location.hash.slice(1) || (d && d.view) || 'olshem');
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ prj, view }));
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
