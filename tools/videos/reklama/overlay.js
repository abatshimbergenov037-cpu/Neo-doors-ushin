// node overlay.js timeline.json plan.json logo.png out_dir [only_frame ...]
// Draws the animated layer (subtitles, chips, badges, end card) as transparent 1080x1920 PNG frames.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [TL, PL, LOGO, OUT, ...ONLY] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(TL, 'utf8')), P = JSON.parse(fs.readFileSync(PL, 'utf8'));
fs.mkdirSync(OUT, { recursive: true });

const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PHONE = '<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const IG = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/></svg>';
const PIN = '<svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>';
const TRUCK = `<svg viewBox="0 0 64 40"><path d="M3 6h34v24H3z" fill="#fff"/><path d="M37 13h12l9 9v8H37z" fill="#fff"/><path d="M41 16h7l6 6H41z" fill="#D93A2B"/>
<circle cx="14" cy="31" r="6" fill="#241d19" stroke="#fff" stroke-width="2.5"/><circle cx="48" cy="31" r="6" fill="#241d19" stroke="#fff" stroke-width="2.5"/>
<path d="M8 13h18M8 19h12" stroke="#D93A2B" stroke-width="3" stroke-linecap="round"/></svg>`;
const STAR = '<svg viewBox="0 0 40 40"><path d="M20 0C21.5 13 27 18.5 40 20 27 21.5 21.5 27 20 40 18.5 27 13 21.5 0 20 13 18.5 18.5 13 20 0z" fill="#fff"/></svg>';
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

const chunksHtml = T.chunks.map((c, ci) => `<div class="ch" id="ch${ci}">` +
  c.words.map(wi => `<span class="w" id="w${wi}">${esc(T.words[wi].text)}</span>`).join(' ') + '</div>').join('');
const chip = (id, text) => `<div class="chip" id="${id}"><i>${CHECK}</i>${esc(text)}</div>`;
const SIZES = ['2,05 × 1,20 м', '2,05 × 0,90 м', '2,05 × 0,70 м'];
const PARTS = ['Коробка', 'Фигурный наличник', 'Сапалы замок', 'Топсалар'];
const STARS = [[700, 430, 1], [930, 300, 1.3], [820, 760, .8], [640, 1000, 1.1], [960, 1090, .9], [760, 1190, .7]];

const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&family=Lora:ital,wght@1,600&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
body{position:relative;font-family:Montserrat,sans-serif;color:#fff}
.a{position:absolute;opacity:0;will-change:transform}
#logo{left:50%;top:64px;margin-left:-160px;width:320px;padding:10px 22px;border-radius:28px;background:rgba(22,17,14,.55);box-shadow:0 8px 24px rgba(0,0,0,.25)}
#logo img{display:block;width:100%}
#subs{position:absolute;left:40px;right:40px;top:1316px;text-align:center}
.ch{position:absolute;left:0;right:0;top:0;opacity:0;font-weight:800;font-size:62px;line-height:1.22;letter-spacing:-.005em}
.w{display:inline-block;transform-origin:50% 70%;margin:0 .05em;
  text-shadow:0 0 2px #120d0a,3px 3px 0 #120d0a,-3px 3px 0 #120d0a,3px -3px 0 #120d0a,-3px -3px 0 #120d0a,0 4px 0 #120d0a,0 -4px 0 #120d0a,4px 0 0 #120d0a,-4px 0 0 #120d0a,0 10px 22px rgba(0,0,0,.55)}
.w.on{color:#FFD447}
.chip{position:absolute;display:inline-flex;align-items:center;gap:16px;background:#fff;color:#241d19;font-weight:800;font-size:44px;
  padding:14px 30px 14px 16px;border-radius:22px;box-shadow:0 14px 34px rgba(0,0,0,.28);opacity:0;white-space:nowrap}
.chip i{display:flex;width:52px;height:52px;border-radius:50%;background:#D93A2B;padding:9px}
.chip i svg{width:100%;height:100%}
#c1{left:44px;top:232px}#c2{left:44px;top:330px}
#szt{left:46px;top:226px;font-weight:900;font-size:30px;letter-spacing:.16em;text-shadow:0 2px 10px rgba(0,0,0,.6)}
.sz{position:absolute;left:44px;font-weight:800;font-size:44px;padding:12px 26px;border-radius:18px;background:rgba(24,18,15,.82);color:#fff;
  box-shadow:0 12px 28px rgba(0,0,0,.3);opacity:0;white-space:nowrap;transform-origin:0 50%;font-variant-numeric:tabular-nums}
.sz.on{background:#D93A2B}
#pc{position:absolute;left:50%;top:1150px}
.pc{left:0;top:0;transform-origin:50% 50%}
#sum{position:absolute;left:40px;right:40px;top:222px;display:flex;flex-wrap:wrap;justify-content:center;gap:14px}
#sum .chip{position:relative;font-size:38px;padding:10px 24px 10px 12px}
#sum .chip i{width:44px;height:44px;padding:7px}
#sweep{position:absolute;top:-300px;left:0;width:320px;height:2600px;opacity:0;transform-origin:0 0;
  background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.38) 50%,rgba(255,255,255,0))}
.st{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;opacity:0;filter:drop-shadow(0 0 10px rgba(255,236,170,.9))}
#dl{left:50%;top:236px;width:900px;margin-left:-450px;background:#D93A2B;border-radius:40px;padding:34px 30px 38px;text-align:center;
  box-shadow:12px 12px 0 #FFD447,0 30px 60px rgba(0,0,0,.35);overflow:hidden}
#dl .tr{width:170px;height:106px;margin:0 auto 18px}
#dl .l1{font-weight:800;font-size:46px;letter-spacing:.12em}
#dl .l2{font-weight:900;font-size:136px;line-height:1.02;color:#FFD447;text-shadow:0 6px 0 rgba(0,0,0,.18);display:inline-block}
#dl .l3{font-weight:700;font-size:48px}
#e_logo{left:50%;top:292px;width:800px;margin-left:-400px}
#e_logo img{width:100%;display:block}
#e_tag{left:0;right:0;top:640px;text-align:center;font-family:Lora,serif;font-style:italic;font-weight:600;font-size:58px;color:#f3ede4}
#e_bar{left:50%;top:752px;width:100px;height:5px;margin-left:-50px;background:#D93A2B;border-radius:3px}
#e_ph{left:0;right:0;top:796px;display:flex;justify-content:center;align-items:center;gap:22px;font-size:72px;font-weight:800}
#e_ph svg{width:82px;height:82px;padding:18px;border-radius:50%;background:#D93A2B;stroke:#fff;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#e_ad,#e_ig{left:0;right:0;display:flex;justify-content:center;align-items:center;gap:12px;font-size:40px}
#e_ad{top:928px;font-weight:600;color:#d6cec4}#e_ig{top:994px;font-weight:700;color:#f2c230}
#e_ad svg,#e_ig svg{width:42px;height:42px;fill:none;stroke-width:2;stroke:currentColor}
#e_cta{left:0;right:0;top:1100px;text-align:center}
#e_cta b{display:inline-block;font-size:40px;font-weight:800;background:#D93A2B;padding:18px 36px;border-radius:48px;box-shadow:8px 8px 0 #FFD447}
</style></head><body>
<div class="a" id="logo"><img src="file://${path.resolve(LOGO)}"></div>
${chip('c1', '08-лик МДФ').replace('class="chip"', 'class="chip a"')}
${chip('c2', 'Крашенный есик').replace('class="chip"', 'class="chip a"')}
<div class="a" id="szt">РАЗМЕРЛЕР</div>
${SIZES.map((s, i) => `<div class="sz" id="sz${i}" style="top:${282 + i * 92}px">${s}</div>`).join('')}
<div id="pc">${PARTS.map((p, i) => chip('pc' + i, p).replace('class="chip"', 'class="chip pc"')).join('')}</div>
<div id="sum">${PARTS.map((p, i) => chip('sm' + i, p)).join('')}</div>
<div id="sweep"></div>
${STARS.map((s, i) => `<div class="st" id="st${i}" style="left:${s[0]}px;top:${s[1]}px">${STAR}</div>`).join('')}
<div class="a" id="dl"><div class="tr">${TRUCK}</div><div class="l1">ҚАЛА ИШИНЕ</div><div class="l2">БИЙПУЛ</div><div class="l3">жеткерип беремиз</div></div>
<div class="a" id="e_logo"><img src="file://${path.resolve(LOGO)}"></div>
<div class="a" id="e_tag">Сапалы ҳәм беккем есиклер</div>
<div class="a" id="e_bar"></div>
<div class="a" id="e_ph">${PHONE}+998 90 897 33 77</div>
<div class="a" id="e_ad">${PIN}Нөкис · Ағаш базар</div>
<div class="a" id="e_ig">${IG}@neo_doors</div>
<div class="a" id="e_cta"><b>Қала ишине жеткериў — бийпул!</b></div>
<div id="subs">${chunksHtml}</div>
</body></html>`;

// everything below runs in the page: render(t) sets every element for time t
function setup(T) {
  const $ = id => document.getElementById(id);
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const back = u => { u = cl(u); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const out3 = u => 1 - Math.pow(1 - cl(u), 3);
  const sc = {}; T.scenes.forEach(s => sc[s.name] = s);
  const word = (text, after = 0) => T.words.find(w => w.text === text && w.t0 >= after);
  // in/out envelope: 0 before a, rises over fi, falls to 0 at b over fo
  const env = (t, a, b, fi = .3, fo = .25) => Math.min(cl((t - a) / fi), cl((b - t) / fo));
  const set = (el, o, tf) => { el.style.opacity = o; el.style.transform = tf || 'none'; };
  const popIn = (el, t, a, b, from = 'scale', fo = .25) => {
    const p = cl((t - a) / .45), o = Math.min(cl((t - a) / .18), cl((b - t) / fo));
    const k = back(p);
    const tf = from === 'left' ? `translateX(${(1 - k) * -520}px)` : from === 'down' ? `translateY(${(1 - k) * 60}px) scale(${.7 + .3 * k})` : `scale(${.5 + .5 * k})`;
    set(el, o, tf);
  };

  const W1 = word('08-лик'), W2 = word('крашенный');
  const SZ = [word('2,05×1,20,'), word('2,05×0,90'), word('2,05×0,70-лик')];
  const P0 = sc.parts.t0, PW = [word('коробка,', P0), word('наличник,', P0), word('замок', P0), word('топсаларын', P0)];
  PW[1] = word('фигурный', P0);
  const PS = word('қосып', PW[3].t0);
  const BW = word('көркине', sc.beauty.t0), BS = word('шырайын', sc.beauty.t0);
  const DQ = word('қала', sc.delivery.t0), DB = word('бийпул', sc.delivery.t0);
  const chunkEnd = T.chunks.map((c, i) => Math.min(i + 1 < T.chunks.length ? T.chunks[i + 1].t0 - .14 : 1e9, c.t1 + .75));

  window.render = t => {
    // logo badge: hidden in the close-ups and on the end card
    const lg = Math.max(env(t, -1, sc.parts.t0 + .1, .3, .3), env(t, sc.beauty.t0, sc.end.t0 + .1, .3, .3));
    set($('logo'), lg, `translateY(${(1 - out3(cl(t / .5))) * -30}px)`);
    // intro chips
    popIn($('c1'), t, W1.t0 - .05, sc.sizes.t0 + .1, 'left');
    popIn($('c2'), t, W2.t0 - .05, sc.sizes.t0 + .1, 'left');
    // sizes
    const sEnd = sc.parts.t0 + .1;
    set($('szt'), env(t, SZ[0].t0 - .5, sEnd), `translateY(${(1 - out3((t - SZ[0].t0 + .5) / .4)) * 20}px)`);
    let cur = -1; SZ.forEach((w, i) => { if (t >= w.t0 - .05) cur = i; });
    SZ.forEach((w, i) => {
      const el = $('sz' + i);
      popIn(el, t, w.t0 - .05, sEnd, 'left');
      el.classList.toggle('on', i === cur);
      if (i === cur) el.style.transform += ` scale(${1 + .06 * (1 - cl((t - w.t0) / .5))})`;
    });
    // parts: one chip per spoken part, then all four together
    PW.forEach((w, i) => {
      const nxt = i < 3 ? PW[i + 1].t0 - .05 : PS.t0 - .05;
      const el = $('pc' + i), p = back((t - w.t0 + .05) / .45);
      el.style.opacity = Math.min(cl((t - w.t0 + .05) / .15), cl((nxt + .15 - t) / .15));
      el.style.transform = `translateX(-50%) scale(${.6 + .4 * p})`;
      $('sm' + i).style.opacity = env(t, PS.t0 + i * .12, sc.parts.t1 + .1, .2, .25);
      $('sm' + i).style.transform = `scale(${.5 + .5 * back((t - PS.t0 - i * .12) / .45)})`;
    });
    // beauty: a light sweep across the door and sparkles
    const sw = (t - BW.t0) / 1.25;
    $('sweep').style.opacity = sw > 0 && sw < 1 ? Math.sin(sw * Math.PI) : 0;
    $('sweep').style.transform = `translateX(${-500 + sw * 1900}px) rotate(18deg)`;
    [...document.querySelectorAll('.st')].forEach((el, i) => {
      const u = (t - BS.t0 - i * .16) / .9, k = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
      el.style.opacity = k; el.style.transform = `scale(${.2 + .9 * k * (+el.dataset.s || 1)}) rotate(${u * 90}deg)`;
    });
    // free delivery badge
    const dl = $('dl'), dp = back((t - DQ.t0 + .25) / .5);
    dl.style.opacity = env(t, DQ.t0 - .25, sc.end.t0 + .1, .2, .3);
    dl.style.transform = `translateY(${(1 - dp) * -90}px) rotate(${-2.5 * dp}deg) scale(${.75 + .25 * dp})`;
    dl.querySelector('.tr').style.transform = `translateX(${(1 - out3((t - DQ.t0 + .1) / .8)) * -700}px)`;
    const pulse = cl((t - DB.t0) / .5);
    dl.querySelector('.l2').style.transform = `scale(${1 + .16 * Math.sin(pulse * Math.PI)})`;
    // end card
    const E = sc.end.t0;
    [['e_logo', .05, 'scale'], ['e_tag', .4, 'down'], ['e_bar', .55, 'scale'], ['e_ph', .7, 'down'], ['e_ad', .85, 'down'], ['e_ig', 1.0, 'down'], ['e_cta', 1.25, 'scale']]
      .forEach(([id, d, f]) => popIn($(id), t, E + d, 1e9, f));
    // subtitles: the chunk being spoken, each word pops in when it is said
    T.chunks.forEach((c, ci) => {
      const el = $('ch' + ci), a = c.t0 - .12, b = chunkEnd[ci];
      const fo = b < c.t1 + .7 ? .05 : .2;  // quick swap to the next line, slower fade at a sentence end
      const vis = t >= a && t < b;
      el.style.opacity = vis ? Math.min(cl((t - a) / .1), cl((b - t) / fo)) : 0;
      el.style.transform = vis ? `translateY(${(1 - out3((t - a) / .25)) * 24}px) scale(${.9 + .1 * back((t - a) / .3)})` : 'none';
      if (!vis) return;
      let on = -1; c.words.forEach(wi => { if (t >= T.words[wi].t0 - .04) on = wi; });
      c.words.forEach(wi => {
        const w = T.words[wi], s = $('w' + wi), act = wi === on && t < w.t1 + .25;
        s.classList.toggle('on', act);
        s.style.transform = act ? `translateY(${-8 * Math.sin(Math.PI * cl((t - w.t0 + .04) / .28))}px) scale(${1.03 + .03 * Math.sin(Math.PI * cl((t - w.t0 + .04) / .28))})` : 'none';
      });
    });
  };
  document.querySelectorAll('.st').forEach((el, i) => el.dataset.s = [1, 1.3, .8, 1.1, .9, .7][i]);
}

(async () => {
  const browser = await chromium.launch();
  const src = path.resolve(OUT, 'overlay.html');
  fs.writeFileSync(src, html);
  const n = Math.round(T.duration * T.fps);
  const frames = ONLY.length ? ONLY.map(Number) : [...Array(n).keys()];
  const LANES = ONLY.length ? 1 : 4;
  await Promise.all([...Array(LANES).keys()].map(async lane => {
    const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await pg.goto('file://' + src, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(setup, T);
    for (let k = lane; k < frames.length; k += LANES) {
      const f = frames[k];
      await pg.evaluate(t => window.render(t), f / T.fps);
      await pg.screenshot({ path: path.join(OUT, String(f).padStart(5, '0') + '.png'), omitBackground: true });
      if (lane === 0 && k % 200 === 0) console.error('overlay', f, '/', n);
    }
  }));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
