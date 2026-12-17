/* Neo Doors — hár bir esik ushın vertikal video (1080×1920, Reels / Stories).
 *
 *   node tools/videos/make.js          → 71 videonıń hámmesi
 *   node tools/videos/make.js 1 19 32  → tek usı esikler
 *
 * Kerek: Node + Playwright (Chromium), Python 3 + Pillow, ffmpeg (libx264, aac), internet (Google Fonts).
 * Nátiyje: videolar/neo-doors-NN.mp4, videolar/p/NN.jpg (poster), videolar/index.html.
 * Hár bir kadr: bulǵańlanǵan fon, esik súwreti kartochkada ásten jaqınlasadı (Ken Burns),
 * jaqtılıq jolaǵı ótedi, astında modeli, seriyası, telefon hám katalog jazıwı.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'videolar');
const TMP = path.join(OUT, '.layers');
const W = 1080, H = 1920, FPS = 30, DUR = 7, FR = FPS * DUR;
const CARD_TOP = 300, CARD_H = 940, RADIUS = 28, ZOOM = 0.12;
const PHONE = '+998 90 897 33 77';
const SITE = 'neodoors-katalog.netlify.app';

global.window = {};
require(path.join(ROOT, 'js/items.js'));
const IT = window.NEO_ITEMS;
const SER = { 'rossiya-krashenye': 'Rossiya krashenye', 'eko-shpon': 'Eko shpon', 'mestnye-krashenye': 'Mestnye krashenye', bella: 'Bella', skinovyy: 'Skinovyy' };
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const typeT = i => i.s === 'entrance' ? 'Sirtqi esik' : 'Ishki esik';
const subT = i => i.s === 'entrance' ? i.spec : SER[i.s] + ' seriyası';
const fileUrl = p => 'file://' + path.join(ROOT, p);

const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">';
const BASE = `*{box-sizing:border-box;margin:0}html,body{width:${W}px;height:${H}px;overflow:hidden;background:transparent}
body{position:relative;font-family:Manrope,sans-serif;color:#fff}`;

const geo = (iw, ih) => {
  const cw = Math.round(CARD_H * iw / ih / 2) * 2;
  return { cw, ch: CARD_H, cx: (W - cw) / 2, cy: CARD_TOP };
};

// opaque background: blurred photo, dark shading, the card's shadow
const bgHtml = (i, g) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE}
body{background:#141312}
.bl{position:absolute;inset:-120px;background:url('${fileUrl(i.img)}') center/cover;filter:blur(46px) brightness(.42) saturate(1.15)}
.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.45) 0%,rgba(0,0,0,.08) 16%,rgba(0,0,0,.05) 50%,rgba(0,0,0,.62) 68%,rgba(0,0,0,.82) 100%)}
.cd{position:absolute;left:${g.cx}px;top:${g.cy}px;width:${g.cw}px;height:${g.ch}px;border-radius:${RADIUS}px;background:#0c0b0a;
  box-shadow:0 46px 100px rgba(0,0,0,.62),0 14px 34px rgba(0,0,0,.45)}
</style></head><body><div class="bl"></div><div class="sh"></div><div class="cd"></div></body></html>`;

// transparent text layer, visible from the first frame (so the video's cover shows the model)
const fgHtml = (i, g) => `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}<style>${BASE}
.logo{position:absolute;top:178px;left:50%;width:236px;transform:translateX(-50%)}
.ring{position:absolute;left:${g.cx}px;top:${g.cy}px;width:${g.cw}px;height:${g.ch}px;border-radius:${RADIUS}px;border:2px solid rgba(255,255,255,.16)}
.row{position:absolute;top:1278px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:18px}
.rb{background:#D93A2B;color:#fff;font-weight:800;font-size:25px;letter-spacing:.14em;text-transform:uppercase;padding:9px 22px;transform:skewX(-14deg)}
.rb span{display:inline-block;transform:skewX(14deg)}
.mk{font-size:26px;font-weight:600;color:#d6cfc6;letter-spacing:.04em}
h1{position:absolute;top:1336px;left:60px;right:60px;text-align:center;font-weight:800;font-size:80px;line-height:1.08;white-space:nowrap;letter-spacing:-.01em}
.sub{position:absolute;top:1440px;left:70px;right:70px;text-align:center;font-size:30px;font-weight:600;color:#e3dcd3}
.ph{position:absolute;top:1508px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:16px;font-size:42px;font-weight:800;letter-spacing:.01em}
.ph svg{width:54px;height:54px;padding:12px;border-radius:50%;background:#D93A2B;stroke:#fff;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.ad{position:absolute;top:1574px;left:0;right:0;text-align:center;font-size:26px;font-weight:600;color:#bdb5ab}
</style></head><body>
<img class="logo" src="${fileUrl('img/logo.webp')}" alt="">
<div class="ring"></div>
<div class="row"><span class="rb"><span>${esc(typeT(i))}</span></span><span class="mk">Model · № ${pad(i.n)}</span></div>
<h1 id="t">${esc(i.code)}</h1>
<div class="sub">${esc(subT(i))}</div>
<div class="ph"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>${PHONE}</div>
<div class="ad">Nókis · Aǵash Bazar</div>
</body></html>`;

// transparent call-to-action layer, fades in after the start
const ctaHtml = `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}<style>${BASE}
.cta{position:absolute;top:1640px;left:0;right:0;text-align:center}
.cta i{display:inline-block;font-style:normal;font-size:30px;font-weight:800;background:#D93A2B;padding:13px 30px;border-radius:40px;box-shadow:6px 6px 0 #f2c230}
</style></head><body><div class="cta"><i>Tolıq katalog — profildegi siltemede</i></div></body></html>`;

const maskHtml = g => `<!DOCTYPE html><html><head><style>*{margin:0}html,body{width:${g.cw}px;height:${g.ch}px;background:#000;overflow:hidden}
div{width:100%;height:100%;border-radius:${RADIUS}px;background:#fff}</style></head><body><div></div></body></html>`;

// soft diagonal light band that sweeps across the photo once
const shineHtml = `<!DOCTYPE html><html><head><style>*{margin:0}html,body{width:420px;height:1200px;background:transparent;overflow:hidden}
div{position:absolute;left:150px;top:-100px;width:120px;height:1400px;transform:rotate(14deg);
background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.28) 50%,rgba(255,255,255,0))}</style></head><body><div></div></body></html>`;

const run = (cmd, args, stdin) => new Promise((res, rej) => {
  const p = spawn(cmd, args, { stdio: [stdin ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', d => { err = (err + d).slice(-4000); });
  p.on('close', c => c === 0 ? res() : rej(new Error(cmd + ' exited ' + c + '\n' + err)));
  if (stdin) stdin(p.stdin);
});

const encode = (i, g, L) => {
  const f = [
    `[1:v]format=rgba[ph]`,
    `[ph][4:v]overlay=x='-420+(${g.cw}+420)*(t-1.1)/1.3':y=-120:enable='between(t,1.1,2.4)'[ps]`,
    `[5:v]format=gray[m]`,
    `[ps][m]alphamerge[card]`,
    `[0:v][card]overlay=${g.cx}:${g.cy}[a]`,
    `[a][2:v]overlay=0:0[b]`,
    `[3:v]format=rgba,fade=t=in:st=0.7:d=0.6:alpha=1[cta]`,
    `[b][cta]overlay=0:0,format=yuv420p[v]`
  ].join(';');
  const loop = p => ['-loop', '1', '-framerate', String(FPS), '-t', String(DUR), '-i', p];
  // the photo's slow zoom comes from kenburns.py as raw frames on stdin
  const feed = sink => {
    const kb = spawn('python3', [path.join(__dirname, 'kenburns.py'), path.join(ROOT, i.img), g.cw, g.ch, FR, ZOOM], { stdio: ['ignore', 'pipe', 'inherit'] });
    kb.stdout.pipe(sink);
    sink.on('error', () => kb.kill());
  };
  return run('ffmpeg', ['-y', '-v', 'error',
    ...loop(L.bg), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${g.cw}x${g.ch}`, '-r', String(FPS), '-i', 'pipe:0',
    ...loop(L.fg), ...loop(L.cta), ...loop(L.shine), ...loop(L.mask),
    '-f', 'lavfi', '-t', String(DUR), '-i', 'anullsrc=r=44100:cl=stereo',
    '-filter_complex', f, '-map', '[v]', '-map', '6:a',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-profile:v', 'high', '-r', String(FPS), '-g', String(FPS * 2),
    '-c:a', 'aac', '-b:a', '64k', '-t', String(DUR), '-movflags', '+faststart',
    path.join(OUT, `neo-doors-${pad(i.n)}.mp4`)], feed);
};

const poster = i => run('ffmpeg', ['-y', '-v', 'error', '-ss', '1.6', '-i', path.join(OUT, `neo-doors-${pad(i.n)}.mp4`),
  '-frames:v', '1', '-vf', 'scale=360:-2', '-q:v', '4', path.join(OUT, 'p', pad(i.n) + '.jpg')]);

const pageHtml = items => `<!DOCTYPE html>
<html lang="kaa"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Neo Doors — esik videoları</title>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;font-family:Manrope,system-ui,sans-serif;background:#1c1b1a;color:#f3eee8}
header{padding:22px 16px 6px;text-align:center}header img{width:150px}
h1{font-size:22px;margin:10px 0 6px}p{margin:0 auto 6px;max-width:560px;color:#c9c1b7;font-size:14px;line-height:1.5}
nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px 12px}
nav a{color:#fff;text-decoration:none;font-size:13px;font-weight:700;border:1px solid #5a5450;border-radius:20px;padding:6px 12px}
h2{font-size:17px;margin:22px 16px 10px;color:#f2c230}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;padding:0 12px}
.v{background:#2a2827;border-radius:12px;overflow:hidden}
.v video{display:block;width:100%;aspect-ratio:9/16;background:#000;object-fit:cover}
.v b{display:block;font-size:13px;padding:8px 10px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.v small{display:block;font-size:11px;color:#a9a199;padding:0 10px}
.v a{display:block;margin:8px;text-align:center;background:#D93A2B;color:#fff;text-decoration:none;font-weight:800;font-size:13px;padding:9px;border-radius:8px}
footer{text-align:center;color:#8f8780;font-size:12px;padding:28px 12px 40px}
</style></head><body>
<header><img src="../img/logo.webp" alt="Neo Doors"><h1>Hár bir esiktiń videosı</h1>
<p>${items.length} video · 1080×1920 · 7 sekund. Reels hám Stories ushın. Videoda dawıs joq — Instagramda muzıka qosıń.</p>
<p>Júklew: «Júklep alıw» túymesin basıń. iPhone'da: ashılǵan videonı basıp turıp «Сохранить видео» / «Save Video».</p></header>
<nav>${groups(items).map(([k, t]) => `<a href="#${k}">${esc(t)}</a>`).join('')}</nav>
${groups(items).map(([k, t, list]) => `<h2 id="${k}">${esc(t)} · ${list.length}</h2><div class="g">${list.map(i => `
<div class="v"><video src="neo-doors-${pad(i.n)}.mp4" poster="p/${pad(i.n)}.jpg" preload="none" controls playsinline muted loop></video>
<b>${esc(i.code)}</b><small>№ ${pad(i.n)} · ${esc(typeT(i))}</small>
<a href="neo-doors-${pad(i.n)}.mp4" download>Júklep alıw</a></div>`).join('')}</div>`).join('\n')}
<footer>Neo Doors · ${PHONE} · <a href="../" style="color:#c9c1b7">Katalog</a></footer>
</body></html>`;

function groups(items) {
  const g = [['sirtqi', 'Sirtqi esikler', items.filter(i => i.s === 'entrance')]];
  Object.entries(SER).forEach(([k, t]) => g.push([k, t, items.filter(i => i.s === k)]));
  return g.filter(x => x[2].length);
}

function jpegSize(f) { // width and height from the JPEG's SOF marker
  const d = fs.readFileSync(f);
  for (let o = 2; o < d.length;) {
    const m = d[o + 1], len = d.readUInt16BE(o + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [d.readUInt16BE(o + 7), d.readUInt16BE(o + 5)];
    o += 2 + len;
  }
  throw new Error('no size: ' + f);
}

async function shot(page, html, file, w, h, transparent) {
  await page.setViewportSize({ width: w, height: h });
  const src = file.replace(/\.png$/, '.html'); // a file:// page may load the local photos
  fs.writeFileSync(src, html);
  await page.goto('file://' + src, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => { // keep long model names on one line
    const t = document.getElementById('t');
    if (!t) return;
    let s = 80;
    while (t.scrollWidth > t.clientWidth && s > 40) t.style.fontSize = (s -= 2) + 'px';
  });
  await page.screenshot({ path: file, omitBackground: !!transparent });
}

(async () => {
  const want = process.argv.slice(2).map(Number).filter(Boolean);
  const items = want.length ? IT.filter(i => want.includes(i.n)) : IT;
  fs.mkdirSync(TMP, { recursive: true });
  fs.mkdirSync(path.join(OUT, 'p'), { recursive: true });

  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await b.newPage({ deviceScaleFactor: 1 });
  const L0 = { cta: path.join(TMP, 'cta.png'), shine: path.join(TMP, 'shine.png') };
  await shot(page, ctaHtml, L0.cta, W, H, true);
  await shot(page, shineHtml, L0.shine, 420, 1200, true);

  const jobs = [];
  for (const i of items) {
    const [iw, ih] = jpegSize(path.join(ROOT, i.img));
    const g = geo(iw, ih);
    const L = { ...L0, bg: path.join(TMP, pad(i.n) + '-bg.png'), fg: path.join(TMP, pad(i.n) + '-fg.png'), mask: path.join(TMP, pad(i.n) + '-m.png') };
    await shot(page, bgHtml(i, g), L.bg, W, H);
    await shot(page, fgHtml(i, g), L.fg, W, H, true);
    await shot(page, maskHtml(g), L.mask, g.cw, g.ch);
    jobs.push({ i, g, L });
    process.stdout.write('.');
  }
  await b.close();
  console.log('\nlayers ok:', jobs.length);

  let k = 0, done = 0;
  const worker = async () => {
    while (k < jobs.length) {
      const { i, g, L } = jobs[k++];
      await encode(i, g, L);
      await poster(i);
      console.log(`${++done}/${jobs.length} neo-doors-${pad(i.n)}.mp4`);
    }
  };
  await Promise.all([worker(), worker()]);

  const all = IT.filter(i => fs.existsSync(path.join(OUT, `neo-doors-${pad(i.n)}.mp4`)));
  fs.writeFileSync(path.join(OUT, 'index.html'), pageHtml(all));
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('page:', all.length, 'videos →', SITE + '/videolar/');
})().catch(e => { console.error(e); process.exit(1); });
