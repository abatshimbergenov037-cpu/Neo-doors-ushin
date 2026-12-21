# Neo Doors — esikler katalogı (flipbook)

**Onlayn katalog:** https://neodoors-uz.github.io/

**Esik videoları (Reels / Stories):** https://neodoors-uz.github.io/videolar/

**Onlayn dúkan (sebet hám buyırtpa):** https://neodoors-uz.github.io/dukan/ — Telegram bot @neodoors_dukan_bot ashatuǵın núsqa: https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/dukan/

**PDF katalog:** https://neodoors-uz.github.io/neo-doors-katalog.pdf

**Esabat (iBox esabatları: payda-ziyan, qarızlar, barlıq magazinler):** https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/esabat/

Sayt GitHub Pages'te turadı: [neodoors-uz/neodoors-uz.github.io](https://github.com/neodoors-uz/neodoors-uz.github.io) repozitoriyi, `main` tarmaǵı. Burınǵı mánziller — https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/ hám https://neodoors-katalog.netlify.app.

Betleri kitaptaǵıday aylanatuǵın onlayn katalog. Ishinde [neodoorsl.netlify.app](https://neodoorsl.netlify.app/) saytındaǵı barlıq 71 model bar:

- **Sirtqi esikler** — 20 model
- **Ishki esikler** — 51 model: Rossiya krashenye, Eko shpon, Mestnye krashenye, Bella, Skinovyy

Katalog 84 betten turadı. **Hár bir bette bir esik**: úlken súwret, jaqınnan kórinisi, atı, seriyası, sıpatlaması hám kesteshe (Kodı / Túri / Seriya / Baxası). Sonday-aq muqaba, biz haqqımızda, mazmunı, hár seriyanıń kórsetkish beti, buyırtpa beriw, baylanıs hám artqı muqaba bar.

## Imkaniyatlar

- Betti tıshqan menen tartıp yamasa telefonda sıpırıp aylandırıw (3D bet búkleniwi hám dawısı)
- Kompyuterde eki bet (kitap), telefonda bir bet kórinisi
- Tómengi panel: úlkeytiw, kishi betler jolaǵı, mazmunı, avtomat aylandırıw, bet nomerin jazıp ótiw (`30-31/84`), dawıs, bólisiw, tolıq ekran
- Izlew (joqarıdaǵı qutı): model atı yamasa nomeri boyınsha
- Bólisiw aynası: QR kod, Telegram / WhatsApp / Facebook hám siltemeni kóshiriw
- Esikti basqanda úlken súwret hám baylanıs telefonları
- Hár esik betinde «▶ Video» túymesi: sol esiktiń 16 sekundlıq videosı ashıladı (esik 5 rakursta)
- Joqarıdaǵı «Videolar» hám «PDF júklep alıw» túymeleri
- Hár bettiń óz siltemesi bar: `index.html#bet-16`

## Onlayn dúkan (`dukan/`)

Marketpleys sıyaqlı dúkan beti: kategoriyalar, izlew (latın hám kirill háripleri menen), saylanǵanlar, sebet hám buyırtpa beriw. Klient esikti saylaydı (ólshemin jazıwı yamasa «ólshewshi ólshep beredi» dep qaldırıwı múmkin), atın, telefonın hám mánzilin jazadı hám **«Telegram arqalı jiberiw»** túymesin basadı. Telegram dúkannıń akkauntı menen ashıladı, buyırtpa teksti (nomeri, esikler, siltemeleri, ólshemi, klient maǵlıwmatları) tayın jazılıp turadı — klient tek «Jiberiw» basadı.

**Hesh qanday sazlaw kerek emes.** Buyırtpalar `dukan/config.js` ishindegi `telegram` nomerine keledi (házir `+998908973377`). Basqa akkauntqa kelsin deseńiz, onı ózgertiń: telefon nomeri (`'+998901234567'`) yamasa Telegram atı (`'neo_doors'`). Telegramda «Who can find me by my number» (Nomerim boyınsha kim taba aladı) — **Everybody** bolıwı kerek, bolmasa Telegram atın jazıń.

- `dukan/index.html`, `dukan/shop.css`, `dukan/shop.js` — dúkan beti
- `dukan/config.js` — telefon, mánzil, jumıs waqtı, jetkizip beriw, buyırtpa keletuǵın Telegram
- `netlify/functions/order.js` — qálesez: avtomat bot (tómende)
- Modeller `js/items.js` faylınan alınadı (katalog penen birdey). Baxa qoyıw ushın modeldiń qatarına `"price": 1250000` qosıń — dúkanda da, katalogta da kórinedi. Baxa joq bolsa «soraw boyınsha» jazıladı.

### Dúkandı Telegram ishinde ashıw (bot túymesi)

Dúkan Telegram Mini App bolıp ta isleydi: bottıń tómengi shep múyeshinde «Dúkan» túymesi boladı, basqanda dúkan Telegramnıń ishinde ashıladı. Buyırtpa beriw, «Artqa» túymesi isleydi, klienttiń atı ózi toltırıladı.

1. Telegramda **@BotFather** ashıp `/newbot` jazıń. Botqa at beriń (mısalı `Neo Doors`), keyin `bot` penen tawsılatuǵın username (mısalı `neodoors_dukan_bot`).
2. `/mybots` → botıńızdı saylań → **Bot Settings** → **Menu Button** → **Configure menu button**.
3. Siltemeni jiberiń: `https://neodoors-uz.github.io/dukan/` (házir bot burınǵı mánzildi ashadı — `https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/dukan/`, ol da isleydi)
4. Túyme atın jiberiń: `Dúkan`

Bolǵanı. Bottıń siltemesin (`t.me/neodoors_dukan_bot`) kanal, Instagram profili yamasa storislerge qoyıń.

Qálesez, botqa súwret hám jazıw:
- `/setuserpic` → botıńızdı saylań → `telegram/bot-avatar.jpg` súwretin jiberiń
- `/setdescription` → «Neo Doors — Nókistegi esikler dúkanı. Sirtqi hám ishki esiklerdiń 71 modeli. Tómendegi «Dúkan» túymesin basıp, esikti saylań hám buyırtpa beriń.»
- `/setabouttext` → «Neo Doors esikler dúkanı, Nókis. +998 90 897 33 77»

### Qálesez: avtomat Telegram bot

Bot jalǵansa, klient Telegramǵa ótpeydi — «Buyırtpanı jiberiw» basqanda buyırtpa esiklerdiń súwretleri menen tuwrıdan-tuwrı sizdiń Telegramıńızǵa bot arqalı keledi.

1. Telegramda **@BotFather** ashıp `/newbot` jazıń, botqa at beriń. BotFather **token** beredi.
2. Jańa botıńızdı ashıp **Start** basıń.
3. **@userinfobot** ashıp Start basıń — ol `Id: 123456789` dep jazadı.
4. Netlify: **neodoors-katalog → Project configuration → Environment variables**: `TG_TOKEN` (token) hám `TG_CHAT` (Id) qosıń.
5. Saytqa qayta deploy etiń. Tekseriw: `https://neodoors-katalog.netlify.app/.netlify/functions/order` → `"telegram":"configured"`.

Bot jalǵanbaǵansha dúkan ózi Telegram siltemesi rejiminde isleydi.

## Esabat (`esabat/`)

iBox'tan alınǵan esabatlardı bir jerde kórsetetuǵın programma. iBox'ta esabattı Excel (.xlsx) yamasa CSV etip júklep alıń hám programmaǵa salıń (bir neshe fayldı birden salıwǵa boladı):

- **Анализ продаж** — hár tovardıń túsimi, ózindik bahası, paydası yamasa ziyanı, marjası; ziyanǵa satılǵan tovarlar bólek
- **Прибыли и убытки**, **Расходы** — shıǵınlar hám taza payda; shıǵındı qolda da qosıwǵa boladı
- **Долги / Взаиморасчеты** — klientlerdiń bizge qarızı hám bizdiń postavshiklerge qarızımız
- **Анализ остатков** — skladta qansha tovar bar hám olardıń bahası

Hár bir magazin bólek hám barlıǵı birge kórinedi. Hár summanıń qasında ekinshi valyutadaǵı shaması turadı (`4 950 000 сум ≈ 404 $`), dollar kursı sazlawlarda. Fayllar tek usı qurılmada (brauzerde) saqlanadı, hesh qayaqqa jiberilmeydi. Telefonǵa ornatıwǵa boladı, internetsiz de ashıladı.

**iBox'tan ózi alıw.** Saytta «iBox-қа жалғаў» túymesin basıp, iBox logini hám paroli menen bir ret kiriń (parol saqlanbaydı, tek iBox bergen tokeni usı qurılmada qaladı; usı qurılmada Sklad programmasına kirgen bolsańız, sol kiriw ózi qollanıladı). Programma `neodoors.ibox.io` saytınan tek oqıydı, hesh nárse jazbaydı:

- `report/profitability` — hár tovardıń túsimi, ózindik bahası, paydası (hár sklad/magazin bólek)
- `report/profit-and-loss/v2` — shıǵınlar, basqa kirisler hám taza payda
- `outlet/client/debtors`, `outlet/supplier/creditors` — klient hám postavshik qarızları (iBox saytındaǵıday 500 qatardan bet-bet alınadı; klientler dizimine klient, postavshik hám ekewi de bolǵanlar, postavshikler dizimine postavshik hám klientler kiredi). Súzgish penen bos yamasa qáte kelse, súzgishsiz qayta soraladı; dizimdegi kópshilik belgisi kútilgenniń kerisi bolsa (+/−), belgi awdarıladı. iBox qarızlardı magazinge bólmeydi, sonlıqtan olar barlıq magazinler boyınsha kórsetiledi
- `document/shipment` — hár magazinniń (sklad) tólenbegen hám jartılay tólengen satıwları (`payment_state` 4 hám 3, `shipment_details.warehouse.id`); «Қарызлар» betinde «Магазинлер бойынша — клиентлердиң қарызы» bólimi hám magazin tańlanǵanda sol magazinniń klientleri. Sklad súzgishi islemese (hámme skladta birdey), magazinlerge bólinbeydi. Klient satıwdan keyin kassaǵa bólek tólese, iBox satıwdı «tólenbegen» dep qaldıradı — sonlıqtan bul qarızlar klienttiń haqıyqıy qaldıǵına (`outlet/client/debtors`) sáykeslenedi: tólemler eń eski satıwlardan baslap esapqa alınadı, qaldıǵı joq klient dizimnen shıǵadı
- `report/outlet-report/mutual-settlement` («Взаиморасчёты», `filters: {outlet: 1, balance: 2}`) — hár klienttiń jámi alǵanı (`debt`), bergeni (`payment`) hám búgingi qaldıǵı (`balance`); «Қарызлар» dizimindegi «Алған · Берген» qatarı. `outlet/client/debtors` alınbasa, qarızlar dizimi usınnan dúziledi
- `outlet/client/act` (akt sverki, `filters: {counter_party_id, currency_id}`) — klientti basqanda onıń hár hújjeti: aldı / berdi / qaldıq; valyuta id `core/currency`-den
- `dashboard/dashboard/daily-statistic` — iBox bas betindegi «Должники» hám «Кредиторы» jámleri; «Қарызлар» betinde salıstırıw ushın, dizim alınbasa — ornına kórsetiledi
- `report/days-in-stock/by-product` — skladtaǵı qaldıq
- `report/profitability/by-employee`, `report/profitability/by-outlet` — hár satıwshı hám hár klient boyınsha túsim hám payda («Сатыўшылар», «Клиентлер» betleri)
- `report/profitability` hár kún (jıl tańlansa — hár ay) ushın bólek — «Күнлер» betindegi diagramma hám keste; ótken kúnler qurılmada 12 saat saqlanadı, qayta jańalaǵanda tek keshe hám búgin soraladı
- `dashboard/dashboard/cashbox-stock` hám `report/by-payment/movement-by-cashbox` — hár kassadaǵı házirgi qaldıq hám dáwir ishindegi kirim-shıǵım («Касса» beti)

Bul tórt bet tek iBox'tan alınadı hám barlıq magazinler boyınsha kórsetiledi. Dizim súzgishleri (`filters`) iBox saytınıń ózindegidey JSON qatar bolıp jiberiledi.

Dáwir tańlanadı (búgin, keshe, usı ay, ótken ay, usı jıl yamasa óz dáwiriń); maǵlıwmat 15 minut sayın ózi jańalanadı. Bir bólimdi alıw múmkin bolmasa (ruqsat joq, t.b.), eskertiw shıǵadı hám sol bólimdi Excel arqalı salıwǵa boladı. Sazlawlardaǵı «Соңғы жаңалаў — ҳәр бөлим» dizimi hár bólimnen neshe qatar kelgenin yamasa iBox qanday qátelik qaytarǵanın kórsetedi.

- `esabat/report.js` — esabat túrin tanıw (satıw, qarız, payda-ziyan, shıǵın, sklad) hám baǵanalardı oqıw
- `esabat/parse.js` — Excel/CSV oqıw (sklad programmasınıń parse.js núsqası)
- `esabat/ibox.js` — iBox'qa kiriw hám esabatlardı alıw (tek oqıw sorawları)
- `esabat/app.js`, `esabat/esabat.css`, `esabat/index.html` — programmanıń ózi; `esabat/demo.js` — mısal maǵlıwmat
- `esabat/sw.js` — internetsiz ashılıwı ushın; fayllar ózgerse, `sw.js` ishindegi `V` hám `index.html` ishindegi `?v=` sanın birge úlkeytiń

Saytqa shıǵarıw (gh-pages tarmaǵına tek `esabat/` salınadı, basqa betlerge tiyilmeydi):

```bash
bash tools/esabat-pages.sh --dry-run
bash tools/esabat-pages.sh
```

## Islep shıǵarıw

Sayt statik, tek buyırtpa ushın bir Netlify funkciyası bar. **Diqqat:** [app.netlify.com/drop](https://app.netlify.com/drop) betine súyrep taslaǵanda funkciya júklenbeydi — buyırtpa Telegramǵa barmay qaladı. Sonıń ushın Netlify CLI menen jaylastırıń:

```bash
npx netlify-cli deploy --prod --dir . --functions netlify/functions
```

Saytqa shıǵarıw — GitHub Pages (tiykarǵı mánzil):

```bash
bash tools/pages.sh --dry-run   # ne ózgeretuǵının kóriw
bash tools/pages.sh             # neodoors-uz.github.io ǵa jiberiw, 1–2 minuttan keyin saytta
```

Netlify (burınǵı mánzil, tek ózgergen fayllar júklenedi):

```bash
python3 tools/deploy.py --dry-run          # tekseriw
python3 tools/deploy.py                    # neodoors-katalog saytın jańalaw
python3 tools/deploy.py --fetch-videos     # jańa sessiyada: videolar/ házirgi saytdan alınadı
python3 tools/deploy.py --site ATÍ --create  # basqa akkauntta jańa sayt
```

`videolar/` hám `neo-doors-katalog.pdf` gitte joq (úlken fayllar). PDF'ti `node tools/pdf.js` jasaydı. Netlify'diń biypul tarifinde hár deploy 15 kredit aladı (ayına 300 kredit), sonlıqtan ózgerislerdi jıynap, bir ret shıǵarǵan maqul.

Lokal kóriw ushın:

```bash
python3 -m http.server 8000
```

Keyin brauzerde `http://localhost:8000` ashıń.

## Fayllar

- `index.html` — kóriwshi (toolbar, panel, súwret aynası); joqarıdaǵı «Onlayn buyırtpa» túymesi dúkanǵa aparadı
- `css/catalog.css` — dizayn
- `js/items.js` — modeller dizimi (atı, sıpatlaması, súwreti)
- `js/catalog.js` — betlerdi jasaw hám kitap basqarıwı
- `js/vendor/page-flip.browser.js` — [StPageFlip](https://github.com/Nodlik/StPageFlip) 2.0.7, MIT litsenziyası
- `js/vendor/qrcode.js` — [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4, MIT litsenziyası
- `instagram/` — Instagram ushın storis hám post súwretleri, jazıw teksti (saytqa kirmeydi)
- `telegram/` — Telegram botınıń súwreti (saytqa kirmeydi)
- `tools/videos/` — esik videoların jasaytuǵın skriptler (tómende qarań)
- `tools/pdf.js` — katalogtıń PDF núsqasın jasaydı
- `tools/pages.sh` — saytqa shıǵarıw (GitHub Pages, neodoors-uz.github.io)
- `tools/deploy.py` — saytqa shıǵarıw (Netlify)
- `tools/esabat-pages.sh` — Esabat programmasın saytqa shıǵarıw (gh-pages, tek `esabat/`)
- `esabat/` — Esabat programması (joqarıda qarań)
- `img/doors/` — esik súwretleri, `img/thumbs/` — olardıń kishi núsqaları, `img/logo.webp` — logotip

Jańa model qosıw ushın súwretti `img/doors/` papkasına (kishi núsqasın `img/thumbs/` papkasına) salıp, `js/items.js` faylına bir qatar qosıń — betler avtomat túrde qayta dúziledi.

## PDF katalog

```bash
node tools/pdf.js   # → neo-doors-katalog.pdf (84 bet, ~11 MB)
```

Onlayn katalogtıń betlerin birme-bir PDF betlerine saladı: tekst vektor (anıq hám izlewge boladı), telefon nomeri basılatuǵın silteme, mazmunı hám kórsetkish betlerindegi qatarlar PDF ishindegi betke alıp baradı. Telegram / WhatsApp arqalı jiberiw yamasa basıp shıǵarıw ushın. Fayl gitke kirmeydi — saytqa shıǵarıwdan aldın skriptti iske túsiriń.

## Esik videoları

Hár bir modelge 16 sekundlıq vertikal video (1080×1920, 30 kadr/s, H.264, muzıka menen), esik 5 rakursta. Kartochka ústindegi 5 noqat qaysı rakurs ekenin kórsetedi.

1. **Esik tolıq** — ashıq fon, artında jılısıp turǵan qızıl lenta, joqarıda «NEO DOORS / MODEL № NN», kursiv atama (kodı), astında sıpatlaması; súwret ásten jaqınlasadı.
2. **Qaptaldan kórinis** — kamera esikti oń tárepten aylanıp, aldına qaray ótedi.
3. **Dekor hám reń** — esiktiń joqarı bólimi, tómennen joqarıǵa qaraǵanday; kamera ásten tómen túsedi.
4. **Tutqası jaqınnan** — kamera esik tutqasına (qulıpqa) jaqınlasadı: «Zamanagóy tutqa» / «Sanlı qulıp».
5. **Interyerde** — shep tárepten, kamera keńeyip bólmeni kórsetedi.
6. **Juwmaqlawshı kadr** — logotip, telefon, mánzil, @neo_doors hám «Tolıq katalog — profildegi siltemede».

Hár esiktiń bir ǵana súwreti bar, rakurslar sol súwretten alınadı. Esik tegis bolǵanı ushın onı qaptaldan kóriw — súwrettiń perspektiva túrlendiriwi (`compose.py`, `yaw` / `pitch`), sonlıqtan kórinis tábiyiy shıǵadı; biraq artqı tárepi yamasa qalıńlıǵı kórinbeydi. Haqıyqıy basqa rakurslar ushın hár esiktiń 4–5 súwreti kerek.

Sahnalar ońnan shepke jılısıp almasadı. Muzıka — óz muzıkamız (`music.py` jazadı, basqa birewdiń treki joq), ótiwlerde «whoosh» dawısı bar.

```bash
node tools/videos/make.js          # 71 videonıń hámmesi
node tools/videos/make.js 1 19 32  # tek usı modeller
```

**Barlıq esikler bir videoda** (shama menen 2 min 43 s): muqaba → hár seriyanıń bası (atı, model sanı, súwretler) → hár esik 2 sekundtan (kamera tutqaǵa qaray jaqınlasadı) → juwmaqlawshı kadr. Sahnalar muzıkanıń taktına (120 BPM) saylanǵan.

```bash
node tools/videos/katalog.js       # → videolar/neo-doors-katalog.mp4
```

- `tools/videos/make.js` — hár esiktiń óz videosı
- `tools/videos/katalog.js` — tolıq katalog videosı
- `tools/videos/lib.js` — ulıwma bólimler: qatlamlardıń HTML úlgileri (tekst, lenta, sońǵı kadr), Playwright, ffmpeg, júklep alıw beti
- `tools/videos/compose.py` — hár kadrdı jıynaydı (kamera háreketi, qaptaldan kórinis, sahna almasıwı)
- `tools/videos/music.py` — fon muzıkası (120 BPM), takt jobası boyınsha (`make.js` 16 sekundlıǵın jazadı)
- `tools/videos/handles.json` — hár súwrette esik tutqasınıń ornı
- `tools/videos/boxes.json` — hár súwrette esiktiń (ramkası menen) ornı; jańa model qosılsa, ekewine de qosıń

Kerek: Node + Playwright (Chromium), Python 3 + Pillow + numpy + scipy + pyloudnorm, ffmpeg. Nátiyje `videolar/` papkasına túsedi (`neo-doors-NN.mp4`, posterler hám júklep alıw beti `videolar/index.html`). Bul papka gitke kirmeydi — saytqa shıǵarıwdan aldın skriptti iske túsiriń.
