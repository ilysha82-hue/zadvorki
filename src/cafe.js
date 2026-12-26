// Кафе у реки: у каждого игрока своё меню. Гости приходят по часам, поэтому выручка считается и без игрока.
// c = { t: до какого времени посчитано, m: [{ k, n }], cash, n: сколько гостей накормлено, log: последние гости }
import { DISHES, NEIGHBORS } from './data.js';
import { rnd } from './treasure.js';

export const CAFE_LV = [0, 15, 50, 120, 250], CAFE_STACK = 10;
const STEP = [240, 210, 180, 150, 120]; // раз в сколько секунд приходит гость
export const cafeLvl = n => CAFE_LV.filter(q => n >= q).length;
export const cafeSlots = l => 2 + l, cafeStep = l => STEP[l - 1] * 1000;
export const cafeMul = l => 1.4 + l * .1;
export const FAV = 1.4, RICH = 2; // блюдо дня и гость из городка платят больше
export const favOf = (uid, day) => { const K = Object.keys(DISHES); return K[Math.floor(rnd(uid, day, 81) * K.length)]; };
export const newCafe = t => ({ t, m: [], cash: 0, n: 0, log: [] });
// посчитать гостей до времени t; price(k) — цена блюда у скупщика, day(t) — игровой день
export function cafeRun(c0, t, uid, price, day) {
  const c = { ...c0, m: c0.m.map(x => ({ ...x })), log: [...c0.log] };
  while (c.m.length) {
    const l = cafeLvl(c.n), at = c.t + cafeStep(l); if (at > t) break; c.t = at;
    const f = favOf(uid, day(at)), i = c.m.findIndex(x => x.k === f), x = c.m[i >= 0 && rnd(uid, c.n, 82) < .7 ? i : Math.floor(rnd(uid, c.n, 83) * c.m.length)], rich = l >= 3 && rnd(uid, c.n, 84) < .12;
    const pay = Math.round(price(x.k) * cafeMul(l) * (x.k === f ? FAV : 1) * (rich ? RICH : 1));
    c.log = [{ k: x.k, c: pay, w: rich ? -1 : Math.floor(rnd(uid, c.n, 85) * NEIGHBORS.length) }, ...c.log].slice(0, 5); c.cash += pay; c.n++; c.g = (c.g || 0) + 1; if (!--x.n) c.m.splice(c.m.indexOf(x), 1);
  }
  if (!c.m.length) c.t = t; return c;
}
