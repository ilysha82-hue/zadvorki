import test from 'node:test';
import assert from 'node:assert/strict';
import { canPlace, covers, fp, PLOTS, plotAt, PW, PD, gateOut, gateIn, toWorld, toLocal, netPath, LINES, BANDS, BASE, STATIC, QUAY, RIVER, riverHit, ALL_PATHS } from './layout.js';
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
test('36 участков, 12 в Заречье и 29 на окраинах, не перекрываются, старые номера на месте', () => {
  assert.equal(BASE, 36); assert.equal(STATIC, 77); assert.equal(PLOTS.length, 77);
  for (const a of PLOTS) for (const b of PLOTS) if (a !== b) assert.ok(Math.abs(a.x - b.x) >= PW - .01 || Math.abs(a.z - b.z) >= PD, `${a.x},${a.z} / ${b.x},${b.z}`);
  for (let i = 0; i < 6; i++) { assert.equal(PLOTS[i].z, -8); assert.equal(PLOTS[i + 6].z, 14); }
  assert.equal(plotAt(PLOTS[2].x, PLOTS[2].z), 2);
  assert.equal(PLOTS.slice(0, BASE).filter(p => p.f < 0).length, 12); // в кварталах половина калиток смотрит назад
  for (const p of PLOTS.slice(BASE)) assert.ok(!riverHit(p.x, p.z, PW / 2, PD / 2), 'участок Заречья в реке');
});
test('калитки выходят на тротуар, развёрнутые — на верхний', () => {
  PLOTS.forEach((p, i) => {
    const o = gateOut(i), n = gateIn(i);
    assert.ok([...LINES, QUAY].some(z => Math.abs(z - o.z) < .01), `участок ${i}`);
    assert.equal(Math.sign(o.z - p.z), p.f);
    assert.ok(Math.abs(n.z - p.z) < PD / 2);
    const w = toWorld(i, 2, 3), l = toLocal(i, w.x, w.z); assert.ok(Math.abs(l.x - 2) < 1e-9 && Math.abs(l.z - 3) < 1e-9);
  });
});
test('от любой калитки можно дойти до любой', () => {
  for (const [a, b] of [[2, 30], [12, 14], [0, 35], [27, 25], [6, 11], [2, 40], [36, 47], [44, 0], [2, 50], [48, 76], [60, 40], [70, 12]]) {
    const path = netPath(gateOut(a), gateOut(b)), last = path[path.length - 1];
    assert.ok(Math.hypot(last.x - gateOut(b).x, last.z - gateOut(b).z) < .01);
    let p = gateOut(a);
    for (const q of path) { assert.ok(plotAt((p.x + q.x) / 2, (p.z + q.z) / 2) < 0, `${a}→${b} через участок`); p = q; }
  }
});
test('стартовые раскладки помещаются, соседи на разных участках', () => {
  for (const list of [START_ITEMS, ...NEIGHBORS.map(n => n.items)]) {
    const items = [];
    list.forEach(([type, x, z, r = 0], id) => { const it = { id, type, x, z, r }; assert.ok(canPlace(items, it), `${type} ${x},${z}`); items.push(it); });
  }
  assert.equal(new Set(NEIGHBORS.map(n => n.plot)).size, NEIGHBORS.length);
  assert.ok(BANDS.length >= 4);
});
test('участки редактора с сервера не задевают окраины, всего 82', () => {
  const extra = [[-60.6, 14], [57, -8], [-57, -8], [57, 14], [-57, 36]];
  assert.equal(STATIC + extra.length, 82);
  for (const [x, z] of extra) {
    for (const p of PLOTS) assert.ok(Math.abs(p.x - x) >= PW - .01 || Math.abs(p.z - z) >= PD, `${x},${z} / ${p.x},${p.z}`);
    for (const f of ALL_PATHS) assert.ok(Math.abs(f.x - x) >= PW / 2 + 1.2 || z + PD / 2 <= f.z0 || z - PD / 2 >= f.z1, `дорожка ${f.x} через ${x},${z}`);
  }
});
