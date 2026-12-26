import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = { documentElement: {} }; globalThis.location = { search: '' };
const D = await import('./dacha.js'), St = await import('./state.js'), { PLOTS } = await import('./layout.js'), EN = (await import('./lang-en.js')).default, { isGoods } = await import('./friends.js'), { ITEMS, FURN } = await import('./data.js');
const { act, net } = St, start = () => { const s = { ...St.newPlayer(), nid: 1, chop: {}, dug: {}, town: {}, xp: 3000, coins: 1e5, plots: PLOTS.map(St.emptyPlot) }; St.starterPlot(s, 5, 'me'); St.useState(s); net.skew = 0; return s; };
const house = s => { s.plots[5].items = s.plots[5].items.filter(o => o.type === 'house'); assert.equal(typeof act.place(5, 'guesthouse', 0, 7, 0), 'object'); };
test('справочник: товары, предметы и перевод на месте', () => {
  for (const [g, C] of Object.entries(D.CAST)) {
    assert.ok(EN[C.name] && EN[C.hi], g); assert.ok(isGoods(C.gift[0]), C.gift[0]); for (const w of C.food) assert.ok(isGoods(w[1]), w[1]);
    for (const [k, id] of C.love) if (k !== 'u') assert.ok((k === 'y' ? ITEMS : FURN)[id], g + id);
  }
  for (const r of Object.values(D.REVIEWS).flat()) assert.ok(EN[r], r); for (const [, k] of D.HOST_PRIZES) assert.ok(FURN[k]?.won && EN[FURN[k].name]);
});
test('заявки: трое разных, одинаковы при повторе, желания по уровню', () => {
  for (let q = 0; q < 300; q++) {
    const a = D.askers(7, q, ['marta']); assert.equal(new Set(a.map(x => x.g)).size, 3); assert.ok(!a.some(x => x.g === 'marta')); assert.deepEqual(a, D.askers(7, q, ['marta']));
    for (const x of a) { const w = D.wishesOf(7, x.g, q, 2, new Set(['apple'])); assert.equal(w.length, 3); assert.notEqual(w[0][1] + w[0][0], w[1][1] + w[1][0]); assert.equal(w[2][0], 'g'); for (const [k, id] of w) if (k === 'y') assert.ok(ITEMS[id].lvl <= 2); else if (k === 'h') assert.ok(FURN[id].lvl <= 2); }
  }
});
test('больше звёзд — больше плата, угощение окупается', () => {
  const st = { g: 'marta', h: 3, l: 5, w: [['y', 'pond', 1], ['u', '', 30], ['g', 'pie', 1]], f: 0 }; for (let s = 3; s <= 5; s++) assert.ok(D.payOf(st, s) > D.payOf(st, s - 1));
  assert.ok(D.payOf({ ...st, f: 1 }, 4) > D.payOf(st, 4)); assert.ok(D.payOf(st, 5, 3, 5) > D.payOf(st, 5));
});
test('без комнаты не принять; гость живёт, платит и освобождает домик', () => {
  const s = start(), a = St.daAsk()[0]; assert.equal(typeof act.daTake(a.g, a.h), 'string'); house(s); assert.deepEqual(St.daRooms(), [5]);
  const b = St.daAsk()[0]; assert.equal(typeof act.daTake(b.g, b.h === 1 ? 3 : 1), 'string'); assert.equal(typeof act.daTake('constructor', 1), 'string'); assert.equal(act.daTake(b.g, b.h).pi, 5);
  assert.equal(s.plots[5].dg.length, 1); assert.equal(typeof act.daTake(St.daAsk()[0].g, St.daAsk()[0].h), 'string'); assert.equal(typeof act.daPay(b.g), 'string');
  const h = s.plots[5].items.find(o => o.type === 'guesthouse'); assert.equal(act.sell(5, h.id), 'В домике живёт гость');
  const st = s.da.s[0], w = st.w[2]; assert.equal(typeof act.daServe(b.g), 'string'); St.addTo(s.store, w[1], w[2] + 1, 10); assert.equal(act.daServe(b.g).n, w[2]); assert.equal(St.haveGoods(w[1]), 1); assert.equal(typeof act.daServe(b.g), 'string');
  net.skew = b.h * 3600e3 + 1000; const c = s.coins, want = St.daPayOf(st), r = act.daPay(b.g); assert.equal(r.coins, want); assert.ok(s.coins >= c + want); assert.ok(r.stars >= 3); assert.equal(s.da.s.length, 0); assert.ok(!('dg' in s.plots[5]));
  assert.equal(typeof act.daPay(b.g), 'string'); assert.equal(s.da.v[b.g][0], 1); assert.equal(St.daFree(), 5); net.skew = 0;
});
test('комнаты второго этажа и награды хозяину', () => {
  const s = start(); s.plots[5].house.level = 3; s.home = { nid: 9, items: [{ id: 1, type: 'bed', x: 0, z: 0, r: 0 }, { id: 2, type: 'bed', x: 0, z: 0, r: 0, f: 1 }, { id: 3, type: 'bed1', x: 4, z: 0, r: 0, f: 1 }] }; assert.deepEqual(St.daRooms(), [5, 5]); house(s); assert.equal(St.daRooms().length, 3);
  const got = []; for (let n = 0; n < 3; n++) { const a = St.daAsk()[0]; assert.equal(typeof act.daTake(a.g, a.h), 'object'); got.push(a.g); } assert.equal(new Set(got).size, 3); assert.equal(St.daAsk().length, 0); assert.equal(St.daFree(), -1);
  s.da.n = 2; for (const x of s.da.s) { x.w = [['y', 'house', 1], ['h', 'bed', 1], ['g', 'carrot', 1]]; x.f = 1; } net.skew = 9 * 3600e3;
  const r = act.daPay(got[0]); assert.equal(r.stars, 5); assert.equal(r.prize, 'guestbook'); assert.equal(s.won.guestbook, 1); assert.ok(r.up); assert.equal(s.plots[5].dg.length, 2); net.skew = 0;
});
