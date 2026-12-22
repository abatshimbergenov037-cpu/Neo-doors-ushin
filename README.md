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

## Bambuk panel — esap hám 3D dizayn (`bambuk/`)

Bambuk (kómir-bambuk) paneller hám 3D reykalar dúkanı ushın programma. Telefonda da, kompyuterde de isleydi, ornatıw kerek emes — brauzerde ashıladı: `bambuk/index.html`.

**Ólshemler** — bólmeniń uzınlıǵı, eni, biyikligi (metrde: `5.2` yamasa santimetrde: `520`). **Bólmeniń forması** úsh túyme menen saylanadı: «Тортмүйеш» (uzınlıǵı × eni), «Көп мүйешли» (múyesh sanı 3–12 hám bir tárepiniń uzınlıǵı — altı, segiz múyeshli zal, shiypan) hám «Домалақ» (diametri; dóńgelek 2–8 diywalǵa bólinedi, hár bólegine óz paneli, esigi, aynası). Tórtmúyesh hám kóp múyeshli bólmede hár diywaldı «Иймейиўи» menen dóńgelek etiwge boladı: diywaldıń ortası sırtqa qaray neshe metr (yamasa santimetr) shıǵadı, mısalı zaldıń yarım dóńgelek tóri. Dóńgelek diywaldıń uzınlıǵı dóńgelek boyınsha alınadı, paneller sonday kesiledi; bir-birine tegis ótetuǵın eki dóńgelek diywaldıń arasına múyesh profili emes, H profil qoyıladı. Ólshemlerdiń astında bólmeniń joqarıdan kórinisi: diywallardıń nomerleri, esik hám aynalar, pol maydanı hám perimetri; diywaldı basıp saylawǵa boladı. Tórtinshi túyme **«Өзим сызаман»** — klient jibergen súwrettegi bólmeni ózińiz sızasız: bólmeniń joqarıdan kórinisinde múyeshlerdi barmaq penen súyrep jılıstırasız (5 sm adım menen, qońsı múyeshke tegislenedi), diywaldıń ortasındaǵı «+» jańa múyesh qosadı, múyeshti basıp saylasańız onı «Мүйешти кесиў» menen kesiwge (mısalı kondicioner turǵan qıya diywal) yamasa óshiriwge boladı. Baslaw ushın úlgiler bar: tórtmúyesh, múyeshi kesilgen, Г-tárizli. Astındaǵı dizimde hár diywaldıń anıq uzınlıǵı hám aqırındaǵı múyeshi jazıladı (90° — tuwrı, 135° — kesilgen, 270° — ishke shıǵıp turǵan múyesh); aqırǵı diywal bólmeni ózi jabadı. Ishke shıǵıp turǵan múyeshke «Сыртқы мүйеш профили» esaplanadı, onıń baxası katalogta bólek jazıladı. **«Сүўреттен сызыў»** — klient jibergen súwretti (yamasa bir bólmeniń bir neshe súwretin) saylaysız (qáleseńiz bólme haqqında bilgenińizdi de jazasız, mısalı «5 × 4 m, shep múyeshi qıya»), Claude onı qarap bólmeni ózi sızadı: diywallardı súwrettegi tártibi boyınsha shepten ońǵa, uzınlıǵın, múyeshlerin («tuwrı», «qıya», «ishke shıǵıp turǵan»), esik hám aynalardı, shiypan biyikligin. Súwrette kórinbegen diywallardı (kóbinese kameranıń artındaǵı) programma tuwrı diywal menen ózi jabadı. Súwretten alınǵan ólshemler shamalap alınadı, sonlıqtan olardı ruletka menen ólshep, dizimde durıslaysız. Bul túyme Claude qosımshasındaǵı nusqada isleydi (Claude súwretti dúkan iyesiniń óz Claude akkauntı arqalı kóredi, Claude-tıń limitinen alınadı); bul saytta túyme sol nusqaǵa silteme beredi (`config.js` → `aiLink`). Hár diywalǵa panel saylanadı; diywaldı bólimlerge bóliwge boladı (mısalı ortası mramor, eki shetinde reyka), esik hám ayna qosıladı, panel biyikligin (mısalı 1.2 m) jazıwǵa boladı. Bir esapta bir neshe bólme.

**Esap** — hár diywal panel eni boyınsha qatarlarǵa bólinedi, esik/ayna astındaǵı bóleklerge panel kerek emes, qalǵan kesindiler (mısalı 3.2 m diywaldaǵı 0.4 m bóleklerdi) basqa listlerge jıynaydı. Nátiyjede:
- neshe list panel / neshe reyka (kesiw kartası menen: qaysı bólek qaysı diywalǵa)
- birlestiriwshi (H), ishki múyesh hám shet (F) profilleri — profil uzınlıǵı boyınsha neshe dana
- klej (1 dana neshe m² ge jetetuǵını sazlamada), montaj (1 m² baxası), jetkizip beriw, skidka, zapas %
- hár qatardıń sanın qolda ózgertiwge boladı («есап бойынша N» qaytaradı)

**Dizayn** — bólmeniń 3D kórinisi: diywaldı basıp, paneldi saylań; profil reńi (altın, kúmis, qara, aq), pol, diywal reńi, mebel (zal, jataq bólme, as úy, kabinet, koridor). «Дайын дизайнлар» — bir basıwda tayın dizayn: saylanǵan diywal akcent boladı (ortası mramor, shetleri reyka), basqa diywallar, profil hám pol oǵan say. Kórinisler: ishinen, joqarıdan, diywalǵa tuwrı.

**Dizayndı programma oylap tabadı.** Dizayn betiniń ońındaǵı **«Дизайн ойлап тап»** — sol bólmege say 4 jańa variant, hár biriniń 3D súwreti menen: akcent diywal ózi saylanadı (eń keń, esigi joq diywal), ortasına mramor, oniks, ayna yamasa aǵash, eki shetine reyka, basqa diywallarǵa tınısh jaqtı panel; profil, pol hám diywal reńi soǵan say. Hár basqanda jańaları shıǵadı, ózińiz súwretke túsirip qosqan panellerge artıqmashlıq beriledi. Unaǵanın basıń — bólmege qoyıladı («Артқа» menen qaytadı). **«Claude ойлап тапсын»** — Claude bólmeniń diywalların, sizdiń katalogıńızdı hám klienttiń qálewin (mısalı «qara-altın, klassika») oqıp, 3 dizayn oylap tabadı, hár biriniń qısqa túsindirmesi menen; bólmeniń súwreti bolsa, onı da qaraydı.

**Klienttiń óz súwretine panel.** «Дайын дизайнлар» qatarındaǵı **«Клиенттиң сүўретине»** — klient jibergen bólme súwretin saylań: paneller tuwrıdan-tuwrı sol súwrettegi diywallarǵa, perspektiva menen jabısadı, súwrettegi jarıq hám sayalar saqlanadı. Hár diywal — tórt múyeshli ramka: onı basıp saylaysız, múyeshlerin barmaq penen diywaldıń múyeshlerine súyreysiz (qońsı diywaldıń múyeshine ózi jabısadı), súwretten tısqarı shıǵıp turǵan múyeshler ushın átirapında bos jer bar. «Дийўал» — jańa diywal, «Айна / есик» — panel jabıspaytuǵın jer (ayna, esik, esiksiz oyıq, kondicioner), **«Пол»** — polǵa laminat yamasa plitka: onıń joqarǵı eki múyeshin diywallardıń túbine, tómengilerin súwrettiń tómengi múyeshlerine qoyasız, al perspektivası aldıńǵı diywaldan ózi alınadı (diywallardıń ústine shıqpaydı), «Бурынғы пол» — poldı ózgertpew. «Өшириў». Saylanǵan diywalǵa panel yamasa tayın dizayn saylanadı; diywaldıń enin jazsańız (yamasa programma súwretten shamalaydı), paneller hám reykalar óz ólsheminde sızıladı. **«Бурынғы»** basıp tursańız — klienttiń bastapqı súwreti. **«Сүўретти алыў»** — tayın súwret (ol smetaǵa da, sol bólmeniń 3D súwretiniń astına qosıladı), **«Алдын / кейин»** — eki súwret qatar. Remonttaǵı bólmeler de boladı: jalańash beton, kirpish, gipsokarton, kolonnalar hám nishalar (kolonnanıń aldı, hár qaptalı, nishanıń túbi bólek diywal). Beton ústindegi daqlar, simlar hám diywaldıń aldında turǵan nárseler (narvon, stol, qaplar) paneldiń ústine túspeydi: diywal hám pol jabılsa, olar súwretten joǵaladı; aynadan túsken kún nurı saqlanadı. Claude qosımshasındaǵı nusqada súwret ashılǵanda Claude diywallardı, aynalardı, esiklerdi hám poldı ózi tabadı hám birden dizayn qoyadı, siz tek durıslaysız; bul saytta diywaldı ózińiz belgileysiz.

**Súwretten — neshe dana ketedi.** «Клиенттиң сүўретине» ishindegi **«Неше штук кетеди»**: bólmeniń biyikligin jazıp (ádette 2.7–3.0 m), **«Сметаға — есаплаў»** basıń. Programma súwrettegi diywallardan bólmeniń planın ózi dúzedi (enleri, múyeshleri, aynalar hám esikler; radiator hám diywal aldında turǵan nárseler oyıq bolıp sanalmaydı), saylanǵan panellerdi qoyadı hám neshe panel, reyka hám profil ketetuǵının, jámi bahasın kórsetedi; **«Сметаны ашыў»** — tolıq smeta, klientke jiberiwge tayın. Súwretke tolıq sıymaǵan diywallar qızıl menen jazıladı: olardıń enin ruletka menen ólshep, diywaldı saylap jazıń hám jáne «Сметаға» basıń. Ólshemler súwretten shamalap alınadı — buyırtpadan aldın bárqulla ólsheń.

**GPT: tolıq interer.** Eki jol bar. **«ChatGPT-те ислеў»** — óz ChatGPT jazılıwıńız benen, qosımsha tólemsiz: túyme panelli súwretti tayarlaydı hám ChatGPT ushın jazıwdı kóshirip qoyadı; telefonda «Бөлисиў» aynasınan ChatGPT-ti saylaysız (kompyuterde súwret júkleydi, onı ChatGPT betine súyreysiz), xabar ornına jazıwdı qoyıp jiberesiz. Tegin ChatGPT-te súwretler sanı sheklengen. Ekinshi jol — avtomat, **«Автомат — OpenAI API гилти менен»** ishindegi **«GPT толық интерьер ислесин»** — panelli súwretke OpenAI (GPT) mebel, potolok (spot, LED), perde, jarıqlandırıw qosıp, tolıq dizayn súwretin sızadı; paneller, pol, aynalar hám kamera ornı saqlanadı. «Клиенттиң қәлеўи» qatarına qálewin jazasız (mısalı: «zamanagóy, jıllı reńler, qonaq bólme»), sapası: tómen / orta / joqarı. Ushın óz OpenAI API giltińiz kerek: platform.openai.com → API keys → «Create new secret key», hám sol jerde balanstı tolıqtırasız. Bul ChatGPT jazılıwınan bólek tólenedi, bir súwret shama menen 0.02–0.25 $. Gilt tek usı telefonda/kompyuterde saqlanadı (saytqa yamasa bizge jiberilmeydi). Tayın súwret smetaǵa da qosıladı. Bul túyme saytta isleydi; Claude qosımshası ishinde OpenAI jabıq bolıwı múmkin.

**AI render.** 3D kóriniste **«AI рендер»** túymesi: kórip turǵan 3D bólmeńiz haqıyqıy foto bolıp sızıladı — sol kamera, sol mebel, sol paneller hám pol, al materiallar, jarıq hám sayalar real. Ashılǵan aynada sızıqtı barmaq penen súyreysiz: shep tárepi 3D, oń tárepi AI render. **«Жүклеп алыў»**, **«Бөлисиў»**, **«Және бир вариант»** (hár biri tómende kishi súwret bolıp saqlanadı, basıp qaytasız), **«Сметаға қосыў»** — usı súwret smetada bólmeniń súwreti boladı. OpenAI API gilti saqlanǵan bolsa, render ózi baslanadı (aynanı jawıp qoysańız da toqtamaydı); gilt bolmasa — «Сазлаўлар» ishinde **«ChatGPT-те ислеў»**: 3D súwret ChatGPT-ge jiberiledi hám jazıw kóshiriledi, ChatGPT sızǵan súwretti **«ChatGPT сүўретин қосыў»** menen (kompyuterde Ctrl+V menen de) qaytarasız — ol da salıstırıwǵa shıǵadı. «Клиенттиң қәлеўи» hám sapa (tez / orta / joqarı) da sol jerde.

**Mebeldi óz ornına qoyıw.** 3D kóriniste mebeldi (divan, kerewet, stol, televizor, gilem, gúl hám t.b.) basıń — ol qızǵılt ramka menen saylanadı, keyin onı barmaq (yamasa tıshqan) menen súyrep, qálegen jerińizge qoyasız; diywalǵa jetkende diywal boyınsha jılısadı, bólmeden shıqpaydı. Tómendegi panelde: solǵa / ońǵa 45° burıw, «Және бирин қойыў» (qasına taǵı bir sonday — mısalı stul yamasa tumbochka), alıp taslaw, «Болды». Kompyuterde Delete — alıp taslaw, Esc — qoyıp jiberiw. 3D-niń joqarǵı oń múyeshindegi «Мебель» túymesi jańa mebel qosadı (kamera qaraǵan jerge qoyıladı) hám «Басынан жайластырыў» — bólme túri boyınsha ádettegi ornına qaytaradı. «Жоқарыдан» kórinisinde jaylastırıw eń ańsat. Mebeldiń ornı hár bólmede bólek saqlanadı, «Артқа» menen qaytarıladı hám smeta súwretlerine shıǵadı.

**Óz panelińiz hám óz dizaynıńız.** Panel qatarınıń basındaǵı «+ Панель қосыў» — paneldiń súwretin alıń (telefonda kamera yamasa galereya): ol katalogqa qosılıp, saylanǵan diywalǵa jabısadı, keyin atın, baxasın, ólshemin jazasız. Súwrette paneldiń bir bólegi ǵana bolsa, onıń enin (sm) jazıń — súwret diywal boylap qaytalanadı. «Дайын дизайнлар» qatarınıń basındaǵı «+ Усы дизайнды сақлаў» — bólmedegi paneller, profil, pol hám diywal reńi at penen saqlanadı (súwreti 3D kórinisten alınadı). **«Сүўреттен дизайн»** — internetten yamasa telefonnan alınǵan dizayn súwretin qosıń: programma súwrettegi dizayndı katalogtaǵı panellerden ózi jıynaydı (diywaldıń ortası — akcent paneller, eki qaptalı — reyka yamasa panel, basqa diywallar — tınısh panel, pol, profil reńi) hám bólmege qoyadı, 3D-de birden kórinedi; súwret dizaynnıń súwreti boladı. Claude qosımshasında súwretke Claude qarap tańlaydı, saytta — súwrettiń reńleri hám sızıqları boyınsha. Unamasa, panellerdi ózińiz ózgertip, qayta saqlaysız. Burın súwret penen saqlanǵan dizayn birinshi basılǵanda súwretten oqıladı (diywalları súwretke onsız da uqsasa, óz diywalları qaladı). Súwrettegi 🔍 belgisi onı úlken etip kórsetedi, sol jerden klientke jiberiwge boladı. Basqa bólmede onı basqanda saylanǵan diywal akcent boladı; pútin paneller óz enin saqlaydı, reykalar hám bos bólekler diywal enine qaray ózgeredi. Óz dizaynıńızdı ✕ menen óshiriwge, «Каталог ҳәм бахалар» betinde atın ózgertiwge, keregi joq tayın dizaynlardı jasırıwǵa boladı; olar katalog faylına da saqlanadı.

3D shın kórinedi: aynadan túsken kún nurı hám onıń sayası, potoloktaǵı spot shıraqlar diywaldı jarıqlandıradı, jumsaq sayalar, mramor hám aynada bólmeniń ózi shaǵılısadı, perde, ósimlik, plintus. «Сүўрет» — tez súwret. **«Реал фото»** — sol kórinis nurlardı esaplap (path tracing) sızıladı: jaqtılıq diywallardan qaytadı, nátiyje fotoǵa jaqın. Kompyuterde shama menen 15–40 sekund, telefonda kóbirek; «Болды» basılsa, sol waqıtqa shekemgi súwret alınadı, kameranı qozǵaltsa toqtaydı.

**Smeta** — baxalar menen. **«Клиентке жибериў»** smetanı chıraylı A4 betler etip tayarlaydı: dúkan atı hám telefonı, smeta nomeri (hár smeta keyingi nomer aladı), klient, hár bólmeniń 3D súwreti (bólmege kirip shıqqanda alınadı; «Реал фото» alınǵan bolsa, sol qoyıladı), diywal sızılmaları, tovarlar súwreti menen, jámi hám dúkannıń jazıwı (mısalı «Baha 7 kún jaramlı»). Telefonda «Сүўрет етип жибериў» yamasa «PDF етип жибериў» — WhatsApp / Telegram saylanadı, klienttiń chatı tańlanadı; kompyuterde súwret yamasa PDF júklep alınadı. Smeta tilin (qaraqalpaqsha, latın, russha) sol jerde saylawǵa boladı. Tekst etip jiberiw de bar (klienttiń telefonı jazılsa, WhatsApp tuwrıdan-tuwrı soǵan ashıladı). «Басып шығарыў» sol betlerdi basadı. Jiberilgen smeta «Буйыртпалар»ǵa túsedi.

**Буйыртпалар** (joqarıdaǵı 📋 túyme) — saqlanǵan hám jiberilgen smetalar dápteri. Hár buyırtpanıń jaǵdayı: Смета → Келисилди → Монтаж → Питти (yamasa Бас тартты). Montaj kúni jazıladı — búgingi hám ertengi montajlar belgilenedi, ótip ketkeni qızıl. Tólemler (avans, qalǵanı) kúni menen jazıladı; summası bos qalsa, qalǵan pul tólendi dep alınadı. Joqarıda: klientlerdiń qarızı, usı ayda túsken pul, islep atırǵan buyırtpalar sanı. Klient atı, telefonı yamasa nomeri boyınsha izlew, jaǵday boyınsha saylaw; klientke qońıraw yamasa WhatsApp, eskertpe. Smeta betinde sol buyırtpanıń jaǵdayı, tólengeni hám qalǵanı kórinedi; smetanı ózgertseńiz, buyırtpa da ózgeredi. Buyırtpalar, sklad hám qárejetler tek usı qurılmada saqlanadı — «Файлға сақлаў» menen bir faylǵa nusqa alıp, basqa qurılmaǵa júklewge boladı.

**Склад** (joqarıdaǵı 📦 túyme) — dúkandaǵı tovar: hár panel, reyka, hár reńdegi profil (H, ishki múyesh, F) hám klej. Baslaw ushın «Санаў» basıp, házir bar tovardıń sanın jazasız (jazılmaǵanı ózgermeydi). Kelgen tovar — «Товар келди» (sanı, qálesez alıw baxası, kim bergeni), smetasız ketken tovar (dúkanda satıldı, sındı) — «Товар кетти». Buyırtpa «Монтаж» yamasa «Питти» bolǵanda onıń smetasındaǵı tovarlar skladtan ózi túsedi, «Келисилди» buyırtpalardıń tovarı bron bolıp turadı; buyırtpa qaytadan «Келисилди» yamasa «Бас тартты» bolsa, tovar qaytadı. Hár tovarda: bar, bron, bos; «Аз қалғанда ескертиў» sanın jazsańız, sonnan azaysa sarı belgi shıǵadı, jetispese qızıl. «Буйыртыў керек» — ne qansha alıw kerek ekeniniń dizimi, onı WhatsApp yamasa Telegram arqalı jetkiziwshige jiberiwge boladı. Joqarıda — skladtaǵı tovardıń satıw (hám alıw) baxası, bron. Smetada hár tovardıń astında «складта N» jazıladı (jetispese qızıl), buyırtpada «Складта жетиспейди: …» yamasa «ҳәммеси бар». Tarıyxta hár kirim-shıǵım; qátesin ✕ menen óshiriwge boladı.

**Пайда** (joqarıdaǵı 📊 túyme). Buyırtpa «Монтаж» yamasa «Питти» bolǵan kúni satılǵan esaplanadı. Usı kúni onıń tovarlarınıń alıw baxası saqlanadı, sonlıqtan keyin qımbatıraq tovar kelse de, ótken aydıń paydası ózgermeydi. Hár buyırtpanıń paydası (smeta summası − tovardıń alıw baxası − montajshıǵa − basqa qárejetler: jetkiziw, taksi...) buyırtpanıń ishinde «Пайда» qatarında kórinedi. Satılmaǵan buyırtpada «Болжаған пайда» — skidka beriwden aldın qarap alıwǵa boladı. Montajshıǵa tólem «Каталог ҳәм бахалар» betinde 1 m² ushın jazıladı (buyırtpada qolda ózgertiwge boladı). Ay esabatı: satıw, tovardıń alıw baxası, montajshılar, qárejetler, buyırtpalardan payda, dúkan qárejetleri (ijara, aylıq, svet, salıq, reklama...), **таза пайда**, túsken pul; satılǵan buyırtpalar, kóp satılǵan tovarlar, sońǵı 6 ay. Alıw baxası jazılmaǵan tovar bolsa, eskertiw shıǵadı — baxasın skladta tovardı basıp jazasız.

**Til** — qaraqalpaqsha (kirill hám latın) hám russha.

**Tovarlar hám baxalar.** `bambuk/config.js` ishindegi baxalar — MÍSAL. Óz tovarlarıńız hám baxalarıńızdı sol faylǵa jazıń (hámme qurılmada birdey boladı) yamasa programmanıń ishinde «Каталог ҳәм бахалар» betinde ózgertiń (sol qurılmada saqlanadı). Sol jerde dúkan atı, telefon, mánzil, profil, klej, montaj baxaları; tovar qosıw, óshiriw, ólshemin, kórinisin ózgertiw. **Paneldiń súwretin júklep** qoyıwǵa boladı — 3D-da sol súwret kórinedi. Katalogtı faylǵa saqlap, basqa telefonǵa júklew múmkin.

- `bambuk/index.html`, `bambuk/style.css` — bet
- `bambuk/config.js` — dúkan, baxalar, tovarlar
- `bambuk/js/calc.js` — esap (paneller, kesiw, profiller, smeta)
- `bambuk/js/room3d.js` — 3D bólme, `bambuk/js/tex.js` — panel hám pol súwretleri (canvas-ta sızıladı)
- `bambuk/js/photo.js` — klienttiń súwretindegi diywallarǵa panel jabıstırıw (perspektiva, jarıq)
- `bambuk/js/app.js` — interfeys, `bambuk/js/i18n.js` — tiller
- `bambuk/vendor/three.min.js` — [three.js](https://threejs.org) r187 (MIT), OrbitControls, RoomEnvironment, RoundedBoxGeometry, GTAO hám postprocessing menen
- `bambuk/js/estimate.js` — klientke smeta betleri (canvas) hám PDF
- `bambuk/vendor/pathtracer.min.js` — [three-gpu-pathtracer](https://github.com/gkjohnson/three-gpu-pathtracer) 0.0.24 hám three-mesh-bvh 0.9.18 (MIT), «Реал фото» ushın; tek sol túyme basılǵanda júklenedi
- `tools/bambuk-test.mjs` — esaptı tekseriw: `node tools/bambuk-test.mjs`

Lokal kóriw: `python3 -m http.server 8000`, keyin `http://localhost:8000/bambuk/`.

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
