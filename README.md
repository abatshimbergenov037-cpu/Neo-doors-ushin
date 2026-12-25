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

## Úy 3D (`uy-3d/`)

Úydiń sızılmasınan (plan) 3D úy hám interer dizayn jasaytuǵın baǵdarlama. Hámmesi brauzerdiń ózinde isleydi: súwret hesh qayaqqa jiberilmeydi, server kerek emes.

1. **Sızılma** — plan súwretin júkleysiz (yamasa telefon kamerası menen túsiresiz). Baǵdarlama diywal, esik hám terezelerdi ózi tanıydı, qıysıq túsirilgen súwretti tuwrılaydı, ólshemdi esik eni boyınsha shamalaydı. Qáte bolsa — qurallar menen dúzetiledi: diywal sızıw, súyrep jıljıtıw, esik/tereze qoyıw, óshiriw, ólshemdi dúzetiw. Sızılmasız, nolden sızıwǵa da boladı.
2. **3D úy** — bólmeler ózi tabıladı, túrine qaray (zal, jataq, asxana, vanna, dáliz...) mebel avtomat qoyıladı. 6 dizayn stili bar.
   - «Ústinen» — úydi aylandırıp qaraw; «Ishinde 360°» — bólme ishinde júriw hám hár tárepke qaraw
   - diywalǵa basıw: reńi/oboy/panel/kafel, diywaldı jıljıtıw, esik-tereze qosıw, diywaldı alıp taslaw
   - «Bambuk panel» qaplamaları: NEO Studio katalogındaǵı 56 dekor (reyka, aǵash, mramor, metalik, mishkavina, tekstil, bir reńli, shagren, perlamutr) hám «Bambuk panel» stili
   - «Bambuk panel smetası»: hár diywalǵa hám pútkil úyge neshe panel/reyka ketetuǵını (raskroy, esik-tereze alıp taslanadı, +10% zapas), montaj jelimi, stik; baxalar qolda jazıladı (brauzerde saqlanadı), tekstin kóshiriw hám PDF
   - «TAYHU panel»: dúkandaǵı haqıyqıy TAYHU katalogı (74 dekor, 1,22 × 3 m; TAYHU 3D menen birdey) — diywal qaplaması, «TAYHU panel» stili, smetada sanaladı
   - «Dizayn túri» (TAYHU 3D daǵıday): panel qoyılǵan diywalda «Panel + reyka», «Eki panel», «3D portal» (diywaldan 10 sm shıǵıp turadı, LED penen), profil reńi (altın, gúmis, qara), ortasınıń eni; smeta bóleklerdi bólek sanaydı
   - «Bóleklep» (TAYHU 3D daǵıday): diywal erkin bóleklerge bólinedi, hár bólekke óz paneli, reykası yamasa boyawı; enleri «1,22 + 1,22 + 2» túrinde jazıladı; 3D de hár bólektiń nomeri hám ólshemi (mm) kórinedi
   - Bóleklew diywaldıń ózinde isleydi: kamera diywalǵa tuwrıdan qaraydı, shegaranı súyrep jıljıtasız (0,61 m ge jabısadı), bólekti basıp tańlaysız, tómendegi qatardan panelin qoyasız; «Bóliw», «⇤ ⇥» (ornın almastırıw), «↺ ↻ 15°» (naǵıstı burıw), «Nomerler», «Qalǵan diywallarǵa da», «‹ N‑diywal ›» (qońsı diywalǵa ótiw)
   - Jeńil islew: háreket waqtında kadr jeńil sızıladı, toqtaǵanda tolıq sapa; ásten qurılmada «jeńil rejim» ózi qosıladı (Menyu → «Grafika»: Avto / Jeńil / Tolıq sapa)
   - Potolok: ápiwayı, natyajnoy (TAYHU 3D daǵı 10 úlgi: jarıq ramka, trek, sızıqlar, dóńgelek, tolqın…; lyustra, shetki jarıq, polotno reńi), panel yamasa reyka; smetaǵa túsedi
   - «Kesiw kartası» (TAYHU 3D daǵı esap penen): hár diywaldıń bólekleri nomeri menen, listlerge jaylastırılıwı, ara izi hám zapas; basıp shıǵarıladı
   - «Ózim» panelleri: súwretten óz panelin qosıw hám óshiriw (usı brauzerde saqlanadı); TAYHU 3D de qosılǵan óz paneller hám skladtaǵı san (usı brauzerde bolsa) oqıladı
   - «AI menen sızılmaǵa aylandırıw»: júklengen súwretten bólme tanılmasa (3D kórinis, foto) — AI onı ústinen qaralǵan tegis sızılmaǵa aylandıradı, keyin programma onnan diywallardı oqıydı
   - «Real foto» → «AI foto»: házirgi 3D kórinis AI arqalı tiri fotoday qayta sızıladı (NEO Studio menen birdey xızmet: kalitsiz Puter.js yamasa paydalanıwshınıń óz Google AI kaliti; kúnine 30 súwret), aldın/keyin salıstırıw; AI-sız esaplaw (path tracing) da qaldı
   - «+ Diywal»: 3D kórinistiń ózinde polda eki noqat basıladı — jańa diywal qoyıladı (bar diywallarǵa jabısadı, uzınlıǵın keyin jazıwǵa boladı)
   - polǵa basıw: pol hám potolok qaplaması, bólme túri, mebel qosıw; mebeldi súyrep jıljıtıw, burıw, óshiriw
   - «Súwret», «360° foto» (galereya hám Facebook 360° panorama dep tanıydı), «Real foto» (nurlar haqıyqıy esaplanadı — path tracing)

Joybarlar brauzerde saqlanadı (`localStorage`, sızılma súwreti — `IndexedDB`); menyu arqalı `.json` faylǵa alıp, basqa qurılmada ashıwǵa boladı.

- `uy-3d/index.html`, `uy-3d/style.css` — bet
- `uy-3d/js/plan.js` — sızılma modeli: diywallar, esik-terezeler, bólmelerdi tabıw
- `uy-3d/js/detect.js` — súwretten diywal, esik, terezelerdi tanıw
- `uy-3d/js/editor.js` — 2D redaktor
- `uy-3d/js/house3d.js` — 3D kórinis, 360° kamera, real foto
- `uy-3d/js/smeta.js` — bambuk panel sanı hám smeta (qaǵıydalar `studio/model.js` penen birdey)
- `tools/uy3d-stamp.py` — gh-pages ke shıǵarıwdan aldın sayt kóshirmesine versiya belgisin qoyadı (`?v=…`), brauzer eski fayllardı kórsetip turmawı ushın
- `uy-3d/tayhu/` — TAYHU panel súwretleri (`tayhu-3d/panels/` den kóshirme; katalog dizimi `uy-3d/js/tex.js` te `TAYHU_L`)
- `uy-3d/js/mix.js` — diywal dizaynı túrleri: júzdiń bólekleri (3D hám smeta ushın ortaq taza esap), `plan.mix`
- `uy-3d/js/ceil.js` — natyajnoy potolok úlgileri (`tayhu-3d/js/ceil.js` tiń ózgerissiz kóshirmesi); `uy-3d/js/stretch.js` — onı bólmege baylaw hám esabı
- `uy-3d/js/cutmap.js` — kesiw kartasınıń esabı (`tayhu-3d/js/map.js` tiń taza esap bólegi) hám joybardan diywallar dizimi
- `uy-3d/js/mine.js` — óz paneller (IndexedDB «uy3d-p»; TAYHU 3D diń «tayhu3d-p» bazası hám «tayhu3d-kassa» skladı tek oqıladı)
- `uy-3d/js/ai.js` — AI foto (Puter.js / Google AI); kalit faylǵa jazılmaydı
- `uy-3d/js/furnish.js` — bólme túrleri, stiller, mebeldi avtomat jaylastırıw
- `uy-3d/js/tex.js`, `props.js`, `models.js` — qaplamalar, as úy/vanna zatları hám esikler, mebel modelleri
- `uy-3d/bambuk/` — bambuk panel súwretleri (`studio/tex/` penen birdey; jańa dekor qosılsa, `js/tex.js` tegi `WALLS` dizimine de qosıladı), `bambuk/m/` — menyu ushın kishi úlgiler
- `uy-3d/vendor/` — three.js hám three-gpu-pathtracer (MIT); `uy-3d/mebel/`, `uy-3d/floors/` — modeller hám teksturalar (TAYHU 3D menen birdey)

Jergilikli kóriw: `python3 -m http.server` → `http://localhost:8000/uy-3d/`. Úlgi úy: `uy-3d/?demo=1`.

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
