import test from 'node:test';
import assert from 'node:assert/strict';
import { canPlace, covers, fp, PLOTS, plotAt, PW, gateOut, streetOf } from './layout.js';
import { NEIGHBORS, START_ITEMS } from './data.js';

test('границы и пересечения', () => {
  assert.equal(canPlace([], { type: 'house', x: 6, z: 0, r: 0 }), true);
  assert.equal(canPlace([], { type: 'house', x: 7, z: 0, r: 0 }), false);
  assert.equal(canPlace([{ id: 1, type: 'bed', x: 2, z: 2, r: 0 }], { type: 'bed', x: 3, z: 3, r: 0 }), false);
  assert.equal(canPlace([{ id: 1, type: 'bed', x: 2, z: 2, r: 0 }], { type: 'bed', x: 3, z: 3, r: 0 }, 1), true);
  assert.deepEqual(fp('bench', 1), [1, 2]);
  assert.equal(covers({ type: 'house', x: 1, z: 1, r: 0 }, 4, 4), true);
});
test('калитку занимает только дорожка', () => {
  assert.equal(canPlace([], { type: 'flowers', x: 5, z: 14, r: 0 }), false);
  assert.equal(canPlace([], { type: 'path_stone', x: 5, z: 14, r: 0 }), true);
});
test('участки не перекрываются, проход свободен', () => {
  for (const a of PLOTS) for (const b of PLOTS) if (a !== b && a.row === b.row) assert.ok(Math.abs(a.x - b.x) >= PW);
  assert.equal(plotAt(0, -8), -1);
  assert.equal(plotAt(PLOTS[2].x, PLOTS[2].z), 2);
  assert.equal(streetOf(gateOut(2).x, gateOut(2).z), 1);
  assert.equal(streetOf(gateOut(8).x, gateOut(8).z), 2);
});
test('стартовые раскладки помещаются', () => {
  for (const list of [START_ITEMS, ...NEIGHBORS.map(n => n.items)]) {
    const items = [];
    list.forEach(([type, x, z, r = 0], id) => { const it = { id, type, x, z, r }; assert.ok(canPlace(items, it), `${type} ${x},${z}`); items.push(it); });
  }
});
