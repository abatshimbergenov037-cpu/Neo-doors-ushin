// Bambuk panel esabın tekseriw: node tools/bambuk-test.mjs
import assert from 'node:assert/strict';
import { calcProject, pack, packBars, subtract } from '../bambuk/js/calc.js';

const P = { id: 'p', type: 'panel', w: 1.22, l: 2.8, price: 100 };
const R = { id: 'r', type: 'slat', w: 0.16, l: 2.9, price: 10 };
const S = { catalog: [P, R], prof: { len: 2.8, joint: 5, inner: 5, edge: 5 }, glue: { m2: 2.5, price: 3 }, labor: 0, edgeTop: false, edgeBottom: false };
const wall = (mat, extra = {}) => ({ zones: [{ mat }], open: [], ...extra });
const room = (L, W, H, walls) => ({ L, W, H, walls });
const line = (c, k) => c.lines.find(l => l.key === k);
let n = 0;
const t = (name, f) => { f(); n++; console.log('ok', name); };

t('subtract', () => {
  assert.deepEqual(subtract(0, 3, [[1, 2]]), [[0, 1], [2, 3]]);
  assert.deepEqual(subtract(0, 3, [[0, 2.1]]), [[2.1, 3]]);
});

t('one wall 3.66 x 2.8 = 3 full sheets, 2 joints', () => {
  const c = calcProject({ rooms: [room(3.66, 3, 2.8, [wall('p'), wall(''), wall(''), wall('')])] }, S);
  assert.equal(line(c, 'm:p').qty, 3);
  assert.ok(Math.abs(c.area - 3.66 * 2.8) < 1e-9);
  const w = c.rooms[0].walls[0];
  assert.equal(w.prof.filter(l => l.t === 'joint').length, 2);
  // both wall ends meet unpanelled walls → two edge lines, no inner corner
  assert.equal(w.prof.filter(l => l.t === 'edge').length, 2);
  assert.equal(line(c, 'p:inner'), undefined);
});

t('partial column: 4.0 m wall → 3 full + 0.34 strip, all in 4 sheets', () => {
  const c = calcProject({ rooms: [room(4, 3, 2.8, [wall('p'), wall(''), wall(''), wall('')])] }, S);
  assert.equal(line(c, 'm:p').qty, 4);
});

t('two narrow strips share one sheet', () => {
  // walls 1 and 3: 3.0 m each → 2 full + 0.56 strip each; both 0.56 strips fit in one 1.22 sheet
  const c = calcProject({ rooms: [room(3, 3, 2.8, [wall('p'), wall(''), wall('p'), wall('')])] }, S);
  assert.equal(line(c, 'm:p').qty, 5);
});

t('low wainscot: 1.2 m high pieces, two per sheet', () => {
  const c = calcProject({ rooms: [room(4.88, 3, 2.8, [wall('p', { h: 1.2 }), wall(''), wall(''), wall('')])] }, S);
  assert.equal(line(c, 'm:p').qty, 2); // 4 columns × 1.2 m, two pieces per 2.8 m sheet
  const top = c.rooms[0].walls[0].prof.filter(l => l.t === 'edge' && l.y0 === 1.2);
  assert.equal(top.length, 1); // edge profile along the top
});

t('tall wall 3.2 m: extra 0.4 m pieces pack together', () => {
  const c = calcProject({ rooms: [room(6.1, 3, 3.2, [wall('p'), wall(''), wall(''), wall('')])] }, S);
  // 5 columns: 5 × 2.8 + 5 × 0.4 (all 0.4 pieces fit in one sheet) = 6
  assert.equal(line(c, 'm:p').qty, 6);
  assert.equal(c.rooms[0].walls[0].prof.filter(l => l.t === 'joint' && l.y0 === l.y1).length, 5);
});

t('a door as wide as a column saves the piece under it', () => {
  const door = { t: 'door', x: 1.22, w: 1.22, h: 2.1 };
  const c = calcProject({ rooms: [room(3.66, 3, 2.8, [wall('p', { open: [door] }), wall(''), wall(''), wall('')])] }, S);
  // columns 1 and 3 full; column 2 only 0.7 m above the door → 3 sheets still (0.7 does not fit with 2.8 pieces)
  assert.equal(line(c, 'm:p').qty, 3);
  const w = c.rooms[0].walls[0];
  assert.ok(Math.abs(w.area - (3.66 * 2.8 - 1.22 * 2.1)) < 1e-9);
  // door edges: two sides + top
  assert.equal(w.prof.filter(l => l.t === 'edge' && l.x0 === l.x1 && (l.x0 === 1.22 || l.x0 === 2.44) && l.y1 === 2.1).length, 2);
  assert.equal(w.prof.filter(l => l.t === 'edge' && l.y0 === 2.1 && l.y1 === 2.1).length, 1);
});

t('inner corners between panelled walls', () => {
  const c = calcProject({ rooms: [room(4, 3, 2.8, [wall('p'), wall('p'), wall('p'), wall('p')])] }, S);
  const inner = c.rooms[0].walls.flatMap(w => w.prof.filter(l => l.t === 'inner'));
  assert.equal(inner.length, 4);
  assert.equal(line(c, 'p:inner').qty, 4);
});

t('slats: 0.16 wide columns, offcuts reused', () => {
  const c = calcProject({ rooms: [room(1.6, 3, 1.4, [wall('r'), wall(''), wall(''), wall('')])] }, S);
  // 10 columns × 1.4 m; two 1.4 m pieces per 2.9 m slat → 5 slats
  assert.equal(line(c, 'm:r').qty, 5);
});

t('zones: marble centre, slats on the sides', () => {
  const w0 = { zones: [{ w: 1.38, mat: 'r' }, { w: 2.44, mat: 'p' }, { mat: 'r' }], open: [] };
  const c = calcProject({ rooms: [room(5.2, 4, 2.8, [w0, wall(''), wall(''), wall('')])] }, S);
  assert.equal(line(c, 'm:p').qty, 2);
  assert.equal(line(c, 'm:r').qty, 18); // 9 + 9 columns of 2.8 m
  assert.ok(Math.abs(c.area - 5.2 * 2.8) < 1e-9);
});

t('reserve, overrides, discount', () => {
  const prj = { rooms: [room(3.66, 3, 2.8, [wall('p'), wall(''), wall(''), wall('')])], opts: { reserve: 10, discount: 10 }, over: { 'p:edge': 1 } };
  const c = calcProject(prj, S);
  assert.equal(line(c, 'm:p').qty, 4); // 3 × 1.1 = 3.3 → 4
  assert.equal(line(c, 'p:edge').qty, 1);
  assert.equal(c.disc, Math.round(c.sub / 10));
});

t('pack and bars', () => {
  assert.equal(pack([{ w: 0.6, h: 2.8 }, { w: 0.6, h: 2.8 }], 1.22, 2.8).length, 1);
  assert.equal(pack([{ w: 0.7, h: 2.8 }, { w: 0.6, h: 2.8 }], 1.22, 2.8).length, 2);
  assert.equal(packBars([2.1, 0.6, 2.8, 1.0], 2.8).bars, 3);
});

console.log(`\n${n} tests passed`);
