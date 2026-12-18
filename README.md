# Neo Doors — esikler katalogı (flipbook)

**Onlayn katalog:** https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/

**Esik videoları (Reels / Stories):** https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/videolar/

**PDF katalog:** https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/neo-doors-katalog.pdf

Sayt GitHub Pages'te turadı (`gh-pages` tarmaǵı). Burınǵı mánzil — https://neodoors-katalog.netlify.app (Netlify).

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
- Hár esik betinde «▶ Video» túymesi: sol esiktiń 10 sekundlıq videosı ashıladı
- Joqarıdaǵı «Videolar» hám «PDF júklep alıw» túymeleri
- Hár bettiń óz siltemesi bar: `index.html#bet-16`

## Islep shıǵarıw

Bul statik sayt — server kerek emes. Netlify-ǵa jaylastırıw ushın papkanı [app.netlify.com/drop](https://app.netlify.com/drop) betine súyrep taslań.

Saytqa shıǵarıw — GitHub Pages (tiykarǵı mánzil):

```bash
bash tools/pages.sh --dry-run   # ne ózgeretuǵının kóriw
bash tools/pages.sh             # gh-pages tarmaǵına jiberiw, 1–2 minuttan keyin saytta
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

- `index.html` — kóriwshi (toolbar, panel, súwret aynası)
- `css/catalog.css` — dizayn
- `js/items.js` — modeller dizimi (atı, sıpatlaması, súwreti)
- `js/catalog.js` — betlerdi jasaw hám kitap basqarıwı
- `js/vendor/page-flip.browser.js` — [StPageFlip](https://github.com/Nodlik/StPageFlip) 2.0.7, MIT litsenziyası
- `js/vendor/qrcode.js` — [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4, MIT litsenziyası
- `instagram/` — Instagram ushın storis hám post súwretleri, jazıw teksti (saytqa kirmeydi)
- `tools/videos/` — esik videoların jasaytuǵın skriptler (tómende qarań)
- `tools/pdf.js` — katalogtıń PDF núsqasın jasaydı
- `tools/pages.sh` — saytqa shıǵarıw (GitHub Pages, `gh-pages` tarmaǵı)
- `tools/deploy.py` — saytqa shıǵarıw (Netlify)
- `img/doors/` — esik súwretleri, `img/thumbs/` — olardıń kishi núsqaları, `img/logo.webp` — logotip

Jańa model qosıw ushın súwretti `img/doors/` papkasına (kishi núsqasın `img/thumbs/` papkasına) salıp, `js/items.js` faylına bir qatar qosıń — betler avtomat túrde qayta dúziledi.

## PDF katalog

```bash
node tools/pdf.js   # → neo-doors-katalog.pdf (84 bet, ~11 MB)
```

Onlayn katalogtıń betlerin birme-bir PDF betlerine saladı: tekst vektor (anıq hám izlewge boladı), telefon nomeri basılatuǵın silteme, mazmunı hám kórsetkish betlerindegi qatarlar PDF ishindegi betke alıp baradı. Telegram / WhatsApp arqalı jiberiw yamasa basıp shıǵarıw ushın. Fayl gitke kirmeydi — saytqa shıǵarıwdan aldın skriptti iske túsiriń.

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

**Barlıq esikler bir videoda** (shama menen 2 min 43 s): muqaba → hár seriyanıń bası (atı, model sanı, súwretler) → hár esik 2 sekundtan (kamera tutqaǵa qaray jaqınlasadı) → juwmaqlawshı kadr. Sahnalar muzıkanıń taktına (120 BPM) saylanǵan.

```bash
node tools/videos/katalog.js       # → videolar/neo-doors-katalog.mp4
```

- `tools/videos/make.js` — hár esiktiń óz videosı
- `tools/videos/katalog.js` — tolıq katalog videosı
- `tools/videos/lib.js` — ulıwma bólimler: qatlamlardıń HTML úlgileri (tekst, lenta, sońǵı kadr), Playwright, ffmpeg, júklep alıw beti
- `tools/videos/compose.py` — hár kadrdı jıynaydı (kamera háreketi, sahna almasıwı)
- `tools/videos/music.py` — fon muzıkası (120 BPM): 10 sekundlıq yamasa takt jobası boyınsha uzın
- `tools/videos/handles.json` — hár súwrette esik tutqasınıń ornı; jańa model qosılsa, usı jerge de qosıń

Kerek: Node + Playwright (Chromium), Python 3 + Pillow + numpy + scipy + pyloudnorm, ffmpeg. Nátiyje `videolar/` papkasına túsedi (`neo-doors-NN.mp4`, posterler hám júklep alıw beti `videolar/index.html`). Bul papka gitke kirmeydi — saytqa shıǵarıwdan aldın skriptti iske túsiriń.

## Reklama videosı (telefon videosınan)

Telefonda túsirilgen qısqa videodan Reels / Stories ushın reklama jasaydı (1080×1920, 30 kadr/s):

- videodaǵı adamnıń sózleri alıp taslanadı, ornına `script.json` degi tekst oqıladı; dawıs — Microsoft-tıń qazaq neyron dawısı (`kk-KZ-AigulNeural`), qaraqalpaqsha tekst onıń durıs oqıwı ushın qazaq jazıwına kóshirilgen;
- subtitr qaraqalpaqsha (kirill): sóz aytılǵan waqıtta sarı reńge kirip sekiredi; sózlerge qarap shıǵatuǵın belgiler (MDF, ólshemler, komplekt, biypul jetkeriw) hám juwmaqlawshı kadr;
- súwret AI menen 4 ese úlkeytiledi (Real-ESRGAN, ONNX, CPU), jarıǵı hám reńi dúzetiledi, ásten qozǵalıs optical flow menen; astında óz muzıkamız (`music.py`).

```bash
bash tools/videos/reklama/make.sh VIDEO.mp4   # → videolar/neo-doors-esik-reklama.mp4
```

- `script.json` — hár sóz jubı: `[subtitrdegi jazılıwı, dawıs qalay oqıydı]`
- `plan.py` — qaysı kadr, qaysı sahnada, kamera qalay qozǵaladı (usı videoǵa arnalǵan, jańa videoda ózgertiledi)
- `overlay.js` — subtitr hám animaciyalar, `bg.py` — fon kadrları, `mix.py` — dawıs + muzıka (−14 LUFS)

Dawıs ushın `speech.platform.bing.com` saytına ruqsat kerek. Kerek: ffmpeg, Node + Playwright, Python 3 + numpy, scipy, pyloudnorm, opencv-python-headless, onnx, onnxruntime, edge-tts.
