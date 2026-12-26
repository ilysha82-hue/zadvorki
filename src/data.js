// Справочник игры: культуры, предметы участка, соседи, уровни.
import { parseMy } from './atelier.js';

// time — секунды роста, seed — цена семян, sell — выручка за грядку
const grapeIcon = (c, hi) => `<svg class="gi" viewBox="0 0 32 32"><path d="M16 8V3" stroke="#7a5232" stroke-width="2" stroke-linecap="round"/><path d="M16 7q5-6 10-3-2 6-10 3z" fill="#5d9a3c"/><g fill="${c}"><circle cx="9" cy="12" r="4"/><circle cx="16" cy="11.5" r="4"/><circle cx="23" cy="12" r="4"/><circle cx="12.5" cy="18" r="4"/><circle cx="19.5" cy="18" r="4"/><circle cx="16" cy="24.5" r="4"/></g><g fill="${hi}"><circle cx="8" cy="11" r="1.3"/><circle cx="15" cy="10.3" r="1.3"/><circle cx="22" cy="11" r="1.3"/><circle cx="11.5" cy="17" r="1.3"/><circle cx="18.5" cy="17" r="1.3"/><circle cx="15" cy="23.5" r="1.3"/></g></svg>`;
export const CROPS = {
  carrot:     { name: 'Морковь',   icon: '🥕', seed: 10,  sell: 26,  time: 60,   xp: 2,  lvl: 1 },
  cabbage:    { name: 'Капуста',   icon: '🥬', seed: 20,  sell: 55,  time: 180,  xp: 4,  lvl: 1 },
  strawberry: { name: 'Клубника',  icon: '🍓', seed: 35,  sell: 98,  time: 360,  xp: 7,  lvl: 2 },
  tomato:     { name: 'Томаты',    icon: '🍅', seed: 55,  sell: 155, time: 600,  xp: 10, lvl: 3 },
  pumpkin:    { name: 'Тыква',     icon: '🎃', seed: 80,  sell: 245, time: 1200, xp: 16, lvl: 4 },
  sunflower:  { name: 'Подсолнух', icon: '🌻', seed: 110, sell: 360, time: 1800, xp: 22, lvl: 6 },
  corn:       { name: 'Кукуруза',  icon: '🌽', seed: 150, sell: 500, time: 2700, xp: 34, lvl: 9 },
  watermelon: { name: 'Арбуз',     icon: '🍉', seed: 180, sell: 610, time: 3300, xp: 42, lvl: 10 },
  pepper:     { name: 'Перец',     icon: '🫑', seed: 120, sell: 345, time: 1200, xp: 24, lvl: 11 },
  pineapple:  { name: 'Ананас',    icon: '🍍', seed: 320, sell: 1150, time: 5400, xp: 75, lvl: 14 },
  // вьющиеся — только на шпалере
  cucumber:   { name: 'Огурцы',    icon: '🥒', seed: 40,  sell: 112, time: 420,  xp: 8,  lvl: 3, bed: 'trellis' },
  peas:       { name: 'Горох',     icon: '🫛', seed: 60,  sell: 172, time: 720,  xp: 12, lvl: 4, bed: 'trellis' },
  grape:      { name: 'Красный виноград', icon: '🍇', seed: 120, sell: 410, time: 1800, xp: 25, lvl: 6, bed: 'trellis' },
  whitegrape: { name: 'Белый виноград', icon: grapeIcon('#b9d45a', '#eef7b8'), seed: 140, sell: 470, time: 2100, xp: 28, lvl: 7, bed: 'trellis' },
  kiwi:       { name: 'Киви',      icon: '🥝', seed: 230, sell: 780, time: 3600, xp: 50, lvl: 12, bed: 'trellis' },
  // водные — только на мокрой грядке
  rice:       { name: 'Рис',       icon: '🌾', seed: 70,  sell: 215, time: 900,  xp: 15, lvl: 7, bed: 'wet' },
  lotus:      { name: 'Лотос',     icon: '🪷', seed: 130, sell: 440, time: 2400, xp: 30, lvl: 8, bed: 'wet' },
};
// из винограда любого сорта иногда (GOLD_CHANCE) вызревает золотой; посадить его нельзя
export const GOLD_FROM = ['grape', 'whitegrape'], GOLD_CHANCE = .15;
// животные: сколько живёт сразу, сколько помещается, цена ещё одного; сбор — по штуке с каждого
export const ANIMALS = {
  coop:      { base: 3, max: 6, price: 120, name: 'Курица', icon: '🐔' },
  sheepfold: { base: 2, max: 6, price: 350, name: 'Овца', icon: '🐑' },
  cowshed:   { base: 2, max: 6, price: 700, name: 'Корова', icon: '🐄' },
  rabbits:   { base: 2, max: 6, price: 250, name: 'Кролик', icon: '🐰' },
};
// улучшения построек: цены 2 и 3 уровня и что они дают
const KEEP = ['Растёт на 20% быстрее', 'Копит до 3 сборов'];
export const UPS = {
  coop: { price: [500, 1200], text: KEEP }, sheepfold: { price: [900, 2000], text: KEEP }, rabbits: { price: [700, 1600], text: KEEP },
  greenhouse: { price: [600, 1500], text: ['Растёт на 20% быстрее', 'Урожай дороже на 50%'] },
  winery: { price: [2000, 4500], text: ['Вино на 20% быстрее', 'Вино на 40% быстрее, очередь 40'] },
  cowshed: { price: [1600, 3500], text: KEEP }, cheesery: { price: [2800, 6000], text: ['Работает на 20% быстрее', 'Работает на 40% быстрее, очередь 40'] },
  smithy: { price: [1800, 4000], text: ['Ковка на 20% быстрее', 'Ковка на 40% быстрее, очередь 40'] },
};
// заказы жителей: три сразу, новый — через ORDER_WAIT после сданного, ORDER_SKIP — после отказа; за каждый пятый подарок
export const ORDER_WAIT = 90e3, ORDER_SKIP = 5 * 60e3, ORDER_GIFT = 5;
export const FOLK = [['👵', 'Баба Валя'], ['👨‍🌾', 'Пётр Иванович'], ['👩‍🍳', 'Повариха Зина'], ['🧔', 'Кузнец Фома'], ['👧', 'Алёнка'], ['👨‍🏫', 'Учитель'], ['👩‍⚕️', 'Фельдшер'], ['🧑‍✈️', 'Лётчик']];
// питомцы: бегают за хозяином и раз в PET_TIME приносят находку, каждый свою
export const PETS = {
  cat:     { name: 'Кот',   icon: '🐈', price: 500,  lvl: 2, finds: ['crucian', 'perch', 'pike'] },
  dog:     { name: 'Пёс',   icon: '🐕', price: 800,  lvl: 3, finds: ['logs'] },
  raccoon: { name: 'Енот',  icon: '🦝', price: 2000, lvl: 5, finds: ['stone', 'copperore', 'ironore', 'emerald'] },
  fox:     { name: 'Лиса',  icon: '🦊', price: 4000, lvl: 8, finds: ['coins'] },
  parrot:  { name: 'Попугай', icon: '🦜', price: 0, lvl: 1, gift: true, win: true, finds: ['coins'] },
  ghost:   { name: 'Привидение', icon: '👻', price: 0, lvl: 1, gift: true, win: true, finds: ['coins'] },
  gull:    { name: 'Чайка', icon: '🕊️', price: 0, lvl: 1, gift: true, win: true, finds: ['crucian', 'perch', 'pike'] },
  penguin: { name: 'Пингвин', icon: '🐧', price: 0, lvl: 1, gift: true, win: true, finds: ['perch', 'crucian', 'pike'] },
  deer:    { name: 'Оленёнок', icon: '🦌', price: 0, lvl: 1, gift: true, finds: ['coins'] },
};
export const PET_TIME = 10 * 60e3;
export const BED_KINDS = { soil: 'Огородные', trellis: 'Вьющиеся', wet: 'Водные' };
export const cropBed = c => c.bed || 'soil';

export const CATS = [
  ['build', 'Постройки', '🏠'], ['garden', 'Огород', '🥕'],
  ['newyear', 'Новый год', '🎄'], ['animals', 'Хозяйство', '🐔'], ['decor', 'Уют', '🪑'], ['paths', 'Дорожки', '🧱'],
  // режим «Сад» (своя кнопка внизу): всё, что сажается не на грядки
  ['orchard', 'Плодовые', '🍎'], ['trees', 'Деревья', '🌲'], ['shrubs', 'Кусты и цветы', '🌷'],
];
// редактор карты: что можно ставить на улице и какие бывают общественные участки
// новогодние праздники: 15 декабря — 14 января по Москве
export const holiday = (ms = Date.now()) => { const d = new Date(ms + 3 * 3600e3), m = d.getUTCMonth() + 1, x = d.getUTCDate(); return (m === 12 && x >= 15) || (m === 1 && x <= 14); };
// подарок под ёлкой раз в день: монеты растут с каждым днём, в эти дни — ещё и вещь (или питомец)
export const XGIFTS = { 1: 'santahat', 3: 'candyscarf', 5: 'frostmitts', 7: 'frostcoat', 10: 'deer' };
export const DECOR_CATS = ['decor', 'trees', 'orchard', 'shrubs', 'paths'];
// рюкзак героя: брёвна, потом камни и руды. Вмещает BAG_CAP штук
// умения персонажа: растут от своих дел; шахтёр — от вырубки в шахте, кузнец — от ковки
export const SKILLS = {
  garden: { name: 'Садовод', icon: '🌱' }, wood: { name: 'Лесоруб', icon: '🪓' }, carpenter: { name: 'Плотник', icon: '🪚' },
  smith: { name: 'Кузнец', icon: '⚒️' }, miner: { name: 'Шахтёр', icon: '⛏️' }, tailor: { name: 'Портной', icon: '🧵' }, fisher: { name: 'Рыбак', icon: '🎣' }, cook: { name: 'Повар', icon: '👨‍🍳' }, forager: { name: 'Грибник', icon: '🍄' },
};
const barIcon = (c, hi, lo) => `<svg class="gi" viewBox="0 0 32 32"><path d="M3 22l5-10h16l5 10-3 4H6z" fill="${lo}"/><path d="M8 12h16l5 10H3z" fill="${c}"/><path d="M10 9h12l2 3H8z" fill="${hi}"/><path d="M9.500 14h6l-2 5h-6z" fill="#fff" opacity=".4"/></svg>`;
export const CRAFT_SKILL = { workbench: 'carpenter', loom: 'tailor', kitchen: 'cook' }; // какой станок какое умение качает
export function skillOf(xp = 0) { let l = 1; const need = k => 20 + (k - 1) * 20; while (xp >= need(l)) { xp -= need(l); l++; } return { lvl: l, cur: xp, need: need(l) }; }
// что дают умения: доля за каждый уровень выше первого (не больше SKILL_TOP уровней)
export const SKILL_UP = { garden: .02, wood: .03, carpenter: .04, smith: .03, miner: .03, tailor: .04, fisher: .03, cook: .04, forager: .05 }, SKILL_TOP = 10;
export const skillUp = (k, xp) => (SKILL_UP[k] || 0) * Math.min(SKILL_TOP, skillOf(xp).lvl - 1);
export const TOOL_SKILL = { axe: 'wood', pick: 'miner', rod: 'fisher' };
// задания дня: три из этого списка, новые — в полночь по Москве; n — сколько нужно, lvl — с какого уровня
export const DAILY = {
  harvest: { icon: '🧺', text: 'Соберите урожай', n: 15, lvl: 1 }, plant: { icon: '🌱', text: 'Посадите растения', n: 10, lvl: 1 }, chop: { icon: '🪓', text: 'Срубите деревья', n: 4, lvl: 1 },
  forage: { icon: '🍄', text: 'Найдите лесные дары', n: 6, lvl: 1 }, fish: { icon: '🎣', text: 'Поймайте рыбу', n: 4, lvl: 2 }, help: { icon: '🤝', text: 'Помогите соседям', n: 2, lvl: 2 },
  order: { icon: '📋', text: 'Выполните заказы', n: 2, lvl: 2 }, dig: { icon: '⛏️', text: 'Вырубите породу в шахте', n: 15, lvl: 3 }, craft: { icon: '🔨', text: 'Сделайте вещи на станках и кухне', n: 2, lvl: 4 },
};
export const dailyPay = l => ({ coins: 40 + l * 15, xp: 8 + l * 2 }), dailyGift = l => ({ coins: 100 + l * 30, xp: 15 + l * 3 });
export const BAG_CAP = 30, BAG_UP = 5, BAG_SLOTS = 12, STORE_SLOTS = 25; // штук в рюкзаке на 1 уровне, прибавка за уровень, ячеек в рюкзаке и на складе дома
// матчбокс — своя картинка (эмодзи спичек нет)
const MATCH_ICON = '<svg class="gi" viewBox="0 0 32 32"><rect x="4" y="10" width="24" height="15" rx="2" fill="#e8c27a"/><rect x="4" y="10" width="24" height="5" fill="#c0453a"/><rect x="4" y="22" width="24" height="3" fill="#6b4a33"/><rect x="9" y="16" width="14" height="4" rx="1" fill="#fff4dc"/><g transform="rotate(-28 20 8)"><rect x="12" y="6.4" width="13" height="2.2" rx="1" fill="#f4dfb4"/><circle cx="25" cy="7.5" r="2.3" fill="#d4432f"/></g></svg>';
// винодельня: что делает, сколько винограда и секунд на штуку; готовое ждёт в винодельне, пока не заберут
export const WINE = {
  winebottle: { k: 'grape', grape: 1, time: 120, xp: 3 }, wine30: { k: 'grape', grape: 8, time: 1200, xp: 22 }, wine60: { k: 'grape', grape: 15, time: 2100, xp: 40 },
  whitebottle: { k: 'whitegrape', grape: 1, time: 130, xp: 4 }, white30: { k: 'whitegrape', grape: 8, time: 1300, xp: 25 }, white60: { k: 'whitegrape', grape: 15, time: 2300, xp: 45 },
  goldbottle: { k: 'goldgrape', grape: 1, time: 300, xp: 12 }, gold30: { k: 'goldgrape', grape: 8, time: 2700, xp: 90 },
};
for (const d of Object.values(WINE)) { d.at = 'winery'; d.need = [[d.k, d.grape]]; }
// кузница: та же очередь — слитки (bar) и изделия на продажу
Object.assign(WINE, {
  copperbar: { at: 'smithy', bar: true, need: [['copperore', 3], ['logs', 1]], time: 60, xp: 4 },
  ironbar: { at: 'smithy', bar: true, need: [['ironore', 3], ['logs', 1]], time: 90, xp: 5 },
  goldbar: { at: 'smithy', bar: true, need: [['goldore', 3], ['logs', 2]], time: 180, xp: 10 },
  horseshoe: { at: 'smithy', need: [['ironbar', 1]], time: 60, xp: 5 },
  bell: { at: 'smithy', need: [['copperbar', 2]], time: 150, xp: 9 },
  forgelamp: { at: 'smithy', need: [['ironbar', 2], ['copperbar', 1]], time: 240, xp: 14 },
  ring: { at: 'smithy', need: [['goldbar', 1], ['emerald', 1]], time: 300, xp: 22 },
  samovar: { at: 'smithy', need: [['copperbar', 5], ['ironbar', 1]], time: 600, xp: 35 },
  // сыроварня: молоко со склада
  cottage: { at: 'cheesery', need: [['cowshed', 2]], time: 240, xp: 14 }, butter: { at: 'cheesery', need: [['cowshed', 3]], time: 420, xp: 20 }, cheese: { at: 'cheesery', need: [['cowshed', 5]], time: 1200, xp: 45 },
});
// инструменты: ступени — медь, железо, золото; speed — доля времени работы, more — прибавка к добыче
export const TOOL_TIER = [['', '#9aa3a8'], ['Медный', '#e8763a'], ['Железный', '#a9c0da'], ['Золотой', '#ffcc33']];
export const TOOL_SPEED = [1, .8, .65, .5], TOOL_MORE = [0, 0, 1, 2];
export const TOOLS = {
  axe:    { name: 'Топор', job: '🪵', need: [[['copperbar', 3], ['logs', 10]], [['ironbar', 5], ['logs', 20]], [['goldbar', 6], ['emerald', 1]]] },
  pick:   { name: 'Кирка', job: '🪨', need: [[['copperbar', 4], ['logs', 8]], [['ironbar', 6], ['logs', 15]], [['goldbar', 7], ['emerald', 2]]] },
  rod:    { name: 'Удочка', job: '🐟', need: [[['copperbar', 2], ['logs', 12]], [['ironbar', 4], ['logs', 18]], [['goldbar', 5], ['emerald', 1]]] },
  sickle: { name: 'Серп', job: '🥕', need: [[['copperbar', 3], ['logs', 5]], [['ironbar', 5], ['logs', 10]], [['goldbar', 6], ['emerald', 1]]] },
};
export const TOOL_XP = [20, 45, 90];
const TOOL_SHAPE = { // рукоять и рабочая часть
  axe: ['M9 27L20 6l3 1.500L12 28.500z', 'M17 5q7-3 11 2 1 6-3 9-3-5-9-6z'], pick: ['M8 27L18 8l3 1.500L11 28.500z', 'M6 9Q18 0 29 14l-2 1Q18 7 7 11z'],
  rod: ['M5 28L24 4l1.500 1L7.500 29.500z', 'M9 20a3.500 3.500 0 1 0 .1 0zM25 4v12h-1V5zM22.500 16h3.500v3a2 2 0 0 1-3.500 0z'], sickle: ['M6 28l5-8 3 2-5 8z', 'M11 20Q4 4 20 3q10 3 8 13-3-8-10-8-8 2-4 13z'],
};
export const toolIcon = (k, lv = 0) => `<svg class="gi" viewBox="0 0 32 32"><path d="${TOOL_SHAPE[k][0]}" fill="#9a6a3c" stroke="#5a3a22" stroke-width=".8"/><path d="${TOOL_SHAPE[k][1]}" fill="${TOOL_TIER[lv][1]}" stroke="#4a3524" stroke-width="1" stroke-linejoin="round"/></svg>`;
export const WINE_QUEUE = 20; // заказов в очереди не больше
const barrelIcon = (big, wine = '#8a1f4a') => `<svg class="gi" viewBox="0 0 32 32"><ellipse cx="16" cy="${big ? 5 : 8}" rx="${big ? 10 : 8}" ry="2.6" fill="#7a4a2a"/><path d="M${big ? 6 : 8} ${big ? 5 : 8}q-2 ${big ? 11 : 9} 0 ${big ? 22 : 18}h${big ? 20 : 16}q2 -${big ? 11 : 9} 0 -${big ? 22 : 18}z" fill="#b0703c"/><rect x="${big ? 5 : 7}" y="${big ? 10 : 12}" width="${big ? 22 : 18}" height="2.4" fill="#4a4440"/><rect x="${big ? 5 : 7}" y="${big ? 20 : 20}" width="${big ? 22 : 18}" height="2.4" fill="#4a4440"/><text x="16" y="${big ? 31 : 30}" font-size="${big ? 7 : 6.5}" font-weight="800" text-anchor="middle" fill="#5a1a3a" font-family="sans-serif">${big ? 60 : 30}</text><circle cx="16" cy="${big ? 16 : 17}" r="4.6" fill="#f4e6c8"/><circle cx="16" cy="${big ? 16 : 17}" r="3" fill="${wine}"/></svg>`;
const bottleIcon = (glass, wine, label) => `<svg class="gi" viewBox="0 0 32 32"><path d="M13.5 3h5v8q5 2.500 5 7v9.500q0 2-2 2h-11q-2 0-2-2V18q0-4.500 5-7z" fill="${glass}"/><path d="M10.500 18q0-3 4-4.500v13.500h-4z" fill="${wine}"/><rect x="13" y="2" width="6" height="5" rx="1" fill="${label}"/><rect x="8.500" y="18.500" width="15" height="7" fill="#fbf4e2"/><circle cx="16" cy="22" r="2.300" fill="${wine}"/></svg>`;
// руда: камень с цветными самородками
const oreIcon = (c, hi) => `<svg class="gi" viewBox="0 0 32 32"><path d="M4 22l3-10 8-6 9 3 5 9-3 8-11 2-9-2z" fill="#6f6a66"/><path d="M7 12l8-6 9 3-6 5-7 1z" fill="#918b86"/><path d="M4 22l7-7 7-1 8 12-11 2-9-2z" fill="#5c5753"/><g fill="${c}"><path d="M9 16l4-2 2 3-3 3-3-1z"/><path d="M18 9l4 0 1 3-3 2-3-2z"/><path d="M19 18l4-1 2 3-3 3-4-2z"/><path d="M12 23l3-1 1 3-4 0z"/></g><g fill="${hi}"><path d="M10 16l3-1 0 2z"/><path d="M19 10l3 0-2 1z"/><path d="M20 19l3-1-1 2z"/></g></svg>`;
const GEM_ICON = '<svg class="gi" viewBox="0 0 32 32"><path d="M9 5h14l6 8-13 15L3 13z" fill="#12b862"/><path d="M9 5l-6 8h8z" fill="#6cf5ac"/><path d="M9 5h14l-2 8H11z" fill="#2fe28a"/><path d="M23 5l6 8h-8z" fill="#0e9a58"/><path d="M11 13h10l-5 15z" fill="#1fd07a"/></svg>';
// рыба: туловище, спинка, брюшко, плавники; bars — полосы окуня, spots — пятна щуки
const fishIcon = (long, body, back, belly, fin, extra) => { const a = long ? 5 : 8, y = long ? 11 : 8, b = long ? 21 : 24; return `<svg class="gi" viewBox="0 0 32 32"><path d="M22 16l8-${long ? 5 : 7}-2 ${long ? 5 : 7} 2 ${long ? 5 : 7}z" fill="${fin}"/><path d="M${long ? 18 : 11} ${y + 1}l${long ? 4 : 3}-${long ? 3 : 5} 5 ${long ? 4 : 7}z" fill="${fin}"/><path d="M${long ? 14 : 12} ${b - 2}l2 5 4-5z" fill="${fin}"/><path d="M1.5 16Q${a} ${y} ${long ? 14 : 13} ${y}T25 16Q20 ${b} ${long ? 14 : 13} ${b}T1.5 16z" fill="${body}"/><path d="M1.5 16Q${a} ${y} ${long ? 14 : 13} ${y}T25 16Q14 ${y + 3} 1.5 16z" fill="${back}"/><path d="M4 18Q9 ${b} 14 ${b}T22 18.5Q13 ${b - 2} 4 18z" fill="${belly}"/>${extra}<circle cx="6.5" cy="15" r="1.7" fill="#fff"/><circle cx="6.3" cy="15" r=".9" fill="#1c1c1c"/></svg>`; };
// рыба в реке: у берега чаще карась, на глубине — щука
export const FISH = { crucian: { xp: 3 }, perch: { xp: 5 }, pike: { xp: 10 }, goldfish: { xp: 25, rare: true }, catfish: { xp: 20, rare: true } };
// лесные находки (где и когда растут — wild.js)
const shroomIcon = (cap, hi, stem) => `<svg class="gi" viewBox="0 0 32 32"><path d="M12 16h8l2 11q-6 4-12 0z" fill="${stem}"/><path d="M2 18Q3 4 16 4t14 14q-14 5-28 0z" fill="${cap}"/><path d="M7 13q3-6 9-6-5 3-6 7z" fill="${hi}"/></svg>`;
const berryIcon = (c, hi) => `<svg class="gi" viewBox="0 0 32 32"><path d="M16 12Q8 2 3 8q4 7 13 4zM16 12q4-11 12-8 0 8-12 8z" fill="#5d9d47"/><g fill="${c}"><circle cx="10" cy="17" r="6"/><circle cx="22" cy="17" r="6"/><circle cx="16" cy="24" r="6"/></g><g fill="${hi}"><circle cx="8.500" cy="15" r="1.600"/><circle cx="20.500" cy="15" r="1.600"/><circle cx="14.500" cy="22" r="1.600"/></g></svg>`;
const CONE_ICON = '<svg class="gi" viewBox="0 0 32 32"><path d="M15 2h2v5h-2z" fill="#5a3a22"/><path d="M16 5q11 5 9 14-2 8-9 11-7-3-9-11Q5 10 16 5z" fill="#935c30"/><path d="M8 13q4 4 8 0 4 4 8 0M7 19q4.500 4 9 0 4.500 4 9 0M9.500 25q3 3 6.500 0 3.500 3 6.500 0" fill="none" stroke="#5a3418" stroke-width="1.800" stroke-linecap="round"/></svg>';
import { FLOWERS, partsOf, flowerName } from './flowers.js';
const HEAD = {
  tulip: (c, h) => `<path d="M15 16h2v14h-2z" fill="#5c9a3c"/><path d="M16 29Q7 27 6 18q8 2 10 11zM16 29q9-2 10-11-8 2-10 11z" fill="#74b34a"/><path d="M8 4q4 1 5 4l3-6 3 6q1-3 5-4 2 14-8 15Q6 18 8 4z" fill="${c}"/><path d="M13 8l3-6 3 6q0 8-3 11-3-3-3-11z" fill="${h}"/>`,
  rose: (c, h) => `<path d="M15 16h2v14h-2z" fill="#4f8f37"/><path d="M16 26q-9 1-11-6 9-2 11 6zM17 23q8 0 9-7-8 0-9 7z" fill="#5ea442"/><circle cx="16" cy="11" r="9.500" fill="${c}"/><path d="M9 9q3-6 9-5 6 2 5 8-2 5-7 5-5-1-5-5 1-4 5-4 3 1 3 4-1 2-3 2" fill="none" stroke="${h}" stroke-width="2" stroke-linecap="round"/>`,
  lily: (c, h) => `<path d="M15 14h2v16h-2z" fill="#5c9a3c"/><path d="M16 28Q8 28 4 21q9-1 12 7zM16 28q8 0 12-7-9-1-12 7z" fill="#74b34a"/><g fill="${c}"><path d="M16 13Q9 9 16 0q7 9 0 13z"/><path d="M16 13q-9 3-13-6 11-2 13 6zM16 13q9 3 13-6-11-2-13 6z"/><path d="M16 12q-1 9-10 8 1-9 10-8zM16 12q1 9 10 8-1-9-10-8z"/></g><circle cx="16" cy="12" r="3" fill="${h}"/><circle cx="16" cy="12" r="1.500" fill="#f0a020"/>`,
};
export const RES = { ...Object.fromEntries(FLOWERS.map(k => { const { s, C } = partsOf(k); return [k, { name: flowerName(k), icon: `<svg class="gi" viewBox="0 0 32 32">${HEAD[s](C[2], C[3])}</svg>`, price: C[4] }]; })), logs: { name: 'Брёвна', icon: '🪵', price: 12 }, matches: { name: 'Спички', icon: MATCH_ICON, price: 5 },
  // добыто в шахте
  stone: { name: 'Камень', icon: '🪨', price: 4 }, copperore: { name: 'Медная руда', icon: oreIcon('#e8763a', '#f9b48a'), price: 12 }, ironore: { name: 'Железная руда', icon: oreIcon('#9fb4cc', '#dbe6f2'), price: 15 },
  goldore: { name: 'Золотая руда', icon: oreIcon('#ffcc33', '#fff0a8'), price: 32 }, emerald: { name: 'Изумруд', icon: GEM_ICON, price: 90 },
  // редкие находки — для музея
  amber: { name: 'Янтарь', icon: '<svg class="gi" viewBox="0 0 32 32"><path d="M8 7q8-6 16 0 8 9 2 17-9 7-19 0Q0 15 8 7z" fill="#e8961e"/><path d="M10 10q6-5 12-1-8 0-11 8-4-3-1-7z" fill="#ffd27a"/><path d="M14 19l4-2 4 2-4 2zM18 15v8" stroke="#5a3210" stroke-width="1.3" fill="#5a3210"/></svg>', price: 95 },
  ammonite: { name: 'Аммонит', icon: '<svg class="gi" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#a88d6a"/><path d="M29 16a13 13 0 1 0-13 13 10 10 0 0 0 9-10 8 8 0 1 0-9 7 6 6 0 0 0 5-7 4 4 0 1 0-4 4" fill="none" stroke="#6a5238" stroke-width="2"/></svg>', price: 120 },
  goldfish: { name: 'Золотая рыбка', icon: fishIcon(false, '#ffb41f', '#f08a12', '#fff0a8', '#ff6a2a', '<path d="M10 9l2-4 2 3 2-4 2 4 2-3 1 4z" fill="#ffe066"/>'), price: 130 },
  glowcap: { name: 'Светящийся гриб', icon: shroomIcon('#2fb8a8', '#a8fff0', '#d6f5ee'), price: 110 },
  // поймано в реке
  crucian: { name: 'Карась', icon: fishIcon(false, '#e0a63c', '#b57a22', '#f7dc93', '#d9772e', ''), price: 10 },
  perch: { name: 'Окунь', icon: fishIcon(false, '#8fa53f', '#566f2a', '#eef0c0', '#e0452f', '<g stroke="#34461c" stroke-width="1.5" stroke-linecap="round"><path d="M11 11v6M14.5 10.5v7M18 12v5"/></g>'), price: 18 },
  catfish: { name: 'Сом', icon: fishIcon(true, '#6f6a78', '#46424f', '#d9d2cf', '#57525f', '<path d="M27 17q4 1 4 5M26 18q1 3 0 6" stroke="#46424f" stroke-width="1.2" fill="none" stroke-linecap="round"/>'), price: 90 },
  pike: { name: 'Щука', icon: fishIcon(true, '#7c9a5a', '#4b6b3c', '#e6ecc8', '#b5703a', '<g fill="#dbe6a4"><circle cx="11" cy="15.5" r=".9"/><circle cx="14" cy="17" r=".9"/><circle cx="17" cy="15.5" r=".9"/><circle cx="20" cy="16.6" r=".8"/></g>'), price: 45 },
  // привезено теплоходом
  banana: { name: 'Бананы', icon: '🍌', price: 45 }, orange: { name: 'Апельсины', icon: '🍊', price: 38 }, coconut: { name: 'Кокос', icon: '🥥', price: 65 },
  chocolate: { name: 'Шоколад', icon: '🍫', price: 100 }, tea: { name: 'Чай', icon: '🍵', price: 80 }, shell: { name: 'Морская раковина', icon: '🐚', price: 125 },
  // из лавок городка
  pretzel: { name: 'Крендель', icon: '🥨', price: 35 }, lollipop: { name: 'Леденец', icon: '🍭', price: 28 }, toffee: { name: 'Конфеты', icon: '🍬', price: 60 },
  perfume: { name: 'Духи', icon: '🧴', price: 120 }, book: { name: 'Книга', icon: '📕', price: 95 }, top: { name: 'Юла', icon: '🪀', price: 75 },
  // собрано в лесу
  chanterelle: { name: 'Лисички', icon: '<svg class="gi" viewBox="0 0 32 32"><path d="M2 9q6-5 14-4t14 4q-7 6-9 11-1 7-5 9-4-2-5-9Q9 15 2 9z" fill="#f2a21f"/><path d="M2 9q6-5 14-4t14 4q-13 5-28 0z" fill="#ffc95a"/></svg>', price: 14 },
  bolete: { name: 'Подберёзовики', icon: shroomIcon('#8a5a34', '#b98658', '#eee6d8'), price: 14 }, porcini: { name: 'Белый гриб', icon: shroomIcon('#6e3d1c', '#a5673a', '#f2dfb4'), price: 85 },
  wildberry: { name: 'Земляника', icon: berryIcon('#e02f35', '#ff9a92'), price: 12 }, blueberry: { name: 'Черника', icon: berryIcon('#3d4fa8', '#9aa9ea'), price: 12 },
  cranberry: { name: 'Клюква', icon: berryIcon('#b5152c', '#f58a94'), price: 12 }, cone: { name: 'Шишки', icon: CONE_ICON, price: 10 },
  oyster: { name: 'Вешенки', icon: '<svg class="gi" viewBox="0 0 32 32"><path d="M14 30q-3-10 2-14 5 5 3 14z" fill="#e9e4da"/><path d="M3 20q0-8 8-8 7 1 6 7-7 4-14 1z" fill="#a9b0bd"/><path d="M14 13q1-9 9-8 8 2 6 9-8 4-15-1z" fill="#c3c8d2"/><path d="M15 24q1-7 8-7 6 1 5 7-7 3-13 0z" fill="#8f97a6"/></svg>', price: 60 },
  // сделанное на станках в доме
  planks: { name: 'Доски', icon: '🟫', price: 40 }, casket: { name: 'Резная шкатулка', icon: '🎁', price: 260 },
  cloth: { name: 'Ткань', icon: '🧵', price: 420 }, plaid: { name: 'Плед', icon: '🧣', price: 1700 },
  still: { name: 'Натюрморт', icon: '🖼️', price: 520 }, landscape: { name: 'Пейзаж', icon: '🏞️', price: 950 },
  // из сыроварни
  cottage: { name: 'Творог', icon: '<svg class="gi" viewBox="0 0 32 32"><path d="M4 15h24q0 12-12 12T4 15z" fill="#4d8ac9"/><path d="M4 15q2-7 7-6 5-5 9 0 6-1 8 6-12 5-24 0z" fill="#fffaf0"/><g fill="#e4dcc8"><circle cx="10" cy="13" r="1.500"/><circle cx="16" cy="11" r="1.500"/><circle cx="21" cy="14" r="1.500"/></g></svg>', price: 330 }, butter: { name: 'Масло', icon: '🧈', price: 500 }, cheese: { name: 'Сыр', icon: '🧀', price: 900 },
  // из кузницы
  copperbar: { name: 'Медный слиток', icon: barIcon('#e8763a', '#f9b48a', '#a8481c'), price: 75 }, ironbar: { name: 'Железный слиток', icon: barIcon('#9fb4cc', '#dbe6f2', '#62758c'), price: 90 }, goldbar: { name: 'Золотой слиток', icon: barIcon('#ffcc33', '#fff0a8', '#c08a14'), price: 190 },
  horseshoe: { name: 'Подкова', icon: '<svg class="gi" viewBox="0 0 32 32"><path d="M8 27Q1 5 16 4t8 23" fill="none" stroke="#4a5666" stroke-width="7" stroke-linecap="round"/><path d="M8 27Q1 5 16 4t8 23" fill="none" stroke="#9fb4cc" stroke-width="4.500" stroke-linecap="round"/><g fill="#3a4450"><circle cx="6.500" cy="18" r="1.100"/><circle cx="9" cy="9.500" r="1.100"/><circle cx="23" cy="9.500" r="1.100"/><circle cx="25.500" cy="18" r="1.100"/></g></svg>', price: 130 },
  bell: { name: 'Колокольчик', icon: '🔔', price: 220 }, forgelamp: { name: 'Кованый фонарь', icon: '🏮', price: 380 }, ring: { name: 'Кольцо с изумрудом', icon: '💍', price: 430 }, samovar: { name: 'Самовар', icon: '🫖', price: 720 },
  // вино с винодельни
  winebottle: { name: 'Бутылка красного вина 0,75 л', icon: bottleIcon('#2f4a2a', '#8a1f4a', '#a8332b'), price: 520 }, wine30: { name: 'Бочка красного вина 30 л', icon: barrelIcon(false), price: 3900 }, wine60: { name: 'Бочка красного вина 60 л', icon: barrelIcon(true), price: 7600 },
  whitebottle: { name: 'Бутылка белого вина 0,75 л', icon: bottleIcon('#8fa84a', '#e6e08a', '#d9c27a'), price: 590 }, white30: { name: 'Бочка белого вина 30 л', icon: barrelIcon(false, '#e0dc7a'), price: 4450 }, white60: { name: 'Бочка белого вина 60 л', icon: barrelIcon(true, '#e0dc7a'), price: 8700 },
  goldgrape: { name: 'Золотой виноград', icon: grapeIcon('#f2b21c', '#fff3b0'), price: 1230 },
  goldbottle: { name: 'Бутылка золотого вина 0,75 л', icon: bottleIcon('#b8860b', '#ffd23a', '#ffe680'), price: 2400 }, gold30: { name: 'Бочка золотого вина 30 л', icon: barrelIcon(false, '#ffc81a'), price: 16000 } };
// что дают плодовые деревья и животные (для склада дома)
export const PRODUCE = { berrybush: 'Смородина', apple: 'Яблоки', cherry: 'Вишня', pear: 'Груши', coop: 'Яйца', hive: 'Мёд', rabbits: 'Крольчата', cowshed: 'Молоко', plum: 'Сливы', peach: 'Персики', sheepfold: 'Шерсть', winery: 'Вино' };
// общественные участки: у каждого своя оградка (fence) и раскладка, которой участок наполняется сразу (layout: [тип, x, z, поворот])
// дорожки от входа к входу: крест через участок (11×15 клеток, входы посередине сторон); skip — клетки, где дорожки нет
const CROSS = (type, skip = () => false) => {
  const out = [];
  for (let z = 0; z < 15; z++) if (!skip(5, z)) out.push([type, 5, z]);
  for (let x = 0; x < 11; x++) if (x !== 5 && !skip(x, 7)) out.push([type, x, 7]);
  return out;
};
const inBox = (x0, z0, x1, z1) => (x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
export const PUBLIC = {
  park: { name: 'Парк', icon: '🌳', fence: 'iron', layout: [
    ['gazebo', 1, 2], ['pond', 7, 2], ['spruce', 0, 0], ['spruce', 9, 0], ['birch', 3, 5], ['birch', 7, 9], ['apple', 1, 9],
    ['bench', 6, 6], ['bench', 3, 8], ['bench', 3, 12], ['bench', 6, 12], ['lantern', 2, 6], ['lantern', 6, 8], ['lantern', 4, 11], ['lantern', 6, 11],
    ['flowers', 0, 12], ['flowers', 10, 12], ['flowers', 9, 11], ['bush', 0, 14], ['bush', 10, 14], ['bush', 10, 5], ['bush', 0, 5], ...CROSS('path_gravel')] },
  square: { name: 'Сквер', icon: '⛲', fence: 'chain', layout: [
    ['fountain', 4, 6], ['bench', 1, 4], ['bench', 8, 4], ['bench', 1, 10], ['bench', 8, 10], ['roses', 2, 2], ['roses', 8, 2], ['roses', 2, 12], ['roses', 8, 12],
    ['lantern', 4, 4], ['lantern', 6, 10], ['flowers', 3, 0], ['flowers', 7, 0], ['flowers', 3, 14], ['flowers', 7, 14],
    ['bush', 0, 0], ['bush', 10, 0], ['bush', 0, 14], ['bush', 10, 14],
    ...CROSS('path_stone', inBox(3, 5, 6, 8)), ...[[3, 5], [3, 6], [3, 8], [6, 5], [6, 6], [6, 8], [4, 5], [5, 5], [4, 8], [5, 8], [3, 7], [6, 7]].map(([x, z]) => ['path_stone', x, z])] }, // дорожка вокруг фонтана
  playground: { name: 'Детская площадка', icon: '🛝', fence: 'kids', layout: [
    ['slide', 1, 1], ['sandbox', 7, 1], ['swing', 1, 4], ['seesaw', 7, 4], ['carousel', 7, 9], ['bench', 1, 9], ['bench', 1, 12], ['bench', 7, 13],
    ['lantern', 4, 9], ['lantern', 6, 5], ['flowers', 0, 14], ['flowers', 10, 14], ['bush', 10, 0], ['bush', 0, 0], ...CROSS('path_brick')] },
  garden: { name: 'Общий сад', icon: '🍎', fence: 'white', layout: [
    ['apple', 0, 0], ['cherry', 2, 1], ['pear', 7, 0], ['apple', 7, 3], ['cherry', 0, 3], ['pear', 3, 4],
    ['berrybush', 1, 9], ['berrybush', 2, 9], ['berrybush', 8, 9], ['berrybush', 9, 9], ['hive', 0, 13], ['bench', 2, 11], ['bench', 7, 11], ['flowers', 10, 13], ...CROSS('path_gravel')] },
  shop: { name: 'Магазин', icon: '🏪', fence: 'shrub', layout: [
    ['store', 3, 2], ['bench', 2, 9], ['bench', 7, 9], ['lantern', 4, 8], ['lantern', 6, 8], ['flowers', 3, 11], ['flowers', 7, 11], ['roses', 2, 12], ['roses', 8, 12],
    ['bush', 0, 0], ['bush', 10, 0], ['bush', 0, 14], ['bush', 10, 14],
    ...CROSS('path_stone', inBox(2, 0, 8, 6)), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => ['path_stone', x, 0]), ...[1, 2, 3, 4, 5, 6].flatMap(z => [['path_stone', 1, z], ['path_stone', 9, z]])] }, // дорожка вокруг магазина
};
// товары магазина: buy — цена за штуку в серебре
export const SHOP = { matches: { buy: 15 } };
export const MODE_CATS = { build: ['newyear', 'build', 'garden', 'animals', 'decor', 'paths'], sad: ['orchard', 'trees', 'shrubs'] };

// w×d — клетки; prod — что даёт и как часто; uyut — уют (прибавка к доходу участка, %)
export const ITEMS = {
  house:      { name: 'Дом', cat: 'build', price: 0, lvl: 1, w: 5, d: 4, icon: '🏠', unique: true, h: 3.4, desc: 'Сердце участка. Нажмите, чтобы перекрасить или расширить.' },
  shed:       { name: 'Сарай', cat: 'build', price: 350, lvl: 2, w: 2, d: 2, icon: '🛖', unique: true, h: 2.2, desc: 'Хранит инструменты: открывает кнопку «Собрать всё» на участке.' },
  well:       { name: 'Колодец', cat: 'build', price: 250, lvl: 2, w: 1, d: 1, icon: '🪣', h: 2, boost: { r: 4, speed: .7 }, desc: 'Всё, что растёт в радиусе 4 клеток, поспевает на 30% быстрее.' },
  scarecrow:  { name: 'Пугало', cat: 'build', price: 150, lvl: 3, w: 1, d: 1, icon: '🧺', h: 1.9, boost: { r: 4, crop: 1.2 }, desc: 'Гоняет птиц: урожай грядок в радиусе 4 клеток +20%.' },
  garage:     { name: 'Гараж с машиной', cat: 'build', price: 700, lvl: 4, w: 3, d: 4, icon: '🚗', unique: true, h: 2.4, bonus: .1, desc: 'Машина возит урожай на рынок: доход участка +10%.' },

  bed:        { name: 'Грядка', cat: 'garden', price: 40, lvl: 1, w: 2, d: 2, icon: '🟫', bed: 'soil', h: 1.2, repeat: true, desc: 'Огородные культуры: морковь, капуста, клубника, томаты, тыква, подсолнух.' },
  trellis:    { name: 'Шпалера', cat: 'garden', price: 120, lvl: 3, w: 2, d: 2, icon: '🪜', bed: 'trellis', h: 2.3, repeat: true, desc: 'Грядка с решёткой для вьющихся: огурцы, горох, виноград.' },
  greenhouse: { name: 'Теплица', cat: 'garden', price: 450, lvl: 5, w: 2, d: 2, icon: '🌱', bed: 'soil', speed: .5, h: 2.2, repeat: true, desc: 'Грядка под стеклом: огородные культуры растут вдвое быстрее.' },
  wetbed:     { name: 'Мокрая грядка', cat: 'garden', price: 160, lvl: 7, w: 2, d: 2, icon: '💦', bed: 'wet', h: 1.3, repeat: true, desc: 'Грядка, залитая водой, для водных культур: рис и лотос.' },
  berrybush:  { name: 'Смородина', cat: 'shrubs', price: 90, lvl: 2, w: 1, d: 1, icon: '🫐', prod: { time: 300, coins: 24, xp: 3, icon: '🫐' }, h: 1.4, repeat: true, desc: 'Ягоды каждые 5 минут.' },

  apple:      { name: 'Яблоня', cat: 'orchard', price: 180, lvl: 1, w: 2, d: 2, icon: '🍎', tree: true, prod: { time: 480, coins: 50, xp: 6, icon: '🍎' }, h: 3.2, desc: 'Яблоки каждые 8 минут.' },
  cherry:     { name: 'Вишня', cat: 'orchard', price: 260, lvl: 3, w: 2, d: 2, icon: '🍒', tree: true, prod: { time: 720, coins: 82, xp: 9, icon: '🍒' }, h: 3.2, desc: 'Вишня каждые 12 минут.' },
  pear:       { name: 'Груша', cat: 'orchard', price: 340, lvl: 5, w: 2, d: 2, icon: '🍐', tree: true, prod: { time: 900, coins: 112, xp: 12, icon: '🍐' }, h: 3.4, desc: 'Груши каждые 15 минут.' },
  plum:       { name: 'Слива', cat: 'orchard', price: 900, lvl: 9, w: 2, d: 2, icon: '🟣', tree: true, prod: { time: 1200, coins: 170, xp: 18, icon: '<svg class="gi" viewBox="0 0 32 32"><ellipse cx="16" cy="18" rx="10" ry="11" fill="#6a3f9a"/><path d="M16 8q-4 10 0 20" stroke="#4a2870" stroke-width="1.800" fill="none"/><ellipse cx="11.500" cy="14" rx="2.200" ry="4" fill="#a888d0"/><path d="M16 8q1-6 9-6-1 6-9 6z" fill="#5d9d47"/></svg>' }, h: 3.2, desc: 'Сливы каждые 20 минут.' },
  peach:      { name: 'Персик', cat: 'orchard', price: 1600, lvl: 11, w: 2, d: 2, icon: '🍑', tree: true, prod: { time: 1800, coins: 270, xp: 28, icon: '🍑' }, h: 3.2, desc: 'Персики каждые 30 минут.' },
  birch:      { name: 'Берёза', cat: 'trees', price: 70, lvl: 1, w: 2, d: 2, icon: '🌳', uyut: 4, h: 3.6, desc: 'Тень и шелест листвы. Уют +4.' },
  spruce:     { name: 'Ель', cat: 'trees', price: 80, lvl: 2, w: 2, d: 2, icon: '🌲', uyut: 4, h: 3.6, desc: 'Зелёная круглый год. Уют +4.' },

  coop:       { name: 'Курятник', cat: 'animals', price: 400, lvl: 2, w: 2, d: 2, icon: '🐔', prod: { time: 360, coins: 60, xp: 7, icon: '🥚' }, h: 2, desc: 'Куры несут яйца каждые 6 минут.' },
  hive:       { name: 'Улей', cat: 'animals', price: 300, lvl: 4, w: 1, d: 1, icon: '🐝', prod: { time: 900, coins: 96, xp: 11, icon: '🍯' }, boost: { r: 5, tree: 1.2 }, h: 1.5, desc: 'Мёд раз в 15 минут. Пчёлы опыляют сад: деревья в радиусе 5 клеток дают +20%.' },
  sheepfold:  { name: 'Овчарня', cat: 'animals', price: 800, lvl: 5, w: 2, d: 2, icon: '🐑', prod: { time: 900, coins: 140, xp: 14, icon: '🧶' }, h: 2.2, desc: 'Овцы дают шерсть раз в 15 минут.' },
  winery:     { name: 'Винодельня', cat: 'animals', price: 1500, lvl: 7, w: 2, d: 2, icon: '🍷', unique: true, wine: true, h: 2.3, desc: 'Делает вино из винограда со склада дома: бочки по 30 и 60 литров и бутылки.' },
  smithy:     { name: 'Кузница', cat: 'animals', price: 1200, lvl: 5, w: 2, d: 2, icon: '⚒️', unique: true, wine: true, h: 2.3, desc: 'Плавит руду в слитки, куёт изделия и инструменты.' },
  rabbits:    { name: 'Крольчатник', cat: 'animals', price: 650, lvl: 6, w: 2, d: 2, icon: '🐰', prod: { time: 600, coins: 88, xp: 10, icon: '🐇' }, h: 1.8, desc: 'Крольчата каждые 10 минут.' },

  cowshed:    { name: 'Коровник', cat: 'animals', price: 2200, lvl: 9, w: 2, d: 2, icon: '🐄', prod: { time: 1200, coins: 240, xp: 20, icon: '🥛' }, h: 2.1, desc: 'Молоко раз в 20 минут.' },
  cheesery:   { name: 'Сыроварня', cat: 'animals', price: 3500, lvl: 10, w: 2, d: 2, icon: '🧀', unique: true, wine: true, h: 2.3, desc: 'Делает из молока творог, масло и сыр.' },

  xtree:      { name: 'Новогодняя ёлка', cat: 'newyear', price: 250, lvl: 1, w: 2, d: 2, icon: '🎄', uyut: 10, h: 3.9, desc: 'Уют +10.' },
  snowman:    { name: 'Снеговик', cat: 'newyear', price: 20, lvl: 1, w: 1, d: 1, icon: '⛄', uyut: 4, h: 1.6, desc: 'Уют +4.' },
  giftpile:   { name: 'Гора подарков', cat: 'newyear', price: 90, lvl: 1, w: 1, d: 1, icon: '🎁', uyut: 4, h: .9, desc: 'Уют +4.' },
  candycane:  { name: 'Карамельная трость', cat: 'newyear', price: 40, lvl: 1, w: 1, d: 1, icon: '🍭', uyut: 3, h: 1.4, repeat: true, desc: 'Уют +3.' },
  glowdeer:   { name: 'Светящийся олень', cat: 'newyear', price: 220, lvl: 2, w: 1, d: 2, icon: '🦌', uyut: 8, h: 1.9, desc: 'Уют +8.' },
  sleigh:     { name: 'Сани с подарками', cat: 'newyear', price: 350, lvl: 3, w: 2, d: 3, icon: '🛷', uyut: 12, h: 1.6, desc: 'Уют +12.' },
  icecastle:  { name: 'Ледяной замок', cat: 'newyear', price: 900, lvl: 5, w: 3, d: 3, icon: '🏰', uyut: 18, h: 2.6, desc: 'Уют +18.' },

  flowers:    { name: 'Клумба', cat: 'shrubs', price: 30, lvl: 1, w: 1, d: 1, icon: '🌷', uyut: 2, repeat: true, desc: 'Уют +2.' },
  nursery:    { name: 'Питомник', cat: 'shrubs', price: 450, lvl: 3, w: 2, d: 2, icon: '🌸', unique: true, wine: true, uyut: 6, h: 1.9, desc: 'Уют +6.' },
  bush:       { name: 'Куст', cat: 'shrubs', price: 20, lvl: 1, w: 1, d: 1, icon: '🌿', uyut: 1, repeat: true, desc: 'Уют +1.' },
  bench:      { name: 'Скамейка', cat: 'decor', price: 80, lvl: 1, w: 2, d: 1, icon: '🪑', uyut: 4, seat: true, desc: 'На двоих. Нажмите, чтобы присесть. Уют +4.' },
  pool:       { name: 'Надувной бассейн', cat: 'decor', price: 300, lvl: 3, w: 2, d: 2, icon: '🛟', uyut: 9, seat: true, desc: 'На троих: можно плескаться или лежать на воде. Уют +9.' },
  kupel:      { name: 'Купель-чан', cat: 'decor', price: 600, lvl: 5, w: 2, d: 2, icon: '♨️', uyut: 14, seat: true, desc: 'Деревянный чан с горячей водой на костре, на двоих: можно сидеть по грудь в воде или лежать. Уют +14.' },
  roses:      { name: 'Розы', cat: 'shrubs', price: 60, lvl: 2, w: 1, d: 1, icon: '🌹', uyut: 3, repeat: true, desc: 'Уют +3.' },
  lantern:    { name: 'Фонарь', cat: 'decor', price: 70, lvl: 2, w: 1, d: 1, icon: '🏮', uyut: 3, desc: 'Уют +3.' },
  gnome:      { name: 'Садовый гном', cat: 'decor', price: 50, lvl: 3, w: 1, d: 1, icon: '🧙', uyut: 3, desc: 'Уют +3.' },
  swing:      { name: 'Качели', cat: 'decor', price: 220, lvl: 3, w: 1, d: 1, icon: '🎠', uyut: 8, seat: true, desc: 'Нажмите — покачаться. Уют +8.' },
  pond:       { name: 'Пруд', cat: 'decor', price: 400, lvl: 4, w: 3, d: 3, icon: '💧', uyut: 12, desc: 'С утками: нажмите — покормить. Уют +12.' },
  gazebo:     { name: 'Беседка', cat: 'decor', price: 650, lvl: 5, w: 3, d: 3, icon: '⛺', uyut: 16, desc: 'Уют +16.' },
  barbecue:   { name: 'Мангал', cat: 'decor', price: 900, lvl: 10, w: 1, d: 1, icon: '🍢', uyut: 12, h: 1.1, desc: 'Уют +12.' },
  dovecote:   { name: 'Голубятня', cat: 'decor', price: 2000, lvl: 12, w: 1, d: 1, icon: '🕊️', uyut: 18, h: 2.6, desc: 'Уют +18.' },
  bathhouse:  { name: 'Баня', cat: 'build', price: 4000, lvl: 11, w: 3, d: 3, icon: '🧖', uyut: 28, unique: true, h: 3.2, desc: 'Уют +28.' },
  japan:      { name: 'Японский сад', cat: 'decor', price: 6000, lvl: 13, w: 3, d: 3, icon: '⛩️', uyut: 32, h: 2.1, desc: 'Уют +32.' },
  guesthouse: { name: 'Гостевой домик', cat: 'build', price: 1200, lvl: 4, w: 3, d: 3, icon: '🏕️', uyut: 8, unique: true, h: 2.9, desc: 'Уют +8.' },
  treehouse:  { name: 'Дом на дереве', cat: 'build', price: 9000, lvl: 14, w: 3, d: 3, icon: '🏡', uyut: 40, unique: true, h: 4.4, desc: 'Уют +40.' },
  observatory:{ name: 'Обсерватория', cat: 'build', price: 15000, lvl: 15, w: 3, d: 3, icon: '🔭', uyut: 50, unique: true, h: 3.2, desc: 'Уют +50.' },
  // для общественных участков (ставит только админ)
  store:      { name: 'Деревенский магазин', cat: 'build', price: 0, lvl: 1, w: 5, d: 4, icon: '🏪', unique: true, h: 3.6, pub: true, desc: '' },
  slide:      { name: 'Горка', cat: 'decor', price: 0, lvl: 1, w: 3, d: 2, icon: '🛝', h: 1.9, pub: true, desc: '' },
  sandbox:    { name: 'Песочница', cat: 'decor', price: 0, lvl: 1, w: 2, d: 2, icon: '🏖️', h: .8, pub: true, desc: '' },
  seesaw:     { name: 'Качалка', cat: 'decor', price: 0, lvl: 1, w: 3, d: 1, icon: '⚖️', h: .9, pub: true, desc: '' },
  carousel:   { name: 'Карусель', cat: 'decor', price: 0, lvl: 1, w: 2, d: 2, icon: '🎡', h: 1.3, pub: true, desc: '' },
  semaphore:  { name: 'Семафор', cat: 'decor', price: 0, lvl: 1, w: 1, d: 1, icon: '🚦', uyut: 6, h: 2.5, won: true, desc: 'Уют +6.' },
  railclock:  { name: 'Станционные часы', cat: 'decor', price: 0, lvl: 1, w: 1, d: 1, icon: '🕰️', uyut: 9, h: 2.5, won: true, desc: 'Уют +9.' },
  toytrain:   { name: 'Игрушечная железная дорога', cat: 'decor', price: 0, lvl: 1, w: 3, d: 3, icon: '🚂', uyut: 20, h: .9, won: true, desc: 'Уют +20.' },
  fountain:   { name: 'Фонтан', cat: 'decor', price: 1100, lvl: 7, w: 2, d: 2, icon: '⛲', uyut: 22, desc: 'Уют +22.' },

  path_stone: { name: 'Плитка', cat: 'paths', price: 6, lvl: 1, w: 1, d: 1, icon: '⬜', path: true, repeat: true, desc: 'По дорожкам ходят быстрее.' },
  path_gravel:{ name: 'Гравий', cat: 'paths', price: 4, lvl: 1, w: 1, d: 1, icon: '🟨', path: true, repeat: true, desc: 'По дорожкам ходят быстрее.' },
  path_wood:  { name: 'Настил', cat: 'paths', price: 7, lvl: 2, w: 1, d: 1, icon: '🟫', path: true, repeat: true, desc: 'По дорожкам ходят быстрее.' },
  path_cobble:{ name: 'Брусчатка', cat: 'paths', price: 10, lvl: 4, w: 1, d: 1, icon: '⬛', path: true, repeat: true, desc: 'По дорожкам ходят быстрее.' },
  path_hex:   { name: 'Шестигранная плитка', cat: 'paths', price: 12, lvl: 5, w: 1, d: 1, icon: '⬡', path: true, repeat: true, desc: 'По дорожкам ходят быстрее.' },
  path_steps: { name: 'Камни в траве', cat: 'paths', price: 5, lvl: 1, w: 1, d: 1, icon: '🪨', path: true, repeat: true, desc: 'По дорожкам ходят быстрее.' },
  path_brick: { name: 'Кирпич', cat: 'paths', price: 8, lvl: 3, w: 1, d: 1, icon: '🟥', path: true, repeat: true, desc: 'По дорожкам ходят быстрее.' },
};

export const FENCES = {
  picket: { name: 'Штакетник', price: 0 },
  white:  { name: 'Белый заборчик', price: 150 },
  hedge:  { name: 'Живая изгородь', price: 250 },
  stone:  { name: 'Каменная ограда', price: 450 },
  wattle: { name: 'Плетень', price: 120 },
  ranch:  { name: 'Жердевой забор', price: 200 },
  brick:  { name: 'Кирпичный забор', price: 650 },
  iron:   { name: 'Кованая ограда', price: 900 },
};

export const ROOF_TYPES = [['gable', 'Двускатная'], ['hip', 'Вальмовая'], ['flat', 'Прямая']];
export const ROOF_COLORS = ['#4d8ac9', '#7f7b2f', '#d4432f', '#28418d', '#8d4f2f', '#3d7f5b', '#6d6f78'];
export const WALL_COLORS = ['#f2e4c6', '#faf4ea', '#ecd0a8', '#dfe7ea', '#f4d9d2', '#e3ecd5'];
export const DOOR_COLORS = ['#2f5f8f', '#4e7a3a', '#a8332b', '#6b4a33', '#2b4a3f', '#d49a2a'];
export const SHUTTER_COLORS = ['#3e6f9a', '#5d7f3d', '#a9443a', '#f0e6cf', '#3c3c46', '#d1903a'];
export const PAINT_COST = 20;
export const HOUSE_LEVELS = [
  { name: 'Домик', bonus: 0 },
  { name: 'Дом с мансардой', price: 1500, lvl: 4, bonus: .1 },
  { name: 'Двухэтажный дом', price: 3000, lvl: 6, bonus: .25 },
];
// пристройки к дому: need — с какого уровня дома, flat — только на прямой крыше; uyut — уют участка
export const HOUSE_EXT = {
  garland:  { name: 'Гирлянды', icon: '✨', price: 400, uyut: 6, xmas: true },
  balcony:  { name: 'Балкон', icon: '🌇', price: 900, need: 3, uyut: 8 },
  balcony2: { name: 'Боковой балкон', icon: '🪴', price: 700, need: 3, uyut: 6 },
  terrace:  { name: 'Терраса на крыше', icon: '⛱️', price: 1400, flat: true, uyut: 12 },
  cellar:   { name: 'Погреб', icon: '🧺', price: 800, text: 'Склад дома +10 ячеек' },
  rain:     { name: 'Дождевая бочка', icon: '💧', price: 600, text: 'Грядки растут на 10% быстрее' },
  solar:    { name: 'Солнечные панели', icon: '☀️', price: 2000, text: 'Станки в доме на 25% быстрее' },
};
export const CELLAR_SLOTS = 10;
export const UYUT_CAP = 50; // уют даёт не больше +50% к доходу

export const xpNeed = l => Math.round(22 * Math.pow(l, 1.55));
export function levelOf(xp) {
  let l = 1;
  while (xp >= xpNeed(l)) { xp -= xpNeed(l); l++; }
  return { lvl: l, cur: xp, need: xpNeed(l) };
}
export const plotPrice = owned => Math.round(700 * Math.pow(1.7, owned - 1) / 50) * 50;
export const HELPS_PER_DAY = 3;
// в гостях: полив ускоряет грядку соседа (доля всего срока роста), столько грядок в день у каждого
export const WATER_PER_DAY = 10, WATER_CUT = .15;
// жесты персонажа: сколько секунд длятся
export const EMOTES = { wave: ['👋', 3], dance: ['💃', 6], clap: ['👏', 3], laugh: ['😂', 3], love: ['❤️', 3], bow: ['🙇', 2.5] };
export const CHAT_MAX = 160;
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
  // новые жители посёлка (участки 13+): раскладки как у старожилов
  { id: 'zina', name: 'Тётя Зина', plot: 13, fence: 'white', look: { shirt: '#e0a03a', pants: '#6a4a3a', hair: '#b0563a' }, copy: 'valya',
    house: { roof: 'hip', roofColor: '#3d7f5b', wall: '#f6ead2', door: '#7a3b2a', shutters: '#3d7f5b', level: 1 } },
  { id: 'kolya', name: 'Дядя Коля', plot: 16, fence: 'stone', look: { shirt: '#5a6e8a', pants: '#2e2e36', hair: '#3a2a20' }, copy: 'petr',
    house: { roof: 'gable', roofColor: '#8d4f2f', wall: '#efe0c8', door: '#4a3a2a', shutters: '#8d4f2f', level: 2 } },
  { id: 'lena', name: 'Лена и Миша', plot: 18, fence: 'hedge', look: { shirt: '#7a5aa8', pants: '#34495e', hair: '#e2c070' }, copy: 'sokol',
    house: { roof: 'gable', roofColor: '#6d6f78', wall: '#f2e8da', door: '#a8332b', shutters: '#6d6f78', level: 1 } },
  { id: 'fedor', name: 'Фёдор', plot: 26, fence: 'picket', look: { shirt: '#3e7a6a', pants: '#4a3a2a', hair: '#9a9a9a' }, copy: 'petr',
    house: { roof: 'hip', roofColor: '#d4432f', wall: '#faf4ea', door: '#2f5f8f', shutters: '#d4432f', level: 1 } },
  { id: 'olya', name: 'Оля', plot: 31, fence: 'white', look: { shirt: '#e5739a', pants: '#3b5b8a', hair: '#5a3a24' }, copy: 'valya',
    house: { roof: 'gable', roofColor: '#28418d', wall: '#ecd0a8', door: '#4e7a3a', shutters: '#28418d', level: 1 } },
];
for (const n of NEIGHBORS) if (n.copy) n.items = NEIGHBORS.find(o => o.id === n.copy).items;
export const MY_PLOT = 2;
export const START_HOUSE = { roof: 'gable', roofColor: '#4d8ac9', wall: '#f2e4c6', door: '#2f5f8f', shutters: '#3e6f9a', level: 1 };
export const START_ITEMS = [['house', 3, 1], ['bed', 1, 7], ['bed', 1, 9], ['apple', 8, 8], ['flowers', 4, 6], ['flowers', 7, 6],
  ['path_stone', 5, 6], ['path_stone', 5, 7], ['path_stone', 5, 8], ['path_stone', 5, 9], ['path_stone', 5, 10], ['path_stone', 5, 11], ['path_stone', 5, 12], ['path_stone', 5, 13], ['path_stone', 5, 14]];

// ---------- одежда персонажа (кукла как в «Зелёном Городе», без оружия) ----------
export const SLOTS = {
  head: 'Голова', neck: 'Шея', body: 'Рубаха', back: 'За спиной',
  hands: 'Руки', belt: 'Пояс', legs: 'Штаны', feet: 'Обувь',
};
export const SLOT_EMPTY = { head: '🎩', neck: '🧣', body: '👕', back: '🎒', hands: '🧤', belt: '🎗️', legs: '👖', feet: '🥾' };
// kind — вид вещи на модели; c — цвет; без цены — выдаётся сразу
export const WEAR = {
  tee:      { slot: 'body', name: 'Оранжевая футболка', icon: '👕', c: '#e0703a', price: 0, lvl: 1 },
  teeblue:  { slot: 'body', name: 'Голубая футболка', icon: '👕', c: '#5aa0d8', price: 60, lvl: 1 },
  shirt:    { slot: 'body', name: 'Рубаха в клетку', icon: '👔', c: '#c2453a', kind: 'check', price: 140, lvl: 2 },
  sweater:  { slot: 'body', name: 'Вязаный свитер', icon: '🧶', c: '#3f8a5a', kind: 'knit', price: 260, lvl: 4 },
  dress:    { slot: 'body', name: 'Сарафан в горошек', icon: '👗', c: '#e5739a', kind: 'dress', price: 320, lvl: 5 },
  jeans:    { slot: 'legs', name: 'Джинсы', icon: '👖', c: '#3b5b8a', price: 0, lvl: 1 },
  shorts:   { slot: 'legs', name: 'Шорты', icon: '🩳', c: '#c8a25a', kind: 'shorts', price: 70, lvl: 1 },
  overalls: { slot: 'legs', name: 'Рабочий комбинезон', icon: '👖', c: '#3d6fb0', kind: 'overalls', price: 220, lvl: 3 },
  trousers: { slot: 'legs', name: 'Вельветовые брюки', icon: '👖', c: '#7a5a3a', price: 180, lvl: 4 },
  shoes:    { slot: 'feet', name: 'Ботинки', icon: '👞', c: '#3a2c24', price: 0, lvl: 1 },
  sneakers: { slot: 'feet', name: 'Кеды', icon: '👟', c: '#f2f2ee', price: 90, lvl: 2 },
  rubber:   { slot: 'feet', name: 'Резиновые сапоги', icon: '🥾', c: '#3e8f4a', kind: 'tall', price: 150, lvl: 3 },
  felt:     { slot: 'feet', name: 'Валенки', icon: '🥾', c: '#8a8580', kind: 'tall', price: 240, lvl: 6 },
  cap:      { slot: 'head', name: 'Кепка', icon: '🧢', c: '#d0453a', kind: 'cap', price: 50, lvl: 1 },
  panama:   { slot: 'head', name: 'Панама', icon: '👒', c: '#f1e7c9', kind: 'panama', price: 90, lvl: 2 },
  straw:    { slot: 'head', name: 'Соломенная шляпа', icon: '👒', c: '#e4c36a', kind: 'straw', price: 160, lvl: 3 },
  kerchief: { slot: 'head', name: 'Косынка', icon: '🧕', c: '#e85a6a', kind: 'kerchief', price: 110, lvl: 4 },
  ushanka:  { slot: 'head', name: 'Шапка-ушанка', icon: '🎩', c: '#6a4a32', kind: 'ushanka', price: 280, lvl: 7 },
  scarf:    { slot: 'neck', name: 'Шарф', icon: '🧣', c: '#e0b23a', kind: 'scarf', price: 80, lvl: 2 },
  beads:    { slot: 'neck', name: 'Бусы', icon: '📿', c: '#e8503a', kind: 'beads', price: 130, lvl: 4 },
  bandana:  { slot: 'neck', name: 'Платок на шею', icon: '🧣', c: '#3b6fc0', kind: 'scarf', price: 100, lvl: 5 },
  backpack: { slot: 'back', name: 'Рюкзак', icon: '🎒', c: '#5e7f3a', kind: 'backpack', price: 200, lvl: 3 },
  basket:   { slot: 'back', name: 'Короб за спиной', icon: '🧺', c: '#b8874a', kind: 'basket', price: 260, lvl: 5 },
  cape:     { slot: 'back', name: 'Дождевик-накидка', icon: '🧥', c: '#e7c43a', kind: 'cape', price: 300, lvl: 6 },
  gloves:   { slot: 'hands', name: 'Садовые перчатки', icon: '🧤', c: '#7fbf5a', price: 60, lvl: 2 },
  mittens:  { slot: 'hands', name: 'Рукавицы', icon: '🧤', c: '#c0453a', price: 120, lvl: 4 },
  belt:     { slot: 'belt', name: 'Ремень', icon: '🎗️', c: '#5a3a22', kind: 'belt', price: 50, lvl: 1 },
  apron:    { slot: 'belt', name: 'Фартук', icon: '🥻', c: '#f0e3c4', kind: 'apron', price: 140, lvl: 3 },
  toolbelt: { slot: 'belt', name: 'Пояс с инструментом', icon: '🧰', c: '#8a5a2e', kind: 'tools', price: 230, lvl: 5 },
};
Object.assign(WEAR, { // только из ярмарочной лавки, за жетоны
  wreath: { slot: 'head', name: 'Ярмарочный венок', icon: '💐', c: '#e8506a', kind: 'wreath', gift: true, fair: true },
  bagels: { slot: 'neck', name: 'Связка баранок', icon: '🥯', c: '#d99a45', kind: 'bagels', gift: true, fair: true },
});
Object.assign(WEAR, { // только из подарков под ёлкой
  pirate:      { slot: 'head', name: 'Пиратская треуголка', icon: '🏴‍☠️', c: '#2c2a33', kind: 'pirate', gift: true, fair: true },
  pavlov:      { slot: 'head', name: 'Павловский платок', icon: '🧣', c: '#b5203a', kind: 'kerchief', gift: true, fair: true },
  bunnyears:   { slot: 'head', name: 'Заячьи ушки', icon: '🐰', c: '#fbf6ea', kind: 'bunny', gift: true, fair: true },
  partyhat:    { slot: 'head', name: 'Праздничный колпак', icon: '🥳', c: '#3f7fb5', kind: 'party', gift: true, fair: true },
  witch:       { slot: 'head', name: 'Шляпа ведьмы', icon: '🧙', c: '#3a2f52', kind: 'witch', gift: true, fair: true },
  captain:     { slot: 'head', name: 'Капитанская фуражка', icon: '⚓', c: '#fbf7ee', kind: 'captain', gift: true, fair: true },
  railcap:     { slot: 'head', name: 'Фуражка железнодорожника', icon: '🚂', c: '#c0392b', kind: 'captain', gift: true, fair: true },
  railcoat:    { slot: 'body', name: 'Железнодорожный китель', icon: '🧥', c: '#24466f', kind: 'uniform', gift: true, fair: true },
  telnyashka:  { slot: 'body', name: 'Тельняшка', icon: '👕', c: '#fbf7ee', kind: 'stripes', gift: true, fair: true },
  pompom:      { slot: 'head', name: 'Шапка с помпоном', icon: '🧶', c: '#3d7ac4', kind: 'pompom', gift: true, fair: true },
  deersweater: { slot: 'body', name: 'Свитер с оленем', icon: '🦌', c: '#b8322e', kind: 'deer', gift: true, fair: true },
  santahat:   { slot: 'head', name: 'Новогодний колпак', icon: '🎅', c: '#d4322f', kind: 'santa', gift: true },
  candyscarf: { slot: 'neck', name: 'Полосатый шарф', icon: '🧣', c: '#d4322f', kind: 'candy', gift: true },
  frostmitts: { slot: 'hands', name: 'Варежки со снежинкой', icon: '🧤', c: '#4d8ac9', gift: true },
  frostcoat:  { slot: 'body', name: 'Новогодняя шубка', icon: '🧥', c: '#c62f36', kind: 'coat', gift: true },
});
export const START_WEAR = { body: 'tee', legs: 'jeans', feet: 'shoes' };
export const MUST_WEAR = new Set(['body', 'legs', 'feet']); // эти ячейки пустыми не бывают
// внешний вид для модели человека из надетого
export const wearOf = id => WEAR[id] || (q => q?.slot ? q : null)(parseMy(id)); // вещь из лавки или своя
export function wearLook(wear, base = {}) {
  const w = s => wearOf(wear[s]), L = { skin: '#f1c7a0', hair: '#5a3a24', ...base };
  L.shirt = w('body')?.c || '#e0703a'; L.shirtK = w('body')?.kind || '';
  L.pants = w('legs')?.c || '#3b5b8a'; L.pantsK = w('legs')?.kind || '';
  L.boots = w('feet')?.c || '#3a2c24'; L.bootsK = w('feet')?.kind || '';
  for (const s of ['head', 'neck', 'back', 'belt']) if (w(s)) { L[s] = w(s).kind; L[s + 'C'] = w(s).c; }
  if (w('hands')) L.gloves = w('hands').c;
  for (const [s, k] of [['body', 'shirtP'], ['legs', 'pantsP'], ['head', 'headP'], ['neck', 'neckP'], ['back', 'backP'], ['belt', 'beltP'], ['hands', 'glovesP']]) if (w(s)?.my) L[k] = [w(s).pt, w(s).c2]; // своя вещь: узор и второй цвет
  return L;
}

// ---------- мебель в доме ----------
// клетки 1×1 м; w — вдоль x, d — вдоль z (до поворота), лицевая сторона смотрит на +z (к камере);
// flat — плоское (ковёр): может лежать под мебелью; sit/lie — сколько мест сесть/лечь; fire — топится дровами;
// box — ячеек для хранения (сундук); craft — станок (рецепты в CRAFT)
export const FURN_CATS = [['living', 'Гостиная', '🛋️'], ['kitchen', 'Кухня', '🍳'], ['bedroom', 'Спальня', '🛏️'], ['fdecor', 'Декор', '🪴'], ['won', 'Награды', '🏆'], ['my', 'Своё', '✂️'], ['craft', 'Производство', '🛠️']];
export const FURN = {
  sofa:      { name: 'Диван', cat: 'living', w: 3, d: 1, price: 300, lvl: 1, icon: '🛋️', sit: 3 },
  armchair:  { name: 'Кресло', cat: 'living', w: 1, d: 1, price: 150, lvl: 1, icon: '🪑', sit: 1 },
  coffee:    { name: 'Журнальный столик', cat: 'living', w: 1, d: 1, price: 90, lvl: 1, icon: '☕' },
  bookshelf: { name: 'Книжный шкаф', cat: 'living', w: 2, d: 1, price: 250, lvl: 2, icon: '📚' },
  fireplace: { name: 'Камин', cat: 'living', w: 2, d: 1, price: 700, lvl: 4, icon: '🔥', fire: true },
  piano:     { name: 'Пианино', cat: 'living', w: 2, d: 1, price: 1200, lvl: 6, icon: '🎹' },
  stove:     { name: 'Русская печь', cat: 'kitchen', w: 2, d: 2, price: 800, lvl: 3, icon: '🧱', fire: true },
  kitchen:   { name: 'Кухонный гарнитур', cat: 'kitchen', w: 3, d: 1, price: 450, lvl: 2, icon: '🍳', craft: true, cook: true },
  table:     { name: 'Обеденный стол', cat: 'kitchen', w: 2, d: 1, price: 200, lvl: 1, icon: '🍽️' },
  chair:     { name: 'Стул', cat: 'kitchen', w: 1, d: 1, price: 40, lvl: 1, icon: '🪑', sit: 1 },
  samovar:   { name: 'Самовар', cat: 'kitchen', w: 1, d: 1, price: 120, lvl: 2, icon: '🫖' },
  bed:       { name: 'Кровать', cat: 'bedroom', w: 2, d: 2, price: 400, lvl: 1, icon: '🛏️', lie: 2 },
  nightstand:{ name: 'Тумбочка с лампой', cat: 'bedroom', w: 1, d: 1, price: 70, lvl: 1, icon: '🛋️' },
  wardrobe:  { name: 'Шкаф', cat: 'bedroom', w: 2, d: 1, price: 350, lvl: 2, icon: '🚪' },
  dresser:   { name: 'Комод с зеркалом', cat: 'bedroom', w: 1, d: 1, price: 220, lvl: 3, icon: '🪞' },
  chest:     { name: 'Сундук', cat: 'bedroom', w: 1, d: 1, price: 100, lvl: 1, icon: '🧰', box: 30 },
  rug:       { name: 'Ковёр', cat: 'fdecor', w: 3, d: 2, price: 160, lvl: 1, icon: '🟥', flat: true },
  ruground:  { name: 'Круглый коврик', cat: 'fdecor', w: 2, d: 2, price: 90, lvl: 1, icon: '⭕', flat: true },
  plant:     { name: 'Цветок в кадке', cat: 'fdecor', w: 1, d: 1, price: 60, lvl: 1, icon: '🪴' },
  floorlamp: { name: 'Торшер', cat: 'fdecor', w: 1, d: 1, price: 80, lvl: 1, icon: '💡' },
  rocking:   { name: 'Кресло-качалка', cat: 'living', w: 1, d: 1, price: 220, lvl: 2, icon: '🪑', sit: 1 },
  radio:     { name: 'Радиола', cat: 'living', w: 1, d: 1, price: 320, lvl: 3, icon: '📻' },
  grandclock:{ name: 'Напольные часы', cat: 'living', w: 1, d: 1, price: 450, lvl: 4, icon: '🕰️' },
  banquette: { name: 'Банкетка', cat: 'living', w: 2, d: 1, price: 140, lvl: 1, icon: '🪑', sit: 2 },
  aquarium:  { name: 'Аквариум', cat: 'living', w: 2, d: 1, price: 900, lvl: 5, icon: '🐠' },
  fridge:    { name: 'Холодильник', cat: 'kitchen', w: 1, d: 1, price: 600, lvl: 3, icon: '🧊' },
  cupboard:  { name: 'Буфет с посудой', cat: 'kitchen', w: 2, d: 1, price: 380, lvl: 2, icon: '🍶' },
  stool:     { name: 'Табурет', cat: 'kitchen', w: 1, d: 1, price: 25, lvl: 1, icon: '🪑', sit: 1 },
  roundtable:{ name: 'Круглый стол', cat: 'kitchen', w: 2, d: 2, price: 260, lvl: 2, icon: '🍰' },
  barrel:    { name: 'Бочка с соленьями', cat: 'kitchen', w: 1, d: 1, price: 90, lvl: 1, icon: '🛢️' },
  bed1:      { name: 'Кровать односпальная', cat: 'bedroom', w: 1, d: 2, price: 250, lvl: 1, icon: '🛏️', lie: 1 },
  cradle:    { name: 'Колыбель', cat: 'bedroom', w: 1, d: 1, price: 180, lvl: 2, icon: '👶' },
  mirror:    { name: 'Напольное зеркало', cat: 'bedroom', w: 1, d: 1, price: 160, lvl: 2, icon: '🪞' },
  hanger:    { name: 'Вешалка', cat: 'bedroom', w: 1, d: 1, price: 60, lvl: 1, icon: '🧥' },
  desk:      { name: 'Письменный стол', cat: 'bedroom', w: 2, d: 1, price: 300, lvl: 3, icon: '✏️' },
  palm:      { name: 'Пальма', cat: 'fdecor', w: 1, d: 1, price: 150, lvl: 3, icon: '🌴' },
  vase:      { name: 'Ваза с цветами', cat: 'fdecor', w: 1, d: 1, price: 70, lvl: 1, icon: '💐' },
  globe:     { name: 'Глобус', cat: 'fdecor', w: 1, d: 1, price: 200, lvl: 4, icon: '🌍' },
  catbed:    { name: 'Лежанка с котом', cat: 'fdecor', w: 1, d: 1, price: 250, lvl: 2, icon: '🐈' },
  candles:   { name: 'Канделябр', cat: 'fdecor', w: 1, d: 1, price: 130, lvl: 3, icon: '🕯️' },
  workbench: { name: 'Плотницкий станок', cat: 'craft', w: 2, d: 1, price: 500, lvl: 2, icon: '🪚', craft: true },
  loom:      { name: 'Ткацкий станок', cat: 'craft', w: 2, d: 1, price: 900, lvl: 5, icon: '🪡', craft: true },
  easel:     { name: 'Мольберт', cat: 'craft', w: 1, d: 1, price: 600, lvl: 4, icon: '🎨', craft: true },
};
// с ярмарки: кубки и вещи из лавки. Ставятся бесплатно, но не больше, чем получено (S.won)
Object.assign(FURN, Object.fromEntries([['fishtrophy', 'Рыба-трофей', '🐟'], ['cupgold', 'Золотой кубок', '🏆'], ['cupsilver', 'Серебряный кубок', '🥈'], ['cupbronze', 'Бронзовый кубок', '🥉'], ['teddy', 'Плюшевый мишка', '🧸'], ['balloons', 'Воздушные шары', '🎈'], ['gingerhouse', 'Пряничный домик', '🏠'], ['minicarousel', 'Игрушечная карусель', '🎠'],
  // подарки музея за собранный зал
  ['blinset', 'Самовар с блинами', '🫖'], ['sunwheel', 'Солнце Масленицы', '🌞'], ['eggbasket', 'Корзина с крашенками', '🧺'], ['bigegg', 'Расписное яйцо', '🥚'], ['cakestand', 'Торт на подставке', '🎂'], ['sparkler', 'Фонтан искр', '🎇'], ['jack', 'Тыква-фонарь', '🎃'], ['shipmodel', 'Модель теплохода', '🚢'], ['suitcase', 'Дорожный чемодан', '🧳'], ['guestbook', 'Книга отзывов', '📖'], ['postcards', 'Открытки от дачников', '💌'], ['typewriter', 'Пишущая машинка', '⌨️'], ['gramophone', 'Граммофон', '📯'], ['dollhouse', 'Кукольный домик', '🏠'], ['trainmodel', 'Модель паровоза', '🚂'], ['helm', 'Штурвал', '☸️'], ['anchor', 'Якорь', '⚓'], ['lighthouse', 'Маяк', '🗼'], ['seachest', 'Сундук с сокровищами', '💰'], ['snowglobe', 'Снежный шар', '🔮'], ['aquarium', 'Аквариум', '🐠'], ['geode', 'Аметистовая жеода', '💎'], ['shroomlamp', 'Грибной светильник', '🍄'], ['skyglobe', 'Звёздный глобус', '🌌'], ['owlclock', 'Часы с совой', '🦉'], ['rosettes', 'Стенд с розетками', '🎀']]
  .map(([k, name, icon]) => [k, { name, cat: 'won', w: 1, d: 1, price: 0, lvl: 1, icon, won: true }])));
// станки в доме: что делают, из чего (берётся со склада дома, потом из рюкзака), сколько секунд; готовое — на склад дома
export const CRAFT = {
  workbench: [{ k: 'planks', need: [['logs', 2]], time: 60, xp: 3 }, { k: 'casket', need: [['planks', 3]], time: 240, xp: 12 }],
  loom: [{ k: 'cloth', need: [['sheepfold', 3]], time: 180, xp: 10 }, { k: 'plaid', need: [['cloth', 3]], time: 420, xp: 28 }],
  easel: [{ k: 'still', need: [['planks', 1], ['apple', 2]], time: 300, xp: 15 }, { k: 'landscape', need: [['planks', 1], ['cloth', 1]], time: 480, xp: 26 }],
};
const BOWL_ICON = '<svg class="gi" viewBox="0 0 32 32"><ellipse cx="16" cy="15" rx="13" ry="5" fill="#e9ddc8"/><ellipse cx="16" cy="14.500" rx="11" ry="4" fill="#f29a2e"/><path d="M9 14q3-4 7-3t7 2q-3 4-7 4t-7-3z" fill="#ffc05a"/><path d="M3 15q1 12 9 13h8q8-1 9-13-3 5-13 5T3 15z" fill="#3d7ac4"/><path d="M6 22q10 4 20 0" fill="none" stroke="#fff" stroke-width="1.500"/><path d="M21 12l7-9 2 1.500-6.500 9z" fill="#b0703c"/></svg>';
// кухня: блюда; fire — пекут в печи, она должна топиться. Съеденное блюдо даёт прибавку buff на min минут
export const BUFFS = {
  walk: { name: 'Быстрый шаг', icon: '👟', text: '+30%' }, work: { name: 'Сила', icon: '💪', text: '−25% ⏱' },
  crop: { name: 'Щедрый урожай', icon: '🌱', text: '+15%' }, xp: { name: 'Смекалка', icon: '⭐', text: '+25%' },
};
export const BUFF_MAX = 60, COOK_MAX = 5;
const BOWL = (c, d) => `<svg class="gi" viewBox="0 0 32 32"><path d="M3 15q1 13 13 13t13-13z" fill="#d8674a"/><ellipse cx="16" cy="15" rx="13" ry="5" fill="#f3e6cf"/><ellipse cx="16" cy="15" rx="11" ry="3.800" fill="${c}"/><g fill="${d}"><ellipse cx="11" cy="14.500" rx="2.600" ry="1.400"/><ellipse cx="18" cy="16" rx="2.800" ry="1.400"/><ellipse cx="21" cy="13.500" rx="2.200" ry="1.200"/></g></svg>`;
const JAR = c => `<svg class="gi" viewBox="0 0 32 32"><path d="M8 8h16q3 3 3 7v11q0 4-4 4H9q-4 0-4-4V15q0-4 3-7z" fill="${c}"/><rect x="8" y="3" width="16" height="6" rx="2" fill="#e8c34a"/><rect x="9" y="16" width="14" height="8" rx="1.500" fill="#fbf4e2"/><circle cx="16" cy="20" r="2.500" fill="${c}"/><path d="M8 12q-1 2-1 6" stroke="#fff" stroke-opacity=".6" stroke-width="1.600" fill="none" stroke-linecap="round"/></svg>`;
export const DISHES = {
  shchi:    { name: 'Щи', icon: '🍲', buff: 'walk', min: 10, need: [['cabbage', 2], ['carrot', 2]], time: 60, xp: 5 },
  ukha:     { name: 'Уха', icon: '🥣', buff: 'work', min: 10, need: [['crucian', 2], ['perch', 1], ['carrot', 1]], time: 90, xp: 6 },
  omelet:   { name: 'Омлет', icon: '🍳', buff: 'xp', min: 10, need: [['coop', 3], ['cabbage', 1]], time: 60, xp: 7 },
  salad:    { name: 'Овощной салат', icon: '🥗', buff: 'crop', min: 10, need: [['cucumber', 1], ['tomato', 1]], time: 45, xp: 12 },
  compote:  { name: 'Компот', icon: '🍹', buff: 'walk', min: 20, need: [['apple', 2], ['berrybush', 2]], time: 90, xp: 8 },
  porridge: { name: 'Тыквенная каша', icon: BOWL_ICON, buff: 'crop', min: 20, need: [['pumpkin', 1], ['rice', 1]], time: 150, xp: 20 },
  baked:    { name: 'Печёные груши', icon: '🍮', buff: 'crop', min: 30, fire: true, need: [['pear', 2], ['hive', 1]], time: 120, xp: 16 },
  pie:      { name: 'Яблочный пирог', icon: '🥧', buff: 'xp', min: 20, fire: true, need: [['apple', 2], ['coop', 2], ['hive', 1]], time: 180, xp: 14 },
  bakedpike:{ name: 'Щука в печи', icon: '🥘', buff: 'work', min: 25, fire: true, need: [['pike', 1], ['tomato', 1]], time: 150, xp: 14 },
  honeycake:{ name: 'Медовик', icon: '🍰', buff: 'xp', min: 40, fire: true, need: [['hive', 2], ['coop', 3], ['strawberry', 2]], time: 300, xp: 26 },
  mushsoup: { name: 'Грибной суп', icon: BOWL('#b98a52', '#7a4a26'), buff: 'work', min: 15, need: [['chanterelle', 2], ['bolete', 2], ['carrot', 1]], time: 90, xp: 9 },
  jam:      { name: 'Лесное варенье', icon: JAR('#b02a5c'), buff: 'xp', min: 25, need: [['wildberry', 3], ['blueberry', 3], ['hive', 1]], time: 120, xp: 12 },
  mors:     { name: 'Клюквенный морс', icon: '🧃', buff: 'walk', min: 25, need: [['cranberry', 4], ['hive', 1]], time: 60, xp: 9 },
  conejam:  { name: 'Варенье из шишек', icon: JAR('#a8632a'), buff: 'crop', min: 25, need: [['cone', 5], ['hive', 1]], time: 150, xp: 11 },
  oysters:  { name: 'Жареные вешенки', icon: BOWL('#8f97a6', '#e0c48a'), buff: 'work', min: 30, need: [['oyster', 1], ['carrot', 2]], time: 90, xp: 12 },
  whitepie: { name: 'Пирог с белыми грибами', icon: '🥮', buff: 'xp', min: 45, fire: true, need: [['porcini', 2], ['coop', 2], ['cabbage', 1]], time: 240, xp: 30 },
  syrniki:  { name: 'Сырники', icon: '🥞', buff: 'crop', min: 45, need: [['cottage', 1], ['coop', 2]], time: 120, xp: 24 },
  icecream: { name: 'Мороженое', icon: '🍨', buff: 'walk', min: 45, need: [['cowshed', 2], ['strawberry', 2], ['hive', 1]], time: 180, xp: 26 },
  corncheese: { name: 'Кукуруза с сыром', icon: '🌽', buff: 'work', min: 60, fire: true, need: [['corn', 2], ['cheese', 1], ['butter', 1]], time: 300, xp: 60 },
  // праздничные
  blini:      { name: 'Блины', icon: '🥞', buff: 'xp', min: 30, need: [['coop', 2], ['cowshed', 1]], time: 120, xp: 18 },
  kulich:     { name: 'Кулич', icon: '🧁', buff: 'crop', min: 45, fire: true, need: [['coop', 3], ['cowshed', 1], ['hive', 1]], time: 240, xp: 28 },
  berrycake:  { name: 'Клубничный торт', icon: '🎂', buff: 'walk', min: 50, fire: true, need: [['strawberry', 4], ['coop', 3], ['cowshed', 1]], time: 300, xp: 34 },
  pumpkinpie: { name: 'Тыквенный пирог', icon: '🥧', buff: 'work', min: 50, fire: true, need: [['pumpkin', 2], ['coop', 2]], time: 300, xp: 36 },
  // на мангале (grill): готовятся сразу, у огня
  grillveg:  { name: 'Овощи на углях', icon: '🍢', buff: 'crop', min: 25, grill: true, need: [['pepper', 2], ['tomato', 1], ['logs', 1]], time: 0, xp: 14 },
  grillfish: { name: 'Рыба на углях', icon: BOWL('#c98a4a', '#7a4a26'), buff: 'work', min: 25, grill: true, need: [['perch', 2], ['cucumber', 1], ['logs', 1]], time: 0, xp: 12 },
  grillcorn: { name: 'Печёная кукуруза', icon: '🌽', buff: 'walk', min: 40, grill: true, need: [['corn', 2], ['butter', 1], ['logs', 1]], time: 0, xp: 22 },
};
CRAFT.kitchen = Object.entries(DISHES).map(([k, d]) => ({ k, need: d.need, time: d.time, xp: d.xp, fire: d.fire, grill: d.grill }));
// ночные гости двора: как часто заглядывают
export const GUESTS = { fox: { name: 'Лиса', icon: '🦊', p: .8 }, hedgehog: { name: 'Ёжик', icon: '🦔', p: .8 }, owl: { name: 'Сова', icon: '🦉', p: .65 } };
// отдых: какую прибавку даёт и на сколько минут; снова — через REST
export const RELAX = { bathhouse: { buff: 'work', min: 20 }, japan: { buff: 'crop', min: 20 } }, REST = 2 * 3600e3, SPY = 5 * 60e3;
// созвездия обсерватории: звёзды (x, y от −1 до 1) и линии; каждую ночь видно одно
export const CONSTS = {
  bear: { name: 'Большая Медведица', p: [[-1, -.35], [-.6, -.5], [-.28, -.3], [.08, -.1], [.18, .38], [.78, .42], [.88, -.14]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  cassiopeia: { name: 'Кассиопея', p: [[-.95, -.3], [-.5, .4], [0, -.12], [.45, .45], [.95, -.35]], e: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  orion: { name: 'Орион', p: [[-.5, -.8], [.45, -.7], [-.2, .02], [0, -.05], [.2, -.12], [-.4, .85], [.55, .75]], e: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]] },
  swan: { name: 'Лебедь', p: [[0, -.95], [0, -.35], [-.75, -.2], [.75, -.55], [.05, .35], [.12, .95]], e: [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5]] },
  lyra: { name: 'Лира', p: [[.1, -.9], [-.2, -.5], [.3, -.42], [-.3, .5], [.22, .62]], e: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]] },
  lion: { name: 'Лев', p: [[-.95, .3], [-.5, -.12], [-.45, .35], [.4, -.2], [.5, .45], [.45, -.6], [.75, -.85], [1, -.6]], e: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [5, 6], [6, 7]] },
  smallbear: { name: 'Малая Медведица', p: [[.85, -.8], [.6, -.4], [.25, -.1], [-.12, .12], [-.5, 0], [-.75, .45], [-.32, .6]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  dolphin: { name: 'Дельфин', p: [[-.5, -.5], [0, -.62], [.25, -.12], [-.25, 0], [.62, .75]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4]] },
};
// цена блюда — на треть дороже продуктов
// фото с другом: подарок жителя за три сердечка
for (const n of NEIGHBORS) FURN['ph_' + n.id] = { name: 'Фото: ' + n.name, cat: 'won', w: 1, d: 1, price: 0, lvl: 1, icon: '🖼️', won: true };
export const rawPrice = k => RES[k]?.price || CROPS[k]?.sell || ITEMS[k].prod.coins / (ANIMALS[k]?.base || 1);
for (const [k, d] of Object.entries(DISHES)) RES[k] = { name: d.name, icon: d.icon, price: Math.round(d.need.reduce((s, [g, n]) => s + rawPrice(g) * n, 0) * 1.35 / 5) * 5 };
// общие стройки улицы: материалы несут все игроки (coins — серебро), готовое здание помогает каждому.
// w, d, h — размеры здания; порядок — с запада на восток вдоль северной улицы (layout.js, SITES)
export const PROJECTS = {
  sawmill: { name: 'Лесопилка', icon: '🪚', w: 7.2, d: 4.6, h: 4.3, bonus: '🪵 +1 за каждый подход', need: [['logs', 250], ['stone', 120], ['ironbar', 25], ['coins', 2000]] },
  water:   { name: 'Водонапорная башня', icon: '💧', w: 4.6, d: 4.6, h: 8.8, bonus: '🌱 Грядки и деревья растут на 10% быстрее', need: [['stone', 150], ['logs', 60], ['copperbar', 20], ['ironbar', 20], ['coins', 2500]] },
  mill:    { name: 'Мельница', icon: '🌾', w: 5.4, d: 5.4, h: 7.6, bonus: '🧺 Урожай дороже на 10%', need: [['logs', 150], ['planks', 20], ['stone', 200], ['cloth', 4], ['coins', 3000]] },
  clock:   { name: 'Часовая башня', icon: '🕰️', w: 7.4, d: 4.6, h: 10.7, bonus: '⭐ Опыт +10%', need: [['stone', 250], ['planks', 15], ['copperbar', 20], ['goldbar', 8], ['bell', 3], ['coins', 5000]] },
  rows:    { name: 'Торговые ряды', icon: '🏬', w: 9.4, d: 5.2, h: 6.6, bonus: '📋 За заказы платят на 15% больше', need: [['logs', 200], ['planks', 25], ['cloth', 6], ['forgelamp', 4], ['coins', 4000]] },
  school:  { name: 'Школа', icon: '🏫', w: 9.6, d: 5.2, h: 7.6, bonus: '📚 Умения растут на 25% быстрее', need: [['logs', 160], ['stone', 180], ['planks', 30], ['book', 6], ['coins', 4000], ['work', 60]] },
  club:    { name: 'Дом культуры', icon: '🎭', w: 9.4, d: 5.4, h: 6.6, bonus: '🎬 Каждую ночь новый фильм', need: [['stone', 200], ['planks', 40], ['cloth', 10], ['forgelamp', 4], ['coins', 5000], ['work', 80]] },
  bank:    { name: 'Сберкасса', icon: '🏦', w: 7.8, d: 5, h: 6.8, bonus: '🪙 Вклад растёт на 5% в день', need: [['stone', 260], ['ironbar', 30], ['copperbar', 20], ['goldbar', 6], ['coins', 6000], ['work', 60]] },
  fire:    { name: 'Пожарная часть', icon: '🚒', w: 9.2, d: 5, h: 8.6, bonus: '🚒 Выезды на пожар: монеты и награда', need: [['stone', 220], ['planks', 30], ['ironbar', 40], ['bell', 2], ['coins', 5000], ['work', 60]] },
  hospital: { name: 'Больница', icon: '🏥', w: 9.4, d: 5.2, h: 6.8, bonus: '💪 Бодрость от еды держится на 25% дольше', need: [['stone', 220], ['planks', 35], ['cloth', 12], ['forgelamp', 4], ['coins', 5000], ['work', 60]] },
  beacon:  { name: 'Маяк', icon: '🗼', w: 6.4, d: 4.8, h: 11.4, bonus: '🐟 Ночью в реке клюёт сом', need: [['stone', 300], ['copperbar', 25], ['goldbar', 6], ['forgelamp', 6], ['coins', 6000], ['work', 80]] },
};
// работа руками на стройке: сколько раз в день, во сколько серебра ценится; урок в школе; вклад; фильмы дома культуры
export const WORK_DAY = 20, WORK_VAL = 12, LESSON = 40, DEP_MAX = 20000, DEP_RATE = .05, DEP_DAYS = 7;
export const FILMS = [['Тайна старой шахты', '⛏️', 'work'], ['Урожайный переполох', '🥕', 'crop'], ['Последний вагон', '🚂', 'walk'], ['Сто вопросов на ночь', '🦉', 'xp'], ['Кот на крыше', '🐈', 'walk'], ['Весна в Заречье', '🌸', 'crop'], ['Кузнец и метель', '❄️', 'work'], ['Мальчик и звездочёт', '🔭', 'xp']];
export const SITE_THANKS = 300; // серебра каждому участнику, когда здание готово
export const FIRE_TIME = 10 * 60, FIRE_MAX = 30 * 60; // одно полено горит 10 минут, подкинуть можно до получаса
// размер комнаты (клеток) по уровню дома
export const HOME_SIZE = [[14, 10], [16, 11], [18, 12]];
// с чего начинается дом: [тип, x, z, поворот]
export const HOME_DEFAULT = [
  ['bookshelf', 1, 0], ['samovar', 4, 0], ['kitchen', 5, 0], ['stove', 8, 0], ['nightstand', 10, 0], ['bed', 11, 0], ['nightstand', 13, 0],
  ['fireplace', 0, 3, 1], ['rug', 2, 3], ['coffee', 3, 3], ['sofa', 5, 2, 3], ['armchair', 2, 6, 2], ['floorlamp', 5, 6],
  ['table', 8, 5], ['chair', 8, 4], ['chair', 9, 4], ['chair', 8, 6, 2], ['chair', 9, 6, 2],
  ['wardrobe', 13, 3, 3], ['dresser', 13, 6, 3], ['plant', 0, 9], ['plant', 13, 9], ['plant', 11, 3], ['ruground', 11, 6],
];
