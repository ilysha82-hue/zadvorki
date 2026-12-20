// Время суток и погода посёлка: считаются из часов, поэтому у всех игроков и на сервере одинаковы.
// Здесь только правила, без графики (картинка — sky.js).
import { holiday } from './data.js';

export const DAY = 30 * 60e3;   // сутки в игре — 30 минут: 21 минута светло (6:00–21:00), 9 минут ночь
export const SLOT = 5 * 60e3;   // погода меняется раз в 5 минут
const LIGHT = .7, EPOCH = Date.UTC(2026, 11, 20), EPOCH_SLOT = EPOCH / SLOT;
export const hourAt = ms => { const p = (ms % DAY) / DAY; return p < LIGHT ? 6 + p / LIGHT * 15 : (21 + (p - LIGHT) / (1 - LIGHT) * 9) % 24; };
export const isNight = ms => { const h = hourAt(ms); return h >= 21 || h < 6; };
export const clockAt = ms => { const h = hourAt(ms), m = Math.floor(h % 1 * 6) * 10; return `${Math.floor(h)}:${String(m).padStart(2, '0')}`; };

export const WEATHER = {
  clear:    { name: 'Ясно', icon: '☀️' },
  clouds:   { name: 'Облачно', icon: '⛅' },
  fog:      { name: 'Туман', icon: '🌫️', fish: true },
  rain:     { name: 'Дождь', icon: '🌧️', wet: true },
  storm:    { name: 'Гроза', icon: '⛈️', wet: true },
  snow:     { name: 'Снегопад', icon: '🌨️', wet: true },
  blizzard: { name: 'Метель', icon: '❄️', wet: true },
};
const SUMMER = [['clear', .42], ['clouds', .2], ['rain', .2], ['storm', .06], ['fog', .12]];
const SNOWY = [['clear', .36], ['clouds', .16], ['snow', .3], ['blizzard', .08], ['fog', .1]];
export const slotOf = ms => Math.floor(ms / SLOT);
export function weatherOf(slot) {
  let h = Math.imul(slot ^ 0x5bd1e995, 2654435761); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917);
  let r = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  for (const [k, p] of holiday(slot * SLOT) ? SNOWY : SUMMER) if ((r -= p) < 0) return k;
  return 'clear';
}
export const weatherAt = ms => weatherOf(slotOf(ms));
export const iconAt = ms => { const k = weatherAt(ms); return k === 'clear' && isNight(ms) ? '🌙' : WEATHER[k].icon; };

// осадки ускоряют рост под открытым небом: минута под дождём или снегом считается за WET минуты
export const WET = 1.25;
const sum = [0]; // сколько мокрых промежутков прошло от EPOCH до начала n-го
function wetUntil(ms) {
  if (ms <= EPOCH) return 0;
  const n = slotOf(ms) - EPOCH_SLOT; while (sum.length <= n) sum.push(sum[sum.length - 1] + (WEATHER[weatherOf(EPOCH_SLOT + sum.length - 1)].wet ? 1 : 0));
  return sum[n] * SLOT + (WEATHER[weatherAt(ms)].wet ? ms % SLOT : 0);
}
// добавка к времени роста между a и b, мс
export const wetBonus = (a, b) => (b > a ? (wetUntil(b) - wetUntil(a)) * (WET - 1) : 0);
// в тумане и ночью чаще клюёт крупная рыба
export const fishTime = ms => isNight(ms) || !!WEATHER[weatherAt(ms)].fish;
