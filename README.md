# Neo Doors — esikler katalogı (flipbook)

**Onlayn katalog:** https://neodoors-uz.github.io/

**Esik videoları (Reels / Stories):** https://neodoors-uz.github.io/videolar/

**Onlayn dúkan (sebet hám buyırtpa):** https://neodoors-uz.github.io/dukan/ — Telegram bot @neodoors_dukan_bot ashatuǵın núsqa: https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/dukan/

**PDF katalog:** https://neodoors-uz.github.io/neo-doors-katalog.pdf

Sayt GitHub Pages'te turadı: [neodoors-uz/neodoors-uz.github.io](https://github.com/neodoors-uz/neodoors-uz.github.io) repozitoriyi, `main` tarmaǵı. Burınǵı mánziller — https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/ hám https://neodoors-katalog.netlify.app.

**Sklad programması (iBox qaldıqları):** https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/sklad/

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
- `sklad/` — iBox sklad qaldıqların kóriw programması (tómende qarań)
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

## Sklad programması (`sklad/`)

iBox-taǵı «Отчеты → Анализ остатков» esabatın qolaylı kóriw ushın programma. Maǵlıwmattı eki jol menen aladı:

- **iBox-qa jalǵaw** — iBox logini hám parolı menen bir ret kiriledi, sońınan tovarlar iBox-tan ózi alınadı: programma ózi jańalanadı: ashılǵanda hám betke qaytqanda (aqırǵı jańalaw 1 minuttan eski bolsa) hám ashıq turǵanda hár 2 minutta. Aralıqtı sazlawlarda «Ózi jańalaw» bóliminen ózgertiwge boladı (1, 2, 5, 15 minut yamasa óshirilgen — tek «Házir jańalaw» túymesi). Bet kórinbey turǵanda (basqa bette, ekran óshik) iBox-qa soraw jiberilmeydi; jańalanǵanda qıdırıw, ashıq tovar hám bettegi orın buzılmaydı. Parol saqlanbaydı, brauzerde tek kiriw belgisi (token) saqlanadı; birneshe filial bolsa, filial tańlanadı. «Ózgerisler» bul jaǵdayda búgingi qaldıqtı aldınǵı kúnniń aqırǵı jańalawı menen salıstıradı. Birneshe sklad bolsa, esabat hár sklad ushın da bólek alınadı: joqarıda «Barlıq skladlar / Sklad 1 / Sklad 2 …» tańlawı shıǵadı, tovar aynasında «Skladlar boyınsha» bólistiriw kórinedi, «Kategoriyalar» betinde «Sklad» boyınsha toparlawǵa boladı.
- **Fayl** — iBox-tan Excel (.xlsx) yamasa CSV etip júklep alınǵan fayl (yamasa iBox betinen kóshirilgen keste).

**Satıwshılar ushın nusqa** — `sklad/satiw.html` («Bahalar»): tek tovar sanı hám satıw bahası kórinedi, ózindik baha hám jámi summalar joq. Satıw bahası iBox «Ожидаемая выручка» baǵanasınan alınadı (filial sazlawındaǵı `default_sale_price_type` baha túri boyınsha; sazlawlarda basqa baha túrin tańlawǵa boladı), sanına bólinedi. Bul nusqaǵa bólek kiriledi, maǵlıwmatı bólek saqlanadı (`satiw.` / `neo-satiw`), telefonda ózindik baha saqlanbaydı.

**Tek kóriw** — «Bahalar» betine tek kóriw ruxsatı bar iBox akkauntı menen kiriledi. Kiriwde hám hár jańalawda programma `user/info` → `access` ruxsatların tekseredi: `list`, `view`, `report.*` sıyaqlı kóriw ruxsatlarınan basqa birewi bolsa (`create`, `edit`, `delete`, `set-status…`) yamasa akkaunt superadmin bolsa, kiriw qabıl etilmeydi, token iBox-ta da óshiriledi (`user/logout`). Akkauntqa keyin jazıw ruxsatı berilse, keyingi jańalawda bet jabıladı. Satıwshıǵa iBox-ta bólek paydalanıwshı ashıp, oǵan tek «Просмотр» belgilengen rol beriń («Анализ остатков» esabatı jetkilikli). Iyesiniń óz qurılması: usı brauzerde «Склад» betine kirilgen bolsa, «Bahalar» hám «Esikler» sol kiriwdi ózi aladı (tekseriwsiz, sebebi token bul qurılmada onsız da bar); bul betten shıǵıw «Склад»tı shıǵarmaydı, iyesi «Склад»tan shıqsa, bul betler de jabıladı. Iyesi bul betlerge óz akkauntı (jazıw ruxsatı bar) menen kirse, kiriw qabıl etilmeydi (token iBox-ta óshiriledi), biraq astında «Ийеси болып кириў (бул мениң қурылмам)» túymesi shıǵadı: ol formadaǵı login hám parol menen usı qurılmada «Склад» betine kiredi (parol saqlanbaydı), keyin bul bet hám basqa betler sol kiriwdi aladı. Bul túymeni satıwshınıń telefonında basıwǵa bolmaydı — satıwshıǵa bólek tek kóriw akkauntı kerek.

**Satıwshıǵa parolsiz kiriw (silteme hám QR)** — «Склад» beti → ⚙ Sazlawlar → «Сатыўшыға паролсиз кириў». Iyesi satıwshınıń iBox-taǵı **tek kóriw** akkauntınıń login hám parolın bir ret jazadı hám qaysı bet ashılatuǵının tańlaydı (Barlıq tovarlar, Esikler, Laminat, Dekor A-Bazar, Basqa tovarlar, Bahalar). Programma iBox-qa kiredi, akkaunttıń ruxsatların tekseredi hám arnawlı silteme (`…/barliq.html#k=…`) hám QR jasaydı. Onday akkaunt bolmasa, iyesi **óz akkauntı** menen de jasay aladı: akkaunt iBox-ta ózgeris kirite alatuǵın bolsa, programma aldın eskertiw kórsetedi (siltemedegi gilt penen texnikalıq bilimi bar adam programmanı aylanıp ótip iBox-ta ózgeris kiritiwi yamasa ózindik bahanı kóriwi múmkin) hám «Túsindim» belgisin soraydı; belgisiz silteme jasalmaydı, jańa token iBox-ta birden jabıladı. Belgi qoyılsa, siltemege `w:1` belgisi jazıladı hám satıwshı betleri bul siltemeni qabıl etedi — programma bári bir tek oqıydı (tek GET), ózindik baha kórsetilmeydi. Belgisi joq siltemede yamasa parol menen kiriwde ózgeris kirite alatuǵın akkaunt burınǵıday qabıl etilmeydi. Dizimde bunday siltemeler «өзгерте алатуғын аккаунт» dep belgilenedi. Uzın siltemede QR tómen qáte-dúzetiw dárejesinde (L) hám pútin pikselli modullar menen sızıladı — kamera ańsat oqısın. Siltemede tek iBox tokeni turadı, parol joq; `#` keyingi bólim serverge jiberilmeydi. QR brauzerdiń ózinde jasaladı (`sklad/qrcode.js` — qrcode-generator 1.4.4, MIT). Satıwshı QR-dı skanerlese, bet parolsiz ashıladı; silteme adres qatarınan alıp taslanadı (Telegram sıyaqlı qosımsha ishinde qaladı — «Chrome / Safari-de ashıw» sonda da kirsin). Satıwshı betleriniń kiriw aynasında «Сатыўшы сілтемеси менен кириў» maydanı bar: iPhone-da ekranǵa qosılǵan programma Safari-den bólek saqlaydı, sonda siltemeni usı jerge qoyıw jetedi. Token hár jańalawda tekseriledi (jazıw ruxsatı berilse, bet jabıladı). Berilgen siltemeler iyesiniń qurılmasında dizim bolıp turadı: «QR» — qayta kórsetiw, «Өшириў» — token iBox-ta jabıladı (`user/logout`), silteme endi islemeydi. Silteme — bul kiriw: onı alǵan hár kim parolsiz tovar sanı hám satıw bahasın kóredi, sonlıqtan tek óz satıwshıńızǵa jiberiń. Bul bette fayl júklew hám kesteni qoyıw joq — maǵlıwmat tek iBox-tan.

**Esikler** — `sklad/esik.html` («Есиклер»): «Bahalar» betiniń tek esikler bólimi. Tek mına kategoriyalar kórinedi, hár biri bólek túyme (usı tártipte): ДВЕРИ НАРУЖНЫЕ, ДВЕРИ МЕЖ-КОМ, ЗАМОК, ЗАЩЕЛКА, ПЕТЛЯ, КОРОБКА, НАЛИЧНИК, ПЛАНКА, ДОБОР, ПЕНА. Kategoriya atı bóleklep tanıladı (`ЗАМКИ`, `ЗАЩЁЛКИ`, `ПЕНА МОНТАЖНАЯ`, `КОРОБКА МЕЖ-КОМ` → korobka hám t.b.; kategoriya bos bolsa — tovar toparı boyınsha). Atında «защелка» bar tovar basqa kategoriyada tursa da (mısalı, «ФУРНИТУРА») ЗАЩЕЛКА túymesine túsedi. Basqa tovarlar bul bette joq. Tek bas sklad kórinedi («Нукус главный склад»): sklad atında «главный» / «основной» hám «Нукус» sózleri boyınsha tabıladı, basqa skladlar hám skladlar boyınsha bólistiriw bul bette joq; atı boyınsha tabılmasa yamasa basqa sklad kerek bolsa, sazlawlarda «Склад» bóliminen tańlanadı (usı qurılmada saqlanadı). Bul bette «Ózgerisler» bólimi joq (aldıńǵı júklew menen salıstırıw, «Ózgergenler» filtri hám +/− belgileri kórsetilmeydi; «Bahalar» betinde bar). Tek sanı hám satıw bahası; kiriwi hám maǵlıwmatı «Bahalar» beti menen bir (`satiw.` / `neo-satiw`), sonlıqtan tek kóriw ruxsatı bar akkaunt kerek. iBox-ta bul kategoriyalar tabılmasa, bet iBox-taǵı kategoriyalar dizimin kórsetedi.

«Esikler» beti endi «Laminat» betindey: «Hámmesi» túymesi joq, bet ashılǵanda tovarı bar birinshi kategoriya (ádette ДВЕРИ НАРУЖНЫЕ) tańlanadı. ДВЕРИ НАРУЖНЫЕ, ДВЕРИ МЕЖ-КОМ, КОРОБКА yamasa НАЛИЧНИК tańlansa, astında firma túymeleri shıǵadı — iBox-taǵı «Бренд» boyınsha (álipbe tártibinde; brendi jazılmaǵanlar — «Basqa firma», eń aqırında); firma qatarınıń basında «Ҳәммеси» túymesi bar — basılsa, kategoriyadaǵı hámme firmalardıń tovarları kórinedi, dizim firma boyınsha bólinedi (firma atı basılsa, sol firma tańlanadı); «Ҳәммеси» basqa kategoriyaǵa ótkende hám qayta ashqanda saqlanadı. Ádette tovarı bar birinshi firma óz-ózinen tańlanadı. iBox-ta bul kategoriyada brend hesh jazılmaǵan bolsa, firma túymeleri shıqpaydı. ДВЕРИ НАРУЖНЫЕ hám ДВЕРИ МЕЖ-КОМ-da firma astında — ólshem túymeleri (КОРОБКА hám НАЛИЧНИК-ta ólshem túymeleri joq). Ólshem tovar atınan tabıladı.

- **ДВЕРИ НАРУЖНЫЕ (temir esik)** — tolıq, santimetr, «40х200» sıyaqlı: eni × biyikligi, bir túrge keltiriledi: `860×2050`, `2050х860`, `86×205`, `960/2050`, `960*2050`, `2,05×0,86` (metr) → «86×205», «96×205»; sannıń artındaǵı tárep háribi (`860L`, `960R`, `860Л`, `960П`) da oqıladı. Biyikligi 206–210 bolsa 205 dep alınadı (`960×2100` hám `960×2050` — bir ólshem «96×205»). Eni 200 sm-ge shekem: eki qaptallı esikler `1500х2400`, `150*240` → «150×240». Atında tek eni bolsa, biyikligi 205 dep alınadı (`960`, `96 см`, `860L` → «96×205», «86×205»). Temir esiktiń eni 80 sm-den kem bolmaydı, sonlıqtan atındaǵı `70` sıyaqlı sanlar (qalıńlıq, model) ólshem dep alınbaydı.
- **ДВЕРИ МЕЖ-КОМ** — firma astında ólshem túymeleri, bir túrde, santimetr: `40х200`, `2000х700`, `700*2000`, `0,7×2,0` → «40×200», «70×200»; atında tek eni bolsa, biyikligi 200 dep alınadı (`ПГ 80`, `70 см`, `800мм` → «80×200», «70×200»); bunday tek san 5-ke bólinetuǵın bolsa ǵana eni dep alınadı (60, 65, 70 …), sonda `Эмаль 64`, `66` sıyaqlı model nomerleri ólshem bolıp shıqpaydı. Birdey ólshem qalay jazılsa da bir túymede boladı; biyikligi basqa bolsa (`80×210`), solay qaladı. Dizim ólshem boyınsha toparlanadı.

- **Портика** — bólek kategoriya emes: ДВЕРИ МЕЖ-КОМ ishinde óz firma túymesi «Портика». Atında, iBox «Бренд»-inde, kategoriyasında yamasa toparında «Портика» (`Портика`, `Portika`, `Portica`, latın-kirill aralas jazılsa da) bolǵan tovarlardıń firması «Портика» boladı. iBox-ta Portika bólek kategoriya bolsa (mısalı «ПОРТИКА»), onıń esikleri ДВЕРИ МЕЖ-КОМ-ǵa, al коробка, наличник, добор hám t.b. — atı boyınsha óz kategoriyasına túsedi (atında «дверь» yamasa «полотно» bolsa — hámme waqıt esik).
- **Мардан Эмаль** — Портика sıyaqlı óz aldına firma túymesi, Мардан Дорс túymesiniń qasında. Atında, «Бренд»-inde, kategoriyasında yamasa toparında «Мардан» / «Мардон» / «Mardan» / «Mardon» hám «эмаль» / «змаль» / «замаль» / «emal» yamasa modelleri **308** (`Мардан 308`; `3080` emes), **3 көз** (`3 коз`, `3көз`, `3-коз`, `3 кўз`, `3 ko'z`, `3 глаз`; `2 коз`, `13 коз` emes), **Астана**, **Сафура** bolǵan tovarlar (esikler, коробка, наличник, ...) usı jerge túsedi; Мардан Дорс-tıń basqa tovarları óz firmasında qaladı. **66** hám **64** modelleri (`Эмаль 66`, `Эмаль 64`, `66.64`) «эмаль» dep jazılsa da Мардан Дорс-ta qaladı. Basqa firmalardıń «эмаль», «308», «3 көз», «Астана», «Сафура» esikleri óz firmasında qaladı.

Ólshemi tabılmaǵanlar — «Basqa». Atlarda ólshem hesh tabılmasa, ólshem túymeleri shıqpaydı. Dizimde tovarlar ólshem boyınsha toparlanadı. ЗАМОК, ПЕТЛЯ, ПЛАНКА, ДОБОР hám ПЕНА-da firma/ólshem túymeleri joq. Tańlaw qayta ashqanda saqlanadı (óz-ózinen tańlanǵan firma da, sonıń ushın model/ólshem tańlawı joǵalmaydı).

**Laminat** — `sklad/laminat.html` («Ламинат»): «Esikler» betindey, tek úsh kategoriya: ЛАМИНАТ, ПОДЛОЖКА, ПЛИНТУС (hár biri bólek). Kategoriya yamasa tovar toparı atı boyınsha tanıladı, latın háripleri menen jazılsa da (`plintus`, `laminat`); aldın plintus hám podlojka tekseriledi («ПЛИНТУС ДЛЯ ЛАМИНАТА» — plintus), «ламинированный» (mısalı, «ДВЕРИ ЛАМИНИРОВАННЫЕ») laminat bolıp esaplanbaydı. Tek bas sklad, «Ózgerisler» joq, tek sanı hám satıw bahası; kiriwi hám maǵlıwmatı «Bahalar» beti menen bir. Bul bettiń sklad hám kategoriya tańlawı «Esikler» betinen bólek saqlanadı. Tańlanǵan skladta bul tovarlar bolmasa, bet olar bar skladlardı kórsetip, tańlawdı usınadı.

ЛАМИНАТ túymesi basılsa, astında firma túymeleri shıǵadı: **Kronostar**, **Egger**, **Eurohome**, **PRO26+** (hám bar bolsa «Basqa firma»). Firma tańlansa — ólshem túymeleri: **7×31, 7×32, 8×31, 8×32, 8×33** (qalıńlıǵı mm × klası; PRO26+ hám «Basqa firma» ushın tek bar ólshemler, mısalı PRO26+ — tek «8×33 фаска»); fáskalı tovarlar bólek túyme bolıp shıǵadı («8×33 фаска»), basqa ólshemler (mısalı, 12×34) hám ólshemi tabılmaǵanlar («Basqa») bar bolsa ǵana kórinedi. Bos ólshem túymesi sur boladı. Firma hám ólshem tovar atınan tanıladı:
- firma: `Kronostar`, `Кроностар`, `Кронастрат`; `Egger`, `Эггер`; `Eurohome`, `Euro Home`, `Еврохоум`; `pro26+`, `PRO 26+`, `ПРО26` (atında `Egger PRO26+` sıyaqlı eki firma bolsa — PRO26+; kategoriyası basqasha jazılsa da, atında PRO26 bolsa laminat dep tanıladı) (latın hám kirill háripleri aralas jazılsa da);
- ólshem: `8х32`, `8x32`, `8*32`, `8/32` yamasa bólek `8мм` hám `32кл` / `32 класс` / `класс 32`;
- fáska: `фаска`, `с фаской`, `4V`; `без фаски` — fáskasız.

«Laminat» betinde kategoriyalar qatarında «Hámmesi» joq: hámme waqıt bir kategoriya tańlanǵan boladı. ЛАМИНАТ-taǵı firma qatarınıń basında «Ҳәммеси» túymesi bar (hámme firmalar, dizim firma boyınsha bólinedi). Bet birinshi ret ashılǵanda tovarı bar birinshi kategoriya (ádette ЛАМИНАТ) hám birinshi firma (ádette Kronostar) óz-ózinen tańlanadı. Dizimde tovarlar ólshem boyınsha toparlanadı; topar atı basılsa, sol ólshem tańlanadı. Tańlaw qayta ashqanda saqlanadı; basqa kategoriyaǵa ótip qaytqanda firma qaytadan tovarı bar birinshisine ótedi. QR: `sklad/icons/qr-laminat.png`.

**Basqa tovarlar** — `sklad/basqa.html` («Басқа товарлар»): tek bas sklad (Nókis glavnıy sklad), «Esikler» hám «Laminat» betlerinde joq hámme tovarlar. Esik hám laminat bólimleri (Portika, Mardan Emal, PRO26+ da) bul betke túspeydi. Kategoriya túymeleri iBox kategoriyası boyınsha (kategoriyası jazılmaǵan bolsa — toparı boyınsha) óz-ózinen dúziledi: «БАМБУК ПАНЕЛЬ» — birinshi, qalǵanları álipbe tártibinde, «Kategoriyasız» — eń aqırında; bir kategoriya hár qıylı jazılsa («КЛЕЙ» hám «Клей»), bir túyme boladı. Kategoriya astında firma túymeleri (iBox «Бренд»; brendi joqlar — «Basqa firma»), ólshem túymeleri joq. Bas sklad «Esikler» betindegidey tabıladı (tabılmasa yamasa basqa kerek bolsa — sazlawlarda «Склад»). Tańlanǵan kategoriya atı boyınsha saqlanadı. Tek sanı hám satıw bahası, «Ózgerisler» joq; kiriwi «Bahalar» beti menen bir. Bas skladta esik hám laminattan basqa tovar bolmasa, sonı aytadı. QR: `sklad/icons/qr-basqa.png`. (Qısqa waqıt bolǵan `glavniy.html` mánzili usı betke ótedi.)

**Dekor hám A-Bazar** — `sklad/dekor.html` («Декор, А-Базар»): «Декор» hám «А-Базар» skladlarındaǵı hámme tovarlar — bambuk panel hám basqaları. Joqarıda hár sklad bólek túyme («Декор», keyin «А-Базар»); skladlar atı boyınsha tabıladı (`декор` / `decor` hám `базар` / `bazar` yamasa `бамбук` / `bambuk` sózi bar sklad, latın háripleri menen jazılsa da). Tabılmasa, bet «табылмады» dep aytıp, glavnıy skladtan basqa skladlardı túyme qılıp kórsetedi. Bul bette «Esikler» hám «Laminat» betlerindegi kategoriyalar kórsetilmeydi: esikler (ДВЕРИ НАРУЖНЫЕ, ДВЕРИ МЕЖ-КОМ, Portika, Mardan Emal), ЗАМОК, ЗАЩЕЛКА, ПЕТЛЯ, КОРОБКА, НАЛИЧНИК, ПЛАНКА, ДОБОР, ПЕНА, ЛАМИНАТ (PRO26+ da), ПОДЛОЖКА hám ПЛИНТУС. Esik dep kategoriyasında yamasa atında «дверь» / «полотно» bar tovar esaplanadı («УГОЛОК НАРУЖНЫЙ» sıyaqlı kategoriya esik emes). Sklad túymelerindegi san usı tovarlarsız. Kategoriya hám firma túymeleri «Basqa tovarlar» betindegidey (tańlanǵan skladta bar kategoriyalar ǵana). Tańlanǵan sklad hám kategoriya saqlanadı. Tek sanı hám satıw bahası; kiriwi «Bahalar» beti menen bir. QR: `sklad/icons/qr-dekor.png`.

**Barlıq tovarlar** — `sklad/barliq.html` («Барлық товарлар»): «Esikler», «Laminat» hám basqa tovarlar (Dekor, A-Bazar hám t.b.) bir bette, **hámme skladlar**. Joqarıda tórt túyme — «Ҳәммеси», «Есиклер», «Ламинат», «Басқа товарлар» (hár birinde tańlanǵan skladtaǵı tovar sanı); astında — «Barlıq skladlar» hám hár sklad bólek túyme (tovarı joq sklad ta kórinedi, sanı 0). «Barlıq skladlar» — iBox-tıń hámme skladlar boyınsha jámi qaldıǵı; sklad tańlansa — tek sol skladtıń qaldıǵı. Bólimler sol betlerdegidey isleydi: «Есиклер» — ДВЕРИ НАРУЖНЫЕ … ПЕНА, firma hám ólshem túymeleri; «Ламинат» — ЛАМИНАТ, ПОДЛОЖКА, ПЛИНТУС, firma hám ólshem; «Басқа товарлар» — esik hám laminattan basqa hámme tovarlar, iBox kategoriyası boyınsha (bambuk panel birinshi). «Ҳәммеси» — bólimlerge bólinbey, tańlanǵan skladtaǵı hámme tovarlar bir dizimde, «Bahalar» betindegidey: «Poziciya / Jámi sanı / Az qalǵan / Joq» kartochkaları, «Kategoriya / Topar / Brend» saylawları, «Kategoriyalar» betinde «Sklad» boyınsha toparlaw da bar; kategoriya, firma hám ólshem túymeleri joq. Jańa qurılmada bet «Ҳәммеси» menen ashıladı; aldın basqa bólim tańlanǵan bolsa, sol saqlanadı. Hár tovar tek bir bólimde boladı («Dekor hám A-Bazar» betindegidey: «УГОЛОК НАРУЖНЫЙ» sıyaqlı kategoriya esik emes). Tovardı basqanda «Складлар бойынша» — hár skladtaǵı sanı (basılsa, sol sklad tańlanadı). Tańlanǵan bólim, sklad, hár bólimniń kategoriyası, firması hám ólshemi saqlanadı. Tek sanı hám satıw bahası; kiriwi «Bahalar» beti menen bir. QR: `sklad/icons/qr-barliq.png`.

«Esikler», «Laminat», «Basqa tovarlar», «Dekor hám A-Bazar» hám «Barlıq tovarlar» betlerinde «Poziciya / Jámi sanı / Az qalǵan / Joq» kartochkaları joq (tek «Barlıq tovarlar» → «Ҳәммеси»de bar). «Kategoriya / Topar / Brend» saylawları hámme betlerde bar — «Bahalar» betindegidey; olar joqarıda tańlanǵan kategoriya, firma hám ólshem ishindegi tovarlardı kórsetedi. Kategoriya yamasa firma túymesi basılsa, saylawlar tazalanadı (tovarsız bos dizim bolmasın). «Kategoriyalar» betinen topar tańlansa, ol «Kategoriya» saylawında kórinedi; «Kategoriya: hámmesi» tańlansa, alınadı. Izlew, «Hámmesi / Bar / Az qalǵan / Joq» qatarı hám tártiplew de bar.

Imkaniyatları:

- Izlew (atı, artikul, kategoriya; latın «M» hám kirill «М» birdey dep esaplanadı), Kategoriya / Gruppa / Brend / Sklad filtrleri. Izlew qutısı hámme betlerde eń joqarıda turadı (`#qbar`): bólim, sklad, kategoriya hám firma túymelerinen, «Жүклеп алыў» kartochkasınan da joqarıda; tómenge aylandırǵanda ekrannıń joqarısında qaladı, filtrler qatarı onıń astında. «Kategoriyalar» bóliminde izlew kórinbeydi. Izlew bettegi barlıq tovarlar ishinen izleydi: «Esikler», «Laminat», «Basqa tovarlar», «Dekor» betlerinde tańlanǵan kategoriya, firma hám ólshemge, «Barlıq tovarlar»da tańlanǵan bólimge qaramaydı (tańlanǵan sklad saqlanadı; betke tiyisli emes tovarlar shıqpaydı). Izlew jazılıp turǵanda bólim, kategoriya hám firma qatarları jasırınadı, nátiyjeler kategoriya boyınsha bólinedi («Barlıq tovarlar»da bólinbeydi); kategoriya atın bassa — sol kategoriya ashıladı hám izlew tazalanadı. Izlew tazalansa, burınǵı tańlaw qaytadı
- **Dawıslı izlew — AI rejimi** (v59, baslanǵısh qosılǵan; aynada «AI менен түсиниў» túymesi menen óshiriledi): telefonnıń tanıwshısı qaraqalpaq tilin bilmeydi, sonlıqtan dawıs mikrofonnan jazıp alınadı (MediaRecorder, sóz tamamlanǵanda ózi toqtaydı) → Puter.js `puter.ai.speech2txt` tekstke aylandıradı (v61: biypul limit tez tawsılatuǵını kórindi — miyman akkauntta bir neshe sorawǵa ǵana jetedi; sonlıqtan ekinshi tanıwshı óshirilgen (`AI.two`), limit tawsılǵan ay yadta saqlanadı hám sol ay pitkenshe AI qayta soralmaydı; v60: eki tanıwshı qatar — OpenAI hám Gemini, til belgisi `kk`, birinshisine skladtaǵı tovar sózleri `prompt` bolıp beriledi; Claude ekewin salıstıradı hám ekranda ózi túsingen gápti kórsetedi) → `puter.ai.chat` (Claude Haiku, JSON-sxema) tovarlar dizimi ishinen keregin tańlaydı. Sanı hám bahası hámme waqıt programmadaǵı iBox maǵlıwmatınan alınadı — AI tek qaysı tovar soralǵanın anıqlaydı. Puter — NEO Studio hám Úy 3D qollanatuǵın gilтsiz xızmet: hár qurılmanıń óz (waqıtsha) akkauntı hám aylıq biypul limiti bar; limit tawsılsa yamasa qáte bolsa, sol seansta telefonnıń óz tanıwshısı (tómendegi) isleydi. Dawıs hám tovar atları Puter-ge (hám onıń AI provayderlerine) jiberiledi. Model `AI.model` (`sklad/app.js`) — biypul limit az jumsalıwı ushın Haiku; kúshlirek kerek bolsa sol jerde almastırıladı. Bul jerden haqıyqıy Puter menen sınap bolmadı (kiriw aynası ashılmaydı) — tek jasalma xızmet penen tekserildi.
- **Dawıslı juwaptaǵı sanlar** (v62): sanlar dawısqa cifr menen beriledi (`226,5`), telefon dawısı olardı óziniń ádettegi usılı menen oqıydı; burınǵı «еки жүз жигирма алты ярым» sıyaqlı sóz benen jazıw alıp taslandı (iyesiniń sorawı).
- **Dawıslı izlew — telefonnıń óz tanıwshısı** (v56–v58): izlew qutısındaǵı qızıl mikrofon túymesi. Basıp, tovardı sorań — «ламинат сегиз отыз еки неше бар?», «наличник мардан ақ неше қалды?», «декор складында бамбук панель», «баҳасы қанша?». Juwap ekranda shıǵadı (jámi sanı, hár skladtaǵı sanı, satıw bahası; bir neshe tovar tabılsa — dizim, tovardı bassa aynası ashıladı) hám dawıs penen aytıladı (dinamik túymesi menen óshiriledi). Tek usı bettegi, iBox-tan alınǵan tovarlar ishinen izleydi; bette sklad tańlanǵan bolsa — tek sol sklad, sorawda sklad atı aytılsa — sol sklad. Aldınǵı sorawdı dawam ettiriwge boladı: «оның ишинде 200 80», «қандай реңлери бар?». Sorawdı túsiniw `sklad/voice.js`-te (sırtqı kitapxanasız): soraw sózleri alıp taslanadı, sanlar sóz benen aytılsa da tanıladı (qaraqalpaqsha, qazaqsha, ózbekshe, russha), «есик» → ДВЕРИ, «қулып» → ЗАМОК, «ақ» → белый sıyaqlı sózler awdarıladı, latın hám kirill jazılıwı, qosımtalar hám bir hárip qáteler esapqa alınadı. Sóylewdi tekstke brauzerdiń ózi aylandıradı (Web Speech API: Android Chrome, iPhone Safari; internet kerek). Brauzerlerde qaraqalpaq tilin tanıw joq, sonlıqtan «Сөйлеў тили»ndegi «Қарақалпақша» (v57, baslanǵısh) eń jaqın til arqalı isleydi: aldın qazaqsha (`kk-KZ`), qurılma onı tanımasa — ózi ózbekshege (`uz-UZ`), keyin russhaǵa (`ru-RU`) ótedi hám sonı yadta saqlaydı; «Қазақша / Русский / Oʻzbekcha» qolda da tańlanadı. Qáte shıqsa, status astında qaysı til hám qáte kodı kórinedi (mısalı `kk-KZ · no-speech`); Telegram sıyaqlı qosımsha ishinde mikrofon islemeytuǵını aytıladı. **Dawıs brauzerdiń tanıw xızmetine (Google yamasa Apple) jiberiledi**; sklad maǵlıwmatı hesh jerge jiberilmeydi. Tanıw joq brauzerde sorawdı jazıwǵa boladı. v58: izlew buzıp esitilgen sózlerdi de tabadı («кроно» → «крано», «кроно стар», «8.32», «сексенлик», «қапы»), juwap qısqa — aldın jámi, keyin skladlar, keyin túrleriniń tek ayırmashılıǵı («дуб светлый — 150,5»); «Жуўап даўысы» tańlanadı (qazaq / túrk / ózbek / orıs dawısı yamasa russha juwap — qurılmada barları); «Жуўап қәте ме?» túymesi ne esitilgenin hám ne tabılǵanın tekst etip bólisedi (programmistke jiberiw ushın). Juwap interfeys tilinde aytıladı: qaraqalpaqshada sanlar da sóz benen («еки жүз жигирма алты дана»); telefonlarda qaraqalpaq dawısı joq — qazaq dawısı bar bolsa sol oqıydı, bolmasa orıs dawısı (háripler oǵan ılayıqlanadı: «жәми» → «жами»). Test: `node tools/sklad-voice-test.js`.
- Hálatı: bar / az qalǵan / joq (shegi sazlawlarda), tártiplew (atı, sanı, ózindik bahası, túsim)
- Joqarıda jámi: pozitsiya, sanı, ózindik bahası (USD + UZS, dollar kursı menen bir valyutada), kútilgen túsim
- «Kategoriyalar»: hár kategoriya / gruppa / brend boyınsha jámi
- «Ózgerisler»: jańa fayl júklengende aldınǵısı menen salıstıradı — qaysı tovar kóbeydi, azaydı, jańa keldi, dizimnen shıqtı
- Tovardı basqanda barlıq maǵlıwmatı; Excel (CSV) júklep alıw, basıp shıǵarıw (sanaw ushın bos baǵana menen)
- **Úlken ekranda (kompyuter, planshet jatqarıp, kemi 900 px) tovarlar ortada, túymeler eki qaptalda:** shepte — bólim («Barlıq tovarlar»), sklad, kategoriya, firma hám ólshem túymeleri (biri-biriniń astında, sanı oń jaqta); ońda — juwmaq kartochkaları (eki baǵanada) hám filtrler (Kategoriya, Brend, «Hámmesi / Bar / Az qalǵan / Joq», tártiplew, Excel, Basıp shıǵarıw). Tómenge aylandırǵanda eki qaptal da orında qaladı (uzın bolsa, óz ishinde aylanadı), izlew eń joqarıda. Ortada hár tovar kartochka: atı hám sanı, astında kategoriya/brend belgileri hám bahaları. «Kategoriyalar» hám «Ózgerisler» bóliminde — burınǵıday bir baǵana (`.side`, `.mid` — `display:contents`).
- **Telefonda (tik) hám kishi planshette (900 px-ten kishi) tovarlar tolıq ekranda, túymeler shetten ashılatuǵın panellerde:** izlew astında eki túyme — shepte «Склад» (túymede tańlanǵan sklad / kategoriya / firma jazıladı), ońda «Фильтр» (qosılǵan filtr sanı qızıl belgide). Shep túyme panelin shepten, oń túyme panelin ońnan shıǵaradı; panel ishinde úlken ekrandaǵı qaptal sıyaqlı túymeler, astında «Товарларды көриў (N)». Panel ×, sırtın basıw, «Назад» túymesi (tarıyx) yamasa Esc menen jabıladı. Tek sklad tańlanatuǵın bette (Склад, Баҳалар) sklad basılsa, panel ózi jabıladı; kategoriya-firma betlerinde ólshem basılsa jabıladı, basqa tańlawda ashıq qaladı (jáne tańlaw ushın). Excel hám «Basıp shıǵarıw» basılsa da jabıladı.
- Jańa nusqa shıqsa, ashıq turǵan programma ekranǵa qaytqanda (yamasa 10 minutta bir) ózi qayta júklenedi, telefonda jawıp-ashıw kerek emes; sazlawlar ashıq bolsa yamasa izlew jazılıp atırsa — keyin. Birinshi kiriwde qayta júklemeydi.
- **«Анализ остатков» ruxsatı joq akkaunt («Товары» dizimi):** iBox akkauntına bul esabattı kóriw ruxsatı berilmegen bolsa (esabat 403 qaytarsa), programma iBox-taǵı «Товары» betiniń dizimin oqıydı (`GET product/product`, iBox-tıń óz beti sıyaqlı: `filters={"active":[true]}`, `sort_by=order`, `desc=1`, `per_page=500`, betlep). Sanı — «На складе» (`stock`), sklad boyınsha — «Детализация остатков» (`stock_detail`, «Склад: 10 шт, …»), satıw bahası — «Цена продажи» (`sale_price`, «150000 UZS (Розничная), …»; bir neshe baha túri bolsa sazlawlarda tańlanǵanı alınadı), kategoriya — `product_category.name`. Dizimde brend yamasa kategoriya baǵanası bolmasa, `core/directory?data=product_brand` / `product_category` hám hár brend/kategoriya boyınsha súzgi (`product_brand_id`, `product_category_id`) arqalı tabıladı (6 saatqa yadta qaladı). Tek aktiv tovarlar alınadı; qaldıǵı joq tovarlar «Жоқ» bolıp kórinedi. Bunday akkaunttı programma yadta saqlaydı (`ib.src = 'prod'`) hám avtomat jańalawda esabattı qayta soramaydı; qolda «Жаңалаў» basılǵanda esabat qayta tekseriledi (ruxsat berilse, sonnan alınadı). Sazlawlarda «товарлар iBox «Товары» дизиминен алынды» dep jazıladı. «Товары» diziminde «На складе» baǵanası bolmasa, iBox-ta sol akkaunt penen «Товары» betinde baǵananı qosıw kerekligi aytıladı. Iyesiniń «Склад» betinde bul jaǵdayda ózindik baha joq (dizimde ol joq), «Күтилген түсим» — satıw bahası × sanı. Eskertiw: «Товары» diziminiń anıq formatı iBox-tıń web-kodınan alındı, programma tek sınaq maǵlıwmatı menen tekserildi.
- **Hesh nárse kóre almaytuǵın akkaunt:** esabat ta, «Товары» da jabıq bolsa, kiriwde anıq xabar shıǵadı (akkaunt atı menen), token iBox-ta jabıladı hám hesh nárse saqlanbaydı. Ruxsat `user/info` → `access` diziminde (`report.days-in-stock`) kórinbese, esabattıń hám «Товары» diziminiń ózinen bir ret soralıp tekseriledi (tek GET). Satıwshı siltemesi de bunday akkaunt penen jasalmaydı. Telefonda burınnan sonday kiriw tursa, bos bette xabar hám «Басқа аккаунт пенен кириў» túymesi kórinedi.
- iPhone (Safari, iOS 13.4-ten baslap — iPhone 6s hám jańaları) hám Android (Chrome, Samsung Internet) telefonlarında isleydi. Eski iPhone-da (iOS 15.4-ten burın) brauzerde `<dialog>` joq — kiriw, sazlawlar hám tovar aynası sonda da ashılıwı ushın programma aynanı ózi ashıp-jabadı (`.nodlg`).
- **iPhone-ǵa fayl menen ornatıw:** `sklad/iphone.html` beti hám `sklad/iphone/*.mobileconfig` faylları (hár bet ushın bir fayl, `python3 tools/webclip.py` jasaydı). Fayl iOS «Web Clip» profili: ishinde tek sayt siltemesi, atı hám belgisi bar (`FullScreen` — qosımsha sıyaqlı tolıq ekranda ashıladı), telefonnıń sazlawların ózgertpeydi. Safari-de «Жүклеп алыў» → «Разрешить» → «Настройки» → «Профиль загружен» → «Установить». Profil qoltańbasız (Apple sertifikatı joq), sonlıqtan iPhone «Не подписан» dep kórsetedi. App Store programması emes — onıń ushın Apple developer akkauntı hám Mac kerek. Programmanıń iPhone-daǵı «Телефонға жүклеп алыў» aynasında «Файл арқалы орнатыў» túymesi usı betke alıp baradı (sol bettiń faylı birinshi turadı). Service worker `.mobileconfig` fayllarına tiymeydi (tikkeley tarmaqtan).
- Telefonǵa ornatıladı (PWA), internetsiz de ashıladı; til: qaraqalpaqsha / russha. Joqarıdaǵı «Telefonda» túymesi kompyuterde QR-kod kórsetedi (`sklad/icons/qr-sklad.png`, `qr-satiw.png`, `qr-esik.png`, `qr-laminat.png`, `qr-basqa.png`, `qr-dekor.png`, `qr-barliq.png`), telefonda ornatıw jolın túsindiredi. Telefonda hár bettiń joqarısında «Júklep alıw» jolaǵı shıǵadı: Android Chrome-da túyme programmanı birden ornatadı (bolmasa ⋮ menyu jolın kórsetedi), iPhone-da Safari «Bólisiw → На экран «Домой»» jolın kórsetedi; Telegram, Instagram sıyaqlı qosımshalar ishinde ashılsa, aldın Chrome / Safari-de ashıwdı aytadı (Android-da «Chrome-da ashıw» túymesi bar). «Keyin» basılsa, jolaq 3 kúnge jasırınadı; ornatılǵan programmada kórinbeydi (Android — «Ornatıw» túymesi, iPhone — Safari → «На экран «Домой»»)

Maǵlıwmatlar tek brauzerdiń ózinde (IndexedDB) saqlanadı, iBox-tan basqa hesh qanday serverge jiberilmeydi (programma tikkeley `https://neodoors.ibox.io/api/` penen baylanısadı: `user/login`, `user/info`, `core/directory?data=core_warehouse|product_price_type|product_brand|product_category`, `report/days-in-stock/by-product`, `product/product`). Programma iBox-qa hesh nárse jazbaydı: `POST user/login`-nan basqa hámme sorawlar tek `GET`, hám usı dizimnen basqa mánzilge soraw jiberiw kodta qadaǵan etilgen. Sayt kodı ashıq bolsa da, sklad maǵlıwmatı tek telefonda/kompyuterde turadı. Baǵanalar atı boyınsha tanıladı (Товар, Артикул, На складе, Сумма себестоимости, Средняя себестоимость, Ожидаемая выручка, Категория товара, Группа товара, Бренд, Склад …); tanılmaǵan baǵanalar tovar aynasında «basqa» bolıp kórinedi.

- `sklad/index.html`, `sklad/app.js`, `sklad/sklad.css` — interfeys
- `sklad/voice.js` — dawıslı izlew: aytılǵan sorawdı túsiniw hám tovardı tabıw (test: `node tools/sklad-voice-test.js`)
- `sklad/parse.js` — xlsx / csv / html kesteni oqıw (sırtqı kitapxanasız) hám baǵanalardı tanıw
- `sklad/sw.js`, `sklad/manifest.webmanifest`, `sklad/icons/` — ornatıw hám internetsiz islew
- `tools/sklad-test.js` — `node tools/sklad-test.js` parserdi tekseredi
