/* Интерьер 3D — объекттиң мағлыўматлары.
   Өлшемлер клиенттиң қолдан сызылған эскизинен алынған (метр). P — тийкарғы өлшемлер, olar ózgerse
   barlıq diywallar qayta esaplanadı. `guess: true` — эскизде joq, súwretten shama menen alınǵan ólshem. */

export const CATALOG = [
  { id: 'mr-white', name: 'Ақ мрамор Каррара', code: 'BM-101', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'marble', c: ['#efefec', '#8e9297', '#c3c6c9'], seed: 3, a: 0.95 } },
  { id: 'mr-calacatta', name: 'Калакатта, алтын тамыр', code: 'BM-102', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'marble', c: ['#f5f2eb', '#b38a4e', '#9b9a97'], seed: 11, a: 1.1 } },
  { id: 'mr-black', name: 'Қара мрамор Маркина', code: 'BM-103', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'marble', c: ['#18191b', '#e9e7e2', '#5c5d60'], seed: 5, a: 0.7 } },
  { id: 'mr-green', name: 'Жасыл мрамор', code: 'BM-104', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'marble', c: ['#123f36', '#d3e3d9', '#2f6a5b'], seed: 21, a: 0.8 } },
  { id: 'mr-onyx', name: 'Бежевый оникс', code: 'BM-105', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'onyx', c: ['#ead9bb', '#d1b185', '#f4e8d2', '#c49c6c'], seed: 8, a: 1.2 } },
  { id: 'wd-oak', name: 'Ақ емен', code: 'BW-201', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'wood', c: ['#d9c19c', '#a8865c'], seed: 4 } },
  { id: 'wd-walnut', name: 'Жаңғақ', code: 'BW-202', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'wood', c: ['#8b5c3c', '#4d2e1c'], seed: 6 } },
  { id: 'wd-wenge', name: 'Венге', code: 'BW-203', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'wood', c: ['#4b3b31', '#1f1713'], seed: 9 } },
  { id: 'st-concrete', name: 'Сур бетон', code: 'BS-301', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'stone', c: ['#9d9b97', '#5f5d5a'], seed: 2 } },
  { id: 'fb-linen', name: 'Текстиль, бежевый', code: 'BT-401', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'fabric', c: ['#d2c6b4', '#b0a38f'], seed: 12 } },
  { id: 'sd-white', name: 'Ақ жылтыр', code: 'BC-501', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'solid', c: ['#f4f4f1'], gloss: 0.9 } },
  { id: 'sd-graphite', name: 'Графит, мат', code: 'BC-503', type: 'panel', w: 1.22, l: 2.8, price: 380000, tex: { k: 'solid', c: ['#3b3e42'], gloss: 0.2 } },
  { id: 'sl-walnut', name: 'Рейка, жаңғақ', code: 'RK-701', type: 'slat', w: 0.16, l: 2.9, price: 95000, tex: { k: 'wood', c: ['#875a3b', '#4f301e'], seed: 17 } },
  { id: 'sl-oak', name: 'Рейка, емен', code: 'RK-702', type: 'slat', w: 0.16, l: 2.9, price: 95000, tex: { k: 'wood', c: ['#d6bb93', '#a07e55'], seed: 18 } },
  { id: 'sl-black', name: 'Рейка, қара', code: 'RK-703', type: 'slat', w: 0.16, l: 2.9, price: 95000, tex: { k: 'solid', c: ['#242426'], gloss: 0.2 } },
  { id: 'sl-white', name: 'Рейка, ақ', code: 'RK-704', type: 'slat', w: 0.16, l: 2.9, price: 95000, tex: { k: 'solid', c: ['#eeebe5'], gloss: 0.25 } }
];

/* TAYHU бамбук панельлери. Ҳәр лист 1,22 × 3,00 м. Сүўретлери: panels/<id>.jpg — толық лист, panels/s/<id>.jpg — киши.
   [модель, түри (FAM), орташа реңи, { r: ғадир-будырлық 0 жылтыр … 1 мат, m: металл, n: бети }] */
export const FAM = ['Ағаш', 'Бир реңли', 'Тас', 'Нағыслы', 'Металлик'];
const TAYHU = [
  ["B-340", 3, "#7e5f4e"],
  ["B-342", 3, "#a69487"],
  ["B-343", 3, "#936c55"],
  ["B-263", 3, "#978675"],
  ["B-264", 3, "#b38c6b"],
  ["B-4", 3, "#917e69"],
  ["B-258", 3, "#d2ab67"],
  ["B-260", 3, "#cda059"],
  ["B-288", 3, "#b6a696"],
  ["B-255", 3, "#787365", {"r": 0.45, "m": 0.2}],
  ["B-259", 3, "#725539", {"r": 0.35}],
  ["B-299", 3, "#b2aaa7", {"r": 0.45, "m": 0.2}],
  ["B-297", 3, "#433f40", {"r": 0.45, "m": 0.2}],
  ["B-5", 0, "#987e55"],
  ["B-18", 0, "#dbd6c7"],
  ["B-230", 0, "#c2beb4"],
  ["B-235", 0, "#918f88"],
  ["B-237", 0, "#6d6050"],
  ["B-242", 0, "#7e5e4d"],
  ["B-243", 0, "#c6b294"],
  ["B-244", 0, "#695e5a"],
  ["B-261", 0, "#a89787"],
  ["B-285", 0, "#b37453"],
  ["B-286", 0, "#6d4d45"],
  ["B-286-1", 0, "#948072"],
  ["B-289", 0, "#8c8278"],
  ["B-292", 0, "#a59380"],
  ["B-316", 0, "#705e4b"],
  ["B-318", 0, "#5f5651"],
  ["B-319", 0, "#91795b"],
  ["B-321", 0, "#816c56"],
  ["B-322", 0, "#b2a086"],
  ["B-323", 0, "#665d55"],
  ["B-324", 0, "#9f9488"],
  ["B-325", 0, "#957057"],
  ["B-326", 0, "#ac9261"],
  ["B-327", 0, "#bb9f78"],
  ["B-328", 0, "#b8a27a"],
  ["B-329", 0, "#c0ac79"],
  ["B-337", 0, "#9a7447"],
  ["B-802", 0, "#765e51"],
  ["B-804", 0, "#8c6a4e"],
  ["B-808", 0, "#b39b7d"],
  ["B-1118", 0, "#746c6a"],
  ["B-29", 2, "#c5bdb5", {"r": 0.3}],
  ["B-210", 2, "#6c6b67", {"r": 0.3}],
  ["B-302", 2, "#c1b7ab"],
  ["B-112", 2, "#776e6a"],
  ["B-232", 2, "#909492"],
  ["B-229", 2, "#cccdcd"],
  ["B-227", 2, "#b9ada1"],
  ["B-10", 1, "#959595", {"r": 0.65}],
  ["B-31", 1, "#dac9ab", {"r": 0.65}],
  ["B-209", 1, "#b9bab4", {"r": 0.65}],
  ["B-224", 1, "#d8d2c2", {"r": 0.65}],
  ["B-277", 1, "#df6034", {"r": 0.8, "n": "SOFT-TOUCH"}],
  ["B-278", 1, "#69715c", {"r": 0.8, "n": "SOFT-TOUCH"}],
  ["B-280", 1, "#6d6d6b", {"r": 0.65, "n": "Қумлы"}],
  ["B-281", 1, "#c75b18", {"r": 0.42, "m": 0.3, "n": "Қумлы · ZARLI"}],
  ["B-282", 1, "#555756", {"r": 0.8, "n": "SOFT-TOUCH"}],
  ["B-283", 1, "#ccccc2", {"r": 0.8, "n": "SOFT-TOUCH"}],
  ["B-300", 1, "#aa947c", {"r": 0.65}],
  ["B-312", 1, "#57696b", {"r": 0.65}],
  ["B-317", 1, "#c7b8a1", {"r": 0.65}],
  ["B-330", 1, "#d9d5cc", {"r": 0.65}],
  ["B-334", 1, "#a9a6ad", {"r": 0.65}],
  ["B-336", 1, "#9fa2aa", {"r": 0.65}],
  ["B-584", 1, "#afc1d5", {"r": 0.65}],
  ["B-606", 1, "#ccccca", {"r": 0.65}],
  ["B-777", 1, "#c0bdb8", {"r": 0.65}],
  ["B-266", 4, "#a2a18e", {"r": 0.34, "m": 0.75}],
  ["B-265", 4, "#6a5b54", {"r": 0.3, "m": 0.7}],
  ["B-268", 4, "#a29f8c", {"r": 0.3, "m": 0.65}],
  ["B-267", 4, "#9e8e7e", {"r": 0.34, "m": 0.6}]
];
TAYHU.forEach(([code, f, c, o = {}]) => {
  const id = code.toLowerCase();
  CATALOG.push({ id, name: 'TAYHU ' + code + (o.n ? ' · ' + o.n : ''), code: '', brand: 'TAYHU', f, type: 'panel', w: 1.22, l: 3, price: 380000, c,
    r: o.r ?? (f === 1 ? 0.65 : 0.5), m: o.m || 0, img: `panels/${id}.jpg`, sw: `panels/s/${id}.jpg` });
});

// бәри МЫСАЛ баҳалар (сум): «Баҳалар» бетинде өзгертиледи
export const PRICES = {
  bar: 2.8,            // профиль узынлығы, м
  glueM2: 2.5,         // 1 желим неше м² ге жетеди
  tayhu: 380000,       // TAYHU листи, ҳәмме модельге бир баҳа
  joint: 45000, corner: 45000, edge: 40000, glue: 38000, labor: 50000,
  film_matte: 60000, film_satin: 70000, film_gloss: 75000,
  cprof: 10000, cinsert: 3000, cfloat: 45000, led: 25000, psu: 150000,
  spot: 25000, lustre: 40000, ccorner: 10000, high: 300000
};
export const PRICE_NAMES = {
  joint: 'Қосыўшы профиль, 1 дана (2,8 м)', corner: 'Мүйеш профили, 1 дана (2,8 м)', edge: 'Шетки (финиш) профиль, 1 дана (2,8 м)',
  glue: 'Желим, 1 дана', labor: 'Панель монтажы, 1 м²',
  film_matte: 'Потолок: матовый полотно, 1 м²', film_satin: 'Потолок: сатин полотно, 1 м²', film_gloss: 'Потолок: глянец полотно, 1 м²',
  cprof: 'Потолок профили (багет), 1 м', cinsert: 'Вставка (заглушка), 1 м', cfloat: '«Парящий» профиль, 1 м', led: 'LED лента, 1 м',
  psu: 'Блок питания (10 м лентаға 1 дана)', spot: 'Светильник орны ҳәм монтажы, 1 дана', lustre: 'Люстра орны ҳәм монтажы, 1 дана',
  ccorner: 'Потолок мүйеши (4 тен артығы), 1 дана', high: 'Бийикликте ислеў (леса), 3,5 м ден жоқары'
};

export const PROFS = { gold: ['Алтын', '#c9a24a'], silver: ['Гүмис', '#c8ccd0'], black: ['Қара', '#1c1c1e'], white: ['Ақ', '#f2f1ee'] };
export const FILMS = { matte: 'Матовый', satin: 'Сатин', gloss: 'Глянец' };

const op = (t, x, w, h, s = 0, g = 0) => ({ t, x, w, h, s, ...(g ? { g: 1 } : {}) });
const one = (m = '') => [{ w: 0, m }];

export function defaultState() {
  return {
    v: 2,
    client: { name: 'Nukus Alpha Sport', phone: '', addr: 'Нөкис', disc: 0 },
    // эскиздеги тийкарғы өлшемлер
    P: {
      aLen: 6.6, aDep: 3.2, hA: 2.92,      // вестибюль (бар): узынлығы, тереңлиги, бийиклиги (2,25 + 0,43 + 0,24)
      bW: 3.25,                            // кириў / коридор ени (9,85 − 6,60; бөлек өлшеў 3,28)
      entLen: 2.4, pasLen: 2.25, hPas: 2.5, // ишки дийўалдан балкаға шекем; төмен өткел (балка 0,70 усыннан басланады); оның бийиклиги
      stLen: 3.5, hSt: 5.8,                // тепкишек: узынлығы ҳәм улыўма бийиклиги (майданшадан 4,40)
      stW: 1.3, stH1: 1.4, stH2: 2.8       // тепкишек ени, майданша ҳәм екинши қабат бийиклиги
    },
    guess: { hPas: 1, hSt: 1, stW: 1, stH1: 1, stH2: 1, pasLen: 1 },
    walls: {
      A1: { op: [op('win', 1, 1, 0.43, 2.25), op('win', 3, 1, 0.43, 2.25), op('door', 4.9, 0.9, 2.1)], z: one() },
      A2: { op: [], z: one() },
      A3: { op: [op('glass', 0.75, 3.05, 2.6, 0), op('win', 5.75, 3.05, 2.4, 0.23)], z: one() },
      E1: { op: [op('win', 1.16, 2.2, 1.4, 0.9)], z: one() },
      I1: { op: [], z: one() },
      E2: { op: [], z: one() },
      I2: { op: [], z: one() },
      E3: { op: [op('win', 2.3, 1.2, 1.4, 1, 1), op('win', 0.9, 1.2, 1, 4, 1)], z: one('mr-white') },
      N: { op: [op('win', 1, 1.2, 1, 4, 1)], z: one('mr-white') },
      I3: { op: [op('door', 1.19, 0.9, 2.1), op('open', 2.3, 1.1, 2.1, 2.8, 1)], z: one('mr-white') },
      F: { op: [], z: [{ w: 0.64, m: 'sl-walnut' }, { w: 1.97, m: 'mr-calacatta' }, { w: 0, m: 'sl-walnut' }] }
    },
    // эскизде бөлек жазылған дийўаллар (қайсы екени белгисиз): тек есапқа киреди
    extra: [{ name: 'Бөлек өлшенген дийўал', w: 2.7, h: 2.1, m: '' }, { name: 'Бөлек өлшенген дийўал', w: 3.32, h: 2.7, m: '' }],
    ceil: {
      A: { on: false, film: 'gloss', color: '#f4f2ee', perim: 'std', spots: 6, lustre: 1 },
      B: { on: false, film: 'gloss', color: '#f4f2ee', perim: 'std', spots: 4, lustre: 1 },
      P: { on: false, film: 'matte', color: '#ffffff', perim: 'std', spots: 2, lustre: 0 },
      C: { on: true, film: 'matte', color: '#ffffff', perim: 'float', spots: 4, lustre: 1 }
    },
    prof: 'gold',
    prices: {},
    mode: 'new', night: false
  };
}

export const WALL_ORDER = ['A1', 'A2', 'A3', 'E1', 'I1', 'E2', 'I2', 'E3', 'N', 'I3', 'F'];
const NAMES = {
  A1: 'Вестибюль: есикли дийўал', A2: 'Вестибюль: бар дийўалы', A3: 'Көше дийўалы (витраж ҳәм кириў)',
  E1: 'Кириў: айналы оң дийўал', I1: 'Кириў: зеркало дийўалы', E2: 'Өткел: оң дийўал', I2: 'Өткел: шеп дийўал',
  E3: 'Тепкишек: сыртқы дийўал', N: 'Тепкишек: төрги дийўал', I3: 'Тепкишек: ишки дийўал (есикли)', F: 'Тепкишек: өткел үстиндеги дийўал'
};
export const ZONE_NAMES = { A: 'Вестибюль', B: 'Кириў', P: 'Өткел', C: 'Тепкишек' };

/* S.P → зоналар ҳәм дийўаллар. Жоба координатасы: x оңға, y төменге (көше — төменде), метр.
   Дийўал a → b: ишинен қарағанда шептен оңға. Ишки нормаль n = (−d.y, d.x). */
export function build(S) { const O = S.obj ? buildGen(S) : buildMain(S); addWalls(S, O); return O; }
function buildMain(S) {
  const p = S.P, X2 = p.aLen + p.bW, yE = -p.entLen, yC = -(p.entLen + p.pasLen), yN = yC - p.stLen;
  const zones = [
    { id: 'A', x0: 0, y0: 0, x1: p.aLen, y1: p.aDep, h: p.hA },
    { id: 'B', x0: p.aLen, y0: yE, x1: X2, y1: p.aDep, h: p.hA },
    { id: 'P', x0: p.aLen, y0: yC, x1: X2, y1: yE, h: p.hPas },
    { id: 'C', x0: p.aLen, y0: yN, x1: X2, y1: yC, h: p.hSt }
  ].map(z => ({ ...z, name: ZONE_NAMES[z.id], w: z.x1 - z.x0, d: z.y1 - z.y0 }));
  const run1 = Math.max(0.5, p.stLen - p.stW - 0.3);
  const W = (id, a, b, z0, z1, zone, paint, ends, bot = null) => ({ id, a, b, z0, z1, zone, paint, ends, bot });
  const cream = '#ece5d8', peach = '#eec9a3';
  const list = [
    W('A1', [0, 0], [p.aLen, 0], 0, p.hA, 'A', cream, { L: ['A2', 'R', 'in'], R: ['I1', 'L', 'out'] }),
    W('A2', [0, p.aDep], [0, 0], 0, p.hA, 'A', cream, { L: ['A3', 'R', 'in'], R: ['A1', 'L', 'in'] }),
    W('A3', [X2, p.aDep], [0, p.aDep], 0, p.hA, 'A', cream, { L: ['E1', 'R', 'in'], R: ['A2', 'L', 'in'] }),
    W('E1', [X2, yE], [X2, p.aDep], 0, p.hA, 'B', cream, { L: ['E2', 'R', 'flat'], R: ['A3', 'L', 'in'] }),
    W('I1', [p.aLen, 0], [p.aLen, yE], 0, p.hA, 'B', cream, { L: ['A1', 'R', 'out'], R: ['I2', 'L', 'flat'] }),
    W('E2', [X2, yC], [X2, yE], 0, p.hPas, 'P', cream, { L: null, R: ['E1', 'L', 'flat'] }),
    W('I2', [p.aLen, yE], [p.aLen, yC], 0, p.hPas, 'P', cream, { L: ['I1', 'R', 'flat'], R: null }),
    W('E3', [X2, yN], [X2, yC], 0, p.hSt, 'C', peach, { L: ['N', 'R', 'in'], R: ['F', 'L', 'in'] },
      [[0, p.stH1], [p.stW, p.stH1], [p.stW + run1, 0], [p.stLen, 0]]),
    W('N', [p.aLen, yN], [X2, yN], 0, p.hSt, 'C', peach, { L: ['I3', 'R', 'in'], R: ['E3', 'L', 'in'] },
      [[0, p.stH2], [p.bW - p.stW, p.stH1], [p.bW, p.stH1]]),
    W('I3', [p.aLen, yC], [p.aLen, yN], 0, p.hSt, 'C', peach, { L: ['F', 'R', 'in'], R: ['N', 'L', 'in'] }),
    W('F', [X2, yC], [p.aLen, yC], p.hPas, p.hSt, 'C', peach, { L: ['E3', 'R', 'in'], R: ['I3', 'L', 'in'] })
  ];
  const walls = list.map((w, i) => {
    const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], len = Math.hypot(dx, dy), d = [dx / len, dy / len];
    return { ...w, n: i + 1, name: NAMES[w.id], len, d, nrm: [-d[1], d[0]] };
  });
  // тепкишек: 1-марш сыртқы дийўал бойлап төрге, майданша оң төрги мүйеште, 2-марш төрги дийўал бойлап шепке
  const stairs = { w: p.stW, h1: p.stH1, h2: p.stH2, run1, x0: X2 - p.stW, y0: yC - 0.3, yL: yN + p.stW, xTop: p.aLen };
  return { zones, walls, stairs, X2, yE, yC, yN, bbox: { x0: 0, y0: yN, x1: X2, y1: p.aDep } };
}


/* ---------------- қәлеген объект: туўры мүйешли бөлмелер ----------------
   S.obj.rooms = [{ id, name, w (жобада ени, x бойынша), d (тереңлиги, y бойынша), h, x, y }] — x, y: жобадағы шеп жоқарғы мүйеши.
   Ҳәр бөлмениң 4 дийўалы бар: <id>n (жоқарғы), <id>e (оң), <id>s (төменги), <id>w (шеп). */
export const SIDES = [['n', 'жоқарғы'], ['e', 'оң'], ['s', 'төменги'], ['w', 'шеп']];
const ceilDef = () => ({ on: false, film: 'matte', color: '#ffffff', perim: 'std', spots: 4, lustre: 1 });
const clampN = (v, a, b, def) => { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : def; };

// бөлмелер дизимине сәйкес дийўал ҳәм потолок жазыўларын дүзеп қояды
export function syncGen(S) {
  const rooms = S.obj.rooms, ids = new Set(), zs = new Set();
  rooms.forEach(r => {
    r.w = clampN(r.w, 0.6, 60, 4); r.d = clampN(r.d, 0.6, 60, 3); r.h = clampN(r.h, 1.8, 12, 2.7); r.x = clampN(r.x, -200, 200, 0); r.y = clampN(r.y, -200, 200, 0);
    zs.add(r.id); if (!S.ceil[r.id]) S.ceil[r.id] = ceilDef();
    SIDES.forEach(([k]) => { const id = r.id + k; ids.add(id); if (!S.walls[id]) S.walls[id] = { op: [], z: one() }; });
  });
  Object.keys(S.walls).forEach(id => { if (!ids.has(id) && !/^W\d+$/.test(id)) delete S.walls[id]; });
  Object.keys(S.ceil).forEach(id => { if (!zs.has(id)) delete S.ceil[id]; });
}

/* Сызбадан оқылған (яки қолдан киргизилген) мағлыўматтан жаңа объект ҳалаты.
   data = { name, rooms: [{ name, w, d, h, x, y, walls: { n: [{t,x,w,h,s}], e, s, w } }], notes: [] }
   Проём орны жоба бойынша бериледи: n / s дийўалда — бөлмениң шеп шетинен, e / w дийўалда — жоқарғы шетинен. */
export function genState(data, base) {
  const src = (data && Array.isArray(data.rooms) ? data.rooms : []).filter(r => r && +r.w > 0 && +r.d > 0).slice(0, 12);
  const S = {
    v: 2, obj: { rooms: [], notes: [], imgs: [], furn: true }, client: { name: String(data && data.name || 'Жаңа объект').slice(0, 60), phone: '', addr: '', disc: 0 },
    P: {}, guess: {}, walls: {}, extra: [], ceil: {}, prof: base && base.prof || 'gold', prices: { ...(base && base.prices || {}) }, custom: base && base.custom ? JSON.parse(JSON.stringify(base.custom)) : [],
    mode: 'new', night: false
  };
  const hasXY = src.length > 1 && src.every(r => isFinite(+r.x) && isFinite(+r.y));
  src.forEach((r, i) => {
    const id = 'R' + (i + 1);
    S.obj.rooms.push({ id, name: String(r.name || 'Бөлме ' + (i + 1)).slice(0, 40), w: +r.w, d: +r.d, h: +r.h || 2.7, x: hasXY ? +r.x : 0, y: hasXY ? +r.y : 0 });
  });
  if (!hasXY) S.obj.row = 1;
  if (!S.obj.rooms.length) S.obj.rooms.push({ id: 'R1', name: 'Бөлме 1', w: 4, d: 3, h: 2.7, x: 0, y: 0 });
  syncGen(S);
  src.forEach((r, i) => {
    const room = S.obj.rooms[i];
    SIDES.forEach(([k]) => {
      const len = k === 'n' || k === 's' ? room.w : room.d, list = r.walls && Array.isArray(r.walls[k]) ? r.walls[k] : [];
      S.walls[room.id + k].op = list.slice(0, 8).map(o => {
        const t = ['win', 'door', 'glass', 'open'].includes(o && o.t) ? o.t : 'win', w = clampN(o && o.w, 0.3, len, t === 'win' ? 1.2 : 0.9), h = clampN(o && o.h, 0.3, room.h, t === 'win' ? 1.4 : 2.1);
        let x = clampN(o && o.x, 0, Math.max(0, len - w), Math.max(0, (len - w) / 2));
        if (k === 's' || k === 'w') x = Math.max(0, len - x - w);   // жоба бойынша → ишинен қарағанда шептен
        const q = op(t, +x.toFixed(3), +w.toFixed(3), +h.toFixed(3), t === 'win' ? clampN(o && o.s, 0, room.h - h, 0.9) : 0);
        if (o && o.guess) q.g = 1;
        return q;
      });
    });
  });
  S.obj.notes = (data && Array.isArray(data.notes) ? data.notes : []).slice(0, 12).map(t => String(t).slice(0, 300));
  return S;
}

function buildGen(S) {
  const rooms = S.obj.rooms;
  let pos = rooms.map(r => ({ x: r.x, y: r.y }));
  const E = 0.03, hit = (a, pa, b, pb) => pa.x < pb.x + b.w - E && pb.x < pa.x + a.w - E && pa.y < pb.y + b.d - E && pb.y < pa.y + a.d - E;
  const clash = rooms.some((a, i) => rooms.some((b, j) => j > i && hit(a, pos[i], b, pos[j])));
  if (S.obj.row || clash) { let x = 0; pos = rooms.map(r => { const p = { x, y: 0 }; x += r.w + 1; return p; }); }
  const zones = rooms.map((r, i) => ({ id: r.id, name: r.name, x0: pos[i].x, y0: pos[i].y, x1: pos[i].x + r.w, y1: pos[i].y + r.d, h: r.h, w: r.w, d: r.d }));
  const walls = [];
  zones.forEach(z => {
    const P = { n: [[z.x0, z.y0], [z.x1, z.y0]], e: [[z.x1, z.y0], [z.x1, z.y1]], s: [[z.x1, z.y1], [z.x0, z.y1]], w: [[z.x0, z.y1], [z.x0, z.y0]] };
    SIDES.forEach(([k, nm], i) => {
      const [a, b] = P[k], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), d = [dx / len, dy / len];
      const L = SIDES[(i + 3) % 4][0], R = SIDES[(i + 1) % 4][0];
      walls.push({ id: z.id + k, a, b, z0: 0, z1: z.h, zone: z.id, paint: '#ece5d8', ends: { L: [z.id + L, 'R', 'in'], R: [z.id + R, 'L', 'in'] }, bot: null,
        n: walls.length + 1, name: `${z.name}: ${nm} дийўал`, len, d, nrm: [-d[1], d[0]] });
    });
  });
  // еки бөлме арасындағы есик орынлары: аяқ пенен өтиўге болатуғын жерлер
  const pass = {}, links = [];
  const floorOps = W => ((S.walls[W.id] || {}).op || []).filter(o => o.t !== 'win' && o.s < 0.05).map(o => {
    const k = W.d[0] ? 0 : 1, p0 = W.a[k] + W.d[k] * o.x, p1 = W.a[k] + W.d[k] * (o.x + o.w); return [Math.min(p0, p1), Math.max(p0, p1)];
  });
  walls.forEach(W1 => walls.forEach(W2 => {
    if (W1.zone === W2.zone || W1.nrm[0] !== -W2.nrm[0] || W1.nrm[1] !== -W2.nrm[1]) return;
    const k = W1.d[0] ? 0 : 1, c1 = W1.a[1 - k], c2 = W2.a[1 - k], g = (c2 - c1) * -W1.nrm[1 - k];
    if (g < -0.02 || g > 0.5) return;
    floorOps(W1).forEach(([a0, a1]) => floorOps(W2).forEach(([b0, b1]) => {
      const lo = Math.max(a0, b0), hi = Math.min(a1, b1); if (hi - lo < 0.55) return;
      const t0 = (lo - W1.a[k]) * W1.d[k], t1 = (hi - W1.a[k]) * W1.d[k];
      (pass[W1.id] = pass[W1.id] || []).push([Math.min(t0, t1), Math.max(t0, t1), Math.max(0, g)]);
      if (g > 0.01 && W1.id < W2.id) links.push(k === 0 ? [lo, Math.min(c1, c2), hi, Math.max(c1, c2)] : [Math.min(c1, c2), lo, Math.max(c1, c2), hi]);
    }));
  }));
  const bbox = { x0: Math.min(...zones.map(z => z.x0)), y0: Math.min(...zones.map(z => z.y0)), x1: Math.max(...zones.map(z => z.x1)), y1: Math.max(...zones.map(z => z.y1)) };
  return { gen: true, zones, walls, stairs: null, bbox, pass, links, clash: clash && !S.obj.row };
}


/* ---------------- қосылған дийўаллар (перегородка) ----------------
   S.add = [{ id: 'W1', name, x0, y0, x1, y1, h, flip }] — жобадағы еркин кесинди (метр), қәлеген бағытта.
   Панель тәрепи: басынан ушына қарай жүргенде оң қол тәрепи (flip — кери тәрепи). */
export const ADD_T = 0.1;   // қалыңлығы, м
export function syncAdd(S) {
  if (!Array.isArray(S.add)) S.add = [];
  const ids = new Set(S.add.map(q => q.id));
  S.add.forEach(q => { if (!S.walls[q.id]) S.walls[q.id] = { op: [], z: one() }; });
  Object.keys(S.walls).forEach(id => { if (/^W\d+$/.test(id) && !ids.has(id)) delete S.walls[id]; });
}
function addWalls(S, O) {
  O.pass = O.pass || {};
  const b = O.bbox, r3 = v => Math.round(v * 1000) / 1000;
  const zoneAt = (x, y) => O.zones.map(z => [Math.hypot(Math.max(z.x0 - x, 0, x - z.x1), Math.max(z.y0 - y, 0, y - z.y1)), z]).sort((p, q) => p[0] - q[0])[0][1];
  (S.add || []).forEach(q => {
    if (q.dir) {   // ески жазыў (бөлме + бағыт) → еркин кесинди
      const z = O.zones.find(k => k.id === q.zone) || O.zones[0], v = q.dir === 'v', x0 = z.x0 + (+q.x || 0), y0 = z.y0 + (+q.y || 0), len = +q.len || 2;
      Object.assign(q, { x0, y0, x1: v ? x0 : x0 + len, y1: v ? y0 + len : y0 }); ['dir', 'zone', 'x', 'y', 'len'].forEach(k => delete q[k]);
    }
    q.x0 = r3(clampN(q.x0, b.x0 - 6, b.x1 + 6, b.x0)); q.x1 = r3(clampN(q.x1, b.x0 - 6, b.x1 + 6, b.x0 + 2));
    q.y0 = r3(clampN(q.y0, b.y0 - 6, b.y1 + 6, b.y0)); q.y1 = r3(clampN(q.y1, b.y0 - 6, b.y1 + 6, b.y0));
    if (Math.hypot(q.x1 - q.x0, q.y1 - q.y0) < 0.3) q.x1 = r3(q.x0 + 0.3);
    const z = zoneAt((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2); q.h = clampN(q.h, 0.3, 12, z.h);
    const p0 = [q.x0, q.y0], p1 = [q.x1, q.y1], [a, bb] = q.flip ? [p1, p0] : [p0, p1], len = Math.hypot(bb[0] - a[0], bb[1] - a[1]);
    const d = [(bb[0] - a[0]) / len, (bb[1] - a[1]) / len];
    O.walls.push({ id: q.id, add: 1, flip: q.flip ? 1 : 0, a, b: bb, z0: 0, z1: q.h, zone: z.id, paint: '#ece5d8', ends: { L: null, R: null }, bot: null, n: O.walls.length + 1,
      name: q.name || 'Қосылған дийўал', len, d, nrm: [-d[1] || 0, d[0] || 0] });
    // есик ҳәм ашық орынлардан жүрип өтиўге болады
    const ps = ((S.walls[q.id] || {}).op || []).filter(o => o.t !== 'win' && o.s < 0.05).map(o => [o.x, o.x + o.w, 2 * ADD_T - 0.008]);
    if (ps.length) O.pass[q.id] = ps;
  });
}
