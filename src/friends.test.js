import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const real = Date.now; let t = Date.UTC(2027, 1, 10, 9); Date.now = () => t;
const St = await import('./state.js'), F = await import('./friends.js'), D = await import('./data.js'), { SPECIES } = await import('./flowers.js'), { default: EN } = await import('./lang-en.js');
const bad = r => assert.equal(typeof r, 'string'), put = (k, n) => { St.S.store.fill(null); assert.ok(St.addTo(St.S.store, k, n, 1)); };

test('у каждого жителя есть вкусы, гостинец, фото и секрет, всё переведено', () => {
  assert.deepEqual(Object.keys(F.PALS).sort(), D.NEIGHBORS.map(n => n.id).sort());
  for (const [id, P] of Object.entries(F.PALS)) {
    for (const k of [...P.love, ...P.bad, P.box[0]]) assert.ok(F.isGoods(k) || SPECIES[k], id + ' ' + k);
    for (const k of P.love) assert.equal(F.tasteOf(id, SPECIES[k] ? k + '_red' : k), 3); for (const k of P.bad) assert.equal(F.tasteOf(id, k), 0);
    assert.ok(D.FURN['ph_' + id].won); for (const s of [P.hi, P.tip, D.FURN['ph_' + id].name]) assert.ok(EN[s], s);
  }
});
test('разговор и подарок — раз в день, просьба выполняется один раз, чужие ключи отклоняются', () => {
  const S = St.S; for (const id of ['x', '__proto__', 'constructor', 5, null]) { bad(St.act.friendHi(id)); bad(St.act.friendGift(id, 'logs')); bad(St.act.friendAsk(id)); bad(St.act.friendBox(id)); bad(St.act.friendHelp(id)); }
  assert.equal(St.act.friendHi('misha').n, 3); assert.equal(St.act.friendHi('misha').old, true); assert.equal(S.pal.misha.p, 3);
  bad(St.act.friendGift('misha', '__proto__')); bad(St.act.friendGift('misha', 'pike')); put('pike', 2); const r = St.act.friendGift('misha', 'pike'); assert.equal(r.q, 3); assert.equal(St.haveGoods('pike'), 1); bad(St.act.friendGift('misha', 'pike'));
  const q = S.pal.misha.q; assert.ok(q.n >= 1 && q.c >= 5); bad(St.act.friendAsk('misha')); put(q.k, q.n); const c0 = S.coins, a = St.act.friendAsk('misha'); assert.equal(a.up, 1); assert.ok(S.coins >= c0 + q.c + F.COINS[0]); assert.equal(St.haveGoods(q.k), 0); bad(St.act.friendAsk('misha'));
  t += 864e5; St.act.friendHi('misha'); assert.ok(S.pal.misha.q);
});
test('сердечки: фото на третьем, гостинец с четвёртого, полив с пятого', () => {
  const S = St.S; bad(St.act.friendBox('valya')); bad(St.act.friendHelp('valya')); let ups = [], days = 0;
  while (F.heartsOf(St.pal('valya').p) < 5) { t += 864e5; days++; const r = [St.act.friendHi('valya')]; put('jam', 1); r.push(St.act.friendGift('valya', 'jam')); const q = S.pal.valya.q; put(q.k, q.n); r.push(St.act.friendAsk('valya')); for (const x of r) if (x.up) ups.push(x.up); }
  assert.deepEqual(ups, [1, 2, 3, 4, 5]); assert.ok(days >= 7 && days <= 14, String(days)); assert.equal(S.won.ph_valya, 1);
  put('logs', 1); assert.equal(St.act.friendBox('valya').k, 'carrot'); assert.equal(St.haveGoods('carrot'), 3); bad(St.act.friendBox('valya'));
  const i = S.plots.findIndex(p => p.owner === 'me'), bed = S.plots[i].items.find(o => D.ITEMS[o.type].bed); bed.crop = { k: 'carrot', t }; const r = St.act.friendHelp('valya'); assert.ok(r.n >= 1); assert.ok(bed.crop.t < t && bed.crop.w === 1); bad(St.act.friendHelp('valya'));
  bed.crop = { k: 'carrot', t }; bad(St.act.friendHelp('petr')); Date.now = real;
});
