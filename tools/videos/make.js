/* Neo Doors — hár bir esik ushın vertikal video (1080×1920, Reels / Stories), muzıka menen.
 *
 *   node tools/videos/make.js          → 71 videonıń hámmesi
 *   node tools/videos/make.js 1 19 32  → tek usı esikler
 *
 * Kerek: Node + Playwright (Chromium), Python 3 + Pillow + numpy + scipy + pyloudnorm,
 * ffmpeg (libx264, aac), internet (Google Fonts).
 * Nátiyje: videolar/neo-doors-NN.mp4, videolar/p/NN.jpg (poster), videolar/index.html.
 *
 * Video (10 s): 1) esik tolıq — ashıq fon, qızıl lenta, kursiv atama; 2) tutqası jaqınnan;
 * 3) qara juwmaqlawshı kadr — logotip, telefon, katalog. Sahnalar ońnan shepke jılısıp almasadı.
 * Kadrlardı compose.py jıynaydı, muzıkanı music.py jazadı (óz muzıkamız, basqa trek joq),
 * tutqalardıń ornı handles.json faylında. Barlıq esikler bir videoda: katalog.js.
 */
const L = require('./lib');
const { fs, path, pad, W, H, CARD_Y, CARD_H, CARD2_W, IT, HANDLES } = L;

const OUT = path.join(L.ROOT, 'videolar');
const TMP = path.join(OUT, '.layers');
const DUR = 10;

(async () => {
  const want = process.argv.slice(2).map(Number).filter(Boolean);
  const items = want.length ? IT.filter(i => want.includes(i.n)) : IT;
  fs.mkdirSync(TMP, { recursive: true });
  fs.mkdirSync(path.join(OUT, 'p'), { recursive: true });
  const T = f => path.join(TMP, f);

  const music = T('music.wav');
  await L.run('python3', [path.join(__dirname, 'music.py'), music]);

  const b = await L.chromium.launch({ args: ['--allow-file-access-from-files'] });
  const pg = await b.newPage({ deviceScaleFactor: 1 });
  const common = await L.commonLayers(pg, T);
  const card2 = [(W - CARD2_W) / 2, CARD_Y, CARD2_W, CARD_H];
  const mask2 = await L.shot(pg, L.mask(CARD2_W, CARD_H), T('mask2.png'), CARD2_W, CARD_H);

  const jobs = [];
  for (const i of items) {
    const { card, full } = L.card1Of(i);
    const [hx, hy] = HANDLES[i.n];
    const k = pad(i.n);
    const photo = path.join(L.ROOT, i.img);
    const job = {
      duration: DUR, slide: 0.5, common,
      scenes: [
        { kind: 'door', start: 0, photo, card, ribbon: 0,
          mask: await L.shot(pg, L.mask(card[2], CARD_H), T(k + '-m1.png'), card[2], CARD_H),
          over: await L.shot(pg, L.over(i, card, i.code, L.cap1(i)), T(k + '-o1.png'), W, H, true),
          cam: { from: [0.5, 0.48, full / 1.01], to: [0.5, 0.48, full / 1.08], len: 4 } },
        { kind: 'door', start: 3.5, photo, card: card2, ribbon: 520, sharpen: true, mask: mask2,
          over: await L.shot(pg, L.over(i, card2, L.title2(i), L.CAP2), T(k + '-o2.png'), W, H, true),
          cam: { from: [hx, hy, 0.50], to: [hx, hy, 0.36], len: 4 } },
        { kind: 'end', start: 7.0 }
      ]
    };
    const jf = T(k + '.json');
    fs.writeFileSync(jf, JSON.stringify(job));
    jobs.push({ n: i.n, jf });
    process.stdout.write('.');
  }
  await b.close();
  console.log('\nlayers ok:', jobs.length);

  let next = 0, done = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const { n, jf } = jobs[next++];
      const mp4 = path.join(OUT, `neo-doors-${pad(n)}.mp4`);
      await L.encode(jf, music, mp4, DUR);
      await L.poster(mp4, path.join(OUT, 'p', pad(n) + '.jpg'));
      console.log(`${++done}/${jobs.length} neo-doors-${pad(n)}.mp4`);
    }
  };
  await Promise.all([worker(), worker(), worker()]);

  const count = L.writePage(OUT);
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('page:', count, 'videos →', L.SITE + '/videolar/');
})().catch(e => { console.error(e); process.exit(1); });
