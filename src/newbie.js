// Первые полчаса: сосед ведёт новичка по простым делам, кнопки открываются по ходу. Общие правила браузера и сервера (без three).
// S.nb — номер текущего шага; нет поля — новичок уже освоился (или игрок был раньше).
// st — счётчик дел, beds — сколько грядок, see — шаг засчитывается по приходу (act.nbSee), goal — какая цель закрывается вместе с шагом
export const STEPS = [
  { k: 'hi', icon: '👋', text: 'Поздоровайтесь с соседом у калитки', say: 'Здравствуйте! С новосельем!', coins: 20, see: 1 },
  { k: 'harvest', icon: '🥕', text: 'Соберите морковь с грядки', say: 'Морковка-то поспела!', st: 'harvest', coins: 40, goal: 0 },
  { k: 'plant', icon: '🌱', text: 'Посадите что-нибудь на пустую грядку', say: 'Пустая грядка скучает.', st: 'plant', coins: 40, goal: 1 },
  { k: 'sell', icon: '🏠', text: 'Нажмите на свой дом и продайте морковь', say: 'Урожай лежит у вас дома.', st: 'sold', coins: 40 },
  { k: 'bed', icon: '🔨', text: 'Поставьте ещё одну грядку', say: 'Двух грядок маловато!', beds: 3, coins: 60, goal: 2 },
  { k: 'decor', icon: '🌷', text: 'Посадите клумбу или куст для уюта', say: 'А теперь — красоту!', st: 'place_decor', coins: 40, goal: 3 },
  { k: 'chop', icon: '🪓', text: 'Срубите дерево', say: 'Пойдёмте за дровами!', st: 'chop', coins: 60 },
  { k: 'help', icon: '🧺', text: 'Помогите соседу собрать урожай', say: 'Загляните ко мне в огород!', st: 'help', coins: 80, goal: 4 },
  { k: 'shop', icon: '🏪', text: 'Дойдите до магазина', say: 'Покажу вам наш магазин!', coins: 40, see: 1 },
  { k: 'order', icon: '📋', text: 'Выполните заказ жителя', say: 'Дальше вы и без меня справитесь!', st: 'order', coins: 100, goal: 12 },
];
export const NB_GIFT = 200, NB_XP = 10;
// что с какого шага видно
export const OPENS = { build: 'bed', sad: 'decor', hero: 'chop', bag: 'chop', map: 'help', orders: 'order', rest: null };
export const stepNo = k => STEPS.findIndex(s => s.k === k);
export const isOpen = (nb, what) => nb == null || OPENS[what] != null && nb >= stepNo(OPENS[what]);
// сделан ли шаг: st(вид) — счётчик дел игрока, beds — грядок на его участках
export const stepDone = (s, st, beds) => !s.see && (s.beds ? beds >= s.beds : st(s.st) >= 1);
