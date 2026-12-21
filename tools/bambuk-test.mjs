// Bambuk panel esabın tekseriw: node tools/bambuk-test.mjs
import assert from 'node:assert/strict';
import { calcProject, pack, packBars, subtract, planOf, wallCount, cornerTurn, closeWalls, roomFromWalls } from '../bambuk/js/calc.js';
import { fits, furnAuto, FURN } from '../bambuk/js/room3d.js';
import { squareToQuad, invert3, apply3, quadAspect, inQuad, quadArea, clipArea, facing, floorMap, fitLight, wallFrame, innerAngle } from '../bambuk/js/photo.js';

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

t('six-sided room: six walls a side long, six inner corners', () => {
  const r = { shape: 'poly', n: '6', a: '2', H: 2.8, walls: Array.from({ length: 6 }, () => wall('p')) };
  const c = calcProject({ rooms: [r] }, S), lay = c.rooms[0];
  assert.equal(lay.walls.length, 6);
  lay.walls.forEach(w => assert.ok(Math.abs(w.width - 2) < 1e-9));
  assert.ok(Math.abs(c.area - 6 * 2 * 2.8) < 1e-9);
  assert.equal(lay.walls.flatMap(w => w.prof).filter(l => l.t === 'inner').length, 6);
  const P = planOf(r);
  assert.ok(Math.abs(P.area - 3 * Math.sqrt(3) / 2 * 4) < 1e-9);
  assert.ok(Math.abs(P.L - 4) < 1e-9 && Math.abs(P.W - 2 * Math.sqrt(3)) < 1e-9);
});

t('round room: walls along the curve, no corners between them', () => {
  const r = { shape: 'round', n: 4, D: 4, H: 2.8, walls: Array.from({ length: 4 }, () => wall('p')) };
  const c = calcProject({ rooms: [r] }, S), lay = c.rooms[0];
  lay.walls.forEach(w => assert.ok(Math.abs(w.width - Math.PI) < 1e-9));
  assert.ok(Math.abs(c.area - 4 * Math.PI * 2.8) < 1e-9);
  const pr = lay.walls.flatMap(w => w.prof);
  assert.equal(pr.filter(l => l.t === 'inner').length, 0);
  // each wall: 3 columns (1.22 + 1.22 + 0.70) → 2 joints inside, 1 at its end where the next wall starts
  assert.equal(pr.filter(l => l.t === 'joint').length, 12);
  assert.ok(Math.abs(planOf(r).area - 4 * Math.PI) < 1e-9);
  assert.ok(Math.abs(planOf(r).per - 4 * Math.PI) < 1e-9);
});

t('rectangle with a half-round back wall', () => {
  const r = room(4, 3, 2.8, [wall('p', { bend: '2' }), wall('p'), wall('p'), wall('p')]);
  const c = calcProject({ rooms: [r] }, S), lay = c.rooms[0];
  assert.ok(Math.abs(lay.walls[0].width - 2 * Math.PI) < 1e-9);
  assert.ok(Math.abs(lay.walls[0].R - 2) < 1e-9);
  // the half circle goes on from the side walls without a corner: corners only at the front
  assert.equal(lay.walls.flatMap(w => w.prof).filter(l => l.t === 'inner').length, 2);
  assert.ok(Math.abs(planOf(r).area - (12 + 2 * Math.PI)) < 1e-9);
  // a curve can not be deeper than half the wall
  assert.ok(Math.abs(calcProject({ rooms: [room(4, 3, 2.8, [wall('p', { bend: 9 }), wall(''), wall(''), wall('')])] }, S).rooms[0].walls[0].width - 2 * Math.PI) < 1e-9);
});

t('shapes: wall counts and old rooms', () => {
  assert.equal(wallCount({}), 4);
  assert.equal(wallCount({ shape: 'poly' }), 6);
  assert.equal(wallCount({ shape: 'poly', n: '2' }), 3);
  assert.equal(wallCount({ shape: 'round', n: '40' }), 12);
  const P = planOf({ L: 5, W: 4 });
  assert.deepEqual(P.walls.map(w => w.len), [5, 4, 5, 4]);
  assert.ok(Math.abs(cornerTurn(P.walls[0], P.walls[1]) - Math.PI / 2) < 1e-9);
});

t('drawn room: L-shape has five inner corners and one outer', () => {
  const pts = [[0, 0], [5, 0], [5, 2.2], [2.75, 2.2], [2.75, 4], [0, 4]];
  const r = { shape: 'free', pts, H: 2.8, walls: pts.map(() => wall('p')) };
  assert.equal(wallCount(r), 6);
  const c = calcProject({ rooms: [r] }, S), prof = c.rooms[0].walls.flatMap(w => w.prof);
  assert.equal(prof.filter(l => l.t === 'inner').length, 5);
  assert.equal(prof.filter(l => l.t === 'outer').length, 1);
  assert.ok(line(c, 'p:outer'));
  assert.ok(Math.abs(planOf(r).area - (5 * 4 - 2.25 * 1.8)) < 1e-9);
  assert.ok(Math.abs(c.area - planOf(r).per * 2.8) < 1e-9);
});

t('drawn room: a cut corner is a short wall with two corners of 135°', () => {
  const pts = [[0.8, 0], [4, 0], [4, 3], [0, 3], [0, 0.8]];
  const r = { shape: 'free', pts, H: 2.7, walls: pts.map(() => wall('p')) };
  const P = planOf(r);
  assert.ok(Math.abs(P.walls[4].len - 0.8 * Math.SQRT2) < 1e-9);
  assert.ok(Math.abs(cornerTurn(P.walls[4], P.walls[0]) - Math.PI / 4) < 1e-9);
  assert.ok(Math.abs(P.area - (12 - 0.32)) < 1e-9);
  assert.equal(calcProject({ rooms: [r] }, S).rooms[0].walls.flatMap(w => w.prof).filter(l => l.t === 'inner').length, 5);
  // without its corners a drawn room is the old rectangle
  assert.equal(wallCount({ shape: 'free', pts: [[0, 0], [1, 1]] }), 4);
});

t('walls told with lengths and angles close into a room', () => {
  // a room with a cut corner as read off a photo: 4.6, 5.5, 5.4, 4.7 and 1.1 across the corner — 2 cm off closing
  const pts = closeWalls([4.6, 5.5, 5.4, 4.7, 1.1], [90, 90, 90, 135, 135]);
  const r = { shape: 'free', pts, H: 2.8, walls: pts.map(() => wall('')) }, P = planOf(r);
  // the angles stay as told
  assert.deepEqual(P.walls.map((w, i) => Math.round(180 - cornerTurn(w, P.walls[(i + 1) % 5]) * 180 / Math.PI)), [90, 90, 90, 135, 135]);
  // the lengths move by a centimetre or two
  P.walls.forEach((w, i) => assert.ok(Math.abs(w.len - [4.6, 5.5, 5.4, 4.7, 1.1][i]) < 0.03, `wall ${i + 1}: ${w.len}`));
  assert.equal(closeWalls([4, 3, 4, 3], [90, 90, 90, 90]).join(';'), '-2,-1.5;2,-1.5;2,1.5;-2,1.5');
  // walls that can not make a room
  assert.equal(closeWalls([5, 1, 1], [90, 90, 90]), null);
  assert.equal(closeWalls([4, 3], [90, 90]), null);
});

t('a room told left to right as a photo shows it', () => {
  const corners = pts => { const P = planOf({ shape: 'free', pts, walls: pts.map(() => wall('')) }); return P.walls.map((w, i) => Math.round(180 - cornerTurn(w, P.walls[(i + 1) % P.n]) * 180 / Math.PI)); };
  const lens = pts => planOf({ shape: 'free', pts, walls: pts.map(() => wall('')) }).walls.map(w => Math.round(w.len * 10) / 10);
  // left wall, the slanted corner, the wall ahead, the right wall, the wall behind the camera
  const a = roomFromWalls([4.7, 1.1, 4.6, 5.5, 5.4], [135, 135, 90, 90, 90], 2);
  assert.equal(a.added, false);
  assert.deepEqual(corners(a.pts), [90, 90, 90, 135, 135]);
  assert.deepEqual(lens(a.pts), [4.6, 5.5, 5.4, 4.7, 1.1]);
  // the wall ahead is at the top of the plan
  assert.ok(a.pts[0][1] < 0 && Math.abs(a.pts[0][1] - a.pts[1][1]) < 1e-9);
  // without the wall behind the camera: a straight wall closes the room
  const b = roomFromWalls([4.7, 1.1, 4.6, 5.5], [135, 135, 90, 90], 2);
  assert.equal(b.added, true);
  assert.deepEqual(corners(b.pts), [90, 90, 90, 135, 135]);
  assert.deepEqual(lens(b.pts), [4.6, 5.5, 5.38, 4.7, 1.1].map(v => Math.round(v * 10) / 10));
  // the closing wall comes out square to its neighbours
  assert.ok(Math.abs(b.pts[2][1] - b.pts[3][1]) < 0.011, JSON.stringify(b.pts));
  // three walls of a rectangle
  const c = roomFromWalls([4, 5, 4], [90, 90, 90], 1);
  assert.deepEqual(lens(c.pts), [5, 4, 5, 4]);
  // walls that cross are no room
  assert.equal(roomFromWalls([4, 5, 4], [90, 270, 90], 0), null);
});

t('furniture: what fits inside the room, where a room type puts it', () => {
  const sq = [[-2, -2], [2, -2], [2, 2], [-2, 2]], box = { x0: -0.5, x1: 0.5, z0: -0.25, z1: 0.25 };
  assert.ok(fits(sq, box, 0, 0, 0));
  assert.ok(fits(sq, box, 1.45, 0, 0));
  assert.ok(!fits(sq, box, 1.6, 0, 0));
  // turned a quarter: now it is narrow along x, so it goes nearer the wall
  assert.ok(fits(sq, box, 1.7, 0, Math.PI / 2));
  // an L room: the inner corner must not poke into the piece, though all its corners are inside
  const L = [[-2.6, -2], [2.6, -2], [2.6, 0], [0.25, 0], [0.25, 2], [-2.6, 2]], big = { x0: -1, x1: 1, z0: -1, z1: 1 };
  assert.ok(!fits(L, { x0: -0.3, x1: 0.3, z0: -0.3, z1: 0.3 }, 0.24, -0.01, Math.PI / 4));
  assert.ok(!fits(L, big, 0.4, -0.2, 0));
  assert.ok(fits(L, big, -1.2, 0.5, 0));
  // each room type: known pieces only, all inside its rectangle; an empty room has none
  const fr = { w: 5.2, d: 4, x: 0, z: 0 };
  for (const ty of ['zal', 'yatoq', 'as', 'ofis', 'koridor']) {
    const a = furnAuto(ty, fr);
    assert.ok(a.length >= 2, ty);
    for (const it of a) { assert.ok(FURN.includes(it.k), it.k); assert.ok(Math.abs(it.x) < 2.6 && Math.abs(it.z) < 2, ty + ' ' + it.k); }
  }
  assert.deepEqual(furnAuto('bos', fr), []);
  assert.deepEqual(furnAuto('zal', fr).map(i => i.k), ['tv', 'rug', 'sofa', 'ctable', 'flamp', 'plant']);
});

t('photo: a wall seen in perspective, its real width, what is in the picture', () => {
  const W = 1280, H = 720, f = 0.73 * W, near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
  const proj = ([X, Y, Z]) => [f * X / Z + W / 2, f * Y / Z + H / 2];
  // a wall w × 2.8 m, turned away by ang, seen by a phone camera: the quad gives back its width : height
  for (const [ang, w] of [[0, 4], [50, 4], [-35, 5.5], [70, 2]]) {
    const a = ang * Math.PI / 180, O = [-1.5, -1.5, 3.2], U = [Math.cos(a), 0, Math.sin(a)];
    const P = (s, v) => proj([O[0] + s * U[0], O[1] + v, O[2] + s * U[2]]);
    const q = [P(0, 0), P(w, 0), P(w, 2.8), P(0, 2.8)];
    assert.ok(near(quadAspect(q, W, H), w / 2.8, 1e-3), `${ang}°`);
    // the unit square's corners land on the quad's, and back
    const m = squareToQuad(q), mi = invert3(m);
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([u, v], i) => {
      const [x, y] = apply3(m, u, v);
      assert.ok(near(x, q[i][0], 1e-6) && near(y, q[i][1], 1e-6));
      const [u2, v2] = apply3(mi, x, y);
      assert.ok(near(u2, u, 1e-9) && near(v2, v, 1e-9));
    });
    // straight on, the top and bottom are level; turned away, they slope
    assert.ok(ang ? facing(q) < 0.999 : near(facing(q), 1));
  }
  const sq = [[100, 100], [300, 100], [300, 250], [100, 250]];
  assert.ok(inQuad(sq, 200, 200) && !inQuad(sq, 350, 200));
  assert.equal(quadArea(sq), 200 * 150);
  // a corner far outside the picture: only the part inside counts
  assert.equal(clipArea(sq, W, H), 200 * 150);
  assert.equal(clipArea([[1180, 600], [1480, 600], [1480, 900], [1180, 900]], W, H), 100 * 120);
  assert.equal(clipArea([[1400, 0], [1600, 0], [1600, 100], [1400, 100]], W, H), 0);
});

t('photo: the floor laid from a wall, the light without the stains', () => {
  const W = 1280, H = 960, f = 0.73 * W, near = (a, b, e) => Math.abs(a - b) < e;
  const proj = ([X, Y, Z]) => [f * X / Z + W / 2, f * Y / Z + H / 2];
  // the camera 1.4 m above the floor; a wall 5 m wide, 2.7 m high, 4 m ahead, turned 20°
  const a = 20 * Math.PI / 180, U = [Math.cos(a), 0, Math.sin(a)], N = [-Math.sin(a), 0, Math.cos(a)], O = [-2.2, -1.3, 4];
  const at = (s, v, b = 0) => [O[0] + s * U[0] - b * N[0], O[1] + v, O[2] + s * U[2] - b * N[2]];
  const q = [proj(at(0, 0)), proj(at(5, 0)), proj(at(5, 2.7)), proj(at(0, 2.7))];
  const m = floorMap(q, 2.7, W, H);
  // points on the floor in front of the wall come back as metres along it and towards the camera
  for (const [s, b] of [[0, 0], [5, 0], [2.5, -1.5], [1, -2.2], [4, -0.7]]) {
    const [x, y] = proj(at(s, 2.7, -b)), [A, B] = apply3(m, x, y);
    assert.ok(near(A, s, 1e-6) && near(B, b, 1e-6), `${s} ${b} → ${A} ${B}`);
  }
  // the light: a smooth fall from left to right, a dark stain and a bright cable on it — the fit keeps only the fall
  const L = { w: 100, h: 80, k: 1, m: new Float32Array(8000) };
  const light = (x, y) => 200 - x * 0.6 + y * 0.2;
  for (let y = 0; y < 80; y++) for (let x = 0; x < 100; x++) {
    let l = light(x, y);
    if (Math.hypot(x - 40, y - 40) < 12) l *= 0.5;
    if (x >= 70 && x < 72) l = 255;
    L.m[y * 100 + x] = l;
  }
  const fit = fitLight(L, { x0: 0, y0: 0, x1: 100, y1: 80 }, () => true);
  for (const [x, y] of [[40, 40], [10, 10], [90, 70], [71, 30]]) assert.ok(Math.abs(fit.at(x, y) / light(x, y) - 1) < 0.03, `${x},${y}`);
});

t('photo: the room drawn from the walls on the photo — widths and corners', () => {
  const W = 1280, H = 960, f = 0.73 * W, proj = ([X, Y, Z]) => [f * X / Z + W / 2, f * Y / Z + H / 2];
  // the plan (x right, z ahead): left wall, a slanted corner, the far wall, a column jutting out of it, the far wall again
  const P = [[-2, 0.6], [-2, 4], [-1.5, 4.5], [0.4, 4.5], [0.4, 4.1], [1.0, 4.1], [1.0, 4.5], [2.2, 4.5]];
  const quads = P.slice(1).map((b, i) => { const a = P[i]; return [proj([a[0], -1.4, a[1]]), proj([b[0], -1.4, b[1]]), proj([b[0], 1.4, b[1]]), proj([a[0], 1.4, a[1]])]; });
  const fr = quads.map(q => wallFrame(q, 2.8, W, H));
  fr.forEach((F, i) => assert.ok(Math.abs(F.Wm - Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])) < 1e-6, 'width ' + i));
  assert.deepEqual(fr.slice(1).map((F, i) => innerAngle(fr[i], F)), [135, 135, 90, 270, 270, 90]);
  // the phone held a little up: still the same corners
  const tilt = ([X, Y, Z]) => { const a = 0.15, y = Y * Math.cos(a) - Z * Math.sin(a), z = Y * Math.sin(a) + Z * Math.cos(a); return proj([X, y, z]); };
  const q2 = P.slice(1, 4).map((b, i) => { const a = P[i]; return [tilt([a[0], -1.4, a[1]]), tilt([b[0], -1.4, b[1]]), tilt([b[0], 1.4, b[1]]), tilt([a[0], 1.4, a[1]])]; }).map(q => wallFrame(q, 2.8, W, H));
  assert.deepEqual([innerAngle(q2[0], q2[1]), innerAngle(q2[1], q2[2])], [135, 135]);
});

t('pack and bars', () => {
  assert.equal(pack([{ w: 0.6, h: 2.8 }, { w: 0.6, h: 2.8 }], 1.22, 2.8).length, 1);
  assert.equal(pack([{ w: 0.7, h: 2.8 }, { w: 0.6, h: 2.8 }], 1.22, 2.8).length, 2);
  assert.equal(packBars([2.1, 0.6, 2.8, 1.0], 2.8).bars, 3);
});

console.log(`\n${n} tests passed`);
