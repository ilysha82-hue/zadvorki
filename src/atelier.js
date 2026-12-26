// Своя одежда и мебель: игрок выбирает вещь, два цвета и узор, станок делает её из ткани, шерсти и досок.
// Вещь записывается одной строкой '~вид.цвет.второй.узор' — так её видят и сервер, и другие игроки.
export const COLORS = ['#f7f1e3', '#3a3a44', '#c8402f', '#e8842e', '#edc043', '#6fa845', '#2f6b4f', '#6fb3dc', '#2f5f9c', '#7d5aa8', '#e889a8', '#8a5a34'];
export const PATS = ['', 'stripes', 'check', 'dots', 'flowers', 'hearts', 'zigzag'];
// at — станок; slot/kind — куда и как надевается; furn — какая это мебель; pat — можно ли узор; need — [ресурс, сколько]
export const MAKE = {
  tee:      { at: 'loom', slot: 'body', kind: 'tee', name: 'Футболка', icon: '👕', need: [['cloth', 1]], time: 150, xp: 14, pat: 1 },
  jumper:   { at: 'loom', slot: 'body', kind: 'jumper', name: 'Свитер', icon: '🧶', need: [['sheepfold', 5]], time: 200, xp: 18, pat: 1 },
  frock:    { at: 'loom', slot: 'body', kind: 'dress', name: 'Сарафан', icon: '👗', need: [['cloth', 2]], time: 300, xp: 26, pat: 1 },
  pants:    { at: 'loom', slot: 'legs', kind: '', name: 'Брюки', icon: '👖', need: [['cloth', 1]], time: 150, xp: 14, pat: 1 },
  bermudas: { at: 'loom', slot: 'legs', kind: 'shorts', name: 'Шорты', icon: '🩳', need: [['cloth', 1]], time: 120, xp: 12, pat: 1 },
  kepi:     { at: 'loom', slot: 'head', kind: 'cap', name: 'Кепка', icon: '🧢', need: [['cloth', 1]], time: 120, xp: 12 },
  sunhat:   { at: 'loom', slot: 'head', kind: 'panama', name: 'Панама', icon: '👒', need: [['cloth', 1]], time: 120, xp: 12 },
  bobble:   { at: 'loom', slot: 'head', kind: 'pompom', name: 'Шапка с помпоном', icon: '🧶', need: [['sheepfold', 3]], time: 150, xp: 12 },
  muffler:  { at: 'loom', slot: 'neck', kind: 'candy', name: 'Шарф', icon: '🧣', need: [['sheepfold', 2]], time: 100, xp: 9 },
  cloak:    { at: 'loom', slot: 'back', kind: 'cape', name: 'Накидка', icon: '🧥', need: [['cloth', 2]], time: 280, xp: 24, pat: 1 },
  pinafore: { at: 'loom', slot: 'belt', kind: 'apron', name: 'Фартук', icon: '🥻', need: [['cloth', 1]], time: 120, xp: 12, pat: 1 },
  mitts:    { at: 'loom', slot: 'hands', kind: '', name: 'Варежки', icon: '🧤', need: [['sheepfold', 2]], time: 90, xp: 8 },
  rug:      { at: 'loom', furn: 'rug', name: 'Ковёр', icon: '🟥', need: [['cloth', 2], ['sheepfold', 2]], time: 360, xp: 32, pat: 1 },
  chair:    { at: 'workbench', furn: 'chair', name: 'Стул', icon: '🪑', need: [['planks', 4]], time: 120, xp: 10, pat: 1 },
  coffee:   { at: 'workbench', furn: 'coffee', name: 'Столик', icon: '☕', need: [['planks', 4]], time: 130, xp: 10, pat: 1 },
  table:    { at: 'workbench', furn: 'table', name: 'Обеденный стол', icon: '🍽️', need: [['planks', 8]], time: 220, xp: 18, pat: 1 },
  armchair: { at: 'workbench', furn: 'armchair', name: 'Кресло', icon: '🪑', need: [['planks', 4], ['cloth', 1]], time: 260, xp: 24, pat: 1 },
  sofa:     { at: 'workbench', furn: 'sofa', name: 'Диван', icon: '🛋️', need: [['planks', 8], ['cloth', 2]], time: 420, xp: 40, pat: 1 },
  bed:      { at: 'workbench', furn: 'bed', name: 'Кровать', icon: '🛏️', need: [['planks', 10], ['cloth', 2]], time: 460, xp: 44, pat: 1 },
  chest:    { at: 'workbench', furn: 'chest', name: 'Сундук', icon: '🧰', need: [['planks', 6]], time: 180, xp: 14, pat: 1 },
  dresser:  { at: 'workbench', furn: 'dresser', name: 'Комод с зеркалом', icon: '🪞', need: [['planks', 8]], time: 240, xp: 18, pat: 1 },
  wardrobe: { at: 'workbench', furn: 'wardrobe', name: 'Шкаф', icon: '🚪', need: [['planks', 12]], time: 320, xp: 26, pat: 1 },
};
export const MY_CAP = 30;   // сколько готовых вещей хранится
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), memo = new Map();
export const myId = (k, a, b, p) => `~${k}.${a}.${b}.${MAKE[k]?.pat ? p : 0}`;
// строка → вещь или null; строка может прийти от кого угодно, поэтому проверяем всё
export function parseMy(id) {
  if (typeof id !== 'string' || id[0] !== '~' || id.length > 24) return null; if (memo.has(id)) return memo.get(id);
  const m = /^~([a-z]+)\.(\d{1,2})\.(\d{1,2})\.(\d)$/.exec(id); let r = null;
  if (m && has(MAKE, m[1])) { const [a, b, p] = [+m[2], +m[3], +m[4]], d = MAKE[m[1]]; if (a < COLORS.length && b < COLORS.length && p < PATS.length && (d.pat || !p) && myId(m[1], a, b, p) === id) r = { ...d, id, k: m[1], a, b, p, c: COLORS[a], c2: COLORS[b], pt: PATS[p], my: true }; }
  if (r) memo.set(id, r); return r;
}
// цена: материалы + 35 %, с узором ещё +10 %; price(k) — цена ресурса
export const myPrice = (it, price) => Math.round(it.need.reduce((s, [k, n]) => s + price(k) * n, 0) * 1.35 * (it.p ? 1.1 : 1) / 10) * 10;
// заказ дня: вещь, вид + цвет + узор; совпало всё — ×1.6, вид и цвет — ×1.3
export function myWish(uid, day, rnd) {
  const K = Object.keys(MAKE), k = K[Math.floor(rnd(uid, day, 61) * K.length)], a = Math.floor(rnd(uid, day, 62) * COLORS.length), b = (a + 1 + Math.floor(rnd(uid, day, 63) * (COLORS.length - 1))) % COLORS.length;
  return myId(k, a, b, 1 + Math.floor(rnd(uid, day, 64) * (PATS.length - 1)));
}
export const wishMul = (wish, it) => { const w = parseMy(wish); return !w || w.k !== it.k || w.a !== it.a ? 1 : w.b === it.b && w.p === it.p ? 1.6 : 1.3; };
