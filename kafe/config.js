/* Kafe sazlawları. Basqa kafe ushın usı fayldı ózgertiń: atı, jumıs waqtı, menyu, bahalar, Telegram.
   telegram bos bolsa — úlgi rejimi: bron hesh qayda jiberilmeydi, tek usı brauzerde saqlanadı. */
window.KAFE = {
  name: 'Jaǵıs',
  about: 'Qaraqalpaq hám Aziya taǵamları',
  telegram: '',                       // mısalı '+998 90 123 45 67' yamasa 'kafe_nomi'
  phone: '',                          // mısalı '+998 90 123 45 67'
  hours: [10, 23],                    // ashılıw, jabılıw saatı
  stay: 2,                            // bir bron neshe saat dawam etedi
  delivery: { fee: 10000, freeFrom: 150000, min: 40000, time: '40–60 minut' },
  zones: { aynek: 'Áynek aldı', orta: 'Orta zal', divan: 'Divanlar', sori: 'Sóri' },
  cats: { issi: 'Issı taǵamlar', jenil: 'Samsa hám salat', ishimlik: 'Ishimlikler', shiyrin: 'Shiyrinlik' },
  menu: [
    { id: 'gurtik', cat: 'issi', name: 'Júweri gúrtik', about: 'Júweri gúrtigi, mal góshi, piyaz, sorpası bólek', price: 48000 },
    { id: 'palaw', cat: 'issi', name: 'Palaw', about: 'Gúrish, geshir, mal góshi, noqat, sarımsaq', price: 45000 },
    { id: 'lagman', cat: 'issi', name: 'Laǵman', about: 'Qoldan sozılǵan kespe, gósh, burısh, sorpa', price: 42000 },
    { id: 'manti', cat: 'issi', name: 'Mantı', about: '5 dana, mal góshi menen, qaymaq qosıp', price: 40000 },
    { id: 'kabap', cat: 'issi', name: 'Kabap', about: '2 shısh, nan hám piyaz menen', price: 50000 },
    { id: 'sorpa', cat: 'issi', name: 'Sorpa', about: 'Mal góshi, kartoshka, geshir', price: 38000 },
    { id: 'samsa', cat: 'jenil', name: 'Samsa', about: '4 dana, góshli, tandırdan ıssılay', price: 36000 },
    { id: 'salat', cat: 'jenil', name: 'Pomidor salatı', about: 'Pomidor, qıyar, piyaz, kók shóp', price: 18000 },
    { id: 'shay', cat: 'ishimlik', name: 'Kók shay', about: 'Shaynek, qant penen', price: 8000 },
    { id: 'limonad', cat: 'ishimlik', name: 'Limonad', about: '1 litr, limon hám jalpız', price: 28000 },
    { id: 'kapuchino', cat: 'ishimlik', name: 'Kapuchino', about: '250 ml', price: 24000 },
    { id: 'medovik', cat: 'shiyrin', name: 'Medovik', about: 'Pal torti, bir kesim', price: 28000 }
  ]
};
