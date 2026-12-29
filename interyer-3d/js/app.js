/* Интерьер 3D — бет логикасы: ҳалат, редакторлар, чертёж / 3D / 360° / смета. */
import { CATALOG, FAM, PRICES, PRICE_NAMES, PROFS, FILMS, defaultState, build, syncGen, syncAdd, ADD_T } from './data.js';
import { estimate, fixOps, prod, setCustom, priceOf, fmt, money, zonesOf, stripRanges } from './calc.js';
import { planSVG, wallSVG, cutSVG, K } from './draw.js';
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
  $('#penRow').hidden = ui.draw !== 'plan'; $('#penBtn').classList.toggle('on', !!ui.pen); $('#penBtn').setAttribute('aria-pressed', !!ui.pen); $('#penBtn').textContent = ui.pen ? '✓ Сызыў қосылған' : '✎ Қолдан сызыў';
  $('#penHint').textContent = ui.pen ? 'Жобада бармақ пенен сызың. Питкен соң түймени қайта басың.' : S.add.length ? 'Дийўалды услап жылжытың. Басып таңласаңыз, ушындағы дөңгелектен созасыз.' : 'Қолдан — қәлеген форманы бармақ пенен сызасыз. Автомат — таяр форманы программа өзи сызады.'; $('#sheet').classList.toggle('pen', !!ui.pen && ui.draw === 'plan');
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
    if (el) { const vb = el.viewBox.baseVal, fitW = sh.clientWidth - 16, fitH = sh.clientHeight - 16, k = Math.min(fitW / vb.width, fitH / vb.height) * ui.zoom; el.style.width = Math.max(120, vb.width * k) + 'px'; el.style.height = Math.max(80, vb.height * k) + 'px';
      // қосылған дийўал тутқалары экранда бармаққа ылайық өлшемде турады (масштабқа қарамай)
      ui.k = k; el.querySelectorAll('.aw').forEach(q => q.setAttribute('stroke-width', 34 / k));
      el.querySelectorAll('.awd').forEach(q => { const on = q.getAttribute('r') > 12; q.setAttribute('r', (on ? 8 : 3.5) / k); q.setAttribute('stroke-width', (on ? 2.5 : 1) / k); });
      el.querySelectorAll('.awh').forEach(q => q.setAttribute('r', 18 / k));
    }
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
      const i = S.add.findIndex(q => q.id === W.id), q = S.add[i], k = 'add.' + i, ang = (Math.round(Math.atan2(-(q.y1 - q.y0), q.x1 - q.x0) * 180 / Math.PI) + 360) % 360;
      h += `<div class="colbox room"><div class="colhead"><b>Қосылған дийўал</b><span class="rest">қалыңлығы ${fmt(ADD_T * 100, 0)} см</span><button class="x" data-a="delw:${i}" title="Дийўалды өшириў">×</button></div>
      <p class="note">Жобада бармақ пенен услап жылжытың. Ушындағы қызғылт дөңгелекти тартсаңыз, узынлығы ҳәм бағыты өзгереди.</p>
      <label class="row"><span>Аты</span>${str(k + '.name', q.name)}</label>
      <div class="trio"><label>Узынлығы, м<input class="in" data-aw="len" inputmode="decimal" value="${fmt(W.len)}"></label><label>Бийиклиги, м${num(k + '.h', q.h, { min: 0.3, max: 12 })}</label><label>Бурышы, °<input class="in" data-aw="ang" inputmode="numeric" value="${ang}"></label></div>
      <div class="btns"><button class="btn sm" data-a="straw:${i}">Туўрылаў</button><button class="btn sm" data-a="flipw:${i}">Панель тәрепин аўдарыў</button><button class="btn sm" data-a="backw:${i}">+ Арқа тәрепин де қосыў</button></div>
      <p class="note">Бурышы: 0° — оңға, 90° — жоқарыға (жобада). Есик қойсаңыз, 360° та соннан жүрип өтесиз.</p></div>`;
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

/* ---------------- жобада дийўал сызыў ҳәм услап жылжытыў ---------------- */
function addWall(x0, y0, x1, y1, o = {}) {
  const n = Math.max(0, ...S.add.map(q => +q.id.slice(1) || 0)) + 1;
  S.add.push({ id: 'W' + n, name: 'Қосылған дийўал ' + n, x0, y0, x1, y1, flip: '', ...o }); return 'W' + n;
}
// ноқатты жақын мүйешке, басқа дийўал ушына, дийўал сызығына яки 5 см торға тартады
function snapPt(p, skip = [], more = []) {
  let best = null, bd = 0.22;
  const cand = [...more]; O.zones.forEach(z => cand.push([z.x0, z.y0], [z.x1, z.y0], [z.x1, z.y1], [z.x0, z.y1]));
  S.add.forEach(q => { if (!skip.includes(q.id)) cand.push([q.x0, q.y0], [q.x1, q.y1]); });
  cand.forEach(c => { const d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (d < bd) { bd = d; best = c; } });
  if (best) return [best[0], best[1], 1];
  bd = 0.16;
  O.walls.forEach(W => {
    if (skip.includes(W.id) || W.z0 > 0) return;
    const t = Math.max(0, Math.min(W.len, (p[0] - W.a[0]) * W.d[0] + (p[1] - W.a[1]) * W.d[1])), x = W.a[0] + W.d[0] * t, y = W.a[1] + W.d[1] * t, d = Math.hypot(x - p[0], y - p[1]);
    if (d < bd) { bd = d; best = [x, y]; }
  });
  return best ? [best[0], best[1], 1] : [Math.round(p[0] * 20) / 20, Math.round(p[1] * 20) / 20, 0];
}
// азғана қыя сызықты туўрылайды (7° қа шекем)
const axisPt = (p, o) => { const a = Math.atan2(Math.abs(p[1] - o[1]), Math.abs(p[0] - o[0])) * 180 / Math.PI; return a < 7 ? [p[0], o[1]] : a > 83 ? [o[0], p[1]] : [p[0], p[1]]; };
// тутасқан дийўаллар (ушлары бир ноқатта яки арқа тәрепи): бирге жылжыйды
const endsOf = q => [[q.x0, q.y0], [q.x1, q.y1]], near = (a, b, r) => Math.hypot(a[0] - b[0], a[1] - b[1]) < r;
function chainOf(q) { const out = [q]; for (let i = 0; i < out.length; i++) S.add.forEach(k => { if (!out.includes(k) && endsOf(k).some(a => endsOf(out[i]).some(b => near(a, b, 0.13)))) out.push(k); }); return out; }
const endPt = (raw, other, skip, more) => { const p = snapPt(raw, skip, more); return p[2] ? [p[0], p[1]] : axisPt(p, other); };
// қол менен сызылған сызықты туўры кесиндилерге айландырады
function simplify(pts, eps) {
  if (pts.length < 3) return pts.slice();
  const [a, b] = [pts[0], pts[pts.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-9;
  let im = 0, dm = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = l < 1e-6 ? Math.hypot(pts[i][0] - a[0], pts[i][1] - a[1]) : Math.abs((pts[i][0] - a[0]) * dy - (pts[i][1] - a[1]) * dx) / l; if (d > dm) { dm = d; im = i; } }
  return dm <= eps ? [a, b] : [...simplify(pts.slice(0, im + 1), eps).slice(0, -1), ...simplify(pts.slice(im), eps)];
}
{
  const sheet = $('#sheet'), NS = 'http://www.w3.org/2000/svg';
  let drag = null;
  const svgOf = () => sheet.querySelector('svg.plan');
  const planPt = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgOf().getScreenCTM().inverse()); return [p.x / K, p.y / K]; };
  const show = (lines, label) => {
    const svg = svgOf(); if (!svg) return;
    let g = svg.querySelector('#awTmp');
    if (!g) { g = document.createElementNS(NS, 'g'); g.id = 'awTmp'; g.setAttribute('pointer-events', 'none'); const k = ui.k || 0.3; g.innerHTML = `<path fill="none" stroke="#ea580c" stroke-width="${5 / k}" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/><text font-size="${16 / k}" font-weight="700" fill="#c2410c" stroke="#fff" stroke-width="${4 / k}" paint-order="stroke" text-anchor="middle"></text>`; svg.appendChild(g); }
    g.firstChild.setAttribute('d', lines.map(pts => pts.map((p, i) => `${i ? 'L' : 'M'}${(p[0] * K).toFixed(1)} ${(p[1] * K).toFixed(1)}`).join('')).join(''));
    const l = lines[0][lines[0].length - 1]; g.lastChild.setAttribute('x', l[0] * K); g.lastChild.setAttribute('y', l[1] * K - 26 / (ui.k || 0.3)); g.lastChild.textContent = label;
  };
  const total = pts => pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
  // сызықты кесиндилерге бөлип, ушларын тартады
  const strokeWalls = raw => {
    let eps = 0.12, v = simplify(raw, eps);
    while (v.length > 10) { eps *= 1.4; v = simplify(raw, eps); }
    const out = [snapPt(v[0]).slice(0, 2)];
    for (let i = 1; i < v.length; i++) out.push(i === v.length - 1 ? endPt(v[i], out[i - 1], [], [out[0]]) : axisPt([Math.round(v[i][0] * 20) / 20, Math.round(v[i][1] * 20) / 20], out[i - 1]));
    return out;
  };
  // ҳәзирги ҳалат: lines — көрсетилетуғын сызықлар, set — бармақ жиберилгенде жазылатуғын жаңа ушлар
  const current = e => {
    const p = planPt(e), d = drag;
    if (d.kind === 'pen') { const l = d.pts[d.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.03) d.pts.push(p); const v = strokeWalls(d.pts); return { lines: [v], label: fmt(total(v)) + ' м' }; }
    const q = d.q;
    if (d.kind === 'end') {
      // ушы: усы ноқатта тутасқан басқа дийўаллардың ушы да бирге жылжыйды
      const old = endsOf(q)[d.end], o = endsOf(q)[1 - d.end], link = [];
      S.add.forEach(k => endsOf(k).forEach((c, i) => { if (k === q ? i === d.end : near(c, old, 0.02)) link.push([k, i]); }));
      const n = endPt(p, o, link.map(t => t[0].id)), set = link.map(([k, i]) => [k, i, n]);
      const lines = [...new Set(set.map(t => t[0]))].map(k => { const en = endsOf(k); set.forEach(t => { if (t[0] === k) en[t[1]] = n; }); return k === q ? [en[1 - d.end], en[d.end]] : en; }).sort((a, b) => (b[1] === n) - (a[1] === n));
      return { lines, set, label: fmt(Math.hypot(n[0] - o[0], n[1] - o[1])) + ' м' };
    }
    const ch = d.chain, s = snapPt([q.x0 + p[0] - d.p0[0], q.y0 + p[1] - d.p0[1]], ch.map(k => k.id)), dx = s[0] - q.x0, dy = s[1] - q.y0, set = [];
    ch.forEach(k => endsOf(k).forEach((c, i) => set.push([k, i, [c[0] + dx, c[1] + dy]])));
    return { lines: ch.map(k => endsOf(k).map(c => [c[0] + dx, c[1] + dy])), set, label: '' };
  };
  sheet.addEventListener('pointerdown', e => {
    if (ui.stage !== 'draw' || ui.draw !== 'plan' || drag || (e.pointerType === 'mouse' && e.button)) return;
    // сызыў қосылған болса — тек сызылады; болмаса ең жақын қосылған дийўал услап жылжытылады (таңланған дийўалдың ушы — созылады)
    if (ui.pen) { if (e.target.closest('svg.plan')) drag = { kind: 'pen', pts: [planPt(e)] }; }
    else if (S.add.length && e.target.closest('svg.plan')) {
      const p = planPt(e), r = 17 / ((ui.k || 0.3) * K), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      const segD = q => { const dx = q.x1 - q.x0, dy = q.y1 - q.y0, t = Math.max(0, Math.min(1, ((p[0] - q.x0) * dx + (p[1] - q.y0) * dy) / (dx * dx + dy * dy))); return dist(p, [q.x0 + dx * t, q.y0 + dy * t]); };
      const cur = S.add.find(k => k.id === ui.sel), mid = cur && [(cur.x0 + cur.x1) / 2, (cur.y0 + cur.y1) / 2];
      const end = cur ? endsOf(cur).findIndex(c => dist(p, c) < r * 1.2 && dist(p, c) < dist(p, mid)) : -1;
      const q = S.add.map(k => [segD(k), k]).sort((x, y) => x[0] - y[0])[0];
      // тутқа жақын болса да, басқа дийўалдың денеси анағурлым жақын турса — сол дийўал алынады
      if (end >= 0 && !(q[1] !== cur && dist(p, endsOf(cur)[end]) > r * 0.35 && q[0] < dist(p, endsOf(cur)[end]) * 0.6)) drag = { kind: 'end', q: cur, end };
      else if (q[0] <= r) drag = { kind: 'move', q: q[1], p0: p, chain: chainOf(q[1]) };
    }
    if (!drag) return;
    drag.id = e.pointerId; drag.sx = e.clientX; drag.sy = e.clientY; drag.moved = false;
    try { sheet.setPointerCapture(e.pointerId); } catch (x) { /* */ }
    e.preventDefault();
  });
  sheet.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
    drag.moved = true; const c = current(e); drag.last = c; show(c.lines, c.label);
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    const g = svgOf() && svgOf().querySelector('#awTmp'); if (g) g.remove();
    if (e.type === 'pointercancel') return;
    if (!d.moved || !d.last) { if (d.q) { ui.sel = d.q.id; ui.tab = 'walls'; renderStage(); renderPane(); } return; }
    if (d.kind === 'pen') {
      const v = d.last.lines[0]; let n = 0, last = null;
      for (let i = 1; i < v.length; i++) if (Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]) >= 0.3) { last = addWall(v[i - 1][0], v[i - 1][1], v[i][0], v[i][1]); n++; }
      if (!n) { toast('Сызық жүдә қысқа — узынырақ сызың'); return; }
      ui.sel = last; ui.tab = 'walls'; update(); toast(n > 1 ? `${n} дийўал сызылды` : 'Дийўал сызылды');
    } else {
      const next = new Map(); d.last.set.forEach(([k, i, c]) => { const en = next.get(k) || endsOf(k); en[i] = c; next.set(k, en); });
      if ([...next.values()].some(en => Math.hypot(en[1][0] - en[0][0], en[1][1] - en[0][1]) < 0.3)) { toast('Дийўал жүдә қысқа болып қалады'); return; }
      next.forEach((en, k) => Object.assign(k, { x0: en[0][0], y0: en[0][1], x1: en[1][0], y1: en[1][1] })); ui.sel = d.q.id; ui.tab = 'walls'; update();
    }
  };
  sheet.addEventListener('pointerup', end); sheet.addEventListener('pointercancel', end);
  // телефонда: сызып атырғанда бет жылжып кетпеўи ушын
  sheet.addEventListener('touchstart', e => { if (ui.stage === 'draw' && ui.draw === 'plan' && e.touches.length === 1 && (e.target.closest('.aw, .awp') || (ui.pen && e.target.closest('svg.plan')))) e.preventDefault(); }, { passive: false });
}

/* ---------------- автомат сызыў: таяр формалар ---------------- */
// форма ноқатлары (орайға қарата, метр); тәртиби панель сыртқы тәрепке қарайтуғындай алынған
const SHAPES = {
  line: ['Туўры дийўал', 'M6 20H48', ['Узынлығы'], (a) => [[-a / 2, 0], [a / 2, 0]]],
  L: ['Г-форма', 'M10 6V34H46', ['Биринши тәрепи', 'Екинши тәрепи'], (a, b) => [[-b / 2, -a / 2], [-b / 2, a / 2], [b / 2, a / 2]]],
  U: ['П-форма', 'M46 34V8H8V34', ['Ени', 'Тереңлиги'], (a, b) => [[a / 2, b / 2], [a / 2, -b / 2], [-a / 2, -b / 2], [-a / 2, b / 2]]],
  box: ['Төртмүйеш (колонна, қуты)', 'M10 8V32H44V8Z', ['Ени', 'Тереңлиги'], (a, b) => [[-a / 2, -b / 2], [-a / 2, b / 2], [a / 2, b / 2], [a / 2, -b / 2], [-a / 2, -b / 2]]],
  arc: ['Ярым дөңгелек', 'M46 34A19 26 0 0 0 8 34', ['Ени (диаметри)'], (a) => { const n = Math.max(3, Math.min(8, Math.floor(Math.PI * a / 2 / 0.4))); return Array.from({ length: n + 1 }, (_, i) => [Math.cos(Math.PI * i / n) * a / 2, -Math.sin(Math.PI * i / n) * a / 2 + a / 4]); }],
  split: ['Бөлмени бөлиў (есиги менен)', 'M6 6H48V34H6ZM27 6V16M27 26V34', [], null]
};
function renderAuto() {
  const A = ui.auto, sh = SHAPES[A.kind];
  $('#wiz').innerHTML = `<div class="dlg wiz auto"><header><b>Автомат сызыў</b><button class="x" data-a="autox" aria-label="Жабыў">×</button></header>
    <p class="note">Форманы таңлаң, өлшемин жазың — программа дийўалларды өзи сызып, бөлме ортасына қояды. Кейин жобада услап керекли жерге жылжытасыз.</p>
    <div class="shapes">${Object.entries(SHAPES).map(([k, q]) => `<button data-a="autok:${k}" class="${k === A.kind ? 'on' : ''}"><svg viewBox="0 0 54 40" fill="none" stroke="#e2c373" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="${q[1]}"/></svg>${q[0]}</button>`).join('')}</div>
    <label class="row"><span>Бөлме</span><select class="in" id="auZone">${O.zones.map(z => `<option value="${z.id}"${z.id === A.zone ? ' selected' : ''}>${esc(z.name)}</option>`).join('')}</select></label>
    ${sh[2].map((t, i) => `<label class="row"><span>${t}</span><input class="in" id="au${i ? 'B' : 'A'}" inputmode="decimal" value="${fmt(i ? A.b : A.a)}"><i>м</i></label>`).join('')}
    ${A.kind === 'split' ? '<p class="note">Бөлмениң ортасынан дийўалдан дийўалға шекем дийўал сызылады, ортасына есик қойылады.</p>' : ''}
    <label class="row"><span>Бийиклиги (бос болса — бөлме бийиклиги)</span><input class="in" id="auH" inputmode="decimal" value="${A.h ? fmt(A.h) : ''}" placeholder="—"><i>м</i></label>
    <div class="btns"><button class="btn" data-a="autogo">Сызыў</button></div></div>`;
  $('#wiz').hidden = false;
}
function readAuto() {
  const A = ui.auto, val = id => { const el = $('#' + id); if (!el) return null; let v = parseFloat(el.value.replace(/\s/g, '').replace(',', '.')); if (!isFinite(v) || v <= 0) return null; if (v > 100) v /= 1000; return v; };
  const a = val('auA'), b = val('auB'), h = val('auH');
  if (a) A.a = a; if (b) A.b = b; A.h = h || 0; if ($('#auZone')) A.zone = $('#auZone').value;
}
function drawAuto() {
  const A = ui.auto, z = O.zones.find(q => q.id === A.zone) || O.zones[0], cx = (z.x0 + z.x1) / 2, cy = (z.y0 + z.y1) / 2, r2 = v => Math.round(v * 100) / 100;
  const h = A.h ? Math.max(0.3, Math.min(12, A.h)) : z.h, ids = [];
  if (A.kind === 'split') {
    // узын тәрепин екиге бөлетуғын дийўал, ортасында есик
    const v = z.w >= z.d, id = v ? addWall(r2(cx), z.y0, r2(cx), z.y1, { h }) : addWall(z.x0, r2(cy), z.x1, r2(cy), { h }), len = v ? z.d : z.w;
    S.walls[id] = { op: len >= 1.5 ? [{ t: 'door', x: +(len / 2 - 0.45).toFixed(2), w: 0.9, h: Math.min(2.1, h), s: 0 }] : [], z: [{ w: 0, m: '' }] }; ids.push(id);
  } else {
    const a = Math.max(0.3, Math.min(A.a, 30)), b = Math.max(0.3, Math.min(A.b, 30)), pts = SHAPES[A.kind][3](a, b).map(p => [r2(cx + p[0]), r2(cy + p[1])]);
    for (let i = 1; i < pts.length; i++) if (Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) >= 0.3) ids.push(addWall(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], { h }));
  }
  if (!ids.length) { toast('Өлшеми жүдә киши'); return; }
  $('#wiz').hidden = true; $('#wiz').innerHTML = ''; A.h = 0;
  ui.sel = ids[ids.length - 1]; ui.tab = 'walls'; ui.stage = 'draw'; ui.draw = 'plan'; ui.pen = false; update();
  toast(ids.length > 1 ? `${ids.length} дийўал сызылды — услап орнына қойың` : 'Дийўал сызылды — услап орнына қойың');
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
  if (el.dataset.aw) {
    // қосылған дийўалдың узынлығы яки бурышы: басы орнында қалады
    const q = S.add.find(k => k.id === ui.sel), val = parseFloat(el.value.replace(/\s/g, '').replace(',', '.'));
    if (!q || !isFinite(val)) { renderPane(); return; }
    let len = Math.hypot(q.x1 - q.x0, q.y1 - q.y0), an = Math.atan2(-(q.y1 - q.y0), q.x1 - q.x0);
    if (el.dataset.aw === 'len') len = Math.max(0.3, Math.min(60, val > 100 ? val / 1000 : val)); else an = val * Math.PI / 180;
    q.x1 = q.x0 + Math.cos(an) * len; q.y1 = q.y0 - Math.sin(an) * len; update(); return;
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
  if (!b) { const wn = e.target.closest('.wn'); if (wn) { ui.sel = wn.dataset.w; ui.tab = 'walls'; ui.draw = 'wall'; renderStage(); renderPane(); } if (e.target.id === 'picker') $('#picker').hidden = true; if (e.target.id === 'wiz' && e.target.querySelector('.auto')) { $('#wiz').hidden = true; $('#wiz').innerHTML = ''; } return; }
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
      const z = O.zones.find(q => q.id === (w.extra == null ? w.W.zone : '')) || O.zones[0], len = +Math.min(2, z.w * 0.6).toFixed(2), x0 = +(z.x0 + (z.w - len) / 2).toFixed(2), y0 = +(z.y0 + z.d / 2).toFixed(2);
      ui.sel = addWall(x0, y0, x0 + len, y0); if (ui.stage === 'draw') ui.draw = 'plan'; update(); toast('Дийўал қосылды — жобада услап орнына қойың'); break;
    }
    case 'auto': ui.auto = ui.auto || { kind: 'line', a: 2, b: 1, h: 0 }; ui.auto.zone = (O.zones.find(q => q.id === (w.extra == null ? w.W.zone : '')) || O.zones[0]).id; renderAuto(); break;
    case 'autok': readAuto(); ui.auto.kind = v; renderAuto(); break;
    case 'autogo': readAuto(); drawAuto(); break;
    case 'autox': $('#wiz').hidden = true; $('#wiz').innerHTML = ''; break;
    case 'pen': ui.pen = !ui.pen; if (ui.pen) { ui.draw = 'plan'; toast('Жобада бармақ пенен дийўалды сызың'); } renderStage(); break;
    case 'delw': S.add.splice(+v, 1); update(); break;
    case 'flipw': S.add[+v].flip = S.add[+v].flip ? '' : '1'; update(); break;
    case 'straw': { const q = S.add[+v], len = Math.hypot(q.x1 - q.x0, q.y1 - q.y0); if (Math.abs(q.x1 - q.x0) >= Math.abs(q.y1 - q.y0)) { q.x1 = q.x0 + Math.sign(q.x1 - q.x0 || 1) * len; q.y1 = q.y0; } else { q.y1 = q.y0 + Math.sign(q.y1 - q.y0) * len; q.x1 = q.x0; } update(); break; }
    case 'backw': {
      const q = S.add[+v], W = O.walls.find(k => k.id === q.id), id = addWall(q.x0 - W.nrm[0] * ADD_T, q.y0 - W.nrm[1] * ADD_T, q.x1 - W.nrm[0] * ADD_T, q.y1 - W.nrm[1] * ADD_T, { h: q.h, flip: q.flip ? '' : '1', name: (q.name || 'Қосылған дийўал') + ' (арқасы)' });
      S.walls[id] = { op: (S.walls[q.id].op || []).map(o => ({ ...o, x: +Math.max(0, W.len - o.x - o.w).toFixed(3) })), z: [{ w: 0, m: '' }] };   // есик ҳәм айналар арқа тәрепинде де сол орында
      ui.sel = id; update(); toast('Арқа тәрепи қосылды'); break;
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
