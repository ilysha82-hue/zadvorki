// Цели, задания дня и бонусы умений.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = { documentElement: {} }; globalThis.location = { search: '' };
const St = await import('./state.js'), { CONSTS, RELAX, ANIMALS, ITEMS, CROPS, WINE, DISHES, RES, DAILY, skillUp, SKILLS, SKILL_UP } = await import('./data.js');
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
  for (const k in DISHES) if (DISHES[k].grill) for (const [g] of DISHES[k].need) assert.ok(ITEMS[g] || CROPS[g] || RES[g], g);
  for (const C of Object.values(CONSTS)) { const used = new Set(C.e.flat()); assert.equal(used.size, C.p.length); assert.ok([...used].every(i => C.p[i])); }
  for (const k in DAILY) assert.ok(DAILY[k].n > 0);
});
test('отдых, звёзды, голуби и мангал: награда один раз', () => {
  const items = ['bathhouse', 'observatory', 'dovecote', 'barbecue'].map((type, i) => ({ id: i + 1, type, x: 0, z: 0, r: 0 })), s = fresh({ plots: [{ owner: 'me', items }] });
  const skew = St.net.skew; let ms = Math.ceil(Date.now() / 18e5) * 18e5; const at = d => { St.net.skew = ms + d - Date.now(); };
  try {
    at(60e3); assert.equal(St.act.relax(0, 1).k, 'work'); assert.equal(St.act.relax(0, 1).k, null); assert.equal(typeof St.act.relax(0, 2), 'string'); assert.equal(typeof St.act.star(0, 2, 0), 'string');
    for (let n = 0; n < 8; n++) { at(n * 18e5 + 24 * 60e3); const c = s.coins, r = St.act.star(0, 2, 0); assert.ok(r.first && s.coins > c); assert.equal(r.all, n === 7); assert.equal(St.act.star(0, 2, 0).k, null); assert.equal(St.act.star(0, 2, 1).k, 'xp'); assert.equal(St.act.star(0, 2, 1).k, null); }
    assert.equal(typeof St.act.star(0, 2, 5), 'string'); assert.ok(St.act.doves(0, 3).n > 0); assert.equal(St.act.doves(0, 3).k, null);
    assert.equal(typeof St.act.grill(0, 4, 'grillveg'), 'string'); assert.equal(typeof St.act.grill(0, 4, 'constructor'), 'string');
    for (const [k, n] of DISHES.grillveg.need) St.addTo(s.store, k, n, 10); assert.equal(St.act.grill(0, 4, 'grillveg').k, 'grillveg'); assert.equal(typeof St.act.grill(0, 4, 'shchi'), 'string');
  } finally { St.net.skew = skew; }
});
test('ночные гости: приходят ночью, каждый — один раз', () => {
  const s = fresh({ plots: [{ owner: 'me', items: [{ id: 1, type: 'coop', x: 0, z: 0, r: 0 }] }] }), ms = Math.ceil(Date.now() / 18e5) * 18e5, seen = {};
  try {
    for (let n = 0; n < 40; n++) {
      St.net.skew = ms + n * 18e5 + 6e4 - Date.now(); assert.equal(St.visitors().length, 0); assert.equal(typeof St.act.critter('fox'), 'string');
      St.net.skew += 23 * 60e3; for (const { k, pi } of St.visitors()) { assert.equal(pi, 0); const r = St.act.critter(k); assert.equal(r.k, k); seen[k] = (seen[k] || 0) + 1; assert.equal(typeof St.act.critter(k), 'string'); } assert.equal(St.visitors().length, 0);
    }
    for (const k of ['fox', 'hedgehog', 'owl']) assert.ok(seen[k] > 15 && seen[k] < 40, k + seen[k]);
    s.plots[0].items = []; for (let n = 50; n < 70; n++) { St.net.skew = ms + n * 18e5 + 24 * 60e3 - Date.now(); assert.ok(!St.visitors().some(q => q.k === 'fox')); }
  } finally { St.net.skew = 0; }
});
