// Дружба с жителями: вкусы, просьбы и награды. Общие правила браузера и сервера (без three).
// S.pal[id] = { p — очки, h — день разговора, g — день подарка, b — день гостинца, w — день помощи, k — узнанные вкусы { товар: 0…3 }, q — просьба { k, n, c, d } | null, qd — день, когда выполнена }
import { RES, CROPS, ITEMS, DISHES, PRODUCE, rawPrice } from './data.js';
import { isFlower, partsOf } from './flowers.js';
import { EXOTIC } from './ship.js';
import { SWEETS } from './rail.js';

export const HEARTS = [40, 100, 200, 340, 520]; // очки до каждого сердечка
export const PTS = { hi: 3, ask: 25, gift: [1, 6, 15, 30] }, COINS = [30, 50, 100, 200, 300], HELP_CUT = .25;
export const TASTE = ['😕', '🙂', '😊', '❤️'];
// love — обожает (товары или вид цветов), bad — не нравится, box — гостинец друга, hi — приветствие, tip — секрет
export const PALS = {
  valya: { icon: '👵', love: ['hive', 'jam', 'conejam', 'cloth'], bad: ['stone', 'pike'], box: ['carrot', 3], hi: 'Заходи, внучок, чайник горячий!', tip: 'Поставьте колодец между грядками: рядом с ним всё поспевает на 30% быстрее.' },
  petr: { icon: '👨‍🦳', love: ['planks', 'horseshoe', 'apple', 'pie'], bad: ['lotus', 'oyster'], box: ['logs', 5], hi: 'Здорово, сосед! Как хозяйство?', tip: 'За каждый пятый выполненный заказ дают подарок.' },
  sokol: { icon: '👨‍👩‍👧', love: ['strawberry', 'icecream', 'watermelon', 'wildberry'], bad: ['winebottle', 'whitebottle'], box: ['wildberry', 5], hi: 'Привет! А мы как раз гуляем!', tip: 'Лиса по ночам приходит только туда, где держат животных.' },
  liza: { icon: '👩‍🦰', love: ['lily', 'landscape', 'amber', 'ammonite'], bad: ['crucian', 'logs'], box: ['lily_pink', 1], hi: 'Ой, привет! Видели новую витрину?', tip: 'Скрестите два пурпурных цветка: иногда выходит синий.' },
  misha: { icon: '🧓', love: ['pike', 'ukha', 'grillfish', 'samovar'], bad: ['cucumber', 'cone'], box: ['perch', 3], hi: 'Тише, рыбу спугнёшь… Здравствуй!', tip: 'Щука держится посередине реки, а ночью и в туман клюёт чаще.' },
  zina: { icon: '👩‍🍳', love: ['cheese', 'porridge', 'casket', 'blueberry'], bad: ['stone', 'ironore'], box: ['blueberry', 5], hi: 'Проходите, свежее только привезли!', tip: 'Летом после дождя в лесу больше грибов, а в ясные дни — ягод.' },
  kolya: { icon: '👨‍🔧', love: ['emerald', 'forgelamp', 'goldore', 'omelet'], bad: ['cabbage', 'cone'], box: ['ironore', 4], hi: 'Привет! Каску не забыл?', tip: 'В шахте копайте и простую землю: в ней прячутся янтарь и аммониты.' },
  lena: { icon: '👫', love: ['tulip', 'grape', 'compote', 'plaid'], bad: ['stone', 'perch'], box: ['tulip_pink', 1], hi: 'Приветик! Отлично выглядите!', tip: 'Среди обычного винограда иногда вызревает золотой — из него делают самое дорогое вино.' },
  fedor: { icon: '👴', love: ['porcini', 'shchi', 'mushsoup', 'cranberry'], bad: ['pineapple', 'kiwi'], box: ['stone', 12], hi: 'Доброго здоровья! Чисто нынче у нас.', tip: 'В дождь и снег грядки растут на четверть быстрее.' },
  olya: { icon: '👩', love: ['rose', 'cherry', 'peach', 'ring'], bad: ['logs', 'crucian'], box: ['rose_pink', 1], hi: 'Привет-привет! Как дела?', tip: 'Питомцы носят разное: кошка — рыбу, собака — брёвна, енот — камни и руду.' },
};
const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export const isPal = id => has(PALS, id);
export const isGoods = k => has(RES, k) || has(CROPS, k) || has(PRODUCE, k) && !!ITEMS[k]?.prod;
const inList = (L, k) => L.includes(k) || isFlower(k) && L.includes(partsOf(k).s);
// как понравится подарок: 0 — не то, 1 — спасибо, 2 — приятно, 3 — обожает
export function tasteOf(id, k) {
  const P = PALS[id]; if (inList(P.love, k) || has(EXOTIC, k) || has(SWEETS, k)) return 3; if (P.bad.includes(k)) return 0;
  return has(DISHES, k) || isFlower(k) || rawPrice(k) >= 100 ? 2 : 1;
}
export const heartsOf = p => { let l = 0; while (l < HEARTS.length && p >= HEARTS[l]) l++; return l; };
// доля следующего сердечка, 0…1
export const heartFill = p => { const l = heartsOf(p), a = l ? HEARTS[l - 1] : 0; return l >= HEARTS.length ? 0 : (p - a) / (HEARTS[l] - a); };
// просьба дня: из того, что игрок может добыть; одинакова в браузере и на сервере
export function wishFor(id, day, lvl, pool) {
  const rnd = q => { let h = 2166136261 ^ q * 7919; for (const c of id + day) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sum = (50 + lvl * 22) * (.7 + rnd(1) * .6), L = pool.filter(([k, c]) => c <= sum * 1.4 && isGoods(k) && !PALS[id].bad.includes(k)), [k, c, cap] = L.length ? L[Math.floor(rnd(2) * L.length)] : ['logs', RES.logs.price, 15];
  const n = Math.max(1, Math.min(cap, Math.round(sum / c))); return { k, n, c: Math.max(5, Math.round(n * c * 1.3 / 5) * 5) };
}
