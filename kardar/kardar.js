/* KARDAR — bir betlik sayt: til almastırıw (qaraqalpaqsha / orıssha), esikler katalogı, esik aynası.
 * Esikler ../js/items.js faylınan alınadı (súwretleri ../img/doors, kishi núsqaları ../img/thumbs).
 * Telefon hám siltemeler: config.js. */
(() => {
  'use strict';
  const C = window.KARDAR || {};
  const IT = window.NEO_ITEMS || [];
  const BASE = '../';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- texts ---------------- */
  const T = {
    qq: {
      title: 'KARDAR — esikler hám dárwazalar zavodtıń ózinen',
      call: 'Qońıraw etiw', dm: "Direct'ke jazıw", map: 'Kartada kóriw',
      h1: 'Esikler hám dárwazalar zavodtıń ózinen',
      lead: 'Sirtqi hám ishki esikler, dárwazalar, endi natyajnoy potoloklar da. Shourumǵa keliń yamasa qońıraw etiń.',
      toCatalog: 'Katalogtı kóriw', toIg: 'Instagramda kóriw',
      measure: 'Esik ornınıń enin hám biyikligin aytıń — baxasın aytamız.',
      heroAlt: 'Antratsit reńli sirtqi esik, eni hám biyikligi ólshem sızıqları menen',
      dimH: 'biyikligi', dimW: 'eni',
      linesH: 'Bizde ne bar',
      l1h: 'Esikler', l1p: 'Sirtqi hám ishki esikler, 71 model. Súwretleri tómendegi katalogta.',
      l2h: 'Dárwazalar', l2p: 'Úy hám háwli ushın dárwazalar. Islengen jumıslardı Instagramda kóresiz.',
      l3h: 'Natyajnoy potoloklar', l3p: 'Jańa baǵdar. Úlgilerin shourumda hám Instagramda kóresiz.',
      catH: 'Esikler katalogı',
      catSub: 'Esikti basıń — úlken súwreti ashıladı, sol jerden baxasın sorasańız boladı.',
      all: 'Hámmesi', more: n => `Jáne ${n} esikti kórsetiw`,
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
      lead: 'Входные и межкомнатные двери, ворота, а теперь и натяжные потолки. Приезжайте в шоурум или позвоните.',
      toCatalog: 'Смотреть каталог', toIg: 'Смотреть в Instagram',
      measure: 'Назовите ширину и высоту проёма — скажем цену.',
      heroAlt: 'Входная дверь цвета антрацит с размерными линиями ширины и высоты',
      dimH: 'высота', dimW: 'ширина',
      linesH: 'Что у нас есть',
      l1h: 'Двери', l1p: 'Входные и межкомнатные двери, 71 модель. Фотографии — в каталоге ниже.',
      l2h: 'Ворота', l2p: 'Ворота для дома и двора. Готовые работы смотрите в Instagram.',
      l3h: 'Натяжные потолки', l3p: 'Новое направление. Образцы — в шоуруме и в Instagram.',
      catH: 'Каталог дверей',
      catSub: 'Нажмите на дверь — откроется большое фото, там же можно спросить цену.',
      all: 'Все', more: n => `Показать ещё ${n}`,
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
    { k: 'entrance', qq: 'Sirtqi esikler', ru: 'Входные' },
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
  // items.js: "Sirtqi esik, jasıl reń, …" — the type is shown on its own line, so drop it from the description
  const specOf = i => !isEnt(i) ? '' : lang === 'ru' ? (SPEC_RU[i.n] || '') : i.spec.replace(/^(Premium |Eki qanatlı )?sirtqi esik,\s*/i, (m, p) => p ? p.trim() + ', ' : '').replace(/^./, c => c.toUpperCase());
  const full = i => BASE + i.img;
  const thumb = i => BASE + i.img.replace('img/doors/', 'img/thumbs/');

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

  /* ---------------- catalog ---------------- */
  // two full rows on the widest grid (5 columns), whole rows on the 2, 3 and 4 column ones
  const STEP = matchMedia('(min-width: 1100px)').matches ? 10 : 12;
  let filter = 'all', shown = STEP, list = IT, cur = -1;
  const grid = $('#grid'), chips = $('#chips'), more = $('#more');

  const renderChips = () => {
    const btn = (k, label, n) => `<button class="chip" type="button" data-k="${k}" aria-pressed="${filter === k}">${esc(label)}<b>${n}</b></button>`;
    chips.innerHTML = btn('all', t('all'), IT.length) + SER.map(s => {
      const n = IT.filter(i => i.s === s.k).length;
      return n ? btn(s.k, s[lang], n) : '';
    }).join('');
  };
  const renderGrid = () => {
    list = filter === 'all' ? IT : IT.filter(i => i.s === filter);
    grid.innerHTML = list.slice(0, shown).map((i, x) => `<button class="door" type="button" data-x="${x}">
      <span class="ph"><img src="${thumb(i)}" srcset="${thumb(i)} 240w, ${full(i)} 700w" sizes="(min-width: 1100px) 220px, (min-width: 860px) 24vw, (min-width: 560px) 31vw, 46vw" alt="${esc(t('photo')(nameOf(i)))}" loading="lazy" decoding="async" width="240" height="360"></span>
      <span class="nm">${esc(nameOf(i))}</span><span class="ty">${esc(typeOf(i))}</span></button>`).join('');
    const rest = list.length - shown;
    more.hidden = rest <= 0;
    if (rest > 0) more.textContent = t('more')(rest);
  };
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    filter = b.dataset.k; shown = STEP;
    renderChips(); renderGrid();
  });
  more.addEventListener('click', () => {
    const first = shown;
    shown = list.length; renderGrid();
    const next = $(`.door[data-x="${first}"]`, grid);
    if (next) next.focus({ preventScroll: true });
  });

  /* ---------------- door dialog ---------------- */
  const dlg = $('#dlg');
  const msgOf = i => t('msg')(nameOf(i));
  const fillDialog = () => {
    const i = list[cur]; if (!i) return;
    const img = $('#dImg');
    img.src = full(i); img.alt = t('photo')(nameOf(i));
    $('#dName').textContent = nameOf(i);
    $('#dType').textContent = typeOf(i);
    $('#dSpec').textContent = specOf(i);
    const tg = $('#dTg'), wa = $('#dWa');
    tg.hidden = !TG; if (TG) tg.href = tgLink(msgOf(i));
    wa.hidden = !WA; if (WA) wa.href = waLink(msgOf(i));
    const many = list.length > 1;
    $('#dPrev').hidden = $('#dNext').hidden = !many;
  };
  const openDoor = x => {
    cur = x; fillDialog();
    if (!dlg.open) dlg.showModal();
    try { history.replaceState(null, '', '#esik-' + list[cur].n); } catch (e) { /* ignore */ }
  };
  const step = d => { cur = (cur + d + list.length) % list.length; fillDialog(); try { history.replaceState(null, '', '#esik-' + list[cur].n); } catch (e) { /* ignore */ } };
  grid.addEventListener('click', e => { const b = e.target.closest('.door'); if (b) openDoor(+b.dataset.x); });
  $('#dClose').addEventListener('click', () => dlg.close());
  $('#dPrev').addEventListener('click', () => step(-1));
  $('#dNext').addEventListener('click', () => step(1));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // the backdrop
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); });
  dlg.addEventListener('close', () => {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    const b = $(`.door[data-x="${cur}"]`, grid); if (b) b.focus({ preventScroll: true });
  });
  // Direct cannot be opened with a ready text: put the model's name on the clipboard instead
  $('#dDm').addEventListener('click', () => { const i = list[cur]; if (i) copy(msgOf(i)).then(ok => ok && toast(t('copied'))); });

  /* ---------------- page texts ---------------- */
  const apply = () => {
    document.documentElement.lang = lang === 'ru' ? 'ru' : 'kaa-Latn';
    document.title = t('title');
    $$('[data-t]').forEach(el => { const v = t(el.dataset.t); if (typeof v === 'string') el.textContent = v; });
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
    renderChips(); renderGrid();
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
  // a link to one door: …/kardar/#esik-12
  const m = /^#esik-(\d+)$/.exec(location.hash);
  if (m) {
    const x = IT.findIndex(i => i.n === +m[1]);
    if (x > -1) { shown = Math.max(shown, IT.length); renderGrid(); openDoor(x); }
  }
})();
