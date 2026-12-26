import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), C = await import('./cafe.js'), D = await import('./data.js'), L = await import('./layout.js'), Tr = await import('./treasure.js');
const S = St.S, bad = r => assert.equal(typeof r, 'string', JSON.stringify(r)), base = Math.floor(Date.now() / 864e5) * 864e5, at = ms => { St.net.skew = base + ms - Date.now(); }, K = Object.keys(D.DISHES), H = 36e5;
const price = k => D.RES[k].price, day = t => Math.floor(t / 1.8e6);
test('место кафе свободно: участки, стройки, клады, река', () => {
  for (const p of L.PLOTS) assert.ok(!L.cafeHit(p.x, p.z, L.PW / 2, L.PD / 2), 'участок ' + p.x); for (const s of L.SITES) assert.ok(!L.cafeHit(s.x, s.z, 5.7, 5)); for (const [x, z] of Tr.SPOTS) assert.ok(!L.cafeHit(x, z, 1.2), 'клад ' + x + ',' + z);
  assert.ok(L.CAFE.z + 6 < L.RIVER.z0 && L.CAFE.z - 6 > L.ROADS.at(-1) + 2); assert.ok(L.CAFE.x - 7.6 > L.PIER.x + 6);
});
test('гости: счёт не зависит от того, сколько раз смотрели; уровни и меню', () => {
  const c0 = { ...C.newCafe(0), m: [{ k: K[0], n: 10 }, { k: K[1], n: 10 }, { k: K[2], n: 5 }] }, once = C.cafeRun(c0, 12 * H, 1, price, day); let c = c0; for (let t = 0; t <= 12 * H; t += 6e4) c = C.cafeRun(c, t, 1, price, day);
  assert.deepEqual(once, c); assert.equal(c.n, 25); assert.equal(c.m.length, 0); assert.ok(c.cash > 0); assert.equal(C.cafeLvl(25), 2); assert.equal(C.cafeRun(c0, 239999, 1, price, day).n, 0); assert.equal(C.cafeRun(c0, 240000, 1, price, day).n, 1);
  assert.deepEqual(c0.m[0], { k: K[0], n: 10 }); assert.deepEqual([0, 14, 15, 50, 120, 250, 9999].map(C.cafeLvl), [1, 1, 2, 3, 4, 5, 5]);
  const v = { ...C.newCafe(0), n: 300, m: [{ k: K[0], n: 400 }] }, r = C.cafeRun(v, 400 * 120e3, 1, price, day), avg = r.cash / 400 / price(K[0]); assert.ok(avg > 1.9 && avg < 2.6, 'средняя надбавка ' + avg);
});
test('действия: поставить, вернуть, забрать выручку', () => {
  at(0); S.cf = null; S.store.fill(null); S.bag.fill(null); S.coins = 0; for (const a of [[K[0], 1], ['wood', 1], ['constructor', 1], [K[0], 0], [K[0], 1.5], [K[0], '1']]) bad(St.act.cafePut(...a)); bad(St.act.cafeCash()); bad(St.act.cafeBack(K[0]));
  for (const k of K.slice(0, 4)) St.addTo(S.store, k, 12, 12); assert.equal(St.act.cafePut(K[0], 50).n, 10); bad(St.act.cafePut(K[0], 1)); assert.equal(St.act.cafePut(K[1], 2).n, 2); assert.equal(St.act.cafePut(K[2], 1).n, 1); bad(St.act.cafePut(K[3], 1));
  St.act.cafeBack(K[2]); assert.equal(S.store.find(x => x?.k === K[2]).n, 12); at(H); const g = St.cafeNow(); assert.equal(g.n, 12); const r = St.act.cafeCash(); assert.equal(r.g, 12); assert.ok(S.coins >= r.coins && r.coins === g.cash); bad(St.act.cafeCash()); assert.equal(St.cafeNow().m.length, 0);
  at(30 * H); assert.equal(St.act.cafePut(K[3], 5).n, 5); assert.equal(St.cafeNow().n, 12); at(30 * H + 240e3 * 5 + 1e3); const q = St.act.cafeCash(); assert.equal(q.g, 5); assert.equal(q.up, true); assert.equal(q.lvl, 2);
});
