/* TAYHU 3D — natyajnoy potolok: jaqtı sızıqlar, qara magnit trek (jaqtı bólekleri hám spotları menen), shetki «parящий» jaqtı.
   Jazılıwı (S.ce): «n.<úlgi>.<a>.<b>.<n>.<sızıq reńi>.<shetki jaqtı>.<polotno>», a — shetinen (sm), b — eki ramka arası (sm), n — sızıqlar sanı.
   shapes() — bir derek: 360° foto (shader, tuwrı múyeshler dizimi), 3D hám smeta usınnan aladı. Koordinata: potolok ortası (0,0), x — bólme eni, y — uzınlıǵı, metr. */
export const PATS = [['0', 'Тегис', 'Тек полотно'], ['1', 'Жарық рамка', 'Бир жарық сызық'], ['2', 'Трек рамка', 'Қара трек, спотлар'], ['3', 'Трек ҳәм рамка', 'Трек, ишинде сызық'], ['4', 'Еки рамка', 'Еки жарық сызық'], ['5', 'Сызықлар', 'Қатар сызықлар']];
// reń: [id, atı, ekrandaǵı reńi]
export const TONES = [['w', 'Жыллы', '#ffdcae'], ['n', 'Нейтрал', '#fff3df'], ['c', 'Суўық', '#e4eeff']];
export const GLOWS = [['0', 'Жоқ', ''], ['w', 'Жыллы', '#ffd9a3'], ['n', 'Ақ', '#fff1dc'], ['v', 'Фиолет', '#a77bff']];
// polotno: [id, atı, ekrandaǵı reńi, jaqtını qaytarıwı (aq boyaw = .8)]
export const CANVAS = [['white', 'Ақ', '#f4f3f0', .8], ['ivory', 'Сүт реңли', '#e6d9c0', .62], ['grey', 'Сур', '#9a9a9a', .3], ['black', 'Қара', '#1d1d1f', .035]];
export const DEF = 'n.3.80.50.3.n.w.white';
const LW = .03, TW = .036, SW = .022, SR = .032;   // sızıq, trek, trektegi jaqtı eni; spot radiusı (m)
const int = (v, a, b, d) => { v = Math.round(+v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; }, has = (L, v, d) => L.some(x => x[0] === v) ? v : d;
export const is = v => typeof v === 'string' && v.startsWith('n.');
export function parse(v) { const q = String(v || '').split('.'); return { pat: +has(PATS, q[1], '3'), a: int(q[2], 20, 400, 80), b: int(q[3], 20, 300, 50), n: int(q[4], 1, 8, 3), tone: has(TONES, q[5], 'n'), glow: has(GLOWS, q[6], '0'), col: has(CANVAS, q[7], 'white') }; }
export const format = o => ['n', o.pat, o.a, o.b, o.n, o.tone, o.glow, o.col].join('.');
// úlgige qaysı ólshemler kerek
export const USES = { 0: '', 1: 'a', 2: 'a', 3: 'ab', 4: 'ab', 5: 'an' };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
// W × D bólme; dir — sızıqlar eni boylap. Qaytaradı: R — [{x, y, hx, hy, t}] (t: 1 jaqtı, 2 qara, 3 spot — hx radius), m — ólshemler (metr, dana)
export function shapes(o, W, D, dir) {
  const R = [], m = { area: W * D, perim: 2 * (W + D), line: 0, track: 0, spot: 0, glow: o.glow !== '0' ? 2 * (W + D) : 0 }, a = o.a / 100, b = o.b / 100;
  const rect = (x, y, hx, hy, t) => R.push({ x, y, hx, hy, t });
  const frame = (ins, track) => {
    const hx = W / 2 - ins, hy = D / 2 - ins, w = (track ? TW : LW) / 2; if (Math.min(hx, hy) < .15) return false;
    for (const s of [-1, 1]) { rect(0, s * hy, hx + w, w, track ? 2 : 1); rect(s * hx, 0, w, hy + w, track ? 2 : 1); }
    if (!track) { m.line += 4 * (hx + hy); return true; }
    m.track += 4 * (hx + hy);
    // hár tárepte: jaqtı bólekler (hár bólimniń ortasında) hám bólimler arasında spot
    for (const [len, put] of [[2 * hx, (t, h) => [-1, 1].forEach(s => h ? rect(t, s * hy, h, SW / 2, 1) : rect(t, s * hy, SR, SR, 3))], [2 * hy, (t, h) => [-1, 1].forEach(s => h ? rect(s * hx, t, SW / 2, h, 1) : rect(s * hx, t, SR, SR, 3))]]) {
      const n = Math.min(3, Math.max(1, Math.round(len / 1.4))), cell = len / n, seg = Math.min(cell * .55, 1.2);
      for (let i = 0; i < n; i++) put(-len / 2 + (i + .5) * cell, seg / 2);
      const sp = n > 1 ? Array.from({ length: n - 1 }, (_, i) => -len / 2 + (i + 1) * cell) : len > .9 ? [len / 2 - Math.min(.3, len * .18)] : [];
      for (const t of sp) put(t, 0); m.spot += sp.length * 2;
    }
    return true;
  };
  if (o.pat === 1) frame(a);
  else if (o.pat === 2) frame(a, true);
  else if (o.pat === 3) { frame(a, true); frame(a + b); }
  else if (o.pat === 4) { frame(a); frame(a + b); }
  else if (o.pat === 5) { const [A, L] = dir ? [D, W] : [W, D], h = L / 2 - a; if (h > .1) for (let i = 0; i < o.n; i++) { const c = -A / 2 + (i + .5) * A / o.n; if (dir) rect(0, c, h, LW / 2, 1); else rect(c, 0, LW / 2, h, 1); m.line += 2 * h; } }
  const tone = TONES.find(x => x[0] === o.tone), glow = GLOWS.find(x => x[0] === o.glow), cv = CANVAS.find(x => x[0] === o.col);
  return { R: R.slice(0, 48), m, line: hex(tone[2]), glow: glow[2] ? hex(glow[2]) : null, canvas: hex(cv[2]), albedo: cv[3], white: o.col === 'white', css: { line: tone[2], glow: glow[2], canvas: cv[2] } };
}
// smeta qatarları: [id, atı, ólshew birligi, sanı]
const r1 = v => Math.round(v * 10) / 10;
export const ITEMS = { 'nt-area': ['Натяжной потолок (полотно)', 'м²'], 'nt-prof': ['Потолок профили', 'м'], 'nt-glow': ['Парящий профиль ҳәм LED', 'м'], 'nt-line': ['Жарық сызық', 'м'], 'nt-track': ['Магнит трек', 'м'], 'nt-spot': ['Трек споты', 'дана'] };
// sanlar pútin sanǵa joqarıǵa dóńgeleklenedi: smeta menen buyırtpa birdey shıǵadı
const up = v => Math.ceil(v - .04);
export const bill = m => [['nt-area', up(m.area)], m.glow ? ['nt-glow', up(m.glow)] : ['nt-prof', up(m.perim)], ['nt-line', up(m.line)], ['nt-track', up(m.track)], ['nt-spot', m.spot]].filter(x => x[1] > 0).map(([id, n]) => ({ id, name: ITEMS[id][0], unit: ITEMS[id][1], n }));
