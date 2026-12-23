/* TAYHU 3D — «Qaldıqtan dizayn» terezesi: 1 panel únemlenedi */
import { STYLES, paint } from './ost.js';
const $ = id => document.getElementById(id), m1 = v => v.toFixed(2).replace('.', ','), m2 = v => m1(v) + ' м²';
// ctx: {find()→{slots,left,need,flat}, deal(slot,way,style), imgs, …}
export function ostUI(ctx) {
  const { el } = ctx; let F = null, st = { i: 0, w: 0, s: 'c' }, r = null, my = 0;
  const chips = (box, list, cur, f) => { $(box).replaceChildren(...list.map(([v, t]) => { const b = el('button', { type: 'button', onclick: () => { f(v); draw(); } }, t); b.setAttribute('aria-pressed', v === cur); return b; })); $(box + 'b').hidden = list.length < 2; };
  function draw() {
    const id = ++my, S = F.slots[st.i]; $('oddel').hidden = !F.was; $('odput').disabled = !S; $('odn').replaceChildren(); $('odpic').replaceChildren(); $('odh').textContent = ''; r = null;
    chips('odw', F.slots.map((s, i) => [i, `${s.k + 1}-дийўал, ${s.no}-панель`]), st.i, v => { st.i = v; st.w = 0; });
    if (!S) {
      chips('ods', [], 0); chips('odz', [], 0);
      $('odpic').replaceChildren(el('p', { className: 'odno' }, F.why || `Қалдық жетпейди. Бир панельдиң орны ${m2(F.need)}, ал қалған листлерден ${m2(F.left)} қалдық шығады. ${F.left < .05 ? 'Панельлер дийўалға дәл сыйып тур, ысырап жоқ.' : `Және ${m2(Math.max(0, F.need - F.left))} керек, ямаса бөлеклери жүдә майда.`} Көбирек дийўалға панель қойылса (мысалы, «Барлық дийўал»), қалдық та көбейеди.`)); return;
    }
    const W = S.ways[st.w]; r = ctx.deal(S, W, st.s); const t = r.d.put[0].t, li = (a, b, c = '') => el('li', { className: c }, el('span', {}, a), el('b', {}, b)), cm = v => String(Math.round(v / 10));
    chips('odz', S.ways.map((w, i) => [i, `${w.n * w.r} бөлек, ${cm(S.w * 1000 / w.n)} × ${cm(w.h)} см${w.full ? '' : ', арасы ашық'}`]), st.w, v => { st.w = v; }); chips('ods', new Set(r.d.used.map(t => t.id)).size > 1 ? STYLES : [], st.s, v => { st.s = v; });
    $('odn').replaceChildren(li('Алдын', `${S.was} лист`), li('Енди', `${S.now} лист`), li('Үнем', `${S.was - S.now} панель` + (S.money ? ` · ${ctx.money(S.money)} сум` : ''), 'all'), li('Қалдықтан бөлек', `${r.d.put.length} дана, ${Math.max(t.w, t.h)} × ${Math.min(t.w, t.h)} мм`), li('Орын жабылады', `${Math.round(r.d.cover * 100)}%`));
    $('odh').textContent = [r.d.full ? '' : 'Қалдық орынды толық жаппайды, сонлықтан бөлеклер тең аралық пенен қойылады, арасында дийўалдың өзи көринеди.', F.flat ? '3D портал жалпақ панельге айланады: есап соған қарап исленген.' : '', 'Қайсы листтен кесилетуғыны «Кесиў картасы» нда жасыл болып турады.'].filter(Boolean).join(' ');
    ctx.imgs(r).then(m => { if (id === my) $('odpic').replaceChildren(wall(r, m)); }).catch(() => { if (id === my) ctx.toast('Панель сүўрети жүкленбеди. Интернетти тексериң.'); });
  }
  // diywaldıń sızılması: qalǵan paneller, dizayn, esik-ayna
  function wall({ L, H, h, open, d, x, pieces }, m) {
    const c = document.createElement('canvas'), k = 1500 / L, g = c.getContext('2d'); c.width = 1500; c.height = Math.round(H * k); g.fillStyle = '#e9e4da'; g.fillRect(0, 0, c.width, c.height);
    for (const p of pieces) { const a = [p.x / 1000 * k, c.height - (p.y + p.h) / 1000 * k, p.w / 1000 * k, p.h / 1000 * k], im = m.get(p.id), q = ctx.cat.get(p.id); if (im) g.drawImage(im, 0, im.height * Math.max(0, 1 - p.h / 3000), im.width * p.w / 1220, im.height * Math.min(1, p.h / 3000), ...a); else { g.fillStyle = q.c; g.fillRect(...a); g.fillStyle = '#2a1c12'; for (let i = 0; i < 4; i++) g.fillRect(a[0] + a[2] * (i + .66) / 4, a[1], a[2] * .08, a[3]); } if (im) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.strokeRect(...a); } }
    g.drawImage(paint(d, m, ctx.cat, ctx.prof(), k, d.w / 1.22, d.h), x * k, c.height - h * k, d.w * k, h * k);
    for (const o of open) { const a = [o.x * k, c.height - (o.y + o.h) * k, o.w * k, o.h * k]; g.fillStyle = '#fbfaf7'; g.fillRect(...a); g.strokeStyle = '#8b8073'; g.lineWidth = 4; g.strokeRect(...a); }
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Қалдықтан жыйналған дизайн'); return c;
  }
  $('ost').onclick = () => { F = ctx.find(); st = { i: 0, w: 0, s: 'c' }; draw(); $('od').showModal(); $('od').scrollTop = 0; };
  $('odclose').onclick = () => $('od').close();
  $('oddel').onclick = () => { $('od').close(); ctx.drop(); };
  $('odput').onclick = () => { if (!r) return; $('od').close(); ctx.put(r); ctx.toast(`${F.slots[st.i].was - F.slots[st.i].now} панель үнемленди: орнына қалдықтан дизайн қойылды.`); };
}
