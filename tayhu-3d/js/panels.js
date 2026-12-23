/* TAYHU bambuk panelleri. Hár panel — 1,22 × 3 m, súwreti panels/<id>.jpg: t.me/tayhugallery videolarınan tuwrılanǵan tolıq list.
   f — túri: 0 aǵash, 1 bir reńli, 2 tas, 3 naǵıslı, 4 metallik
   r — ǵadır-budırlıq (0 jıltır … 1 mat), m — metall, cc — lak, bump — relef, rib — qabırǵa adımı (metr)
   pair — usınılatuǵın ekinshi panel */
const L = [
  ['B-340', 3, {'pair': 'b-224'}],
  ['B-342', 3, {'pair': 'b-224'}],
  ['B-343', 3, {'pair': 'b-224'}],
  ['B-263', 3, {'pair': 'b-224'}],
  ['B-264', 3, {'pair': 'b-224'}],
  ['B-4', 3, {'pair': 'b-224'}],
  ['B-258', 3, {'pair': 'b-316'}],
  ['B-260', 3, {'pair': 'b-316'}],
  ['B-288', 3, {'pair': 'b-316'}],
  ['B-255', 3, {'pair': 'b-330', 'r': 0.45, 'm': 0.2, 'bump': 1.5}],
  ['B-259', 3, {'pair': 'b-224', 'r': 0.35, 'cc': 0.5}],
  ['B-299', 3, {'pair': 'b-282', 'r': 0.45, 'm': 0.2, 'bump': 1.5}],
  ['B-297', 3, {'pair': 'b-606', 'r': 0.45, 'm': 0.2, 'bump': 1.5}],
  ['B-5', 0, {'pair': 'b-224'}],
  ['B-18', 0, {'pair': 'b-316'}],
  ['B-230', 0, {'pair': 'b-282'}],
  ['B-235', 0, {'pair': 'b-606'}],
  ['B-237', 0, {'pair': 'b-224'}],
  ['B-242', 0, {'pair': 'b-224'}],
  ['B-243', 0, {'pair': 'b-316'}],
  ['B-244', 0, {'pair': 'b-330'}],
  ['B-261', 0, {'pair': 'b-224'}],
  ['B-285', 0, {'pair': 'b-224'}],
  ['B-286', 0, {'pair': 'b-224'}],
  ['B-286-1', 0, {'pair': 'b-224'}],
  ['B-289', 0, {'pair': 'b-330'}],
  ['B-292', 0, {'pair': 'b-224'}],
  ['B-316', 0, {'pair': 'b-224'}],
  ['B-318', 0, {'pair': 'b-330'}],
  ['B-319', 0, {'pair': 'b-224'}],
  ['B-321', 0, {'pair': 'b-224'}],
  ['B-322', 0, {'pair': 'b-224'}],
  ['B-323', 0, {'pair': 'b-330'}],
  ['B-324', 0, {'pair': 'b-330'}],
  ['B-325', 0, {'pair': 'b-224'}],
  ['B-326', 0, {'pair': 'b-224'}],
  ['B-327', 0, {'pair': 'b-224'}],
  ['B-328', 0, {'pair': 'b-224'}],
  ['B-329', 0, {'pair': 'b-316'}],
  ['B-337', 0, {'pair': 'b-224'}],
  ['B-802', 0, {'pair': 'b-224'}],
  ['B-804', 0, {'pair': 'b-224'}],
  ['B-808', 0, {'pair': 'b-224'}],
  ['B-1118', 0, {'pair': 'b-606'}],
  ['B-29', 2, {'pair': 'b-316', 'r': 0.3, 'cc': 0.7}],
  ['B-210', 2, {'pair': 'b-606', 'r': 0.3, 'cc': 0.7}],
  ['B-302', 2, {'pair': 'b-316'}],
  ['B-112', 2, {'pair': 'b-330'}],
  ['B-232', 2, {'pair': 'b-606'}],
  ['B-229', 2, {'pair': 'b-282'}],
  ['B-227', 2, {'pair': 'b-316'}],
  ['B-10', 1, {'pair': 'b-243', 'r': 0.65}],
  ['B-31', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-209', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-224', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-277', 1, {'pair': 'b-243', 'r': 0.8, 'n': 'SOFT-TOUCH'}],
  ['B-278', 1, {'pair': 'b-243', 'r': 0.8, 'n': 'SOFT-TOUCH'}],
  ['B-280', 1, {'pair': 'b-243', 'r': 0.65, 'n': 'Қумлы'}],
  ['B-281', 1, {'pair': 'b-243', 'r': 0.42, 'm': 0.3, 'n': 'Қумлы · ZARLI'}],
  ['B-282', 1, {'pair': 'b-243', 'r': 0.8, 'n': 'SOFT-TOUCH'}],
  ['B-283', 1, {'pair': 'b-342', 'r': 0.8, 'n': 'SOFT-TOUCH'}],
  ['B-300', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-312', 1, {'pair': 'b-243', 'r': 0.65}],
  ['B-317', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-330', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-334', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-336', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-584', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-606', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-777', 1, {'pair': 'b-342', 'r': 0.65}],
  ['B-266', 4, {'pair': 'b-330', 'r': 0.34, 'm': 0.75}],
  ['B-265', 4, {'pair': 'b-330', 'r': 0.3, 'm': 0.7, 'rib': 0.012}],
  ['B-268', 4, {'pair': 'b-330', 'r': 0.3, 'm': 0.65, 'rib': 0.012}],
  ['B-267', 4, {'pair': 'b-224', 'r': 0.34, 'm': 0.6, 'rib': 0.024}]
];
export const FAM = ['Ағаш', 'Бир реңли', 'Тас', 'Нағыслы', 'Металлик'];
// jańa naǵıs jıynalǵanda isletiletuǵın taza aǵash beti bar paneller (tools/tayhu-render/grain.py)
const GRAIN = ['B-340', 'B-342', 'B-343', 'B-263', 'B-264', 'B-4', 'B-258', 'B-259'];
export const PANELS = L.map(([code, f, o]) => ({
  id: code.toLowerCase(), code, f, note: o.n || '', pair: o.pair, type: 'panel', w: 1.22, l: 3,
  r: o.r ?? .5, m: o.m || 0, cc: o.cc || 0, bump: o.bump ?? (f === 1 ? 0 : .7), rib: o.rib || 0,
  grain: GRAIN.includes(code) ? `panels/g/${code.toLowerCase()}.jpg` : '',
  img: `panels/${code.toLowerCase()}.jpg`, sw: `panels/s/${code.toLowerCase()}.jpg`
}));
export const SLATS = [
  { id: 'sl-walnut', name: 'Жаңғақ', c: '#7a4f33', tex: { k: 'wood', c: ['#875a3b', '#4f301e'], seed: 17 } },
  { id: 'sl-oak', name: 'Емен', c: '#c8a87c', tex: { k: 'wood', c: ['#d6bb93', '#a07e55'], seed: 18 } },
  { id: 'sl-black', name: 'Қара', c: '#242426', tex: { k: 'solid', c: ['#242426'], gloss: .2 } },
  { id: 'sl-white', name: 'Ақ', c: '#eeebe5', tex: { k: 'solid', c: ['#eeebe5'], gloss: .25 } }
].map(s => ({ ...s, type: 'slat', w: .16, l: 3, flutes: 3 }));

/* tayar dizaynlar; súwreti designs/<nomer>.jpg */
export const DESIGNS = [
  { p: 'b-340', b: 'b-224', scene: 'divan', mix: 'portal', prof: 'gold', floor: 'lam-oak' },
  { p: 'b-342', b: 'b-330', scene: 'yatoq', mix: 'portal', prof: 'black', floor: 'lam-grey', night: 1 },
  { p: 'b-210', b: 'b-243', scene: 'tv', mix: 'duo', prof: 'gold', floor: 'tile-white' },
  { p: 'b-264', b: 'b-224', scene: 'yatoq', mix: 'full', prof: 'gold', floor: 'lam-oak' },
  { p: 'b-29', s: 'sl-walnut', scene: 'tv', mix: 'slat', prof: 'gold', floor: 'lam-walnut' },
  { p: 'b-343', b: 'b-312', scene: 'as', mix: 'portal', prof: 'gold', floor: 'lam-oak' },
  { p: 'b-259', b: 'b-282', scene: 'ofis', mix: 'portal', prof: 'black', floor: 'tile-grey' },
  { p: 'b-242', b: 'b-224', scene: 'divan', mix: 'duo', prof: 'gold', floor: 'lam-walnut', night: 1 }
];
