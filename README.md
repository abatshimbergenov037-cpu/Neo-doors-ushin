# Neo Doors — esikler katalogı (flipbook)

**Onlayn katalog:** https://neodoors-uz.github.io/

**Esik videoları (Reels / Stories):** https://neodoors-uz.github.io/videolar/

**Onlayn dúkan (sebet hám buyırtpa):** https://neodoors-uz.github.io/dukan/ — Telegram bot @neodoors_dukan_bot ashatuǵın núsqa: https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/dukan/

**PDF katalog:** https://neodoors-uz.github.io/neo-doors-katalog.pdf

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

## Sawda esap — dúkan esabı (`esap/`)

Dúkannıń ishki programması: satıw (kassa), sklad, qarızlar (nasiya), rasxodlar hám esabat. Tek dúkan ushın — klientlerge arnalǵan sayt emes.

**Sayttaǵı nusqa (iBox menen):** https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/esap/ — «Sklad» betleriniń qasında; iBox-qa usı jerde kiriledi. Maǵlıwmat sol brauzerdiń ózinde saqlanadı (rezerv nusqa alıp turıń). Jańalaw: `esap/` fayllarınıń `gh-pages` tarmaǵındaǵı `esap/` papkasına kóshiriliwi; sol jerdegi `index.html`-de `esap.css`, `katalog.js`, `esap.js` siltemelerine `?v=<commit>` qosıladı (sayt fayllardı 10 minut saqlaydı — usısız jańa nusqa dárhal ashılmaydı).

**Programma (Claude ishinde):** https://claude.ai/artifact/H1iVGK3oKru8Ed9sJzTyje — Claude akkauntıńız arqalı ashıladı. Maǵlıwmat bulıtta saqlanadı: telefon hám kompyuterde birdey kórinedi. Kassirdi qosıw ushın joqarıdaǵı «Share» arqalı oǵan **Contributor** huqıqın beriń. Tek «Viewer» bolǵan adam hesh nárseni kórmeydi.

- **Bas bet** — búgingi satıw, kassadaǵı naqd pul, qarızlar, usı ay taza payda, skladtaǵı tovar bahası, sońǵı 14 kún grafigi, az qalǵan tovarlar
- **Satıw** — tovardı basıw (yamasa kodın jazıp Enter), sanı hám baxasın ózgertiw, shegirme; tólew: Naqd / Karta / Ótkeriw / Qarızǵa. Qarızǵa satılsa — klient atı, telefonı, aldın tólemi hám múddeti; «30% aldın, 6 ay» túymesi nasiya shártin ózi toltıradı. Ornatıw, jetkiziw sıyaqlı xızmetler «+ Xızmet / basqa» menen. Satılǵannan keyin chek: kóshiriw, Telegram arqalı jiberiw, qaytarıw
- **Tovarlar** — alıw hám satıw baxası, skladtaǵı sanı, ólshem birligi (dana, kg, m, m², komplekt…), «az qaldı» eskertiwi. «Neo Doors katalogınan 71 model» túymesi katalogtaǵı barlıq esiklerdi bir basıwda qosadı. «Tovar keldi (kirim)» skladqa qosadı, kirim tariyxı saqlanadı
- **iBox qarızları** — sayttaǵı nusqada (Claude'tan tısqarı) iBox-qa login hám parol menen kiriledi (yamasa usı brauzerde «Sklad» betine kirilgen bolsa, sol kiriw alınadı). «Qarızlar» betinde iBox-taǵı qarızlar kórinedi: **Bizge qarız** (iBox «Должники») hám **Biz qarızdarmız** (iBox «Кредиторы») — atı, telefonı, aqırǵı tólem kúni, qarız swm hám $ boyınsha bólek; izlew, eń úlken qarız joqarıda. **Hár dúkan bólek:** dúkanlar — iBox skladları (Ак Дукан, ДЕКОР КАРДАР, Центр Дверей…). Dúkannıń qarızı — sol skladtan tólenbegen satıwlar (iBox «Отгрузки»), klienttiń iBox-taǵı haqıyqıy qarızına sáykeslengen: klient bólek tólese, tólem eń eski satıwlardan baslap esaplanadı. Hesh bir dúkannıń satıwına baylanıspaǵan qarız «Dúkansız» bóliminde. «Barlıq dúkanlar» saylanǵanda hár dúkannıń jámi qarızı bir kestede, dúkan túymesin bassańız tek sol dúkannıń qarızları hám tólenbegen satıwları kórinedi. **Satıw sánesi** túymesi (Búgin, Keshe, Sońǵı 7 kún, Usı ay, Ótken ay, Usı jıl yamasa qálegen eki sáne) — sol kúnleri nasiyaǵa satılıp, ele tólenbegen satıwlar hár dúkan boyınsha. **Qarız kúni** túymesi (Keshe, 7 / 30 kún aldın, Ótken ay aqırı, Ótken jıl aqırı yamasa qálegen kún) — iBox ózi esaplaǵan sol kúngi haqıyqıy qarız (iBox «На дату» súzgishi), búgingi menen salıstırıp. Ashılǵanda hám 5 minutta bir ret ózi jańalanadı. Bas bette de «Qarızlar (iBox)» hám eń kóp qarızlar kórinedi. Programma iBox-tan tek oqıydı (qarızlar, satıw, kassa, rasxod), iBox-qa hesh nárse jazbaydı. Aldınǵı nusqa iBox-tan júklegen sklad tovarları programma ashılǵanda ózi óshiriledi (satıwlar saqlanadı). Claude ishinde bet basqa saytqa jibere almaydı — onda «iBox qarızları» túymesi sayttaǵı nusqaǵa jiberedi
- **iBox: kúndelik satıw hám rasxod** — «Esabat» betiniń «iBox: satıw, rasxod» bóliminde (sayttaǵı nusqada ashılǵanda ózi saylanadı). Dáwir: Búgin, Keshe, Sońǵı 7 kún, Usı ay, Ótken ay, Usı jıl yamasa qálegen eki sáne. Kórinedi: **Taza payda** (jalpı payda − rasxodlar), **Satıw**, **Jalpı payda** (marja hám ózine túsiwi), **Rasxodlar** (iBox rasxod statyaları boyınsha, mısalı Аренда, ayliq), kúnler boyınsha diagramma, **Dúkanlar boyınsha** keste (hár iBox skladınıń satıwı, paydası, úlesi; skladsız satıw «Dúkansız»), **Kúnler boyınsha** keste (hár kúnniń satıwı, paydası, rasxodı, taza paydası; 62 kúnnen uzaq dáwirde — aylar boyınsha) hám **Satılǵan tovarlar**. Dúkan túymesin bassańız tek sol dúkannıń satıwı hám paydası (iBox rasxodlardı dúkanlarǵa bólmeydi). Kúndi bassańız — sol kúnniń ózi. Maǵlıwmat iBox esabatlarınan: satıw hám payda — `report/profitability` (iBox sazlawında eski esabat qosılǵan bolsa — `report/profitability/share`), rasxodlar — `report/profit-and-loss/v2`. Ótken kúnler usı brauzerde saqlanadı (12 saat), búgin hám keshe 5 minutta bir jańalanadı, «Jańalaw» hámmesin qayta aladı. Bas bette «Búgingi satıw (iBox)» kórinedi. Claude ishinde «iBox satıwı» túymesi sayttaǵı nusqaǵa jiberedi.
- **iBox: kassa, satıw hám rasxod** — menyudaǵı «Kassa» beti (sayttaǵı nusqada; Claude ishinde bul túyme burınǵıday «Rasxod»). Joqarıda úsh bólim: **Kassa**, **Satıw**, **Rasxod** (tórtinshisi — «Usı programma», qoldan jazılǵan rasxodlar). Dáwir úshewine ortaq: Búgin (ashılǵanda), Keshe, Sońǵı 7 kún, Usı ay, Ótken ay, Usı jıl yamasa qálegen eki sáne. Hár bólimniń astında qısqa túsindirme bar.
  - **Kassa** — úsh san: **Kassalarda házir bar** (swm hám $ bólek), **Kirdi**, **Shıqtı**. **Kassalar** kestesi: hár kassaǵa qansha kirdi, shıqtı hám házir qansha bar; «Tolıq esap» túymesi — basında + kirdi − shıqtı ± ótkeriw = házir (ótken dáwirde — aqırında). **Kassalar arası ótkeriw, valyuta almastırıw hám qaldıqtı dúzetiw kirim-shıǵımǵa qosılmaydı**; ótkeriwdiń eki tárepi dizimde bir qatar («Kassa A → Kassa B»). Kassanı bassańız — tek sol kassa. **Pul qayaqtan keldi** / **Pul qayda ketti**, **Kúnler boyınsha** (kirdi, shıqtı, artıp qaldı; 62 kúnnen uzaq dáwirde aylar), **Hár bir tólem** dizimi: izlew (tabılǵanlardıń jámi menen), Barlıǵı / Kirdi / Shıqtı / Ótkeriw, **Excel CSV**.
  - **Satıw** — iBox «Отгрузки» (`document/shipment`, `filters.date`; qoralama hám biykar etilgenler kirmeydi, qaytarılǵanı shegerilgen): **Satıldı**, **Tólendi**, **Tólenbegen**; dúkanlar hám kúnler boyınsha keste; **Hár bir satıw** dizimi (klient, №, dúkan, juwaplı, «tólendi» / «tólenbegen» belgisi), izlew, Tólengen / Tólenbegen súzgishi, **Excel CSV**.
  - **Rasxod** — kassadan haqıyqatında shıqqan pul (ótkeriwsiz): **Tólendi** jámi; **Ne ushın** (iBox aqsha baǵdarı), **Kimge**, **Kim tóledi** (iBox «Ответственный», bolmasa hújjetti jazǵan adam) yamasa **Kassa** boyınsha jolaqlar — atın bassańız, tómende tek sol boyınsha tólemler hám **jámi tólendi**; izlew atı, baǵdarı hám eskertpe boyınsha isleydi (mısalı «рустик»); **Excel CSV**. iBox payda-zıyan esabatı boyınsha rasxodlar — tómende jabıq bólimde.
  - Maǵlıwmat: házirgi qaldıq — `dashboard/dashboard/cashbox-stock` (bolmasa `report/by-cashbox/stock`), sol kúngi qaldıq — `report/by-cashbox/stock` (`filters.date`), tólemler — `report/by-payment/movement-by-cashbox` (4000 tólemge shekem), satıwlar — `document/shipment`. Tek oqıw; kassa 2 minutta, satıw 5 minutta bir ózi jańalanadı.
  - **Esabat → Dúkanlar boyınsha** kestesinde hár dúkan ushın satıw hám paydadan basqa **Naq**, **Plastik** (bar bolsa — **Bank**) hám **Rasxod** kórinedi: usı dáwirde dúkan kassalarına kirgen hám olardan shıqqan pul (ótkeriwsiz). Tólem túri — iBox kassasınıń tólem túrinen (`finance/cashbox` → `payment_type`), bolmasa kassa atınan («пл», «пластик», «Uzcard», «терминал», «банк»…). Kassa dúkanǵa atı boyınsha baylanadı («ДЕКОР КАРДАР Склад» ↔ «Декор нак», «Декор пл»); qaysı kassalar esaplanǵanı dúkan atınıń astında jazıladı, hesh bir dúkanǵa sáykes kelmegen kassalar — hár biri óz atı menen bólek qatarda. Kesteniń astında **Rasxodtı kim qıldı**: kassadan pul shıǵarǵan adamlar hám hár biriniń jámi; atın bassa — «Kassa → Rasxod» bóliminde sol adamnıń hár bir tólemi.
  - **Dúkan túymeleri** — «Kassa» bóliminiń basında hár dúkan ushın bir túyme: **Satıldı** (neshe zat hám summası — iBox payda esabatınan sklad boyınsha), **Naq kirdi**, **Plastik kirdi** (bar bolsa — Bank), **Rasxod** hám **Kassada házir**. Túymeni bassa — bettiń qalǵanı (sanlar, kassalar kestesi, hár bir tólem) tek sol dúkannıń kassaları boyınsha; qayta bassa — barlıǵı.
  - **Túymeniń ishi** — dúkan túymesindegi qatardı (Satıldı, Naq kirdi, Plastik kirdi, Rasxod, Kassada házir) bassa, astında ishi ashıladı: hár bir tólem (kimge, ne ushın, qaysı kassadan), satılǵan tovarlar yamasa dúkannıń kassaları. Dúkan atın bassa — pútkil bet sol dúkan boyınsha.
  - **Rasxod — ne ushın** — dúkannıń «Rasxod» qatarın bassa, joqarıda «Ne ushın» dizimi (túrleri boyınsha summa; birewin bassa — tek sonıń tólemleri), hár bir tólemde «Ne ushın: túri — eskertpe» jazıladı.
  - **Túyme jańa telefonda da turadı** — adamnıń atı sol brauzerde eslenedi; ele eslenbegen bolsa (jańa telefon, bas ekrannan ashıw), at iBox qarızlar diziminen, bolmasa sońǵı 90 kúnniń tólemlerinen tabıladı (kúnine bir ret).
  - **Adamnıń qarızı** — joqarıdaǵı adam túymesinde (mısalı Rustik) iBox-taǵı qarızlar diziminen «Bizge qarızı» hám «Oǵan beresimiz» kórinedi.
  - **Telefonda** — dúkan túymesindegi hár san óz aldına úlken basılatuǵın plitka; ashılǵan ishi ekranǵa ózi keledi hám «Jabıw» joqarıda jabısıp turadı; kestelerde sanlar «atı shepte, sanı ońda» qatarları bolıp shıǵadı, bos («—») qatarlar kórsetilmeydi.
  - **Joqarıdaǵı tez túyme** — «Kassa» hám «Rasxod» bólimleriniń basında, dáwir túymeleriniń astında: adamnıń atı hám usı dáwirde oǵan tólengen pul; bassa — «Rasxod» bóliminde tek sol adamǵa tólengen tólemler. Atında «рустик» bar kontragent ózi qoyıladı; basqa adamdı «Rasxod → Kimge» bóliminde atın basıp, «Joqarıǵa túyme qılıw» arqalı qosıw (yamasa «Joqarıdan alıw») múmkin — usı qurılmada saqlanadı.
  - Dáwir basındaǵı qaldıq tólemler menen salıstırıp tekseriledi (basında + qozǵalıs = aqırında); iBox sol kúngi qaldıqtı bermese, búgin pitetuǵın dáwirde házirgi qaldıqtan keri esaplanadı. Ótkeriw aldın baǵdar atı boyınsha («Перемещение», «Обмен валют»), keyin juplıq boyınsha (waqtı, valyutası, summası birdey, hár qıylı kassadaǵı shıǵım hám kirim), keyin iBox baǵdar kodı (`system_code` 9, 10, 12, 13) boyınsha tanıladı. Bas bette «Kassalarda házir (iBox)» kórinedi.
- **Qarızlar** — kimde qansha qarız, múddeti ótkenler qızıl, tólem qabıllaw, dápterdegi eski qarızlardı kóshiriw
- **Rasxod** — ijara, aylıq, transport, kommunal hám basqalar, ay boyınsha
- **Esabat** — búgin / keshe / 7 kún / ay / jıl yamasa qálegen dáwir: satıw, ózine túsiwi, jalpı hám taza payda, pul qalay túskeni, eń kóp satılǵan tovarlar, barlıq chekler; Excel ushın CSV
- **Sazlawlar** — dúkan atı, telefon, mánzil (chekte kórinedi), nasiya shártleri, rezerv nusqa (JSON) alıw hám tiklew

Fayllar: `esap/index.html`, `esap/esap.css`, `esap/esap.js`, `esap/katalog.js` (71 model, `js/items.js` faylınan). Telefonnıń bas ekranına programma sıyaqlı qoyıw ushın: `esap/manifest.webmanifest` hám belgiler (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`) — olar da `gh-pages`-tegi `esap/` papkasına kóshiriledi. Claude'tan tısqarı ashılsa (mısalı `python3 -m http.server` → `http://localhost:8000/esap/`), maǵlıwmat sol brauzerdiń ózinde saqlanadı. `tools/pages.sh` hám `tools/deploy.py` bul papkanı dúkan saytına shıǵarmaydı.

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
