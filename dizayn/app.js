/* Neo Doors dizayn studiya: bólmeniń súwretine bambuk panel, reyka, laminat, plitka hám esik qoyıw.
   Súwret hám joba brauzerdiń ózinde (IndexedDB) saqlanadı, hesh qayda jiberilmeydi. */
(function () {
  'use strict';
  const D = window.NEO_DIZ, G = window.NeoGL;
  const SHOP = window.NEO_SHOP || { phone: ['+998 90 897 33 77', '+998908973377'], telegram: '+998908973377' };
  const ITEMS = window.NEO_ITEMS || [];
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r2 = v => Math.round(v * 100) / 100;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const money = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0swm';
  const num = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  const PHOTO_MAX = 2400, LUM_MAX = 420;

  const KIND = {
    ceiling: { t: 'Potolok', o: 0 },
    floor: { t: 'Pol', o: 1 },
    wall: { t: 'Diywal', o: 2 },
    door: { t: 'Esik', o: 3 }
  };
  const LAYS = [
    { k: 'panel', t: 'Panel' }, { k: 'slat', t: 'Reyka' }, { k: 'plank', t: 'Laminat' },
    { k: 'tile', t: 'Plitka' }, { k: 'paint', t: 'Tegis' }
  ];
  const IC = {
    wall: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 9.3h16M4 14.6h16M10 4v5.3M15 9.3v5.3M9 14.6V20"/></svg>',
    floor: '<svg viewBox="0 0 24 24"><path d="M7 8h10l4 11H3z"/><path d="M9.7 8L8 19M14.3 8L16 19M5.2 13.5h13.6"/></svg>',
    ceiling: '<svg viewBox="0 0 24 24"><path d="M3 5h18l-4 11H7z"/><path d="M12 5v11"/></svg>',
    door: '<svg viewBox="0 0 24 24"><path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21"/><path d="M3.5 21h17"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24"><path d="M4 4l16 16M10 6a9 9 0 0 1 2-.5C18 5.5 21.5 12 21.5 12a17 17 0 0 1-3 3.6M6.3 7.6A17 17 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4-1"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M12 19V6M6.5 11.5L12 6l5.5 5.5"/><path d="M4.5 4h15"/></svg>',
    tg: '<svg viewBox="0 0 24 24" class="fillic"><path d="M20.7 4.3L2.9 11.2c-1.2.5-1.2 1.2-.2 1.5l4.6 1.4 1.8 5.4c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.1c.3-1.2-.5-1.8-1.6-1.4zM17.3 7.6l-8 7.2-.3 3.3-1.6-4.6 9.4-5.9c.4-.3.8-.1.5 0z"/></svg>'
  };

  const cv = $('#cv'), ov = $('#ov'), board = $('#board'), stage = $('#stage'), side = $('#side'), loupe = $('#loupe');

  /* ---------------- state ---------------- */
  const S = { items: [], prices: {}, custom: [], sel: null, hole: -1, tab: null, split: false, splitX: 0.5, lines: true, help: true, doorF: 'all', uid: 1 };
  let photo = null;  // {cv, w, h, blob, sample}
  let lum = null;    // {data, w, h, s}
  let R = null;
  const cur = () => S.items.find(x => x.id === S.sel) || null;
  const sorted = () => S.items.slice().sort((a, b) => KIND[a.kind].o - KIND[b.kind].o || a.id - b.id);
  const nameOf = it => {
    const same = S.items.filter(x => x.kind === it.kind);
    return KIND[it.kind].t + (same.length > 1 ? ' ' + (same.indexOf(it) + 1) : '');
  };

  function defLay(kind) {
    return {
      type: kind === 'floor' ? 'plank' : kind === 'ceiling' ? 'paint' : kind === 'door' ? 'image' : 'panel',
      sw: 1220, sh: 2800, orient: 0, pat: 'book', joint: 'line',
      slat: 40, gap: 12, round: 1, ssw: 160, ssh: 2800,
      pl: 1380, pw: 193, tw: 600, th: 600, grout: 3, groutC: '#d9d5cd', off: 0
    };
  }

  function newItem(kind, pts, mk) {
    const it = {
      id: S.uid++, kind, pts, holes: [],
      mat: mk || (kind === 'floor' ? 'emen' : kind === 'ceiling' ? 'c-aq' : kind === 'door' ? 'd:63' : 'kalakatta'),
      lay: defLay(kind),
      dims: { w: 4, h: kind === 'wall' ? 2.8 : kind === 'door' ? 2.1 : 4, auto: true, anchor: kind === 'wall' || kind === 'door' ? 'h' : 'w' },
      light: kind === 'door' ? 0.3 : 0.85, bright: 1
    };
    const m = mat(it.mat);
    if (m.pat) it.lay.pat = m.pat;
    syncDims(it);
    return it;
  }

  /* ---------------- materials & textures ---------------- */
  function mat(key) {
    if (!key) return D.mats[0];
    if (key.startsWith('c:')) return { id: key, g: 'ren', t: key.slice(2), color: key.slice(2) };
    if (key.startsWith('u:')) {
      const c = S.custom.find(c => 'u:' + c.id === key);
      return c ? { id: key, g: 'oz', t: c.name, custom: c } : { id: key, g: 'ren', t: '—', color: '#cccccc' };
    }
    if (key.startsWith('d:')) {
      const n = +key.slice(2), i = ITEMS.find(x => x.n === n);
      return { id: key, g: 'door', t: i ? i.code : '№' + n, door: n, item: i };
    }
    return D.mats.find(m => m.id === key) || D.mats[0];
  }
  const pad2 = n => String(n).padStart(2, '0');

  const texCache = new Map();
  let pending = 0;
  // variant 'pol': straight-grained boards for a laminate floor (tex/pol-<id>.jpg)
  function texFor(m, variant) {
    if (m.color) return null;
    const key = variant ? variant + '-' + m.id : m.id;
    let e = texCache.get(key);
    if (!e) {
      e = { tex: null };
      texCache.set(key, e);
      const url = m.custom ? m.custom.url : m.door ? '../img/doors/' + pad2(m.door) + '.jpg' : 'tex/' + key + '.jpg';
      const img = new Image();
      busy(+1);
      img.onload = () => { e.tex = R.texture(img, { clamp: !!m.door }); busy(-1); need(); };
      img.onerror = () => { e.err = true; busy(-1); toast('Tekstura júklenbedi: ' + m.t); };
      img.src = url;
    }
    return e.tex;
  }
  function busy(d) { pending += d; $('#busy').hidden = pending <= 0; }

  function cropOf(it) {
    if (it.crop) return it.crop;
    const m = mat(it.mat);
    const b = m.door && D.doorBox[String(m.door)];
    return b ? b.slice() : [0, 0, 1, 1];
  }

  /* ---------------- geometry helpers ---------------- */
  function inQuad(q, p) {
    if (!G.isConvex(q)) return false;
    const r = G.app3(G.quadInverse(q), p[0], p[1]);
    return r[2] > 0 && r[0] >= 0 && r[0] <= 1 && r[1] >= 0 && r[1] <= 1;
  }
  const fromUV = (it, u, v) => { const r = G.app3(G.sq2quad(it.pts), u, v); return [r[0], r[1]]; };
  const shoelace = q => q.reduce((a, p, i) => { const n = q[(i + 1) % q.length]; return a + p[0] * n[1] - n[0] * p[1]; }, 0) / 2;

  function syncDims(it) {
    if (!photo || !it.dims.auto || !G.isConvex(it.pts)) return;
    const r = G.aspectOf(it.pts, photo.w, photo.h);
    if (!isFinite(r) || r <= 0) return;
    if (it.dims.anchor === 'h') it.dims.w = r2(clamp(it.dims.h * r, 0.1, 99));
    else it.dims.h = r2(clamp(it.dims.w / r, 0.1, 99));
  }

  function areaOf(it) {
    const W = it.dims.w, H = it.dims.h;
    let a = W * H;
    if (!G.isConvex(it.pts)) return a;
    const Hi = G.quadInverse(it.pts);
    for (const q of it.holes) {
      const uv = q.map(([x, y]) => { const r = G.app3(Hi, x, y); return [clamp(r[0], 0, 1) * W, clamp(r[1], 0, 1) * H]; });
      a -= Math.abs(shoelace(uv));
    }
    return Math.max(0, a);
  }

  /* ---------------- photo ---------------- */
  function useImage(img, blob, sample) {
    let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    const s = Math.min(1, PHOTO_MAX / Math.max(w, h));
    w = Math.round(w * s); h = Math.round(h * s);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    photo = { cv: c, w, h, blob, sample };
    R.setPhoto(c, w, h);
    // lighting source: small linear-luminance copy
    const ls = LUM_MAX / Math.max(w, h);
    const lw = Math.max(8, Math.round(w * ls)), lh = Math.max(8, Math.round(h * ls));
    const lc = document.createElement('canvas');
    lc.width = lw; lc.height = lh;
    const x = lc.getContext('2d', { willReadFrequently: true });
    x.drawImage(c, 0, 0, lw, lh);
    const d = x.getImageData(0, 0, lw, lh).data;
    const lut = new Float32Array(256);
    for (let i = 0; i < 256; i++) lut[i] = Math.pow(i / 255, 2.2);
    const L = new Float32Array(lw * lh);
    for (let i = 0; i < lw * lh; i++) L[i] = 0.2126 * lut[d[i * 4]] + 0.7152 * lut[d[i * 4 + 1]] + 0.0722 * lut[d[i * 4 + 2]];
    lum = { data: L, w: lw, h: lh, s: lw / w };
    // a dim photo makes a new surface dimmer too: brightest tenth of the picture vs a normal exposure
    const sv = Array.from(L).sort((a, b) => a - b);
    photo.expo = clamp(sv[Math.floor(sv.length * 0.9)] / 0.5, 0.35, 1);
    for (const it of S.items) if (it._sh) it._sh.key = null;
  }

  function loadImg(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error('img'));
      img.src = src;
    });
  }

  async function loadSample(withPreset) {
    const img = await loadImg('ulgi.jpg');
    useImage(img, null, true);
    if (withPreset) preset();
  }

  // úlgi bólme (ulgi.jpg, 1280 x 956): artqı hám oń diywal, pol, shep tárepte esik
  function preset() {
    freeAll();
    S.items = [];
    const k = photo.w / 1280;
    const P = q => q.map(([x, y]) => [x * k, y * k]);
    const back = newItem('wall', P([[249, 264], [1097, 267], [1099, 749], [249, 745]]), 'kalakatta');
    back.holes = [
      P([[483, 349], [791, 351], [791, 617], [483, 616]]),
      P([[464, 616], [809, 617], [809, 635], [464, 634]]),
      P([[504, 639], [769, 640], [769, 741], [504, 740]])
    ];
    back.dims.h = 2.7; syncDims(back);
    back.lay.joint = 'gold';
    const right = newItem('wall', P([[1098, 231], [1330, 92], [1330, 890], [1099, 749]]), 'kalakatta');
    right.holes = [P([[1096, 227], [1131, 226], [1131, 271], [1096, 272]])];
    right.dims.h = 2.9; syncDims(right);
    right.lay.joint = 'gold';
    const floor = newItem('floor', P([[249, 746], [1099, 749], [1445, 960], [-100, 960]]), 'emen');
    floor.dims.w = back.dims.w; syncDims(floor);
    const door = newItem('door', P([[183, 268], [248, 298], [248, 746], [183, 778]]), 'd:63');
    S.items.push(back, right, floor, door);
    S.sel = back.id; S.hole = -1; S.tab = 'mramor';
  }

  async function onPhotoFile(f) {
    if (!f || !/^image\//.test(f.type)) { toast('Súwret faylın saylań'); return; }
    busy(+1);
    try {
      const url = URL.createObjectURL(f);
      const img = await loadImg(url);
      URL.revokeObjectURL(url);
      // keep a JPEG of the downscaled photo for the saved project
      const s = Math.min(1, PHOTO_MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
      snap();
      freeAll();
      S.items = [];
      useImage(c, blob, false);
      const w = photo.w, h = photo.h;
      const it = newItem('wall', [[w * 0.22, h * 0.2], [w * 0.78, h * 0.2], [w * 0.78, h * 0.78], [w * 0.22, h * 0.78]]);
      S.items.push(it);
      S.split = false; S.lines = true;
      select(it.id);
      syncButtons();
      layout(); need(); save();
      toast('Qızıl noqatlardı diywaldıń 4 múyeshine súyreń', 4500);
    } catch (e) {
      toast('Súwret ashılmadı');
    } finally {
      busy(-1);
    }
  }

  /* ---------------- render ---------------- */
  let raf = 0, dragging = false;
  function need() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame() { raf = 0; drawGL(); drawOverlay(); }

  const hex2lin = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.pow(v / 255, 2.2)); };

  function uni(it, m) {
    const L = it.lay;
    const u = {
      lay: 0, cell: [1.22, 2.8], texM: [1.22, 2.8], orient: L.orient ? 1 : 0, pat: 0, joint: 0, jcol: [0, 0, 0], jw: 0.002,
      slat: [0.04, 0.012, 1], color: m.color ? hex2lin(m.color) : [1, 1, 1], crop: [0, 0, 1, 1], off: [(L.off || 0) / 1000, 0]
    };
    if (m.custom) u.texM = [m.custom.tw, m.custom.th];
    const t = it.kind === 'door' ? 'image' : L.type;
    if (t === 'panel') {
      u.lay = 1; u.cell = [L.sw / 1000, L.sh / 1000]; u.pat = { same: 0, book: 1, mix: 2 }[L.pat] || 0;
      const j = D.joints.find(j => j.k === L.joint) || D.joints[0];
      if (j.k === 'line') { u.joint = 1; u.jw = 0.0025; } else if (j.c) { u.joint = 2; u.jw = 0.009; u.jcol = hex2lin(j.c); }
    } else if (t === 'slat') {
      u.lay = 2; u.slat = [L.slat / 1000, L.gap / 1000, L.round ? 1 : 0];
    } else if (t === 'plank') {
      u.lay = 3; u.cell = [L.pl / 1000, L.pw / 1000];
    } else if (t === 'tile') {
      u.lay = 4; u.cell = [L.tw / 1000, L.th / 1000]; u.joint = 3; u.jw = L.grout / 1000; u.jcol = hex2lin(L.groutC);
    } else if (t === 'image') {
      u.lay = 5; const c = cropOf(it); u.crop = [c[0], c[1], c[2] - c[0], c[3] - c[1]];
    }
    return u;
  }

  function shadeOf(it) {
    const key = JSON.stringify([it.pts, it.holes]);
    const c = it._sh || (it._sh = {});
    if (c.key === key && c.tex) return c.tex;
    const now = performance.now();
    if (dragging && c.tex && now - (c.t || 0) < 140) { need(); return c.tex; }
    c.t = now; c.key = key;
    c.tex = R.shadeTex(c.tex, G.shadeMap(lum.data, lum.w, lum.h, lum.s, it.pts, it.holes), lum.w, lum.h);
    return c.tex;
  }

  function list() {
    const out = [];
    for (const it of sorted()) {
      if (it.hidden || !G.isConvex(it.pts)) continue;
      const m = mat(it.mat);
      const tex = texFor(m, it.kind !== 'door' && (it.lay.type === 'plank' || it.lay.type === 'slat') && m.g === 'agash' ? 'pol' : '');
      if (!m.color && !tex) continue;
      out.push({
        pts: it.pts, holes: it.holes, size: [it.dims.w, it.dims.h], lay: uni(it, m), tex,
        shade: shadeOf(it), light: it.light, bright: it.bright * photo.expo
      });
    }
    return out;
  }

  function drawGL() {
    if (!R || !photo) return;
    R.draw(list(), S.split ? S.splitX * photo.w : 0);
  }

  function freeAll() { for (const it of S.items) if (it._sh) R.free(it._sh.tex); }

  /* ---------------- layout of the stage ---------------- */
  const view = { k: 1, x0: 0, y0: 0, bw: 1, bh: 1 };
  const mobile = () => window.innerWidth < 900;

  function layout() {
    if (!photo) return;
    const W = photo.w, H = photo.h, M = Math.max(W, H);
    let x0 = 0, y0 = 0, x1 = W, y1 = H;
    if (S.lines) {
      const pad = 0.035 * M;
      x0 = -pad; y0 = -pad; x1 = W + pad; y1 = H + pad;
      for (const it of S.items) for (const q of [it.pts, ...it.holes]) for (const [x, y] of q) {
        x0 = Math.min(x0, x - pad * 0.7); y0 = Math.min(y0, y - pad * 0.7);
        x1 = Math.max(x1, x + pad * 0.7); y1 = Math.max(y1, y + pad * 0.7);
      }
      x0 = Math.max(x0, -0.3 * W); y0 = Math.max(y0, -0.3 * H); x1 = Math.min(x1, 1.3 * W); y1 = Math.min(y1, 1.3 * H);
    }
    const bw = x1 - x0, bh = y1 - y0;
    const sw = stage.clientWidth;
    if (mobile()) stage.style.height = Math.round(Math.min(window.innerHeight * 0.58, sw * bh / bw)) + 'px';
    else stage.style.height = '';
    const sh = stage.clientHeight;
    const k = Math.min(sw / bw, sh / bh);
    Object.assign(view, { k, x0, y0, bw, bh });
    Object.assign(board.style, {
      width: bw * k + 'px', height: bh * k + 'px',
      left: (sw - bw * k) / 2 + 'px', top: (sh - bh * k) / 2 + 'px'
    });
    Object.assign(cv.style, { left: -x0 * k + 'px', top: -y0 * k + 'px', width: W * k + 'px', height: H * k + 'px' });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.round(Math.min(W * k * dpr, W))), ch = Math.max(1, Math.round(cw * H / W));
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    ov.setAttribute('viewBox', `${x0} ${y0} ${bw} ${bh}`);
    ov.style.width = bw * k + 'px';
    ov.style.height = bh * k + 'px';
    need();
  }

  /* ---------------- overlay (svg) ---------------- */
  function drawOverlay() {
    if (!photo) { ov.innerHTML = ''; return; }
    const k = view.k, it = cur();
    let h = '';
    if (S.lines) {
      for (const x of sorted()) {
        if (x.id === S.sel) continue;
        h += `<polygon class="q" points="${x.pts.map(p => p.join(',')).join(' ')}"/>`;
        const c = fromUV(x, 0.5, 0.5);
        h += `<text class="lb" x="${c[0]}" y="${c[1]}" font-size="${12.5 / k}" stroke-width="${2.6 / k}">${esc(nameOf(x))}</text>`;
      }
      if (it) {
        if (drag && drag.t === 'pt') {
          const q = drag.hi >= 0 ? it.holes[drag.hi] : it.pts;
          for (let i = 0; i < 4; i++) {
            const a = q[i], b = q[(i + 1) % 4];
            h += `<line class="gd" x1="${a[0] + (a[0] - b[0]) * 20}" y1="${a[1] + (a[1] - b[1]) * 20}" x2="${b[0] + (b[0] - a[0]) * 20}" y2="${b[1] + (b[1] - a[1]) * 20}"/>`;
          }
        }
        h += `<polygon class="q sel${G.isConvex(it.pts) ? '' : ' bad'}" points="${it.pts.map(p => p.join(',')).join(' ')}"/>`;
        it.holes.forEach((q, i) => {
          h += `<polygon class="hl${i === S.hole ? ' on' : ''}" points="${q.map(p => p.join(',')).join(' ')}"/>`;
        });
        it.holes.forEach((q, i) => q.forEach(p => {
          h += `<circle class="hh${i === S.hole ? ' on' : ''}" cx="${p[0]}" cy="${p[1]}" r="${6.5 / k}" stroke-width="${2 / k}"/>`;
        }));
        it.pts.forEach((p, i) => {
          h += `<circle class="h" cx="${p[0]}" cy="${p[1]}" r="${9 / k}" stroke-width="${2.5 / k}"/>`;
          h += `<text class="hn" x="${p[0]}" y="${p[1]}" font-size="${10 / k}">${i + 1}</text>`;
        });
      }
    }
    if (S.split) {
      const X = S.splitX * photo.w;
      h += `<line class="sp" x1="${X}" y1="0" x2="${X}" y2="${photo.h}"/>`;
      h += `<circle class="spk" cx="${X}" cy="${photo.h / 2}" r="${15 / k}" stroke-width="${2 / k}"/>`;
      h += `<path class="spa" d="M${X - 8 / k} ${photo.h / 2}l${4 / k} ${-4 / k}v${8 / k}zM${X + 8 / k} ${photo.h / 2}l${-4 / k} ${-4 / k}v${8 / k}z"/>`;
      h += `<text class="spt" x="${X - 10 / k}" y="${12 / k + 14 / k}" font-size="${12 / k}" text-anchor="end" stroke-width="${3 / k}">ALDÍN</text>`;
      h += `<text class="spt" x="${X + 10 / k}" y="${12 / k + 14 / k}" font-size="${12 / k}" text-anchor="start" stroke-width="${3 / k}">KEYIN</text>`;
    }
    ov.innerHTML = h;
  }

  /* ---------------- pointer: drag corners, move surfaces ---------------- */
  let drag = null;
  function imgPt(e) {
    const r = board.getBoundingClientRect();
    return [(e.clientX - r.left) / view.k + view.x0, (e.clientY - r.top) / view.k + view.y0];
  }

  board.addEventListener('pointerdown', e => {
    if (!photo || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const p = imgPt(e), tol = (e.pointerType === 'mouse' ? 12 : 24) / view.k;
    let d = null, it = cur();
    if (S.split && Math.abs(p[0] - S.splitX * photo.w) < tol * 1.3) d = { t: 'split' };
    if (!d && it && S.lines) {
      let bd = tol;
      it.holes.forEach((q, hi) => q.forEach((pt, i) => { const dd = dist(pt, p) * 1.15; if (dd < bd) { bd = dd; d = { t: 'pt', hi, i }; } }));
      it.pts.forEach((pt, i) => { const dd = dist(pt, p); if (dd < bd) { bd = dd; d = { t: 'pt', hi: -1, i }; } });
      if (d) S.hole = d.hi;
    }
    if (!d && it) {
      const hi = it.holes.findIndex(q => inQuad(q, p));
      if (hi >= 0) { if (S.hole !== hi) { S.hole = hi; renderSide(); } d = { t: 'move', hi }; }
    }
    if (!d) {
      const hit = sorted().reverse().find(x => !x.hidden && inQuad(x.pts, p));
      if (hit) {
        if (!it || hit.id !== it.id) select(hit.id);
        else if (S.hole !== -1) { S.hole = -1; renderSide(); }
        d = { t: 'move', hi: -1 };
      }
    }
    if (!d) return;
    it = cur();
    e.preventDefault();
    try { board.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    d.start = p; d.sx = e.clientX; d.sy = e.clientY; d.moved = false;
    d.before = ser();
    if (it) d.orig = JSON.parse(JSON.stringify({ pts: it.pts, holes: it.holes }));
    drag = d;
    if (d.t === 'pt') { dragging = true; showLoupe(e, p); }
    need();
  });

  board.addEventListener('pointermove', e => {
    if (!drag) return;
    const p = imgPt(e), it = cur();
    if (drag.t === 'split') {
      S.splitX = clamp(p[0] / photo.w, 0, 1);
      need();
      return;
    }
    if (!it) return;
    if (!drag.moved) {
      const th = drag.t === 'pt' ? 1 : 7;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < th) return;
      drag.moved = true; dragging = true;
      pushHist(drag.before);
    }
    const bx0 = view.x0, by0 = view.y0, bx1 = view.x0 + view.bw, by1 = view.y0 + view.bh;
    if (drag.t === 'pt') {
      const q = drag.hi >= 0 ? it.holes[drag.hi] : it.pts;
      const o = (drag.hi >= 0 ? drag.orig.holes[drag.hi] : drag.orig.pts)[drag.i];
      q[drag.i] = [clamp(o[0] + p[0] - drag.start[0], bx0, bx1), clamp(o[1] + p[1] - drag.start[1], by0, by1)];
      showLoupe(e, q[drag.i]);
    } else {
      let dx = p[0] - drag.start[0], dy = p[1] - drag.start[1];
      const src = drag.hi >= 0 ? [drag.orig.holes[drag.hi]] : [drag.orig.pts, ...drag.orig.holes];
      for (const q of src) for (const [x, y] of q) { dx = clamp(dx, bx0 - x, bx1 - x); dy = clamp(dy, by0 - y, by1 - y); }
      const mv = q => q.map(([x, y]) => [x + dx, y + dy]);
      if (drag.hi >= 0) it.holes[drag.hi] = mv(drag.orig.holes[drag.hi]);
      else { it.pts = mv(drag.orig.pts); it.holes = drag.orig.holes.map(mv); }
    }
    if (drag.hi < 0) syncDims(it);
    need();
  });

  function endDrag() {
    if (!drag) return;
    const d = drag;
    drag = null; dragging = false;
    loupe.hidden = true;
    if (d.moved && d.t !== 'split') { layout(); refreshInfo(); save(); }
    if (d.t === 'split') save();
    need();
  }
  board.addEventListener('pointerup', endDrag);
  board.addEventListener('pointercancel', endDrag);
  board.addEventListener('lostpointercapture', endDrag);

  // magnifier while a corner is dragged: a finger hides the point
  function showLoupe(e, p) {
    const Lc = loupe.width, z = 3.2;
    const src = Lc / (z * view.k * (Math.min(window.devicePixelRatio || 1, 2)));
    const sx = p[0] - src / 2, sy = p[1] - src / 2;
    const x = loupe.getContext('2d');
    x.fillStyle = '#222';
    x.fillRect(0, 0, Lc, Lc);
    // clip the source rect to the photo (Safari draws nothing for out-of-range rects)
    const cx0 = clamp(sx, 0, photo.w), cy0 = clamp(sy, 0, photo.h), cx1 = clamp(sx + src, 0, photo.w), cy1 = clamp(sy + src, 0, photo.h);
    const f = Lc / src;
    if (cx1 > cx0 && cy1 > cy0) x.drawImage(photo.cv, cx0, cy0, cx1 - cx0, cy1 - cy0, (cx0 - sx) * f, (cy0 - sy) * f, (cx1 - cx0) * f, (cy1 - cy0) * f);
    const it = cur();
    const q = drag && drag.hi >= 0 ? it.holes[drag.hi] : it.pts;
    x.strokeStyle = '#ff4b3a'; x.lineWidth = 2.5;
    x.beginPath();
    q.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo']((a - sx) * f, (b - sy) * f));
    x.closePath(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(Lc / 2, Lc / 2 - 16); x.lineTo(Lc / 2, Lc / 2 + 16); x.moveTo(Lc / 2 - 16, Lc / 2); x.lineTo(Lc / 2 + 16, Lc / 2); x.stroke();
    const sr = stage.getBoundingClientRect();
    const left = e.clientX - sr.left < sr.width / 2;
    loupe.style.left = left ? 'auto' : '10px';
    loupe.style.right = left ? '10px' : 'auto';
    loupe.hidden = false;
  }

  /* ---------------- selection & actions ---------------- */
  function select(id) {
    S.sel = id; S.hole = -1;
    const it = cur();
    if (it && it.kind !== 'door') {
      const g = mat(it.mat).g;
      S.tab = g === 'door' ? 'mramor' : g;
    }
    renderSide(); need();
  }

  function addItem(kind) {
    if (!photo) return;
    snap();
    const w = photo.w, h = photo.h;
    const n = S.items.filter(x => x.kind === kind).length * 0.03;
    const Q = {
      wall: [[0.25 + n, 0.2 + n], [0.75 + n, 0.2 + n], [0.75 + n, 0.75 + n], [0.25 + n, 0.75 + n]],
      floor: [[0.25, 0.72], [0.75, 0.72], [0.97, 0.98], [0.03, 0.98]],
      ceiling: [[0.03, 0.02], [0.97, 0.02], [0.75, 0.26], [0.25, 0.26]],
      door: [[0.43 + n, 0.3], [0.57 + n, 0.3], [0.57 + n, 0.8], [0.43 + n, 0.8]]
    }[kind];
    const it = newItem(kind, Q.map(([x, y]) => [x * w, y * h]));
    S.lines = true; S.split = false; syncButtons();
    if (kind === 'floor') { const wall = S.items.find(x => x.kind === 'wall'); if (wall) { it.dims.w = wall.dims.w; syncDims(it); } }
    S.items.push(it);
    select(it.id);
    layout(); save();
    toast({ wall: 'Qızıl noqatlardı diywaldıń 4 múyeshine súyreń', floor: 'Noqatlardı poldıń múyeshlerine qoyıń (súwretten tısqa shıǵıwı múmkin)', ceiling: 'Noqatlardı potoloktıń múyeshlerine qoyıń', door: 'Noqatlardı esik ornınıń 4 múyeshine qoyıń, keyin esikti saylań' }[kind], 4200);
  }

  function addHole() {
    const it = cur();
    if (!it) return;
    if (it.holes.length >= 8) { toast('Bir betke 8 teshikten artıq bolmaydı'); return; }
    snap();
    const n = it.holes.length * 0.05;
    it.holes.push([[0.38 + n, 0.3 + n], [0.62 + n, 0.3 + n], [0.62 + n, 0.62 + n], [0.38 + n, 0.62 + n]].map(([u, v]) => fromUV(it, u, v)));
    S.hole = it.holes.length - 1;
    if (!S.lines) { S.lines = true; S.split = false; syncButtons(); layout(); }
    renderSide(); need(); save();
    toast('Teshiktiń noqatların ayna (esik, radiator) múyeshlerine súyreń', 3800);
  }

  function delItem() {
    const it = cur();
    if (!it) return;
    snap();
    if (it._sh) R.free(it._sh.tex);
    S.items = S.items.filter(x => x !== it);
    S.sel = null; S.hole = -1;
    layout(); renderSide(); need(); save();
  }

  function dupItem() {
    const it = cur();
    if (!it) return;
    snap();
    const c = JSON.parse(ser1(it));
    c.id = S.uid++;
    const dx = photo.w * 0.03;
    c.pts = c.pts.map(([x, y]) => [x + dx, y + dx]);
    c.holes = c.holes.map(q => q.map(([x, y]) => [x + dx, y + dx]));
    S.items.push(c);
    select(c.id); layout(); save();
  }

  function setMat(key) {
    const it = cur();
    if (!it) return;
    snap();
    const prev = mat(it.mat), m = mat(key);
    it.mat = key;
    if (m.pat) it.lay.pat = m.pat;
    if (m.joint) it.lay.joint = m.joint;
    else if (prev.joint && it.lay.joint === prev.joint) it.lay.joint = 'line';
    if (it.kind === 'floor') {
      if (m.g === 'agash') it.lay.type = 'plank';
      else if ((m.g === 'mramor' || m.g === 'tas') && it.lay.type === 'plank') it.lay.type = 'tile';
      else if (m.g === 'ren' && it.lay.type === 'plank') it.lay.type = 'paint';
    }
    if (m.door) it.crop = null;
    renderSide(); need(); save();
  }

  /* ---------------- undo & save ---------------- */
  const hist = [];
  const strip = (k, v) => (k && k[0] === '_') ? undefined : v;
  const ser1 = it => JSON.stringify(it, strip);
  const ser = () => JSON.stringify({ items: S.items, sel: S.sel }, strip);
  function pushHist(s) { hist.push(s); if (hist.length > 60) hist.shift(); $('#bUndo').disabled = false; }
  function snap() { pushHist(ser()); }
  let lastSoft = 0;
  function snapSoft() { const n = Date.now(); if (n - lastSoft > 1000) snap(); lastSoft = n; }
  function undo() {
    const s = hist.pop();
    $('#bUndo').disabled = !hist.length;
    if (!s) return;
    const o = JSON.parse(s);
    freeAll();
    S.items = o.items; S.sel = o.sel; S.hole = -1;
    if (S.items.some(x => x.id >= S.uid)) S.uid = Math.max(...S.items.map(x => x.id)) + 1;
    layout(); renderSide(); need(); save();
  }

  const DB = (() => {
    let p = null;
    const open = () => p || (p = new Promise((res, rej) => {
      const r = indexedDB.open('neo-dizayn', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
    const run = (mode, fn) => open().then(db => new Promise((res, rej) => {
      const t = db.transaction('kv', mode), q = fn(t.objectStore('kv'));
      t.oncomplete = () => res(q.result);
      t.onerror = () => rej(t.error);
    }));
    return { get: k => run('readonly', s => s.get(k)), set: (k, v) => run('readwrite', s => s.put(v, k)) };
  })();

  let saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      const o = {
        v: 1, items: JSON.parse(ser()).items, sel: S.sel, prices: S.prices, help: S.help, uid: S.uid, splitX: S.splitX,
        photo: photo && !photo.sample ? photo.blob : null,
        custom: S.custom.map(c => ({ id: c.id, name: c.name, tw: c.tw, th: c.th, blob: c.blob }))
      };
      DB.set('project', o).catch(() => {});
    }, 600);
  }

  async function restore() {
    let o = null;
    try { o = await DB.get('project'); } catch (_) { o = null; }
    if (!o || !o.items) return false;
    S.custom = (o.custom || []).map(c => Object.assign({}, c, { url: URL.createObjectURL(c.blob) }));
    S.prices = o.prices || {};
    S.help = o.help !== false;
    S.splitX = o.splitX || 0.5;
    if (o.photo) {
      const url = URL.createObjectURL(o.photo);
      try { useImage(await loadImg(url), o.photo, false); } finally { URL.revokeObjectURL(url); }
    } else {
      await loadSample(false);
    }
    S.items = o.items;
    S.uid = Math.max(o.uid || 1, ...S.items.map(x => x.id + 1));
    S.sel = o.sel != null && S.items.some(x => x.id === o.sel) ? o.sel : null;
    const it = cur();
    if (it) { const g = mat(it.mat).g; S.tab = g === 'door' ? 'mramor' : g; }
    return true;
  }

  /* ---------------- estimate ---------------- */
  function estimate(it) {
    const m = mat(it.mat), L = it.lay;
    if (it.kind === 'door') return { qty: 1, unit: 'dana', what: 'Esik ' + m.t, key: it.mat + '|dana', area: 0 };
    const area = areaOf(it), A = area * 1.1;
    const e = { area, what: m.t };
    if (L.type === 'panel') {
      Object.assign(e, { qty: Math.ceil(A / (L.sw * L.sh / 1e6)), unit: 'list', size: `${L.sw}×${L.sh} mm` });
      const j = D.joints.find(j => j.k === L.joint);
      if (j && j.c) {
        const across = (L.orient ? it.dims.h : it.dims.w), along = (L.orient ? it.dims.w : it.dims.h);
        const seams = Math.max(0, Math.ceil(across / (L.sw / 1000) - 0.02) - 1);
        e.prof = seams * Math.ceil(along / 3 - 0.02);
        e.profT = j.t;
      }
    } else if (L.type === 'slat') {
      Object.assign(e, { qty: Math.ceil(A / (L.ssw * L.ssh / 1e6)), unit: 'dana', size: `${L.ssw}×${L.ssh} mm` });
    } else if (L.type === 'plank') {
      Object.assign(e, { qty: Math.ceil(A * 10) / 10, unit: 'm²', size: `${L.pl}×${L.pw} mm` });
    } else if (L.type === 'tile') {
      Object.assign(e, { qty: Math.ceil(A / (L.tw * L.th / 1e6)), unit: 'dana', size: `${L.tw}×${L.th} mm` });
    } else {
      Object.assign(e, { qty: Math.ceil(area * 10) / 10, unit: 'm²', size: '' });
    }
    e.key = it.mat + '|' + e.unit + '|' + (e.size || '');
    return e;
  }
  const qtyT = e => (e.unit === 'm²' ? num(e.qty) : e.qty) + ' ' + e.unit;
  const costOf = e => (S.prices[e.key] || 0) * e.qty;

  function esapHtml(it) {
    const e = estimate(it), p = S.prices[e.key] || '';
    return `<h4>Esap</h4>
      ${it.kind === 'door' ? '' : `<div class="kv"><span>Maydanı (teshiklersiz)</span><b>${num(e.area)} m²</b></div>`}
      <div class="kv"><span>Kerek${it.kind === 'door' ? '' : ' (+10% zapas)'}</span><b>${esc(qtyT(e))}${e.size ? ` <small>${esc(e.size)}</small>` : ''}</b></div>
      ${e.prof ? `<div class="kv"><span>${esc(e.profT)}, 3 m</span><b>${e.prof} dana</b></div>` : ''}
      <label class="price">1 ${esc(e.unit)} baxası <span class="pin"><input type="number" inputmode="numeric" min="0" step="1000" data-price="${esc(e.key)}" value="${p}" placeholder="0"> swm</span></label>
      ${p ? `<div class="kv tot"><span>Jámi</span><b>${money(costOf(e))}</b></div>` : ''}`;
  }

  function summaryText() {
    const lines = ['Neo Doors — dizayn esabı'];
    let tot = 0;
    for (const it of sorted()) {
      if (it.hidden) continue;
      const e = estimate(it), c = costOf(e);
      tot += c;
      lines.push(`• ${nameOf(it)}: ${e.what}${it.kind === 'door' ? '' : ` (${LAYS.find(l => l.k === it.lay.type).t.toLowerCase()})`} — ${qtyT(e)}${e.size ? ' ' + e.size : ''}${e.prof ? `, ${e.profT.toLowerCase()} ${e.prof} dana` : ''}${c ? ' — ' + money(c) : ''}`);
    }
    if (tot) lines.push('Jámi: ' + money(tot));
    lines.push('', 'Neo Doors, ' + (SHOP.city || 'Nókis') + ': ' + SHOP.phone[0]);
    return lines.join('\n');
  }

  /* ---------------- side panel ---------------- */
  function rng(label, k, v, min, max, unit) {
    return `<label class="rng"><span>${label} <b data-out="${k}">${Math.round(v)}${unit || ''}</b></span><input type="range" min="${min}" max="${max}" step="1" value="${Math.round(v)}" data-k="${k}"${unit === '%' ? ' data-pct' : ''}></label>`;
  }
  const seg = (k, opts, v) => `<div class="seg">${opts.map(([val, t]) => `<button type="button" data-set="${k}" data-v='${JSON.stringify(val)}' class="${String(val) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  function sizeSel(sizes, kw, kh, L, label) {
    const cur = `${L[kw]}x${L[kh]}`;
    const known = sizes.some(([a, b]) => `${a}x${b}` === cur);
    return `<label class="fld">${label}<select data-size="${kw},${kh}">
      ${sizes.map(([a, b]) => `<option value="${a}x${b}"${`${a}x${b}` === cur ? ' selected' : ''}>${a} × ${b} mm</option>`).join('')}
      <option value="custom"${known ? '' : ' selected'}>Basqa ólshem…</option></select></label>
      <div class="row2${known ? ' hide' : ''}" data-custom="${kw}">
        <label class="fld">Eni, mm<input type="number" min="20" max="5000" value="${L[kw]}" data-k="lay.${kw}"></label>
        <label class="fld">Uzınlıǵı, mm<input type="number" min="20" max="6000" value="${L[kh]}" data-k="lay.${kh}"></label>
      </div>`;
  }

  function helpCard() {
    return `<div class="card help">
      <h3>Qalay paydalanıw kerek</h3>
      <ol>
        <li><b>Súwret</b> — bólmeniń súwretin júkleń yamasa telefonda túsiriń (diywal tolıq kórinsin).</li>
        <li><b>Diywal</b> basıń, qızıl noqatlardı diywaldıń 4 múyeshine súyreń.</li>
        <li>Paneldi saylań: mramor, aǵash, reyka yamasa bir reńli.</li>
        <li>Ayna, radiator, esik ornın <b>«+ Teshik»</b> penen belgileń — ol jerge panel túspeydi.</li>
        <li><b>Saqlaw</b> — súwretti saqlań yamasa klientke jiberiń.</li>
      </ol>
      <div class="btnrow"><button class="btn sm red" type="button" data-act="helpOff">Túsinikli</button><button class="btn sm line" type="button" data-act="sample">Úlgi bólmeni ashıw</button></div>
    </div>`;
  }

  function listCard() {
    const items = sorted();
    return `<div class="card">
      <div class="chips">${items.map(x => `<button type="button" class="chip${x.id === S.sel ? ' on' : ''}${x.hidden ? ' off' : ''}" data-sel="${x.id}">${IC[x.kind]}<span>${esc(nameOf(x))}</span></button>`).join('')}
      ${items.length ? '' : '<p class="muted">Joqarıdaǵı «Diywal», «Pol», «Potolok» yamasa «Esik» túymesin basıń.</p>'}</div>
    </div>`;
  }

  function swatches(it) {
    const g = S.tab || 'mramor';
    if (g === 'oz') {
      return `<div class="sw">${S.custom.map(c => `<button type="button" class="swb${it.mat === 'u:' + c.id ? ' on' : ''}" data-mat="u:${c.id}"><img src="${c.url}" alt=""><span>${esc(c.name)}</span></button>`).join('')}
        <label class="swb add"><input type="file" accept="image/*" id="fTex" hidden><i>${IC.plus}</i><span>Panel súwretin qosıw</span></label></div>
        <p class="muted">Satıwshıdan alǵan panel súwretin (tolıq list) júkleń.</p>
        ${S.custom.some(c => it.mat === 'u:' + c.id) ? (() => {
          const c = S.custom.find(c => it.mat === 'u:' + c.id);
          return `<div class="row2"><label class="fld">Súwret eni, mm<input type="number" min="50" max="5000" value="${Math.round(c.tw * 1000)}" data-ctex="tw"></label>
          <label class="fld">Súwret biyikligi, mm<input type="number" min="50" max="6000" value="${Math.round(c.th * 1000)}" data-ctex="th"></label></div>
          <button type="button" class="btn sm line" data-act="delTex">${IC.trash} Bul súwretti óshiriw</button>`;
        })() : ''}`;
    }
    const ms = D.mats.filter(m => m.g === g);
    let h = `<div class="sw">${ms.map(m => `<button type="button" class="swb${it.mat === m.id ? ' on' : ''}" data-mat="${m.id}">${m.color ? `<i style="background:${m.color}"></i>` : `<img src="tex/m/${m.id}.jpg" alt="" loading="lazy">`}<span>${esc(m.t)}</span></button>`).join('')}`;
    if (g === 'ren') {
      const own = it.mat.startsWith('c:') ? it.mat.slice(2) : '#b9a48c';
      h += `<label class="swb${it.mat.startsWith('c:') ? ' on' : ''}"><input type="color" value="${own}" data-color><i style="background:${own}"></i><span>Basqa reń</span></label>`;
    }
    return h + '</div>';
  }

  function layCard(it) {
    const L = it.lay;
    let h = `<div class="card"><h4>Ornatıw usılı</h4>${seg('lay.type', LAYS.map(l => [l.k, l.t]), L.type)}`;
    if (L.type === 'panel') {
      h += sizeSel(D.panelSizes, 'sw', 'sh', L, 'Panel (list) ólshemi');
      h += `<div class="fld">Baǵıtı${seg('lay.orient', [[0, 'Tik'], [1, 'Jatıq']], L.orient)}</div>`;
      h += `<div class="fld">Súwreti${seg('lay.pat', [['book', 'Kitap usılı'], ['mix', 'Aralas'], ['same', 'Birdey']], L.pat)}</div>`;
      h += `<label class="fld">Listler arası<select data-k="lay.joint">${D.joints.map(j => `<option value="${j.k}"${j.k === L.joint ? ' selected' : ''}>${j.t}</option>`).join('')}</select></label>`;
    } else if (L.type === 'slat') {
      h += `<div class="row2"><label class="fld">Reyka eni, mm<input type="number" min="5" max="300" value="${L.slat}" data-k="lay.slat"></label>
        <label class="fld">Aralıǵı, mm<input type="number" min="1" max="200" value="${L.gap}" data-k="lay.gap"></label></div>`;
      h += `<div class="fld">Forması${seg('lay.round', [[1, 'Dóńgelek'], [0, 'Tegis']], L.round)}</div>`;
      h += `<div class="fld">Baǵıtı${seg('lay.orient', [[0, 'Tik'], [1, 'Jatıq']], L.orient)}</div>`;
      h += sizeSel(D.slatSizes, 'ssw', 'ssh', L, 'Bir panel ólshemi (esap ushın)');
    } else if (L.type === 'plank') {
      h += `<div class="row2"><label class="fld">Taxta uzınlıǵı, mm<input type="number" min="100" max="3000" value="${L.pl}" data-k="lay.pl"></label>
        <label class="fld">Eni, mm<input type="number" min="30" max="600" value="${L.pw}" data-k="lay.pw"></label></div>`;
      h += `<div class="fld">Baǵıtı${seg('lay.orient', [[0, 'Boyına'], [1, 'Kóldeneń']], L.orient)}</div>`;
    } else if (L.type === 'tile') {
      h += sizeSel(D.tileSizes, 'tw', 'th', L, 'Plitka ólshemi');
      h += `<div class="row2"><label class="fld">Shov, mm<input type="number" min="0" max="20" step="0.5" value="${L.grout}" data-k="lay.grout"></label>
        <label class="fld">Shov reńi<input type="color" value="${L.groutC}" data-k="lay.groutC"></label></div>`;
      h += `<div class="fld">Baǵıtı${seg('lay.orient', [[0, 'Tik'], [1, 'Jatıq']], L.orient)}</div>`;
    } else {
      h += '<p class="muted">Birikpesiz tegis bet: boyaw, shtukaturka yamasa natyajnoy potolok.</p>';
    }
    if (L.type !== 'paint') h += rng('Sızıqlardı jıljıtıw, mm', 'lay.off', L.off || 0, 0, L.type === 'panel' ? L.sw : L.type === 'tile' ? L.tw : L.type === 'plank' ? L.pl : L.slat + L.gap, '');
    return h + '</div>';
  }

  function dimsCard(it) {
    const hl = it.kind === 'wall' ? 'Biyikligi, m' : 'Uzınlıǵı, m';
    return `<div class="card"><h4>Ólshemleri</h4>
      <div class="row2"><label class="fld">Eni, m<input type="number" step="0.01" min="0.1" max="99" id="dimW" value="${it.dims.w}" data-dim="w"></label>
      <label class="fld">${hl}<input type="number" step="0.01" min="0.1" max="99" id="dimH" value="${it.dims.h}" data-dim="h"></label></div>
      <label class="chk"><input type="checkbox" data-k="dims.auto"${it.dims.auto ? ' checked' : ''}> Ekinshi ólshemdi súwretten esaplaw</label>
      <p class="muted">${it.kind === 'wall' ? 'Diywal biyikligin ólshep jazıń' : 'Bir ólshemin jazıń'} — panel hám taxta úlkenligi sońǵa qarap salınadı.</p></div>`;
  }

  function holesCard(it) {
    return `<div class="card"><h4>Ayna, esik, radiator ornı</h4>
      <p class="muted">Panel túspeytuǵın orınlar. Noqatların súwrettegi múyeshlerge súyreń.</p>
      <div class="holes">${it.holes.map((q, i) => `<span class="hchip${i === S.hole ? ' on' : ''}"><button type="button" data-hole="${i}">Teshik ${i + 1}</button><button type="button" class="hx" data-delhole="${i}" aria-label="Óshiriw">${IC.x}</button></span>`).join('')}</div>
      <button type="button" class="btn sm line" data-act="addHole">${IC.plus} Teshik qosıw</button></div>`;
  }

  function lightCard(it) {
    return `<div class="card"><h4>Jaqtılıq</h4>
      ${rng('Súwrettegi kóleńke', 'light', it.light * 100, 0, 100, '%')}
      ${rng('Jaqtılıǵı', 'bright', it.bright * 100, 50, 150, '%')}</div>`;
  }

  function headCard(it, body) {
    return `<div class="card">
      <div class="ch"><span class="ki">${IC[it.kind]}</span><h3>${esc(nameOf(it))}</h3><span class="grow"></span>
        <button type="button" class="ib" data-act="hide" title="${it.hidden ? 'Kórsetiw' : 'Jasırıw'}" aria-label="${it.hidden ? 'Kórsetiw' : 'Jasırıw'}">${it.hidden ? IC.eyeOff : IC.eye}</button>
        <button type="button" class="ib" data-act="dup" title="Kóshirme" aria-label="Kóshirme">${IC.copy}</button>
        <button type="button" class="ib" data-act="top" title="Joqarıǵa (basqa betlerdiń ústine)" aria-label="Joqarıǵa">${IC.up}</button>
        <button type="button" class="ib danger" data-act="del" title="Óshiriw" aria-label="Óshiriw">${IC.trash}</button></div>
      ${body}</div>`;
  }

  function doorCards(it) {
    const f = S.doorF;
    const list = ITEMS.filter(i => f === 'all' || (f === 'out' ? i.s === 'entrance' : i.s !== 'entrance'));
    const c = cropOf(it);
    return headCard(it, `
      <div class="seg">${[['all', 'Hámmesi'], ['in', 'Ishki'], ['out', 'Sirtqi']].map(([k, t]) => `<button type="button" data-dfil="${k}" class="${f === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="sw doors">${list.map(i => `<button type="button" class="swb${it.mat === 'd:' + i.n ? ' on' : ''}" data-mat="d:${i.n}"><img src="../img/thumbs/${pad2(i.n)}.jpg" alt="" loading="lazy"><span>${esc(i.code)}</span></button>`).join('')}</div>`) +
      `<div class="card"><h4>Esik súwretin kesiw</h4><p class="muted">Esik ramkası menen tolıq kórinsin, artıq diywal qalmasın.</p>
      ${rng('Shep', 'crop.0', c[0] * 100, 0, 45, '%')}${rng('Oń', 'crop.2', c[2] * 100, 55, 100, '%')}
      ${rng('Joqarı', 'crop.1', c[1] * 100, 0, 45, '%')}${rng('Tómen', 'crop.3', c[3] * 100, 55, 100, '%')}</div>` +
      lightCard(it) + `<div class="card" id="esap">${esapHtml(it)}</div>` +
      (mat(it.mat).item ? `<a class="btn line wide" href="../dukan/#/p/${mat(it.mat).door}">Bul esikti dúkanda kóriw</a>` : '');
  }

  function summaryCard() {
    if (!S.items.length) return '';
    let tot = 0;
    const rows = sorted().filter(x => !x.hidden).map(it => {
      const e = estimate(it), c = costOf(e);
      tot += c;
      return `<div class="kv"><span>${esc(nameOf(it))} · ${esc(e.what)}</span><b>${esc(qtyT(e))}${c ? `<small>${money(c)}</small>` : ''}</b></div>`;
    }).join('');
    const tg = SHOP.telegram;
    const tgUrl = tg ? (/^\+?\d[\d\s-]{8,}$/.test(tg) ? 'https://t.me/+' + tg.replace(/\D/g, '') : 'https://t.me/' + encodeURIComponent(tg)) + '?text=' + encodeURIComponent(summaryText()) : '';
    return `<div class="card sum"><h4>Ulıwma esap</h4>${rows}
      ${tot ? `<div class="kv tot"><span>Jámi</span><b>${money(tot)}</b></div>` : '<p class="muted">Baxanı hár bettiń «Esap» bóliminde jazıń — jámisi usı jerde shıǵadı.</p>'}
      <div class="btnrow"><button type="button" class="btn sm line" data-act="copy">${IC.copy} Kóshiriw</button>
      ${tgUrl ? `<a class="btn sm tg" href="${esc(tgUrl)}" target="_blank" rel="noopener">${IC.tg} Dúkanǵa jiberiw</a>` : ''}</div></div>`;
  }

  function renderSide() {
    const it = cur();
    let h = S.help ? helpCard() : '';
    h += listCard();
    if (it) {
      if (it.kind === 'door') h += doorCards(it);
      else {
        const tab = S.tab || 'mramor';
        h += headCard(it, `<div class="tabs">${D.groups.map(g => `<button type="button" class="tab${g.k === tab ? ' on' : ''}" data-tab="${g.k}">${g.t}</button>`).join('')}</div>${swatches(it)}`);
        h += layCard(it) + dimsCard(it) + holesCard(it) + lightCard(it) + `<div class="card" id="esap">${esapHtml(it)}</div>`;
      }
    }
    h += summaryCard();
    side.innerHTML = h;
  }

  // after a drag or a typed value: only the numbers change, the panel keeps its focus and scroll
  function refreshInfo() {
    const it = cur();
    if (!it) return;
    const w = $('#dimW'), hh = $('#dimH');
    if (w && document.activeElement !== w) w.value = it.dims.w;
    if (hh && document.activeElement !== hh) hh.value = it.dims.h;
    const e = $('#esap');
    if (e && !e.contains(document.activeElement)) e.innerHTML = esapHtml(it);
    const s = $('.card.sum', side);
    if (s) { const t = document.createElement('div'); t.innerHTML = summaryCard(); s.replaceWith(t.firstElementChild || t); }
  }

  function setPath(o, path, v) {
    const ks = path.split('.');
    let t = o;
    for (let i = 0; i < ks.length - 1; i++) t = t[ks[i]];
    t[ks[ks.length - 1]] = v;
  }

  side.addEventListener('click', e => {
    const b = e.target.closest('button, a[data-act]');
    if (!b || !side.contains(b)) return;
    const d = b.dataset, it = cur();
    if (d.sel) {
      if (!S.lines) { S.lines = true; S.split = false; syncButtons(); layout(); }
      select(+d.sel);
      return;
    }
    if (d.tab) { S.tab = d.tab; renderSide(); return; }
    if (d.mat) { setMat(d.mat); return; }
    if (d.dfil) { S.doorF = d.dfil; renderSide(); return; }
    if (d.hole) { S.hole = +d.hole; renderSide(); need(); return; }
    if (d.delhole && it) { snap(); it.holes.splice(+d.delhole, 1); S.hole = -1; renderSide(); need(); save(); return; }
    if (d.set && it) {
      snap();
      setPath(it, d.set, JSON.parse(d.v));
      if (d.set === 'lay.type') it.lay.off = 0;
      renderSide(); need(); save();
      return;
    }
    const act = {
      addHole, del: delItem, dup: dupItem,
      hide: () => { if (!it) return; it.hidden = !it.hidden; renderSide(); need(); save(); },
      top: () => { if (!it) return; snap(); it.id = S.uid++; S.sel = it.id; renderSide(); need(); save(); },
      helpOff: () => { S.help = false; renderSide(); save(); },
      sample: () => { snap(); loadSample(true).then(() => { S.lines = true; S.split = false; syncButtons(); layout(); renderSide(); need(); save(); }); },
      copy: () => copyText(summaryText()),
      delTex: () => {
        if (!it) return;
        const id = it.mat.slice(2);
        snap();
        S.custom = S.custom.filter(c => c.id !== id);
        for (const x of S.items) if (x.mat === 'u:' + id) x.mat = 'kalakatta';
        renderSide(); need(); save();
      }
    }[d.act];
    if (act) act();
  });

  function onField(e) {
    const el = e.target, it = cur();
    if (!it || !side.contains(el)) return;
    const final = e.type === 'change';
    if (el.id === 'fTex') { if (final) addTexture(el.files[0]); return; }
    if (el.dataset.color != null) {
      if (final) setMat('c:' + el.value);
      else { el.nextElementSibling.style.background = el.value; it.mat = 'c:' + el.value; need(); }
      return;
    }
    if (el.dataset.price != null) {
      const v = parseFloat(el.value);
      if (v > 0) S.prices[el.dataset.price] = v; else delete S.prices[el.dataset.price];
      if (final) { const p = el.closest('#esap'); el.blur(); if (p) p.innerHTML = esapHtml(it); }
      refreshInfo(); save();
      return;
    }
    if (el.dataset.ctex) {
      const c = S.custom.find(c => it.mat === 'u:' + c.id), v = parseFloat(el.value);
      if (c && v > 0) { c[el.dataset.ctex] = v / 1000; need(); save(); }
      return;
    }
    if (el.dataset.size) {
      if (!final) return;
      const [kw, kh] = el.dataset.size.split(',');
      const box = side.querySelector(`[data-custom="${kw}"]`);
      if (el.value === 'custom') { box.classList.remove('hide'); return; }
      snap();
      const [a, b] = el.value.split('x').map(Number);
      it.lay[kw] = a; it.lay[kh] = b;
      box.classList.add('hide');
      box.querySelectorAll('input').forEach((inp, i) => { inp.value = i ? b : a; });
      need(); refreshInfo(); save();
      return;
    }
    if (el.dataset.dim) {
      const v = parseFloat(String(el.value).replace(',', '.'));
      if (!(v > 0)) return;
      snapSoft();
      it.dims[el.dataset.dim] = clamp(v, 0.1, 99);
      it.dims.anchor = el.dataset.dim;
      syncDims(it);
      need(); refreshInfo(); save();
      return;
    }
    if (el.dataset.k) {
      const k = el.dataset.k;
      let v = el.type === 'checkbox' ? el.checked : (el.type === 'range' || el.type === 'number') ? parseFloat(el.value) : el.value;
      if (typeof v === 'number') {
        if (Number.isNaN(v)) return;
        if (el.type === 'number' && v <= 0 && !/grout/.test(k)) return;
      }
      if (el.dataset.pct != null) v = v / 100;
      snapSoft();
      if (k.startsWith('crop.')) {
        it.crop = cropOf(it).slice();
        it.crop[+k.slice(5)] = v;
      } else setPath(it, k, v);
      if (k === 'dims.auto' && v) syncDims(it);
      const out = side.querySelector(`[data-out="${k}"]`);
      if (out) out.textContent = Math.round(parseFloat(el.value)) + (el.dataset.pct != null ? '%' : '');
      need(); save();
      if (k === 'dims.auto' || /^lay\.(s|t|p|g)/.test(k)) refreshInfo();
      if (k === 'lay.joint' && final) refreshInfo();
    }
  }
  side.addEventListener('input', onField);
  side.addEventListener('change', onField);

  async function addTexture(f) {
    if (!f || !/^image\//.test(f.type)) return;
    busy(+1);
    try {
      const url0 = URL.createObjectURL(f);
      const img = await loadImg(url0);
      URL.revokeObjectURL(url0);
      const s = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
      const id = Date.now().toString(36);
      const tw = 1.22, th = Math.round(1.22 * c.height / c.width * 1000) / 1000;
      S.custom.push({ id, name: 'Panel ' + (S.custom.length + 1), tw, th, blob, url: URL.createObjectURL(blob) });
      setMat('u:' + id);
      const it = cur();
      if (it && it.lay.type === 'panel') { it.lay.sw = 1220; it.lay.sh = Math.round(th * 1000); it.lay.pat = 'same'; renderSide(); need(); }
      save();
    } catch (_) {
      toast('Súwret ashılmadı');
    } finally {
      busy(-1);
    }
  }

  /* ---------------- toolbar ---------------- */
  document.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => addItem(b.dataset.add)));
  $('#fPhoto').addEventListener('change', e => { onPhotoFile(e.target.files[0]); e.target.value = ''; });
  $('#bUndo').addEventListener('click', undo);
  $('#bSplit').addEventListener('click', () => { S.split = !S.split; if (S.split) S.lines = false; syncButtons(); layout(); });
  $('#bLines').addEventListener('click', () => { S.lines = !S.lines; if (S.lines) S.split = false; syncButtons(); layout(); });
  $('#bSave').addEventListener('click', openSave);
  $('#bSave2').addEventListener('click', openSave);
  function syncButtons() {
    $('#bSplit').setAttribute('aria-pressed', S.split);
    $('#bLines').setAttribute('aria-pressed', S.lines);
  }

  document.addEventListener('keydown', e => {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
    const it = cur();
    if (!it) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      if (S.hole >= 0) { snap(); it.holes.splice(S.hole, 1); S.hole = -1; renderSide(); need(); save(); } else delItem();
    }
    if (e.key === 'Escape') { S.sel = null; S.hole = -1; renderSide(); need(); }
  });

  // drop a photo anywhere on the page
  window.addEventListener('dragover', e => { e.preventDefault(); });
  window.addEventListener('drop', e => {
    e.preventDefault();
    const f = e.dataTransfer && e.dataTransfer.files[0];
    if (f) onPhotoFile(f);
  });

  /* ---------------- export ---------------- */
  function renderFull() {
    const W = photo.w, H = photo.h;
    const ow = cv.width, oh = cv.height;
    cv.width = W; cv.height = H;
    const keepSplit = S.split;
    S.split = false;
    R.draw(list(), 0);
    S.split = keepSplit;
    const out = document.createElement('canvas');
    out.width = W; out.height = H;
    out.getContext('2d').drawImage(cv, 0, 0);
    cv.width = ow; cv.height = oh;
    need();
    return out;
  }

  function brand(x, W, H, y0) {
    const f = Math.max(12, Math.round(W * 0.022));
    x.font = `800 ${f}px Manrope, system-ui, sans-serif`;
    const t1 = 'NEO', t2 = 'DOORS', t3 = '  ' + SHOP.phone[0];
    x.font = `800 ${f}px Manrope, system-ui, sans-serif`;
    const w1 = x.measureText(t1).width, w2 = x.measureText(t2).width;
    x.font = `600 ${f * 0.85}px Manrope, system-ui, sans-serif`;
    const w3 = x.measureText(t3).width;
    const p = f * 0.45, bw = w1 + w2 + w3 + p * 4.2, bh = f * 1.9;
    const bx = W - bw - f * 0.8, by = y0 + H - bh - f * 0.8;
    x.fillStyle = 'rgba(20,16,14,.62)';
    roundRect(x, bx, by, bw, bh, f * 0.45); x.fill();
    x.fillStyle = '#D93A2B';
    roundRect(x, bx + p, by + (bh - f * 1.3) / 2, w1 + p * 1.2, f * 1.3, f * 0.25); x.fill();
    x.textBaseline = 'middle';
    x.fillStyle = '#fff';
    x.font = `800 ${f}px Manrope, system-ui, sans-serif`;
    x.fillText(t1, bx + p * 1.6, by + bh / 2 + 1);
    x.fillText(t2, bx + p * 2.9 + w1, by + bh / 2 + 1);
    x.font = `600 ${f * 0.85}px Manrope, system-ui, sans-serif`;
    x.fillStyle = 'rgba(255,255,255,.9)';
    x.fillText(t3, bx + p * 3.1 + w1 + w2, by + bh / 2 + 1);
  }
  function roundRect(x, a, b, w, h, r) {
    x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
  }
  function label(x, t, a, b, W) {
    const f = Math.max(12, Math.round(W * 0.026));
    x.font = `800 ${f}px Manrope, system-ui, sans-serif`;
    const w = x.measureText(t).width + f * 1.2;
    x.fillStyle = 'rgba(20,16,14,.62)';
    roundRect(x, a, b, w, f * 1.7, f * 0.4); x.fill();
    x.fillStyle = '#fff'; x.textBaseline = 'middle';
    x.fillText(t, a + f * 0.6, b + f * 0.87);
  }

  function composeImage(cmp) {
    const after = renderFull(), W = photo.w, H = photo.h;
    const out = document.createElement('canvas');
    const x = out.getContext('2d');
    if (!cmp) {
      out.width = W; out.height = H;
      x.drawImage(after, 0, 0);
      brand(x, W, H, 0);
      return out;
    }
    const gap = Math.round(Math.max(W, H) * 0.012);
    const vert = W >= H;
    out.width = vert ? W : W * 2 + gap; out.height = vert ? H * 2 + gap : H;
    x.fillStyle = '#fff'; x.fillRect(0, 0, out.width, out.height);
    x.drawImage(photo.cv, 0, 0);
    x.drawImage(after, vert ? 0 : W + gap, vert ? H + gap : 0);
    const m = Math.round(W * 0.02);
    label(x, 'ALDÍN', m, m, W);
    label(x, 'KEYIN', (vert ? 0 : W + gap) + m, (vert ? H + gap : 0) + m, W);
    brand(x, vert ? W : out.width, H, vert ? H + gap : 0);
    return out;
  }

  let lastBlob = null, lastUrl = null;
  async function buildExport() {
    const c = composeImage($('#mCmp').checked);
    lastBlob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
    if (lastUrl) URL.revokeObjectURL(lastUrl);
    lastUrl = URL.createObjectURL(lastBlob);
    $('#mImg').src = lastUrl;
  }
  const fileName = () => 'neo-doors-dizayn' + ($('#mCmp').checked ? '-aldin-keyin' : '') + '.jpg';
  async function openSave() {
    if (!photo) return;
    $('#mSave').hidden = false;
    busy(+1);
    try { await buildExport(); } finally { busy(-1); }
  }
  $('#mCmp').addEventListener('change', buildExport);
  $('#mSave').addEventListener('click', e => { if (e.target.id === 'mSave' || e.target.closest('[data-close]')) $('#mSave').hidden = true; });
  function download() {
    const a = document.createElement('a');
    a.href = lastUrl; a.download = fileName();
    document.body.appendChild(a); a.click(); a.remove();
  }
  $('#mDown').addEventListener('click', download);
  $('#mShare').addEventListener('click', async () => {
    if (!lastBlob) return;
    const file = new File([lastBlob], fileName(), { type: 'image/jpeg' });
    const text = summaryText();
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text, title: 'Neo Doors dizayn' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    download();
    copyText(text, 'Súwret saqlandı, esap kóshirildi — Telegram yamasa WhatsApp-qa jiberiń');
  });
  $('#mCopy').addEventListener('click', () => copyText(summaryText()));

  function copyText(t, msg) {
    const done = () => toast(msg || 'Esap kóshirildi');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, () => fallback());
    else fallback();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (_) { toast('Kóshiriw bolmadı'); }
      ta.remove();
    }
  }

  let toastT = 0;
  function toast(t, ms) {
    const el = $('#toast');
    el.textContent = t; el.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.hidden = true; }, ms || 2600);
  }

  /* ---------------- boot ---------------- */
  async function boot() {
    if (SHOP.phone) {
      const a = $('#tPhone');
      a.href = 'tel:' + SHOP.phone[1];
      a.querySelector('span').textContent = SHOP.phone[0];
    }
    try { R = G.create(cv); } catch (e) { R = null; console.error(e); }
    if (!R) { $('#noGl').hidden = false; return; }
    busy(+1);
    try {
      const ok = await restore();
      if (!ok) await loadSample(true);
    } catch (e) {
      console.error(e);
      await loadSample(true);
    } finally {
      busy(-1);
    }
    syncButtons();
    layout(); renderSide(); need();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); toast('Grafika qayta júklenip atır…'); });
    cv.addEventListener('webglcontextrestored', () => location.reload());
  }
  let rsT = 0;
  window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(layout, 80); });
  window.NeoDizayn = { S, need, layout, renderSide, select, get photo() { return photo; } };
  boot();
})();
