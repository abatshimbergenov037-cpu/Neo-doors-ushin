/* Neo Doors 3D zal — júriw, esik saylaw hám bron.
   Modeller: ../js/items.js, telefon/Telegram/nasiya: ../dukan/config.js, zaldıń jobası: hall.js */
import * as T from './vendor/three.module.min.js';
import { makePlan, buildHall, SECTIONS } from './hall.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const C = window.NEO_SHOP || {}, ITEMS = window.NEO_ITEMS, SIZES = window.NEO_ZAL, SHOP = document.body.dataset.shop;
const byN = new Map(ITEMS.map(i => [i.n, i])), P = makePlan(ITEMS.filter(i => SIZES[i.n]), SIZES), doorOf = new Map(P.doors.map(d => [d.n, d]));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), pad = n => String(n).padStart(2, '0');
const photo = (k, n) => (window.NEO_TEX || {})[k + n] || `tex/${k}/${pad(n)}.jpg`; // NEO_TEX: bir fayldan ashılatuǵın núsqa ushın
const money = v => String(v).replace(/\B(?=(\d{3})+$)/g, ' ') + ' swm';
const NASIYA = C.nasiya === false ? '' : String(C.nasiya || ''), PHONE = C.phone || ['', ''];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)'), narrow = matchMedia('(max-width: 760px)');
const IC = { x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', l: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', r: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>', minus: '<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>', plus: '<svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12"/></svg>', bin: '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>' };

/* ---------------- what the visitor has chosen (kept in this browser) ---------------- */
const KEY = 'neo-zal', S = { list: [], me: { name: '', phone: '', day: '', pay: 'naq', note: '' } };
try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; S.list = (o.list || []).filter(l => doorOf.has(l.n) && l.q > 0); Object.assign(S.me, o.me); } catch (e) { /* private mode */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };

/* ---------------- 3D ---------------- */
const cv = $('#view');
let gl;
try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) {
  document.body.insertAdjacentHTML('beforeend', `<div class="fail"><p>Bul brauzer 3D kórsete almaydı.</p><a class="btn red" href="${SHOP}">Ápiwayı dúkandı ashıw</a></div>`);
  throw e;
}
const cam = new T.PerspectiveCamera(60, 1, 0.05, 60); cam.rotation.order = 'YXZ';
const me = { x: 0, z: 5.05, yaw: 0, pitch: -0.015, sx: 0, sy: 0 }; // sx, sy: how far the picture is shifted to clear the sheet, px
let VW = 1, VH = 1, dirty = 3, hall = null, trip = null, active = null, curSec = null, started = false;
const wake = () => { dirty = Math.max(dirty, 2); };

const resize = () => {
  VW = innerWidth; VH = innerHeight;
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, touch.matches ? 1.75 : 2)); gl.setSize(VW, VH, false);
  cam.aspect = VW / VH; cam.fov = VW / VH < 0.8 ? 72 : VW / VH < 1.3 ? 64 : 56; cam.updateProjectionMatrix();
  if (!started) me.sy = narrow.matches ? $('#intro').offsetHeight * 0.42 : 0;
  if (active) { const q = pose(active); Object.assign(me, { x: q.x, z: q.z, yaw: q.yaw, sx: q.sx, sy: q.sy }); trip = null; }
  wake();
};
const place = () => {
  cam.position.set(me.x, P.EYE, me.z); cam.rotation.set(me.pitch, me.yaw, 0);
  if (Math.abs(me.sx) + Math.abs(me.sy) > 0.5) cam.setViewOffset(VW, VH, me.sx, me.sy, VW, VH); else if (cam.view && cam.view.enabled) cam.clearViewOffset();
};

/* where to stand so the whole door fits in the part of the screen the sheet leaves free */
const pose = d => {
  const sh = $('#sheet'), top = narrow.matches ? 66 : 74, tan = Math.tan(cam.fov * Math.PI / 360);
  const freeH = Math.max(140, VH - top - (narrow.matches ? sh.offsetHeight : 20)), freeW = narrow.matches ? VW : VW - sh.offsetWidth - 32;
  const need = Math.max((d.h + 0.32) / 2 / (tan * freeH / VH), (d.w + 0.3) / 2 / (tan * VW / VH * freeW / VW)), dist = Math.min(Math.max(need, 1.5), d.room);
  const low = (P.EYE - (d.h + 0.2) / 2) / dist / tan * VH / 2;
  return { x: d.x + d.nx * dist, z: d.z + d.nz * dist, yaw: d.th, sx: narrow.matches ? 0 : (VW - freeW) / 2, sy: VH / 2 + low - top - freeH / 2 };
};

/* ---------------- walking ---------------- */
const TAU = Math.PI * 2, turn = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const go = (to, done) => { // to: {x, z, yaw?, sx?, sy?}
  const pts = P.route([me.x, me.z], [to.x, to.z]), v = pts.map(p => new T.Vector3(p[0], 0, p[1]));
  const len = v.reduce((a, p, i) => i ? a + p.distanceTo(v[i - 1]) : 0, 0), end = { sx: 0, sy: 0, pitch: 0, ...to };
  if (calm.matches) { Object.assign(me, { x: to.x, z: to.z, yaw: to.yaw ?? me.yaw, sx: end.sx, sy: end.sy, pitch: 0 }); trip = null; wake(); arrive(); if (done) done(); return; }
  const curve = len > 0.05 ? (v.length > 2 ? new T.CatmullRomCurve3(v, false, 'centripetal') : new T.LineCurve3(v[0], v[v.length - 1])) : null;
  trip = { t: 0, dur: Math.min(4.6, 0.75 + len / 5.2), curve, len, from: { ...me }, end, done };
  wake();
};
const step = dt => {
  const q = trip; q.t = Math.min(1, q.t + dt / q.dur); const u = ease(q.t);
  if (q.curve) { const p = q.curve.getPointAt(u); me.x = p.x; me.z = p.z; }
  let yaw = q.from.yaw; const goal = q.end.yaw;
  if (q.len > 3.2 && u < 0.999) { const g = q.curve.getTangentAt(Math.min(0.999, u + 0.06)), along = Math.atan2(-g.x, -g.z); yaw += turn(yaw, along) * ss(0, 0.22, u); if (goal != null) yaw += turn(yaw, goal) * ss(0.5, 0.98, u); } else if (goal != null) yaw += turn(yaw, goal) * u;
  me.yaw = yaw; for (const k of ['sx', 'sy', 'pitch']) me[k] = q.from[k] + (q.end[k] - q.from[k]) * u;
  if (q.t >= 1) { trip = null; if (goal != null) me.yaw = goal; hall.ring.visible = false; arrive(); if (q.done) q.done(); }
};
const walk = (f, s, dt) => { // forward, sideways: -1..1
  const v = 2.7 * dt, dx = (-Math.sin(me.yaw) * f + Math.cos(me.yaw) * s) * v, dz = (-Math.cos(me.yaw) * f - Math.sin(me.yaw) * s) * v;
  if (P.free(me.x + dx, me.z)) me.x += dx; if (P.free(me.x, me.z + dz)) me.z += dz;
};
const stop = () => { if (trip) { trip = null; if (hall) hall.ring.visible = false; } };

/* sharp photos only for the doors nearby */
const loader = new T.TextureLoader(), sharp = new Map(), prep = t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); return t; };
let lastNear = 0;
const sharpen = d => {
  if (sharp.has(d.n)) { const t = sharp.get(d.n); sharp.delete(d.n); sharp.set(d.n, t); return; }
  sharp.set(d.n, null);
  loader.load(photo('l', d.n), t => { sharp.set(d.n, prep(t)); d.mesh.material.map = t; wake(); }, undefined, () => sharp.delete(d.n));
  for (const [n, t] of sharp) { if (sharp.size <= 16) break; if (!t || n === d.n) continue; const o = doorOf.get(n); o.mesh.material.map = o.small; t.dispose(); sharp.delete(n); }
};
const near = () => {
  const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
  P.doors.map(d => ({ d, r: Math.hypot(d.x - me.x, d.z - me.z), f: (d.x - me.x) * fx + (d.z - me.z) * fz, o: (me.x - d.x) * d.nx + (me.z - d.z) * d.nz }))
    .filter(q => q.r < 7 && q.f > 0 && q.o > 0.2).sort((a, b) => a.r - b.r).slice(0, 8).reverse().forEach(q => sharpen(q.d));
};
const secHere = () => { const k = P.region(me.x, me.z).k, b = k === 'lounge' ? P.bays[P.bays.length - 1] : k[0] === 'b' ? P.bays[+k.slice(1)] : P.bays.find(q => q.side && me.z <= q.z0 && me.z >= q.z1 && Math.cos(me.yaw + q.side * Math.PI / 2) > 0.6); return b ? b.sec.id : null; };
const arrive = id => { near(); const s = id || (active ? active.sec.id : secHere()); if (s !== curSec) { curSec = s; $$('#secs button').forEach(b => { const on = b.dataset.id === s; b.setAttribute('aria-current', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); }); } };

/* ---------------- the loop: draws only when something has changed ---------------- */
const keys = new Set(), joy = { x: 0, y: 0 };
let last = 0;
const frame = now => {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  if (!hall) return;
  if (started) {
    const has = (...k) => k.some(q => keys.has(q)) ? 1 : 0;
    const f = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') - joy.y, s = has('KeyD') - has('KeyA'), r = has('ArrowLeft', 'KeyQ') - has('ArrowRight', 'KeyE') - joy.x;
    if (f || s || r) {
      if (active || !$('#sheet').hidden) close(false); stop(); hint('');
      walk(Math.max(-1, Math.min(1, f)), s, dt); me.yaw += r * 1.5 * dt; me.sx *= 0.85; me.sy *= 0.85; me.pitch *= 0.94;
      dirty = 2; if (now - lastNear > 350) { lastNear = now; arrive(); }
    } else if (trip) { step(dt); dirty = 2; if (now - lastNear > 350) { lastNear = now; near(); } }
  }
  if (dirty > 0) { dirty--; place(); gl.render(hall.scene, cam); drawMap(); }
};

/* ---------------- looking around, tapping a door or the floor ---------------- */
const ray = new T.Raycaster(), pick = (cx, cy) => {
  ray.setFromCamera(new T.Vector2(cx / VW * 2 - 1, 1 - cy / VH * 2), cam);
  const h = ray.intersectObjects([...hall.fronts, hall.walls, hall.furniture, hall.floor], false)[0];
  return !h ? null : h.object.userData.n ? { door: doorOf.get(h.object.userData.n) } : h.object === hall.floor ? { floor: h.point } : null;
};
let drag = null;
cv.addEventListener('pointerdown', e => { if (!started || (drag && drag.id !== e.pointerId)) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), far: false }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* gone */ } });
cv.addEventListener('pointermove', e => {
  if (!started || !hall) return;
  if (!drag) { if (e.pointerType === 'mouse' && !trip) { const h = pick(e.clientX, e.clientY); cv.style.cursor = h && h.door ? 'pointer' : 'grab'; const on = !!(h && h.floor && P.free(h.floor.x, h.floor.z)); if (on) hall.ring.position.set(h.floor.x, 0.012, h.floor.z); if (on || hall.ring.visible) { hall.ring.visible = on; wake(); } } return; }
  if (drag.id !== e.pointerId) return;
  if (!drag.far && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 7) { drag.far = true; stop(); cv.style.cursor = 'grabbing'; }
  if (drag.far) { const k = 2 * Math.tan(cam.fov * Math.PI / 360) / VH * (e.pointerType === 'mouse' ? 1 : 1.5); me.yaw += (e.clientX - drag.x) * k; me.pitch = Math.max(-0.6, Math.min(0.5, me.pitch + (e.clientY - drag.y) * k * 0.8)); wake(); }
  drag.x = e.clientX; drag.y = e.clientY;
});
const drop = e => {
  if (!drag || drag.id !== e.pointerId) return; const q = drag; drag = null; cv.style.cursor = 'grab';
  if (q.far) { arrive(); return; }
  if (e.type !== 'pointerup' || performance.now() - q.t > 600) return;
  const h = pick(e.clientX, e.clientY); if (!h) return;
  if (h.door) return open(h.door);
  close(false); hint('');
  if (P.free(h.floor.x, h.floor.z)) { hall.ring.position.set(h.floor.x, 0.012, h.floor.z); hall.ring.visible = true; go({ x: h.floor.x, z: h.floor.z }); }
};
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
cv.addEventListener('wheel', e => { if (!started) return; e.preventDefault(); stop(); if (active) close(false); walk(-Math.sign(e.deltaY) * Math.min(1, Math.abs(e.deltaY) / 60), 0, 0.09); me.sx = me.sy = 0; wake(); arrive(); }, { passive: false });
const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
addEventListener('keydown', e => {
  if (!started) return;
  if (e.key === 'Escape') { if (!$('#sheet').hidden) { close(); cv.focus(); } return; }
  if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^(Key[WASDQE]|Arrow(Up|Down|Left|Right))$/.test(e.code)) { if ($('#sheet').contains(e.target)) return; keys.add(e.code); e.preventDefault(); }
  if (e.key === 'Enter' && e.target === cv) { e.preventDefault(); const h = pick(VW / 2, VH / 2), fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), d = h && h.door || P.doors.filter(q => (me.x - q.x) * q.nx + (me.z - q.z) * q.nz > 0.2).map(q => { const r = Math.hypot(q.x - me.x, q.z - me.z); return { q, s: r * (2 - ((q.x - me.x) * fx + (q.z - me.z) * fz) / r) }; }).sort((a, b) => a.s - b.s).map(o => o.q)[0]; if (d) open(d, true); }
});
addEventListener('keyup', e => { keys.delete(e.code); if (hall && started && !keys.size) arrive(); });
addEventListener('blur', () => { keys.clear(); joy.x = joy.y = 0; });
{ // joystick: up — walk, sideways — turn
  const el = $('#joy'), knob = el.firstElementChild; let id = null;
  const mv = e => { const r = el.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const k = Math.hypot(x, y); if (k > 1) { x /= k; y /= k; } knob.style.transform = `translate(${x * 34}px,${y * 34}px)`; const z = v => Math.abs(v) < 0.18 ? 0 : v; joy.x = z(x) * Math.abs(x); joy.y = z(y); };
  el.addEventListener('pointerdown', e => { id = e.pointerId; try { el.setPointerCapture(id); } catch (err) { /* gone */ } mv(e); });
  el.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, e => { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; knob.style.transform = ''; arrive(); });
}

/* ---------------- plan of the hall ---------------- */
const mc = $('#map'), mx = mc.getContext('2d'); let ms = null;
const mapScale = () => { const w = mc.clientWidth, h = mc.clientHeight, r = Math.min(3, devicePixelRatio || 1); if (!w) return null; if (mc.width !== Math.round(w * r)) { mc.width = Math.round(w * r); mc.height = Math.round(h * r); } const [a, b, c, d] = P.bounds, k = Math.min((w - 16) / (c - a), (h - 16) / (d - b)); return { r, k, x: v => w / 2 + v * k, z: v => h / 2 + (v - (b + d) / 2) * k, ix: v => (v - w / 2) / k, iz: v => (v - h / 2) / k + (b + d) / 2, w, h }; };
const drawMap = () => {
  if (!(ms = mapScale())) return; const { r, k, x, z, w, h } = ms;
  mx.setTransform(r, 0, 0, r, 0, 0); mx.clearRect(0, 0, w, h);
  mx.fillStyle = '#e9e0d3'; const [a, b, c, d] = P.bounds; mx.fillRect(x(a), z(b), (c - a) * k, (d - b) * k);
  for (const q of P.bays) { mx.fillStyle = q.sec.wall; mx.globalAlpha = q.side && q.sec.id !== curSec ? 0.75 : 1; if (q.side) mx.fillRect(x(q.x0), z(q.z1), (q.x1 - q.x0) * k, (q.z0 - q.z1) * k - 1.5); else mx.fillRect(x(-3.4), z(q.z1), 6.8 * k, 1.3 * k); }
  mx.globalAlpha = 1; for (const l of S.list) { const q = doorOf.get(l.n); mx.fillStyle = '#fff'; mx.beginPath(); mx.arc(x(q.x + q.nx * 0.5), z(q.z + q.nz * 0.5), 3.4, 0, 7); mx.fill(); mx.fillStyle = '#d93a2b'; mx.beginPath(); mx.arc(x(q.x + q.nx * 0.5), z(q.z + q.nz * 0.5), 2.2, 0, 7); mx.fill(); }
  const X = x(me.x), Z = z(me.z), t = -me.yaw - Math.PI / 2; mx.fillStyle = 'rgba(217,58,43,.35)'; mx.beginPath(); mx.moveTo(X, Z); mx.arc(X, Z, 20, t - 0.45, t + 0.45); mx.fill(); mx.fillStyle = '#fff'; mx.beginPath(); mx.arc(X, Z, 6, 0, 7); mx.fill(); mx.fillStyle = '#d93a2b'; mx.beginPath(); mx.arc(X, Z, 4, 0, 7); mx.fill();
};
mc.addEventListener('click', e => {
  if (!ms) return; const r = mc.getBoundingClientRect(), x = ms.ix(e.clientX - r.left), z = ms.iz(e.clientY - r.top), k = P.region(x, z).k; close(false); hint('');
  if (k[0] === 'b') toBay(P.bays[+k.slice(1)]); else if (k === 'lounge') toBay(P.bays[P.bays.length - 1]); else if (P.free(x, z)) go({ x, z });
});
const toBay = b => { stop(); go(b.side ? { x: -b.side * 1.35, z: (b.z0 + b.z1) / 2, yaw: -b.side * Math.PI / 2 } : { x: 0, z: P.zEnd + 1.1, yaw: 0 }, () => arrive(b.sec.id)); };

/* ---------------- door sheet ---------------- */
const sheet = $('#sheet'), seriesOf = d => d.n <= 20 && d.sec.id === 'sirtqi' ? 'Sirtqi esik' : 'Ishki esik, ' + d.sec.title;
const nameOf = n => byN.get(n).name.replace('Neo Doors — ', 'Neo Doors ');
const priceOf = n => { const p = byN.get(n).price; return typeof p === 'number' && p > 0 ? money(p) : 'Baxası soraw boyınsha'; };
const hint = t => { $('#hint').textContent = t; };
const show = (html, form) => { sheet.className = form ? 'form' : ''; sheet.innerHTML = html; sheet.hidden = false; sheet.scrollTop = 0; document.body.classList.add('open'); };
const count = () => { const q = S.list.reduce((a, l) => a + l.q, 0); $('#listBtn').hidden = !q; $('#cnt').textContent = q; if (hall) hall.mark(new Set(S.list.map(l => l.n))); save(); wake(); };
const doorSheet = d => {
  const i = byN.get(d.n), on = S.list.some(l => l.n === d.n), spec = i.spec.replace(/^Sirtqi esik, /, '').replace(/^.* seriyası$/, '');
  show(`<button class="x" type="button" data-a="close" aria-label="Jabıw">${IC.x}</button>
    <div><h2>${esc(nameOf(d.n))}</h2><p class="sub">${esc([/sirtqi esik/i.test(spec) ? '' : seriesOf(d), spec && spec[0].toUpperCase() + spec.slice(1)].filter(Boolean).join('. '))}</p></div>
    <p class="price">${esc(priceOf(d.n))}</p>
    ${NASIYA && !narrow.matches ? `<p class="nas"><b>Nasiya:</b> ${esc(NASIYA[0].toLowerCase() + NASIYA.slice(1))}</p>` : ''}
    <div class="stack end">
      <div class="row"><button class="btn line step" type="button" data-a="prev" aria-label="Aldıńǵı esik">${IC.l}</button><button class="btn red" type="button" data-a="book">${on ? 'Bronǵa ótiw' : 'Bronlaw'}</button><button class="btn line step" type="button" data-a="next" aria-label="Keyingi esik">${IC.r}</button></div>
      <a class="btn line" href="${SHOP}#/p/${d.n}" target="_blank" rel="noopener">Dúkanda kóriw</a>
    </div>`);
};
const open = (d, focus) => { stop(); active = d; hint(''); hall.ring.visible = false; doorSheet(d); sharpen(d); go({ ...pose(d) }); if (focus) sheet.querySelector('[data-a=book]').focus({ preventScroll: true }); };
const close = (back = true) => { if (sheet.hidden) return; sheet.hidden = true; document.body.classList.remove('open'); active = null; if (back) { const f = { ...me }; trip = { t: 0, dur: calm.matches ? 0.01 : 0.45, curve: null, len: 0, from: f, end: { yaw: me.yaw, pitch: 0, sx: 0, sy: 0 } }; } else { me.sx = me.sy = 0; } wake(); };

/* ---------------- booking ---------------- */
const digits = v => String(v).replace(/\D/g, '').replace(/^998(?=\d{9})/, '').slice(0, 9), fmt = v => { const d = digits(v); return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' '); };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const TG = String(C.telegram || '').trim().replace(/^@/, ''), tgBase = /^\+?\d[\d\s-]{8,}$/.test(TG) ? 'https://t.me/+' + TG.replace(/\D/g, '') : 'https://t.me/' + encodeURIComponent(TG);
let bronId = '';
const orderText = () => [
  `Sálem! Neo Doors 3D zalınan bron № ${bronId}`, '',
  ...S.list.map((l, k) => `${k + 1}. ${nameOf(l.n)} (${seriesOf(doorOf.get(l.n))}) — ${l.q} dana`), '',
  'Atım: ' + S.me.name.trim(), 'Telefon: +998 ' + fmt(S.me.phone),
  ...(S.me.day ? ['Ólshewge qolaylı kún: ' + S.me.day.split('-').reverse().join('.')] : []),
  ...(NASIYA ? ['Tólew: ' + (S.me.pay === 'nasiya' ? 'NASIYA' : 'tolıq tólew')] : []),
  ...(S.me.note.trim() ? ['Pikir: ' + S.me.note.trim()] : [])
].join('\n');
const listHtml = () => S.list.map(l => `<li><img src="${photo('s', l.n)}" alt=""><div><b>${esc(nameOf(l.n))}</b><small>${esc(priceOf(l.n))}</small></div>
  <div class="qty"><button type="button" data-a="less" data-n="${l.n}" aria-label="${l.q > 1 ? 'Kemeytiw' : 'Alıp taslaw'}: ${esc(nameOf(l.n))}">${l.q > 1 ? IC.minus : IC.bin}</button><span>${l.q}</span><button type="button" data-a="more" data-n="${l.n}" aria-label="Kóbeytiw: ${esc(nameOf(l.n))}">${IC.plus}</button></div></li>`).join('');
const formSheet = () => {
  const m = S.me; bronId = bronId || pad(new Date().getDate()) + '-' + Math.floor(Math.random() * 36 ** 4).toString(36).toUpperCase().padStart(4, '0');
  if (m.day && m.day < today()) m.day = '';
  show(`<button class="x" type="button" data-a="close" aria-label="Jabıw">${IC.x}</button>
    <h2>Bron</h2><ul class="list">${listHtml()}</ul>
    <button class="btn line" type="button" data-a="back">Jáne esik qosıw</button>
    <form id="bron" novalidate>
      <label class="f"><span>Atıńız</span><input id="bName" name="name" autocomplete="name" value="${esc(m.name)}"><em class="err">Atıńızdı jazıń</em></label>
      <label class="f"><span>Telefon nomeri</span><span class="tel">+998<input id="bPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="90 123 45 67" value="${esc(fmt(m.phone))}"></span><em class="err">Nomerdi tolıq jazıń: 9 san</em></label>
      <label class="f"><span>Ólshewshi qaysı kúni kelsin? (qálesez)</span><input id="bDay" name="day" type="date" min="${today()}" value="${esc(m.day)}"></label>
      ${NASIYA ? `<fieldset><legend>Tólew</legend><div class="pay"><label><input id="bNaq" type="radio" name="pay" value="naq" ${m.pay !== 'nasiya' ? 'checked' : ''}>Tolıq</label><label><input id="bNas" type="radio" name="pay" value="nasiya" ${m.pay === 'nasiya' ? 'checked' : ''}>Nasiya</label></div><p class="note" style="margin-top:6px">Nasiya: ${esc(NASIYA[0].toLowerCase() + NASIYA.slice(1))}.</p></fieldset>` : ''}
      <label class="f"><span>Pikir (qálesez)</span><textarea id="bNote" name="note" rows="2">${esc(m.note)}</textarea></label>
      <a class="btn tg" id="send" href="${tgBase}" target="_blank" rel="noopener">Telegram arqalı jiberiw</a>
      <p class="note">Telegram tayın tekst penen ashıladı, «Jiberiw» túymesin basasız. Keyin menedjer qońırau etip, baxası hám ólshewdi kelisedi.</p>
    </form>`, true);
};
const sentSheet = () => show(`<button class="x" type="button" data-a="close" aria-label="Jabıw">${IC.x}</button>
  <h2>Telegramda «Jiberiw» túymesin basıń</h2>
  <p>Bron № ${esc(bronId)} teksti tayın. Siz jibergennen keyin ǵana menedjerge jetedi.</p>
  <p class="sub">Telegram ashılmadı ma? Tekstti kóshirip jiberiń yamasa qońırau etiń: <a href="tel:${esc(PHONE[1])}">${esc(PHONE[0])}</a></p>
  <div class="stack end"><a class="btn tg" href="${esc(tgBase + '?text=' + encodeURIComponent(orderText()))}" target="_blank" rel="noopener">Telegramdı qayta ashıw</a><button class="btn line" type="button" data-a="copy">Tekstti kóshiriw</button><button class="btn line" type="button" data-a="done">Jiberdim, zalǵa qaytıw</button></div>`, true);

const relayout = () => { if (active && !narrow.matches) go(pose(active)); };
sheet.addEventListener('click', async e => {
  const send = e.target.closest('#send');
  if (send) {
    const bad = [S.me.name.trim().length < 2 && $('#bName'), digits(S.me.phone).length !== 9 && $('#bPhone')].filter(Boolean);
    $$('#bron .f').forEach(f => f.classList.toggle('bad', bad.some(b => f.contains(b))));
    if (bad.length) { e.preventDefault(); bad[0].focus(); return; }
    send.href = tgBase + '?text=' + encodeURIComponent(orderText()); setTimeout(sentSheet, 400); return;
  }
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, n = +b.dataset.n;
  if (a === 'close') { close(); cv.focus({ preventScroll: true }); }
  else if (a === 'prev' || a === 'next') { const k = P.doors.indexOf(active), L = P.doors.length; open(P.doors[(k + (a === 'next' ? 1 : L - 1)) % L]); sheet.querySelector(`[data-a=${a}]`).focus({ preventScroll: true }); }
  else if (a === 'book') { if (!S.list.some(l => l.n === active.n)) S.list.push({ n: active.n, q: 1 }); count(); formSheet(); relayout(); }
  else if (a === 'back') { if (active) { doorSheet(active); relayout(); } else close(); hint('Basqa esikti basıń'); }
  else if (a === 'more' || a === 'less') { const l = S.list.find(q => q.n === n); l.q = Math.min(99, l.q + (a === 'more' ? 1 : -1)); if (l.q < 1) S.list = S.list.filter(q => q !== l); count(); if (S.list.length) sheet.querySelector('.list').innerHTML = listHtml(); else close(); }
  else if (a === 'copy') { const t = orderText(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (err) { const x = document.createElement('textarea'); x.value = t; sheet.append(x); x.select(); try { ok = document.execCommand('copy'); } catch (er) { /* no copy */ } x.remove(); } b.textContent = ok ? 'Kóshirildi' : 'Kóshirilmedi, telefon arqalı aytıń'; }
  else if (a === 'done') { S.list = []; bronId = ''; count(); close(); }
});
sheet.addEventListener('submit', e => { e.preventDefault(); $('#send').click(); });
sheet.addEventListener('input', e => { const f = e.target; if (f.name === 'phone') { f.value = fmt(f.value); S.me.phone = digits(f.value); } else if (f.name in S.me) S.me[f.name] = f.value; const l = f.closest('.f'); if (l) l.classList.remove('bad'); save(); });
$('#listBtn').addEventListener('click', () => { formSheet(); relayout(); });

/* ---------------- sections in the top bar ---------------- */
$('#secs').innerHTML = SECTIONS.map(s => `<button type="button" data-id="${s.id}"><i style="background:${s.wall}"></i>${esc(s.title)}</button>`).join('');
$('#secs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; hint(''); const all = P.bays.filter(q => q.sec.id === b.dataset.id), here = all.findIndex(q => q.side && me.z <= q.z0 && me.z >= q.z1);
  close(false); toBay(all[curSec === b.dataset.id ? (here + 1) % all.length : 0]);
});

/* ---------------- start ---------------- */
document.body.classList.add('intro');
$('#brand').href = SHOP;
addEventListener('resize', resize);
cv.addEventListener('webglcontextrestored', wake);
(async () => {
  resize();
  await Promise.race([Promise.all(['800 40px Manrope', '700 40px Manrope', '600 40px Manrope'].map(f => document.fonts.load(f, 'Aaǵıńá Парма'))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  hall = buildHall(P, ITEMS, { lines: NASIYA ? ['Nasiyaǵa alıń', ...NASIYA.split(', ')] : [P.doors.length + ' model', C.address || '', C.hours || ''] });
  requestAnimationFrame(frame); count();
  let ok = 0; const all = P.doors.length, bar = () => { $('#pbar').style.width = ok / all * 100 + '%'; $('#load').textContent = `Júklenbekte: ${ok} / ${all} esik`; };
  bar();
  await Promise.all(P.doors.map(d => new Promise(r => loader.load(photo('s', d.n), t => { d.small = prep(t); const m = d.mesh.material; if (!m.map) { m.map = t; m.color.set('#fff'); m.needsUpdate = true; } ok++; bar(); wake(); r(); }, undefined, () => { ok++; bar(); r(); }))));
  $('#load').textContent = 'Zalǵa kiriw'; $('#pbar').style.width = '0'; $('#enter').disabled = false; near();
})();
$('#enter').addEventListener('click', () => {
  started = true; document.body.classList.remove('intro'); $('#intro').hidden = true; cv.focus({ preventScroll: true });
  go({ x: 0, z: 0.9, yaw: 0 }, () => hint(touch.matches ? 'Esikti basıń, ózi jaqınlap baradı' : 'Esikti yamasa edendi basıń. Júriw: W A S D, qaraw: tıshqandı tartıń'));
});
window.NeoZal = { S, P, me, open: n => open(doorOf.get(n)), get busy() { return !!trip; }, get calls() { return gl.info.render.calls; } }; // konsolden hám testten qaraw ushın
