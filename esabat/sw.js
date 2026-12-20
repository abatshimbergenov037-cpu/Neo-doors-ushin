/* Neo Doors — Есабат: интернетсиз да ашылыўы ушын.
   Алдын тармақтан алады (жаңа версия), болмаса ямаса 2.5 секундтан көп күтсе — кэштен. */
// V — index.html ишиндеги ?v= пенен бирдей болыўы керек (бет ҳәм программа бир нусқадан болыўы ушын)
const V = '11';
const CACHE = 'esabat-v' + V;
const SHELL = ['./', 'index.html', `esabat.css?v=${V}`, `parse.js?v=${V}`, `report.js?v=${V}`, `demo.js?v=${V}`, `ibox.js?v=${V}`, `app.js?v=${V}`,
  'manifest.webmanifest', 'icons/logo.webp', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/qr.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('esabat-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // ?v= бар файл тек өз нусқасы менен алынады — жаңа бетке ески программа келмесин
  const exact = /[?&]v=/.test(req.url);
  // нусқасыз файлларды (index.html) браузер кэшинен емес, сайттан тексерип алады — жаңа нусқа бирден келсин
  const net = (exact ? fetch(req) : fetch(req, { cache: 'no-cache' })).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
  e.waitUntil(net.then(() => {}, () => {}));
  e.respondWith(caches.match(req, { ignoreSearch: !exact }).then(hit => {
    if (!hit) return net.catch(() => caches.match(req, { ignoreSearch: true }).then(old => old || caches.match('./')));
    return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(() => ok(hit), 2500))]);
  }));
});
