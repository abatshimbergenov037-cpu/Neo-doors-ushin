# Neo Doors — esikler katalogı (flipbook)

**Onlayn katalog:** https://neodoors-katalog.netlify.app

**Esik videoları (Reels / Stories):** https://neodoors-katalog.netlify.app/videolar/

**Onlayn dúkan (sebet hám buyırtpa):** https://neodoors-katalog.netlify.app/dukan/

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
- Hár bettiń óz siltemesi bar: `index.html#bet-16`

## Onlayn dúkan (`dukan/`)

Marketpleys sıyaqlı dúkan beti: kategoriyalar, izlew (latın hám kirill háripleri menen), saylanǵanlar, sebet hám buyırtpa beriw. Klient esikti saylaydı (ólshemin jazıwı yamasa «ólshewshi ólshep beredi» dep qaldırıwı múmkin), atın, telefonın hám mánzilin jazadı — buyırtpa **Telegramǵa** keledi: model atları, sanı, ólshemi, klient maǵlıwmatları hám esiklerdiń súwretleri menen.

- `dukan/index.html`, `dukan/shop.css`, `dukan/shop.js` — dúkan beti
- `dukan/config.js` — telefon, mánzil, jumıs waqtı, jetkizip beriw, Telegram atı
- `netlify/functions/order.js` — buyırtpanı Telegram botı arqalı jiberetuǵın server funkciyası
- Modeller `js/items.js` faylınan alınadı (katalog penen birdey). Baxa qoyıw ushın modeldiń qatarına `"price": 1250000` qosıń — dúkanda da, katalogta da kórinedi. Baxa joq bolsa «soraw boyınsha» jazıladı.

### Telegram botın jalǵaw

1. Telegramda **@BotFather** ashıp `/newbot` jazıń, botqa at beriń. BotFather **token** beredi (`123456789:AA...` sıyaqlı).
2. Jańa botıńızdı ashıp **Start** basıń — bolmasa bot sizge jaza almaydı. (Buyırtpalar toparǵa kelsin deseńiz, botti toparǵa qosıń.)
3. Óz **chat id** ıńızdı biliń: **@userinfobot** ashıp Start basıń — ol `Id: 123456789` dep jazadı. Topar ushın id `-100...` dep baslanadı.
4. Netlify: **neodoors-katalog → Project configuration → Environment variables** bólimine eki ózgeriwshi qosıń:
   - `TG_TOKEN` — bot tokeni
   - `TG_CHAT` — chat id (bir neshe adamǵa barsın deseńiz útir menen: `111,222`)
5. Saytqa qayta deploy etiń (ózgeriwshiler tek jańa deploydan keyin isleydi).

Tekseriw: `https://neodoors-katalog.netlify.app/.netlify/functions/order` ashılǵanda `"telegram":"configured"` kórsetiwi kerek.

Bot jalǵanbaǵan yamasa baylanıs úzilgen bolsa, klientke buyırtpanı telefon arqalı (yamasa `config.js` ishindegi `telegram` atına) jiberiw usılı kórsetiledi — sebeti óshpeydi.

## Islep shıǵarıw

Sayt statik, tek buyırtpa ushın bir Netlify funkciyası bar. **Diqqat:** [app.netlify.com/drop](https://app.netlify.com/drop) betine súyrep taslaǵanda funkciya júklenbeydi — buyırtpa Telegramǵa barmay qaladı. Sonıń ushın Netlify CLI menen jaylastırıń:

```bash
npx netlify-cli deploy --prod --dir . --functions netlify/functions
```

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
- `tools/videos/` — hár bir esiktiń vertikal videosın jasaytuǵın skript (tómende qarań)
- `img/doors/` — esik súwretleri, `img/thumbs/` — olardıń kishi núsqaları, `img/logo.webp` — logotip

Jańa model qosıw ushın súwretti `img/doors/` papkasına (kishi núsqasın `img/thumbs/` papkasına) salıp, `js/items.js` faylına bir qatar qosıń — betler avtomat túrde qayta dúziledi.

## Esik videoları

Hár bir modelge 10 sekundlıq vertikal video (1080×1920, 30 kadr/s, H.264, muzıka menen):

1. **Esik tolıq** — ashıq fon, artında jılısıp turǵan qızıl lenta, joqarıda «NEO DOORS / MODEL № NN», kursiv atama (kodı), astında sıpatlaması; súwret ásten jaqınlasadı.
2. **Tutqası jaqınnan** — kamera esik tutqasına (qulıpqa) jaqınlasadı: «Zamanagóy tutqa» / «Sanlı qulıp».
3. **Juwmaqlawshı kadr** — logotip, telefon, mánzil, @neo_doors hám «Tolıq katalog — profildegi siltemede».

Sahnalar ońnan shepke jılısıp almasadı. Muzıka — óz muzıkamız (`music.py` jazadı, basqa birewdiń treki joq), ótiwlerde «whoosh» dawısı bar.

```bash
node tools/videos/make.js          # 71 videonıń hámmesi
node tools/videos/make.js 1 19 32  # tek usı modeller
```

- `tools/videos/make.js` — qatlamlardı (tekst, lenta, sońǵı kadr) Playwright penen salıp, hár videonı jıynaydı
- `tools/videos/compose.py` — hár kadrdı jıynaydı (kamera háreketi, sahna almasıwı)
- `tools/videos/music.py` — 10 sekundlıq fon muzıkası (120 BPM)
- `tools/videos/handles.json` — hár súwrette esik tutqasınıń ornı; jańa model qosılsa, usı jerge de qosıń

Kerek: Node + Playwright (Chromium), Python 3 + Pillow + numpy + scipy, ffmpeg. Nátiyje `videolar/` papkasına túsedi (`neo-doors-NN.mp4`, posterler hám júklep alıw beti `videolar/index.html`). Bul papka gitke kirmeydi — saytqa shıǵarıwdan aldın skriptti iske túsiriń.
