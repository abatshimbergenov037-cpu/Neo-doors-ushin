/* KARDAR — bir betlik sayt.
 *   1) Bas bet: bet sıpırılǵanda esik ashıladı, jaqtı shıǵadı hám kóriwshi shourumǵa «kirip» ketedi.
 *   2) Katalog: hár seriya — bir zal, esikler diywal boylap qatar turadı (kardar/doors/NN.jpg, tools/kardar_doors.py jasaydı).
 *   3) Esikti basqanda úlken súwreti hám baylanıs túymeleri ashıladı.
 * Esikler ../js/items.js faylınan, telefon hám siltemeler config.js faylınan alınadı. Eki til: qaraqalpaqsha hám orıssha. */
(() => {
  'use strict';
  const C = window.KARDAR || {};
  const IT = window.NEO_ITEMS || [];
  const CUT = window.KARDAR_DOORS || { h: 640, w: {} };
  const BASE = '../';
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };

  /* ---------------- texts ---------------- */
  const ruModels = n => { const a = n % 10, b = n % 100; return `${n} ${a === 1 && b !== 11 ? 'модель' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'модели' : 'моделей'}`; };
  const T = {
    qq: {
      title: 'KARDAR — esikler hám dárwazalar zavodtıń ózinen',
      call: 'Qońıraw etiw', dm: "Direct'ke jazıw", map: 'Kartada kóriw',
      h1: 'Esikler hám dárwazalar zavodtıń ózinen',
      lead: 'Sirtqi hám ishki esikler, dárwazalar, endi natyajnoy potoloklar da.',
      hint: 'Tómen sıpırıń — esik ashıladı',
      toCatalog: 'Katalogtı kóriw', toIg: 'Instagramda kóriw',
      enterH: 'Shourumǵa xosh keldińiz', enterP: 'Esikler, dárwazalar hám natyajnoy potoloklar — bir jerde.',
      l1h: 'Esikler', l1p: 'Sirtqi hám ishki esikler, 71 model. Hámmesi tómendegi katalogta.',
      l2h: 'Dárwazalar', l2p: 'Úy hám háwli ushın dárwazalar. Islengen jumıslardı Instagramda kóresiz.',
      l3h: 'Natyajnoy potoloklar', l3p: 'Jańa baǵdar. Úlgilerin shourumda hám Instagramda kóresiz.',
      catH: 'Esikler katalogı',
      catSub: 'Hár zalda bir seriya. Esikti basıń — úlken súwreti ashıladı, sol jerden baxasın sorasańız boladı.',
      count: n => `${n} model`, left: 'Shepke', right: 'Ońǵa',
      payH: 'Rossiya esikleri bólip tólewge', payP: 'Shártlerin telefonnan yamasa shourumda bilesiz.', payBtn: 'Shártlerin soraw',
      conH: 'Shourumǵa keliń yamasa qońıraw etiń',
      dAsk: 'Baxasın hám múddetin sorań:',
      dNote: 'Direct ashılǵanda model atı kóshirilgen boladı — xabarǵa qoyıp jiberiń.',
      copied: 'Model atı kóshirildi — xabarǵa qoyıń',
      model: c => `Model ${c}`, ent: 'Sirtqi esik', int: s => `Ishki esik, ${s} seriyası`,
      msg: n => `Sálem! KARDAR saytınan: «${n}» esigi qızıqtırdı. Baxası qansha?`,
      hello: 'Sálem! KARDAR saytınan jazıp atırman.',
      close: 'Jabıw', prev: 'Aldıńǵı esik', next: 'Keyingi esik', photo: n => `${n} — esik súwreti`
    },
    ru: {
      title: 'KARDAR — двери и ворота от завода',
      call: 'Позвонить', dm: 'Написать в Direct', map: 'Показать на карте',
      h1: 'Двери и ворота прямо от завода',
      lead: 'Входные и межкомнатные двери, ворота, а теперь и натяжные потолки.',
      hint: 'Листайте вниз — дверь откроется',
      toCatalog: 'Смотреть каталог', toIg: 'Смотреть в Instagram',
      enterH: 'Добро пожаловать в шоурум', enterP: 'Двери, ворота и натяжные потолки — в одном месте.',
      l1h: 'Двери', l1p: 'Входные и межкомнатные двери, 71 модель. Все они — в каталоге ниже.',
      l2h: 'Ворота', l2p: 'Ворота для дома и двора. Готовые работы смотрите в Instagram.',
      l3h: 'Натяжные потолки', l3p: 'Новое направление. Образцы — в шоуруме и в Instagram.',
      catH: 'Каталог дверей',
      catSub: 'В каждом зале — одна серия. Нажмите на дверь — откроется большое фото, там же можно спросить цену.',
      count: ruModels, left: 'Влево', right: 'Вправо',
      payH: 'Российские двери в рассрочку', payP: 'Условия узнайте по телефону или в шоуруме.', payBtn: 'Узнать условия',
      conH: 'Приезжайте в шоурум или позвоните',
      dAsk: 'Узнайте цену и срок:',
      dNote: 'Название модели уже скопировано — вставьте его в сообщение в Direct.',
      copied: 'Название модели скопировано — вставьте в сообщение',
      model: c => `Модель ${c}`, ent: 'Входная дверь', int: s => `Межкомнатная дверь, серия ${s}`,
      msg: n => `Здравствуйте! С сайта KARDAR: интересует дверь «${n}». Сколько стоит?`,
      hello: 'Здравствуйте! Пишу с сайта KARDAR.',
      close: 'Закрыть', prev: 'Предыдущая дверь', next: 'Следующая дверь', photo: n => `${n} — фото двери`
    }
  };
  const SER = [
    { k: 'entrance', qq: 'Sirtqi esikler', ru: 'Входные двери', dark: true },
    { k: 'rossiya-krashenye', qq: 'Rossiya krashenye', ru: 'Российские крашеные' },
    { k: 'eko-shpon', qq: 'Eko shpon', ru: 'Экошпон' },
    { k: 'mestnye-krashenye', qq: 'Mestnye krashenye', ru: 'Местные крашеные' },
    { k: 'bella', qq: 'Bella', ru: 'Bella' },
    { k: 'skinovyy', qq: 'Skinovyy', ru: 'Скиновые' }
  ];
  /* Russian descriptions of the entrance doors, by item number (items.js keeps the Karakalpak ones) */
  const SPEC_RU = {
    1: 'Зелёный цвет, электронный замок', 2: 'Антрацит, двухцветный линейный декор', 3: 'Антрацит, штриховой декор',
    4: 'Сочетание чёрного и ореха', 5: 'Орех, геометрический раскрой', 6: 'Светлое дерево, чёрная фрезерованная полоса',
    7: 'Коричневое дерево, фрезерованные полосы', 8: 'Двустворчатая, классические панели', 9: 'Тёмно-коричневое дерево, классические панели',
    10: 'Антрацит, наклонные металлические полосы', 11: 'Двустворчатая, классические панели', 12: 'Премиум, бронзовый цвет, декор «роза», фрамуга',
    13: 'Двустворчатая, фрамуга с ромбами', 14: 'С фрамугой, геометрический дизайн', 15: 'Антрацит, минималистичная фрезеровка',
    16: 'Орех, чёрная фрезеровка и золотая ручка', 17: 'Матовая стеклянная панель, чёрная рама', 18: 'Антрацит, диагональный линейный декор',
    19: 'Двустворчатая, стекло с ромбами', 20: 'Стеклянная панель в готическом стиле'
  };

  /* ---------------- language ---------------- */
  const LKEY = 'kardar-lang';
  let lang = 'qq';
  try {
    const saved = localStorage.getItem(LKEY);
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'ru' || q === 'qq') lang = q;
    else if (saved === 'ru' || saved === 'qq') lang = saved;
    else if (/^ru\b/i.test(navigator.language || '')) lang = 'ru';
  } catch (e) { /* private mode */ }
  const t = k => T[lang][k];

  /* ---------------- doors ---------------- */
  const isEnt = i => i.s === 'entrance';
  const serName = i => (SER.find(s => s.k === i.s) || {})[lang] || '';
  const nameOf = i => isEnt(i) ? t('model')(i.code) : i.code;
  const typeOf = i => isEnt(i) ? t('ent') : t('int')(serName(i));
  // items.js: "Sirtqi esik, jasıl reń, …" — the type has its own line, so it is dropped from the description
  const specOf = i => !isEnt(i) ? '' : lang === 'ru' ? (SPEC_RU[i.n] || '') : i.spec.replace(/^(Premium |Eki qanatlı )?sirtqi esik,\s*/i, (m, p) => p ? p.trim() + ', ' : '').replace(/^./, c => c.toUpperCase());
  const full = i => BASE + i.img;
  const cut = i => 'doors/' + String(i.n).padStart(2, '0') + '.jpg?v=2'; // raise v when the doors are cut again: phones keep the old files

  /* ---------------- contacts ---------------- */
  const digits = s => String(s || '').replace(/\D/g, '');
  const PHONE = '+' + (digits(C.phone) || '998912653377');
  const PHONE_TXT = C.phoneText || PHONE;
  const IG = String(C.instagram || 'kardar_showroom').replace(/^@/, '');
  const TG = String(C.telegram || '').trim().replace(/^@/, '');
  const WA = digits(C.whatsapp);
  const tgLink = txt => (/^\+?\d[\d\s-]{8,}$/.test(TG) ? 'https://t.me/+' + digits(TG) : 'https://t.me/' + encodeURIComponent(TG)) + '?text=' + encodeURIComponent(txt);
  const waLink = txt => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(txt);

  const toastEl = $('#toast');
  let toastTimer = 0;
  const toast = msg => {
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 3200);
  };
  const copy = txt => { try { return navigator.clipboard.writeText(txt).then(() => true, () => false); } catch (e) { return Promise.resolve(false); } };

  /* ---------------- hero: the door opens as the page scrolls ---------------- */
  const hero = $('.hero'), stage = $('#stage'), scene = $('#scene'), flood = $('#flood');
  const walk = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const AJAR = 11, OPEN = 84; // degrees: after the page loads, and fully open
  let range = 1, floodK = 1, ajar = 0, queued = false;
  const measure = () => {
    range = Math.max(1, hero.offsetHeight - stage.offsetHeight);
    // the doorway's centre on the stage (the zoom keeps it in place)
    const cx = scene.offsetLeft + scene.offsetWidth * .4821, cy = scene.offsetTop + scene.offsetHeight * .5507;
    stage.style.setProperty('--cx', cx.toFixed(1) + 'px'); stage.style.setProperty('--cy', cy.toFixed(1) + 'px');
    const far = Math.hypot(Math.max(cx, stage.offsetWidth - cx), Math.max(cy, stage.offsetHeight - cy));
    floodK = far / .38; // the flood is solid up to 40% of its radius: at the end the solid part covers the stage
    stage.style.setProperty('--persp', Math.round(scene.offsetWidth * .43 * 4.4) + 'px');
  };
  const paint = () => {
    queued = false;
    const p = clamp(-hero.getBoundingClientRect().top / range);
    if (walk) {
      const open = ease(p / .5);
      const st = stage.style;
      st.setProperty('--ang', Math.max(ajar, open * OPEN).toFixed(2) + 'deg');
      st.setProperty('--lit', Math.max(ajar / OPEN, open).toFixed(3));
      st.setProperty('--zoom', (1 + ease((p - .18) / .82) * 1.5).toFixed(4));
      const f = clamp((p - .46) / .5) ** 2 * floodK;
      st.setProperty('--flood', f.toFixed(1) + 'px');
      flood.style.opacity = f > 1 ? 1 : 0;
      st.setProperty('--txt', (1 - clamp(p / .22)).toFixed(3));
    }
    // the bar is clear over the dark scene and solid from the moment the light takes over
    document.body.classList.toggle('in-hero', walk ? p < .74 : hero.getBoundingClientRect().bottom > 70);
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  if (walk) {
    root.classList.add('walk');
    stage.classList.add('intro'); // the door closed, then it swings ajar by itself: something is behind it
    stage.style.setProperty('--ang', '0deg'); stage.style.setProperty('--lit', '0');
    setTimeout(() => { ajar = AJAR; paint(); setTimeout(() => stage.classList.remove('intro'), 1600); }, 500);
  }
  measure();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); onScroll(); });
  addEventListener('load', () => { measure(); onScroll(); });

  /* ---------------- catalog: one hall for each series ---------------- */
  const halls = $('#halls'), jump = $('#jump');
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
  const renderHalls = () => {
    const groups = SER.map(s => ({ s, list: IT.filter(i => i.s === s.k) })).filter(g => g.list.length);
    jump.innerHTML = groups.map(g => `<a href="#zal-${g.s.k}">${esc(g.s[lang])}<b>${g.list.length}</b></a>`).join('');
    halls.innerHTML = groups.map(g => `<section class="hall${g.s.dark ? ' dark' : ''}" id="zal-${g.s.k}" aria-labelledby="zh-${g.s.k}">
      <div class="wrap hall-head">
        <h3 id="zh-${g.s.k}">${esc(g.s[lang])}</h3><span class="cnt">${esc(t('count')(g.list.length))}</span>
        <div class="arrows"><button class="arr" type="button" data-dir="-1" aria-label="${esc(t('left'))}">${arrow(-1)}</button><button class="arr" type="button" data-dir="1" aria-label="${esc(t('right'))}">${arrow(1)}</button></div>
      </div>
      <div class="rail"><div class="rail-in">${g.list.map(i => `<button class="stand" type="button" data-n="${i.n}">
        <span class="pic"><img src="${cut(i)}" width="${CUT.w[i.n] || 300}" height="${CUT.h}" alt="${esc(t('photo')(nameOf(i)))}" loading="lazy" decoding="async"></span>
        <span class="plate">${esc(nameOf(i))}</span></button>`).join('')}</div></div>
    </section>`).join('');
    $$('.rail', halls).forEach(syncArrows);
  };
  // the arrows of a hall: off at the end of its wall
  function syncArrows(rail) {
    const [l, r] = $$('.arr', rail.parentNode);
    if (!l) return;
    l.disabled = rail.scrollLeft < 4;
    r.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 4;
  }
  halls.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('rail')) syncArrows(e.target); }, true);
  halls.addEventListener('click', e => {
    const a = e.target.closest('.arr');
    if (a) {
      const rail = $('.rail', a.closest('.hall'));
      rail.scrollBy({ left: +a.dataset.dir * rail.clientWidth * .8, behavior: walk ? 'smooth' : 'auto' });
      return;
    }
    const b = e.target.closest('.stand');
    if (b) openDoor(IT.findIndex(i => i.n === +b.dataset.n));
  });
  jump.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    const el = $(a.getAttribute('href')); if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: walk ? 'smooth' : 'auto', block: 'start' });
  });

  /* ---------------- door dialog ---------------- */
  const dlg = $('#dlg');
  let cur = -1;
  const msgOf = i => t('msg')(nameOf(i));
  const setHash = h => { try { history.replaceState(null, '', location.pathname + location.search + h); } catch (e) { /* ignore */ } };
  const fillDialog = () => {
    const i = IT[cur]; if (!i) return;
    const img = $('#dImg');
    img.src = full(i); img.alt = t('photo')(nameOf(i));
    $('#dName').textContent = nameOf(i);
    $('#dType').textContent = typeOf(i);
    $('#dSpec').textContent = specOf(i);
    const tg = $('#dTg'), wa = $('#dWa');
    tg.hidden = !TG; if (TG) tg.href = tgLink(msgOf(i));
    wa.hidden = !WA; if (WA) wa.href = waLink(msgOf(i));
  };
  function openDoor(x) {
    if (x < 0) return;
    cur = x; fillDialog();
    if (!dlg.open) dlg.showModal();
    setHash('#esik-' + IT[cur].n);
  }
  const step = d => { cur = (cur + d + IT.length) % IT.length; fillDialog(); setHash('#esik-' + IT[cur].n); };
  $('#dClose').addEventListener('click', () => dlg.close());
  $('#dPrev').addEventListener('click', () => step(-1));
  $('#dNext').addEventListener('click', () => step(1));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // the backdrop
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); });
  dlg.addEventListener('close', () => {
    setHash('');
    const b = IT[cur] && $(`.stand[data-n="${IT[cur].n}"]`, halls);
    if (b) b.focus({ preventScroll: true });
  });
  // Direct cannot be opened with a ready text: the model's name goes to the clipboard instead
  $('#dDm').addEventListener('click', () => { const i = IT[cur]; if (i) copy(msgOf(i)).then(ok => ok && toast(t('copied'))); });

  /* ---------------- page texts ---------------- */
  const apply = () => {
    root.lang = lang === 'ru' ? 'ru' : 'kaa-Latn';
    document.title = t('title');
    $$('[data-t]').forEach(el => { const v = t(el.dataset.t); if (typeof v === 'string') el.textContent = v; });
    $$('[data-t-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.tLabel)));
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    $('#dClose').setAttribute('aria-label', t('close'));
    $('#dPrev').setAttribute('aria-label', t('prev'));
    $('#dNext').setAttribute('aria-label', t('next'));
    const addr = C.address && C.address[lang], hours = C.hours && C.hours[lang];
    $('#cAddr').hidden = !addr; $('#cAddr').textContent = addr || '';
    $('#cHours').hidden = !hours; $('#cHours').textContent = hours || '';
    const tg = $('#cTg'), wa = $('#cWa');
    tg.hidden = !TG; if (TG) tg.href = tgLink(t('hello'));
    wa.hidden = !WA; if (WA) wa.href = waLink(t('hello'));
    renderHalls();
    if (dlg.open) fillDialog();
  };
  $('.lang').addEventListener('click', e => {
    const b = e.target.closest('button[data-lang]'); if (!b || b.dataset.lang === lang) return;
    lang = b.dataset.lang;
    try { localStorage.setItem(LKEY, lang); } catch (err) { /* private mode */ }
    apply();
  });

  /* ---------------- start ---------------- */
  $$('[data-phone]').forEach(a => { a.href = 'tel:' + PHONE; });
  $$('[data-phone-text]').forEach(el => { el.textContent = PHONE_TXT; });
  $$('[data-ig]').forEach(a => { a.href = 'https://www.instagram.com/' + encodeURIComponent(IG) + '/'; if (a.closest('.foot')) a.textContent = '@' + IG; });
  $$('[data-dm], #dDm').forEach(a => { a.href = 'https://ig.me/m/' + encodeURIComponent(IG); });
  const map = $('#cMap'); if (C.map) map.href = C.map; else map.hidden = true;
  $('#year').textContent = new Date().getFullYear();
  apply();
  paint();
  // a link to one door: …/kardar/#esik-12
  const m = /^#esik-(\d+)$/.exec(location.hash);
  if (m) openDoor(IT.findIndex(i => i.n === +m[1]));
})();
