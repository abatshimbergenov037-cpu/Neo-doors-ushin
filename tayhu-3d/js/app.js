import { Showroom, loadImg, floor3d, PORTAL, dropImg } from './showroom.js';
import { Pano, FLOORS, PROF as PR } from './pano.js';
import { Own, onPhoto } from './own.js';
import * as Cut from './cut.js';
import { NAGIS, wasteM, compose, source, worn, wear, readM, fmtM, tidy } from './nagis.js';
import * as Lay from './lay.js';
import { model, ready, files, fine } from './items.js';
import { kassa, inStock } from './kassa.js';
import { shelf } from './sync.js';
import { smeta, projects, blank, rates, money, keep } from './work.js';
import { plan, mapUI, abc, seat, dims, gap, host, lathWall } from './map.js';
import * as Ost from './ost.js';
import { ostUI } from './ostui.js';
import * as Panno from './panno.js';
import { mineUI, saved } from './mine.js';
import { LEN } from './glsl.js';
import { layRoom } from './calc.js';
import { PANELS, SLATS, FAM, DESIGNS } from './panels.js';
import * as Ceil from './ceil.js';

const $ = id => document.getElementById(id);
const MINE = await saved(); PANELS.unshift(...MINE);   // klienttiń óz panelleri dizimniń basında
const cat = new Map([...PANELS, ...SLATS].map(p => [p.id, p]));
// «ost-…» — qaldıqtan jıynalǵan panno: ataması boyınsha tabıladı
{ const g = cat.get; cat.get = id => { let p = g.call(cat, id); if (!p && String(id).startsWith('ost-') && (p = Ost.base(id))) cat.set(id, p); return p; }; }

const SCENES = [
  { id: 'divan', n: 'Мийманхана', type: 'zal' }, { id: 'tv', n: 'ТВ зона', type: 'zal' }, { id: 'yatoq', n: 'Уйқы бөлмеси', type: 'yatoq' },
  { id: 'as', n: 'Асхана', type: 'as' }, { id: 'ofis', n: 'Кабинет', type: 'ofis' }
];
const MIX = [
  { id: 'full', n: 'Толық дийўал', d: 'Бир панель' }, { id: 'portal', n: '3D портал', d: 'Көтериңки, LED пенен' },
  { id: 'slat', n: 'Панель + рейка', d: 'Еки жағы рейка' }, { id: 'duo', n: 'Еки панель', d: 'Ортасы акцент' }, { id: 'all', n: 'Барлық дийўал', d: '4 дийўал' },
  { id: 'panno', n: 'Көлемли панно', d: 'Қуты, толқын, айна' }, { id: 'cut', n: 'Бөлеклеп', d: 'Ҳәр бөлекке өз панели' }
];
const PROF = [['gold', 'Алтын', '#c9a45a'], ['silver', 'Күмис', '#d3d6da'], ['black', 'Қара', '#1c1c1e'], ['none', 'Жоқ', '']];
const FLOOR = [['lam-oak', 'Емен', '#cdb08a'], ['lam-walnut', 'Жаңғақ', '#7a5236'], ['lam-grey', 'Сур ламинат', '#a9a49c'], ['tile-white', 'Ақ мрамор', '#eeedea'], ['tile-grey', 'Бетон', '#8f8d89']];

// 360° fotodaǵı pollar; tórtinshisi — 3D kórinistegi eń jaqın pol
const PFL = [['foto', 'Фотодағыдай', ''], ['oak', 'Емен', '#b88f60', 'lam-oak'], ['walnut', 'Жаңғақ', '#7d5337', 'lam-walnut'], ['wenge', 'Венге', '#432f23', 'lam-walnut'], ['grey', 'Сур ағаш', '#a5a099', 'lam-grey'], ['white', 'Ақ ағаш', '#cbc2b3', 'lam-grey'], ['parket', 'Паркет', '#9c7447', 'lam-oak'], ['marble', 'Ақ плитка', '#cfcbc4', 'tile-white'], ['graphite', 'Қара плитка', '#4c4844', 'tile-grey'], ['beton', 'Бетон', '#a3a09b', 'tile-grey']];

const S = { p: 'b-340', b: '', n: '', nb: '', m: '', mb: '', s: 'sl-walnut', scene: 'divan', mix: 'portal', prof: 'gold', floor: 'lam-oak', pol: 'foto', ce: '', cd: 0, cut: '', pn: '', pa: 0, lay: '', led: 1, night: 0, w: 4.88, d: 5.4, h: 3, view: 'foto' };
const HAVE = 9, pcs = q => String(+(+q).toFixed(3)).replace('.', ',');   // HAVE — «Складта бар» сүзгиши
let fam = -1, target = 'p', R = null, O = null;   // R — 3D dvigatel, O — 360° foto
let sel = [0, 0];   // tańlanǵan diywal hám bólek
let pick = null;    // tańlanǵan mebel ['i', n] yamasa esik-ayna ['o', n]
let W = null, client = blank();   // W — klienttiń óz fotosı
const foto = () => S.view === 'foto' && !!O, own = () => S.view === 'own';

// silteme: #p=b-342&mix=portal…
// mark — ózimiz oqıǵan yamasa jazǵan aqırǵı mánzil. Mánzil onnan basqasha bolsa, sırttan silteme kelgen (hashchange ele islenbegen):
// onı óz jaǵdayımız benen basıp ketpeymiz — hashchange ózi oqıydı.
let mark = '';
const putHash = () => { if (location.hash !== mark) return; history.replaceState(null, '', '#' + new URLSearchParams(S)); mark = location.hash; };
function readHash() {
  mark = location.hash;
  const q = new URLSearchParams(location.hash.slice(1));
  const ok = { p: v => cat.get(v)?.code, b: v => cat.get(v)?.code, s: v => cat.get(v)?.type === 'slat', n: v => NAGIS.some(x => x.id === v), nb: v => NAGIS.some(x => x.id === v), scene: v => SCENES.some(x => x.id === v), mix: v => MIX.some(x => x.id === v), prof: v => PROF.some(x => x[0] === v), floor: v => FLOOR.some(x => x[0] === v), pol: v => v === 'foto' || v in FLOORS, ce: v => !v || Ceil.is(v) || cat.get(v)?.code && !cat.get(v).ost || cat.get(v)?.type === 'slat' };
  for (const [k, v] of q) {
    if (k === 'm' || k === 'mb') { S[k] = fmtM(readM(v)); continue; }
    if (ok[k] && ok[k](v)) S[k] = v;
    else if (k === 'cut') S.cut = Cut.format(Cut.parse(v, cat));
    else if (k === 'pn') S.pn = v ? Panno.format(Panno.parse(v)) : '';
    else if (k === 'lay') { const L = Lay.parse(v); S.lay = L ? Lay.format(L) : ''; }
    else if (k === 'view') S.view = v === '3d' ? '3d' : 'foto';
    else if (k === 'led' || k === 'night' || k === 'pa' || k === 'cd') S[k] = v === '1' ? 1 : 0;
    else if ('wdh'.includes(k) && k.length === 1) S[k] = lim(k, +v);
  }
  if (Ceil.is(S.ce)) S.ce = Ceil.format(Ceil.parse(S.ce));
  // eski silteme: tek 3D polı jazılǵan
  if (!q.has('pol') && q.has('floor')) S.pol = { 'lam-walnut': 'walnut', 'lam-grey': 'grey', 'tile-white': 'marble', 'tile-grey': 'beton' }[S.floor] || 'foto';
}
// jazıp qoyılatuǵın ólshem: is júzinde shegarasız (10 sm … 100 m; onnan úlkeni telefonda qatıp qaladı); SLD — súyrelgishtiń aralıǵı.
// ROOMY — ádettegi bólmeden úlken san: santimetr menen jazılǵan bolıwı múmkin, sonı eskertemiz
const LIM = { w: [0.1, 100], d: [0.1, 100], h: [0.1, 100] }, ROOMY = { w: 30, d: 30, h: 10 }, SLD = { w: [1, 12], d: [1, 12], h: [1.8, 5] };
// kishkene bólmege fotodaǵı mebel sıymaydı: bos bólme alınıp, sıyatuǵın mebel ǵana qoyıladı
const tiny = () => S.w < 2.4 || S.d < 2.8 || S.h < 2.4, laid = () => S.lay || tiny();
const lim = (k, v) => Math.min(LIM[k][1], Math.max(LIM[k][0], Number.isFinite(v) && v ? v : { w: 4.88, d: 5.4, h: 3 }[k]));
// mebel, esik hám aynalar: ózgertilgeni S.lay da, bolmasa fotodaǵı tayar jaylasıw
const portal = () => { const pn = S.mix === 'panno'; Lay.DEEP.d = pn ? Panno.parse(S.pn).d / 100 + .025 : .125; Lay.DEEP.all = pall(); return pn ? pall() ? 0 : S.w : S.mix === 'portal' ? Math.min(2.44, S.w - .64) : 0; };
const layout = () => { const L = Lay.parse(S.lay); return L ? Lay.fit(L, S.w, S.d, S.h, portal()) : Lay.defaults(S.scene, S.w, S.d, S.h, portal()); };
const setLay = L => { S.lay = Lay.format(L); };
// fotodaǵı pol: óz jaylasıwında bos bólmege sol saxnanıń polı salınadı
const POL = { divan: 'parket', yatoq: 'oak', tv: 'marble', as: 'parket', ofis: 'beton' };
// házirgi dizayndı bóleklerge aylandırıw
function seed(mix) {
  const mid = Math.min(2.44, S.w - .64), side = (S.w - mid) / 2, b = second().id, p = S.p, e = { h: 0, z: [] }, one = { h: 0, z: [{ m: p, t: S.m, w: 1 }] };
  const m3 = (s, t = '') => ({ h: 0, z: [{ m: s, t, w: side }, { m: p, t: S.m, w: mid }, { m: s, t, w: side }] });
  return Cut.format(mix === 'all' ? [one, one, one, one] : [mix === 'full' ? one : mix === 'duo' || mix === 'portal' || mix === 'panno' ? m3(b, S.mb) : m3(S.s), e, e, e]);
}
const walls = () => { const f = Cut.fit(Cut.parse(S.cut, cat), S.w, S.d, S.h); return own() ? [f[0], ...f.slice(1).map(w => ({ ...w, z: [] }))] : f; };
// naǵısı salınǵan panel: n — tiykarǵısı, nb — ekinshisi; m, mb — jılısıwı hám burılıwı; bóleklepte barlıq panelge n
const two2 = () => S.mix === 'duo' || S.mix === 'portal', sheets = w => Math.min(8, Math.max(2, Math.ceil(w / 1.22 - .0041)));
// jılıstırılǵan naǵıs pútin zonaǵa salınadı: neshe list eninde
const spanZ = q => q.t ? Math.max(1, Math.ceil((q.x1 - q.x0) / 1.22 - .0041)) : 1, spanP = () => S.mix === 'full' ? sheets(S.w) : S.mix === 'all' ? sheets(Math.max(S.w, S.d)) : 2, spanB = () => sheets(S.mix === 'portal' ? S.w : (S.w - 2.44) / 2);
const suit = k => k === 'b' ? [second(), S.nb, S.prof, S.mb, spanB()] : [cat.get(S.p), S.n, S.prof, S.m, spanP()];
const P1 = () => worn(...suit('p')), P2 = () => worn(...suit('b')), zs = q => [cat.get(q.m), S.n, S.prof, q.t, spanZ(q)], PZ = q => Ost.read(q.m) ? ostNow(q) : worn(...zs(q));
const suits = () => S.mix === 'panno' ? [] : S.mix === 'cut' ? walls().flatMap(w => w.z.map(zs)) : [suit('p'), ...(two2() ? [suit('b')] : [])];
const undressed = () => S.mix === 'panno' && !flat3() && pnKeys().some(k => !pns.has(k)) || ostAll().some(o => !osts.has(o.key)) || suits().some(a => a[0]?.code && (a[1] || a[3]) && worn(...a) === a[0]);
const dress = async () => { const L = suits(); if (S.mix === 'panno' && !flat3()) await dressPn(); await dressOst(); if (ostAll().length) paintSkins(); await Promise.all(L.map(([p, n, f, m, k]) => wear(p, n, f, cat, m, k))); tidy(cat, [...L.map(a => worn(...a)?.id), ...(R?.worn || [])], p => { dropImg(p.img); R?.forget(p); }); };
const cutData = () => S.mix === 'panno' ? Cut.pack(pnPlan().map((z, k) => ({ h: S.h, z: z.map(q => ({ m: q.g ? pnKey(k, q) : S.p, x0: q.x0, x1: q.x1 })) })), cat) : S.mix === 'cut' ? Cut.pack(walls().map(w => ({ ...w, z: w.z.map(q => ({ ...q, m: PZ(q)?.id || '' })) })), cat) : null;
// ataması kórinetuǵın tiykarǵı panel
const main = () => { if (S.mix !== 'cut') return cat.get(S.p); let r = null, v = 0; for (const w of walls()) for (const q of w.z) if (cat.get(q.m)?.code && (q.x1 - q.x0) * w.h > v + .01) { v = (q.x1 - q.x0) * w.h; r = cat.get(q.m); } return r || cat.get(S.p); };
const second = () => cat.get(S.b) || cat.get(cat.get(S.p).pair) || PANELS[0];

/* ---------- kólemli panno ---------- */
const flat3 = () => S.view === '3d', pns = new Map(), smix = () => S.mix === 'panno' ? 'cut' : S.mix;
const pnMat = () => { const o = Panno.parse(S.pn), b = second().id, ok = v => cat.get(v)?.code ? v : b; return { mid: S.p, box: b, col: o.kind && !cat.get(o.c)?.code ? S.p : ok(o.c), niche: ok(o.i) }; };
// panno qaysı diywallarda: pa=1 — tórt diywalda (óz fotosında tek bir diywal bar)
const pall = () => S.mix === 'panno' && !!S.pa && !own(), PNMIN = 1.5, PNEDGE = .06;
/* [diywal][{x0, x1, g}] — g bar jerde panno, joq jerde (esik-ayna tusı hám PNMIN nen tar aralıq) tegis panel.
   Bir diywallı rejimde burınǵıday: 1-diywal tolıq panno, esik-aynası astında qaladı */
let pnp = null;
function pnPlan() {
  const o = Panno.parse(S.pn), all = pall(), key = JSON.stringify([S.pn, all, S.w, S.d, S.h, all && [S.lay, S.scene]]); if (pnp?.key === key) return pnp.v;
  const one = (x0, x1) => ({ x0, x1, g: Panno.shape(o, x1 - x0) }), L = all ? layout() : null;
  const v = all ? [0, 1, 2, 3].map(k => {
    const len = k % 2 ? S.d : S.w, flat = [];
    for (const [a, b] of L.open.filter(q => q.k === k).map(q => [Math.max(0, q.x - PNEDGE), Math.min(len, q.x + q.w + PNEDGE)]).sort((a, b) => a[0] - b[0])) { const l = flat[flat.length - 1]; if (l && a < l[1] + PNMIN) l[1] = Math.max(l[1], b); else flat.push([a < PNMIN ? 0 : a, b]); }
    if (flat.length && flat[flat.length - 1][1] > len - PNMIN) flat[flat.length - 1][1] = len;
    let z = [], x = 0; for (const [a, b] of flat) { if (a > x + .001) z.push({ x0: x, x1: a, g: 1 }); z.push({ x0: a, x1: b }); x = b; } if (len > x + .001) z.push({ x0: x, x1: len, g: 1 });
    // shader bir diywalda 6 bólekke shekem kóteredi: artıǵında eń tar panno tegis panelge aylanadı
    while (z.length > Cut.MAXZ) { z.filter(q => q.g).sort((a, b) => a.x1 - a.x0 - b.x1 + b.x0)[0].g = 0; z = z.reduce((r, q) => { const l = r[r.length - 1]; if (l && !l.g && !q.g) l.x1 = q.x1; else r.push(q); return r; }, []); }
    return z.map(q => q.g ? one(q.x0, q.x1) : { x0: q.x0, x1: q.x1 });
  }) : [[one(0, S.w)], [], [], []];
  pnp = { key, v }; return v;
}
// 360° fotonıń kamerası; óz fotosında belgisiz, 4 m dep alınadı
const eye = () => own() ? [4, 1.5] : [3.55 * Math.min(1, S.d / 5.4), 1.4];
// k-diywal ushın: [kameradan diywalǵa shekem, kamera diywal boylap qay jerde, kóz biyikligi]
const eyeOf = k => { const [C, E] = eye(); return k === 1 ? [S.w / 2, C, E] : k === 3 ? [S.w / 2, S.d - C, E] : [k ? S.d - C : C, S.w / 2, E]; };
const pnKey = (k, q) => 'pn~' + JSON.stringify([S.pn, pnMat(), S.prof, S.led, k, q.x0, q.x1, S.h, eyeOf(k), LEN.panel, S.pn[0] === 'm' && [S.s, own() ? '' : S.scene, S.night]]);
const pnList = () => pnPlan().flatMap((z, k) => z.filter(q => q.g).map(q => [k, q, pnKey(k, q)])), pnKeys = () => pnList().map(a => a[2]);
async function dressPn() {
  const todo = pnList().filter(a => !pns.has(a[2])); if (!todo.length) return;
  const m = pnMat(), H = S.h, prof = S.prof, led = !!S.led, night = !!S.night, ids = Object.entries(m), rl = cat.get(S.s).c, whole = (k, q) => !k && !q.x0 && Math.abs(q.x1 - S.w) < .001;
  const refl = !own() && todo.some(([k, q]) => q.g.kind === 'm' && whole(k, q)) ? await Promise.all(['l', 'r'].map(s => loadImg(`refl/${S.scene}-${S.night ? 'n' : 'd'}-${s}.webp`))).catch(() => null) : null, im = await Promise.all(ids.map(([, id]) => source(cat.get(id), '')));
  for (const [k, q, key] of todo) {
    const g = q.g, [C, at, E] = eyeOf(k); if (todo.length > 1) await new Promise(ok => setTimeout(ok, 0));   // bir neshe diywal: arasında ekran toqtap qalmasın
    const { c, span } = Panno.paint(g, H, Object.fromEntries(ids.map(([n], i) => [n, im[i]])), { prof, led, C, E, cx: at - q.x0, rail: rl, refl: whole(k, q) ? refl : null, night, sl: LEN.panel, k: Math.min(500, 5000 / g.W) }), b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .93)); if (!b) throw new Error('blob');
    const p = { id: key, ost: true, type: 'panel', code: 'Панно', w: 1.22, l: 3, r: .6, m: 0, cc: 0, span, img: URL.createObjectURL(b) }; pns.set(key, p); cat.set(key, p);
  }
  const keep = new Set([...pnKeys(), ...todo.map(a => a[2])]);
  for (const [k, v] of pns) { if (pns.size <= keep.size + 3) break; if (keep.has(k)) continue; pns.delete(k); cat.delete(k); dropImg(v.img); URL.revokeObjectURL(v.img); }
}
function pnUI() {
  const on = S.mix === 'panno'; $('pnBox').hidden = !on; if (!on) return; const o = Panno.parse(S.pn), set = (k, v) => { const q = Panno.parse(S.pn); q[k] = v; S.pn = Panno.format(Panno.parse(Panno.format(q))); ui(); build(); };
  const F = Panno.fields(o), kd = o.kind || 'q';
  $('pnall').hidden = $('pnallh').hidden = own(); $('pnall').replaceChildren(...[[0, 'Бир дийўал', 'Тек алдыңғы дийўал'], [1, 'Барлық дийўал', '4 дийўалдың ҳәммеси']].map(([v, n, d]) => { const t = el('button', { type: 'button', onclick: () => { if (!S.pa === !v) return; S.pa = v; ui(); build(); } }, el('b', {}, n), el('small', {}, d)); t.setAttribute('aria-pressed', !S.pa === !v); return t; }));
  $('pnkind').replaceChildren(...[['q', 'LED, белбеў', Panno.START], ['w', 'Ийилген панель, LED', Panno.WAVE], ['m', 'Қыя рейка, айна', Panno.MIRROR], ['c', 'Шығыңқы бағана, LED', Panno.COLS], ['s', 'Текше-текше, LED', Panno.STEPS], ['t', 'Ортасы алға шыққан', Panno.CENTER], ['r', 'Жиңишкерген рейка, LED', Panno.RHYTHM], ['z', 'Қыя панель, 3D көринис', Panno.ZIGZAG]].map(([k, d, v]) => { const t = el('button', { type: 'button', onclick: () => { if (k === kd) return; Object.assign(S, v); target = 'p'; ui(); build(); } }, el('img', { src: `pn/${k}.webp`, alt: '', loading: 'lazy', width: 320, height: 197 }), el('b', {}, Panno.NAMES[k][0]), el('small', {}, d)); t.setAttribute('aria-pressed', k === kd); return t; }));
  if ($('pnf').dataset.kind !== kd) $('pnf').replaceChildren(...F.map(([k, n, a, b]) => { const i = el('input', { id: 'pn' + k, inputMode: 'decimal' }), r = el('input', { type: 'range', id: 'pr' + k, min: a, max: b, step: 1 }); r.setAttribute('aria-label', n); r.oninput = () => { i.value = r.value; }; r.onchange = () => set(k, +r.value); i.onchange = () => { let v = parseFloat(i.value.replace(',', '.')); if (!Number.isFinite(v)) v = Panno.parse(S.pn)[k]; if (v < a || v > b) toast(k === 'n' ? `${n}: ${a} ден ${b} ге шекем.` : `${n}: ${a} см ден ${b} см ге шекем.`); set(k, v); }; const [m_, p_] = pm(r); return el('div', { className: 'dim st' }, el('label', { htmlFor: 'pn' + k }, n), m_, r, p_, i); }));
  $('pnf').dataset.kind = kd; for (const [k] of F) { if (document.activeElement !== $('pn' + k)) $('pn' + k).value = o[k]; $('pr' + k).value = o[k]; }
  const all = pall(), zs = pnPlan().flat().filter(q => q.g), g = (pnPlan()[0].filter(q => q.g).sort((a, b) => b.x1 - b.x0 - a.x1 + a.x0)[0] || zs[0])?.g || Panno.shape(o, S.w), door = !own() && !all && layout().open.some(q => q.k === 0); $('pnled').setAttribute('aria-pressed', !!S.led);
  const dr = all ? ' Жазылған сан ең кең панно ушын: ҳәр дийўалдағы панно өз енине қарай жыйналады. Есик-терезе тусына ҳәм 1,5 метрден тар жерге тегис панель қойылады.' : door ? ' 1-дийўалдағы есик-терезе панноның астында қалады.' : '', cm = v => Math.round(v * 100);
  $('pnled').hidden = o.kind === 'm' || o.kind === 'z';
  if (o.kind === 'm') { $('pnhint').textContent = `Ортасына ${String(+g.m.toFixed(2)).replace('.', ',')} м қалады: ${g.n} тик рейка, ҳәр бири ${(g.strip * 100).toFixed(1).replace('.', ',')} см, панельден кесиледи. Айна: ${all ? 2 * zs.length : 2} дана, ${(g.mw * 100).toFixed(1).replace('.', ',').replace(',0', '')} × ${cm(S.h)} см, сметаға кирмейди.` + (g.n !== o.n ? ' Рейка саны дийўалға сайланды.' : '') + (g.rw < o.rw / 100 - .001 ? ` Дийўал тар: қаптал бөлеклери ${cm(g.rw)}, ${cm(g.sn)}, ${cm(g.mw)} ҳәм ${cm(g.ww)} см ге қысылды.` : '') + dr; return; }
  if (g.gen) {
    const m2 = v => String(+v.toFixed(2)).replace('.', ','), c1 = v => (v * 100).toFixed(1).replace('.', ',').replace(',0', ''), led = S.led || o.kind === 'z' ? '' : ' LED жарықты қосыў ушын «LED жарық»ты басың.';
    $('pnhint').textContent = (o.kind === 'c' ? `${g.n} бағана, ҳәр бири ${cm(g.cw)} см. Арасына ${m2(g.bay)} м панель қалады${g.nw > .001 ? `, еки шетинде ${cm(g.nw)} см ойық` : ''}.` + (g.n !== o.n ? ' Бағана саны дийўалға сайланды.' : '') + (g.cw < o.cw / 100 - .001 ? ' Дийўал тар: бағана ҳәм ойық қысылды.' : '')
      : o.kind === 's' ? `Ҳәр жағында ${g.n} текше, ҳәр бири ${cm(g.sw)} см. Ең шетки текше ${cm(g.step * g.n)} см алға шығады. Ортасына ${m2(g.m)} м қалады.` + (g.sw < o.sw / 100 - .001 ? ' Дийўал тар: текшелер қысылды.' : '')
      : o.kind === 'r' ? `Ҳәр жағында ${g.n} рейка: шетте ${c1(g.fw)} см, ортаға қарай ${c1(g.last)} см ге шекем жиңишкереди. Ортасына ${m2(g.m)} м қалады.` + (g.fw < o.fw / 100 - .001 ? ' Дийўал тар: рейкалар қысылды.' : '')
      : o.kind === 'z' ? `${g.n} қыр, ҳәр бири ${c1(g.tw)} см. Кең жағына ${c1(g.wide)} см, тар жағына ${c1(g.thin)} см панель кетеди. Шептен ҳәм оңнан қарағанда ҳәр түрли панель көринеди.` + (g.depth < o.d / 100 - .001 ? ` Қыр тар: ${c1(g.depth)} см алға шығады.` : '')
      : `Орта қуты ${m2(g.bw)} м, ${g.n} листтен. Еки жағына ${m2(g.a)} м ден қалады.` + (g.bw < o.bw / 100 - .001 ? ' Дийўал тар: орта қуты қысылды.' : '')) + led + dr; return;
  }
  if (o.kind) { const u = Math.max(...g.runs.filter(q => q.wave).map(q => q.u)); $('pnhint').textContent = `Ҳәр толқынның ени ${cm(g.sw)} см, ийилгени менен ${(u * 100).toFixed(1).replace('.', ',')} см панель кетеди${u <= .61 ? `, бир листтен ${Math.floor(1.22 / u + 1e-6)} дана шығады` : ''}. Сызықты алып таслаў ушын 0 жазың.` + (g.n !== o.n ? ` Дийўалға сай ${g.n} толқын қойылды.` : '') + (g.bw < o.bw / 100 - .001 ? ` Дийўал тар: ағаш панель ${cm(g.bw)} см ге қысылды.` : '') + dr; return; }
  $('pnhint').textContent = `Ортасына ${String(+g.m.toFixed(2)).replace(".", ",")} м қалады. Белбеўди алып таслаў ушын 0 жазың.` + (g.bw < o.bw / 100 - .001 ? ` Дийўал тар: қаптал бөлеклери ${Math.round(g.bw * 100)}, ${Math.round(g.nw * 100)} ҳәм ${Math.round(g.cw * 100)} см ге қысылды.` : '') + dr;
}
$('pnled').onclick = () => { S.led = +!S.led; ui(); build(); };
$('pndef').onclick = () => { S.pn = Panno.format({ ...Panno.parse(Panno.start(Panno.parse(S.pn))), c: Panno.parse(S.pn).c, i: Panno.parse(S.pn).i }); ui(); build(); };

function room() {
  const p = P1().id, b = P2().id, W = S.w, mid = Math.min(2.44, W - .64), side = (W - mid) / 2;
  const front = S.mix === 'slat' ? [{ mat: S.s, w: side }, { mat: p, w: mid }, { mat: S.s }]
    : S.mix === 'duo' ? [{ mat: b, w: side }, { mat: p, w: mid }, { mat: b }]
    : S.mix === 'portal' ? [{ mat: b }] : [{ mat: S.mix === 'panno' ? '' : p }];
  const pz = S.mix === 'panno' ? pnPlan().map(z => z.length ? z.map((q, i) => ({ mat: q.g ? '' : S.p, ...(i < z.length - 1 ? { w: q.x1 - q.x0 } : {}) })) : [{ mat: '' }]) : null;
  const all = S.mix === 'all', cw = S.mix === 'cut' ? walls().map(w => ({ h: w.h, zones: w.z.length ? w.z.map((q, i) => ({ mat: PZ(q)?.id || '', ...(i < w.z.length - 1 ? { w: q.x1 - q.x0 } : {}) })) : [{ mat: '' }] })) : null, wall = (k, o = []) => ({ ...(cw ? cw[k] : { zones: pz ? pz[k] : [{ mat: all ? p : '' }] }), open: o });
  const sc = SCENES.find(x => x.id === S.scene), D = S.d;
  const L = layout(), holes = k => L.open.filter(o => o.k === k).map(o => ({ t: o.t, x: o.x, y: o.y, w: o.w, h: o.h, c: o.c }));
  const furn = L.items.map(i => ({ ...i, z: i.y - D / 2 }));
  return {
    id: 'r', type: sc.type, L: S.w, W: S.d, H: S.h, floor: pol3(), ceil: !own() && S.ce ? [S.ce, S.cd] : null, paint: '#efede8', shape: 'rect', furn: { t: sc.type, a: furn },
    walls: [{ ...(cw ? cw[0] : { zones: pz ? pz[0] : front }), open: S.mix === 'panno' && !pall() ? [] : holes(0) }, wall(1, holes(1)), wall(2, holes(2)), wall(3, holes(3))]
  };
}

let job = 0, ht = 0, bt = 0;
const link = () => { clearTimeout(ht); ht = setTimeout(putHash, 250); };
let working = false;
const wait = on => { clearTimeout(bt); working = on; if (on) bt = setTimeout(() => { $('busy').hidden = false; }, 120); else $('busy').hidden = true; };
const pol = () => laid() && S.pol === 'foto' ? POL[S.scene] : S.pol;
// potolok: '' — aq boyaw, panel yamasa reyka (S.ce), S.cd = 1 — listler bólmeniń eni boylap
const ceil = () => !own() && S.ce && !Ceil.is(S.ce) && cat.get(S.ce) || null;
// natyajnoy potolok: jazılıwı hám sızılması (tuwrı múyeshler, metrler)
const stretch = () => !own() && Ceil.is(S.ce) ? Ceil.parse(S.ce) : null, stretchNow = () => { const o = stretch(); return o && Ceil.shapes(o, S.w, S.d, S.cd); };
// 3D kórinistegi pol: fotodaǵı materiallardıń ózi
const pol3 = () => S.pol === 'foto' ? POL[S.scene] : S.pol;
async function buildFoto() {
  const my = ++job, geo = { portal: 'portal', slat: 'slat' }[S.mix] || 'flat';
  wait(true);
  if (undressed()) { try { await dress(); } catch (e) { console.warn(e); } if (my !== job) return; }
  const q = { id: `${S.scene}-${geo}-${S.night ? 'n' : 'd'}`, p: P1(), b: P2(), mix: smix(), mid: portal(), prof: S.prof, slat: S.s, floor: pol(), ceil: ceil() && { id: S.ce, img: ceil().img, slat: ceil().type === 'slat', dir: S.cd }, stretch: stretchNow(), cut: cutData(), size: { w: S.w, d: S.d, h: S.h }, lay: laid() ? layout() : null };
  if (q.lay && S.mix === 'panno' && !pall()) q.lay.open = q.lay.open.filter(o => o.k);
  try { await O.show(q); if (O.items) { O.items.sel = pick; O.items.mark(); O.draw(); } }
  catch (e) { console.warn(e); if (my === job) { wait(false); toast('Сүўрет жүкленбеди. Интернетти тексериң.'); } return; }
  if (my !== job) return;
  if (q.day) { commit(); S.night = 0; ui(); settle(); toast('Бул бөлмениң түнги фотосы еле таяр емес, күндизгиси көрсетилди.'); }
  wait(false);
  link();
}
// fotonıń ústinde jazılǵan ólshem: metr, santimetr (420) yamasa millimetr (4200)
// jazılǵan ólshem: metr, al sıymaytuǵın úlken san — santimetr (320) yamasa millimetr (3200)
function typed(k, i) {
  let v = parseFloat(i.value.replace(',', '.')); if (v > 900) v /= 1000; else if (v > LIM[k][1]) v /= 100;
  const [a, b] = LIM[k], n = v > 0 ? +lim(k, v).toFixed(2) : S[k]; if (!(v > 0)) toast('Метр менен жазың. Мысалы: 4,2'); else if (v < a || v > b) toast(`${{ w: 'Ени', d: 'Узынлығы', h: 'Бийиклиги' }[k]} ${m1(a)} метрден ${m1(b)} метрге шекем болады.`); else if (v > ROOMY[k]) toast(`${m1(n)} метр қойылды. ${m1(n)} см болса, ${m1(+(n / 100).toFixed(2))} деп жазың.`);
  S[k] = n; i.value = m1(n);
}
function wallSize(k, i) { typed(k, i); ui(); build(); }
async function buildOwn() {
  const my = ++job; $('busy').hidden = true;
  try { if (!W) { W = new Own($('own'), null, wallSize); ui(); } } catch (e) { console.warn(e); toast('Бул браузерде фотоға панель қойыў ислемейди.'); S.view = 'foto'; ui(); return build(); }
  if (undressed()) { try { await dress(); } catch (e) { console.warn(e); } if (my !== job) return; }
  const hex = c => [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2);
  return W.show({ p: P1().img, b: P2().img, mix: smix(), cut: cutData(), prof: PR[S.prof], line: S.prof === 'none' ? .5 : 1, slat: hex(cat.get(S.s).c), w: S.w, h: S.h }).then(() => W.fit()).catch(e => { console.warn(e); toast('Панель сүўрети жүкленбеди. Интернетти тексериң.'); });
}
function start3d() {
  if (R) return true;
  try { R = new Showroom($('view'), { onFurn: a => { const L = layout(); L.items = a.map(i => { const o = { ...L.items.find(q => q.k === i.k), ...i, y: i.z + S.d / 2 }; delete o.z; return Lay.clampItem(o, S.w, S.d, S.h, portal()); }); setLay(L); ui(); link(); }, onFurnSel: i => { if (S.view === '3d' && !(i < 0 && pick?.[0] !== 'i')) { pick = i < 0 ? null : ['i', i]; ui(); } } }); return true; } catch (e) { $('nogl').hidden = false; $('busy').hidden = true; return false; }
}
// 3D bólmeni jıynaw; off — endi kerek emes pe. Bólme ózgermegen bolsa qayta jıynalmaydı
async function make3d(off) {
  if (undressed()) { await dress().catch(e => console.warn(e)); if (off()) return null; }
  const need = [P1()];
  if (S.mix === 'duo' || S.mix === 'portal') need.push(P2());
  if (S.mix === 'panno') need.push(...Object.values(pnMat()).map(id => cat.get(id)));
  if (S.mix === 'cut') need.push(...walls().flatMap(w => w.z.map(q => PZ(q))).filter(q => q?.code));
  if (ceil()?.code) need.push(ceil());
  const kinds = [...new Set(layout().items.map(i => i.k))], mods = Promise.all(kinds.map(k => model(k).catch(e => console.warn(e))));
  // panel hám pol kerek; mebeldi kóp kútpeydi: keshikkeni kelgen waqıtta qoyıladı
  await Promise.all([...need.map(p => loadImg(p.img)), loadImg(floor3d(pol3())).catch(e => console.warn(e)), Promise.race([mods, new Promise(ok => setTimeout(ok, 250))])]);
  if (off()) return null;
  const r = room(), fsel = pick?.[0] === 'i' ? pick[1] : -1, late = kinds.filter(k => !ready(k)), key = JSON.stringify([r, S.p, S.b, S.s, S.mix, S.prof, S.led, S.night, S.cut, S.mix === 'panno' && [S.pn, pnMat(), pnPlan().map(z => z.map(q => [q.x0, q.x1, !!q.g]))], S.n, S.nb, S.m, S.mb, LEN, fsel, late]);
  R.resize();
  if (key !== R.key || late.length || R.hold) {
    const lay = layRoom(r, 0, cat, { edgeTop: false, edgeBottom: false, len: { ...LEN } });
    if (S.prof === 'none') lay.walls.forEach(w => { w.prof = []; });
    R.late = new Set(late); R.key = null; R.night = !!S.night; R.fsel = fsel; R.roomId = 'r';
    R.update(r, lay, { prof: S.prof, led: !!S.led, ceil: ceil() && { p: ceil(), dir: S.cd }, stretch: stretchNow(), portal: S.mix === 'portal' ? P1() : null, panno: S.mix === 'panno' ? { walls: pnPlan().map(z => z.filter(q => q.g)), mat: Object.fromEntries(Object.entries(pnMat()).map(([k, id]) => [k, cat.get(id)])), rail: cat.get(S.s) } : null });
    if (!await R.settleIn() || off()) return null;
    R.key = key; R.worn = suits().map(a => worn(...a)?.id);
  } else await new Promise(ok => requestAnimationFrame(() => setTimeout(ok, 0)));
  return off() ? null : { kinds, mods };
}
async function build() {
  wait(false);
  // 3D birinshi kadrı shıqqansha foto kórinip turadı
  $('pano').hidden = !foto() && (own() || !!R?.shown); $('view').hidden = foto() || own(); $('view').style.visibility = R?.shown || !O ? '' : 'hidden'; $('own').hidden = !own();
  if (own()) return buildOwn();
  if (foto()) return buildFoto();
  const my = ++job, off = () => my !== job; $('busy').hidden = false;
  try {
    if (!R) { await new Promise(ok => setTimeout(ok, 30)); if (off() || !start3d()) return; }
    const d = await make3d(off); if (!d) return;
    $('pano').hidden = true; $('view').style.visibility = ''; R.shown = true; $('ceilLook').hidden = own(); lookLabel();
    if (R.late.size) { await d.mods; if (off()) return; await R.arrive(); if (off()) return; }
    $('busy').hidden = true; warm3d();
    if (!R.lite) fine(d.kinds).then(x => { if (x && S.view === '3d') R.draw(); });
  } catch (e) { console.warn(e); if (!off()) { $('busy').hidden = true; toast('Панель сүўрети жүкленбеди. Интернетти тексериң.'); } return; }
  putHash();
}

/* ---------- foto galereya: aldın ekrandaǵı ózińizdiń dizayn (házirgi kórinis), soń tayar fotolar photos/<nomer>.jpg — DESIGNS qatarı menen bir qıylı ---------- */
let shown = 0, mine = '';   // shown: -1 — házirgi kórinis, 0… — tayar foto
const nowShot = async () => { try { if (own()) return W?.photo ? W.shot() : ''; if (foto()) { if (!O?.ready) return ''; await O.full(); return O.shot(2400); } return R && R.shown && !R.photoing ? R.shot(2400) : ''; } catch (e) { console.warn(e); return ''; } };
const ring = () => [...(mine ? [-1] : []), ...DESIGNS.map((_, i) => i)];
// házirgi kórinisten keyin sol saxnanıń tayar fotosı keledi
const step = d => { const r = ring(); if (shown < 0 && d > 0) { const k = DESIGNS.findIndex(x => x.scene === S.scene && x.p === S.p), j = k < 0 ? DESIGNS.findIndex(x => x.scene === S.scene) : k; return photoAt(Math.max(0, j)); } photoAt(r[(r.indexOf(shown) + d + r.length) % r.length]); };
function photoAt(i) {
  shown = i;
  const x = i < 0 ? null : DESIGNS[i], n = x ? `${cat.get(x.p).code} · ${SCENES.find(s => s.id === x.scene).n}` : `${main()?.code || 'TAYHU'} · ${own() ? 'Өз бөлмем' : SCENES.find(s => s.id === S.scene).n}`;
  $('gpic').style.aspectRatio = x ? '' : 'auto';   // tayar fotolar 8:5, házirgi kórinis — ekrannıń ózindey
  $('gpic').src = x ? `photos/${i + 1}.jpg` : mine; $('gpic').alt = 'TAYHU ' + n;
  $('gname').textContent = n; $('gnum').textContent = x ? `${i + 1} / ${DESIGNS.length}` : 'Сизиң ҳәзирги көринисиңиз';
  $('g3d').hidden = !x && !foto();
  if (!$('gal').open) $('gal').showModal();
}
$('photos').onclick = async () => { const b = $('busy'), was = b.hidden; b.hidden = false; mine = await nowShot(); b.hidden = was; photoAt(mine ? -1 : 0); };
$('gprev').onclick = () => step(-1);
$('gnext').onclick = () => step(1);
$('gclose').onclick = () => $('gal').close();
$('gsave').onclick = () => { if (shown < 0) return save(mine); const a = el('a', { href: `photos/${shown + 1}.jpg`, download: `TAYHU-${cat.get(DESIGNS[shown].p).code}.jpg` }); document.body.append(a); a.click(); a.remove(); };
$('g3d').onclick = () => { $('gal').close(); if (shown < 0) $('m3d').click(); else $('ready').children[shown].click(); };
$('gal').onkeydown = e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };
{ let x0 = null; const g = $('gpic'); g.ontouchstart = e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }; g.ontouchend = e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 45) step(d < 0 ? 1 : -1); }; }

/* ---------- basqarıw ---------- */
let dz = null;
function designs() {
  if (!dz) $('ready').replaceChildren(...dz = DESIGNS.map((x, i) => el('button', { type: 'button', onclick: () => { Object.assign(S, { b: '', n: '', nb: '', m: '', mb: '', night: 0, led: 1, pa: 0, pol: 'foto', lay: '' }, x); pick = null; target = 'p'; ui(); build(); } }, el('img', { src: `designs/${i + 1}.jpg`, alt: '', loading: 'lazy' }), el('span', {}, cat.get(x.p).code + ' · ' + SCENES.find(s => s.id === x.scene).n))));
  DESIGNS.forEach((x, i) => dz[i].setAttribute('aria-pressed', Object.keys(x).every(k => S[k] === x[k]) && !!S.night === !!x.night && !!S.led && !S.pa && !S.lay && !S.n && !S.nb && !S.m && !S.mb));
}
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
// «−» hám «+»: súrgishti bir adımǵa jılıstıradı (telefonda sandı terip otırmaw ushın, teris sandı da)
const pm = r => [-1, 1].map(s => el('button', { type: 'button', className: 'pm', ariaLabel: s < 0 ? 'Азайтыў' : 'Көбейтиў', onclick: () => { const v = r.value; if (s < 0) r.stepDown(); else r.stepUp(); if (r.value !== v) { r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); } } }, s < 0 ? '−' : '+'));
// telefon: uzın bet 6 qısqa bólimge bólinedi (hár waqıtta birewi kórinedi), fotonıń astındaǵı qatar olardı ashadı; panel torı qısqaradı
const PHONE = matchMedia('(max-width:860px)'), TABS = [['design', 'Дизайн'], ['panel', 'Панель'], ['room', 'Бөлме'], ['floor', 'Пол'], ['ceil', 'Потолок'], ['bill', 'Смета']];
let tab = 'design', jumpK = '', wasCut = false, gridFew = true;
function jumpUI() {
  const J = $('jump'), side = J.closest('.side'), on = PHONE.matches, secs = [...side.querySelectorAll(':scope>section[data-tab]')], cut = !$('cutBox').hidden;
  if (cut && !wasCut) tab = 'panel'; wasCut = cut;   // bóleklew qosıldı: onıń sazlawları «Панель»de
  const have = TABS.filter(([k]) => secs.some(s => s.dataset.tab === k && !s.hidden)), k = have.map(t => t[0]).join();
  if (!have.some(t => t[0] === tab)) tab = have[0][0];
  if (k !== jumpK) { jumpK = k; J.replaceChildren(...have.map(([id, n]) => { const b = el('button', { type: 'button', onclick: () => setTab(id) }, n); b.dataset.t = id; return b; })); }
  for (const b of J.children) b.setAttribute('aria-current', b.dataset.t === tab);
  for (const s of secs) s.classList.toggle('on', s.dataset.tab === tab);
  side.classList.toggle('tabbed', on); side.dataset.tab = tab;
}
// bólimdi ashıw: aldın kórsetemiz, soń qayta sızamız (jasırın turǵanda ólshemleri nol edi)
function setTab(id) { if (tab === id) return; tab = id; jumpUI(); ui(); const y = $('kbar').offsetHeight; if (PHONE.matches && scrollY > y) scrollTo(0, y); }
function gridUI() {
  const g = $('grid'), m = $('gridMore'), n = g.querySelectorAll('button:not(.plus)').length, on = PHONE.matches && g.children.length > 12; m.hidden = !on; g.classList.toggle('few', on && gridFew);
  g.style.maxHeight = on && gridFew ? 3 * g.firstChild.offsetHeight + 16 + 'px' : ''; m.textContent = gridFew ? `Ҳәммесин көрсетиў (${n})` : 'Жыйнаў';
}
PHONE.addEventListener('change', () => { jumpUI(); ui(); });
$('gridMore').onclick = () => { gridFew = !gridFew; gridUI(); if (gridFew) $('grid').closest('section').scrollIntoView({ block: 'nearest' }); };
const seg = (box, list, key, view) => {
  box.replaceChildren(...list.map(x => {
    const id = x.id ?? x[0], b = el('button', { type: 'button', onclick: () => { if (id === 'cut' && !S.cut) { S.cut = seed(S.mix); sel = [0, 0]; } if (id === 'panno' && !S.pn) Object.assign(S, Panno.START); if (key === 'scene' && S.lay && id !== S.scene) { const L = layout(); S.scene = id; L.items = Lay.defaults(id, S.w, S.d, S.h, portal()).items; setLay(L); pick = null; } S[key] = id; if (key === 'pol' && x[3]) S.floor = x[3]; ui(); build(); } }, ...view(x));
    b.setAttribute('aria-pressed', S[key] === id);
    return b;
  }));
};
// «Потолокқа қараў»: 360° fotoda kamera joqarı burıladı, 3D-de múyeshten tómennen qaraydı
const lookUp = () => foto() ? (O.to ? O.to[1] : O.pitch) > .4 : S.view === '3d' && R?.lastView === 'ceil', lookLabel = () => { $('ceilLook').textContent = lookUp() ? 'Бөлмеге қайтыў' : 'Потолокқа қараў'; };
// potolok: fotodaǵıday, natyajnoy (jaqtı sızıq, trek, shetki jaqtı), panel (kishi súwretler qatarınan tańlanadı) yamasa reyka
let ceilK = '';
function ceilUI() {
  const c = ceil(), st = stretch(), kind = st ? 'n' : c ? c.type === 'slat' ? 'r' : 'p' : '', set = (id, more) => { S.ce = id; Object.assign(S, more); ui(); build(); }, cm2 = v => String(+v.toFixed(2)).replace('.', ',');
  const b = (t, on, f) => { const x = el('button', { type: 'button', onclick: f }, ...t); x.setAttribute('aria-pressed', !!on); return x; };
  $('ceil').replaceChildren(b(['Фотодағыдай'], !kind, () => set('')), b(['Натяжной'], kind === 'n', () => kind === 'n' || set(Ceil.DEF)), b(['Панель'], kind === 'p', () => kind === 'p' || set(cat.get(S.p)?.code && !cat.get(S.p).ost ? S.p : PANELS[0].id)), b(['Рейка'], kind === 'r', () => kind === 'r' || set(S.s)));
  $('ceilLook').hidden = !foto() && !(S.view === '3d' && R?.shown); lookLabel();
  $('ceilLook').onclick = () => { const up = !lookUp(); if (foto()) O.up(up); else if (S.view === '3d' && R?.shown) R.view(up ? 'ceil' : 'in', 0); else return; $('ceilLook').textContent = up ? 'Бөлмеге қайтыў' : 'Потолокқа қараў'; };
  $('ceilN').hidden = kind !== 'n'; $('ceilMore').hidden = !c; $('ceilDir').hidden = !c && !(st && (st.pat === 5 || st.pat === 9)); $('ceilHint').hidden = !kind;
  $('ceilDir').replaceChildren(b(['Узынына'], !S.cd, () => set(S.ce, { cd: 0 })), b(['Көлденеңине'], !!S.cd, () => set(S.ce, { cd: 1 })));
  if (st) {
    const put = (k, v) => { const q = Ceil.parse(S.ce); q[k] = v; set(Ceil.format(q)); }, use = Ceil.USES[st.pat], F = ['a', 'b', 'n'].filter(k => use.includes(k)).map(k => [k, ...Ceil.field(k, st.pat, S.w, S.d)]);
    $('ceilPat').replaceChildren(...Ceil.PATS.map(([k, n, d]) => b([el('b', {}, n), el('small', {}, d)], +k === st.pat, () => put('pat', +k))));
    // ólshem qatarları (súrgish + san): F — [[kilt, atı, eń az, eń kóp]]
    const dims = (box, F, pre) => {
      const key = st.pat + '|' + F.map(f => f[1] + f[2] + f[3]);
      if (box.dataset.k !== key) box.replaceChildren(...F.map(([k, n, lo, hi]) => { const i = el('input', { id: pre + 'e' + k, inputMode: 'decimal' }), r = el('input', { type: 'range', id: pre + 'r' + k, min: lo, max: hi, step: k === 'n' ? 1 : k === 'ls' ? 10 : 5 }); r.setAttribute('aria-label', n); r.oninput = () => { i.value = r.value; }; r.onchange = () => put(k, +r.value); i.onchange = () => { let v = parseFloat(i.value.replace(',', '.').replace('−', '-')); if (!Number.isFinite(v)) v = Ceil.parse(S.ce)[k]; put(k, Math.min(hi, Math.max(lo, Math.round(v)))); }; const [m_, p_] = pm(r); return el('div', { className: 'dim st' }, el('label', { htmlFor: pre + 'e' + k }, n), m_, r, p_, i); }));
      box.dataset.k = key; for (const [k, , lo, hi] of F) { const v = Math.min(hi, Math.max(lo, k === 'ld' && !st.ld ? Ceil.autoDrop(S.h) : st[k])); if (document.activeElement !== $(pre + 'e' + k)) $(pre + 'e' + k).value = v; $(pre + 'r' + k).value = v; }
    };
    dims($('ceilF'), F, 'c'); $('ceilLF').hidden = st.lust === '0'; if (st.lust !== '0') dims($('ceilLF'), ['lx', 'ly', 'ld', 'ls'].map(k => [k, ...Ceil.field(k, st.pat, S.w, S.d, S.h)]), 'l');
    const row = (box, list, k) => box.replaceChildren(...list.map(x => b(x[2] ? [dot(x[2]), x[1]] : [x[1]], st[k] === x[0], () => put(k, x[0]))));
    $('ceilTone').hidden = $('ceilToneH').hidden = !st.pat && st.lust === '0'; row($('ceilTone'), Ceil.TONES, 'tone'); row($('ceilGlow'), Ceil.GLOWS, 'glow'); row($('ceilLust'), Ceil.LUST, 'lust'); row($('ceilCol'), Ceil.CANVAS, 'col');
    const m = stretchNow().m, none = st.pat && !m.line && !m.track;
    $('ceilHint').textContent = none ? 'Бөлме киши: бул өлшем менен сызық сыймайды. «Дийўалдан» санын азайтың.' : [`Полотно ${cm2(Math.round(m.area * 10) / 10)} м²`, m.line && `жарық сызық ${cm2(Math.round(m.line * 10) / 10)} м`, m.track && `трек ${cm2(Math.round(m.track * 10) / 10)} м, ${m.spot} спот`, m.glow && `шетки жарық ${cm2(Math.round(m.glow * 10) / 10)} м`, m.lust && 'люстра'].filter(Boolean).join(', ') + '. Ҳәммеси сметаға түседи: саны пүтин санға жоқарыға дөңгелекленеди.';
    return;
  }
  if (!c) return;
  const list = kind === 'p' ? PANELS.filter(p => !hid.has(p.id) || p.id === S.ce) : SLATS, k = kind + list.length;
  if (k !== ceilK) { ceilK = k; $('ceilMat').replaceChildren(...list.map(p => { const x = el('button', { type: 'button', title: p.code || p.name, onclick: () => set(p.id) }, kind === 'p' ? el('img', { src: p.sw, alt: '', loading: 'lazy' }) : dot(p.c), el('small', {}, p.code || p.name)); x.dataset.id = p.id; return x; })); }
  for (const x of $('ceilMat').children) x.setAttribute('aria-pressed', x.dataset.id === S.ce);
  const [n, m] = [S.cd ? S.d : S.w, S.cd ? S.w : S.d]; $('ceilHint').textContent = kind === 'p' ? `Потолок ${cm2(S.w)} × ${cm2(S.d)} м: ${Math.ceil(n / 1.22 - .004)} қатар лист, ҳәр қатардың узынлығы ${cm2(m)} м. Саны «Керекли панель»де ҳәм кесиў картасында.` : `Потолок ${cm2(S.w)} × ${cm2(S.d)} м: рейка ${cm2(m)} м узынлықта қойылады. Саны «Керекли панель»де.`;
}
const dot = c => { const s = el('i', { className: 'dot' + (c ? '' : ' no') }); if (c) s.style.background = c; return s; };

// eki panelli dizaynda qaysı paneldiń naǵısı jıljıtıladı
function nagis(two, p, b) {
  $('nwho').hidden = !two;
  $('nwho').replaceChildren(...[['p', S.mix === 'portal' ? 'Портал' : 'Ортасы', p], ['b', S.mix === 'portal' ? 'Арқа дийўал' : 'Еки жағы', b]].map(([t, n, x]) => { const e = el('button', { type: 'button', onclick: () => { target = t; ui(); } }, `${n} · ${x.code}`); e.setAttribute('aria-pressed', target === t); return e; }));
}

// naǵıstı qol menen jılıstırıw hám aylandırıw
const mk = () => target === 'b' ? 'mb' : 'm';
const MVB = $('mvbox');
let cutA = null, skins = [];   // cutA — bóleklew kartasındaǵı diywallar; skins — ondaǵı bóleklerdiń súwretleri
const zoneNow = () => { const q = cutA?.[sel[0]]?.z[sel[1]]; return cat.get(q?.m)?.code ? q : null; };
const getM = () => S.mix === 'cut' ? zoneNow()?.t || '' : S[mk()];
const setM = v => { if (S.mix !== 'cut') { S[mk()] = v; return; } const q = zoneNow(); if (q) { q.t = v; S.cut = Cut.format(cutA); } };
// kartadaǵı kishi súwrette de naǵıs jılısqan, burılǵan túrinde kórinedi
function paintSkins() {
  const f = walls();
  for (const [b, k, i] of skins) { const w = f[k], q = w?.z[i], o = q && Ost.read(q.m) && PZ(q); if (o?.ost) { b.style.backgroundImage = `url("${o.img}")`; b.style.backgroundSize = `${o.span * 122 / (q.x1 - q.x0)}% ${300 / w.h}%`; b.style.backgroundPosition = 'left bottom'; } if (!q || !q.t && !b.skin) continue; const n = spanZ(q), p = cat.get(q.m); if (p?.type === 'ost') continue; const key = [q.m, S.n, S.prof, q.t, n].join(); if (b.skin === key) continue; b.skin = key;
    source(p, S.n).then(im => { if (b.skin !== key) return; b.style.backgroundImage = `url(${compose(im, S.n, S.prof, 60, q.t || '0,0,0', n).toDataURL('image/jpeg', .85)})`; b.style.backgroundSize = `${n * 122 / (q.x1 - q.x0)}% ${300 / w.h}%`; b.style.backgroundPosition = 'left bottom'; }).catch(() => { b.skin = ''; }); }
}
let mving = false, mf = 0, mt = 0; const MVBAR = document.querySelector('.mvb');
function moveUI() {
  if (own() && !W?.photo) mving = false;
  const cz = S.mix === 'cut', q = cz ? zoneNow() : null, z = cz ? cutA?.[sel[0]]?.z : null, bare = cz && !own() && !!z && !z.length; if (cz && !bare && !z?.[sel[1]]) mving = false;
  $('zbar').hidden = !cz || bare; $('zall').hidden = !cz || own() || bare; for (const i of ['zprev', 'znext']) { const k = (sel[0] + (i === 'znext' ? 1 : 3)) % 4; $(i).hidden = !cz || own(); $(i).lastChild.textContent = `${k + 1}-дийўал`; } $('zput').hidden = $('zput2').hidden = !bare; $('zgo').hidden = own() && !W?.photo; for (const b of MVBAR.querySelectorAll('[data-m]')) b.hidden = cz && !q;
  $('zwl').hidden = !cz || bare; if (cz && mving && document.activeElement !== $('zw')) $('zw').value = Cut.written(walls()[sel[0]].z);
  if (bare) panelStrip(false); else if (cz && mving) { panelStrip(true); $('zcut').disabled = z.length >= Cut.MAXZ; $('zdel').disabled = z.length < 2; $('zall').textContent = same.now === S.cut ? 'Көшириўди қайтарыў' : 'Қалған 3 дийўалға да'; $('zl').disabled = !sel[1]; $('zr').disabled = sel[1] >= z.length - 1; if (!zlast) requestAnimationFrame(zdraw); }
  $('mvt').textContent = bare ? `${sel[0] + 1}-дийўал бос. Панель қойып, соң бөлиң.` : cz ? `${own() ? '' : sel[0] + 1 + '-дийўал · '}${sel[1] + 1}-бөлек${q ? ' · ' + cat.get(q.m).code : ''}. ${q ? 'Шегарасын ямаса нағысын' : 'Шегарасын'} сүйреңиз.` : 'Нағысты бармақ пенен сүйрең. Еки бармақ пенен бурылады.';
  $('stage').classList.toggle('mv', mving); $('mvp').hidden = !mving; $('mvbox').hidden = !mving;
  // telefonda túymeler diywaldı jappawı ushın fotonıń astına kóshedi
  const dock = mving && PHONE.matches, home = dock ? $('mvdock') : $('mvp'); if (MVBAR.parentNode !== home) home.append(MVBAR); $('mvdock').hidden = !dock; MVBAR.classList.toggle('few', !cz || bare);
  $('mvgo').textContent = mving ? 'Болды' : 'Жылжытыў ҳәм айландырыў'; $('mvgo').setAttribute('aria-pressed', mving);
  const a = readM(getM())[2]; $('mvr').value = a; $('mva').textContent = a + '°'; $('mvz').disabled = !getM() && !S[target === 'b' ? 'nb' : 'n'];
}
function moveOn(on) {
  if (on && own() && !W?.photo) return toast('Алдын дийўалдың фотосын таңлаң.');
  mving = on; if (on) { pick = null; const k = S.mix === 'cut' ? sel[0] : 0; if (foto()) O.look(k); else if (S.view === '3d' && R) R.view('wall', k); if (W?.brush) { W.brush = false; W.box.classList.remove('brush'); } }
  ui();
}
// barmaq qozǵalıp turǵanda jeńil súwret, toqtaǵanda tolıǵı
function moved(v) {
  setM(fmtM(v)); moveUI();
  if (!mf) mf = requestAnimationFrame(async () => {
    const cz = S.mix === 'cut', [wi, zi] = sel, at = () => cz ? walls()[wi]?.z[zi] : 1; if (!at() || cz && !zoneNow()) { mf = 0; return; }
    const [p, n] = cz ? zs(at()) : suit(target); let im; try { im = await source(p, n); } catch (e) { mf = 0; return; }
    mf = 0; if (S.view === '3d' ? !R?.shown || R.hold : own() ? !W?.o : !O.ready) return;
    const q = at(); if (!q || cz && q.m !== p.id) return; const [, , f, m, sp] = cz ? zs(q) : suit(target), k = cz ? Math.max(1, Math.ceil((q.x1 - q.x0) / 1.22 - .0041)) : sp, c = compose(im, n, f, 170, m || '0,0,0', k), s = target === 'b' ? 'B' : 'P';
    if (cz) { const u = own() ? W.o.cut : foto() ? O.cut : null; if (u) { u.n[(wi * 6 + zi) * 4 + 3] = 1.4; (own() ? W : O).patch('P', c); } else if (S.view === '3d') R.patchZone(wi, zi, p, c, k); return; }
    if (foto()) O.patch(s, c); else if (own()) W.patch(s, c); else R.patch(R.worn[target === 'b' ? 1 : 0], p, c, k);
  });
  clearTimeout(mt); mt = setTimeout(() => { if (drags.size) return moved(readM(getM())); arm(); designs(); count(); paintSkins(); build(); }, 350);
}
const drags = new Map();
// kórinip turǵan diywaldıń nomeri hám 3D kameradan oǵan shekemgi aralıq
const wallNow = () => S.mix === 'cut' ? sel[0] : 0;
function mscale() {
  if (foto()) { const k = O.scale(wallNow()); return [k, k]; }
  const r = $('stage').getBoundingClientRect(); if (own()) { const b = W.box.getBoundingClientRect(), q = W.q, L = (i, j) => Math.hypot((q[i][0] - q[j][0]) * b.width, (q[i][1] - q[j][1]) * b.height); return [2 * S.w / (L(0, 1) + L(3, 2)), 2 * S.h / (L(0, 3) + L(1, 2))]; }
  const k = 2 * Math.tan(R.cam.fov * Math.PI / 360) * Math.max(.5, [R.cam.position.z + S.d / 2, S.w / 2 - R.cam.position.x, S.d / 2 - R.cam.position.z, R.cam.position.x + S.w / 2][wallNow()]) / r.height; return [k, k];
}
/* ---------- diywaldıń ústinde bóleklew: shegaralar súyreledi, bólek barmaq penen tańlanadı ---------- */
const zoning = () => mving && S.mix === 'cut';
// diywaldaǵı noqattıń ekrandaǵı ornı (piksel, #stage ishinde)
function spot(k, t, z, d = 0) {   // d — diywaldan qansha shıǵıp turǵanı
  if (d && S.view !== '3d') { const L = k % 2 ? S.d : S.w, [C, at, E] = eyeOf(own() ? 0 : k); [t, z] = Panno.proj(t, z, d, L, C, E, at); t = Math.min(L, Math.max(0, t)); z = Math.min(S.h, Math.max(0, z)); }
  const r = $('stage').getBoundingClientRect(); if (own()) { const b = W.box.getBoundingClientRect(), [x, y] = onPhoto(W.q, t / S.w, 1 - z / S.h); return [b.left - r.left + x * b.width, b.top - r.top + y * b.height]; }
  const [x, y, e] = foto() ? O.spot(k, t, z) : R.spot(k, t, z, S.w, S.d, d); return [x * r.width, y * r.height, e];
}
// ekrandaǵı x → diywal boylap metr
function along(k, L, z, x) { x -= $('stage').getBoundingClientRect().left; let a = 0, b = L; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (spot(k, m, z)[0] < x) a = m; else b = m; } return (a + b) / 2; }
function zoneAt(x) {
  const k = sel[0], w = walls()[k], t = along(k, w.L, w.h * .6, x), i = w.z.findIndex(q => t >= q.x0 && t < q.x1); if (i >= 0 && i !== sel[1]) { sel = [k, i]; ui(); }
}
const zfix = () => { const f = walls()[sel[0]]; f.z.forEach((q, i) => { cutA[sel[0]].z[i].w = Math.round((q.x1 - q.x0) * 100) / 100; }); return f; };
const zsave = () => { S.cut = Cut.format(cutA); ui(); build(); };
// i-shegara: eki qasındaǵı bólektiń eni ózgeredi, pútin listke (1,22 m) jaqın kelse jabısadı
function border(i, t, snap = .05) {
  const f = zfix(), a = f.z[i], b = f.z[i + 1], z = cutA[sel[0]].z, sum = b.x1 - a.x0; let v = t - a.x0;
  for (const w of [a, b]) { const o = w === a ? v : sum - v, n = Math.round(o / 1.22) * 1.22; if (n && Math.abs(o - n) < snap) { v = w === a ? n : sum - n; break; } }
  v = Math.round(Math.min(sum - Cut.MINZ, Math.max(Cut.MINZ, v)) * 100) / 100; if (Math.abs(v - z[i].w) < .004) return; z[i].w = v; z[i + 1].w = Math.round((sum - v) * 100) / 100; S.cut = Cut.format(cutA);
  if (foto()) live(); else if (own()) buildOwn();
}
let grips = [], zlast = '', held = -1;
function zdraw() {
  const box = $('zones'); if (!zoning()) { if (grips.length) { box.replaceChildren(); grips = []; zlast = ''; } return; }
  requestAnimationFrame(zdraw); const k = sel[0], w = walls()[k], ok = own() ? W?.photo : foto() ? O.ready && O.rs?.s : R?.shown && R.dims; if (!w.z.length && grips.length + box.childElementCount) { box.replaceChildren(); grips = []; zlast = ''; } if (!ok || !w.z.length) return;
  const top = foto() && k ? Math.min(w.h, S.h - .18) : w.h, P = w.z.map(q => [[q.x0, 0], [q.x1, 0], [q.x1, top], [q.x0, top]].map(([t, z]) => spot(k, t, z))), key = JSON.stringify([P, sel, w.z]); if (key === zlast) return; zlast = key;
  const n = w.z.length - 1; if (grips.length !== n || !box.firstChild) {
    grips = Array.from({ length: n }, (_, i) => {
      const g = el('button', { type: 'button', className: 'grip' }, '‹ ›'); g.setAttribute('aria-label', `${i + 1} ҳәм ${i + 2}-бөлектиң шегарасы`);
      g.onpointerdown = e => { g.setPointerCapture(e.pointerId); held = i; const c = g.getBoundingClientRect(), o = e.clientX - c.left - c.width / 2; g.onpointermove = v => { const f = walls()[sel[0]]; border(i, along(sel[0], f.L, f.h * .5, v.clientX - o)); }; };
      g.onpointerup = g.onpointercancel = () => { if (held < 0) return; held = -1; g.onpointermove = null; ui(); build(); };
      g.onkeydown = e => { const d = { ArrowLeft: -.01, ArrowRight: .01 }[e.key]; if (d) { e.preventDefault(); border(i, walls()[sel[0]].z[i].x1 + d, 0); clearTimeout(mt); mt = setTimeout(() => { ui(); build(); }, 400); } };
      return g;
    });
    box.replaceChildren(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), ...grips);
  }
  const T = P.map(p => p.map(v => v.slice(0, 2).map(x => x.toFixed(1)).join()).join(' ')), on = sel[1];
  box.firstChild.innerHTML = T.map(t => `<polygon points="${t}"/>`).join('') + (T[on] ? `<polygon class="on" points="${T[on]}"/>` : '') + w.z.map((q, i) => { const [x, y] = spot(k, (q.x0 + q.x1) / 2, top * .9); return Math.abs(P[i][1][0] - P[i][0][0]) > 34 ? `<text x="${x}" y="${y}">${(q.x1 - q.x0).toFixed(2).replace('.', ',')}</text>` : ''; }).join('');
  grips.forEach((g, i) => { const [x, y] = spot(k, w.z[i].x1, w.h * .5); g.style.left = x + 'px'; g.style.top = y + 'px'; });
}
$('zgo').onclick = () => {
  if (S.mix !== 'cut') { S.cut ||= seed(S.mix); S.mix = 'cut'; sel = [0, 0]; }
  const a = Cut.parse(S.cut, cat), k = own() ? 0 : foto() ? ((Math.round(O.yaw / (Math.PI / 2)) % 4) + 4) % 4 : sel[0];
  if (k !== sel[0]) sel = [k, 0]; if (!a[sel[0]].z[sel[1]]) sel = [own() ? 0 : sel[0], 0]; if (!a[0].z.length && !sel[0]) { a[0].z = [{ m: S.p, w: 1 }]; S.cut = Cut.format(a); }
  moveOn(true); build();
};
// bóleklew rejiminde basqa diywalǵa burılıw: súwret te, oń jaqtaǵı kartochka da sol diywalǵa ótedi
const zturn = d => { const k = (sel[0] + d + 4) % 4; sel = [k, 0]; ui(); if (foto()) { if (O.ready) O.look(k); } else if (S.view === '3d' && R?.shown) R.view('wall', k); };
$('zprev').onclick = () => zturn(-1); $('znext').onclick = () => zturn(1);
const zfill = both => { const k = sel[0], w = walls()[k], rw = walls().map((x, j) => j !== k && x.z.length > 1 && [x.z[0], x.z[x.z.length - 1]].find(q => cat.get(q.m)?.type === 'slat')).find(Boolean), m = main()?.id || S.p; cutA[k].z = both ? Cut.sides(cutA[k], { L: w.L, z: [] }, cat, m, S.s, rw ? Math.round((rw.x1 - rw.x0) * 100) / 100 : 0).z : [{ m, w: 1 }]; sel = [k, both ? 1 : 0]; zsave(); };
$('zput').onclick = () => zfill(false); $('zput2').onclick = () => zfill(true);
$('zcut').onclick = () => { zfix(); const z = cutA[sel[0]].z, q = z[sel[1]]; if (z.length >= Cut.MAXZ) return toast(`Ең көби ${Cut.MAXZ} бөлек.`); if (q.w < Cut.MINZ * 2) return; const h = q.w > 1.23 ? Math.ceil(Math.round(q.w / 1.22) / 2) * 1.22 : q.w / 2, a = Math.round((h < q.w - .05 ? h : q.w / 2) * 100) / 100; z.splice(sel[1], 1, { ...q, w: a }, { ...q, w: Math.round((q.w - a) * 100) / 100 }); sel = [sel[0], sel[1] + 1]; zsave(); };
$('zdel').onclick = () => { zfix(); const z = cutA[sel[0]].z; if (z.length < 2) return; const [q] = z.splice(sel[1], 1), j = Math.max(0, sel[1] - 1); z[j].w += q.w; sel = [sel[0], j]; zsave(); };
const swap = d => { zfix(); const z = cutA[sel[0]].z, i = sel[1], j = i + d; if (!z[j]) return; [z[i], z[j]] = [z[j], z[i]]; sel = [sel[0], j]; zsave(); };
// enlerin jazıp bóliw
function writeWall(k, str) {
  const err = Cut.write(cutA[k], walls()[k].L, str); if (err) { toast(err); return false; }
  sel = [k, Math.min(sel[0] === k ? sel[1] : 0, cutA[k].z.length - 1)]; zsave(); return true;
}
$('zw').onchange = e => { writeWall(sel[0], e.target.value); };
$('zw').onfocus = e => e.target.select();
$('zw').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
// tańlanǵan diywaldı qalǵan 3 diywalǵa kóshiriw; qayta basılsa — aldıńǵı halı qaytadı
const same = { now: null, was: '' };
function copyWall() {
  if (same.now === S.cut) { S.cut = same.was; same.now = null; ui(); build(); return toast('Алдыңғы ҳалы қайтарылды.'); }
  const was = S.cut; S.cut = Cut.format(Cut.spread(Cut.parse(S.cut, cat), sel[0], S.w, S.d, S.h)); same.was = was; same.now = S.cut; ui(); build(); toast('Қалған 3 дийўал да усындай болды.');
}
$('zall').onclick = copyWall;
// «Artqa»: hár bir ózgeris bir qádem — dizayn, panel, ólshem, mebel, bólek, óz fotodaǵı múyesh hám ashılǵan mebel. Kórinis (360°, 3D) esapqa kirmeydi
const past = []; let cur = null, at = 0, down = false;
const snap = () => { const { view, ...s } = S, p = W?.photo || null; return { s: JSON.stringify(s), p, q: p && JSON.stringify(W.q), k: p ? W.strokes.slice() : [] }; };
const mine2 = (a, b) => a.p === b.p && a.p && (a.q !== b.q || a.k.length !== b.k.length), differ = (a, b) => a.s !== b.s || mine2(a, b);
const backs = () => { for (const id of ['back', 'zback']) $(id).disabled = !past.length; };
function commit() { clearTimeout(at); if (down) return; const n = snap(); if (cur && differ(cur, n)) { past.push(cur); if (past.length > 60) past.shift(); } cur = n; backs(); }
const arm = () => { clearTimeout(at); at = setTimeout(commit, 400); };
// programma ózi dúzetken ózgeris bólek qádem bolmaydı
function settle() { commit(); past.pop(); if (past.length && !differ(past[past.length - 1], cur)) past.pop(); backs(); }
function back() {
  commit(); let t; do t = past.pop(); while (t && !differ(t, cur)); if (!t) return backs();
  clearTimeout(mt); const o = mine2(t, cur); if (o && t.s === cur.s) S.view = 'own';
  Object.assign(S, JSON.parse(t.s)); if (o) W.back(JSON.parse(t.q), t.k);
  pick = null; const z = S.mix === 'cut' ? Cut.parse(S.cut, cat)[sel[0]].z : []; sel = z.length ? [sel[0], Math.min(sel[1], z.length - 1)] : [0, 0];
  ui(); cur = snap(); backs(); build();
}
$('back').onclick = $('zback').onclick = back;
addEventListener('pointerdown', () => { commit(); down = true; }, true);
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { down = false; arm(); }, true);
for (const e of ['click', 'change', 'input', 'keyup', 'wheel']) addEventListener(e, arm, { passive: true });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.code === 'KeyZ' && !e.target.closest?.('input:not([type=range]),textarea,select') && !document.querySelector('dialog[open]')) { e.preventDefault(); back(); } });
// bólektiń panelin diywaldıń ózinde tańlaw
let strip = false, chips = null;
function panelStrip(on) {
  $('zps').hidden = !on || !strip; $('zp').setAttribute('aria-pressed', strip); if (on && strip && !PHONE.matches) $('zwl').hidden = true;   // telefonda orın bar: en jazıwı qaladı if (!on || !strip) return;
  if (!chips) { const plus = el('button', { type: 'button', onclick: () => MY.open() }, el('i', { className: 'plus' }, '+'), el('span', {}, 'Қосыў')), mkb = (id, name, k) => [id, el('button', { type: 'button', onclick: () => { cutA[sel[0]].z[sel[1]].m = id; zsave(); } }, k, el('span', {}, name))]; chips = new Map([...SLATS.map(p => { const i = el('i'); i.style.background = `repeating-linear-gradient(90deg,${p.c} 0 5px,#2a1c12 5px 8px)`; return mkb(p.id, 'Рейка', i); }), mkb('', 'Жоқ', el('i')), ...PANELS.filter(p => !hid.has(p.id)).map(p => mkb(p.id, p.code, el('img', { src: p.sw, alt: '' })))]); $('zps').replaceChildren(plus, ...chips.values()); }
  const cur = cutA[sel[0]].z[sel[1]].m; for (const [id, b] of chips) { const o = id === cur; if (o && b.getAttribute('aria-pressed') !== 'true') { const s = $('zps'), r = b.getBoundingClientRect(), q = s.getBoundingClientRect(); if (r.left < q.left || r.right > q.right) s.scrollLeft += r.left - q.left - q.width / 2 + r.width / 2; } b.setAttribute('aria-pressed', o); }
}
$('zp').onclick = () => { strip = !strip; moveUI(); };
$('zl').onclick = () => swap(-1); $('zr').onclick = () => swap(1);
{
  const m = $('mvp'); let raw = null;
  m.onpointerdown = e => { if (e.target.closest('.mvb,button')) return; if (S.mix === 'cut' && !cutA?.[sel[0]]?.z.length) return; document.activeElement?.blur?.(); m.setPointerCapture(e.pointerId); if (S.mix === 'cut' && !drags.size) zoneAt(e.clientX); drags.set(e.pointerId, [e.clientX, e.clientY]); raw = readM(getM()); };
  m.onpointermove = e => {
    const q = drags.get(e.pointerId); if (!q) return; const [kx, ky] = mscale(), i = 1 / drags.size, dir = () => { const [a, b] = [...drags.values()]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, a0 = drags.size === 2 ? dir() : 0;
    raw[0] += (e.clientX - q[0]) * kx * i; raw[1] += (e.clientY - q[1]) * ky * i; q[0] = e.clientX; q[1] = e.clientY;
    if (drags.size === 2) { let d = dir() - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; raw[2] += d * 180 / Math.PI; }
    moved(raw);
  };
  m.onpointerup = m.onpointercancel = e => { drags.delete(e.pointerId); };
  $('mvgo').onclick = () => moveOn(!mving); $('mvok').onclick = () => moveOn(false);
  $('mvr').oninput = e => { const v = readM(getM()); v[2] = +e.target.value; moved(v); };
  const step = d => { const v = readM(getM()); v[0] += d[0]; v[1] += d[1]; v[2] += d[2]; moved(v); };
  for (const b of document.querySelectorAll('[data-m]')) b.onclick = () => step(b.dataset.m.split(',').map(Number));
  $('mvz').onclick = () => { setM(''); S[target === 'b' ? 'nb' : 'n'] = ''; clearTimeout(mt); ui(); build(); };
}

// panel torı bir ret jasaladı, keyin tek belgisi ózgeredi
let choosePanel = null, shownFam = null, plusB = null; const cells = new Map();
// панель торынан өширилгенлер: тек тордан жасырылады (усы браузерде), каталогтан, сақланған жойбардан ҳәм сметадан кетпейди
const HIDE = 'tayhu3d-hide'; let hid = new Set(), hiding = false, hidKey = '';
try { const a = JSON.parse(localStorage.getItem(HIDE) || '[]'); if (Array.isArray(a)) hid = new Set(a.filter(v => typeof v === 'string').slice(0, 2000)); } catch { /* jeke rejim */ }
// Óshirilgenler dizimi hár brauzerde bólek saqlanadı, sonlıqtan basqa telefonǵa silteme menen ótkeriledi: #hid=342.263.286-1 («b-» sız, noqat penen).
// Silteme ashılǵanda dizim tolıq almastırıladı (bos `hid=` — hámmesi qaytadı) hám silteme mánzilden alıp taslanadı; óz panelleri (b-my…) jiberilmeydi.
const hidLink = () => location.origin + location.pathname + '#hid=' + [...hid].filter(id => id.startsWith('b-') && !id.startsWith('b-my')).map(id => id.slice(2)).join('.');
function takeHid() {
  const q = new URLSearchParams(location.hash.slice(1)); if (!q.has('hid')) return false;
  const a = [...new Set(q.get('hid').split('.').filter(Boolean).slice(0, 2000).map(x => 'b-' + x))].filter(id => PANELS.some(p => p.id === id));
  hid = new Set(a); setHid(); q.delete('hid'); const rest = q.toString(); history.replaceState(null, '', location.pathname + location.search + (rest ? '#' + rest : ''));
  setTimeout(() => toast(a.length ? `Басқа телефоннан алынды: ${a.length} панель өширилди, торда ${PANELS.length - a.length} панель қалды.` : 'Басқа телефоннан алынды: ҳәмме панель қайтарылды.'), 700); return true;
}
// «Өшириў» — тордың өзинде, «Қосыў»дың қасында: телефонда да көзге түседи
const hideC = el('button', { type: 'button', id: 'hideb', className: 'plus minus', onclick: () => { hiding = !hiding; ui(); if (hiding) toast('Өширетуғын панельди басың. Питкенде «Таяр»ды басың.'); } }, el('b', {}, '✕'), el('span', {}, 'Өшириў'));
const setHid = () => { try { localStorage.setItem(HIDE, JSON.stringify([...hid])); } catch { /* orın joq */ } chips = null; };
takeHid();
function ui() {
  if (S.mix === 'cut' && !S.cut) S.cut = seed('slat');
  arm();
  const cutting = S.mix === 'cut', p = main(), b = second(), two = S.mix === 'duo' || S.mix === 'portal';
  if (S.mix === 'panno' && 'ci'.includes(target) && !Panno.TARGETS[Panno.parse(S.pn).kind || 'q'].some(t => t[0] === target)) target = 'p';
  const pn = S.mix === 'panno', pnm = pn ? pnMat() : null; if (!two && !pn) target = 'p'; if (two && target !== 'b') target = 'p';
  designs();
  $('code').textContent = p.code; $('kind').textContent = FAM[p.f] + (p.note ? ' · ' + p.note : '');
  seg($('scenes'), SCENES, 'scene', x => [x.n]);
  seg($('mix'), MIX, 'mix', x => [el('b', {}, x.n), el('small', {}, x.d)]);
  seg($('prof'), PROF, 'prof', x => [dot(x[2]), x[1]]);
  seg($('floor'), PFL, 'pol', x => x[2] ? [dot(x[2]), x[1]] : [x[1]]);
  ceilUI();
  seg($('slat'), SLATS, 's', x => [dot(x.c), x.name]);
  $('slatBox').hidden = S.mix !== 'slat' && !(pn && S.pn[0] === 'm');
  $('nagisBox').hidden = cutting || pn; pnUI(); if (MVB.parentNode !== $('nagisBox')) $('nagisBox').append(MVB);
  if (cutting && own()) sel[0] = 0; cutA = cutting ? Cut.parse(S.cut, cat) : null; nagis(two, p, b); moveUI(); $('target').hidden = !two && !pn;
  $('target').replaceChildren(...(pn ? Panno.TARGETS[Panno.parse(S.pn).kind || 'q'].map(([k, n]) => [k, n, { p, b, c: cat.get(pnm.col), i: cat.get(pnm.niche) }[k]]) : [['p', S.mix === 'portal' ? 'Портал' : 'Ортасы', p], ['b', S.mix === 'portal' ? 'Арқа дийўал' : 'Еки жағы', b]]).map(([k, n, q]) => {
    const t = el('button', { type: 'button', onclick: () => { target = k; ui(); } }, el('img', { src: q.sw, alt: '' }), el('span', {}, el('small', {}, n), el('b', {}, q.code)));
    t.setAttribute('aria-pressed', target === k); return t;
  }));
  const st = inStock(), have = PANELS.some(x => st[x.id] > 0); if (fam === HAVE && !have) fam = -1;
  $('fam').replaceChildren(...[[-1, 'Бәри'], ...FAM.map((n, i) => [i, n]), ...(PANELS[0].mine ? [[FAM.length, 'Меники']] : []), ...(have ? [[HAVE, 'Складта бар']] : [])].map(([k, n]) => { const t = el('button', { type: 'button', onclick: () => { fam = k; ui(); } }, n); t.setAttribute('aria-pressed', fam === k); return t; }));
  $('cutBox').hidden = !cutting; $('cutNote').hidden = !cutting;
  let zone = null; const cw = cutA;
  if (cutting) {
    zone = cw[sel[0]].z[sel[1]] || null;
    const wide = [...cw.flatMap(w => w.z)].find(q => cat.get(q.m)?.code), rail = cw.flatMap(w => w.z).find(q => cat.get(q.m)?.type === 'slat');
    skins = []; Cut.cutUI({ write: writeWall, copied: same.now === S.cut, same: copyWall, moving: mving, tools: MVB, skin: (b, k, i) => skins.push([b, k, i]), move: (k, i) => { const same = mving && sel[0] === k && sel[1] === i; sel = [k, i]; moveOn(!same); }, box: $('cut'), el, cat, panels: PANELS.filter(p => !hid.has(p.id) || cw.some(w => w.z.some(q => q.m === p.id))), slats: SLATS, fam: FAM, sel, walls: own() ? 1 : 4, lay: own() ? null : layout(), pickO: n => { pick = ['o', n]; choose(); $('layBox').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, addO: (t, k) => { const L = layout(); if (L.open.length >= Lay.MAX.open) return toast(`Ең көби ${Lay.MAX.open} есик-терезе.`); L.open.push(Lay.placeOpen(L, t, S.h, k)); pick = ['o', L.open.length - 1]; setLay(L); ui(); build(); if (foto()) O.look(k); }, main: wide?.m || S.p, slat: rail?.m || S.s, get: () => cw, dims: () => [S.w, S.d, S.h], set: a => { S.cut = Cut.format(a); ui(); build(); }, pick: (w, z) => { sel = [w, z]; ui(); }, turn: k => { if (foto()) { if (O.ready) O.look(k); } else if (S.view === '3d' && R?.shown) R.view('wall', k); }, look: k => { if (foto() && O.ready) O.look(k); else if (mving && S.view === '3d' && R) R.view('wall', k); } }); paintSkins();
    $('cutNote').textContent = zone ? `Төмендеги панель усы жерге қойылады: ${sel[0] + 1}-дийўал, ${sel[1] + 1}-бөлек.` : 'Алдын жоқарыдан бөлекти таңлаң.';
  }
  const room3 = !own(); $('layBox').hidden = !room3;
  if (room3) {
    const L = layout(), at = pick && (pick[0] === 'i' ? L.items : L.open)[pick[1]]; if (!at) pick = null;
    Lay.layUI({ box: $('lay'), el, get: () => L, H: S.h, mid: portal(), sel: pick, custom: !!S.lay, toast, pick: p => { pick = p; choose(); }, reset: () => { S.lay = ''; pick = null; ui(); build(); }, set: (q, quiet) => { setLay(q); if (quiet) live(); else { ui(); build(); } } });
    $('edname').textContent = at ? pick[0] === 'i' ? Lay.KIND[at.k] : Lay.OPEN[at.t].n : '';
    $('edbar').querySelector('[data-a=rot]').hidden = !at || pick[0] === 'o' || at.k === 'art';
  }
  $('edbar').hidden = !room3 || !pick; $('edit').hidden = !foto() || !!S.lay;
  const cur = zone ? zone.m : target === 'p' ? S.p : pn && target === 'c' ? pnm.col : pn && target === 'i' ? pnm.niche : b.id;
  choosePanel = id => { if (cutting) { if (!zone) return toast('Алдын бөлекти таңлаң.'); zone.m = id; S.cut = Cut.format(cw); } else if (pn && 'ci'.includes(target)) { const o = Panno.parse(S.pn); S.pn = Panno.format(o.kind ? { ...o, c: id } : { ...o, c: pnm.col, i: pnm.niche, [target]: id }); } else if (target === 'b') S.b = id; else S.p = id; ui(); build(); };
  const famKey = fam === HAVE ? st : fam, hk = hiding ? 'h' : [...hid].join();   // «Складта бар» дизими склад өзгерсе қайта дүзиледи
  for (const id of hid) if (!cat.has(id)) hid.delete(id);
  hideC.firstChild.textContent = hiding ? '✓' : '✕'; hideC.lastChild.textContent = hiding ? 'Таяр' : 'Өшириў'; hideC.title = hiding ? 'Өшириўди питкериў' : 'Керек емес панельлерди тордан өшириў'; hideC.setAttribute('aria-pressed', hiding); $('grid').classList.toggle('hiding', hiding); $('hidebar').hidden = !hiding && !hid.size;
  $('hiden').textContent = hiding ? 'Өширетуғын панельди басың. Қайта бассаңыз қайтады.' : hid.size ? `Өширилген: ${hid.size}` : ''; $('hideall').hidden = !hid.size; $('hidesend').hidden = !hid.size; $('hideno').hidden = !hiding || !have || !PANELS.some(x => !hid.has(x.id) && !(st[x.id] > 0));
  if (shownFam !== famKey || hidKey !== hk) {
    shownFam = famKey; hidKey = hk;
    $('grid').replaceChildren(plusB ||= el('button', { type: 'button', className: 'plus', title: 'Өз панелиңиздиң сүўретин қосыў', onclick: () => MY.open() }, el('b', {}, '+'), el('span', {}, 'Қосыў')), hideC, ...PANELS.filter(x => (hiding || !hid.has(x.id)) && (fam < 0 || (fam === HAVE ? st[x.id] > 0 : fam === FAM.length ? x.mine : x.f === fam))).map(x => {
      if (!cells.has(x.id)) cells.set(x.id, el('button', { type: 'button', onpointerdown: () => { if (foto()) O.warm([], [x.img]); }, onclick: () => { if (!hiding) return choosePanel(x.id); hid.has(x.id) ? hid.delete(x.id) : hid.add(x.id); setHid(); ui(); } }, el('img', { src: x.sw, alt: '', loading: 'lazy' }), el('span', {}, x.code)));
      return cells.get(x.id);
    }));
  }
  for (const [id, t] of cells) { t.setAttribute('aria-pressed', id === cur); t.toggleAttribute('data-off', hid.has(id)); if (st[id] === undefined) delete t.dataset.q; else t.dataset.q = pcs(st[id]); }   // складтағы саны — сүўреттиң мүйешинде
  const mp = cat.get(cur); $('mybar').hidden = !mp?.mine; if (mp?.mine) { $('myname').textContent = mp.code; $('mychg').onclick = () => MY.edit(mp); }
  const f = foto();
  const mine = own(), ready = mine && !!W?.photo; $('stage').classList.toggle('mine', mine);
  $('mown').setAttribute('aria-pressed', mine); $('tools').hidden = $('night').hidden = $('sceneBox').hidden = $('floorBox').hidden = $('ceilBox').hidden = $('dimd').hidden = $('share').hidden = mine; $('owntools').hidden = !ready;
  $('cmp').hidden = mine ? !ready : !f; $('shot').hidden = mine && !ready; $('ownbrush').setAttribute('aria-pressed', !!W?.brush);
  $('led').hidden = $('real').hidden = f || mine;  $('sizeNote').textContent = mine ? 'Дийўалдың ҳақыйқый енин ҳәм бийиклигин жазың: панельлер соған қарап қойылады.' : 'Қәлеген өлшемди метр менен жазың: 0,1 ден 100 ге шекем.';
  $('vtop').hidden = f; $('vback').hidden = !f;
  $('m360').setAttribute('aria-pressed', f); $('m3d').setAttribute('aria-pressed', !f && !mine);
  $('led').setAttribute('aria-pressed', !!S.led); $('night').setAttribute('aria-pressed', !!S.night);
  for (const k of ['w', 'd', 'h']) if (document.activeElement !== $(k)) $(k).value = String(S[k]).replace('.', ',');
  for (const k of ['w', 'd', 'h']) $(k + 'r').value = S[k];
  if (W) for (const k of ['w', 'h']) if (document.activeElement !== $('own' + k)) $('own' + k).value = m1(S[k]);
  count(); jumpUI(); gridUI();
}

// tańlaw ózgergende: foto yamasa 3D da da kórsetiw
function choose() { ui(); if (foto() && O.items) { O.items.sel = pick; if (S.lay) { O.items.mark(); O.draw(); } } else if (R && S.view === '3d') R.furnSel(pick?.[0] === 'i' ? pick[1] : -1); }
let lf = 0;
const live = () => { if (foto() && !lf) lf = requestAnimationFrame(() => { lf = 0; buildFoto(); }); };
// kesiw: panel qoyılǵan diywallar, bólekleri hám esik-aynası (metr)
const SIDE = ['алды', 'оң жақ', 'артқы', 'сол жақ'];
const stock = id => { const p = cat.get(id); return p && p.type !== 'ost' && { w: p.type === 'slat' ? 160 : 1220, h: rates.cut[p.type === 'slat' ? 'rail' : 'panel'], pre: p.type === 'slat' ? 'Р' : '' }; };
// potolok — kesiw kartasında 7-«diywal»: eni — listler qatarı, biyikligi — listtiń uzınlıǵı boylap
const CEIL = 7;
function cutWalls(as) { const a = cutWalls0(as), c = ceil(); if (!c) return a; const [L, H] = S.cd ? [S.d, S.w] : [S.w, S.d]; return [...a, { k: CEIL, L, H, h: H, name: 'Потолок', z: [{ m: S.ce, x0: 0, x1: L, more: 0 }], open: [] }]; }
function cutWalls0(as) {   // as — basqa bóliniw (mısalı, qaldıq qoyılmaǵan halı)
  const mix = as ? 'cut' : own() && S.mix === 'all' ? 'full' : S.mix, mid = Math.min(2.44, S.w - .64), a = (S.w - mid) / 2, b = second().id, hl = own() ? null : layout();
  const wall = (k, z, h = S.h) => { const L = k % 2 ? S.d : S.w; return { k, L, H: S.h, h, name: own() ? '1-дийўал' : `${k + 1}-дийўал, ${SIDE[k]}`, z: z.map(q => ({ ...q, more: cat.get(q.m)?.code ? wasteM(q.n || '', q.t || '') - 1 : 0 })), open: (hl?.open || []).filter(o => o.k === k) }; };
  const P = (x0, x1) => ({ m: S.p, n: S.n, t: S.m, x0, x1 }), B = (x0, x1) => ({ m: b, n: S.nb, t: S.mb, x0, x1 }), R = (x0, x1) => ({ m: S.s, x0, x1 });
  if (mix === 'cut') return (as || walls()).map((w, k) => wall(k, w.z, w.h)).filter(w => w.z.some(q => q.m));
  if (mix === 'full') return [wall(0, [P(0, S.w)])];
  if (mix === 'panno' && pall()) {   // tórt diywal: hár diywaldıń tegis bólekleri ózinde, jayılǵanı — 20+k, qıya reykası — 30+2k(+1) «diywalda»
    const m = pnMat(), kind = Panno.parse(S.pn).kind, out = [], mv = (v, a, b, pre) => ({ ...v, x0: v.x0 + a, x1: v.x1 + a, ...(v.part ? { part: pre + v.part } : {}), ...(v.real ? { real: [v.real[0] + a, v.real[1] + a, v.real[2] + b, v.real[3] + b, v.real[4]] } : {}) });
    pnPlan().forEach((zs, k) => {
      const flat = [], open = [], tilt = [[], []], many = zs.filter(z => z.g).length > 1; let u = 0, th = 0, n = 0;
      for (const z of zs) {
        if (!z.g) { flat.push({ m: S.p, x0: z.x0, x1: z.x1 }); continue; }
        const q = Panno.parts(z.g, m, S.h, S.s), pre = many ? `${++n}-панно: ` : ''; flat.push(...q.flat.map(v => mv(v, z.x0, z.x0, pre)));
        if (q.open.length) { open.push(...q.open.map(v => mv(v, u, z.x0, pre))); u += q.L + .1; }
        q.tilt?.forEach((t, i) => { const a = tilt[i].reduce((e, v) => Math.max(e, v.x1), 0); tilt[i].push(...t.z.map(v => mv(v, a, 0, pre))); th = Math.max(th, t.H); });
      }
      out.push(wall(k, flat));
      if (open.length) out.push({ ...wall(k, open), k: 20 + k, L: u - .1, name: `${k + 1}-дийўал: ${Panno.NAMES[kind || 'q'][1].toLowerCase()}, жайылған`, open: [] });
      tilt.forEach((t, i) => { if (t.length) out.push({ ...wall(k, t, th), k: 30 + 2 * k + i, L: Math.max(...t.map(v => v.x1)), H: th, name: `${k + 1}-дийўал: қыя рейка, ${i ? 'оң' : 'сол'} жағы`, open: [] }); });
    });
    return out;
  }
  if (mix === 'panno') { const q = Panno.parts(pnPlan()[0][0].g, pnMat(), S.h, S.s); if (q.tilt) return [{ ...wall(0, q.flat), open: [] }, ...q.tilt.map(t => ({ ...wall(0, t.z, t.H), ...t, open: [] }))]; return [{ ...wall(0, q.flat), open: [] }, { ...wall(0, q.open), k: 8, L: q.L, name: Panno.NAMES[Panno.parse(S.pn).kind || 'q'][1] + ', жайылған', open: [] }]; }
  if (mix === 'all') return [0, 1, 2, 3].map(k => wall(k, [P(0, k % 2 ? S.d : S.w)]));
  if (mix === 'slat') return [wall(0, [R(0, a), P(a, a + mid), R(a + mid, S.w)])];
  if (mix === 'duo') return [wall(0, [B(0, a), P(a, a + mid), B(a + mid, S.w)])];
  const w = Math.min(2.44, S.w - .3), h = +(S.h - .38).toFixed(2); return [wall(0, [B(0, S.w)]), { ...wall(0, [P(0, w)], h), k: 4, L: w, H: h, name: '5 — портал', open: [] }];
}
const lens = () => { LEN.panel = rates.cut.panel / 1000; LEN.rail = rates.cut.rail / 1000; }; lens();
let ck = '', cp = null;
function cutPlan() { const w = cutWalls(), k = JSON.stringify([w, rates.cut]); if (k !== ck) { ck = k; cp = { walls: w, plan: plan(w, stock, rates.cut), osts: [] }; share(cp); } return cp; }
// qaldıqtan dizayn: bólekler kesiw kartasındaǵı qaldıqtan alınadı, bir bólek eki orınǵa túspeydi
const rail = id => cat.get(id)?.type === 'slat';
function share(c) {
  const hits = [], gone = new Set();
  for (const w of c.walls) for (const q of w.z) {
    if (!Ost.read(q.m)) continue; const W = +(q.x1 - q.x0).toFixed(3), d = Ost.deal(q.m, W, Math.min(w.h, 3), Ost.offcuts(c.plan, rates.cut.kerf, ...Ost.size(q.m, W), rail).filter(t => !gone.has(t.id + t.sheet)));
    for (const t of d.used) hits.push(t); for (const t of d.used) gone.add(t.id + t.sheet);
    c.osts.push({ k: w.k, x: q.x0, id: q.m, d, key: `ost~${JSON.stringify([q.m, S.prof, d.w, d.h, d.put.map(p => [p.c, p.r, p.t.id, p.t.x, p.t.y])])}` });
  }
  if (!c.osts.length) return; for (const m of c.plan.mats) m.bins.forEach((b, i) => { b.tiles = hits.filter(t => t.id === m.id && t.sheet === i); b.tiles.forEach((t, j) => { t.nn = m.from + i + 1; t.tag = m.pre + t.nn + abc((b.length > 1 ? b.length : 0) + j); }); }); c.plan.ost = c.osts.reduce((v, o) => v + o.d.area, 0);
}
const osts = new Map(), shots = new Map();   // jıynalǵan dizaynlar hám ashılǵan panel súwretleri
const ostAll = () => S.mix === 'cut' && S.cut.includes('ost-') ? cutPlan().osts : [];
function ostNow(q) { const o = ostAll().find(o => o.id === q.m && Math.abs(o.x - q.x0) < .001); return o && osts.get(o.key) || cat.get(q.m); }
async function dressOst() {
  const A = ostAll(); for (const o of A) if (!osts.has(o.key)) {
    const span = Math.max(1, Math.ceil(o.d.w / 1.22 - .0041)), imgs = await ostImgs(o.d), c = Ost.paint(o.d, imgs, cat, S.prof, Math.min(700, 4096 / 1.22 / span), span), b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .92)); if (!b) throw new Error('blob');
    const p = { id: o.key, ost: true, type: 'panel', code: 'Қалдық', w: 1.22, l: 3, r: .6, m: 0, cc: 0, span, img: URL.createObjectURL(b) }; osts.set(o.key, p); cat.set(o.key, p);
    if (o.d.miss) toast(`Өлшем өзгерди, қалдық енди жетпейди: ${o.d.miss} орын бос қалды. «Қалдықтан дизайн» түймесин қайта басың.`);
  }
  for (const [k, p] of osts) { if (osts.size <= 5) break; if (A.some(o => o.key === k) || R?.worn?.includes(k)) continue; osts.delete(k); cat.delete(k); dropImg(p.img); R?.forget(p); URL.revokeObjectURL(p.img); }
}
const ostImgs = async d => { const m = new Map(); await Promise.all([...new Set(d.put.map(p => p.t.id))].filter(id => !rail(id)).map(async id => m.set(id, await source(cat.get(id), '')))); m.forEach((v, k) => shots.set(k, v)); return m; };
const nameOf = id => { if (Ceil.ITEMS[id]) return Ceil.ITEMS[id][0]; const x = cat.get(id); return x.code || 'Рейка ' + x.name + ' (16 см)'; };
// neshe list kerek: kesiw kartasınan alınadı, sonlıqtan smeta hám karta birdey
function items() { const p = cutPlan().plan, st = stretchNow(); return { list: [...p.mats.map(m => ({ id: m.id, name: nameOf(m.id), n: m.n })), ...(st ? Ceil.bill(st.m) : [])], area: p.net }; }
function count() {
  const st = inStock();   // складта есапта турған материалдың жанында саны; жетпесе — қызыл
  $('count').replaceChildren(...items().list.map(x => { const q = st[x.id], name = el('span', {}, x.name); if (q !== undefined) name.append(el('small', { className: q < x.n ? 'lack' : '' }, q < x.n ? `складта ${pcs(q)}, жетпейди` : `складта ${pcs(q)}`)); return el('li', {}, name, el('b', {}, `${pcs(x.n)} ${x.unit || 'дана'}`)); }));
}

let tt = 0;
function toast(m) { const t = $('toast'); t.textContent = m; t.hidden = false; if (t.showPopover) { t.popover = 'manual'; if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); } clearTimeout(tt); tt = setTimeout(() => { if (t.hidePopover) t.hidePopover(); t.hidden = true; }, 4500); }
const save = url => { const a = el('a', { href: url, download: `TAYHU-${main().code}-3D.jpg` }); document.body.append(a); a.click(); a.remove(); };

// basqa dizaynlardıń jeńil súwretleri bos waqıtta aldın ala júklenedi: basqanda birden ashıladı
async function warm() {
  const c = navigator.connection; if (!foto() || c?.saveData || /2g/.test(c?.effectiveType || '')) return;
  await O.full(); await new Promise(ok => setTimeout(ok, 1200));
  await O.warm([], [floor3d(pol3()), ...new Set(layout().items.flatMap(i => files(i.k)))]);   // 3D kórinis te tez ashılsın
  pre3d();
  const g = d => `${d.scene}-${{ portal: 'portal', slat: 'slat' }[d.mix] || 'flat'}-${d.night ? 'n' : 'd'}`;
  await O.warm([...new Set([...DESIGNS.map(g), g({ ...S, night: 1 }), ...SCENES.map(x => g({ ...S, scene: x.id }))])], DESIGNS.map(d => cat.get(d.p).img));
}

// foto kórinip turǵanda 3D bólme artta tayarlanadı: basqanda birden ashıladı. Tek programmalardı ekrandı
// toqtatpay jıynay alatuǵın brauzerde hám adam hesh nárse baspay turǵanda
let touch = 0; for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'scroll']) addEventListener(e, () => { touch = performance.now(); }, { passive: true, capture: true });
async function pre3d() {
  if (!O?.gl.getExtension('KHR_parallel_shader_compile') || (navigator.deviceMemory || 4) < 3) return;
  const calm = () => foto() && !working && !document.hidden && performance.now() - touch > 1800;
  for (let i = 0; i < 90 && !R; i++) {
    if (calm()) {
      const my = job, off = () => my !== job; if (!start3d()) { $('nogl').hidden = true; return; }
      try { const d = await make3d(off); if (d) { await d.mods; if (!off() && R.late.size) await R.arrive(); } } catch (e) { console.warn(e); }
      return;
    }
    await new Promise(ok => setTimeout(ok, 700));
  }
}

// 3D ashılǵan soń: basqa bólmelerdiń mebeli
let w3 = false;
async function warm3d() {
  const c = navigator.connection; if (w3 || c?.saveData || /[23]g/.test(c?.effectiveType || '')) return;
  w3 = true; await new Promise(ok => setTimeout(ok, 1500));
  const u = new Set([...DESIGNS.map(d => cat.get(d.p).img), ...SCENES.flatMap(x => Lay.defaults(x.id, S.w, S.d, S.h).items.flatMap(i => files(i.k)))]);
  for (const f of u) await fetch(f, { priority: 'low' }).then(r => r.blob()).catch(() => {});
}

// óz panelin qosıw, atın ózgertiw, óshiriw
$('hideno').onclick = () => { const st = inStock(), a = PANELS.filter(x => !hid.has(x.id) && !(st[x.id] > 0)); a.forEach(x => hid.add(x.id)); setHid(); ui(); toast(`Складта жоқ ${a.length} панель өширилди. Торда ${PANELS.length - hid.size} панель қалды.`); };
$('hidesend').onclick = async () => {
  const url = hidLink(), n = hid.size;
  try { if (navigator.share) await navigator.share({ title: 'TAYHU 3D · панельлер дизими', text: `Усы силтемени басқа телефонда ашың: торда тек керекли панельлер қалады (${n} панель өширилген).`, url }); else { await navigator.clipboard.writeText(url); toast('Силтеме көширилди. Оны басқа телефонда ашың.'); } }
  catch (e) { if (e.name !== 'AbortError') toast('Силтеме көширилмеди. Қайта басып көриң.'); }
};
$('hideall').onclick = () => { const n = hid.size; hid.clear(); setHid(); ui(); toast(`${n} панель қайтарылды.`); };
const relist = p => { cells.delete(p.id); chips = null; shownFam = null; };
const MY = mineUI({ el, toast, list: () => PANELS.filter(p => p.mine), changed: () => KS.soon(),
  arrive: p => { PANELS.unshift(p); cat.set(p.id, p); relist(p); ui(); },   // basqa qurılmadan keldi: tańlanbaydı
  add: p => { PANELS.unshift(p); cat.set(p.id, p); relist(p); if (fam >= 0 && fam < FAM.length && fam !== p.f) fam = -1; ui(); choosePanel(p.id); cells.get(p.id)?.scrollIntoView({ block: 'end' }); },
  change: p => { relist(p); R?.forget(p); ui(); build(); },
  // óshken panel turǵan jerlerge ápiwayı panel qoyıladı; «Артқа» onı qaytara almaydı
  drop: p => { PANELS.splice(PANELS.indexOf(p), 1); cat.delete(p.id); relist(p); if (!PANELS[0].mine && fam === FAM.length) fam = -1; past.length = 0; cur = null; if (S.cut) S.cut = S.cut.replaceAll(p.id, 'b-224'); fixS(); ui(); build(); dropImg(p.img); R?.forget(p); } });
// joybarda óshirilgen panel bolsa
function fixS() { if (!cat.get(S.p)) S.p = 'b-340'; if (S.b && !cat.get(S.b)) S.b = ''; }
readHash();
try { O = new Pano($('pano')); } catch (e) { S.view = '3d'; $('m360').hidden = true; }
ui();
build().then(warm);
window.show3d = { S, get R() { return R; }, get O() { return O; }, get W() { return W; }, get busy() { return working || !$('busy').hidden; }, build, ui, spot, get tab() { return tab; }, setTab };

if (O) {
  O.onpick = p => { pick = p; choose(); };
  // súyrep atırǵanda tek súwret jańalanadı, qoyıp jibergende saqlanadı
  O.onlay = done => { if (!done) return; setLay(O.items.L); ui(); build(); };
}
$('edit').onclick = () => { setLay(layout()); tab = 'room'; ui(); build(); toast('Мебель, есик ямаса терезени басып таңлаң, соң сүйреп қойың.'); };
$('edbar').onclick = e => {
  const a = e.target.closest('button')?.dataset.a; if (!a || !pick) return;
  if (a === 'ok') { pick = null; return choose(); }
  const L = layout(); Lay.act(L, pick, a, S.h, portal()); if (a === 'del') pick = null; setLay(L); ui(); build();
};
$('led').onclick = () => { S.led = +!S.led; ui(); build(); };
$('night').onclick = () => { S.night = +!S.night; ui(); build(); };
$('tools').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (!v) return; if (foto()) O.view(v); else if (R) R.view(v, 0); lookLabel(); };
for (const [id, v] of [['m360', 'foto'], ['m3d', '3d'], ['mown', 'own']]) $(id).onclick = () => { S.view = v; ui(); build(); };
$('shot').onclick = async () => { if (foto() && O.ready) await O.full(); if (own()) { if (W?.photo) save(W.shot()); return; } if (foto()) { if (O.ready) save(O.shot(2400)); return; } if (R && !R.photoing) save(R.shot(2400)); };
$('share').onclick = async () => {
  const url = location.href; if (url.includes('b-my')) toast('Өз панелиңиз басқа адамда көринбейди: оған «Сүўрет» ти жибериң.');
  try { if (navigator.share) await navigator.share({ title: 'TAYHU 3D · ' + main().code, url }); else { await navigator.clipboard.writeText(url); toast(url.includes('b-my') ? 'Силтеме көширилди. Өз панелиңиз басқа адамда көринбейди: оған «Сүўрет» ти жибериң.' : 'Силтеме көширилди.'); } }
  catch (e) { if (e.name !== 'AbortError') toast('Силтемени браузер мәнзил қатарынан көшириң.'); }
};
/* ---------- telefon: Артқа, Түн, Сүўрет tómende; qalǵan túymeler «Меню» betinde ---------- */
const phone = matchMedia('(max-width:860px)');
const menu = on => { $('sheet').classList.toggle('open', on); $('shade').hidden = !on; $('moreb').setAttribute('aria-expanded', on); if (on) $('sheet').querySelector('button:not([hidden])')?.focus({ preventScroll: true }); };
function dock() {
  if (phone.matches) $('quick').prepend($('back'), $('night'), $('shot'));
  else { $('led').before($('back')); $('led').after($('night')); $('share').after($('shot')); menu(false); }
}
phone.addEventListener('change', dock); dock();
$('moreb').onclick = () => menu(!$('sheet').classList.contains('open'));
$('shade').onclick = () => menu(false);
$('sheet').addEventListener('click', e => { if (phone.matches && e.target.closest('button')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('sheet').classList.contains('open')) { menu(false); $('moreb').focus(); } });
$('full').onclick = () => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : $('stage').requestFullscreen?.())?.catch?.(() => {}); };
for (const k of ['w', 'd', 'h']) {
  const r = $(k + 'r'); [r.min, r.max] = SLD[k]; r.step = .02; r.value = S[k]; let f = 0;
  $(k).onchange = e => { typed(k, e.target); ui(); build(); };
  r.oninput = () => { S[k] = +(+r.value).toFixed(2); $(k).value = String(S[k]).replace('.', ','); if (W && k !== 'd') $('own' + k).value = $(k).value; count(); if (S.mix === 'cut' && !own() && !foto()) ui(); if (foto() && !f) f = requestAnimationFrame(() => { f = 0; buildFoto(); }); else if (own()) buildOwn(); };
  r.onchange = () => { ui(); build(); };
}
$('real').onclick = async () => {
  if (!R || R.photoing) return;
  $('prog').hidden = false; $('bar').style.width = '0';
  try {
    const url = await R.photo((k, c) => { $('bar').style.width = k * 100 + '%'; $('pt').textContent = c ? 'Таярланып атыр…' : 'Реал фото: ' + Math.round(k * 100) + '%'; });
    if (url) { $('pic').src = url; $('photo').showModal(); }
  } catch (e) { toast('Бул қурылмада реал фото шықпады. «Сүўрет» түймесин басың.'); }
  $('prog').hidden = true;
};
$('stop').onclick = () => R.stopPhoto && R.stopPhoto(true);
$('psave').onclick = () => save($('pic').src);
$('pclose').onclick = () => $('photo').close();
addEventListener('hashchange', () => { takeHid(); readHash(); ui(); build(); });

/* ---------- óz bólmem ---------- */
$('ownfirst').onclick = $('ownpick').onclick = () => $('ownfile').click();
$('ownfile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const url = URL.createObjectURL(f);
  try { await W.load(url); W.brush = false; W.box.classList.remove('brush'); ui(); await buildOwn(); toast('4 ноқатты дийўалдың мүйешлерине қойың, соң фотоның үстинде енин ҳәм бийиклигин жазың.'); }
  catch (x) { toast('Бул фото ашылмады. JPG ямаса PNG таңлаң.'); }
  URL.revokeObjectURL(url);
};
$('ownbrush').onclick = () => { W.brush = !W.brush; W.box.classList.toggle('brush', W.brush); ui(); if (W.brush) toast('Панель жаўып қалған мебельдиң үстин бармақ ямаса тышқан менен сыпырың.'); };
$('ownundo').onclick = () => { if (W.strokes.length) W.undo(); else toast('Қайтаратуғын нәрсе жоқ.'); };

/* ---------- salıstırıw: tap usı kórinis panelsiz ---------- */
const PLAIN = (() => { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.fillStyle = 'rgb(' + PR.bare.map(v => Math.round(255 * (1.055 * v ** (1 / 2.4) - .055))) + ')'; g.fillRect(0, 0, 8, 8); return c.toDataURL(); })();
$('cmp').onclick = async () => {
  let a, b;
  if (own()) { a = W.shot(); b = W.shot(0); }
  else {
    if (!O.ready || working) return; const my = ++job, k = 1800; wait(true); $('cmp').disabled = true; await O.full(); if (my !== job) return $('cmp').disabled = false; a = O.shot(k);
    try { const P = { img: PLAIN }; if (await O.show({ id: `${S.scene}-flat-${S.night ? 'n' : 'd'}`, p: P, b: P, mix: 'full', prof: 'bare', slat: S.s, floor: pol(), size: { w: S.w, d: S.d, h: S.h }, lay: laid() ? layout() : null }) && (await O.full(), my === job)) b = O.shot(k); } catch (e) { console.warn(e); }
    $('cmp').disabled = false; if (my !== job) return; await buildFoto(); if (!b) return toast('Салыстырыў ашылмады. Интернетти тексериң.');
  }
  $('cma').src = a; $('cmb').src = b; $('cmr').value = 50; $('cmr').oninput(); await Promise.all([$('cma').decode(), $('cmb').decode()]).catch(() => {}); $('cm').showModal();
};
$('cmr').oninput = () => $('cmr').parentNode.style.setProperty('--x', $('cmr').value + '%');
$('cmclose').onclick = () => $('cm').close();

/* ---------- smeta, joybarlar ---------- */
if (rates.price['b-342'] === undefined) rates.price['b-342'] = 240000;   // dúkan katalogındaǵı baha
const still = w => own() ? (W?.photo ? W.shot() : '') : foto() ? (O.ready ? O.shot(w) : '') : R ? R.shot(w) : '';
const title = () => main().code + ' · ' + (own() ? 'Өз бөлмем' : SCENES.find(x => x.id === S.scene).n), m1 = v => String(v).replace('.', ',');
const SM = smeta({ toast, client: () => client, image: () => still(1600) || main().sw, info: () => { const i = items(); return { items: i.list, area: i.area, title: title() + ' · ' + MIX.find(x => x.id === S.mix).n, size: own() ? `дийўал ${m1(S.w)} × ${m1(S.h)} м` : `бөлме ${m1(S.w)} × ${m1(S.d)} × ${m1(S.h)} м`, link: own() ? '' : location.href }; } });
const KS = kassa({ toast, more: async c => { await shelf(c, PROJ.shelf); await shelf(c, MY.shelf); }, size: () => [S.w, S.h], bill: () => { const b = SM.bill(); return { ...b, items: b.items.map(x => x.unit && x.unit !== 'дана' ? { ...x, name: `${x.name}, ${x.unit}` } : x), link: own() ? '' : location.hash }; },
  mats: () => [...PANELS.map(p => ({ id: p.id, name: p.code, note: FAM[p.f], sw: p.sw || p.img })), ...SLATS.map(s => ({ id: s.id, name: nameOf(s.id), note: 'Рейка', c: s.c })), ...Object.entries(Ceil.ITEMS).map(([id, [name, unit]]) => ({ id, name: `${name}, 1 ${unit}`, note: 'Натяжной потолок', c: '#f1efe9', serv: 1 }))],
  calc: a => plan(a.map((w, k) => ({ k, h: w.h, z: [{ m: w.id, x0: 0, x1: w.w }] })), stock, rates.cut).mats.map(m => ({ id: m.id, name: nameOf(m.id), n: m.n })),
  go: h => { if (own()) $('m360').click(); if (location.hash !== h) location.hash = h; } });
$('smord').onclick = () => { $('sm').close(); KS.order(); };
$('kassa').addEventListener('close', () => ui());   // склад өзгерген болыўы мүмкин
// телефонға орнатыў (бас экран белгиси): Android браузери усынса түйме шығады; iPhone-да — Safari «Бөлисиў → Бас экранға»
// kompyuterde de usı túyme: Chrome/Edge programmanı bólek ayna qılıp ornatadı hám rabochiy stolǵa belgisin qoyadı
const PC = !matchMedia('(pointer: coarse)').matches;
// рабочий столға / бас экранға шығарыў: түйме барқулла бар; браузер өзи сорай алмаса — қалай шығарыў керек екени көрсетиледи
const HOME = PC ? 'рабочий стол' : 'бас экран', ALONE = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, INSTK = 'tayhu3d-inst';
let instE = null;
function instSteps() {
  const u = navigator.userAgent, ios = /iPad|iPhone|iPod/.test(u) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  if (ios) return /CriOS|FxiOS|EdgiOS|YaBrowser/.test(u) ? ['Бул бетти Safari браузеринде ашың.', 'Төмендеги «Поделиться» (төртмүйештен шыққан стрелка) белгисин басың.', '«На экран „Домой“» ди таңлаң, соң «Добавить» ти басың.'] : ['Төмендеги «Поделиться» (төртмүйештен шыққан стрелка) белгисин басың.', 'Дизимди төменге айландырып, «На экран „Домой“» ди таңлаң.', 'Жоқарыдағы «Добавить» ти басың.'];
  if (/SamsungBrowser/.test(u)) return ['Төмендеги ≡ (үш сызық) менюди басың.', '«Добавить страницу в» ди таңлаң.', '«Главный экран» ды басың, соң «Добавить».'];
  if (/Android/.test(u) || !PC) return /YaBrowser/.test(u) ? ['Төмендеги ⋮ (үш ноқат) менюди басың.', '«Добавить ярлык» ты таңлаң.', '«Добавить» ти басың.'] : /Firefox/.test(u) ? ['Жоқарыдағы ⋮ (үш ноқат) менюди басың.', '«Добавить на домашний экран» ды таңлаң.', '«Добавить» ти басың.'] : ['Жоқарыдағы ⋮ (үш ноқат) менюди басың.', '«Добавить на гл. экран» ды таңлаң.', '«Установить» ды басың.'];
  if (/Firefox/.test(u)) return ['Firefox программаны рабочий столға шығара алмайды.', 'Бул бетти Google Chrome ямаса Microsoft Edge браузеринде ашың.', 'Сол жерде усы түймени қайта басың.'];
  if (/Edg\//.test(u)) return ['Жоқарыдағы ⋯ (үш ноқат) менюди басың.', '«Приложения» → «Установить этот сайт как приложение» ни таңлаң.', '«Установить» ды басың. Соң «Создать ярлык на рабочем столе» ге белги қойың.'];
  if (/YaBrowser|OPR\//.test(u)) return ['Бул браузер программаны толық орната алмайды.', 'Бул бетти Google Chrome ямаса Microsoft Edge браузеринде ашың.', 'Сол жерде усы түймени қайта басың.'];
  return ['Мәнзил қатарының оң жағындағы «Установить» (экран ҳәм стрелка) белгисин басың.', 'Ол жоқ болса: ⋮ (үш ноқат) → «Трансляция, сохранение и общий доступ» → «Установить страницу как приложение».', '«Установить» ды басың — белги рабочий столда пайда болады.'];
}
function instUI() {
  const b = $('inst'), hid = ALONE(); b.hidden = hid; b.textContent = PC ? 'Рабочий столға шығарыў' : 'Бас экранға шығарыў'; let seen = false; try { seen = !!localStorage.getItem(INSTK); } catch { seen = true; }
  $('instbar').hidden = hid || seen || !instE || document.querySelector('dialog[open]') != null; $('instbt').textContent = `TAYHU 3D программасын ${HOME}ға шығарыў`;
}
const instOff = () => { try { localStorage.setItem(INSTK, '1'); } catch { /* jeke rejim */ } $('instbar').hidden = true; };
async function instGo() {
  instOff(); const e = instE;
  if (e) { instE = null; try { e.prompt(); await e.userChoice; return; } catch (x) { console.warn(x); } }   // сораў бир рет ғана шығады; кейинги басыўда — қол менен шығарыў жолы
  $('insth2').textContent = `Программаны ${HOME}ға шығарыў`; $('instol').replaceChildren(...instSteps().map(t => el('li', {}, t))); $('insth').showModal();
}
$('inst').onclick = $('instgo').onclick = instGo; $('instx').onclick = instOff; $('instclose').onclick = () => $('insth').close();
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instE = e; instUI(); });
addEventListener('appinstalled', () => { instE = null; $('inst').hidden = true; instOff(); toast(PC ? 'Орнатылды. TAYHU 3D белгиси рабочий столда турады.' : 'Орнатылды. TAYHU 3D белгиси бас экранда турады.'); });
matchMedia('(display-mode: standalone)').addEventListener('change', instUI); instUI();
// складтағы сан iBox-тан өзи алынады: бет ашылғанда, бетке қайтқанда ҳәм ашық турғанда ҳәр 5 минутта (iBox-қа кирилген болса)
const ibSync = () => { if (!document.hidden) KS.sync().then(n => { if (n) ui(); }); };
setTimeout(ibSync, 1500); setInterval(ibSync, 300000); document.addEventListener('visibilitychange', ibSync);
mapUI({ plan: cutPlan, set: rates.cut, save: () => { const old = JSON.stringify(LEN); lens(); keep(); ui(); if (old !== JSON.stringify(LEN)) build(); }, price: id => rates.price[id] || 0, money, cat, name: nameOf, title: () => `${title()} · ${MIX.find(x => x.id === S.mix).n} · ${own() ? `дийўал ${m1(S.w)} × ${m1(S.h)} м` : `бөлме ${m1(S.w)} × ${m1(S.d)} × ${m1(S.h)} м`}`, show: p => { nums = true; hot = p.tag; numUI(); if (own()) return; const k = host(p.wall), x = (p.x + p.w / 2) / 1000 + (p.wall === 4 ? (S.w - Math.min(2.44, S.w - .3)) / 2 : 0); if (foto()) O.face(k, x, (p.y + p.h / 2) / 1000); else look(k); }, osts: k => cutPlan().osts.filter(o => o.k === k && o.d.put.length).map(o => ({ ...o, url: ostThumb(o) })), toast });
/* ---------- bólek nomerleri diywaldıń ústinde ---------- */
let nums = false, hot = '', nlast = '';
function numUI() { $('num').setAttribute('aria-pressed', nums); $('nums').hidden = !nums; nlast = ''; if (nums) requestAnimationFrame(ndraw); }
$('num').onclick = () => { nums = !nums; hot = ''; numUI(); };
function numList() {
  const c = cutPlan(), x4 = (S.w - Math.min(2.44, S.w - .3)) / 2, port = c.walls.some(w => w.k === 4), L = [];
  for (const p of c.plan.all) { if (lathWall(p.wall) || p.wall === CEIL) continue; const q = { k: host(p.wall), x: p.x / 1000, y: p.y / 1000, w: p.w / 1000, h: p.h / 1000, tag: p.tag, size: dims(p), room: gap(p), dep: p.real?.[4] || 0, kus: p.kus, rail: rail(p.id), at: seat(p) }; if (p.real) { const [a, b, X, Y] = p.real, f = v => X + (v - a) / (b - a) * (Y - X), e = q.x + q.w; q.x = f(q.x); q.w = f(e) - q.x; if (q.w < .02) continue; } else if (p.wall === 4) { q.x += x4; q.y += .08; } else if (port && !p.wall && q.x + q.w > x4 + .05 && q.x < S.w - x4 - .05) { if (q.x < x4) q.w = x4 - q.x; else { const e = q.x + q.w; q.x = S.w - x4; q.w = e - q.x; if (q.w < .05) continue; } } L.push(q); }
  for (const o of c.osts) for (const p of o.d.put) L.push({ k: o.k, x: o.x + p.x, y: p.y, w: p.w, h: p.h, tag: p.t.tag, size: dims({ w: p.w * 1000, h: p.h * 1000 }), kus: true });
  return L;
}
function ndraw() {
  if (!nums) return; requestAnimationFrame(ndraw); const box = $('nums'), ok = !mving && (own() ? W?.photo : foto() ? O.ready : R?.shown && R.dims);
  if (!ok) { if (nlast) { box.replaceChildren(); nlast = ''; } return; }
  const key = JSON.stringify([S.view, box.clientWidth, box.clientHeight, spot(0, 0, 0), spot(0, S.w, S.h), spot(2, 0, 1), ck, hot]); if (key === nlast) return; nlast = key;
  const vis = S.view === '3d' ? R.visOf(R.cam.position) : null, N = .15; let g = '', t = '', i = 0;
  for (const p of numList()) {
    if (own() && p.k || vis && !vis[p.k]) continue; const top = foto() && p.k ? S.h - .18 : S.h, y1 = Math.min(p.y + p.h, top); if (y1 - p.y < .03) continue;
    // artta qalǵan mýyeshler kesiledi: tereńlik diywal boylap tegis ózgeredi
    const C = [[p.x, p.y], [p.x + p.w, p.y], [p.x + p.w, y1], [p.x, y1]].map(v => [...v, own() ? 1 : spot(p.k, ...v, p.dep)[2]]), V = [];
    C.forEach((a, j) => { const b = C[(j + 1) % 4]; if (a[2] >= N) V.push(a); if (a[2] >= N !== b[2] >= N) { const f = (N - a[2]) / (b[2] - a[2]) * 1.0001; V.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } }); if (V.length < 3) continue;
    const Q = V.map(v => spot(p.k, v[0], v[1], p.dep)), xs = Q.map(v => v[0]), wd = Math.max(...xs) - Math.min(...xs); if (Math.max(...xs) < 0 || Math.min(...xs) > box.clientWidth) continue;
    const cx = V.reduce((s, v) => s + v[0], 0) / V.length, cy = V.reduce((s, v) => s + v[1], 0) / V.length, [x, y] = p.at && C.every(a => a[2] >= N) ? spot(p.k, p.x + p.at[0] / 1000, Math.min(p.y + p.at[1] / 1000, top - .05)) : spot(p.k, cx, p.kus || p.h < 1.5 ? cy : p.y + (y1 - p.y) * .72, p.dep), on = p.tag === hot, w = p.tag.length * 9 + 12, dy = p.kus && wd < w ? (i++ % 3 - 1) * 24 : 0;
    if (p.rail && !on && wd < w) continue; const cls = (p.kus && !p.rail ? 'kus' : '') + (on ? ' hot' : ''), z = on ? 4 : 0;
    g += `<polygon class="${cls}" points="${Q.map(v => v[0].toFixed(1) + ',' + v[1].toFixed(1)).join(' ')}"/>`; const Y = y + dy, ys = Q.map(v => v[1]), lo = Math.max(...ys), ht = lo - Math.min(...ys), sw = p.size.length * 7.2 + 12, f = v => v.toFixed(1), pill = (a, b, c, d) => `<rect x="${f(a)}" y="${f(b)}" width="${f(c)}" height="${d}" rx="6"/>`;
    // ólshemi nomerdiń astında; bólek pás bolsa — qasında, tar bolsa — tigine; sıymasa tek nomeri
    const [rw, rh] = p.room || [1, 1], aw = wd * rw, how = aw >= sw + 4 && ht >= 44 || on ? 2 : aw >= sw + w && ht >= 14 ? 1 : aw >= 20 && ht * rh >= sw + 40 ? 3 : 0, W2 = Math.max(w, sw);
    const s = `<g class="${cls}">` + (how === 2 ? pill(x - W2 / 2 - z, Y - 19 - z, W2 + 2 * z, 38 + 2 * z) + `<text x="${f(x)}" y="${f(Y - 3)}">${p.tag}</text><text class="mm" x="${f(x)}" y="${f(Y + 13)}">${p.size}</text>`
      : how === 1 ? pill(x - (w + sw - 8) / 2, Y - 11, w + sw - 8, 22) + `<text x="${f(x - (sw - 8) / 2)}" y="${f(Y + 5)}">${p.tag}</text><text class="mm" x="${f(x + (w - 8) / 2)}" y="${f(Y + 5)}">${p.size}</text>`
      : pill(x - w / 2, Y - 11, w, 22) + `<text x="${f(x)}" y="${f(Y + 5)}">${p.tag}</text>`) + (how === 3 ? (c => pill(x - 9, c - sw / 2, 18, f(sw)) + `<text class="mm" transform="translate(${f(x + 4.5)} ${f(c)}) rotate(-90)">${p.size}</text>`)(lo - Y > sw + 18 ? Y + 14 + sw / 2 : Y - 14 - sw / 2) : '') + '</g>'; t = on ? t + s : s + t;
  }
  box.innerHTML = `<svg>${g}${t}</svg>`;
}
const thumbs = new Map();
function ostThumb(o) { if (thumbs.has(o.key)) return thumbs.get(o.key); const m = new Map(), p = osts.get(o.key); for (const t of o.d.put) { const i = shots.get(t.t.id); if (i) m.set(t.t.id, i); } const full = o.d.put.every(t => m.has(t.t.id)), c = Ost.paint(o.d, m, cat, S.prof, 160, o.d.w / 1.22, o.d.h).toDataURL('image/jpeg', .85); if (full) thumbs.set(o.key, c); return c; }
// dizayn alınǵanda ornına burınǵı panel qaytadı, qońsı birdey bólekler birigedi
const whole = () => { const a = Cut.parse(S.mix === 'cut' ? S.cut : seed(own() && S.mix === 'all' ? 'full' : S.mix), cat), f = Cut.fit(a, S.w, S.d, S.h); return a.map((w, k) => { const z = []; if (own() && k) return w; f[k].z.forEach(q => { const o = Ost.read(q.m), m = o ? o.m : q.m, v = q.x1 - q.x0, l = z[z.length - 1]; if (l && l.m === m && l.t === (q.t || '') && (o || l.o)) { l.w += v; l.o = 1; } else z.push({ m, t: q.t || '', w: v, o: !!o }); }); return { h: w.h, z: z.map(({ m, t, w }) => ({ m, t, w })) }; }); };
// qaysı paneldi qaldıq penen almastırsa, bir list únemlenedi
function ostFind() {
  if (S.mix === 'panno') return { slots: [], left: 0, need: 1, why: 'Көлемли панноға қалдықтан дизайн әзирше исленбейди. Басқа дизайн түрин таңлаң.' };
  const a = whole(), fit = x => cutWalls(Cut.fit(x, S.w, S.d, S.h).map((w, k) => own() && k ? { ...w, z: [] } : w)), W0 = fit(a), P0 = plan(W0, stock, rates.cut), sum = P => P.mats.reduce((v, m) => v + (rail(m.id) ? 0 : m.n), 0), cost = P => P.mats.reduce((v, m) => v + m.n * (rates.price[m.id] || 0), 0), was = sum(P0), slots = [], out = { slots, left: 0, need: 0, was: ostAll()[0], flat: S.mix === 'portal' };
  if (!was) { out.why = 'Дийўалда бамбук панель жоқ. Алдын панель қойың.'; return out; }
  if (W0.every(w => w.h > 3.005)) { out.why = 'Дийўал 3 метрден бийик: бул жерде қалдықтан дизайн әзирше исленбейди.'; return out; }
  for (const w of W0) { let no = 0; w.z.forEach((q, i) => {
    if (!cat.get(q.m)?.code || w.h > 3.005) return; const D = q.x1 - q.x0, n = Math.max(1, Math.ceil(D / 1.22 - .0041));
    for (let j = 0; j < n; j++) {
      no++; const x0 = +(q.x0 + j * 1.22).toFixed(2), x1 = j < n - 1 ? +(x0 + 1.22).toFixed(2) : q.x1, v = x1 - x0; if (q.t || v < .3 || w.open.some(o => o.x < x1 && o.x + o.w > x0)) continue;
      const b = a.map(o => ({ h: o.h, z: o.z.map(e => ({ ...e })) })), at = b[w.k].z, mid = { m: 'x', t: '', w: v }; w.z.forEach((e, g) => { at[g].w = e.x1 - e.x0; });
      const parts = [j && { m: q.m, t: '', w: j * 1.22 }, mid, j < n - 1 && { m: q.m, t: '', w: q.x1 - x1 }].filter(Boolean); at.splice(i, 1, ...parts); if (at.length > Cut.MAXZ) continue;
      const zi = i + (j ? 1 : 0); mid.m = ''; const P = plan(fit(b), stock, rates.cut), now = sum(P), left = Ost.left({ mats: P.mats.filter(m => !rail(m.id)) }), need = v * w.h; if (now >= was) continue;
      if (!out.need || left / need > out.left / out.need) Object.assign(out, { left, need });
      const ways = left < need * .3 ? [] : Ost.ways(P, rates.cut.kerf, v, w.h, q.m, rail); if (ways.length) slots.push({ k: w.k, no, x: x0, w: +v.toFixed(3), h: w.h, L: w.L, open: w.open, P, a: b, zi, ways, was, now, money: cost(P0) - cost(P), mid: -Math.abs((x0 + x1) / 2 - w.L / 2) / w.L });
    }
  }); }
  if (!out.need) out.need = 1.22 * S.h;
  const v = s => (s.ways[0].full ? 10 : 6 * s.ways[0].cover) + (s.was - s.now) + (s.k ? 0 : 1) + s.mid; slots.sort((x, y) => v(y) - v(x)); slots.splice(8); return out;
}
ostUI({ el, cat, toast, money, find: ostFind, prof: () => S.prof,
  deal: (s, w, st) => { const id = w.id(st); return { id, s, L: s.L, H: S.h, h: s.h, open: s.open, x: s.x, pieces: s.P.all.filter(p => p.wall === s.k), d: Ost.deal(id, s.w, s.h, Ost.offcuts(s.P, rates.cut.kerf, ...Ost.size(id, s.w), rail)) }; },
  imgs: async r => { const m = new Map(); await Promise.all([...new Set([...r.d.used, ...r.pieces].map(p => p.id))].filter(id => !rail(id)).map(async id => m.set(id, await source(cat.get(id), '')))); m.forEach((v, k) => shots.set(k, v)); return m; },
  put: r => { const { a, k, zi } = r.s; a[k].z[zi].m = r.id; mving = false; pick = null; S.cut = Cut.format(a); S.mix = 'cut'; sel = [k, zi]; ui(); build().then(() => look(k)); look(k); },
  drop: () => { S.cut = Cut.format(whole()); sel = [sel[0], 0]; if (!Cut.parse(S.cut, cat)[sel[0]].z.length) sel = [0, 0]; ui(); build(); } });
function look(k) { if (foto() && O.ready) O.look(k); else if (S.view === '3d' && R?.shown) R.view('wall', k); }
const small = async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = 240; c.height = 160; const k = Math.max(240 / i.width, 160 / i.height); c.getContext('2d').drawImage(i, 120 - i.width * k / 2, 80 - i.height * k / 2, i.width * k, i.height * k); return c.toDataURL('image/jpeg', .8); };
const PROJ = projects({
  toast, changed: () => KS.soon(), cloud: () => KS.on(), cloudOn: () => KS.link(), name: () => client.name || title(),
  pack: async () => ({ S: { ...S }, own: own() ? W?.data() : null, client: { ...client }, sum: SM.total(), thumb: await small(still(720) || main().sw) }),
  open: async p => { Object.assign(S, { cut: '', pn: '', lay: '', n: '', nb: '', m: '', mb: '' }, p.S); fixS(); if (S.cut) S.cut = Cut.format(Cut.parse(S.cut, cat)); past.length = 0; cur = null; sel = [0, 0]; pick = null; if (S.view === 'foto' && !O) S.view = '3d'; client = { ...blank(), ...p.client }; if (p.own) { W ||= new Own($('own'), null, wallSize); $('own').hidden = false; await W.load(p.own.photo, p.own.q, p.own.strokes); W.brush = false; W.box.classList.remove('brush'); } ui(); await build(); past.length = 0; cur = snap(); backs(); }
});
