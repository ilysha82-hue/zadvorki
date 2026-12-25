// Зимние забавы: правила браузера и сервера (без three).
// S.wn = { y — сезон, d — день, sk — собранные снежинки на катке (биты), sl — спуски, sb — попадания снежком, f — всего снежинок }
export const FLAKES = 10, RIDES = 5, BALLS = 10;
// подарки за снежинки, накопленные за зиму
export const PRIZES = [[20, 'wear', 'pompom'], [50, 'won', 'snowglobe'], [90, 'wear', 'deersweater'], [150, 'pet', 'penguin']];
// наряд снеговика: it.sm = [шапка, цвет шарфа, лицо]; it.sg — сколько комов скатано (нет — готов)
export const SM_HATS = ['🪣', '🎩', '🎅', '🧶'], SM_SCARF = ['#d4322f', '#3d7ac4', '#3d8a4e', '#f0b429', '#9a5ad0', '#e77fa0'], SM_FACES = ['🙂', '😮', '😄'];
const rnd = n => { let h = Math.imul(n + 7, 2654435761); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// где лежат снежинки на катке сегодня: доли полуосей катка, не ближе друг к другу, чем .3
export function flakeSpots(day) {
  const seed = [...String(day)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7), out = [];
  for (let q = 0; out.length < FLAKES && q < 900; q++) { const a = rnd(seed + q * 2) * 6.2832, r = Math.sqrt(rnd(seed + q * 2 + 1)) * .82, x = Math.cos(a) * r, z = Math.sin(a) * r; if (q > 800 || out.every(o => Math.hypot(o[0] - x, o[1] - z) > .3)) out.push([x, z]); }
  return out;
}
