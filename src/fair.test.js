// Ярмарка: дни, конкурсы, призы, жетоны.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = { documentElement: {} }; globalThis.location = { search: '' };
const St = await import('./state.js'), Fr = await import('./fair.js'), { RES, CROPS } = await import('./data.js');
const T = s => Date.parse(s + '+03:00'), SAT = T('2026-12-26T12:00:00');
const player = () => ({ ...St.newPlayer(), store: [{ k: 'pike', n: 9, c: 90 }, { k: 'carrot', n: 1, c: 26 }], bag: [null] });

test('идёт с полуночи субботы до полуночи понедельника по Москве', () => {
  for (const [d, on] of [['2026-12-25T23:59:59', false], ['2026-12-26T00:00:00', true], ['2026-12-27T23:59:59', true], ['2026-12-28T00:00:00', false]]) assert.equal(Fr.fairOn(T(d)), on, d);
  assert.equal(Fr.fairNext(T('2026-12-25T10:00:00')), T('2026-12-26T00:00:00')); assert.equal(Fr.fairNext(T('2026-12-28T00:00:00')), T('2027-01-02T00:00:00'));
  for (const d of ['2026-12-26T00:00:00', '2026-12-27T23:00:00']) assert.equal(Fr.fairEnd(T(d)), T('2026-12-28T00:00:00'));
});
test('товары конкурсов есть в игре, жители набирают посильное', () => {
  for (const [c, C] of Object.entries(Fr.CONTESTS)) for (const k of C.k) { assert.ok(RES[k] || CROPS[k], k); for (let i = 0; i < 50; i++) { const s = Fr.judge(c, k, i * 90); assert.ok(s > 0 && s <= 100, c + s); } }
  for (let id = 20000; id < 20050; id++) { const L = Fr.folkEntries(id); assert.equal(L.length, Object.keys(Fr.CONTESTS).length * 4); assert.ok(L.every(e => e.s > 0 && e.s <= 86)); }
});
test('конкурс: товар уходит, три попытки, остаётся лучшая, призы один раз', () => {
  const F = Fr.newFair(), d = player(), of = u => (u === 1 ? d : null), nm = () => 'Я'; Fr.fairTick(F, of, nm, SAT);
  let best = 0; for (let i = 0; i < 3; i++) { const r = Fr.fairOp(F, 1, d, { op: 'enter', c: 'fish', k: 'pike' }, SAT + i); assert.ok(r.ok); best = Math.max(best, r.s); }
  assert.ok(Fr.fairOp(F, 1, d, { op: 'enter', c: 'fish', k: 'pike' }, SAT).error); assert.equal(d.store[0].n, 6); assert.equal(d.store[0].c, 60); assert.equal(F.e.length, 1); assert.equal(F.e[0].s, best); assert.equal(d.tok, 5);
  assert.ok(Fr.fairOp(F, 1, d, { op: 'enter', c: 'harvest', k: 'carrot' }, SAT).ok); assert.equal(d.store[1], null); assert.ok(Fr.fairOp(F, 1, d, { op: 'enter', c: 'harvest', k: 'carrot' }, SAT).error);
  for (const b of [{ op: 'enter', c: 'constructor', k: 'x' }, { op: 'enter', c: 'fish', k: 'carrot' }, { op: 'buy', k: 'toString' }, { op: 'buy', k: 'cupgold' }, { op: 'zzz' }]) assert.ok(Fr.fairOp(F, 1, d, b, SAT).error);
  F.e.find(e => e.c === 'fish').s = 99; const c = d.tok, sun = T('2026-12-28T00:00:05'); assert.deepEqual([...Fr.fairTick(F, of, nm, sun).paid], [1]); assert.equal(Fr.fairTick(F, of, nm, sun + 1e3).ch, false);
  assert.equal(d.won.cupgold, 1); assert.ok(d.mail.some(m => m.coins === 500 && m.text === '🥇 Рыба: 1 место')); assert.ok(d.tok >= c + 20); assert.equal(Fr.fairView(F, 1, nm, sun).last.fish[0].me, true);
  assert.ok(Fr.fairOp(F, 1, d, { op: 'ride' }, sun).error);
});
test('тир и карусель: лимит на день, лавка за жетоны', () => {
  const F = Fr.newFair(), d = player(); Fr.fairTick(F, () => d, () => '', SAT); d.coins = 1000; let t = SAT;
  assert.ok(Fr.fairOp(F, 1, d, { op: 'shoot', n: 10 }, t).error);
  for (let i = 0; i < 3; i++) { assert.ok(Fr.fairOp(F, 1, d, { op: 'aim' }, t += 1e4).ok); assert.ok(Fr.fairOp(F, 1, d, { op: 'shoot', n: 11 }, t + 5e3).error); assert.equal(Fr.fairOp(F, 1, d, { op: 'shoot', n: 9 }, t += 5e3).tok, 4); assert.ok(Fr.fairOp(F, 1, d, { op: 'shoot', n: 9 }, t += 5e3).error); }
  assert.ok(Fr.fairOp(F, 1, d, { op: 'aim' }, t).error); assert.equal(d.coins, 940); assert.equal(Fr.fairOp(F, 1, d, { op: 'ride' }, t).tok, 3); assert.equal(Fr.fairOp(F, 1, d, { op: 'ride' }, t).tok, 0);
  assert.ok(Fr.fairOp(F, 1, d, { op: 'aim' }, t + 864e5).ok); assert.equal(d.tok, 15); assert.ok(Fr.fairOp(F, 1, d, { op: 'buy', k: 'teddy' }, t).error);
  d.tok = 100; assert.ok(Fr.fairOp(F, 1, d, { op: 'buy', k: 'teddy' }, t).ok); assert.ok(Fr.fairOp(F, 1, d, { op: 'buy', k: 'bagels' }, t).ok); assert.ok(Fr.fairOp(F, 1, d, { op: 'buy', k: 'bagels' }, t).error); assert.equal(d.tok, 35);
  const s = { nid: 1, plots: [{ owner: 'me', items: [], house: { level: 1 } }], chop: {}, dug: {}, town: {}, likes: {}, ...d }; St.useState(s); St.act.homeInit?.(); s.home && (s.home.items = []);
  const c = s.coins; assert.equal(St.act.furnBuy('teddy', 1, 1, 0), null); assert.equal(typeof St.act.furnBuy('teddy', 2, 1, 0), 'string'); assert.equal(St.act.furnSell(s.home.items[0].id), null); assert.equal(s.coins, c); assert.equal(St.act.furnBuy('teddy', 2, 1, 0), null); assert.equal(typeof St.act.furnBuy('cupgold', 3, 1, 0), 'string'); assert.equal(St.act.wear('bagels'), null); assert.equal(typeof St.act.wear('wreath'), 'string');
});
