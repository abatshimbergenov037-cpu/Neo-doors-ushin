/* Kafe 3D zalı — júriw, stol bronı, menyu, dostavka hám iyesiniń otcheti. Sazlawlar: config.js, zal: hall.js */
import * as T from '../zal/vendor/three.module.min.js';
import { makeWays, buildHall } from './hall.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const K = window.KAFE, P = window.KAFE_PLAN, W = makeWays(P), DISH = new Map(K.menu.map(d => [d.id, d])), TABLE = new Map(P.tables.map(t => [t.id, t]));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), pad = n => String(n).padStart(2, '0');
const sum = v => String(v).replace(/\B(?=(\d{3})+$)/g, ' ') + ' swm';
const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)'), narrow = matchMedia('(max-width: 640px)');
const icon = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, IC = { x: icon('M6 6l12 12M18 6L6 18'), l: icon('M15 5l-7 7 7 7'), r: icon('M9 5l7 7-7 7'), minus: icon('M6 12h12'), plus: icon('M6 12h12M12 6v12'), bin: icon('M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12'), clock: icon('M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18'), bag: icon('M6 8h12l1 12H5L6 8zM9 8a3 3 0 016 0') };
const X = `<button class="x" type="button" data-a="close" aria-label="Jabıw">${IC.x}</button>`;

/* ---------------- dates ---------------- */
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, dayAt = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const WEEK = ['Yek', 'Dúy', 'Siy', 'Sár', 'Piy', 'Jum', 'Shen'], mins = t => +t.slice(0, 2) * 60 + +t.slice(3), hhmm = m => pad(m / 60 | 0) + ':' + pad(m % 60);
const slots = date => { const out = [], now = new Date(), from = date === iso(now) ? now.getHours() * 60 + now.getMinutes() + 20 : 0; for (let m = K.hours[0] * 60; m <= K.hours[1] * 60 - 90; m += 30) if (m >= from) out.push(hhmm(m)); return out; };
const dayName = d => d === iso(dayAt(0)) ? 'Búgin' : d === iso(dayAt(1)) ? 'Erteń' : d.slice(8) + '.' + d.slice(5, 7);
const sunset = d => { const q = new Date(d + 'T12:00'), n = (q - new Date(q.getFullYear(), 0, 0)) / 864e5; return (18.9 - 1.95 * Math.cos(2 * Math.PI * (n + 10) / 365)) * 60; };

/* ---------------- what the visitor has chosen (kept in this browser) ---------------- */
const KEY = 'kafe-zal', S = { date: '', time: '', people: 2, cart: {}, orders: [], me: { name: '', phone: '', address: '', note: '', way: 'dostavka', pay: 'naq', food: true } };
try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; for (const k of ['date', 'time', 'people', 'cart', 'orders']) if (o[k]) S[k] = o[k]; Object.assign(S.me, o.me); for (const id in S.cart) if (!DISH.has(id)) delete S.cart[id]; } catch (e) { /* private mode */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
const fixTime = () => { // a time that has passed moves to the next evening
  if (!S.date || S.date < iso(dayAt(0)) || !slots(S.date).length) S.date = iso(dayAt(slots(iso(dayAt(0))).length ? 0 : 1));
  const l = slots(S.date); if (!l.includes(S.time)) S.time = l.includes('19:00') ? '19:00' : l[0];
};
fixTime();
/* Bánt stollar: usı brauzerdegi bronlar hám úlgi ushın oylap tabılǵan bántlik. Haqıyqıy kafede bul jerge kesteden keledi. */
const mine = (id, date, m) => S.orders.some(o => o.kind === 'bron' && !o.off && o.table === id && o.date === date && Math.abs(mins(o.time) - m) < K.stay * 60);
const sample = (id, date, m) => { const slot = Math.floor(m / 120); let h = 2166136261; for (const c of `${id}|${date}|${slot}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; return (h >>> 0) % 100 < (slot >= 9 && slot <= 10 ? 46 : 24); };
const busy = (id, date = S.date, time = S.time) => mine(id, date, mins(time)) || (!K.telegram && sample(id, date, mins(time)));
const state = t => mine(t.id, S.date, mins(S.time)) ? 'mine' : busy(t.id) ? 'busy' : t.seats < S.people ? 'small' : 'free';
const cart = () => Object.entries(S.cart).map(([id, q]) => ({ ...DISH.get(id), q })), cartSum = () => cart().reduce((a, d) => a + d.price * d.q, 0), cartN = () => Object.values(S.cart).reduce((a, b) => a + b, 0);

/* ---------------- 3D ---------------- */
const cv = $('#view'); let gl;
const fail = t => document.body.insertAdjacentHTML('beforeend', `<div class="fail"><p>${t}</p></div>`);
try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { fail('Bul brauzer 3D kórsete almaydı. Basqa brauzerde ashıp kóriń.'); throw e; }
gl.toneMapping = T.AgXToneMapping; gl.setClearColor('#1c2a44');
const EYE = 1.6, cam = new T.PerspectiveCamera(60, 1, 0.06, 60); cam.rotation.order = 'YXZ';
const me = { x: -0.5, z: 5.0, y: EYE, yaw: 0.06, pitch: -0.05, sx: 0, sy: 0 }; // sx, sy: how far the picture is shifted to clear the sheet, px
let VW = 1, VH = 1, dirty = 3, hall = null, trip = null, active = null, seated = false, zone = null, started = false, eve = 0, eveTo = 0;
const wake = () => { dirty = Math.max(dirty, 2); };
const resize = () => {
  VW = innerWidth; VH = innerHeight; gl.setPixelRatio(Math.min(devicePixelRatio || 1, touch.matches ? 1.75 : 2)); gl.setSize(VW, VH, false);
  cam.aspect = VW / VH; cam.fov = VW / VH < 0.8 ? 74 : VW / VH < 1.3 ? 66 : 58; cam.updateProjectionMatrix();
  if (!started) me.sy = narrow.matches ? $('#intro').offsetHeight * 0.42 : 0; if (active && !trip) Object.assign(me, seated ? seat(active) : pose(active)); wake();
};
const place = () => { cam.position.set(me.x, me.y, me.z); cam.rotation.set(me.pitch, me.yaw, 0); if (Math.abs(me.sx) + Math.abs(me.sy) > 0.5) cam.setViewOffset(VW, VH, me.sx, me.sy, VW, VH); else if (cam.view && cam.view.enabled) cam.clearViewOffset(); };
const shift = () => { const sh = $('#sheet'); return sh.hidden ? { sx: 0, sy: 0 } : narrow.matches ? { sx: 0, sy: Math.min(sh.offsetHeight, VH * 0.6) / 2 - 24 } : { sx: (sh.offsetWidth + 16) / 2, sy: 0 }; };
const aim = (x, y, z, tx, ty, tz) => ({ yaw: Math.atan2(x - tx, z - tz), pitch: Math.atan2(ty - y, Math.hypot(tx - x, tz - z)) });
const pose = t => { // stand beside the table and look at it
  const d = { aynek: 2.15, orta: 2.5, divan: 2.45, sori: 3.35 }[t.zone] * (VW / VH < 0.8 ? 1.12 : 1), l = Math.hypot(...t.look), x = t.x + t.look[0] / l * d, z = t.z + t.look[1] / l * d, y = 1.62;
  return { x, z, y, ...aim(x, y, z, t.x, t.zone === 'sori' ? 0.85 : 0.86, t.z), ...shift() };
};
const seat = t => { // sit down: what is seen from this very place
  const q = { aynek: [0.05, 0.62, -1.9, 1.05, -3.4], orta: t.x > 0 ? [0.5, 0.5, -4.4, 1.0, -3.4] : [-0.5, 0.5, 4.6, 1.05, -2.6], divan: [-0.35, 0.72, -5, 0.95, -3.2], sori: [0.2, -0.95, 2.2, 0.9, 5] }[t.zone], y = t.zone === 'sori' ? 1.3 : 1.2, x = t.x + q[0], z = t.z + q[1];
  return { x, z, y, ...aim(x, y, z, t.x + q[2], q[3], t.z + q[4]), ...shift() };
};

/* ---------------- walking ---------------- */
const TAU = Math.PI * 2, turn = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const go = (to, done) => {
  const end = { sx: 0, sy: 0, pitch: -0.04, y: EYE, ...to }, near = Math.hypot(to.x - me.x, to.z - me.z) < 1.2, pts = near ? [[me.x, me.z], [to.x, to.z]] : W.route([me.x, me.z], [to.x, to.z]);
  if (calm.matches) { Object.assign(me, end, { yaw: to.yaw ?? me.yaw }); trip = null; wake(); arrive(); if (done) done(); return; }
  const v = pts.map(p => new T.Vector3(p[0], 0, p[1])), len = v.reduce((a, p, i) => i ? a + p.distanceTo(v[i - 1]) : 0, 0);
  const curve = len > 0.05 ? (v.length > 2 ? new T.CatmullRomCurve3(v, false, 'centripetal') : new T.LineCurve3(v[0], v[v.length - 1])) : null;
  trip = { t: 0, dur: Math.min(4.8, 0.8 + len / 4.2), curve, len, from: { ...me }, end, done }; wake();
};
const step = dt => {
  const q = trip; q.t = Math.min(1, q.t + dt / q.dur); const u = ease(q.t), goal = q.end.yaw;
  if (q.curve) { const p = q.curve.getPointAt(u); me.x = p.x; me.z = p.z; }
  let yaw = q.from.yaw;
  if (q.len > 3 && u < 0.999) { const g = q.curve.getTangentAt(Math.min(0.999, u + 0.06)), along = Math.atan2(-g.x, -g.z); yaw += turn(yaw, along) * ss(0, 0.22, u); if (goal != null) yaw += turn(yaw, goal) * ss(0.45, 0.98, u); } else if (goal != null) yaw += turn(yaw, goal) * u;
  me.yaw = yaw; for (const k of ['sx', 'sy', 'pitch', 'y']) me[k] = q.from[k] + (q.end[k] - q.from[k]) * u;
  if (q.t >= 1) { trip = null; if (goal != null) me.yaw = goal; hall.ring.visible = false; arrive(); if (q.done) q.done(); }
};
const walk = (f, s, dt) => { // forward, sideways: -1..1
  const v = 2.4 * dt, dx = (-Math.sin(me.yaw) * f + Math.cos(me.yaw) * s) * v, dz = (-Math.cos(me.yaw) * f - Math.sin(me.yaw) * s) * v;
  if (!W.free(me.x, me.z)) [me.x, me.z] = W.nearest(me.x, me.z);
  if (W.free(me.x + dx, me.z)) me.x += dx; if (W.free(me.x, me.z + dz)) me.z += dz;
};
const stop = () => { if (trip) { trip = null; if (hall) hall.ring.visible = false; } };
const arrive = () => { // which part of the hall the visitor is in
  let z = active ? active.zone : null;
  if (!z) { const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), n = P.tables.map(t => { const dx = t.x - me.x, dz = t.z - me.z, r = Math.hypot(dx, dz); return { t, r, s: r * (2 - (dx * fx + dz * fz) / r) }; }).sort((a, b) => a.s - b.s)[0]; z = n.r < 3 ? n.t.zone : null; }
  if (z !== zone) { zone = z; $$('#zones button').forEach(b => { const on = b.dataset.id === z; b.setAttribute('aria-current', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); }); }
};

/* ---------------- the loop: draws only when something has changed ---------------- */
const keys = new Set(), joy = { x: 0, y: 0 }; let last = 0, seen = 0;
const frame = now => {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (!hall) return;
  if (started) {
    const has = (...k) => k.some(q => keys.has(q)) ? 1 : 0, f = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') - joy.y, s = has('KeyD') - has('KeyA'), r = has('ArrowLeft', 'KeyQ') - has('ArrowRight', 'KeyE') - joy.x;
    if (f || s || r) { if (!$('#sheet').hidden) close(false); stop(); hint(''); walk(Math.max(-1, Math.min(1, f)), s, dt); me.yaw += r * 1.5 * dt; me.sx *= 0.85; me.sy *= 0.85; me.pitch += (-0.04 - me.pitch) * 0.06; me.y += (EYE - me.y) * 0.12; dirty = 2; if (now - seen > 350) { seen = now; arrive(); } }
    else if (trip) { step(dt); dirty = 2; }
  }
  if (Math.abs(eveTo - eve) > 0.002) { eve = calm.matches ? eveTo : eve + (eveTo - eve) * Math.min(1, dt * 3.2); if (Math.abs(eveTo - eve) <= 0.002) eve = eveTo; hall.setEvening(eve); dirty = 2; }
  if (dirty > 0) { dirty--; place(); gl.render(hall.scene, cam); drawMap(); }
};

/* ---------------- looking around, tapping a table, the counter or the floor ---------------- */
const ray = new T.Raycaster(), hitP = new T.Vector3(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), pick = (cx, cy) => {
  ray.setFromCamera(new T.Vector2(cx / VW * 2 - 1, 1 - cy / VH * 2), cam); const R = ray.ray, best = { d: 1e9 };
  for (const [id, s] of hall.marks) { const h = ray.intersectObject(s)[0]; if (h && h.distance < best.d) { best.d = h.distance; best.t = TABLE.get(id); } } if (best.t) return { table: best.t };
  const near = (box, v) => { if (box.containsPoint(R.origin)) return; const p = R.intersectBox(box, hitP); if (p) { const d = p.distanceTo(R.origin); if (d < best.d) { best.d = d; best.v = v; } } };
  for (const b of hall.boxes) near(b.box, { table: b.t }); near(hall.bar, { menu: true });
  const g = R.intersectPlane(ground, hitP); if (g && g.distanceTo(R.origin) < best.d) return { floor: g.clone() }; return best.v || null;
};
let drag = null;
cv.addEventListener('pointerdown', e => { if (!started || (drag && drag.id !== e.pointerId)) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), far: false }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* gone */ } });
cv.addEventListener('pointermove', e => {
  if (!started || !hall) return;
  if (!drag) { if (e.pointerType === 'mouse' && !trip) { const h = pick(e.clientX, e.clientY); cv.style.cursor = h && !h.floor ? 'pointer' : 'grab'; const on = !!(h && h.floor && W.free(h.floor.x, h.floor.z)); if (on) hall.ring.position.set(h.floor.x, 0.012, h.floor.z); if (on || hall.ring.visible) { hall.ring.visible = on; wake(); } } return; }
  if (drag.id !== e.pointerId) return;
  if (!drag.far && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 7) { drag.far = true; stop(); cv.style.cursor = 'grabbing'; }
  if (drag.far) { const k = 2 * Math.tan(cam.fov * Math.PI / 360) / VH * (e.pointerType === 'mouse' ? 1 : 1.5); me.yaw += (e.clientX - drag.x) * k; me.pitch = Math.max(-0.9, Math.min(0.55, me.pitch + (e.clientY - drag.y) * k * 0.8)); wake(); }
  drag.x = e.clientX; drag.y = e.clientY;
});
const drop = e => {
  if (!drag || drag.id !== e.pointerId) return; const q = drag; drag = null; cv.style.cursor = 'grab'; if (q.far) { arrive(); return; }
  if (e.type !== 'pointerup' || performance.now() - q.t > 600) return; const h = pick(e.clientX, e.clientY); if (!h) return;
  if (h.table) return openTable(h.table); if (h.menu) return openMenu(true);
  close(false); hint(''); if (W.free(h.floor.x, h.floor.z)) { hall.ring.position.set(h.floor.x, 0.012, h.floor.z); hall.ring.visible = true; go({ x: h.floor.x, z: h.floor.z }); }
};
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
cv.addEventListener('wheel', e => { if (!started) return; e.preventDefault(); stop(); if (active) close(false); walk(-Math.sign(e.deltaY) * Math.min(1, Math.abs(e.deltaY) / 60), 0, 0.09); me.y = EYE; const h = shift(); me.sx = h.sx; me.sy = h.sy; wake(); arrive(); }, { passive: false });
const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
addEventListener('keydown', e => {
  if (!started) return; if (e.key === 'Escape') { if (!$('#sheet').hidden) { close(); cv.focus(); } return; }
  if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^(Key[WASDQE]|Arrow(Up|Down|Left|Right))$/.test(e.code)) { if ($('#sheet').contains(e.target)) return; keys.add(e.code); e.preventDefault(); }
  if (e.key === 'Enter' && e.target === cv) { e.preventDefault(); const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), t = [...P.tables].sort((a, b) => { const s = q => { const dx = q.x - me.x, dz = q.z - me.z, r = Math.hypot(dx, dz); return r * (2 - (dx * fx + dz * fz) / r); }; return s(a) - s(b); })[0]; openTable(t, true); }
});
addEventListener('keyup', e => { keys.delete(e.code); if (hall && started && !keys.size) arrive(); }); addEventListener('blur', () => { keys.clear(); joy.x = joy.y = 0; });
{ // joystick: up — walk, sideways — turn
  const el = $('#joy'), knob = el.firstElementChild; let id = null;
  const mv = e => { const r = el.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const k = Math.hypot(x, y); if (k > 1) { x /= k; y /= k; } knob.style.transform = `translate(${x * 34}px,${y * 34}px)`; const z = v => Math.abs(v) < 0.18 ? 0 : v; joy.x = z(x) * Math.abs(x); joy.y = z(y); };
  el.addEventListener('pointerdown', e => { id = e.pointerId; try { el.setPointerCapture(id); } catch (err) { /* gone */ } mv(e); }); el.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, e => { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; knob.style.transform = ''; arrive(); });
}

/* ---------------- plan of the hall ---------------- */
const mc = $('#map'), mx = mc.getContext('2d'); let ms = null; const SC = { free: '#3fa673', mine: '#f3c64b', busy: '#c4493b', small: '#8f99ad' };
const drawMap = () => {
  const w = mc.clientWidth, h = mc.clientHeight, r = Math.min(3, devicePixelRatio || 1); if (!w) return; if (mc.width !== Math.round(w * r)) { mc.width = Math.round(w * r); mc.height = Math.round(h * r); }
  const [a, b, c, d] = P.bounds, k = Math.min((w - 16) / (c - a), (h - 16) / (d - b)), x = v => w / 2 + v * k, z = v => h / 2 + (v - (b + d) / 2) * k; ms = { ix: v => (v - w / 2) / k, iz: v => (v - h / 2) / k + (b + d) / 2 };
  mx.setTransform(r, 0, 0, r, 0, 0); mx.clearRect(0, 0, w, h); mx.fillStyle = '#e8dcc9'; mx.fillRect(x(a), z(b), (c - a) * k, (d - b) * k);
  mx.fillStyle = '#7c93b8'; for (const q of P.windows) mx.fillRect(x(a) - 1.5, z(q[0]), 3, (q[1] - q[0]) * k); mx.fillStyle = '#2f4566'; const q = P.counter; mx.fillRect(x(q[0]), z(q[1]), (q[2] - q[0]) * k, (q[3] - q[1]) * k);
  mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.font = `600 ${w > 150 ? 11 : 9}px 'Fira Sans', sans-serif`;
  for (const t of P.tables) { const s = state(t), R = (w > 150 ? 8.5 : 6.4) + (active === t ? 2 : 0); mx.fillStyle = SC[s]; mx.beginPath(); if (s === 'busy') mx.roundRect(x(t.x) - R * 0.92, z(t.z) - R * 0.92, R * 1.84, R * 1.84, 3); else mx.arc(x(t.x), z(t.z), R, 0, 7); mx.fill(); if (active === t) { mx.strokeStyle = '#17223a'; mx.lineWidth = 2; mx.stroke(); } mx.fillStyle = s === 'mine' ? '#17223a' : '#fff'; mx.fillText(t.id, x(t.x), z(t.z) + 0.5); }
  const Xp = x(me.x), Z = z(me.z), t = -me.yaw - Math.PI / 2; mx.fillStyle = 'rgba(23,34,58,.3)'; mx.beginPath(); mx.moveTo(Xp, Z); mx.arc(Xp, Z, 24, t - 0.45, t + 0.45); mx.fill(); mx.fillStyle = '#fff'; mx.beginPath(); mx.arc(Xp, Z, 6, 0, 7); mx.fill(); mx.fillStyle = '#17223a'; mx.beginPath(); mx.arc(Xp, Z, 4, 0, 7); mx.fill();
};
mc.addEventListener('click', e => { if (!ms) return; const r = mc.getBoundingClientRect(), x = ms.ix(e.clientX - r.left), z = ms.iz(e.clientY - r.top), t = P.tables.find(q => Math.hypot(q.x - x, q.z - z) < 0.95); if (t) return openTable(t); close(false); hint(''); if (z < P.counter[3] && x > P.counter[0]) return openMenu(true); const p = W.nearest(x, z); go({ x: p[0], z: p[1] }); });

/* ---------------- sheets ---------------- */
const sheet = $('#sheet'), hint = t => { $('#hint').textContent = t; }; let view = '';
const show = (name, html, cls = '') => { const keep = view === name ? sheet.scrollTop : 0; view = name; sheet.className = cls; sheet.innerHTML = X + html; sheet.hidden = false; sheet.scrollTop = keep; document.body.classList.add('open'); };
const close = (back = true) => { if (sheet.hidden) return; const sat = seated; sheet.hidden = true; view = ''; document.body.classList.remove('open'); active = null; seated = false; hall.marks.forEach(m => { m.visible = true; }); if (back) { const t = sat ? W.nearest(me.x, me.z) : [me.x, me.z]; go({ x: t[0], z: t[1], yaw: me.yaw }); } else { me.sx = me.sy = 0; if (sat) me.y = EYE; } wake(); };
const settle = () => { if (active) go(seated ? seat(active) : pose(active)); else { const h = shift(); trip = { t: 0, dur: calm.matches ? 0.01 : 0.45, curve: null, len: 0, from: { ...me }, end: { yaw: me.yaw, pitch: me.pitch, y: me.y, ...h } }; wake(); } };
const refresh = () => {
  const n = cartN(), l = cartSum(); $('#cartBtn').hidden = !n; $('#cartBtn').innerHTML = `${IC.bag}<span class="w">${sum(l)}</span><span>${n}</span>`; $('#cartBtn').setAttribute('aria-label', `Sebet: ${n} dana, ${sum(l)}`);
  $('#when').innerHTML = `${IC.clock}<span>${dayName(S.date)} ${S.time}, ${S.people} adam</span>`;
  $$('#zones [data-id]').forEach(b => { const z = P.tables.filter(t => t.zone === b.dataset.id); const s = b.querySelector('small'); if (s) { const k = z.filter(t => state(t) === 'free').length; s.textContent = k ? `${k} bos` : 'bos joq'; } });
  const s = sunset(S.date), m = mins(S.time); eveTo = ss(s - 45, s + 30, m); if (hall) hall.mark(state); save(); wake();
};

const freeFor = () => P.tables.filter(t => state(t) === 'free').sort((a, b) => a.seats - b.seats);
const nextFree = t => slots(S.date).find(q => mins(q) > mins(S.time) && !busy(t.id, S.date, q));
const tableSheet = t => {
  hall.marks.forEach((m, id) => { m.visible = !(seated && id === t.id); });
  const s = state(t), nx = s === 'busy' ? nextFree(t) : '', other = s !== 'free' && s !== 'mine' && freeFor()[0], at = `${dayName(S.date)} ${S.time}`;
  show('table', `<div><h2>Stol ${t.id}</h2><p class="sub">${esc(K.zones[t.zone])}, ${t.seats} adamlıq</p></div>
    <p class="state ${s === 'busy' ? 'no' : ''}"><i ${s === 'small' ? 'style="background:#8f99ad"' : ''}></i><span>${s === 'free' ? `${at}: bos` : s === 'mine' ? `${at}: sizdiń bronıńız` : s === 'small' ? `${S.people} adam ushın kishilik etedi` : `${at}: bánt${nx ? `, bos waqtı ${nx}` : ''}`}</span></p>
    <div class="stack"><div class="row"><button class="btn line step" type="button" data-a="prev" aria-label="Aldıńǵı stol">${IC.l}</button>
      ${s === 'free' ? '<button class="btn red" type="button" data-a="book">Bronlaw</button>' : s === 'mine' ? '<button class="btn red" type="button" data-a="report">Bronlarım</button>' : nx ? `<button class="btn red" type="button" data-a="at" data-v="${nx}">${nx} ushın bronlaw</button>` : other ? `<button class="btn red" type="button" data-a="go" data-v="${other.id}">Bos stol: ${other.id}</button>` : '<button class="btn red" type="button" data-a="when">Waqıttı ózgertiw</button>'}
      <button class="btn line step" type="button" data-a="next" aria-label="Keyingi stol">${IC.r}</button></div>
      <button class="btn line" type="button" data-a="sit">${seated ? 'Turıp kóriw' : 'Otırıp kóriw'}</button></div>`);
};
const openTable = (t, focus) => { stop(); active = t; seated = false; hint(''); hall.ring.visible = false; tableSheet(t); go(pose(t)); if (focus) sheet.querySelector('.btn.red').focus({ preventScroll: true }); };

const whenSheet = () => {
  const days = [0, 1, 2, 3, 4, 5, 6].map(dayAt), l = slots(S.date), n = freeFor().length;
  show('when', `<h2>Qashan kelesiz?</h2>
    <div class="chips days" role="group" aria-label="Kún">${days.map(d => `<button type="button" data-a="day" data-v="${iso(d)}" aria-pressed="${iso(d) === S.date}" ${slots(iso(d)).length ? '' : 'disabled'}><small>${WEEK[d.getDay()]}</small>${d.getDate()}</button>`).join('')}</div>
    <div class="chips" role="group" aria-label="Waqıt">${l.map(t => `<button type="button" data-a="time" data-v="${t}" aria-pressed="${t === S.time}">${t}</button>`).join('')}</div>
    <div class="between"><b>Neshe adam?</b><div class="qty"><button type="button" data-a="fewer" aria-label="Azaytıw">${IC.minus}</button><span>${S.people}</span><button type="button" data-a="extra" aria-label="Kóbeytiw">${IC.plus}</button></div></div>
    <button class="btn red" type="button" data-a="free">${n ? `${n} bos stoldı kóriw` : 'Bos stol joq'}</button>`, 'form');
};

const pic = id => `dish/${id}.webp`, qty = d => S.cart[d.id] ? `<div class="qty"><button type="button" data-a="less" data-v="${d.id}" aria-label="Azaytıw: ${esc(d.name)}">${S.cart[d.id] > 1 ? IC.minus : IC.bin}</button><span>${S.cart[d.id]}</span><button type="button" data-a="more" data-v="${d.id}" aria-label="Kóbeytiw: ${esc(d.name)}">${IC.plus}</button></div>` : `<button class="add" type="button" data-a="more" data-v="${d.id}" aria-label="Sebetke qosıw: ${esc(d.name)}">${IC.plus}</button>`;
const footHtml = () => cartN() ? `<button class="btn red" type="button" data-a="cart">Sebet: ${sum(cartSum())}</button>` : `<p class="note">Dostavka ${sum(K.delivery.fee)}, ${sum(K.delivery.freeFrom)}nan baslap biypul. ${esc(K.delivery.time)}.</p>`;
const menuSheet = () => show('menu', `<h2>Menyu</h2><div class="cats">${Object.entries(K.cats).map(([k, v]) => `<button type="button" data-a="cat" data-v="${k}">${esc(v)}</button>`).join('')}</div>
  <div class="scroll">${Object.entries(K.cats).map(([k, v]) => `<section id="c-${k}" style="padding-bottom:22px"><h3>${esc(v)}</h3><ul class="dishes">${K.menu.filter(d => d.cat === k).map(d => `<li><img src="${pic(d.id)}" alt="" width="112" height="112" loading="lazy"><div><b>${esc(d.name)}</b><p>${esc(d.about)}</p><div class="between"><span>${sum(d.price)}</span><span data-q="${d.id}">${qty(d)}</span></div></div></li>`).join('')}</ul></section>`).join('')}</div>
  <div class="foot">${footHtml()}</div>`, 'tall');
const openMenu = walkThere => { stop(); active = null; seated = false; hall.marks.forEach(m => { m.visible = true; }); hint(''); menuSheet(); if (walkThere) go({ x: 1.5, z: -3.05, ...aim(1.5, EYE, -3.05, 1.85, 2.05, P.bounds[1]), ...shift() }); else settle(); };

/* ---------------- orders ---------------- */
const digits = v => String(v).replace(/\D/g, '').replace(/^998(?=\d{9})/, '').slice(0, 9), fmt = v => { const d = digits(v); return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' '); };
const TG = String(K.telegram || '').trim().replace(/^@/, ''), tgBase = !TG ? '' : /^\+?\d[\d\s-]{8,}$/.test(TG) ? 'https://t.me/+' + TG.replace(/\D/g, '') : 'https://t.me/' + encodeURIComponent(TG);
const nameTel = () => `<label class="f"><span>Atıńız</span><input id="fName" name="name" autocomplete="name" value="${esc(S.me.name)}"><em class="err">Atıńızdı jazıń</em></label>
  <label class="f"><span>Telefon nomeri</span><span class="tel">+998<input id="fPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="90 123 45 67" value="${esc(fmt(S.me.phone))}"></span><em class="err">Nomerdi tolıq jazıń: 9 san</em></label>`;
const noteBox = ph => `<label class="f"><span>Pikir (qálesez)</span><textarea id="fNote" name="note" rows="2" placeholder="${ph}">${esc(S.me.note)}</textarea></label>`;
const sendBtn = t => tgBase ? `<a class="btn red" id="send" href="${tgBase}" target="_blank" rel="noopener">Telegram arqalı jiberiw</a>` : `<button class="btn red" id="send" type="submit">${t}</button>`;
const bookSheet = () => show('book', `<h2>Stol ${active.id} bronı</h2>
  <dl class="booked"><dt>Waqtı</dt><dd>${dayName(S.date)} ${S.time}</dd><dt>Orın</dt><dd>${esc(K.zones[active.zone])}</dd><dt>Adam</dt><dd>${S.people}</dd></dl>
  <button class="btn line" type="button" data-a="when">Waqıttı yamasa adam sanın ózgertiw</button>
  <form id="form" data-kind="bron" novalidate>${nameTel()}
    ${cartN() ? `<label class="check"><input id="fFood" name="food" type="checkbox" ${S.me.food ? 'checked' : ''}><span>Sebettegi taǵamlar (${sum(cartSum())}) kelgenimshe tayın bolsın</span></label>` : ''}
    ${noteBox('Mısalı: tuwılǵan kún, balalar orınlıǵı')}${sendBtn('Bronlaw')}</form>`, 'form');
const fee = () => S.me.way !== 'dostavka' || cartSum() >= K.delivery.freeFrom ? 0 : K.delivery.fee;
const sumsHtml = () => `<dt>Taǵamlar</dt><dd>${sum(cartSum())}</dd>${S.me.way === 'dostavka' ? `<dt>Dostavka, ${esc(K.delivery.time)}</dt><dd>${fee() ? sum(fee()) : 'biypul'}</dd>` : ''}<dt class="all">Jámi</dt><dd class="all">${sum(cartSum() + fee())}</dd>`;
const cartSheet = () => {
  if (!cartN()) return menuSheet(); const m = S.me, home = m.way === 'dostavka', less = home && cartSum() < K.delivery.min;
  show('cart', `<h2>Buyırtpa</h2><ul class="lines">${cart().map(d => `<li><div><b>${esc(d.name)}</b><div class="note">${sum(d.price * d.q)}</div></div>${qty(d)}</li>`).join('')}</ul>
  <button class="btn line" type="button" data-a="menu">Jáne taǵam qosıw</button>
  <form id="form" data-kind="${home ? 'dostavka' : 'alip'}" novalidate>
    <fieldset><legend>Qalay alasız?</legend><div class="pick"><label><input id="wHome" type="radio" name="way" value="dostavka" ${home ? 'checked' : ''}>Dostavka</label><label><input id="wSelf" type="radio" name="way" value="alip" ${home ? '' : 'checked'}>Ózim alıp ketemen</label></div></fieldset>
    ${home ? `<label class="f"><span>Mánzil</span><input id="fAddr" name="address" autocomplete="street-address" placeholder="Kóshe, úy, kvartira" value="${esc(m.address)}"><em class="err">Mánzildi jazıń</em></label>` : ''}${nameTel()}
    <fieldset><legend>Tólew</legend><div class="pick"><label><input id="pCash" type="radio" name="pay" value="naq" ${m.pay === 'naq' ? 'checked' : ''}>Naq</label><label><input id="pCard" type="radio" name="pay" value="karta" ${m.pay === 'karta' ? 'checked' : ''}>Karta</label></div></fieldset>
    ${noteBox('Mısalı: ashshı bolmasın')}<dl class="sum">${sumsHtml()}</dl>
    ${less ? `<p class="note">Dostavka ushın eń kemi ${sum(K.delivery.min)}. Jáne ${sum(K.delivery.min - cartSum())}lıq taǵam qosıń.</p><button class="btn red" type="submit" id="send" disabled>Buyırtpa beriw</button>` : sendBtn('Buyırtpa beriw')}</form>`, 'form');
};
const text = o => [o.kind === 'bron' ? `Jańa bron № ${o.id}` : `Jańa buyırtpa № ${o.id}: ${o.kind === 'dostavka' ? 'dostavka' : 'ózi alıp ketedi'}`,
  ...(o.kind === 'bron' ? [`Stol ${o.table} (${K.zones[TABLE.get(o.table).zone]}), ${o.people} adam`, `${o.date.split('-').reverse().join('.')}, ${o.time}`] : []), ...o.items.map(i => `${i.name} — ${i.q} dana`), ...(o.fee ? [`Dostavka: ${sum(o.fee)}`] : []), ...(o.total ? [`Jámi: ${sum(o.total)}${o.kind === 'bron' ? '' : ', ' + (o.pay === 'naq' ? 'naq' : 'karta')}`] : []),
  `${o.name}, +998 ${fmt(o.phone)}`, ...(o.address ? ['Mánzil: ' + o.address] : []), ...(o.note ? ['Pikir: ' + o.note] : [])].join('\n');
let sent = null;
const order = kind => {
  const m = S.me, withFood = kind !== 'bron' || (cartN() && m.food), items = withFood ? cart().map(d => ({ id: d.id, name: d.name, q: d.q, price: d.price })) : [], f = kind === 'dostavka' ? fee() : 0, now = new Date();
  return { id: pad(now.getDate()) + '-' + Math.floor(Math.random() * 36 ** 3).toString(36).toUpperCase().padStart(3, '0'), kind, made: iso(now), at: hhmm(now.getHours() * 60 + now.getMinutes()), items, fee: f, total: items.reduce((a, d) => a + d.price * d.q, 0) + f, name: m.name.trim(), phone: digits(m.phone), note: m.note.trim(), ...(kind === 'bron' ? { table: active.id, date: S.date, time: S.time, people: S.people } : { pay: m.pay, ...(kind === 'dostavka' && { address: m.address.trim() }) }) };
};
const sentSheet = () => { const o = sent, table = o.kind === 'bron';
  show('sent', tgBase ? `<h2>Telegramda «Jiberiw» túymesin basıń</h2><p>№ ${esc(o.id)} teksti tayın. Siz jibergennen keyin ǵana kafege jetedi.</p><a class="btn line" href="${esc(tgBase + '?text=' + encodeURIComponent(text(o)))}" target="_blank" rel="noopener">Telegramdı qayta ashıw</a><button class="btn red" type="button" data-a="close">Zalǵa qaytıw</button>`
    : `<h2>${table ? `Stol ${o.table} bronlandı` : 'Buyırtpa alındı'}</h2><p>Bul úlgi, hesh qayda jiberilmedi. Haqıyqıy kafede Telegram gruppasına usınday xabar keledi:</p><p class="msg">${esc(text(o))}</p>
      <div class="stack"><button class="btn red" type="button" data-a="report">Iyesiniń otchetin kóriw</button><button class="btn line" type="button" data-a="close">Zalǵa qaytıw</button></div>`, 'form'); };
const reportSheet = () => {
  const L = [...S.orders].reverse(), ok = L.filter(o => !o.off), food = ok.reduce((a, o) => a + o.total, 0), top = Object.entries(ok.flatMap(o => o.items).reduce((a, i) => (a[i.name] = (a[i.name] || 0) + i.q, a), {})).sort((a, b) => b[1] - a[1])[0];
  show('report', `<div><h2>Iyesiniń otcheti</h2><p class="sub">Usı brauzerde berilgen úlgi buyırtpalar. Haqıyqıy kafede bular Google kestede turadı.</p></div>
    <div class="figs"><b class="big">${ok.filter(o => o.kind === 'bron').length}</b><b class="big">${ok.filter(o => o.kind !== 'bron').length}</b><b class="big">${sum(food)}</b><span>stol bronı</span><span>buyırtpa</span><span>taǵam hám dostavka</span></div>
    ${top ? `<p>Eń kóp alınǵanı: <b>${esc(top[0])}</b>, ${top[1]} dana</p>` : ''}
    ${L.length ? `<ul class="log">${L.map(o => `<li class="${o.off ? 'off' : ''}"><span>${o.kind === 'bron' ? o.time : o.at}</span><div><b>${o.kind === 'bron' ? `Stol ${o.table}, ${o.people} adam` : o.kind === 'dostavka' ? 'Dostavka' : 'Alıp ketiw'}</b><small>${esc(o.name)}${o.kind === 'bron' ? ', ' + dayName(o.date) : ''}${o.total ? ', ' + sum(o.total) : ''}</small></div><button type="button" data-a="off" data-v="${esc(o.id)}">${o.off ? 'Qaytarıw' : 'Biykarlaw'}</button></li>`).join('')}</ul>` : '<p class="sub">Ele buyırtpa joq. Stoldı bronlań yamasa menyudan taǵam alıń, bul jerde kórinedi.</p>'}`, 'form');
};
const aboutSheet = () => show('about', `<div><h2>${esc(K.name)} kafe</h2><p class="sub">${esc(K.about)}</p></div><p>Hár kúni ${pad(K.hours[0])}:00–${pad(K.hours[1])}:00.</p>${K.phone ? `<p><a href="tel:${esc(K.phone.replace(/[^\d+]/g, ''))}">${esc(K.phone)}</a></p>` : ''}${tgBase ? '' : '<p class="note">Úlgi kafe: atı, menyusı hám bahaları oylap tabılǵan. Bánt stollar da úlgi ushın kórsetilgen.</p>'}
  <div class="stack"><button class="btn red" type="button" data-a="menu">Menyunı ashıw</button>${tgBase ? '' : '<button class="btn line" type="button" data-a="report">Iyesiniń otchetin kóriw</button>'}</div>`);

const setCart = (id, d) => { const q = Math.min(50, (S.cart[id] || 0) + d); if (q > 0) S.cart[id] = q; else delete S.cart[id]; refresh(); };
const newTime = () => { fixTime(); refresh(); };
const submit = e => {
  const m = S.me, kind = $('#form').dataset.kind, bad = [kind === 'dostavka' && m.address.trim().length < 3 && $('#fAddr'), m.name.trim().length < 2 && $('#fName'), digits(m.phone).length !== 9 && $('#fPhone')].filter(Boolean);
  $$('#form .f').forEach(f => f.classList.toggle('bad', bad.some(b => f.contains(b)))); if (bad.length) { e.preventDefault(); bad[0].focus(); return null; }
  if (kind === 'bron' && state(active) !== 'free') { e.preventDefault(); tableSheet(active); return null; }
  sent = order(kind); S.orders.push(sent); if (sent.items.length) S.cart = {}; m.note = ''; refresh(); return sent;
};
sheet.addEventListener('click', e => {
  const link = e.target.closest('a#send'); if (link) { const o = submit(e); if (o) { link.href = tgBase + '?text=' + encodeURIComponent(text(o)); setTimeout(() => { sentSheet(); settle(); }, 400); } return; }
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v, again = s => { const q = sheet.querySelector(s); if (q) q.focus({ preventScroll: true }); };
  if (a === 'close') { close(); cv.focus({ preventScroll: true }); }
  else if (a === 'prev' || a === 'next') { const i = P.tables.indexOf(active), n = P.tables.length; openTable(P.tables[(i + (a === 'next' ? 1 : n - 1)) % n]); again(`[data-a=${a}]`); }
  else if (a === 'go') openTable(TABLE.get(+v), true);
  else if (a === 'at') { S.time = v; newTime(); if (state(active) === 'free') { bookSheet(); settle(); } else tableSheet(active); }
  else if (a === 'sit') { seated = !seated; tableSheet(active); go(seated ? seat(active) : pose(active)); again('[data-a=sit]'); }
  else if (a === 'book') { bookSheet(); settle(); }
  else if (a === 'when') { whenSheet(); settle(); }
  else if (a === 'day') { S.date = v; newTime(); whenSheet(); again(`[data-v="${v}"]`); }
  else if (a === 'time') { S.time = v; newTime(); whenSheet(); again(`[data-v="${v}"]`); }
  else if (a === 'fewer' || a === 'extra') { S.people = Math.min(8, Math.max(1, S.people + (a === 'extra' ? 1 : -1))); refresh(); whenSheet(); again(`[data-a=${a}]`); }
  else if (a === 'free') { const f = freeFor(); if (active && state(active) === 'free') openTable(active, true); else if (f.length) { const q = f[0]; openTable(q, true); } }
  else if (a === 'menu') openMenu(false);
  else if (a === 'cat') { const s = $('#c-' + v); sheet.querySelector('.scroll').scrollTo({ top: s.offsetTop, behavior: calm.matches ? 'auto' : 'smooth' }); }
  else if (a === 'more' || a === 'less') { setCart(v, a === 'more' ? 1 : -1); if (view === 'menu') { sheet.querySelector(`[data-q=${v}]`).innerHTML = qty(DISH.get(v)); sheet.querySelector('.foot').innerHTML = footHtml(); again(`[data-q=${v}] [data-a=${S.cart[v] ? a : 'more'}]`); } else { cartSheet(); again(`[data-a=${a}][data-v=${v}]`); } }
  else if (a === 'cart') { cartSheet(); settle(); }
  else if (a === 'report') { reportSheet(); settle(); }
  else if (a === 'off') { const o = S.orders.find(q => q.id === v); o.off = !o.off; refresh(); reportSheet(); again(`[data-v="${v}"]`); }
});
sheet.addEventListener('submit', e => { e.preventDefault(); const s = $('#send'); if (tgBase) { s.click(); return; } if (submit(e)) { sentSheet(); settle(); again(); } });
const again = () => { const b = sheet.querySelector('.btn.red'); if (b) b.focus({ preventScroll: true }); };
sheet.addEventListener('input', e => { const f = e.target; if (f.name === 'phone') { f.value = fmt(f.value); S.me.phone = digits(f.value); } else if (f.name === 'food') S.me.food = f.checked; else if (f.name in S.me) S.me[f.name] = f.value; if (f.name === 'way') { cartSheet(); $(f.value === 'dostavka' ? '#wHome' : '#wSelf').focus({ preventScroll: true }); } const l = f.closest('.f'); if (l) l.classList.remove('bad'); save(); });
$('#cartBtn').addEventListener('click', () => { stop(); cartSheet(); settle(); });
$('#when').addEventListener('click', () => { stop(); whenSheet(); settle(); });
$('#brand').addEventListener('click', () => { stop(); active = null; aboutSheet(); settle(); });

/* ---------------- parts of the hall in the top bar ---------------- */
$('#zones').innerHTML = Object.entries(K.zones).map(([k, v]) => `<button type="button" data-id="${k}">${esc(v)} <small></small></button>`).join('') + '<button type="button" data-id="menu">Menyu</button>';
$('#zones').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.id === 'menu') return openMenu(true);
  const l = P.tables.filter(t => t.zone === b.dataset.id), i = l.indexOf(active), best = l.find(t => state(t) === 'free') || l[0]; openTable(i < 0 ? best : l[(i + 1) % l.length]);
});

/* ---------------- start ---------------- */
document.title = K.name + ' kafe 3D zalı'; $('#brand').textContent = K.name; $('#title').textContent = K.name + ' kafe'; $('#demo').hidden = !!tgBase;
addEventListener('resize', resize); cv.addEventListener('webglcontextrestored', wake);
(async () => {
  resize();
  const fonts = Promise.race([Promise.all(['700 40px "Fira Sans Condensed"', '600 40px "Fira Sans Condensed"', '600 12px "Fira Sans"'].map(f => document.fonts.load(f, 'Aaǵıńá'))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  await fonts;
  try { hall = await buildHall(P, K, gl, p => { $('#pbar').style.width = p * 100 + '%'; $('#load').textContent = `Júklenbekte: ${Math.round(p * 100)}%`; }); } catch (e) { console.error(e); $('#load').textContent = 'Júklenbedi. Betti jańalań'; return; }
  refresh(); eve = eveTo; hall.setEvening(eve); requestAnimationFrame(frame); $('#load').textContent = 'Zalǵa kiriw'; $('#pbar').style.width = '0'; $('#enter').disabled = false;
})();
$('#enter').addEventListener('click', () => {
  started = true; document.body.classList.remove('intro'); $('#intro').hidden = true; cv.focus({ preventScroll: true }); resize();
  go({ x: -0.5, z: 3.9, yaw: 0.06, pitch: -0.07 }, () => hint(touch.matches ? 'Jasıl nomerli stol bos. Basıń, ózi jaqınlap baradı' : 'Jasıl nomerli stol bos, onı basıń. Júriw: W A S D, qaraw: tıshqandı tartıń'));
});
window.Kafe = { S, P, me, W, state, openTable: n => openTable(TABLE.get(n)), get busy() { return !!trip || Math.abs(eveTo - eve) > 0.002; }, get info() { return gl.info.render; } }; // konsolden hám testten qaraw ushın
