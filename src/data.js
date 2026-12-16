// Справочник игры: культуры, предметы участка, соседи, уровни.

// time — секунды роста, seed — цена семян, sell — выручка за грядку
export const CROPS = {
  carrot:     { name: 'Морковь',   icon: '🥕', seed: 10,  sell: 26,  time: 60,   xp: 2,  lvl: 1 },
  cabbage:    { name: 'Капуста',   icon: '🥬', seed: 20,  sell: 55,  time: 180,  xp: 4,  lvl: 1 },
  strawberry: { name: 'Клубника',  icon: '🍓', seed: 35,  sell: 98,  time: 360,  xp: 7,  lvl: 2 },
  tomato:     { name: 'Томаты',    icon: '🍅', seed: 55,  sell: 155, time: 600,  xp: 10, lvl: 3 },
  pumpkin:    { name: 'Тыква',     icon: '🎃', seed: 80,  sell: 245, time: 1200, xp: 16, lvl: 4 },
  sunflower:  { name: 'Подсолнух', icon: '🌻', seed: 110, sell: 360, time: 1800, xp: 22, lvl: 6 },
};

export const CATS = [
  ['build', 'Постройки', '🏠'], ['garden', 'Огород', '🥕'], ['orchard', 'Сад', '🍎'],
  ['animals', 'Хозяйство', '🐔'], ['decor', 'Уют', '🌷'], ['paths', 'Дорожки', '🧱'],
];

// w×d — клетки; prod — что даёт и как часто; uyut — уют (прибавка к доходу участка, %)
export const ITEMS = {
  house:      { name: 'Дом', cat: 'build', price: 0, lvl: 1, w: 5, d: 4, icon: '🏠', unique: true, h: 3.4, desc: 'Сердце участка. Нажмите, чтобы перекрасить или расширить.' },
  shed:       { name: 'Сарай', cat: 'build', price: 350, lvl: 2, w: 2, d: 2, icon: '🛖', unique: true, h: 2.2, desc: 'Хранит инструменты: открывает кнопку «Собрать всё» на участке.' },
  well:       { name: 'Колодец', cat: 'build', price: 250, lvl: 2, w: 1, d: 1, icon: '🪣', h: 2, boost: { r: 4, speed: .7 }, desc: 'Всё, что растёт в радиусе 4 клеток, поспевает на 30% быстрее.' },
  scarecrow:  { name: 'Пугало', cat: 'build', price: 150, lvl: 3, w: 1, d: 1, icon: '🧺', h: 1.9, boost: { r: 4, crop: 1.2 }, desc: 'Гоняет птиц: урожай грядок в радиусе 4 клеток +20%.' },
  garage:     { name: 'Гараж с машиной', cat: 'build', price: 700, lvl: 4, w: 3, d: 4, icon: '🚗', unique: true, h: 2.4, bonus: .1, desc: 'Машина возит урожай на рынок: доход участка +10%.' },
  greenhouse: { name: 'Теплица', cat: 'build', price: 900, lvl: 5, w: 3, d: 4, icon: '🌱', bed: true, speed: .5, h: 2.4, desc: 'Грядка под стеклом: всё растёт вдвое быстрее.' },

  bed:        { name: 'Грядка', cat: 'garden', price: 40, lvl: 1, w: 2, d: 2, icon: '🟫', bed: true, h: 1.2, repeat: true, desc: 'Посадите семена и соберите урожай, когда поспеет.' },
  berrybush:  { name: 'Смородина', cat: 'garden', price: 90, lvl: 2, w: 1, d: 1, icon: '🫐', prod: { time: 300, coins: 24, xp: 3, icon: '🫐' }, h: 1.4, repeat: true, desc: 'Ягоды каждые 5 минут.' },

  apple:      { name: 'Яблоня', cat: 'orchard', price: 180, lvl: 1, w: 2, d: 2, icon: '🍎', tree: true, prod: { time: 480, coins: 50, xp: 6, icon: '🍎' }, h: 3.2, desc: 'Яблоки каждые 8 минут.' },
  cherry:     { name: 'Вишня', cat: 'orchard', price: 260, lvl: 3, w: 2, d: 2, icon: '🍒', tree: true, prod: { time: 720, coins: 82, xp: 9, icon: '🍒' }, h: 3.2, desc: 'Вишня каждые 12 минут.' },
  pear:       { name: 'Груша', cat: 'orchard', price: 340, lvl: 5, w: 2, d: 2, icon: '🍐', tree: true, prod: { time: 900, coins: 112, xp: 12, icon: '🍐' }, h: 3.4, desc: 'Груши каждые 15 минут.' },
  birch:      { name: 'Берёза', cat: 'orchard', price: 70, lvl: 1, w: 2, d: 2, icon: '🌳', uyut: 4, h: 3.6, desc: 'Тень и шелест листвы. Уют +4.' },
  spruce:     { name: 'Ель', cat: 'orchard', price: 80, lvl: 2, w: 2, d: 2, icon: '🌲', uyut: 4, h: 3.6, desc: 'Зелёная круглый год. Уют +4.' },

  coop:       { name: 'Курятник', cat: 'animals', price: 400, lvl: 2, w: 2, d: 2, icon: '🐔', prod: { time: 360, coins: 60, xp: 7, icon: '🥚' }, h: 2, desc: 'Куры несут яйца каждые 6 минут.' },
  hive:       { name: 'Улей', cat: 'animals', price: 300, lvl: 4, w: 1, d: 1, icon: '🐝', prod: { time: 900, coins: 96, xp: 11, icon: '🍯' }, boost: { r: 5, tree: 1.2 }, h: 1.5, desc: 'Мёд раз в 15 минут. Пчёлы опыляют сад: деревья в радиусе 5 клеток дают +20%.' },
  rabbits:    { name: 'Крольчатник', cat: 'animals', price: 650, lvl: 6, w: 2, d: 2, icon: '🐰', prod: { time: 600, coins: 88, xp: 10, icon: '🐇' }, h: 1.8, desc: 'Крольчата каждые 10 минут.' },

  flowers:    { name: 'Клумба', cat: 'decor', price: 30, lvl: 1, w: 1, d: 1, icon: '🌷', uyut: 2, repeat: true, desc: 'Уют +2.' },
  bush:       { name: 'Куст', cat: 'decor', price: 20, lvl: 1, w: 1, d: 1, icon: '🌿', uyut: 1, repeat: true, desc: 'Уют +1.' },
  bench:      { name: 'Скамейка', cat: 'decor', price: 80, lvl: 1, w: 2, d: 1, icon: '🪑', uyut: 4, desc: 'Уют +4.' },
  roses:      { name: 'Розы', cat: 'decor', price: 60, lvl: 2, w: 1, d: 1, icon: '🌹', uyut: 3, repeat: true, desc: 'Уют +3.' },
  lantern:    { name: 'Фонарь', cat: 'decor', price: 70, lvl: 2, w: 1, d: 1, icon: '🏮', uyut: 3, desc: 'Уют +3.' },
  gnome:      { name: 'Садовый гном', cat: 'decor', price: 50, lvl: 3, w: 1, d: 1, icon: '🧙', uyut: 3, desc: 'Уют +3.' },
  swing:      { name: 'Качели', cat: 'decor', price: 220, lvl: 3, w: 2, d: 2, icon: '🎠', uyut: 8, desc: 'Уют +8.' },
  pond:       { name: 'Пруд', cat: 'decor', price: 400, lvl: 4, w: 3, d: 3, icon: '💧', uyut: 12, desc: 'Уют +12.' },
  gazebo:     { name: 'Беседка', cat: 'decor', price: 650, lvl: 5, w: 3, d: 3, icon: '⛺', uyut: 16, desc: 'Уют +16.' },
  fountain:   { name: 'Фонтан', cat: 'decor', price: 1100, lvl: 7, w: 2, d: 2, icon: '⛲', uyut: 22, desc: 'Уют +22.' },

  path_stone: { name: 'Плитка', cat: 'paths', price: 6, lvl: 1, w: 1, d: 1, icon: '⬜', path: true, repeat: true, desc: 'По дорожкам ходят быстрее.' },
  path_gravel:{ name: 'Гравий', cat: 'paths', price: 4, lvl: 1, w: 1, d: 1, icon: '🟨', path: true, repeat: true, desc: 'По дорожкам ходят быстрее.' },
  path_brick: { name: 'Кирпич', cat: 'paths', price: 8, lvl: 3, w: 1, d: 1, icon: '🟥', path: true, repeat: true, desc: 'По дорожкам ходят быстрее.' },
};

export const FENCES = {
  picket: { name: 'Штакетник', price: 0 },
  white:  { name: 'Белый заборчик', price: 150 },
  hedge:  { name: 'Живая изгородь', price: 250 },
  stone:  { name: 'Каменная ограда', price: 450 },
};

export const ROOF_TYPES = [['gable', 'Двускатная'], ['hip', 'Вальмовая']];
export const ROOF_COLORS = ['#4d8ac9', '#7f7b2f', '#d4432f', '#28418d', '#8d4f2f', '#3d7f5b', '#6d6f78'];
export const WALL_COLORS = ['#f2e4c6', '#faf4ea', '#ecd0a8', '#dfe7ea', '#f4d9d2', '#e3ecd5'];
export const DOOR_COLORS = ['#2f5f8f', '#4e7a3a', '#a8332b', '#6b4a33', '#2b4a3f', '#d49a2a'];
export const SHUTTER_COLORS = ['#3e6f9a', '#5d7f3d', '#a9443a', '#f0e6cf', '#3c3c46', '#d1903a'];
export const PAINT_COST = 20;
export const HOUSE_LEVELS = [
  { name: 'Домик', bonus: 0 },
  { name: 'Дом с мансардой', price: 1500, lvl: 4, bonus: .1 },
  { name: 'Двухэтажный дом', price: 4000, lvl: 8, bonus: .25 },
];
export const UYUT_CAP = 50; // уют даёт не больше +50% к доходу

export const xpNeed = l => Math.round(22 * Math.pow(l, 1.55));
export function levelOf(xp) {
  let l = 1;
  while (xp >= xpNeed(l)) { xp -= xpNeed(l); l++; }
  return { lvl: l, cur: xp, need: xpNeed(l) };
}
export const plotPrice = owned => Math.round(700 * Math.pow(1.7, owned - 1) / 50) * 50;
export const HELPS_PER_DAY = 3;
export const HELP_SHARE = .4;

// Соседи: участок, ограда, дом и что у них растёт. Клетки: x 0–10, z 0–14 (14 — у калитки).
export const NEIGHBORS = [
  { id: 'valya', name: 'Баба Валя', plot: 0, fence: 'picket', look: { shirt: '#c45b7a', pants: '#5b4a6e', hair: '#d9d4cc' },
    house: { roof: 'gable', roofColor: '#d4432f', wall: '#f2e4c6', door: '#a8332b', shutters: '#a9443a', level: 1 },
    items: [['house', 3, 1], ['bed', 0, 6, 0, 'carrot'], ['bed', 0, 8, 0, 'cabbage'], ['bed', 0, 10, 0, 'strawberry'], ['bed', 8, 6, 0, 'tomato'], ['bed', 8, 8, 0, 'carrot'],
      ['apple', 8, 1], ['flowers', 3, 6], ['flowers', 7, 6], ['roses', 3, 7], ['bench', 6, 11], ['coop', 8, 11], ['path_stone', 5, 5], ['path_stone', 5, 6], ['path_stone', 5, 7], ['path_stone', 5, 8],
      ['path_stone', 5, 9], ['path_stone', 5, 10], ['path_stone', 5, 11], ['path_stone', 5, 12], ['path_stone', 5, 13], ['bush', 0, 13], ['bush', 10, 13]] },
  { id: 'petr', name: 'Пётр Иванович', plot: 4, fence: 'stone', look: { shirt: '#4f7a4a', pants: '#3e3e46', hair: '#8b8b8b' },
    house: { roof: 'hip', roofColor: '#28418d', wall: '#faf4ea', door: '#2f5f8f', shutters: '#3e6f9a', level: 2 },
    items: [['house', 6, 1], ['garage', 1, 1], ['well', 4, 6], ['bed', 0, 7, 0, 'pumpkin'], ['bed', 2, 7, 0, 'tomato'], ['bed', 0, 9, 0, 'cabbage'], ['bed', 2, 9, 0, 'pumpkin'],
      ['cherry', 7, 7], ['hive', 9, 9], ['flowers', 6, 6], ['flowers', 7, 6], ['flowers', 8, 6], ['path_gravel', 5, 6], ['path_gravel', 5, 7], ['path_gravel', 5, 8], ['path_gravel', 5, 9],
      ['path_gravel', 5, 10], ['path_gravel', 5, 11], ['path_gravel', 5, 12], ['path_gravel', 5, 13], ['spruce', 0, 12], ['birch', 9, 12]] },
  { id: 'sokol', name: 'Семья Соколовых', plot: 7, fence: 'white', look: { shirt: '#3e8ac4', pants: '#34495e', hair: '#6b4226' },
    house: { roof: 'gable', roofColor: '#7f7b2f', wall: '#ecd0a8', door: '#4e7a3a', shutters: '#5d7f3d', level: 1 },
    items: [['house', 3, 1], ['shed', 0, 1], ['swing', 9, 1], ['bed', 0, 6, 0, 'strawberry'], ['bed', 2, 6, 0, 'carrot'], ['apple', 8, 6], ['apple', 8, 9], ['berrybush', 0, 9], ['berrybush', 1, 9],
      ['gnome', 3, 9], ['flowers', 4, 6], ['flowers', 6, 6], ['lantern', 7, 13], ['path_brick', 5, 6], ['path_brick', 5, 7], ['path_brick', 5, 8], ['path_brick', 5, 9], ['path_brick', 5, 10],
      ['path_brick', 5, 11], ['path_brick', 5, 12], ['path_brick', 5, 13], ['bench', 1, 12]] },
  { id: 'liza', name: 'Лиза', plot: 9, fence: 'hedge', look: { shirt: '#e0a43a', pants: '#6b8fbf', hair: '#c4793a' },
    house: { roof: 'hip', roofColor: '#3d7f5b', wall: '#f4d9d2', door: '#d49a2a', shutters: '#f0e6cf', level: 1 },
    items: [['house', 1, 1], ['pond', 7, 1], ['roses', 6, 6], ['roses', 7, 6], ['flowers', 8, 6], ['flowers', 9, 6], ['roses', 10, 6], ['bed', 0, 8, 0, 'sunflower'], ['bed', 2, 8, 0, 'strawberry'],
      ['hive', 9, 9], ['pear', 7, 10], ['path_stone', 5, 7], ['path_stone', 5, 8], ['path_stone', 5, 9], ['path_stone', 5, 10], ['path_stone', 5, 11], ['path_stone', 5, 12], ['path_stone', 5, 13],
      ['path_stone', 4, 6], ['path_stone', 3, 6], ['path_stone', 5, 6], ['bush', 0, 12], ['bush', 1, 12]] },
  { id: 'misha', name: 'Дед Миша', plot: 11, fence: 'picket', look: { shirt: '#7a5a3a', pants: '#4a4a3a', hair: '#e8e8e8' },
    house: { roof: 'gable', roofColor: '#8d4f2f', wall: '#e3ecd5', door: '#6b4a33', shutters: '#d1903a', level: 1 },
    items: [['house', 6, 1], ['shed', 1, 1], ['scarecrow', 3, 8], ['bed', 0, 6, 0, 'pumpkin'], ['bed', 0, 8, 0, 'carrot'], ['bed', 0, 10, 0, 'cabbage'], ['bed', 7, 7, 0, 'tomato'], ['bed', 9, 7, 0, 'carrot'],
      ['coop', 8, 10], ['apple', 1, 12], ['path_gravel', 5, 13], ['path_gravel', 5, 12], ['path_gravel', 5, 11], ['path_gravel', 5, 10], ['path_gravel', 5, 9], ['path_gravel', 5, 8], ['path_gravel', 5, 7],
      ['path_gravel', 5, 6], ['spruce', 8, 12]] },
];
export const MY_PLOT = 2;
export const START_HOUSE = { roof: 'gable', roofColor: '#4d8ac9', wall: '#f2e4c6', door: '#2f5f8f', shutters: '#3e6f9a', level: 1 };
export const START_ITEMS = [['house', 3, 1], ['bed', 1, 7], ['bed', 1, 9], ['apple', 8, 8], ['flowers', 4, 6], ['flowers', 7, 6],
  ['path_stone', 5, 6], ['path_stone', 5, 7], ['path_stone', 5, 8], ['path_stone', 5, 9], ['path_stone', 5, 10], ['path_stone', 5, 11], ['path_stone', 5, 12], ['path_stone', 5, 13], ['path_stone', 5, 14]];
