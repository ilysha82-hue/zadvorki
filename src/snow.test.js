import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const real = Date.now; let t = Date.UTC(2026, 11, 25, 9); Date.now = () => t;
const St = await import('./state.js'), Sn = await import('./snow.js'), D = await import('./data.js');
const bad = r => assert.equal(typeof r, 'string');

test('зима: снежинки, спуски и попадания считаются по дням, подарки приходят на порогах', () => {
  const S = St.S; for (const [, k, g] of Sn.PRIZES) assert.ok({ wear: D.WEAR, won: D.FURN, pet: D.PETS }[k][g], g);
  for (const d of ['2026-12-25', '2027-01-03']) { const P = Sn.flakeSpots(d); assert.equal(P.length, Sn.FLAKES); assert.ok(P.every(([x, z]) => Math.hypot(x, z) < .9)); }
  bad(St.act.iceFlake(10)); bad(St.act.iceFlake('1')); bad(St.act.iceFlake(-1)); const gifts = []; let prev = 0;
  for (let day = 0; day < 7; day++, t += 864e5) {
    for (let i = 0; i < Sn.FLAKES; i++) { const r = St.act.iceFlake(i); assert.equal(r.all, i === Sn.FLAKES - 1); if (r.gift) gifts.push(r.gift); bad(St.act.iceFlake(i)); }
    for (let i = 0; i < Sn.RIDES + 2; i++) { const r = St.act.slide(); assert.equal(!!r.k, i < Sn.RIDES); if (r.gift) gifts.push(r.gift); }
    for (let i = 0; i < Sn.BALLS + 2; i++) { const r = St.act.snowball(); assert.equal(!!r.k, i < Sn.BALLS); if (r.gift) gifts.push(r.gift); }
    assert.equal(S.wn.f, prev += 25);
  }
  assert.deepEqual(gifts, Sn.PRIZES.map(p => p[2])); assert.ok(S.pet.own.includes('penguin') && S.owned.includes('pompom') && S.won.snowglobe === 1);
});
test('снеговик: три кома, потом наряд; весной забавы закрыты', () => {
  const S = St.S, i = S.plots.findIndex(p => p.owner === 'me'); S.coins = 500; S.plots[i].items = S.plots[i].items.filter(o => o.type === 'house');
  let ok = false; for (let x = 0; x < 11 && !ok; x++) ok = typeof St.act.place(i, 'snowman', x, 12, 0) !== 'string'; assert.ok(ok);
  const it = S.plots[i].items.at(-1); bad(St.act.snowDress(i, it.id, 1, 1, 1)); assert.equal(it.sg, 0);
  assert.equal(St.act.snowRoll(i, it.id).full, false); St.act.snowRoll(i, it.id); assert.equal(St.act.snowRoll(i, it.id).full, true); bad(St.act.snowRoll(i, it.id));
  St.act.snowDress(i, it.id, 3, 5, 2); assert.deepEqual(it.sm, [3, 5, 2]); bad(St.act.snowDress(i, it.id, 4, 0, 0)); bad(St.act.snowDress(i, it.id, 0, .5, 0));
  t = Date.UTC(2027, 2, 1); bad(St.act.iceFlake(0)); bad(St.act.slide()); bad(St.act.snowball()); Date.now = real;
});
