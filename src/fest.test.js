import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), Fe = await import('./fest.js'), D = await import('./data.js'), L = await import('./layout.js'), V = await import('./village.js'), En = await import('./lang-en.js');
const bad = r => assert.equal(typeof r, 'string'), EN = En.default || En.EN || Object.values(En)[0];
const day = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5, at = iso => { St.net.skew = Date.parse(iso) - Date.now(); };

test('даты: Пасха по годам, Масленица, границы суток по Москве, праздники не пересекаются', () => {
  for (const [y, m, d] of [[2024, 5, 5], [2025, 4, 20], [2026, 4, 12], [2027, 5, 2], [2028, 4, 16], [2030, 4, 28]]) assert.equal(Fe.easterDay(y), day(y, m, d), y);
  const K = iso => Fe.festAt(Date.parse(iso)); assert.equal(K('2027-03-07T20:59:00Z'), null); assert.deepEqual([K('2027-03-07T21:01:00Z').k, K('2027-03-07T21:01:00Z').i], ['pancake', 0]); assert.equal(K('2027-03-14T12:00:00Z').last, true); assert.equal(K('2027-03-14T21:01:00Z'), null);
  assert.equal(K('2026-12-25T12:00:00Z'), null); assert.equal(K('2027-07-12T12:00:00Z').k, 'village'); assert.equal(K('2027-10-31T12:00:00Z').k, 'halloween');
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2036, 0, 1); t += 864e5) if (Fe.festAt(t)) assert.ok(!D.holiday(t), new Date(t).toISOString());
  const N = Fe.festNext(Date.parse('2026-12-25T12:00:00Z')); assert.deepEqual(N.map(f => f.k), ['newyear', 'pancake', 'easter', 'village', 'halloween']); assert.equal(Fe.festNext(Date.parse('2027-01-20T12:00:00Z'))[4].k, 'newyear');
  assert.ok(Fe.effigyOn(K('2027-03-14T12:00:00Z'), 19) && !Fe.effigyOn(K('2027-03-13T12:00:00Z'), 19) && !Fe.effigyOn(null, 19));
});
test('находки лежат на тротуарах, всё названо и переведено, подарки существуют', () => {
  for (let i = 0; i < 40; i++) { const P = Fe.festSpots(Date.UTC(2027, 2, 8) + i * 864e5); assert.equal(P.length, 10); for (const [x, z] of P) { assert.ok(L.LINES.includes(z)); assert.equal(L.plotAt(x, z), -1); } }
  for (const F of Object.values(Fe.FESTS)) { assert.ok(D.DISHES[F.treat] && D.RES[F.treat].price > 0, F.treat); for (const s of [F.name, F.find[1], F.fun[1], D.RES[F.treat].name]) assert.ok(EN[s], s); for (const [, kind, k] of F.prizes) { const o = { wear: D.WEAR, won: D.FURN, pet: D.PETS }[kind][k]; assert.ok(o && EN[o.name], k); } }
  assert.ok(Array.from({ length: 60 }, (_, i) => V.planAt('valya', Date.parse('2027-03-08T06:00:00Z') + i * 1800e3 + 11e5, false).k).includes('fest'));
});
test('день праздника: 10 находок, 3 забавы, угощение; подарки; новый праздник — с нуля', () => {
  const S = St.S; at('2026-12-25T12:00:00Z'); bad(St.act.festFind(0)); bad(St.act.festFun()); bad(St.act.festTreat());
  const run = iso => { at(iso); const g = []; let n = St.festNow().n; for (let i = 0; i < 10; i++) { const r = St.act.festFind(i); assert.equal(r.all, i === 9); n += r.k; if (r.gift) g.push(r.gift); bad(St.act.festFind(i)); } for (let i = 0; i < 3; i++) { const r = St.act.festFun(); assert.ok(r.k >= 1 && r.k <= 3); n += r.k; if (r.gift) g.push(r.gift); } bad(St.act.festFun()); S.store.fill(null); const r = St.act.festTreat(); n += r.k; assert.equal(St.haveGoods(r.d), 2); if (r.gift) g.push(r.gift); bad(St.act.festTreat()); assert.equal(S.fe.n, n); return g; };
  at('2027-10-25T12:00:00Z'); bad(St.act.festFind(10)); bad(St.act.festFind(-1)); bad(St.act.festFind('1')); bad(St.act.festFind(1.5));
  const g = []; for (let d = 25; d <= 31; d++) g.push(...run(`2027-10-${d}T12:00:00Z`)); assert.deepEqual(g, ['witch', 'jack', 'ghost']); assert.ok(S.pet.own.includes('ghost') && S.owned.includes('witch') && S.won.jack === 1);
  at('2028-10-26T12:00:00Z'); assert.equal(St.festNow().n, 0);
});
