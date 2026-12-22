/* Studio UI copy only. Inputs, project data, IDs and select values are left intact. */
const studioLocalize=(()=>{
 const book=new Map();
 const labels=`
Буйыртпалар|Buyurtmalar|Заказы
Склад|Ombor|Склад
Пайда|Foyda|Прибыль
Буйыртпаға қосыў|Buyurtmaga qo‘shish|Создать заказ
Клиентке көрсетиў|Mijozga ko‘rsatish|Показать клиенту
Көрсетиў|Ko‘rsatish|Показать
Дизайн фотосы|Dizayn surati|Фото дизайна
Сүўретлер|Rasmlar|Фотографии
Алдыңғы сүўрет|Oldingi rasm|Предыдущее фото
Кейинги сүўрет|Keyingi rasm|Следующее фото
Басланғыш фото|Asl surat|Исходное фото
Басланғыш дизайн|Dastlabki dizayn|Исходный дизайн
Дизайн алмастырылмады. Басқа дизайнды таңлаң.|Dizayn almashmadi. Boshqa dizaynni tanlang.|Не удалось сменить дизайн. Выберите другой вариант.
Көринис ашылмады|Ko‘rinish ochilmadi|Не удалось загрузить вид
Түймелерди көрсетиў ямаса жасырыў|Tugmalarni ko‘rsatish yoki yashirish|Показать или скрыть кнопки
Жойбарлар|Loyihalar|Проекты
Қураллар|Asboblar|Инструменты
Есап|Hisob|Расчёт
ТВ-зона|TV zona|ТВ-зона
Бас бет|Bosh sahifa|Главная
Панель ҳәм тарақ есабы|Panel va reyka hisobi|Расчёт панелей и реек
Сметада дана саны қол менен өзгертилген.|Smetada miqdor qo‘lda o‘zgartirilgan.|Количество в смете изменено вручную.
Қол менен есаплаў|Qo‘lda hisoblash|Рассчитать вручную
Затларды алыў|Buyumlarni olib tashlash|Убрать предметы
Затларды қайтарыў|Buyumlarni qaytarish|Вернуть предметы
Мебель, гилем ҳәм картиналарды алып таслаў|Mebel, gilam va rasmlarni olib tashlash|Убрать мебель, ковёр и картины
Панель есабы|Panel hisobi|Расчёт панелей
Болжамлы есап|Taxminiy hisob|Предварительный расчёт
Таңланған панельлер|Tanlangan panellar|Выбранные панели
Дүзетиў|Tahrirlash|Изменить
Сүўреттен өшириў|Suratdan o‘chirish|Убрать с фото
Сүўретти көриў|Suratni ko‘rish|Показать фото
Панельлерди көриў|Panellarni ko‘rish|Показать панели
Қайта есаплаў|Qayta hisoblash|Пересчитать
Тек өз панельлерим|Faqat o‘z panellarim|Только мои панели
Панель түрин ҳәм бөлеклердиң енин тексериң.|Panel turini va qismlarning enini tekshiring.|Проверьте тип панелей и ширину секций.
Үлги панельлер бар. Каталогтан тексериң.|Namunalar bor. Katalogdan tekshiring.|Есть образцы. Проверьте по каталогу.
Панельлер салыстырылып атыр…|Panellar solishtirilmoqda…|Сравниваем панели…
Панель анықланбады. Каталогтан қол менен таңлаң.|Panel aniqlanmadi. Katalogdan qo‘lda tanlang.|Панель не распознана. Выберите вручную из каталога.
Дизайнлар|Dizaynlar|Дизайны
Панельлерди дүзетиў|Panellarni tahrirlash|Настройка панелей
Шептен оңға қарай|Chapdan o‘ngga|Слева направо
Бөлек қосыў|Qism qo‘shish|Добавить секцию
Ени, см|Eni, sm|Ширина, см
Ҳәр бөлек кеминде 2 см болыўы керек. Улыўма енди тексериң.|Har bir qism kamida 2 sm bo‘lishi kerak. Umumiy enini tekshiring.|Каждая секция должна быть не уже 2 см. Проверьте общую ширину.
Сүўреттен панельлерди есаплаў|Surat bo‘yicha panellarni hisoblash|Рассчитать панели по фото
Есик ҳәм айна|Eshik va deraza|Дверь и окно
Есик ҳәм терезе|Eshik va deraza|Дверь и окно
Есик қосыў|Eshik qo‘shish|Добавить дверь
Айна қосыў|Deraza qo‘shish|Добавить окно
Айна (терезе)|Deraza|Окно
Тегис|Silliq|Гладкая
Классика|Klassika|Классика
Шийшели|Oynali|Со стеклом
Айналы есик|Ko‘zguli eshik|С зеркалом
1 бөлек|1 bo‘lim|1 секция
2 бөлек|2 bo‘lim|2 секции
3 бөлек|3 bo‘lim|3 секции
Тутқа|Tutqich|Ручка
Перде|Parda|Шторы
Шеп|Chap|Слева
Оң|O‘ng|Справа
Жоқ|Yo‘q|Нет
Бар|Bor|Есть
Реңи|Rang|Цвет
Графит|Grafit|Графит
Модель|Model|Модель
Фотоны алып таслаў|Suratni olib tashlash|Убрать фото
Өз фотомды қосыў|O‘z suratimni qo‘shish|Добавить своё фото
Фотоны алмастырыў|Suratni almashtirish|Заменить фото
Орнын өзгертиў ушын сүйрең. Өлшемин өзгертиў ушын мүйештеги ноқатты тартың.|Joyini o‘zgartirish uchun suring. O‘lchamini o‘zgartirish uchun burchakdagi nuqtani torting.|Перетащите дверь или окно. Чтобы изменить размер, потяните за точку в углу.
Есик ямаса айна қосыў ушын түймени басың.|Eshik yoki deraza qo‘shish uchun tugmani bosing.|Нажмите кнопку, чтобы добавить дверь или окно.
Бул дийўалда есик ҳәм айна жоқ.|Bu devorda eshik va deraza yo‘q.|На этой стене нет окон и дверей.
Тек есиктиң ямаса айнаның туўрыдан түсирилген фотосын таңлаң. Фото тек усы жойбарда сақланады.|Eshik yoki derazaning oldindan olingan suratini tanlang. Surat faqat shu loyihada saqlanadi.|Выберите фото двери или окна строго спереди. Оно сохранится только в этом проекте.
Панель ҳәм дизайн|Panel va dizayn|Панель и дизайн
Үлгилер|Namunalar|Образцы
Дизайн көриниси|Dizayn ko‘rinishi|Предпросмотр дизайна
Дизайн фотосын қосыў|Dizayn rasmini qo‘shish|Добавить фото дизайна
Дизайн қосыў|Dizayn qo‘shish|Добавить дизайн
Дайын дизайнларға қосыў|Tayyor dizaynlarga qo‘shish|Добавить в готовые дизайны
Қатардан өшириў|Ro‘yxatdan o‘chirish|Убрать из списка
Дизайнды қатардан өширесиз бе?|Dizayn ro‘yxatdan o‘chirilsinmi?|Убрать дизайн из списка?
Дийўалдағы сүўрет ҳәм сақланған жойбарлар өзгермейди.|Devordagi rasm va saqlangan loyihalar o‘zgarmaydi.|Фото на стене и сохранённые проекты останутся без изменений.
Дизайн өширилмеди. Қайта көриң.|Dizayn o‘chirilmadi. Qayta urinib ko‘ring.|Не удалось убрать дизайн. Попробуйте ещё раз.
Дизайн усы браузерде сақланды.|Dizayn shu brauzerda saqlandi.|Дизайн сохранён в этом браузере.
Орын жетпеди. Дизайн тек ашық бетте қалады.|Joy yetmadi. Dizayn faqat ochiq sahifada qoladi.|Недостаточно места. Дизайн останется только на открытой странице.
Дизайн фотосын алып таслаў|Dizayn rasmini olib tashlash|Убрать фото дизайна
Дизайн фотосы панель үстине қойылады. Сметаға тек материаллар ҳәм киритилген қәрежетлер киреди.|Dizayn rasmi panel ustiga joylanadi. Smetaga faqat materiallar va kiritilgan xarajatlar kiradi.|Изображение накладывается на панели. В смету входят только материалы и указанные расходы.
Ортаға|O‘rtaga|По центру
Ҳәзирги дизайн|Joriy dizayn|Текущий дизайн
Жаңа панель 122 × 300 см. Дизайнды жойбар менен бирге сақлаң.|Yangi panel 122 × 300 sm. Dizaynni loyiha bilan birga saqlang.|Новая панель 122 × 300 см. Сохраните дизайн вместе с проектом.
Экранға қосыў|Ekranga qo‘shish|На главный экран
Толық экран|To‘liq ekran|На весь экран
Программаны орнатыў|Ilovani o‘rnatish|Установить приложение
Жумыс столына силтеме қосыў ушын төмендеги белгини экранның бос жерине сүйреп апарың.|Ish stoliga yorliq qo‘shish uchun quyidagi belgini ish stolidagi bo‘sh joyga torting.|Чтобы создать ярлык, перетащите значок ниже на свободное место на рабочем столе.
Бөлек терезеде ашыў ушын Chrome менюсин ашың.|Alohida oynada ochish uchun Chrome menyusini oching.|Для открытия в отдельном окне откройте меню Chrome.
Chrome менюсин ашың.|Chrome menyusini oching.|Откройте меню Chrome.
Safari браузеринде ашың.|Safari brauzerida oching.|Откройте в Safari.
Программаны браузерде ашыў|Ilovani brauzerda ochish|Открыть в браузере
Мениң панельлерим|Mening panellarim|Мои панели
Жаңалаў|Yangilash|Обновить
Усы браузерде|Shu brauzerda|В этом браузере
· Магазинде|· Do‘konda|· В магазине
Neo Doors-тан қосыў|Neo Doors’dan qo‘shish|Добавить из Neo Doors
Бурынғы сайтты ашыў ↗|Avvalgi saytni ochish ↗|Открыть прежний сайт ↗
Панельлерди қосқан браузерде|Panellarni qo‘shgan brauzeringizda|В браузере, в котором добавляли панели, выберите
«Каталог ҳәм бахалар» → «Файлға сақлаў»|«Katalog» → «Faylga saqlash»|«Каталог и цены» → «Сохранить в файл»
түймесин басың. Бул жерде|tugmasini bosing. Bu yerda|и выберите здесь
файлын таңлаң.|faylini tanlang.|для загрузки.
Neo Doors файлын таңлаў|Neo Doors faylini tanlash|Выбрать файл Neo Doors
Көширилген каталогты қойыў|Nusxalangan katalogni joylash|Вставить скопированный каталог
Neo Doors-та «Көширип алыў» түймесин басып, бул жерге қойың.|Neo Doors’da «Nusxalash» tugmasini bosib, shu yerga joylang.|Нажмите «Копировать» в Neo Doors и вставьте сюда.
Панельди қолланыў|Panelni qo‘llash|Применить панель
4 дийўал|4 ta devor|Все 4 стены
Мениң панельлериме қосыў|Panellarimga qo‘shish|Добавить в мои панели
Таңланған панельлер ·|Tanlangan panellar ·|Выбрано панелей ·
Усы браузерде жеке панель жоқ. Neo Doors файлын ямаса панель сүўретлерин қосың.|Bu brauzerda shaxsiy panellar yo‘q. Neo Doors fayli yoki panellar rasmlarini qo‘shing.|В этом браузере пока нет личных панелей. Добавьте файл Neo Doors или фотографии панелей.
Панельлер 122 × 300 см. Тек өзиңиз жәриялаған панельлер ҳәм баҳалар ҳәммеге көринеди.|Panellar 122 × 300 sm. Faqat siz e’lon qilgan panellar va narxlar hammaga ko‘rinadi.|Панели 122 × 300 см. Другим видны только опубликованные вами панели и цены.
Сақланған панельлерди көриў ушын Neo Doors каталогын жүклең.|Saqlangan panellarni ko‘rish uchun Neo Doors katalogini yuklang.|Загрузите каталог Neo Doors, чтобы увидеть сохранённые панели.
Сақлаў ушын панельлерди таңлаң. Файлдағы клиентлер, телефон номерлери ҳәм бөлме фотолары көшпейди.|Saqlash uchun panellarni tanlang. Mijozlar, telefon raqamlari va xona rasmlari ko‘chirilmaydi.|Выберите панели для сохранения. Данные клиентов, телефоны и фото комнат не переносятся.
Сақланып атыр…|Saqlanmoqda…|Сохранение…
Тексерилип атыр|Tekshirilmoqda|Проверка
Жүклеў|Yuklash|Загрузить
Файл оқылып атыр…|Fayl o‘qilmoqda…|Чтение файла…
bambuk-katalog.json файлын тексериң. Каталог оқылмады.|bambuk-katalog.json faylini tekshiring. Katalogni o‘qib bo‘lmadi.|Не удалось прочитать каталог. Проверьте файл bambuk-katalog.json.
Браузерде бос орын жетпеди. Панельлер тек ашық бетте қалады.|Brauzerda bo‘sh joy yetarli emas. Panellar faqat ochiq sahifada qoladi.|В браузере недостаточно места. Панели останутся только на открытой странице.
Жойбарлар ҳәм үй фотолары тек усы браузерде сақланады.|Loyihalar va uy suratlari faqat shu brauzerda saqlanadi.|Проекты и фото комнат сохраняются только в этом браузере.
Бамбук панель|Bambuk panel|Бамбуковые панели
Есап ҳәм интерьер дизайн|Hisob va interyer dizayni|Расчёт и дизайн интерьера
Артқа|Orqaga|Назад
Жаңа|Yangi|Новый
Жаңа жойбар|Yangi loyiha|Новый проект
Сақланғанлар|Saqlanganlar|Сохранённые
Каталог ҳәм баҳалар|Katalog va narxlar|Каталог и цены
Сақлаў|Saqlash|Сохранить
Өлшемлер|O‘lchamlar|Размеры
Дизайн|Dizayn|Дизайн
Смета|Smeta|Смета
Тил|Til|Язык
Бөлмениң интерактив көриниси|Xonaning interaktiv ko‘rinishi|Интерактивный вид комнаты
Ишинен|Ichkaridan|Изнутри
Жоқарыдан|Yuqoridan|Сверху
Дийўалға|Devorga|Стена
Сүўрет|Rasm|Снимок
Реал фото|Haqiqiy surat|Своё фото
Клиент|Mijoz|Клиент
Аты|Ism|Имя
Телефон|Telefon|Телефон
Мәнзил|Manzil|Адрес
Бөлмелер|Xonalar|Комнаты
Бөлме|Xona|Комната
Бөлме аты|Xona nomi|Название комнаты
Бөлмени өшириў|Xonani o‘chirish|Удалить комнату
Узынлығы|Uzunligi|Длина
Ени|Eni|Ширина
Бийиклиги|Balandligi|Высота
Метрде ямаса сантиметрде киритиң · 5,2 м = 520 см|Metr yoki santimetrda kiriting · 5,2 m = 520 sm|Введите в метрах или сантиметрах · 5,2 м = 520 см
Ени, м|Eni, m|Ширина, м
Бийиклиги, м|Balandligi, m|Высота, м
Бөлекти өшириў|Qismni o‘chirish|Удалить секцию
Қалғаны|Qoldiq|Остаток
Панель бийиклиги|Panel balandligi|Высота панели
Төбеге шекем|Shiftgacha|До потолка
Бөлекке бөлиў|Qismlarga bo‘lish|Разделить
Есик|Eshik|Дверь
Терезе|Deraza|Окно
Дайын дизайнлар|Tayyor dizaynlar|Готовые дизайны
TAYHU панельлери тек таңланған дийўалға қойылады.|TAYHU panellari faqat tanlangan devorga qo‘yiladi.|Панели TAYHU применяются только к выбранной стене.
4 көринис|4 ko‘rinish|4 вида
Дайын дизайн таңланған дийўалға акцент, қалған үшеўине сәйкес панель қояды.|Tanlangan devorga urg‘u beriladi. Qolgan uch devorga mos panellar qo‘yiladi.|Выбранная стена станет акцентной. Для трёх остальных подбираются подходящие панели.
Пүтин дийўал|Butun devor|Вся стена
Панель қосыў|Panel qo‘shish|Добавить панель
4 дийўалға қолланыў|4 devorga qo‘llash|На все 4 стены
Дийўал реңи|Devor rangi|Цвет стены
Профиль|Profil|Профиль
Мебель|Mebel|Мебель
Пол|Pol|Пол
Кеш|Kechqurun|Вечер
Күндиз|Kunduz|День
Гилем|Gilam|Ковёр
Мийманхана|Mehmonxona|Гостиная
Жатын бөлме|Yotoqxona|Спальня
Кабинет|Kabinet|Кабинет
Бос бөлме|Bo‘sh xona|Пустая комната
Диван|Divan|Диван
ТВ зона|TV zona|ТВ-зона
Кровать|Karavot|Кровать
Жумыс столы|Yozuv stoli|Рабочий стол
Кресло|Kreslo|Кресло
Айна|Ko‘zgu|Зеркало
Китап шкафы|Kitob javoni|Книжный шкаф
Өсимлик|O‘simlik|Растение
Бос дийўал|Bo‘sh devor|Пустая стена
Емен|Eman|Дуб
Сұр|Kulrang|Серый
Ашық|Och rang|Светлый
Қара|Qora|Чёрный
Алтын|Oltin|Золото
Гүмис|Kumush|Серебро
Ақ|Oq|Белый
Ақ мрамор|Oq marmar|Белый мрамор
Травертин|Travertin|Травертин
Қара мрамор|Qora marmar|Чёрный мрамор
Жасыл мрамор|Yashil marmar|Зелёный мрамор
Оникс|Oniks|Оникс
Алтын айна|Oltin ko‘zgu|Золотое зеркало
Ақ емен|Oq eman|Белый дуб
Жаңғақ|Yong‘oq|Орех
Қара емен|Qora eman|Чёрный дуб
Табийғый емен|Tabiiy eman|Натуральный дуб
Бетон|Beton|Бетон
Рейка, емен|Reyka, eman|Рейка, дуб
Рейка, жаңғақ|Reyka, yong‘oq|Рейка, орех
Рейка, қара|Qora reyka|Рейка, чёрная
Қара люкс|Qora lyuks|Чёрный люкс
Ақ минимал|Oq minimalizm|Белый минимализм
Табийғый ағаш|Tabiiy yog‘och|Натуральное дерево
Оникс ҳәм жаңғақ|Oniks va yong‘oq|Оникс и орех
Айна ҳәм мрамор|Ko‘zgu va marmar|Зеркало и мрамор
Магазин|Do‘kon|Магазин
Өз панелим|Mening panelim|Моя панель
Панель табылмады|Panel topilmadi|Панель не найдена
Бириктириўши профиль (H)|Biriktiruvchi profil (H)|Соединительный профиль (H)
Ишки мүйеш профили|Ichki burchak profili|Профиль внутреннего угла
Шет профили (F)|Chet profili (F)|Торцевой профиль (F)
Желим|Yelim|Клей
Үлги баҳалар · Каталогтан өзгертиң|Namuna narxlar · Katalogdan o‘zgartiring|Пример цен · Измените в каталоге
Жәми|Jami|Итого
Баҳасы киритилгенлер|Narxi kiritilganlar|Сумма позиций с ценой
Материаллар ҳәм басқа қатарлар|Materiallar va boshqa bandlar|Материалы и другие позиции
Орнатыў|O‘rnatish|Монтаж
Жеткизиў|Yetkazish|Доставка
Қосымша қәрежет|Qo‘shimcha xarajat|Доп. расходы
Жеңиллик|Chegirma|Скидка
Қосымша қатар|Qo‘shimcha qator|Доп. строка
Қатар атамасы|Qator nomi|Название позиции
Атамасы|Nomi|Название
Саны|Soni|Кол-во
Баҳа|Narx|Цена
Баҳасы|Narxi|Цена
Баҳалар|Narxlar|Цены
Суммасы|Summa|Сумма
Қатар қосыў|Qator qo‘shish|Добавить строку
Өшириў|O‘chirish|Удалить
Қайтарыў|Tiklash|Сбросить
Таза майдан|Sof maydon|Чистая площадь
Панельлер|Panellar|Панели
Рейкалар|Reykalar|Рейки
Рейкалар (3D)|Reykalar (3D)|Рейки (3D)
Кесиў картасы|Kesish xaritasi|Карта раскроя
Клиентке жибериў|Mijozga yuborish|Отправить клиенту
«1.2-3» — 1-бөлме, 2-дийўал, 3-қатар. Кесиў өлшемлери миллиметрде берилген.|«1.2-3» — 1-xona, 2-devor, 3-qator. Kesim o‘lchamlari millimetrda berilgan.|«1.2-3» — комната 1, стена 2, ряд 3. Размеры раскроя указаны в миллиметрах.
Қалдық|Qoldiq|Остаток
қалдық|qoldiq|остаток
Есик ямаса терезе *|Eshik yoki deraza *|Дверь или окно *
Запас|Zaxira|Запас
Кесилетуғын бөлеклер жоқ.|Kesiladigan qismlar yo‘q.|Нет деталей для раскроя.
Фото жоқ|Rasm yo‘q|Нет фото
лист|list|лист.
рейка|reyka|рейки
Дийўал / бөлек|Devor / qism|Стена / секция
Материал|Material|Материал
Кесиў, мм|Kesish, mm|Раскрой, мм
Дана|Dona|Шт.
дана|dona|шт.
сум|so‘m|сум
сум / дана|so‘m / dona|сум / шт.
сум / м²|so‘m / m²|сум / м²
м|m|м
мм|mm|мм
м²|m²|м²
см|sm|см
Кесиў өлшемлери запассыз берилген. * белгиси бар бөлекте есик ямаса терезе орны кесиледи. Дана санын қол менен өзгертиў кесиў картасын өзгертпейди.|Kesish o‘lchamlari zaxirasiz. * belgili qismda eshik yoki deraza o‘rni kesiladi. Miqdorni qo‘lda o‘zgartirish kesish xaritasini o‘zgartirmaydi.|Размеры указаны без запаса. Знаком * отмечен вырез под дверь или окно. Изменение количества вручную не меняет карту раскроя.
Баҳа киритилмеген|Narx kiritilmagan|Цена не указана
Баҳасы киритилмеген қатарлар жәмиге қосылмады.|Narxsiz qatorlar jami summaga qo‘shilmadi.|Строки без цены не включены в итог.
Айырым қатарлар қол менен өзгертилди.|Ayrim qatorlar qo‘lda o‘zgartirilgan.|Некоторые строки изменены вручную.
Айырым материаллардың саны есапланғаннан аз.|Ba’zi materiallar hisoblangan miqdordan kam.|Часть материалов указана в меньшем количестве, чем по расчёту.
Жәми баҳаны көриў ушын бос баҳаларды толтырың.|Jami summani ko‘rish uchun yetishmayotgan narxlarni kiriting.|Для полного расчёта заполните пустые цены.
Қосымша қәрежетлер|Qo‘shimcha xarajatlar|Дополнительные расходы
Запас, %|Zaxira, %|Запас, %
Орнатыў, сум / м²|O‘rnatish, so‘m / m²|Монтаж, сум / м²
Жеткизиў, сум|Yetkazish, so‘m|Доставка, сум
Қосымша, сум|Qo‘shimcha, so‘m|Доп. расходы, сум
Жеңиллик, %|Chegirma, %|Скидка, %
Басып шығарыў|Chop etish|Печать
Көширип алыў|Nusxalash|Копировать
Смета көширилди|Smeta nusxalandi|Смета скопирована
Санды тексериң.|Sonni tekshiring.|Проверьте число.
Жабыў|Yopish|Закрыть
Бийкарлаў|Bekor qilish|Отмена
Қолланыў|Qo‘llash|Применить
Өлшемлер ҳәм баҳаларды тексериң.|O‘lchamlar va narxlarni tekshiring.|Проверьте размеры и цены.
Өлшемлерди ҳәм баҳаларды тексериң.|O‘lchamlar va narxlarni tekshiring.|Проверьте размеры и цены.
Дийўал өлшемин дурыс киритиң.|Devor o‘lchamlarini to‘g‘ri kiriting.|Укажите верные размеры стены.
Панель өлшемин тексериң.|Panel o‘lchamini tekshiring.|Проверьте размеры панели.
Есик ямаса терезе өлшемин тексериң.|Eshik yoki deraza o‘lchamini tekshiring.|Проверьте размеры двери или окна.
Есик ямаса терезе дийўал шегинен шығып кетти.|Eshik yoki deraza devor chegarasidan chiqib ketdi.|Дверь или окно выходит за границы стены.
Есик ҳәм терезе орынлары бир-бирине сәйкес келип қалды.|Eshik bilan deraza o‘rni ustma-ust tushdi.|Дверь и окно пересекаются.
Баҳаны ҳәм қәрежетлерди тексериң. Процент 0 ден 100 ге шекем болыўы керек.|Narx va xarajatlarni tekshiring. Foiz 0 dan 100 gacha bo‘lishi kerak.|Проверьте цены и расходы. Процент должен быть от 0 до 100.
Өлшем ямаса баҳа жүдә үлкен.|O‘lcham yoki narx juda katta.|Слишком большой размер или цена.
Бөлме фотосы|Xona surati|Фото комнаты
Алдын|Oldin|До
Кейин|Keyin|После
Шегин дүзетиў|Chegarani tuzatish|Изменить контур
Дийўалды туўрыдан сүўретке түсириң.|Devorni ro‘paradan suratga oling.|Снимите стену прямо перед собой.
Алмастырыў|Almashtirish|Заменить
Фото таңлаў|Surat tanlash|Выбрать фото
Сүўретти сақлаў|Rasmni saqlash|Сохранить снимок
4 фотоны сақлаў|4 suratni saqlash|Сохранить 4 фото
Бир фото таңланған дийўалға қойылады. Төрт фотоны 1-дийўалдан баслап, саат тили бойынша таңлаң. Үй фотолары усы браузерде өңленеди.|Bitta surat tanlangan devorga qo‘yiladi. To‘rtta suratni 1-devordan boshlab, soat yo‘nalishi bo‘yicha tanlang. Suratlar shu brauzerda qayta ishlanadi.|Одно фото относится к выбранной стене. Четыре фото выберите по часовой стрелке, начиная с первой стены. Обработка идёт в этом браузере.
4 фото · Автодизайн|4 surat · Avtodizayn|4 фото · Автодизайн
Сүўрет таярланып атыр…|Rasm tayyorlanmoqda…|Подготовка снимка…
Сүўрет таярланып атыр|Rasm tayyorlanmoqda|Подготовка снимка
Дийўал шегин тексериң. Керек болса «Шегин дүзетиў» түймесин басың.|Devor chegarasini tekshiring. Zarur bo‘lsa «Chegarani tuzatish»ni bosing.|Проверьте контур стены. Если нужно, нажмите «Изменить контур».
Фото ашылмады. Басқа сүўрет таңлаң.|Surat ochilmadi. Boshqa rasm tanlang.|Не удалось открыть фото. Выберите другой снимок.
Биринши төрт фотоны таңлаң.|Dastlabki to‘rtta suratni tanlang.|Выберите первые четыре фото.
Дийўал анықланып атыр|Devor aniqlanmoqda|Распознавание стены
Сүўрет жүкленбеди. JPG, PNG ямаса WebP файлын таңлаң.|Rasm yuklanmadi. JPG, PNG yoki WebP faylini tanlang.|Фото не загрузилось. Выберите файл JPG, PNG или WebP.
Сүўрет сақланбады. Қайта көриң.|Rasm saqlanmadi. Qayta urinib ko‘ring.|Снимок не сохранён. Повторите попытку.
Сүўреттиң ашылыўын күтиң.|Rasm ochilishini kuting.|Дождитесь загрузки фото.
Фото сақланбады. Қайта көриң.|Surat saqlanmadi. Qayta urinib ko‘ring.|Фото не сохранено. Повторите попытку.
Қосыў|Qo‘shish|Добавить
Мүйешлер|Burchaklar|Углы
Дийўал шегин дүзетиў|Devor chegarasini tuzatish|Изменить контур стены
Сүўрет ашылып атыр…|Rasm ochilmoqda…|Загрузка снимка…
Дүзетиў усылы|Tuzatish usuli|Способ правки
Жасыл жерге панель қойылады.|Panel yashil maydonga qo‘yiladi.|Панель появится на зелёном участке.
Панель қойылатуғын жер|Panel qo‘yiladigan joy|Участок под панель
Жоқары шеп мүйеш|Yuqori chap burchak|Верхний левый угол
Жоқары оң мүйеш|Yuqori o‘ng burchak|Верхний правый угол
Төменги оң мүйеш|Pastki o‘ng burchak|Нижний правый угол
Төменги шеп мүйеш|Pastki chap burchak|Нижний левый угол
Қәлем өлшеми|Qalam o‘lchami|Размер кисти
Төрт ноқатты дийўалдың мүйешлерине сүйреп апарың.|To‘rtta nuqtani devor burchaklariga torting.|Перетащите четыре точки в углы стены.
Кери|Orqaga|Назад
Толық бояў|To‘liq bo‘yash|Заполнить
Сүўрет ашылмады. Қайта жүклең.|Rasm ochilmadi. Qayta yuklang.|Не удалось открыть снимок. Загрузите его заново.
Дийўал белгиленбеди. «Қосыў» ямаса «Толық бояў» түймесин басың.|Devor belgilanmagan. «Qo‘shish» yoki «To‘liq bo‘yash»ni bosing.|Стена не выделена. Нажмите «Добавить» или «Заполнить».
`;
 const extra=`
Мебель ҳәм автодизайн|Mebel va avtodizayn|Мебель и автодизайн
Мебельди жылжытыў|Mebelni surish|Переместить мебель
Өзим жайластырдым|O‘zim joyladim|Своя расстановка
Мебельди жайластырыў|Mebelni joylashtirish|Расстановка мебели
Автодизайн|Avtodizayn|Автодизайн
Чертёж ҳәм есап|Chizma va hisob|Чертёж и расчёт
Чертёж ҳәм есапты сақлаў|Chizma va hisobni saqlash|Скачать чертёж и расчёт
Баҳа усы жойбар ушын ғана өзгереди.|Narx faqat shu loyiha uchun o‘zgaradi.|Цена изменится только для этого проекта.
Сызылмада фото, өлшемлер, панель үлгилери ҳәм өзиңиз жазған баҳалар сақланады.|Chizmada foto, o‘lchamlar, panel namunalari va siz kiritgan narxlar saqlanadi.|В файл войдут фото, размеры, образцы и введённые вами цены.
Есаптағы белгиленген қәтени дүзетиң.|Hisobdagi xatoni tuzating.|Исправьте ошибку в расчёте.
Өлшемлерди, бос орынларды ҳәм баҳаларды тексериң.|O‘lchamlar, ochiqliklar va narxlarni tekshiring.|Проверьте замеры, проёмы и цены.
Саты ҳәм артықша затларды алып таслаў|Narvon va ortiqcha buyumlarni olib tashlash|Убрать лестницу и лишние предметы
Артықша затларды алып таслаў|Ortiqcha buyumlarni olib tashlash|Убрать лишние предметы
Қол менен тазалаў|Qo‘lda tozalash|Очистить вручную
Алып таслаў|Olib tashlash|Убрать
Сақлап қалыў|Saqlab qolish|Оставить
Қәлемниң жуўанлығы|Mo‘yqalam kengligi|Размер кисти
Белгилерди тазалаў|Belgilarni tozalash|Очистить выделение
Тазалаў ҳәм дизайн|Tozalash va dizayn|Очистить и нанести панели
Таза фото|Toza foto|Без вещей
Артықша зат табылмады. Керек болса «Қол менен тазалаў» түймесин басың.|Ortiqcha buyum topilmadi. Kerak bo‘lsa «Qo‘lda tozalash»ni bosing.|Лишних предметов не найдено. Их можно выделить вручную.
Қызыл менен белгиленген жерлер алып тасланады.|Qizil bilan belgilangan joylar olib tashlanadi.|Красные участки будут удалены.
Тазаланған фотоға дизайн қойылды.|Tozalangan fotoga dizayn qo‘llandi.|Панели нанесены на очищенное фото.
Киширек жерди белгилең.|Kichikroq joyni belgilang.|Выделите меньшую область.
Фото тазаланбады. Дийўал шегин тексерип, қайта көриң.|Foto tozalanmadi. Devor chegarasini tekshirib, qayta urinib ko‘ring.|Не удалось очистить фото. Проверьте границы стены и повторите.
Автомат сызылған шеклерди тексериң. Дүзетиў ушын ноқатты сүйреп жылжытың.|Avtomatik chizilgan chegaralarni tekshiring. Tuzatish uchun nuqtani suring.|Проверьте контуры и перетащите точки, чтобы их поправить.
Дийўалларды автомат сызыў|Devorlarni avtomatik chizish|Определить стены автоматически
Автосызыў|Avtochizma|Авторазметка
Чертёж|Chizma|Чертёж
Чертёж өлшемлери|Chizma o‘lchamlari|Размеры на чертеже
Ени × бийиклиги, м|Eni × balandligi, m|Ширина × высота, м
Чертёжды сақлаў|Chizmani yuklash|Скачать чертёж
Бул өлшемлер тек сызылма ушын. Сметаны бөлек толтырың.|O‘lchamlar faqat chizma uchun. Smetani alohida to‘ldiring.|Эти размеры только для чертежа. Заполните смету отдельно.
Енин ҳәм бийиклигин метр менен толтырың.|Eni va balandligini metrda kiriting.|Введите ширину и высоту в метрах.
Дийўал табылмады. Шегин қол менен сызың.|Devor topilmadi. Chegarani qo‘lda chizing.|Стена не найдена. Обведите её вручную.
Өлшемлерди киритсеңиз, сызылмада панель шеклери көринеди.|O‘lchamlarni kiritsangiz, chizmada panel chegaralari ko‘rinadi.|Введите размеры для отображения стыков панелей на чертеже.
JSON файлында фото, сызылма ҳәм жойбарға қосылған панель үлгилери сақланады.|JSON faylida surat, chizma va loyihaga biriktirilgan panel namunalari saqlanadi.|В JSON-файл входят фото, разметка и прикреплённые к проекту образцы панелей.
Үлгиде сынаў|Namunada sinash|Попробовать на примере
Өзим сызаман|O‘zim chizaman|Разметить вручную
Сызыў|Chizish|Рисовать
Сызылманы ашыў|Chizmani ochish|Открыть разметку
Бөлмениң фотосын қосың|Xona suratini qo‘shing|Добавьте фото комнаты
Бир фотода бирнеше дийўалды сызыўға болады.|Bitta suratda bir nechta devorni belgilash mumkin.|На одном фото можно обвести несколько стен.
Клиенттиң фотосы ҳәм сызылмасы тек усы браузерде өңленеди.|Mijozning surati va chizmasi faqat shu brauzerda qayta ishlanadi.|Фото клиента и разметка обрабатываются только в этом браузере.
Бул сызылма ушын алты дийўаллы бөлмени таңлаң.|Bu chizma uchun olti devorli xonani tanlang.|Для этой разметки выберите комнату с шестью стенами.
Сызылма ашылмады. Bambuk Studio JSON файлын таңлаң.|Chizma ochilmadi. Bambuk Studio JSON faylini tanlang.|Не удалось открыть разметку. Выберите JSON-файл Bambuk Studio.
Дийўал|Devor|Стена
Бос қалдырыў|Bo‘sh qoldirish|Исключить
Киширейтиў|Kichraytirish|Уменьшить
Үлкейтиў|Kattalashtirish|Увеличить
Жылжытыў|Siljitish|Сдвиг
Қайталаў|Takrorlash|Повторить
Ноқатлар|Nuqtalar|По точкам
Қол менен|Qo‘lda|От руки
Сызықты жабыў|Konturni yopish|Замкнуть контур
Тоқтатыў|To‘xtatish|Прервать
Ноқатты өшириў|Nuqtani o‘chirish|Удалить точку
Сызылма тек көринис ушын. Сметаға дийўал, есик ҳәм айна өлшемлерин өзиңиз киритиң.|Chizma faqat ko‘rib chiqish uchun. Smeta uchun devor, eshik va deraza o‘lchamlarini o‘zingiz kiriting.|Разметка влияет только на изображение. Для сметы введите размеры стен, дверей и окон вручную.
Сызылманы сақлаў|Chizmani saqlash|Сохранить разметку
Бос орын|Bo‘sh joy|Исключение
Панель қойылатуғын дийўалдың мүйешлерин избе-из басың.|Panel o‘rnatiladigan devorning burchaklarini ketma-ket bosing.|По очереди нажмите на углы стены, которую хотите покрыть панелями.
Терезе, кондиционер ямаса басқа заттың шегин сызың.|Deraza, konditsioner yoki boshqa buyumning chetlarini chizib chiqing.|Обведите окно, кондиционер или другой предмет.
Ноқатты сүйреп жылжытың. Жаңа ноқат қосыў ушын сызықты басың.|Nuqtani sudrab siljiting. Yangi nuqta qo‘shish uchun chiziqni bosing.|Перетащите точку. Чтобы добавить новую точку, нажмите на линию.
Саусағыңыз ямаса тышқан менен шегин сызып шығың.|Chegarani barmoq yoki sichqoncha bilan chizib chiqing.|Обведите границу пальцем или мышью.
Биринши ноқатты ямаса «Сызықты жабыў» түймесин басың.|Birinchi nuqtani yoki «Konturni yopish» tugmasini bosing.|Нажмите на первую точку или на кнопку «Замкнуть контур».
Фотосүўретти жылжытың. Сызыў ушын «Жылжытыў» түймесин қайта басың.|Suratni siljiting. Chizish uchun «Siljitish» tugmasini yana bosing.|Переместите фото. Чтобы рисовать, снова нажмите «Сдвиг».
Алды менен сызықты жабың ямаса тоқтатың.|Avval konturni yoping yoki chizishni to‘xtating.|Сначала замкните контур или прервите рисование.
Ноқатлар жүдә көп. Қысқарақ сызық сызың.|Nuqtalar juda ko‘p. Qisqaroq chiziq chizing.|Слишком много точек. Нарисуйте линию покороче.
Сызықлар кесилиспесин. «Кери» менен дүзетиң.|Chiziqlar kesishmasligi kerak. Tuzatish uchun «Orqaga» tugmasini bosing.|Линии не должны пересекаться. Нажмите «Назад», чтобы исправить.
Бөлеклер саны шегине жетти.|Boshqa qism qo‘shib bo‘lmaydi.|Достигнут предел количества участков.
Шегин қайта сызың. Сызықлар кесилиспесин.|Chegarani qayta chizing. Chiziqlar kesishmasin.|Обведите участок заново. Линии не должны пересекаться.
Сақланбады. Қайта көриң.|Saqlanmadi. Qayta urinib ko‘ring.|Не удалось сохранить. Попробуйте ещё раз.
Басқа фото|Boshqa surat|Другое фото
JSON файлында фото ҳәм сызылған шеклер сақланады.|JSON faylida surat va chizilgan chegaralar saqlanadi.|В JSON-файле сохраняются фото и нарисованные контуры.
Сызылған бөлеклер|Chizilgan qismlar|Размеченные участки
6 дийўал|6 devor|6 стен
6 фотоны сақлаў|6 suratni saqlash|Сохранить 6 фото
Бир фото таңланған дийўалға қойылады. Алты фотоны 1-дийўалдан баслап, саат тили бойынша таңлаң. Үй фотолары усы браузерде өңленеди.|Bitta surat tanlangan devorga qo‘yiladi. Oltita suratni 1-devordan boshlab soat yo‘nalishi bo‘yicha tanlang. Xona suratlari shu brauzerda qayta ishlanadi.|Одно фото относится к выбранной стене. Выберите шесть фото по часовой стрелке, начиная с первой стены. Снимки комнаты обрабатываются в этом браузере.
6 фото · Автодизайн|6 surat · Avtodizayn|6 фото · Автодизайн
Биринши алты фотоны таңлаң.|Dastlabki oltita suratni tanlang.|Выберите первые шесть фото.
6 фотоны алмастырыў|6 suratni almashtirish|Заменить 6 фото
Таңланған панель алты дийўалға да қойылады.|Tanlangan panel oltita devorga ham qo‘yiladi.|Выбранная панель будет на всех шести стенах.
Алты фотоны бирден ямаса бос орынлар санына сәйкес таңлаң.|Oltita suratni birdan yoki bo‘sh joylar soniga mos tanlang.|Выберите шесть фото сразу или по числу свободных мест.
6 фото|6 surat|6 фото
Дийўал формасы|Devor shakli|Форма стен
Төрт мүйешли|To‘g‘ri to‘rtburchak|Прямоугольник
Дөңгелек|Doira|Круг
Алты мүйешли|Oltiburchak|Шестиугольник
Ийилген дийўал|Yoysimon devor|Дуга
Эркер|Erker|Эркер
Қарама-қарсы дийўаллардың узынлығы бирдей.|Qarama-qarshi devorlar uzunligi bir xil.|Противоположные стены равны по длине.
Диаметрди киритиң. Дийўал төрт тең доғаға бөлинип, панель ҳәр бөлекке өз алдына есапланады.|Diametrni kiriting. Devor to‘rtta teng yoyga bo‘linadi. Panellar har bir yoy uchun alohida hisoblanadi.|Укажите диаметр. Стена делится на четыре равные дуги. Раскрой панелей рассчитывается для каждой дуги отдельно.
Алты тәрепи де тең. Бир дийўалдың узынлығын киритиң.|Olti tomoni teng. Bir devorning uzunligini kiriting.|Все шесть сторон равны. Введите длину одной стены.
Бир дийўал сыртқа қарай ийиледи. Тереңликти туўры сызықтың ортасынан доғаға шекем өлшең.|Bitta devor tashqariga egiladi. Chuqurlikni to‘g‘ri chiziq o‘rtasidan yoygacha o‘lchang.|Одна стена выгнута наружу. Измерьте глубину от середины прямой между углами до дуги.
Бир дийўал сыртқа қарай үш бөлек болып шығады. Еки қыя тәрепи тең.|Bir devor uch qism bo‘lib tashqariga chiqadi. Ikki yon qismi teng.|Одна стена выступает наружу тремя гранями. Боковые грани равны.
Диаметр|Diametr|Диаметр
Бир тәрепи|Bir tomoni|Сторона
Тереңлиги|Chuqurligi|Глубина
Алдыңғы бетиниң ени|Old tomon eni|Ширина фасада
Периметр|Perimetr|Периметр
Пол майданы|Pol maydoni|Площадь пола
Ийилген дийўал ушын панельдиң ийилиў мүмкиншилигин тексериң.|Yoysimon devor uchun panelning egiluvchanligini tekshiring.|Уточните, допускает ли панель изгиб с таким радиусом.
Сыймаған дийўаллардағы есик ҳәм айналарды алып таслаў|Sig‘magan devorlardagi eshik va derazalarni olib tashlash|Убрать двери и окна на стенах, где они не помещаются
Есик ямаса айна дийўал шегине жылжытылды. Орнын тексериң.|Eshik yoki deraza devor chetiga surildi. Joyini tekshiring.|Окно или дверь сдвинуты к краю стены. Проверьте расположение.
Доға узынлығы|Yoy uzunligi|Длина дуги
Қыя тәрепи|Yon tomoni|Боковая грань
Бир доға|Bitta yoy|Одна дуга
Қарама-қарсы дийўаллар арасы|Qarama-qarshi devorlar orasi|Между противоположными стенами
Дийўалды таңлаң|Devorni tanlang|Выберите стену
Өлшемлерди тексериң. Бөлме өлшеми 0,4 м ден 40 м ге шекем.|Xona o‘lchamini tekshiring. 0,4 m dan 40 m gacha kiriting.|Проверьте размеры комнаты. Допустимо от 0,4 до 40 м.
Ийилиў тереңлиги дийўал ениниң ярымынан аспаўы керек.|Yoy chuqurligi devor enining yarmidan oshmasligi kerak.|Глубина дуги не должна превышать половину ширины стены.
Эркердиң алдыңғы бети дийўалдан тар болыўы керек.|Erkerning old tomoni devordan torroq bo‘lishi kerak.|Лицевая грань эркера должна быть уже стены.
Дийўалдың бөлеклери жүдә тар. Енин үлкейтиң.|Devor qismlari juda tor. Enini oshiring.|Секции стены слишком узкие. Увеличьте ширину.
Панель бийиклиги бөлмеден бийик. Өлшемди тексериң.|Panel xonadan balandroq. O‘lchamni tekshiring.|Панель выше комнаты. Проверьте высоту.
Дайын дизайн таңланған дийўалға акцент, қалғанларына сәйкес панель қояды.|Tayyor dizayn tanlangan devorga urg‘u beradi, qolganlariga mos panel tanlaydi.|Готовый дизайн выделяет выбранную стену и подбирает панели для остальных.
6 көринис|6 ko‘rinish|6 ракурсов
6 көринисти сақлаў|6 ko‘rinishni saqlash|Сохранить 6 ракурсов
6 дийўалға қолланыў|6 devorga qo‘llash|На все 6 стен
Есик ямаса айна сыймайды. Дийўал өлшемин үлкейтиң.|Eshik yoki deraza sig‘maydi. Devor o‘lchamini oshiring.|Дверь или окно не помещается. Увеличьте размеры стены.
Картиналар|Rasmlar|Картины
Өлшем|O‘lcham|Размер
Өзгертиў|O‘zgartirish|Изменить
Бирлик|Birlik|Единица
Жеке панельлерди жәриялаў|Shaxsiy panellarni e’lon qilish|Опубликовать личные панели
Қайта жүклеў|Qayta yuklash|Обновить
Шығыў|Chiqish|Выйти
Басқа аккаунтқа өтиў|Boshqa hisobga o‘tish|Сменить аккаунт
Магазин ийеси ретинде кириў|Do‘kon egasi sifatida kirish|Войти как владелец магазина
Ортақ каталогқа жәрияланған баҳалар ҳәммеге көринеди. Жеке панельлер, үлгилер ҳәм қосымша материаллардың баҳалары тек усы браузерде сақланады.|Umumiy katalogda e’lon qilingan narxlar hammaga ko‘rinadi. Shaxsiy panellar, namunalar va qo‘shimcha materiallar narxlari faqat shu brauzerda saqlanadi.|Цены в общем каталоге видны всем. Цены личных панелей, образцов и дополнительных материалов сохраняются только в этом браузере.
Ортақ каталогты тек магазин ийеси өзгерте алады. Жеке панельлер, үлгилер ҳәм қосымша материаллардың баҳалары тек усы браузерде сақланады.|Umumiy katalogni faqat do‘kon egasi o‘zgartira oladi. Shaxsiy panellar, namunalar va qo‘shimcha materiallar narxlari faqat shu brauzerda saqlanadi.|Общий каталог может изменять только владелец магазина. Цены личных панелей, образцов и дополнительных материалов сохраняются только в этом браузере.
Ортақ каталог|Umumiy katalog|Общий каталог
Жеке панельлер|Shaxsiy panellar|Личные панели
Қосымша материаллар|Qo‘shimcha materiallar|Дополнительные материалы
Профильлерди есаплаў|Profillarni hisoblash|Учесть профили
Профиль узынлығы, м|Profil uzunligi, m|Длина профиля, м
Бириктириўши профиль (H), сум|Biriktiruvchi profil (H), so‘m|Соединительный профиль (H), сум
Ишки мүйеш профили, сум|Ichki burchak profili, so‘m|Внутренний угол, сум
Шет профили (F), сум|Chet profili (F), so‘m|Торцевой профиль (F), сум
Желимди есаплаў|Yelimni hisoblash|Учесть клей
Бир қап желим, сум|Bir qop yelim, so‘m|Упаковка клея, сум
Бир қап желим, м²|Bir qop yelim, m²|На упаковку клея, м²
Үлги панельлер ҳәм рейкалар|Panel va reyka namunalari|Образцы панелей и реек
Баҳаны ямаса өлшемди тексериң.|Narx yoki o‘lchamni tekshiring.|Проверьте цену или размер.
Баҳалар тек ашық жобада өзгерди. Браузерге сақланбады.|Narxlar faqat ochiq loyihada o‘zgardi. Brauzerda saqlanmadi.|Цены изменены только в открытом проекте и не сохранены в браузере.
Панельди өзгертиў|Panelni o‘zgartirish|Изменить панель
Жәрияланған өзгерислер ҳәммеге көринеди.|E’lon qilingan o‘zgarishlar hammaga ko‘rinadi.|Опубликованные изменения видны всем.
Атын ҳәм баҳасын тексериң.|Nomi va narxini tekshiring.|Проверьте название и цену.
Магазин ийесиниң аккаунты менен қайта кириң.|Do‘kon egasi hisobi orqali qayta kiring.|Войдите снова в аккаунт владельца магазина.
Бул панель басқа жерде өзгерген. Каталогты жаңалап, қайта көриң.|Bu panel boshqa joyda o‘zgartirildi. Katalogni yangilab, qayta urinib ko‘ring.|Эта панель изменилась. Обновите каталог и повторите попытку.
Бул панель каталогта жоқ.|Bu panel katalogda yo‘q.|Этой панели нет в каталоге.
Сүўретти, атын ҳәм баҳасын тексериң.|Surat, nom va narxni tekshiring.|Проверьте фото, название и цену.
Каталог пенен байланыс орнатылмады. Қайта урынып көриң.|Katalogga ulanib bo‘lmadi. Qayta urinib ko‘ring.|Не удалось подключиться к каталогу. Попробуйте ещё раз.
Магазин ийесиниң аккаунты менен кириң.|Do‘kon egasi hisobi orqali kiring.|Войдите в аккаунт владельца магазина.
Магазин ийеси ретинде кирдиңиз|Do‘kon egasi sifatida kirdingiz|Вы вошли как владелец магазина
Бурынғы панельлер|Avvalgi panellar|Ранее добавленные панели
Белгиленген панельлердиң сүўретлери, атлары ҳәм баҳалары силтемеси бар ҳәр кимге көринеди.|Tanlangan panellar suratlari, nomlari va narxlari havolaga ega bo‘lgan har kimga ko‘rinadi.|Фотографии, названия и цены выбранных панелей увидят все, у кого есть ссылка.
Жүкленип атыр|Yuklanmoqda|Загрузка
Баҳа көрсетилмеген|Narx ko‘rsatilmagan|Цена не указана
Панель ортақ каталогтан алынды.|Panel umumiy katalogdan olib tashlandi.|Панель удалена из общего каталога.
Каталог жаңаланды. Өзгерислер ҳәммеге көринеди.|Katalog yangilandi. O‘zgarishlar hammaga ko‘rinadi.|Каталог обновлён. Изменения видны всем.
Кеминде бир панельди белгилең.|Kamida bitta panelni belgilang.|Выберите хотя бы одну панель.
Дизимнен алып таслаў|Ro‘yxatdan olib tashlash|Убрать из списка
Сүўретлер жүкленип атыр|Suratlar yuklanmoqda|Загрузка фотографий
Сүўретлер ашылмады. JPG ямаса PNG форматында жүклең.|Suratlar ochilmadi. JPG yoki PNG formatida yuklang.|Не удалось открыть снимки. Загрузите файлы JPG или PNG.
Ашылмаған файллар|Ochilmagan fayllar|Не удалось открыть
Баҳасын тексериң ямаса бос қалдырың.|Narxni tekshiring yoki bo‘sh qoldiring.|Проверьте цену или оставьте поле пустым.
122 × 300 см. Баҳаны бос қалдырыўға болады. Сүўретлер ҳәм баҳалар силтемеси бар ҳәммеге көринеди.|122 × 300 sm. Narxni bo‘sh qoldirish mumkin. Suratlar va narxlar havolaga ega bo‘lgan barchaga ko‘rinadi.|122 × 300 см. Цену можно не указывать. Снимки и цены увидят все, у кого есть ссылка.
122 × 300 см. Баҳаны бос қалдырыўға болады. Бул сүўретлер тек усы браузерде сақланады.|122 × 300 sm. Narxni bo‘sh qoldirish mumkin. Suratlar faqat shu brauzerda saqlanadi.|122 × 300 см. Цену можно не указывать. Снимки сохранятся только в этом браузере.
Бөлек|Qism|Секция
4 көринисти сақлаў|4 ko‘rinishni saqlash|Сохранить 4 вида
Бамбук|Bambuk|Бамбук
Жойбар усы браузерде сақланды.|Loyiha shu brauzerda saqlandi.|Проект сохранён в этом браузере.
Сақланбады. Браузердеги бос орынды тексериң.|Saqlanmadi. Brauzerda bo‘sh joyni tekshiring.|Не удалось сохранить. Проверьте свободное место в браузере.
Жойбарды алмастырыў|Loyihani almashtirish|Сменить проект
Сақланбаған өзгерислер жоғалады.|Saqlanmagan o‘zgarishlar yo‘qoladi.|Несохранённые изменения будут потеряны.
Усы браузердеги жойбарлар|Shu brauzerdagi loyihalar|Проекты в этом браузере
Сақланған жойбар жоқ.|Saqlangan loyihalar yo‘q.|Сохранённых проектов нет.
Жойбарды өшириў|Loyihani o‘chirish|Удалить проект
Бөлектиң ени жүдә киши.|Qism eni juda kichik.|Секция слишком узкая.
Бөлмениң аты|Xona nomi|Название комнаты
Жоқары шеп|Yuqori chap|Сверху слева
Жоқары оң|Yuqori o‘ng|Сверху справа
Төменги оң|Pastki o‘ng|Снизу справа
Төменги шеп|Pastki chap|Снизу слева
Каталогтан өзгертиң|Katalogdan o‘zgartiring|Измените в каталоге
Үлги баҳалар|Namuna narxlar|Пример цен
4 дийўал|4 devor|4 стены
Бөлмениң ортасында турып, ҳәр дийўалды туўрыдан сүўретке түсириң. Фотоларды саат тили бойынша жайластырың.|Xona o‘rtasida turib, har bir devorni ro‘paradan suratga oling. Suratlarni soat yo‘nalishida joylashtiring.|Встаньте в центре комнаты и снимите каждую стену прямо перед собой. Расположите снимки по часовой стрелке.
Дийўаллар|Devorlar|Стены
4 фотоны алмастырыў|4 suratni almashtirish|Заменить 4 фото
Галереядан таңлаў|Galereyadan tanlash|Выбрать из галереи
Орын алмастырыў|Joyini almashtirish|Поменять местами
Панель фотосын қосыў|Panel suratini qo‘shish|Добавить фото панели
Үй фотолары усы браузерде өңленеди. Усы жерден қосылған панельлер де тек сизге көринеди.|Uy suratlari shu brauzerda qayta ishlanadi. Bu yerda qo‘shilgan panellar faqat sizga ko‘rinadi.|Фотографии обрабатываются в этом браузере. Добавленные здесь панели видны только вам.
Дизайн жасаў|Dizayn yaratish|Создать дизайн
Үлги панельлер|Panel namunalari|Образцы панелей
Сизиң панельлериңиз|Panellaringiz|Ваши панели
Алды менен панель фотосын қосыңыз ямаса үлгини таңлаң.|Avval panel suratini qo‘shing yoki namunani tanlang.|Сначала добавьте фото панели или выберите образец.
Каталог|Katalog|Каталог
Авто|Avto|Авто
Программа панельлерди реңине қарай өзи таңлайды.|Dastur panellarni rangiga qarab tanlaydi.|Программа подберёт панели по цвету.
Таңланған панель төрт дийўалға да қойылады.|Tanlangan panel to‘rtta devorga ham qo‘yiladi.|Выбранная панель будет на всех четырёх стенах.
Төрт фотоны бирден ямаса бос орынлар санына сәйкес таңлаң.|To‘rtta suratni birdan yoki bo‘sh joylar soniga mos tanlang.|Выберите четыре фото сразу или по числу пустых мест.
Панель жүкленип атыр|Panel yuklanmoqda|Загрузка панели
Фото жүкленип атыр|Surat yuklanmoqda|Загрузка фото
Панель|Panel|Панель
Сүўрет ашылмады. JPG, PNG ямаса WebP форматын таңлаң.|Rasm ochilmadi. JPG, PNG yoki WebP tanlang.|Снимок не открылся. Выберите JPG, PNG или WebP.
Панельлер таңланып атыр|Panellar tanlanmoqda|Подбор панелей
Фото ямаса панель ашылмады. Басқа сүўретти таңлап көриң.|Surat yoki panel ochilmadi. Boshqa rasmni tanlab ko‘ring.|Фото или панель не открылись. Выберите другой снимок.
Сүўретти ашыў мүмкин болмады.|Rasmni ochib bo‘lmadi.|Не удалось открыть фото.
Басқа вариант|Boshqa variant|Другой вариант
Дүзетиў|Tuzatish|Исправить
Каталогтағы панельлер|Katalogdagi panellar|Панели из каталога
4 фото|4 surat|4 фото
Сүўретти басып, панельди өзгертиң ямаса «Дүзетиў» арқалы шегин туўрылаң.|Siz panelni almashtirish uchun suratni bosing yoki «Tuzatish» orqali devor chegarasini belgilang.|Нажмите на фото, чтобы сменить панель, или выберите «Исправить», чтобы уточнить границу.
Дизайн таярланып атыр…|Dizayn yaratilmoqda…|Создание дизайна…
Сүўрет жүкленбеди. Қайта көриң.|Rasm yuklanmadi. Qayta urinib ko‘ring.|Снимок не загрузился. Повторите попытку.
Автодизайн|Avtodizayn|Автодизайн
Панельлер таңланып атыр…|Panellar tanlanmoqda…|Подбор панелей…
Панель ашылмады. Каталогты тексериң.|Panel ochilmadi. Katalogni tekshiring.|Панель не открылась. Проверьте каталог.
Жойбарды сақлаў|Loyihani saqlash|Сохранить проект
Жойбар аты|Loyiha nomi|Название проекта
Жойбар атын киритиң.|Loyiha nomini kiriting.|Введите название проекта.
Жойбар сақланды|Loyiha saqlandi|Проект сохранён
Жойбар усы әсбаптың браузеринде сақланады.|Loyiha shu qurilma brauzerida saqlanadi.|Проект сохранится в браузере этого устройства.
Көшермесин сақлаў|Nusxasini saqlash|Сохранить копию
Еле жойбар сақланбаған|Hali saqlangan loyiha yo‘q|Пока нет сохранённых проектов
Панель аты|Panel nomi|Название панели
Данасы, сум|Dona narxi, so‘m|Цена за штуку, сум
Кейин киритиўге болады|Keyin kiritish mumkin|Можно указать позже
Баҳа, сум|Narx, so‘m|Цена, сум
Баҳа бирлиги|Narx birligi|Единица цены
Алып таслаў|Olib tashlash|Убрать
Жәриялаў|E’lon qilish|Опубликовать
Сақланбаған өзгерислер бар|Saqlanmagan o‘zgarishlar bor|Есть несохранённые изменения
Даўам етсеңиз, соңғы өзгерислер өшеди.|Davom etsangiz, oxirgi o‘zgarishlar yo‘qoladi.|Если продолжить, последние изменения не сохранятся.

Айырым материаллар жүкленбеди. Каталогты тексериң.|Ayrim materiallar yuklanmadi. Katalogni tekshiring.|Часть материалов не загрузилась. Проверьте каталог.
Көринис ашылмады. Өлшемлерди тексериң.|Ko‘rinish ochilmadi. O‘lchamlarni tekshiring.|Не удалось открыть вид. Проверьте размеры.
Шептен|Chapdan|Слева
Полдан|Poldan|От пола
Өлшемлерди тексериң.|O‘lchamlarni tekshiring.|Проверьте размеры.
Өлшем сәйкес келмейди. Дийўал, бөлек ҳәм ойықларды тексериң.|O‘lcham mos emas. Devor, qismlar va teshiklarni tekshiring.|Размер не подходит. Проверьте стену, секции и проёмы.
Бул бөлекти тағы бөлиў мүмкин емес.|Bu qismni yana bo‘lib bo‘lmaydi.|Эту секцию нельзя разделить ещё раз.
Даўам етиў|Davom etish|Продолжить
`;
 for (const row of (labels+extra).trim().split('\n')) if(row){
  const [kaa,uz,ru]=row.split('|');book.set(kaa,{uz,ru})
 }
 function part(s,lang){
  if(book.has(s))return book.get(s)[lang]||s;
  const uz=lang==='uz';
  let m;
  if(m=s.match(/^(\d+) панель қосылды\. Дизайн ушын төменнен таңлаң\.$/))return uz?m[1]+' ta panel qo‘shildi. Dizayn uchun quyidan tanlang.':'Добавлено панелей — '+m[1]+'. Выберите нужную ниже.';
  if(m=s.match(/^(Қосыў|Жәриялаў) (\(\d+\))$/))return part(m[1],lang)+' '+m[2];
  if(m=s.match(/^(\d+) панель қосылды$/))return uz?m[1]+' ta panel qo‘shildi':'Добавлено панелей — '+m[1];
  if(m=s.match(/^(\d+) панель ҳәммеге көринеди\.$/))return uz?m[1]+' ta panel hammaga ko‘rinadi.':'Панелей в общем доступе — '+m[1]+'.';
  if(m=s.match(/^(\d+) панель жәрияланды\. (.+)$/))return (uz?m[1]+' ta panel e’lon qilindi. ':'Опубликовано панелей — '+m[1]+'. ')+part(m[2],lang);
  if(m=s.match(/^(\d+)-дийўал(ды таңлаў|дың фотосын қосыў)?$/)){
   const label=uz?m[1]+'-devor':'Стена '+m[1];
   return !m[2]?label:m[2]==='ды таңлаў'?(uz?label+'ni tanlash':'Выбрать стену '+m[1]):
    (uz?label+' suratini qo‘shish':'Добавить фото стены '+m[1])
  }
  if(m=s.match(/^(\d+)-дийўал, (\d+)-бөлек$/))return uz?m[1]+'-devor, '+m[2]+'-qism':'Стена '+m[1]+', секция '+m[2];
  if(m=s.match(/^(\d+)-дийўалдың фотосын таңлаў$/))return uz?m[1]+'-devor suratini tanlash':'Выбрать фото стены '+m[1];
  if(m=s.match(/^(\d+)-фотоны алып таслаў$/))return uz?m[1]+'-suratni olib tashlash':'Убрать фото '+m[1];
  if(m=s.match(/^(\d+)-дийўал анықланып атыр$/))return uz?m[1]+'-devor aniqlanmoqda':'Распознавание стены '+m[1];
  if(m=s.match(/^([\d, ]+)-дийўал шегин тексериң\. (.+)$/))return (uz?m[1]+'-devor chegarasini tekshiring. ':'Проверьте границы стен '+m[1]+'. ')+part(m[2],lang);
  if(m=s.match(/^Бөлек (\d+)$/))return uz?m[1]+'-qism':'Секция '+m[1];
  if(m=s.match(/^(\d+)-бөлме$/))return uz?m[1]+'-xona':'Комната '+m[1];
  if(m=s.match(/^(\d+)-дийўал\. (.+)$/))return part(m[1]+'-дийўал',lang)+'. '+part(m[2],lang);
  if(m=s.match(/^(Панельлер|Рейкалар|Профиль) ([\d\s,.]+)$/))return part(m[1],lang)+' '+m[2];
  if(m=s.match(/^([\d\s×,.-]+) (м²|мм|м|см|сум|дана)( \/ (?:м²|дана))?$/))
   return m[1]+' '+part(m[2]+(m[3]||''),lang);
  if(m=s.match(/^(Үлги баҳалар|Каталогтан өзгертиң) (.+)$/))return part(m[1],lang)+' '+part(m[2],lang);
  return s
 }
 function translate(raw,lang){
  if(!raw||!['ru','uz'].includes(lang))return raw;
  if(raw.includes('\n'))return raw.split('\n').map(s=>translate(s,lang)).join('\n');
  const s=raw.trim();if(!s)return raw;
  if(s.startsWith('Клиент · '))return raw.replace('Клиент',part('Клиент',lang));
  const value=book.get(s)?.[lang]||s.split(' · ').map(bit=>part(bit,lang)).join(' · ');
  const at=raw.indexOf(s);return raw.slice(0,at)+value+raw.slice(at+s.length)
 }
 const records=new WeakMap(),observers=new WeakMap();
 const attrs=['placeholder','title','aria-label','alt'];
 function update(node,key,value,lang){
  let memo=records.get(node);
  const old=memo?.[key];
  const raw=old&&old.display===value?old.raw:value;
  const display=translate(raw,lang);
  if(value===display)return;
  if(!memo){memo=Object.create(null);records.set(node,memo)}
  memo[key]={raw,display};
  if(key==='data')node.data=display;
  else node.setAttribute(key,display)
 }
 function localize(root,lang='kaa'){
  if(!root||typeof document==='undefined'||!document.createTreeWalker)return;
  if(!['uz','ru'].includes(lang))lang='kaa';
  const existing=observers.get(root);existing?.disconnect();
  const owner=root.ownerDocument||document;
  function visit(node){
   const el=node.nodeType===3?node.parentElement:node;
   if(!el||el.nodeType!==1||el.closest('textarea,script,style,[contenteditable="true"],[translate="no"],[data-no-lang],svg'))return;
   if(node.nodeType===3){
    if(!node.data.trim()||el.matches('input,option[value^="p:"],[data-st="pick"][data-key^="p:"] span,.transferRow b,.sb-dochead + p'))return;
    if(el.matches('.sb-dochead b')&&node.data!=='Бамбук панель'&&!records.has(node))return;
    if((el.matches('option')&&el.parentElement?.dataset.sel==='rooms'||el.matches('.stPrintRoom h2,.sb-doc h4,[data-sbpanel="cuts"] h4'))&&!/^\d+-бөлме$/.test(node.data)&&!records.has(node))return;
    if(el.matches('.stCatRow strong,.sb-product b')){
     const src=el.closest('.stCatRow,.sb-product')?.querySelector('img')?.getAttribute('src');
     if(src&&!/(?:^|\/)(?:lux|tx)\d+\.webp(?:\?|$)/.test(src))return
    }
    update(node,'data',node.data,lang)
   }else if(node.nodeType===1){
    for(const a of attrs)if(node.hasAttribute(a)){
     if(a==='title'&&node.matches('[data-st="pick"][data-key^="p:"]'))continue;
     update(node,a,node.getAttribute(a),lang)
    }
   }
  }
  function scan(node){
   visit(node);if(node.nodeType!==1)return;
   const walker=owner.createTreeWalker(node,5);while(walker.nextNode())visit(walker.currentNode)
  }
  scan(root);root.lang=lang==='kaa'?'kaa-Cyrl':lang;
  if(lang==='kaa'||typeof MutationObserver==='undefined'){observers.delete(root);return}
  const obs=new MutationObserver(changes=>{
   for(const change of changes){
    if(change.type==='childList'){for(const n of change.addedNodes)if(root.contains(n))scan(n)}
    else if(root.contains(change.target))visit(change.target)
   }
  });
  obs.observe(root,{characterData:true,childList:true,subtree:true,attributes:true,attributeFilter:attrs});
  observers.set(root,obs)
 }
 localize.text=translate;
 return localize
})();
