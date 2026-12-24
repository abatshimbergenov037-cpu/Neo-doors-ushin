/* Neo Doors — dush kabina kalkulyatorı.
   State (type, sizes, glass, hardware) → compute() gives the glass panels and hardware,
   price() the money, draw3d()/drawPlan() the dimensioned drawings. All lengths inside are mm. */
(() => {
  'use strict';
  const C = window.NEO_DUSH || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } }
  };
  const K = { state: 'neo-dush', prices: 'neo-dush-baxa' };
  const SITE = 'https://neodoors-uz.github.io/';

  /* ---------- settings ---------- */
  const GAP = Object.assign({ wall: 3, floor: 3, glass: 2, hinge: 5, latch: 3, doorBottom: 10, overlap: 50 }, C.gaps);
  const PRICE_FIELDS = [
    ['g6', '6 mm ayna, 1 m²'], ['g8', '8 mm ayna, 1 m²'], ['g10', '10 mm ayna, 1 m²'],
    ['matte', 'Mat ayna: 1 m² qa qosımsha'], ['bronze', 'Bronza ayna: 1 m² qa qosımsha'], ['grey', 'Grafit ayna: 1 m² qa qosımsha'],
    ['hinge', 'Petlya, 1 dana'], ['handle', 'Tutqa, 1 dana'], ['profile', 'Alyuminiy profil, 1 m'], ['bar', 'Shtanga (tirew), 1 dana'],
    ['corner', 'Múyesh birikpesi, 1 dana'], ['seal', 'Uplotnitel, 1 m'], ['slide', 'Sırǵıma sistema, 1 komplekt'],
    ['black', 'Qara furnitura: qosımsha, %'], ['gold', 'Altın reń furnitura: qosımsha, %'],
    ['install', 'Ornatıw, 1 kabina']
  ];
  const priceSet = src => { const p = {}; PRICE_FIELDS.forEach(([k]) => { const v = +(src || {})[k]; p[k] = v > 0 && isFinite(v) ? v : 0; }); return p; };
  // prices saved on this device replace the site's own (config.js) as a whole set
  const loadPrices = () => { const own = store.get(K.prices, null); return priceSet(own || C.prices); };
  let PR = loadPrices();

  const TYPES = {
    ekran: { t: 'Bir ayna (ekran)', d: 'Esiksiz, qozǵalmaytuǵın bir ayna', ic: '<path class="w" d="M4 4h40M4 4v26"/><path class="g" d="M4 22h24"/>' },
    nisha: { t: 'Eki diywal arası', d: 'Esik yamasa esik hám ayna', ic: '<path class="w" d="M6 28V4h36v24"/><path class="g" d="M22 22h20"/><path class="a" d="M6 22v8M6 30a16 8 0 0 0 16-8"/>' },
    muyesh: { t: 'Múyeshli', d: 'Aldı hám qaptalı ayna', ic: '<path class="w" d="M4 4h40M4 4v26"/><path class="g" d="M20 22h16V4"/><path class="a" d="M4 22v8M4 30a16 8 0 0 0 16-8"/>' }
  };
  const GLASS = { clear: 'móldir', matte: 'mat', bronze: 'bronza', grey: 'grafit' };
  const METAL = { chrome: 'xrom', black: 'qara', gold: 'altın reń' };
  const PRESETS = {
    ekran: [[90, 90], [100, 90], [120, 90], [140, 100]],
    nisha: [[80, 80], [90, 90], [120, 80], [140, 90]],
    muyesh: [[80, 80], [90, 90], [100, 80], [120, 80], [120, 90]]
  };
  const DEF = { type: 'muyesh', w: 100, d: 80, h: 200, door: 65, doorKind: 'hinge', flip: false, thick: 8, glass: 'clear', metal: 'black', install: true, qty: 1, name: '', phone: '', note: '' };
  const LIM = { w: [40, 300], d: [50, 250], h: [150, 250], door: [45, 110], qty: [1, 50] };
  const WMIN = { ekran: 40, nisha: 55, muyesh: 60 };
  const lim = (s, f) => f === 'w' ? [WMIN[s.type], LIM.w[1]] : f === 'door' ? [LIM.door[0], Math.max(LIM.door[0], Math.min(LIM.door[1], s.w))] : LIM[f];
  const clamp = (v, [a, b]) => Math.min(b, Math.max(a, v));
  const r1 = v => Math.round(v * 10) / 10;

  let state = Object.assign({}, DEF);
  function sanitize(src) {
    const s = Object.assign({}, DEF, src || {});
    if (!TYPES[s.type]) s.type = DEF.type;
    if (!GLASS[s.glass]) s.glass = DEF.glass;
    if (!METAL[s.metal]) s.metal = DEF.metal;
    s.doorKind = s.doorKind === 'slide' ? 'slide' : 'hinge';
    s.thick = [6, 8, 10].includes(+s.thick) ? +s.thick : DEF.thick;
    s.flip = !!s.flip; s.install = !!s.install;
    ['w', 'd', 'h', 'door', 'qty'].forEach(f => { const v = +s[f]; s[f] = isFinite(v) && v > 0 ? v : DEF[f]; });
    ['w', 'd', 'h', 'door'].forEach(f => (s[f] = r1(clamp(s[f], lim(s, f)))));
    s.qty = Math.round(clamp(s.qty, LIM.qty));
    s.name = String(s.name || '').slice(0, 80); s.note = String(s.note || '').slice(0, 400);
    s.phone = String(s.phone || '').replace(/\D/g, '').slice(0, 9);
    return s;
  }

  /* ---------- numbers ---------- */
  const num = (v, d) => (+v).toFixed(d).replace(/\.?0+$/, '').replace('.', ',');
  const sm = mm => num(mm / 10, 1) + ' sm';
  const money = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0swm';
  const digits = v => String(v).replace(/\D/g, '');
  const fmtPhone = v => { const d = digits(v).slice(0, 9); return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' '); };

  /* ---------- the cabin: glass panels and hardware ---------- */
  function compute(s) {
    const mm = v => Math.round(v * 10);
    const W = mm(s.w), D = mm(s.d), H = mm(s.h), T = s.thick;
    const L = { W, D, H, Wr: W, door: 0, fixed: null, side: false, slide: false, merged: false, bar: null };
    const panels = [], hw = [], warn = [];
    const add = (k, t, w, h) => { const p = { k, t, w: Math.round(w), h: Math.round(h) }; p.m2 = p.w * p.h / 1e6; p.kg = p.m2 * T * 2.5; panels.push(p); return p; };
    const hwAdd = (k, t, q, unit) => { if (q > 0) hw.push({ k, t, q, unit }); };
    const m1 = v => Math.ceil(v / 100) / 10; // mm → m, rounded up to 0.1
    let profile = 0;

    if (s.type === 'ekran') {
      L.Wr = W + 700; L.fixed = [0, W]; L.bar = 'z';
      const p = add('fixed', 'Qozǵalmaytuǵın ayna', W - GAP.wall, H - GAP.floor);
      profile = p.w + p.h;
      hwAdd('profile', 'Alyuminiy profil (diywal hám pol)', m1(profile), 'm');
      hwAdd('bar', 'Shtanga (tirew)', 1, 'dana');
      if (T === 6 && (W > 1000 || H > 2000)) warn.push('6 mm ayna úlken ekranǵa juqa. 8 mm yamasa 10 mm usınıladı.');
      if (D < 750) warn.push(`Dush ishi tar (${sm(D)}). Keminde 80 sm bolǵanı qolaylı.`);
    } else {
      const corner = s.type === 'muyesh';
      let door = Math.min(mm(s.door), W);
      const hasFixed = W - door >= 150;
      if (!hasFixed) { L.merged = door < W; door = W; }
      const slide = s.doorKind === 'slide' && hasFixed;
      Object.assign(L, { door, fixed: hasFixed ? [door, W] : null, side: corner, slide, Wr: corner ? W + 500 : W });
      const dh = H - GAP.doorBottom;
      const dp = slide ? add('door', 'Sırǵıma esik', door + GAP.overlap - GAP.latch, dh) : add('door', 'Esik', door - GAP.hinge - GAP.latch, dh);
      if (hasFixed) {
        const fp = add('fixed', 'Qozǵalmaytuǵın ayna', W - door - (corner ? GAP.glass : GAP.wall), H - GAP.floor);
        profile += fp.w + (corner ? 0 : fp.h);
      }
      if (corner) { const sp = add('side', 'Qaptal ayna', D - GAP.wall - T - GAP.glass, H - GAP.floor); profile += sp.w + sp.h; }
      if (slide) hwAdd('slide', 'Sırǵıma sistema (rels, rolikler)', 1, 'komplekt');
      else hwAdd('hinge', 'Petlya (diywal–ayna)', dp.h > 2100 || dp.kg > 45 ? 3 : 2, 'dana');
      hwAdd('handle', 'Tutqa', 1, 'dana');
      hwAdd('profile', 'Alyuminiy profil (diywal hám pol)', m1(profile), 'm');
      if (!slide) {
        if (corner && hasFixed) hwAdd('corner', 'Múyesh birikpesi (ayna–ayna 90°)', 2, 'dana');
        if (corner ? !hasFixed : hasFixed) { hwAdd('bar', 'Shtanga (tirew)', 1, 'dana'); L.bar = corner ? 'x' : 'z'; }
      }
      hwAdd('seal', 'Uplotnitel (esik astı hám qaptalları)', m1(dp.w + 2 * dp.h), 'm');

      if (s.doorKind === 'slide' && !hasFixed) warn.push('Sırǵıma esikke qozǵalmaytuǵın ayna kerek: endi keńeytiń yamasa esikti tarlatıń. Házir ashılatuǵın esik esaplandı.');
      if (slide && W - door < door) warn.push(`Sırǵıma esik tolıq ashılmaydı: qozǵalmaytuǵın ayna esikten tar. Kiriw jeri shama menen ${sm(W - door)}.`);
      if (door < 550) warn.push(`Esik tar (${sm(door)}). Qolaylı kiriw ushın keminde 55–60 sm kerek.`);
      if (!slide && door > 900) warn.push(`Esik keń hám awır (${Math.round(dp.kg)} kg). 90 sm den keń bolsa qozǵalmaytuǵın ayna qosıw yamasa sırǵıma esik usınıladı.`);
      if (T === 6 && !slide) warn.push('6 mm ayna ashılatuǵın esikke juqa. Esikke 8 mm yamasa 10 mm usınıladı.');
      if (Math.min(W, D) < 750) warn.push(`Dush ishi tar (${sm(Math.min(W, D))}). Keminde 80 sm bolǵanı qolaylı.`);
    }
    if (H > 2200) warn.push('Biyiklik 220 sm den artıq: ayna awır boladı, tóbege shekemgi aralıqtı tekserip alıń.');
    const heavy = Math.max(...panels.map(p => p.kg));
    if (heavy > 60) warn.push(`Eń awır bólek ${Math.round(heavy)} kg: kóteriw hám ornatıwǵa 2–3 adam kerek.`);
    return { L, panels, hw, warn, area: panels.reduce((a, p) => a + p.m2, 0), kg: panels.reduce((a, p) => a + p.kg, 0) };
  }

  /* ---------- money ---------- */
  function price(s, c) {
    const lines = [];
    const g = PR['g' + s.thick], extra = s.glass === 'clear' ? 0 : PR[s.glass];
    lines.push({ t: `Ayna ${s.thick} mm, ${GLASS[s.glass]}`, q: num(c.area, 2) + ' m²', v: g ? c.area * (g + extra) : null });
    const k = 1 + (s.metal === 'chrome' ? 0 : PR[s.metal]) / 100;
    c.hw.forEach(h => lines.push({ t: h.t, q: num(h.q, 1) + ' ' + h.unit, v: PR[h.k] ? h.q * PR[h.k] * k : null }));
    if (s.install) lines.push({ t: 'Ornatıw', q: '', v: PR.install || null });
    lines.forEach(l => { if (l.v !== null) l.v = Math.round(l.v / 100) * 100; });
    const one = lines.reduce((a, l) => a + (l.v || 0), 0);
    return { lines, known: g > 0, partial: lines.some(l => l.v === null), one, total: Math.round(one * s.qty / 1000) * 1000 };
  }

  /* ---------- drawing helpers ---------- */
  const MET = { chrome: { f: '#b7bfc3', s: '#6c767b' }, black: { f: '#2a2421', s: '#0f0d0c' }, gold: { f: '#cfa64e', s: '#8d6c1f' } };
  const GL = { clear: { c: '#8fcbd8', a: .34, sh: .55 }, matte: { c: '#f1f5f5', a: .8, sh: 0 }, bronze: { c: '#a67747', a: .44, sh: .3 }, grey: { c: '#48525b', a: .48, sh: .25 } };

  function canvas() {
    const out = [], b = [Infinity, Infinity, -Infinity, -Infinity];
    const n = v => Math.round(v * 10) / 10;
    const ext = (x, y) => { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; };
    const pts = a => a.map(p => { ext(p[0], p[1]); return n(p[0]) + ',' + n(p[1]); }).join(' ');
    return {
      n, ext,
      poly(a, attr) { out.push(`<polygon points="${pts(a)}" ${attr}/>`); },
      line(p, q, attr) { ext(p[0], p[1]); ext(q[0], q[1]); out.push(`<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(q[0])}" y2="${n(q[1])}" ${attr}/>`); },
      raw(s) { out.push(s); },
      svg(pad, label, defs) {
        return `<svg viewBox="${n(b[0] - pad)} ${n(b[1] - pad)} ${n(b[2] - b[0] + 2 * pad)} ${n(b[3] - b[1] + 2 * pad)}" role="img" aria-label="${esc(label)}">${defs || ''}${out.join('')}</svg>`;
      }
    };
  }

  // dimension lines with arrowheads and a pill label, as on a builder's sketch; u = one drawing unit
  function dimmer(cv, u) {
    const fs = 3.5 * u, n = cv.n;
    const label = (x, y, t, cls) => {
      const w = t.length * fs * .56 + fs * 1.1, h = fs * 1.75;
      cv.ext(x - w / 2, y - h / 2); cv.ext(x + w / 2, y + h / 2);
      cv.raw(`<g class="${cls || 'dl'}"><rect x="${n(x - w / 2)}" y="${n(y - h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n(h / 2)}"/><text x="${n(x)}" y="${n(y)}" dy=".36em" text-anchor="middle" font-size="${n(fs)}">${esc(t)}</text></g>`);
    };
    const head = (p, q) => { // arrowhead at p, pointing away from q
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, a = 2.2 * u, w = .75 * u;
      cv.raw(`<polygon class="ah" points="${n(p[0])},${n(p[1])} ${n(p[0] + ux * a - uy * w)},${n(p[1] + uy * a + ux * w)} ${n(p[0] + ux * a + uy * w)},${n(p[1] + uy * a - ux * w)}"/>`);
    };
    const extl = (e, a) => { // extension line from the measured point to just past the dimension line
      const dx = a[0] - e[0], dy = a[1] - e[1], l = Math.hypot(dx, dy); if (l < u) return;
      const ux = dx / l, uy = dy / l;
      cv.line([e[0] + ux * .8 * u, e[1] + uy * .8 * u], [a[0] + ux * 1.2 * u, a[1] + uy * 1.2 * u], 'class="dx"');
    };
    const dim = (a, b, t, e1, e2) => {
      if (e1) extl(e1, a); if (e2) extl(e2, b);
      cv.line(a, b, 'class="dm"'); head(a, b); head(b, a);
      label((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t);
    };
    const badge = (p, t) => {
      const r = 2.6 * u;
      cv.raw(`<g class="bd"><circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(r)}"/><text x="${n(p[0])}" y="${n(p[1])}" dy=".36em" text-anchor="middle" font-size="${n(3.2 * u)}">${t}</text></g>`);
    };
    return { dim, label, badge, fs };
  }

  /* ---------- 3D view: cabinet projection, the glass front drawn true to shape ---------- */
  function draw3d(s, c) {
    const { W, D, H, Wr } = c.L, F = 420, Hw = H + 320, T = s.thick;
    const ang = 33 * Math.PI / 180, dx = Math.cos(ang) * .5, dy = Math.sin(ang) * .5, m = s.flip ? -1 : 1;
    const P = (x, y, z) => [m * (x + z * dx), -y - z * dy];
    const u = Math.max(Wr + D * dx + 900, (Hw + (D + F) * dy + 700) * .82) / 100;
    const cv = canvas(), dm = dimmer(cv, u), n = cv.n;
    const met = MET[s.metal], gl = GL[s.glass];
    const mst = w => `stroke="${met.f}" stroke-width="${n(w * u)}" stroke-linecap="round" fill="none"`;
    const zoneW = s.type === 'ekran' ? Wr : W;
    const idx = k => c.panels.findIndex(p => p.k === k) + 1;

    // room: floor, shower zone, walls
    cv.poly([P(0, 0, -F), P(Wr, 0, -F), P(Wr, 0, D), P(0, 0, D)], 'class="fl"');
    cv.poly([P(0, 0, 0), P(zoneW, 0, 0), P(zoneW, 0, D), P(0, 0, D)], 'class="tr"');
    cv.poly([P(zoneW * .28, 0, D - 170), P(zoneW * .72, 0, D - 170), P(zoneW * .72, 0, D - 110), P(zoneW * .28, 0, D - 110)], 'class="dr"');
    cv.poly([P(0, 0, D), P(Wr, 0, D), P(Wr, Hw, D), P(0, Hw, D)], 'class="wb"');
    cv.poly([P(0, 0, 0), P(0, 0, D), P(0, Hw, D), P(0, Hw, 0)], 'class="wl"');
    let tl = '';
    const seg = (p, q) => { tl += `M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`; };
    for (let y = 600; y < Hw; y += 600) { seg(P(0, y, D), P(Wr, y, D)); seg(P(0, y, 0), P(0, y, D)); }
    for (let x = 600; x < Wr; x += 600) seg(P(x, 0, D), P(x, Hw, D));
    for (let z = 600; z < D; z += 600) seg(P(0, 0, z), P(0, Hw, z));
    cv.raw(`<path class="tl" d="${tl}"/>`);
    if (s.type === 'nisha') cv.poly([P(W, 0, 0), P(W, 0, D), P(W, Hw, D), P(W, Hw, 0)], 'class="wr"');

    // shower: riser, arm, head and mixer on the back wall
    const sx = clamp(s.type === 'ekran' ? W * .45 : c.L.fixed ? (c.L.fixed[0] + W) / 2 : W * .6, [200, Math.max(200, W - 180)]);
    const hy = Math.min(2080, Hw - 170), arm = Math.min(380, D * .45);
    cv.line(P(sx, 1050, D), P(sx, hy, D), mst(.5));
    cv.line(P(sx, hy, D), P(sx, hy, D - arm), mst(.5));
    const hp = P(sx, hy - 30, D - arm);
    cv.raw(`<ellipse cx="${n(hp[0])}" cy="${n(hp[1])}" rx="${n(125)}" ry="${n(42)}" fill="${met.f}" stroke="${met.s}" stroke-width="${n(.15 * u)}"/>`);
    cv.poly([P(sx - 75, 990, D), P(sx + 75, 990, D), P(sx + 75, 1110, D), P(sx - 75, 1110, D)], `fill="${met.f}" stroke="${met.s}" stroke-width="${n(.15 * u)}"`);

    // glass
    const glass = a => cv.poly(a, 'class="gl" fill="url(#gg)"');
    if (c.L.side) {
      glass([P(W, GAP.floor, T), P(W, GAP.floor, D - GAP.wall), P(W, H, D - GAP.wall), P(W, H, T)]);
      cv.line(P(W, 0, 0), P(W, 0, D), mst(.35));
    }
    if (c.L.bar === 'z') { const xb = s.type === 'ekran' ? W - 70 : c.L.fixed[0] + 70; cv.line(P(xb, H, 0), P(xb, H, D), mst(.55)); }
    if (c.L.bar === 'x') cv.line(P(0, H - 15, 70), P(W, H - 15, 70), mst(.55));
    if (c.L.fixed) {
      const end = s.type === 'muyesh' ? GAP.glass : GAP.wall;
      const x0 = c.L.fixed[0] + (s.type === 'ekran' ? GAP.wall : 0), x1 = c.L.fixed[1] - (s.type === 'ekran' ? 0 : end);
      glass([P(x0, GAP.floor, 0), P(x1, GAP.floor, 0), P(x1, H, 0), P(x0, H, 0)]);
      cv.line(P(x0, 0, 0), P(x1, 0, 0), mst(.35));
      if (s.type === 'ekran') cv.line(P(0, 0, 0), P(0, H, 0), mst(.35));
      if (s.type === 'nisha') cv.line(P(W, 0, 0), P(W, H, 0), mst(.35));
    }
    if (c.L.door) {
      const dp = c.panels[0];
      const x0 = c.L.slide ? GAP.latch : GAP.hinge, x1 = x0 + dp.w, y0 = GAP.doorBottom;
      glass([P(x0, y0, 0), P(x1, y0, 0), P(x1, H, 0), P(x0, H, 0)]);
      const hx = c.L.slide ? x0 + 90 : x1 - 90, hm = Math.min(1100, H * .55);
      if (c.L.slide) {
        cv.poly([P(0, H - 25, 0), P(W, H - 25, 0), P(W, H + 32, 0), P(0, H + 32, 0)], `fill="${met.f}" stroke="${met.s}" stroke-width="${n(.15 * u)}"`);
        [x0 + 130, x1 - 130].forEach(x => { const p = P(x, H + 4, 0); cv.raw(`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(.95 * u)}" fill="${met.s}" stroke="#fff" stroke-width="${n(.2 * u)}"/>`); });
      } else {
        const hq = c.hw.find(h => h.k === 'hinge').q;
        (hq === 3 ? [230, H / 2, H - 230] : [230, H - 230]).forEach(y => cv.poly([P(-14, y - 55, 0), P(66, y - 55, 0), P(66, y + 55, 0), P(-14, y + 55, 0)], `fill="${met.f}" stroke="${met.s}" stroke-width="${n(.15 * u)}"`));
      }
      cv.line(P(hx, hm - 150, 0), P(hx, hm + 150, 0), mst(.85));
    }
    if (c.L.door) dm.badge(P(GAP.hinge + c.panels[0].w / 2, H * .4, 0), idx('door'));
    if (c.L.fixed) dm.badge(P((c.L.fixed[0] + c.L.fixed[1]) / 2 + (c.L.slide ? GAP.overlap / 2 : 0), H * .4, 0), idx('fixed'));
    if (c.L.side) dm.badge(P(W, H * .4, D / 2), idx('side'));
    if (s.type === 'ekran') { const p = P((W + Wr) / 2, 0, -F * .45); cv.raw(`<text class="mt" x="${n(p[0])}" y="${n(p[1])}" text-anchor="middle" font-size="${n(dm.fs * .85)}">kiriw</text>`); }

    // dimensions: widths under the front edge, height beside it, depth along the floor
    const yb = F * dy, X = x => m * x;
    const wdim = (x0, x1, row) => { const y = yb + (4.5 + row * 6) * u; dm.dim([X(x0), y], [X(x1), y], sm(x1 - x0), [X(x0), 0], [X(x1), 0]); };
    if (c.L.door && c.L.fixed) { wdim(0, c.L.door, 0); wdim(c.L.door, W, 0); wdim(0, W, 1); } else wdim(0, W, 0);
    const xh = X(-6 * u);
    dm.dim([xh, 0], [xh, -H], sm(H), [0, 0], [0, -H]);
    const xe = s.type === 'muyesh' ? W : Wr, xd = xe + 6.5 * u;
    dm.dim(P(xd, 0, 0), P(xd, 0, D), sm(D), P(xe, 0, 0), P(xe, 0, D));

    const st = (o, c2, a) => `<stop offset="${o}" stop-color="${c2}" stop-opacity="${n(a * 100) / 100}"/>`;
    const defs = `<defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1">${st(0, gl.c, gl.a)}${st(.36, gl.c, gl.a * .8)}${gl.sh ? st(.43, '#fff', gl.sh) + st(.5, '#fff', gl.sh) : ''}${st(.57, gl.c, gl.a * .75)}${st(1, gl.c, gl.a)}</linearGradient></defs>`;
    return cv.svg(2.5 * u, 'Dush kabinanıń ólshemleri jazılǵan 3D sızılması', defs);
  }

  /* ---------- plan: walls hatched, glass as thick lines, the door with its swing ---------- */
  function drawPlan(s, c) {
    const { W, D, Wr } = c.L, m = s.flip ? -1 : 1, T = 110, nisha = s.type === 'nisha';
    const Q = (x, y) => [m * x, y];
    const open = c.L.door && !c.L.slide ? c.L.door : 0;
    const u = Math.max(Wr + 900, (D + open + 900) * .9) / 135; // the plan is a small drawing: finer lettering
    const cv = canvas(), dm = dimmer(cv, u), n = cv.n;
    const zoneW = s.type === 'ekran' ? Wr : W;
    const rect = (x0, y0, x1, y1, attr) => cv.poly([Q(x0, y0), Q(x1, y0), Q(x1, y1), Q(x0, y1)], attr);

    rect(0, 0, Wr, D + (nisha ? 0 : 330), 'class="fl"');
    rect(0, 0, zoneW, D, 'class="tr"');
    rect(zoneW * .28, 110, zoneW * .72, 170, 'class="dr"');
    rect(-T, -T, Wr + (nisha ? T : 0), 0, 'class="pw"');
    rect(-T, 0, 0, D + (nisha ? 0 : 330), 'class="pw"');
    if (nisha) rect(W, 0, W + T, D, 'class="pw"');
    const sx = clamp(s.type === 'ekran' ? W * .45 : c.L.fixed ? (c.L.fixed[0] + W) / 2 : W * .6, [200, Math.max(200, W - 180)]);
    const hp = Q(sx, Math.min(380, D * .45));
    cv.raw(`<circle class="sh" cx="${n(hp[0])}" cy="${n(hp[1])}" r="125"/>`);

    const g = (p, q) => cv.line(p, q, `class="pg" stroke-width="${n(.9 * u)}"`);
    if (c.L.side) g(Q(W, 0), Q(W, D));
    if (c.L.fixed) g(Q(c.L.fixed[0], D), Q(c.L.fixed[1], D));
    if (c.L.door) {
      const d = c.L.door;
      if (c.L.slide) {
        const y = D + 1.3 * u, yd = D + 11 * u;
        g(Q(0, y), Q(d + GAP.overlap, y));
        dm.dim(Q(0, yd), Q(d, yd), 'Esik ' + sm(d), Q(0, y), Q(d, y));
      } else {
        const p0 = Q(0, D + d), p1 = Q(d, D);
        cv.ext(p0[0], p0[1]);
        cv.raw(`<path class="arc" d="M${n(p0[0])} ${n(p0[1])}A${d} ${d} 0 0 ${s.flip ? 1 : 0} ${n(p1[0])} ${n(p1[1])}"/>`);
        cv.line(Q(0, D), p1, 'class="arc"');
        g(Q(0, D), p0);
        dm.label(m * d * .4, D + d * .62, 'Esik ' + sm(d));
      }
    }
    if (s.type === 'ekran') { const p = Q((W + Wr) / 2, D + 2 * u); cv.raw(`<text class="mt" x="${n(p[0])}" y="${n(p[1])}" text-anchor="middle" font-size="${n(dm.fs * .85)}">kiriw</text>`); }

    const yt = -T - 5 * u;
    dm.dim(Q(0, yt), Q(W, yt), sm(W), Q(0, -T), Q(W, -T));
    const xe = nisha ? W + T : s.type === 'muyesh' ? W : Wr, xd = xe + 6 * u;
    dm.dim(Q(xd, 0), Q(xd, D), sm(D), Q(xe, 0), Q(xe, D));
    if (c.L.fixed) { const yb = D + 5 * u, f = c.L.fixed; dm.dim(Q(f[0], yb), Q(f[1], yb), sm(f[1] - f[0]), Q(f[0], D), Q(f[1], D)); }

    const defs = '<defs><pattern id="hat" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45) scale(6)"><rect width="9" height="9" class="hb"/><line x1="0" y1="0" x2="0" y2="9" class="hl"/></pattern></defs>';
    return cv.svg(2.5 * u, 'Dush kabinanıń ústinen kórinisi', defs);
  }

  /* ---------- order text, Telegram ---------- */
  const TG = String(C.telegram || '').trim().replace(/^@/, '');
  const tgLink = txt => (/^\+?\d[\d\s-]{8,}$/.test(TG) ? 'https://t.me/+' + TG.replace(/\D/g, '') : 'https://t.me/' + encodeURIComponent(TG)) + '?text=' + encodeURIComponent(txt);
  const sizeLine = (s, c) => {
    const L = c.L;
    if (s.type === 'ekran') return `ayna eni ${sm(L.W)}, biyikligi ${sm(L.H)}, dush tereńligi ${sm(L.D)}`;
    return `${s.type === 'muyesh' ? 'aldı' : 'oyıq eni'} ${sm(L.W)}, ${s.type === 'muyesh' ? 'qaptalı' : 'tereńligi'} ${sm(L.D)}, biyikligi ${sm(L.H)}, esik ${sm(L.door)}`;
  };
  const typeLine = (s, c) => {
    const side = s.flip ? 'ońda' : 'shepte';
    if (s.type === 'ekran') return `${TYPES.ekran.t}, ayna ${side}`;
    return `${TYPES[s.type].t}, ${c.L.slide ? 'sırǵıma' : 'ashılatuǵın'} esik ${side}`;
  };
  function orderText(s, c, p) {
    const t = ['Dush kabina buyırtpası — Neo Doors', '',
      'Túri: ' + typeLine(s, c),
      'Ólshemi: ' + sizeLine(s, c),
      `Ayna: ${s.thick} mm, ${GLASS[s.glass]}, kalyonıy`,
      'Furnitura: ' + METAL[s.metal], '',
      'Ayna bólekleri (mm):',
      ...c.panels.map((x, i) => `${i + 1}. ${x.t} — ${x.w} × ${x.h}`),
      `Maydanı: ${num(c.area, 2)} m², awırlıǵı: ${Math.round(c.kg)} kg`,
      'Furnitura: ' + c.hw.map(h => `${h.t.replace(/ \(.*/, '').toLowerCase()} ${num(h.q, 1)} ${h.unit}`).join(', '),
      'Kabina sanı: ' + s.qty,
      'Ornatıw: ' + (s.install ? 'kerek' : 'kerek emes')];
    if (p.known) t.push('Esap boyınsha: ' + money(p.total).replace(/\u00a0/g, ' ') + (p.partial ? ' + qalǵanları soraw boyınsha' : '') + ' (shama menen)');
    t.push('');
    if (s.name) t.push('Klient: ' + s.name);
    if (s.phone) t.push('Telefon: +998 ' + fmtPhone(s.phone));
    if (s.note) t.push('Qosımsha: ' + s.note);
    return t.join('\n').trim();
  }

  /* ---------- render ---------- */
  let calc, cost;
  function render() {
    const s = state;
    calc = compute(s); cost = price(s, calc);
    $('#v3d').innerHTML = draw3d(s, calc);
    $('#vPlan').innerHTML = drawPlan(s, calc);
    $('#cap').textContent = `${TYPES[s.type].t} · ${sizeLine(s, calc)} · ${s.thick} mm ${GLASS[s.glass]} ayna`;

    const q = s.qty > 1 ? ` × ${s.qty}` : '';
    const sumTxt = cost.known ? money(cost.total) : 'soraw boyınsha';
    $('#tiles').innerHTML = [
      [num(calc.area, 2) + ' m²' + q, 'Ayna maydanı'],
      [Math.round(calc.kg) + ' kg' + q, 'Awırlıǵı'],
      [calc.panels.length + ' dana' + q, 'Ayna bólegi'],
      [sumTxt, cost.known && cost.partial ? 'Baxası, tolıq emes' : 'Baxası']
    ].map(([b, t], i) => `<div class="tile${i === 3 ? ' pr' + (cost.known ? '' : ' ask') : ''}"><b>${b}</b><span>${t}</span></div>`).join('');

    const pmax = Math.max(...calc.panels.map(p => Math.max(p.w, p.h)));
    $('#panels').innerHTML = `<table><thead><tr><th>№</th><th>Bólek</th><th class="r">Eni × biyikligi, mm</th><th class="r">m²</th><th class="r">kg</th></tr></thead><tbody>${
      calc.panels.map((p, i) => `<tr><td><i class="no">${i + 1}</i></td><td><span class="pn"><i class="sil" style="width:${Math.max(5, Math.round(p.w / pmax * 30))}px;height:${Math.round(p.h / pmax * 30)}px"></i>${p.t}</span></td><td class="r b">${p.w} × ${p.h}</td><td class="r">${num(p.m2, 2)}</td><td class="r">${Math.round(p.kg)}</td></tr>`).join('')
    }</tbody><tfoot><tr><td></td><td>Jámi${s.qty > 1 ? ' (1 kabina)' : ''}</td><td></td><td class="r">${num(calc.area, 2)}</td><td class="r">${Math.round(calc.kg)}</td></tr></tfoot></table>`;
    $('#gapNote').textContent = `Kesiw ólshemi zazorlardı alıp taslap esaplanǵan: diywaldan ${GAP.wall} mm, esik astınan ${GAP.doorBottom} mm, petlya tárepinen ${GAP.hinge} mm. Kalyonıy ayna keyin kesilmeydi, sonlıqtan aqırǵı ólshemdi ólshewshi alıp tastıyıqlaydı.`;
    $('#hw').innerHTML = `<table><tbody>${calc.hw.map(h => `<tr><td>${h.t}</td><td class="r b">${num(h.q, 1)} ${h.unit}</td></tr>`).join('')}</tbody></table><p class="note">Reńi: ${METAL[s.metal]}.</p>`;

    const w = $('#warn');
    w.hidden = !calc.warn.length;
    w.innerHTML = calc.warn.map(t => `<li>${esc(t)}</li>`).join('');

    $('#price').innerHTML = `${cost.lines.every(l => l.v === null) ? '' : `<table><tbody>${cost.lines.map(l => `<tr><td>${l.t}${l.q ? `<small>${l.q}</small>` : ''}</td><td class="r b">${l.v === null ? '<span class="ask">soraw boyınsha</span>' : money(l.v)}</td></tr>`).join('')}</tbody></table>`}
      <div class="sum"><span>Jámi${s.qty > 1 ? `, ${s.qty} kabina` : ''}</span><b class="${cost.known ? '' : 'ask'}">${sumTxt}</b></div>
      <p class="note">${cost.known
        ? (cost.partial ? 'Baxası kórsetilmegen qatarlar jámige kirmegen — olardı menedjer aytadı. ' : '') + 'Bul shama menen esap: anıq baxanı menedjer ólshem alınǵannan keyin aytadı.'
        : 'Anıq baxanı menedjer ólshem hám furnituraǵa qarap aytadı. Buyırtpa jiberseńiz, ózimiz baylanısamız.'}</p>`;
    $('#bbSum').textContent = sumTxt;
    $('#bbSum').className = cost.known ? '' : 'ask';

    $('#hnDoor').textContent = calc.L.merged ? 'Qalǵanı 15 sm den tar: esik pútin endi aladı' : 'Qolaylısı 60–75 sm';
    renderOrder();
    store.set(K.state, state);
  }
  function renderOrder() {
    const txt = orderText(state, calc, cost);
    $('#oText').value = txt;
    $('#bTg').href = TG ? tgLink(txt) : '#';
  }

  /* ---------- form ---------- */
  const FIELDS = { w: '#fW', d: '#fD', h: '#fH', door: '#fDoor', qty: '#fQty' };
  const LABELS = {
    ekran: { w: 'Ayna eni', hw: 'Ádette 90–140 sm', d: 'Dush tereńligi', hd: 'Aynadan diywalǵa shekem', flip: 'Ayna tárepi' },
    nisha: { w: 'Oyıq eni', hw: 'Diywaldan diywalǵa', d: 'Tereńligi', hd: 'Sızılma ushın', flip: 'Esik tárepi' },
    muyesh: { w: 'Aldı eni', hw: 'Esik turatuǵın tárep', d: 'Qaptal eni', hd: 'Qaptal ayna', flip: 'Esik tárepi' }
  };
  function syncForm() {
    const s = state, lb = LABELS[s.type];
    Object.keys(FIELDS).forEach(f => { const el = $(FIELDS[f]); if (document.activeElement !== el) el.value = num(s[f], 1); });
    $$('#form input[type=radio]').forEach(r => {
      const v = r.name === 'flip' ? (s.flip ? '1' : '0') : String(s[r.name]);
      r.checked = r.value === v;
    });
    $('#fInstall').checked = s.install;
    $('#lbW').textContent = lb.w; $('#hnW').textContent = lb.hw; $('#lbD').textContent = lb.d; $('#hnD').textContent = lb.hd; $('#lbFlip').textContent = lb.flip;
    $('#rowDoor').hidden = $('#rowKind').hidden = s.type === 'ekran';
    $('#presets').innerHTML = PRESETS[s.type].map(([w, d]) => `<button type="button" data-w="${w}" data-d="${d}" aria-pressed="${s.w === w && s.d === d}">${s.type === 'ekran' ? w : w + ' × ' + d}</button>`).join('');
    if (document.activeElement !== $('#fName')) $('#fName').value = s.name;
    if (document.activeElement !== $('#fPhone')) $('#fPhone').value = fmtPhone(s.phone);
    if (document.activeElement !== $('#fNote')) $('#fNote').value = s.note;
  }
  function set(patch) { state = sanitize(Object.assign({}, state, patch)); syncForm(); render(); }
  const parse = v => { const x = parseFloat(String(v).replace(',', '.').replace(/[^\d.]/g, '')); return isFinite(x) ? x : NaN; };

  function bind() {
    $('#types').innerHTML = Object.keys(TYPES).map(k => `<label class="type"><input type="radio" name="type" value="${k}" id="fType-${k}"><span><svg viewBox="0 0 48 34" aria-hidden="true">${TYPES[k].ic}</svg><b>${TYPES[k].t}</b><small>${TYPES[k].d}</small></span></label>`).join('');
    const form = $('#form');
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('change', e => {
      const t = e.target;
      if (t.type === 'radio') set({ [t.name]: t.name === 'flip' ? t.value === '1' : t.name === 'thick' ? +t.value : t.value });
      else if (t.type === 'checkbox') set({ install: t.checked });
      else if (FIELDS[t.name]) { const v = parse(t.value); t.blur(); set(isNaN(v) ? {} : { [t.name]: v }); }
    });
    // while typing: redraw as soon as the number is a usable size, leave the field's text alone
    form.addEventListener('input', e => {
      const t = e.target; if (!FIELDS[t.name]) return;
      const v = parse(t.value), [a, b] = lim(state, t.name);
      if (v >= a && v <= b) { state = sanitize(Object.assign({}, state, { [t.name]: v })); render(); }
    });
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur(); } });
    form.addEventListener('click', e => {
      const st = e.target.closest('[data-step]'), pre = e.target.closest('#presets button');
      if (st) { const f = st.closest('[data-f]').dataset.f; set({ [f]: clamp(state[f] + +st.dataset.step, lim(state, f)) }); }
      if (pre) set({ w: +pre.dataset.w, d: +pre.dataset.d });
    });

    const tabs = [['#tab3d', '#v3d'], ['#tabPlan', '#vPlan']];
    tabs.forEach(([b, v]) => $(b).addEventListener('click', () => tabs.forEach(([b2, v2]) => { $(b2).setAttribute('aria-selected', b2 === b); $(v2).hidden = v2 !== v; })));

    $('#fName').addEventListener('input', e => { state.name = e.target.value.slice(0, 80); renderOrder(); store.set(K.state, state); });
    $('#fNote').addEventListener('input', e => { state.note = e.target.value.slice(0, 400); renderOrder(); store.set(K.state, state); });
    $('#fPhone').addEventListener('input', e => {
      e.target.value = fmtPhone(e.target.value); state.phone = digits(e.target.value);
      $('#fldPhone').classList.remove('bad'); renderOrder(); store.set(K.state, state);
    });
    $('#bTg').addEventListener('click', e => {
      if (state.phone.length !== 9) { e.preventDefault(); $('#fldPhone').classList.add('bad'); $('#fPhone').focus(); }
      else if (!TG) { e.preventDefault(); toast('Telegram sazlanbaǵan: ' + (C.phone || [''])[0] + ' nomerine qońırau etiń'); }
    });
    $('#bCopy').addEventListener('click', () => {
      const done = () => toast('Tekst kóshirildi');
      const manual = () => { $('.txt').open = true; $('#oText').focus(); $('#oText').select(); toast('Tekstti belgilep kóshiriń'); };
      try { navigator.clipboard.writeText($('#oText').value).then(done, manual); } catch (err) { manual(); }
    });
    if (window.self !== window.top || !window.print) $('#bPrint').hidden = true;
    $('#bPrint').addEventListener('click', () => window.print());

    // prices, kept on this device
    const pd = $('#pd');
    $('#bPrices').addEventListener('click', () => {
      $('#pdBody').innerHTML = PRICE_FIELDS.map(([k, t]) => `<label class="fld"><span>${t}</span><input id="pr-${k}" name="${k}" type="text" inputmode="numeric" value="${PR[k] || ''}" placeholder="0"></label>`).join('');
      pd.showModal();
    });
    $('#pdX').addEventListener('click', () => pd.close());
    $('#pdForm').addEventListener('submit', () => {
      const own = {}; PRICE_FIELDS.forEach(([k]) => (own[k] = +digits($('#pr-' + k).value) || 0));
      store.set(K.prices, own); PR = priceSet(own);
      render(); toast('Baxalar saqlandı');
    });
    $('#pdReset').addEventListener('click', () => { store.del(K.prices); PR = loadPrices(); pd.close(); render(); toast('Baxalar baslanǵısh halına qaytarıldı'); });
  }

  let tt;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2600); }

  /* ---------- start ---------- */
  function contact() {
    const ph = C.phone || ['+998 90 897 33 77', '+998908973377'];
    $('#hPhone').href = 'tel:' + ph[1]; $('#hPhone span').textContent = ph[0]; $('#oPhone').textContent = ph[0];
    $('#fAddr').textContent = C.address || 'Nókis'; $('#fYear').textContent = new Date().getFullYear();
    // shown inside another page (a preview frame): the catalog and the shop are not beside it, so link to the site
    if (window.self !== window.top) $$('a[href^="../"]').forEach(a => { a.href = SITE + a.getAttribute('href').slice(3); a.target = '_blank'; a.rel = 'noopener'; });
  }
  function start(saved) {
    state = sanitize(Object.assign({}, store.get(K.state, {}), saved && saved.type ? saved : {}));
    contact(); bind(); syncForm(); render();
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => state);
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data || {});
})();
