/* Neo Doors — Склад: iBox «Анализ остатков» есабатын көриў программасы */
(() => {
  'use strict';
  const P = window.SkladParse;
  // claude.ai ишинде (iframe) файл жүклеп алыў ҳәм басып шығарыў ислемейди
  const FRAMED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  // satiw.html: сатыўшылар ушын нусқа — тек саны ҳәм сатыў баҳасы; кириўи ҳәм мағлыўматы бөлек сақланады
  // esik.html: сол нусқаның тек есиклер бөлими — кириўи ҳәм мағлыўматы «Баҳалар» менен бир
  const MODE = document.documentElement.dataset.mode || '';
  // laminat.html: сондай бет, тек ламинат, подложка ҳәм плинтус
  const LAM = MODE === 'lam';
  const DOOR = MODE === 'door' || LAM; // бөлек категориялар бети: «Есиклер» ямаса «Ламинат»
  const SFX = LAM ? 'lam' : 'door', PSUF = LAM ? '.lam' : ''; // текстлер ҳәм сақлаў гилтлери
  const SALE = MODE === 'sale' || DOOR;
  const NS = SALE ? 'satiw.' : 'sklad.';
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- тиллер ---------- */
  const L = {
    kk: {
      app: 'Склад', load: 'Жаңалаў', settings: 'Сазлаўлар', install: 'Орнатыў',
      tab_items: 'Товарлар', tab_groups: 'Категориялар', tab_changes: 'Өзгерислер',
      search: 'Товар, артикул, категория излеў…', clear: 'Тазалаў',
      all_f: '{f}: ҳәммеси', none_v: '— бос —',
      st_all: 'Ҳәммеси', st_ok: 'Бар', st_low: 'Аз қалған', st_out: 'Жоқ', st_chg: 'Өзгергенлер',
      sort: 'Тәртип', sort_name: 'Аты бойынша', sort_qty_d: 'Саны: көптен', sort_qty_a: 'Саны: азынан',
      sort_cost: 'Өзиндик баҳасы', sort_rev: 'Түсим', sort_delta: 'Өзгерис',
      csv: 'Excel', print: 'Басып шығарыў',
      f_name: 'Товар', f_qty: 'Складта', f_sku: 'Артикул', f_barcode: 'Штрихкод', f_unit: 'Бирлик',
      f_cat: 'Категория', f_group: 'Топар', f_brand: 'Бренд', f_store: 'Склад',
      s_cost: 'Өзиндик баҳасы', s_avg: 'Орташа өзиндик баҳа', s_revenue: 'Күтилген түсим', s_price: 'Сатыў баҳасы',
      sh_cost: 'Өзиндик', sh_avg: 'Орташа', sh_revenue: 'Түсим', sh_price: 'Баҳа',
      k_pos: 'Позиция', k_pos_s: 'товар түри', k_of: '{n} ишинен', k_qty: 'Жәми саны', k_cost: 'Өзиндик баҳасы',
      k_rev: 'Күтилген түсим', k_low: 'Аз қалған', k_out: 'Жоқ (0)', k_usd: '≈ {v} USD барлығы', k_show: 'көрсетиў',
      nothing: 'Ҳеш нәрсе табылмады.', reset: 'Фильтрди алып таслаў',
      new: 'жаңа', sub: '{n} товар · {d}', rep: 'есабат {d}',
      e_title: 'iBox складын қолайлы көриў',
      e_lead: 'iBox-тағы «Анализ остатков» есабаты усы жерде қолайлы көринеди: излеў, фильтр, категориялар бойынша жәми, не келди ҳәм не кетти.',
      e_s1: 'iBox-та <b>Отчеты → Анализ остатков</b> бетин ашың.',
      e_s2: 'Керек болса <b>Склад</b> ямаса <b>Категория</b> фильтрин қойың.',
      e_s3: 'Оң жақ жоқарыдағы <b>⋮</b> түймесин басып, есабатты <b>Excel</b> етип жүклеп алың.',
      e_s4: 'Сол файлды усы жерге таслаң ямаса <b>Файл таңлаў</b> түймесин басың.',
      e_pick: 'Файл таңлаў', e_paste: 'Кестени қойыў',
      e_formats: 'Excel (.xlsx), CSV ямаса iBox-тан көширилген кесте',
      e_priv: 'Мағлыўматлар тек усы қурылмада сақланады, ҳеш жерге жиберилмейди.',
      drop: 'Файлды усы жерге таслаң',
      p_title: 'Кестени қойыў',
      p_hint: 'iBox-тағы кестени тышқан менен белгилеп көшириң (Ctrl+C), кейин усы қутыға қойың (Ctrl+V). Тек экранда көринген қатарлар көширилиўи мүмкин — толық дизим ушын Excel файл жақсырақ.',
      p_ph: 'Усы жерге қойың…', pasted: 'көширилген кесте',
      ok_import: '{n} товар жүкленди', ok_cmp: 'алдыңғы жүклеў менен салыстырылды',
      warn_qty: '«На складе» бағанасы табылмады — санлар 0 болып көринеди',
      err_format: 'Файлды оқый алмадым. iBox-тан Excel (.xlsx) ямаса CSV етип жүклеп алың.',
      err_xls: 'Бул ески .xls формат. Файлды Excel-де ашып, .xlsx етип сақлаң.',
      'err_no-header': 'Кесте баслығы табылмады (Товар, На складе…). Бул «Анализ остатков» есабатыма?',
      err_empty: 'Файлда товар табылмады.',
      'err_old-browser': 'Браузер ески. Chrome ямаса Safari-диң жаңа нусқасын қолланың.',
      set_rate: 'Доллар курсы', set_rate_h: '1 USD неше UZS. Жәми баҳаны бир валютада көрсетиў ушын.',
      set_low: '«Аз қалған» шеги', set_low_h: 'Саны усы саннан аз ямаса тең болса, товар «аз қалған» болып белгиленеди.',
      set_lang: 'Тил', set_data: 'Мағлыўмат', set_file: 'Файл', set_at: 'Жүкленди', set_cols: 'Танылған бағаналар',
      set_extra: 'Басқа бағаналар', set_prev: 'Алдыңғы жүклеў', set_none: 'жоқ',
      set_clear: 'Мағлыўматты өшириў', set_clear_q: 'Жүкленген мағлыўматлар бул қурылмадан өшириледи. Даўам етесизбе?',
      set_ios: 'iPhone: Safari-де «Бөлисиў» → «На экран Домой» басың — программа телефонда белгише болып турады.',
      close: 'Жабыў', copy: 'Көширип алыў', copied: 'Көширилди',
      d_prev: 'Алдыңғы жүклеўде ({d}): {v}', d_new: 'Жаңа товар — алдыңғы жүклеўде жоқ еди.',
      d_gone: 'Бул товар жаңа есабатта жоқ (таўсылған ямаса өширилген).',
      g_by: 'Топарлаў', g_pos: '{n} позиция', g_nofacet: 'Файлда категория, топар ямаса бренд бағанасы жоқ.',
      ch_none_t: 'Өзгерислерди көриў ушын еки жүклеў керек',
      ch_none: 'Келеси сапары iBox-тан жаңа есабат жүклегениңизде, программа оны ҳәзиргиси менен салыстырып, қайсы товар келгенин, қайсысы сатылғанын (азайғанын) көрсетеди.',
      ch_all: 'Ҳәммеси', ch_in: 'Көбейди', ch_out: 'Азайды', ch_new: 'Жаңа', ch_gone: 'Шықты',
      ch_nochg: 'Еки жүклеў арасында өзгерис жоқ.', ch_items: '{n} позиция',
      pr_title: 'Склад қалдықлары', pr_count: 'Санаў', busy: 'Оқып атырман…',
      x_title: 'Excel-ге шығарыў', x_hint: '{n} товар (ҳәзирги излеў ҳәм фильтр бойынша). Кестени көширип Excel-ге қойың (Ctrl+V) ямаса CSV файл етип жүклеп алың.',
      x_copy: 'Кестени көширип алыў', x_file: 'CSV файл жүклеп алыў', x_copied: 'Кесте көширилди — Excel-ге қойың',
      x_fail: 'Көширилмеди. Браузер рухсат бермеди.',
      set_clear_ok: 'Аўа, өшириў', set_clear_no: 'Бийкар етиў',
      ib_connect: 'iBox-қа жалғаў',
      ib_lead: 'iBox логин ҳәм паролиңиз бенен бир рет кириң — товарлар өзи жүкленеди ҳәм программаны ашқан сайын жаңаланып турады.',
      ib_or: 'ямаса Excel файл арқалы жүклеў',
      ib_login: 'Логин', ib_login_ph: 'E-mail ямаса телефон', ib_pass: 'Парол', ib_host: 'iBox адреси',
      ib_enter: 'Кириў', ib_busy: 'iBox-тан алып атырман…', ib_wait: 'Кирип атырман…',
      ib_priv: 'Парол сақланбайды. Усы қурылмада тек кириў белгиси (токен) сақланады, товарлар тиккелей iBox-тан алынады.',
      ib_ok: 'iBox-тан {n} товар алынды', ib_fil_t: 'Филиалды таңлаң',
      ib_user: 'Пайдаланыўшы', ib_fil: 'Филиал', ib_last: 'Ақырғы жаңалаў',
      ib_auto: 'Ашқанда өзи жаңалансын', ib_every: 'Өзи жаңалаў', ib_every_h: 'Программа ашылғанда ҳәм ашық турғанда iBox-тан өзи жаңаланады.',
      ev_0: 'Өширилген — тек «Жаңалаў» түймеси', ev_1: 'Ҳәр минутта', ev_2: 'Ҳәр 2 минутта', ev_5: 'Ҳәр 5 минутта', ev_15: 'Ҳәр 15 минутта',
      ib_sync: 'Ҳәзир жаңалаў', ib_out: 'Шығыў', ib_file: 'Файлдан жүклеў',
      ib_off: 'Жалғанбаған. Жалғасаңыз, товарлар iBox-тан өзи алынады.',
      ib_framed: 'iBox-қа жалғаў бул жерде ислемейди — программаның сайттағы нусқасын ашың.',
      ib_relogin: 'Қайта кириў', ib_upd: 'iBox-тан жаңалаў', ib_now: 'iBox · {d}',
      ib_e_login: 'Логин ямаса парол қәте.',
      ib_e_auth: 'iBox-қа кириў мүддети питти — қайта кириң.',
      ib_e_net: 'iBox-қа жетип болмады. Интернетти тексериң.',
      ib_e_timeout: 'iBox узақ жуўап бермеди. Кейинирек қайта көриң.',
      ib_e_perm: 'Бул пайдаланыўшыға «Анализ остатков» есабатына рухсат жоқ.',
      ib_e_pay: 'iBox жазылыўы төленбеген.',
      ib_e_http: 'iBox қәтелик қайтарды ({s}).',
      ib_e_shape: 'iBox жуўабы танылмады. Әзирше Excel файл арқалы жүклең.',
      ib_e_empty: 'iBox-тан бирде-бир товар келмеди.',
      ib_e_host: 'Адрес «атыңыз.ibox.io» түринде болыўы керек.',
      wh_all: 'Барлық складлар', wh_by: 'Складлар бойынша',
      ph_btn: 'Телефонда', ph_title: 'Телефонда ашыў', ph_inst_t: 'Телефонға орнатыў',
      ph_scan: 'Телефонның камерасын QR-кодқа тутың ҳәм шыққан сілтемени басың — программа телефонда ашылады.',
      ph_link: 'Ямаса сілтемени телефонға жибериң (Telegram, SMS):', ph_copy: 'Сілтемени көшириў', ph_share: 'Жибериў', ph_copied: 'Сілтеме көширилди',
      ph_then: 'Телефонда ашқаннан кейин оны орнатың — программа экранда белгише болып турады ҳәм қосымша сыяқлы ашылады.',
      ph_inst: 'Орнатқаннан кейин программа телефон экранында белгише болып турады ҳәм қосымша сыяқлы ашылады.',
      ph_android: '<b>Android:</b> «Орнатыў» түймесин басың. Түйме болмаса — Chrome-да жоқарыдағы <b>⋮</b> → «<b>Добавить на главный экран</b>» ямаса «<b>Установить приложение</b>».',
      ph_ios: '<b>iPhone:</b> Safari-де төмендеги <b>Бөлисиў</b> белгисин (қутыдан жоқарыға стрелка) басың → «<b>На экран «Домой»</b>» → «<b>Добавить</b>».',
      ph_ios_safari: 'iPhone-да бул тек <b>Safari</b> браузеринде ислейди — сілтемени Safari-де ашың.',
      ph_done: 'Программа телефонға орнатылған.', ph_sale: 'Сатыўшылар ушын «Баҳалар» бети', ph_open: 'Телефонда ашыў ҳәм орнатыў',
      app_sale: 'Баҳалар', e_title_sale: 'Товарлар ҳәм баҳалар', pr_title_sale: 'Товарлар ҳәм баҳалар',
      e_lead_sale: 'Складтағы товарлардың саны ҳәм сатыў баҳасы: излеў, категория ҳәм склад бойынша таңлаў.',
      sort_price_d: 'Баҳасы: қымбаттан', pr_price: 'Баҳа',
      pt: 'Баҳа түри', pt_h: 'Сатыў баҳасы усы баҳа түри бойынша көрсетиледи.',
      pt_none: 'iBox сатыў баҳа түрин бермеди — сазлаўлардан баҳа түрин таңлаң.',
      sale_link: 'Сатыўшылар ушын нусқа', sale_link_h: 'Тек товар саны ҳәм сатыў баҳасы көринеди, өзиндик баҳа ҳәм жәми суммалар көринбейди. Сатыўшы ҳеш нәрсе өзгерте алмайды: бул бетке тек көриў рухсаты бар бөлек iBox аккаунты менен кириледи.',
      ch_none_ib: 'Программа ҳәр күнниң ақырғы жаңалаўын есте сақлайды. Ертеңнен баслап бул жерде кеше менен салыстырғанда не келгени ҳәм не сатылғаны көринеди.',
      ib_ro: 'Программа iBox-қа ҳеш нәрсе жазбайды ҳәм өзгертпейди — тек оқыйды.',
      ib_ro_sale: 'Бул бетке тек көриў рухсаты бар iBox аккаунты менен кириледи. Сатыўшы бул жерде де, iBox-та да ҳеш нәрсе өзгерте алмайды.',
      ib_e_ro: 'Бул аккаунт iBox-та өзгерис кирите алады (сатыў, өшириў, баҳа өзгертиў). «{p}» бетине тек көриў рухсаты бар аккаунт пенен кириледи.',
      ro_how: 'Сатыўшыға iBox-та бөлек пайдаланыўшы ашың ҳәм оған тек «Просмотр» белгиленген роль бериң («Анализ остатков» есабатын көриў жеткиликли).',
      ro_unk: 'рухсатлар белгисиз',
      ro_owner: 'Бул өз аккаунтыңыз болса: усы қурылмада «Склад» бетине кириң — бул бет сол кириў менен өзи ашылады.',
      ro_owner_l: 'Ийеси болсаңыз — өз аккаунтыңыз бенен <a href="./">«Склад» бетине</a> кириң: усы қурылмада бул бет сол кириўди өзи алады.',
      ib_own: 'Усы қурылмадағы «Склад» бетиниң кириўи қолланылды (ийесиниң қурылмасы). Сатыўшылардың телефонында бөлек тек көриў аккаунты керек.',
      app_door: 'Есиклер', e_title_door: 'Есиклер', pr_title_door: 'Есиклер',
      e_lead_door: 'Тек главный склад: есиклер ҳәм оларға керекли товарлар, ҳәр категория бөлек — саны ҳәм сатыў баҳасы.',
      mw: 'Склад', mw_h: 'Бул бетте тек усы склад көринеди.', mw_none: 'Главный склад табылмады — складты таңлаң:',
      dg_all: 'Ҳәммеси', dg_none: 'Бул категориялар iBox-та табылмады: {c}.', dg_have: 'iBox-тағы категориялар: {c}.',
      door_link: '«Есиклер» бети',
      door_link_h: 'Тек главный склад: ДВЕРИ НАРУЖНЫЕ, ДВЕРИ МЕЖ-КОМ, замок, петля, коробка, наличник, планка, добор ҳәм пена — ҳәр бири бөлек, саны ҳәм сатыў баҳасы. Кириўи «Баҳалар» бети менен бир.',
      ph_door: '«Есиклер» бети',
      app_lam: 'Ламинат', e_title_lam: 'Ламинат', pr_title_lam: 'Ламинат',
      e_lead_lam: 'Тек главный склад: ламинат, подложка ҳәм плинтус, ҳәр бири бөлек — саны ҳәм сатыў баҳасы.',
      lam_link: '«Ламинат» бети', ph_lam: '«Ламинат» бети',
      lam_link_h: 'Тек главный склад: ЛАМИНАТ, ПОДЛОЖКА ҳәм ПЛИНТУС — ҳәр бири бөлек, саны ҳәм сатыў баҳасы. Кириўи «Баҳалар» бети менен бир.',
      dg_other: 'Бул складта жоқ. Басқа складларда бар — таңлаң:',
      dl_btn: 'Жүклеп алыў', dl_title: 'Телефонға жүклеп алыў', dl_hide: 'Кейин',
      dl_bar: '«{a}» программасын телефонға жүклеп алың — экранда белгише болып турады ҳәм бирден ашылады.',
      dl_inapp: 'Бул бет <b>{b}</b> ишинде ашылған — бул жерде жүклеп алыў ислемейди. Алдын <b>Chrome</b>-да ашың: төмендеги түймени басың ямаса жоқарыдағы <b>⋮</b> → «<b>Открыть в браузере</b>» (Chrome).',
      dl_chrome: 'Chrome-да ашыў', dl_link: 'Болмаса сілтемени көширип, Chrome-ға қойың:',
      dl_inapp_ios: 'Бул бет <b>{b}</b> ишинде ашылған. <b>⋯</b> ямаса {s} белгисин басып, «<b>Открыть в Safari</b>» таңлаң, кейин Safari-де:',
      dl_and: 'Chrome-да жоқарыдағы <b>⋮</b> менюди басың → «<b>Установить приложение</b>» ямаса «<b>Добавить на главный экран</b>» → «<b>Установить</b>».',
      dl_sam: 'Samsung Internet-те төмендеги <b>≡</b> менюди басың → «<b>Добавить страницу на</b>» → «<b>Главный экран</b>».',
      dl_ios: 'Safari-де төменде {s} белгисин басың (қутыдан жоқарыға стрелка) → «<b>На экран «Домой»</b>» → «<b>Добавить</b>».',
      dl_after: 'Кейин программаны телефон экранындағы «<b>{a}</b>» белгисинен ашың. Интернет болмаса да ақырғы мағлыўматлар көринеди.',
      dl_ios_login: 'iPhone-да белгиден биринши рет ашқанда iBox-қа бир рет қайта кириў керек болыўы мүмкин.',
      dl_ok: 'Жүклеп алынды — программа экранда «{a}» белгиси болып тур.', dl_app: 'басқа қосымша',
    },
    ru: {
      app: 'Склад', load: 'Обновить', settings: 'Настройки', install: 'Установить',
      tab_items: 'Товары', tab_groups: 'Категории', tab_changes: 'Изменения',
      search: 'Поиск: товар, артикул, категория…', clear: 'Очистить',
      all_f: '{f}: все', none_v: '— пусто —',
      st_all: 'Все', st_ok: 'Есть', st_low: 'Мало', st_out: 'Нет', st_chg: 'Изменились',
      sort: 'Сортировка', sort_name: 'По названию', sort_qty_d: 'Кол-во: больше', sort_qty_a: 'Кол-во: меньше',
      sort_cost: 'Себестоимость', sort_rev: 'Выручка', sort_delta: 'Изменение',
      csv: 'Excel', print: 'Печать',
      f_name: 'Товар', f_qty: 'На складе', f_sku: 'Артикул', f_barcode: 'Штрихкод', f_unit: 'Ед.',
      f_cat: 'Категория', f_group: 'Группа', f_brand: 'Бренд', f_store: 'Склад',
      s_cost: 'Сумма себестоимости', s_avg: 'Средняя себестоимость', s_revenue: 'Ожидаемая выручка', s_price: 'Цена продажи',
      sh_cost: 'Себест.', sh_avg: 'Сред.', sh_revenue: 'Выручка', sh_price: 'Цена',
      k_pos: 'Позиций', k_pos_s: 'видов товара', k_of: 'из {n}', k_qty: 'Всего штук', k_cost: 'Себестоимость',
      k_rev: 'Ожидаемая выручка', k_low: 'Мало осталось', k_out: 'Нет (0)', k_usd: '≈ {v} USD всего', k_show: 'показать',
      nothing: 'Ничего не найдено.', reset: 'Сбросить фильтры',
      new: 'новый', sub: '{n} товаров · {d}', rep: 'отчёт {d}',
      e_title: 'Удобный просмотр склада iBox',
      e_lead: 'Отчёт «Анализ остатков» из iBox в удобном виде: поиск, фильтры, итоги по категориям, что пришло и что ушло.',
      e_s1: 'Откройте в iBox <b>Отчеты → Анализ остатков</b>.',
      e_s2: 'При необходимости выберите <b>Склад</b> или <b>Категорию</b>.',
      e_s3: 'Нажмите <b>⋮</b> справа вверху и скачайте отчёт в <b>Excel</b>.',
      e_s4: 'Перетащите файл сюда или нажмите <b>Выбрать файл</b>.',
      e_pick: 'Выбрать файл', e_paste: 'Вставить таблицу',
      e_formats: 'Excel (.xlsx), CSV или таблица, скопированная из iBox',
      e_priv: 'Данные хранятся только на этом устройстве и никуда не отправляются.',
      drop: 'Отпустите файл здесь',
      p_title: 'Вставить таблицу',
      p_hint: 'Выделите таблицу в iBox и скопируйте (Ctrl+C), затем вставьте сюда (Ctrl+V). Копируются только видимые строки — для полного списка лучше файл Excel.',
      p_ph: 'Вставьте сюда…', pasted: 'скопированная таблица',
      ok_import: 'Загружено товаров: {n}', ok_cmp: 'сравнено с прошлой загрузкой',
      warn_qty: 'Колонка «На складе» не найдена — количество будет 0',
      err_format: 'Не удалось прочитать файл. Скачайте из iBox в Excel (.xlsx) или CSV.',
      err_xls: 'Это старый формат .xls. Откройте файл в Excel и сохраните как .xlsx.',
      'err_no-header': 'Не найдена шапка таблицы (Товар, На складе…). Это отчёт «Анализ остатков»?',
      err_empty: 'В файле не найдено товаров.',
      'err_old-browser': 'Браузер устарел. Используйте свежий Chrome или Safari.',
      set_rate: 'Курс доллара', set_rate_h: 'Сколько UZS за 1 USD. Для итогов в одной валюте.',
      set_low: 'Порог «мало»', set_low_h: 'Товар помечается «мало», если количество меньше или равно этому числу.',
      set_lang: 'Язык', set_data: 'Данные', set_file: 'Файл', set_at: 'Загружено', set_cols: 'Распознанные колонки',
      set_extra: 'Другие колонки', set_prev: 'Прошлая загрузка', set_none: 'нет',
      set_clear: 'Удалить данные', set_clear_q: 'Загруженные данные будут удалены с этого устройства. Продолжить?',
      set_ios: 'iPhone: в Safari нажмите «Поделиться» → «На экран Домой» — программа появится иконкой.',
      close: 'Закрыть', copy: 'Копировать', copied: 'Скопировано',
      d_prev: 'В прошлой загрузке ({d}): {v}', d_new: 'Новый товар — в прошлой загрузке его не было.',
      d_gone: 'Этого товара нет в новом отчёте (закончился или удалён).',
      g_by: 'Группировать', g_pos: '{n} поз.', g_nofacet: 'В файле нет колонок категории, группы или бренда.',
      ch_none_t: 'Для изменений нужны две загрузки',
      ch_none: 'Когда в следующий раз загрузите свежий отчёт из iBox, программа сравнит его с текущим и покажет, что пришло, а что продано (уменьшилось).',
      ch_all: 'Все', ch_in: 'Прибавилось', ch_out: 'Убавилось', ch_new: 'Новые', ch_gone: 'Исчезли',
      ch_nochg: 'Между загрузками изменений нет.', ch_items: '{n} поз.',
      pr_title: 'Остатки на складе', pr_count: 'Пересчёт', busy: 'Читаю файл…',
      x_title: 'Экспорт в Excel', x_hint: 'Товаров: {n} (по текущему поиску и фильтрам). Скопируйте таблицу и вставьте в Excel (Ctrl+V) или скачайте файл CSV.',
      x_copy: 'Копировать таблицу', x_file: 'Скачать CSV', x_copied: 'Таблица скопирована — вставьте в Excel',
      x_fail: 'Не удалось скопировать: браузер не разрешил.',
      set_clear_ok: 'Да, удалить', set_clear_no: 'Отмена',
      ib_connect: 'Подключить iBox',
      ib_lead: 'Войдите один раз с логином и паролем iBox — товары загрузятся сами и будут обновляться при каждом открытии.',
      ib_or: 'или загрузить файл Excel',
      ib_login: 'Логин', ib_login_ph: 'E-mail или телефон', ib_pass: 'Пароль', ib_host: 'Адрес iBox',
      ib_enter: 'Войти', ib_busy: 'Загружаю из iBox…', ib_wait: 'Вхожу…',
      ib_priv: 'Пароль не сохраняется. На устройстве хранится только ключ входа (токен), товары берутся напрямую из iBox.',
      ib_ok: 'Из iBox получено товаров: {n}', ib_fil_t: 'Выберите филиал',
      ib_user: 'Пользователь', ib_fil: 'Филиал', ib_last: 'Последнее обновление',
      ib_auto: 'Обновлять при открытии', ib_every: 'Автообновление', ib_every_h: 'Программа сама обновляется из iBox при открытии и пока открыта.',
      ev_0: 'Выключено — только кнопкой «Обновить»', ev_1: 'Каждую минуту', ev_2: 'Каждые 2 минуты', ev_5: 'Каждые 5 минут', ev_15: 'Каждые 15 минут',
      ib_sync: 'Обновить сейчас', ib_out: 'Выйти', ib_file: 'Загрузить файл',
      ib_off: 'Не подключено. После подключения товары будут загружаться из iBox сами.',
      ib_framed: 'Подключение к iBox здесь не работает — откройте версию программы на сайте.',
      ib_relogin: 'Войти снова', ib_upd: 'Обновить из iBox', ib_now: 'iBox · {d}',
      ib_e_login: 'Неверный логин или пароль.',
      ib_e_auth: 'Вход в iBox истёк — войдите снова.',
      ib_e_net: 'Не удалось связаться с iBox. Проверьте интернет.',
      ib_e_timeout: 'iBox долго не отвечает. Попробуйте позже.',
      ib_e_perm: 'У пользователя нет доступа к отчёту «Анализ остатков».',
      ib_e_pay: 'Подписка iBox не оплачена.',
      ib_e_http: 'iBox вернул ошибку ({s}).',
      ib_e_shape: 'Ответ iBox не распознан. Пока загрузите файл Excel.',
      ib_e_empty: 'Из iBox не пришло ни одного товара.',
      ib_e_host: 'Адрес должен быть вида «имя.ibox.io».',
      wh_all: 'Все склады', wh_by: 'По складам',
      ph_btn: 'На телефон', ph_title: 'Открыть на телефоне', ph_inst_t: 'Установить на телефон',
      ph_scan: 'Наведите камеру телефона на QR-код и нажмите на появившуюся ссылку — программа откроется на телефоне.',
      ph_link: 'Или отправьте ссылку на телефон (Telegram, SMS):', ph_copy: 'Копировать ссылку', ph_share: 'Отправить', ph_copied: 'Ссылка скопирована',
      ph_then: 'Открыв на телефоне, установите её — программа появится иконкой на экране и будет открываться как приложение.',
      ph_inst: 'После установки программа будет иконкой на экране телефона и откроется как приложение.',
      ph_android: '<b>Android:</b> нажмите «Установить». Если кнопки нет — в Chrome вверху <b>⋮</b> → «<b>Добавить на главный экран</b>» или «<b>Установить приложение</b>».',
      ph_ios: '<b>iPhone:</b> в Safari внизу нажмите <b>Поделиться</b> (квадрат со стрелкой вверх) → «<b>На экран «Домой»</b>» → «<b>Добавить</b>».',
      ph_ios_safari: 'На iPhone это работает только в <b>Safari</b> — откройте ссылку в Safari.',
      ph_done: 'Программа установлена на телефон.', ph_sale: 'Страница «Цены» для продавцов', ph_open: 'Открыть и установить на телефоне',
      app_sale: 'Цены', e_title_sale: 'Товары и цены', pr_title_sale: 'Товары и цены',
      e_lead_sale: 'Остатки товаров и цены продажи: поиск, выбор по категориям и складам.',
      sort_price_d: 'Цена: дороже', pr_price: 'Цена',
      pt: 'Тип цены', pt_h: 'Цена продажи показывается по этому типу цены.',
      pt_none: 'iBox не вернул тип цены продажи — выберите тип цены в настройках.',
      sale_link: 'Версия для продавцов', sale_link_h: 'Видны только остатки и цены продажи, себестоимость и суммы скрыты. Продавец ничего не может изменить: вход только отдельным аккаунтом iBox с правом просмотра.',
      ch_none_ib: 'Программа запоминает последнее обновление каждого дня. Начиная с завтра здесь будет видно, что пришло и что продано по сравнению со вчера.',
      ib_ro: 'Программа ничего не записывает и не меняет в iBox — только читает.',
      ib_ro_sale: 'Вход только аккаунтом iBox с правом просмотра. Продавец ничего не может изменить ни здесь, ни в iBox.',
      ib_e_ro: 'Этот аккаунт может вносить изменения в iBox (продажи, удаление, цены). В «{p}» можно войти только аккаунтом с правом просмотра.',
      ro_how: 'Создайте продавцу отдельного пользователя в iBox с ролью, где отмечен только «Просмотр» (достаточно отчёта «Анализ остатков»).',
      ro_unk: 'права не определены',
      ro_owner: 'Если это ваш аккаунт: войдите на этом устройстве в страницу «Склад» — эта страница откроется с тем же входом.',
      ro_owner_l: 'Если вы владелец — войдите своим аккаунтом в <a href="./">«Склад»</a>: на этом устройстве эта страница возьмёт тот же вход.',
      ib_own: 'Использован вход страницы «Склад» на этом устройстве (устройство владельца). На телефонах продавцов нужен отдельный аккаунт только с просмотром.',
      app_door: 'Двери', e_title_door: 'Двери', pr_title_door: 'Двери',
      e_lead_door: 'Только главный склад: двери и всё для них, каждая категория отдельно — остатки и цены продажи.',
      mw: 'Склад', mw_h: 'На этой странице виден только этот склад.', mw_none: 'Главный склад не найден — выберите склад:',
      dg_all: 'Все', dg_none: 'Эти категории не найдены в iBox: {c}.', dg_have: 'Категории в iBox: {c}.',
      door_link: 'Страница «Двери»',
      door_link_h: 'Только главный склад: ДВЕРИ НАРУЖНЫЕ, ДВЕРИ МЕЖ-КОМ, замки, петли, коробки, наличники, планки, доборы и пена — каждая отдельно, остатки и цены продажи. Вход общий со страницей «Цены».',
      ph_door: 'Страница «Двери»',
      app_lam: 'Ламинат', e_title_lam: 'Ламинат', pr_title_lam: 'Ламинат',
      e_lead_lam: 'Только главный склад: ламинат, подложка и плинтус, каждое отдельно — остатки и цены продажи.',
      lam_link: 'Страница «Ламинат»', ph_lam: 'Страница «Ламинат»',
      lam_link_h: 'Только главный склад: ЛАМИНАТ, ПОДЛОЖКА и ПЛИНТУС — каждое отдельно, остатки и цены продажи. Вход общий со страницей «Цены».',
      dg_other: 'На этом складе нет. Есть на других складах — выберите:',
      dl_btn: 'Скачать', dl_title: 'Скачать на телефон', dl_hide: 'Позже',
      dl_bar: 'Скачайте программу «{a}» на телефон — она будет иконкой на экране и сразу открываться.',
      dl_inapp: 'Страница открыта внутри <b>{b}</b> — здесь скачать нельзя. Сначала откройте её в <b>Chrome</b>: нажмите кнопку ниже или вверху <b>⋮</b> → «<b>Открыть в браузере</b>» (Chrome).',
      dl_chrome: 'Открыть в Chrome', dl_link: 'Или скопируйте ссылку и вставьте в Chrome:',
      dl_inapp_ios: 'Страница открыта внутри <b>{b}</b>. Нажмите <b>⋯</b> или {s} и выберите «<b>Открыть в Safari</b>», затем в Safari:',
      dl_and: 'В Chrome вверху нажмите <b>⋮</b> → «<b>Установить приложение</b>» или «<b>Добавить на главный экран</b>» → «<b>Установить</b>».',
      dl_sam: 'В Samsung Internet внизу нажмите <b>≡</b> → «<b>Добавить страницу на</b>» → «<b>Главный экран</b>».',
      dl_ios: 'В Safari внизу нажмите {s} (квадрат со стрелкой вверх) → «<b>На экран «Домой»</b>» → «<b>Добавить</b>».',
      dl_after: 'Потом открывайте программу иконкой «<b>{a}</b>» на экране телефона. Без интернета будут видны последние данные.',
      dl_ios_login: 'На iPhone при первом открытии с иконки может понадобиться один раз заново войти в iBox.',
      dl_ok: 'Скачано — программа на экране, иконка «{a}».', dl_app: 'другого приложения',
    },
  };
  if (SALE) for (const l of Object.values(L)) Object.assign(l, { app: l.app_sale, e_title: l.e_title_sale, e_lead: l.e_lead_sale, pr_title: l.pr_title_sale });
  if (DOOR) for (const l of Object.values(L)) Object.assign(l, { app: l['app_' + SFX], e_title: l['e_title_' + SFX], e_lead: l['e_lead_' + SFX], pr_title: l['pr_title_' + SFX] });
  const LS = (k, d) => { try { const v = localStorage.getItem(NS + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const SS = (k, v) => { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { /* жеке режим */ } };
  const cfg = { lang: LS('lang', 'kk'), rate: LS('rate', 12250), low: LS('low', 3), every: LS('every', null) };
  const t = (k, v) => {
    let s = L[cfg.lang][k] !== undefined ? L[cfg.lang][k] : (L.kk[k] !== undefined ? L.kk[k] : k);
    if (v) s = s.replace(/\{(\w+)\}/g, (m, n) => (v[n] !== undefined ? v[n] : ''));
    return s;
  };

  /* ---------- белгишелер ---------- */
  const I = {
    search: '<path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm9 3-4.3-4.3"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    up: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    dl: '<path d="M12 4v12m-5-5 5 5 5-5M4 20h16"/>',
    print: '<path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>',
    paste: '<path d="M9 4h6v3H9zM9 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13l2.5 3.5M10.5 13 8 16.5M13 13h3m-3 3.5h3"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
    sync: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 3v5h5M4 13a8 8 0 0 0 14.3 4.9L20 16m0 5v-5h-5"/>',
    plug: '<path d="M9 7V3m6 4V3M6 7h12v4a6 6 0 0 1-12 0zM12 17v4"/>',
    out: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    share: '<path d="M12 3v12M8 7l4-4 4 4M7 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-1"/>',
  };
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  /* ---------- сақлаў (IndexedDB) ---------- */
  const DB = (() => {
    let p;
    const open = () => p || (p = new Promise((ok, no) => {
      const r = indexedDB.open(SALE ? 'neo-satiw' : 'neo-sklad', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    }));
    const run = (mode, fn) => open().then(db => new Promise((ok, no) => {
      const tx = db.transaction('kv', mode);
      const req = fn(tx.objectStore('kv'));
      tx.oncomplete = () => ok(req.result);
      tx.onerror = tx.onabort = () => no(tx.error);
    }));
    return {
      get: k => run('readonly', s => s.get(k)),
      put: (k, v) => run('readwrite', s => s.put(v, k)),
      del: k => run('readwrite', s => s.delete(k)),
    };
  })();

  /* ---------- ҳалат ---------- */
  const FACETS = ['cat', 'group', 'brand', 'store'];
  const MONEYF = SALE ? ['price'] : ['cost', 'avg', 'revenue', 'price'];
  const NONE = '\u2205';
  const S = {
    data: null, prev: null, prevMap: null, facets: [], money: [],
    tab: 'items', q: '', f: { cat: '', group: '', brand: '', store: '' }, st: 'all', sort: 'name',
    gby: 'cat', chf: 'all', view: [], shown: 0, barFor: '',
    wh: DOOR ? '' : LS('wh', ''), base: [], whMap: new Map(), whCount: new Map(), dg: DOOR ? String(LS('dg' + PSUF, '')) : '',
  };
  // iBox-тан ҳәр склад бөлек алынған болса: items ишинде жәми қатарлар (store жоқ) ҳәм ҳәр складтың қатарлары бар
  const whMode = () => !!(S.data && S.data.whs && S.data.whs.length);

  /* ---------- есиклер (esik.html): тек усы категориялар, ҳәр бири бөлек ---------- */
  const DOORS = LAM ? ['ЛАМИНАТ', 'ПОДЛОЖКА', 'ПЛИНТУС'] : ['ДВЕРИ НАРУЖНЫЕ', 'ДВЕРИ МЕЖ-КОМ', 'ЗАМОК', 'ПЕТЛЯ', 'КОРОБКА', 'НАЛИЧНИК', 'ПЛАНКА', 'ДОБОР', 'ПЕНА'];
  // Алдын бөлшеклер тексериледи («КОРОБКА МЕЖ-КОМ» — коробка), кейин есиклер. Атлар P.fold арқалы киши ҳәриплерге келтириледи.
  // «Ламинат»: алдын плинтус ҳәм подложка («ПЛИНТУС ДЛЯ ЛАМИНАТА» — плинтус); «ламинированный» — ламинат емес
  const DOOR_RE = LAM ? [[2, /плинт|plint/], [1, /подл[оа]ж|пал[оа]ш|podlo[jzg]/], [0, /ламинат|laminat/]] : [[2, /зам(ок|к)/], [3, /петл/], [4, /короб/], [5, /нали[чш]н/], [6, /планк/], [7, /[дт][оа]бор/],
    [8, /(^|[^а-я])пен[аыу]?([^а-я]|$)/], [0, /наруж|входн/], [1, /меж/]];
  const dgCache = new Map();
  function dgOf(it) {
    const key = (it.cat || '') + '\u0001' + (it.group || '');
    let v = dgCache.get(key);
    if (v === undefined) {
      v = -1;
      for (const x of [it.cat, it.group]) { // категория, болмаса топар
        const raw = x == null ? '' : String(x);
        const f = raw.trim() && P.fold(raw) + ' | ' + raw.toLowerCase(); // латын ҳәриплери менен жазылса да
        const hit = f && DOOR_RE.find(([, re]) => re.test(f));
        if (hit) { v = hit[0]; break; }
      }
      dgCache.set(key, v);
    }
    return v;
  }
  const dgOk = it => !DOOR || (dgOf(it) >= 0 && (S.dg === '' || String(dgOf(it)) === S.dg));
  const whOk = it => !whMode() || (it.store || '') === S.wh;
  const inScope = it => whOk(it) && dgOk(it);
  const PV = () => (DOOR ? null : S.prev); // «Есиклер» бетинде өзгерислер көрсетилмейди
  const prevOk = () => !!PV() && (!whMode() || !S.wh || !!S.prev.whs);
  const baseKey = it => P.fold(it.sku) + '|' + P.fold(it.name);
  // «Есиклер»: тек главный склад («Нукус главный склад»). Аты бойынша табылады, болмаса сазлаўлардан таңланады.
  const MAIN_RE = /глав|glav|основ|osnov|асос|asos|bosh|main/, NUK_RE = /нукус|нөкис|nukus|nokis|nókis/;
  function mainWh() {
    const whs = (S.data && S.data.whs) || [];
    const saved = LS('mainWh' + PSUF, '');
    if (saved && whs.includes(saved)) return saved;
    const lo = w => String(w).toLowerCase();
    const m = whs.filter(w => MAIN_RE.test(lo(w))), n = whs.filter(w => NUK_RE.test(lo(w)));
    return m.find(w => NUK_RE.test(lo(w))) || (m.length === 1 ? m[0] : '') || (n.length === 1 ? n[0] : '');
  }
  function setBase() {
    if (DOOR) S.wh = mainWh();
    if (whMode() && S.wh && !S.data.whs.includes(S.wh)) S.wh = '';
    S.base = whMode() || DOOR ? S.data.items.filter(inScope) : S.data.items;
  }
  function setDg(g) {
    S.dg = g === '' || g == null || !DOORS[+g] ? '' : String(+g);
    SS('dg' + PSUF, S.dg);
    setBase();
  }
  function setWh(w) {
    S.wh = w;
    SS(DOOR ? 'mainWh' + PSUF : 'wh', w);
    setBase();
  }

  /* ---------- форматлаў ---------- */
  function fmt(n, d = 2) {
    if (n === null || n === undefined || Number.isNaN(n)) return '';
    let s = Math.abs(n).toFixed(d);
    if (d) s = s.replace(/\.?0+$/, '');
    const [i, f] = s.split('.');
    const neg = n < 0 && /[1-9]/.test(s);
    return (neg ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + (f ? '.' + f : '');
  }
  const CUR_ORDER = ['USD', 'UZS', 'RUB', 'EUR', ''];
  const curs = m => Object.keys(m || {}).sort((a, b) => CUR_ORDER.indexOf(a) - CUR_ORDER.indexOf(b));
  const money1 = (v, c, full) => {
    const a = Math.abs(v);
    const d = a > 0 && a < 1 ? 4 : c === 'UZS' && !full ? 0 : 2; // 0.0012 USD «0» болып көринбесин
    return fmt(v, d) + (c ? '\u00a0' + c : '');
  };
  const moneyHtml = (m, full) => curs(m).map(c => `<span class="v">${money1(m[c], c, full)}</span>`).join('');
  const moneyText = m => curs(m).map(c => money1(m[c], c, true)).join(' + ');
  const rate = () => (cfg.rate > 0 ? cfg.rate : 0);
  const toUSD = m => {
    let s = 0;
    for (const c in m || {}) s += c === 'UZS' ? (rate() ? m[c] / rate() : 0) : (c === 'USD' || c === '' ? m[c] : 0);
    return s;
  };
  const addM = (acc, m, k = 1) => { for (const c in m || {}) acc[c] = (acc[c] || 0) + m[c] * k; return acc; };
  const costOf = it => (SALE ? null : it.cost || (it.avg && addM({}, it.avg, it.qty)) || null);
  const revOf = it => (SALE ? null : it.revenue || (it.price && addM({}, it.price, it.qty)) || null);
  const r3 = x => Math.round(x * 1000) / 1000;
  const pad = n => String(n).padStart(2, '0');
  const dt = ms => { const d = new Date(ms); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const status = it => (it.qty <= 0 ? 'out' : it.qty <= cfg.low ? 'low' : 'ok');
  const unitKey = u => (u || '').toLowerCase().replace(/\.$/, '');
  function unitsOf(list, qf = it => it.qty) {
    const m = new Map();
    for (const it of list) {
      const k = unitKey(it.unit);
      const u = m.get(k) || { u: it.unit || '', n: 0, c: 0 };
      u.n += qf(it); u.c++;
      m.set(k, u);
    }
    return [...m.values()].sort((a, b) => b.c - a.c);
  }
  const unitsText = us => us.map(u => `${fmt(r3(u.n), 3)}${u.u ? '\u00a0' + esc(u.u) : ''}`);
  const coll = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' });

  /* ---------- мағлыўматты таярлаў ---------- */
  function prepare() {
    const items = S.data.items;
    S.prevMap = PV() ? new Map(S.prev.items.map(p => [p.k, p])) : null;
    const wm = whMode(), prevWh = !!(PV() && S.prev.whs);
    S.whMap = new Map();
    S.whCount = new Map();
    for (const it of items) {
      it._s = P.fold([it.name, it.sku, it.barcode, it.cat, it.group, it.brand, it.store].filter(Boolean).join(' '));
      // склад қатарларын тек алдыңғысында да склад қатарлары болса салыстырамыз
      const cmp = !!S.prevMap && (!wm || !it.store || prevWh);
      const p = cmp && S.prevMap.get(it.k);
      it._new = cmp && !p;
      it._d = p ? r3(it.qty - p.qty) : null;
      if (wm) {
        const w = it.store || '';
        S.whCount.set(w, (S.whCount.get(w) || 0) + 1);
        if (w) { const b = baseKey(it); if (!S.whMap.has(b)) S.whMap.set(b, []); S.whMap.get(b).push(it); }
      }
    }
    S.facets = FACETS.filter(f => !(f === 'store' && wm) && items.some(i => i[f]));
    S.money = MONEYF.filter(f => items.some(i => i[f]));
    setBase();
  }

  function filtered(except, list = S.base) {
    const toks = P.fold(S.q).split(' ').filter(Boolean);
    return list.filter(it => {
      for (const tk of toks) if (!it._s.includes(tk)) return false;
      for (const f of S.facets) if (f !== except && S.f[f] && (it[f] || NONE) !== S.f[f]) return false;
      if (except !== 'st' && S.st !== 'all') {
        if (S.st === 'chg') { if (!it._new && !it._d) return false; } else if (status(it) !== S.st) return false;
      }
      return true;
    });
  }
  const SORTS = {
    name: (a, b) => coll.compare(a.name, b.name),
    qty_d: (a, b) => b.qty - a.qty || coll.compare(a.name, b.name),
    qty_a: (a, b) => a.qty - b.qty || coll.compare(a.name, b.name),
    cost: (a, b) => toUSD(costOf(b)) - toUSD(costOf(a)),
    rev: (a, b) => toUSD(revOf(b)) - toUSD(revOf(a)),
    price_d: (a, b) => toUSD(b.price) - toUSD(a.price) || coll.compare(a.name, b.name),
    delta: (a, b) => Math.abs(b._new ? b.qty : b._d || 0) - Math.abs(a._new ? a.qty : a._d || 0) || coll.compare(a.name, b.name),
  };
  const anyFilter = () => !!(S.q.trim() || S.st !== 'all' || S.facets.some(f => S.f[f]));

  /* ---------- жоқарғы бөлим ---------- */
  function renderHead() {
    document.documentElement.lang = cfg.lang === 'ru' ? 'ru' : 'kk';
    document.title = 'Neo Doors — ' + t('app');
    $('#appName').textContent = t('app');
    const d = S.data;
    const when = d && (d.reportDate ? t('rep', { d: d.reportDate }) : d.src === 'iBox' ? t('ib_now', { d: sameDay(d.at, Date.now()) ? hm(d.at) : dt(d.at) }) : dt(d.at));
    $('#sub').textContent = d ? t('sub', { n: fmt(S.base.length, 0), d: when }) : '';
    const bl = $('#btnLoad');
    const mode = ibOn() ? 'sync' : ibWas() || SALE ? 'ib' : 'pick';
    bl.hidden = !d && !ibWas();
    bl.dataset.act = mode;
    bl.innerHTML = mode === 'sync' ? ic('sync') + `<span>${t('load')}</span>` : mode === 'ib' ? ic('plug') + `<span>${t(ibWas() ? 'ib_relogin' : 'ib_enter')}</span>` : ic('up') + `<span>${t('load')}</span>`;
    bl.title = mode === 'sync' ? t('ib_upd') : mode === 'ib' ? (ib.err || t(ibWas() ? 'ib_e_auth' : 'ib_connect')) : t('e_pick');
    $('#btnSet').innerHTML = ic('gear');
    $('#btnSet').setAttribute('aria-label', t('settings'));
    $('#btnSet').title = t('settings');
    const bi = $('#btnInst');
    bi.hidden = FRAMED || STANDALONE || installed;
    bi.innerHTML = MOBILE ? ic('dl') + `<span>${t('dl_btn')}</span>` : ic('phone') + `<span>${t('ph_btn')}</span>`;
    bi.title = MOBILE ? t('dl_title') : t('ph_title');
    bi.setAttribute('aria-label', bi.title);
    renderDl();
    const tabs = $('#tabs');
    tabs.hidden = !d;
    if (d) {
      const chg = prevOk() ? changeRows().length : 0;
      tabs.innerHTML = (DOOR ? ['items', 'groups'] : ['items', 'groups', 'changes']).map(k =>
        `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}" aria-current="${S.tab === k}">${t('tab_' + k)}${k === 'changes' && chg ? ` <i class="bd">${fmt(chg, 0)}</i>` : ''}</button>`).join('');
    }
  }

  function render() {
    if (S.data) S.keys = new Set(S.data.items.map(i => i.k));
    if (!PV()) { if (S.tab === 'changes') S.tab = 'items'; if (S.st === 'chg') S.st = 'all'; if (S.sort === 'delta') S.sort = 'name'; }
    renderHead();
    const has = !!S.data;
    $('#empty').hidden = has;
    for (const v of ['items', 'groups', 'changes']) $('#v-' + v).hidden = !has || S.tab !== v;
    renderWh();
    renderDg();
    if (!has) return renderEmpty();
    if (S.tab === 'items') renderItems();
    else if (S.tab === 'groups') renderGroups();
    else renderChanges();
  }

  /* ---------- склад таңлаў ---------- */
  function renderWh() {
    const wb = $('#whbar');
    // «Склад бойынша» топарлағанда барлық складлар бирден көринеди — таңлаў керек емес
    wb.hidden = !whMode() || (S.tab === 'groups' && S.gby === 'store');
    if (wb.hidden) { wb.innerHTML = ''; return; }
    if (DOOR) { // тек главный склад: аты көринеди; табылмаса — таңлаў
      wb.innerHTML = S.wh ? `<p class="mwl">${ic('box')}<span>${esc(S.wh)}</span></p>`
        : `<p class="mwl err">${esc(t('mw_none'))}</p><div class="seg" role="group">${S.data.whs.map(w =>
          `<button type="button" data-wh="${esc(w)}" aria-pressed="false">${esc(w)}<i>${fmt(S.data.items.filter(it => it.store === w && dgOf(it) >= 0).length, 0)}</i></button>`).join('')}</div>`;
      return;
    }
    const cnt = S.whCount;
    wb.innerHTML = `<div class="seg" role="group" aria-label="${esc(t('f_store'))}">${[''].concat(S.data.whs).map(w =>
      `<button type="button" data-wh="${esc(w)}" aria-pressed="${w === S.wh}">${esc(w || t('wh_all'))}<i>${fmt(cnt.get(w) || 0, 0)}</i></button>`).join('')}</div>`;
    // таңланған склад телефонда көринип турсын
    const seg = wb.firstElementChild, on = seg.querySelector('[aria-pressed=true]');
    if (on && seg.scrollWidth > seg.clientWidth) {
      const sr = seg.getBoundingClientRect(), br = on.getBoundingClientRect();
      seg.scrollLeft += br.left - sr.left - (sr.width - br.width) / 2;
    }
  }

  // есиклер бети: ҳәр категория — бөлек түйме
  function renderDg() {
    const el = $('#dgbar');
    if (!el) return;
    el.hidden = !DOOR || !S.data;
    if (el.hidden) { el.innerHTML = ''; return; }
    const cnt = DOORS.map(() => 0);
    let all = 0;
    for (const it of S.data.items) { if (!whOk(it)) continue; const g = dgOf(it); if (g >= 0) { cnt[g]++; all++; } }
    el.innerHTML = `<div class="seg" role="group" aria-label="${esc(t('f_cat'))}">` +
      `<button type="button" data-dg="" aria-pressed="${S.dg === ''}">${esc(t('dg_all'))}<i>${fmt(all, 0)}</i></button>` +
      DOORS.map((n, i) => `<button type="button" data-dg="${i}" aria-pressed="${S.dg === String(i)}" ${cnt[i] || S.dg === String(i) ? '' : 'disabled'}>${esc(n)}<i>${fmt(cnt[i], 0)}</i></button>`).join('') +
      '</div>';
  }

  /* ---------- бос бет (жүклеў) ---------- */
  function renderEmpty() {
    $('#empty').innerHTML = `
      <div class="hero">
        <div class="hico">${ic('box')}</div>
        <h1>${t('e_title')}</h1>
        <p class="lead">${t('e_lead')}</p>
        ${FRAMED ? `<p class="note">${t('ib_framed')}</p>` : `
        <div class="acts">${ibOn()
          ? `<button class="btn red big" data-act="sync">${ic('sync')}<span>${t('ib_upd')}</span></button>`
          : `<button class="btn red big" data-act="ib">${ic('plug')}<span>${t('ib_connect')}</span></button>`}</div>
        <p class="soft ibl">${t('ib_lead')}</p>`}
        ${SALE ? '' : `<details class="alt" ${FRAMED ? 'open' : ''}><summary>${t('ib_or')}</summary>
        <ol class="steps">${[1, 2, 3, 4].map(i => `<li>${t('e_s' + i)}</li>`).join('')}</ol>
        <div class="acts">
          <button class="btn ${FRAMED ? 'red ' : ''}big" data-act="pick">${ic('file')}<span>${t('e_pick')}</span></button>
          <button class="btn big" data-act="paste">${ic('paste')}<span>${t('e_paste')}</span></button>
        </div>
        <p class="fmt">${t('e_formats')}</p></details>`}
        <p class="priv">${ic('lock')}<span>${t('e_priv')}</span></p>
        ${FRAMED ? '' : `<p class="priv ro">${ic('eye')}<span>${t(SALE ? 'ib_ro_sale' : 'ib_ro')}</span></p>`}
      </div>`;
  }

  /* ---------- товарлар ---------- */
  function buildBar() {
    const st = ['all', 'ok', 'low', 'out'].concat(PV() ? ['chg'] : []);
    const sorts = ['name', 'qty_d', 'qty_a'].concat(S.money.length ? (SALE ? ['price_d'] : ['cost', 'rev']) : [], PV() ? ['delta'] : []);
    $('#bar').innerHTML = `
      <label class="srch">${ic('search')}
        <input id="q" type="search" placeholder="${esc(t('search'))}" autocomplete="off" spellcheck="false" enterkeyhint="search" value="${esc(S.q)}">
        <button type="button" id="qx" class="qx" aria-label="${esc(t('clear'))}" ${S.q ? '' : 'hidden'}>${ic('x')}</button>
      </label>
      <div class="chips">
        ${S.facets.map(f => `<select class="chip" data-f="${f}" aria-label="${esc(t('f_' + f))}"></select>`).join('')}
        <div class="seg" role="group">${st.map(s => `<button type="button" data-st="${s}" class="s-${s}">${t('st_' + s)}</button>`).join('')}</div>
        <select class="chip" id="sort" aria-label="${esc(t('sort'))}">${sorts.map(s => `<option value="${s}">${t('sort_' + s)}</option>`).join('')}</select>
        <button type="button" class="chip act" data-act="csv" title="CSV">${ic('dl')}<span>${t('csv')}</span></button>
        ${FRAMED ? '' : `<button type="button" class="chip act" data-act="print">${ic('print')}<span>${t('print')}</span></button>`}
      </div>`;
    if (!sorts.includes(S.sort)) S.sort = 'name';
    $('#sort').value = S.sort;
    S.barFor = barKey();
  }
  const barKey = () => [cfg.lang, S.facets.join(), S.money.length, !!PV()].join('|');

  function updateBar() {
    for (const sel of document.querySelectorAll('#bar select[data-f]')) {
      const f = sel.dataset.f;
      const cnt = new Map();
      for (const it of filtered(f)) { const v = it[f] || NONE; cnt.set(v, (cnt.get(v) || 0) + 1); }
      if (S.f[f] && !cnt.has(S.f[f])) cnt.set(S.f[f], 0);
      const vals = [...cnt.keys()].sort((a, b) => (a === NONE) - (b === NONE) || coll.compare(a, b));
      sel.innerHTML = `<option value="">${esc(t('all_f', { f: t('f_' + f) }))}</option>` +
        vals.map(v => `<option value="${esc(v)}">${esc(v === NONE ? t('none_v') : v)} (${cnt.get(v)})</option>`).join('');
      sel.value = S.f[f];
      sel.classList.toggle('on', !!S.f[f]);
    }
    for (const b of document.querySelectorAll('#bar [data-st]')) b.setAttribute('aria-pressed', String(b.dataset.st === S.st));
    $('#qx').hidden = !S.q;
  }

  function renderItems() {
    if (S.barFor !== barKey()) buildBar();
    updateBar();
    S.view = filtered().sort(SORTS[S.sort] || SORTS.name);
    S.secs = null;
    if (DOOR && S.dg === '') { // «Ҳәммеси» — ҳәр категория өз бөлиминде, айтылған тәртипте
      S.view.sort((a, b) => dgOf(a) - dgOf(b));
      S.secs = DOORS.map(() => 0);
      for (const it of S.view) S.secs[dgOf(it)]++;
    }
    renderKpis(S.view);
    renderList();
  }

  function kpi(label, main, sub, cls = '', act = '') {
    const tag = act ? 'button' : 'div';
    return `<${tag} class="kpi ${cls}" ${act ? `type="button" data-st-go="${act}"` : ''}><span class="kl">${label}</span><b>${main}</b><small>${sub || '&nbsp;'}</small></${tag}>`;
  }
  function moneyKpi(label, m) {
    const cs = curs(m);
    if (!cs.length) return '';
    const main = money1(m[cs[0]], cs[0]);
    let sub = cs.slice(1).map(c => '+ ' + money1(m[c], c)).join(' ');
    if (cs.length > 1 && rate() && cs.every(c => ['USD', 'UZS', ''].includes(c))) sub += `<br>${t('k_usd', { v: fmt(toUSD(m), 0) })}`;
    return kpi(label, main, sub);
  }
  function renderKpis(list) {
    const total = S.base.length;
    const us = unitsOf(list);
    const ut = unitsText(us);
    const cost = {}, rev = {};
    let low = 0, out = 0, hasCost = false, hasRev = false;
    for (const it of list) {
      const c = costOf(it), r = revOf(it);
      if (c) { addM(cost, c); hasCost = true; }
      if (r) { addM(rev, r); hasRev = true; }
      const s = status(it);
      if (s === 'low') low++; else if (s === 'out') out++;
    }
    $('#kpis').innerHTML =
      kpi(t('k_pos'), fmt(list.length, 0), anyFilter() ? t('k_of', { n: fmt(total, 0) }) : t('k_pos_s')) +
      kpi(t('k_qty'), ut[0] || '0', ut.slice(1, 3).join(' · ')) +
      (hasCost ? moneyKpi(t('k_cost'), cost) : '') +
      (hasRev ? moneyKpi(t('k_rev'), rev) : '') +
      kpi(t('k_low'), fmt(low, 0), `≤ ${fmt(cfg.low, 3)}`, 'k-low' + (S.st === 'low' ? ' on' : ''), 'low') +
      kpi(t('k_out'), fmt(out, 0), t('k_show'), 'k-out' + (S.st === 'out' ? ' on' : ''), 'out');
  }

  function colsTemplate() {
    return ['minmax(220px,2.4fr)', '120px']
      .concat(S.money.map(() => 'minmax(118px,1fr)'), S.facets.map(() => 'minmax(100px,1fr)')).join(' ');
  }
  function headRow() {
    const sh = (key, label, cls = '') => {
      const cur = S.sort === key || (key === 'qty_d' && S.sort === 'qty_a');
      return `<button type="button" class="h ${cls} ${cur ? 'cur' : ''}" data-sort="${key}">${label}${cur ? (S.sort === 'qty_a' ? ' ↑' : ' ↓') : ''}</button>`;
    };
    const sortKey = SALE ? { price: 'price_d' } : { cost: 'cost', revenue: 'rev' };
    return `<div class="lh">${sh('name', t('f_name'))}${sh('qty_d', t('f_qty'), 'r')}` +
      S.money.map(f => (sortKey[f] ? sh(sortKey[f], t('s_' + f), 'r') : `<span class="h r">${t('s_' + f)}</span>`)).join('') +
      S.facets.map(f => `<span class="h">${t('f_' + f)}</span>`).join('') + '</div>';
  }
  function deltaHtml(it) {
    if (it._new) return `<i class="d new">${t('new')}</i>`;
    if (it._d) return `<i class="d ${it._d > 0 ? 'up' : 'dn'}">${it._d > 0 ? '+' : ''}${fmt(it._d, 3)}</i>`;
    return '';
  }
  function rowHtml(it, i) {
    const meta = S.facets.map(f => (it[f] ? `<span class="mt" title="${esc(t('f_' + f))}">${esc(it[f])}</span>` : '<span class="mt nil"></span>')).join('');
    const money = S.money.map(f => `<span class="mn" data-l="${esc(t('sh_' + f))}">${it[f] ? moneyHtml(it[f]) : ''}</span>`).join('');
    return `<div class="row" data-i="${i}" tabindex="0" role="button">` +
      `<div class="c-name"><b>${esc(it.name)}</b>${it.sku ? `<small>${t('f_sku')}: ${esc(it.sku)}</small>` : ''}</div>` +
      `<div class="c-qty ${status(it)}"><span class="q">${fmt(it.qty, 3)}</span><small>${esc(it.unit)}</small>${deltaHtml(it)}</div>` +
      `<div class="c-money">${money}</div><div class="c-meta">${meta}</div></div>`;
  }

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) fill(); }, { rootMargin: '1500px 0px' }) : null;
  function fill() {
    const sent = $('#sent');
    let guard = 0;
    while (sent && S.shown < S.view.length && guard++ < 40) {
      more();
      if (sent.getBoundingClientRect().top > innerHeight + 1500) break;
    }
  }
  function more() {
    const end = Math.min(S.view.length, S.shown + 150);
    const v = S.view;
    $('#rows').insertAdjacentHTML('beforeend', v.slice(S.shown, end).map((it, j) => {
      const i = S.shown + j, g = S.secs ? dgOf(it) : -1;
      const sec = g >= 0 && (i === 0 || dgOf(v[i - 1]) !== g)
        ? `<button type="button" class="sec" data-dg="${g}"><b>${esc(DOORS[g])}</b><i>${fmt(S.secs[g], 0)}</i></button>` : '';
      return sec + rowHtml(it, i);
    }).join(''));
    S.shown = end;
  }
  function renderList() {
    const list = $('#list');
    list.style.setProperty('--cols', colsTemplate());
    S.shown = 0;
    list.innerHTML = headRow() + '<div id="rows"></div><div id="sent"></div>';
    if (!S.view.length) {
      if (DOOR && !S.data.items.some(it => dgOf(it) >= 0)) { // категория атлары басқаша болса — не бар екенин көрсетемиз
        const have = [...new Set(S.data.items.map(it => it.cat || it.group).filter(Boolean))].sort(coll.compare);
        $('#rows').innerHTML = `<div class="none">${esc(t('dg_none', { c: DOORS.join(', ') }))}<br><small>${esc(t('dg_have', { c: have.slice(0, 60).join(', ') || '—' }))}</small></div>`;
        return;
      }
      if (DOOR && whMode() && S.wh && !anyFilter() && !S.base.length) {
        const cnt = new Map();
        for (const it of S.data.items) if (it.store && it.store !== S.wh && dgOk(it)) cnt.set(it.store, (cnt.get(it.store) || 0) + 1);
        if (cnt.size) {
          $('#rows').innerHTML = `<div class="none">${esc(t('dg_other'))}<div class="acts whpick">${[...cnt].map(([w, n]) =>
            `<button type="button" class="btn" data-wh="${esc(w)}">${esc(w)} <i>${fmt(n, 0)}</i></button>`).join('')}</div></div>`;
          return;
        }
      }
      $('#rows').innerHTML = `<div class="none">${t('nothing')} ${anyFilter() ? `<button type="button" class="lnk" data-act="reset">${t('reset')}</button>` : ''}</div>`;
      return;
    }
    more();
    if (io) { io.disconnect(); io.observe($('#sent')); fill(); } else while (S.shown < S.view.length) more();
  }

  /* ---------- категориялар ---------- */
  function renderGroups() {
    const el = $('#v-groups');
    const opts = whMode() && !DOOR ? S.facets.concat('store') : S.facets;
    if (!opts.length) { el.innerHTML = `<div class="info">${t('g_nofacet')}</div>`; return; }
    if (!opts.includes(S.gby)) S.gby = opts[0];
    const gb = S.gby;
    const groups = new Map();
    // склад бойынша топарлағанда — ҳәр складтың өз қатарлары
    const src = whMode() && gb === 'store' ? S.data.items.filter(it => it.store && dgOk(it)) : S.base;
    for (const it of filtered(gb, src)) {
      const k = it[gb] || NONE;
      let g = groups.get(k);
      if (!g) groups.set(k, g = { k, items: [], cost: {}, rev: {}, low: 0, out: 0 });
      g.items.push(it);
      addM(g.cost, costOf(it));
      addM(g.rev, revOf(it));
      const s = status(it);
      if (s === 'low') g.low++; else if (s === 'out') g.out++;
    }
    const arr = [...groups.values()];
    for (const g of arr) g.val = toUSD(g.cost);
    if (whMode() && gb === 'store') arr.sort((a, b) => S.data.whs.indexOf(a.k) - S.data.whs.indexOf(b.k));
    else arr.sort((a, b) => b.val - a.val || b.items.length - a.items.length || coll.compare(a.k, b.k));
    const max = Math.max(...arr.map(g => g.val), 0);
    const sum = arr.reduce((a, g) => a + g.val, 0);
    el.innerHTML = `
      <div class="gbar"><span class="gl">${t('g_by')}:</span><div class="seg">${opts.map(f =>
        `<button type="button" data-gby="${f}" aria-pressed="${f === gb}">${t('f_' + f)}</button>`).join('')}</div>
        ${anyFilter() ? `<button type="button" class="lnk" data-act="reset">${t('reset')}</button>` : ''}</div>
      <div class="ggrid">${arr.map(g => {
        const us = unitsText(unitsOf(g.items));
        const pct = sum ? Math.round(g.val / sum * 100) : 0;
        return `<button type="button" class="gc" data-gk="${esc(g.k)}">
          <span class="gt"><b>${esc(g.k === NONE ? t('none_v') : g.k)}</b><small>${t('g_pos', { n: fmt(g.items.length, 0) })}</small></span>
          ${max ? `<span class="gb"><i style="width:${(g.val / max * 100).toFixed(1)}%"></i></span><span class="gp">${pct}%</span>` : ''}
          <span class="gs"><span>${t('k_qty')}: <b>${us.slice(0, 2).join(' · ') || 0}</b></span>
          ${curs(g.cost).length ? `<span>${t('sh_cost')}: <b>${moneyText(g.cost)}</b></span>` : ''}
          ${curs(g.rev).length ? `<span>${t('sh_revenue')}: <b>${moneyText(g.rev)}</b></span>` : ''}</span>
          ${g.low || g.out ? `<span class="gw">${g.low ? `<i class="d lowb">${t('st_low')}: ${g.low}</i>` : ''}${g.out ? `<i class="d dn">${t('st_out')}: ${g.out}</i>` : ''}</span>` : ''}
        </button>`;
      }).join('')}</div>`;
  }

  /* ---------- өзгерислер ---------- */
  function changeRows() {
    const rows = [];
    for (const it of S.base) {
      if (it._new) rows.push({ it, type: 'new', d: it.qty, a: 0, b: it.qty });
      else if (it._d) rows.push({ it, type: it._d > 0 ? 'in' : 'out', d: it._d, a: r3(it.qty - it._d), b: it.qty });
    }
    for (const p of S.prev.items) if (inScope(p) && !S.keys.has(p.k)) rows.push({ it: p, type: 'gone', d: -p.qty, a: p.qty, b: 0, gone: true });
    rows.sort((x, y) => Math.abs(y.d) - Math.abs(x.d) || coll.compare(x.it.name, y.it.name));
    rows.forEach((r, i) => { r.idx = i; });
    return rows;
  }
  function renderChanges() {
    const el = $('#v-changes');
    if (!prevOk()) {
      el.innerHTML = ibOn() && S.data.src === 'iBox' ? `<div class="info big">${ic('box')}<p>${t('ch_none_ib')}</p></div>`
        : `<div class="info big">${ic('box')}<h2>${t('ch_none_t')}</h2><p>${t('ch_none')}</p>
        <button type="button" class="btn red" data-act="pick">${ic('up')}<span>${t('load')}</span></button></div>`;
      return;
    }
    const all = changeRows();
    S.chRows = all;
    const by = { in: [], out: [], new: [], gone: [] };
    for (const r of all) by[r.type].push(r);
    const sumU = (rs, sign) => unitsOf(rs.map(r => ({ unit: r.it.unit, qty: Math.abs(r.d) }))).slice(0, 2)
      .map(u => `${sign}${fmt(r3(u.n), 3)}${u.u ? '\u00a0' + esc(u.u) : ''}`).join(' · ');
    const tiles = [['in', '+'], ['out', '−'], ['new', '+'], ['gone', '−']].map(([k, sign]) =>
      `<button type="button" class="kpi k-${k} ${S.chf === k ? 'on' : ''}" data-chf="${k}"><span class="kl">${t('ch_' + k)}</span><b>${t('ch_items', { n: fmt(by[k].length, 0) })}</b><small>${by[k].length ? sumU(by[k], sign) : '&nbsp;'}</small></button>`).join('');
    const rows = S.chf === 'all' ? all : by[S.chf] || all;
    el.innerHTML = `
      <p class="chfrom">${S.wh ? `<b>${esc(S.wh)}</b> · ` : ''}${DOOR && S.dg !== '' ? `<b>${esc(DOORS[+S.dg])}</b> · ` : ''}${esc(S.prev.src || '')} <span>${dt(S.prev.at)}</span> → ${esc(S.data.src || '')} <span>${dt(S.data.at)}</span></p>
      <div class="kpis">${tiles}</div>
      <div class="gbar"><div class="seg">${['all', 'in', 'out', 'new', 'gone'].map(k =>
        `<button type="button" data-chf="${k}" aria-pressed="${S.chf === k}">${t('ch_' + k)}${k === 'all' ? '' : ` (${by[k].length})`}</button>`).join('')}</div></div>
      <div class="list chl">${rows.length ? rows.slice(0, 2000).map(r => `
        <div class="row ch" data-ch="${r.idx}" tabindex="0" role="button">
          <div class="c-name"><b>${esc(r.it.name)}</b><small>${[r.it.sku && t('f_sku') + ': ' + esc(r.it.sku), r.it.cat && esc(r.it.cat)].filter(Boolean).join(' · ')}</small></div>
          <div class="c-ch"><span class="ab">${fmt(r.a, 3)} → <b>${fmt(r.b, 3)}</b> ${esc(r.it.unit || '')}</span>
          <i class="d ${r.type === 'new' ? 'new' : r.d > 0 ? 'up' : 'dn'}">${r.type === 'new' ? t('new') : r.type === 'gone' ? t('ch_gone').toLowerCase() : (r.d > 0 ? '+' : '') + fmt(r.d, 3)}</i></div>
        </div>`).join('') : `<div class="none">${t('ch_nochg')}</div>`}</div>`;
  }

  /* ---------- телефон: QR-код ҳәм орнатыў ---------- */
  const LIVE = 'https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/sklad/';
  const UA = navigator.userAgent;
  const IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const ANDROID = /Android/.test(UA);
  const MOBILE = IOS || ANDROID || /Mobile/.test(UA);
  const STANDALONE = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  let installEvt = null, installed = false;
  // Telegram, Instagram ҳ.т.б. ишиндеги браузерден программаны орнатыўға болмайды — Chrome / Safari-де ашыў керек
  const INAPP = /Telegram/i.test(UA) ? 'Telegram' : /Instagram/.test(UA) ? 'Instagram' : /FBAN|FBAV|FB_IAB/.test(UA) ? 'Facebook'
    : (ANDROID && /; wv\)/.test(UA)) || (IOS && !/Safari\//.test(UA)) ? '-' : '';
  // бетлер: sklad — ийеси, satiw — «Баҳалар», esik — «Есиклер»
  const PAGE = LAM ? 'laminat' : DOOR ? 'esik' : SALE ? 'satiw' : 'sklad';
  const pageUrl = pg => LIVE + (pg === 'sklad' ? '' : pg + '.html');
  function qrBlock(pg, title) {
    const url = pageUrl(pg);
    return `<div class="qrb">${title ? `<h3>${title}</h3>` : ''}
      <img class="qr" src="icons/qr-${pg}.png" width="172" height="172" alt="QR">
      <a class="lnkbox" href="${url}" target="_blank" rel="noopener">${esc(url.replace(/^https:\/\//, ''))}</a>
      <div class="acts"><button type="button" class="btn" data-copyurl="${esc(url)}">${ic('copy')}<span>${t('ph_copy')}</span></button>
      ${navigator.share ? `<button type="button" class="btn" data-shareurl="${esc(url)}">${ic('out')}<span>${t('ph_share')}</span></button>` : ''}</div></div>`;
  }
  // телефонда: жоқарыда «Жүклеп алыў» жолағы (жасырылса — 3 күннен кейин қайта шығады)
  const DLKEY = 'neo.dlhide.' + PAGE;
  const dlHidden = () => { try { return Date.now() - (+localStorage.getItem(DLKEY) || 0) < 3 * 864e5; } catch (e) { return false; } };
  function renderDl() {
    let el = $('#dlbar');
    if (!MOBILE || FRAMED || STANDALONE || installed || dlHidden()) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'dlbar'; $('main').prepend(el); }
    el.innerHTML = `<img src="icons/icon-192.png" width="44" height="44" alt=""><p>${esc(t('dl_bar', { a: t('app') }))}</p>
      <div class="acts"><button type="button" class="btn red" data-act="dl">${ic('dl')}<span>${t('dl_btn')}</span></button>
      <button type="button" class="btn" data-act="dlhide">${t('dl_hide')}</button></div>`;
  }
  function doDl() { if (installEvt) doInstall(); else openDl(); }
  function linkBox(url) {
    return `<a class="lnkbox" href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace(/^https?:\/\//, ''))}</a>
      <div class="acts dlc"><button type="button" class="btn" data-copyurl="${esc(url)}">${ic('copy')}<span>${t('ph_copy')}</span></button></div>`;
  }
  function openDl() {
    const url = location.href.replace(/#.*$/, '');
    const s = `<b class="ishare">${ic('share')}</b>`;
    let body;
    if (STANDALONE) body = `<p>${t('ph_done')}</p>`;
    else if (ANDROID && INAPP) {
      const intent = `intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`;
      body = `<p class="dlw">${t('dl_inapp', { b: esc(INAPP === '-' ? t('dl_app') : INAPP) })}</p>
        <div class="acts"><a class="btn red" href="${esc(intent)}">${ic('out')}<span>${t('dl_chrome')}</span></a></div>
        <p class="soft">${t('dl_link')}</p>${linkBox(url)}
        <ul class="phs"><li>${t('dl_and')}</li></ul>`;
    } else if (ANDROID) {
      body = `<ul class="phs"><li>${/SamsungBrowser/.test(UA) ? t('dl_sam') : t('dl_and')}</li></ul>`;
    } else if (IOS) {
      const other = !INAPP && /CriOS|FxiOS|EdgiOS|YaBrowser|OPiOS/.test(UA);
      body = `${INAPP ? `<p class="dlw">${t('dl_inapp_ios', { b: esc(INAPP === '-' ? t('dl_app') : INAPP), s })}</p>`
        : other ? `<p class="dlw">${t('ph_ios_safari')}</p>${linkBox(url)}` : ''}
        <ul class="phs"><li>${t('dl_ios', { s })}</li></ul>`;
    } else body = `<ul class="phs"><li>${t('dl_and')}</li><li>${t('dl_ios', { s })}</li></ul>`;
    if (!STANDALONE) body += `<p class="soft">${t('dl_after', { a: esc(t('app')) })}${IOS ? ' ' + t('dl_ios_login') : ''}</p>`;
    if (!SALE) body += qrBlock('satiw', t('ph_sale')) + qrBlock('esik', t('ph_door')) + qrBlock('laminat', t('ph_lam'));
    openDlg(t('dl_title'), body,
      `${installEvt ? `<button type="button" class="btn red" data-act="inst">${ic('dl')}<span>${t('dl_btn')}</span></button>` : ''}
       <button type="button" class="btn ${installEvt ? '' : 'red'}" data-act="close">${t('close')}</button>`);
  }
  function openPhone() {
    if (MOBILE) return openDl();
    openDlg(t('ph_title'), `<p class="soft">${t('ph_scan')}</p>${qrBlock(PAGE)}
      <p class="soft">${t('ph_then')}</p>
      <ul class="phs"><li>${t('ph_android')}</li><li>${t('ph_ios')}</li></ul>
      ${!SALE ? qrBlock('satiw', t('ph_sale')) + qrBlock('esik', t('ph_door')) + qrBlock('laminat', t('ph_lam')) : ''}`,
      `<button type="button" class="btn red" data-act="close">${t('close')}</button>`);
  }
  function doInstall() {
    const e = installEvt;
    if (!e) return;
    e.prompt();
    e.userChoice.finally(() => { installEvt = null; renderHead(); });
    if (dlg.open) dlg.close();
  }

  /* ---------- диалоглар ---------- */
  const dlg = $('#dlg');
  function openDlg(title, body, foot = '') {
    dlg.innerHTML = `<div class="dh"><h2>${title}</h2><button type="button" class="qx" data-act="close" aria-label="${esc(t('close'))}">${ic('x')}</button></div>
      <div class="db">${body}</div>${foot ? `<div class="df">${foot}</div>` : ''}`;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  function openItem(it, gone) {
    const st = gone ? 'out' : status(it);
    const rows = [];
    const add = (k, v) => { if (v !== undefined && v !== null && v !== '') rows.push(`<dt>${k}</dt><dd>${v}</dd>`); };
    add(t('f_sku'), esc(it.sku));
    add(t('f_barcode'), esc(it.barcode));
    for (const f of FACETS) add(t('f_' + f), esc(it[f]));
    for (const f of MONEYF) if (it[f]) add(t('s_' + f), moneyHtml(it[f], true));
    if (!it.cost && it.avg) add(t('s_cost') + ' ≈', moneyHtml(costOf(it), true));
    if (it.x && S.data.extraCols) S.data.extraCols.forEach((h, i) => add(esc(h), esc(it.x[i])));
    let delta = '';
    if (gone) delta = `<p class="dl dn">${t('d_gone')}<br>${t('d_prev', { d: dt(S.prev.at), v: `${fmt(it.qty, 3)} ${esc(it.unit || '')}` })}</p>`;
    else if (S.prevMap) {
      const p = S.prevMap.get(it.k);
      delta = p ? `<p class="dl">${t('d_prev', { d: dt(S.prev.at), v: `${fmt(p.qty, 3)} ${esc(p.unit || '')}` })} ${deltaHtml(it)}</p>`
        : `<p class="dl up">${t('d_new')}</p>`;
    }
    const qty = gone ? 0 : it.qty;
    const per = whMode() && !DOOR ? S.whMap.get(baseKey(it)) || [] : [];
    const whl = per.length ? `<div class="whl"><h3>${t('wh_by')}</h3>${per.map(x =>
      `<button type="button" class="${x.store === it.store ? 'on' : ''}" data-whgo="${esc(x.store)}"><span>${esc(x.store)}</span><b>${fmt(x.qty, 3)} <small>${esc(x.unit || '')}</small></b></button>`).join('')}</div>` : '';
    openDlg(esc(it.name), `
      <div class="big-q ${st}"><b>${fmt(qty, 3)}</b> <span>${esc(it.unit || '')}</span><i>${t('st_' + st)}</i></div>
      ${it.store && whMode() ? `<p class="soft">${t('f_store')}: <b>${esc(it.store)}</b></p>` : ''}
      ${delta}${whl}
      <dl class="kv">${rows.join('')}</dl>`,
      `<button type="button" class="btn" data-act="copy">${ic('copy')}<span>${t('copy')}</span></button>
       <button type="button" class="btn red" data-act="close">${t('close')}</button>`);
    dlg._copy = `${it.name}${it.sku ? ` (${t('f_sku')}: ${it.sku})` : ''} — ${fmt(qty, 3).replace(/\u00a0/g, ' ')} ${it.unit || ''}`.trim();
  }

  function openSettings() {
    const d = S.data;
    const colsList = d ? Object.entries(d.cols).map(([f, h]) => `<li><b>${esc(h)}</b> → ${t(MONEYF.includes(f) ? 's_' + f : 'f_' + f)}</li>`).join('') : '';
    openDlg(t('settings'), `
      ${ibSection()}
      ${DOOR && whMode() ? `<label class="fld"><span>${t('mw')}</span><select id="mwSel" class="chip">${S.wh ? '' : '<option value="" selected>—</option>'}${S.data.whs.map(w =>
        `<option value="${esc(w)}" ${w === S.wh ? 'selected' : ''}>${esc(w)}</option>`).join('')}</select><small>${t('mw_h')}</small></label>` : ''}
      ${SALE ? ptSection() : `<label class="fld"><span>${t('set_rate')}</span><span class="inp"><em>1 USD =</em><input type="number" inputmode="decimal" min="0" step="any" id="sRate" value="${cfg.rate}"><em>UZS</em></span><small>${t('set_rate_h')}</small></label>`}
      <label class="fld"><span>${t('set_low')}</span><span class="inp"><em>≤</em><input type="number" inputmode="decimal" min="0" step="any" id="sLow" value="${cfg.low}"></span><small>${t('set_low_h')}</small></label>
      <div class="fld"><span>${t('set_lang')}</span><div class="seg">
        <button type="button" data-lang="kk" aria-pressed="${cfg.lang === 'kk'}">Қарақалпақша</button>
        <button type="button" data-lang="ru" aria-pressed="${cfg.lang === 'ru'}">Русский</button></div></div>
      ${d ? `<div class="fld"><span>${t('set_data')}</span>
        <dl class="kv sm"><dt>${t('set_file')}</dt><dd>${esc(d.src)}</dd><dt>${t('set_at')}</dt><dd>${dt(d.at)}${d.reportDate ? ' · ' + t('rep', { d: esc(d.reportDate) }) : ''}</dd>
        ${PV() ? `<dt>${t('set_prev')}</dt><dd>${esc(S.prev.src)} · ${dt(S.prev.at)}</dd>` : DOOR ? '' : `<dt>${t('set_prev')}</dt><dd>${t('set_none')}</dd>`}</dl>
        <details><summary>${t('set_cols')} (${Object.keys(d.cols).length})</summary><ul class="cols">${colsList}</ul>
        ${d.extraCols && d.extraCols.length ? `<p class="soft">${t('set_extra')}: ${d.extraCols.map(esc).join(', ')}</p>` : ''}</details>
        <button type="button" class="btn ghost-red" data-act="wipe">${t('set_clear')}</button></div>` : ''}
      ${SALE || FRAMED ? '' : `<div class="fld"><span>${t('sale_link')}</span><small>${t('sale_link_h')}</small>
        <a class="lnkbox" href="satiw.html" target="_blank" rel="noopener">${esc(new URL('satiw.html', location.href).href.replace(/^https?:\/\//, ''))}</a></div>
      <div class="fld"><span>${t('door_link')}</span><small>${t('door_link_h')}</small>
        <a class="lnkbox" href="esik.html" target="_blank" rel="noopener">${esc(new URL('esik.html', location.href).href.replace(/^https?:\/\//, ''))}</a></div>
      <div class="fld"><span>${t('lam_link')}</span><small>${t('lam_link_h')}</small>
        <a class="lnkbox" href="laminat.html" target="_blank" rel="noopener">${esc(new URL('laminat.html', location.href).href.replace(/^https?:\/\//, ''))}</a></div>`}
      ${FRAMED ? '' : `<div class="fld"><button type="button" class="btn al" data-act="phone">${ic('phone')}<span>${STANDALONE ? t('ph_done') : t('ph_open')}</span></button></div>`}`,
      `<button type="button" class="btn red" data-act="close">${t('close')}</button>`);
    const fil = $('#ibFil'), every = $('#ibEvery'), pts = $('#ptSel'), mw = $('#mwSel');
    if (mw) mw.addEventListener('change', () => { if (mw.value) { setWh(mw.value); render(); } });
    if (pts) pts.addEventListener('change', () => { ib.ptype = pts.value; ib.at = 0; saveIb(); dlg.close(); sync(true); });
    if (fil) fil.addEventListener('change', () => setFilial(fil.value));
    if (every) every.addEventListener('change', () => { cfg.every = +every.value; SS('every', cfg.every); ib.auto = cfg.every > 0; saveIb(); autoSync(); });
    if ($('#sRate')) $('#sRate').addEventListener('input', e => { cfg.rate = Math.max(0, +e.target.value || 0); SS('rate', cfg.rate); if (S.data) render(); });
    $('#sLow').addEventListener('input', e => { cfg.low = Math.max(0, +e.target.value || 0); SS('low', cfg.low); if (S.data) render(); });
  }

  function ptSection() {
    const list = ib.ptypes || [];
    if (!ibOn() || (!list.length && !ib.noPrice)) return '';
    const cur = String(ib.ptype ?? '');
    return `<div class="fld"><span>${t('pt')}</span>
      ${list.length ? `<select id="ptSel" class="chip">${cur && list.some(x => String(x.id) === cur) ? '' : '<option value="" selected>—</option>'}${list.map(x =>
        `<option value="${esc(x.id)}" ${String(x.id) === cur ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : ''}
      ${ib.noPrice ? `<p class="ferr">${t('pt_none')}</p>` : `<small>${t('pt_h')}${ib.ptName ? ` (${esc(ib.ptName)})` : ''}</small>`}</div>`;
  }

  function ibSection() {
    if (FRAMED) return `<div class="fld"><span>iBox</span><small>${t('ib_framed')}</small></div>`;
    if (!ib.token && !ib.user) {
      return `<div class="fld"><span>iBox</span><small>${t('ib_off')}</small>${ib.err ? `<p class="ferr">${esc(ib.err)}</p>` : ''}
        <div class="acts"><button type="button" class="btn red" data-act="ib">${ic('plug')}<span>${t('ib_connect')}</span></button></div></div>`;
    }
    const fils = ib.filials || [];
    const filRow = fils.length > 1
      ? `<dt>${t('ib_fil')}</dt><dd><select id="ibFil" class="chip">${fils.map(f => `<option value="${esc(f.id)}" ${String(f.id) === String(ib.filial) ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></dd>`
      : ib.filialName ? `<dt>${t('ib_fil')}</dt><dd>${esc(ib.filialName)}</dd>` : '';
    return `<div class="fld"><span>iBox · ${esc(ib.host || DEF_HOST)}</span>
      <dl class="kv sm"><dt>${t('ib_user')}</dt><dd>${esc(ib.user || ib.login || '')}</dd>${filRow}
        <dt>${t('ib_last')}</dt><dd>${ib.at ? dt(ib.at) : '—'}</dd></dl>
      ${ib.err ? `<p class="ferr">${esc(ib.err)}</p>` : ''}
      <p class="priv ro">${ic('eye')}<span>${t(SALE && ib.own && ib.token ? 'ib_own' : SALE ? 'ib_ro_sale' : 'ib_ro')}</span></p>
      ${ib.token ? `<label class="fld ev"><span>${t('ib_every')}</span><select id="ibEvery" class="chip">${EVERY.map(m =>
        `<option value="${m}" ${m === cfg.every ? 'selected' : ''}>${t('ev_' + m)}</option>`).join('')}</select><small>${t('ib_every_h')}</small></label>` : ''}
      <div class="acts">${ib.token
        ? `<button type="button" class="btn red" data-act="sync">${ic('sync')}<span>${t('ib_sync')}</span></button>`
        : `<button type="button" class="btn red" data-act="ib">${ic('plug')}<span>${t('ib_relogin')}</span></button>`}
        ${SALE ? '' : `<button type="button" class="btn" data-act="pick">${ic('file')}<span>${t('ib_file')}</span></button>`}
        <button type="button" class="btn" data-act="ibout">${ic('out')}<span>${t('ib_out')}</span></button></div></div>`;
  }

  function openPaste() {
    openDlg(t('p_title'), `<p class="soft">${t('p_hint')}</p><textarea id="pasteBox" rows="6" placeholder="${esc(t('p_ph'))}"></textarea>`,
      `<button type="button" class="btn" data-act="close">${t('close')}</button>`);
    const box = $('#pasteBox');
    box.addEventListener('paste', e => {
      e.preventDefault();
      e.stopPropagation();
      handlePaste(e.clipboardData);
    });
    box.addEventListener('input', () => { if (box.value.includes('\n')) { const v = box.value; box.value = ''; handlePaste(null, v); } });
    box.focus();
  }

  /* ---------- импорт ---------- */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg, kind = '', ms = 3800) {
    toastEl.innerHTML = msg;
    toastEl.className = 'show ' + kind;
    clearTimeout(toastT);
    if (ms) toastT = setTimeout(() => { toastEl.className = ''; }, ms);
  }
  function fail(e) {
    console.warn(e);
    const k = 'err_' + (e && e.code ? e.code : 'format');
    toast(esc(L[cfg.lang][k] ? t(k) : t('err_format')), 'err', 7000);
  }

  async function importFile(file) {
    if (!file || SALE) return;
    toast(t('busy'), '', 0);
    try {
      const u8 = new Uint8Array(await file.arrayBuffer());
      await accept(await P.readFile(file.name, u8), file.name);
    } catch (e) { fail(e); }
  }
  async function handlePaste(cd, plain) {
    if (SALE) return;
    try {
      const html = cd ? cd.getData('text/html') : '';
      const text = cd ? cd.getData('text/plain') : plain;
      if (!html && !(text || '').trim()) return;
      await accept(P.readPaste(html, text), t('pasted'));
    } catch (e) { fail(e); }
  }
  const compact = d => ({
    at: d.at, src: d.src, filial: d.filial, reportDate: d.reportDate, whs: d.whs,
    items: d.items.map(({ k, name, sku, unit, qty, cat, group, brand, store }) => ({ k, name, sku, unit, qty, cat, group, brand, store })),
  });
  // сатыў нусқасы: өзиндик баҳа сақланбайды. Сатыў баҳасы = «Ожидаемая выручка» (сатыў баҳа түри бойынша) / саны
  function toSale(items, derive = true) {
    const pm = new Map();
    if (derive) {
      for (const it of items) {
        if (!it.revenue || !(it.qty > 0)) continue;
        const b = baseKey(it);
        if (pm.has(b)) continue;
        const p = {};
        for (const c in it.revenue) p[c] = Math.round(it.revenue[c] / it.qty * 10000) / 10000;
        pm.set(b, p);
      }
    }
    return items.map(it => {
      const o = { k: it.k, name: it.name, qty: it.qty };
      for (const f of ['sku', 'barcode', 'unit', 'cat', 'group', 'brand', 'store']) if (it[f]) o[f] = it[f];
      const p = it.price || pm.get(baseKey(it));
      if (p) o.price = p;
      return o;
    });
  }
  const saleCols = cols => Object.fromEntries(Object.entries(cols || {}).filter(([f]) => !['cost', 'avg', 'revenue'].includes(f)));

  function resetView() {
    S.q = ''; S.st = 'all'; S.chf = 'all'; S.barFor = '';
    for (const f of FACETS) S.f[f] = '';
    S.tab = 'items';
  }
  async function accept(rows, src) {
    const r = P.toItems(rows);
    if (SALE) {
      const rc = r.cols;
      r.items = toSale(r.items);
      r.cols = saleCols(rc);
      if (!r.cols.price && r.items.some(i => i.price)) r.cols.price = rc.revenue || 'price';
    }
    const snap = { items: r.items, cols: r.cols, extraCols: SALE ? [] : r.extraCols, reportDate: r.reportDate, src, at: Date.now() };
    const prev = S.data ? compact(S.data) : null;
    try {
      await DB.put('cur', snap);
      if (prev) await DB.put('prev', prev);
    } catch (e) { console.warn('IndexedDB', e); }
    if (prev) S.prev = prev;
    S.data = snap;
    resetView();
    prepare();
    if (dlg.open) dlg.close();
    render();
    scrollTo(0, 0);
    toast(esc(t('ok_import', { n: fmt(r.items.length, 0) })) + (S.prev ? ' · ' + esc(t('ok_cmp')) : '') + (!r.cols.qty ? '<br>' + esc(t('warn_qty')) : ''), 'ok');
  }

  /* ---------- iBox-тан өзи алыў ---------- */
  // iBox сайтының өз API-ы: user/login → токен, user/info → филиаллар, report/days-in-stock/by-product → «Анализ остатков»
  const DEF_HOST = 'neodoors.ibox.io';
  const HOST_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(ibox\.io|iboxteam\.uz)$/;
  const REPORT = 'report/days-in-stock/by-product';
  const EVERY = [1, 2, 5, 15, 0]; // минут; 0 — өширилген
  let ib = LS('ibox', null) || {};
  const saveIb = () => SS('ibox', ib);
  // Ийесиниң өз қурылмасы: усы браузерде «Склад» бетине кирилген болса, «Баҳалар» ҳәм «Есиклер» сол кириўди қолланады.
  // Бул қурылмада сол токен онсыз да сақлаўлы, сонлықтан сатыўшылардың телефонына жазыў рухсаты бар токен келмейди.
  const ownerIb = () => {
    if (!SALE || FRAMED) return null;
    try { const o = JSON.parse(localStorage.getItem('sklad.ibox') || 'null'); return o && typeof o.token === 'string' && o.token ? o : null; } catch (e) { return null; }
  };
  function adoptOwner() {
    const o = ownerIb();
    if (ib.own && ib.token && (!o || o.token !== ib.token)) { // ийеси «Склад»тан шыққан ямаса қайта кирген
      ib = { host: ib.host, login: ib.login, auto: ib.auto, ptype: ib.ptype, noOwn: ib.noOwn };
      saveIb();
    }
    if (ib.token || !o || o.token === ib.noOwn) return false;
    ib = {
      host: o.host, login: o.login, token: o.token, user: o.user, filials: o.filials, filial: o.filial, filialName: o.filialName,
      cur: o.cur, auto: ib.auto !== false, at: 0, own: true, ptype: ib.ptype,
    };
    saveIb();
    return true;
  }
  adoptOwner();
  const ibOn = () => !FRAMED && !!ib.token;
  const ibWas = () => !FRAMED && !ib.token && !!ib.user; // кириў мүддети питкен
  const ibErr = (code, status, info) => Object.assign(new Error('iBox: ' + code), { ib: code, status, info });
  const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
  const hm = ms => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

  // Программа iBox-қа ҳеш нәрсе жазбайды: тек кириў (POST user/login) ҳәм усы оқыў сораўлары (GET)
  const IB_READ = new Set(['user/info', 'user/logout', REPORT, 'core/directory']);
  async function api(path, o = {}) {
    const post = path === 'user/login';
    if (!post && (o.body || !IB_READ.has(path))) throw new Error('iBox: тек оқыў — ' + path);
    const url = new URL(`https://${o.host || ib.host || DEF_HOST}/api/${path}`);
    for (const [k, v] of Object.entries(o.params || {})) {
      if (v !== undefined && v !== null) url.searchParams.set(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
    }
    const headers = { Accept: 'application/json' };
    if (post) headers['Content-Type'] = 'application/json';
    const tok = o.token !== undefined ? o.token : ib.token;
    if (tok) headers.Authorization = 'Bearer ' + tok;
    const fil = o.filial !== undefined ? o.filial : ib.filial;
    if (fil !== undefined && fil !== null && fil !== '') headers['Filial-Id'] = String(fil);
    const ac = new AbortController();
    const tm = setTimeout(() => ac.abort(), o.timeout || 120000);
    let res, data = null;
    try {
      res = await fetch(url, {
        method: post ? 'POST' : 'GET', headers, body: post ? JSON.stringify(o.body || {}) : undefined,
        signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
      });
      data = await res.json().catch(() => null);
    } catch (e) {
      throw ibErr(ac.signal.aborted ? 'timeout' : 'net');
    } finally { clearTimeout(tm); }
    if (!res.ok) {
      const st = res.status;
      const msg = data && typeof data.message === 'string' ? data.message.slice(0, 200) : '';
      throw ibErr(st === 401 ? 'auth' : st === 403 ? 'perm' : st === 402 ? 'pay' : 'http', st, msg);
    }
    return data;
  }

  function ibMsg(e) {
    const c = e && e.ib;
    if (!c) return t('ib_e_shape');
    if (c === 'ro') return `${t('ib_e_ro', { p: t('app') })} ${t('ro_how')} ${t('ro_owner')} (${e.info})`;
    let m = t('ib_e_' + c, { s: e.status || '' });
    if (e.info && (c === 'http' || c === 'shape' || (c === 'login' && !/incorrect login/i.test(e.info)))) m += ' ' + e.info;
    return m;
  }

  const userName = u => (u && typeof u === 'object' && ([u.first_name, u.last_name].filter(Boolean).join(' ') || u.name || u.login || u.email || u.phone)) || '';
  async function loadInfo(o) {
    const info = await api('user/info', o);
    if (!info || typeof info !== 'object') throw ibErr('shape', 0, 'user/info');
    const g = info.global_config || {}, c = info.config || {};
    return {
      user: String(userName(info.user) || ''),
      filials: (Array.isArray(info.filials) ? info.filials : []).filter(f => f && f.id != null).map(f => ({ id: f.id, name: String(f.name || f.id) })),
      def: info.default_filial_id,
      cur: P.curOf(g.base_currency) || P.curOf(g.main_currency) || P.curOf(c.default_currency) || '',
      spt: c.default_sale_price_type && typeof c.default_sale_price_type === 'object' ? c.default_sale_price_type.id : c.default_sale_price_type,
      w: writePerms(info),
    };
  }

  // «Баҳалар» бети тек көриў рухсаты бар аккаунтты қабыл етеди.
  // iBox рухсатлары user/info → access ичинде: {"document.order.list": 1, "document.order.create": 1, "report.days-in-stock": 1, ...}
  // Тек көриўге тийисли атлардан басқа ҳәр бир рухсат (create, edit, delete, set-status…) — жазыў деп есапланады.
  const RO_LAST = new Set(['list', 'view', 'index', 'show', 'detail', 'details', 'info', 'get', 'history', 'price-history',
    'product-movement', 'average-cost', 'deleted', 'download', 'debtors', 'by-month', 'creditors', 'act', 'with-bar-code',
    'price', 'export', 'print', 'stock', 'dont-use-custom-price']);
  const RO_KEYS = new Set(['home', 'dashboard', 'profile.list']);
  function writePerms(info) {
    const u = info.user || {};
    if (u.is_superadmin && u.is_superadmin !== '0') return ['superadmin'];
    const a = info.access;
    let names;
    if (Array.isArray(a)) names = a.map(x => (typeof x === 'string' ? x : x && (x.name || x.key || x.slug))).filter(x => typeof x === 'string');
    else if (a && typeof a === 'object') names = Object.keys(a).filter(k => a[k] && a[k] !== '0' && a[k] !== 'false');
    else return null; // белгисиз — қабыл етпеймиз
    return names.filter(n => !RO_KEYS.has(n) && !/^report\./.test(n) && !RO_LAST.has(n.split('.').pop()));
  }
  const roErr = w => ibErr('ro', 0, w === null ? t('ro_unk') : w.slice(0, 4).join(', ') + (w.length > 4 ? ` +${w.length - 4}` : ''));
  const roOk = w => Array.isArray(w) && !w.length;

  function openConnect(msg = (!ib.token && ib.ro) || '') {
    if (FRAMED) return;
    const host = ib.host || DEF_HOST;
    openDlg(t('ib_connect'), `
      <form id="ibf" class="ibf" autocomplete="on" novalidate>
        <p class="soft">${t('ib_lead')}</p>
        <p class="priv ro">${ic('eye')}<span>${t(SALE ? 'ib_ro_sale' : 'ib_ro')}</span></p>
        ${SALE ? `<p class="priv ro">${ic('lock')}<span>${t('ro_owner_l')}</span></p>` : ''}
        <label class="fld"><span>${t('ib_login')}</span><span class="inp"><input id="ibLogin" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${esc(t('ib_login_ph'))}" value="${esc(ib.login || '')}"></span></label>
        <label class="fld"><span>${t('ib_pass')}</span><span class="inp"><input id="ibPass" name="password" type="password" autocomplete="current-password"></span></label>
        <details ${host !== DEF_HOST ? 'open' : ''}><summary>${t('ib_host')}: ${esc(host)}</summary>
          <span class="inp"><em>https://</em><input id="ibHost" autocapitalize="none" spellcheck="false" value="${esc(host)}"></span></details>
        <p class="ferr" id="ibErr" ${msg ? '' : 'hidden'}>${esc(msg || '')}</p>
        <p class="priv">${ic('lock')}<span>${t('ib_priv')}</span></p>
      </form>`,
      `<button type="button" class="btn" data-act="close">${t('close')}</button>
       <button type="submit" form="ibf" class="btn red" id="ibGo">${ic('plug')}<span>${t('ib_enter')}</span></button>`);
    $('#ibf').addEventListener('submit', e => { e.preventDefault(); doLogin(); });
    (ib.login ? $('#ibPass') : $('#ibLogin')).focus();
  }

  async function doLogin() {
    const go = $('#ibGo');
    if (!go || go.disabled) return;
    const login = $('#ibLogin').value.trim(), password = $('#ibPass').value.trim();
    const host = $('#ibHost').value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, '');
    const err = m => { const el = $('#ibErr'); if (el) { el.textContent = m; el.hidden = false; } else toast(esc(m), 'err', 7000); };
    if (!login) return $('#ibLogin').focus();
    if (!password) return $('#ibPass').focus();
    if (!HOST_RE.test(host)) return err(t('ib_e_host'));
    go.disabled = true;
    go.lastElementChild.textContent = t('ib_wait');
    $('#ibErr').hidden = true;
    try {
      let r;
      try {
        r = await api('user/login', { host, token: '', filial: '', body: { login, password } });
      } catch (e) {
        if ([400, 401, 404, 422].includes(e.status)) e.ib = 'login';
        throw e;
      }
      const token = r && (r.token || (r.data && r.data.token));
      if (!token || typeof token !== 'string') throw ibErr('login');
      const inf = await loadInfo({ host, token, filial: '' });
      if (SALE && !roOk(inf.w)) {
        api('user/logout', { host, token, filial: '' }).catch(() => {});
        throw roErr(inf.w);
      }
      const def = inf.filials.find(f => String(f.id) === String(inf.def)) || inf.filials[0];
      ib = {
        host, login, token, user: inf.user || login, filials: inf.filials, cur: inf.cur,
        filial: def ? def.id : '', filialName: def ? def.name : '', auto: ib.auto !== false, at: 0,
      };
      if (inf.spt !== undefined && inf.spt !== null && inf.spt !== '') ib.ptype = inf.spt;
      saveIb();
      if (inf.filials.length > 1) { pickFilial(); return; }
      dlg.close();
      sync(true);
    } catch (e) {
      console.warn('iBox', e);
      err(ibMsg(e));
      if (go.isConnected) { go.disabled = false; go.lastElementChild.textContent = t('ib_enter'); }
    }
  }

  function pickFilial() {
    openDlg(t('ib_fil_t'), `<div class="fils">${(ib.filials || []).map(f =>
      `<button type="button" class="btn ${String(f.id) === String(ib.filial) ? 'red' : ''}" data-fil="${esc(f.id)}">${esc(f.name)}</button>`).join('')}</div>`);
  }
  function setFilial(id) {
    const f = (ib.filials || []).find(x => String(x.id) === String(id));
    if (!f) return;
    ib.filial = f.id; ib.filialName = f.name; ib.at = 0;
    saveIb();
    if (dlg.open) dlg.close();
    sync(true);
  }

  async function logout() {
    const token = ib.token, own = ib.own;
    ib = { host: ib.host, login: ib.login, auto: ib.auto };
    if (own) ib.noOwn = token; // «Склад»тағы кириў өз орнында қалады, бул бет оны қайта алмайды
    saveIb();
    if (token && !own) api('user/logout', { token }).catch(() => {});
    if (dlg.open) dlg.close();
    render();
  }

  function syncUi(on) {
    const bl = $('#btnLoad');
    bl.classList.toggle('busy', on);
    bl.disabled = on;
  }

  let syncing = null, infoTried = false, lastTry = 0;
  function sync(manual) {
    if (SALE && adoptOwner()) renderHead();
    if (!ibOn()) return Promise.resolve();
    if (syncing) return syncing;
    lastTry = Date.now();
    syncUi(true);
    if (manual) toast(esc(t('ib_busy')), '', 0);
    syncing = (async () => {
      try {
        if (SALE) {
          // ҳәр жаңалаўда тексеремиз: аккаунтқа кейин жазыў рухсаты берилсе де бет жабылады
          const inf = await loadInfo();
          if (!ib.own && !roOk(inf.w)) throw roErr(inf.w);
          if ((ib.ptype === undefined || ib.ptype === null || ib.ptype === '') && inf.spt !== undefined && inf.spt !== null && inf.spt !== '') ib.ptype = inf.spt;
          if (inf.cur) ib.cur = inf.cur;
          if (inf.user) ib.user = inf.user;
          if (inf.filials.length) ib.filials = inf.filials;
        } else if (!ib.cur && !infoTried) {
          infoTried = true;
          try {
            const inf = await loadInfo();
            ib.cur = inf.cur;
            if (inf.user) ib.user = inf.user;
            if (inf.filials.length) ib.filials = inf.filials;
          } catch (e) { if (e.ib === 'auth') throw e; }
        }
        const rows = await fetchReport({});
        if (!rows.length) throw ibErr('empty');
        const pt = lastPT;
        let cur = ib.cur || '';
        let r = P.fromIbox(rows, cur);
        if (!cur) { // тийкарғы валюта белгисиз болса — ең көп ушырасатуғынын аламыз
          const cnt = {};
          for (const it of r.items) for (const c in it.cost || {}) if (c) cnt[c] = (cnt[c] || 0) + 1;
          cur = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || '';
          if (cur) r = P.fromIbox(rows, cur);
        }
        if (!r.items.length) throw ibErr('shape', 0, Object.keys(rows[0] || {}).join(', '));
        const n = r.items.length;
        // ҳәр склад бөлек
        if (manual || !ib.whs || Date.now() - (ib.whsAt || 0) > 6 * 3600 * 1000) {
          try { ib.whs = await loadWarehouses(); ib.whsAt = Date.now(); } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox складлар', e); }
        }
        let whs = null;
        if (ib.whs && ib.whs.length > 1) {
          const per = [];
          try {
            whs = [];
            for (const w of ib.whs) {
              const x = P.fromIbox(await fetchReport({ warehouse_ids: [w.id] }), cur, w.name);
              if (!x.items.length) continue;
              whs.push(w.name);
              for (const it of x.items) per.push(it);
            }
            r.items = r.items.concat(per);
          } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox склад есабаты', e); whs = null; }
          if (whs && !whs.length) whs = null;
        }
        let noPrice = false;
        const hadNoPrice = !!ib.noPrice;
        if (SALE) {
          // price_type: null — iBox «ақырғы келиў баҳасы» бойынша санаған (бул өзиндик баҳа), оны көрсетпеймиз
          noPrice = pt === null;
          r.items = toSale(r.items, !noPrice);
          r.cols = saleCols(r.cols);
          if (r.items.some(i => i.price)) r.cols.price = 'expected_income / quantity';
          if (manual || !ib.ptypes || Date.now() - (ib.ptypesAt || 0) > 6 * 3600 * 1000) {
            try { ib.ptypes = await loadPriceTypes(); ib.ptypesAt = Date.now(); } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox баҳа түрлери', e); }
          }
          ib.ptName = pt && typeof pt === 'object' ? String(pt.name || '') : '';
          ib.noPrice = noPrice;
        }
        ib.at = Date.now(); ib.err = '';
        saveIb();
        await applyIbox(r, whs);
        if (noPrice) { if (manual || !hadNoPrice) toast(esc(t('pt_none')), 'err', 8000); manual = false; }
        if (manual) toast(esc(t('ib_ok', { n: fmt(DOOR ? S.data.items.filter(it => whOk(it) && dgOf(it) >= 0).length : n, 0) })) + (PV() ? ' · ' + esc(t('ok_cmp')) : ''), 'ok');
      } catch (e) { ibFail(e, manual); } finally {
        syncing = null;
        syncUi(false);
        renderHead();
      }
    })();
    return syncing;
  }

  const pickRows = x => (Array.isArray(x) ? x : x && Array.isArray(x.data) ? x.data : x && x.data && Array.isArray(x.data.data) ? x.data.data : null);
  let lastPT;
  async function fetchReport(filters) {
    const params = { desc: 1, filters };
    if (SALE && ib.ptype !== undefined && ib.ptype !== null && ib.ptype !== '') params.price_type_id = ib.ptype;
    const res = await api(REPORT, { params });
    lastPT = res && typeof res === 'object' && 'price_type' in res ? res.price_type : undefined;
    if (res && res.error) throw ibErr('http', 0, typeof res.error === 'string' ? res.error : '');
    let rows = pickRows(res);
    if (!rows) throw ibErr('shape', 0, res && typeof res === 'object' ? Object.keys(res).join(', ') : typeof res);
    // бетлерге бөлинген болса (ҳәзир iBox ҳәммесин бирден береди)
    const total = res && +res.total;
    if (total > rows.length && (res.last_page || res.current_page || res.per_page)) {
      for (let pg = 2; rows.length < total && pg <= 200; pg++) {
        const more = pickRows(await api(REPORT, { params: { ...params, page: pg } })) || [];
        if (!more.length || (more[0] && rows[0] && more[0].id !== undefined && more[0].id === rows[0].id)) break;
        rows = rows.concat(more);
      }
    }
    return rows;
  }
  // сатыўда қолланылатуғын баҳа түрлери
  async function loadPriceTypes() {
    const res = await api('core/directory', { params: { data: 'product_price_type', use_in_sale: 1, per_page: 100, page: 1 } });
    return (pickRows(res) || []).filter(x => x && x.id != null).map(x => ({ id: x.id, name: String(x.name || x.id) }));
  }
  // складлар дизими — iBox-тағы склад таңлаў қутысы сыяқлы
  async function loadWarehouses() {
    const out = [];
    for (let pg = 1; pg <= 20; pg++) {
      const res = await api('core/directory', { params: { data: 'core_warehouse', per_page: 100, page: pg } });
      const list = pickRows(res) || [];
      for (const w of list) if (w && w.id != null) out.push({ id: w.id, name: String(w.name || w.id).trim() });
      if (!list.length || !res || !(+res.last_page > pg)) break;
    }
    const cnt = {};
    for (const w of out) cnt[w.name] = (cnt[w.name] || 0) + 1;
    for (const w of out) if (cnt[w.name] > 1) w.name += ' #' + w.id;
    return out;
  }

  function ibFail(e, manual) {
    console.warn('iBox', e, e && e.info);
    if (e && e.ib === 'auth') {
      if (ib.own) ib.noOwn = ib.token; // «Склад»тағы ескирген токенди қайта алмаймыз
      ib.token = '';
      saveIb();
      toast(`${esc(t('ib_e_auth'))} <button type="button" class="tl" data-act="ib">${t('ib_relogin')}</button>`, 'err act', 0);
      return;
    }
    if (e && e.ib === 'ro') { // жазыў рухсаты бар аккаунт — шығарамыз
      const tok = ib.token;
      ib.token = '';
      ib.err = ib.ro = ibMsg(e);
      saveIb();
      if (tok) api('user/logout', { token: tok }).catch(() => {});
      toast(`${esc(t('ib_e_ro', { p: t('app') }))} <button type="button" class="tl" data-act="ib">${t('ib_relogin')}</button>`, 'err act', 0);
      return;
    }
    if (!manual && e && (e.ib === 'net' || e.ib === 'timeout') && !navigator.onLine) return;
    ib.err = ibMsg(e);
    saveIb();
    toast(esc(ib.err), 'err', manual ? 8000 : 5000);
  }

  // iBox-тан келген мағлыўматты қойыў. Салыстырыў ушын «алдыңғы» — алдыңғы күнниң ақырғы ҳалаты
  async function applyIbox(r, whs) {
    const now = Date.now();
    const snap = { items: r.items, cols: r.cols, extraCols: [], reportDate: '', src: 'iBox', filial: ib.filial, at: now };
    if (whs) snap.whs = whs;
    const old = S.data;
    let prev = S.prev;
    if (old) {
      if (old.src === 'iBox' && String(old.filial) !== String(ib.filial)) prev = null;
      else if (old.src !== 'iBox' || !sameDay(old.at, now)) prev = compact(old);
    }
    if (prev && prev.src === 'iBox' && String(prev.filial) !== String(ib.filial)) prev = null;
    try {
      await DB.put('cur', snap);
      if (!prev) await DB.del('prev');
      else if (prev !== S.prev) await DB.put('prev', prev);
    } catch (e) { console.warn('IndexedDB', e); }
    S.data = snap;
    S.prev = prev;
    prepare();
    if (!old || old.src !== 'iBox') {
      resetView();
      render();
      scrollTo(0, 0);
      return;
    }
    // көрип атырған жерди бузбай қайта сызыў
    const y = scrollY;
    render();
    if (S.tab === 'items') while (S.shown < S.view.length && document.documentElement.scrollHeight < y + innerHeight * 2) more();
    scrollTo(0, y);
  }

  // Өзи жаңалаў: ашылғанда ҳәм бетке қайтқанда (ақырғысы 1 минуттан ески болса), ашық турғанда — таңланған аралықта.
  // Бет көринбей турғанда (басқа бетте, экран өшик) iBox-қа сораў жиберилмейди.
  if (!EVERY.includes(cfg.every)) cfg.every = ib.auto === false ? 0 : 2;
  function autoSync(e) {
    const now = Date.now(), ms = cfg.every * 60000;
    const gap = e && e.type === 'tick' ? ms - 2500 : Math.min(ms, 60000);
    if (ibOn() && ms > 0 && navigator.onLine && document.visibilityState === 'visible' && !syncing &&
      now - lastTry > gap && (!ib.at || now - ib.at > gap || !S.data)) sync(false);
  }
  document.addEventListener('visibilitychange', autoSync);
  if (SALE) addEventListener('storage', e => { if (e.key === 'sklad.ibox' && !ib.token && adoptOwner()) { render(); sync(false); } });
  addEventListener('online', autoSync);
  setInterval(() => autoSync({ type: 'tick' }), 5000);

  /* ---------- экспорт ---------- */
  function exportRows() {
    const list = S.view;
    const mcur = S.money.map(f => [f, [...new Set(list.flatMap(it => curs(it[f])))]]);
    const extra = S.data.extraCols || [];
    const head = [t('f_name'), t('f_sku'), t('f_qty'), t('f_unit')]
      .concat(...mcur.map(([f, cs]) => cs.map(c => t('s_' + f) + (c ? ', ' + c : ''))), S.facets.map(f => t('f_' + f)), extra);
    const num = n => (n === undefined || n === null ? '' : String(r3(n)).replace('.', ','));
    return [head].concat(list.map(it => [it.name, it.sku, num(it.qty), it.unit]
      .concat(...mcur.map(([f, cs]) => cs.map(c => num(it[f] && it[f][c]))), S.facets.map(f => it[f] || ''), extra.map((h, i) => (it.x && it.x[i]) || ''))));
  }
  function openExport() {
    openDlg(t('x_title'), `<p class="soft">${t('x_hint', { n: fmt(S.view.length, 0) })}</p>`,
      `${FRAMED ? '' : `<button type="button" class="btn" data-act="csvfile">${ic('dl')}<span>${t('x_file')}</span></button>`}
       <button type="button" class="btn red" data-act="tsv">${ic('copy')}<span>${t('x_copy')}</span></button>`);
  }
  function copyTsv() {
    const tsv = exportRows().map(r => r.map(c => String(c == null ? '' : c).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
    const done = () => { dlg.close(); toast(esc(t('x_copied')), 'ok'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tsv).then(done, () => toast(esc(t('x_fail')), 'err'));
    else toast(esc(t('x_fail')), 'err');
  }
  function downloadCsv() {
    const csv = '\uFEFF' + exportRows().map(r => r.map(c => {
      c = String(c == null ? '' : c);
      return /[;"\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
    }).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const d = new Date();
    a.download = `sklad-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.csv`;
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    dlg.close();
  }

  function printList() {
    const f = [S.wh, S.q && `«${S.q}»`, ...S.facets.filter(k => S.f[k]).map(k => `${t('f_' + k)}: ${S.f[k] === NONE ? t('none_v') : S.f[k]}`), S.st !== 'all' && t('st_' + S.st)].filter(Boolean);
    $('#print').innerHTML = `<h1>Neo Doors — ${t('pr_title')}</h1>
      <p>${dt(Date.now())}${S.data.reportDate ? ' · ' + t('rep', { d: esc(S.data.reportDate) }) : ''} · ${esc(S.data.src)}${f.length ? ' · ' + f.map(esc).join(' · ') : ''} · ${fmt(S.view.length, 0)} ${t('k_pos').toLowerCase()}</p>
      <table><thead><tr><th>№</th><th>${t('f_name')}</th><th>${t('f_sku')}</th>${S.facets.includes('cat') ? `<th>${t('f_cat')}</th>` : ''}<th>${t('f_qty')}</th>${SALE ? `<th>${t('pr_price')}</th>` : ''}<th>${t('pr_count')}</th></tr></thead>
      <tbody>${S.view.map((it, i) => `<tr><td>${i + 1}</td><td>${esc(it.name)}</td><td>${esc(it.sku)}</td>${S.facets.includes('cat') ? `<td>${esc(it.cat)}</td>` : ''}<td class="r">${fmt(it.qty, 3)} ${esc(it.unit)}</td>${SALE ? `<td class="r">${it.price ? moneyText(it.price) : ''}</td>` : ''}<td></td></tr>`).join('')}</tbody></table>`;
    window.print();
  }

  /* ---------- ўақыялар ---------- */
  // «Баҳалар» бетинде файл жүклеў жоқ — мағлыўмат тек iBox-тан
  const fileIn = SALE ? null : $('#file');
  if (fileIn) fileIn.addEventListener('change', () => { const f = fileIn.files[0]; fileIn.value = ''; importFile(f); });
  $('#btnSet').addEventListener('click', openSettings);

  let qT;
  document.addEventListener('input', e => {
    if (e.target.id === 'q') {
      S.q = e.target.value;
      clearTimeout(qT);
      qT = setTimeout(() => { if (S.tab === 'items') { updateBar(); S.view = filtered().sort(SORTS[S.sort]); renderKpis(S.view); renderList(); } }, 120);
    }
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.matches('#bar select[data-f]')) { S.f[el.dataset.f] = el.value; renderItems(); }
    else if (el.id === 'sort') { S.sort = el.value; renderItems(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && $('#q') && !dlg.open) { e.preventDefault(); $('#q').focus(); }
    if (e.key === 'Escape' && e.target.id === 'q' && S.q) { e.preventDefault(); e.target.value = ''; S.q = ''; renderItems(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.row[role=button]')) { e.preventDefault(); e.target.click(); }
  });

  document.addEventListener('click', e => {
    const el = e.target.closest('button, .row, [data-act]');
    if (!el) return;
    const d = el.dataset;
    if (d.tab) { S.tab = d.tab; render(); scrollTo(0, 0); return; }
    if (d.st !== undefined) { S.st = d.st; renderItems(); return; }
    if (d.stGo) { S.st = S.st === d.stGo ? 'all' : d.stGo; renderItems(); return; }
    if (d.sort) {
      S.sort = d.sort === 'qty_d' && S.sort === 'qty_d' ? 'qty_a' : d.sort;
      if ($('#sort') && [...$('#sort').options].some(o => o.value === S.sort)) $('#sort').value = S.sort;
      renderItems();
      return;
    }
    if (d.gby) { S.gby = d.gby; renderWh(); renderGroups(); return; }
    if (d.gk !== undefined) {
      if (S.gby === 'store' && whMode()) setWh(d.gk); else S.f[S.gby] = d.gk;
      S.tab = 'items'; render(); scrollTo(0, 0); return;
    }
    if (d.chf) { S.chf = S.chf === d.chf && d.chf !== 'all' ? 'all' : d.chf; renderChanges(); return; }
    if (d.ch !== undefined) { const r = S.chRows[+d.ch]; if (r) openItem(r.it, r.gone); return; }
    if (d.i !== undefined && el.classList.contains('row')) { openItem(S.view[+d.i]); return; }
    if (d.fil !== undefined) { setFilial(d.fil); return; }
    if (d.copyurl) {
      const ok = () => toast(esc(t('ph_copied')), 'ok', 1800);
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(d.copyurl).then(ok, () => toast(esc(t('x_fail')), 'err'));
      return;
    }
    if (d.shareurl) { navigator.share({ title: document.title, url: d.shareurl }).catch(() => {}); return; }
    if (d.wh !== undefined) { setWh(d.wh); render(); scrollTo(0, 0); return; }
    if (d.dg !== undefined) { setDg(d.dg); render(); scrollTo(0, 0); return; }
    if (d.whgo !== undefined) { dlg.close(); setWh(d.whgo); S.tab = 'items'; render(); scrollTo(0, 0); return; }
    if (d.lang) { cfg.lang = d.lang; SS('lang', cfg.lang); render(); openSettings(); return; }
    if (el.id === 'qx') { S.q = ''; $('#q').value = ''; $('#q').focus(); renderItems(); return; }
    if (el.id === 'btnInst') { if (MOBILE) doDl(); else openPhone(); return; }
    switch (d.act) {
      case 'pick': if (fileIn) fileIn.click(); break;
      case 'phone': openPhone(); break;
      case 'inst': doInstall(); break;
      case 'dl': doDl(); break;
      case 'dlhide': try { localStorage.setItem(DLKEY, String(Date.now())); } catch (e) { /* жеке режим */ } renderDl(); break;
      case 'ib': toastEl.className = ''; openConnect(); break;
      case 'sync': if (dlg.open) dlg.close(); sync(true); break;
      case 'ibout': logout(); break;
      case 'paste': if (!SALE) openPaste(); break;
      case 'close': dlg.close(); break;
      case 'csv': openExport(); break;
      case 'tsv': copyTsv(); break;
      case 'csvfile': downloadCsv(); break;
      case 'print': printList(); break;
      case 'reset': S.q = ''; S.st = 'all'; for (const f of FACETS) S.f[f] = ''; S.barFor = ''; render(); break;
      case 'copy':
        if (navigator.clipboard) navigator.clipboard.writeText(dlg._copy || '').then(() => toast(esc(t('copied')), 'ok', 1500), () => {});
        break;
      case 'wipe':
        el.outerHTML = `<div class="wipe"><p>${t('set_clear_q')}</p><button type="button" class="btn ghost-red" data-act="wipe2">${t('set_clear_ok')}</button>
          <button type="button" class="btn" data-act="wipe0">${t('set_clear_no')}</button></div>`;
        break;
      case 'wipe0': openSettings(); break;
      case 'wipe2':
        Promise.all([DB.del('cur'), DB.del('prev')]).catch(() => {});
        S.data = S.prev = S.prevMap = null; S.tab = 'items';
        dlg.close(); render();
        break;
    }
  });

  // iBox-тан көширилген кестени бетке тиккелей қойыў
  if (!SALE) document.addEventListener('paste', e => {
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName) || e.target.isContentEditable) return;
    const cd = e.clipboardData;
    if (!cd) return;
    if (cd.files && cd.files.length) { e.preventDefault(); importFile(cd.files[0]); return; }
    const html = cd.getData('text/html'), text = cd.getData('text/plain');
    if (/<t[dh][\s>]/i.test(html) || (text.match(/\t/g) || []).length > 3) { e.preventDefault(); handlePaste(cd); }
  });

  // файлды таслаў
  const drop = $('#drop');
  let dragN = 0;
  const hasFiles = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  if (!SALE) addEventListener('dragenter', e => { if (!hasFiles(e)) return; dragN++; drop.firstElementChild.innerHTML = ic('up') + `<span>${t('drop')}</span>`; drop.hidden = false; });
  if (!SALE) addEventListener('dragleave', e => { if (hasFiles(e) && --dragN <= 0) { dragN = 0; drop.hidden = true; } });
  if (!SALE) addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
  if (!SALE) addEventListener('drop', e => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragN = 0; drop.hidden = true;
    importFile(e.dataTransfer.files[0]);
  });

  // жабысқақ панельдиң бийиклиги (кесте баслығы соның астында турады)
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => document.documentElement.style.setProperty('--barh', $('#bar').offsetHeight + 'px')).observe($('#bar'));
  }

  // телефонға орнатыў
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderHead(); });
  addEventListener('appinstalled', () => { installEvt = null; installed = true; if (dlg.open) dlg.close(); renderHead(); toast(esc(t('dl_ok', { a: t('app') })), 'ok', 6000); });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  addEventListener('claude:export', e => {
    if (!S.data || !e.detail || !e.detail.setRows) return;
    e.detail.setRows('#list', S.view.map(it => ({
      [t('f_name')]: it.name, [t('f_sku')]: it.sku || '', [t('f_qty')]: `${fmt(it.qty, 3)} ${it.unit || ''}`.trim(),
      [t('f_cat')]: it.cat || '', [t('f_group')]: it.group || '', [t('f_brand')]: it.brand || '',
      [t('s_cost')]: it.cost ? moneyText(it.cost) : '', [t('s_revenue')]: it.revenue ? moneyText(it.revenue) : '',
    })));
  });
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ q: S.q, f: S.f, st: S.st, sort: S.sort, tab: S.tab, gby: S.gby, wh: S.wh }));
  const restore = d => {
    if (!d || typeof d !== 'object') return;
    if (typeof d.q === 'string') S.q = d.q;
    if (d.f && typeof d.f === 'object') for (const f of FACETS) if (typeof d.f[f] === 'string') S.f[f] = d.f[f];
    for (const k of ['st', 'sort', 'tab', 'gby', 'wh']) if (typeof d[k] === 'string') S[k] = d[k];
    setBase();
  };

  /* ---------- баслаў ---------- */
  (async () => {
    try {
      const [cur, prev] = await Promise.all([DB.get('cur'), DB.get('prev')]);
      if (cur && cur.items) { S.data = cur; S.prev = prev && prev.items ? prev : null; prepare(); }
    } catch (e) { console.warn('IndexedDB', e); }
    if (S.data && hot) restore(hot.data);
    render();
    autoSync();
  })();
})();
