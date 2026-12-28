/* Bambuk panel — tovar súwretleri: mramor, aǵash, beton, tekstil, bir reńli, zerkal hám pol.
   Hámmesi canvas-ta sızıladı (fayl kerek emes). Koordinatalar metrde, sonlıqtan úlgi ólshemi panel ólshemine say.
   tex: { k: 'marble'|'onyx'|'wood'|'stone'|'fabric'|'solid'|'mirror', c: [reńler], seed, a (múyesh), gloss } */

const hex = h => { const n = parseInt(String(h || '#888').replace('#', '').padEnd(6, '0').slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function rng(seed) {
  let a = (seed | 0) || 1;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function noise(seed) {
  const r = rng(seed), P = new Uint16Array(512), V = new Float32Array(256), p = [];
  for (let i = 0; i < 256; i++) p.push(i);
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; const t = p[i]; p[i] = p[j]; p[j] = t; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  for (let i = 0; i < 256; i++) V[i] = r();
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = V[P[X + P[Y]]], b = V[P[X + 1 + P[Y]]], c = V[P[X + P[Y + 1]]], d = V[P[X + 1 + P[Y + 1]]];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
const fbm = (n, x, y, o) => { let s = 0, a = 0.5, f = 1, t = 0; for (let i = 0; i < o; i++) { s += a * n(x * f, y * f); t += a; a *= 0.5; f *= 2.03; } return s / t; };

/* pixel shaders: (u, v) in metres → [r, g, b] */
function shader(tex) {
  const c = (tex.c || []).map(hex), seed = tex.seed || 7;
  const n1 = noise(seed), n2 = noise(seed + 101), n3 = noise(seed + 202);
  const ang = tex.a ?? 0.9, ca = Math.cos(ang), sa = Math.sin(ang);
  switch (tex.k) {
    case 'marble': {
      const [base, vein = [120, 120, 120], vein2 = vein] = c;
      return (u, v) => {
        const t = fbm(n1, u * 1.7, v * 1.7, 6);
        const d = (u * ca + v * sa) * 2.2 + t * 7.5;
        const big = Math.pow(1 - Math.abs(Math.sin(d)), 14);
        const t2 = fbm(n2, u * 3.2 + 9, v * 3.2, 5);
        const thin = Math.pow(1 - Math.abs(Math.sin((u * sa - v * ca) * 5 + t2 * 11)), 40);
        const cloud = fbm(n3, u * 0.9, v * 0.9, 4);
        let col = mul(base, 0.93 + cloud * 0.12);
        col = mix(col, vein2, Math.min(1, thin * 0.55 + sm(0.55, 0.8, t2) * 0.08));
        return mix(col, vein, Math.min(1, big * 0.9));
      };
    }
    case 'onyx': {
      const cols = c.length ? c : [[232, 214, 184], [212, 183, 143], [243, 230, 207]];
      return (u, v) => {
        const t = fbm(n1, u * 1.2, v * 1.2, 6);
        let b = (u * ca + v * sa) * 3 + t * 6;
        b = b - Math.floor(b);
        const i = Math.floor(b * cols.length), f = b * cols.length - i;
        const col = mix(cols[i % cols.length], cols[(i + 1) % cols.length], sm(0.2, 0.8, f));
        const glow = fbm(n2, u * 4, v * 4, 4);
        return mul(col, 0.9 + glow * 0.18);
      };
    }
    case 'wood': {
      const [light, dark = mul(light, 0.6)] = c;
      return (u, v) => {
        const w = fbm(n1, u * 2.2, v * 0.18, 5);
        const g = u * 13 + w * 3.2;
        const ring = Math.pow(0.5 + 0.5 * Math.sin(g * Math.PI * 2), 2.4);
        const fib = n2(u * 220, v * 2.5);
        const big = fbm(n3, u * 0.7, v * 0.08, 3);
        return mix(light, dark, Math.min(1, 0.12 + ring * 0.42 + fib * 0.22 + (big - 0.5) * 0.4));
      };
    }
    case 'stone': {
      const [base, spot = mul(base, 0.55)] = c;
      return (u, v) => {
        const t = fbm(n1, u * 3, v * 3, 6), p = n2(u * 140, v * 140), q = fbm(n3, u * 0.6, v * 0.6, 3);
        let col = mul(base, 0.82 + t * 0.3 + (q - 0.5) * 0.12);
        if (p > 0.86) col = mix(col, spot, (p - 0.86) * 5);
        return col;
      };
    }
    case 'fabric': {
      const [base, thread = mul(base, 0.8)] = c;
      return (u, v) => {
        const h = n1(u * 4, v * 160), vv = n2(u * 160, v * 4), sl = fbm(n3, u * 2, v * 2, 3);
        return mix(mul(base, 0.95 + sl * 0.1), thread, Math.min(1, (h * 0.5 + vv * 0.5) * 0.5));
      };
    }
    case 'mirror': {
      const [base] = c.length ? c : [[214, 222, 228]];
      return (u, v) => {
        const s = 0.5 + 0.5 * Math.sin((u * 0.9 + v * 0.45) * 3.2);
        return mul(base, 0.72 + s * 0.38);
      };
    }
    default: { // solid
      const [base] = c.length ? c : [[220, 220, 220]];
      return (u, v) => mul(base, 0.985 + n1(u * 40, v * 40) * 0.03);
    }
  }
}

function paint(cv, tex, mw, mh) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const img = g.createImageData(W, H), d = img.data, f = shader(tex);
  for (let y = 0; y < H; y++) {
    const v = (1 - (y + 0.5) / H) * mh;
    for (let x = 0; x < W; x++) {
      const c = f((x + 0.5) / W * mw, v), i = (y * W + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return cv;
}

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const key = p => JSON.stringify([p.tex, p.img ? p.img.length + p.img.slice(-40) : 0, p.w, p.l, p.img && p.imgW]);
const cache = new Map();

// the area one picture covers: a whole panel; slats repeat their picture every slat.
// A photo of only a piece of the panel says how wide that piece is (imgW, metres) and repeats.
export const texSize = p => {
  const w = p.w || 1.22, l = p.l || 2.8;
  return p.img && p.imgW > 0 ? [p.imgW, p.imgW * (p.imgA || l / w)] : [w, l];
};

/* product picture: size 'sw' (swatch) or 'full' (3D). Uploaded photos come back as an <img> on a canvas. */
export function productCanvas(p, size = 'sw', onload) {
  const k = size + key(p);
  if (cache.has(k)) {
    const c = cache.get(k);
    if (onload && c.wait) c.wait.push(onload); // photo still loading: tell this caller too
    return c;
  }
  const [mw, mh] = texSize(p);
  const H = size === 'sw' ? 200 : p.img ? 1024 : 768, W = Math.max(size === 'sw' ? 24 : 40, Math.round(H * mw / mh));
  const cv = canvas(W, H);
  if (p.img) {
    const im = new Image();
    if (!p.img.startsWith('data:')) im.crossOrigin = 'anonymous';     // файлдан келген сүўрет 3D ге жарамлы болыўы ушын
    cv.wait = onload ? [onload] : [];
    im.onerror = () => { delete cv.wait; };                          // сүўрет келмесе, панельдиң реңи қалады
    im.onload = () => {
      const g = cv.getContext('2d'), r = Math.max(W / im.width, H / im.height);
      g.drawImage(im, (W - im.width * r) / 2, (H - im.height * r) / 2, im.width * r, im.height * r);
      const w = cv.wait;
      delete cv.wait;
      w.forEach(f => f(cv));
    };
    im.src = p.img;
    cv.getContext('2d').fillStyle = p.c || '#ccc';
    cv.getContext('2d').fillRect(0, 0, W, H);
  } else {
    paint(cv, p.tex || { k: 'solid', c: ['#ddd'] }, mw, mh);
    if (p.type === 'slat') grooves(cv, p);
  }
  cache.set(k, cv);
  return cv;
}

/* толық листтиң сүўрети (развёртка ушын). Файлға сақланатуғын есапта сүўрет файлдың ишинде болыўы керек,
   сонлықтан embedSheet оны алдын ала data: URL ға айландырады. */
const SHEET = new Map();
export const sheetURL = p => p.img ? SHEET.get(p.img) || p.img : swatchURL(p);
export const embedSheet = p => new Promise(res => {
  if (!p.img || p.img.startsWith('data:') || SHEET.has(p.img)) return res();
  const im = new Image();
  im.crossOrigin = 'anonymous';
  im.onerror = () => res();
  im.onload = () => {
    try {
      const k = Math.min(1, 720 / im.height), cv = canvas(im.width * k, im.height * k);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      SHEET.set(p.img, cv.toDataURL('image/jpeg', 0.8));
    } catch (e) { /* сүўрет оқылмады: есапта сылтама қалады */ }
    res();
  };
  im.src = p.img;
});

// slat swatch: darker flute lines, so the picture reads as a fluted panel
function grooves(cv, p) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, fl = p.flutes || 3;
  for (let i = 0; i <= fl; i++) {
    const x = i / fl * W;
    const gr = g.createLinearGradient(x - W / fl / 2, 0, x + W / fl / 2, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, i === 0 || i === fl ? 'rgba(0,0,0,.55)' : 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - W / fl / 2, 0, W / fl, H);
  }
}

// a swatch that shows a few slats side by side (the catalog and the material strip)
export function swatchURL(p) {
  const k = 'url' + key(p);
  if (cache.has(k)) return cache.get(k);
  let url;
  if (p.img) {
    url = p.sw || p.img;
  } else if (p.type === 'slat') {
    const one = productCanvas(p, 'sw'), cv = canvas(120, 200), g = cv.getContext('2d');
    for (let x = 0; x < 120; x += one.width * 0.5) g.drawImage(one, x, 0, one.width * 0.5, 200);
    url = cv.toDataURL('image/jpeg', 0.85);
  } else {
    url = productCanvas(p, 'sw').toDataURL('image/jpeg', 0.85);
  }
  cache.set(k, url);
  return url;
}

/* fluted slat relief: normal map across one slat (u = 0..1), rounded flutes and a deep groove at the edges */
export function fluteCanvas(fl = 3) {
  const k = 'flute' + fl;
  if (cache.has(k)) return cache.get(k);
  const W = 128, cv = canvas(W, 4), g = cv.getContext('2d'), img = g.createImageData(W, 4);
  const h = s => { const e = 0.04; if (s < e || s > 1 - e) return -0.6; const f = ((s - e) / (1 - 2 * e)) * fl; const q = (f - Math.floor(f) - 0.5) * 2; return Math.sqrt(Math.max(0, 1 - q * q)) * 0.5; };
  for (let x = 0; x < W; x++) {
    const s = (x + 0.5) / W, dh = (h(s + 0.004) - h(s - 0.004)) / 0.008 * 0.025;
    const nx = -dh, nz = 1, l = Math.hypot(nx, nz);
    for (let y = 0; y < 4; y++) {
      const i = (y * W + x) * 4;
      img.data[i] = (nx / l * 0.5 + 0.5) * 255; img.data[i + 1] = 128; img.data[i + 2] = (nz / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  cache.set(k, cv);
  return cv;
}
export function fluteAO(fl = 3) {
  const k = 'fao' + fl;
  if (cache.has(k)) return cache.get(k);
  const W = 128, cv = canvas(W, 4), g = cv.getContext('2d');
  for (let x = 0; x < W; x++) {
    const s = (x + 0.5) / W, e = 0.05;
    let a = 1;
    if (s < e || s > 1 - e) a = 0.35;
    else { const f = ((s - e) / (1 - 2 * e)) * fl; const q = Math.abs(f - Math.floor(f) - 0.5) * 2; a = 1 - Math.pow(q, 6) * 0.35; }
    const c = Math.round(a * 255);
    g.fillStyle = `rgb(${c},${c},${c})`; g.fillRect(x, 0, 1, 4);
  }
  cache.set(k, cv);
  return cv;
}

/* floors: one picture covers fw × fh metres and repeats */
export const FLOORS = {
  'lam-oak': { n: { kk: 'Ламинат, ашық емен', ru: 'Ламинат, светлый дуб' }, size: [2.4, 1.2], plank: true, c: ['#cdb08a', '#9c7a52'] },
  'lam-walnut': { n: { kk: 'Ламинат, жаңғақ', ru: 'Ламинат, орех' }, size: [2.4, 1.2], plank: true, c: ['#7a5236', '#4a2e1c'] },
  'lam-grey': { n: { kk: 'Ламинат, сур', ru: 'Ламинат, серый' }, size: [2.4, 1.2], plank: true, c: ['#a9a49c', '#77716a'] },
  'tile-white': { n: { kk: 'Плитка, ақ мрамор', ru: 'Плитка, белый мрамор' }, size: [1.2, 1.2], tile: 0.6, tex: { k: 'marble', c: ['#eeedea', '#a3a6aa', '#c9cbcd'], seed: 31 } },
  'tile-grey': { n: { kk: 'Плитка, сур бетон', ru: 'Плитка, серый бетон' }, size: [1.2, 1.2], tile: 0.6, tex: { k: 'stone', c: ['#8f8d89', '#5d5b58'], seed: 12 } },
  'carpet': { n: { kk: 'Гилем', ru: 'Ковролин' }, size: [1, 1], tex: { k: 'fabric', c: ['#b9ae9f', '#9c9183'], seed: 5 } }
};

export function floorCanvas(id) {
  const k = 'floor' + id;
  if (cache.has(k)) return cache.get(k);
  const F = FLOORS[id] || FLOORS['lam-oak'];
  const [fw, fh] = F.size, W = 1024, H = Math.round(W * fh / fw);
  const cv = canvas(W, H), g = cv.getContext('2d');
  if (F.plank) {
    // planks 1.2 × 0.2 m in staggered rows; grain in plank coordinates so the picture repeats without seams
    const rows = Math.round(fh / 0.2), img = g.createImageData(W, H), d = img.data;
    const cols = F.c.map(hex), shaders = [];
    for (let i = 0; i < 8; i++) shaders.push(shader({ k: 'wood', c: [mul(cols[0], 0.9 + (i % 4) * 0.05), cols[1]].map(c => '#' + c.map(v => Math.round(Math.min(255, v)).toString(16).padStart(2, '0')).join('')), seed: 40 + i }));
    for (let y = 0; y < H; y++) {
      const my = y / H * fh, r = Math.floor(my / 0.2), ly = my - r * 0.2;
      const off = [0, 0.8, 0.4, 1.6, 0.2, 1.0][r % 6];
      for (let x = 0; x < W; x++) {
        let mx = (x / W * fw - off) % fw; if (mx < 0) mx += fw;
        const pi = Math.floor(mx / 1.2), lx = mx - pi * 1.2;
        let c = shaders[(r * 2 + pi) % 8](ly, lx);
        if (ly < 0.003 || lx < 0.003) c = mul(c, 0.55);
        const i = (y * W + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
  } else {
    paint(cv, F.tex, fw, fh);
    if (F.tile) {
      g.fillStyle = 'rgba(60,60,60,.55)';
      const n = Math.round(fw / F.tile), px = W / n;
      for (let i = 0; i < n; i++) { g.fillRect(i * px, 0, 2, H); g.fillRect(0, i * px, W, 2); }
    }
  }
  cache.set(k, cv);
  return cv;
}

/* any texture from the shaders above, mw × mh metres on a canvas W pixels wide (furniture, rugs) */
export function texCanvas(tex, mw, mh, W = 512) {
  const k = 'tx' + JSON.stringify([tex, mw, mh, W]);
  if (cache.has(k)) return cache.get(k);
  const cv = paint(canvas(W, W * mh / mw), tex, mw, mh);
  cache.set(k, cv);
  return cv;
}

/* the view behind a window: sky, clouds, far houses and trees */
export function skyCanvas() {
  if (cache.has('sky')) return cache.get('sky');
  const W = 1024, H = 640, hz = H * 0.62, cv = canvas(W, H), g = cv.getContext('2d'), r = rng(11);
  let gr = g.createLinearGradient(0, 0, 0, hz);
  gr.addColorStop(0, '#78a9d8'); gr.addColorStop(0.65, '#b9d3e8'); gr.addColorStop(1, '#eef2f2');
  g.fillStyle = gr; g.fillRect(0, 0, W, hz + 2);
  for (let i = 0; i < 28; i++) {
    const x = r() * W, y = r() * hz * 0.7, s = 30 + r() * 80, c = g.createRadialGradient(x, y, 0, x, y, s * 1.6);
    c.addColorStop(0, 'rgba(255,255,255,.6)'); c.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = c; g.beginPath(); g.ellipse(x, y, s * 1.6, s * 0.55, 0, 0, Math.PI * 2); g.fill();
  }
  for (let x = -20; x < W;) {
    const bw = 28 + r() * 70, bh = 18 + r() * 95, t = 150 + r() * 25 | 0;
    g.fillStyle = `rgb(${t},${t + 12},${t + 24})`; g.fillRect(x, hz - bh, bw, bh + 6);
    g.fillStyle = 'rgba(255,255,255,.18)';
    for (let wy = hz - bh + 6; wy < hz - 6; wy += 9) for (let wx = x + 4; wx < x + bw - 6; wx += 8) g.fillRect(wx, wy, 4, 4);
    x += bw + r() * 12;
  }
  gr = g.createLinearGradient(0, hz, 0, H);
  gr.addColorStop(0, '#93a283'); gr.addColorStop(1, '#b3ab9b');
  g.fillStyle = gr; g.fillRect(0, hz + 4, W, H - hz);
  for (let i = 0; i < 70; i++) {
    const x = r() * W, y = hz + 14 - r() * 34, s = 18 + r() * 34;
    g.fillStyle = `rgb(${62 + r() * 34 | 0},${92 + r() * 34 | 0},${58 + r() * 22 | 0})`;
    g.beginPath(); g.ellipse(x, y, s, s * 1.2, 0, 0, Math.PI * 2); g.fill();
  }
  cache.set('sky', cv);
  return cv;
}

export function floorSwatch(id) {
  const k = 'fsw' + id;
  if (cache.has(k)) return cache.get(k);
  const src = floorCanvas(id), cv = canvas(96, 96);
  cv.getContext('2d').drawImage(src, 0, 0, Math.min(src.width, src.height), Math.min(src.width, src.height), 0, 0, 96, 96);
  const url = cv.toDataURL('image/jpeg', 0.85);
  cache.set(k, url);
  return url;
}

// shrink an uploaded photo so it fits in the browser's storage
export function shrinkPhoto(file, max = 900) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height)), cv = canvas(im.width * k, im.height * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        res({ url: cv.toDataURL('image/jpeg', 0.82), a: cv.height / cv.width });
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
