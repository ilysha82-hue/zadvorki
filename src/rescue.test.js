import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), R = await import('./rescue.js'), D = await import('./data.js'), L = await import('./layout.js'), W = await import('./weather.js'), Tr = await import('./treasure.js'), En = await import('./lang-en.js');
const S = St.S, EN = En.default || Object.values(En)[0], bad = r => assert.equal(typeof r, 'string', JSON.stringify(r)), base = Math.floor(Date.now() / 864e5) * 864e5, at = ms => { St.net.skew = base + ms - Date.now(); }, NEW = ['fire', 'hospital', 'beacon'];
test('места трёх строек и переводы', () => {
  for (const k of NEW) { const s = L.SITES.find(q => q.k === k); assert.ok(EN[D.PROJECTS[k].name] && EN[D.PROJECTS[k].bonus], k); for (const p of L.PLOTS) assert.ok(Math.abs(p.x - s.x) > 5.7 + L.PW / 2 || Math.abs(p.z - s.z) > 4.9 + L.PD / 2, k + ' участок ' + p.x + ',' + p.z); for (const [x, z] of Tr.SPOTS) assert.ok(Math.abs(x - s.x) > 6.7 || Math.abs(z - s.z) > 5.9, k + ' клад ' + x + ',' + z); for (const r of L.ROADS) assert.ok(Math.abs(r - s.z) > 4.9 + 2.5, k + ' дорога'); assert.ok(!L.cafeHit(s.x, s.z, 5.7, 4.9) && !L.riverHit(s.x, s.z, 5.7, 4.9) && !L.pitHit(s.x, s.z, 5.7, 4.9) && !L.railHit(s.x, s.z, 5.7, 4.9) && !L.museumHit(s.x, s.z, 5.7, 4.9) && !L.fairHit(s.x, s.z, 5.7, 4.9), k); }
  for (const q of R.ILLS) assert.ok(EN[q], q);
});
test('пожар: по расписанию, тушат вместе, награда один раз', () => {
  const f = R.fireAt(base), who = new Set(); for (let i = 0; i < 300; i++) { const q = R.fireAt(base + i * R.FIRE_EVERY); assert.equal(q.to - q.from, R.FIRE_LEN); assert.ok(q.from >= q.s * R.FIRE_EVERY && q.to <= (q.s + 1) * R.FIRE_EVERY); who.add(q.w); } assert.ok(who.size > 7);
  S.town = {}; at(f.from - base + 1e3); bad(St.act.douse()); assert.equal(St.fireNow(), null); S.town.fire = { have: {}, by: {}, done: 1 }; S.coins = 0; at(f.from - base - 5e3); bad(St.act.douse()); at(f.from - base + 1e3);
  for (let i = 1; i <= R.FIRE_NEED; i++) { const r = St.act.douse(); assert.equal(r.n, i); assert.equal(r.out, i === R.FIRE_NEED); } bad(St.act.douse()); assert.equal(St.fireNow().on, false); const c = S.coins; assert.equal(St.act.fireThanks().n, 1); assert.equal(S.coins - c, R.FIRE_THANKS); bad(St.act.fireThanks());
  const g = R.fireAt(base + R.FIRE_EVERY); at(g.from - base + 1e3); assert.equal(St.act.douse().n, 1); assert.equal(St.fireNow().prize, null); S.town.fire.c = { s: g.s, n: R.FIRE_NEED, by: { u77: 16 } }; assert.equal(St.fireNow().prize, null); bad(St.act.fireThanks());
});
test('больница: раз в игровой день, бодрость дольше', () => {
  at(864e5); S.store.fill(null); S.bag.fill(null); bad(St.act.heal()); S.food = {}; St.addTo(S.store, 'shchi', 2, 2); const eat = () => { const b = S.food.walk || 0; St.act.eat('store', S.store.findIndex(x => x?.k === 'shchi')); return S.food.walk - Math.max(b, base); };
  S.town.hospital = { have: {}, by: {}, done: 1 }; const P = St.patientNow(); assert.equal(P.need.length, 3); assert.notEqual(P.need[0][0], P.need[1][0]); bad(St.act.heal()); for (const [k, n] of P.need) { assert.ok(St.goodsInfo(k)?.name && D.rawPrice(k) > 0, k); St.addTo(S.store, k, n, n); } const c = S.coins; const r = St.act.heal(); assert.ok(r.coins >= 40 && S.coins - c >= r.coins); for (const [k] of P.need) assert.ok(!S.store.some(x => x?.k === k)); bad(St.act.heal()); at(864e5 + 1.8e6); assert.equal(St.patientNow().ok, false);
});
test('маяк: сом только ночью и только после стройки', () => {
  const night = t => { for (let m = 0; m < 60; m++) if (W.isNight(base + m * 6e4) === t) return m * 6e4; }, z = (L.RIVER.z0 + L.RIVER.z1) / 2, count = () => { let n = 0; for (let i = 0; i < 400; i++) { S.st.fish = i; if (St.fishFor(2, z) === 'catfish') n++; } return n; };
  at(night(true)); delete S.town.beacon; assert.equal(count(), 0); S.town.beacon = { have: {}, by: {}, done: 1 }; const n = count(); assert.ok(n > 40 && n < 140, 'сомов ' + n); at(night(false)); assert.equal(count(), 0); assert.ok(D.RES.catfish && D.FISH.catfish);
});
