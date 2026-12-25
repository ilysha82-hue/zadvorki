// Шахта: сетка клеток, залежи и правила вырубки. Общая для всех игроков; считают одинаково браузер и сервер.
// Залежи — пластами, как в «Хранителе Подземелья» (dungeon/src/World.js).
export const PITW = 48, PITH = 48, PCELL = 2, PX = 0, PZ = -2000; // центр шахты в мире (далеко под посёлком)
const R0 = 22, R1 = 26, M = Math.floor(PITH / 2);                  // стартовый зал 5×5 под лестницей
export const LADDER = { x: PX, z: PZ - 3.3 };                       // лестница наверх у задней стены зала
export const REGROW_PIT = 6 * 3600 * 1000;                          // через сколько порода осыпается обратно
export const pidx = (x, z) => z * PITW + x;
export const pxz = i => [i % PITW, Math.floor(i / PITW)];
export const pitPos = i => { const [x, z] = pxz(i); return { x: PX + (x - PITW / 2) * PCELL, z: PZ + (z - M) * PCELL }; }; // центр клетки
export const pitCell = (x, z) => { const a = Math.round((x - PX) / PCELL + PITW / 2), b = Math.round((z - PZ) / PCELL + M); return a >= 0 && b >= 0 && a < PITW && b < PITH ? pidx(a, b) : -1; };
export const inHall = i => { const [x, z] = pxz(i); return x >= R0 && x <= R1 && z >= M - 2 && z <= M + 2; };
export const isEdge = i => { const [x, z] = pxz(i); return x < 1 || z < 1 || x >= PITW - 1 || z >= PITH - 1; }; // край не рубится
export const isOpen = (dug, i) => inHall(i) || !!dug[i];
export const sides = i => { const [x, z] = pxz(i), o = []; if (x > 0) o.push(i - 1); if (x < PITW - 1) o.push(i + 1); if (z > 0) o.push(i - PITW); if (z < PITH - 1) o.push(i + PITW); return o; };
export const diggable = (dug, i) => Number.isInteger(i) && i >= 0 && i < PITW * PITH && !isEdge(i) && !isOpen(dug, i);
export const exposed = (dug, i) => sides(i).some(j => isOpen(dug, j)); // рядом есть проход

export function hash(x, z, seed = 1337) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0; n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
// time — сколько секунд рубить; k — что падает в рюкзак
export const ORES = {
  gold: { time: 3.4, k: 'goldore' }, ore: { time: 2.8, k: 'ironore' }, copper: { time: 2.6, k: 'copperore' }, emerald: { time: 4.6, k: 'emerald' },
};
export const EARTH_TIME = 1.7;
export const ORE_MAP = (() => { // клетка → { type, amount 1…5 }
  const map = new Map(); let seed = 20261219;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967295; };
  const put = (x, z, type, amount) => {
    if (x < 1 || z < 1 || x >= PITW - 1 || z >= PITH - 1 || (x >= R0 - 1 && x <= R1 + 1 && z >= M - 3 && z <= M + 3)) return;
    const i = pidx(x, z), old = map.get(i); if (!old || old.amount < amount) map.set(i, { type, amount });
  };
  const seam = (type, len, wide) => {
    let x = 2 + Math.floor(rnd() * (PITW - 4)), z = 2 + Math.floor(rnd() * (PITH - 4)), a = rnd() * Math.PI * 2;
    for (let i = 0; i < len; i++) {
      const rich = 1 + Math.round(Math.sin(Math.PI * (len > 1 ? i / (len - 1) : .5)) * 3 + rnd());
      put(Math.round(x), Math.round(z), type, Math.max(1, Math.min(5, rich)));
      if (rnd() < wide) put(Math.round(x + Math.cos(a + Math.PI / 2)), Math.round(z + Math.sin(a + Math.PI / 2)), type, Math.max(1, rich - 1));
      a += (rnd() - .5) * .9; x += Math.cos(a) * 1.15; z += Math.sin(a) * 1.15;
    }
  };
  const k = PITW * PITH / 1024, n = v => Math.round(v * k);
  for (let i = 0; i < n(3); i++) seam('gold', 5 + Math.floor(rnd() * 5), .5);
  for (let i = 0; i < n(4); i++) seam('ore', 5 + Math.floor(rnd() * 6), .55);
  for (let i = 0; i < n(1.4); i++) seam('emerald', 3 + Math.floor(rnd() * 3), .3);
  for (let i = 0; i < n(4); i++) seam('copper', 5 + Math.floor(rnd() * 6), .6);
  for (let i = 0; i < n(12); i++) { const x = 1 + Math.floor(rnd() * (PITW - 2)), z = 1 + Math.floor(rnd() * (PITH - 2)), r = rnd(); put(x, z, r < .25 ? 'gold' : r < .62 ? 'ore' : r < .95 ? 'copper' : 'emerald', 1 + Math.floor(rnd() * 2)); }
  for (let i = 0; i < 3; i++) { put(R1 + 3 + i, M - 1 + (i > 1 ? 1 : 0), 'copper', 2 + i % 2); put(R0 - 3 - i, M + 1 - (i > 1 ? 1 : 0), 'ore', 2 + i % 2); } // недалеко от зала — медь и железо
  return map;
})();
export const digTime = i => { const o = ORE_MAP.get(i); return o ? ORES[o.type].time : EARTH_TIME; };
// что падает с клетки: руда — чем богаче, тем больше; в простой земле иногда камень
export function dropOf(i) {
  const [x, z] = pxz(i), o = ORE_MAP.get(i), h = hash(x, z, 77);
  if (!o) { const q = hash(x, z, 191); if (q < .016) return { k: q < .008 ? 'ammonite' : 'amber', n: 1, rare: true }; } // редкая находка в простой земле
  if (!o) return h < .45 ? { k: 'stone', n: 1 } : null;
  return { k: ORES[o.type].k, n: o.type === 'emerald' ? 1 + (o.amount > 2 ? 1 : 0) : o.amount + (h < .5 ? 1 : 0), ore: true };
}
