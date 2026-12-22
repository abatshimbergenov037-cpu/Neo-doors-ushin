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

## 3D Studio — bambuk panel konfiguratorı (`studio/`)

[Decopol Studio](https://studio.decopoluzbekistan.uz/) sıyaqlı programma, bambuk (WPC) panelleri ushın. Dizayner yamasa satıwshı obyektte planshette yamasa telefonda isleydi:

1. **Obyekt túri**: bos diywal, kvartira, hawlı úy yamasa obyekt (ofis, kafe, salon, dúkan…), keyin zona (mehmanxana, jatın bólme, as úy, dáliz…) yamasa «Pútkil úy».
2. **Ólshem**: uzınlıǵı × eni × biyikligi, stil (Zamanagóy / Minimalizm / Neoklassika / Loft). Bólme sol waqıtta 3D-de quriladı, mebeli, aynası hám esigi menen.
3. **Úsh variant**: Standart (bir aktsent diywal), Premium (eki diywal), VIP (reyka + mramor + barlıq diywallar). Hár variant ústinde sanı hám m² jazılıp turadı.
4. **Dekor**: 3D-de diywaldı basıń — panel tańlaw aynası ashıladı. Diywaldı bóleklerge bóliw (mısalı ortası mramor, eki shetinde reyka), boyaw reńi, stik (profil) reńi.
5. **Smeta**: hár panel boyınsha dana (+10% zapas), m², stik hám jelim sanı; diywallar boyınsha; panel baǵanaları hám raskroy sxeması (qaysı bólek qaysı listten kesiledi, qaldıq); úsh variant salıstırıw.
6. **PDF smeta** (muqaba, úsh variant súwreti, smeta, raskroy) hám **Klientke jiberiw**: silteme, Telegram / WhatsApp, QR kod. Klient siltemeni ashsa, 3D bólmeni aylandırıp kóredi, variant saylaydı, PDF júkleydi hám dizaynerge jazadı.

Kórinisler: Ulıwma (aldınan, úsh diywal), Ishinen (W A S D yamasa poldı basıp júriw, kishi karta), Joqarıdan (plan), **Pútkil úy** (joybarda 2 hám onnan kóp bólme bolsa: barlıq bólmeler bir 3D planda, diywalları kesilgen, hár bólmeniń atı hám m²; bólmeni basqanda sol bólme ashıladı; PDF-te de bólek bet), 360° HD, kúndiz / keshki jarıq (LED), stik. Hár qanday joybarǵa «+ Bólme qosıw» menen taǵı bólme qosıwǵa boladı. **Mebel**: mebeldi basıp tańlań — súyrep ornın ózgertiw, 90° / 15° buriw, model (mısalı divan: zamanagóy / Chesterfield / modullı), stil (tuwrı / múyeshli, modern / neoklassik / aǵash…), ólshem, reń (gezleme, aǵash / lak, metall — palitradan yamasa qálegen reń), material (gezleme / barxat / teri / buklé), nusqa, óshiriw; telefonda bul kartochka 3D-diń astında shıǵadı. «Mebel» túymesi — 40 túrli mebel (divanlar, kreslolar, awqat stolı stullar menen, krovat, shkaf, asma shıraq, billur qandil, tapchan, banket stolı, barber hám stomatologiya kreslosı, júgiriw jolaǵı, doska…) hám zonalardıń qosımsha zatları. Fitnes zal hám oqıw orayı zonaları óz mebeli menen ashıladı. **✨ AI render** — 3D súwretti AI haqıyqıy fotoǵa uqsatıp qayta sızadı (bólme, panel hám mebel ornı saqlanadı): sızıqtı jılıstırıp «3D» hám «AI render»dı salıstırıw, júklep alıw, «Taǵı bir variant», PDF-tiń birinshi betine qoyıw. **Kalitsiz isleydi**: [Puter.js](https://docs.puter.com) arqalı (Gemini súwret modeli) — birinshi ret kishi oyna ashıladı hám paydalanıwshınıń Puter akkauntı ózi jaratıladı; hár akkauntqa ayına bepul limit beriledi, tawsılsa Puter tolıqtırıwdı usınadı. Qálese «Óz Google kalitim bar» arqalı Google AI kaliti ([aistudio.google.com/apikey](https://aistudio.google.com/apikey)) qoyıladı — ol tek sol brauzerde saqlanadı; kalitti kodqa (config.js) jazbań, sayt hámmege ashıq. Model hám bir qurılmadan kúnlik shek: `config.js` → `ai`. AI-siz «3D HD súwret» túymesi de qaldı. Mebel ornı joybarda hám klient siltemesinde saqlanadı.

Kiriw beti: telefon hám at (usı brauzerde saqlanadı, server hám parol joq) yamasa «Dizimnen ótpey sınap kóriw». Joybarlar brauzerde saqlanadı («Joybarlarım»). «Tayar dizaynlar» — 12 tayar joybar hám óz dizaynlarıńız (súwret yamasa Pinterest siltemesi), zonalar boyınsha; redaktorda smeta astında usı zonanıń úlgileri shıǵadı. Profil — jaqtı (krem) yamasa qaraltım (espresso) tema.

**Katalog toparları**: Reyka panellar (dóńes, tolqın, oyıqlı profiller), Aǵash, Mramor, Metalik, Mishkavina, Tekstil, Bir reńli, Shagren, Perlamutr hám Alyuminiy profil (stik); hár topardıń dárejesi — Standart, Premium yamasa VIP.

**Házirgi dekorlar — úlgi** (56 dana). Olardıń súwretleri `tools/studio-textures.py` menen jasalǵan. Óz panellerińizdi qosıw ushın:

- súwretin `studio/tex/` papkasına salıń: bir listtiń tik súwreti (JPEG, mısalı 512 × 1176 px — 1220 × 2800 mm listke sáykes);
- `studio/catalog.js` faylında kerekli toparǵa bir qatar qosıń: `id`, `name`, `code` (artikul), `tex`, `w` × `h` (metr), `t` (qalıńlıǵı, mm), `rough` (0 — jıltır, 1 — matovıy), `metal`, `bump` (relyef), `price` (1 dana baxası, so'm);
- yamasa programmanıń ózinde: Katalog → «Meniń panellerim» → súwret júklew (tek usı brauzerde saqlanadı).

Baxa qoyılsa, smetada hám PDF-te summa kórsetiledi. Stik, jelim hám ornatıw baxası — `studio/config.js` (`prices`). Zapas (10%), stik uzınlıǵı (2,8 m) hám jelim normı da sonda.

- `studio/index.html`, `studio/studio.css`, `studio/app.js` — programma (betler, redaktor, smeta, klient beti)
- `studio/model.js` — bólme, variantlar, smeta hám raskroy esabı
- `studio/engine.js` — 3D bólme ([three.js](https://threejs.org/) r128, MIT, `studio/vendor/`)
- `studio/pdf.js` — PDF smeta ([jsPDF](https://github.com/parallax/jsPDF) 2.5.1, MIT; DejaVu Sans shrifti, `studio/vendor/pdf-font.js`)
- `studio/config.js`, `studio/catalog.js` — sazlawlar hám dekorlar
- Kodtı ózgertip saytqa shıǵarǵanda `studio/index.html` ishindegi `?v=…` belgisin jańa mániske (mısalı búgingi sánege) almastırıń: sonda brauzer eski fayllardı keshten almaydı (`engine.js`, `pdf.js` te sol belgi menen júklenedi)
- `studio/sw.js` — kesh xızmeti: server qáte (503) qaytarsa sorawdı qaytalaydı; kod internetten aldın, tekstura hám súwretler keshten alınadı — bir ret ashılǵan joybar obyektte internetsiz de isleydi. Telefonda PDF tayar bolǵanda «Júklep alıw / Ashıp kóriw / Telegram-ǵa jiberiw» oynası shıǵadı; 3D (WebGL) toqtap qalsa «Qayta ashıw» túymesi kórinedi
- `studio/vendor/tiny-inflate.js` — eski telefon brauzerlerinde klient siltemesin ashıw ([tiny-inflate](https://github.com/foliojs/tiny-inflate), MIT)
- `studio/img/` — kartalardaǵı interyer súwretleri: óz 3D dvijogımız benen render. Jańa panel qosılsa yamasa tayar dizayn ózgerse: `python3 -m http.server 8123 &` hám `NODE_PATH=$(npm root -g) node tools/studio-renders.js` (Playwright kerek; `node tools/studio-renders.js p-` — tek panel kartaları)
- `tools/studio-textures.py` — úlgi dekor súwretlerin jasaw (`python3 tools/studio-textures.py`, numpy hám Pillow kerek)
- `tools/studio-font.py` — PDF shriftin qaytadan jasaw (fonttools kerek)

Telefon hám Telegram `dukan/config.js` faylınan alınadı. `tools/pages.sh` saytqa shıǵarǵanda `studio/` da birge ketedi: mánzil `https://neodoors-uz.github.io/studio/`.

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
