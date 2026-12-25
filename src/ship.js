// Теплоход: рейсы, товары, грузы. Общие правила браузера и сервера (без three).
// S.sh = { v — рейс, o: [{ k, n, c — цена за штуку, f — погружено }], b: { товар: куплено }, n — всего собрано грузов }
import { DAY } from './weather.js';
import { rnd } from './treasure.js';

// доли игровых суток: показался вдали, причалил (8:00), отчалил (18:00), скрылся
export const COME = .06, DOCK = .0933, LEAVE = .56, GONE = .61, CARGO = 3;
export const voyage = ms => Math.floor(ms / DAY);
const part = ms => (ms % DAY) / DAY;
export const docked = ms => { const p = part(ms); return p >= DOCK && p < LEAVE; };
export const shipLeft = ms => (LEAVE - part(ms)) * DAY;                                   // до отплытия
export const shipWait = ms => { const p = part(ms); return ((p < DOCK ? 0 : 1) + DOCK - p) * DAY; }; // до следующего причаливания
// заморские гостинцы: [цена, сколько штук за рейс]; жители их обожают
export const EXOTIC = { banana: [95, 5], orange: [80, 5], coconut: [140, 3], chocolate: [210, 3], tea: [165, 4], shell: [260, 2] };
// вещи с теплохода: одна за рейс, по кругу
export const THINGS = [['wear', 'telnyashka', 450], ['won', 'anchor', 700], ['won', 'helm', 900], ['won', 'lighthouse', 1300]];
export const SHIP_PRIZES = [[3, 'wear', 'captain'], [12, 'won', 'shipmodel'], [30, 'pet', 'gull']];
export function shipGoods(v) {
  const K = Object.keys(EXOTIC), i = Math.floor(rnd(v, 1) * K.length), j = (i + 1 + Math.floor(rnd(v, 2) * (K.length - 1))) % K.length, L = [K[i], K[j]]; let q = 3; while (L.length < 3) { const k = K[Math.floor(rnd(v, q++) * K.length)]; if (!L.includes(k)) L.push(k); }
  return { goods: L.map(k => [k, ...EXOTIC[k]]), thing: THINGS[v % THINGS.length] };
}
// три больших груза из того, что игрок добывает сам: pool — [товар, цена штуки]
export function cargoFor(uid, v, lvl, pool) {
  const P = pool.map(q => [q[0], q[1]]).filter(q => q[1] <= (150 + lvl * 80) / 2), out = [];
  for (let i = 0; i < CARGO; i++) {
    const [k, c] = P.length ? P.splice(Math.floor(rnd(uid, v, i, 11) * P.length), 1)[0] : ['logs', 12], sum = (150 + lvl * 80) * (.8 + rnd(uid, v, i, 12) * .6);
    out.push({ k, n: Math.max(2, Math.min(40, Math.round(sum / c))), c: Math.max(2, Math.round(c * 1.9)), f: 0 });
  }
  return out;
}
export const cargoBonus = o => Math.max(20, Math.round(o.n * o.c * .15 / 10) * 10);
// где теплоход: x, z, ry (0 — носом на запад), move — ход 0…1; null — не видно
export function shipAt(ms, X, Z, MID) {
  const p = part(ms), S = u => u * u * (3 - 2 * u), FAR = 118;
  if (p < COME || p >= GONE) return null;
  if (p < DOCK) { const u = (p - COME) / (DOCK - COME), w = 1 - u; return { x: X + FAR * w * w, z: MID + (Z - MID) * S(Math.max(0, (u - .8) / .2)), ry: 0, move: w }; }
  if (p < LEAVE) return { x: X, z: Z, ry: 0, move: 0 };
  const u = (p - LEAVE) / (GONE - LEAVE), a = S(Math.min(1, u / .12)), b = S(Math.min(1, Math.max(0, (u - .1) / .22))), w = Math.max(0, (u - .3) / .7);
  return { x: X + FAR * w * w, z: Z + (MID - Z) * a, ry: Math.PI * b, move: Math.min(1, w * 2 + .15) };
}
