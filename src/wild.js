// Лесные находки: где, когда и что растёт под деревьями. Считается из часов и погоды, поэтому браузер и сервер
// знают одно и то же; у каждого игрока находки свои. Картинка — forage.js.
import { holiday } from './data.js';
import { weatherOf, slotOf, SLOT } from './weather.js';
import { TREES, TOWN_OAKS, SIDE_TREES } from './state.js';

const PER = 44, LIFE = 4; // новых находок после каждой смены погоды; сколько смен они лежат (по 5 минут)
// после дождя и тумана — грибы, после ясной погоды — ягоды; зимой клюква, шишки и вешенки: [что, доля]
const KINDS = {
  summer: { wet: [['chanterelle', .42], ['bolete', .41], ['porcini', .07], ['glowcap', .015], ['blueberry', .085]], dry: [['wildberry', .5], ['blueberry', .42], ['glowcap', .01], ['bolete', .07]] },
  winter: { wet: [['cranberry', .68], ['cone', .235], ['glowcap', .015], ['oyster', .07]], dry: [['cone', .6], ['cranberry', .32], ['glowcap', .01], ['oyster', .07]] },
};
export const WILD = { chanterelle: { xp: 3 }, bolete: { xp: 3 }, porcini: { xp: 12, rare: true }, wildberry: { xp: 3 }, blueberry: { xp: 3 }, cranberry: { xp: 3 }, cone: { xp: 3 }, oyster: { xp: 10, rare: true }, glowcap: { xp: 25, rare: true } };
const rnd = (a, b) => { let h = Math.imul(a ^ 0x2545f491, 2654435761) ^ Math.imul(b + 77, 1597334677); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
let ids = null, at = -1, map = null;
// что лежит сейчас: номер дерева → { k, n, b } (b — когда выросло)
export function wildNow(ms) {
  const s = slotOf(ms); if (s === at) return map;
  if (!ids) { ids = []; for (const [a, b] of [[0, TREES], TOWN_OAKS, SIDE_TREES]) for (let i = a; i < b; i++) ids.push(i); }
  at = s; map = new Map();
  for (let b = s - LIFE; b < s; b++) {
    const w = weatherOf(b), T = KINDS[holiday(b * SLOT) ? 'winter' : 'summer'][w === 'clear' || w === 'clouds' ? 'dry' : 'wet'];
    for (let j = 0; j < PER; j++) {
      let r = rnd(b, j * 3 + 1), k = T[0][0]; for (const [q, p] of T) if ((r -= p) < 0) { k = q; break; }
      map.set(ids[Math.floor(rnd(b, j * 3) * ids.length)], { k, n: WILD[k].rare ? 1 : 1 + Math.floor(rnd(b, j * 3 + 2) * 3), b });
    }
  }
  return map;
}
// какие виды сейчас встречаются в лесу
export const wildKinds = ms => Object.keys(WILD).filter(k => [...wildNow(ms).values()].some(o => o.k === k));
