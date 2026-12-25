import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), Mz = await import('./museum.js'), D = await import('./data.js'), Pit = await import('./pit.js');

test('музей: у каждого экспоната есть вид, подарок и источник', () => {
  const all = Object.values(Mz.HALLS).flatMap(z => z.k); assert.equal(new Set(all).size, all.length);
  for (const [h, z] of Object.entries(Mz.HALLS)) { assert.ok(D.FURN[z.prize].won); for (const k of z.k) { assert.ok(z.give ? D.RES[k] : h === 'sky' ? D.CONSTS[k] : h === 'night' ? D.GUESTS[k] : D.FURN[k], k); assert.ok(Mz.hintOf(k)); } }
  const n = {}; for (let i = 0; i < Pit.PITW * Pit.PITH; i++) { const d = Pit.dropOf(i); if (d?.rare) n[d.k] = (n[d.k] || 0) + 1; }
  assert.ok(n.amber > 5 && n.ammonite > 5 && n.amber + n.ammonite < 60, JSON.stringify(n));
});
test('музей: сдать один раз, подарок один раз и только за полный зал', () => {
  const S = St.S; S.won = {}; S.mz = undefined; S.store = S.store.map(() => null); const c = Mz.HALLS.river.k; c.forEach((k, i) => { S.store[i] = { k, n: 2, c: 10 }; });
  assert.equal(typeof St.act.museumPrize('river'), 'string'); assert.equal(typeof St.act.museumGive('carrot'), 'string'); assert.equal(typeof St.act.museumGive('__proto__'), 'string'); assert.equal(typeof St.act.museumGive('fox'), 'string');
  for (const k of c) assert.ok(St.act.museumGive(k).xp); assert.equal(typeof St.act.museumGive(c[0]), 'string'); assert.equal(St.haveGoods(c[0]), 1);
  const was = S.coins; assert.equal(St.act.museumPrize('river').p, 'aquarium'); assert.ok(S.coins >= was + 300); assert.equal(S.won.aquarium, 1);
  assert.equal(typeof St.act.museumPrize('river'), 'string'); assert.equal(typeof St.act.museumPrize('__proto__'), 'string'); assert.equal(typeof St.act.museumPrize(1), 'string');
  let g = 0; for (let i = 0; i < 6000; i++) { S.st.fish = i; if (St.fishFor(i % 50, 40 + i % 7) === 'goldfish') g++; } assert.ok(g > 40 && g < 160, 'золотых ' + g);
});
