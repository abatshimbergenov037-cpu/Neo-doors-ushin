# Neo Doors — esikler katalogı (flipbook)

Betleri kitaptaǵıday aylanatuǵın onlayn katalog. Ishinde [neodoorsl.netlify.app](https://neodoorsl.netlify.app/) saytındaǵı barlıq 71 model bar:

- **Sirtqi esikler** — 20 model
- **Ishki esikler** — 51 model: Rossiya krashenye, Eko shpon, Mestnye krashenye, Bella, Skinovyy

Katalog 32 betten turadı: muqaba, biz haqqımızda, mazmunı, bólimler, buyırtpa beriw, baylanıs hám artqı muqaba.

## Imkaniyatlar

- Betti tıshqan menen tartıp yamasa telefonda sıpırıp aylandırıw (3D bet búkleniwi hám dawısı)
- Kompyuterde eki bet (kitap), telefonda bir bet kórinisi
- Mazmunı, kishi betler, model izlew (atı yamasa nomeri boyınsha)
- Esikti basqanda úlken súwret hám baylanıs telefonları
- Úlkeytiw, avtomat aylandırıw, tolıq ekran, siltemeni kóshiriw
- Hár bettiń óz siltemesi bar: `index.html#bet-16`

## Islep shıǵarıw

Bul statik sayt — server kerek emes. Netlify-ǵa jaylastırıw ushın papkanı [app.netlify.com/drop](https://app.netlify.com/drop) betine súyrep taslań.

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
- `img/doors/` — esik súwretleri, `img/logo.webp` — logotip

Jańa model qosıw ushın súwretti `img/doors/` papkasına salıp, `js/items.js` faylına bir qatar qosıń — betler avtomat túrde qayta dúziledi.
