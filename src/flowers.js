// Питомник: сорта цветов и скрещивание. Общие правила браузера и сервера (без three).
// Сорт — товар «вид_цвет» (tulip_red). На клумбе: it.v — сорт. Питомник: it.cr = { a, b, t }; S.fl = { сорт: 1 } — открытые сорта.
export const SPECIES = { tulip: { name: 'Тюльпаны', one: 'тюльпан', f: 0 }, rose: { name: 'Розы', one: 'роза', f: 1 }, lily: { name: 'Лилии', one: 'лилия', f: 1 } };
// цвет: [он, она, оттенок, светлый, цена, уют, ступень]
export const COLORS = {
  red: ['Красный', 'Красная', '#dc2f3c', '#ff7a78', 20, 1, 0], yellow: ['Жёлтый', 'Жёлтая', '#f6c928', '#fff08a', 20, 1, 0], white: ['Белый', 'Белая', '#f6f4ee', '#ffffff', 20, 1, 0],
  orange: ['Оранжевый', 'Оранжевая', '#f5842a', '#ffb870', 45, 2, 1], pink: ['Розовый', 'Розовая', '#f27aa8', '#ffc0d8', 45, 2, 1], lilac: ['Сиреневый', 'Сиреневая', '#b896ea', '#e2d0ff', 70, 3, 2],
  purple: ['Пурпурный', 'Пурпурная', '#7a36b8', '#b070e8', 100, 4, 3], black: ['Чёрный', 'Чёрная', '#33202e', '#75485f', 150, 6, 4], blue: ['Синий', 'Синяя', '#2464ee', '#7ab4ff', 260, 10, 5],
};
export const BASE = ['red', 'yellow', 'white'], SEEDLING = 40, CROSS_TIME = 10 * 60, SET_COINS = 500;
// что может выйти: [цвет, доля]; остальное — один из родителей
const MIX = {
  'red+yellow': [['orange', .7]], 'red+white': [['pink', .7]], 'orange+white': [['pink', .25], ['yellow', .3]], 'pink+white': [['lilac', .5]], 'orange+pink': [['lilac', .25]],
  'lilac+red': [['purple', .5]], 'lilac+lilac': [['purple', .35]], 'pink+purple': [['lilac', .4]], 'red+red': [['black', .12]], 'purple+red': [['black', .4]],
  'lilac+purple': [['blue', .12]], 'purple+purple': [['blue', .15]], 'black+purple': [['blue', .2]], 'black+white': [['lilac', .4]],
};
export const FLOWERS = Object.keys(SPECIES).flatMap(s => Object.keys(COLORS).map(c => s + '_' + c));
export const isFlower = k => typeof k === 'string' && FLOWERS.includes(k);
export const partsOf = k => { const [s, c] = k.split('_'); return { s, c, C: COLORS[c] }; };
export const flowerName = k => { const { s, C } = partsOf(k); return C[SPECIES[s].f] + ' ' + SPECIES[s].one; };
// итог скрещивания; r1, r2 — случайные числа 0…1
export function mix(a, b, r1, r2) {
  const A = partsOf(a), B = partsOf(b); for (const [c, p] of MIX[[A.c, B.c].sort().join('+')] || []) if ((r1 -= p) < 0) return A.s + '_' + c;
  return r2 < .5 ? a : b;
}
