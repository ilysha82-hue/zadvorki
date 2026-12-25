import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const St = await import('./state.js'), Sh = await import('./ship.js'), D = await import('./data.js'), L = await import('./layout.js'), W = await import('./weather.js'), F = await import('./friends.js'), En = await import('./lang-en.js');
const bad = r => assert.equal(typeof r, 'string');
const at = (p, d = 3) => { const day = Math.floor(Date.now() / W.DAY) + d; St.net.skew = (day + p) * W.DAY - Date.now(); return day; };

test('расписание: ход без рывков, стоянка с 8 до 18, товары рейса без повторов', () => {
  assert.equal(Math.round(W.hourAt(Sh.DOCK * W.DAY)), 8); assert.equal(Math.round(W.hourAt(Sh.LEAVE * W.DAY)), 18);
  let prev = null; for (let p = 0; p < 1; p += .0002) { const q = Sh.shipAt(p * W.DAY, 55, 88, 89.5); assert.equal(Sh.docked(p * W.DAY), !!q && q.move === 0 && q.x === 55 && p >= Sh.DOCK - 1e-9 && p < Sh.LEAVE); if (q && prev) assert.ok(Math.hypot(q.x - prev.x, q.z - prev.z) < 3 && Math.abs(q.ry - prev.ry) < .3, p); prev = q; }
  assert.ok(Math.abs(Sh.shipWait(.99 * W.DAY) - (.01 + Sh.DOCK) * W.DAY) < 5);
  for (let v = 0; v < 300; v++) { const G = Sh.shipGoods(v); assert.equal(new Set(G.goods.map(g => g[0])).size, 3); for (const [k, p] of G.goods) assert.ok(p > D.RES[k].price * 1.9, k); }
  for (const [kind, k] of [...Sh.THINGS, ...Sh.SHIP_PRIZES.map(p => p.slice(1))]) { const o = { wear: D.WEAR, won: D.FURN, pet: D.PETS }[kind][k]; assert.ok(o, k); assert.ok((En.default || En.EN || Object.values(En)[0])[o.name], o.name); }
  assert.equal(F.tasteOf('valya', 'banana'), 3);
  assert.equal(L.PLOTS.findIndex(p => L.shipHit(p.x, p.z, L.PW / 2, L.PD / 2)), -1);
});
test('погрузка частями, премия, подарки; покупки ограничены; ушёл — нельзя', () => {
  const S = St.S; at(.3); bad(St.act.shipLoad(0)); St.act.shipCall(); const o = S.sh.o; assert.equal(o.length, 3); assert.equal(new Set(o.map(q => q.k)).size, 3);
  bad(St.act.shipLoad(5)); bad(St.act.shipLoad('0')); bad(St.act.shipLoad(-1)); S.store.fill(null); S.bag.fill(null); bad(St.act.shipLoad(0));
  const put = (k, n) => { S.store.fill(null); S.bag.fill(null); S.store[0] = { k, n, c: n }; };
  put(o[0].k, 1); let c = S.coins, r = St.act.shipLoad(0); assert.equal(r.n, 1); assert.ok(!r.full && S.coins >= c + o[0].c); put(o[0].k, 99); r = St.act.shipLoad(0); assert.ok(r.full); assert.equal(St.haveGoods(o[0].k), 99 - r.n); bad(St.act.shipLoad(0));
  put(o[1].k, 99); assert.equal(St.act.shipLoad(1).all, 0); put(o[2].k, 99); r = St.act.shipLoad(2); assert.ok(r.all > 0); assert.equal(r.gift, 'captain'); assert.ok(S.owned.includes('captain'));
  S.coins = 1e6; S.store.fill(null); const G = Sh.shipGoods(S.sh.v), [k, p, m] = G.goods[0]; bad(St.act.shipBuy(k, 0)); bad(St.act.shipBuy(k, 1.5)); bad(St.act.shipBuy('__proto__', 1)); bad(St.act.shipBuy('goldbar', 1)); bad(St.act.shipBuy(k, m + 1)); c = S.coins; assert.equal(St.act.shipBuy(k, m).sum, p * m); assert.equal(S.coins, c - p * m); assert.equal(St.haveGoods(k), m); bad(St.act.shipBuy(k, 1)); assert.ok(St.act.shipBuy(G.thing[1], 1).k); bad(St.act.shipBuy(G.thing[1], 1));
  at(.7); bad(St.act.shipLoad(0)); bad(St.act.shipBuy(G.goods[1][0], 1)); bad(St.act.shipCall());
  const gifts = []; for (let d = 4; d < 14; d++) { at(.3, d); assert.equal(St.act.shipCall(), null); for (let j = 0; j < 3; j++) { const q = S.sh.o[j]; put(q.k, 99); const r = St.act.shipLoad(j); if (r.gift) gifts.push(r.gift); } } assert.deepEqual(gifts, ['shipmodel', 'gull']); assert.ok(S.pet.own.includes('gull') && S.won.shipmodel === 1);
});
