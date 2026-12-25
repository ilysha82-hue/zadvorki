// Железная дорога: расписание, вагоны игрока, лавки городка. Общие правила браузера и сервера (без three).
// S.rl = { n — всего рейсов с грузом, m: [вместимость каждого своего вагона, номер ступени], w: [null | { k, n, c — заплатят, r — рейс }],
//          d — игровые сутки покупок, b: { товар: куплено за сутки }, tr — поездок в городок, wd — день монетки в фонтане }
import { DAY } from './weather.js';
import { rnd } from './treasure.js';

export const PERIOD = DAY / 4, ARR = 30e3, LEAVE = 240e3, GONE = 270e3; // поезд каждые 7,5 минуты: полминуты подходит, 3,5 стоит
export const runOf = ms => Math.floor(ms / PERIOD);
const part = ms => ms % PERIOD;
export const atStation = ms => { const p = part(ms); return p >= ARR && p < LEAVE; };
export const trainLeft = ms => LEAVE - part(ms);                                       // до отправления
export const trainWait = ms => (part(ms) < ARR ? 0 : PERIOD) + ARR - part(ms);         // до следующего прибытия
// груз уедет с этим поездом, если он ещё не тронулся, иначе — со следующим; вернётся рейсом позже
export const nextRun = ms => runOf(ms) + (part(ms) < LEAVE ? 0 : 1);
export const backAt = r => (r + 1) * PERIOD + ARR;
export const TICKET = 20, MULT = 1.15, HOT = 1.6, HOTS = 3;
export const WAGONS = [0, 500, 1500], CAPS = [12, 20, 30], CAP_COST = [0, 400, 1200];
export const RAIL_PRIZES = [[3, 'wear', 'railcap'], [12, 'wear', 'railcoat'], [30, 'won', 'trainmodel']];
// что сегодня берут дороже: pool — [[товар, …]…]
export function hotGoods(uid, ms, pool) {
  const P = [...new Set(pool.map(q => q[0]))], d = Math.floor(ms / DAY), out = [];
  while (out.length < HOTS && P.length) out.push(P.splice(Math.floor(rnd(uid, d, out.length, 31) * P.length), 1)[0]);
  return out;
}
// лавки городка: [цена, сколько в сутки]
export const SWEETS = { pretzel: [70, 5], lollipop: [55, 5], toffee: [120, 4], perfume: [240, 2], book: [190, 3], top: [150, 3] };
export const HOMEY = { suitcase: 400, typewriter: 650, gramophone: 900, dollhouse: 1300 };
export const YARD = { semaphore: 450, railclock: 800, toytrain: 2600 };
export const SHOPS = { sweets: { name: 'Гостинцы', icon: '🥨', c: '#d8607a' }, homey: { name: 'Мебель', icon: '🪑', c: '#3f7f8f' }, yard: { name: 'Сад и двор', icon: '🚉', c: '#4f8f45' } };
// товары лавки на сутки: [[вид, товар, цена, сколько]…]
export function shopGoods(s, ms) {
  const d = Math.floor(ms / DAY), take = (o, n, salt) => { const K = Object.keys(o), out = []; while (out.length < n) out.push(K.splice(Math.floor(rnd(d, salt, out.length) * K.length), 1)[0]); return out; };
  if (s === 'sweets') return take(SWEETS, 3, 41).map(k => ['res', k, ...SWEETS[k]]);
  if (s === 'homey') return take(HOMEY, 2, 42).map(k => ['won', k, HOMEY[k], 1]);
  if (s === 'yard') return Object.entries(YARD).map(([k, p]) => ['won', k, p, 1]);
  return [];
}
// где поезд: x (X — где стоит), move 0…1; null — не видно
export function trainAt(ms, X) {
  const p = part(ms), FAR = 235;
  if (p >= GONE) return null; if (p < ARR) { const u = 1 - p / ARR; return { x: X - FAR * u * u, move: Math.min(1, u * 1.4) }; }
  if (p < LEAVE) return { x: X, move: 0 }; const u = (p - LEAVE) / (GONE - LEAVE); return { x: X + FAR * u * u, move: Math.min(1, u * 1.4 + .08) };
}
