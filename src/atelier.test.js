import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { search: '' };
const At = await import('./atelier.js'), St = await import('./state.js'), D = await import('./data.js'), En = await import('./lang-en.js');
const { MAKE, COLORS, PATS, myId, parseMy } = At, S = St.S, EN = En.default || En.EN || Object.values(En)[0], bad = r => assert.equal(typeof r, 'string', JSON.stringify(r));
const base = Math.floor(Date.now() / 1.8e6) * 1.8e6 + 10 * 1.8e6, at = sec => { St.net.skew = base + sec * 1e3 - Date.now(); };
const fill = (...L) => { S.store.fill(null); S.bag.fill(null); L.forEach(([k, n], i) => { S.store[i] = { k, n, c: n * 10 }; }); };

test('строка вещи: туда и обратно, чужое не проходит', () => {
  for (const k in MAKE) { const id = myId(k, 3, 11, 6), m = parseMy(id); assert.equal(m.k, k); assert.equal(m.c, COLORS[3]); assert.equal(m.p, MAKE[k].pat ? 6 : 0); assert.ok(EN[MAKE[k].name], MAKE[k].name); assert.ok(MAKE[k].slot ? D.START_WEAR && true : D.FURN[MAKE[k].furn], k); assert.ok(MAKE[k].need.every(([r]) => St.goodsInfo(r)?.name)); }
  for (const x of [null, 5, {}, '', 'tee', '~tee', '~tee.1.2', '~tee.12.0.0', '~tee.0.0.7', '~tee.01.0.0', '~kepi.0.0.3', '~constructor.0.0.0', '~toString.0.0.0', '~tee.1.2.3 ', '~tee.1.2.3"><b>', '~' + 'a'.repeat(50)]) assert.equal(parseMy(x), null, String(x));
});
test('цена выше материалов, узор дороже', () => { for (const k in MAKE) { const raw = MAKE[k].need.reduce((s, [r, n]) => s + D.rawPrice(r) * n, 0), p0 = St.myWorth(parseMy(myId(k, 0, 1, 0))); assert.ok(p0 >= raw * 1.3 && p0 <= raw * 1.4, k); if (MAKE[k].pat) assert.ok(St.myWorth(parseMy(myId(k, 0, 1, 2))) > p0); } });
test('внешний вид: своя вещь на герое', () => {
  const L = D.wearLook({ body: '~frock.2.0.4', legs: '~pants.8.4.1', feet: 'shoes', head: '~kepi.1.3.0' }); assert.equal(L.shirtK, 'dress'); assert.deepEqual(L.shirtP, ['flowers', COLORS[0]]); assert.equal(L.head, 'cap'); assert.equal(L.headP[1], COLORS[3]);
  const Q = D.wearLook({ body: '~sofa.1.1.1', legs: '~nope', feet: 'shoes' }); assert.equal(Q.shirt, '#e0703a'); assert.ok(!('shirtP' in D.wearLook(D.START_WEAR)));
});
test('сшить, надеть, продать; собрать, поставить, убрать', () => {
  at(5); S.xp = 1e6; S.coins = 1e5; St.act.homeInit(); S.home.items = [{ id: 1, type: 'loom', x: 0, z: 0, r: 0 }, { id: 2, type: 'workbench', x: 4, z: 0, r: 0 }]; S.home.nid = 3; delete S.mk;
  const tee = '~tee.2.0.3', chair = '~chair.6.4.5'; fill(); bad(St.act.makeMy(1, tee)); fill(['cloth', 1], ['planks', 4]); bad(St.act.makeMy(2, tee)); bad(St.act.makeMy(1, chair)); bad(St.act.makeMy(9, tee)); bad(St.act.makeMy('1', tee)); bad(St.act.makeMy(1, '~tee.99.0.0')); bad(St.act.wear(tee));
  assert.equal(St.act.makeMy(1, tee), null); assert.equal(St.haveGoods('cloth'), 0); bad(St.act.makeMy(1, tee)); bad(St.act.craft(1, 0)); bad(St.act.furnSell(1)); bad(St.act.craftTake(1)); assert.equal(St.act.makeMy(2, chair), null);
  at(200); assert.equal(St.act.craftTake(1).my, tee); assert.equal(St.act.craftTake(2).my, chair); bad(St.act.craftTake(1)); assert.deepEqual(S.mk, [tee, chair]);
  assert.equal(St.act.wear(tee), null); assert.equal(S.wear.body, tee); bad(St.act.wear(chair)); bad(St.act.sellMy(0)); bad(St.act.sellMy(7)); bad(St.act.sellMy(-1)); bad(St.act.sellMy('constructor'));
  bad(St.act.furnBuy(tee, 8, 4, 0, 0)); bad(St.act.furnBuy('~chair.6.4.4', 8, 4, 0, 0)); bad(St.act.furnBuy(chair, 0, 0, 0, 0)); const c0 = S.coins; assert.equal(St.act.furnBuy(chair, 8, 4, 0, 0), null); assert.equal(S.coins, c0); assert.deepEqual(S.mk, [tee]); bad(St.act.furnBuy(chair, 9, 4, 0, 0));
  const it = S.home.items.at(-1); assert.equal(it.type, 'chair'); assert.equal(it.my, chair); assert.equal(St.act.furnMove(it.id, 9, 5, 1), null); assert.equal(it.my, chair); assert.equal(St.act.furnSell(it.id), null); assert.equal(S.coins, c0); assert.deepEqual(S.mk, [tee, chair]);
  S.mk = Array(At.MY_CAP).fill(chair); fill(['cloth', 1]); assert.equal(St.act.makeMy(1, tee), null); at(500); bad(St.act.craftTake(1)); assert.ok(St.act.sellMy(0).c > 0); assert.equal(St.act.craftTake(1).my, tee);
});
test('заказ дня: полное совпадение ×1.6, один раз за день', () => {
  at(10); delete S.mkw; const w = St.wishNow(), m = parseMy(w); assert.ok(m); S.mk = [w, w, myId(m.k, m.a, (m.b + 1) % 12, 0)]; S.wear.body = 'tee'; assert.equal(At.wishMul(w, parseMy(S.mk[2])), 1.3);
  const r = St.act.sellMy(0); assert.equal(r.m, 1.6); assert.equal(r.c, Math.round(St.myWorth(m) * 1.6)); assert.equal(St.wishNow(), null); assert.equal(St.act.sellMy(0).m, 1); at(1900); assert.ok(St.wishNow());
});
