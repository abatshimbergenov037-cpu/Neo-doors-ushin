/* Neo Doors — Склад: интернетсиз да ашылыўы ушын.
   Алдын тармақтан алады (жаңа версия), болмаса ямаса 2.5 секундтан көп күтсе — кэштен. */
// V — index.html, satiw.html, esik.html, laminat.html, basqa.html, dekor.html ҳәм barliq.html ишиндеги ?v= пенен бирдей болыўы керек (бет ҳәм программа бир нусқадан болыўы ушын)
const V = '72';
const CACHE = 'sklad-v' + V;
const SHELL = ['./', 'index.html', `sklad.css?v=${V}`, `parse.js?v=${V}`, `voice.js?v=${V}`, `app.js?v=${V}`, `catalog.js?v=${V}`, `pics.js?v=${V}`, `qrcode.js?v=${V}`, 'manifest.webmanifest', 'satiw.html', 'satiw.webmanifest', 'esik.html', 'esik.webmanifest', 'laminat.html', 'laminat.webmanifest', 'basqa.html', 'basqa.webmanifest', 'dekor.html', 'dekor.webmanifest', 'barliq.html', 'barliq.webmanifest',
  'icons/logo.webp', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('sklad-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (/\.mobileconfig$/.test(new URL(req.url).pathname)) return; // iPhone орнатыў файлы — тармақтан тиккелей (iPhone өзи ашады)
  const net = fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
  e.waitUntil(net.then(() => {}, () => {}));
  // ?v= бар файл тек өз нусқасы менен алынады — жаңа бетке ески программа келмесин
  const exact = /[?&]v=/.test(req.url);
  e.respondWith(caches.match(req, { ignoreSearch: !exact }).then(hit => {
    if (!hit) return net.catch(() => caches.match(req, { ignoreSearch: true }).then(old => old || caches.match('./')));
    return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(() => ok(hit), 2500))]);
  }));
});
