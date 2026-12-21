/* Bambuk panel — dúkan sazlawları hám tovarlar (baslanǵısh maǵlıwmat).
   Bul fayldı ózgertseńiz, hámme telefon hám kompyuterlerde birdey boladı.
   Programmanıń ishinde «Каталог ҳәм бахалар» betinde ózgertilgen nárseler sol qurılmada saqlanadı
   hám bul fayldan ústin turadı.

   Baxalar — MÍSAL. Óz baxalarıńızdı jazıń (sum).
   Tovar: id (ózgermeytuǵın at), name, code, type: 'panel' (list) yamasa 'slat' (3D reyka),
          w — eni (m), l — uzınlıǵı (m), t — qalıńlıǵı (mm), price — 1 dana baxası,
          tex — kórinisi: k: 'marble' | 'onyx' | 'wood' | 'stone' | 'fabric' | 'solid' | 'mirror', c: reńler, seed: úlgi nomeri,
          img — súwreti (fayl jolı yamasa data:...), imgW — súwrette paneldiń bir bólegi ǵana bolsa, onıń eni (m).
   designs — dúkannıń óz dizaynları, hidePs — kórsetilmeytuǵın tayın dizaynlar ('gold', 'black', ...).
   Ekewin de «Каталог ҳәм бахалар» → «Файлға сақлаў» berip alǵan fayldan kóshirip qoyıwǵa boladı. */
window.BAMBUK = {
  shop: { name: 'Бамбук панель', phone: '', address: '' },
  // Claude qosımshasındaǵı nusqası: «Сүўреттен сызыў» sonda isleydi (Claude súwretti sizdiń akkauntıńız arqalı kóredi)
  aiLink: 'https://claude.ai/artifact/GF2xTkJLPRWPBPtXBzeHSQ',

  prof: { len: 2.8, joint: 45000, inner: 45000, outer: 45000, edge: 40000 }, // profil uzınlıǵı (m) hám 1 dana baxası
  glue: { price: 38000, m2: 2.5 },                              // 1 klej neshe m² ge jetedi
  labor: 50000,                                                  // montaj, 1 m²
  laborCost: 0,       // montajshıǵa tólenetuǵın pul, 1 m² (paydanı esaplaw ushın; 0 — esapqa alınbaydı)
  edgeTop: true,      // potolok boylap shet profili
  edgeBottom: false,  // pol boylap shet profili

  catalog: [
    { id: 'mr-white', name: { kk: 'Ақ мрамор, Каррара', ru: 'Белый мрамор Каррара' }, code: 'BM-101', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 380000, tex: { k: 'marble', c: ['#efefec', '#8e9297', '#c3c6c9'], seed: 3, a: 0.95 } },
    { id: 'mr-calacatta', name: { kk: 'Калакатта, алтын тамыр', ru: 'Калакатта, золотые прожилки' }, code: 'BM-102', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 420000, tex: { k: 'marble', c: ['#f5f2eb', '#b38a4e', '#9b9a97'], seed: 11, a: 1.1 } },
    { id: 'mr-black', name: { kk: 'Қара мрамор, Маркина', ru: 'Чёрный мрамор Маркина' }, code: 'BM-103', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 420000, tex: { k: 'marble', c: ['#18191b', '#e9e7e2', '#5c5d60'], seed: 5, a: 0.7 } },
    { id: 'mr-green', name: { kk: 'Жасыл мрамор', ru: 'Зелёный мрамор' }, code: 'BM-104', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 450000, tex: { k: 'marble', c: ['#123f36', '#d3e3d9', '#2f6a5b'], seed: 21, a: 0.8 } },
    { id: 'mr-onyx', name: { kk: 'Бежевый оникс', ru: 'Бежевый оникс' }, code: 'BM-105', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 450000, tex: { k: 'onyx', c: ['#ead9bb', '#d1b185', '#f4e8d2', '#c49c6c'], seed: 8, a: 1.2 } },
    { id: 'wd-oak', name: { kk: 'Ақ емен', ru: 'Светлый дуб' }, code: 'BW-201', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 350000, tex: { k: 'wood', c: ['#d9c19c', '#a8865c'], seed: 4 } },
    { id: 'wd-walnut', name: { kk: 'Жаңғақ', ru: 'Орех' }, code: 'BW-202', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 350000, tex: { k: 'wood', c: ['#8b5c3c', '#4d2e1c'], seed: 6 } },
    { id: 'wd-wenge', name: { kk: 'Венге', ru: 'Венге' }, code: 'BW-203', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 350000, tex: { k: 'wood', c: ['#4b3b31', '#1f1713'], seed: 9 } },
    { id: 'wd-ash', name: { kk: 'Сур ағаш', ru: 'Серый ясень' }, code: 'BW-204', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 350000, tex: { k: 'wood', c: ['#bdb7ae', '#837b71'], seed: 14 } },
    { id: 'st-concrete', name: { kk: 'Бетон', ru: 'Бетон' }, code: 'BS-301', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 340000, tex: { k: 'stone', c: ['#9d9b97', '#5f5d5a'], seed: 2 } },
    { id: 'fb-linen', name: { kk: 'Текстиль, бежевый', ru: 'Текстиль, бежевый' }, code: 'BT-401', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 340000, tex: { k: 'fabric', c: ['#d2c6b4', '#b0a38f'], seed: 12 } },
    { id: 'sd-white', name: { kk: 'Ақ жылтыр', ru: 'Белый глянец' }, code: 'BC-501', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 320000, tex: { k: 'solid', c: ['#f4f4f1'], gloss: 0.9 } },
    { id: 'sd-sand', name: { kk: 'Қум реңи, мат', ru: 'Песочный матовый' }, code: 'BC-502', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 320000, tex: { k: 'solid', c: ['#dccfb9'], gloss: 0.15 } },
    { id: 'sd-graphite', name: { kk: 'Графит, мат', ru: 'Графит матовый' }, code: 'BC-503', type: 'panel', w: 1.22, l: 2.8, t: 8, price: 320000, tex: { k: 'solid', c: ['#3b3e42'], gloss: 0.2 } },
    { id: 'mi-silver', name: { kk: 'Зеркал, күмис', ru: 'Зеркальная, серебро' }, code: 'BZ-601', type: 'panel', w: 1.22, l: 2.8, t: 5, price: 520000, tex: { k: 'mirror', c: ['#e3e9ee'] } },
    { id: 'mi-gold', name: { kk: 'Зеркал, алтын', ru: 'Зеркальная, золото' }, code: 'BZ-602', type: 'panel', w: 1.22, l: 2.8, t: 5, price: 540000, tex: { k: 'mirror', c: ['#e2bf7c'] } },
    { id: 'sl-walnut', name: { kk: 'Рейка, жаңғақ', ru: 'Рейка, орех' }, code: 'RK-701', type: 'slat', w: 0.16, l: 2.9, t: 24, price: 95000, tex: { k: 'wood', c: ['#875a3b', '#4f301e'], seed: 17 } },
    { id: 'sl-oak', name: { kk: 'Рейка, емен', ru: 'Рейка, дуб' }, code: 'RK-702', type: 'slat', w: 0.16, l: 2.9, t: 24, price: 95000, tex: { k: 'wood', c: ['#d6bb93', '#a07e55'], seed: 18 } },
    { id: 'sl-black', name: { kk: 'Рейка, қара', ru: 'Рейка, чёрная' }, code: 'RK-703', type: 'slat', w: 0.16, l: 2.9, t: 24, price: 95000, tex: { k: 'solid', c: ['#242426'], gloss: 0.2 } },
    { id: 'sl-white', name: { kk: 'Рейка, ақ', ru: 'Рейка, белая' }, code: 'RK-704', type: 'slat', w: 0.16, l: 2.9, t: 24, price: 95000, tex: { k: 'solid', c: ['#eeebe5'], gloss: 0.25 } }
  ]
};
