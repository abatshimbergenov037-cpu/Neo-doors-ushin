// node overlay.js timeline.json logo.png fonts_dir out_dir [only_frame ...]
// Draws the text animation layer as transparent 1080x1920 PNG frames: word-by-word subtitles,
// the kinetic headlines of every part, spec cards, the price, rings that follow the door's parts
// in the picture, and the end card. Fonts: @fontsource (Unbounded, Montserrat, Playfair Display) in fonts_dir.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [TL, LOGO, FONTS, OUT, ...ONLY] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(TL, 'utf8'));
fs.mkdirSync(OUT, { recursive: true });

const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const css = f => `<link rel="stylesheet" href="file://${path.resolve(FONTS, f)}">`;
const FONTCSS = ['unbounded/800.css', 'unbounded/900.css', 'montserrat/600.css', 'montserrat/700.css', 'montserrat/800.css',
  'playfair-display/700-italic.css'].map(css).join('');
const letters = (s, cls = '') => [...s].map(ch => ch === ' ' ? '<span class="sp"> </span>' : `<span class="lt ${cls}">${esc(ch)}</span>`).join('');

const ICON = {
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b130e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7v10M20 7v10M4 12h16M7 9.5L4 12l3 2.5M17 9.5l3 2.5-3 2.5"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b130e" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b130e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l8-8"/></svg>',
  trap: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b130e" stroke-width="2.2" stroke-linejoin="round"><path d="M7 5h10l3 14H4z"/><path d="M9.5 9h5l1.5 6.5H8z"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  ig: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  star: '<svg viewBox="0 0 40 40"><path d="M20 0C21.5 13 27 18.5 40 20 27 21.5 21.5 27 20 40 18.5 27 13 21.5 0 20 13 18.5 18.5 13 20 0z" fill="#fff"/></svg>',
};
const SPECS = [['ruler', 'Qalıńlıǵı', '<b id="n38">38</b> mm'], ['layers', 'Materialı', 'MDF 0,8'],
  ['leaf', 'Qaplaması', 'Ekoshpon'], ['trap', 'Qaptalları', 'Trapeciya stili']];
const PARTS = ['Korobka', 'Nalichnik', 'Magnit zamok', 'Ruchka', '3 topsa'];
const RINGS = ['moulding', 'frame', 'casing', 'handle', 'hinge1', 'hinge2', 'hinge3'];
const STARS = [[300, 520, 1], [820, 420, 1.3], [760, 900, .8], [250, 1040, 1.1], [880, 1180, .9], [420, 760, .7]];

const chunksHtml = T.chunks.map((c, ci) => `<div class="ch" id="ch${ci}">` +
  c.words.map(wi => `<span class="w" id="w${wi}">${esc(T.words[wi].text)}</span>`).join(' ') + '</div>').join('');

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">${FONTCSS}
<style>
*{box-sizing:border-box;margin:0}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
body{position:relative;font-family:Montserrat,sans-serif;color:#fff}
.a{position:absolute;opacity:0}
.gold:not(.line),.gold .lt{background:linear-gradient(180deg,#FFF6D2 0%,#F7D676 38%,#D9A63E 70%,#A8742A 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
#shade_t{position:absolute;left:0;right:0;top:0;height:640px;background:linear-gradient(180deg,rgba(12,8,6,.62),rgba(12,8,6,0))}
#shade_b{position:absolute;left:0;right:0;bottom:0;height:820px;background:linear-gradient(0deg,rgba(12,8,6,.82) 0%,rgba(12,8,6,.55) 45%,rgba(12,8,6,0))}
#dim{position:absolute;inset:0;background:#0b0806;opacity:0}
#logo{left:50%;top:58px;width:300px;margin-left:-150px;filter:drop-shadow(0 8px 18px rgba(0,0,0,.45))}
#logo img,#e_logo img{display:block;width:100%}
/* subtitles */
#subs{position:absolute;left:30px;right:30px;top:1404px;height:120px}
.ch{position:absolute;left:0;right:0;top:0;opacity:0;text-align:center;white-space:nowrap;font-weight:800;font-size:66px;line-height:1.2}
.w{display:inline-block;transform-origin:50% 70%;margin:0 .04em;
  text-shadow:0 0 2px #120d0a,3px 3px 0 #120d0a,-3px 3px 0 #120d0a,3px -3px 0 #120d0a,-3px -3px 0 #120d0a,0 4px 0 #120d0a,0 -4px 0 #120d0a,4px 0 0 #120d0a,-4px 0 0 #120d0a,0 12px 26px rgba(0,0,0,.6)}
.w.on{color:#FFD447}
/* kinetic lines: letters rise out of a mask */
.line{position:absolute;left:0;right:0;text-align:center;white-space:nowrap;overflow:hidden;padding:.06em 0 .12em}
.lt,.sp{display:inline-block;will-change:transform}.sp{width:.3em}
#h_prem{top:548px;font-family:Unbounded;font-weight:900;font-size:142px;letter-spacing:.01em;filter:drop-shadow(0 10px 24px rgba(0,0,0,.5))}
#h_kor{top:742px;font-family:'Playfair Display';font-style:italic;font-weight:700;font-size:112px;text-shadow:0 8px 26px rgba(0,0,0,.55)}
#h_bar{position:absolute;left:50%;top:736px;height:6px;width:420px;margin-left:-210px;border-radius:3px;background:linear-gradient(90deg,rgba(247,214,118,0),#F7D676,rgba(247,214,118,0));transform:scaleX(0)}
/* glass cards */
.card{position:absolute;opacity:0;background:rgba(20,14,10,.74);border:2px solid rgba(247,214,118,.38);border-radius:28px;box-shadow:0 18px 40px rgba(0,0,0,.35)}
.lab{font-weight:700;font-size:27px;letter-spacing:.2em;text-transform:uppercase;color:#F7D676}
#o_badge{left:44px;top:236px;padding:22px 34px 26px 30px}
#o_badge .row{display:flex;align-items:center;gap:20px;margin-top:10px}
.flag{width:62px;height:42px;border-radius:7px;overflow:hidden;box-shadow:0 0 0 2px rgba(255,255,255,.5)}
.flag i{display:block;height:33.4%}
#o_badge .big{font-family:Unbounded;font-weight:800;font-size:58px;line-height:1}
#o_badge .it{font-family:'Playfair Display';font-style:italic;font-weight:700;font-size:48px;margin-top:8px;color:#fff6e6}
.ring{position:absolute;left:0;top:0;width:0;height:0;opacity:0}
.ring svg{position:absolute;left:-110px;top:-110px;width:220px;height:220px;overflow:visible}
.ring .pulse{position:absolute;left:-90px;top:-90px;width:180px;height:180px;border-radius:50%;border:4px solid #FFD447}
#o_lab{padding:16px 28px 20px;max-width:560px}
#o_lab .big{font-family:Unbounded;font-weight:900;font-size:56px;line-height:1.05}
#o_lead{position:absolute;left:0;top:0;height:4px;background:#FFD447;transform-origin:0 50%;opacity:0;border-radius:2px;box-shadow:0 0 10px rgba(0,0,0,.4)}
.spec{left:44px;display:flex;align-items:center;gap:22px;padding:16px 34px 18px 18px;min-width:560px}
.spec .ic{width:84px;height:84px;border-radius:50%;background:linear-gradient(180deg,#FFE79A,#E2B14E);padding:17px;flex:none}
.spec .ic svg{width:100%;height:100%}
.spec .val{font-family:Unbounded;font-weight:800;font-size:52px;line-height:1.05;margin-top:4px;white-space:nowrap}
.spec .val b{font-weight:900;color:#FFD447}
.spec.on{border-color:#FFD447;background:rgba(36,24,14,.84)}
#c_badge{left:50%;top:300px;display:flex;align-items:center;gap:22px;padding:18px 40px 18px 18px;border-radius:60px;background:#fff;color:#21170f;
  font-weight:800;font-size:52px;white-space:nowrap;box-shadow:0 18px 40px rgba(0,0,0,.35)}
#c_badge i{display:flex;width:80px;height:80px;border-radius:50%;background:#2f8fd8;padding:15px}
#c_badge i svg{width:100%;height:100%}
#sweep{position:absolute;top:-400px;left:0;width:360px;height:2800px;opacity:0;transform-origin:0 0;
  background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,250,235,.45) 50%,rgba(255,255,255,0))}
.st{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;opacity:0;filter:drop-shadow(0 0 12px rgba(255,236,170,.95))}
#p_tease1{top:560px;font-family:Unbounded;font-weight:900;font-size:112px;text-shadow:0 10px 30px rgba(0,0,0,.5)}
#p_tease2{top:712px;font-family:Unbounded;font-weight:900;font-size:132px;filter:drop-shadow(0 10px 26px rgba(0,0,0,.5))}
#p_card{left:50%;top:520px;width:860px;margin-left:-430px;padding:30px 20px 34px;text-align:center;background:#D93A2B;border-radius:44px;
  box-shadow:14px 14px 0 #FFD447,0 30px 60px rgba(0,0,0,.4);transform-origin:50% 0}
#p_card .l1{font-weight:800;font-size:40px;letter-spacing:.22em}
#p_card .num{font-family:Unbounded;font-weight:900;font-size:124px;line-height:1.1;color:#FFD447;white-space:nowrap;font-variant-numeric:tabular-nums;text-shadow:0 6px 0 rgba(0,0,0,.18)}
#p_card .l3{font-family:Unbounded;font-weight:800;font-size:54px;letter-spacing:.06em}
#parts{position:absolute;left:30px;right:30px;top:1112px;display:flex;flex-wrap:wrap;justify-content:center;gap:16px 16px}
.chip{display:inline-flex;align-items:center;gap:14px;background:#fff;color:#21170f;font-weight:800;font-size:42px;padding:12px 30px 12px 12px;border-radius:24px;
  box-shadow:0 14px 30px rgba(0,0,0,.3);opacity:0;white-space:nowrap}
.chip i{display:flex;width:54px;height:54px;border-radius:50%;background:#D93A2B;padding:9px}
.chip i svg{width:100%;height:100%}
.chip.on{background:#FFD447}
#k_d{top:500px;font-family:'Playfair Display';font-style:italic;font-weight:700;font-size:100px;text-shadow:0 8px 26px rgba(0,0,0,.6)}
#k_m{top:640px;font-family:Unbounded;font-weight:900;font-size:128px;filter:drop-shadow(0 10px 26px rgba(0,0,0,.55))}
#k_ph{left:50%;top:860px;display:flex;align-items:center;gap:22px;padding:16px 44px 16px 16px;border-radius:70px;background:#fff;color:#21170f;
  font-weight:800;font-size:66px;white-space:nowrap;box-shadow:0 18px 40px rgba(0,0,0,.4)}
#k_ph i{display:flex;width:96px;height:96px;border-radius:50%;background:#D93A2B;padding:22px}
#k_ph i svg{width:100%;height:100%;fill:#fff}
#k_pulse{position:absolute;left:0;top:0;width:96px;height:96px;border-radius:50%;border:5px solid #D93A2B;opacity:0}
#e_bg{position:absolute;inset:0;opacity:0;background:radial-gradient(120% 80% at 50% 40%,rgba(42,30,22,.9),rgba(10,7,5,.97))}
#e_logo{left:50%;top:430px;width:820px;margin-left:-410px}
#e_tag{left:0;right:0;top:770px;text-align:center;font-family:'Playfair Display';font-style:italic;font-weight:700;font-size:64px;color:#f3ede4}
#e_bar{left:50%;top:880px;width:120px;height:6px;margin-left:-60px;background:#D93A2B;border-radius:3px}
#e_ph{left:0;right:0;top:930px;display:flex;justify-content:center;align-items:center;gap:22px;font-size:76px;font-weight:800}
#e_ph svg{width:92px;height:92px;padding:20px;border-radius:50%;background:#D93A2B;fill:#fff}
#e_ad,#e_ig{left:0;right:0;display:flex;justify-content:center;align-items:center;gap:14px;font-size:44px}
#e_ad{top:1074px;font-weight:600;color:#ddd4c8}#e_ig{top:1146px;font-weight:700;color:#F7D676}
#e_ad svg,#e_ig svg{width:46px;height:46px;fill:none;stroke-width:2;stroke:currentColor}
#e_cta{left:0;right:0;top:1262px;text-align:center}
#e_cta b{display:inline-block;font-size:46px;font-weight:800;background:#D93A2B;padding:20px 44px;border-radius:52px;box-shadow:8px 8px 0 #FFD447}
</style></head><body>
<div id="shade_t"></div><div id="shade_b"></div><div id="dim"></div>
<div id="sweep"></div>
${STARS.map((s, i) => `<div class="st" id="st${i}" style="left:${s[0]}px;top:${s[1]}px" data-s="${s[2]}">${ICON.star}</div>`).join('')}
<div class="a" id="logo"><img src="file://${path.resolve(LOGO)}"></div>

<div class="line gold" id="h_prem">${letters('PREMIUM')}</div>
<div id="h_bar"></div>
<div class="line" id="h_kor">${letters('kórinis')}</div>

<div class="card" id="o_badge"><div class="lab">Islep shıǵarılǵan</div>
  <div class="row"><div class="flag"><i style="background:#fff"></i><i style="background:#1c57a5"></i><i style="background:#d52b1e"></i></div><div class="big">Rossiya</div></div>
  <div class="it">«Portika» zavodı</div></div>
${RINGS.map(r => `<div class="ring" id="r_${r}"><div class="pulse"></div><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="84" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="12"/><circle class="arc" cx="110" cy="110" r="84" fill="none" stroke="#FFD447" stroke-width="7" stroke-linecap="round" transform="rotate(-90 110 110)" stroke-dasharray="528" stroke-dashoffset="528"/><circle cx="110" cy="110" r="9" fill="#FFD447"/></svg></div>`).join('')}
<div id="o_lead"></div>
<div class="card" id="o_lab"><div class="lab">Sırtına shıǵıp turatuǵın</div><div class="big gold">SHTAPIKLER</div></div>

${SPECS.map(([ic, l, v], i) => `<div class="card spec" id="sp${i}" style="top:${232 + i * 142}px"><div class="ic">${ICON[ic]}</div><div><div class="lab">${esc(l)}</div><div class="val">${v}</div></div></div>`).join('')}

<div class="a" id="c_badge"><i>${ICON.drop}</i>Ańsat tazalanadı</div>

<div class="line" id="p_tease1">${letters('ENDI EŃ')}</div>
<div class="line gold" id="p_tease2">${letters('QIZIǴI…')}</div>
<div class="a" id="p_card"><div class="l1">BAR-JOǴI</div><div class="num" id="p_num">2 000 000</div><div class="l3">SOM</div></div>
<div id="parts">${PARTS.map((p, i) => `<div class="chip" id="pt${i}"><i>${ICON.check}</i>${esc(p)}</div>`).join('')}</div>

<div class="line" id="k_d">${letters('Dúkanımızǵa')}</div>
<div class="line gold" id="k_m">${letters('MARHABAT!')}</div>
<div class="a" id="k_ph"><i>${ICON.phone}</i>+998 90 897 33 77</div>
<div id="k_pulse"></div>

<div id="e_bg"></div>
<div class="a" id="e_logo"><img src="file://${path.resolve(LOGO)}"></div>
<div class="a" id="e_tag">Sapalı hám sánli esikler</div>
<div class="a" id="e_bar"></div>
<div class="a" id="e_ph">${ICON.phone}+998 90 897 33 77</div>
<div class="a" id="e_ad">${ICON.pin}Nókis · Aǵash bazar</div>
<div class="a" id="e_ig">${ICON.ig}@neo_doors</div>
<div class="a" id="e_cta"><b>Dúkanımızǵa marhabat!</b></div>
<div id="subs">${chunksHtml}</div>
</body></html>`;

// runs in the page: render(t) sets every element for time t
function setup(T) {
  const $ = id => document.getElementById(id);
  const M = T.marks, FPS = T.fps;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const back = u => { u = cl(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const out3 = u => 1 - Math.pow(1 - cl(u), 3);
  const io = u => .5 - .5 * Math.cos(Math.PI * cl(u));
  const env = (t, a, b, fi = .3, fo = .25) => Math.min(cl((t - a) / fi), cl((b - t) / fo));
  const set = (el, o, tf) => { el.style.opacity = o; el.style.transform = tf || 'none'; };
  const popIn = (el, t, a, b, from = 'scale', fo = .25, base = '') => {
    const p = back((t - a) / .45), o = Math.min(cl((t - a) / .16), cl((b - t) / fo));
    const tf = from === 'left' ? `translateX(${(1 - p) * -620}px)` : from === 'down' ? `translateY(${(1 - p) * 70}px) scale(${.7 + .3 * p})` : `scale(${.4 + .6 * p})`;
    set(el, o, base + ' ' + tf);
  };
  // letters rise one after another; the whole line leaves at b
  const rise = (el, t, a, b, stag = .045, fo = .25) => {
    const ls = el.querySelectorAll('.lt,.sp');
    el.style.opacity = t < a - .01 || t > b ? 0 : 1;
    const k = cl((t - b + fo) / fo);
    el.style.transform = `scale(${1 + .12 * k})`;
    el.style.filter = (el.classList.contains('gold') ? 'drop-shadow(0 10px 24px rgba(0,0,0,.5)) ' : '') + `blur(${k * 10}px)`;
    el.style.opacity = t < a - .01 ? 0 : 1 - k;
    ls.forEach((s, i) => { const p = out3((t - a - i * stag) / .5); s.style.transform = `translateY(${(1 - p) * 115}%) rotate(${(1 - p) * 8}deg)`; });
  };
  const track = (name, t) => {
    const tr = T.tracks[name], f = Math.round(t * FPS) - tr.f0;
    return tr.pts[Math.max(0, Math.min(tr.pts.length - 1, f))];
  };
  const ring = (name, t, a, b) => {
    const el = $('r_' + name), [x, y] = track(name, t);
    const inside = y > 150 && y < 1780 && x > 40 && x < 1040;
    const o = inside ? env(t, a, b, .15, .2) : 0;
    el.style.opacity = o; el.style.transform = `translate(${x}px,${y}px) scale(${.6 + .4 * back((t - a) / .4)})`;
    el.querySelector('.arc').style.strokeDashoffset = 528 * (1 - out3((t - a) / .55));
    const pu = ((t - a) % 1.1) / 1.1;
    el.querySelector('.pulse').style.opacity = t > a + .4 ? .7 * (1 - pu) : 0;
    el.querySelector('.pulse').style.transform = `scale(${.9 + .7 * pu})`;
    return [x, y, o];
  };
  const chunkEnd = T.chunks.map((c, i) => Math.min(i + 1 < T.chunks.length ? T.chunks[i + 1].t0 - .14 : 1e9, c.t1 + .75));
  // long lines shrink to fit
  T.chunks.forEach((c, i) => { const el = $('ch' + i); if (el.scrollWidth > 1010) el.style.fontSize = (66 * 1010 / el.scrollWidth) + 'px'; });
  const sweep = (t, a, dur = 1.15) => {
    const u = (t - a) / dur;
    $('sweep').style.opacity = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
    $('sweep').style.transform = `translateX(${-520 + u * 2000}px) rotate(18deg)`;
  };
  const stars = (t, a) => document.querySelectorAll('.st').forEach((el, i) => {
    const u = (t - a - i * .14) / .9, k = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
    el.style.opacity = k; el.style.transform = `scale(${.2 + .9 * k * +el.dataset.s}) rotate(${u * 90}deg)`;
  });
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  window.render = t => {
    const E = M.end;
    // frame furniture
    $('shade_b').style.opacity = 1 - cl((t - E) / .4);
    $('shade_t').style.opacity = 1 - cl((t - E) / .4);
    set($('logo'), env(t, .25, E, .4, .3), `translateY(${(1 - out3((t - .25) / .6)) * -40}px)`);

    // 1. hook
    rise($('h_prem'), t, M.premium - .08, M.origin - .05, .05, .3);
    rise($('h_kor'), t, M.korinis - .06, M.origin - .05, .035, .3);
    $('h_bar').style.transform = `scaleX(${out3((t - M.premium - .3) / .6) * (1 - cl((t - M.origin + .3) / .3))})`;

    // 2. origin: badge, the ring on a moulding with its label, sparkles on "premium"
    popIn($('o_badge'), t, M.rossiya - .12, M.sirtina - .02, 'left', .2);
    const [rx, ry, ro] = ring('moulding', t, M.sirtina + .25, M.esikke - .02);
    const lab = $('o_lab'), la = M.shtapik - .2, lb = M.esikke - .02;
    const lx = Math.min(rx + 150, 1080 - 44 - lab.offsetWidth), ly = ry - 260;
    lab.style.left = lx + 'px'; lab.style.top = ly + 'px';
    popIn(lab, t, la, lb, 'down', .2);
    const lead = $('o_lead'), x2 = lx + 40, y2 = ly + lab.offsetHeight;
    const dx = x2 - rx, dy = y2 - ry, len = Math.hypot(dx, dy) - 90;
    lead.style.left = (rx + dx / Math.hypot(dx, dy) * 90) + 'px'; lead.style.top = (ry + dy / Math.hypot(dx, dy) * 90) + 'px';
    lead.style.width = Math.max(0, len) + 'px';
    lead.style.opacity = Math.min(ro, env(t, la, lb, .15, .2));
    lead.style.transform = `rotate(${Math.atan2(dy, dx)}rad) scaleX(${out3((t - la) / .35)})`;

    // 3. specs
    const SA = [M.qalin, M.mdf, M.ekoshpon, M.trapeciya];
    let cur = -1; SA.forEach((a, i) => { if (t >= a - .1) cur = i; });
    SA.forEach((a, i) => {
      const el = $('sp' + i), out = M.clean - .05 - (3 - i) * .06;
      popIn(el, t, a - .1, out, 'left', .25);
      el.classList.toggle('on', i === cur);
    });
    $('n38').textContent = Math.round(38 * out3((t - M.n38 + .1) / .7));

    // 4. easy to clean: badge, a light sweep over the door, sparkles
    popIn($('c_badge'), t, M.kir - .05, M.price - .1, 'scale', .25, 'translateX(-50%)');
    const sw = [[M.premium2 - .1, 1.2], [M.surtip - .1, 1.15]].find(([a, d]) => t >= a && t <= a + d);
    sweep(t, sw ? sw[0] : -9, sw ? sw[1] : 1);
    stars(t, t < M.clean ? M.premium2 + .25 : M.surtip + .5);

    // 5. price: teaser, the price slams in and counts up, then rides to the top; parts are ticked off as they are named
    $('dim').style.opacity = t < M.price ? 0 : .58 * env(t, M.endi - .1, M.korobka, .4, .5) + .18 * env(t, M.korobka - .2, M.cta + .1, .3, .3);
    rise($('p_tease1'), t, M.endi - .06, M.barjogi - .12, .05, .2);
    rise($('p_tease2'), t, M.endi + .55, M.barjogi - .12, .05, .2);
    const card = $('p_card'), cp = back((t - M.barjogi + .12) / .5);
    const up = io((t - M.korobka + .25) / .5), pulse = Math.sin(Math.PI * cl((t - M.qosip) / .6));
    card.style.opacity = env(t, M.barjogi - .12, M.cta - .02, .12, .25) * (1 - env(t, M.ham, M.qosip, .2, .2));  // out of the way of the hinge rings
    card.style.transform = `translateY(${up * -300}px) scale(${(1.6 - .6 * cp) * (1 - .4 * up) * (1 + .1 * pulse)}) rotate(${-2 * cp * (1 - up)}deg)`;
    $('p_num').textContent = fmt(2000000 * out3((t - M.barjogi) / Math.max(.4, M.million_end - M.barjogi)));
    const PA = [M.korobka, M.nalichnik, M.magnit, M.ruchka, M.topsa];
    PA.forEach((a, i) => {
      const el = $('pt' + i);
      popIn(el, t, a - .1, M.cta - .02, 'down', .25);
      el.classList.toggle('on', t >= a - .1 && t < (i < 4 ? PA[i + 1] - .1 : M.qosip));
      if (t > M.qosip) el.style.transform += ` scale(${1 + .08 * Math.sin(Math.PI * cl((t - M.qosip - i * .07) / .45))})`;
    });
    ring('frame', t, M.korobka + .05, M.nalichnik - .02);
    ring('casing', t, M.nalichnik + .05, M.magnit - .02);
    ring('handle', t, M.magnit + .05, M.ham - .02);
    ['hinge1', 'hinge2', 'hinge3'].forEach((h, i) => ring(h, t, M.ham + .1 + i * .25, M.qosip - .02));

    // 6. call to action
    rise($('k_d'), t, M.dukan - .08, M.tomendegi - .1, .03, .25);
    rise($('k_m'), t, M.marhabat - .06, M.tomendegi - .1, .05, .25);
    popIn($('k_ph'), t, M.tomendegi - .1, E + .05, 'scale', .2, 'translateX(-50%)');
    const kp = $('k_ph'), kpu = ((t - M.tomendegi) % 1.2) / 1.2;
    const pr = kp.getBoundingClientRect();
    const kpl = $('k_pulse'); kpl.style.left = (pr.left + 16 * pr.width / kp.offsetWidth) + 'px'; kpl.style.top = (pr.top + 16 * pr.height / kp.offsetHeight) + 'px';
    kpl.style.opacity = t > M.tomendegi + .3 && t < E ? .8 * (1 - kpu) : 0; kpl.style.transform = `scale(${1 + .8 * kpu})`;

    // end card
    $('e_bg').style.opacity = cl((t - E) / .45);
    [['e_logo', .1, 'scale'], ['e_tag', .45, 'down'], ['e_bar', .6, 'scale'], ['e_ph', .75, 'down'], ['e_ad', .9, 'down'], ['e_ig', 1.05, 'down'], ['e_cta', 1.3, 'scale']]
      .forEach(([id, d, f]) => popIn($(id), t, E + d, 1e9, f));

    // subtitles: the line being spoken, each word lights up as it is said
    T.chunks.forEach((c, ci) => {
      const el = $('ch' + ci), a = c.t0 - .12, b = chunkEnd[ci];
      const fo = b < c.t1 + .7 ? .05 : .2;
      const vis = t >= a && t < b;
      el.style.opacity = vis ? Math.min(cl((t - a) / .1), cl((b - t) / fo)) : 0;
      el.style.transform = vis ? `translateY(${(1 - out3((t - a) / .25)) * 26}px) scale(${.9 + .1 * back((t - a) / .3)})` : 'none';
      if (!vis) return;
      let on = -1; c.words.forEach(wi => { if (t >= T.words[wi].t0 - .04) on = wi; });
      c.words.forEach(wi => {
        const w = T.words[wi], s = $('w' + wi), act = wi === on && t < w.t1 + .25;
        const k = Math.sin(Math.PI * cl((t - w.t0 + .04) / .28));
        s.classList.toggle('on', act);
        s.style.transform = act ? `translateY(${-9 * k}px) scale(${1.03 + .04 * k})` : 'none';
      });
    });
  };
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
