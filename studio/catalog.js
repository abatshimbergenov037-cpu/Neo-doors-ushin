/* NEO Studio — bambuk panelleri katalogı.
   Hár dekor: id (ózgermes at), name (atı), code (artikul), tex (súwreti: bir panel listi, tik),
   w × h (panel ólshemi, metr), t (qalıńlıǵı, mm), color (ortasha reńi), rough (0 — jıltır, 1 — matovıy),
   metal (0..1, metall jıltırı), price (1 dana baxası, so'm; null — kórsetilmeydi).
   Reyka (gezleme WPC panel): kind: 'reyka', w — bir reykanıń eni.

   Óz panellerińizdi qosıw: súwretin studio/tex/ papkasına salıń (tik, bir listtiń súwreti, mısalı 512 × 1176)
   hám tómendegi toparlardıń birine qatar qosıń. Házirgi súwretler tools/studio-textures.py menen jasalǵan
   úlgi dekorlar — haqıyqıy panellerińizdiń súwretleri menen almastırıń. */
window.NEO_PANELS = [
  { id: 'wood', name: 'Aǵash shpon', note: 'Tabiyǵıy aǵash naǵısı — jıllı hám jumsaq interyer ushın', items: [
    { id: 'wood-white-oak', name: 'Aq emen', code: '', tex: 'tex/wood-white-oak.jpg', w: 1.22, h: 2.8, t: 8, color: '#cebda3', rough: 0.72, price: null },
    { id: 'wood-natural-oak', name: 'Tábiyǵıy emen', code: '', tex: 'tex/wood-natural-oak.jpg', w: 1.22, h: 2.8, t: 8, color: '#ae865e', rough: 0.7, price: null },
    { id: 'wood-teak', name: 'Tik', code: '', tex: 'tex/wood-teak.jpg', w: 1.22, h: 2.8, t: 8, color: '#93643c', rough: 0.68, price: null },
    { id: 'wood-walnut', name: 'Jańǵaq', code: '', tex: 'tex/wood-walnut.jpg', w: 1.22, h: 2.8, t: 8, color: '#66472f', rough: 0.66, price: null },
    { id: 'wood-grey-oak', name: 'Kúlreń emen', code: '', tex: 'tex/wood-grey-oak.jpg', w: 1.22, h: 2.8, t: 8, color: '#968f87', rough: 0.74, price: null },
    { id: 'wood-wenge', name: 'Venge', code: '', tex: 'tex/wood-wenge.jpg', w: 1.22, h: 2.8, t: 8, color: '#372a22', rough: 0.66, price: null }
  ] },
  { id: 'marble', name: 'Mramor', note: 'Jıltır mramor dekorı — TV zona, as úy hám vanna bólmesi ushın', items: [
    { id: 'marble-carrara', name: 'Karrara aq', code: '', tex: 'tex/marble-carrara.jpg', w: 1.22, h: 2.8, t: 5, color: '#e5e5e2', rough: 0.22, price: null },
    { id: 'marble-calacatta', name: 'Kalakatta altın', code: '', tex: 'tex/marble-calacatta.jpg', w: 1.22, h: 2.8, t: 5, color: '#eae5da', rough: 0.2, price: null },
    { id: 'marble-grey', name: 'Kúlreń mramor', code: '', tex: 'tex/marble-grey.jpg', w: 1.22, h: 2.8, t: 5, color: '#797b7e', rough: 0.24, price: null },
    { id: 'marble-marquina', name: 'Qara Markina', code: '', tex: 'tex/marble-marquina.jpg', w: 1.22, h: 2.8, t: 5, color: '#2a2a2b', rough: 0.18, price: null },
    { id: 'marble-verde', name: 'Jasıl mramor', code: '', tex: 'tex/marble-verde.jpg', w: 1.22, h: 2.8, t: 5, color: '#304f43', rough: 0.2, price: null },
    { id: 'onyx-beige', name: 'Bej oniks', code: '', tex: 'tex/onyx-beige.jpg', w: 1.22, h: 2.8, t: 5, color: '#e1cfb3', rough: 0.24, price: null }
  ] },
  { id: 'stone', name: 'Tas hám beton', note: 'Loft hám zamanagóy stil ushın', items: [
    { id: 'stone-concrete', name: 'Beton', code: '', tex: 'tex/stone-concrete.jpg', w: 1.22, h: 2.8, t: 5, color: '#8d8c88', rough: 0.9, price: null },
    { id: 'stone-sand', name: 'Qumlı tas', code: '', tex: 'tex/stone-sand.jpg', w: 1.22, h: 2.8, t: 5, color: '#bca886', rough: 0.88, price: null },
    { id: 'stone-slate', name: 'Slanec', code: '', tex: 'tex/stone-slate.jpg', w: 1.22, h: 2.8, t: 5, color: '#373b3e', rough: 0.8, price: null }
  ] },
  { id: 'solid', name: 'Bir reńli', note: 'Matovıy bir reńli panel — tınısh fon', items: [
    { id: 'solid-white', name: 'Aq matovıy', code: '', tex: 'tex/solid-white.jpg', w: 1.22, h: 2.8, t: 5, color: '#f1efea', rough: 0.85, price: null },
    { id: 'solid-milk', name: 'Sút reń', code: '', tex: 'tex/solid-milk.jpg', w: 1.22, h: 2.8, t: 5, color: '#eae0ce', rough: 0.85, price: null },
    { id: 'solid-cappuccino', name: 'Kapuchino', code: '', tex: 'tex/solid-cappuccino.jpg', w: 1.22, h: 2.8, t: 5, color: '#b2997f', rough: 0.85, price: null },
    { id: 'solid-olive', name: 'Záytún', code: '', tex: 'tex/solid-olive.jpg', w: 1.22, h: 2.8, t: 5, color: '#767659', rough: 0.85, price: null },
    { id: 'solid-navy', name: 'Tereń kók', code: '', tex: 'tex/solid-navy.jpg', w: 1.22, h: 2.8, t: 5, color: '#2a394f', rough: 0.82, price: null },
    { id: 'solid-black', name: 'Qara matovıy', code: '', tex: 'tex/solid-black.jpg', w: 1.22, h: 2.8, t: 5, color: '#232323', rough: 0.8, price: null }
  ] },
  { id: 'texture', name: 'Metall hám tekstura', note: 'Aktsent ushın: altın, gúmis, teri hám mata', items: [
    { id: 'metal-gold', name: 'Altın metall', code: '', tex: 'tex/metal-gold.jpg', w: 1.22, h: 2.8, t: 5, color: '#caac6e', rough: 0.35, metal: 0.85, price: null },
    { id: 'metal-silver', name: 'Gúmis metall', code: '', tex: 'tex/metal-silver.jpg', w: 1.22, h: 2.8, t: 5, color: '#c5c8cb', rough: 0.35, metal: 0.85, price: null },
    { id: 'texture-leather', name: 'Teri tekstura', code: '', tex: 'tex/texture-leather.jpg', w: 1.22, h: 2.8, t: 5, color: '#ae9172', rough: 0.8, price: null },
    { id: 'texture-linen', name: 'Mata (zıǵır)', code: '', tex: 'tex/texture-linen.jpg', w: 1.22, h: 2.8, t: 5, color: '#b9ad9b', rough: 0.95, price: null }
  ] },
  { id: 'reyka', name: 'Reyka', note: 'Gezleme WPC panel, eni 160 mm — aktsent jolaqlar ushın', items: [
    { id: 'reyka-oak', name: 'Reyka emen', code: '', kind: 'reyka', tex: 'tex/reyka-oak.jpg', w: 0.16, h: 2.8, t: 22, color: '#987652', rough: 0.7, price: null },
    { id: 'reyka-walnut', name: 'Reyka jańǵaq', code: '', kind: 'reyka', tex: 'tex/reyka-walnut.jpg', w: 0.16, h: 2.8, t: 22, color: '#5a3e2a', rough: 0.68, price: null },
    { id: 'reyka-grey-oak', name: 'Reyka kúlreń', code: '', kind: 'reyka', tex: 'tex/reyka-grey-oak.jpg', w: 0.16, h: 2.8, t: 22, color: '#857f77', rough: 0.72, price: null },
    { id: 'reyka-black', name: 'Reyka qara', code: '', kind: 'reyka', tex: 'tex/reyka-black.jpg', w: 0.16, h: 2.8, t: 22, color: '#242424', rough: 0.6, price: null },
    { id: 'reyka-white', name: 'Reyka aq', code: '', kind: 'reyka', tex: 'tex/reyka-white.jpg', w: 0.16, h: 2.8, t: 22, color: '#d1cfcb', rough: 0.7, price: null }
  ] }
];
