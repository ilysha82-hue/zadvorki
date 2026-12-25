import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), F = await import('./flowers.js'), D = await import('./data.js');

test('питомник: из трёх базовых цветов выводятся все девять', () => {
  assert.equal(F.FLOWERS.length, 27); for (const k of F.FLOWERS) assert.ok(D.RES[k].name && D.RES[k].price);
  const got = new Set(F.BASE); for (let r = 0; r < 8; r++) for (const a of [...got]) for (const b of [...got]) for (let q = 0; q < 1; q += .05) { const k = F.mix('rose_' + a, 'rose_' + b, q, .1); assert.ok(F.isFlower(k)); got.add(F.partsOf(k).c); }
  assert.equal(got.size, 9);
});
test('питомник: купить, высадить, скрестить, забрать — один раз; чужого и мусора нельзя', () => {
  const S = St.S, i = S.plots.findIndex(p => p.owner === 'me'), p = S.plots[i], bad = r => assert.equal(typeof r, 'string'), n0 = Date.now; S.coins = 5000; S.store = S.store.map(() => null);
  p.items.push({ id: 9001, type: 'flowers', x: 0, z: 0, r: 0 }, { id: 9002, type: 'roses', x: 1, z: 0, r: 0 }, { id: 9003, type: 'nursery', x: 9, z: 0, r: 0 });
  bad(St.act.seedling('rose_blue')); bad(St.act.seedling('__proto__')); const u = St.uyut(i);
  for (const k of ['rose_red', 'rose_yellow', 'tulip_red']) assert.ok(St.act.seedling(k).k);
  bad(St.act.cross(i, 9003, 'rose_red', 'rose_yellow')); bad(St.act.bloom(i, 9001, 'rose_blue')); bad(St.act.bloom(i, 9003, 'rose_red')); bad(St.act.bloom(i, 9001, null));
  St.act.bloom(i, 9001, 'rose_red'); St.act.bloom(i, 9002, 'rose_yellow'); assert.equal(St.uyut(i), u + 2); assert.equal(St.haveGoods('rose_red'), 0);
  bad(St.act.cross(i, 9003, 'rose_red', 'rose_red')); bad(St.act.cross(i, 9003, 'rose_red', 'tulip_red')); assert.equal(St.act.cross(i, 9003, 'rose_red', 'rose_yellow'), null); bad(St.act.cross(i, 9003, 'rose_red', 'rose_yellow')); bad(St.act.wineTake(i, 9003));
  Date.now = () => n0() + F.CROSS_TIME * 1000 + 50; try { const r = St.act.wineTake(i, 9003); assert.equal(r.got[0][0].split('_')[0], 'rose'); assert.equal(St.haveGoods(r.got[0][0]), 1); bad(St.act.wineTake(i, 9003)); } finally { Date.now = n0; }
  St.act.bloom(i, 9001, 'tulip_red'); assert.ok(St.haveGoods('rose_red') >= 1); St.act.sell(i, 9001); assert.equal(St.haveGoods('tulip_red'), 1);
});
