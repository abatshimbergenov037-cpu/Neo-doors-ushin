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

// бәри МЫСАЛ баҳалар (сум): «Баҳалар» бетинде өзгертиледи
export const PRICES = {
  bar: 2.8,            // профиль узынлығы, м
  glueM2: 2.5,         // 1 желим неше м² ге жетеди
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
export function build(S) {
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
