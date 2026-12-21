/* NEO Studio — kartalar ushın súwretler (studio/img/*.jpg): óz 3D dvijogımız benen render.
   Isletiw (repo papkasınan):
     python3 -m http.server 8123 &
     NODE_PATH=$(npm root -g) node tools/studio-renders.js            # hámmesi
     NODE_PATH=$(npm root -g) node tools/studio-renders.js p-         # tek panel kartaları (atı usınnan baslanatuǵınlar)
   Playwright hám Chromium kerek. Katalogqa jańa panel qosılsa yamasa tayar dizayn ózgerse, qayta isletiń. */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.STUDIO_URL || 'http://localhost:8123/studio/';
const OUT = path.join(__dirname, '..', 'studio', 'img');
const only = process.argv[2] || '';
fs.mkdirSync(OUT, { recursive: true });

const HARNESS = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#f3ede4">
<div id="h" style="position:relative;width:800px;height:560px"></div>
<script src="../dukan/config.js"></script><script src="config.js"></script><script src="catalog.js"></script><script src="model.js"></script>
<script src="vendor/three.min.js"></script><script src="vendor/OrbitControls.js"></script><script src="vendor/RoundedBoxGeometry.js"></script><script src="vendor/RoomEnvironment.js"></script><script src="engine.js"></script>
<script>
const M = window.NeoModel, host = document.getElementById('h');
const eng = new window.NeoEngine(host, {});
const frames = (n) => new Promise((r) => { const f = () => (n-- <= 0 ? r() : requestAnimationFrame(f)); f(); });
// bólme: aktsent diywalǵa qarama-qarsı diywal qasınan, kóz biyikliginde
window.shoot = async (room, vi, style, w, h, o = {}) => {
  host.style.width = w + 'px'; host.style.height = h + 'px'; eng.resize();
  await eng.setRoom(room, vi, style);
  eng.setView('in');
  const acc = room.accent || 'back';
  const f = window.NeoEngine.frame(room, acc);
  const D = M.wallLen(room, acc === 'back' || acc === 'front' ? 'left' : 'back');
  if (o.angle) { o.du = f.len * 0.3; o.lu = -f.len * 0.1; if (o.back == null) o.back = 0.4; }
  const pos = f.o.clone().addScaledVector(f.u, f.len / 2 + (o.du || 0)).addScaledVector(f.n, Math.max(1.2, D - (o.back == null ? 0.3 : o.back)));
  pos.y = o.eye || 1.3;
  const look = f.o.clone().addScaledVector(f.u, f.len / 2 + (o.lu || 0));
  look.y = o.ly || 1.25;
  eng.cam.position.copy(pos);
  eng.ctl.target.copy(pos).addScaledVector(look.clone().sub(pos).normalize(), 0.05);
  eng.cam.fov = o.fov || 52;
  eng.cam.updateProjectionMatrix();
  eng.ctl.update();
  await frames(4);
  const r = eng.renderHD(Math.round(w * 1.5));
  const img = new Image();
  await new Promise((res) => { img.onload = res; img.src = r.url; });
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(img, 0, 0, w, h);
  // jumsaq vinyetka — foto sıyaqlı
  const g = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.62);
  g.addColorStop(0, 'rgba(40,25,15,0)');
  g.addColorStop(1, 'rgba(40,25,15,0.22)');
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  return c.toDataURL('image/jpeg', o.q || 0.8);
};
// panel kartası: aktsent diywal tolıq panel, aldında divan
window.panelRoom = (pid, L = 4.4, W = 4, H = 2.8) => {
  const room = M.newRoom('kvartira', 'living', 'modern');
  room.dims = { L, W, H };
  room.win = { wall: 'left', n: 1 };
  room.door = { wall: 'none', pos: 0.5 };
  const v = room.variants[0];
  M.wallsOf(room).forEach((k) => { v.walls[k] = { segs: [{ f: 1, p: null }], paint: '#ebe5db' }; });
  v.walls.back = { segs: [{ f: 1, p: pid }], paint: '#ebe5db' };
  v.stik = 'none';
  const z0 = -W / 2 + 0.03, sz = z0 + 0.5;
  room.fi = [
    { k: 'rug', a: [2.6, 1.8, 'p'], x: 0, y: 0, z: sz + 0.8, r: 0 },
    { k: 'sofa', a: [2.3], x: 0, y: 0, z: sz, r: 0 },
    { k: 'coffee', a: [], x: 0, y: 0, z: sz + 1.05, r: 0 },
    { k: 'plant', a: [1.3], x: L / 2 - 0.45, y: 0, z: z0 + 0.42, r: 0 },
    { k: 'lamp', a: [], x: -1.55, y: 0, z: z0 + 0.35, r: 0 }
  ];
  room.showFurn = true;
  return room;
};
window.ready = true;
</script></body></html>`;

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  // keyin qosılǵan route aldın isleydi
  await ctx.route('**/*', (r) => (/^(http:\/\/localhost|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort()));
  await ctx.route('**/__render.html', (r) => r.fulfill({ body: HARNESS, contentType: 'text/html' }));
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.error('PAGEERR', e.message));
  await p.goto(BASE + '__render.html');
  await p.waitForFunction(() => window.ready);
  const save = (name, url) => { fs.writeFileSync(path.join(OUT, name), Buffer.from(url.split(',')[1], 'base64')); console.log(name, Math.round(fs.statSync(path.join(OUT, name)).size / 1024) + ' KB'); };
  const jobs = [];
  // 1-qádem kartaları
  jobs.push(['t-devor.jpg', () => { const r = window.panelRoom('reyka-oak', 7, 4.6, 2.8); r.fi = r.fi.filter((x) => x.k !== 'lamp'); r.fi.push({ k: 'lamp', a: [], x: -1.7, y: 0, z: -2.3 + 0.38, r: 0 }); return window.shoot(r, 0, 'modern', 1400, 420, { fov: 30, ly: 1.15, back: 0.2, lu: 1.2, du: 1.2 }); }]);
  jobs.push(['t-kvartira.jpg', () => { const P = window.NeoModel.newProject('kvartira', 'living', 'modern'); return window.shoot(P.rooms[0], 1, 'modern', 760, 640, { fov: 58, angle: true, eye: 1.25, ly: 1.1 }); }]);
  jobs.push(['t-uy.jpg', () => { const P = window.NeoModel.fromDesign(window.NeoModel.DESIGNS.find((d) => d.id === 'neoklassika')); return window.shoot(P.rooms[0], P.vi, P.style, 760, 640, { fov: 58, angle: true, eye: 1.25, ly: 1.1 }); }]);
  jobs.push(['t-obyekt.jpg', () => { const P = window.NeoModel.fromDesign(window.NeoModel.DESIGNS.find((d) => d.id === 'resepshn-markina')); return window.shoot(P.rooms[0], P.vi, P.style, 760, 640, { fov: 58, angle: true, eye: 1.25, ly: 1.1 }); }]);
  // tayar dizaynlar
  const ds = await p.evaluate(() => window.NeoModel.DESIGNS.map((d) => d.id));
  ds.forEach((id) => jobs.push(['d-' + id + '.jpg', (id) => { const P = window.NeoModel.fromDesign(window.NeoModel.DESIGNS.find((d) => d.id === id)); return window.shoot(P.rooms[0], P.vi, P.style, 800, 560, { fov: 58, angle: true, eye: 1.25, ly: 1.1 }); }, id]));
  // panel kartaları
  const ps = await p.evaluate(() => window.NeoModel.GROUPS.flatMap((g) => g.items.map((i) => i.id)));
  ps.forEach((id) => jobs.push(['p-' + id + '.jpg', (id) => window.shoot(window.panelRoom(id), 0, 'modern', 640, 440, { fov: 50, q: 0.78 }), id]));
  for (const [name, fn, arg] of jobs) {
    if (only && !name.startsWith(only)) continue;
    const url = await p.evaluate(fn, arg);
    save(name, url);
  }
  await b.close();
})();
