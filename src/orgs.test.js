import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), D = await import('./data.js'), L = await import('./layout.js'), En = await import('./lang-en.js');
const S = St.S, EN = En.default || En.EN || Object.values(En)[0], bad = r => assert.equal(typeof r, 'string', JSON.stringify(r)), NEW = ['school', 'club', 'bank'];
const DAY = 1.8e6, base = Math.floor(Date.now() / 864e5) * 864e5 + 2 * 864e5 + 6 * 36e5, at = ms => { St.net.skew = base + ms - Date.now(); };
test('площадки: у каждой стройки есть место, ничего не задевают', () => {
  assert.equal(L.SITES.length, Object.keys(D.PROJECTS).length); for (const s of L.SITES) { assert.ok(Number.isFinite(s.x), s.k); assert.equal(L.PLOTS.findIndex(p => Math.abs(p.x - s.x) < 5.7 + L.PW / 2 && Math.abs(p.z - s.z) < 4.9 + L.PD / 2), -1, s.k); assert.ok(!L.pitHit(s.x, s.z, 5.7, 4.9) && !L.railHit(s.x, s.z, 5.7, 4.9) && !L.fairHit(s.x, s.z, 5.7, 4.9) && !L.museumHit(s.x, s.z, 5.7, 4.9), s.k); for (const o of L.SITES) if (o !== s) assert.ok(Math.abs(o.x - s.x) >= 11.4 || Math.abs(o.z - s.z) >= 9.8, s.k); }
  for (const k of NEW) { assert.ok(EN[D.PROJECTS[k].name] && EN[D.PROJECTS[k].bonus], k); for (const [g] of D.PROJECTS[k].need) assert.ok(g === 'coins' || g === 'work' || St.goodsInfo(g)?.name, g); } for (const [n, , b] of D.FILMS) assert.ok(EN[n] && D.BUFFS[b], n);
});
test('стройка: работа руками с дневным пределом, взносы, готовность', () => {
  at(0); S.town = {}; S.coins = 1e6; bad(St.act.townWork('mill')); bad(St.act.townWork('constructor')); bad(St.act.townGive('school', 'work', 5)); bad(St.act.lesson('wood')); bad(St.act.clubShow()); bad(St.act.bankPut(5)); bad(St.act.bankTake());
  let r; for (let i = 0; i < D.WORK_DAY; i++) { r = St.act.townWork('school'); assert.equal(r.more, i < D.WORK_DAY - 1); } bad(St.act.townWork('school')); assert.equal(S.town.school.have.work, D.WORK_DAY); assert.equal(Object.values(S.town.school.by)[0], D.WORK_DAY * D.WORK_VAL); at(864e5); assert.equal(St.workLeft(), D.WORK_DAY);
  for (const k of NEW) { S.town[k] ??= { have: {}, by: {} }; for (const [g, n] of D.PROJECTS[k].need) S.town[k].have[g] = n; S.town[k].have.work--; assert.ok(St.siteFrac(k) < 1 && !St.built(k)); assert.ok(St.act.townWork(k).ready); assert.ok(St.built(k)); bad(St.act.townWork(k)); }
});
test('школа, дом культуры, сберкасса', () => {
  const w = S.skills?.wood || 0; assert.equal(St.act.lesson('wood').k, 'wood'); assert.equal(S.skills.wood - w, D.LESSON * 1.25); bad(St.act.lesson('wood')); bad(St.act.lesson('toString'));
  at(864e5 + DAY * .5); bad(St.act.clubShow()); at(864e5 + DAY * 1.96); S.food = {}; S.town.club.show = { d: St.nightOf(St.net.skew + Date.now()), by: ['u7', 'u8'] }; const r = St.act.clubShow(); assert.equal(r.min, 20); assert.ok(S.food[r.k]); bad(St.act.clubShow()); at(864e5 + DAY * 2.96); assert.equal(St.act.clubShow().min, 10);
  at(2 * 864e5); S.coins = 30000; S.dep = null; for (const x of [0, -5, 1.5, '5', NaN, 30001]) bad(St.act.bankPut(x)); bad(St.act.bankPut(D.DEP_MAX + 1)); assert.equal(St.act.bankPut(10000).n, 10000); assert.equal(S.coins, 20000); at(3 * 864e5); assert.ok(Math.abs(St.depNow() - 10500) <= 1); at(40 * 864e5); assert.ok(Math.abs(St.depNow() - 13500) <= 1); const c = S.coins, q = St.act.bankTake().c; assert.equal(S.coins, c + q); bad(St.act.bankTake());
});
