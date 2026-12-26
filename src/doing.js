// Чем занят игрок — чтобы соседи это видели. Браузер присылает занятие вместе с местом, сервер проверяет и пересказывает.
// { k — дело, n — номер (растёт с каждым новым), r — куда повёрнут, x, z — поплавок, p — клюёт, f — рыба, pi, id, s, v — место, номер сиденья, поза }
import { FISH } from './data.js';
export const DOING = {
  chop: ['🪓', 'Рубит дерево'], dig: ['⛏️', 'Копает в шахте'], fish: ['🎣', 'Рыбачит'], water: ['💧', 'Поливает грядки'], plant: ['🌱', 'Сажает'], harvest: ['🧺', 'Собирает урожай'], forage: ['🍄', 'Собирает лесные дары'],
  treasure: ['🗺️', 'Откапывает клад'], forge: ['🔨', 'Куёт в кузнице'], feed: ['🦆', 'Кормит уток'], doves: ['🕊️', 'Кормит голубей'], grill: ['🍢', 'Жарит на мангале'], critter: ['🦔', 'Гладит зверя'], build: ['🔨', 'Строит'], douse: ['🚒', 'Тушит пожар'], roll: ['⛄', 'Лепит снеговика'], work: ['🧤', 'Работает'],
  sit: ['🪑', 'Отдыхает'], hill: ['🛷', 'Катается с горки'], fest: ['🎉', 'Веселится на празднике'], ride: ['🎠', 'Катается на карусели'], home: ['🏠', 'Дома'], town: ['🚂', 'В городке'],
};
export const POSES = ['sit', 'lie', 'swing', 'steam', 'zen', 'spy', 'sleep'], FEST_K = ['pancake', 'easter', 'village', 'halloween'];
// короткие дела: видны ещё секунду после конца, иначе сосед их не застанет
export const isWork = k => !['fish', 'sit', 'hill', 'fest', 'ride', 'home', 'town'].includes(k);
const num = (v, m) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= m, int = (v, m) => Number.isInteger(v) && v >= 0 && v <= m;
export function cleanDo(d) {
  if (!d || typeof d !== 'object' || typeof d.k !== 'string' || !Object.hasOwn(DOING, d.k) || !int(d.n, 1e9)) return null;
  const o = { k: d.k, n: d.n };
  if (d.k === 'fish') { if (!num(d.x, 300) || !num(d.z, 300) || !int(d.p, 2)) return null; o.x = d.x; o.z = d.z; o.p = d.p; if (d.p === 2) { if (typeof d.f !== 'string' || !Object.hasOwn(FISH, d.f)) return null; o.f = d.f; } }
  else if (d.k === 'sit') { if (!int(d.pi, 999) || !int(d.id, 1e9) || !int(d.s, 9) || !POSES.includes(d.v)) return null; o.pi = d.pi; o.id = d.id; o.s = d.s; o.v = d.v; }
  else if (d.k === 'fest') { if (!FEST_K.includes(d.v)) return null; o.v = d.v; }
  else if (isWork(d.k)) { if (!num(d.r, 100)) return null; o.r = d.r; }
  return o;
}
