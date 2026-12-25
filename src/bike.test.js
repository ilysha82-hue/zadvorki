import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), B = await import('./bike.js'), En = await import('./lang-en.js');
const bad = r => assert.equal(typeof r, 'string'), EN = En.default || En.EN || Object.values(En)[0];

test('велосипед: уровень и деньги, покраска, три тележки прибавляют место', () => {
  const S = St.S; S.xp = 0; S.coins = 1e6; delete S.bk; bad(St.act.bikeOn()); bad(St.act.bikeCart()); bad(St.act.bikePaint('red')); bad(St.act.bikeBuy('red')); // мал уровень
  S.xp = 1e7; const L = St.level().lvl, cap = St.bagCap(); assert.ok(L >= 14); bad(St.act.bikeBuy('constructor')); bad(St.act.bikeBuy(null)); S.coins = B.BIKE.price - 1; bad(St.act.bikeBuy('blue'));
  S.coins = 1e5; St.act.bikeBuy('blue'); assert.deepEqual(S.bk, { c: 'blue', t: 0, on: 1 }); assert.equal(S.coins, 1e5 - 900); bad(St.act.bikeBuy('red')); assert.equal(St.bagCap(), cap);
  bad(St.act.bikePaint('blue')); assert.equal(St.act.bikePaint('pink').c, 'pink'); assert.equal(S.coins, 1e5 - 960);
  for (const [t, n] of [[1, 20], [2, 45], [3, 80]]) { const c = S.coins; assert.equal(St.act.bikeCart().t, t); assert.equal(St.bagCap() - cap, n); assert.equal(c - S.coins, B.CARTS[t].price); } bad(St.act.bikeCart());
  assert.equal(St.act.bikeOn().on, 0); assert.equal(St.act.bikeOn().on, 1); assert.equal(St.bagCap() - cap, 80);
});
test('названия переведены', () => { for (const C of B.CARTS.slice(1)) assert.ok(EN[C.name]); assert.ok(EN['Велосипед'] && EN['Купите велосипед в магазине']); });
