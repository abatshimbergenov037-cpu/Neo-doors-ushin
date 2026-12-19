/* Neo Doors — reklama (target) hám statistika kodları: Meta Pixel, Yandex Metrika, Google Analytics.
 *
 * TEK USÍ ÚSH QATARDÍ TOLTÍRÍŃ. ID jazılǵan kod ózi qosıladı, bos qalǵanı júklenbeydi.
 * README.md → «Reklama (target) hám statistika» bóliminde qaydan alınatuǵını jazılǵan.
 */
window.NEO_TRACK_IDS = {
  meta: '',    // Meta Pixel (Instagram/Facebook reklaması): Events Manager → Pixel ID, 15–16 san, mısalı '1234567890123456'
  yandex: '',  // Yandex Metrika esaplaǵıshınıń nomeri, mısalı '98765432'
  google: ''   // Google Analytics 4: 'G-XXXXXXXXXX'
};

/* ----------------------------------------------------------------------------------------- *
 * Tómende ózgertiw kerek emes.
 *
 * Saytlar shaqıradı: NEO_TRACK.ev(at, {ids, name, cat, value, num, q, id})
 *   view      — esik beti ashıldı        Meta ViewContent     GA4 view_item
 *   cart      — sebetke qosıldı          Meta AddToCart       GA4 add_to_cart
 *   wish      — saylanǵanlarǵa qosıldı   Meta AddToWishlist   GA4 add_to_wishlist
 *   checkout  — buyırtpa formı ashıldı   Meta InitiateCheckout GA4 begin_checkout
 *   lead      — buyırtpa jiberildi       Meta Lead            GA4 generate_lead
 *   search    — izlew                    Meta Search          GA4 search
 *   call      — telefon nomerin bastı    Meta Contact         GA4 contact
 *   telegram  — Telegramǵa jazdı         Meta Contact         GA4 contact
 *   instagram, shop, video, pdf — óz atları menen
 * Yandex Metrika'da hár biri sol at penen maqset (reachGoal): lead, call, telegram, ...
 * ----------------------------------------------------------------------------------------- */
(() => {
  'use strict';
  const ID = window.NEO_TRACK_IDS || {};
  const META = String(ID.meta || '').replace(/\D/g, '');
  const YM = +String(ID.yandex || '').replace(/\D/g, '') || 0;
  const GA = /^G-[A-Z0-9]{4,}$/i.test(String(ID.google || '').trim()) ? String(ID.google).trim().toUpperCase() : '';

  /* Ads add their parameters to the end of the link. After a '#' (shop: #/p/12, catalog: #bet-16)
     they land in the hash and break the page's own address: move them in front of the hash. */
  const AD = /^(utm_\w+|fbclid|gclid|yclid|ttclid)$/;
  const qs = new URLSearchParams(location.search);
  const hq = location.hash.indexOf('?');
  if (hq > -1) {
    const tail = new URLSearchParams(location.hash.slice(hq + 1));
    if ([...tail.keys()].some(k => AD.test(k))) {
      tail.forEach((v, k) => qs.set(k, v));
      try { history.replaceState(history.state, '', location.pathname + '?' + qs + location.hash.slice(0, hq)); } catch (e) { /* ignore */ }
    }
  }

  /* where the visitor came from, kept 30 days: the ad's link parameters, else the site that sent them */
  const SKEY = 'neo-src', DAY = 864e5;
  const store = {
    get() { try { const s = JSON.parse(localStorage.getItem(SKEY)); return s && Date.now() - s.t < 30 * DAY ? s : null; } catch (e) { return null; } },
    set(s) { try { localStorage.setItem(SKEY, JSON.stringify(s)); } catch (e) { /* private mode */ } }
  };
  const pick = k => (qs.get(k) || '').trim().slice(0, 60);
  const click = qs.get('fbclid') ? 'fb' : qs.get('gclid') ? 'google' : qs.get('yclid') ? 'yandex' : '';
  const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(pick);
  let ref = '';
  try { const r = document.referrer && new URL(document.referrer); if (r && r.hostname !== location.hostname) ref = r.hostname.replace(/^(www|m|l|lm)\./, ''); } catch (e) { /* ignore */ }
  if (utm.some(Boolean) || click) store.set({ u: utm, k: click, t: Date.now() });
  else if (ref) store.set({ r: ref, t: Date.now() });

  const REF = [[/instagram/, 'Instagram'], [/facebook|fb\.com/, 'Facebook'], [/t\.me|telegram/, 'Telegram'], [/google\./, 'Google'], [/yandex\./, 'Yandex']];
  const CLICK = { fb: 'Instagram/Facebook reklaması', google: 'Google reklaması', yandex: 'Yandex reklaması' };
  /* a short label for the order text, e.g. 'instagram / target / dekabr' or 'Instagram/Facebook reklaması'; '' for direct visits */
  const source = () => {
    const s = store.get();
    if (!s) return '';
    if (s.u && s.u.some(Boolean)) return s.u.filter(Boolean).join(' / ');
    if (s.k) return CLICK[s.k] || s.k;
    if (s.r) { const m = REF.find(([re]) => re.test(s.r)); return m ? m[1] : s.r; }
    return '';
  };

  /* no tracking on a local copy or in the scripts that render the PDF and videos (Playwright) */
  const off = navigator.webdriver || location.protocol === 'file:' || /^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|\[::1\])$/.test(location.hostname);
  const addScript = src => { const s = document.createElement('script'); s.async = true; s.src = src; (document.head || document.documentElement).appendChild(s); };

  if (!off && META) {
    const f = window.fbq = window.fbq || function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
    if (!window._fbq) window._fbq = f;
    f.push = f; f.loaded = true; f.version = '2.0'; f.queue = f.queue || [];
    addScript('https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META);
    window.fbq('track', 'PageView');
  }
  if (!off && YM) {
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = +new Date();
    addScript('https://mc.yandex.ru/metrika/tag.js');
    // webvisor: recordings of visits; trackHash: the shop's pages (#/p/12) count as page views
    window.ym(YM, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true, trackHash: true });
  }
  if (!off && GA) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    addScript('https://www.googletagmanager.com/gtag/js?id=' + GA);
    window.gtag('js', new Date());
    window.gtag('config', GA);
  }

  /* events */
  const FB = { view: 'ViewContent', cart: 'AddToCart', wish: 'AddToWishlist', checkout: 'InitiateCheckout', lead: 'Lead', search: 'Search', call: 'Contact', telegram: 'Contact' };
  const FBX = { instagram: 'OpenInstagram', shop: 'OpenShop', video: 'WatchVideo', pdf: 'DownloadPDF' };
  const G4 = { view: 'view_item', cart: 'add_to_cart', wish: 'add_to_wishlist', checkout: 'begin_checkout', lead: 'generate_lead', search: 'search', call: 'contact', telegram: 'contact', instagram: 'open_instagram', shop: 'open_shop', video: 'video_start', pdf: 'file_download' };
  const log = [];
  const ev = (name, p = {}) => {
    const ids = (p.ids || []).map(String);
    log.push([name, p]);
    if (off) return;
    try {
      if (META && window.fbq) {
        const d = {};
        if (ids.length) { d.content_ids = ids; d.content_type = 'product'; }
        if (p.name) d.content_name = String(p.name);
        if (p.cat) d.content_category = String(p.cat);
        if (p.num) d.num_items = p.num;
        if (p.q) d.search_string = String(p.q);
        if (name === 'call' || name === 'telegram') d.method = name;
        if (FB[name]) window.fbq('track', FB[name], d, p.id ? { eventID: String(p.id) } : undefined);
        else if (FBX[name]) window.fbq('trackCustom', FBX[name], d);
      }
      if (YM && window.ym) window.ym(YM, 'reachGoal', name, ids.length ? { ids: ids.join(',') } : undefined);
      if (GA && window.gtag && G4[name]) {
        const d = {};
        if (ids.length) d.items = ids.map(n => ({ item_id: n, item_name: p.name && ids.length === 1 ? String(p.name) : 'Model ' + n, item_category: p.cat || undefined }));
        if (p.value > 0) { d.value = p.value; d.currency = 'UZS'; }
        if (p.q) d.search_term = String(p.q);
        if (name === 'call' || name === 'telegram') d.method = name;
        if (name === 'pdf') d.file_extension = 'pdf';
        if (p.id) d.transaction_id = String(p.id);
        window.gtag('event', G4[name], d);
      }
    } catch (e) { /* a tracker must never break the shop */ }
  };

  /* links on every page: phone, Telegram, Instagram, PDF, the shop */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const h = a.getAttribute('href') || '';
    if (/^tel:/i.test(h)) ev('call');
    else if ((/^https:\/\/t\.me\//.test(a.href) && !/^https:\/\/t\.me\/share\//.test(a.href)) || /^tg:/i.test(h)) ev('telegram');
    else if (/instagram\.com/.test(a.href)) ev('instagram');
    else if (/\.pdf(\?|#|$)/i.test(h)) ev('pdf');
    else if (/\/dukan\/?$/.test(new URL(a.href, location.href).pathname) && !/\/dukan\//.test(location.pathname)) ev('shop');
  }, true);

  window.NEO_TRACK = { ev, source, log, on: !off && !!(META || YM || GA) };
})();
