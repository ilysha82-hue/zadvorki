import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), Tr = await import('./treasure.js'), D = await import('./data.js'), L = await import('./layout.js');
const bad = r => assert.equal(typeof r, 'string');

test('места кладов: не на участках, улицах и в реке; карта — три разных места подальше друг от друга', () => {
  for (const [x, z] of Tr.SPOTS) { assert.equal(L.plotAt(x, z), -1); assert.ok(L.ROADS.every(r => Math.abs(r - z) > 3.5)); for (const f of ['riverHit', 'pitHit', 'siteHit', 'fairHit', 'museumHit', 'snowHit']) assert.ok(!L[f](x, z, 1, 1), f + x + ',' + z); }
  const at = [0, 0, 0]; for (let q = 0; q < 900; q++) { const m = Tr.newMap(q % 7 + 1, q); assert.equal(new Set(m.c).size, 3); at[m.k]++; assert.deepEqual(m, Tr.newMap(q % 7 + 1, q)); const l = Tr.lootOf(1, q); assert.ok(l.coins >= 150 && l.coins <= 400 && l.got[0][0] !== l.got[1][0]); }
  assert.ok(Math.min(...at) > 230, at.join()); for (const [k] of Tr.LOOT) assert.ok(D.RES[k], k); for (const [, w, k] of Tr.TREASURE_PRIZES) assert.ok({ wear: D.WEAR, won: D.FURN, pet: D.PETS }[w][k], k);
});
test('обрывки с рубки складываются в карту; пустая яма, подсказка друга, клад и подарки', () => {
  const S = St.S; bad(St.act.treasureDig(0)); let n = 0, tree = 0; const chop = () => { S.bag.fill(null); S.chop = {}; let r; do r = St.act.chop(tree % 500); while (!r.felled); tree++; n++; return r.map; };
  let got = 0; while (!S.tr?.m) { if (chop()) got++; assert.ok(n < 100); } assert.equal(got, 4); assert.equal(S.tr.s, 0); const per = n / 4; assert.ok(per > 3 && per < 23, String(per));
  bad(St.act.treasureDig(3)); bad(St.act.treasureDig('0')); bad(St.act.treasureHint('valya')); S.pal = { valya: { p: 40 } };
  const m = S.tr.m, h = St.act.treasureHint('valya'); assert.notEqual(h.j, m.k); bad(St.act.treasureHint('valya')); bad(St.act.treasureDig(h.j)); const w = [0, 1, 2].find(j => j !== m.k && j !== h.j);
  assert.equal(St.act.treasureDig(w).miss, true); bad(St.act.treasureDig(w)); S.store.fill(null); const c = S.coins, r = St.act.treasureDig(m.k); assert.ok(S.coins >= c + r.coins); assert.equal(r.got.length, 2); for (const [k, q] of r.got) assert.equal(St.haveGoods(k), q); assert.equal(S.tr.m, null); bad(St.act.treasureDig(m.k));
  const gifts = []; for (let i = 0; i < 9; i++) { while (!S.tr.m) chop(); S.store.fill(null); const r = St.act.treasureDig(S.tr.m.k); if (r.gift) gifts.push(r.gift); } assert.deepEqual(gifts, ['pirate', 'seachest', 'parrot']); assert.ok(S.pet.own.includes('parrot') && S.owned.includes('pirate') && S.won.seachest === 1);
  while (!S.tr.m) chop(); for (let i = 0; i < 200; i++) chop(); assert.equal(S.tr.s, 4); const r2 = St.act.treasureDig(S.tr.m.k); assert.ok(r2.next && S.tr.m && S.tr.s === 0); // запас обрывков сразу стал картой
});
