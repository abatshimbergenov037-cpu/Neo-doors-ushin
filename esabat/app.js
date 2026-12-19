/* Neo Doors — Есабат: iBox есабатлары бойынша пайда-зиян, қарызлар ҳәм магазинлер */
(() => {
  'use strict';
  const P = window.SkladParse, RP = window.Report;
  const VER = ((document.currentScript && document.currentScript.src.match(/[?&]v=(\w+)/)) || [])[1] || '';
  // claude.ai ишинде (iframe) файл жүклеп алыў ислемейди
  const FRAMED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- тиллер ---------- */
  const L = {
    kk: {
      app: 'Есабат', install: 'Орнатыў', add: 'Есабат қосыў', general: 'Улыўма (магазинсиз)', files: 'Файллар', settings: 'Сазлаўлар',
      tab_sum: 'Жыйынтық', tab_stores: 'Магазинлер', tab_items: 'Товарлар', tab_pnl: 'Пайда-зиян', tab_debts: 'Қарызлар',
      sc_l: 'Магазин', sc_all: 'Ҳәммеси', all_stores: 'Барлық магазинлер', no_store: 'Магазин көрсетилмеген',
      k_rev: 'Түсим', k_cost: 'Өзиндик баҳа', k_gross: 'Жалпы пайда', k_exp: 'Шығынлар', k_net: 'Таза пайда', k_loss: 'Зиян',
      k_margin: 'Маржа', k_other: 'Басқа (салық ҳ.т.б.)', k_exp_all: 'Шығынлар (жәми)',
      k_recv: 'Бизге қарыз', k_recv_s: '{n} клиент', k_pay: 'Биз қарызбыз', k_pay_s: '{n} поставщик',
      k_stock: 'Складта', k_stock_s: '{n} позиция, өзиндик баҳада', k_lossi: 'Зиянға сатылған', k_lossi_s: 'товар · көриў',
      k_pos: 'Позиция', k_of: '{n} ишинен', k_pos_s: 'товар түри', k_sold: 'Сатылды', k_usd: '≈ {v} барлығы', k_none: 'жоқ',
      h_sub: 'маржа {m} · түсим {r}', h_src_pnl: 'iBox «Пайда ҳәм зиян» есабатынан',
      h_nocost: 'Файлда өзиндик баҳа (себестоимость) жоқ — жалпы пайда есапланбады.',
      wf: 'Пайда қалай шықты',
      top_profit: 'Ең пайдалы товарлар', top_loss: 'Зиянға сатылған товарлар', top_loss_none: 'Зиянға сатылған товар жоқ.',
      top_recv: 'Ең үлкен қарызлар — клиентлер', top_pay: 'Поставщиклерге қарызымыз', see_all: 'Ҳәммесин көриў',
      need_fin: 'Пайда-зиянды көриў ушын сатыў есабатын («Анализ продаж») ямаса «Прибыли и убытки» есабатын жүклең.',
      need_items: 'Товарлар бойынша пайданы көриў ушын iBox-тан сатыў есабатын («Анализ продаж») жүклең.',
      need_debts: 'Қарызларды көриў ушын iBox-тан клиентлер ямаса поставщиклер қарызы есабатын жүклең.',
      need_stores: 'Есабат жүклеңиз — ҳәр магазинниң түсими, пайдасы ҳәм қарызлары усы жерде көринеди.',
      // магазинлер
      cmp: 'Магазинлерди салыстырыў', m_rev: 'Түсим', m_net: 'Таза пайда', m_recv: 'Бизге қарыз', m_stock: 'Склад',
      st_items: '{n} товар сатылды', st_open: 'Ашыў', st_share: 'түсимниң {p}',
      st_hint: 'Магазини көрсетилмеген файллар бар — «Файллар» бөлиминде магазин атын жазың.',
      // товарлар
      search: 'Товар, артикул, категория излеў…', clear: 'Тазалаў', all_f: '{f}: ҳәммеси', none_v: '— бос —',
      f_name: 'Товар', f_sku: 'Артикул', f_cat: 'Категория', f_group: 'Топар', f_brand: 'Бренд', f_store: 'Магазин', f_qty: 'Сатылды',
      ist_all: 'Ҳәммеси', ist_prof: 'Пайдалы', ist_loss: 'Зиян',
      sort: 'Тәртип', so_profit: 'Пайда: көптен', so_loss: 'Пайда: азынан', so_rev: 'Түсим: көптен', so_md: 'Маржа: жоқары', so_ma: 'Маржа: төмен', so_qty: 'Сатылған саны', so_name: 'Аты бойынша',
      nothing: 'Ҳеш нәрсе табылмады.', reset: 'Фильтрди алып таслаў', csv: 'Excel',
      i_price: 'Орташа сатыў баҳасы', i_ucost: 'Орташа өзиндик баҳа', i_by: 'Магазинлер бойынша',
      // пайда-зиян
      p_title: 'Пайда ҳәм зиян', p_share: '% түсимнен', p_total: 'Жәми', p_src_sales: 'Есап: сатыў есабаты − өзиндик баҳа − шығынлар.',
      p_src_pnl: 'Сатыў есабаты жоқ магазинлер ушын iBox «Прибыли и убытки» есабаты алынды.',
      p_manual: 'Қолдан киритилген шығынлар', p_manual_h: 'iBox-та жазылмаған шығынлар: ижара, айлық, салық… Бул тек усы қурылмада сақланады.',
      p_add: 'Шығын қосыў', p_none: 'Қолдан киритилген шығын жоқ.', p_raw: 'iBox есабатының өзи: {f}',
      e_title: 'Шығын қосыў', e_art: 'Не ушын (статья)', e_amt: 'Сумма', e_store: 'Магазин', e_general: 'Улыўма (барлық магазин)',
      e_note: 'Ескертпе', e_save: 'Сақлаў', e_cancel: 'Бийкар етиў', e_bad: 'Сумманы жазың', e_ok: 'Шығын қосылды',
      e_arts: ['Ижара (аренда)', 'Айлық (зарплата)', 'Коммунал', 'Жеткерип бериў', 'Реклама', 'Салық', 'Транспорт', 'Басқа'],
      // қарызлар
      d_c: 'Клиентлер бизге', d_s: 'Биз поставщиклерге', d_total: 'Жәми қарыз', d_people: 'Қарызы барлар', d_adv: 'Аванс (алдын төленген)',
      d_adv_s: '{n} адам', d_search: 'Аты, телефон излеў…', d_so_amt: 'Қарызы көп', d_so_name: 'Аты бойынша', d_so_date: 'Соңғы сәне',
      d_zero: '{n} адамның қарызы жоқ', d_none: 'Бул бөлимде қарыз жоқ.', d_phone: 'Телефон', d_date: 'Соңғы операция', d_paid: 'Төленген',
      d_total2: 'Жәми алыс-берис', d_file: 'Файл', d_note: 'Ескертпе', d_advs: 'Аванс', d_msg: 'Еске салыў хабары',
      d_msg_t: 'Ассалаўма әлейкум, {p}! Neo Doors дүканынан қарызыңыз: {a}. Төлеўди умытпаң. Рахмет!',
      d_owes: 'бизге қарыз', d_owe: 'биз қарызбыз',
      // бос бет
      e_head: 'iBox есабатлары — бир жерде',
      e_lead: 'iBox-тан Excel етип алынған есабатларды жүклең — программа ҳәр магазин бойынша ҳәм барлығы бойынша пайданы, зиянды, шығынларды ҳәм қарызларды көрсетеди.',
      e_need: 'Қайсы есабатлар керек (бирдеўи де жетеди):',
      e_r1: '<b>Сатыў</b> — «Анализ продаж»: товар, саны, сумма, себестоимость, прибыль.',
      e_r2: '<b>Пайда-зиян</b> — «Прибыли и убытки» ямаса «Расходы» есабаты.',
      e_r3: '<b>Қарызлар</b> — клиентлер ҳәм поставщиклер қарызы (долги, взаиморасчеты).',
      e_r4: '<b>Склад</b> — «Анализ остатков».',
      e_how: 'iBox-та есабатты ашып, оң жақ жоқарыдағы <b>⋮</b> түймесинен <b>Excel</b> етип жүклеп алың. Программа есабат түрин ҳәм магазинди өзи таныйды.',
      e_pick: 'Файл таңлаў', e_paste: 'Кестени қойыў', e_demo: 'Мысалды көриў',
      e_formats: 'Excel (.xlsx), CSV ямаса iBox-тан көширилген кесте. Бир неше файлды бирден таңлаўға болады.',
      e_priv: 'Мағлыўматлар тек усы қурылмада сақланады, ҳеш жерге жиберилмейди.',
      demo_on: 'Мысал мағлыўмат — санлар ойдан шығарылған.', demo_off: 'Мысалды өшириў', demo_load: 'Өз есабатыңызды жүклең',
      drop: 'Файлларды усы жерге таслаң',
      pa_title: 'Кестени қойыў', pa_hint: 'iBox-тағы кестени белгилеп көшириң (Ctrl+C), кейин усы қутыға қойың (Ctrl+V). Толық есабат ушын Excel файл жақсырақ.',
      pa_ph: 'Усы жерге қойың…', pasted: 'көширилген кесте',
      // файллар
      kind_sales: 'Сатыў', kind_debts: 'Қарызлар', kind_pnl: 'Пайда-зиян', kind_exp: 'Шығынлар', kind_stock: 'Склад',
      fl_title: 'Жүкленген есабатлар', fl_rows: '{n} қатар', fl_kind: 'Түри', fl_store: 'Магазин', fl_store_ph: 'Магазин аты',
      fl_rowst: 'магазинлер файлдың ишинде', fl_side: 'Кимниң қарызы', fl_side_c: 'Клиентлер (бизге)', fl_side_s: 'Поставщиклер (биз)',
      fl_sign: 'Қарыз белгиси', fl_sign_h: 'Қарызлар аванс болып көринсе, белгини аўдарың.', fl_sign_n: 'Минус — қарыз', fl_sign_p: 'Плюс — қарыз',
      fl_del: 'Өшириў', fl_none: 'Еле есабат жүкленбеген.', fl_err: 'Оқылмады', fl_add: 'Есабат қосыў', fl_demo: 'мысал',
      ask_title: 'Бул есабат қай магазинники?', ask_h: '«{f}» файлында магазин аты табылмады.', ask_ok: 'Сақлаў', ask_skip: 'Белгисиз қалсын',
      ok_import: '{n} есабат қосылды', ok_repl: 'алдыңғысы алмастырылды', busy: 'Оқып атырман…',
      err_format: 'Файлды оқый алмадым. iBox-тан Excel (.xlsx) ямаса CSV етип жүклеп алың.',
      err_xls: 'Бул ески .xls формат. Файлды Excel-де ашып, .xlsx етип сақлаң.',
      err_unknown: 'Есабат түри танылмады (сатыў, қарыз, пайда-зиян, шығын ямаса склад емес).',
      err_empty: 'Файлда мағлыўмат табылмады.', 'err_old-browser': 'Браузер ески. Chrome ямаса Safari-диң жаңа нусқасын қолланың.',
      // сазлаўлар
      set_cur: 'Тийкарғы валюта', set_cur_h: 'Файлда валютасы жазылмаған санлар усы валютада деп алынады. Ҳәр сумманың қасында екинши валютадағы шамасы да жазылады.',
      set_rate: 'Доллар курсы', set_rate_h: '1 доллар неше сум. Сумды долларға ҳәм долларды сумға аўдарыў ушын.',
      set_lang: 'Тил', set_data: 'Мағлыўмат', set_n: '{n} есабат, {m} қолдан киритилген шығын',
      set_clear: 'Ҳәммесин өшириў', set_clear_q: 'Барлық есабатлар ҳәм шығынлар бул қурылмадан өшириледи. Даўам етесизбе?',
      set_clear_ok: 'Аўа, өшириў', set_clear_no: 'Бийкар етиў',
      close: 'Жабыў', copy: 'Көширип алыў', copied: 'Көширилди',
      x_title: 'Excel-ге шығарыў', x_hint: '{n} қатар (ҳәзирги излеў ҳәм фильтр бойынша). Кестени көширип Excel-ге қойың (Ctrl+V).',
      x_copy: 'Кестени көширип алыў', x_file: 'CSV файл жүклеп алыў', x_copied: 'Кесте көширилди — Excel-ге қойың', x_fail: 'Көширилмеди. Браузер рухсат бермеди.',
      u_mn: 'млн', u_bn: 'млрд', cur_UZS: 'сум', cur_USD: '$', cur_RUB: 'RUB', cur_EUR: 'EUR',
      per_asof: '{d} ҳалына', sub_n: '{n} есабат',
    },
    ru: {
      app: 'Отчёт', install: 'Установить', add: 'Добавить отчёт', general: 'Общие (без магазина)', files: 'Файлы', settings: 'Настройки',
      tab_sum: 'Итоги', tab_stores: 'Магазины', tab_items: 'Товары', tab_pnl: 'Прибыль и убыток', tab_debts: 'Долги',
      sc_l: 'Магазин', sc_all: 'Все', all_stores: 'Все магазины', no_store: 'Магазин не указан',
      k_rev: 'Выручка', k_cost: 'Себестоимость', k_gross: 'Валовая прибыль', k_exp: 'Расходы', k_net: 'Чистая прибыль', k_loss: 'Убыток',
      k_margin: 'Маржа', k_other: 'Прочее (налоги и др.)', k_exp_all: 'Расходы (всего)',
      k_recv: 'Нам должны', k_recv_s: '{n} клиент.', k_pay: 'Мы должны', k_pay_s: '{n} поставщ.',
      k_stock: 'На складе', k_stock_s: '{n} поз., по себестоимости', k_lossi: 'Продано в убыток', k_lossi_s: 'товаров · показать',
      k_pos: 'Позиций', k_of: 'из {n}', k_pos_s: 'видов товара', k_sold: 'Продано', k_usd: '≈ {v} всего', k_none: 'нет',
      h_sub: 'маржа {m} · выручка {r}', h_src_pnl: 'из отчёта iBox «Прибыли и убытки»',
      h_nocost: 'В файле нет себестоимости — валовая прибыль не посчитана.',
      wf: 'Как сложилась прибыль',
      top_profit: 'Самые прибыльные товары', top_loss: 'Проданы в убыток', top_loss_none: 'Товаров, проданных в убыток, нет.',
      top_recv: 'Крупнейшие долги клиентов', top_pay: 'Наши долги поставщикам', see_all: 'Показать все',
      need_fin: 'Чтобы увидеть прибыль и убыток, загрузите отчёт по продажам («Анализ продаж») или «Прибыли и убытки».',
      need_items: 'Чтобы увидеть прибыль по товарам, загрузите из iBox отчёт по продажам («Анализ продаж»).',
      need_debts: 'Чтобы увидеть долги, загрузите из iBox отчёт по долгам клиентов или поставщиков.',
      need_stores: 'Загрузите отчёты — здесь появятся выручка, прибыль и долги каждого магазина.',
      cmp: 'Сравнение магазинов', m_rev: 'Выручка', m_net: 'Чистая прибыль', m_recv: 'Нам должны', m_stock: 'Склад',
      st_items: 'продано товаров: {n}', st_open: 'Открыть', st_share: '{p} выручки',
      st_hint: 'Есть файлы без магазина — укажите магазин в разделе «Файлы».',
      search: 'Поиск: товар, артикул, категория…', clear: 'Очистить', all_f: '{f}: все', none_v: '— пусто —',
      f_name: 'Товар', f_sku: 'Артикул', f_cat: 'Категория', f_group: 'Группа', f_brand: 'Бренд', f_store: 'Магазин', f_qty: 'Продано',
      ist_all: 'Все', ist_prof: 'Прибыльные', ist_loss: 'Убыточные',
      sort: 'Сортировка', so_profit: 'Прибыль: больше', so_loss: 'Прибыль: меньше', so_rev: 'Выручка: больше', so_md: 'Маржа: выше', so_ma: 'Маржа: ниже', so_qty: 'Продано штук', so_name: 'По названию',
      nothing: 'Ничего не найдено.', reset: 'Сбросить фильтры', csv: 'Excel',
      i_price: 'Средняя цена продажи', i_ucost: 'Средняя себестоимость', i_by: 'По магазинам',
      p_title: 'Прибыль и убыток', p_share: '% от выручки', p_total: 'Итого', p_src_sales: 'Расчёт: продажи − себестоимость − расходы.',
      p_src_pnl: 'Для магазинов без отчёта по продажам взят отчёт iBox «Прибыли и убытки».',
      p_manual: 'Расходы, внесённые вручную', p_manual_h: 'Расходы, которых нет в iBox: аренда, зарплата, налоги… Хранятся только на этом устройстве.',
      p_add: 'Добавить расход', p_none: 'Ручных расходов нет.', p_raw: 'Сам отчёт iBox: {f}',
      e_title: 'Добавить расход', e_art: 'Статья', e_amt: 'Сумма', e_store: 'Магазин', e_general: 'Общий (все магазины)',
      e_note: 'Комментарий', e_save: 'Сохранить', e_cancel: 'Отмена', e_bad: 'Введите сумму', e_ok: 'Расход добавлен',
      e_arts: ['Аренда', 'Зарплата', 'Коммунальные', 'Доставка', 'Реклама', 'Налоги', 'Транспорт', 'Прочее'],
      d_c: 'Клиенты нам', d_s: 'Мы поставщикам', d_total: 'Всего долг', d_people: 'Должников', d_adv: 'Аванс (предоплата)',
      d_adv_s: '{n} чел.', d_search: 'Поиск: имя, телефон…', d_so_amt: 'Долг: больше', d_so_name: 'По имени', d_so_date: 'По дате',
      d_zero: 'без долга: {n}', d_none: 'В этом разделе долгов нет.', d_phone: 'Телефон', d_date: 'Последняя операция', d_paid: 'Оплачено',
      d_total2: 'Всего операций', d_file: 'Файл', d_note: 'Комментарий', d_advs: 'Аванс', d_msg: 'Напоминание',
      d_msg_t: 'Здравствуйте, {p}! Ваш долг в магазине Neo Doors: {a}. Пожалуйста, не забудьте оплатить. Спасибо!',
      d_owes: 'должен нам', d_owe: 'мы должны',
      e_head: 'Отчёты iBox — в одном месте',
      e_lead: 'Загрузите отчёты, выгруженные из iBox в Excel, — программа покажет прибыль, убыток, расходы и долги по каждому магазину и по всем вместе.',
      e_need: 'Какие отчёты нужны (достаточно любого):',
      e_r1: '<b>Продажи</b> — «Анализ продаж»: товар, кол-во, сумма, себестоимость, прибыль.',
      e_r2: '<b>Прибыль и убыток</b> — «Прибыли и убытки» или отчёт «Расходы».',
      e_r3: '<b>Долги</b> — долги клиентов и поставщиков (взаиморасчёты).',
      e_r4: '<b>Склад</b> — «Анализ остатков».',
      e_how: 'Откройте отчёт в iBox, нажмите <b>⋮</b> справа вверху и скачайте в <b>Excel</b>. Программа сама распознает вид отчёта и магазин.',
      e_pick: 'Выбрать файлы', e_paste: 'Вставить таблицу', e_demo: 'Посмотреть пример',
      e_formats: 'Excel (.xlsx), CSV или таблица, скопированная из iBox. Можно выбрать несколько файлов сразу.',
      e_priv: 'Данные хранятся только на этом устройстве и никуда не отправляются.',
      demo_on: 'Пример — цифры выдуманы.', demo_off: 'Убрать пример', demo_load: 'Загрузить свои отчёты',
      drop: 'Отпустите файлы здесь',
      pa_title: 'Вставить таблицу', pa_hint: 'Выделите таблицу в iBox, скопируйте (Ctrl+C) и вставьте сюда (Ctrl+V). Для полного отчёта лучше файл Excel.',
      pa_ph: 'Вставьте сюда…', pasted: 'скопированная таблица',
      kind_sales: 'Продажи', kind_debts: 'Долги', kind_pnl: 'Прибыль и убыток', kind_exp: 'Расходы', kind_stock: 'Склад',
      fl_title: 'Загруженные отчёты', fl_rows: 'строк: {n}', fl_kind: 'Вид', fl_store: 'Магазин', fl_store_ph: 'Название магазина',
      fl_rowst: 'магазины внутри файла', fl_side: 'Чей долг', fl_side_c: 'Клиенты (нам)', fl_side_s: 'Поставщики (мы)',
      fl_sign: 'Знак долга', fl_sign_h: 'Если долги показаны как аванс, поменяйте знак.', fl_sign_n: 'Минус — долг', fl_sign_p: 'Плюс — долг',
      fl_del: 'Удалить', fl_none: 'Отчётов пока нет.', fl_err: 'Не прочитан', fl_add: 'Добавить отчёт', fl_demo: 'пример',
      ask_title: 'Чей это отчёт?', ask_h: 'В файле «{f}» не найдено название магазина.', ask_ok: 'Сохранить', ask_skip: 'Оставить без магазина',
      ok_import: 'Добавлено отчётов: {n}', ok_repl: 'прежний заменён', busy: 'Читаю файл…',
      err_format: 'Не удалось прочитать файл. Скачайте из iBox в Excel (.xlsx) или CSV.',
      err_xls: 'Это старый формат .xls. Откройте файл в Excel и сохраните как .xlsx.',
      err_unknown: 'Не удалось понять вид отчёта (не продажи, долги, прибыль, расходы или склад).',
      err_empty: 'В файле нет данных.', 'err_old-browser': 'Браузер устарел. Используйте свежий Chrome или Safari.',
      set_cur: 'Основная валюта', set_cur_h: 'Числа без указанной валюты считаются в этой валюте. Рядом с каждой суммой показана сумма во второй валюте.',
      set_rate: 'Курс доллара', set_rate_h: 'Сколько сумов за 1 доллар. Для пересчёта сумов в доллары и обратно.',
      set_lang: 'Язык', set_data: 'Данные', set_n: 'отчётов: {n}, ручных расходов: {m}',
      set_clear: 'Удалить всё', set_clear_q: 'Все отчёты и расходы будут удалены с этого устройства. Продолжить?',
      set_clear_ok: 'Да, удалить', set_clear_no: 'Отмена',
      close: 'Закрыть', copy: 'Копировать', copied: 'Скопировано',
      x_title: 'Экспорт в Excel', x_hint: 'Строк: {n} (по текущему поиску и фильтрам). Скопируйте таблицу и вставьте в Excel (Ctrl+V).',
      x_copy: 'Копировать таблицу', x_file: 'Скачать CSV', x_copied: 'Таблица скопирована — вставьте в Excel', x_fail: 'Не удалось скопировать: браузер не разрешил.',
      u_mn: 'млн', u_bn: 'млрд', cur_UZS: 'сум', cur_USD: '$', cur_RUB: 'RUB', cur_EUR: 'EUR',
      per_asof: 'на {d}', sub_n: 'отчётов: {n}',
    },
  };
  // iBox-тан өзи алыў
  Object.assign(L.kk, {
    ib_connect: 'iBox-қа жалғаў', ib_lead: 'iBox логин ҳәм паролиңиз бенен бир рет кириң — сатыў, пайда, шығынлар, қарызлар ҳәм склад өзи жүкленеди ҳәм программаны ашқан сайын жаңаланып турады.',
    ib_login: 'Логин', ib_login_ph: 'E-mail ямаса телефон', ib_pass: 'Пароль', ib_host: 'iBox адреси', ib_enter: 'Кириў', ib_wait: 'Кирип атырман…',
    ib_priv: 'Пароль сақланбайды. Усы қурылмада тек кириў белгиси (токен) сақланады. Есабатлар тиккелей iBox-тан алынады ҳәм ҳеш қайда жиберилмейди.',
    ib_busy: 'iBox-тан алып атырман…', ib_ok: 'iBox-тан жаңаланды', ib_fil_t: 'Филиалды таңлаң', ib_fil: 'Филиал',
    ib_upd: 'Жаңалаў', ib_at: 'жаңаланды {t}', ib_per: 'Дәўир', ib_out: 'iBox-тан шығыў', ib_relogin: 'Қайта кириў',
    ib_shared: '«Склад» бетиндеги iBox кириўи қолланылды', ib_off: 'Жалғанбаған. Жалғасаңыз, есабатлар iBox-тан өзи алынады.',
    ib_on: '{u} · {h}', ib_framed: 'iBox-тан өзи алыў программаның сайттағы нусқасында ислейди:',
    per_d: 'Бүгин', 'per_d-1': 'Кеше', per_mf: 'Усы ай', 'per_m-1': 'Өткен ай', per_yf: 'Усы жыл', per_c: 'Басқа дәўир…',
    per_title: 'Дәўирди таңлаң', per_from: 'Басы', per_to: 'Ақыры', per_ok: 'Көрсетиў',
    ib_e_auth: 'iBox-қа кириў мүддети питти — қайта кириң.', ib_e_net: 'iBox-қа жетип болмады. Интернетти тексериң.',
    ib_e_timeout: 'iBox узақ жуўап бермеди. Кейинирек қайта көриң.', ib_e_perm: 'iBox аккаунтыңызда бул есабатқа рухсат жоқ.',
    ib_e_pay: 'iBox жазылыўы төленбеген.', ib_e_http: 'iBox қәтелик қайтарды ({s}).', ib_e_none: 'iBox бул есабатты бермеди.',
    ib_e_shape: 'iBox жуўабы танылмады. Әзирше Excel файл арқалы жүклең.', ib_e_empty: 'iBox-тан бирде-бир есабат келмеди.',
    ib_e_host: 'Адрес «атыңыз.ibox.io» түринде болыўы керек.', ib_e_login: 'Логин ямаса пароль қәте.',
    ib_warn: 'Алынбады: {p}', ib_part_sales: 'сатыў', ib_part_pnl: 'шығынлар (пайда-зиян)', ib_part_debtors: 'клиентлер қарызы',
    ib_part_creditors: 'поставщиклерге қарыз', ib_part_stock: 'склад',
    ibx_salary: 'Айлық', ibx_cashback: 'Кэшбэк', ibx_opex: 'Операциялық шығынлар', ibx_other_exp: 'Басқа шығынлар',
    ibx_other_inc: 'Басқа кирислер (минус)', ibx_op_inc: 'Операциялық кирислер (минус)', ibx_adjust: 'Склад ҳәм касса дүзетиўлери', ibx_fx: 'Курс айырмасы',
    fl_ib: 'iBox-тан өзи алынады', e_ib_h: 'Ең қолайлысы — iBox-қа бир рет кириў: есабатлар өзи келеди.', e_or: 'ямаса Excel файл жүклең',
    tab_emp: 'Сатыўшылар', tab_cli: 'Клиентлер', tab_day: 'Күнлер', tab_cash: 'Касса',
    kind_emp: 'Сатыўшылар', kind_cli: 'Клиентлер', kind_day: 'Күнлер бойынша', kind_cash: 'Касса',
    ib_part_emp: 'сатыўшылар', ib_part_cli: 'клиентлер', ib_part_cash: 'касса', ib_part_day: 'күнлер бойынша',
    g_note: 'Барлық магазинлер бойынша · {p}', g_note0: 'Барлық магазинлер бойынша',
    emp_h: 'Сатыўшылар бойынша сатыў', cli_h: 'Клиентлер бойынша сатыў', emp_none: 'Сатыўшы көрсетилмеген', cli_none: 'Клиент көрсетилмеген',
    emp_n: 'Сатыўшылар', cli_n: 'Клиентлер', p_best: 'Ең көп сатқан', p_bestc: 'Ең ири клиент', p_lossn: 'Зиянға сатылған клиентлер',
    p_lossn_s: 'пайдасы минус', p_s_rev: 'Түсим', p_s_profit: 'Пайда', p_s_m: 'Маржа', p_s_name: 'Аты',
    p_share: 'түсимниң {p}', p_debt: 'қарызы {v}', p_more: 'Және {n} көрсетиў', p_search: 'Клиентти излеў', p_none: 'Табылмады.',
    p_col_name: 'Аты', p_mg: 'маржа {p}',
    day_h: 'Күнлер бойынша түсим ҳәм пайда', day_hm: 'Айлар бойынша түсим ҳәм пайда', day_sub: 'Бағананың бийиклиги — түсим ({c})',
    day_best: 'Ең жақсы күн', day_bestm: 'Ең жақсы ай', day_avg: 'Күнлик орташа түсим', day_avgm: 'Айлық орташа түсим', day_sold: 'Сатыў болған күнлер', day_soldm: 'Сатыў болған айлар',
    day_lossd: 'Зиянлы күнлер', day_busy: 'Күнлер бойынша мағлыўмат жүкленип атыр…', day_err: 'Күнлер бойынша мағлыўмат алынбады: {e}',
    day_miss: 'Айырым күнлер алынбады — кейинирек «Жаңалаў» басың.', day_col: 'Сәне', day_colm: 'Ай', day_tbl: 'Кесте', day_mini: 'Күнлер бойынша түсим',
    day_none: 'Бул дәўирде сатыў болмаған.', day_today: 'бүгин',
    cash_now: 'Кассаларда ҳәзир', cash_box: 'Касса', cash_none: 'Касса көрсетилмеген', cash_inc: 'Кирим', cash_out: 'Шығым', cash_diff: 'Айырма',
    cash_mov: 'Дәўир ишинде кирим-шығым', cash_src: 'Пул қайдан келди', cash_dst: 'Пул қайда кетти', cash_dir0: 'Басқа',
    cash_nobal: 'Касса қалдығын iBox бермеди — тек дәўир ишиндеги кирим-шығым көрсетилген.', cash_nomov: 'Кирим-шығым дизимин iBox бермеди — тек ҳәзирги қалдық көрсетилген.',
    cash_partial: 'Операциялар көп — тек дәслепки {n} операция есапқа алынды.', cash_ops: '{n} операция', cash_tot: 'Жәми',
    cash_at: 'қалдық {t} ҳалатына',
    mon: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
    ib_diag: 'Соңғы жаңалаў — ҳәр бөлим', ib_dg_n: '{n} қатар', ib_dg_nm: '{n} қатар, қарызы барлар {m}',
    ib_dg_plain: 'сүзгишсиз алынды', ib_dg_ppl: '{n} адам', ib_dg_flip: 'белгиси аўдарылды', ib_part_dsum: 'бас беттеги жәми қарызлар', kind_dsum: 'Қарызлар жәми',
    ds_h: 'iBox бас бетинде (бүгин)', ds_c: 'Клиентлер бизге', ds_sd: 'Поставщиклер бизге', ds_ca: 'Биз клиентлерге (аванс)', ds_s: 'Биз поставщиклерге',
    ds_note: 'iBox бас бетиндеги «Должники» ҳәм «Кредиторы» жәмлери. Жоқарыдағы дизим менен салыстырың.', ds_sub: '{n} адам · iBox бас бети',
    ds_only: 'Ҳәр адамның қарызы алынбады, тек iBox бас бетиндеги жәмлер көрсетилген.',
    ib_d_list: 'iBox ҳәр адамның қарызын бермеди (дизим бос келди). Сазлаўлардағы «Соңғы жаңалаў — ҳәр бөлим» бөлиминиң скриншотын жибериң.',
    d_glob: 'iBox қарызларды магазинге бөлмейди — барлық магазинлер бойынша', ver: 'Есабат нусқасы {v}',
    ib_d_fail: 'iBox-тан қарызлар алынбады: {e}', ib_d_none: 'iBox-та қарызлар табылмады — клиентлер ҳәм поставщиклер менен есап-ақыбет нол.',
    ib_d_shape: 'iBox қарызлар дизимин берди ({n} қатар), бирақ суммалар танылмады. Сазлаўлардағы «Соңғы жаңалаў» бөлиминиң скриншотын жибериң.',
  });
  Object.assign(L.ru, {
    ib_connect: 'Подключить iBox', ib_lead: 'Войдите один раз с логином и паролем iBox — продажи, прибыль, расходы, долги и склад загрузятся сами и будут обновляться при каждом открытии.',
    ib_login: 'Логин', ib_login_ph: 'E-mail или телефон', ib_pass: 'Пароль', ib_host: 'Адрес iBox', ib_enter: 'Войти', ib_wait: 'Вход…',
    ib_priv: 'Пароль не сохраняется. На этом устройстве хранится только ключ входа (токен). Отчёты берутся напрямую из iBox и никуда не отправляются.',
    ib_busy: 'Загружаю из iBox…', ib_ok: 'Обновлено из iBox', ib_fil_t: 'Выберите филиал', ib_fil: 'Филиал',
    ib_upd: 'Обновить', ib_at: 'обновлено {t}', ib_per: 'Период', ib_out: 'Выйти из iBox', ib_relogin: 'Войти снова',
    ib_shared: 'Использован вход в iBox со страницы «Склад»', ib_off: 'Не подключено. После подключения отчёты будут браться из iBox сами.',
    ib_on: '{u} · {h}', ib_framed: 'Автозагрузка из iBox работает в версии программы на сайте:',
    per_d: 'Сегодня', 'per_d-1': 'Вчера', per_mf: 'Этот месяц', 'per_m-1': 'Прошлый месяц', per_yf: 'Этот год', per_c: 'Другой период…',
    per_title: 'Выберите период', per_from: 'С', per_to: 'По', per_ok: 'Показать',
    ib_e_auth: 'Срок входа в iBox истёк — войдите снова.', ib_e_net: 'Не удалось связаться с iBox. Проверьте интернет.',
    ib_e_timeout: 'iBox долго не отвечает. Попробуйте позже.', ib_e_perm: 'В вашем аккаунте iBox нет доступа к этому отчёту.',
    ib_e_pay: 'Подписка iBox не оплачена.', ib_e_http: 'iBox вернул ошибку ({s}).', ib_e_none: 'iBox не отдал этот отчёт.',
    ib_e_shape: 'Ответ iBox не распознан. Пока загрузите Excel-файл.', ib_e_empty: 'Из iBox не пришло ни одного отчёта.',
    ib_e_host: 'Адрес должен быть вида «имя.ibox.io».', ib_e_login: 'Неверный логин или пароль.',
    ib_warn: 'Не получено: {p}', ib_part_sales: 'продажи', ib_part_pnl: 'расходы (прибыль и убыток)', ib_part_debtors: 'долги клиентов',
    ib_part_creditors: 'долги поставщикам', ib_part_stock: 'склад',
    ibx_salary: 'Зарплата', ibx_cashback: 'Кэшбэк', ibx_opex: 'Операционные расходы', ibx_other_exp: 'Прочие расходы',
    ibx_other_inc: 'Прочие доходы (минус)', ibx_op_inc: 'Операционные доходы (минус)', ibx_adjust: 'Корректировки склада и кассы', ibx_fx: 'Курсовая разница',
    fl_ib: 'Берётся из iBox автоматически', e_ib_h: 'Удобнее всего — один раз войти в iBox: отчёты придут сами.', e_or: 'или загрузите Excel-файл',
    tab_emp: 'Продавцы', tab_cli: 'Клиенты', tab_day: 'По дням', tab_cash: 'Касса',
    kind_emp: 'Продавцы', kind_cli: 'Клиенты', kind_day: 'По дням', kind_cash: 'Касса',
    ib_part_emp: 'продавцы', ib_part_cli: 'клиенты', ib_part_cash: 'касса', ib_part_day: 'по дням',
    g_note: 'По всем магазинам · {p}', g_note0: 'По всем магазинам',
    emp_h: 'Продажи по продавцам', cli_h: 'Продажи по клиентам', emp_none: 'Продавец не указан', cli_none: 'Клиент не указан',
    emp_n: 'Продавцов', cli_n: 'Клиентов', p_best: 'Больше всех продал', p_bestc: 'Крупнейший клиент', p_lossn: 'Клиенты с убытком',
    p_lossn_s: 'прибыль в минусе', p_s_rev: 'Выручка', p_s_profit: 'Прибыль', p_s_m: 'Маржа', p_s_name: 'Имя',
    p_share: '{p} выручки', p_debt: 'долг {v}', p_more: 'Показать ещё {n}', p_search: 'Поиск клиента', p_none: 'Ничего не найдено.',
    p_col_name: 'Имя', p_mg: 'маржа {p}',
    day_h: 'Выручка и прибыль по дням', day_hm: 'Выручка и прибыль по месяцам', day_sub: 'Высота столбца — выручка ({c})',
    day_best: 'Лучший день', day_bestm: 'Лучший месяц', day_avg: 'Средняя выручка в день', day_avgm: 'Средняя выручка в месяц', day_sold: 'Дней с продажами', day_soldm: 'Месяцев с продажами',
    day_lossd: 'Дней с убытком', day_busy: 'Загружаю данные по дням…', day_err: 'Данные по дням не получены: {e}',
    day_miss: 'Часть дней не получена — нажмите «Обновить» позже.', day_col: 'Дата', day_colm: 'Месяц', day_tbl: 'Таблица', day_mini: 'Выручка по дням',
    day_none: 'В этом периоде продаж не было.', day_today: 'сегодня',
    cash_now: 'Сейчас в кассах', cash_box: 'Касса', cash_none: 'Касса не указана', cash_inc: 'Приход', cash_out: 'Расход', cash_diff: 'Разница',
    cash_mov: 'Приход и расход за период', cash_src: 'Откуда пришли деньги', cash_dst: 'Куда ушли деньги', cash_dir0: 'Прочее',
    cash_nobal: 'iBox не отдал остатки касс — показаны только приход и расход за период.', cash_nomov: 'iBox не отдал список операций — показаны только текущие остатки.',
    cash_partial: 'Операций много — учтены только первые {n}.', cash_ops: '{n} операций', cash_tot: 'Итого',
    cash_at: 'остаток на {t}',
    ib_diag: 'Последнее обновление — по разделам', ib_dg_n: '{n} строк', ib_dg_nm: '{n} строк, с долгом {m}',
    ib_dg_plain: 'получено без фильтра', ib_dg_ppl: '{n} чел.', ib_dg_flip: 'знак перевёрнут', ib_part_dsum: 'итоги долгов с главной', kind_dsum: 'Итоги долгов',
    ds_h: 'На главной iBox (сегодня)', ds_c: 'Клиенты нам', ds_sd: 'Поставщики нам', ds_ca: 'Мы клиентам (аванс)', ds_s: 'Мы поставщикам',
    ds_note: 'Итоги «Должники» и «Кредиторы» с главной страницы iBox. Сверьте со списком выше.', ds_sub: '{n} чел. · главная iBox',
    ds_only: 'Долги по людям не получены, показаны только итоги с главной iBox.',
    ib_d_list: 'iBox не отдал долги по людям (список пустой). Пришлите снимок раздела «Последнее обновление — по разделам» в настройках.',
    d_glob: 'iBox не делит долги по магазинам — по всем магазинам', ver: 'Версия Есабата {v}',
    ib_d_fail: 'Долги из iBox не получены: {e}', ib_d_none: 'В iBox долгов нет — расчёты с клиентами и поставщиками на нуле.',
    ib_d_shape: 'iBox отдал список долгов ({n} строк), но суммы не распознаны. Пришлите скриншот раздела «Последнее обновление» в настройках.',
  });
  const LS = (k, d) => { try { const v = localStorage.getItem('esabat.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const SS = (k, v) => { try { localStorage.setItem('esabat.' + k, JSON.stringify(v)); } catch (e) { /* жеке режим */ } };
  const cfg = { lang: LS('lang', 'kk'), rate: LS('rate', 12250), cur: LS('cur', 'UZS'), per: LS('per', 'mf') };
  const t = (k, v) => {
    let s = L[cfg.lang][k] !== undefined ? L[cfg.lang][k] : (L.kk[k] !== undefined ? L.kk[k] : k);
    if (v && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (m, n) => (v[n] !== undefined ? v[n] : ''));
    return s;
  };

  /* ---------- белгишелер ---------- */
  const I = {
    search: '<path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm9 3-4.3-4.3"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    up: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    dl: '<path d="M12 4v12m-5-5 5 5 5-5M4 20h16"/>',
    paste: '<path d="M9 4h6v3H9zM9 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13l2.5 3.5M10.5 13 8 16.5M13 13h3m-3 3.5h3"/>',
    files: '<path d="M8 7V4a1 1 0 0 1 1-1h7l4 4v10a1 1 0 0 1-1 1h-3M16 3v4h4"/><path d="M4 8a1 1 0 0 1 1-1h6l4 4v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    chart: '<path d="M4 20V10m6 10V4m6 16v-7m4 7H2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    plug: '<path d="M9 2v5m6-5v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>',
    wallet: '<path d="M4 7a2 2 0 0 1 2-2h11v4"/><path d="M4 7v11a2 2 0 0 0 2 2h13V9H6a2 2 0 0 1-2-2z"/><path d="M15.5 14.5h.01"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8m0-5v5h5M4 13a8 8 0 0 0 14.3 4.9L20 16m0 5v-5h-5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
  };
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  /* ---------- сақлаў (IndexedDB) ---------- */
  const DB = (() => {
    let p;
    const open = () => p || (p = new Promise((ok, no) => {
      const r = indexedDB.open('neo-esabat', 1);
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
  const saveFiles = () => DB.put('files', S.files.map(({ id, src, at, rows, opt, demo, ib }) => ({ id, src, at, rows, opt, demo, ib }))).catch(e => console.warn('IndexedDB', e));
  const saveManual = () => DB.put('manual', S.manual).catch(e => console.warn('IndexedDB', e));

  /* ---------- ҳалат ---------- */
  const TABS = ['sum', 'stores', 'items', 'emp', 'cli', 'day', 'pnl', 'debts', 'cash'];
  const GLOBAL = ['emp', 'cli', 'day', 'cash']; // магазинге бөлинбейди — тек iBox-тан, барлық магазинлер бойынша
  let dayBusy = false;
  const tabOn = k => !GLOBAL.includes(k) || (k === 'day' ? !!(S.M && S.M.day) || dayBusy : k === 'cash' ? !!(S.M && S.M.cash) : !!(S.M && S.M[k].length));
  const tabList = () => TABS.filter(tabOn);
  const IFACETS = ['cat', 'group', 'brand'];
  const NONE = '\u2205';
  const S = {
    files: [], manual: [], M: null, items: [], tab: 'sum', store: null,
    it: { q: '', f: { cat: '', group: '', brand: '' }, st: 'all', sort: 'profit' },
    db: { side: 'c', q: '', sort: 'amt' }, cmp: 'rev',
    pt: { emp: { sort: 'rev', q: '', n: 40 }, cli: { sort: 'rev', q: '', n: 40 } },
    view: [], shown: 0, barFor: '', dview: [],
  };

  /* ---------- форматлаў ---------- */
  function fmt(n, d = 2) {
    if (n === null || n === undefined || Number.isNaN(n)) return '';
    let s = Math.abs(n).toFixed(d);
    if (d) s = s.replace(/\.?0+$/, '');
    const [i, f] = s.split('.');
    const neg = n < 0 && /[1-9]/.test(s);
    return (neg ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + (f ? ',' + f : '');
  }
  const CUR_ORDER = ['UZS', 'USD', 'RUB', 'EUR', ''];
  const curs = m => Object.keys(m || {}).filter(c => Math.abs(m[c]) >= 0.005).sort((a, b) => CUR_ORDER.indexOf(a) - CUR_ORDER.indexOf(b));
  const cname = c => (c ? t('cur_' + c) : '');
  const money1 = (v, c, full) => {
    const a = Math.abs(v);
    const d = a > 0 && a < 1 ? 4 : c === 'UZS' || (!full && a >= 1000) ? 0 : 2;
    return fmt(v, d) + (c ? '\u00a0' + cname(c) : '');
  };
  // қысқа: 125,4 млн сум
  function short(v, c) {
    const a = Math.abs(v);
    let s;
    if (a >= 1e9) s = fmt(v / 1e9, a >= 1e11 ? 0 : a >= 1e10 ? 1 : 2) + '\u00a0' + t('u_bn');
    else if (a >= 1e6) s = fmt(v / 1e6, a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2) + '\u00a0' + t('u_mn');
    else s = fmt(v, a >= 100 ? 0 : 2);
    return s + (c ? '\u00a0' + cname(c) : '');
  }
  // екинши сумма: сум болса — долларда, доллар болса — сумда (сазлаўлардағы курс бойынша)
  const OTHER = { UZS: 'USD', USD: 'UZS' };
  function toCur(m, cur) {
    let s = 0;
    for (const c in m || {}) {
      const v = m[c], k = c || cfg.cur;
      if (k === cur) s += v;
      else if (k === 'USD' && cur === 'UZS') s += v * rate();
      else if (k === 'UZS' && cur === 'USD') s += rate() ? v / rate() : 0;
    }
    return s;
  }
  const altFmt = (v, c, sh) => (sh ? short(v, c) : fmt(v, c === 'UZS' || Math.abs(v) >= 100 ? 0 : 2) + '\u00a0' + cname(c));
  function alt(m, sh) {
    const cs = curs(m);
    if (!rate() || !cs.length || cs.some(c => !OTHER[c]) || cs.every(c => !m[c])) return '';
    if (cs.length === 1) return '≈\u00a0' + altFmt(toCur(m, OTHER[cs[0]]), OTHER[cs[0]], sh);
    return '≈\u00a0' + altFmt(toCur(m, 'UZS'), 'UZS', sh) + ' · ' + altFmt(toCur(m, 'USD'), 'USD', sh);
  }
  const altHtml = (m, sh) => { const a = alt(m, sh); return a ? `<small class="alt">${a}</small>` : ''; };
  const moneyHtml = (m, full) => { const cs = curs(m); if (!cs.length) return '<span class="v">0</span>'; const a = alt(m); return cs.map(c => `<span class="v">${money1(m[c], c, full)}</span>`).join('') + (a ? `<span class="v alt">${a}</span>` : ''); };
  const moneyText = (m, sh) => { const cs = curs(m); return cs.length ? cs.map(c => (sh ? short(m[c], c) : money1(m[c], c, true))).join(' + ') : '0'; };
  const rate = () => (cfg.rate > 0 ? cfg.rate : 0);
  const nm = m => { const o = {}; for (const c in m || {}) { const k = c || cfg.cur; o[k] = (o[k] || 0) + m[c]; } return o; };
  function toBase(m) {
    let s = 0;
    for (const c in m || {}) {
      const v = m[c];
      if (c === cfg.cur || c === '') s += v;
      else if (c === 'USD' && cfg.cur === 'UZS') s += v * rate();
      else if (c === 'UZS' && cfg.cur === 'USD') s += rate() ? v / rate() : 0;
    }
    return s;
  }
  const addM = (acc, m, k = 1) => { for (const c in m || {}) acc[c] = (acc[c] || 0) + m[c] * k; return acc; };
  const subM = (a, b) => addM(addM({}, a), b, -1);
  const mulM = (m, k) => addM({}, m, k);
  const absM = m => { const o = {}; for (const c in m || {}) o[c] = Math.abs(m[c]); return o; };
  const isZero = m => !curs(m).length;
  const mixed = m => curs(m).length > 1;
  const pct = (a, b) => { const y = toBase(b); return y ? toBase(a) / y * 100 : null; };
  const fpct = p => (p === null || p === undefined ? '—' : fmt(p, Math.abs(p) >= 10 ? 0 : 1) + '%');
  const sgn = m => { const v = toBase(m); return v < -0.005 ? -1 : v > 0.005 ? 1 : 0; };
  // бир валютада қысқа, бир неше валюта болса — тийкарғы валютада шама менен
  const shortM = m => { const cs = curs(m); if (!cs.length) return '0'; if (cs.length === 1) return short(m[cs[0]], cs[0]); return '≈\u00a0' + short(toBase(m), cfg.cur); };
  const pad = n => String(n).padStart(2, '0');
  const dt = ms => { const d = new Date(ms); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const dkey = s => { const m = String(s || '').match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/); return m ? +(m[3] + pad(m[2]) + pad(m[1])) : 0; };
  const perText = p => (!p ? '' : p.from ? `${p.from} – ${p.to}` : t('per_asof', { d: p.to }));
  const coll = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' });
  const skey = n => P.fold(n || '');
  // магазинсиз: сатыўы бар болса «Магазин көрсетилмеген», тек шығын болса «Улыўма»
  const sname = k => { const n = S.M && S.M.stores.get(k); return n ? n : S.M && !S.M.sales.some(x => x.sk === k) && !S.M.pnlFig.has(k) ? t('general') : t('no_store'); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ---------- модел: барлық файллар → магазинлер, сатыў, қарызлар… ---------- */
  const storeOf = f => ('store' in f.opt ? f.opt.store : f.r.store) || '';
  function build() {
    const M = { stores: new Map(), sales: [], debts: [], exp: [], stock: [], pnl: [], pnlFig: new Map(), periods: [], kinds: new Set(), emp: [], cli: [], cash: null, day: null, dsum: null };
    const add = n => { n = String(n || '').trim(); const k = skey(n); if (!M.stores.has(k)) M.stores.set(k, n); return k; };
    const ok = S.files.filter(f => f.r);
    for (const f of ok) {
      const r = f.r, fs = storeOf(f);
      M.kinds.add(r.kind);
      if (r.period && ['sales', 'exp'].includes(r.kind)) { const p = perText(r.period); if (!M.periods.includes(p)) M.periods.push(p); }
      const sk = x => add(x.store || fs);
      if (r.kind === 'emp' || r.kind === 'cli') { M[r.kind] = r.list.map(x => Object.assign({}, x, { rev: nm(x.rev), cost: nm(x.cost), profit: nm(x.profit) })); M[r.kind].period = r.period; continue; }
      if (r.kind === 'cash') { M.cash = r; continue; }
      if (r.kind === 'day') { M.day = r; continue; }
      if (r.kind === 'dsum') { M.dsum = r; continue; }
      if (r.kind === 'sales') for (const l of r.lines) M.sales.push(Object.assign({}, l, { sk: sk(l), rev: nm(l.rev), cost: nm(l.cost), profit: nm(l.profit), hasCost: !isZero(l.cost) }));
      else if (r.kind === 'debts') for (const d of r.parties) M.debts.push(Object.assign({}, d, { sk: sk(d), debt: nm(d.debt), adv: nm(d.adv), paid: d.paid && nm(d.paid), total: d.total && nm(d.total), src: f.src }));
      else if (r.kind === 'exp') for (const e of r.list) M.exp.push(Object.assign({}, e, { sk: sk(e), amt: nm(e.amt) }));
      else if (r.kind === 'stock') for (const it of r.items) {
        M.stock.push({ name: it.name, qty: it.qty, sk: sk(it), cost: nm(it.cost || (it.avg && mulM(it.avg, it.qty))), rev: nm(it.revenue || (it.price && mulM(it.price, it.qty))) });
      }
    }
    for (const m of S.manual) M.exp.push({ art: m.art, amt: nm(m.amt), sk: add(m.store), note: m.note, manual: m.id });
    // пайда-зиян есабатлары ақырында: бағаналары магазин атлары болыўы мүмкин
    for (const f of ok.filter(x => x.r.kind === 'pnl')) {
      const r = f.r;
      const isStore = r.cols.map((c, j) => j !== r.total && !!c && (M.stores.has(skey(c)) || /магазин|склад|филиал|do'?kon|дүкан|дукан|точк|store|shop/i.test(c)));
      M.pnl.push({ f, r, isStore });
      const used = [];
      if (isStore.some(Boolean)) r.cols.forEach((c, j) => { if (isStore[j]) { const k = add(c); M.pnlFig.set(k, pnlFig(r, j)); used.push(k); } });
      else { const k = add(storeOf(f)); M.pnlFig.set(k, pnlFig(r, r.total >= 0 ? r.total : -1)); used.push(k); }
      // дәўири тек сатыў есабаты жоқ магазин ушын алынса көрсетиледи
      if (r.period && used.some(k => !M.sales.some(l => l.sk === k))) { const p = perText(r.period); if (!M.periods.includes(p)) M.periods.push(p); }
    }
    return M;
  }
  function pnlFig(r, j) {
    const val = l => nm(j >= 0 ? l.vals[j] : l.vals.reduce((a, v) => addM(a, v), {}));
    const get = key => { const l = r.lines.find(x => x.key === key); return l ? val(l) : null; };
    const rev = get('rev'), cogs = get('cogs'), gross0 = get('gross'), exp0 = get('exp'), net0 = get('net');
    const cost = cogs ? absM(cogs) : null;
    const gross = gross0 || (rev && cost ? subM(rev, cost) : rev);
    const arts = [];
    for (const l of r.lines) if (l.sub && !l.key && !l.head) { const v = val(l); if (!isZero(v)) arts.push([l.label, absM(v)]); }
    const exp = exp0 ? absM(exp0) : arts.length ? arts.reduce((a, [, v]) => addM(a, v), {}) : {};
    const net = net0 || subM(gross || {}, exp);
    return { rev: rev || {}, cost: cost || {}, gross: gross || {}, exp, net, arts };
  }

  function fin(k) {
    const M = S.M;
    const keys = k == null ? [...M.stores.keys()] : [k];
    const F = { rev: {}, cost: {}, gross: {}, exp: {}, other: {}, arts: new Map(), src: new Set(), noCost: false, any: false, n: 0 };
    const art = (a, v) => { const x = F.arts.get(a) || {}; F.arts.set(a, addM(x, v)); };
    for (const key of keys) {
      const lines = M.sales.filter(l => l.sk === key);
      const g = M.pnlFig.get(key);
      if (lines.length) {
        F.src.add('sales'); F.any = true; F.n += lines.length;
        for (const l of lines) { addM(F.rev, l.rev); addM(F.cost, l.cost); addM(F.gross, l.profit); if (!l.hasCost && isZero(l.profit)) F.noCost = true; }
      } else if (g) {
        F.src.add('pnl'); F.any = true;
        addM(F.rev, g.rev); addM(F.cost, g.cost); addM(F.gross, g.gross);
        for (const [a, v] of g.arts) art(a, v);
        const rest = subM(g.exp, g.arts.reduce((a, [, v]) => addM(a, v), {}));
        if (!isZero(rest)) art(t('k_exp_all'), rest);
        addM(F.exp, g.exp);
        addM(F.other, subM(g.net, subM(g.gross, g.exp)));
        continue;
      }
      for (const e of M.exp) if (e.sk === key) { addM(F.exp, e.amt); art(e.art, e.amt); F.any = true; }
    }
    F.net = addM(subM(F.gross, F.exp), F.other);
    F.margin = pct(F.gross, F.rev);
    return F;
  }
  function debtSum(list) {
    const D = { recv: {}, pay: {}, advC: {}, advS: {}, nC: 0, nS: 0, nAdvC: 0, nAdvS: 0 };
    for (const d of list) {
      const c = d.side !== 's';
      if (!isZero(d.debt)) { addM(c ? D.recv : D.pay, d.debt); c ? D.nC++ : D.nS++; }
      if (!isZero(d.adv)) { addM(c ? D.advC : D.advS, d.adv); c ? D.nAdvC++ : D.nAdvS++; }
    }
    return D;
  }
  const debtsOf = k => S.M.debts.filter(d => k == null || d.sk === k);
  // iBox қарызлары магазинге бөлинбейди — магазин таңланса да ҳәммеси көринеди
  const debtAll = () => S.M.debts.length > 0 && S.M.debts.every(d => d.sk === '');
  const debtsIn = k => debtsOf(debtAll() ? null : k);
  function stockSum(k) {
    const R = { cost: {}, rev: {}, n: 0 };
    for (const s of S.M.stock) if (k == null || s.sk === k) { addM(R.cost, s.cost); addM(R.rev, s.rev); if (s.qty > 0) R.n++; }
    return R;
  }
  function itemsOf(k) {
    const map = new Map();
    for (const l of S.M.sales) {
      if (k != null && l.sk !== k) continue;
      const key = P.fold(l.sku) + '|' + P.fold(l.name);
      let it = map.get(key);
      if (!it) map.set(key, it = { key, name: l.name, sku: l.sku, unit: l.unit, qty: 0, rev: {}, cost: {}, profit: {}, by: new Map(), hasCost: false });
      for (const f of IFACETS) if (!it[f] && l[f]) it[f] = l[f];
      it.qty += l.qty; addM(it.rev, l.rev); addM(it.cost, l.cost); addM(it.profit, l.profit);
      if (l.hasCost) it.hasCost = true;
      const b = it.by.get(l.sk) || { qty: 0, rev: {}, profit: {} };
      b.qty += l.qty; addM(b.rev, l.rev); addM(b.profit, l.profit);
      it.by.set(l.sk, b);
    }
    const arr = [...map.values()];
    for (const it of arr) {
      it.pb = toBase(it.profit); it.rb = toBase(it.rev);
      it.m = it.rb ? it.pb / it.rb * 100 : null;
      it._s = P.fold([it.name, it.sku, it.cat, it.group, it.brand].filter(Boolean).join(' '));
    }
    return arr;
  }
  function refresh() {
    S.M = build();
    if (S.store != null && !S.M.stores.has(S.store)) S.store = null;
    S.items = itemsOf(S.store);
    S.barFor = '';
  }
  const hasData = () => S.files.some(f => f.r) || S.manual.length > 0;
  // магазини көрсетилмеген мағлыўмат: сатыў ямаса шығын болса бөлек «магазин» болып көринеди,
  // тек қарыз ямаса склад болса — тек «Барлық магазинлер» жәминде (мысалы, поставщиклерге қарыз)
  const realStores = () => [...S.M.stores.keys()].filter(k => (S.M.stores.get(k) ? hasStoreData(k) : finData(k)));
  const finData = k => S.M.sales.some(x => x.sk === k) || S.M.exp.some(x => x.sk === k) || S.M.pnlFig.has(k);
  const hasStoreData = k => finData(k) || S.M.debts.some(x => x.sk === k) || S.M.stock.some(x => x.sk === k);

  /* ---------- жоқарғы бөлим ---------- */
  function renderHead() {
    document.documentElement.lang = cfg.lang === 'ru' ? 'ru' : 'kk';
    document.title = 'Neo Doors — ' + t('app');
    $('#appName').textContent = t('app');
    const d = hasData();
    const per = d ? S.M.periods.join(', ') : '';
    $('#sub').textContent = d ? [per || t('sub_n', { n: S.files.length }), S.store != null ? sname(S.store) : ''].filter(Boolean).join(' · ') : '';
    const bl = $('#btnLoad');
    bl.hidden = !d;
    bl.innerHTML = ic('up') + `<span>${t('add')}</span>`;
    bl.title = t('add');
    const bf = $('#btnFiles');
    bf.hidden = !d;
    bf.innerHTML = ic('files') + `<span>${t('files')}</span><i class="bd gray">${S.files.length}</i>`;
    bf.title = t('files');
    const bi = $('#btnInst');
    bi.innerHTML = ic('phone') + `<span>${t('install')}</span>`;
    bi.title = t('install');
    $('#btnSet').innerHTML = ic('gear');
    $('#btnSet').setAttribute('aria-label', t('settings'));
    $('#btnSet').title = t('settings');
    const tabs = $('#tabs');
    tabs.hidden = !d;
    if (d) {
      const loss = S.items.filter(i => i.pb < -0.005).length;
      if (!tabOn(S.tab)) S.tab = 'sum';
      tabs.innerHTML = tabList().map(k => `<button type="button" data-tab="${k}" class="${S.tab === k ? 'on' : ''}" aria-current="${S.tab === k}">${t('tab_' + k)}${k === 'items' && loss ? ` <i class="bd">${loss}</i>` : ''}</button>`).join('');
    }
    const sc = $('#scope');
    const ks = d ? realStores() : [];
    sc.hidden = !d || ks.length < 2 || S.tab === 'stores' || GLOBAL.includes(S.tab) || (S.tab === 'debts' && (debtAll() || (!S.M.debts.length && !!S.M.dsum)));
    if (!sc.hidden) {
      const ordered = ks.sort((a, b) => (!S.M.stores.get(a)) - (!S.M.stores.get(b)) || coll.compare(sname(a), sname(b)));
      sc.innerHTML = `<span class="gl">${t('sc_l')}:</span><div class="seg">` +
        `<button type="button" data-sk="*" aria-pressed="${S.store == null}">${t('sc_all')}</button>` +
        ordered.map(k => `<button type="button" data-sk="${esc(k)}" aria-pressed="${S.store === k}">${esc(sname(k))}</button>`).join('') + '</div>';
    }
    const demo = S.files.some(f => f.demo);
    const db = $('#demo');
    db.hidden = !demo;
    if (demo) db.innerHTML = `<span>${ic('play')}${t('demo_on')}</span><button type="button" class="btn red sm" data-act="pick">${ic('up')}<span>${t('demo_load')}</span></button><button type="button" class="btn sm" data-act="undemo">${t('demo_off')}</button>`;
  }

  function render() {
    renderHead();
    renderIbar();
    const d = hasData();
    $('#empty').hidden = d;
    for (const v of TABS) $('#v-' + v).hidden = !d || S.tab !== v;
    if (!d) return renderEmpty();
    if (!tabOn(S.tab)) S.tab = 'sum';
    for (const v of TABS) $('#v-' + v).hidden = S.tab !== v;
    ({ sum: renderSum, stores: renderStores, items: renderItems, pnl: renderPnl, debts: renderDebts, emp: () => renderParty('emp'), cli: () => renderParty('cli'), day: renderDay, cash: renderCash })[S.tab]();
  }

  /* ---------- бос бет ---------- */
  function renderEmpty() {
    if (ibOn() && syncing) { $('#empty').innerHTML = `<div class="hero"><div class="hico spin">${ic('refresh')}</div><h1>${t('ib_busy')}</h1></div>`; return; }
    $('#empty').innerHTML = `
      <div class="hero">
        <div class="hico">${ic('chart')}</div>
        <h1>${t('e_head')}</h1>
        <p class="lead">${t('e_lead')}</p>
        <p class="need">${t('e_need')}</p>
        <ul class="rlist">${[1, 2, 3, 4].map(i => `<li>${t('e_r' + i)}</li>`).join('')}</ul>
        <p class="how">${t('e_how')}</p>
        ${FRAMED ? `<p class="ibhint">${ic('plug')}<span>${t('ib_framed')} <a href="${SITE}" target="_blank" rel="noopener">${SITE.replace(/^https:\/\//, '')}</a></span></p>`
          : `<div class="ibbox"><p>${t('e_ib_h')}</p><button type="button" class="btn red big" data-act="ib">${ic('plug')}<span>${t('ib_connect')}</span></button></div><p class="or">${t('e_or')}</p>`}
        <div class="acts">
          <button type="button" class="btn ${FRAMED ? 'red ' : ''}big" data-act="pick">${ic('file')}<span>${t('e_pick')}</span></button>
          <button type="button" class="btn big" data-act="paste">${ic('paste')}<span>${t('e_paste')}</span></button>
          <button type="button" class="btn big" data-act="demo">${ic('play')}<span>${t('e_demo')}</span></button>
        </div>
        <p class="fmt">${t('e_formats')}</p>
        <p class="priv">${ic('lock')}<span>${t('e_priv')}</span></p>
      </div>`;
  }
  const needBox = (key, big) => `<div class="info ${big ? 'big' : ''}">${big ? ic('chart') : ''}<p>${t(key)}</p><button type="button" class="btn red" data-act="pick">${ic('up')}<span>${t('add')}</span></button></div>`;

  /* ---------- жыйынтық ---------- */
  function kpi(label, main, sub, cls = '', act = '') {
    const tag = act ? 'button' : 'div';
    return `<${tag} class="kpi ${cls}" ${act ? `type="button" data-go="${act}"` : ''}><span class="kl">${label}</span><b>${main}</b><small>${sub || '&nbsp;'}</small></${tag}>`;
  }
  const approx = m => alt(m, true);
  function mkpi(label, m, sub, cls, act) {
    const cs = curs(m);
    const main = cs.length ? short(m[cs[0]], cs[0]) : '0';
    const more = cs.slice(1).map(c => '+ ' + short(m[c], c)).join(' ');
    return kpi(label, main, [more, approx(m), sub].filter(Boolean).join('<br>'), cls, act);
  }
  function waterfall(F) {
    const rows = [
      ['k_rev', F.rev, 'rev', 1],
      ['k_cost', F.cost, 'cost', -1],
      ['k_gross', F.gross, 'gross', 1],
      ['k_exp', F.exp, 'exp', -1],
    ];
    if (!isZero(F.other)) rows.push(['k_other', F.other, 'exp', 1]);
    rows.push([sgn(F.net) < 0 ? 'k_loss' : 'k_net', F.net, sgn(F.net) < 0 ? 'neg' : 'net', 1]);
    const max = Math.max(...rows.map(r => Math.abs(toBase(r[1]))), 1);
    return `<div class="wf">${rows.map(([k, m, cls, s]) => {
      const v = toBase(m);
      if (cls === 'cost' && F.noCost && isZero(m)) return '';
      return `<div class="wr ${cls}"><span class="wl">${s < 0 && !isZero(m) ? '− ' : ''}${t(k)}</span>
        <span class="wb"><i style="width:${(Math.abs(v) / max * 100).toFixed(1)}%"></i></span>
        <span class="wv">${shortM(m)}${altHtml(m, true)}</span></div>`;
    }).join('')}</div>`;
  }
  function miniList(title, rows, more, emptyKey) {
    return `<div class="mini"><h3>${title}</h3>${rows.length ? rows.join('') : `<p class="soft">${t(emptyKey)}</p>`}
      ${more ? `<button type="button" class="lnk" data-go="${more}">${t('see_all')}</button>` : ''}</div>`;
  }
  const itemMini = it => `<button type="button" class="mr" data-ik="${esc(it.key)}"><span class="mn1"><b>${esc(it.name)}</b><small>${fmt(it.qty, 3)} ${esc(it.unit || '')} · ${t('k_margin').toLowerCase()} ${fpct(it.m)}</small></span><span class="mv ${it.pb < -0.005 ? 'neg' : 'pos'}">${shortM(it.profit)}${altHtml(it.profit, true)}</span></button>`;
  const debtMini = d => `<button type="button" class="mr" data-dk="${esc(d._i)}"><span class="mn1"><b>${esc(d.party)}</b><small>${[d.phone, S.store == null && realStores().length > 1 ? S.M.stores.get(d.sk) : ''].filter(Boolean).map(esc).join(' · ') || '&nbsp;'}</small></span><span class="mv">${shortM(d.debt)}${altHtml(d.debt, true)}</span></button>`;

  function renderSum() {
    const el = $('#v-sum');
    const F = fin(S.store);
    const D = debtSum(debtsIn(S.store));
    const K = stockSum(S.store);
    const loss = S.items.filter(i => i.pb < -0.005);
    const scope = S.store == null ? (realStores().length > 1 ? t('all_stores') : sname(realStores()[0] || '')) : sname(S.store);
    let hero;
    if (F.any) {
      const neg = sgn(F.net) < 0;
      const srcNote = F.src.has('pnl') && !F.src.has('sales') ? `<small class="src">${t('h_src_pnl')}</small>` : '';
      hero = `<div class="hero2 ${neg ? 'loss' : ''}">
        <div class="hl"><span class="kl">${t(neg ? 'k_loss' : 'k_net')} · ${esc(scope)}</span>
          <b class="big">${shortM(F.net)}</b>${altHtml(F.net, true).replace('class="alt"', 'class="alt big2"')}
          <small>${t('h_sub', { m: fpct(F.margin), r: shortM(F.rev) })}</small>${srcNote}
          ${F.noCost ? `<small class="warn">${t('h_nocost')}</small>` : ''}</div>
        <div class="wfw"><h3>${t('wf')}</h3>${waterfall(F)}</div></div>`;
    } else hero = needBox('need_fin');
    const tiles = [];
    const X = S.M.dsum;
    if (S.M.debts.length) {
      const gl = S.store != null && debtAll() ? '<br>' + t('all_stores') : '';
      tiles.push(mkpi(t('k_recv'), D.recv, t('k_recv_s', { n: D.nC }) + gl, 'k-recv', 'debts:c'));
      tiles.push(mkpi(t('k_pay'), D.pay, t('k_pay_s', { n: D.nS }) + gl, 'k-pay', 'debts:s'));
    } else if (X && (X.c || X.s)) {
      if (X.c) tiles.push(mkpi(t('k_recv'), nm(X.c.m), t('ds_sub', { n: fmt(X.c.n, 0) }), 'k-recv', 'debts:c'));
      if (X.s) tiles.push(mkpi(t('k_pay'), nm(X.s.m), t('ds_sub', { n: fmt(X.s.n, 0) }), 'k-pay', 'debts:s'));
    }
    if (S.M.stock.length) tiles.push(mkpi(t('k_stock'), K.cost, t('k_stock_s', { n: fmt(K.n, 0) })));
    if (S.M.sales.length) tiles.push(kpi(t('k_lossi'), fmt(loss.length, 0), loss.length ? t('k_lossi_s') : '', loss.length ? 'k-out' : '', loss.length ? 'items:loss' : ''));
    const top = S.items.filter(i => i.pb > 0.005).sort((a, b) => b.pb - a.pb).slice(0, 5);
    const worst = loss.slice().sort((a, b) => a.pb - b.pb).slice(0, 5);
    const dl = debtsIn(S.store);
    dl.forEach((d, i) => { d._i = i; });
    S.sumDebts = dl;
    const recv = dl.filter(d => d.side !== 's' && !isZero(d.debt)).sort((a, b) => toBase(b.debt) - toBase(a.debt)).slice(0, 5);
    const pay = dl.filter(d => d.side === 's' && !isZero(d.debt)).sort((a, b) => toBase(b.debt) - toBase(a.debt)).slice(0, 5);
    const lists = [];
    if (S.M.sales.length) {
      lists.push(miniList(t('top_profit'), top.map(itemMini), 'items:prof', 'nothing'));
      lists.push(miniList(t('top_loss'), worst.map(itemMini), worst.length ? 'items:loss' : '', 'top_loss_none'));
    }
    if (recv.length) lists.push(miniList(t('top_recv'), recv.map(debtMini), 'debts:c'));
    if (pay.length) lists.push(miniList(t('top_pay'), pay.map(debtMini), 'debts:s'));
    const dayMini = S.M.day && S.store == null && S.M.day.days.some(x => !isZero(x.rev)) ? `<div class="mini dmini"><h3>${t(S.M.day.unit === 'm' ? 'day_hm' : 'day_mini')}</h3>${dayChart(S.M.day, true)}<button type="button" class="lnk" data-go="day">${t('see_all')}</button></div>` : '';
    el.innerHTML = hero + (tiles.length ? `<div class="kpis">${tiles.join('')}</div>` : '') + dayMini +
      (lists.length ? `<div class="two">${lists.join('')}</div>` : '') +
      (!S.M.debts.length && !X ? `<p class="soft tip">${t('need_debts')} <button type="button" class="lnk" data-act="pick">${t('add')}</button></p>` : '');
  }

  /* ---------- магазинлер ---------- */
  function renderStores() {
    const el = $('#v-stores');
    const ks = realStores();
    if (!ks.length) { el.innerHTML = needBox('need_stores', true); return; }
    const rows = ks.map(k => {
      const F = fin(k), D = debtSum(debtsOf(k)), K = stockSum(k);
      return { k, F, D, K, n: S.M.sales.filter(l => l.sk === k).length };
    });
    const metric = { rev: r => r.F.rev, net: r => r.F.net, recv: r => r.D.recv, stock: r => r.K.cost };
    const avail = ['rev', 'net'].filter(() => rows.some(r => r.F.any)).concat(S.M.debts.length ? ['recv'] : [], S.M.stock.length ? ['stock'] : []);
    if (!avail.includes(S.cmp)) S.cmp = avail[0] || 'rev';
    const val = r => toBase(metric[S.cmp](r));
    rows.sort((a, b) => (!S.M.stores.get(a.k)) - (!S.M.stores.get(b.k)) || val(b) - val(a) || coll.compare(sname(a.k), sname(b.k)));
    const max = Math.max(...rows.map(r => Math.abs(val(r))), 1);
    const totRev = rows.reduce((a, r) => a + Math.max(0, toBase(r.F.rev)), 0);
    const bars = avail.length ? `<div class="cmp"><div class="gbar"><h2>${t('cmp')}</h2><div class="seg">${avail.map(m =>
      `<button type="button" data-cmp="${m}" aria-pressed="${S.cmp === m}">${t('m_' + m)}</button>`).join('')}</div></div>
      <div class="wf">${rows.map(r => { const v = val(r); return `<button type="button" class="wr ${v < -0.005 ? 'neg' : S.cmp === 'net' ? 'net' : 'rev'}" data-open="${esc(r.k)}">
        <span class="wl">${esc(sname(r.k))}</span><span class="wb"><i style="width:${(Math.abs(v) / max * 100).toFixed(1)}%"></i></span>
        <span class="wv">${shortM(metric[S.cmp](r))}${altHtml(metric[S.cmp](r), true)}</span></button>`; }).join('')}</div></div>` : '';
    const line = (label, m, cls = '') => (isZero(m) ? '' : `<span class="sl ${cls}"><span>${label}</span><b>${shortM(m)}${altHtml(m, true)}</b></span>`);
    const card = (r, total) => {
      const neg = sgn(r.F.net) < 0;
      const share = !total && totRev ? Math.round(Math.max(0, toBase(r.F.rev)) / totRev * 100) : null;
      return `<button type="button" class="sc ${total ? 'tot' : ''}" data-open="${total ? '*' : esc(r.k)}">
        <span class="gt"><b>${esc(total ? t('all_stores') : sname(r.k))}</b><small>${r.n ? t('st_items', { n: fmt(r.n, 0) }) : ''}</small></span>
        ${share !== null && rows.length > 1 ? `<span class="gb"><i style="width:${share}%"></i></span><span class="gp">${t('st_share', { p: share + '%' })}</span>` : ''}
        <span class="sls">
          ${r.F.any ? line(t('k_rev'), r.F.rev) + line(t('k_gross') + (r.F.margin !== null ? ` · ${fpct(r.F.margin)}` : ''), r.F.gross) + line(t('k_exp'), r.F.exp) +
            `<span class="sl big ${neg ? 'neg' : 'pos'}"><span>${t(neg ? 'k_loss' : 'k_net')}</span><b>${shortM(r.F.net)}${altHtml(r.F.net, true)}</b></span>` : ''}
          ${line(t('k_recv'), r.D.recv)}${line(t('k_pay'), r.D.pay)}${line(t('k_stock'), r.K.cost)}
        </span></button>`;
    };
    const tot = { F: fin(null), D: debtSum(S.M.debts), K: stockSum(null), n: S.M.sales.length };
    const hint = ks.includes('') && !S.M.stores.get('') ? `<p class="soft tip">${t('st_hint')} <button type="button" class="lnk" data-act="files">${t('files')}</button></p>` : '';
    el.innerHTML = bars + `<div class="ggrid">${rows.length > 1 ? card(tot, true) : ''}${rows.map(r => card(r)).join('')}</div>` + hint;
  }

  /* ---------- товарлар ---------- */
  const SORTS = {
    profit: (a, b) => b.pb - a.pb,
    loss: (a, b) => a.pb - b.pb,
    rev: (a, b) => b.rb - a.rb,
    md: (a, b) => (b.m ?? -1e9) - (a.m ?? -1e9),
    ma: (a, b) => (a.m ?? 1e9) - (b.m ?? 1e9),
    qty: (a, b) => b.qty - a.qty,
    name: (a, b) => coll.compare(a.name, b.name),
  };
  const facets = () => IFACETS.filter(f => S.items.some(i => i[f]));
  function filtered(except) {
    const toks = P.fold(S.it.q).split(' ').filter(Boolean);
    const fs = facets();
    return S.items.filter(it => {
      for (const tk of toks) if (!it._s.includes(tk)) return false;
      for (const f of fs) if (f !== except && S.it.f[f] && (it[f] || NONE) !== S.it.f[f]) return false;
      if (except !== 'st') { if (S.it.st === 'loss' && !(it.pb < -0.005)) return false; if (S.it.st === 'prof' && !(it.pb > 0.005)) return false; }
      return true;
    });
  }
  const anyFilter = () => !!(S.it.q.trim() || S.it.st !== 'all' || IFACETS.some(f => S.it.f[f]));
  function buildBar() {
    const fs = facets();
    $('#bar').innerHTML = `
      <label class="srch">${ic('search')}
        <input id="q" type="search" placeholder="${esc(t('search'))}" autocomplete="off" spellcheck="false" enterkeyhint="search" value="${esc(S.it.q)}">
        <button type="button" id="qx" class="qx" aria-label="${esc(t('clear'))}" ${S.it.q ? '' : 'hidden'}>${ic('x')}</button>
      </label>
      <div class="chips">
        ${fs.map(f => `<select class="chip" data-f="${f}" aria-label="${esc(t('f_' + f))}"></select>`).join('')}
        <div class="seg" role="group">${['all', 'prof', 'loss'].map(s => `<button type="button" data-ist="${s}" class="i-${s}">${t('ist_' + s)}</button>`).join('')}</div>
        <select class="chip" id="sort" aria-label="${esc(t('sort'))}">${Object.keys(SORTS).map(s => `<option value="${s}">${t('so_' + s)}</option>`).join('')}</select>
        <button type="button" class="chip act" data-act="csv">${ic('dl')}<span>${t('csv')}</span></button>
      </div>`;
    $('#sort').value = S.it.sort;
    S.barFor = cfg.lang + '|' + S.items.length + '|' + S.store;
  }
  function updateBar() {
    for (const sel of document.querySelectorAll('#bar select[data-f]')) {
      const f = sel.dataset.f;
      const cnt = new Map();
      for (const it of filtered(f)) { const v = it[f] || NONE; cnt.set(v, (cnt.get(v) || 0) + 1); }
      if (S.it.f[f] && !cnt.has(S.it.f[f])) cnt.set(S.it.f[f], 0);
      const vals = [...cnt.keys()].sort((a, b) => (a === NONE) - (b === NONE) || coll.compare(a, b));
      sel.innerHTML = `<option value="">${esc(t('all_f', { f: t('f_' + f) }))}</option>` +
        vals.map(v => `<option value="${esc(v)}">${esc(v === NONE ? t('none_v') : v)} (${cnt.get(v)})</option>`).join('');
      sel.value = S.it.f[f];
      sel.classList.toggle('on', !!S.it.f[f]);
    }
    for (const b of document.querySelectorAll('#bar [data-ist]')) b.setAttribute('aria-pressed', String(b.dataset.ist === S.it.st));
    $('#qx').hidden = !S.it.q;
  }
  function renderItems() {
    if (!S.M.sales.length) {
      $('#kpis').innerHTML = ''; $('#bar').innerHTML = ''; S.barFor = '';
      $('#list').innerHTML = needBox('need_items', true); $('#list').classList.add('bare');
      return;
    }
    $('#list').classList.remove('bare');
    if (S.barFor !== cfg.lang + '|' + S.items.length + '|' + S.store) buildBar();
    updateBar();
    S.view = filtered().sort(SORTS[S.it.sort] || SORTS.profit);
    renderKpis(S.view);
    renderList();
  }
  function renderKpis(list) {
    const rev = {}, cost = {}, profit = {};
    let qty = 0, loss = 0;
    const units = new Set();
    for (const it of list) { addM(rev, it.rev); addM(cost, it.cost); addM(profit, it.profit); qty += it.qty; if (it.pb < -0.005) loss++; units.add((it.unit || '').toLowerCase()); }
    $('#kpis').innerHTML =
      kpi(t('k_pos'), fmt(list.length, 0), anyFilter() ? t('k_of', { n: fmt(S.items.length, 0) }) : t('k_pos_s')) +
      kpi(t('k_sold'), fmt(Math.round(qty * 1000) / 1000, 3) + (units.size === 1 && [...units][0] ? '\u00a0' + esc([...units][0]) : ''), '') +
      mkpi(t('k_rev'), rev) +
      mkpi(sgn(profit) < 0 ? t('k_loss') : t('k_gross'), profit, `${t('k_margin')}: ${fpct(pct(profit, rev))}`, sgn(profit) < 0 ? 'k-out' : 'k-in') +
      kpi(t('k_lossi'), fmt(loss, 0), loss ? t('k_lossi_s') : '', (loss || S.it.st === 'loss' ? 'k-out' : '') + (S.it.st === 'loss' ? ' on' : ''), loss || S.it.st === 'loss' ? 'items:loss' : '');
  }
  function headRow() {
    const sh = (key, label, cls = '') => `<button type="button" class="h ${cls} ${S.it.sort === key ? 'cur' : ''}" data-sort="${key}">${label}${S.it.sort === key ? ' ↓' : ''}</button>`;
    return `<div class="lh">${sh('name', t('f_name'))}${sh('qty', t('f_qty'), 'r')}${sh('rev', t('k_rev'), 'r')}<span class="h r">${t('k_cost')}</span>${sh('profit', t('k_gross'), 'r')}${sh('md', t('k_margin'), 'r')}</div>`;
  }
  function rowHtml(it, i) {
    const neg = it.pb < -0.005;
    return `<div class="row ir" data-i="${i}" tabindex="0" role="button">` +
      `<div class="c-name"><b>${esc(it.name)}</b><small>${[it.sku && t('f_sku') + ': ' + esc(it.sku), it.cat && esc(it.cat)].filter(Boolean).join(' · ') || '&nbsp;'}</small></div>` +
      `<div class="c-sub"><div class="c-q" data-l="${esc(t('f_qty'))}">${fmt(it.qty, 3)}<small>${esc(it.unit || '')}</small></div>` +
      `<div class="mn" data-l="${esc(t('k_rev'))}">${moneyHtml(it.rev)}</div>` +
      `<div class="mn" data-l="${esc(t('k_cost'))}">${it.hasCost ? moneyHtml(it.cost) : '—'}</div></div>` +
      `<div class="c-pf ${neg ? 'neg' : 'pos'}">${moneyHtml(it.profit)}</div>` +
      `<div class="c-m"><i class="mp ${neg ? 'neg' : it.m !== null && it.m < 10 ? 'lo' : ''}">${fpct(it.m)}</i></div></div>`;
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
    $('#rows').insertAdjacentHTML('beforeend', S.view.slice(S.shown, end).map((it, j) => rowHtml(it, S.shown + j)).join(''));
    S.shown = end;
  }
  function renderList() {
    const list = $('#list');
    S.shown = 0;
    list.innerHTML = headRow() + '<div id="rows"></div><div id="sent"></div>';
    if (!S.view.length) {
      $('#rows').innerHTML = `<div class="none">${t('nothing')} ${anyFilter() ? `<button type="button" class="lnk" data-act="reset">${t('reset')}</button>` : ''}</div>`;
      return;
    }
    more();
    if (io) { io.disconnect(); io.observe($('#sent')); fill(); } else while (S.shown < S.view.length) more();
  }

  /* ---------- пайда-зиян ---------- */
  function renderPnl() {
    const el = $('#v-pnl');
    const ks = realStores();
    const multi = S.store == null && ks.length > 1;
    const colKeys = multi ? ks.filter(k => fin(k).any).sort((a, b) => toBase(fin(b).rev) - toBase(fin(a).rev)) : [];
    const cols = multi ? colKeys.map(k => ({ label: sname(k), F: fin(k) })).concat([{ label: t('p_total'), F: fin(null), tot: true }])
      : [{ label: S.store != null ? sname(S.store) : t('p_total'), F: fin(S.store), tot: true }];
    const anyF = cols.some(c => c.F.any);
    let html = '';
    if (anyF) {
      const arts = [];
      for (const c of cols) for (const a of c.F.arts.keys()) if (!arts.includes(a)) arts.push(a);
      const share = !multi;
      const cell = (m, F, neg) => `<td class="${neg || sgn(m) < 0 ? 'neg' : ''}">${isZero(m) ? '—' : moneyHtml(m, true)}</td>` + (share ? `<td class="pc">${isZero(m) ? '' : fpct(pct(m, F.rev))}</td>` : '');
      const row = (cls, label, get, neg) => `<tr class="${cls}"><th scope="row">${label}</th>${cols.map(c => cell(get(c.F), c.F, neg)).join('')}</tr>`;
      const netLabel = cols.every(c => sgn(c.F.net) < 0) ? t('k_loss') : `${t('k_net')} / ${t('k_loss').toLowerCase()}`;
      html += `<h2 class="h2">${t('p_title')}${S.M.periods.length ? ` <small>${esc(S.M.periods.join(', '))}</small>` : ''}</h2>
        <div class="scroll tbl"><table class="stmt">
        <thead><tr><th></th>${cols.map(c => `<th${share ? ' colspan="2"' : ''} class="${c.tot ? 'tot' : ''}">${esc(c.label)}</th>`).join('')}</tr></thead>
        <tbody>
        ${row('main', t('k_rev'), F => F.rev)}
        ${row('', '− ' + t('k_cost'), F => F.cost)}
        ${row('main', t('k_gross'), F => F.gross)}
        <tr class="pct"><th scope="row">${t('k_margin')}</th>${cols.map(c => `<td>${fpct(c.F.margin)}</td>${share ? '<td></td>' : ''}`).join('')}</tr>
        ${row('main', '− ' + t('k_exp'), F => F.exp)}
        ${arts.map(a => row('sub', esc(a), F => F.arts.get(a) || {})).join('')}
        ${cols.some(c => !isZero(c.F.other)) ? row('', t('k_other'), F => F.other) : ''}
        ${row('net', netLabel, F => F.net)}
        </tbody></table></div>
        <p class="soft">${t('p_src_sales')}${cols.some(c => c.F.src.has('pnl')) && cols.some(c => c.F.src.has('sales')) ? ' ' + t('p_src_pnl') : ''}</p>`;
    } else html += needBox('need_fin');
    // қолдан шығынлар
    const man = S.manual.filter(m => S.store == null || skey(m.store) === S.store);
    html += `<div class="card man"><div class="gbar"><h2>${t('p_manual')}</h2><button type="button" class="btn red sm" data-act="addexp">${ic('plus')}<span>${t('p_add')}</span></button></div>
      <p class="soft">${t('p_manual_h')}</p>
      ${man.length ? `<div class="mlist">${man.map(m => `<div class="mrow"><span class="mn1"><b>${esc(m.art)}</b><small>${esc(m.store || t('e_general'))}${m.note ? ' · ' + esc(m.note) : ''}</small></span>
        <span class="mv">${moneyHtml(nm(m.amt), true)}</span><button type="button" class="qx" data-delexp="${esc(m.id)}" aria-label="${esc(t('fl_del'))}">${ic('trash')}</button></div>`).join('')}</div>` : `<p class="soft">${t('p_none')}</p>`}</div>`;
    // iBox-тың өз есабаты
    for (const p of S.M.pnl) {
      const r = p.r;
      html += `<details class="raw"><summary>${t('p_raw', { f: esc(p.f.src) })}${r.period ? ' · ' + esc(perText(r.period)) : ''}</summary><div class="scroll tbl"><table class="stmt">
        <thead><tr><th></th>${r.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
        ${r.lines.map(l => `<tr class="${l.key ? 'main' : l.sub ? 'sub' : ''} ${l.key === 'net' ? 'net' : ''}"><th scope="row">${esc(l.label)}</th>${l.vals.map(v => `<td class="${v && sgn(nm(v)) < 0 ? 'neg' : ''}">${v ? moneyHtml(nm(v), true) : ''}</td>`).join('')}</tr>`).join('')}
        </tbody></table></div></details>`;
    }
    el.innerHTML = html;
  }

  /* ---------- қарызлар ---------- */
  function debtView() {
    const all = debtsIn(S.store);
    const side = S.db.side;
    const toks = P.fold(S.db.q).split(' ').filter(Boolean);
    const list = all.filter(d => (side === 's' ? d.side === 's' : d.side !== 's') && !isZero(d.debt) &&
      toks.every(tk => P.fold([d.party, d.phone, d.note, sname(d.sk)].filter(Boolean).join(' ')).includes(tk)));
    const so = { amt: (a, b) => toBase(b.debt) - toBase(a.debt), name: (a, b) => coll.compare(a.party, b.party), date: (a, b) => dkey(b.date) - dkey(a.date) };
    list.sort(so[S.db.sort] || so.amt);
    return { all, list };
  }
  function dsumCard() {
    const X = S.M.dsum;
    if (!X) return '';
    const it = (q, cls) => X[q] ? `<div class="dsi ${cls}"><span>${t('ds_' + q)} <i class="bd gray">${fmt(X[q].n, 0)}</i></span><b>${moneyHtml(nm(X[q].m))}</b></div>` : '';
    return `<div class="dsum"><h3>${t('ds_h')}</h3><div class="dsg">${it('c', 'k-recv')}${it('sd', 'k-recv')}${it('s', 'k-pay')}${it('ca', 'k-pay')}</div>
      <p class="soft">${t(S.M.debts.length ? 'ds_note' : 'ds_only')}</p></div>`;
  }
  function renderDebts() {
    const el = $('#v-debts');
    if (!S.M.debts.length) {
      const dg = ibOn() ? (ib.diag || []).filter(d => d.part === 'debtors' || d.part === 'creditors') : [];
      const fail = dg.find(d => d.fail), rows = dg.reduce((a, d) => a + (d.n || 0), 0);
      const X = S.M.dsum, dsAny = X && ['c', 'sd', 'ca', 's'].some(q => X[q] && !isZero(X[q].m));
      const msg = !dg.length ? '' : fail ? t('ib_d_fail', { e: ibMsg(fail) }) : rows ? t('ib_d_shape', { n: fmt(rows, 0) }) : t(dsAny ? 'ib_d_list' : 'ib_d_none');
      el.innerHTML = dsumCard() + (msg ? `<div class="info big">${ic('plug')}<p>${esc(msg)}</p><button type="button" class="btn red" data-act="ibsync">${ic('refresh')}<span>${t('ib_upd')}</span></button></div>` : S.M.dsum ? '' : needBox('need_debts', true));
      return;
    }
    const { all, list } = debtView();
    S.dview = list;
    const D = debtSum(all);
    const c = S.db.side !== 's';
    const zero = all.filter(d => (c ? d.side !== 's' : d.side === 's') && isZero(d.debt) && isZero(d.adv)).length;
    const multi = S.store == null && realStores().length > 1;
    el.innerHTML = (debtAll() && realStores().length > 1 ? `<p class="gnote">${t('d_glob')}</p>` : '') + `
      <div class="gbar"><div class="seg big">
        <button type="button" data-side="c" aria-pressed="${c}">${t('d_c')} <i class="bd gray">${D.nC}</i></button>
        <button type="button" data-side="s" aria-pressed="${!c}">${t('d_s')} <i class="bd gray">${D.nS}</i></button></div></div>
      <div class="kpis">
        ${mkpi(t('d_total'), c ? D.recv : D.pay, '', c ? 'k-recv' : 'k-pay')}
        ${kpi(t('d_people'), fmt(c ? D.nC : D.nS, 0), '')}
        ${mkpi(t('d_adv'), c ? D.advC : D.advS, t('d_adv_s', { n: c ? D.nAdvC : D.nAdvS }))}
      </div>
      <div class="dbar">
        <label class="srch">${ic('search')}<input id="dq" type="search" placeholder="${esc(t('d_search'))}" autocomplete="off" spellcheck="false" value="${esc(S.db.q)}"></label>
        <select class="chip" id="dsort" aria-label="${esc(t('sort'))}">${['amt', 'name', 'date'].map(s => `<option value="${s}" ${S.db.sort === s ? 'selected' : ''}>${t('d_so_' + s)}</option>`).join('')}</select>
        <button type="button" class="chip act" data-act="csv">${ic('dl')}<span>${t('csv')}</span></button>
      </div>
      <div class="list dlst" id="dlist">${list.length ? list.map((d, i) => `
        <div class="row dr" data-di="${i}" tabindex="0" role="button">
          <div class="c-name"><b>${esc(d.party)}</b><small>${[d.phone, multi ? S.M.stores.get(d.sk) : '', d.date].filter(Boolean).map(esc).join(' · ') || '&nbsp;'}</small></div>
          <div class="c-d">${moneyHtml(d.debt)}${!isZero(d.adv) ? `<small class="adv">${t('d_advs')}: ${moneyText(d.adv)}</small>` : ''}</div>
        </div>`).join('') : `<div class="none">${S.db.q ? t('nothing') : t('d_none')}</div>`}</div>
      ${zero ? `<p class="soft tip">${t('d_zero', { n: zero })}</p>` : ''}${dsumCard()}`;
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
  const kvRow = (k, v) => (v === undefined || v === null || v === '' ? '' : `<dt>${k}</dt><dd>${v}</dd>`);

  function openItem(it) {
    const neg = it.pb < -0.005;
    const by = [...it.by.entries()].sort((a, b) => toBase(b[1].rev) - toBase(a[1].rev));
    const avg = (m, q) => (q ? moneyHtml(mulM(m, 1 / q), true) : '');
    openDlg(esc(it.name), `
      <div class="big-q ${neg ? 'out' : ''}"><b>${moneyText(it.profit, true)}</b> <span>${alt(it.profit, true)}</span><i>${t(neg ? 'k_loss' : 'k_gross')} · ${fpct(it.m)}</i></div>
      <dl class="kv">
        ${kvRow(t('f_sku'), esc(it.sku))}${IFACETS.map(f => kvRow(t('f_' + f), esc(it[f]))).join('')}
        ${kvRow(t('k_sold'), `${fmt(it.qty, 3)} ${esc(it.unit || '')}`)}
        ${kvRow(t('k_rev'), moneyHtml(it.rev, true))}
        ${it.hasCost ? kvRow(t('k_cost'), moneyHtml(it.cost, true)) : ''}
        ${kvRow(t('i_price'), avg(it.rev, it.qty))}
        ${it.hasCost ? kvRow(t('i_ucost'), avg(it.cost, it.qty)) : ''}
      </dl>
      ${by.length > 1 ? `<h3 class="h3">${t('i_by')}</h3><div class="scroll"><table class="mt2"><thead><tr><th>${t('f_store')}</th><th>${t('f_qty')}</th><th>${t('k_rev')}</th><th>${t('k_gross')}</th></tr></thead>
        <tbody>${by.map(([k, b]) => `<tr><td>${esc(sname(k))}</td><td>${fmt(b.qty, 3)}</td><td>${moneyHtml(b.rev)}</td><td class="${sgn(b.profit) < 0 ? 'neg' : ''}">${moneyHtml(b.profit)}</td></tr>`).join('')}</tbody></table></div>` : ''}`,
      `<button type="button" class="btn" data-act="copy">${ic('copy')}<span>${t('copy')}</span></button>
       <button type="button" class="btn red" data-act="close">${t('close')}</button>`);
    dlg._copy = `${it.name}${it.sku ? ` (${t('f_sku')}: ${it.sku})` : ''} — ${t('k_sold')}: ${fmt(it.qty, 3)} ${it.unit || ''}; ${t('k_rev')}: ${moneyText(it.rev)}; ${t('k_gross')}: ${moneyText(it.profit)} (${fpct(it.m)})`.replace(/\u00a0/g, ' ');
  }

  function openDebt(d) {
    const c = d.side !== 's';
    const msg = t('d_msg_t', { p: d.party, a: moneyText(d.debt) }).replace(/\u00a0/g, ' ');
    openDlg(esc(d.party), `
      <div class="big-q ${c ? 'low' : 'out'}"><b>${moneyText(d.debt)}</b> <span>${alt(d.debt)}</span><i>${t(c ? 'd_owes' : 'd_owe')}</i></div>
      <dl class="kv">
        ${d.phone ? kvRow(t('d_phone'), `<a href="tel:${esc(d.phone.replace(/[^\d+]/g, ''))}">${esc(d.phone)}</a>`) : ''}
        ${kvRow(t('f_store'), S.M.stores.get(d.sk) ? esc(sname(d.sk)) : '')}
        ${kvRow(t('d_date'), esc(d.date))}
        ${!isZero(d.adv) ? kvRow(t('d_advs'), moneyHtml(d.adv, true)) : ''}
        ${d.paid ? kvRow(t('d_paid'), moneyHtml(d.paid, true)) : ''}
        ${d.total ? kvRow(t('d_total2'), moneyHtml(d.total, true)) : ''}
        ${kvRow(t('d_note'), esc(d.note))}
        ${kvRow(t('d_file'), esc(d.src))}
      </dl>
      ${c ? `<h3 class="h3">${t('d_msg')}</h3><textarea id="dmsg" rows="3">${esc(msg)}</textarea>` : ''}`,
      `<button type="button" class="btn" data-act="copy">${ic('copy')}<span>${t('copy')}</span></button>
       <button type="button" class="btn red" data-act="close">${t('close')}</button>`);
    dlg._copy = c ? msg : `${d.party}${d.phone ? ' (' + d.phone + ')' : ''} — ${moneyText(d.debt)}`.replace(/\u00a0/g, ' ');
  }

  const KINDS = ['sales', 'pnl', 'exp', 'debts', 'stock'];
  function openFiles(focusId) {
    const known = [...new Set(realStores().map(k => S.M.stores.get(k)).filter(Boolean))];
    const body = S.files.length ? S.files.map(f => {
      const r = f.r;
      const meta = r ? [t('kind_' + r.kind), perText(r.period), t('fl_rows', { n: fmt(r.kind === 'dsum' ? ['c', 'sd', 'ca', 's'].reduce((a, q) => a + (r[q] ? r[q].n : 0), 0) : (r.lines || r.parties || r.list || r.items || r.days || r.boxes || []).length, 0) }), dt(f.at)] : [t('fl_err'), dt(f.at)];
      return `<div class="fi ${f.id === focusId ? 'hl' : ''}" data-fid="${esc(f.id)}">
        <div class="fh"><b>${esc(f.src)}${f.demo ? ` <i class="d new">${t('fl_demo')}</i>` : ''}</b><small>${meta.filter(Boolean).map(esc).join(' · ')}</small></div>
        ${f.ib ? `<div class="fo"><span class="soft">${ic('plug')} ${t('fl_ib')}</span></div>` : `<div class="fo">
          <label><span>${t('fl_kind')}</span><select class="chip" data-fk="kind">${KINDS.map(k => `<option value="${k}" ${r && r.kind === k ? 'selected' : ''}>${t('kind_' + k)}</option>`).join('')}</select></label>
          ${r && !r.rowStores ? `<label><span>${t('fl_store')}</span><input class="fin" data-fk="store" list="storeList" value="${esc(storeOf(f))}" placeholder="${esc(t('fl_store_ph'))}"></label>`
            : r ? `<span class="soft">${t('fl_store')}: ${t('fl_rowst')}</span>` : ''}
          ${r && r.kind === 'debts' ? `<label><span>${t('fl_side')}</span><select class="chip" data-fk="side"><option value="c" ${r.side === 'c' ? 'selected' : ''}>${t('fl_side_c')}</option><option value="s" ${r.side === 's' ? 'selected' : ''}>${t('fl_side_s')}</option></select></label>` : ''}
          ${r && r.kind === 'debts' && r.signed ? `<label><span>${t('fl_sign')}</span><select class="chip" data-fk="sign"><option value="-1" ${r.sign < 0 ? 'selected' : ''}>${t('fl_sign_n')}</option><option value="1" ${r.sign > 0 ? 'selected' : ''}>${t('fl_sign_p')}</option></select></label>` : ''}
          <button type="button" class="btn sm ghost-red" data-delf="${esc(f.id)}">${ic('trash')}<span>${t('fl_del')}</span></button>
        </div>`}</div>`;
    }).join('') : `<p class="soft">${t('fl_none')}</p>`;
    openDlg(t('fl_title'), `<datalist id="storeList">${known.map(s => `<option value="${esc(s)}">`).join('')}</datalist>${body}
      ${S.files.some(f => f.r && f.r.kind === 'debts' && f.r.signed) ? `<p class="soft">${t('fl_sign_h')}</p>` : ''}`,
      `<button type="button" class="btn" data-act="pick">${ic('up')}<span>${t('fl_add')}</span></button><button type="button" class="btn red" data-act="close">${t('close')}</button>`);
    if (focusId) { const x = dlg.querySelector(`[data-fid="${CSS.escape(focusId)}"] input`); if (x) x.focus(); }
  }
  function fileOpt(id, k, v) {
    const f = S.files.find(x => x.id === id);
    if (!f) return;
    if (k === 'kind') { f.opt = { kind: v }; }
    else if (k === 'store') f.opt.store = v.trim();
    else if (k === 'side') { f.opt.side = v; }
    else if (k === 'sign') f.opt.sign = +v;
    parseF(f);
    if (k === 'store' || k === 'kind') dedupe(f);
    saveFiles();
    refresh();
    render();
    if (dlg.open) { const y = dlg.scrollTop; openFiles(); dlg.scrollTop = y; }
  }

  function openSettings() {
    openDlg(t('settings'), `
      <div class="fld"><span>${t('set_cur')}</span><div class="seg">${['UZS', 'USD'].map(c => `<button type="button" data-cur="${c}" aria-pressed="${cfg.cur === c}">${t('cur_' + c)}</button>`).join('')}</div><small>${t('set_cur_h')}</small></div>
      <label class="fld"><span>${t('set_rate')}</span><span class="inp"><em>1 USD =</em><input type="number" inputmode="decimal" min="0" step="any" id="sRate" value="${cfg.rate}"><em>${t('cur_UZS')}</em></span><small>${t('set_rate_h')}</small></label>
      ${FRAMED ? '' : `<div class="fld"><span>iBox</span>${ib.token ? `<small>${esc(t('ib_on', { u: ib.user || ib.login || '', h: ib.host || '' }))}${ib.filialName ? ' · ' + esc(ib.filialName) : ''}${ib.at ? ' · ' + t('ib_at', { t: dt(ib.at) }) : ''}</small>
        <div class="acts"><button type="button" class="btn" data-act="ibsync">${ic('refresh')}<span>${t('ib_upd')}</span></button>
        ${(ib.filials || []).length > 1 ? `<button type="button" class="btn" data-act="ibfil">${t('ib_fil')}: ${esc(ib.filialName || '')}</button>` : ''}
        <button type="button" class="btn ghost-red" data-act="ibout">${t('ib_out')}</button></div>
        ${(ib.diag || []).length ? `<details class="ibd"><summary>${t('ib_diag')}</summary><ul>${ib.diag.map(d => `<li class="${d.fail ? 'bad' : ''}"><b>${esc(t('ib_part_' + d.part))}</b> — ${d.fail ? esc(ibMsg(d)) : esc(d.m !== undefined ? t('ib_dg_nm', { n: fmt(d.n, 0), m: fmt(d.m, 0) }) : t(d.part === 'dsum' ? 'ib_dg_ppl' : 'ib_dg_n', { n: fmt(d.n, 0) }))}${d.how ? ' · ' + t('ib_dg_plain') : ''}${d.flip ? ' · ' + t('ib_dg_flip') : ''}${d.keys ? `<br><code>${esc(d.keys)}</code>` : ''}</li>`).join('')}</ul></details>` : ''}`
        : `<small>${t('ib_off')}</small><div class="acts"><button type="button" class="btn red" data-act="ib">${ic('plug')}<span>${t('ib_connect')}</span></button></div>`}</div>`}
      <div class="fld"><span>${t('set_lang')}</span><div class="seg">
        <button type="button" data-lang="kk" aria-pressed="${cfg.lang === 'kk'}">Қарақалпақша</button>
        <button type="button" data-lang="ru" aria-pressed="${cfg.lang === 'ru'}">Русский</button></div></div>
      ${hasData() ? `<div class="fld"><span>${t('set_data')}</span><small>${t('set_n', { n: S.files.length, m: S.manual.length })}</small>
        <button type="button" class="btn ghost-red" data-act="wipe">${t('set_clear')}</button></div>` : ''}
      ${VER ? `<p class="soft ver">${t('ver', { v: VER })}</p>` : ''}`,
      `<button type="button" class="btn red" data-act="close">${t('close')}</button>`);
    $('#sRate').addEventListener('input', e => { cfg.rate = Math.max(0, +e.target.value || 0); SS('rate', cfg.rate); if (hasData()) { refresh(); render(); } });
  }

  function openAddExp() {
    const ks = realStores().filter(k => S.M.stores.get(k));
    const arts = t('e_arts');
    openDlg(t('e_title'), `
      <form id="expForm" class="eform">
        <label class="fld"><span>${t('e_art')}</span><input class="tin" id="eArt" list="artList" required autocomplete="off"></label>
        <datalist id="artList">${arts.map(a => `<option value="${esc(a)}">`).join('')}</datalist>
        <div class="chips wrap">${arts.map(a => `<button type="button" class="chip" data-art="${esc(a)}">${esc(a)}</button>`).join('')}</div>
        <label class="fld"><span>${t('e_amt')}</span><span class="inp"><input type="text" inputmode="decimal" id="eAmt" autocomplete="off" placeholder="0">
          <select id="eCur" class="bare-sel">${['UZS', 'USD'].map(c => `<option value="${c}" ${cfg.cur === c ? 'selected' : ''}>${t('cur_' + c)}</option>`).join('')}</select></span></label>
        <label class="fld"><span>${t('e_store')}</span><select class="chip big" id="eStore"><option value="">${t('e_general')}</option>${ks.map(k => `<option value="${esc(S.M.stores.get(k))}" ${S.store === k ? 'selected' : ''}>${esc(sname(k))}</option>`).join('')}</select></label>
        <label class="fld"><span>${t('e_note')}</span><input class="tin" id="eNote" autocomplete="off"></label>
      </form>`,
      `<button type="button" class="btn" data-act="close">${t('e_cancel')}</button><button type="submit" form="expForm" class="btn red">${t('e_save')}</button>`);
    $('#expForm').addEventListener('submit', e => {
      e.preventDefault();
      const v = P.parseNum($('#eAmt').value);
      const art = $('#eArt').value.trim();
      if (!v || !art) { toast(esc(t(v ? 'e_art' : 'e_bad')), 'err'); (v ? $('#eArt') : $('#eAmt')).focus(); return; }
      S.manual.push({ id: uid(), art, amt: { [$('#eCur').value]: Math.abs(v) }, store: $('#eStore').value, note: $('#eNote').value.trim(), at: Date.now() });
      saveManual();
      refresh();
      dlg.close();
      render();
      toast(esc(t('e_ok')), 'ok');
    });
    $('#eArt').focus();
  }

  function openPaste() {
    openDlg(t('pa_title'), `<p class="soft">${t('pa_hint')}</p><textarea id="pasteBox" rows="6" placeholder="${esc(t('pa_ph'))}"></textarea>`,
      `<button type="button" class="btn" data-act="close">${t('close')}</button>`);
    const box = $('#pasteBox');
    box.addEventListener('paste', e => { e.preventDefault(); e.stopPropagation(); handlePaste(e.clipboardData); });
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
  function failMsg(e, name) {
    console.warn(e);
    const k = 'err_' + (e && e.code ? e.code : 'format');
    toast((name ? `<b>${esc(name)}</b><br>` : '') + esc(L[cfg.lang][k] ? t(k) : t('err_format')), 'err', 7000);
  }
  function parseF(f) {
    try { f.r = f.ib ? IBX.result(f.rows) : RP.analyze(f.rows, f.src, f.opt); f.err = null; } catch (e) { f.r = null; f.err = (e && e.code) || 'format'; console.warn(f.src, e); }
  }
  const scopeKey = f => f.r.kind + '|' + (f.r.rowStores ? '*' : skey(storeOf(f))) + (f.r.kind === 'debts' ? '|' + f.r.side : '');
  function dedupe(f) {
    if (!f.r || f.demo) return false;
    const key = scopeKey(f);
    const before = S.files.length;
    S.files = S.files.filter(x => x === f || !x.r || x.demo || scopeKey(x) !== key || x.at > f.at);
    return S.files.length < before;
  }
  let askQ = [];
  async function accept(list) {
    // list: [{rows, src}]
    const added = [];
    let lastErr = null;
    for (const x of list) {
      const f = { id: uid(), src: x.src, at: Date.now() + added.length, rows: x.rows, opt: {}, demo: !!x.demo };
      parseF(f);
      if (!f.r) { lastErr = [{ code: f.err }, x.src]; continue; }
      added.push(f);
    }
    if (!added.length) { if (lastErr) failMsg(...lastErr); return; }
    if (!added[0].demo) S.files = S.files.filter(f => !f.demo);
    let repl = false;
    for (const f of added) { S.files.push(f); if (dedupe(f)) repl = true; }
    await saveFiles();
    refresh();
    S.tab = added.length === 1 ? ({ sales: 'sum', pnl: 'pnl', exp: 'pnl', debts: 'debts', stock: 'stores' })[added[0].r.kind] : 'sum';
    if (added.length === 1 && added[0].r.kind === 'debts') S.db.side = added[0].r.side;
    if (dlg.open) dlg.close();
    render();
    scrollTo(0, 0);
    if (!added[0].demo) toast(esc(t('ok_import', { n: added.length })) + (repl ? ' · ' + esc(t('ok_repl')) : '') + (lastErr ? `<br>${esc(lastErr[1])}: ${esc(t('err_' + lastErr[0].code))}` : ''), lastErr ? 'err' : 'ok', lastErr ? 7000 : 3800);
    // магазини белгисиз файллар: басқа магазинлер болса — сораймыз
    const named = realStores().filter(k => S.M.stores.get(k));
    // поставщиклерге қарыз әдетте пүткил бизнеске тийисли — оны сорамаймыз
    askQ = added.filter(f => !f.demo && !f.r.rowStores && !storeOf(f) && !(f.r.kind === 'debts' && f.r.side === 's') && !(f.r.kind === 'pnl' && S.M.pnl.some(p => p.f === f && p.isStore.some(Boolean))) && named.length);
    nextAsk();
  }
  function nextAsk() {
    const f = askQ.shift();
    if (!f) return;
    const known = [...new Set(realStores().map(k => S.M.stores.get(k)).filter(Boolean))];
    openDlg(t('ask_title'), `<p class="soft">${t('ask_h', { f: esc(f.src) })}</p>
      <form id="askForm"><label class="fld"><span>${t('fl_store')}</span><input class="tin" id="askIn" list="askList" autocomplete="off" placeholder="${esc(t('fl_store_ph'))}"></label>
      <datalist id="askList">${known.map(s => `<option value="${esc(s)}">`).join('')}</datalist>
      <div class="chips wrap">${known.map(s => `<button type="button" class="chip" data-askv="${esc(s)}">${esc(s)}</button>`).join('')}</div></form>`,
      `<button type="button" class="btn" data-act="askskip">${t('ask_skip')}</button><button type="submit" form="askForm" class="btn red">${t('ask_ok')}</button>`);
    dlg._ask = f;
    $('#askForm').addEventListener('submit', e => { e.preventDefault(); answerAsk($('#askIn').value); });
    $('#askIn').focus();
  }
  function answerAsk(v) {
    const f = dlg._ask;
    dlg._ask = null;
    if (f && v && v.trim()) { f.opt.store = v.trim(); parseF(f); dedupe(f); saveFiles(); refresh(); render(); }
    dlg.close();
    nextAsk();
  }

  async function importFiles(files) {
    files = [...(files || [])];
    if (!files.length) return;
    toast(t('busy'), '', 0);
    const list = [];
    let err = null;
    for (const file of files) {
      try { list.push({ rows: await P.readFile(file.name, new Uint8Array(await file.arrayBuffer())), src: file.name }); }
      catch (e) { err = [e, file.name]; }
    }
    if (list.length) await accept(list);
    if (err) failMsg(...err);
    else if (!list.length) toastEl.className = '';
  }
  async function handlePaste(cd, plain) {
    try {
      const html = cd ? cd.getData('text/html') : '';
      const text = cd ? cd.getData('text/plain') : plain;
      if (!html && !(text || '').trim()) return;
      await accept([{ rows: P.readPaste(html, text), src: t('pasted') + ' ' + dt(Date.now()) }]);
    } catch (e) { failMsg(e); }
  }
  function loadDemo() { accept(window.EsabatDemo.files().map(x => Object.assign(x, { demo: true }))); }

  /* ---------- экспорт ---------- */
  const num = n => (n === undefined || n === null ? '' : String(Math.round(n * 100) / 100).replace('.', ','));
  function exportRows() {
    if (S.tab === 'debts') {
      const cs = [...new Set(S.dview.flatMap(d => curs(d.debt)))];
      const both = rate() ? ['UZS', 'USD'].filter(c => !(cs.length === 1 && cs[0] === c)) : [];
      return [[S.db.side === 's' ? t('d_s') : t('d_c'), t('d_phone'), t('f_store'), t('d_date')].concat(cs.map(c => t('d_total') + ', ' + cname(c)), both.map(c => t('d_total') + ', ≈ ' + cname(c)))]
        .concat(S.dview.map(d => [d.party, d.phone || '', S.M.stores.get(d.sk) || '', d.date || ''].concat(cs.map(c => num(d.debt[c])), both.map(c => num(toCur(d.debt, c))))));
    }
    const cs = [...new Set(S.view.flatMap(it => curs(it.rev).concat(curs(it.profit))))];
    // екинши сумма: барлығы сумда ҳәм долларда (курс бойынша)
    const both = rate() ? ['UZS', 'USD'] : [];
    return [[t('f_name'), t('f_sku'), t('f_cat'), t('f_qty')].concat(...cs.map(c => [t('k_rev'), t('k_cost'), t('k_gross')].map(h => h + ', ' + cname(c))),
      ...both.filter(c => !(cs.length === 1 && cs[0] === c)).map(c => [t('k_rev'), t('k_gross')].map(h => h + ', ≈ ' + cname(c))), [t('k_margin') + ', %'])]
      .concat(S.view.map(it => [it.name, it.sku || '', it.cat || '', num(it.qty)].concat(...cs.map(c => [num(it.rev[c]), num(it.cost[c]), num(it.profit[c])]),
        ...both.filter(c => !(cs.length === 1 && cs[0] === c)).map(c => [num(toCur(it.rev, c)), num(toCur(it.profit, c))]), [it.m === null ? '' : num(it.m)])));
  }
  function openExport() {
    const n = (S.tab === 'debts' ? S.dview : S.view).length;
    openDlg(t('x_title'), `<p class="soft">${t('x_hint', { n: fmt(n, 0) })}</p>`,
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
    const csv = '\uFEFF' + exportRows().map(r => r.map(c => { c = String(c == null ? '' : c); return /[;"\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const d = new Date();
    a.download = `esabat-${S.tab}-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.csv`;
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    dlg.close();
  }

  /* ---------- iBox-тан өзи алыў ---------- */
  const SITE = 'https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/esabat/';
  IBX.setLabel(k => t(k));
  let ib = LS('ibox', null) || {};
  const saveIb = () => SS('ibox', ib);
  const ibOn = () => !FRAMED && !!ib.token;
  const ibO = () => ({ host: ib.host || IBX.DEF_HOST, token: ib.token, filial: ib.filial });
  // усы сайттағы «Склад» бетинде iBox-қа кирилген болса — қайта кириў керек емес
  function adoptSklad() {
    if (FRAMED || ib.token) return false;
    let o = null;
    try { o = JSON.parse(localStorage.getItem('sklad.ibox') || 'null'); } catch (e) { /* бос */ }
    if (!o || typeof o.token !== 'string' || !o.token || o.token === ib.noShared) return false;
    ib = { host: o.host || IBX.DEF_HOST, login: o.login, token: o.token, user: o.user, filials: o.filials, filial: o.filial, filialName: o.filialName,
      cur: o.cur, shared: true, at: 0, noShared: ib.noShared };
    saveIb();
    return true;
  }
  const PERS = ['d', 'd-1', 'mf', 'm-1', 'yf'];
  const perLabel = p => (p && typeof p === 'object' ? (r => `${r.from} – ${r.to}`)(IBX.range(p).label) : t('per_' + p));
  function renderIbar() {
    const el = $('#ibar');
    const show = !FRAMED && (!!ib.token || !!ib.user) && hasData();
    el.hidden = !show;
    if (!show) return;
    const custom = cfg.per && typeof cfg.per === 'object';
    el.innerHTML = `<span class="ibs">${ic('plug')}<span><b>iBox</b><small>${[ib.filialName, ib.token ? (ib.at ? t('ib_at', { t: dt(ib.at) }) : '') : t('ib_e_auth')].filter(Boolean).map(esc).join(' · ')}</small></span></span>
      <label class="ibp">${ic('cal')}<select id="ibPer" class="chip" aria-label="${esc(t('ib_per'))}">${PERS.map(p => `<option value="${p}" ${cfg.per === p ? 'selected' : ''}>${t('per_' + p)}</option>`).join('')}
        ${custom ? `<option value="cx" selected>${esc(perLabel(cfg.per))}</option>` : ''}<option value="c">${t('per_c')}</option></select></label>
      ${ib.token ? `<button type="button" class="btn sm ${syncing ? 'busy' : ''}" data-act="ibsync" ${syncing ? 'disabled' : ''}>${ic('refresh')}<span>${t('ib_upd')}</span></button>`
        : `<button type="button" class="btn red sm" data-act="ib">${t('ib_relogin')}</button>`}`;
  }
  function openPeriod() {
    const r = IBX.range(cfg.per);
    const iso = s => s.split('.').reverse().join('-');
    openDlg(t('per_title'), `<form id="perF" class="eform">
        <label class="fld"><span>${t('per_from')}</span><span class="inp"><input type="date" id="pFrom" value="${iso(r.label.from)}" required></span></label>
        <label class="fld"><span>${t('per_to')}</span><span class="inp"><input type="date" id="pTo" value="${iso(r.label.to)}" required></span></label></form>`,
      `<button type="button" class="btn" data-act="close">${t('close')}</button><button type="submit" form="perF" class="btn red">${t('per_ok')}</button>`);
    $('#perF').addEventListener('submit', e => {
      e.preventDefault();
      const a = $('#pFrom').value, b = $('#pTo').value;
      if (!a || !b) return;
      cfg.per = { from: a, to: b };
      SS('per', cfg.per);
      dlg.close();
      sync(true);
    });
    dlg.addEventListener('close', () => renderIbar(), { once: true });
  }

  function ibMsg(e) {
    const c = e && (e.ib || e.code);
    if (!c) return t('ib_e_shape');
    let m = t('ib_e_' + c, { s: (e && e.status) || '' });
    if (m === 'ib_e_' + c) m = t('ib_e_shape');
    if (e.info && (c === 'http' || c === 'shape')) m += ' ' + e.info;
    return m;
  }
  function openConnect(msg = '') {
    if (FRAMED) return;
    const host = ib.host || IBX.DEF_HOST;
    openDlg(t('ib_connect'), `
      <form id="ibf" class="ibf" autocomplete="on" novalidate>
        <p class="soft">${t('ib_lead')}</p>
        <label class="fld"><span>${t('ib_login')}</span><span class="inp"><input id="ibLogin" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${esc(t('ib_login_ph'))}" value="${esc(ib.login || '')}"></span></label>
        <label class="fld"><span>${t('ib_pass')}</span><span class="inp"><input id="ibPass" name="password" type="password" autocomplete="current-password"></span></label>
        <details ${host !== IBX.DEF_HOST ? 'open' : ''}><summary>${t('ib_host')}: ${esc(host)}</summary>
          <span class="inp"><em>https://</em><input id="ibHost" autocapitalize="none" spellcheck="false" value="${esc(host)}"></span></details>
        <p class="ferr" id="ibErr" ${msg ? '' : 'hidden'}>${esc(msg)}</p>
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
    const login = $('#ibLogin').value.trim(), password = $('#ibPass').value;
    const host = $('#ibHost').value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, '');
    const err = m => { const el = $('#ibErr'); if (el) { el.textContent = m; el.hidden = false; } else toast(esc(m), 'err', 7000); };
    if (!login) return $('#ibLogin').focus();
    if (!password) return $('#ibPass').focus();
    if (!IBX.HOST_RE.test(host)) return err(t('ib_e_host'));
    go.disabled = true;
    go.lastElementChild.textContent = t('ib_wait');
    $('#ibErr').hidden = true;
    try {
      const token = await IBX.login(host, login, password);
      const inf = await IBX.info({ host, token, filial: '' });
      const def = inf.filials.find(f => String(f.id) === String(inf.def)) || inf.filials[0];
      ib = { host, login, token, user: inf.user || login, filials: inf.filials, cur: inf.cur, oldProfit: inf.oldProfit,
        filial: def ? def.id : '', filialName: def ? def.name : '', at: 0 };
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
    const fs = ib.filials || [];
    openDlg(t('ib_fil_t'), `<div class="flist">${fs.map(f => `<button type="button" class="btn ${String(f.id) === String(ib.filial) ? 'red' : ''}" data-ibfil="${esc(f.id)}">${esc(f.name)}</button>`).join('')}</div>`,
      `<button type="button" class="btn" data-act="close">${t('close')}</button>`);
  }
  function setFilial(id) {
    const f = (ib.filials || []).find(x => String(x.id) === String(id));
    if (!f) return;
    if (String(ib.filial) !== String(f.id)) { ib.filial = f.id; ib.filialName = f.name; ib.whs = null; ib.at = 0; saveIb(); }
    dlg.close();
    sync(true);
  }
  function ibLogout() {
    const { token, shared } = ib;
    // «Склад» бетиниң кириўине тиймеймиз — тек бул бет оны умытады
    ib = { host: ib.host, login: ib.login, noShared: shared ? token : ib.noShared };
    saveIb();
    if (token && !shared) IBX.logout({ host: ib.host || IBX.DEF_HOST, token });
    S.files = S.files.filter(f => !f.ib);
    saveFiles();
    refresh();
    dlg.close();
    render();
  }

  // iBox берген түрлер жүкленген файллардың орнын алады (бир нәрсе еки рет есапланбасын)
  function applyIbox(list, o = {}) {
    const now = Date.now();
    const got = new Set(list.map(x => x.kind + (x.kind === 'debts' ? '|' + x.side : '')));
    // o.only: тек келген түрлерди алмастырыў (күнлер); o.per: дәўир өзгермесе бурынғы «күнлер» қалады
    const keepDay = f => f.ib && f.r && f.r.kind === 'day' && o.per && JSON.stringify(f.r.period) === JSON.stringify(o.per);
    const drop = f => (f.ib && (o.only ? f.r && got.has(f.r.kind) : !keepDay(f))) || (!o.only && (f.demo || (f.r && (got.has(f.r.kind + (f.r.kind === 'debts' ? '|' + f.r.side : '')) || (f.r.kind === 'pnl' && (got.has('sales') || got.has('exp')))))));
    S.files = S.files.filter(f => !drop(f));
    list.forEach((x, i) => {
      const f = { id: uid(), src: 'iBox · ' + t('kind_' + x.kind) + (x.kind === 'debts' ? ' · ' + t(x.side === 's' ? 'fl_side_s' : 'fl_side_c') : '') + (x.store ? ' · ' + x.store : ''),
        at: now + i, rows: x, opt: {}, ib: true };
      parseF(f);
      if (f.r) S.files.push(f);
    });
    saveFiles();
    refresh();
  }
  let syncing = null, lastWarn = '';
  function sync(manual) {
    if (!ibOn()) return Promise.resolve();
    if (syncing) return syncing;
    if (manual) toast(esc(t('ib_busy')), '', 0);
    syncing = (async () => {
      try {
        if (manual || !ib.cur || ib.oldProfit === undefined) {
          try {
            const inf = await IBX.info(ibO());
            if (inf.cur) ib.cur = inf.cur;
            if (inf.user) ib.user = inf.user;
            if (inf.filials.length) ib.filials = inf.filials;
            ib.oldProfit = inf.oldProfit;
            if (!ib.filialName && ib.filials) { const f = ib.filials.find(x => String(x.id) === String(ib.filial)); if (f) ib.filialName = f.name; }
          } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox user/info', e); }
        }
        if (manual || !ib.whs || Date.now() - (ib.whsAt || 0) > 6 * 3600e3) {
          try { ib.whs = await IBX.warehouses(ibO()); ib.whsAt = Date.now(); } catch (e) { if (e.ib === 'auth') throw e; console.warn('iBox складлар', e); }
        }
        const per = IBX.range(cfg.per);
        const { files, warn, diag } = await IBX.fetchAll(ibO(), per, { cur: ib.cur || cfg.cur, whs: ib.whs || [], oldProfit: ib.oldProfit });
        if (!files.length) throw warn.length ? Object.assign(new Error('iBox'), { ib: warn[0].code, info: warn[0].info }) : Object.assign(new Error('iBox'), { ib: 'empty' });
        applyIbox(files, { per: per.label });
        ib.diag = diag || [];
        ib.at = Date.now(); ib.err = '';
        saveIb();
        const wt = warn.length ? t('ib_warn', { p: [...new Set(warn.map(w => t('ib_part_' + w.part)))].join(', ') }) + ' — ' + ibMsg(warn[0]) : '';
        if (manual) toast(esc(t('ib_ok')) + (wt ? '<br>' + esc(wt) : ''), wt ? 'err' : 'ok', wt ? 8000 : 3000);
        else if (wt && wt !== lastWarn) toast(esc(wt), 'err', 6000);
        lastWarn = wt;
        // 2-басқыш: күнлер бойынша (бурынғы күнлер есте сақланады — ҳәр сапары тек кеше ҳәм бүгин сораладı)
        if (files.some(f => f.kind === 'sales')) await syncDays(per);
      } catch (e) {
        console.warn('iBox', e, e && e.info);
        if (e && e.ib === 'auth') {
          if (ib.shared) ib.noShared = ib.token;
          ib.token = '';
          saveIb();
          toast(`${esc(t('ib_e_auth'))} <button type="button" class="tl" data-act="ib">${t('ib_relogin')}</button>`, 'err act', 0);
        } else if (manual || !(e && (e.ib === 'net' || e.ib === 'timeout') && !navigator.onLine)) {
          ib.err = ibMsg(e); saveIb();
          toast(esc(ib.err), 'err', manual ? 8000 : 5000);
        }
      } finally {
        syncing = null;
        render();
      }
    })();
    render();
    return syncing;
  }
  async function syncDays(per) {
    dayBusy = true;
    S.dayErr = '';
    render();
    try {
      const fk = (ib.host || '') + '|' + (ib.filial ?? '');
      const all = LS('dayc', {});
      const cache = all[fk] || {};
      const x = await IBX.fetchDaily(ibO(), per, { cur: ib.cur || cfg.cur, oldProfit: ib.oldProfit, cache });
      SS('dayc', { [fk]: cache });
      dayBusy = false;
      ib.diag = (ib.diag || []).filter(d => d.part !== 'day').concat({ part: 'day', n: x.days.length }); saveIb();
      applyIbox([x], { only: true });
    } catch (e) {
      if (e && e.ib === 'auth') throw e;
      console.warn('iBox күнлер', e, e && e.info);
      S.dayErr = ibMsg(e);
      ib.diag = (ib.diag || []).filter(d => d.part !== 'day').concat({ part: 'day', fail: true, code: e && e.ib, status: e && e.status, info: e && e.info }); saveIb();
      if (!S.files.some(f => f.ib && f.r && f.r.kind === 'day' && JSON.stringify(f.r.period) === JSON.stringify(per.label))) {
        S.files = S.files.filter(f => !(f.ib && f.r && f.r.kind === 'day')); saveFiles(); refresh();
        toast(esc(t('day_err', { e: S.dayErr })), 'err', 6000);
      }
    } finally { dayBusy = false; }
  }
  // ашқанда ҳәм ашық турғанда өзи жаңалаў
  const stale = ms => ibOn() && !syncing && Date.now() - (ib.at || 0) > ms;
  setInterval(() => { if (document.visibilityState === 'visible' && stale(15 * 60e3)) sync(false); }, 60e3);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && stale(10 * 60e3)) sync(false); });

  /* ---------- сатыўшылар ҳәм клиентлер ---------- */
  const gnote = per => `<p class="gnote">${per ? t('g_note', { p: esc(perText(per)) }) : t('g_note0')}</p>`;
  function renderParty(kind) {
    const el = $('#v-' + kind);
    const st = S.pt[kind];
    const all = S.M[kind].map(p => {
      const rb = toBase(p.rev), pb = toBase(p.profit);
      return Object.assign({}, p, { rb, pb, m: rb ? pb / rb * 100 : null, label: p.name || t(kind + '_none'), _s: P.fold([p.name, p.cat].filter(Boolean).join(' ')) });
    });
    const tot = { rev: {}, cost: {}, profit: {} };
    for (const p of all) { addM(tot.rev, p.rev); addM(tot.cost, p.cost); addM(tot.profit, p.profit); }
    const totRb = toBase(tot.rev);
    const debts = new Map();
    if (kind === 'cli') for (const d of S.M.debts) if (d.side !== 's' && !isZero(d.debt)) { const k = P.fold(d.party); debts.set(k, addM(debts.get(k) || {}, d.debt)); }
    const toks = P.fold(st.q).split(' ').filter(Boolean);
    const sorts = { rev: (a, b) => b.rb - a.rb, profit: (a, b) => b.pb - a.pb, m: (a, b) => (b.m ?? -1e9) - (a.m ?? -1e9), name: (a, b) => coll.compare(a.label, b.label) };
    const list = all.filter(p => toks.every(tk => p._s.includes(tk))).sort(sorts[st.sort] || sorts.rev);
    const best = all.slice().sort(sorts.rev)[0];
    const lossN = all.filter(p => p.pb < -0.005).length;
    const tiles = [
      kpi(t(kind + '_n'), fmt(all.length, 0), ''),
      mkpi(t('k_rev'), tot.rev, ''),
      mkpi(t('k_gross'), tot.profit, t('p_mg', { p: fpct(pct(tot.profit, tot.rev)) }), sgn(tot.profit) < 0 ? 'k-out' : ''),
    ];
    if (best) tiles.push(kpi(t(kind === 'emp' ? 'p_best' : 'p_bestc'), esc(best.label), [shortM(best.rev), totRb ? t('p_share', { p: fpct(best.rb / totRb * 100) }) : ''].filter(Boolean).join(' · '), 'k-name'));
    if (kind === 'cli' && lossN) tiles.push(kpi(t('p_lossn'), fmt(lossN, 0), t('p_lossn_s'), 'k-out'));
    const shown = list.slice(0, st.n);
    const row = (p, i) => {
      const share = totRb ? Math.max(0, p.rb) / totRb * 100 : 0;
      const debt = kind === 'cli' ? debts.get(P.fold(p.name)) : null;
      const sub = [p.cat, debt ? `<span class="dbt">${t('p_debt', { v: shortM(debt) })}</span>` : ''].filter(Boolean);
      return `<div class="pr"><span class="pk">${i + 1}</span>
        <span class="pn"><b>${esc(p.label)}</b>${sub.length ? `<small>${sub.map(x => (x.startsWith('<') ? x : esc(x))).join(' · ')}</small>` : ''}
          <span class="pbar" title="${esc(t('p_share', { p: fpct(share) }))}"><i style="width:${share.toFixed(1)}%"></i></span></span>
        <span class="pv"><b>${shortM(p.rev)}</b>${altHtml(p.rev, true)}<small>${t('p_share', { p: fpct(share) })}</small></span>
        <span class="pv ${p.pb < -0.005 ? 'neg' : 'pos'}"><b>${shortM(p.profit)}</b>${altHtml(p.profit, true)}<small>${t('p_mg', { p: fpct(p.m) })}</small></span></div>`;
    };
    const per = S.M[kind].period;
    el.innerHTML = `<h2 class="h2">${t(kind + '_h')}</h2>${gnote(per)}
      <div class="kpis">${tiles.join('')}</div>
      <div class="pbarw">
        ${kind === 'cli' || all.length > 15 ? `<label class="srch">${ic('search')}<input id="pq" data-pk="${kind}" type="search" placeholder="${esc(t('p_search'))}" autocomplete="off" spellcheck="false" value="${esc(st.q)}"></label>` : ''}
        <div class="seg" role="group">${['rev', 'profit', 'm', 'name'].map(k => `<button type="button" data-ps="${k}" data-pk="${kind}" aria-pressed="${st.sort === k}">${t('p_s_' + k)}</button>`).join('')}</div>
      </div>
      <div class="plist"><div class="pr ph"><span class="pk">#</span><span class="pn">${t('p_col_name')}</span><span class="pv">${t('k_rev')}</span><span class="pv">${t('k_gross')}</span></div>
        ${shown.length ? shown.map(row).join('') : `<p class="soft pad">${t('p_none')}</p>`}</div>
      ${list.length > shown.length ? `<button type="button" class="btn more" data-pmore="${kind}">${t('p_more', { n: fmt(Math.min(40, list.length - shown.length), 0) })}</button>` : ''}`;
  }

  /* ---------- күнлер бойынша ---------- */
  const MONS = () => L[cfg.lang].mon || L.kk.mon;
  const dayLabel = (d, unit, long) => {
    const [y, m, dd] = d.from.split('-').map(Number);
    if (unit === 'm') return long ? `${MONS()[m - 1]} ${y}` : MONS()[m - 1];
    return long ? `${pad(dd)}.${pad(m)}.${y}` : String(dd);
  };
  function niceStep(v) {
    const raw = v / 4, p = Math.pow(10, Math.floor(Math.log10(raw || 1))), f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  const tick = v => (v === 0 ? '0' : short(v, ''));
  function dayChart(D, mini) {
    const rows = D.days.map(d => {
      const rev = toBase(d.rev), profit = toBase(d.profit), cost = toBase(d.cost);
      return { d, rev, profit, cost, up: Math.max(0, profit), base: Math.max(0, rev - Math.max(0, profit)), loss: Math.max(0, -profit) };
    });
    const ymax0 = Math.max(0, ...rows.map(r => r.base + r.up));
    const ymin0 = Math.max(0, ...rows.map(r => r.loss));
    const step = niceStep(Math.max(ymax0, ymin0, 1));
    const ymax = Math.max(step, Math.ceil(ymax0 / step) * step);
    const ymin = ymin0 ? Math.ceil(ymin0 / step) * step : 0;
    const span = ymax + ymin;
    const zero = ymin / span * 100; // нол сызығы төменнен %
    const pc = v => (v / span * 100).toFixed(2);
    const ticks = [];
    for (let v = -ymin; v <= ymax + 1e-9; v += step) ticks.push(v);
    const n = rows.length;
    const every = mini ? Math.max(1, Math.ceil(n / 6)) : Math.max(1, Math.ceil(n / (innerWidth < 600 ? 7 : 12)));
    const cols = rows.map((r, i) => {
      const lbl = i % every === 0 || i === n - 1 ? dayLabel(r.d, D.unit) : '';
      return `<button type="button" class="dc" data-dci="${i}" aria-label="${esc(dayLabel(r.d, D.unit, true))}: ${esc(shortM(r.d.rev))}">
        ${r.base + r.up > 0 ? `<span class="dpos" style="bottom:${zero.toFixed(2)}%;height:${pc(r.base + r.up)}%">${r.up > 0 ? `<i class="s-prof" style="flex:${r.up}"></i>` : ''}${r.base > 0 ? `<i class="s-cost" style="flex:${r.base}"></i>` : ''}</span>` : ''}
        ${r.loss > 0 ? `<span class="dneg" style="top:${(100 - zero).toFixed(2)}%;height:${pc(r.loss)}%"></span>` : ''}
        ${mini ? '' : `<span class="dx">${lbl}</span>`}</button>`;
    }).join('');
    const grid = mini ? `<span class="dz" style="bottom:${zero.toFixed(2)}%"></span>` : ticks.map(v => `<span class="dg ${v === 0 ? 'z' : ''}" style="bottom:${((v + ymin) / span * 100).toFixed(2)}%"><em>${tick(v)}</em></span>`).join('');
    const anyLoss = rows.some(r => r.loss > 0);
    const legend = mini ? '' : `<div class="dleg"><span><i class="s-cost"></i>${t('k_cost')}</span><span><i class="s-prof"></i>${t('k_gross')}</span>${anyLoss ? `<span><i class="s-loss"></i>${t('k_loss')}</span>` : ''}<small>${t('day_sub', { c: cname(cfg.cur) })}</small></div>`;
    return `${legend}<div class="dch ${mini ? 'dmn' : ''}" data-dmini="${mini ? 1 : 0}"><div class="dplot">${grid}<div class="dcols">${cols}</div></div><div class="dtip" hidden></div></div>`;
  }
  function dayTip(el) {
    const ch = el.closest('.dch'), tip = ch && ch.querySelector('.dtip');
    if (!tip || !S.M.day) return;
    const d = S.M.day.days[+el.dataset.dci];
    if (!d) return;
    const m = pct(d.profit, d.rev);
    tip.innerHTML = `<b>${esc(dayLabel(d, S.M.day.unit, true))}</b>
      <span><i class="sw s-rev"></i>${t('k_rev')}<em>${shortM(d.rev)}</em></span>
      <span><i class="sw s-cost"></i>${t('k_cost')}<em>${shortM(d.cost)}</em></span>
      <span><i class="sw ${sgn(d.profit) < 0 ? 's-loss' : 's-prof'}"></i>${t(sgn(d.profit) < 0 ? 'k_loss' : 'k_gross')}<em>${shortM(d.profit)}${m !== null ? ` · ${fpct(m)}` : ''}</em></span>`;
    tip.hidden = false;
    const cr = ch.getBoundingClientRect(), er = el.getBoundingClientRect();
    const w = tip.offsetWidth;
    const x = Math.min(Math.max(er.left + er.width / 2 - cr.left - w / 2, 0), cr.width - w);
    tip.style.left = x + 'px';
    for (const b of ch.querySelectorAll('.dc.on')) b.classList.remove('on');
    el.classList.add('on');
  }
  function dayTipOff(ch) { const tip = ch.querySelector('.dtip'); if (tip) tip.hidden = true; for (const b of ch.querySelectorAll('.dc.on')) b.classList.remove('on'); }
  function renderDay() {
    const el = $('#v-day');
    const D = S.M.day;
    if (!D) { el.innerHTML = `<div class="info big"><div class="hico spin">${ic('refresh')}</div><p>${t('day_busy')}</p></div>`; return; }
    const um = D.unit === 'm';
    const rows = D.days.map(d => ({ d, rb: toBase(d.rev), pb: toBase(d.profit) }));
    const tot = { rev: {}, cost: {}, profit: {} };
    for (const d of D.days) { addM(tot.rev, d.rev); addM(tot.cost, d.cost); addM(tot.profit, d.profit); }
    const sold = rows.filter(r => Math.abs(r.rb) > 0.005);
    const best = sold.slice().sort((a, b) => b.rb - a.rb)[0];
    const lossD = rows.filter(r => r.pb < -0.005).length;
    const avg = rows.length ? mulM(tot.rev, 1 / rows.length) : {};
    const tiles = [
      mkpi(t('k_rev'), tot.rev, t('p_mg', { p: fpct(pct(tot.profit, tot.rev)) })),
      best ? kpi(t(um ? 'day_bestm' : 'day_best'), shortM(best.d.rev), esc(dayLabel(best.d, D.unit, true)) + ' · ' + t('k_gross').toLowerCase() + ' ' + shortM(best.d.profit)) : '',
      mkpi(t(um ? 'day_avgm' : 'day_avg'), avg, ''),
      kpi(t(um ? 'day_soldm' : 'day_sold'), `${fmt(sold.length, 0)} / ${fmt(rows.length, 0)}`, lossD ? `<span class="neg">${t('day_lossd')}: ${fmt(lossD, 0)}</span>` : ''),
    ].filter(Boolean);
    const today = new Date(); const tk = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
    const tr = rows.slice().reverse().map(r => {
      const m = pct(r.d.profit, r.d.rev);
      const z = Math.abs(r.rb) < 0.005;
      return `<tr class="${z ? 'z' : ''} ${best && r === best ? 'best' : ''}"><th scope="row">${esc(dayLabel(r.d, D.unit, true))}${!um && r.d.from === tk ? ` <small>${t('day_today')}</small>` : ''}${r.d.miss ? ' <small class="warn">?</small>' : ''}</th>
        <td>${z ? '—' : moneyHtml(r.d.rev, true)}</td><td class="c-cost">${z ? '—' : moneyHtml(r.d.cost, true)}</td>
        <td class="${r.pb < -0.005 ? 'neg' : ''}">${z ? '—' : moneyHtml(r.d.profit, true)}</td><td class="pc">${z ? '' : fpct(m)}</td></tr>`;
    }).join('');
    el.innerHTML = `<h2 class="h2">${t(um ? 'day_hm' : 'day_h')}</h2>${gnote(D.period)}
      <div class="kpis">${tiles.join('')}</div>
      ${sold.length ? `<div class="dcard">${dayChart(D, false)}</div>` : `<div class="info">${t('day_none')}</div>`}
      ${D.miss ? `<p class="soft tip">${t('day_miss')}</p>` : ''}
      ${dayBusy ? `<p class="soft tip">${t('day_busy')}</p>` : ''}
      ${sold.length ? `<h3 class="h3">${t('day_tbl')}</h3><div class="scroll tbl"><table class="stmt dt"><thead><tr><th>${t(um ? 'day_colm' : 'day_col')}</th><th>${t('k_rev')}</th><th class="c-cost">${t('k_cost')}</th><th>${t('k_gross')}</th><th>${t('k_margin')}</th></tr></thead><tbody>${tr}</tbody>
        <tfoot><tr><th scope="row">${t('cash_tot')}</th><td>${moneyHtml(tot.rev, true)}</td><td class="c-cost">${moneyHtml(tot.cost, true)}</td><td class="${sgn(tot.profit) < 0 ? 'neg' : ''}">${moneyHtml(tot.profit, true)}</td><td class="pc">${fpct(pct(tot.profit, tot.rev))}</td></tr></tfoot></table></div>` : ''}`;
  }

  /* ---------- касса ---------- */
  function renderCash() {
    const el = $('#v-cash');
    const C = S.M.cash;
    if (!C) { el.innerHTML = ''; return; }
    const boxes = C.boxes.map(b => ({ name: b.name || t('cash_none'), bal: nm(b.bal || {}), inc: nm(b.inc), out: nm(b.out), n: b.n }));
    const tot = { bal: {}, inc: {}, out: {} };
    for (const b of boxes) { addM(tot.bal, b.bal); addM(tot.inc, b.inc); addM(tot.out, b.out); }
    boxes.sort((a, b) => toBase(b.bal) - toBase(a.bal) || toBase(b.inc) - toBase(a.inc) || coll.compare(a.name, b.name));
    const mline = m => (isZero(m) ? '<span class="v">0</span>' : curs(m).map(c => `<span class="v">${money1(m[c], c, true)}</span>`).join(''));
    const hero = C.hasBal ? `<div class="cash-h"><span class="kl">${t('cash_now')}</span>
        <div class="cbig">${curs(tot.bal).map(c => `<b>${short(tot.bal[c], c)}</b>`).join('<span class="plus">+</span>') || '<b>0</b>'}</div>
        ${altHtml(tot.bal, true)}<small class="soft">${C.at ? t('cash_at', { t: dt(C.at) }) : ''}</small></div>` : '';
    const cards = C.hasBal ? `<div class="cgrid">${boxes.filter(b => !isZero(b.bal) || !isZero(b.inc) || !isZero(b.out)).map(b => `<div class="cbox">
        <span class="cn">${ic('wallet')}<b>${esc(b.name)}</b></span>
        <span class="cv ${sgn(b.bal) < 0 ? 'neg' : ''}">${mline(b.bal)}</span>
        ${C.hasMov && (!isZero(b.inc) || !isZero(b.out)) ? `<small class="cio"><span class="pos">+${shortM(b.inc)}</span> <span class="neg">−${shortM(b.out)}</span></small>` : ''}</div>`).join('')}</div>` : '';
    let mov = '';
    if (C.hasMov) {
      const diff = m => subM(m.inc, m.out);
      const tr = boxes.filter(b => !isZero(b.inc) || !isZero(b.out)).map(b => `<tr><th scope="row">${esc(b.name)}<small>${t('cash_ops', { n: fmt(b.n, 0) })}</small></th>
        <td class="pos">${moneyHtml(b.inc, true)}</td><td>${moneyHtml(b.out, true)}</td><td class="${sgn(diff(b)) < 0 ? 'neg' : ''}">${moneyHtml(diff(b), true)}</td></tr>`).join('');
      const dirs = C.dirs.map(d => ({ name: d.name || t('cash_dir0'), inc: nm(d.inc), out: nm(d.out), n: d.n }));
      const top = (k) => dirs.filter(d => !isZero(d[k])).sort((a, b) => toBase(b[k]) - toBase(a[k])).slice(0, 8);
      const dl = (k, title) => { const ls = top(k); const mx = Math.max(...ls.map(d => toBase(d[k])), 1); return ls.length ? `<div class="mini"><h3>${title}</h3>${ls.map(d => `<div class="mr st"><span class="mn1"><b>${esc(d.name)}</b><span class="pbar ${k}"><i style="width:${(toBase(d[k]) / mx * 100).toFixed(1)}%"></i></span></span><span class="mv">${shortM(d[k])}${altHtml(d[k], true)}</span></div>`).join('')}</div>` : ''; };
      mov = `<h3 class="h3">${t('cash_mov')}</h3>${gnote(C.period)}
        ${tr ? `<div class="scroll tbl"><table class="stmt dt ct"><thead><tr><th>${t('cash_box')}</th><th>${t('cash_inc')}</th><th>${t('cash_out')}</th><th>${t('cash_diff')}</th></tr></thead><tbody>${tr}</tbody>
          <tfoot><tr><th scope="row">${t('cash_tot')}</th><td class="pos">${moneyHtml(tot.inc, true)}</td><td>${moneyHtml(tot.out, true)}</td><td class="${sgn(subM(tot.inc, tot.out)) < 0 ? 'neg' : ''}">${moneyHtml(subM(tot.inc, tot.out), true)}</td></tr></tfoot></table></div>` : `<p class="soft">${t('day_none')}</p>`}
        <div class="two">${dl('inc', t('cash_src'))}${dl('out', t('cash_dst'))}</div>
        ${C.partial ? `<p class="soft tip">${t('cash_partial', { n: fmt(C.n, 0) })}</p>` : ''}`;
    }
    el.innerHTML = `<h2 class="h2">${t('tab_cash')}</h2>${hero}${cards}
      ${!C.hasBal ? `<p class="soft tip">${t('cash_nobal')}</p>` : ''}${!C.hasMov ? `<p class="soft tip">${t('cash_nomov')}</p>` : ''}${mov}`;
  }

  /* ---------- ўақыялар ---------- */
  const fileIn = $('#file');
  fileIn.addEventListener('change', () => { const fs = [...fileIn.files]; fileIn.value = ''; importFiles(fs); });
  $('#btnLoad').addEventListener('click', () => fileIn.click());
  $('#btnFiles').addEventListener('click', () => openFiles());
  $('#btnSet').addEventListener('click', openSettings);

  /* ---------- сайттағы нусқа: телефонға орнатыў ҳәм интернетсиз ашылыў ---------- */
  let installEvt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('#btnInst').hidden = false; });
  addEventListener('appinstalled', () => { installEvt = null; $('#btnInst').hidden = true; });
  $('#btnInst').addEventListener('click', () => {
    if (!installEvt) return;
    installEvt.prompt();
    installEvt.userChoice.finally(() => { installEvt = null; $('#btnInst').hidden = true; });
  });
  if (!FRAMED && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  let qT;
  document.addEventListener('input', e => {
    if (e.target.id === 'q') {
      S.it.q = e.target.value;
      clearTimeout(qT);
      qT = setTimeout(() => { if (S.tab === 'items') { updateBar(); S.view = filtered().sort(SORTS[S.it.sort]); renderKpis(S.view); renderList(); } }, 120);
    } else if (e.target.id === 'pq') {
      const k = e.target.dataset.pk;
      S.pt[k].q = e.target.value; S.pt[k].n = 40;
      clearTimeout(qT);
      qT = setTimeout(() => { const pos = e.target.selectionStart; renderParty(k); const n = $('#pq'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* */ } } }, 150);
    } else if (e.target.id === 'dq') {
      S.db.q = e.target.value;
      clearTimeout(qT);
      qT = setTimeout(() => { const pos = e.target.selectionStart; renderDebts(); const n = $('#dq'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* */ } } }, 150);
    }
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.matches('#bar select[data-f]')) { S.it.f[el.dataset.f] = el.value; renderItems(); }
    else if (el.id === 'sort') { S.it.sort = el.value; renderItems(); }
    else if (el.id === 'dsort') { S.db.sort = el.value; renderDebts(); }
    else if (el.id === 'ibPer') { if (el.value === 'c') openPeriod(); else { cfg.per = el.value; SS('per', cfg.per); sync(true); } }
    else if (el.dataset.fk) { const fi = el.closest('[data-fid]'); if (fi) fileOpt(fi.dataset.fid, el.dataset.fk, el.value); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && $('#q') && S.tab === 'items' && !dlg.open) { e.preventDefault(); $('#q').focus(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.row[role=button]')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Enter' && e.target.matches('input[data-fk=store]')) { e.preventDefault(); e.target.blur(); }
  });

  function go(spec) {
    const [tab, x] = spec.split(':');
    S.tab = tab;
    if (tab === 'items') { S.it.st = x || 'all'; S.it.sort = x === 'loss' ? 'loss' : 'profit'; }
    if (tab === 'debts' && x) S.db.side = x;
    render();
    scrollTo(0, 0);
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('button, .row, [data-act]');
    if (!el) return;
    const d = el.dataset;
    if (d.tab) { S.tab = d.tab; render(); scrollTo(0, 0); return; }
    if (d.sk !== undefined && el.closest('#scope')) { S.store = d.sk === '*' ? null : d.sk; S.items = itemsOf(S.store); S.barFor = ''; render(); return; }
    if (d.go) {
      if (d.go === 'items:loss' && S.tab === 'items') { S.it.st = S.it.st === 'loss' ? 'all' : 'loss'; renderItems(); return; }
      go(d.go); return;
    }
    if (d.open !== undefined) { S.store = d.open === '*' ? null : d.open; S.items = itemsOf(S.store); S.barFor = ''; S.tab = 'sum'; render(); scrollTo(0, 0); return; }
    if (d.cmp) { S.cmp = d.cmp; renderStores(); return; }
    if (d.ps) { S.pt[d.pk].sort = d.ps; S.pt[d.pk].n = 40; renderParty(d.pk); return; }
    if (d.pmore) { S.pt[d.pmore].n += 40; renderParty(d.pmore); return; }
    if (d.dci !== undefined) { if (el.closest('.dch.dmn')) go('day'); else dayTip(el); return; }
    if (d.ist) { S.it.st = d.ist; renderItems(); return; }
    if (d.sort) { S.it.sort = d.sort; if ($('#sort')) $('#sort').value = S.it.sort; renderItems(); return; }
    if (d.side) { S.db.side = d.side; renderDebts(); return; }
    if (d.ik !== undefined) { const it = S.items.find(x => x.key === d.ik); if (it) openItem(it); return; }
    if (d.dk !== undefined) { const x = S.sumDebts && S.sumDebts[+d.dk]; if (x) openDebt(x); return; }
    if (d.i !== undefined && el.classList.contains('row')) { openItem(S.view[+d.i]); return; }
    if (d.di !== undefined) { openDebt(S.dview[+d.di]); return; }
    if (d.lang) { cfg.lang = d.lang; SS('lang', cfg.lang); refresh(); render(); openSettings(); return; }
    if (d.cur) { cfg.cur = d.cur; SS('cur', cfg.cur); if (hasData()) { refresh(); render(); } openSettings(); return; }
    if (d.art) { $('#eArt').value = d.art; $('#eAmt').focus(); return; }
    if (d.ibfil !== undefined) { setFilial(d.ibfil); return; }
    if (d.askv) { answerAsk(d.askv); return; }
    if (d.delf) { S.files = S.files.filter(f => f.id !== d.delf); saveFiles(); refresh(); render(); if (S.files.length) openFiles(); else dlg.close(); return; }
    if (d.delexp) { S.manual = S.manual.filter(m => m.id !== d.delexp); saveManual(); refresh(); render(); return; }
    if (el.id === 'qx') { S.it.q = ''; $('#q').value = ''; $('#q').focus(); renderItems(); return; }
    switch (d.act) {
      case 'pick': if (dlg.open) dlg.close(); fileIn.click(); break;
      case 'paste': openPaste(); break;
      case 'demo': loadDemo(); break;
      case 'ib': openConnect(); break;
      case 'ibsync': if (dlg.open) dlg.close(); sync(true); break;
      case 'ibfil': pickFilial(); break;
      case 'ibout': ibLogout(); break;
      case 'undemo': S.files = S.files.filter(f => !f.demo); saveFiles(); refresh(); S.tab = 'sum'; render(); break;
      case 'files': openFiles(); break;
      case 'close': dlg.close(); break;
      case 'askskip': answerAsk(''); break;
      case 'addexp': openAddExp(); break;
      case 'csv': openExport(); break;
      case 'tsv': copyTsv(); break;
      case 'csvfile': downloadCsv(); break;
      case 'reset': S.it.q = ''; S.it.st = 'all'; for (const f of IFACETS) S.it.f[f] = ''; S.barFor = ''; render(); break;
      case 'copy': {
        const box = $('#dmsg');
        const txt = box ? box.value : dlg._copy || '';
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast(esc(t('copied')), 'ok', 1500), () => toast(esc(t('x_fail')), 'err'));
        break;
      }
      case 'wipe':
        el.outerHTML = `<div class="wipe"><p>${t('set_clear_q')}</p><button type="button" class="btn ghost-red" data-act="wipe2">${t('set_clear_ok')}</button>
          <button type="button" class="btn" data-act="wipe0">${t('set_clear_no')}</button></div>`;
        break;
      case 'wipe0': openSettings(); break;
      case 'wipe2':
        Promise.all([DB.del('files'), DB.del('manual')]).catch(() => {});
        S.files = []; S.manual = []; S.store = null; S.tab = 'sum';
        refresh(); dlg.close(); render();
        break;
    }
  });
  dlg.addEventListener('close', () => { if (dlg._ask) { dlg._ask = null; nextAsk(); } });

  // iBox-тан көширилген кестени бетке тиккелей қойыў
  document.addEventListener('paste', e => {
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName) || e.target.isContentEditable) return;
    const cd = e.clipboardData;
    if (!cd) return;
    if (cd.files && cd.files.length) { e.preventDefault(); importFiles(cd.files); return; }
    const html = cd.getData('text/html'), text = cd.getData('text/plain');
    if (/<t[dh][\s>]/i.test(html) || (text.match(/\t/g) || []).length > 3) { e.preventDefault(); handlePaste(cd); }
  });

  // файлларды таслаў
  const drop = $('#drop');
  let dragN = 0;
  const hasFiles = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  addEventListener('dragenter', e => { if (!hasFiles(e)) return; dragN++; drop.firstElementChild.innerHTML = ic('up') + `<span>${t('drop')}</span>`; drop.hidden = false; });
  addEventListener('dragleave', e => { if (hasFiles(e) && --dragN <= 0) { dragN = 0; drop.hidden = true; } });
  addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
  addEventListener('drop', e => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragN = 0; drop.hidden = true;
    importFiles(e.dataTransfer.files);
  });

  // жабысқақ панельдиң бийиклиги
  if ('ResizeObserver' in window) {
    const barRO = new ResizeObserver(() => document.documentElement.style.setProperty('--barh', $('#bar').offsetHeight + 'px'));
    barRO.observe($('#bar'));
  }

  addEventListener('claude:export', e => {
    if (!hasData() || !e.detail || !e.detail.setRows) return;
    if (S.tab === 'debts') {
      e.detail.setRows('#dlist', S.dview.map(d => ({ [S.db.side === 's' ? t('d_s') : t('d_c')]: d.party, [t('d_phone')]: d.phone || '', [t('f_store')]: S.M.stores.get(d.sk) || '', [t('d_date')]: d.date || '', [t('d_total')]: [moneyText(d.debt), alt(d.debt)].filter(Boolean).join(' ') })));
    } else if ((S.tab === 'emp' || S.tab === 'cli') && S.M[S.tab].length) {
      e.detail.setRows('.plist', S.M[S.tab].map(p => ({ [t('p_col_name')]: p.name || t(S.tab + '_none'), [t('k_rev')]: [moneyText(p.rev), alt(p.rev)].filter(Boolean).join(' '), [t('k_cost')]: moneyText(p.cost), [t('k_gross')]: [moneyText(p.profit), alt(p.profit)].filter(Boolean).join(' '), [t('k_margin')]: fpct(pct(p.profit, p.rev)) })));
    } else if (S.tab === 'day' && S.M.day) {
      e.detail.setRows('.dt', S.M.day.days.map(d => ({ [t('day_col')]: dayLabel(d, S.M.day.unit, true), [t('k_rev')]: moneyText(d.rev), [t('k_cost')]: moneyText(d.cost), [t('k_gross')]: moneyText(d.profit), [t('k_margin')]: fpct(pct(d.profit, d.rev)) })));
    } else if (S.tab === 'items') {
      e.detail.setRows('#list', S.view.map(it => ({ [t('f_name')]: it.name, [t('f_sku')]: it.sku || '', [t('f_cat')]: it.cat || '', [t('f_qty')]: `${fmt(it.qty, 3)} ${it.unit || ''}`.trim(),
        [t('k_rev')]: [moneyText(it.rev), alt(it.rev)].filter(Boolean).join(' '), [t('k_cost')]: it.hasCost ? [moneyText(it.cost), alt(it.cost)].filter(Boolean).join(' ') : '',
        [t('k_gross')]: [moneyText(it.profit), alt(it.profit)].filter(Boolean).join(' '), [t('k_margin')]: fpct(it.m) })));
    }
  });
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ tab: S.tab, store: S.store, it: S.it, db: S.db, cmp: S.cmp }));
  const restore = d => {
    if (!d || typeof d !== 'object') return;
    if (TABS.includes(d.tab)) S.tab = d.tab;
    if (typeof d.store === 'string' || d.store === null) S.store = d.store;
    if (d.it && typeof d.it === 'object') {
      if (typeof d.it.q === 'string') S.it.q = d.it.q;
      if (SORTS[d.it.sort]) S.it.sort = d.it.sort;
      if (['all', 'prof', 'loss'].includes(d.it.st)) S.it.st = d.it.st;
      if (d.it.f) for (const f of IFACETS) if (typeof d.it.f[f] === 'string') S.it.f[f] = d.it.f[f];
    }
    if (d.db && typeof d.db === 'object') { if (['c', 's'].includes(d.db.side)) S.db.side = d.db.side; if (typeof d.db.q === 'string') S.db.q = d.db.q; if (['amt', 'name', 'date'].includes(d.db.sort)) S.db.sort = d.db.sort; }
    if (['rev', 'net', 'recv', 'stock'].includes(d.cmp)) S.cmp = d.cmp;
  };

  // диаграмма: тышқан менен ҳәм бармақ пенен
  document.addEventListener('pointerover', e => { const c = e.target.closest && e.target.closest('.dch:not(.dmn) .dc'); if (c) dayTip(c); });
  document.addEventListener('focusin', e => { const c = e.target.closest && e.target.closest('.dch:not(.dmn) .dc'); if (c) dayTip(c); });
  document.addEventListener('pointerout', e => { const ch = e.target.closest && e.target.closest('.dch'); if (ch && !ch.contains(e.relatedTarget)) dayTipOff(ch); });
  addEventListener('resize', () => { if (S.tab === 'day' || S.tab === 'sum') { clearTimeout(qT); qT = setTimeout(render, 200); } });

  /* ---------- баслаў ---------- */
  (async () => {
    try {
      const [files, manual] = await Promise.all([DB.get('files'), DB.get('manual')]);
      if (Array.isArray(files)) S.files = files.map(f => Object.assign({ opt: {} }, f));
      if (Array.isArray(manual)) S.manual = manual;
      for (const f of S.files) parseF(f);
    } catch (e) { console.warn('IndexedDB', e); }
    refresh();
    if (hot) restore(hot.data);
    if (adoptSklad()) toast(esc(t('ib_shared')), 'ok', 3500);
    refresh();
    render();
    if (ibOn() && (stale(10 * 60e3) || !S.files.some(f => f.ib))) sync(false);
  })();
})();
