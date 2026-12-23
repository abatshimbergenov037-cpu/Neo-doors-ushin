/* TAYHU 3D — «Qaldıqtan dizayn» terezesi */
import { STYLES, SIZES, paint, cutS, left } from './ost.js';
const $ = id => document.getElementById(id), m2 = v => v.toFixed(2).replace('.', ',') + ' м²', m1 = v => v.toFixed(2).replace('.', ',');
export function ostUI(ctx) {
  const { el } = ctx, st = { k: -1, s: 'c', n: 0 }; let r = null, my = 0;
  const chips = (box, list, cur, f) => $(box).replaceChildren(...list.map(([v, t, off]) => { const b = el('button', { type: 'button', disabled: !!off, onclick: () => { f(v); draw(); } }, t); b.setAttribute('aria-pressed', v === cur); return b; }));
  function draw() {
    const I = ctx.info(); r = ctx.try(st.k, st.s, st.n); const id = ++my;
    chips('odw', ctx.walls.map((n, k) => [k, `${k + 1}-дийўал, ${n}${I.full[k] ? ' (панель орнына)' : ''}`]), st.k, v => { st.k = v; });
    chips('ods', STYLES, st.s, v => { st.s = v; }); chips('odz', [[0, 'Өзи таңлайды'], ...SIZES.map(n => [n, `${Math.round(cutS(n) / 10)} см`])], st.n, v => { st.n = v; });
    $('oddel').hidden = !I.was; $('odput').disabled = !r.d; $('odn').replaceChildren(); $('odpic').replaceChildren(); const note = [];
    if (r.none) note.push('Бул дийўалдан басқа панель жоқ, сонлықтан қалдық та жоқ. Басқа дийўалды таңлаң.');
    else if (!r.d) note.push(st.n ? 'Қалдықтан бундай тақташа шықпайды. Кишисин ямаса «Өзи таңлайды» ны басың.' : 'Қалдық жүдә аз: дизайн шықпайды.');
    else {
      const T = r.d.put.filter(q => q.t.h === q.t.w && r.d.n), B = r.d.put.length - T.length, li = (a, b) => el('li', {}, el('span', {}, a), el('b', {}, b));
      $('odn').replaceChildren(li('Дизайнның өлшеми', `${m1(r.b.w)} × ${m1(r.b.h)} м`), ...(T.length ? [li(`Тақташа ${T[0].t.w} × ${T[0].t.h} мм`, `${T.length} дана`)] : []), ...(B ? [li(`Рейка бөлеги 160 × ${r.b.b * 10} мм`, `${B} дана`)] : []), li('Улыўма қалдық', m2(r.left)), li('Дизайнға кетеди', m2(r.d.area)), li('Соңында қалғаны', m2(Math.max(0, r.left - r.d.area))));
      if (I.flat) note.push('3D портал жалпақ панельге айланады: қалдық соған қарап есапланған.'); if (I.full[st.k]) note.push(`${st.k + 1}-дийўалдың ҳәзирги панели алынады.`);
      note.push('Қойғаннан соң қайсы листтен қандай тақташа кесилетуғыны «Кесиў картасы» нда жасыл болып турады.');
      ctx.imgs(r.d).then(m => { if (id === my) $('odpic').replaceChildren(wall(r, m)); }).catch(() => { if (id === my) ctx.toast('Панель сүўрети жүкленбеди. Интернетти тексериң.'); });
    }
    // dizayn shıqpasa, sebebi súwrettiń ornında jazıladı
    if (!r.d) $('odpic').replaceChildren(el('p', { className: 'odno' }, note.shift() + (r.none || st.n ? '' : ` Қалдық тек ${m2(Math.max(0, r.left))}: панельлер дийўалға дәл сыйып тур.` + (I.flat ? ' 3D портал жалпақ панель болып есапланды.' : ''))));
    $('odh').textContent = note.join(' ');
  }
  // diywaldıń sızılması: panno, esik-ayna
  function wall({ L, H, open, d, b }, m) {
    const c = document.createElement('canvas'), k = 1500 / L, g = c.getContext('2d'); c.width = 1500; c.height = Math.round(H * k); g.fillStyle = '#ece7de'; g.fillRect(0, 0, c.width, c.height);
    const p = paint(d, m, ctx.cat, ctx.prof(), k, d.w / 1.22, d.h); g.drawImage(p, b.x0 * k, c.height - d.h * k, d.w * k, d.h * k);
    for (const o of open) { const a = [o.x * k, c.height - (o.y + o.h) * k, o.w * k, o.h * k]; g.fillStyle = '#fbfaf7'; g.fillRect(...a); g.strokeStyle = '#8b8073'; g.lineWidth = 4; g.strokeRect(...a); }
    g.fillStyle = '#b9ab98'; g.fillRect(0, c.height - 4, c.width, 4); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Қалдықтан жыйналған дизайн'); return c;
  }
  $('ost').onclick = () => {
    if (ctx.own()) return ctx.toast('«Өз бөлмем» де тек бир дийўал бар. Қалдықтан дизайн ушын 360° фото ямаса 3D көринисти ашың.');
    const I = ctx.info(); if (I.was) st.k = I.was.k; else { const e = [2, 1, 3, 0].filter(k => !I.full[k]).map(k => ctx.try(k, st.s, 0)).filter(x => x.d).sort((a, b) => b.b.score - a.b.score)[0]; st.k = e ? e.k : 2; } st.n = 0;
    draw(); $('od').showModal(); $('od').scrollTop = 0;
  };
  $('odclose').onclick = () => $('od').close();
  $('oddel').onclick = () => { $('od').close(); ctx.drop(); };
  $('odput').onclick = () => { if (!r?.d) return; $('od').close(); ctx.put(r); ctx.toast('Қалдықтан дизайн дийўалға қойылды.'); };
}
