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

## Bambuk Studio (`bambuk-studio/`)

Bambuk panel ushın interyer dizaynı hám smeta programması (ChatGPT Sites'taǵı Bambuk Studio'nıń kóshirmesi). Server kerek emes: papkanı qálegen statikalıq hostingke salsa isleydi.

- `bambuk-studio/catalog.json` — dúkan panelleri (atı, baxası, ólshemi); súwretleri `bambuk-studio/panels/` ishinde. Baxa ózgertiw ushın usı fayldı ózgertiń.
- Joybarlar, buyırtpalar, sklad hám jeke paneller tek sol brauzerde saqlanadı.
- Túp nusqadan ayırması: «Magazin iyesi» bolıp kiriw, iyesine ǵana ashıq «Tayar dizaynlar» hám serverdegi GPT súwret joq (`static.css` kiriw siltemelerin jasıradı).
- Kompyuterde sınaw: `python3 -m http.server`, keyin `http://localhost:8000/bambuk-studio/`

## TAYHU katalogı (`tayhu/`)

TAYHU bambuk panelleriniń katalogı: 29 panel, 4 túrli kórinis (`katalog-1.html` … `katalog-4.html`). claude.ai artefaktınıń kóshirmesi (tek 4-katalogtıń telefondaǵı kórinisi dúzetilgen), server kerek emes.

- `tayhu/tex/` — panel teksturaları, `tayhu/interyer/` — interyer súwretleri, `tayhu/vid/` — videolar (B-285 te video joq, súwreti `tayhu/media/` ishinde)
- Basqarıw: ← → keyingi/aldıńǵı panel, probel — toqtatıw

## TAYHU 3D (`tayhu-3d/`)

TAYHU bambuk panelleri 3D bólmede: 74 panel, 8 tayar dizayn, 5 dizayn túri (tolıq diywal, 3D portal, reyka, eki panel, barlıq diywal), 5 bólme, LED, kún/tún, kerekli panel sanı, súwret hám real foto.

- `js/panels.js` — paneller hám tayar dizaynlar dizimi. Jańa panel qosıw: `panels/b-N.jpg` (610×1500, tolıq 1,22×3 m list) hám `panels/s/b-N.jpg` (168×224), sońınan dizimge bir qatar.
- Súwretler `t.me/tayhugallery` videolarınan tuwrılanǵan. B-265…268, bir reńli paneller — tek reńi alınǵan; B-340 hám B-343 naǵısı B-342 niń, B-4 naǵısı B-263 tiń súwretinen, reńi óz videosınan.
- `js/room3d.js`, `js/tex.js`, `js/calc.js`, `vendor/` — `bambuk/` baǵdarlamasınıń dvigateli; `js/showroom.js` — TAYHU materialları, LED hám portal.
- `js/pano.js`, `pano/` — 360° foto bólme (bas kórinis). `<saxna>-<flat|portal|slat>-<d|n>.webp` — render etilgen bólme, `-l.webp` — panel ústindegi jaqtı, `-m.webp` — maska; `-s`, `-ls`, `-ms` — sol úshewiniń jeńil (2048) nusqası (`tools/tayhu-render/web.py`); panel, profil hám reyka reńi brauzerde qoyıladı, sonlıqtan jańa panel ushın qayta render kerek emes. Tiykarǵı ólshem 4,88×5,4×3 m.
- Tezlik: súwretler `js/decode.js` arqalı bólek aǵımda ashıladı; dizayn almasqanda aldın jeńil nusqa, keyin tolıǵı qoyıladı; ashılǵan teksturalar este qaladı (`store`, sheklewi `ROOM`); basqa dizaynlar bos waqıtta aldın ala júklenedi (`warm`). 3D kóriniste jarıq sanı ózgermewi kerek (`even`), bolmasa videokarta barlıq materialdı qayta jıynaydı.
- 3D ashılıwı: mebel `mebel/<atı>-g.bin` (ayırma menen qısılǵan geometriya) hám `-cs/-ns/-os.webp` (jeńil), `-c/-n/-o.webp` (tolıq, keyin qoyıladı) — `tools/tayhu-render/pack.py` (`mbout.py` dan keyin iske túsiriledi). Foto kórinip turǵanda 3D bólme artta tayarlanadı (`pre3d`), keshikken mebel kelgen waqıtta qoyıladı (`arrive`), shaderler `compileAsync` menen jıynaladı.
- 3D kórinis 360° fotoǵa jaqınlatılǵan: pol fotodaǵı materialdıń ózi (`floors/<id>.jpg`, `FLOOR3` — `js/showroom.js`; pol tańlawı foto menen 3D da bir — `pol`, eski `floor` parametri `readHash` ta awdarıladı), terezede aq tyul (`M.sheer`, `sheerCanvas()`) hám onıń artında tunıq emes kóshe (`skyCanvas()`), perde hám shıraqlar fotodaǵıday. Jaqtılıq sanları — `LIGHT` (`js/room3d.js`), tún — `Showroom.lights()`.
- Tezlik: kamera qozǵalǵanda súwret waqtınsha jeńilleydi (`move()`/`pace()`/`ratio()` — kadr 30 ms ten assa piksel sanı azayadı, toqtaǵanda `still()` qayta anıq sızadı; skrinshot hám «Реал фото» aldınan `still()` shaqıradı). Shaǵılısıw eki kadrǵa bólingen (`bakeStep`).
- «Фото дизайнлер» (`#photos`, `photoAt()`/`step()` — `js/app.js`): aldın ekrandaǵı házirgi kórinis ashıladı (`nowShot()` — 360°, 3D yamasa óz bólme, 2400 px), ‹ › menen tayar fotolar (`photos/<nomer>.jpg`), birinshi bolıp sol saxna hám paneldiki.
- Telefon (≤860px): sahnada tek TAYHU, 360°/3D/Өз бөлмем, panel atı hám tómende Артқа · Түн · Сүўрет · Меню. Qalǵan túymeler (`#tools`, LED, tolıq ekran, `.act`, Фото дизайнлер) «Меню» betinde (`#sheet`); kompyuterde sol túymeler burınǵı ornında (`.sheet{display:contents}`). Túymelerdi kóshiretuǵın — `dock()` (`js/app.js`).
- `js/cut.js` — «Bóleklep» túri: hár diywal 6 bólekke shekem, hár bólekte óz paneli yamasa reykası, eni, panel biyikligi (`cut` hash parametri). Shader bólegi — `CUT`, `js/glsl.js`.
- `js/nagis.js` — «Panel naǵısı» (tayar naǵıs kartaları interfeysten alınǵan, `n`/`nb` tek eski silteme hám joybarlar ushın): tańlanǵan paneldiń súwretinen jańa list (shırsha, romb, qıya, jatıq, kvadrat, kirpish) jıynaladı, sonlıqtan barlıq rejimde birdey kórinedi (`n`, `nb` hash parametrleri). Naǵıslı panellerdiń taza aǵash beti — `panels/g/`, `tools/tayhu-render/grain.py`. Smetada kesindi ushın shama menen 5–15% qosıladı. «Jıljıtıw hám aylandırıw»: `m`, `mb` = `x,y,múyesh`; naǵıs bir neshe list eninde (`span`) úzilmey salınadı, súyregende jeńil súwret (`patch()`), toqtaǵanda tolıǵı qoyıladı. Bóleklepte hár bólektiń óz jılısıwı bar: `cut` ishinde `b-342!x,y,múyesh*eni`. «Bóleklew» túymesi (`#zgo`) diywaldıń ústinde redaktordı ashadı: `spot()` diywal noqatın ekranǵa túsiredi, shegaralar `border()` menen súyreledi. `Cut.spread()` — tańlanǵan diywaldı qalǵan úshewine kóshiredi. `Cut.write()` — jazılǵan enler («1,22 + 2,44») boyınsha bóledi. «Панели» — bólek panelin diywaldıń ózinde tańlaw (`panelStrip()`), «Артқа» — ulıwma tariyx (`commit()`/`back()`, 60 qádem, Ctrl+Z). «Óz bólmem»: súwret keminde 2400 px te sızıladı, múyeshti súyregende lupa (`Own.loupe()`) shıǵadı. Diywaldıń eni hám biyikligi fotonıń ústinde jazıladı (`wallSize()`). «Kesiw kartası» (`js/map.js`): barlıq diywaldıń bólekleri birge listlerge salınadı, qaldıq ulıwma esaplanadı; smeta sanı da usınnan alınadı.
- `js/ost.js`, `js/ostui.js` — «Қалдықтан дизайн»: бир панель алынып, орны қалған листлердиң қалдығынан жыйналады (1 лист үнем).
- Номерлер: `plan()` ҳәр листке номер, кусокларға 6A, 6B береди; `#num` түймеси (`ndraw` in `js/app.js`) оларды дийўалдың үстинде көрсетеди.
- `js/work.js` — smeta (panel sanı × baha, jumıs m², jetkiziw, jeńillik, PDF) hám joybarlar. Bahalar `localStorage`, joybarlar IndexedDB — tek usı brauzerde. B-342 niń baslanǵısh bahası (240 000) — `js/app.js`.
- `js/own.js` — «Óz bólmem»: klient fotosındaǵı diywalǵa panel (4 múyesh, jaqtı fotodan alınadı, mebel ústi sıpırıp ashıladı). Foto hesh jerge jiberilmeydi.
- `js/mine.js` — óz panelleri («+ Qosıw»): súwret 4 múyeshi boyınsha tegislenip (`sheet()`), 976×2400 list jasaladı; bir bólegi ǵana bolsa aynaday qaytalanadı. Tek brauzerde (IndexedDB `tayhu3d-p`) saqlanadı, ataması `b-my…`; silteme menen basqa adamǵa ótpeydi. Hámmege kerek panel `panels.js` ke qosıladı.
- `js/panno.js` — «Kólemli panno» (`mix=panno`, `pn`): qutı, LED oyıq, qıya baǵana, belbew. `shape()` kese kesimi barlıǵına ortaq: 3D (`solid()` → `showroom.js`), 360° hám óz foto (`paint()` — kamera kózinen diywalǵa túsirilgen súwret, `ost` túrindegi waqıtsha panel), kesiw kartası (`parts()` — qutı hám baǵana jayılǵan eni menen, 8-«diywal»). Kamerası — `eye()` (app.js). Ekinshi túri — «Tolqın» (`pn=w;…`, `wave()`, `solidW()`): dóńgelek múyeshli aǵash jup, iyilgen paneller, LED; tolqınnıń panel eni — iymek sızıqtıń uzınlıǵı. Úshinshi túri — «Reyka hám ayna» (`pn=m;…`, `mirror()`, `laths()`, `solidM()`): qıya reyka (`s`), tas panel, ayna, ortasında tik reykalar. 360° fotoda aynadaǵı kórinis `refl/<saxna>-<d|n>-<l|r>.webp` súwretinen alınadı (`shine()`), 3D de haqıyqıy shaǵılısıw; qıya reykalar kesiw kartasında 9- hám 10-«diywal». «Barlıq diywal» (`pa=1`; jazılmasa — burınǵıday tek 1-diywal): `pnPlan()` (`js/app.js`) hár diywaldı aralıqlarǵa bóledi — esik-ayna tusı (±6 sm) hám 1,5 m den tar jer tegis panel (`p`), qalǵanına óz enindegi panno (`shape(o, eni)`); bir diywalda 6 bólekten aspaydı. 3D de hár aralıq óz toparında (`buildWall`, haqıyqıy lampalar tek 1-diywalda), 360° fotoda hár aralıqqa óz súwreti (`eyeOf(k)` — kamera sol diywalǵa qaray qay jerde; `paint()` tiń `cx`), kúshsiz telefonda qabatlar kishireytiledi (`layers(…, lean)`). Kesiw kartasında «diywal» nomerleri: 20+k — k-diywaldıń jayılǵanı, 30+2k(+1) — qıya reykası (`host()`, `js/map.js`). Mebel tórt diywaldan da relef qalıńlıǵına shegindiriledi (`Lay.DEEP.all`).
  - Tórtinshi–altınshı túrleri (`gen`): «Baǵanalar» (`pn=c;…`, `cols()`), «Baspaldaq» (`pn=s;…`, `steps()`), «Orta qutı» (`pn=t;…`, `center()`), «Ritm» (`pn=r;…`, `rhythm()`), «Qırlı» (`pn=z;…`, `zigzag()` — qıya betler, `flats()` siz, `slope` belgisi menen). Qalǵanları `flats()` arqalı: kese kesimi tek tegis betler dizimi, qalǵanı (qaptalı, saya, LED, metall múyesh, listlerge bóliw, kesiw kartası) ulıwma esaplanadı — jańa usınday túr qosıw ushın tek betler dizimin beretuǵın funkciya, `KIND`, `NAMES`, `TARGETS` qatarı hám `pn/<k>.webp` súwreti kerek. Túr túymeleriniń súwretleri `pn/` da (`Panno.paint()` penen alınǵan aldınan kórinis).
- `js/kassa.js` — joqarıdaǵı 5 túyme: Buyırtpalar, Sklad, Payda, Katalog hám bahalar, Esap. Maǵlıwmat `localStorage` `tayhu3d-kassa` (tek usı brauzerde; nusqası JSON fayl bolıp alınadı hám tiklenedi), satıw bahası smetanıki menen birdey (`rates.price`). «Satıldı» basılǵanda ǵana skladtan alınadı hám paydaǵa kiredi.
- `js/ceil.js` — potolok. «Потолок» bóliminde 4 túr: fotodaǵıday (aq), natyajnoy, panel, reyka. Natyajnoy `S.ce = n.<úlgi>.<diywaldan sm>.<eki ramka arası sm>.<sızıq sanı>.<jaqtı>.<shetki jaqtı>.<polotno>` bolıp jazıladı (úlgiler: tegis, jaqtı ramka, trek ramka, trek hám ramka, eki ramka, qatar sızıqlar; shetki «парящий» jaqtı: jıllı/aq/fiolet). `shapes()` tuwrı múyeshler dizimin (≤48) beredi: 360° fotoda `resize.js` sheyderi sızadı (`cr/ct/cn/cl/cg`, fotodaǵı potolok shıraqları jasırıladı, reńli polotnoda jaqtı fotonıń ózinen alınadı), 3D-de `showroom.js → stretch()` jaqtı qutılar, qara trek, spotlar hám shetki jaqtı qoyadı. `bill()` — smeta qatarları (`nt-area` м², `nt-glow`/`nt-prof` м, `nt-line` м, `nt-track` м, `nt-spot` dana; pútin sanǵa joqarıǵa dóńgeleklenedi), bahaları «Каталог ҳәм баҳалар»da. Iyilgen sızıqlar (dóńgelek, oval, jumalaq ramka, tolqın) shaderde formula menen sızıladı (`ct`: 5 oval, 6 jumalaq ramka, 7/8 tolqın), 3D hám uzınlıǵı ushın `shapes().C` kesindileri. Lyustra (`S.ce` niń 9-bólegi: `r` saqıyna, `t` úsh saqıyna, `s` sharlar) — `lustre()` bir derek: 360° fotoda nur adımlaw menen (`lus()`, `lu/lr/lb/lw`), 3D-de torus/shar/sım; smetada `nt-lust`. Lyustranı jılıstırıw hám ólshemi: `S.ce` niń 10–12-bólekleri (`lx`, `ly` — ortadan sm, +x ońǵa, +y aldıńǵı diywalǵa; `ls` — %, 50–200), diywalǵa 30 sm den jaqın barmaydı; `shapes()` → `lpos`, `lsc`, shaderde `lp`. 13-bólegi `ld` — potoloktan qansha tómen ilinedi (sm; 0 — `autoDrop()`, eń kóbi `maxDrop()`: astı poldan 2 m den tómen túspeydi). Panel/reyka potolok (`S.ce` — material id, `S.cd` — baǵıtı) kesiw kartasına 7-diywal («Потолок») bolıp kiredi. «Өз бөлмем»de potolok ózgermeydi.
- Telefon basqarıwı (≤860 px): uzın bet 6 qısqa bólimge bólinedi — Дизайн, Панель, Бөлме, Пол, Потолок, Смета (`section[data-tab]`, `TABS`); hár waqıtta birewi kórinedi, fotonıń astındaǵı `#jump` qatarı ashadı (`jumpUI()`, `setTab()` — ashqannan soń `ui()` qayta sızadı, sebebi jasırın bólimniń ólshemi nol). «Смета / Жойбарлар / Кесиў картасы / Қалдықтан дизайн» túymeleri «Смета» bóliminde. Bóleklew qosılsa «Панель», «Мебельди өзгертиў» basılsa «Бөлме» ózi ashıladı; bos bólim (óz bólmemde Пол, Потолок) qatardan túsedi. Kompyuterde hámmesi burınǵıday bir bette; bóleklew / naǵıs jıljıtıw rejiminde (`mving`) `.mvb` túymeler qatarı sahnadan fotonıń astındaǵı `#mvdock`qa kóshedi (`moveUI()`), diywal ashıq qaladı: 1-qatar — en jazıwı, ⟲ ⟳, «Болды», 2-qatar — Артқа, Панели, Бөлиў, ⇤ ⇥, Алыў; «‹ ›-дийўал» túymeleri sahnanıń tómeninde; «Қалған 3 дийўалға да» telefonda tek tómendegi kartada; panel torı 3 qatar bolıp qısqaradı (`gridUI()`, «Ҳәммесин көрсетиў»; tańlanǵan panel basında turadı); ólshem qatarlarında «−» hám «+» túymeleri (`pm()`, panno hám potolok — teris sandı da teredi); súrgishler `touch-action:pan-y` (betti aylandırǵanda ózgermeydi), barmaq ushın tutqası úlken; «Потолок»ta «Потолокқа қараў» (360° fotoda `Pano.up()`, 3D-de `Room3D.view('ceil')` — múyeshten tómennen qaraydı, sol waqıtta `maxPolarAngle` keńeyedi). «Өз бөлмем»de `#owntools` ekrannan shıqpaydı.
- Rabochiy stolǵa / bas ekranǵa shıǵarıw (PWA, `manifest.webmanifest`): `#inst` túymesi bárqulla bar (ornatılǵan bolsa joq). Brauzer ózi soray alsa (`beforeinstallprompt`) — sol soraw hám bir ret shıǵatuǵın tómengi lenta (`#instbar`, `tayhu3d-inst`); soray almasa — `instSteps()` brauzerge qarap qol menen shıǵarıw jolın kórsetedi (`#insth`: Chrome, Edge, Samsung, Safari, Yandex, Firefox).
- `js/sync.js` — telefon hám kompyuterde birdey maǵlıwmat: dúkan aynasınıń astındaǵı «Синхронлаўды қосыў». Server joq — paydalanıwshınıń óz Puter (puter.com) akkauntındaǵı KV saqlawı (`https://js.puter.com/v2/`, tek qosılǵanda júklenedi). Hár ózgeristen keyin hám minut sayın: serverdegisin alıp, `merge(base, local, server)` penen biriktirip, qayta jazadı (buyırtpa — id boyınsha, sklad — háreketler diziminen qayta esaplanadı, bahalar — gilt boyınsha). Giltler: `tayhu3d` (bas jazıw: `rev`, `n`, `chain`, `epoch`) hám `tayhu3d.<rev>.<i>` (bólekler). Sınaw: jalǵan Puter menen eki brauzer.
  - Joybarlar («Жойбарлар») hám óz paneller de sinxronlanadı: `shelf(cloud, src)` — hár zat óz giltinde (`tayhu3d-pr` / `tayhu3d-my` = dizim `{e: {id: [t, n, x]}}`, denesi `tayhu3d-<name>.<id>.<t>.<i>` 150 000 belgilik bóleklerde; panel súwretleri base64). Eki jaqta da ózgerse — keyin ózgergeni qaladı; óshirilgeni belgi (`x = 1`, jergilikli `tayhu3d-prdel` / `tayhu3d-mydel`) arqalı basqa qurılmada da óshedi. Dúkan sinxronınan keyin `engine`niń `more` ilgegi arqalı júredi (`app.js`: `KS = kassa({more})`); `work.js` `projects().shelf`, `mine.js` `mineUI().shelf`. Basqa qurılmadan kelgen joybar `guest()` arqalı tazalanadı. «Жойбарлар» aynasında halı hám «Синхронлаўды қосыў» túymesi (`#prsy`). Haqıyqıy Puter akkauntı menen sınalmaǵan (test: jalǵan Puter, eki brauzer).
- iBox-tan satıw bahaları (`js/ibox.js` → `priceTypes`, `priced`; `js/kassa.js` → `ibPrices`): «Баҳалар» betindegi «iBox-тан баҳаларды алыў». Baha = `expected_income / quantity` (sol `report/days-in-stock/by-product` esabatı, `price_type_id` menen), sonlıqtan tek skladta bar panellerdiń bahası shıǵadı. Ózi jazılmaydı: aldın dizimi kórsetiledi, «Баҳаларды жазыў» basılǵanda ǵana `rates.price` ózgeredi; ádepki rejim — tek bos bahalardı toltırıw. Sumda emes baha alınbaydı; `price_type: null` (iBox ózindik baha boyınsha sanaǵan) bolsa hesh nárse jazılmaydı. Tek oqıydı.
- «Дийўалды бөлеклеў» (`js/cut.js` → `cutUI`): tórt diywal bolsa joqarıda diywal tańlaw túymeleri (`.wtabs`: «1-дийўал … 4-дийўал», neshe bólek yamasa «бос»), tómende tek tańlanǵan diywaldıń kartochkası. Túyme basılsa kórinis sol diywalǵa burıladı (`ctx.turn`: 360° — `O.look`, 3D — `R.view('wall')`). Saqlanıw formatı (`S.cut`, «|» menen tórt diywal) ózgermedi. Bos diywalda «N-дийўалдан көшириў» (`spread` qaǵıydası: enleri saqlanadı, uzınlıq parqı sońǵı bólekke túsedi), tolı diywalda «Бул дийўалды босатыў» (eki basqısh; basqa diywalda panel bar bolǵanda ǵana). «Еки шетине рейка қойыў» / «Панель + еки шетине рейка» (`Cut.sides`): reykanıń eni basqa diywaldıń shetki reykasınday, ol joq bolsa ortası pútin 1,22 m listlerden shıǵatuǵınday; reykası bar shetke tiymeydi, 6 bólekten aspaydı. Súwrettiń ústindegi «Бөлеклеў» rejiminde eki jaqta «‹ N-дийўал» / «N-дийўал ›» túymeleri (`zturn`): súwret te, oń jaqtaǵı kartochka da sol diywalǵa ótedi; bos diywalda rejim óshpeydi, «Панель қойыў» / «Панель + еки шетине рейка» shıǵadı (`bare`, `zfill`).
- Ornatıw túymesi (`#inst`, `beforeinstallprompt`): telefonda «Телефонға орнатыў», kompyuterde «Компьютерге орнатыў» (Chrome/Edge rabochiy stolǵa belgi qoyadı); bas tartılsa túyme qayta shıǵadı.
- Óshirilgenlerdi basqa telefonǵa ótkeriw (`js/app.js` → `hidLink`, `takeHid`): «Басқа телефонға жибериў» `#hid=342.263.286-1` siltemesin jasaydı («b-» sız, noqat penen; óz panelleri jiberilmeydi). Silteme ashılǵanda (bet jańa ashılsa da, ashıq turǵan betke kelse de) dizim tolıq almastırıladı, `hid` mánzilden alıp taslanadı; dizayn parametrleri menen birge kelse, dizayn da ashıladı. Ádettegi dizayn siltemesi dizimge tiymeydi.
- Mánzildi jazıw (`putHash`, `mark`): sırttan silteme kelip, `hashchange` ele islenbegen bolsa, programma onı óz jaǵdayı menen basıp ketpeydi.
- Panel torınan óshiriw (`js/app.js`, `hid`): «Өшириў» rejiminde basılǵan panel tordan jasırıladı, qayta basılsa qaytadı. Tek tordan (hám bólek panelin tańlaw qatarınan) jasırıladı: `PANELS`, `cat`, saqlanǵan joybar, smeta, sklad ózgermeydi. Saqlanıwı — `localStorage['tayhu3d-hide']` (id dizimi), tek usı brauzerde. «Складта жоқларын өшириў» — skladta sanı joq panellerdiń bárin bir basıwda jasıradı. «Бөлеклеп» dizimine de ósherilgenler shıqpaydı (qollanılıp turǵanınan basqası).
- `manifest.webmanifest`, `icons/` — telefonnıń bas ekranına ornatıw (belgi, tolıq ekran). Android brauzeri usınsa «Телефонға орнатыў» túymesi shıǵadı (`beforeinstallprompt`, `js/app.js`); iPhone-da Safari «Bólisiw → Bas ekranǵa». Service worker joq: bet hár waqıt sayttan alınadı.
- `js/ibox.js` — «Sklad» betindegi «iBox-tan alıw»: iBox-taǵı «Dekor» hám «A-Bazar» skladlarınan tek bambuk panellerdiń sanın aladı (kategoriyasında yamasa atında «bambuk» bar tovarlar; atındaǵı «B-227» kodı boyınsha katalogqa baylanadı, tabılmaǵanı «Katalogta joq» bolıp qosıladı). Tek oqıydı (`user/login`, `core/directory`, `report/days-in-stock/by-product`), san ózi alınıp turadı (`sync()`, `js/kassa.js`): iBox-qa bir ret kirilgennen keyin bet ashılǵanda, betke qaytqanda hám ashıq turǵanda hár 5 minutta, hesh nárse basılmaydı; bos juwap yamasa internet joqlıǵı skladtı ózgertpeydi. «Складларды таңлаў» — qaysı skladlardan alınatuǵını hám aldın ala dizim. Token `localStorage` `tayhu3d-ibox`; usı brauzerde sayttaǵı «Sklad», «Esap» yamasa «Laminat / Esikler / Bahalar» betine kirilgen bolsa (`sklad.ibox`, `neo-sawda-esap-ibox`, `satiw.ibox`), parol soralmaydı — sol kiriw qollanıladı.
  Skladta esapta turǵan paneldiń sanı dizayn betinde de kórinedi (`inStock()`, `js/kassa.js`): panel súwretiniń múyeshinde sanı, «Складта бар» súzgishi (skladta sanı 0 den kóp paneller), «Керекли панель» diziminde «складта N» yamasa qızıl «жетпейди». Sklad bos bolsa hesh nárse ózgermeydi.
- `js/resize.js` — 360° fotonıń ólshemin ózgertiw (hár ólshem 0,1–100 m — `LIM`, `js/app.js`; 30 m den (biyiklik 10 m den) úlken san jazılsa «sm bolsa…» dep eskertiledi; 2,4×2,8×2,4 ten kishi bolsa `tiny()` — bos bólme hám sıyatuǵın mebel). Foto eki qabat: bos bólme (`-h.jpg`, `-hl.jpg`, `-hm.png` — mebelsiz jerler) hám mebel (`<saxna>-i.png` — nomer, `<saxna>-v.bin` — tereńlik). Diywallar jańa ólshemge kóshedi, panel sanı qayta esaplanadı, mebel óz kóleminde qaladı. Tiykarǵı ólshemde ápiwayı foto kórsetiledi, qosımsha fayllar júklenbeydi.
- 360° fotodaǵı pol (`pol` hash parametri, `FLOORS` — `js/pano.js`): `floors/<id>.jpg` — material (Poly Haven, CC0), `pano/<saxna>-<d|n>-f.jpg` — poldaǵı taza jaqtı, `<saxna>-i.png` kók kanalı — pol maskası.
- 360° render: `tools/tayhu-render/pano.py <saxna> <flat|portal|slat> <d|n> 4096 28 4 out.exr`, sońınan `lut.py` hám `post.py <exr papka> <pano papka> divan_d …`. `portal`/`slat` ushın `CUT=.36,.64,.33,.7`.
- Ólshem qabatları: `layer.py <saxna> <flat|portal|slat> <d|n> <id|bg> <eni> <sample> <thread> out.exr` (id — 4096/1, bg — 2048/24), sońınan `lpost.py <exr papka> <pano papka> id divan …` hám `lpost.py … bg divan_d …`.
- Pol: `floor.py <saxna> flat <saxna>_fl.exr` (maska hám reń), sońınan `fpost.py <pano exr> <ólshem exr> <pano papka> divan …`; materiallar — `floors.py <Poly Haven papkası> tayhu-3d/floors`.
- `js/lay.js` — «Esik, tereze, mebel»: jaylasıw (`lay` hash parametri; bos bolsa fotodaǵı tayar jaylasıw), joqarıdan plan, ólshem, buruw, qosıw, óshiriw. Smeta maydanınan esik hám tereze shegeriledi, panel sanınan shegerilmeydi.
- `js/items.js` — jaylasıw ózgergende 360° foto eki qabat boladı: bos bólme fotosı (`pano/bos-…`) hám ústinde three.js mebel, esik, tereze (jaqtısı usı bólmeniń `mebel/env-<d|n>.png` kartasınan, sayası `mebel/<atı>-s.png`). 3D kórinis te usı modellerdi aladı. Zattı basıp tańlaydı, tańlanǵandı súyreydi.
- Bos bólme: `bos.py <flat|portal|slat> <d|n> 4096 28 4 out.exr` (`portal`/`slat` ushın `CUT` hám 36 sample), `bos.py flat d 4096 1 4 bos_fl.exr fl`, `bos.py flat <d|n> 512 160 4 env_<d|n>.exr env`, sońınan `post.py <papka> <pano papka> bos_d bos_n` hám `bospost.py <papka> <pano papka>`.
- Mebel: `mebel.py <papka> sofa bed …` (dizim — fayldaǵı `K`), sońınan `mbout.py <mebel papkası> <bos papkası> tayhu-3d` (`mebel/` hám `js/mebel.js` ti jazadı). Jańa zat qosıw: `K` ǵa qatar, `js/lay.js` tegi `KIND` ke atı.
- `photos/1..8.jpg` — 8 tayar dizaynnıń foto sapalı súwreti («Фото дизайнлер» túymesi), tártibi `DESIGNS` penen birdey; `designs/` — solardıń kishi kórinisi. Bular aldın ala render etilgen: dizayn ózgerse, súwretti qayta islew kerek.
- `tools/tayhu-render/` — render skriptleri (Blender Cycles, `pip install bpy`). Bos papkada `python <jol>/dl.py $(cat <jol>/assets.txt)`, sońınan `python <jol>/scene.py <1-8> 1600 72 4 out.png`. Mebel, tekstura hám HDRI: Poly Haven (CC0).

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
