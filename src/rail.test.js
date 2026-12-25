import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), Ra = await import('./rail.js'), D = await import('./data.js'), L = await import('./layout.js'), Tr = await import('./treasure.js'), F = await import('./friends.js'), En = await import('./lang-en.js');
const EN = En.default || En.EN || Object.values(En)[0], bad = r => assert.equal(typeof r, 'string', JSON.stringify(r));
const base = (Math.floor(Date.now() / Ra.PERIOD) + 10) * Ra.PERIOD, at = (run, sec) => { St.net.skew = base + run * Ra.PERIOD + sec * 1e3 - Date.now(); };
const S = St.S, put = (k, n, c) => { S.store.fill(null); S.bag.fill(null); S.store[0] = { k, n, c }; };

test('расписание: ход без рывков, груз возвращается следующим рейсом', () => {
  let prev = null; for (let p = 0; p < Ra.PERIOD; p += 100) { const q = Ra.trainAt(base + p, 64); assert.equal(Ra.atStation(base + p), !!q && q.move === 0 && q.x === 64 && p >= Ra.ARR && p < Ra.LEAVE); if (q && prev) assert.ok(Math.abs(q.x - prev.x) < 2.2); prev = q; }
  const r = Ra.runOf(base); assert.equal(Ra.nextRun(base + 1e3), r); assert.equal(Ra.nextRun(base + Ra.LEAVE), r + 1); assert.equal(Ra.backAt(r), base + Ra.PERIOD + Ra.ARR); assert.equal(Ra.trainWait(base + Ra.LEAVE), Ra.PERIOD - Ra.LEAVE + Ra.ARR);
});
test('место: станция не задевает участки, стройки и клады', () => {
  assert.equal(L.PLOTS.findIndex(p => L.railHit(p.x, p.z, L.PW / 2, L.PD / 2)), -1); for (const [x, z] of Tr.SPOTS) assert.ok(!L.railHit(x, z, 1, 1), x + ',' + z);
  for (const s of L.SITES) assert.ok(!L.railHit(s.x, s.z, 5, 4), s.k); assert.ok(!L.railHit(L.PITDOOR.x, L.PITDOOR.z, 5, 5)); assert.ok(!L.railHit(L.MUSEUM.x, L.MUSEUM.z, 7, 6));
});
test('вагоны: погрузка, выручка, подарки, расширение', () => {
  at(0, 60); S.coins = 1e6; put('logs', 40, 400); bad(St.act.railLoad(0, 'logs', 13)); bad(St.act.railLoad(0, 'logs', 0)); bad(St.act.railLoad(0, 'logs', 1.5)); bad(St.act.railLoad(1, 'logs', 1)); bad(St.act.railLoad('0', 'logs', 1)); bad(St.act.railLoad(0, '__proto__', 1)); bad(St.act.railLoad(0, 'stone', 1));
  let r = St.act.railLoad(0, 'logs', 10); assert.equal(r.c, Math.round(100 * (r.hot ? Ra.HOT : Ra.MULT))); assert.equal(St.haveGoods?.('logs') ?? 30, 30); bad(St.act.railLoad(0, 'logs', 1)); bad(St.act.railWagon(0)); bad(St.act.railTake(0));
  at(1, 5); bad(St.act.railTake(0)); at(1, 31); const c = S.coins; r = St.act.railTake(0); assert.ok(S.coins >= c + r.c); bad(St.act.railTake(0));
  bad(St.act.railWagon(2)); bad(St.act.railWagon(-1)); assert.equal(St.act.railWagon(1).cap, 12); assert.equal(St.act.railWagon(1).cap, 20); assert.equal(St.act.railWagon(1).cap, 30); bad(St.act.railWagon(1)); assert.equal(St.act.railWagon(2).cap, 12); bad(St.act.railWagon(3));
  const g = []; for (let i = 2; i < 35; i++) { at(i, 60); put('logs', 5, 50); assert.equal(typeof St.act.railLoad(0, 'logs', 5), 'object'); at(i + 1, 40); const q = St.act.railTake(0); if (q.gift) g.push(q.gift); } assert.deepEqual(g, ['railcap', 'railcoat', 'trainmodel']); assert.ok(S.owned.includes('railcoat') && S.won.trainmodel === 1);
});
test('городок: билет, покупки, фонтан; вещь для двора ставится один раз', () => {
  at(40, 300); bad(St.act.railTrip()); at(40, 60); assert.ok(St.act.railTrip().ok); S.store.fill(null); const G = Ra.shopGoods('sweets', St.net.skew + Date.now()); assert.equal(new Set(G.map(q => q[1])).size, 3);
  const [, k, p, m] = G[0], c = S.coins; bad(St.act.townBuy('sweets', k, m + 1)); bad(St.act.townBuy('sweets', k, 0)); bad(St.act.townBuy('constructor', k, 1)); bad(St.act.townBuy('sweets', 'toytrain', 1)); assert.ok(St.act.townBuy('sweets', k, m).n === m); assert.equal(S.coins, c - p * m); bad(St.act.townBuy('sweets', k, 1));
  const me = S.plots.findIndex(q => q?.owner === 'me'); S.plots[me].items = S.plots[me].items.filter(o => o.type === 'house'); let spot = null; for (let z = 0; z < 12 && !spot; z++) for (let x = 0; x < 8; x++) if (L.canPlace(S.plots[me].items, { type: 'toytrain', x, z, r: 0 })) { spot = [x, z]; break; }
  bad(St.act.place(me, 'toytrain', ...spot, 0)); St.act.townBuy('yard', 'toytrain', 1); assert.equal(St.wonLeft('toytrain'), 1); assert.equal(St.act.place(me, 'toytrain', ...spot, 0), null); assert.equal(St.wonLeft('toytrain'), 0); const it = S.plots[me].items.find(o => o.type === 'toytrain'); St.act.sell(me, it.id); assert.equal(St.wonLeft('toytrain'), 1);
  assert.equal(St.act.townWish().min, 15); bad(St.act.townWish());
  for (const [q, [pr]] of Object.entries(Ra.SWEETS)) { assert.ok(pr > D.RES[q].price * Ra.HOT * 1.1, q); assert.equal(F.tasteOf('valya', q), 3); assert.ok(EN[D.RES[q].name], q); } for (const q of [...Object.keys(Ra.HOMEY), 'trainmodel']) assert.ok(EN[D.FURN[q].name], q); for (const q of Object.keys(Ra.YARD)) assert.ok(EN[D.ITEMS[q].name], q); for (const s of Object.values(Ra.SHOPS)) assert.ok(EN[s.name], s.name);
});
