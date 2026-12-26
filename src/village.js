// Распорядок жителей посёлка: считается из часов, поэтому у всех игроков одинаков. Только правила, без графики.
import { holiday } from './data.js';
import { DAY, hourAt, weatherAt } from './weather.js';
import { festAt } from './fest.js';

// job — где работает (место в main.js), dog — номер окраса собаки
export const LIFE = {
  valya: { job: 'stall0' }, petr: { job: 'site3', dog: 0 }, sokol: { job: 'site2' }, liza: { job: 'museum', dog: 1 }, misha: { job: 'fish' },
  zina: { job: 'shop' }, kolya: { job: 'pit' }, lena: { job: 'stall1' }, fedor: { job: 'sweep', dog: 2 }, olya: { job: 'site4', dog: 3 },
};
export const FUN = ['cafe', 'cafe', 'shop', 'museum', 'bench', 'bench', 'visit', 'yard', 'market'];
const rnd = (id, day, q) => { let h = Math.imul(day + 17, 2654435761) ^ Math.imul(q + 1, 1597334677); for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// час от 6 до 30: сутки посёлка начинаются в шесть утра
const clockOf = ms => { const h = hourAt(ms); return h < 6 ? h + 24 : h; };
// чем занят житель: { k — занятие, key — меняется вместе с занятием }
export function planAt(id, ms, fair = false) {
  const L = LIFE[id], day = Math.floor(ms / DAY), t = clockOf(ms), R = q => rnd(id, day, q), P = (k, s = 0) => ({ k, key: `${day}:${k}:${s}` });
  if (t < 6.1 + R(1) * 1.1 || t >= 21.2 + R(2) * 1.9) return P('sleep');
  if (['storm', 'blizzard'].includes(weatherAt(ms))) return P('home', 9); // в непогоду сидят дома
  if (t < 8 + R(3) * .7) return P('yard');
  if (t < 12 + R(4) * .6) return P('job');
  if (t < 13 + R(5) * .5) return P('home');
  if (L?.dog != null && t >= 17 + R(6) && t < 20) return P('dog');
  if (t >= 20) return P('yard', 1);
  const s = Math.floor((t - 13) / 1.8), list = [...FUN, ...(fair ? ['fair', 'fair', 'fair'] : []), ...(festAt(ms) ? ['fest', 'fest', 'fest'] : []), ...(holiday(ms) ? ['skate', 'skate', 'skate', 'hill', 'hill', 'hill'] : [])]; // зимой — на каток и горку
  return P(list[Math.floor(R(10 + s) * list.length)], s);
}
// спят ли в доме (окна тёмные): id — житель или хозяин участка
export function darkAt(id, ms) { const day = Math.floor(ms / DAY), t = clockOf(ms); return t >= 21.8 + rnd(id, day, 2) * 1.9 && t < 29.2 + rnd(id, day, 7) * .6; }
