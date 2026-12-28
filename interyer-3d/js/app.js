/* Интерьер 3D — бет логикасы: ҳалат, редакторлар, чертёж / 3D / 360° / смета. */
import { CATALOG, FAM, PRICES, PRICE_NAMES, PROFS, FILMS, defaultState, build, syncGen, syncAdd, ADD_T } from './data.js';
import { estimate, fixOps, prod, setCustom, priceOf, fmt, money, zonesOf, stripRanges } from './calc.js';
import { planSVG, wallSVG, cutSVG } from './draw.js';
import { swatchURL, shrinkPhoto, embedSheet } from './tex.js';
// 3D бөлими (three.js) аўыр, сонлықтан кейин жүкленеди: чертёж бирден ашылады
let Scene3D = null, sceneLoad = null;
const loadScene = () => sceneLoad || (sceneLoad = import('./scene.js').then(m => { Scene3D = m.Scene3D; }, e => { sceneLoad = null; throw e; }));

const KEY = 'interyer3d-v2';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* объектлер: биринши (үлги) объект KEY астында, қалғанлары ҳәр бири өз гилти астында сақланады */
const LIST = 'interyer3d-list', keyOf = id => id === 'main' ? KEY : 'interyer3d-p-' + id;
let projs = (() => { try { const v = JSON.parse(localStorage.getItem(LIST)); if (v && Array.isArray(v.items) && v.items.some(p => p.id === 'main')) return v; } catch (e) { /* */ } return { cur: 'main', items: [{ id: 'main', name: '' }] }; })();
const saveList = () => { try { localStorage.setItem(LIST, JSON.stringify(projs)); } catch (e) { /* */ } };
const store = {
  get(id = projs.cur) { try { const v = JSON.parse(localStorage.getItem(keyOf(id))); return v && v.v === 2 ? v : null; } catch (e) { return null; } },
  set(v) {
    const p = projs.items.find(q => q.id === projs.cur); if (p && p.name !== v.client.name) { p.name = v.client.name; saveList(); }
    try { localStorage.setItem(keyOf(projs.cur), JSON.stringify(v)); return true; } catch (e) { return false; }
  }
};
if (projs.cur !== 'main' && !store.get()) projs.cur = 'main';
{ const m = projs.items.find(p => p.id === 'main'); if (!m.name) m.name = (store.get('main') || defaultState()).client.name; }
let S = store.get() || defaultState(), O, est, scene = null, sceneDirty = true;
const ui = { stage: 'draw', draw: 'plan', tab: 'walls', sel: 'E3', zoom: 1, pick: null, sure: false, key: '', lines: true };

const P_NAMES = {
  aLen: 'Вестибюль узынлығы', aDep: 'Вестибюль тереңлиги', hA: 'Вестибюль ҳәм кириў бийиклиги', bW: 'Кириў (коридор) ени',
  entLen: 'Кириў узынлығы (балкаға шекем)', pasLen: 'Төмен өткел узынлығы', hPas: 'Өткел бийиклиги',
  stLen: 'Тепкишек бөлмеси узынлығы', hSt: 'Тепкишек бөлмеси бийиклиги', stW: 'Тепкишек ени', stH1: 'Майданша бийиклиги', stH2: 'Екинши қабат бийиклиги'
};
const OP_NAMES = { win: 'Айна', door: 'Есик', glass: 'Кириў (шийше есик)', open: 'Есик орны (ашық)' };
const CEIL_COLORS = ['#ffffff', '#f1ead9', '#b9bcc0', '#3a3c40', '#151516', '#3a2420', '#cfe0ee'];

function recalc() {
  if (!Array.isArray(S.custom)) S.custom = []; setCustom(S.custom);
  if (S.obj) syncGen(S);
  syncAdd(S);
  O = build(S); O.walls.forEach(W => fixOps(W, S.walls[W.id])); est = estimate(S, O);
  if (!(ui.sel[0] === 'X' && S.extra[+ui.sel.slice(1)]) && !O.walls.some(W => W.id === ui.sel)) ui.sel = (O.walls.find(W => W.id === 'E3') || O.walls[0]).id;
}
/* ---------------- объектлер ---------------- */
function openProj(id) {
  const v = store.get(id) || (id === 'main' ? defaultState() : null);
  if (!v) { toast('Бул объект табылмады'); projs.items = projs.items.filter(p => p.id !== id); saveList(); renderPane(); return; }
  projs.cur = id; saveList(); S = v; ui.sel = ''; ui.pick = null; ui.key = ''; ui.sure = false; if (scene) scene.setModeLater = true; update();
}
function addProj(state) {
  const id = Date.now().toString(36); projs.items.push({ id, name: state.client.name }); projs.cur = id; saveList();
  S = state; ui.sel = ''; ui.pick = null; ui.key = ''; ui.stage = 'draw'; ui.draw = 'plan'; ui.tab = 'dims'; if (scene) scene.setModeLater = true; update();
}
function delProj(id) {
  if (id === 'main') return;
  try { localStorage.removeItem(keyOf(id)); } catch (e) { /* */ }
  projs.items = projs.items.filter(p => p.id !== id); openProj('main'); toast('Объект өширилди');
}
async function newObject() {
  try { const m = await import('./wizard.js'); m.openWizard($('#wiz'), { base: S, toast, onDone: (state, how) => { addProj(state); toast(how === 'ai' ? 'Объект дүзилди — өлшемлерин тексерип шығың' : 'Объект ашылды — бөлмелерди киргизиң'); } }); }
  catch (e) { console.warn(e); toast('Бет толық жүкленбеди. Қайта ашып көриң'); }
}
function update() { if (!store.set(S) && !update.warned) { update.warned = true; toast('Телефон ядында орын аз: жойбарды файлға сақлап қойың'); } recalc(); sceneDirty = true; renderStage(); renderPane(); }
function wallOf(id) {
  if (id[0] === 'X') { const i = +id.slice(1), R = est.extra[i]; if (R) return { W: R.W, R, st: { op: [], z: [{ w: 0, m: S.extra[i].m }] }, extra: i }; id = ui.sel = (O.walls.find(W => W.id === 'E3') || O.walls[0]).id; }
  const W = O.walls.find(w => w.id === id) || O.walls[0];
  return { W, R: est.lay[W.id], st: S.walls[W.id] };
}
const perOf = W => est.per.find(p => p.W === W);
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }

/* ---------------- сақлаў ---------------- */
async function saveFile(name, blob) {
  if (window.claude && claude.use) {      // Claude бетинде: тек «downloads» арқалы сақланады
    try {
      const d = await claude.use('downloads');
      if (!d) { toast('Бул көринисте файл сақлаў ислемейди'); return; }
      await d.save({ filename: name, data: blob }); toast('Сақланды: ' + name);
    } catch (e) { console.warn(e); toast('Файл сақланбады'); }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Сақланды: ' + name);
}
const fileBase = () => (S.client.name || 'obyekt').trim().toLowerCase().replace(/[^a-z0-9а-яёәғқңөүўҳı]+/gi, '-').replace(/^-|-$/g, '') || 'obyekt';

/* ---------------- сахна (шеп тәреп) ---------------- */
function seg(id, items, cur, act) { $(id).innerHTML = items.map(([k, t]) => `<button data-a="${act}:${k}" class="${k === cur ? 'on' : ''}">${t}</button>`).join(''); }
function wallChips() {
  return O.walls.map(W => `<button data-a="sel:${W.id}" class="chip${ui.sel === W.id ? ' on' : ''}${est.lay[W.id].pieces.length ? ' has' : ''}" title="${esc(W.name)}">${W.n}</button>`).join('')
    + S.extra.map((x, i) => `<button data-a="sel:X${i}" class="chip${ui.sel === 'X' + i ? ' on' : ''}${x.m ? ' has' : ''}">Қ${i + 1}</button>`).join('');
}
function renderStage() {
  seg('#stageSeg', [['draw', 'Чертёж'], ['3d', '3D'], ['360', '360°']], ui.stage, 'stage');
  seg('#modeSeg', [['now', 'Ҳәзир'], ['new', 'Кейин']], S.mode, 'mode');
  $('#night').textContent = S.night ? 'Түн' : 'Күн'; $('#night').classList.toggle('on', !!S.night);
  $('#cl').textContent = S.client.name || '';
  const draw = ui.stage === 'draw';
  $('#draw').hidden = !draw; $('#view').hidden = draw;
  if (draw) {
    seg('#drawSeg', [['plan', 'Жоба'], ['wall', 'Дийўал'], ['ceil', 'Потолок'], ['cut', 'Кесиў']], ui.draw, 'draw');
    $('#drawChips').innerHTML = ui.draw === 'wall' ? wallChips() : ''; $('#drawChips').hidden = ui.draw !== 'wall';
    let svg = '';
    if (ui.draw === 'plan') svg = planSVG(O, S, ui.sel);
    else if (ui.draw === 'ceil') svg = planSVG(O, S, null, { ceil: 1 });
    else if (ui.draw === 'wall') { const w = wallOf(ui.sel); svg = wallSVG(w.W, w.st, w.R, S, { now: S.mode === 'now' }); }
    else svg = cutSVG(est) || '<p class="empty">Панель таңланбаған — кесиў картасы бос. «Дийўаллар» бетинде қаплама таңлаң.</p>';
    const sh = $('#sheet'); sh.innerHTML = svg;
    const el = sh.querySelector('svg');
    if (el) { const vb = el.viewBox.baseVal, fitW = sh.clientWidth - 16, fitH = sh.clientHeight - 16, k = Math.min(fitW / vb.width, fitH / vb.height) * ui.zoom; el.style.width = Math.max(120, vb.width * k) + 'px'; el.style.height = Math.max(80, vb.height * k) + 'px'; }
    const key = ui.draw + (ui.draw === 'wall' ? ui.sel : '') + ui.zoom;
    if (key !== ui.key) { ui.key = key; sh.scrollLeft = (sh.scrollWidth - sh.clientWidth) / 2; sh.scrollTop = ui.zoom > 1 ? (sh.scrollHeight - sh.clientHeight) / 2 : 0; }
  } else {
    if (!Scene3D) { $('#gl').innerHTML = '<p class="empty">3D жүкленип атыр…</p>'; loadScene().then(() => { if (ui.stage !== 'draw') renderStage(); }, () => { $('#gl').innerHTML = '<p class="empty">3D жүкленбеди. Интернетти тексерип, бетти қайта ашың.</p>'; }); }
    if (!scene && Scene3D) { $('#gl').innerHTML = ''; try { scene = new Scene3D($('#gl'), id => { ui.sel = id; ui.tab = 'walls'; scene.select(id); renderPane(); }); scene.setModeLater = true; } catch (e) { console.error(e); $('#gl').innerHTML = '<p class="empty">Бул қурылғыда 3D ашылмады (WebGL жоқ).</p>'; } }
    if (scene) {
      scene.lines = ui.lines !== false;
      if (sceneDirty) { scene.build(O, S); sceneDirty = false; }
      const mode = ui.stage === '3d' ? 'orbit' : 'in';
      if (scene.mode !== mode || scene.setModeLater) { scene.setModeLater = false; scene.setMode(mode); }
      scene.select(ui.sel);
    }
    const in360 = ui.stage === '360';
    $('#zoneBar').hidden = !in360;
    $('#zoneBar').innerHTML = O.zones.map(z => `<button data-a="zone:${z.id}">${z.name}</button>`).join('') + '<button data-a="up">Потолокқа қараў</button>';
    $('#hint').textContent = in360 ? 'Дөңгелек — жүриў (клавиатурада W A S D) · экранды сүйреп қараң · полды яки тепкишекти бассаңыз, сол жерге барады' : 'Сүйреп айландырың · дийўалды басып таңлаң';
    $('#joy').hidden = !in360 || !scene;
    $('#panoBtn').hidden = !in360;
    $('#linesBtn').classList.toggle('on', ui.lines !== false); $('#linesBtn').setAttribute('aria-pressed', ui.lines !== false);
  }
}

/* ---------------- оң тәреп: бетлер ---------------- */
const num = (k, v, o = {}) => `<input class="in${o.cls ? ' ' + o.cls : ''}" data-k="${k}" data-t="${o.t || 'num'}" inputmode="${o.t === 'int' ? 'numeric' : 'decimal'}" value="${o.t === 'int' ? Math.round(v) : fmt(v, o.d ?? 2)}"${o.min != null ? ` data-min="${o.min}"` : ''}${o.max != null ? ` data-max="${o.max}"` : ''}${o.dis ? ' disabled' : ''}>`;
const str = (k, v, ph = '') => `<input class="in wide" data-k="${k}" data-t="str" value="${esc(v)}" placeholder="${ph}">`;
const sel = (k, opts, v) => `<select class="in" data-k="${k}" data-t="str">${opts.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${b}</option>`).join('')}</select>`;
const badge = '<span class="guess" title="Эскизде анық емес, сүўреттен шама менен алынған">шама менен</span>';
const swatch = p => p ? `<img class="sw" loading="lazy" src="${swatchURL(p)}" alt=""${p.c ? ` style="background:${p.c}"` : ''}>` : '<span class="sw none"></span>';

function paneDims() {
  const rows = Object.keys(P_NAMES).map(k => `<label class="row"><span>${P_NAMES[k]}${S.guess[k] ? ' ' + badge : ''}</span>${num('P.' + k, S.P[k], { min: 0.3, max: 30 })}<i>м</i></label>`).join('');
  const objs = `<h3>Объектлер</h3><div class="objs">${projs.items.map(p => `<button class="btn sm${p.id === projs.cur ? ' on' : ''}" data-a="proj:${p.id}">${esc((p.id === projs.cur ? S.client.name : p.name) || 'Объект')}</button>`).join('')}</div>
  <button class="btn wide" data-a="newobj">+ Жаңа объект: сызба ҳәм сүўреттен</button>`;
  const client = `<h3>Клиент</h3>
  <label class="row"><span>Аты / объект</span>${str('client.name', S.client.name)}</label>
  <label class="row"><span>Телефон</span>${str('client.phone', S.client.phone, '+998 …')}</label>
  <label class="row"><span>Мәнзил</span>${str('client.addr', S.client.addr)}</label>`;
  const file = `<h3>Жойбар файлы</h3><p class="note">Барлық өлшем, қаплама ҳәм баҳаларды файлға сақлап қойың — кейин усы файлдан қайта ашасыз (басқа телефонда да).</p>
  <div class="btns"><button class="btn sm" data-a="save-proj">Жойбарды сақлаў</button><label class="btn sm">Файлдан ашыў<input type="file" id="projFile" accept=".json,application/json" hidden></label></div>`;
  if (S.obj) {
    const R = S.obj.rooms, row = !!S.obj.row;
    return `${objs}${client}
  <h3>Бөлмелер</h3><p class="note">Өлшемлер метрде. Ени — жобада шептен оңға, тереңлиги — жоқарыдан төменге. Өзгертсеңиз чертёж, 3D ҳәм смета өзи қайта есапланады. Айна ҳәм есиклер «Дийўаллар» бетинде.</p>
  ${O.clash ? '<p class="note warn">Бөлмелер жобада бири-бирине кирип тур, сонлықтан ўақтынша қатарға тизилди. Орнын дүзетиң яки «Қатарға тизиў» ди басың.</p>' : ''}
  ${R.map((r, i) => `<div class="colbox room"><div class="colhead">${str(`obj.rooms.${i}.name`, r.name, 'Бөлме аты')}${R.length > 1 ? `<button class="x" data-a="delroom:${i}" title="Бөлмени өшириў">×</button>` : ''}</div>
    <div class="trio"><label>Ени${num(`obj.rooms.${i}.w`, r.w, { min: 0.6, max: 60 })}</label><label>Тереңлиги${num(`obj.rooms.${i}.d`, r.d, { min: 0.6, max: 60 })}</label><label>Бийиклиги${num(`obj.rooms.${i}.h`, r.h, { min: 1.8, max: 12 })}</label></div>
    ${row ? '' : `<div class="trio"><label>Орны: шептен${num(`obj.rooms.${i}.x`, r.x, { min: -200, max: 200 })}</label><label>жоқарыдан${num(`obj.rooms.${i}.y`, r.y, { min: -200, max: 200 })}</label><span></span></div>`}</div>`).join('')}
  <div class="btns"><button class="btn sm" data-a="addroom">+ Бөлме қосыў</button><button class="btn sm${row ? ' on' : ''}" data-a="rowlay">${row ? 'Қатарға тизилген' : 'Қатарға тизиў'}</button></div>
  <p class="note">${row ? 'Бөлмелер қатарға тизилген: араларында жүрип өтиў жоқ, 360° та бөлме атын басып өтесиз.' : 'Еки бөлме жобада тийисип турса ҳәм екеўинде де бир жерде есик болса, 360° та сол есиктен жүрип өтесиз.'}</p>
  <label class="row"><span>Мебель қойыў (диван, гүл, торшер)</span><input type="checkbox" data-k="obj.furn" data-t="bool"${S.obj.furn !== false ? ' checked' : ''}></label>
  ${(S.obj.imgs || []).length ? `<h3>Сызба ҳәм сүўретлер</h3><div class="thumbs">${S.obj.imgs.map((u, i) => `<button class="th" data-a="img:${i}"><img src="${esc(u)}" alt="Сызба ${i + 1}"></button>`).join('')}</div>` : ''}
  <h3>Тексерип көриң</h3>
  <ol class="check">${(S.obj.notes || []).map(t => `<li>${esc(t)}</li>`).join('')}<li>Сызбадан оқылған өлшемлерди рулетка менен алынған өлшемлер менен салыстырың: қол жазыў надурыс оқылыўы мүмкин.</li><li>«Шама менен» белгиси бар айна ҳәм есиклердиң орнын «Дийўаллар» бетинде дүзетиң.</li></ol>
  ${file}
  <button class="btn ghost" data-a="delproj">${ui.sure ? 'Исенимлисиз бе? Және бир мәрте басың' : 'Усы объектти өшириў'}</button>`;
  }
  return `${objs}${client}
  <h3>Тийкарғы өлшемлер</h3><p class="note">Өлшемди өзгертсеңиз чертёж, 3D ҳәм смета өзи қайта есапланады.</p>${rows}
  <h3>Тексерип көриң</h3>
  <ol class="check">
    <li>Есикли дийўал (Д1): эскиздеги бөлеклер қосындысы 6,43 м, улыўмасы 6,60 м деп жазылған. Айырмасы есиктен кейинги бөлекке қосылды.</li>
    <li>Көше дийўалы (Д3): витраж ҳәм кириў ени 3,05 м деп оқылды (2,05 болыўы мүмкин).</li>
    <li>Кириўдеги айна (Д4): 2,20 × 1,40 м деп оқылды.</li>
    <li>Тепкишек бөлмеси: «4,40 бийик» майданшадан өлшенген деп алынды, сонда улыўма бийиклик 5,80 м.</li>
    <li>Өткел бийиклиги 2,50, тепкишек ени 1,30, майданша 1,40 м — сүўреттен шама менен.</li>
    <li>Тепкишек бөлмесиндеги айналардың орны ҳәм өлшеми — шама менен.</li>
    <li>Эскизде бөлек жазылған 2,70 × 2,10 ҳәм 3,32 × 2,70 дийўаллар «Дийўаллар» бетинде Қ1, Қ2 болып тур.</li>
  </ol>
  ${file}
  <button class="btn ghost" data-a="reset">${ui.sure ? 'Исенимлисиз бе? Және бир мәрте басың' : 'Барлығын баслапқы ҳалына қайтарыў'}</button>`;
}

function paneWalls() {
  const w = wallOf(ui.sel), { W, R, st } = w, per = perOf(W), zs = R.zones;
  let h = `<div class="chips">${wallChips()}</div><div class="btns"><button class="btn sm addw" data-a="addw">+ Дийўал қосыў</button></div>`;
  if (w.extra != null) {
    const x = S.extra[w.extra];
    h += `<h3>Қ${w.extra + 1} — қосымша дийўал</h3><p class="note">Эскизде бөлек жазылған. Жобада ҳәм 3D де көринбейди, тек есапқа киреди.</p>
    <label class="row"><span>Аты</span>${str(`extra.${w.extra}.name`, x.name)}</label>
    <label class="row"><span>Ени</span>${num(`extra.${w.extra}.w`, x.w, { min: 0.2, max: 30 })}<i>м</i></label>
    <label class="row"><span>Бийиклиги</span>${num(`extra.${w.extra}.h`, x.h, { min: 0.2, max: 12 })}<i>м</i></label>
    <h3>Қаплама</h3><div class="zone"><button class="mat" data-a="pick:0">${swatch(prod(x.m))}<span>${prod(x.m) ? esc(prod(x.m).name) : 'Панельсиз'}</span></button><button class="x" data-a="delx:${w.extra}" title="Өшириў">×</button></div>`;
  } else {
    h += `<h3>Д${W.n} — ${esc(W.name)}</h3>
    <p class="note">${fmt(W.len)} × ${fmt(W.z1 - W.z0)} м${W.z0 > 0 ? ` (полдан ${fmt(W.z0)} м жоқарыда)` : ''}${W.bot ? ' · тепкишек жабатуғын жери есапқа кирмейди' : ''}</p>
    <div class="btns"><button class="btn sm" data-a="show:wall">Развёртка</button><button class="btn sm" data-a="show:3d">3D де көрсетиў</button></div>`;
    if (W.add) {
      const i = S.add.findIndex(q => q.id === W.id), q = S.add[i], k = 'add.' + i, v = q.dir === 'v';
      h += `<div class="colbox room"><div class="colhead"><b>Қосылған дийўал</b><span class="rest">қалыңлығы ${fmt(ADD_T * 100, 0)} см</span><button class="x" data-a="delw:${i}" title="Дийўалды өшириў">×</button></div>
      <label class="row"><span>Аты</span>${str(k + '.name', q.name)}</label>
      <label class="row"><span>Бөлме</span>${sel(k + '.zone', O.zones.map(z => [z.id, esc(z.name)]), q.zone)}</label>
      <label class="row"><span>Бағыты (жобада)</span>${sel(k + '.dir', [['h', 'Шептен оңға'], ['v', 'Жоқарыдан төменге']], q.dir)}</label>
      <div class="trio"><label>Узынлығы${num(k + '.len', q.len, { min: 0.3, max: 60 })}</label><label>Бийиклиги${num(k + '.h', q.h, { min: 0.3, max: 12 })}</label><span></span></div>
      <div class="trio"><label>Басы: шеп шеттен${num(k + '.x', q.x, { min: 0, max: 60 })}</label><label>жоқарғы шеттен${num(k + '.y', q.y, { min: 0, max: 60 })}</label><span></span></div>
      <label class="row"><span>Панель қойылатуғын тәрепи</span>${sel(k + '.flip', v ? [['', 'Шеп тәрепи'], ['1', 'Оң тәрепи']] : [['', 'Төменги тәрепи'], ['1', 'Жоқарғы тәрепи']], q.flip ? '1' : '')}</label>
      <div class="btns"><button class="btn sm" data-a="backw:${i}">+ Арқа тәрепин де қосыў</button></div>
      <p class="note">Орны бөлмениң жобадағы шеп жоқарғы мүйешинен өлшенеди, метрде. Есик қойсаңыз, 360° та соннан жүрип өтесиз.</p></div>`;
    }
    h += '<h3>Бөлеклер ҳәм қаплама</h3>';
    h += `<p class="note">Дийўалды қәлегениңизше бөлиң: ени бойынша — шептен оңға, бийиклиги бойынша — полдан жоқарыға. Ҳәр бөлекке өз панелин қойың. Бөлеклердиң өлшеми развёрткада жазылады.</p>`;
    h += R.cols.map((c, n) => {
      const lastC = n === R.cols.length - 1, z = st.z[c.i], multi = R.cols.length > 1;
      const head = `<div class="colhead"><b>${multi ? (n + 1) + '-бөлим' : 'Пүткил дийўал'}</b>${lastC ? `<span class="rest">ени ${fmt(c.x1 - c.x0)} м${multi ? ' (қалғаны)' : ''}</span>` : `<span class="rest">ени</span>${num(`walls.${W.id}.z.${c.i}.w`, z.w, { min: 0.05, max: W.len })}<i>м</i>`}${multi ? `<button class="x" data-a="delz:${c.i}" title="Бөлимди өшириў">×</button>` : ''}</div>`;
      const rows = [...c.cells].reverse().map(q => `<div class="zone"><button class="mat" data-a="pick:${q.i}.${q.j}">${swatch(q.p)}<span>${q.p ? esc(q.p.name) : 'Панельсиз (боялған)'}<small>${fmt(q.x1 - q.x0)} × ${fmt(q.y1 - q.y0)} м</small></span></button>
        ${q.top ? (c.cells.length > 1 ? '<span class="rest">жоқарысы</span>' : '') : `<span class="rest">бийик.</span>${num(`walls.${W.id}.z.${q.i}.r.${q.j}.h`, z.r[q.j].h, { min: 0.05, max: W.z1 - W.z0 })}<i>м</i><button class="x" data-a="delr:${q.i}.${q.j}" title="Бөлекти өшириў">×</button>`}</div>`).join('');
      // листлердиң ени: қәлеген санды өзгертсе, қалғаны қайта жайласады
      const pc = c.cells.find(q => q.p && q.p.type === 'panel'), rs = pc ? stripRanges(c.x0, c.x1, pc.p.w, z) : [];
      const lay = pc ? `<div class="lay"><div class="rest">Листлердиң ени, м (шептен оңға) — қәлеген санды өзгертиң</div>
        <div class="sws">${rs.map(([a, b], k) => (k === rs.length - 1 && rs.length > 1 ? `<span class="rest">${fmt(b - a)} <small>қалғаны</small></span>` : `<input class="in" data-sw="${c.i}:${k}" inputmode="decimal" value="${fmt(b - a)}" aria-label="${k + 1}-листтиң ени">`)).join('')}</div>
        <div class="btns">${[['', 'Шептен'], ['r', 'Оңнан'], ['c', 'Ортадан'], ['eq', 'Тең бөлиў']].map(([m, t]) => `<button class="btn sm${!z.sw && (z.lay || '') === m ? ' on' : ''}" data-a="lay:${c.i}:${m}">${t}</button>`).join('')}</div></div>` : '';
      return `<div class="colbox">${head}${rows}${lay}<button class="btn sm ghost" data-a="addr:${c.i}">+ Бийиклиги бойынша бөлиў</button></div>`;
    }).join('');
    h += `<div class="btns"><button class="btn sm" data-a="addz">+ Ени бойынша бөлиў</button><button class="btn sm ghost" data-a="all">Усыны барлық дийўалға</button></div>
    <h3>Айна ҳәм есиклер</h3>`;
    h += (st.op.length ? '<div class="ophead"><span></span><span>шептен</span><span>ени</span><span>бийик.</span><span>полдан</span><span></span></div>' : '<p class="note">Бул дийўалда проём жоқ.</p>')
      + st.op.map((o, i) => `<div class="op">${sel(`walls.${W.id}.op.${i}.t`, Object.entries(OP_NAMES), o.t)}${num(`walls.${W.id}.op.${i}.x`, o.x, { min: 0 })}${num(`walls.${W.id}.op.${i}.w`, o.w, { min: 0.2 })}${num(`walls.${W.id}.op.${i}.h`, o.h, { min: 0.2 })}${num(`walls.${W.id}.op.${i}.s`, o.s, { min: 0 })}<button class="x" data-a="delop:${i}" title="Өшириў">×</button>${o.g ? badge : ''}</div>`).join('');
    h += `<div class="btns"><button class="btn sm" data-a="addop:win">+ Айна</button><button class="btn sm" data-a="addop:door">+ Есик</button></div>`;
  }
  h += '<h3>Усы дийўалдың есабы</h3>';
  if (per) {
    h += `<table class="t"><tr><td>Таза майдан</td><td>${fmt(per.area)} м²</td></tr>`
      + per.alone.map(a => `<tr><td>${esc(a.p.name)}</td><td>${a.sheets.length} дана</td></tr>`).join('')
      + `<tr><td>Қосыўшы профиль</td><td>${fmt(per.jointM, 1)} м</td></tr><tr><td>Шетки профиль</td><td>${fmt(per.edgeM, 1)} м</td></tr>`
      + (per.cornerM ? `<tr><td>Мүйеш профили (үлеси)</td><td>${fmt(per.cornerM, 1)} м</td></tr>` : '')
      + `<tr class="sum"><td>Бөлек алғанда</td><td>${money(per.sum)} сум</td></tr></table><p class="note">Материал ҳәм монтаж. Улыўма сметада қалдықлар бирге кесиледи, сонлықтан лист саны азырақ шығыўы мүмкин.</p>`;
  } else h += '<p class="note">Бул дийўалға панель таңланбаған.</p>';
  h += `<h3>Профиль реңи</h3><div class="btns">${Object.entries(PROFS).map(([k, [n, c]]) => `<button class="btn sm${S.prof === k ? ' on' : ''}" data-a="prof:${k}"><span class="dot" style="background:${c}"></span>${n}</button>`).join('')}</div>
  <div class="btns"><button class="btn sm ghost" data-a="addx">+ Тек есапқа дийўал (жобада көринбейди)</button></div>`;
  return h;
}

function paneCeil() {
  return '<p class="note">Қайсы бөлмеге натяжной потолок қойылатуғынын белгилең. Потолок жобасы: Чертёж → Потолок.</p>' + O.zones.map(z => {
    const c = S.ceil[z.id], k = 'ceil.' + z.id, e = est.ceil.find(q => q.z.id === z.id);
    return `<div class="card${c.on ? ' on' : ''}"><label class="chk"><input type="checkbox" data-k="${k}.on" data-t="bool"${c.on ? ' checked' : ''}><b>${z.name}</b><small>${fmt(z.w)} × ${fmt(z.d)} м · H ${fmt(z.h)} м</small></label>`
      + (c.on ? `<label class="row"><span>Полотно</span>${sel(k + '.film', Object.entries(FILMS), c.film)}</label>
      <div class="row"><span>Реңи</span><div class="colors">${CEIL_COLORS.map(col => `<button data-a="ccolor:${z.id}:${col}" class="${c.color === col ? 'on' : ''}" style="background:${col}" aria-label="${col}"></button>`).join('')}</div></div>
      <label class="row"><span>Периметр</span>${sel(k + '.perim', [['std', 'Әпиўайы багет'], ['float', 'Парящий (LED лента)']], c.perim)}</label>
      <label class="row"><span>Светильник</span>${num(k + '.spots', c.spots, { t: 'int', min: 0, max: 60 })}<i>дана</i></label>
      <label class="chk in2"><input type="checkbox" data-k="${k}.lustre" data-t="int"${c.lustre ? ' checked' : ''}>Люстра</label>
      <p class="note">Майданы ${fmt(e.a, 1)} м² · периметри ${fmt(e.pm, 1)} м${z.h > 3.5 ? ' · бийик, леса керек' : ''}</p>` : '') + '</div>';
  }).join('');
}

function estTable(g, title) {
  const rows = est.rows.filter(r => r.g === g);
  if (!rows.length) return '';
  return `<tr class="grp"><td colspan="4">${title}</td></tr>` + rows.map(r => `<tr><td>${esc(r.name)}${r.note ? ` <small>(${r.note})</small>` : ''}</td><td>${String(r.qty).replace('.', ',')} ${r.unit}</td><td>${money(r.price)}</td><td>${money(r.sum)}</td></tr>`).join('');
}
function estHTML() {
  return `<table class="t est"><tr><th>Аты</th><th>Саны</th><th>Баҳасы</th><th>Суммасы</th></tr>${estTable('w', 'Дийўал панельлери')}${estTable('c', 'Натяжной потолок')}${estTable('h', 'Қосымша')}
  <tr class="sum"><td colspan="3">Жәми</td><td>${money(est.sub)}</td></tr>${est.disc ? `<tr><td colspan="3">Скидка ${fmt(S.client.disc, 0)} %</td><td>−${money(est.disc)}</td></tr><tr class="sum"><td colspan="3">Төлеўге</td><td>${money(est.total)}</td></tr>` : ''}</table>`;
}
function perHTML() {
  if (!est.per.length) return '';
  return `<table class="t est"><tr><th>Дийўал</th><th>м²</th><th>Лист</th><th>Бөлек суммасы</th></tr>` + est.per.map(p => `<tr><td>${p.W.extra ? p.W.n : 'Д' + p.W.n} — ${esc(p.W.name)}</td><td>${fmt(p.area, 1)}</td><td>${p.sheets}</td><td>${money(p.sum)}</td></tr>`).join('') + '</table>';
}
function paneEst() {
  const empty = !est.rows.length;
  return `<div class="total"><span>Улыўма</span><b>${money(est.total)} сум</b></div>
  ${empty ? '<p class="note">Еле ҳеш нәрсе таңланбаған.</p>' : estHTML()}
  <label class="row"><span>Скидка</span>${num('client.disc', S.client.disc, { d: 0, min: 0, max: 100 })}<i>%</i></label>
  <div class="btns"><button class="btn" data-a="save-est">Сметаны файлға сақлаў</button></div>
  <p class="note">Файлда чертёжлар, ҳәр дийўалдың развёрткасы, кесиў картасы ҳәм смета болады. Оны телефонда яки компьютерде ашып, баспаға шығарыўға болады.</p>
  <h3>Ҳәр дийўал бөлек</h3>${perHTML() || '<p class="note">Панель таңланған дийўал жоқ.</p>'}
  <details class="prices"><summary>Баҳалар (сум) — өзиңиздикине өзгертиң</summary>
  <p class="note">Бул баҳалар мысал ушын қойылған. Өз баҳаларыңызды жазың — смета сол бойынша есапланады.</p>
  <label class="row"><span><b>TAYHU панель</b>, 1 лист <small>1,22×3 · ҳәмме модельге</small></span>${num('prices.tayhu', priceOf(S, 'tayhu'), { t: 'int', min: 0 })}</label>
  ${[...S.custom, ...CATALOG.filter(p => !p.brand || est.cut.some(c => c.p.id === p.id))].map(p => `<label class="row"><span>${swatch(p)} ${esc(p.name)} <small>${fmt(p.w)}×${fmt(p.l)}</small></span>${num('prices.p:' + p.id, priceOf(S, 'p:' + p.id), { t: 'int', min: 0 })}</label>`).join('')}
  ${Object.keys(PRICE_NAMES).filter(k => k !== 'ccorner').map(k => `<label class="row"><span>${PRICE_NAMES[k]}</span>${num('prices.' + k, priceOf(S, k), { t: 'int', min: 0 })}</label>`).join('')}
  </details>`;
}

function renderPane() {
  $('#tabs').innerHTML = [['dims', 'Өлшемлер'], ['walls', 'Дийўаллар'], ['ceil', 'Потолок'], ['est', 'Смета']].map(([k, t]) => `<button data-a="tab:${k}" class="${ui.tab === k ? 'on' : ''}">${t}</button>`).join('');
  const open = $('#pane details') && $('#pane details').open;
  $('#pane').innerHTML = ui.tab === 'dims' ? paneDims() : ui.tab === 'walls' ? paneWalls() : ui.tab === 'ceil' ? paneCeil() : paneEst();
  if (open && $('#pane details')) $('#pane details').open = true;
  $('#sumTop').textContent = money(est.total) + ' сум';
}

/* ---------------- материал таңлаў ---------------- */
// таңланған бөлекке қаплама қойыў: ui.pick = 'бөлим.қатар'
function setMat(w, id) {
  if (w.extra != null) { S.extra[w.extra].m = id; return; }
  const [i, j] = String(ui.pick).split('.').map(Number), z = w.st.z[i];
  if (!z) return;
  if (z.r && j < z.r.length) z.r[j].m = id; else z.m = id;
}
function openPicker(zi) {
  ui.pick = zi; ui.form = null;
  const info = p => `<b>${esc(p.name)}</b><small>${p.code ? p.code + ' · ' : ''}${fmt(p.w)}×${fmt(p.l)} м · ${money(priceOf(S, 'p:' + p.id))}</small>`;
  const item = p => `<button data-a="mat:${p.id}">${swatch(p)}${info(p)}</button>`;
  const mine = p => `<div class="cell"><button data-a="mat:${p.id}">${swatch(p)}${info(p)}</button><button class="edit" data-a="editp:${p.id}" aria-label="Өзгертиў" title="Өзгертиў">✎</button></div>`;
  $('#picker').innerHTML = `<div class="dlg"><header><b>Қапламаны таңлаң</b><button class="x" data-a="closepick">×</button></header>
    <button class="none" data-a="mat:">Панельсиз — боялған дийўал қалады</button>
    <h4>Өз панельлерим</h4><div class="grid">${S.custom.map(mine).join('')}<button class="add" data-a="newp"><span>+</span><b>Өз панелимди қосыў</b><small>сүўрети, өлшеми ҳәм баҳасы менен</small></button></div>
    <h4>TAYHU бамбук панель <small>${CATALOG.filter(p => p.brand).length} модель · 1,22 × 3,00 м</small></h4>
    <input class="in wide" id="tySearch" type="search" inputmode="search" autocomplete="off" placeholder="Модель излеў, мысалы: 340" aria-label="Модель излеў">
    <div class="fams"><button class="chip on" data-a="fam:">Барлығы</button>${FAM.map((n, i) => `<button class="chip" data-a="fam:${i}">${n}</button>`).join('')}</div>
    <div class="grid" id="tyGrid">${CATALOG.filter(p => p.brand).map(p => `<button data-a="mat:${p.id}" data-f="${p.f}">${swatch(p)}<b>${esc(p.name.replace('TAYHU ', ''))}</b><small>${FAM[p.f]} · ${money(priceOf(S, 'p:' + p.id))}</small></button>`).join('')}</div>
    <p class="note" id="tyNone" hidden>Бундай модель табылмады.</p>
    <h4>Басқа панельлер (үлги)</h4><div class="grid">${CATALOG.filter(p => p.type === 'panel' && !p.brand).map(item).join('')}</div>
    <h4>Рейка</h4><div class="grid">${CATALOG.filter(p => p.type === 'slat').map(item).join('')}</div></div>`;
  $('#picker').hidden = false;
}
// TAYHU дизимин излеў ҳәм түри бойынша сүзиў
function filterTayhu() {
  const q = ($('#tySearch').value || '').trim().toLowerCase().replace(/^b-?/, ''), on = document.querySelector('.fams .on'), f = on ? on.dataset.a.slice(4) : '';
  let n = 0;
  document.querySelectorAll('#tyGrid > button').forEach(b => { const ok = (f === '' || b.dataset.f === f) && (!q || b.dataset.a.slice(6).includes(q)); b.hidden = !ok; n += ok; });
  $('#tyNone').hidden = n > 0;
}
document.addEventListener('input', e => { if (e.target.id === 'tySearch') filterTayhu(); });
// өз панелин қосыў / өзгертиў формасы
function openForm(id) {
  const p = S.custom.find(q => q.id === id);
  const f = ui.form = p ? { ...p, color: p.tex ? p.tex.c[0] : '#d8c9b0' } : { id: null, name: '', type: 'panel', w: 1.22, l: 2.8, price: 380000, img: '', imgA: 0, imgW: 0, gloss: 1, color: '#d8c9b0' };
  $('#picker').innerHTML = `<div class="dlg form"><header><b>${p ? 'Панельди өзгертиў' : 'Өз панелимди қосыў'}</b><button class="x" data-a="backpick">×</button></header>
    <label class="photo" id="fPhoto">${f.img ? `<img src="${f.img}" alt="">` : '<span>Панель сүўретин таңлаң<small>галереядан яки камерадан</small></span>'}<input type="file" id="fFile" accept="image/*" hidden></label>
    <div class="btns"><button class="btn sm" data-a="rotp">Сүўретти 90° бурыў</button><button class="btn sm ghost" data-a="nophoto">Сүўретсиз (тек рең)</button></div>
    <label class="row"><span>Аты</span><input class="in wide" id="fName" value="${esc(f.name)}" placeholder="мысалы: Мрамор алтын"></label>
    <label class="row"><span>Түри</span><select class="in" id="fType"><option value="panel"${f.type === 'panel' ? ' selected' : ''}>Лист (панель)</option><option value="slat"${f.type === 'slat' ? ' selected' : ''}>Рейка</option></select></label>
    <label class="row"><span>Ени</span><input class="in" id="fW" inputmode="decimal" value="${fmt(f.w)}"><i>м</i></label>
    <label class="row"><span>Узынлығы</span><input class="in" id="fL" inputmode="decimal" value="${fmt(f.l)}"><i>м</i></label>
    <label class="row"><span>Баҳасы, 1 дана</span><input class="in" id="fPrice" inputmode="numeric" value="${Math.round(f.price)}"><i>сум</i></label>
    <label class="row"><span>Бети</span><select class="in" id="fGloss"><option value="1"${f.gloss ? ' selected' : ''}>Жылтыр</option><option value="0"${f.gloss ? '' : ' selected'}>Мат</option></select></label>
    <label class="row"><span>Сүўретте листтиң тек бир бөлеги болса — сол бөлектиң ени</span><input class="in" id="fImgW" inputmode="decimal" value="${f.imgW ? fmt(f.imgW) : ''}" placeholder="—"><i>м</i></label>
    <label class="row"><span>Реңи (сүўрет болмаса)</span><input type="color" id="fColor" value="${f.color}"></label>
    <div class="btns"><button class="btn" data-a="savep">${p ? 'Сақлаў' : 'Сақлаў ҳәм дийўалға қойыў'}</button>${p ? '<button class="btn ghost" data-a="delp">Өшириў</button>' : ''}</div></div>`;
  $('#picker').hidden = false;
}
const showPhoto = () => { $('#fPhoto').innerHTML = (ui.form.img ? `<img src="${ui.form.img}" alt="">` : '<span>Панель сүўретин таңлаң<small>галереядан яки камерадан</small></span>') + '<input type="file" id="fFile" accept="image/*" hidden>'; };
const rotate90 = url => new Promise((res, rej) => { const im = new Image(); im.onerror = rej; im.onload = () => { const c = document.createElement('canvas'); c.width = im.height; c.height = im.width; const g = c.getContext('2d'); g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(im, 0, 0); res({ url: c.toDataURL('image/jpeg', 0.85), a: c.height / c.width }); }; im.src = url; });
function saveForm() {
  const f = ui.form, n = (id, d) => { const v = parseFloat($(id).value.replace(/\s/g, '').replace(',', '.')); return isFinite(v) ? v : d; };
  const type = $('#fType').value === 'slat' ? 'slat' : 'panel', gloss = $('#fGloss').value === '1' ? 1 : 0;
  const p = {
    id: f.id || 'c' + Date.now().toString(36), name: $('#fName').value.trim() || 'Мениң панелим ' + (S.custom.length + (f.id ? 0 : 1)), code: '', type,
    w: Math.max(0.03, Math.min(3, n('#fW', type === 'slat' ? 0.16 : 1.22))), l: Math.max(0.3, Math.min(6, n('#fL', 2.8))), price: Math.max(0, Math.round(n('#fPrice', 0))), gloss
  };
  if (f.img) { p.img = f.img; p.imgA = f.imgA || 0; const iw = n('#fImgW', 0); if (iw > 0.02 && iw < p.w * 0.98) p.imgW = iw; }
  else p.tex = { k: 'solid', c: [$('#fColor').value || '#d8c9b0'], gloss: gloss ? 0.85 : 0.25 };
  const i = S.custom.findIndex(q => q.id === p.id);
  if (i >= 0) { S.custom[i] = p; delete S.prices['p:' + p.id]; } else { S.custom.push(p); setMat(wallOf(ui.sel), p.id); }
  $('#picker').hidden = true; ui.form = null; update(); toast(i >= 0 ? 'Панель сақланды' : 'Панель қосылды ҳәм дийўалға қойылды');
}

/* ---------------- есап файлы ---------------- */
function reportHTML() {
  const walls = [...O.walls.map(W => wallOf(W.id)), ...S.extra.map((x, i) => wallOf('X' + i))].filter(w => w.R.pieces.length);
  const date = new Date().toLocaleDateString('ru-RU');
  return `<!DOCTYPE html><html lang="kaa"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Смета — ${esc(S.client.name)}</title>
<style>body{font:14px/1.45 Segoe UI,Roboto,Arial,sans-serif;color:#111;margin:0;padding:18px;max-width:1000px;margin:auto}h1{font-size:22px;margin:0 0 4px}h2{font-size:17px;margin:26px 0 8px;border-bottom:2px solid #c9a24a;padding-bottom:4px}
table{border-collapse:collapse;width:100%}td,th{border:1px solid #bbb;padding:5px 8px;text-align:left}td:nth-child(n+2),th:nth-child(n+2){text-align:right;white-space:nowrap}.grp td{background:#f3ecd9;font-weight:700;text-align:left}.sum td{font-weight:700;background:#faf6ea}
svg{width:100%;height:auto;border:1px solid #ddd;margin:6px 0;page-break-inside:avoid}small{color:#555}.pg{page-break-before:always}.meta{color:#444}@media print{body{padding:0}}</style></head><body>
<h1>${esc(S.client.name || 'Объект')}</h1><div class="meta">${esc(S.client.addr)}${S.client.phone ? ' · ' + esc(S.client.phone) : ''} · ${date}</div>
<h2>Смета</h2>${estHTML()}<p><small>Баҳалар сумда. Өлшемлер эскиз бойынша; монтаж алдынан орнында қайта өлшеў керек.</small></p>
<h2>Ҳәр дийўал бөлек</h2>${perHTML()}
<h2 class="pg">Жоба</h2>${planSVG(O, S, null)}
<h2 class="pg">Потолок жобасы</h2>${planSVG(O, S, null, { ceil: 1 })}
${walls.map(w => `<h2 class="pg">${w.W.extra ? w.W.n : 'Д' + w.W.n} — ${esc(w.W.name)}</h2>${wallSVG(w.W, w.st, w.R, S, {})}`).join('')}
${est.cut.length ? `<h2 class="pg">Кесиў картасы</h2>${cutSVG(est)}` : ''}</body></html>`;
}

/* ---------------- ҳәрекетлер ---------------- */
function setPath(path, v) { const ks = path.split('.'); let o = S; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = v; return [o, ks]; }
document.addEventListener('change', async e => {
  const el = e.target, k = el.dataset.k;
  if (el.id === 'projFile' && el.files[0]) {
    try { const v = JSON.parse(await el.files[0].text()); if (!v || v.v !== 2 || !v.P || !v.walls || !v.ceil || (v.obj && !Array.isArray(v.obj.rooms))) throw 0; if (!!v.obj !== !!S.obj) addProj(v.obj ? v : { ...defaultState(), ...v }); else { S = v.obj ? v : { ...defaultState(), ...v }; ui.sel = ''; update(); } toast('Жойбар ашылды'); }
    catch (err) { toast('Бул файл жойбар файлы емес'); }
    return;
  }
  if (el.id === 'fFile' && el.files[0] && ui.form) {
    try { const r = await shrinkPhoto(el.files[0], 1000); ui.form.img = r.url; ui.form.imgA = r.a; showPhoto(); } catch (err) { toast('Сүўрет ашылмады'); }
    return;
  }
  if (el.dataset.sw) {
    // листтиң ени: метрде (1,1) яки миллиметрде (1100) жазылады
    const [ci, n] = el.dataset.sw.split(':').map(Number), w = wallOf(ui.sel), c = w.R.cols.find(q => q.i === ci), pc = c && c.cells.find(q => q.p && q.p.type === 'panel');
    let val = parseFloat(el.value.replace(/\s/g, '').replace(',', '.'));
    if (!pc || !isFinite(val) || val <= 0) { renderPane(); return; }
    if (val > 20) val /= 1000;
    const z = w.st.z[ci], ws = stripRanges(c.x0, c.x1, pc.p.w, z).map(([a, b]) => +(b - a).toFixed(3));
    if (val > pc.p.w + 1e-6) toast(`Лист ени ${fmt(pc.p.w)} м ден аспайды`);
    ws[n] = Math.max(0.05, Math.min(val, pc.p.w));
    z.sw = ws.slice(0, Math.max(n + 1, (z.sw || []).length)); delete z.lay;
    update();
    return;
  }
  if (!k) return;
  let v;
  if (el.type === 'checkbox') v = el.dataset.t === 'bool' ? el.checked : el.checked ? 1 : 0;
  else if (el.dataset.t === 'str') v = el.value;
  else {
    v = parseFloat(el.value.replace(/\s/g, '').replace(',', '.'));
    if (!isFinite(v)) { renderPane(); return; }
    if (el.dataset.t === 'int') v = Math.round(v);
    if (el.dataset.min != null) v = Math.max(+el.dataset.min, v);
    if (el.dataset.max != null) v = Math.min(+el.dataset.max, v);
  }
  const [obj, ks] = setPath(k, v);
  if (ks[0] === 'P') delete S.guess[ks[1]];
  if (ks[0] === 'walls' && ks[2] === 'op') { delete obj.g; if (ks[4] === 't' && v !== 'win' && obj.s < 0.3) obj.s = 0; }
  update();
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]');
  if (!b) { const wn = e.target.closest('.wn'); if (wn) { ui.sel = wn.dataset.w; ui.tab = 'walls'; ui.draw = 'wall'; renderStage(); renderPane(); } if (e.target.id === 'picker') $('#picker').hidden = true; return; }
  const [a, v, v2] = b.dataset.a.split(':'), w = wallOf(ui.sel);
  if (a !== 'reset' && a !== 'delproj') ui.sure = false;
  switch (a) {
    case 'stage': ui.stage = v; renderStage(); break;
    case 'newobj': newObject(); break;
    case 'proj': if (v !== projs.cur) openProj(v); break;
    case 'delproj': if (!ui.sure) { ui.sure = true; renderPane(); } else delProj(projs.cur); break;
    case 'addroom': { const R = S.obj.rooms, n = Math.max(0, ...R.map(r => +r.id.slice(1) || 0)) + 1, l = R[R.length - 1]; R.push({ id: 'R' + n, name: 'Бөлме ' + n, w: 4, d: 3, h: l ? l.h : 2.7, x: l ? l.x + l.w : 0, y: l ? l.y : 0 }); update(); break; }
    case 'delroom': S.obj.rooms.splice(+v, 1); update(); break;
    case 'rowlay': if (S.obj.row) delete S.obj.row; else S.obj.row = 1; update(); break;
    case 'img': import('./wizard.js').then(m => m.showImage($('#wiz'), S.obj.imgs[+v])); break;
    case 'draw': ui.draw = v; renderStage(); break;
    case 'tab': ui.tab = v; renderPane(); break;
    case 'mode': S.mode = v; update(); break;
    case 'night': S.night = !S.night; update(); break;
    case 'sel': ui.sel = v; renderStage(); renderPane(); if (scene && ui.stage !== 'draw' && v[0] !== 'X') scene.lookWall(v); break;
    case 'show': if (v === 'wall') { ui.stage = 'draw'; ui.draw = 'wall'; renderStage(); } else { if (ui.stage === 'draw') ui.stage = '3d'; renderStage(); scene && scene.lookWall(ui.sel); } $('#stage').scrollIntoView({ block: 'start' }); break;
    case 'zoom': ui.zoom = v === '0' ? 1 : Math.max(0.6, Math.min(6, ui.zoom * (v === '+' ? 1.35 : 1 / 1.35))); renderStage(); break;
    case 'pick': openPicker(v); break;
    case 'closepick': $('#picker').hidden = true; break;
    case 'fam': document.querySelectorAll('.fams .chip').forEach(c => c.classList.toggle('on', c === b)); filterTayhu(); break;
    case 'newp': openForm(null); break;
    case 'editp': openForm(v); break;
    case 'backpick': openPicker(ui.pick); break;
    case 'savep': saveForm(); break;
    case 'nophoto': ui.form.img = ''; showPhoto(); break;
    case 'rotp': if (ui.form.img) { try { const r = await rotate90(ui.form.img); ui.form.img = r.url; ui.form.imgA = r.a; showPhoto(); } catch (err) { toast('Бурылмады'); } } else toast('Алдын сүўрет таңлаң'); break;
    case 'delp': { const id = ui.form.id; S.custom = S.custom.filter(q => q.id !== id); Object.values(S.walls).forEach(st => st.z.forEach(z => { if (z.m === id) z.m = ''; (z.r || []).forEach(r => { if (r.m === id) r.m = ''; }); })); S.extra.forEach(x => { if (x.m === id) x.m = ''; }); delete S.prices['p:' + id]; ui.form = null; update(); openPicker(ui.pick); toast('Панель өширилди'); break; }
    case 'mat': setMat(w, v || ''); $('#picker').hidden = true; update(); break;
    case 'addr': { const z = w.st.z[+v], col = w.R.cols.find(c => c.i === +v), t = col.cells[col.cells.length - 1], hh = Math.round((t.y1 - t.y0) * 50) / 100;
      if (hh < 0.1) { toast('Бул бөлим бөлиўге оғада пәс'); break; }
      (z.r = z.r || []).push({ h: hh, m: z.m }); update(); toast('Бөлинди — бийиклигин ҳәм панелин өзгертиң'); break; }
    case 'lay': { const z = w.st.z[+v]; delete z.sw; if (v2) z.lay = v2; else delete z.lay; update(); break; }
    case 'delr': { const [i, j] = v.split('.').map(Number), z = w.st.z[i]; z.r.splice(j, 1); if (!z.r.length) delete z.r; update(); break; }
    case 'addz': { const z = zonesOf(w.W, w.st), l = z[z.length - 1]; w.st.z[w.st.z.length - 1].w = Math.round((l.x1 - l.x0) * 50) / 100; w.st.z.push({ w: 0, m: l.m }); update(); break; }
    case 'delz': w.st.z.splice(+v, 1); w.st.z[w.st.z.length - 1].w = 0; update(); break;
    case 'all': O.walls.forEach(W => { S.walls[W.id].z = JSON.parse(JSON.stringify(w.st.z.length === 1 ? w.st.z : [{ w: 0, m: w.st.z[0].m }])); }); update(); toast('Барлық дийўалға қойылды'); break;
    case 'addop': w.st.op.push(v === 'door' ? { t: 'door', x: Math.max(0, w.W.len / 2 - 0.45), w: 0.9, h: 2.1, s: 0 } : { t: 'win', x: Math.max(0, w.W.len / 2 - 0.6), w: 1.2, h: 1.4, s: 0.9 }); update(); break;
    case 'delop': w.st.op.splice(+v, 1); update(); break;
    case 'addw': {
      const z = O.zones.find(q => q.id === (w.extra == null ? w.W.zone : '')) || O.zones[0], n = Math.max(0, ...S.add.map(q => +q.id.slice(1) || 0)) + 1, len = +Math.min(2, z.w * 0.6).toFixed(2);
      S.add.push({ id: 'W' + n, name: 'Қосылған дийўал ' + n, zone: z.id, dir: 'h', x: +((z.w - len) / 2).toFixed(2), y: +(z.d / 2).toFixed(2), len, h: z.h, flip: '' });
      ui.sel = 'W' + n; if (ui.stage === 'draw') ui.draw = 'plan'; update(); toast('Дийўал қосылды — орны ҳәм өлшемин төменде дүзетиң'); break;
    }
    case 'delw': S.add.splice(+v, 1); update(); break;
    case 'backw': {
      const q = S.add[+v], n = Math.max(0, ...S.add.map(k => +k.id.slice(1) || 0)) + 1, s = q.flip ? 1 : -1, c = { ...q, id: 'W' + n, name: (q.name || 'Қосылған дийўал') + ' (арқасы)', flip: q.flip ? '' : '1' };
      if (q.dir === 'v') c.x = Math.max(0, q.x - s * ADD_T); else c.y = Math.max(0, q.y + s * ADD_T);
      S.add.push(c); S.walls[c.id] = { op: (S.walls[q.id].op || []).map(o => ({ ...o, x: +Math.max(0, q.len - o.x - o.w).toFixed(3) })), z: [{ w: 0, m: '' }] };   // есик ҳәм айналар арқа тәрепинде де сол орында
      ui.sel = c.id; update(); toast('Арқа тәрепи қосылды'); break;
    }
    case 'addx': S.extra.push({ name: 'Қосымша дийўал', w: 3, h: 2.7, m: '' }); ui.sel = 'X' + (S.extra.length - 1); update(); break;
    case 'delx': S.extra.splice(+v, 1); ui.sel = 'E3'; update(); break;
    case 'prof': S.prof = v; update(); break;
    case 'ccolor': S.ceil[v].color = v2; update(); break;
    case 'reset': if (!ui.sure) { ui.sure = true; renderPane(); } else { ui.sure = false; S = defaultState(); ui.sel = 'E3'; update(); toast('Баслапқы ҳалына қайтарылды'); } break;
    case 'zone': scene && scene.goZone(v); break;
    case 'up': scene && scene.lookUp(); break;
    case 'lines': ui.lines = ui.lines === false; if (scene) scene.setLines(ui.lines); b.classList.toggle('on', ui.lines); b.setAttribute('aria-pressed', ui.lines); toast(ui.lines ? 'Бөлиў сызықлары ҳәм өлшемлер көрсетилди' : 'Сызықлар жасырылды — таза көринис'); break;
    case 'shot': if (scene) { const blob = await (await fetch(scene.shot())).blob(); saveFile(`${fileBase()}-3d.jpg`, blob); } break;
    case 'pano': if (scene) { toast('360° сүўрет таярланып атыр…'); await new Promise(r => setTimeout(r, 60)); try { const cv = await scene.pano(4096); cv.toBlob(bl => saveFile(`${fileBase()}-360.jpg`, bl), 'image/jpeg', 0.92); } catch (err) { console.error(err); toast('360° сүўрет шықпады'); } } break;
    case 'save-proj': saveFile(`${fileBase()}-joybar.json`, new Blob([JSON.stringify(S)], { type: 'application/json' })); break;
    case 'save-est': await Promise.all(est.cut.map(c => embedSheet(c.p))); saveFile(`${fileBase()}-smeta.html`, new Blob([reportHTML()], { type: 'text/html' })); break;
  }
});
addEventListener('resize', () => { if (ui.stage === 'draw') renderStage(); });
// жүриў джойстиги: орайдан қаншелли узақ тартылса, сонша тез
{
  const joy = $('#joy'), knob = joy.firstElementChild; let id = null;
  const set = e => {
    const r = joy.getBoundingClientRect(), R = r.width / 2 - 14; let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const l = Math.hypot(x, y);
    if (l > R) { x *= R / l; y *= R / l; }
    knob.style.transform = `translate(${x}px, ${y}px)`; if (scene) { scene.joy.x = x / R; scene.joy.y = -y / R; }
  };
  const end = e => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; if (scene) scene.joy.x = scene.joy.y = 0; };
  joy.addEventListener('pointerdown', e => { id = e.pointerId; try { joy.setPointerCapture(id); } catch (x) { /* */ } set(e); e.preventDefault(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
  joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
}

// бет жаңа версияға қайта жүкленгенде ҳалат жоғалмаўы ушын
const hot = window.claude && window.claude.hot;
function boot(d) { if (d && d.S && d.S.v === 2) S = d.S; if (d && d.ui) Object.assign(ui, d.ui); recalc(); renderStage(); renderPane(); }
try { hot && hot.snapshot && hot.snapshot(() => ({ S, ui: { stage: ui.stage, draw: ui.draw, tab: ui.tab, sel: ui.sel } })); } catch (e) { /* */ }
if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
setTimeout(() => loadScene().catch(() => {}), 1500);   // бет ашылғаннан кейин арқа фонда таярлап қояды
window.__app = { get S() { return S; }, get est() { return est; }, get scene() { return scene; }, ui };
