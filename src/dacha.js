// Дачники: кто просится пожить, чего хочет, сколько платит. Общие правила браузера и сервера (без three).
// S.da = { s: [{ g — гость, pi — участок, t — заехал, h — часов, w: [желания], f — угостили, l — уровень хозяина }],
//   v: { гость: [сколько раз был, сколько раз остался в восторге] }, n — довольных гостей, u: { q, g: [кого приняли в эту смену] }, log: [отзывы] }
// желание: ['y', предмет двора, сколько] | ['h', мебель, сколько] | ['u', '', уют] | ['g', товар, сколько]
import { ITEMS, FURN, rawPrice } from './data.js';
import { rnd } from './treasure.js';

export const HOUR = 3600e3, SLOT = 2 * HOUR, SHOW = 3, ROOMS_MAX = 3;
export const STAY = [[1, 1], [3, 2.2], [8, 4]]; // часов и во сколько раз больше плата
export const HOST = [0, 3, 10, 25, 50], HOST_PRIZES = [[3, 'guestbook'], [10, 'postcards']];
export const hostLvl = n => HOST.filter(q => n >= q).length;
const Y = (k, n = 1) => ['y', k, n], F = (k, n = 1) => ['h', k, n], U = n => ['u', '', n], G = (k, n = 1) => ['g', k, n];
// love — что хочется видеть во дворе и в доме, food — чем угостить, gift — подарок в благодарность
export const CAST = {
  marta:  { name: 'Художница Марта', icon: '👩‍🎨', look: { shirt: '#d9668a', shirtK: 'dress', pants: '#6a4a6e', hair: '#a8452a', head: 'panama', headC: '#f4ecd8' }, love: [F('easel'), Y('pond'), Y('roses', 3), Y('flowers', 6), U(30)], food: [G('compote'), G('strawberry', 3), G('pie')], gift: ['still', 1], hi: 'Какой здесь свет! Я уже рисую.' },
  boris:  { name: 'Рыбак Борис', icon: '🧔', look: { shirt: '#4f6b4a', shirtK: 'check', pants: '#3f4438', hair: '#4a3626', head: 'cap', headC: '#5a6a44' }, love: [Y('pond'), Y('barbecue'), F('armchair'), Y('bench'), Y('kupel')], food: [G('ukha'), G('perch', 2), G('grillfish'), G('crucian', 3)], gift: ['pike', 2], hi: 'На зорьке клюёт — только держись!' },
  prof:   { name: 'Профессор Аркадий', icon: '👨‍🏫', look: { shirt: '#8a7a5a', shirtK: 'knit', pants: '#4a4238', hair: '#d8d8d4' }, love: [F('bookshelf'), F('desk'), F('globe'), F('grandclock'), Y('observatory'), F('armchair')], food: [G('shchi'), G('apple', 4), G('omelet'), G('hive', 2)], gift: ['amber', 1], hi: 'Тишина и книги. Что ещё нужно?' },
  ptitsy: { name: 'Мама с непоседой', icon: '👩‍👦', look: { shirt: '#f0b43a', pants: '#3b5b8a', hair: '#8a5a34' }, love: [Y('swing'), Y('pool'), F('cradle'), Y('rabbits'), Y('treehouse'), Y('coop')], food: [G('icecream'), G('cowshed', 3), G('syrniki'), G('strawberry', 4), G('carrot', 6)], gift: ['jam', 1], hi: 'Мы только на минуточку на качели!' },
  gleb:   { name: 'Поэт Глеб', icon: '🤵', look: { shirt: '#3a3f5a', shirtK: 'knit', pants: '#2b2b34', hair: '#2a2320' }, love: [Y('gazebo'), F('fireplace'), F('candles'), Y('birch', 2), Y('lantern', 2), F('desk')], food: [G('winebottle', 2), G('grape', 3), G('cherry', 4), G('apple', 4)], gift: ['rose_pink', 1], hi: 'Берёзы шепчут… Не спугните рифму!' },
  tamara: { name: 'Тамара Павловна', icon: '👵', look: { shirt: '#7a5aa8', shirtK: 'dress', pants: '#4b3a5e', hair: '#e8e4dc', head: 'kerchief', headC: '#c0453a' }, love: [F('samovar'), F('rocking'), Y('flowers', 5), F('catbed'), Y('bathhouse'), F('stove')], food: [G('pie'), G('jam'), G('cabbage', 5), G('berrybush', 5)], gift: ['cloth', 2], hi: 'Ох, хорошо-то как! И чайком пахнет.' },
  sonya:  { name: 'Скрипачка Соня', icon: '🧑‍🎤', look: { shirt: '#3e7ac4', shirtK: 'dress', pants: '#28384e', hair: '#1f1a18' }, love: [F('piano'), F('radio'), Y('gazebo'), Y('fountain'), F('mirror'), U(25)], food: [G('honeycake'), G('cherry', 4), G('strawberry', 3), G('hive', 2)], gift: ['honeycake', 1], hi: 'Слышите? Даже калитка поёт!' },
  vera:   { name: 'Садовод Вера', icon: '👩‍🌾', look: { shirt: '#5a9a4a', pants: '#3f5a7a', pantsK: 'overalls', hair: '#c4793a', head: 'straw', headC: '#e8cf8a' }, love: [Y('apple', 2), Y('greenhouse'), Y('hive'), Y('berrybush', 2), Y('nursery'), Y('bed', 4)], food: [G('salad'), G('cucumber', 4), G('tomato', 3), G('cabbage', 4)], gift: ['tulip_pink', 1], hi: 'Грядки-то какие ровные! Чем поливаете?' },
  jan:    { name: 'Повар Жан', icon: '👨‍🍳', look: { shirt: '#f7f3ea', shirtK: 'uniform', pants: '#3a3a44', hair: '#5a3a24' }, love: [F('kitchen'), F('stove'), F('fridge'), Y('barbecue'), F('table'), Y('coop')], food: [G('cheese'), G('coop', 6), G('tomato', 4), G('pumpkin', 2), G('carrot', 6)], gift: ['pie', 1], hi: 'О-ля-ля! Какой аромат с кухни!' },
  inna:   { name: 'Доктор Инна', icon: '👩‍⚕️', look: { shirt: '#eef4f6', pants: '#5a8a9a', hair: '#e2c070' }, love: [Y('kupel'), Y('bathhouse'), Y('japan'), Y('bench'), Y('spruce', 2), F('bed')], food: [G('cranberry', 5), G('apple', 5), G('porridge'), G('cabbage', 4)], gift: ['hive', 2], hi: 'Дышите глубже. Воздух — чудо!' },
  kostya: { name: 'Студент Костя', icon: '🧑‍🎓', look: { shirt: '#e8703a', shirtK: 'stripes', pants: '#3b4f7a', hair: '#6b4226', head: 'cap', headC: '#c0392b' }, love: [F('sofa'), F('radio'), Y('pool'), F('bookshelf'), Y('gnome'), Y('barbecue')], food: [G('grillveg'), G('omelet'), G('corn', 2), G('carrot', 5), G('blini')], gift: ['stone', 10], hi: 'А интернет у вас… Ладно, тут и так здорово!' },
  roza:   { name: 'Актриса Роза', icon: '💃', look: { shirt: '#c0304a', shirtK: 'dress', pants: '#5a1a2a', hair: '#2a1a16', head: 'panama', headC: '#2f2a34' }, love: [F('dresser'), F('mirror'), Y('roses', 4), Y('fountain'), F('vase'), U(35)], food: [G('goldbottle'), G('whitebottle', 2), G('strawberry', 4), G('berrycake'), G('cherry', 4)], gift: ['rose_pink', 2], hi: 'Публика в восторге! То есть я в восторге!' },
};
export const REVIEWS = {
  5: ['Лучший отдых в моей жизни!', 'Как дома, только лучше. Вернусь!', 'Уезжать совсем не хочется!'],
  4: ['Очень уютно, спасибо хозяевам!', 'Чудесное место, всем советую.'],
  3: ['Неплохо, но кое-чего не хватило.', 'Отдохнули, спасибо.'],
  2: ['Крыша над головой есть, и ладно.', 'Скучновато у вас.'],
};
export const isGuest = g => typeof g === 'string' && Object.hasOwn(CAST, g);
export const slotOf = t => Math.floor(t / SLOT);
const idx = g => Object.keys(CAST).indexOf(g);
const lvlOf = ([k, id]) => (k === 'y' ? ITEMS[id].lvl : k === 'h' ? FURN[id].lvl : 3);
const BASIC = [Y('bench'), Y('flowers', 4), F('armchair')];
// чего захочет гость g в смену q: два желания по уровню хозяина и угощение из того, что хозяин может добыть (can — набор товаров)
export function wishesOf(uid, g, q, lvl, can) {
  const C = CAST[g], R = i => rnd(uid, q * 13 + idx(g), 90 + i), L = C.love.filter(w => lvlOf(w) <= lvl), w = [];
  for (let i = 0; L.length && w.length < 2; i++) w.push(L.splice(Math.floor(R(i) * L.length), 1)[0]);
  for (const b of BASIC) if (w.length < 2 && !w.some(x => x[1] === b[1])) w.push(b);
  const E = C.food.filter(x => can.has(x[1])); w.push(E.length ? E[Math.floor(R(5) * E.length)] : G('carrot', 5));
  return w.map(x => [...x]);
}
// кто просится в смену q; busy — кто уже живёт с прошлых смен
export function askers(uid, q, busy = []) {
  const K = Object.keys(CAST).map(g => [rnd(uid, q * 13 + idx(g), 88), g]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return K.filter(g => !busy.includes(g)).slice(0, SHOW).map(g => ({ g, h: STAY[Math.floor(rnd(uid, q * 13 + idx(g), 89) * STAY.length)][0] }));
}
export const starsOf = ok => 2 + ok.filter(Boolean).length;
const MULT = [0, 0, .4, .6, .8, 1.1];
// плата: смена, звёзды, слава хозяина, любимые гости щедрее; угощение возвращается с прибавкой
export function payOf(st, stars, loved = 0, host = 1) {
  const m = STAY.find(x => x[0] === st.h)[1], food = st.w.find(x => x[0] === 'g');
  return Math.round(((70 + st.l * 22) * m * MULT[stars] * (1 + Math.min(3, loved) * .1 + (host - 1) * .08) + (st.f && food ? rawPrice(food[1]) * food[2] * 1.3 : 0)) / 5) * 5;
}
export const xpOf = (st, stars) => Math.round(6 * STAY.find(x => x[0] === st.h)[1] * stars / 2);
export const reviewOf = (g, stars, n) => { const L = REVIEWS[stars]; return L[(idx(g) + n) % L.length]; };
