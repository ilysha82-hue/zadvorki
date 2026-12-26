import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), C = await import('./cups.js'), D = await import('./data.js'), En = await import('./lang-en.js');
const EN = En.default || Object.values(En)[0], T0 = C.cupStart(2990) + 3600e3, W = 7 * 864e5, nm = u => 'P' + u;
test('недели с понедельника, вес рыбы в пределах, крупная редка, рекорды', () => {
  assert.equal(new Date(C.cupStart(2990) + 3 * 3600e3).getUTCDay(), 1); assert.equal(C.cupWeek(C.cupStart(2990)), 2990); assert.equal(C.cupWeek(C.cupStart(2990) - 1), 2989); assert.equal(C.cupEnd(T0), C.cupStart(2991));
  for (const [k, [a, b]] of Object.entries(C.KG)) { let big = 0; for (let i = 0; i < 2000; i++) { const g = C.kgOf(k, 1, i, i * 5); assert.ok(g >= a && g <= b, k + g); if (g > a + (b - a) * .85) big++; } assert.ok(big > 20 && big < 500, k + big); }
  const d = {}, k = C.fishOf(2990), other = Object.keys(C.KG).find(q => q !== k); assert.deepEqual(C.weigh(d, k, 1, T0), { rec: true, cup: true }); assert.deepEqual(C.weigh(d, k, .9, T0), { rec: false, cup: false }); assert.equal(C.weigh(d, other, 1.1, T0).cup, false); assert.equal(d.cw.kg, 1);
  C.weigh(d, C.fishOf(2991), .5, T0 + W); assert.equal(d.cwp.kg, 1); assert.equal(d.cw.id, 2991);
  for (const q of [...C.THEMES.map(x => x.name), 'Рыбацкий турнир']) assert.ok(EN[q], q); for (const q of C.THEMES.flatMap(x => x.k)) assert.ok(D.ITEMS[q], q);
});
test('рыбалка в игре: улов взвешен и попал в турнир; призы за неделю один раз', () => {
  const S = St.S; St.net.skew = T0 - Date.now(); S.bag.fill(null); let hit = 0; for (let i = 0; i < 40; i++) { S.bag.fill(null); const r = St.act.fish(2, 89.5); assert.ok(r.kg > 0, JSON.stringify(r)); assert.equal(S.rec[r.k] >= r.kg, true); if (r.cup) hit++; } assert.ok(hit > 0 && S.cw.id === 2990);
  const c = C.newCups(), A = { cw: { id: 2990, k: C.fishOf(2990), kg: 99, t: T0 } }, B = {}, U = [[1, A], [2, B]]; assert.ok(C.cupsTick(c, U, [], nm, T0).ch); assert.equal(C.cupsTick(c, U, [], nm, T0).ch, false);
  const v = C.cupView(c, 1, U, [], nm, T0 + 6 * 864e5); assert.equal(v.fish.L[0].me, true); assert.equal(v.fish.L.length, 6);
  C.weigh(A, C.fishOf(2991), .4, T0 + W); const r = C.cupsTick(c, U, [], nm, T0 + W); assert.deepEqual([...r.paid], [1]); assert.equal(A.won.cupgold, 1); assert.equal(A.won.fishtrophy, 1); assert.equal(A.mail.length, 1); assert.ok(EN[A.mail[0].text]); assert.equal(C.cupsTick(c, U, [], nm, T0 + W).paid.size, 0); assert.equal(c.fish.last.win[0].w, 'P1');
});
test('дворы: участие, звёзды, табличка победителю', () => {
  const w = 2990, th = C.themeOf(w).k, rich = th.flatMap(k => [{ type: k }, { type: k }]), plots = [{ owner: 'u1', items: rich }, { owner: 'u2', items: [] }, { owner: 'valya', items: [], plq: { n: 1, t: 0 } }, { owner: 'town', items: rich }, { owner: null, items: [] }], A = {}, B = {}, U = [[1, A], [2, B]], c = C.newCups(); C.cupsTick(c, U, plots, nm, T0);
  const op = (u, d, b) => C.cupOp(c, u, d, plots, b); for (const b of [{ op: 'enter', p: 1 }, { op: 'enter', p: 3 }, { op: 'enter', p: 4 }, { op: 'enter', p: 'x' }, { op: 'enter', p: -1 }, { op: 'vote', p: 0, s: 5 }, { op: 'vote', p: 1, s: 5 }, { op: 'vote', p: 3, s: 5 }, { op: 'vote', p: 2, s: 6 }, { op: 'vote', p: 2, s: '5' }, { op: 'constructor', p: 0 }]) assert.ok(op(1, A, b).error, JSON.stringify(b));
  assert.ok(op(1, A, { op: 'enter', p: 0 }).ok); assert.ok(op(1, A, { op: 'enter', p: 0 }).error); assert.equal(op(2, B, { op: 'vote', p: 0, s: 5 }).xp, 5); assert.equal(op(2, B, { op: 'vote', p: 0, s: 4 }).xp, 0); assert.ok(op(1, A, { op: 'vote', p: 2, s: 1 }).ok); assert.ok(op(1, A, { op: 'vote', p: 0, s: 5 }).error);
  const v = C.cupView(c, 2, U, plots, nm, T0).yard.L; assert.equal(v[0].p, 0); assert.equal(v[0].my, 4); assert.ok(v[0].s <= 100); assert.equal(v.length, 2);
  const r = C.cupsTick(c, U, plots, nm, T0 + W); assert.deepEqual(plots[0].plq, { n: 1, t: w % C.THEMES.length, w }); assert.equal(plots[2].plq.n, 2); assert.ok(r.plq.includes(0) && r.plq.includes(2)); assert.equal(A.won.cupgold, 1); assert.equal(c.yard.e.length, 0); C.cupsTick(c, U, plots, nm, T0 + 2 * W); assert.ok(plots[0].plq);
});
