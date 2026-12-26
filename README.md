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

## Buyırtpalar programması (`buyirtpa/`)

Satıwshı ushın programma (kirill jazıwında): hár klienttiń buyırtpası bir jerde, basqıshları menen — **Jańa → Ólshew → Tayarlaw → Jetkiziw → Ornatıw → Pitti**.

- **Búgin** — búgingi hám keshikken isler: ólshew, jetkiziw, ornatıw, telefon esletpeleri, nasiya tólemleri. «✓» basılsa, buyırtpa keyingi basqıshqa ótedi hám kúni soraladı.
- **Buyırtpalar** — izlew (latın hám kirill), basqısh boyınsha súzgi, «Qarızı bar» dizimi.
- **Keste** — hápteniń kúnleri boyınsha isler, usta boyınsha súzgi.
- **Klientler** — buyırtpalardan ózi jıynaladı: neshe buyırtpa, qansha satıp alǵan, qarızı.
- Buyırtpa beti: katalogtan súwreti menen esik saylaw, ólshemi (eni × biyikligi, ashılıwı), jetkiziw / ornatıw / shegirme, tólemler, nasiya kestesi (aldınnan % hám aylıq tólemler), esletpe, tariyx.
- **Sum hám dollar** — hár buyırtpa sumda yamasa dollarda; klient basqa valyutada tólese, tólem kurs penen esaplanadı (kurs «Sazlaw» betinde). Jámiler hár valyutada bólek kórinedi.
- **Filiallar** — «Sazlaw» betinde jazıladı; buyırtpada saylanadı, dizimde filial boyınsha súzgi bar.
- **iBox** (tek sayttaǵı nusqada) — «Sazlaw» betinde iBox-qa kirseńiz, filiallar, valyutalar (sum, dollar hám kurs), tovar kategoriyaları, tovarlar hám bahalar iBox-tan alınadı; buyırtpaǵa tovar iBox diziminen saylanadı. Parol saqlanbaydı, qurılmada tek kiriw belgisi (token) qaladı. Kod: `buyirtpa/ibox.js`.
- **Qarızlar** (tek sayttaǵı nusqada) — iBox-taǵı «Dolzhniki» dizimi: qarızı bar klientler, jámi qarız sumda hám dollarda bólek, filial boyınsha, izlew hám klientke esletpe teksti. Tek oqıladı (`GET outlet/client/debtors`).
- **Kassa, rasxod, payda** (tek sayttaǵı nusqada) — iBox esabatlarınan: kassalardaǵı aqsha hám kirim-shıǵım, shıǵınlar dizimi, satıw → jalpı payda → taza payda hám eń kóp payda bergen tovarlar. Dáwir (búgin, keshe, usı ay, ótken ay) hám filial saylanadı. Tek oqıladı.
- **Sklad** (tek sayttaǵı nusqada) — iBox-taǵı tovar qaldıqları: hár tovar neshe dana, qaysı skladta, satıw hám ózine túser bahası; sklad bahası hám satılsa túsetuǵın aqsha. Izlew, kategoriya, sklad, filial hám «az qaldı / tawsılǵan» súzgileri. Tek oqıladı.
- **Satıw** (tek sayttaǵı nusqada) — iBox-taǵı satıwlar: jámi satıw hám payda, tovarlar, klientler hám satıwshılar boyınsha; dáwir hám filial saylanadı. Tek oqıladı.
- **Rasxodqa ruxsat bolmasa** — iBox «payda hám zıyan» esabatın kórsetpese, rasxod kassadan shıqqan aqsha boyınsha esaplanadı; qaysı baǵdar rasxod ekenin paydalanıwshı ózi belgileydi (qurılmada saqlanadı), taza payda «shama menen» dep kórsetiledi.
- **Bir dúkan boyınsha** — iBox bólimlerinde dúkan (iBox skladı) saylanadı hám qurılmada saqlanadı; basında loginniń óz skladı yamasa «Aq dúkan». Qarızlar — usı skladtan jiberilgen, tólenbegen satıwlardan (klienttiń ulıwma qarızınan aspaydı); satıw, payda hám sklad bahası — sklad súzgisi menen; kassa — belgilengen kassalar boyınsha; rasxod — sol kassalardan shıqqan aqshadan. «Hámme dúkan (obshiy)» da bar.
- **iBox búgin** — «Búgin» betinde búgingi satıw, payda, kassadaǵı aqsha hám qarız bir qatarda.
- **Chekler hám tólemler** — «Satıw» betinde hár bir satıw hújjeti (kim aldı, qanshaǵa, tólendi me), «Kassa» betinde hár bir kirgen hám shıqqan tólem.
- **Biz qarızbız** — «Qarız» betinde jetkerip beriwshilerge bizdiń qarızımız (iBox «Кредиторы»).
- **Klient esap-kesabı** — «Qarız» betinde klient atın basqanda iBox-taǵı «Akt sverki» ashıladı: ne aldı, qansha tóledi, qaldıq (sum hám dollar bólek). Tek oqıladı.
- **iBox bólimleri** (`#ibox`) — iBox-taǵı hámme hújjet túri bir bette: zakazlar, satıwlar, qaytarıwlar, bólip tólew, jetkerip beriwshige zakaz, tovar keliwi, kirgen hám shıqqan tólemler, kassalar arası ótkeriw, valyuta almastırıw, aylıq, tovar kóshiriw, inventarizaciya, qaldıqtı dúzetiw. Dáwir hám dúkan boyınsha dizim, izlew; hújjetti basqanda ishindegi tovarlar hám tólemler ashıladı. Tek oqıladı (`GET document/<túri>`).
- **Qalǵan iBox bólimleri** — sol `#ibox` betinde: klientler bazası, jetkerip beriwshiler, xızmetkerler, shártnamalar, tovar anıqlamaları, kassalar hám rasxod túrleri, valyuta kursları, esabatlar, skladlar hám paydalanıwshılar (jámi 97 bólim; API gilt, Telegram hám seans betleri ádeyi qosılmaǵan). Qatarları ulıwma túrde kórsetiledi; parol, token hám ishki id maydanları hesh qashan shıqpaydı. Tek oqıladı.
- **Qarızdı basqasha bóliw** — dúkan iBox-ta sklad bolmasa, qarızlar territoriya, klient kategoriyası, ofis yamasa juwaplı satıwshı boyınsha alınadı; «Aq dúkan» atı usılardıń birinde tabılsa, ózi tańlanadı.
- **Rasxod hám kiris jazıw** — «Kassa» betindegi «− Rasxod jazıw» hám «+ Kiris jazıw»: summa, valyuta, túri, kassa, status (ótkerildi yamasa qaralama), pikir. iBox-qa `POST document/payment-made-other` hám `POST document/payment-received-other` bolıp jazıladı, tek túyme basılǵanda.
- **Tovar keliwin jazıw** — «Sklad» betindegi «+ Tovar keliwin jazıw»: jetkerip beriwshi, sklad, valyuta, tovarlar (sanı hám bahası), status (qabıllandı yamasa qaralama). iBox-qa `POST document/purchase` bolıp jazıladı, tek túyme basılǵanda.
- **Tovar kóshiriw** — «Sklad» betindegi «⇄ Tovar kóshiriw»: qaysı skladtan, qaysı skladqa, tovarlar hám sanı, status (qabıllandı yamasa qaralama). iBox-qa `POST document/transfer` bolıp jazıladı, tek túyme basılǵanda.
- **Kassalar arası ótkeriw** — «Kassa» betindegi «⇄ Kassalar arası»: qaysı kassadan, qaysı kassaǵa, summa, valyuta, status. iBox-qa `POST document/payment-transfer` bolıp jazıladı, tek túyme basılǵanda.
- **iBox dashbordı hám menyu** — «iBox bólimleri» betiniń joqarısında dashbord (búgin, keshe, bizge qarız, biziń qarızımız, eń kóp satılǵan tovarlar, kassadaǵı aqsha); bólimler iBox-tıń óz menyuı tártibinde (Tovarı, Sklad, Klientı, Postavshiki, Prodaji, Zakupki, Dengi, Otchetı, Nastroyki), hár biriniń astında iBox-taǵı atı, joqarıda izlew qatarı. Dúkan atı iBox-ta klient kategoriyası bolıp tabılsa («klient Ak Dukan»), qarızlar iBox-tıń «Doljniki» diziminen sol kategoriya boyınsha alınadı.
- **Inventarizaciya** — «Sklad» betindegi «Inventarizaciya»: sklad tańlanadı, sanalǵan tovarlar qosıladı hám hár biriniń sanalǵan sanı jazıladı; programma iBox qaldıǵı menen ayırmanı (artıq / kem) ózi kórsetedi. Artıq shıqqan tovarǵa ózine túser bahası soraladı. iBox-qa `POST document/inventory` bolıp jazıladı, ádette qaralama statusında.
- **Túymelerdi qosıw hám alıp taslaw** — «Sazlaw» → «Túymeler»: kerek emes menyu beti yamasa iBox-qa jazatuǵın túymeniń belgisi alıp taslansa, ol jasırıladı (maǵlıwmat óshpeydi); «Hámmesin kórsetiw» qaytaradı.
- **Buyırtpa forması iBox-taǵıday** — tovarlar keste bolıp kórinedi (# | Tovar | Qaldıq | Sanı | Bahası | Summa). Kesteniń sońǵı «Tovar» qatarın bassańız, iBox skladındaǵı tovarlar dizimi dárhál ashıladı (artikulı, bahası hám tańlanǵan skladtaǵı qaldıǵı menen; bar bolsa jasıl, joq bolsa sarı); atın jazsańız dizim súziledi. «Sklad (iBox)» tańlawı dúkan skladın ózi qoyadı, «Tek skladta barı» belgisi tek qaldıǵı bar tovarlardı qaldıradı. Tańlaǵannan keyin baha ózi qoyıladı, sanı jazılıp Enter basılsa keyingi tovarǵa ótedi; sanı bólshek bolıwı múmkin (12,5). Ólshem hám pikir qatardaǵı «⋮» túymesinde. iBox-qa jibergende «Filial» (ofis, mısalı «АК ДУКАН») hám formada tańlanǵan sklad zakazǵa jazıladı. iBox-qa kirilmegen bolsa, forma bunı anıq aytadı.
- **Valyuta almastırıw** — «Kassa» betindegi «$ Valyuta almastırıw»: kassa, baǵıt (sum → dollar yamasa dollar → sum), summa, kurs. iBox-qa `POST document/currency-exchange` bolıp jazıladı; bul hújjette qaralama joq, sonlıqtan jazıwdan aldın «tekserdim» belgisi soraladı.
- **Tólem qabıllaw** — «Qarız» betinde klient atın basıp, esap-kesap terezesinen «Tólem qabıllaw» ashıladı: summa, valyuta, kassa hám status saylanadı, tólem iBox-ta «Prixod» bolıp jaratıladı (`POST document/payment-received`). Dene iBox saytınıń óz forması jiberetuǵın denedey dúzilgen; tólem tólenbegen satıwlarǵa iBox saytındaǵıday bólinedi. Tek paydalanıwshı «iBox-qa jazıw»dı basqanda.
- **Buyırtpanı iBox-qa jiberiw** — buyırtpa betindegi «iBox-qa jiberiw» túymesi buyırtpanı iBox-ta «Zakaz» etip jaratadı (`POST document/order`): filial, sklad, status hám klient saylanadı; klient iBox-ta tabılmasa, jańadan jaratıladı (`POST outlet/client`). Hár qatar iBox tovarı bolıwı kerek. Jetkizip beriw, ornatıw haqı hám shegirme zakaz pikirine jazıladı, tólemler jiberilmeydi. Programma iBox-qa usı eki nárseden basqa hesh nárse jazbaydı.
- **Ustaǵa wazıypa** hám **Klientke xabar** — tayın tekst, kóshirip alıw yamasa Telegram arqalı jiberiw.
- **Sayttan kelgen buyırtpa** — onlayn dúkannan Telegramǵa kelgen tekstti qoysańız, klient hám esikler ózi toltırıladı.
- Rezerv nusqa alıw hám qayta tiklew («Sazlaw» beti).

Maǵlıwmat Claude artefaktı ishinde bulıtta (qálegen qurılmadan birdey), saytta — sol brauzerdiń ózinde saqlanadı.

- `buyirtpa/index.html`, `buyirtpa/app.css`, `buyirtpa/app.js` — programma
- `buyirtpa/katalog.js` — 71 modeldiń dizimi (`js/items.js` tan alınǵan; jańa model qosılsa, usı jerge de qosıń). Súwretler `img/thumbs/` papkasınan alınadı.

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
