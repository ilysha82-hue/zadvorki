// Геометрия улицы и сетки участка. Участок 12×16, сетка 11×15 клеток по 1 м.
import { ITEMS } from './data.js';

export const PW = 12, PD = 16, COLS = 11, ROWS = 15;
export const GATE = { x: 5, z: 14 }; // клетка у калитки: занимать можно только дорожкой
const XS = [-33, -20.2, -7.4, 7.4, 20.2, 33];
// ряд 0 — калитки на улицу между рядами (z≈0.7); ряд 1 — на нижнюю улицу (z≈22.7)
export const PLOTS = [...XS.map((x, k) => ({ x, z: -8, row: 0, k })), ...XS.map((x, k) => ({ x, z: 14, row: 1, k }))];
export const LINES = [-16.7, 0.7, 22.7]; // осевые линии тротуаров для пешеходов
export const ALLEY_X = 0;                 // сквозной проход между участками

export const fp = (type, r = 0) => { const d = ITEMS[type]; return r % 2 ? [d.d, d.w] : [d.w, d.d]; };
export const covers = (it, x, z) => { const [w, d] = fp(it.type, it.r); return x >= it.x && x < it.x + w && z >= it.z && z < it.z + d; };
export function canPlace(items, it, ignoreId) {
  const [w, d] = fp(it.type, it.r);
  if (it.x < 0 || it.z < 0 || it.x + w > COLS || it.z + d > ROWS) return false;
  if (!ITEMS[it.type].path && GATE.x >= it.x && GATE.x < it.x + w && GATE.z >= it.z && GATE.z < it.z + d) return false;
  return !items.some(o => {
    if (o.id != null && o.id === ignoreId) return false;
    const [ow, od] = fp(o.type, o.r);
    return it.x < o.x + ow && it.x + w > o.x && it.z < o.z + od && it.z + d > o.z;
  });
}
export const cellPos = (cx, cz) => ({ x: -COLS / 2 + cx + .5, z: -ROWS / 2 + cz + .5 });
export const itemPos = it => { const [w, d] = fp(it.type, it.r); return { x: -COLS / 2 + it.x + w / 2, z: -ROWS / 2 + it.z + d / 2 }; };
export const localCell = (lx, lz) => ({ x: Math.floor(lx + COLS / 2), z: Math.floor(lz + ROWS / 2) });
export const plotAt = (x, z) => PLOTS.findIndex(p => Math.abs(x - p.x) < PW / 2 - .1 && Math.abs(z - p.z) < PD / 2 - .1);
export const gateIn = i => ({ x: PLOTS[i].x, z: PLOTS[i].z + cellPos(GATE.x, GATE.z).z });
export const gateOut = i => ({ x: PLOTS[i].x, z: PLOTS[i].z + PD / 2 + .7 });
// к какой улице относится точка вне участков: 0 — верхняя, 1 — средняя, 2 — нижняя, -1 — проход/поперечная
export function streetOf(x, z) {
  if (Math.abs(x - ALLEY_X) < 1.4 || Math.abs(x) > 39) return -1;
  return z < -16 ? 0 : z < 7 ? 1 : 2;
}
