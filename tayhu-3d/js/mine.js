/* TAYHU 3D — qollanıwshınıń óz panelleri: súwret júklenedi, tórt múyeshi boyınsha tegislenip, 1,22 × 3 m list jasaladı.
   Tek usı brauzerde saqlanadı (IndexedDB «tayhu3d-p»). Ataması «b-my…», sonlıqtan basqa panellerdey barlıq jerde isleydi. */
import { onPhoto } from './own.js';
import { FAM } from './panels.js';
import { num } from './work.js';
const $ = id => document.getElementById(id), W = 1.22, H = 3, ru = v => String(Math.round(v * 100) / 100).replace('.', ',');
// túri boyınsha beti: qaysı túr qansha jıltıraydı
const LOOK = [{ r: .5, bump: .7 }, { r: .65, bump: 0 }, { r: .3, cc: .7, bump: .3 }, { r: .5, bump: .7 }, { r: .32, m: .6, bump: .3 }];
let db;
const base = () => db ||= new Promise((ok, no) => { const r = indexedDB.open('tayhu3d-p', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; no(r.error); }; });
const run = async (mode, f) => { const d = await base(); return new Promise((ok, no) => { const t = d.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
const look = f => ({ r: .5, m: 0, cc: 0, ...LOOK[f] });
export const panel = o => ({ id: o.id, code: o.code, f: o.f, mine: true, t: o.t, note: '', pair: 'b-224', type: 'panel', w: W, l: H, rib: 0, grain: '', ...look(o.f), img: URL.createObjectURL(o.img), sw: URL.createObjectURL(o.sw) });
// brauzer juwap bermese, programma kútip qalmaydı
export const saved = () => Promise.race([run('readonly', s => s.getAll()), new Promise(ok => setTimeout(ok, 2500, []))]).then(a => a.sort((x, y) => y.t - x.t).map(panel)).catch(e => { console.warn(e); return []; });

const pixels = (im, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h); return g.getImageData(0, 0, w, h); };
// src — súwret pikselleri, q — panel múyeshleri (0…1), w × h — sol bólektiń haqıyqıy ólshemi; list kishi bolsa aynaday qaytalanadı
export function sheet(src, q, w, h, k) {
  const c = document.createElement('canvas'), X = c.width = Math.round(W * k), Y = c.height = Math.round(H * k), g = c.getContext('2d'), out = g.createImageData(X, Y), d = out.data, s = src.data, sw = src.width, sh = src.height, tri = v => { v %= 2; return v > 1 ? 2 - v : v; };
  const [o, ex, ey, e1] = [onPhoto(q, 0, 0), onPhoto(q, 1, 0), onPhoto(q, 0, 1), onPhoto(q, 1, 1)], flat = Math.abs(ex[0] - o[0] - e1[0] + ey[0]) + Math.abs(ex[1] - o[1] - e1[1] + ey[1]) < 1e-6;
  for (let y = 0, i = 0; y < Y; y++) { const t = tri((y + .5) / Y * H / h); for (let x = 0; x < X; x++, i += 4) {
    const u = tri((x + .5) / X * W / w), p = flat ? [o[0] + (ex[0] - o[0]) * u + (ey[0] - o[0]) * t, o[1] + (ex[1] - o[1]) * u + (ey[1] - o[1]) * t] : onPhoto(q, u, t);
    const a = Math.min(sw - 1.001, Math.max(0, p[0] * sw - .5)), b = Math.min(sh - 1.001, Math.max(0, p[1] * sh - .5)), m = a | 0, n = b | 0, fa = a - m, fb = b - n, j = (n * sw + m) * 4, j2 = j + sw * 4;
    for (let z = 0; z < 3; z++) d[i + z] = (s[j + z] * (1 - fa) + s[j + 4 + z] * fa) * (1 - fb) + (s[j2 + z] * (1 - fa) + s[j2 + 4 + z] * fa) * fb;
    d[i + 3] = 255;
  } }
  g.putImageData(out, 0, 0); return c;
}
const blob = (c, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('blob')), 'image/jpeg', q));
// sinxronlaw: súwret tekst bolıp jiberiledi hám qaytadan súwretke aylanadı
const DEAD = 'tayhu3d-mydel', b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
const unb64 = u => { const m = typeof u === 'string' && /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(u); if (!m) return null; const s = atob(m[1]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }); };
const dead = () => { try { const o = JSON.parse(localStorage.getItem(DEAD)); return o && typeof o === 'object' ? o : {}; } catch { return {}; } }, bury = m => { try { localStorage.setItem(DEAD, JSON.stringify(m)); } catch { /* jeke rejim */ } };

// ctx: {el, toast, list()→óz panelleri, add(panel), change(panel), drop(panel), arrive(panel) — basqa qurılmadan keldi, changed()}
export function mineUI(ctx) {
  const { el } = ctx, pins = [], FULL = [[0, 0], [1, 0], [1, 1], [0, 1]];
  let im = null, q = FULL, small = null, dim = null, f = 0, queue = [], all = 0, edit = null, raf = 0, busy = false;
  const ratio = () => { const a = (i, j) => Math.hypot((q[i][0] - q[j][0]) * im.width, (q[i][1] - q[j][1]) * im.height); return (a(0, 3) + a(1, 2)) / (a(0, 1) + a(3, 2)); };
  // uzın súwret — pútin list, basqası — eni 1,22 m bolǵan bólek
  const guess = () => { if (!dim.own) { const r = ratio(); dim.w = W; dim.h = r > 1.7 ? H : W * r; } else if (dim.own === 'w') dim.h = dim.w * ratio(); if (dim.own !== 'w') $('myw').value = ru(dim.w); if (dim.own !== 'h') $('myh').value = ru(dim.h); };
  const fams = () => $('myf').replaceChildren(...FAM.map((n, i) => { const b = el('button', { type: 'button', onclick: () => { f = i; fams(); } }, n); b.setAttribute('aria-pressed', f === i); return b; }));
  function draw() {
    raf = 0; if (!im || edit) return; const r = $('mybox'), w = r.clientWidth, h = r.clientHeight;
    pins.forEach((b, i) => { b.style.left = q[i][0] * w + 'px'; b.style.top = q[i][1] * h + 'px'; }); $('myln').setAttribute('points', q.map(p => p[0] * 100 + ',' + p[1] * 100).join(' '));
    $('myout').replaceChildren(sheet(small, q, dim.w, dim.h, 100));
  }
  const redraw = () => { raf ||= requestAnimationFrame(draw); };
  function pin(i, x, y) {
    const n = q.map(p => [...p]); n[i] = [Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y))];
    if (!n.every((a, k) => { const b = n[(k + 1) % 4], c = n[(k + 2) % 4]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > .002; })) return;
    q = n; guess(); redraw();
  }
  for (let i = 0; i < 4; i++) {
    const b = el('button', { type: 'button', className: 'mypin' }); b.setAttribute('aria-label', ['Сол жоқары', 'Оң жоқары', 'Оң төмен', 'Сол төмен'][i] + ' мүйеш');
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); const r = $('mybox').getBoundingClientRect(), o = [e.clientX - r.left - q[i][0] * r.width, e.clientY - r.top - q[i][1] * r.height]; b.onpointermove = v => pin(i, (v.clientX - r.left - o[0]) / r.width, (v.clientY - r.top - o[1]) / r.height); };
    b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; };
    b.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); pin(i, q[i][0] + d[0] * .004, q[i][1] + d[1] * .004); } };
    pins.push(b); $('mybox').append(b);
  }
  new ResizeObserver(redraw).observe($('mybox'));
  const set = c => { im = c; const k = Math.min(1, 700 / Math.max(c.width, c.height)); small = pixels(c, Math.max(2, Math.round(c.width * k)), Math.max(2, Math.round(c.height * k))); q = FULL; dim = { own: '' }; c.className = 'mysrc'; $('mybox').querySelector('.mysrc')?.remove(); $('mybox').prepend(c); $('mybox').style.setProperty('--r', c.width / c.height); guess(); redraw(); };
  const show = o => { edit = o; $('myedit').hidden = !!o; $('mydel').hidden = !o; $('mydel').textContent = 'Өшириў'; $('mydel').sure = 0; $('myt').textContent = o ? 'Панель ' + o.code : 'Өз панелиңизди қосыў' + (all > 1 ? ` · ${all - queue.length} / ${all}` : ''); $('myok').textContent = o ? 'Сақлаў' : 'Қосыў'; fams(); if (!$('my').open) $('my').showModal(); $('my').scrollTop = 0; };
  async function next() {
    const F = queue.shift(); if (!F) { im = null; return $('my').close(); }
    try {
      const u = URL.createObjectURL(F), i = new Image(); i.src = u; try { await i.decode(); } finally { URL.revokeObjectURL(u); }
      const k = Math.min(1, 2600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(2, Math.round(i.naturalWidth * k)); c.height = Math.max(2, Math.round(i.naturalHeight * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
      const names = new Set(ctx.list().map(p => p.code)); let n = 1; while (names.has('Панель ' + n)) n++; $('myn').value = ''; $('myn').placeholder = 'Панель ' + n; show(null); set(c);
    } catch (e) { console.warn(e); ctx.toast('Бул файл сүўрет емес ямаса ашылмады. JPG ямаса PNG таңлаң.'); next(); }
  }
  // tar kóshirme: qosıw waqtında bir ret esaplanadı
  $('myform').onsubmit = async e => {
    e.preventDefault(); if (busy) return; const code = $('myn').value.trim() || $('myn').placeholder;
    busy = true; $('myok').disabled = true;
    try {
      if (edit) { const o = await run('readonly', s => s.get(edit.id)); if (!o) throw new Error('joq'); Object.assign(o, { code, f, u: Date.now() }); await run('readwrite', s => s.put(o)); Object.assign(edit, { code, f }, look(f)); ctx.change(edit); $('my').close(); ctx.changed?.(); return; }
      const big = sheet(pixels(im, im.width, im.height), q, dim.w, dim.h, 800), t = document.createElement('canvas'), g = t.getContext('2d'); t.width = 168; t.height = 224; g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, big.width, big.width * 4 / 3, 0, 0, 168, 224);
      const o = { id: 'b-my' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), code, f, t: Date.now(), img: await blob(big, .9), sw: await blob(t, .88) }; let ok = true;
      try { await run('readwrite', s => s.put(o)); navigator.storage?.persist?.().catch(() => {}); } catch (x) { console.warn(x); ok = false; }
      ctx.add(panel(o)); ctx.changed?.(); ctx.toast(ok ? `${code} дизимге қосылды.` : `${code} қосылды, бирақ сақланбады: бетти жапсаңыз жоғалады. Браузерде орын жоқ ямаса жеке режим.`); await next();
    } catch (x) { console.warn(x); ctx.toast('Болмады. Қайта басып көриң.'); } finally { busy = false; $('myok').disabled = false; }
  };
  for (const k of ['w', 'h']) $('my' + k).onchange = e => { let v = num(e.target.value); if (v > 900) v /= 1000; else if (v > 6) v /= 100; if (v < .05 || v > 6) { ctx.toast('Метр менен жазың, 0,05 тен 6 ға шекем. Мысалы: 1,22'); e.target.value = ru(dim[k]); return; } if (k === 'h' && dim.own === 'w' || k === 'w' && dim.own === 'h') dim.own = 'wh'; else if (dim.own !== 'wh') dim.own = k; dim[k] = v; guess(); e.target.value = ru(v); redraw(); };
  $('myrot').onclick = () => { if (!im) return; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = im.height; c.height = im.width; g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(im, 0, 0); set(c); };
  $('mydel').onclick = async () => { const b = $('mydel'); if (!b.sure) { b.sure = 1; b.textContent = 'Анық өширейин бе?'; return; } try { await run('readwrite', s => s.delete(edit.id)); bury({ ...dead(), [edit.id]: Date.now() }); const o = edit; $('my').close(); ctx.drop(o); ctx.changed?.(); ctx.toast(o.code + ' өширилди.'); } catch (e) { console.warn(e); ctx.toast('Өшпеди. Қайта басып көриң.'); } };
  $('myclose').onclick = () => { queue = []; $('my').close(); };
  $('my').addEventListener('close', () => { if (!busy) queue = []; });
  $('myfile').onchange = e => { queue = [...e.target.files]; all = queue.length; e.target.value = ''; f = 0; if (all) next(); };
  const shelf = { name: 'my', list: async () => (await run('readonly', s => s.getAll())).map(o => ({ id: o.id, t: o.u || o.t })),
    text: async id => { const o = await run('readonly', s => s.get(id)); return JSON.stringify({ id, code: o.code, f: o.f, t: o.t, img: await b64(o.img), sw: await b64(o.sw) }); },
    put: async (id, text, u) => {
      const p = JSON.parse(text), img = unb64(p?.img), sw = unb64(p?.sw); if (!p || p.id !== id || !/^b-my[a-z0-9]{1,24}$/.test(id) || typeof p.code !== 'string' || !p.code || p.code.length > 80 || !LOOK[p.f] || !img || !sw) return false;
      const o = { id, code: p.code, f: p.f, t: p.t > 0 ? p.t : u, u, img, sw }, had = ctx.list().find(x => x.id === id); await run('readwrite', s => s.put(o));
      if (had) { Object.assign(had, { code: o.code, f: o.f }, look(o.f)); ctx.change(had); } else ctx.arrive(panel(o)); return true;
    },
    drop: async id => { await run('readwrite', s => s.delete(id)); const p = ctx.list().find(x => x.id === id); if (p) { if (edit === p) $('my').close(); ctx.drop(p); } }, dead, bury };
  return { shelf, open: () => $('myfile').click(), edit: p => { all = 0; queue = []; f = p.f; $('myn').value = p.code; $('myn').placeholder = p.code; show(p); } };
}
