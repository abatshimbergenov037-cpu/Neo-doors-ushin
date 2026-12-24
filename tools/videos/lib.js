/* Neo Doors videoları ushın ulıwma bólimler: maǵlıwmatlar, qatlamlardıń HTML úlgileri,
 * Playwright súwretke túsiriw, compose.py + ffmpeg arqalı videonı jıynaw. make.js hám katalog.js qollanadı. */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '../..');
const W = 1080, H = 1920, FPS = 30;
const CARD_Y = 360, CARD_H = 1060, CARD2_W = 860, RADIUS = 30;
const PHONE = '+998 90 897 33 77';
const INSTA = '@neo_doors';
const SITE = 'neodoors-katalog.netlify.app';

global.window = {};
require(path.join(ROOT, 'js/items.js'));
const IT = window.NEO_ITEMS;
const HANDLES = JSON.parse(fs.readFileSync(path.join(__dirname, 'handles.json'), 'utf8'));
const BOXES = JSON.parse(fs.readFileSync(path.join(__dirname, 'boxes.json'), 'utf8'));
const SER = { 'rossiya-krashenye': 'Rossiya krashenye', 'eko-shpon': 'Eko shpon', 'mestnye-krashenye': 'Mestnye krashenye', bella: 'Bella', skinovyy: 'Skinovyy' };
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const typeT = i => i.s === 'entrance' ? 'Sirtqi esik' : 'Ishki esik';
const fileUrl = p => 'file://' + path.join(ROOT, p);

// texts of the door scenes: the door, its handle, and the other angles of a door's own video
const cap1 = i => i.s === 'entrance' ? i.spec : `${SER[i.s]} seriyası · ishki esik`;
const title2 = i => i.s !== 'entrance' ? 'Zamanagóy tutqa' : /sanlı qulıp/.test(i.spec) ? 'Sanlı qulıp' : 'Bekkem qulıp hám tutqa';
const CAP2 = 'Jaqınnan qarań — hár detalda sapa';
const ANGLES = {
  side: ['Qaptaldan kórinis', 'Esik hár tárepten kórkem kórinedi'],
  top: ['Dekor hám reń', 'Hár bir sızıq anıq hám tegis'],
  room: ['Interyerde', i => `Neo Doors · ${i.code} — úyińizdiń kórki`]
};

const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,500;1,600&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">';
const BASE = `*{box-sizing:border-box;margin:0}html,body{width:${W}px;height:${H}px;overflow:hidden;background:transparent}
body{position:relative;font-family:Manrope,sans-serif}`;
const PHONE_SVG = '<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const IG_SVG = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/></svg>';

const page = (body, css, w = W, h = H) => `<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}<style>${BASE}
html,body{width:${w}px;height:${h}px}${css}</style></head><body>${body}</body></html>`;

const bgLight = page('', 'body{background:radial-gradient(1300px 1500px at 50% 38%,#fcfaf6 0%,#f3eee6 55%,#e6ded2 100%)}');
const bgDark = page('', 'body{background:radial-gradient(1200px 1400px at 50% 35%,#34302d 0%,#1f1d1b 55%,#121110 100%)}');

// a ribbon that repeats every 1200 px, so it can drift sideways for ever
const ribbon = (() => {
  const pts = [];
  for (let x = -150; x <= 2550; x += 10) pts.push(`${x},${(1020 + 175 * Math.sin(2 * Math.PI * x / 1200)).toFixed(1)}`);
  const d = 'M' + pts.join(' L');
  return page(`<svg width="2400" height="1920" viewBox="0 0 2400 1920"><defs>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5493b"/><stop offset=".55" stop-color="#D93A2B"/><stop offset="1" stop-color="#a92a1f"/></linearGradient>
<filter id="s" x="-5%" y="-20%" width="110%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#000" flood-opacity=".16"/></filter></defs>
<path d="${d}" fill="none" stroke="url(#g)" stroke-width="62" stroke-linecap="round" filter="url(#s)"/>
<path d="${d}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="5" transform="translate(0,-18)"/></svg>`, '', 2400, 1920);
})();

const mask = (w, h) => page('<div></div>', `body{background:#000}div{width:${w}px;height:${h}px;border-radius:${RADIUS}px;background:#fff}`, w, h);

// header, title, caption and the card's shadow, over the light background;
// dot = [k, n]: a row of n dots above the card, the k-th one lit (which angle of the door this is)
const over = (i, card, title, caption, dot) => page(`
<div class="hd">NEO DOORS<i>/</i>MODEL № ${pad(i.n)}</div>
<h1 id="t">${esc(title)}</h1>
${dot ? `<div class="dt">${Array.from({ length: dot[1] }, (_, k) => `<b${k + 1 === dot[0] ? ' class="on"' : ''}></b>`).join('')}</div>` : ''}
<div class="sh"></div>
<p>${esc(caption)}</p>`, `
.dt{position:absolute;top:${card[1] - 34}px;left:0;right:0;display:flex;justify-content:center;gap:12px}
.dt b{width:12px;height:12px;border-radius:6px;background:#d5cabd}.dt b.on{width:44px;background:#D93A2B}
.hd{position:absolute;top:168px;left:0;right:0;text-align:center;font-weight:800;font-size:25px;letter-spacing:.22em;color:#C4362A}
.hd i{font-style:normal;color:#c9b9ab;margin:0 .8em}
h1{position:absolute;top:212px;left:50px;right:50px;text-align:center;font-family:'Playfair Display',serif;font-style:italic;font-weight:500;font-size:80px;line-height:1.12;color:#2a2420;white-space:nowrap;font-variant-numeric:lining-nums}
/* old-style figures would make the code P014 read like Po14 */
.sh{position:absolute;left:${card[0]}px;top:${card[1]}px;width:${card[2]}px;height:${card[3]}px;border-radius:${RADIUS}px;
  box-shadow:0 38px 70px rgba(60,40,25,.30),0 10px 22px rgba(60,40,25,.20)}
p{position:absolute;top:${card[1] + card[3] + 44}px;left:60px;right:60px;text-align:center;font-size:31px;font-weight:500;color:#6c635b}`);

const endLogo = page(`<img src="${fileUrl('img/logo.webp')}" alt="">`, 'img{position:absolute;top:330px;left:50%;width:640px;transform:translateX(-50%)}');
const endText = page(`
<h2>Sapalı hám bekkem esikler</h2><b></b>
<div class="ph">${PHONE_SVG}${PHONE}</div>
<div class="ad">Nókis · Aǵash Bazar</div>
<div class="ig">${IG_SVG}${INSTA}</div>`, `
h2{position:absolute;top:640px;left:0;right:0;text-align:center;font-family:'Playfair Display',serif;font-style:italic;font-weight:500;font-size:60px;color:#f3ede4}
b{position:absolute;top:760px;left:50%;width:90px;height:4px;margin-left:-45px;background:#D93A2B;border-radius:2px}
.ph{position:absolute;top:812px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:20px;font-size:70px;font-weight:800;color:#fff;letter-spacing:.01em}
.ph svg{width:76px;height:76px;padding:17px;border-radius:50%;background:#D93A2B;stroke:#fff;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.ad{position:absolute;top:930px;left:0;right:0;text-align:center;font-size:36px;font-weight:600;color:#c4bbb1}
.ig{position:absolute;top:996px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:12px;font-size:36px;font-weight:700;color:#f2c230}
.ig svg{width:40px;height:40px;stroke:#f2c230;fill:none;stroke-width:2}`);
const endCta = page('<div><i>Tolıq katalog — profildegi siltemede</i></div>', `
div{position:absolute;top:1120px;left:0;right:0;text-align:center}
i{display:inline-block;font-style:normal;font-size:34px;font-weight:800;color:#fff;background:#D93A2B;padding:16px 34px;border-radius:44px;box-shadow:7px 7px 0 #f2c230}`);

function jpegSize(f) { // width and height from the JPEG's SOF marker
  const d = fs.readFileSync(f);
  for (let o = 2; o < d.length;) {
    const m = d[o + 1], len = d.readUInt16BE(o + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [d.readUInt16BE(o + 7), d.readUInt16BE(o + 5)];
    o += 2 + len;
  }
  throw new Error('no size: ' + f);
}

async function shot(pg, html, file, w, h, transparent) {
  await pg.setViewportSize({ width: w, height: h });
  const src = file.replace(/\.png$/, '.html'); // a file:// page may load the local photos and logo
  fs.writeFileSync(src, html);
  await pg.goto('file://' + src, { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => { // keep long model names on one line
    const t = document.getElementById('t');
    if (!t) return;
    let s = parseFloat(getComputedStyle(t).fontSize);
    while (t.scrollWidth > t.clientWidth && s > 40) t.style.fontSize = (s -= 2) + 'px';
  });
  await pg.screenshot({ path: file, omitBackground: !!transparent });
  return file;
}

const run = (cmd, args, opts = {}) => new Promise((res, rej) => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'], ...opts });
  let err = '';
  if (p.stderr) p.stderr.on('data', d => { err = (err + d).slice(-4000); });
  p.on('close', c => c === 0 ? res() : rej(new Error(cmd + ' exited ' + c + '\n' + err)));
});

// compose.py draws the frames, ffmpeg encodes them with the music
function encode(jobFile, music, mp4, dur) {
  return new Promise((res, rej) => {
    const comp = spawn('python3', [path.join(__dirname, 'compose.py'), jobFile], { stdio: ['ignore', 'pipe', 'inherit'] });
    const ff = spawn('ffmpeg', ['-y', '-v', 'error',
      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', 'pipe:0', '-i', music,
      '-map', '0:v', '-map', '1:a', '-vf', 'scale=out_color_matrix=bt709,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-profile:v', 'high', '-g', String(FPS * 2),
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:a', 'aac', '-b:a', '160k', '-t', String(dur), '-movflags', '+faststart', mp4],
    { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    ff.stderr.on('data', d => { err = (err + d).slice(-4000); });
    comp.stdout.pipe(ff.stdin);
    ff.stdin.on('error', () => {});
    let left = 2, bad = null;
    const done = (who, c) => { if (c !== 0) bad = bad || new Error(who + ' exited ' + c + '\n' + err); if (!--left) bad ? rej(bad) : res(mp4); };
    comp.on('close', c => done('compose.py', c));
    ff.on('close', c => done('ffmpeg', c));
  });
}

const poster = (mp4, jpg, at = 1.0) => run('ffmpeg', ['-y', '-v', 'error', '-ss', String(at), '-i', mp4,
  '-frames:v', '1', '-vf', 'scale=360:-2', '-q:v', '4', jpg]);

function groups(items) {
  const g = [['sirtqi', 'Sirtqi esikler', items.filter(i => i.s === 'entrance')]];
  Object.entries(SER).forEach(([k, t]) => g.push([k, t, items.filter(i => i.s === k)]));
  return g.filter(x => x[2].length);
}

// the light-background parts every video shares, and the end card
async function commonLayers(pg, T) {
  return {
    bg_light: await shot(pg, bgLight, T('bg_light.png'), W, H),
    bg_dark: await shot(pg, bgDark, T('bg_dark.png'), W, H),
    ribbon: await shot(pg, ribbon, T('ribbon.png'), 2400, 1920, true),
    end_logo: await shot(pg, endLogo, T('end_logo.png'), W, H, true),
    end_text: await shot(pg, endText, T('end_text.png'), W, H, true),
    end_cta: await shot(pg, endCta, T('end_cta.png'), W, H, true)
  };
}

// a door's photo card: centred, CARD_H tall, as wide as the photo's shape allows
function card1Of(i) {
  const [iw, ih] = jpegSize(path.join(ROOT, i.img));
  const cw = Math.min(900, Math.round(CARD_H * iw / ih / 2) * 2);
  return { card: [(W - cw) / 2, CARD_Y, cw, CARD_H], full: Math.min(1, ih * cw / (CARD_H * iw)) };
}

const pageHtml = (items, extra) => `<!DOCTYPE html>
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
.ft{max-width:560px;margin:14px auto 4px;padding:0 12px;display:grid;gap:12px}
.ft .v video{aspect-ratio:9/16;max-height:70vh;object-fit:contain}
.pdf{display:flex;align-items:center;gap:12px;background:#2a2827;border-radius:12px;padding:12px;color:#fff;text-decoration:none}
.pdf b{display:block;font-size:15px}.pdf small{color:#a9a199;font-size:12px}
.pdf i{margin-left:auto;font-style:normal;background:#D93A2B;padding:9px 14px;border-radius:8px;font-weight:800;font-size:13px}
.v a{display:block;margin:8px;text-align:center;background:#D93A2B;color:#fff;text-decoration:none;font-weight:800;font-size:13px;padding:9px;border-radius:8px}
footer{text-align:center;color:#8f8780;font-size:12px;padding:28px 12px 40px}
.back{position:absolute;left:12px;top:12px;color:#fff;text-decoration:none;font-size:13px;font-weight:700;background:#2a2827;border-radius:20px;padding:7px 13px}
@media (max-width:520px){header{padding-top:52px}}
</style></head><body>
<a class="back" href="../katalog.html">← Katalog</a>
<header><img src="../img/logo.webp" alt="Neo Doors"><h1>Hár bir esiktiń videosı</h1>
<p>${items.length} video · 1080×1920 · 16 sekund · muzıka menen. Reels hám Stories ushın: hár esik 5 rakursta — tolıq, qaptaldan, dekorı, tutqası jaqınnan, interyerde; aqırında telefon hám katalog.</p>
<p>Júklew: «Júklep alıw» túymesin basıń (betti Chrome yamasa Safari'de ashıń). iPhone'da: «Файлы» → videonı ashıp → «Сохранить видео».</p></header>
${extra || ''}
<nav>${groups(items).map(([k, t]) => `<a href="#${k}">${esc(t)}</a>`).join('')}</nav>
${groups(items).map(([k, t, list]) => `<h2 id="${k}">${esc(t)} · ${list.length}</h2><div class="g">${list.map(i => `
<div class="v"><video src="neo-doors-${pad(i.n)}.mp4" poster="p/${pad(i.n)}.jpg" preload="none" controls playsinline loop></video>
<b>${esc(i.code)}</b><small>№ ${pad(i.n)} · ${esc(typeT(i))}</small>
<a href="neo-doors-${pad(i.n)}.mp4" download>Júklep alıw</a></div>`).join('')}</div>`).join('\n')}
<footer>Neo Doors · ${PHONE} · <a href="../katalog.html" style="color:#c9c1b7">Katalog</a> · <a href="../" style="color:#c9c1b7">Bas bet</a></footer>
</body></html>`;

// videolar/index.html: the whole-catalog video and the PDF first (when they exist), then every door
function writePage(OUT) {
  const all = IT.filter(i => fs.existsSync(path.join(OUT, `neo-doors-${pad(i.n)}.mp4`)));
  let extra = '';
  const kv = path.join(OUT, 'neo-doors-katalog.mp4'), pdf = path.join(ROOT, 'neo-doors-katalog.pdf');
  if (fs.existsSync(kv) || fs.existsSync(pdf)) {
    extra = '<div class="ft"><h2 style="margin:8px 0 0">Tolıq katalog</h2>';
    if (fs.existsSync(kv)) extra += `<div class="v"><video src="neo-doors-katalog.mp4" poster="p/katalog.jpg" preload="none" controls playsinline></video>
<b>Barlıq ${IT.length} esik bir videoda</b><small>${Math.round(probeDur(kv))} sekund · muzıka menen</small>
<a href="neo-doors-katalog.mp4" download>Júklep alıw</a></div>`;
    if (fs.existsSync(pdf)) extra += `<a class="pdf" href="../neo-doors-katalog.pdf" download><span><b>PDF katalog</b><small>84 bet · ${(fs.statSync(pdf).size / 1048576).toFixed(1)} MB · Telegram / WhatsApp arqalı jiberiw ushın</small></span><i>Júklep alıw</i></a>`;
    extra += '</div>';
  }
  fs.writeFileSync(path.join(OUT, 'index.html'), pageHtml(all, extra));
  return all.length;
}

function probeDur(f) {
  const r = require('child_process').spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]);
  return parseFloat(String(r.stdout)) || 0;
}

module.exports = {
  writePage,
  ROOT, W, H, FPS, CARD_Y, CARD_H, CARD2_W, RADIUS, PHONE, INSTA, SITE, IT, HANDLES, BOXES, SER,
  pad, esc, typeT, fileUrl, cap1, title2, CAP2, ANGLES, page, mask, over, jpegSize, shot, run, encode, poster, groups,
  commonLayers, card1Of, chromium, fs, path
};
