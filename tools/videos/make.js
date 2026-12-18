/* Neo Doors — hár bir esik ushın vertikal video (1080×1920, Reels / Stories), muzıka menen.
 *
 *   node tools/videos/make.js          → 71 videonıń hámmesi
 *   node tools/videos/make.js 1 19 32  → tek usı esikler
 *
 * Kerek: Node + Playwright (Chromium), Python 3 + Pillow + numpy + scipy + pyloudnorm,
 * ffmpeg (libx264, aac), internet (Google Fonts).
 * Nátiyje: videolar/neo-doors-NN.mp4, videolar/p/NN.jpg (poster), videolar/index.html.
 *
 * Video (16 s), esik 5 rakursta: 1) tolıq — ashıq fon, qızıl lenta, kursiv atama; 2) qaptaldan —
 * kamera esikti aylanıp ótedi; 3) joqarı bólimi, dekorı; 4) tutqası jaqınnan; 5) interyerde —
 * ekinshi tárepten, keńeyip; 6) qara juwmaqlawshı kadr — logotip, telefon, katalog.
 * Hár esiktiń bir súwreti bar: rakurslar sol súwretten alınadı (esik tegis, sonlıqtan qaptaldan
 * kórinisi — perspektiva túrlendiriwi). Sahnalar ońnan shepke jılısıp almasadı.
 * Kadrlardı compose.py jıynaydı, muzıkanı music.py jazadı (óz muzıkamız, basqa trek joq),
 * esiktiń ornı boxes.json, tutqanıń ornı handles.json faylında. Barlıq esikler bir videoda: katalog.js.
 */
const L = require('./lib');
const { fs, path, pad, W, H, CARD_Y, CARD_H, CARD2_W, IT, HANDLES, BOXES, ANGLES } = L;

const OUT = path.join(L.ROOT, 'videolar');
const TMP = path.join(OUT, '.layers');
const DUR = 16;
const STARTS = [0, 3.0, 5.5, 8.0, 10.5, 13.0]; // five angles of the door, then the end card
const SLIDE = 0.5;
const MUSIC = { bars: ['intro', 'door', 'door', 'door', 'door', 'door', 'door', 'final'],
  whoosh: STARTS.slice(1).map(t => t + 0.05), duration: DUR };
const A2 = CARD2_W / CARD_H;

// camera windows for the angles, as fractions of the photo ([centre x, centre y, width, yaw, pitch])
function cams(i, PW, PH) {
  const [x0, y0, x1, y1] = BOXES[i.n].map((v, k) => v * (k % 2 ? PH : PW));
  const dw = x1 - x0, dh = y1 - y0, dcx = (x0 + x1) / 2, dcy = (y0 + y1) / 2;
  const clamp = (v, half, max) => Math.min(Math.max(v, half), max - half);
  const win = (cx, cy, ww) => { // keep the window inside the photo
    ww = Math.min(ww, 0.98 * PW, 0.98 * PH * A2);
    return [clamp(cx, ww / 2, PW) / PW, clamp(cy, ww / A2 / 2, PH) / PH, ww / PW];
  };
  const fit = Math.min(1.12 * dh * A2, 0.98 * PW); // the whole door, a little wall around it
  const top = Math.min(1.04 * dw, 0.98 * PW); // the door's width: its upper panel fills the card
  const [hx, hy] = HANDLES[i.n];
  return {
    side: { from: [...win(dcx, dcy, fit), 17, 0], to: [...win(dcx, dcy, 0.94 * fit), 8, 0], f: 1.4 * fit / PW },
    top: { from: [...win(dcx, y0 + top / A2 / 2 - 0.03 * PH, top), 0, -9],
           to: [...win(dcx, y0 + top / A2 / 2 + 0.05 * dh, 0.95 * top), 0, -3], f: 1.4 * top / PW },
    handle: { from: [hx, hy, 0.50, -9, 0], to: [hx, hy, 0.36, -3, 0], f: 0.7 },
    room: { from: [...win(dcx, dcy, fit), -18, 0], to: [...win(PW / 2, (dcy + PH / 2) / 2, 1.4 * fit), -4, 0], f: 1.5 * fit / PW }
  };
}

(async () => {
  const want = process.argv.slice(2).map(Number).filter(Boolean);
  const items = want.length ? IT.filter(i => want.includes(i.n)) : IT;
  fs.mkdirSync(TMP, { recursive: true });
  fs.mkdirSync(path.join(OUT, 'p'), { recursive: true });
  const T = f => path.join(TMP, f);

  const music = T('music.wav');
  fs.writeFileSync(T('music.json'), JSON.stringify(MUSIC));
  await L.run('python3', [path.join(__dirname, 'music.py'), music, T('music.json')]);

  const b = await L.chromium.launch({ args: ['--allow-file-access-from-files'] });
  const pg = await b.newPage({ deviceScaleFactor: 1 });
  const common = await L.commonLayers(pg, T);
  const card2 = [(W - CARD2_W) / 2, CARD_Y, CARD2_W, CARD_H];
  const mask2 = await L.shot(pg, L.mask(CARD2_W, CARD_H), T('mask2.png'), CARD2_W, CARD_H);

  const jobs = [];
  for (const i of items) {
    const { card, full } = L.card1Of(i);
    const k = pad(i.n);
    const photo = path.join(L.ROOT, i.img);
    const [PW, PH] = L.jpegSize(photo);
    const c = cams(i, PW, PH);
    const lyr = async (n, crd, title, caption) =>
      L.shot(pg, L.over(i, crd, title, caption, [n, 5]), T(`${k}-o${n}.png`), W, H, true);
    const angle = (n, cam, over, ribbon) => ({ kind: 'door', start: STARTS[n - 1], photo, card: card2,
      ribbon, sharpen: true, mask: mask2, over, cam: { ...cam, len: STARTS[n] + SLIDE - STARTS[n - 1] } });
    const job = {
      duration: DUR, slide: SLIDE, common,
      scenes: [
        { kind: 'door', start: 0, photo, card, ribbon: 0,
          mask: await L.shot(pg, L.mask(card[2], CARD_H), T(k + '-m1.png'), card[2], CARD_H),
          over: await lyr(1, card, i.code, L.cap1(i)),
          cam: { from: [0.5, 0.48, full / 1.01], to: [0.5, 0.48, full / 1.08], len: STARTS[1] + SLIDE } },
        angle(2, c.side, await lyr(2, card2, ...ANGLES.side), 520),
        angle(3, c.top, await lyr(3, card2, ...ANGLES.top), 1040),
        angle(4, c.handle, await lyr(4, card2, L.title2(i), L.CAP2), 360),
        angle(5, c.room, await lyr(5, card2, ANGLES.room[0], ANGLES.room[1](i)), 880),
        { kind: 'end', start: STARTS[5] }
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
