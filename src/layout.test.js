import test from 'node:test';
import assert from 'node:assert/strict';
import { canPlace, covers, position, centers } from './layout.js';
test('three rows of four distinct plots', () => { assert.equal(centers.length, 12); assert.equal(new Set(centers.map(p => p.z)).size, 3); });
test('house occupies all sixteen cells and fits at plot edge', () => {
  const house = { type: 'house', x: 4, z: 10, r: 0 };
  assert.ok(canPlace([], house));
  assert.ok(!canPlace([], { ...house, x: 5 }));
  assert.ok(!canPlace([], { ...house, z: 11 }));
  assert.ok(covers(house, 7, 13));
  assert.ok(!canPlace([house], { type: 'bed', x: 7, z: 13, r: 0 }));
  assert.ok(canPlace([house], { type: 'bed', x: 3, z: 13, r: 0 }));
});
test('trees reserve space and rotation preserves valid boundaries', () => {
  assert.ok(!canPlace([], { type: 'tree', x: 7, z: 0, r: 1 }));
  assert.ok(canPlace([], { type: 'bench', x: 7, z: 13, r: 1 }));
  assert.deepEqual(position({ type: 'house', x: 2, z: 5, r: 0 }), { x: 0, z: 0 });
});
test('garage occupies three by three cells', () => {
  const garage={type:'garage',x:5,z:11,r:0};
  assert.ok(canPlace([],garage));
  assert.ok(!canPlace([garage],{type:'flowers',x:7,z:13,r:0}));
  assert.ok(canPlace([garage],{type:'flowers',x:4,z:13,r:0}));
});
