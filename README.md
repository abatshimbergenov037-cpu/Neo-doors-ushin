# Neo Doors — esikler katalogı (flipbook)

**Onlayn katalog:** https://neodoors-uz.github.io/

**Esik videoları (Reels / Stories):** https://neodoors-uz.github.io/videolar/

**Onlayn dúkan (sebet hám buyırtpa):** https://neodoors-uz.github.io/dukan/ — Telegram bot @neodoors_dukan_bot ashatuǵın núsqa: https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/dukan/

**PDF katalog:** https://neodoors-uz.github.io/neo-doors-katalog.pdf

**Dizayn studiya (bólmeńizdiń tolıq interer dizaynı: panel, potolok, pol, perde, esik):** https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/dizayn/ (jumıs isleytuǵın mánzil; `bash tools/pages.sh` jiberilgennen keyin https://neodoors-uz.github.io/dizayn/ da da ashıladı)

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

## Dizayn studiya (`dizayn/`)

Bólmeniń súwretine bambuk panel, reyka, laminat, plitka hám Neo Doors esigin qoyıp kórsetetuǵın baǵdarlama: https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/dizayn/ (katalogtıń joqarısındaǵı «Dizayn» túymesi, dúkannıń joqarǵı qatarındaǵı «Dizayn studiya» siltemesi). Telefonda da, kompyuterde de isleydi, hesh nárse ornatıw kerek emes.

Bólmeniń tolıq interer dizaynın isleydi: diywallar, pol, potolok (spot shıralar, eki qabatlı potolok, LED), plintus, karniz, molding ramkaları, aynaǵa tyul hám perde, esik. 8 tayın dizayn bar: Aq mramor, Klassika, Zamanagóy, Jılı aǵash, Skandinaviya, Shalfey, Qara altın, Loft.

Qalay paydalanıladı:

1. **Súwret** — bólmeniń súwretin júkleń yamasa telefonda túsiriń (artqı diywalǵa qarap; bas betinde úlgi bólme bar). Súwret júklengende bólme ózi dúziledi: artqı diywal, shep hám oń diywal, pol, potolok.
2. Qızıl 4 noqattı **artqı diywaldıń** múyeshlerine súyreń — pol, potolok hám qaptal diywallardıń múyeshleri birge jılısadı. Keyin qaptal diywallardıń sırtqı noqatların potolok hám pol sızıqlarına qoyıń. Súyregende úlkeytilgen «lupa» kórinedi. **Bólme** túymesi jáne bir bólme qosadı, **Diywal / Pol / Potolok** — bólek bet (kolonna, balka ushın da).
3. **Dizaynlar** — 8 tayın dizayn klienttiń óz bólmesiniń kishi súwretleri menen kórinedi; birin bassańız, barlıq bet birden ózgeredi.
4. Hár betti bólek ózgertiw: betti basıp, materialdı saylań: **Mramor** (Kalakatta, Karrara, altın tamırlı, qara, oniks, travertin…), **Aǵash** (emen, tik, jańǵaq, venge…), **Tas, kirpish** (beton, mikrocement, terrazzo, kirpish, metall), **Bir reńli** (13 reń + qálegen reń) yamasa **Óz súwretim** — satıwshıdan alǵan panel súwretin júklew.
5. **Ornatıw usılı**: Panel (list ólshemi, tik/jatıq, kitap usılı, listler arasında altın/qara/gúmis profil), Reyka (eni, aralıǵı, dóńgelek/tegis), Laminat, Plitka (ólshemi, shov), Tegis.
6. **Bezew** (diywal): plintus, karniz, molding ramkaları (biyikligi hám reńi), diywal ústindegi podsvetka. **Jaqtılandırıw** (potolok): spot shıralar, eki qabatlı potolok, LED podsvetka.
7. **+ Teshik qosıw** — ayna, radiator, esik ornın belgilew, ol jerge panel túspeydi. Eń úlken teshik (ayna) aldına **Perde** iledi: tyul, perde yamasa ekewi, perde reńi.
8. **Esik** — esik ornınıń 4 múyeshin belgilep, katalogtaǵı 71 esiktiń birin saylań.
9. **Ólshemleri** — diywal biyikligin jazıń, eni súwretten ózi esaplanadı (perspektiva boyınsha). **Esap** bóliminde maydanı, kerek panel sanı (+10% zapas), profil, plintus, karniz, molding (metr), spot shıra, LED lenta shıǵadı; baxanı jazsańız — jámi summa.
10. **Saqlaw** — «Dizayn» (bir súwret), «Aldın / keyin» yamasa «Barlıq variant» (bólmeniń 8 dizaynı bir súwrette); hámmesinde NEO DOORS belgisi hám telefon. Telefonda Telegram/WhatsApp arqalı tuwrı bólisiw. «Dúkanǵa jiberiw» — esap teksti dúkannıń Telegramına.

Súwrettegi jaqtılıq hám kóleńkeler (ayna jaqtılıǵı, múyeshlerdegi qarańǵılıq) jańa panelge kóshiriledi, sonlıqtan nátiyje tábiyiy kórinedi. Joba brauzerdiń ózinde saqlanadı (bettı jabıp ashsańız da qaladı), súwretler hesh qayda jiberilmeydi.

- `dizayn/index.html`, `dizayn/dizayn.css`, `dizayn/app.js` — bet, basqarıw paneli, esap, saqlaw
- `dizayn/render.js` — WebGL2: perspektiva (gomografiya), panel/reyka/laminat/plitka, plintus, karniz, molding, potolok shıraları, perde sızıw, jaqtılıqtı kóshiriw
- `dizayn/materials.js` — materiallar dizimi, tayın dizaynlar (`styles`), panel hám plitka ólshemleri, profil, plintus hám perde reńleri, esik súwretlerindegi esiktiń ornı
- `dizayn/tex/` — panel teksturaları (bir list = 1220 × 2800 mm), `tex/m/` — kishi núsqaları, `tex/pol-*` — laminat taxtaları
- `dizayn/ulgi.jpg` — úlgi bólme
- `tools/dizayn/textures.py` — teksturalardı jasaydı (`python3 tools/dizayn/textures.py`, numpy + scipy + Pillow kerek)

Jańa tayın dizayn qosıw: `dizayn/materials.js` ishindegi `styles` dizimine birin kóshirip, materiallardı, esik nomerin hám perde reńin ózgertiń.

Jańa material qosıw: teksturanı `dizayn/tex/` papkasına (144×144 kishi núsqasın `dizayn/tex/m/` papkasına) salıp, `dizayn/materials.js` ishindegi `mats` dizimine bir qatar qosıń, mısalı `{ id: 'jańa-mramor', g: 'mramor', t: 'Atı', pat: 'book' }`. Haqıyqıy panel súwreti bolsa (supplier katalogınan), onı tikkeley **Óz súwretim** arqalı da qosıwǵa boladı.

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
