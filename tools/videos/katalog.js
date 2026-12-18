/* Neo Doors — tolıq katalog bir videoda: barlıq 71 esik, muzıka menen (1080×1920).
 *
 *   node tools/videos/katalog.js   → videolar/neo-doors-katalog.mp4 (shama menen 2 min 43 s)
 *
 * Taktke saylanǵan (120 BPM, 1 takt = 2 s):
 *   muqaba (2 takt) → hár seriyanıń bası (1 takt: atı, model sanı, súwretler)
 *   → hár esik (1 takt: esik tolıq, kamera tutqaǵa qaray jaqınlasadı) → juwmaqlawshı kadr.
 * Seriya hám juwmaqlawshı kadr aldında «whoosh», seriya taktında muzıka «dem aladı».
 * Kerek: make.js penen birdey (Node + Playwright, Python 3 + Pillow + numpy + scipy + pyloudnorm, ffmpeg).
 */
const L = require('./lib');
const { fs, path, pad, esc, W, H, IT, HANDLES, SER } = L;

const OUT = path.join(L.ROOT, 'videolar');
const TMP = path.join(OUT, '.katalog');
const MP4 = path.join(OUT, 'neo-doors-katalog.mp4');
const BAR = 2, SLIDE = 0.4, PARTS = 3;

const HEAD = (right) => `<div class="hd">NEO DOORS<i>/</i>${right}</div>`;
const HEAD_CSS = `.hd{position:absolute;top:168px;left:0;right:0;text-align:center;font-weight:800;font-size:25px;letter-spacing:.22em;color:#C4362A}
.hd i{font-style:normal;color:#c9b9ab;margin:0 .8em}
h1{position:absolute;left:40px;right:40px;text-align:center;font-family:'Playfair Display',serif;font-style:italic;font-weight:500;color:#2a2420;white-space:nowrap;line-height:1.1;font-variant-numeric:lining-nums}
.sub{position:absolute;left:40px;right:40px;text-align:center;font-size:34px;font-weight:600;color:#6c635b}`;
const img = i => L.fileUrl(i.img);
const byN = n => IT.find(i => i.n === n);

const intro = L.page(`${HEAD('KATALOG 2026')}
<h1 style="top:212px;font-size:108px">Esikler katalogı</h1>
<div class="sub" style="top:358px">${IT.length} model · sirtqi hám ishki esikler</div>
<div class="c l" style="background-image:url('${img(byN(1))}')"></div>
<div class="c r" style="background-image:url('${img(byN(32))}')"></div>
<div class="c m" style="background-image:url('${img(byN(19))}')"></div>
<div class="ft">Nókis · Aǵash Bazar<b>·</b>${L.PHONE}</div>`, `${HEAD_CSS}
.c{position:absolute;background:center/cover no-repeat;border-radius:26px;box-shadow:0 36px 70px rgba(60,40,25,.32),0 10px 22px rgba(60,40,25,.2)}
.m{left:300px;top:470px;width:480px;height:850px}
.l{left:70px;top:620px;width:340px;height:520px;transform:rotate(-7deg)}
.r{right:70px;top:620px;width:340px;height:520px;transform:rotate(7deg)}
.ft{position:absolute;top:1380px;left:0;right:0;text-align:center;font-size:31px;font-weight:700;color:#4a423c}
.ft b{color:#D93A2B;margin:0 .5em}`);

const section = (title, label, list) => {
  const show = list.slice(0, 6);
  const cols = show.length === 4 ? 2 : 3;
  return L.page(`${HEAD('KATALOG')}
<div class="lb">${esc(label)}</div>
<h1 id="t" style="top:282px;font-size:104px">${esc(title)}</h1>
<div class="sub" style="top:418px">${list.length} model</div>
<div class="g" style="grid-template-columns:repeat(${cols},270px)">${show.map(i =>
    `<div class="c" style="background-image:url('${img(i)}')"><span>${esc(i.code)}</span></div>`).join('')}</div>`, `${HEAD_CSS}
.lb{position:absolute;top:236px;left:0;right:0;text-align:center;font-size:24px;font-weight:800;letter-spacing:.18em;color:#9a8f86;text-transform:uppercase}
.g{position:absolute;top:510px;left:0;right:0;display:grid;justify-content:center;gap:22px}
.c{position:relative;height:390px;border-radius:22px;background:center/cover no-repeat;overflow:hidden;box-shadow:0 22px 44px rgba(60,40,25,.28),0 6px 14px rgba(60,40,25,.18)}
.c span{position:absolute;left:0;right:0;bottom:0;padding:40px 14px 12px;font-size:23px;font-weight:700;color:#fff;
  background:linear-gradient(180deg,transparent,rgba(0,0,0,.62));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`);
};

function chunkEncode(jf, first, last, out) {
  return L.run('bash', ['-c', `python3 '${path.join(__dirname, 'compose.py')}' '${jf}' ${first} ${last} | ffmpeg -y -v error ` +
    `-f rawvideo -pix_fmt rgb24 -s ${W}x${H} -r ${L.FPS} -i pipe:0 -vf scale=out_color_matrix=bt709,format=yuv420p ` +
    `-c:v libx264 -preset slow -crf 20 -profile:v high -g ${L.FPS * 2} -colorspace bt709 -color_primaries bt709 -color_trc bt709 '${out}'`]);
}

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  fs.mkdirSync(path.join(OUT, 'p'), { recursive: true });
  const T = f => path.join(TMP, f);

  const b = await L.chromium.launch({ args: ['--allow-file-access-from-files'] });
  const pg = await b.newPage({ deviceScaleFactor: 1 });
  const common = await L.commonLayers(pg, T);

  const scenes = [], bars = [], whoosh = [];
  const masks = {};
  const at = bar => Math.max(0, bar * BAR - SLIDE); // a slide ends on the downbeat of its bar

  scenes.push({ kind: 'title', start: 0, ribbon: 0, over: await L.shot(pg, intro, T('intro.png'), W, H, true) });
  bars.push('intro', 'intro');

  for (const [gi, [k, title, list]] of L.groups(IT).entries()) {
    const label = k === 'sirtqi' ? 'Bólim 1' : `Bólim ${gi + 1} · ishki esikler`;
    const s = { kind: 'title', start: at(bars.length), ribbon: 300 * scenes.length,
      over: await L.shot(pg, section(title, label, list), T(`s-${k}.png`), W, H, true) };
    scenes.push(s);
    whoosh.push(s.start + 0.05);
    bars.push('section');
    for (const i of list) {
      const { card, full } = L.card1Of(i);
      const [hx, hy] = HANDLES[i.n];
      if (!masks[card[2]]) masks[card[2]] = await L.shot(pg, L.mask(card[2], card[3]), T(`m-${card[2]}.png`), card[2], card[3]);
      scenes.push({ kind: 'door', start: at(bars.length), photo: path.join(L.ROOT, i.img), card, mask: masks[card[2]],
        ribbon: 170 * i.n,
        over: await L.shot(pg, L.over(i, card, i.code, L.cap1(i)), T(`d-${pad(i.n)}.png`), W, H, true),
        cam: { from: [0.5, 0.48, full / 1.01], to: [0.5 + 0.55 * (hx - 0.5), 0.48 + 0.55 * (hy - 0.48), full / 1.4], len: BAR + SLIDE } });
      bars.push('door');
      process.stdout.write('.');
    }
  }
  const end = { kind: 'end', start: at(bars.length) };
  scenes.push(end);
  whoosh.push(end.start + 0.05);
  bars.push('door', 'final');
  await b.close();

  const duration = bars.length * BAR + 0.6;
  const plan = T('plan.json'), music = T('music.wav'), jf = T('job.json');
  fs.writeFileSync(plan, JSON.stringify({ bars, whoosh, duration }));
  fs.writeFileSync(jf, JSON.stringify({ duration, slide: SLIDE, common, scenes }));
  await L.run('python3', [path.join(__dirname, 'music.py'), music, plan]);
  console.log(`\n${scenes.length} sahna, ${bars.length} takt, ${duration} s`);

  // draw the frames in PARTS processes at once, then join the parts and add the music
  const frames = Math.round(duration * L.FPS);
  const step = Math.ceil(frames / PARTS / (L.FPS * 2)) * L.FPS * 2; // parts start on a keyframe
  const parts = [];
  for (let f = 0; f < frames; f += step) parts.push([f, Math.min(frames, f + step), T(`part${parts.length}.mp4`)]);
  await Promise.all(parts.map(([a, z, o]) => chunkEncode(jf, a, z, o)));
  fs.writeFileSync(T('parts.txt'), parts.map(p => `file '${p[2]}'`).join('\n'));
  await L.run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', T('parts.txt'), '-i', music,
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-t', String(duration), '-movflags', '+faststart', MP4]);
  await L.poster(MP4, path.join(OUT, 'p', 'katalog.jpg'), 1.0);
  L.writePage(OUT);
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`${path.relative(L.ROOT, MP4)}: ${(fs.statSync(MP4).size / 1048576).toFixed(1)} MB`);
})().catch(e => { console.error(e); process.exit(1); });
