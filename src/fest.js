// Праздники круглый год: когда идут, что искать, забава, угощение, подарки. Общие правила браузера и сервера (без three и data.js).
// S.fe = { y — какой праздник, d — день, h — найденное (биты), f — забав сегодня, t — угощался, n — очков за праздник }
import { ROADS, SIDE } from './layout.js';
import { rnd } from './treasure.js';

const D = 864e5, MSK = 3 * 3600e3;
const dayNo = ms => Math.floor((ms + MSK) / D), date = (y, m, d) => Date.UTC(y, m - 1, d) / D; // номера суток по Москве
// православная Пасха (алгоритм Меёса для юлианского календаря, +13 дней)
export function easterDay(y) { const c = y % 19, d = (19 * c + 15) % 30, e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7, k = d + e + 114; return date(y, Math.floor(k / 31), k % 31 + 1) + 13; }
// icon — праздник, find — что искать на улицах, fun — забава на поляне, treat — угощение (блюдо), last — чем кончается
export const FESTS = {
  pancake: { name: 'Масленица', icon: '🥞', find: ['🔔', 'Бубенцы'], fun: ['🧗', 'Масленичный столб'], treat: 'blini', from: y => easterDay(y) - 55, n: 7, prizes: [[20, 'wear', 'pavlov'], [60, 'won', 'blinset'], [110, 'won', 'sunwheel']] },
  easter: { name: 'Пасха', icon: '🐣', find: ['🥚', 'Крашенки'], fun: ['🥚', 'Катание яиц'], treat: 'kulich', from: y => easterDay(y), n: 8, prizes: [[20, 'wear', 'bunnyears'], [60, 'won', 'eggbasket'], [110, 'won', 'bigegg']] },
  village: { name: 'День посёлка', icon: '🎆', find: ['🎈', 'Шарики'], fun: ['🎆', 'Салют'], treat: 'berrycake', from: y => date(y, 7, 10), n: 7, prizes: [[20, 'wear', 'partyhat'], [60, 'won', 'cakestand'], [110, 'won', 'sparkler']] },
  halloween: { name: 'Хэллоуин', icon: '🎃', find: ['🍬', 'Конфеты'], fun: ['🧪', 'Волшебный котёл'], treat: 'pumpkinpie', from: y => date(y, 10, 25), n: 8, prizes: [[20, 'wear', 'witch'], [60, 'won', 'jack'], [110, 'pet', 'ghost']] },
};
export const FINDS = 10, FUNS = 3, ALL = 5, TREAT = 2;
// какой праздник идёт: { k, y — ключ, i — который день (с нуля), last — последний ли, end — когда кончится }
export function festAt(ms) {
  const d = dayNo(ms), Y = new Date(ms + MSK).getUTCFullYear();
  for (const [k, F] of Object.entries(FESTS)) { const a = F.from(Y); if (d >= a && d < a + F.n) return { k, y: k + Y, i: d - a, last: d === a + F.n - 1, end: (a + F.n) * D - MSK }; }
  return null;
}
// ближайшие праздники по порядку, вместе с Новым годом: { k, from, to } — миллисекунды начала первого и последнего дня
export function festNext(ms) {
  const d = dayNo(ms), Y = new Date(ms + MSK).getUTCFullYear(), L = [], put = (k, a, n) => { if (a + n > d) L.push({ k, from: a * D - MSK, to: (a + n - 1) * D - MSK }); };
  for (const y of [Y - 1, Y, Y + 1]) { for (const [k, F] of Object.entries(FESTS)) put(k, F.from(y), F.n); put('newyear', date(y, 12, 15), 31); }
  return L.sort((a, b) => a.from - b.from).slice(0, 5);
}
// где сегодня лежат находки: на тротуарах, не ближе 9 м друг к другу
export function festSpots(ms) {
  const d = dayNo(ms), out = [], Z = ROADS.flatMap(z => [z - SIDE, z + SIDE]);
  for (let q = 0; out.length < FINDS; q++) { const x = Math.round((rnd(d, q, 1) * 2 - 1) * 900) / 10, z = Z[Math.floor(rnd(d, q, 2) * Z.length)]; if (q > 400 || out.every(o => Math.hypot(o[0] - x, o[1] - z) > 9)) out.push([x, z]); }
  return out;
}
export const funPts = (uid, ms, f) => 1 + Math.floor(rnd(uid, dayNo(ms), f, 5) * 3);
export const effigyOn = (F, h) => F?.k === 'pancake' && F.last && h >= 18 && h < 21; // чучело горит в последний вечер
