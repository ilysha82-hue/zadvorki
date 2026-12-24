// Цели, задания дня и бонусы умений.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = { documentElement: {} }; globalThis.location = { search: '' };
const St = await import('./state.js'), { ANIMALS, ITEMS, CROPS, WINE, DISHES, RES, DAILY, skillUp, SKILLS, SKILL_UP } = await import('./data.js');
const fresh = o => { const s = { ...St.newPlayer(), nid: 1, plots: [], chop: {}, dug: {}, town: {}, likes: {}, ...o }; St.useState(s); return s; };

test('старый счётчик целей переезжает без повторных наград', () => {
  const s = fresh({ goal: 11, coins: 0, st: { harvest: 118, plant: 61, paint: 6, place_decor: 3, help: 6 } });
  St.checkGoals(); assert.equal(s.coins, 0); assert.equal(St.goals().length, 3);
  s.st.fish = 5; for (let i = 0; i < 9; i++) St.checkGoals();
  const c = s.coins; St.checkGoals(); assert.equal(s.coins, c); assert.equal(new Set(s.gd || []).size, (s.gd || []).length);
});
test('задания дня: прогресс считается с начала дня, награда одна', () => {
  const s = fresh({ st: { harvest: 500, plant: 500, chop: 500, forage: 500 }, goal: 30 });
  const D = St.daily(); assert.equal(D.k.length, 3); assert.equal(new Set(D.k.map(q => q[0])).size, 3); D.k.forEach((_, j) => assert.equal(St.dailyHave(D, j), 0));
  s.day = structuredClone(D); for (const [k, n] of D.k) s.st[k] = (s.st[k] || 0) + n;
  s.coins = 0; St.checkGoals(); assert.equal(s.day.got.length, 3); assert.equal(s.st.day3, 1); const c = s.coins; assert.ok(c > 0); St.checkGoals(); assert.equal(s.coins, c);
  s.day.d = '2000-01-01'; assert.equal(St.daily().got.length, 0);
});
test('бонус умения растёт и не больше потолка', () => {
  for (const k in SKILLS) { assert.ok(SKILL_UP[k] > 0); assert.equal(skillUp(k, 0), 0); assert.ok(skillUp(k, 1e7) <= .5 + 1e-9); }
});
test('у новых вещей всё на месте, дело выгодно', () => {
  for (const k of ['cottage', 'butter', 'cheese']) { const v = WINE[k].need.reduce((a, [g, n]) => a + n * ITEMS[g].prod.coins / ANIMALS[g].base, 0); assert.ok(RES[k].price > v * 1.2, k); }
  for (const k of ['corn', 'watermelon', 'pepper', 'pineapple', 'kiwi']) assert.ok(CROPS[k].sell > CROPS[k].seed * 2);
  for (const k of ['syrniki', 'icecream', 'corncheese']) for (const [g] of DISHES[k].need) assert.ok(ITEMS[g] || CROPS[g] || RES[g], g);
  for (const k in DAILY) assert.ok(DAILY[k].n > 0);
});
