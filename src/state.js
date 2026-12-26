// Состояние и экономика: участки, рост, сбор, покупки, соседи, цели. Сохранение в localStorage.
import { WILD, wildNow, wildKinds } from './wild.js';
import { GUESTS, RELAX, REST, CONSTS, skillUp, TOOL_SKILL, DAILY, dailyPay, dailyGift } from './data.js';
import { BUFFS } from './data.js';
import { WORK_DAY, WORK_VAL, LESSON, DEP_MAX, DEP_RATE, DEP_DAYS, FILMS, SKILLS } from './data.js';
import { MAKE, MY_CAP, parseMy, myPrice, myWish, wishMul } from './atelier.js';
import { wetBonus, fishTime, isNight, DAY } from './weather.js';
import { WATER_PER_DAY, WATER_CUT, PROJECTS, SITE_THANKS, rawPrice, DISHES, BUFF_MAX, COOK_MAX, TOOLS, TOOL_SPEED, TOOL_MORE, TOOL_XP, WINE, WINE_QUEUE, FURN, CRAFT, FIRE_TIME, FIRE_MAX, HOME_SIZE, HOME_DEFAULT, SHOP, ITEMS, CROPS, cropBed, FENCES, NEIGHBORS, MY_PLOT, START_HOUSE, START_ITEMS, HOUSE_LEVELS, PAINT_COST, UYUT_CAP, levelOf, plotPrice, HELPS_PER_DAY, HELP_SHARE, WEAR, START_WEAR, MUST_WEAR, SLOTS, ROOF_TYPES, ROOF_COLORS, WALL_COLORS, DOOR_COLORS, SHUTTER_COLORS, PUBLIC, BAG_CAP, BAG_UP, CRAFT_SKILL, skillOf, BAG_SLOTS, STORE_SLOTS, RES, PRODUCE, FISH, HOUSE_EXT, CELLAR_SLOTS, ANIMALS, UPS, holiday, XGIFTS, ORDER_WAIT, ORDER_SKIP, ORDER_GIFT, FOLK, PETS, PET_TIME, GOLD_FROM, GOLD_CHANCE } from './data.js';
import { PLOTS, PW, PD, canPlace, itemPos, waterAt, RIVER } from './layout.js';
import { t } from './i18n.js';
import { diggable, exposed, dropOf } from './pit.js';
import { HALLS, RARE, hasEx, hallFull } from './museum.js';
import { PALS, HEARTS, PTS, COINS, HELP_CUT, isPal, isGoods, tasteOf, heartsOf, wishFor } from './friends.js';
import { fireAt, patientOf, FIRE_NEED, FIRE_PAY, FIRE_THANKS } from './rescue.js';
import { newCafe, cafeRun, cafeLvl, cafeSlots, CAFE_STACK } from './cafe.js';
import { kgOf, weigh } from './cups.js';
import { PARTS, LUCK, SPOTS, TREASURE_PRIZES, rnd as trRnd, newMap, lootOf, mapLeft } from './treasure.js';
import { BIKE, BIKE_COLORS, CARTS, cartAdd } from './bike.js';
import { voyage, docked, shipGoods, cargoFor, cargoBonus, SHIP_PRIZES } from './ship.js';
import { WAGONS, CAPS, CAP_COST, MULT, HOT, TICKET, RAIL_PRIZES, SHOPS, hotGoods, shopGoods, nextRun, backAt, atStation } from './rail.js';
import { FESTS, FINDS, FUNS, ALL, TREAT, festAt, funPts } from './fest.js';
import { FLAKES, RIDES, BALLS, PRIZES, SM_HATS, SM_SCARF, SM_FACES } from './snow.js';
import { FLOWERS, COLORS, BASE, SEEDLING, CROSS_TIME, SET_COINS, isFlower, partsOf, mix } from './flowers.js';

// ?sandbox — отдельное сохранение для проверок, не трогает основное
import { STEPS, NB_GIFT, NB_XP, isOpen, stepDone } from './newbie.js';
import { CAST, HOST_PRIZES, ROOMS_MAX, isGuest, slotOf as daSlot, wishesOf, askers, starsOf, payOf, xpOf, hostLvl } from './dacha.js';
export const KEY = new URLSearchParams(location.search).has('sandbox') ? 'zadvorki-sandbox' : 'zadvorki-v3';
export const bus = new EventTarget();
export const emit = (name, detail) => bus.dispatchEvent(new CustomEvent(name, { detail }));
// net.on — сетевая игра: состояние приходит с сервера, сохранять в браузер не нужно; skew — поправка часов к серверным
export const net = { on: false, skew: 0 };
export const now = () => Date.now() + net.skew;
export const TREES = 520; // деревьев в лесу вокруг посёлка (world.js)
// дубы за поперечными улицами — номера в общем списке зелени world.js; их тоже можно рубить (кусты — нет)
export const TOWN_OAKS = [588, 621], SIDE_TREES = [717, 957]; // SIDE_TREES — лес за окраинами
export const chopsFor = i => 1 + ((Math.imul(i + 1, 2654435761) >>> 0) % 3); // подходов до падения дерева
// сколько брёвен даёт подход: 1–3 по номеру дерева и подхода — браузер и сервер считают одинаково
export const logsFor = (i, hit) => 1 + (((Math.imul(i + 1, 2246822519) ^ Math.imul(hit + 7, 3266489917)) >>> 5) % 3);
export const choppable = i => Number.isInteger(i) && ((i >= 0 && i < TREES) || (i >= TOWN_OAKS[0] && i < TOWN_OAKS[1]) || (i >= SIDE_TREES[0] && i < SIDE_TREES[1]));
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const int = (...a) => a.every(Number.isInteger);
export const today = () => new Date(now() + 3 * 3600e3).toISOString().slice(0, 10);

export const emptyPlot = () => ({ owner: null, fence: 'picket', house: null, items: [] });
// расставить предметы списка на участок (стартовые раскладки)
export function fillPlot(s, p, list, npc) {
  list.forEach(([type, x, z, r = 0, crop]) => {
    const it = { id: s.nid++, type, x, z, r };
    if (!canPlace(p.items, it)) return;
    const def = ITEMS[type];
    if (def.prod) it.t = now() - (npc ? Math.random() * def.prod.time * 1000 * 1.3 : def.prod.time * 600);
    if (def.bed && crop) it.crop = { k: crop, t: now() - Math.random() * CROPS[crop].time * 1000 * 1.2 };
    p.items.push(it);
  });
}
// общественный участок: если пустой — расставить всё по его виду
export function furnish(s, i) {
  const p = s.plots[i], L = PUBLIC[p?.pub?.kind]?.layout; if (!L || p.items.length) return false;
  fillPlot(s, p, L, true); return true;
}
// заселить соседа на его участок, если тот свободен
function settle(s, n) {
  const p = s.plots[n.plot]; if (!p || p.owner || p.off) return;
  Object.assign(p, { owner: n.id, fence: n.fence, house: { ...n.house } });
  fillPlot(s, p, n.items, true);
}
// посёлок растёт: новые участки дописываются в конец, на них въезжают новые соседи
export function grow(s) {
  while (s.plots.length < PLOTS.length) s.plots.push(emptyPlot());
  for (const n of NEIGHBORS) settle(s, n);
  return s;
}
// новый игрок: деньги, одежда и стартовый двор на участке pi
export const newPlayer = () => ({ v: 3, coins: 600, xp: 0, goal: 0, st: {}, helps: {}, hits: {}, bag: Array(BAG_SLOTS).fill(null), store: Array(STORE_SLOTS).fill(null), wear: { ...START_WEAR }, owned: Object.values(START_WEAR) });
export function starterPlot(s, pi, owner) {
  const p = s.plots[pi];
  Object.assign(p, { owner, fence: 'picket', closed: false, house: { ...START_HOUSE }, items: [] });
  fillPlot(s, p, START_ITEMS, false);
  p.items.find(it => it.type === 'bed').crop = { k: 'carrot', t: now() - 50000 };
}
function fresh() {
  const s = { ...newPlayer(), nb: 0, nid: 1, chop: {}, plots: PLOTS.map(emptyPlot) };
  starterPlot(s, MY_PLOT, 'me');
  return grow(s);
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 3 && Array.isArray(s.plots) && s.plots.length <= PLOTS.length && Number.isFinite(s.coins)) return grow(s);
  } catch { }
  return null;
}
export let S = load() || fresh();
// сервер подставляет состояние игрока перед проверкой действия
export function useState(s) { S = s; }
// пришло с сервера: заменить содержимое, не меняя сам объект
export function applyServer(st) { for (const k of Object.keys(S)) if (!(k in st)) delete S[k]; Object.assign(S, st); }
if (!S.wear) { S.wear = { ...START_WEAR }; S.owned = Object.values(START_WEAR); }
// рюкзак и склад дома; старые брёвна (S.logs) переезжают в рюкзак
// рюкзак и склад — ячейки: null или { k, n, c } (что, сколько штук, цена всей стопки в монетах)
export function fixPlayer(s) {
  const slots = (v, len, val) => {
    if (Array.isArray(v)) { const a = v.slice(0, len).map(x => x && x.n > 0 ? x : null); while (a.length < len) a.push(null); return a; }
    const a = Array(len).fill(null); let i = 0;
    for (const [k, x] of Object.entries(v || {})) { const n = typeof x === 'number' ? x : x?.n; if (n > 0 && i < len) a[i++] = { k, n, c: typeof x === 'number' ? n * val(k) : x.c }; }
    return a;
  };
  const price = k => RES[k]?.price || 0;
  if (s.logs) { if (Array.isArray(s.bag)) s.bag = Object.fromEntries(s.bag.filter(Boolean).map(x => [x.k, x.n])); s.bag = { ...(s.bag || {}) }; s.bag.logs = (s.bag.logs || 0) + s.logs; }
  delete s.logs; s.hits ??= {};
  s.bag = slots(s.bag, BAG_SLOTS, price); s.store = slots(s.store, Math.max(STORE_SLOTS, Math.min(STORE_SLOTS + CELLAR_SLOTS, Array.isArray(s.store) ? s.store.length : 0)), price);
  return s;
}
fixPlayer(S); S.chop ??= {}; S.dug ??= {}; S.gone ??= {}; S.decor ??= {}; // брёвна и срубленные деревья (номер → когда)
export const REGROW = 10 * 60 * 1000, LOG_PRICE = 12;
let saveT = 0;
export function save() { if (net.on) return; clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } }, 300); }
export function reset() { localStorage.removeItem(KEY); S = fresh(); location.reload(); }

// ---------- справки ----------
export const def = it => ITEMS[it.type];
export const plot = i => S.plots[i];
export const item = (i, id) => S.plots[i]?.items.find(it => it.id === id);
export const isMine = i => S.plots[i]?.owner === 'me';
// общественный участок (парк, сквер, общий сад): обустраивает админ, бесплатно
export const isTown = i => S.plots[i]?.owner === 'town';
export const editable = i => isMine(i) || (!!S.admin && isTown(i));
export const neighbor = i => { const o = S.plots[i]?.owner; if (o === 'town') { const P = S.plots[i].pub || {}; return { id: 'town', name: P.name || PUBLIC[P.kind]?.name || 'Парк', player: true, town: true, icon: PUBLIC[P.kind]?.icon || '🌳' }; } return NEIGHBORS.find(n => n.id === o) || (o && o !== 'me' ? { id: o, name: S.names?.[o] || 'Сосед', player: true } : undefined); };
export const level = () => levelOf(S.xp);
export const myPlots = () => S.plots.map((p, i) => i).filter(isMine);
export const nextPlotPrice = () => plotPrice(myPlots().length);
const dist = (a, b) => { const p = itemPos(a), q = itemPos(b); return Math.hypot(p.x - q.x, p.z - q.z); };
const near = (i, it, key) => S.plots[i].items.filter(o => o !== it && def(o).boost?.[key] && dist(o, it) <= def(o).boost.r + .01);

// пристройка дома участка работает (терраса — только пока крыша прямая); homeExt — есть хоть в одном своём доме
export const extOn = (h, k) => !!h?.ext?.[k] && (!HOUSE_EXT[k].flat || h.roof === 'flat');
export const homeExt = k => S.plots.some(p => p && p.owner === 'me' && extOn(p.house, k));
export function uyut(i) { const h = S.plots[i].house; return S.plots[i].items.reduce((a, it) => a + (def(it).uyut || 0) + (it.v ? COLORS[partsOf(it.v).c][5] : 0), 0) + Object.keys(HOUSE_EXT).reduce((a, k) => a + (HOUSE_EXT[k].uyut && extOn(h, k) ? HOUSE_EXT[k].uyut : 0), 0); }
export function plotBonus(i) {
  const p = S.plots[i];
  return Math.min(UYUT_CAP, uyut(i)) / 100 + (HOUSE_LEVELS[(p.house?.level || 1) - 1]?.bonus || 0) + (p.items.some(it => def(it).bonus) ? .1 : 0);
}
// инструменты героя: ступень 0…3, скорость работы, прибавка к добыче
export const toolLv = k => Math.min(3, Math.max(0, S.tools?.[k] | 0));
// сколько кубков и ярмарочных вещей ещё не расставлено в доме
export const wonLeft = k => (S.won?.[k] || 0) - (S.home?.items.filter(o => o.type === k).length || 0) - (ITEMS[k]?.won ? S.plots.reduce((n, p) => n + (p?.owner === 'me' ? p.items.filter(o => o.type === k).length : 0), 0) : 0);
export const myRec = it => it?.job && (it.job.my ? parseMy(it.job.my) : CRAFT[it.type]?.[it.job.r]);
export const myWorth = it => myPrice(it, rawPrice), wishNow = () => S.mkw === Math.floor(now() / DAY) ? null : myWish(uidN(), Math.floor(now() / DAY), trRnd);
// пожар: null, если части ещё нет; n — сколько вылито, out — потушен, mine — я помогал и ещё не получил награду
export function fireNow() {
  if (!built('fire')) return null; const f = fireAt(now()), c = S.town.fire.c, me = 'u' + (net.uid || 1), out = !!c && c.n >= FIRE_NEED;
  return { ...f, n: c?.s === f.s ? c.n : 0, by: c?.s === f.s ? c.by : {}, on: f.on && !(out && c.s === f.s), prize: out && c.by[me] && S.fr !== c.s ? c.s : null };
}
// дачники: комната — гостевой домик на участке или кровать на втором этаже (она числится за первым двухэтажным домом)
export function daRooms() {
  const L = [], up = homeLevel() >= 3 ? (S.home?.items || []).filter(o => o.f && (o.type === 'bed' || o.type === 'bed1')).length : 0, home = S.plots.findIndex(p => p?.owner === 'me' && p.house?.level >= 3);
  S.plots.forEach((p, i) => { if (p?.owner === 'me') { if (p.items.some(o => o.type === 'guesthouse')) L.push(i); if (i === home) for (let j = 0; j < up; j++) L.push(i); } });
  return L.slice(0, ROOMS_MAX);
}
export const daNow = () => S.da || { s: [], v: {}, n: 0, all: 0, u: { q: 0, g: [] }, log: [] };
// участок со свободной комнатой, -1 — всё занято
export function daFree() { const D = daNow(); if (D.s.length >= ROOMS_MAX) return -1; const busy = D.s.map(x => x.pi); for (const i of daRooms()) { const j = busy.indexOf(i); if (j < 0) return i; busy.splice(j, 1); } return -1; }
export const daEnd = st => st.t + st.h * 3600e3;
export function daHas([k, id, n]) {
  if (k === 'u') return myPlots().some(i => uyut(i) >= n);
  if (k === 'h') return (S.home?.items ? S.home.items.map(o => o.type) : HOME_DEFAULT.map(o => o[0])).filter(x => x === id).length >= n;
  return S.plots.reduce((a, p) => a + (p?.owner === 'me' ? p.items.filter(o => o.type === id).length : 0), 0) >= n;
}
export const daOk = st => st.w.map(w => w[0] === 'g' ? !!st.f : daHas(w)); // какие желания исполнены
export const daPayOf = (st, stars = starsOf(daOk(st))) => { const D = daNow(); return payOf(st, stars, D.v[st.g]?.[1], hostLvl(D.n)); };
// кто просится сейчас: { g, h, w, l }
export function daAsk() {
  const D = daNow(), q = daSlot(now()), took = D.u.q === q ? D.u.g : [], l = level().lvl, can = new Set(orderPool().map(x => x[0]));
  return askers(uidN(), q, D.s.filter(x => !took.includes(x.g)).map(x => x.g)).filter(x => !took.includes(x.g)).map(x => ({ ...x, l, w: wishesOf(uidN(), x.g, q, l, can) }));
}
export const patientNow = () => { const d = nightOf(now()); return { ...patientOf(uidN(), d, holiday(now())), d, ok: S.hl === d }; };
export const cafeNow = () => cafeRun(S.cf || newCafe(now()), now(), uidN(), rawPrice, nightOf); // меню, выручка и гости на эту минуту
export const railNow = () => S.rl || { n: 0, m: [0], w: [null], d: 0, b: {}, tr: 0 };
export const railHot = () => hotGoods(uidN(), now(), orderPool());
// общие стройки: S.town = { вид: { have: { товар: сколько принесли }, by: { игрок: на сколько серебра }, done: когда } }
export const built = k => !!S.town?.[k]?.done;
export const workLeft = () => S.tw?.d === today() ? Math.max(0, WORK_DAY - S.tw.n) : WORK_DAY;
export const depNow = () => S.dep ? Math.floor(S.dep.c * (1 + DEP_RATE * Math.min(DEP_DAYS, Math.max(0, now() - S.dep.t) / 864e5))) : 0; // вклад с процентами
export const filmNow = () => FILMS[nightOf(now()) % FILMS.length];
export const showBy = () => { const q = S.town?.club?.show; return q && q.d === nightOf(now()) ? q.by : []; };
const siteCheck = (P, T) => { if (P.need.every(([q, m]) => (T.have[q] || 0) >= m)) { T.done = now(); if (!net.on) siteThanks(S, T.done); } };
export const siteFrac = k => built(k) ? 1 : PROJECTS[k].need.reduce((a, [g, n]) => a + Math.min(1, (S.town?.[k]?.have[g] || 0) / n), 0) / PROJECTS[k].need.length * .999;
// благодарность участнику d, когда здание готово
export function siteThanks(d, at) { d.mnid = (d.mnid || 0) + 1; (d.mail ??= []).unshift({ id: d.mnid, from: 'Посёлок', sys: 1, t: at, text: 'Спасибо за помощь со стройкой!', coins: SITE_THANKS, g: null, r: 0 }); }
// прибавка от еды: S.food = { вид: до какого времени }
export const nightOf = ms => Math.floor(ms / DAY); // номер ночи: вся ночь внутри одних суток игры
const cheer = (k, min) => { S.food = { ...S.food, [k]: Math.min(now() + BUFF_MAX * 60e3, Math.max(now(), S.food?.[k] || 0) + min * 60e3 * (built('hospital') ? 1.25 : 1)) }; };
export const fed = k => (S.food?.[k] || 0) > now();
export const up = k => skillUp(k, S.skills?.[k]); // прибавка умения
export const toolSpeed = k => TOOL_SPEED[toolLv(k)] * (fed('work') ? .75 : 1) * (1 - up(TOOL_SKILL[k]));
const toolMore = k => TOOL_MORE[toolLv(k)];
// можно ли выковать следующую ступень: null или что мешает
export function forgeCheck(i, id, k) {
  const it = int(i, id) && item(i, id); if (!it || it.type !== 'smithy' || S.plots[i].owner !== 'me' || !own(TOOLS, k)) return 'Нельзя';
  const need = TOOLS[k].need[toolLv(k)]; if (!need) return 'Уже лучший уровень';
  for (const [g, n] of need) if (haveGoods(g) < n) return t('Не хватает: {}', t(goodsInfo(g).name));
  return null;
}
// сколько животных в постройке и её уровень (1–3); с 3 уровня у животных копится до 3 сборов
export const animals = it => ANIMALS[it.type] ? it.n || ANIMALS[it.type].base : 0;
export const bLv = it => UPS[it.type] ? it.lv || 1 : 0;
export const wineSpeed = it => [1, 1, .8, .6][bLv(it) || 1] * (1 - (it.type === 'smithy' ? up('smith') : it.type === 'cheesery' ? up('cook') : 0));
export const wineMax = it => bLv(it) >= 3 ? WINE_QUEUE * 2 : WINE_QUEUE;
export const cycles = (i, it) => !ANIMALS[it.type] ? 1 : Math.max(1, Math.min(bLv(it) >= 3 ? 3 : 1, Math.floor((now() - it.t) / (growTime(i, it) * 1000))));
export const cropKey = it => it.crop?.g ? 'goldgrape' : it.crop?.k;
export function speedOf(i, it) { let f = def(it).speed || 1; if (bLv(it) >= 2 && !def(it).wine) f *= .8; if (near(i, it, 'speed').length) f *= .7; if (def(it).bed && extOn(S.plots[i].house, 'rain')) f *= .9; if ((def(it).bed || def(it).tree || def(it).repeat) && built('water')) f *= .9; return f; }
export function growTime(i, it) { // секунды
  const d = def(it);
  if (d.bed) return it.crop ? CROPS[it.crop.k].time * speedOf(i, it) : 0;
  if (d.prod) return d.prod.time * speedOf(i, it);
  return 0;
}
// под открытым небом дождь и снег ускоряют рост (weather.js); в теплице — нет
const grown = (it, t, T) => { const n = now(), a = n - t; return a < T && it.type !== 'greenhouse' ? a + wetBonus(t, n) : a; };
export function progress(i, it) {
  const d = def(it), T = growTime(i, it) * 1000;
  if (d.bed) return it.crop ? Math.min(1, grown(it, it.crop.t, T) / T) : -1;
  if (d.prod && d.tree) return Math.min(1, grown(it, it.t, T) / T);
  if (d.prod) return d.prod.need && !it.load ? -1 : Math.min(1, (now() - it.t) / T); // винодельня без винограда стоит
  return -1;
}
export const ready = (i, it) => progress(i, it) >= 1;
export const timeLeft = (i, it) => Math.max(0, growTime(i, it) * (1 - Math.max(0, progress(i, it))));
export function harvestValue(i, it) {
  const d = def(it);
  let base, xp, icon, n = 1;
  if (d.bed) { const c = CROPS[it.crop.k]; base = c.sell; xp = c.xp; icon = c.icon; if (it.crop.g) { base *= 3; icon = RES.goldgrape.icon; } if (bLv(it) >= 3) base *= 1.5; } else { base = d.prod.coins; xp = d.prod.xp; icon = d.prod.icon; }
  if (ANIMALS[it.type]) { const k = animals(it) / ANIMALS[it.type].base * cycles(i, it); base *= k; xp = Math.round(xp * k); n = animals(it) * cycles(i, it); }
  let m = 1 + plotBonus(i);
  if (d.bed && S.plots[i].owner === 'me') m *= 1 + .1 * toolLv('sickle');
  if (S.plots[i].owner === 'me') m *= 1 + up('garden');
  if (S.plots[i].owner === 'me' && fed('crop')) m *= 1.15;
  if (S.plots[i].owner === 'me' && built('mill')) m *= 1.1;
  if (d.bed && near(i, it, 'crop').length) m *= 1.2;
  if (d.tree && near(i, it, 'tree').length) m *= 1.2;
  return { coins: Math.round(base * m), xp, icon, n };
}
// склад дома: урожай своих грядок, деревьев и животных — key → { n, c } (штук и их цена в монетах)
// вместимость рюкзака растёт с уровнем персонажа
export const bagCap = () => BAG_CAP + (level().lvl - 1) * BAG_UP + cartAdd(S.bk);
export const bagCount = () => S.bag.reduce((a, x) => a + (x ? x.n : 0), 0);
export const storeTotal = () => S.store.reduce((a, x) => a + (x ? x.c : 0), 0);
// ячейки: рюкзак, склад дома или сундук в доме ('c:<id мебели>')
export const homeItem = id => S.home?.items?.find(o => o.id === id);
export function box(b) {
  if (b === 'bag') return S.bag; if (b === 'store') return S.store;
  const m = typeof b === 'string' && /^c:(\d{1,9})$/.exec(b), it = m && homeItem(+m[1]), n = it && FURN[it.type]?.box;
  if (!n) return null;
  if (!Array.isArray(it.box)) it.box = Array(n).fill(null);
  return it.box;
}
// сколько штук k есть на складе дома и в рюкзаке; забрать n штук (сначала со склада)
const haveGoods = k => [S.store, S.bag].reduce((s, a) => s + a.reduce((q, x) => q + (x && x.k === k ? x.n : 0), 0), 0);
function takeGoods(k, n) { // вернёт, сколько стоило взятое
  let c = 0;
  for (const a of [S.store, S.bag]) for (let j = 0; j < a.length && n; j++) {
    const x = a[j]; if (!x || x.k !== k) continue;
    const take = Math.min(n, x.n), q = Math.round(x.c * take / x.n); c += q; x.c -= q; x.n -= take; n -= take; if (!x.n) a[j] = null;
  }
  return c;
}
export { haveGoods };
// винодельня: wq — очередь заказов, ws — когда начат первый, wo — готовое (ждёт, пока заберут), wt — длина всей очереди (для колбы)
export function wineInfo(it) {
  if (it?.type === 'nursery') { const c = it.cr, T = CROSS_TIME * 1000, left = c ? Math.max(0, c.t + T - now()) : 0; return { out: {}, rest: c && left ? ['cross'] : [], t: c?.t, left, fill: c ? 1 - left / T : 1, n: c && !left ? 1 : 0 }; }
  const q = Array.isArray(it?.wq) ? it.wq : [], out = { ...(it?.wo || {}) }; let t = it?.ws, i = 0; const sp = it ? wineSpeed(it) * 1000 : 1000;
  while (i < q.length && t != null && now() >= t + WINE[q[i]].time * sp) { out[q[i]] = (out[q[i]] || 0) + 1; t += WINE[q[i]].time * sp; i++; }
  const rest = q.slice(i), left = rest.length ? Math.max(0, t + rest.reduce((a, k) => a + WINE[k].time * sp, 0) - now()) : 0;
  return { out, rest, t, left, fill: rest.length ? Math.max(0, Math.min(1, 1 - left / (it.wt || 1))) : 1, n: Object.values(out).reduce((a, b) => a + b, 0) };
}
function wineSettle(it) { const w = wineInfo(it); it.wq = w.rest; it.wo = w.out; it.ws = w.rest.length ? w.t : null; if (!w.rest.length) it.wt = 0; return w; }
// станок: готово ли (0…1), огонь: горит ли
export const craftTime = (r, type) => r.time * (homeExt('solar') ? .75 : 1) * (1 - up(CRAFT_SKILL[type]));
export const craftProgress = it => { const r = myRec(it); return r ? Math.min(1, (now() - it.job.t) / (craftTime(r, it.type) * (it.job.n || 1) * 1000)) : -1; };
export const burning = it => !!it?.fire && it.fire > now();
export const stoveLit = () => !!S.home?.items?.some(o => o.type === 'stove' && burning(o));
// куда положить k: в ячейку с тем же k, иначе в первую пустую; -1 — некуда
const slotFor = (a, k) => { const i = a.findIndex(x => x && x.k === k); return i >= 0 ? i : a.indexOf(null); };
export const addTo = (a, k, n, c) => { const i = slotFor(a, k); if (i < 0) return false; if (a[i]) { a[i].n += n; a[i].c += c; } else a[i] = { k, n, c }; return true; };
export function goodsInfo(k) {
  if (RES[k]) return { name: RES[k].name, icon: RES[k].icon };
  if (CROPS[k]) return { name: CROPS[k].name, icon: CROPS[k].icon };
  const d = ITEMS[k]; return { name: PRODUCE[k] || d?.name || k, icon: d?.prod?.icon || d?.icon || '📦' };
}
export const isPlayer = o => /^u\d+$/.test(o || '');
export const watersLeft = owner => { const w = S.wets?.[owner]; return w && w.day === today() ? WATER_PER_DAY - w.n : WATER_PER_DAY; };
// грядку соседа можно полить: растёт, ещё не поспела и не полита
export const waterable = (i, it) => !!it && !!S.plots[i].owner && !isMine(i) && !isTown(i) && !!def(it).bed && !!it.crop && !it.crop.w && !ready(i, it);
// кому понравился двор: S.likes = { хозяин: [игроки] }
export const myId = () => 'u' + (net.uid || 1);
export const likesOf = o => S.likes?.[o === 'me' ? myId() : o] || [];
export function helpsLeft(owner) { const h = S.helps[owner]; return h && h.day === today() ? HELPS_PER_DAY - h.n : HELPS_PER_DAY; }

// ---------- дом изнутри: мебель на клетках комнаты ----------
export const homeLevel = () => Math.max(1, ...S.plots.filter(p => p && p.owner === 'me' && p.house).map(p => p.house.level || 1));
export const homeSize = () => HOME_SIZE[Math.min(HOME_SIZE.length, homeLevel()) - 1];
export const homeFloors = () => homeLevel() >= 3 ? 2 : 1; // второй этаж — в двухэтажном доме; у мебели на нём f = 1
export const ffp = (type, r) => r % 2 ? [FURN[type].d, FURN[type].w] : [FURN[type].w, FURN[type].d];
// поместится ли предмет: в комнате, не у двери, не поверх другой мебели (ковёр может лежать под мебелью)
export function homeFits(items, it, ignoreId) {
  const [W, D] = homeSize(), [w, d] = ffp(it.type, it.r), f = !!FURN[it.type].flat;
  if (it.x < 0 || it.z < 0 || it.x + w > W || it.z + d > D) return false;
  const fl = it.f || 0; if (fl >= homeFloors()) return false;
  if (homeFloors() > 1 && it.x + w > W - 1 && it.z + d > D - 2) return false; // проход к лестнице
  const dx = W / 2 - 1; if (!fl && it.x < dx + 2 && it.x + w > dx && it.z + d > D - 2) return false; // проход у двери
  return !items.some(o => { if (o.id === ignoreId || (o.f || 0) !== fl || !!FURN[o.type]?.flat !== f) return false; const [ow, od] = ffp(o.type, o.r); return it.x < o.x + ow && o.x < it.x + w && it.z < o.z + od && o.z < it.z + d; });
}
function ensureHome() {
  if (S.home?.items) return S.home;
  S.home = { nid: 1, items: [] };
  for (const [type, x, z, r = 0] of HOME_DEFAULT) { const it = { id: S.home.nid++, type, x, z, r }; if (homeFits(S.home.items, it)) S.home.items.push(it); }
  return S.home;
}

// ---------- опыт и цели ----------
// опыт умения; новый уровень — событие skill
function train(k, n) {
  if (built('school')) n *= 1.25;
  S.skills ??= {}; const was = skillOf(S.skills[k]).lvl;
  S.skills[k] = (S.skills[k] || 0) + n; const lvl = skillOf(S.skills[k]).lvl;
  if (lvl > was) emit('skill', { k, lvl });
}
function gain(coins, xp) {
  const before = level().lvl;
  S.coins += coins; S.xp += Math.round(xp * (fed('xp') ? 1.25 : 1) * (built('clock') ? 1.1 : 1));
  const after = level().lvl;
  if (after > before) { const bonus = 50 * after; S.coins += bonus; emit('level', { lvl: after, bonus }); }
}
const count = type => S.plots.filter((p, i) => isMine(i)).reduce((a, p) => a + p.items.filter(it => it.type === type).length, 0);
const st = k => S.st[k] || 0;
export const GOALS = [
  { text: 'Соберите морковь с грядки', done: () => st('harvest') >= 1, reward: 40 },
  { text: 'Посадите что-нибудь на пустую грядку', done: () => st('plant') >= 1, reward: 40 },
  { text: 'Поставьте ещё одну грядку', done: () => count('bed') >= 3, reward: 60 },
  { text: 'Посадите клумбу или куст для уюта', done: () => st('place_decor') >= 1, reward: 40 },
  { text: 'Помогите соседу собрать урожай', done: () => st('help') >= 1, reward: 80 },
  { text: 'Перекрасьте свой дом', done: () => st('paint') >= 1, reward: 50 },
  { text: 'Соберите урожай 15 раз', done: () => st('harvest') >= 15, reward: 120 },
  { text: 'Постройте курятник', done: () => count('coop') >= 1, reward: 150 },
  { text: 'Наберите 20 уюта на участке', done: () => myPlots().some(i => uyut(i) >= 20), reward: 150 },
  { text: 'Купите второй участок', done: () => myPlots().length >= 2, reward: 300 },
  { text: 'Расширьте дом до мансарды', done: () => S.plots.some((p, i) => isMine(i) && p.house?.level >= 2), reward: 400 },
  { text: 'Поставьте теплицу', done: () => count('greenhouse') >= 1, reward: 500 },
  { text: 'Выполните заказ жителя', done: () => st('order') >= 1, reward: 100 },
  { text: 'Выкуйте инструмент в кузнице', done: () => st('forge') >= 1, reward: 200 },
  { text: 'Приготовьте блюдо на кухне в доме', done: () => st('cook') >= 1, reward: 150 },
  { text: 'Помогите общей стройке на северной улице', done: () => st('town') >= 1, reward: 150 },
  { text: 'Загляните в гости и полейте соседу грядку', done: () => st('water') >= 1, reward: 100 },
  { text: 'Найдите в лесу гриб, ягоды или шишки', done: () => st('forage') >= 1, reward: 100 },
  ...[['Поймайте 5 рыб', () => st('fish'), 5, 120], ['Срубите 20 деревьев', () => st('chop'), 20, 150], ['Выполните все задания дня', () => st('day3'), 1, 200], ['Достигните 10 уровня', () => level().lvl, 10, 400],
    ['Поставьте коровник', () => count('cowshed'), 1, 500], ['Выполните 15 заказов', () => st('order'), 15, 400], ['Купите третий участок', () => myPlots().length, 3, 600], ['Соберите урожай 300 раз', () => st('harvest'), 300, 600],
    ['Приготовьте 20 блюд', () => st('cook'), 20, 500], ['Сделайте сыр, масло или творог', () => st('cheese'), 1, 500], ['Доведите любое умение до 10 уровня', () => Math.max(1, ...Object.values(S.skills || {}).map(x => skillOf(x).lvl)), 10, 1000], ['Достигните 15 уровня', () => level().lvl, 15, 2000], ['Встретьте ночью лису, ёжика или сову', () => st('night'), 1, 150],
  ].map(([text, v, n, reward]) => ({ text, v, n, reward, done: () => v() >= n })),
  { text: 'Сдайте находку в музей', done: () => st('museum') >= 1, reward: 150 },
  { text: 'Скрестите цветы в питомнике', done: () => st('crossed') >= 1, reward: 200 },
  { text: 'Подружитесь с жителем посёлка', done: () => Object.values(S.pal || {}).some(f => f.p >= HEARTS[0]), reward: 100 },
  { text: 'Найдите клад', done: () => (S.tr?.n || 0) >= 1, reward: 200 },
  { text: 'Погрузите товар на теплоход', done: () => (S.sh?.n || 0) >= 1, reward: 150 },
  { text: 'Отметьте праздник посёлка', done: () => (S.fe?.n || 0) >= 1, reward: 150 },
  { text: 'Купите велосипед в магазине', done: () => !!S.bk, reward: 150 },
  { text: 'Отправьте вагон с товаром', done: () => (S.rl?.n || 0) >= 1, reward: 150 },
  { text: 'Съездите на поезде в городок', done: () => (S.rl?.tr || 0) >= 1, reward: 100 },
  { text: 'Сшейте или соберите вещь своей расцветки', done: () => (S.mkn || 0) >= 1, reward: 200 },
  { text: 'Накормите гостя в своём кафе', done: () => (S.cf?.n || 0) >= 1, reward: 200 },
  { text: 'Проводите довольного дачника', done: () => (S.da?.n || 0) >= 1, reward: 250 },
];
// цели выполняются в любом порядке: видны сразу три; S.gd — номера выполненных (раньше был один счётчик S.goal)
const doneGoals = () => Array.isArray(S.gd) ? S.gd : Array.from({ length: S.goal || 0 }, (_, i) => i);
export const goals = () => { const d = new Set(doneGoals()); return GOALS.map((g, i) => [g, i]).filter(([, i]) => !d.has(i)).slice(0, 3).map(([g]) => g); };
export const goalsLeft = () => GOALS.length - doneGoals().length;
// задания дня: S.day = { d: день, k: [[вид, сколько]…], b: счётчики на начало дня, got: выполненные }; выбор зависит от дня и игрока
function newDay() {
  const d = today(), L = level().lvl, kit = S.home?.items?.some(o => FURN[o.type]?.craft); let h = Math.imul(+d.replaceAll('-', ''), 2654435761) ^ Math.imul(net.uid || 1, 1597334677);
  const pool = Object.keys(DAILY).filter(k => DAILY[k].lvl <= L && (k !== 'craft' || kit)), k = [];
  while (k.length < 3 && pool.length) { h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); const q = pool.splice((h >>> 0) % pool.length, 1)[0]; k.push([q, Math.round(DAILY[q].n * (L >= 8 ? 1.5 : 1))]); }
  return { d, k, b: Object.fromEntries(k.map(([q]) => [q, st(q)])), got: [] };
}
const rollDay = () => { if (S.day?.d !== today()) S.day = newDay(); };
export const daily = () => S.day?.d === today() ? S.day : newDay();
export const dailyHave = (D, j) => Math.min(D.k[j][1], st(D.k[j][0]) - (D.b[D.k[j][0]] || 0));
function checkDay() {
  const D = S.day; if (D?.d !== today()) return;
  D.k.forEach((q, j) => { if (D.got.includes(j) || dailyHave(D, j) < q[1]) return; D.got.push(j); const p = dailyPay(level().lvl); gain(p.coins, p.xp); emit('daily', { k: q[0], ...p }); });
  if (D.got.length >= D.k.length && !D.all) { D.all = 1; S.st.day3 = st('day3') + 1; const p = dailyGift(level().lvl); gain(p.coins, p.xp); emit('daily', { k: null, ...p }); }
}
// шаги новичка (newbie.js): пока они идут, обычные цели и задания дня ждут
export const nbStep = () => S.nb == null ? null : STEPS[S.nb] || null;
export const nbOpen = what => isOpen(S.nb, what);
function nbNext() {
  const s = STEPS[S.nb++]; if (s.goal != null && !doneGoals().includes(s.goal)) { S.gd = [...doneGoals(), s.goal]; delete S.goal; }
  const end = S.nb >= STEPS.length; if (end) delete S.nb;
  gain(s.coins + (end ? NB_GIFT : 0), NB_XP); emit('newbie', { s, end, coins: s.coins + (end ? NB_GIFT : 0) });
}
export function checkGoals() {
  let g, q;
  while ((q = nbStep()) && stepDone(q, st, count('bed'))) nbNext();
  if (S.nb != null) return;
  checkDay();
  while ((g = goals().find(q => q.done()))) { S.gd = [...doneGoals(), GOALS.indexOf(g)]; delete S.goal; gain(g.reward, 10); emit('goal', g); }
}
function done(msg) { checkGoals(); save(); emit('change'); return msg || null; }
// сорта, растущие на своих клумбах: { сорт: сколько клумб }
export function planted() { const G = {}; S.plots.forEach((p, i) => { if (isMine(i)) for (const it of p.items || []) if (it.v) G[it.v] = (G[it.v] || 0) + 1; }); return G; }
// зимний день игрока; новая зима — снежинки с нуля
export const winterNow = () => { const w = S.wn, s = season(), d = today(); return w?.y === s ? w.d === d ? w : { ...w, d, sk: 0, sl: 0, sb: 0 } : { y: s, d, sk: 0, sl: 0, sb: 0, f: 0 }; };
export const winterDate = () => today();
function winterDay() { return S.wn = { ...winterNow() }; }
function flakeAdd() { // +1 снежинка; на пороге — подарок
  const f = ++S.wn.f, P = PRIZES.find(p => p[0] === f); if (!P) return { k: 1, f }; const [, kind, k] = P;
  if (kind === 'wear' && !S.owned.includes(k)) S.owned.push(k); if (kind === 'won') S.won = { ...S.won, [k]: (S.won?.[k] || 0) + 1 };
  if (kind === 'pet' && !S.pet?.own.includes(k)) { S.pet ??= { k: null, own: [], t: now() }; S.pet.own.push(k); } return { k: 1, f, gift: k, kind };
}
// подарок: одежда, вещь для дома или питомец
function award(kind, k) {
  if (kind === 'wear' && !S.owned.includes(k)) S.owned.push(k); if (kind === 'won') S.won = { ...S.won, [k]: (S.won?.[k] || 0) + 1 };
  if (kind === 'pet' && !S.pet?.own.includes(k)) { S.pet ??= { k: null, own: [], t: now() }; S.pet.own.push(k); }
}
// праздник: запись игрока за сегодня (новый праздник — очки с нуля, новый день — заново)
export const festNow = () => { const F = festAt(now()); if (!F) return null; const e = S.fe?.y === F.y ? S.fe : { y: F.y, n: 0 }; return e.d === F.i ? e : { ...e, d: F.i, h: 0, f: 0, t: 0 }; };
function festAdd(pts) { const e = S.fe, a = e.n; e.n += pts; const P = FESTS[festAt(now()).k].prizes.find(p => p[0] > a && p[0] <= e.n); if (P) award(P[1], P[2]); bump('fest'); return P?.[2] || null; }
// клады: попытка найти обрывок; удача копится, поэтому обрывок рано или поздно выпадет. Браузер и сервер считают одинаково
const uidN = () => net.uid || 1;
function scrap(kind) {
  const T = S.tr = { q: 0, r: 1.2, s: 0, n: 0, m: null, ...S.tr }, p = LUCK[kind]; if (T.m && T.s >= PARTS) return 0;
  T.q++; T.r += p; if (trRnd(uidN(), T.q, 3) >= p && T.r < 2) return 0; T.r = 0; T.s++; return mapReady() ? 2 : 1;
}
function mapReady() { const T = S.tr; if (T.m || T.s < PARTS) return false; T.s -= PARTS; T.m = newMap(uidN(), T.q + T.n * 7919, SPOTS.map((_, i) => i).filter(i => PLOTS.every(p => p.off || Math.abs(SPOTS[i][0] - p.x) > PW / 2 + 1.5 || Math.abs(SPOTS[i][1] - p.z) > PD / 2 + 1.5))); return true; }
// дружба: запись о жителе; pal — для чтения, palAdd — прибавить очки и выдать подарки за сердечки
export const pal = id => S.pal?.[id] || { p: 0 };
export const friendDay = () => today();
const palOf = id => (S.pal ??= {})[id] ??= { p: 0 };
function palAdd(id, n) {
  const f = palOf(id), a = heartsOf(f.p), b = heartsOf(f.p += n); let coins = 0;
  for (let l = a; l < b; l++) { coins += COINS[l]; if (l === 2) { const k = 'ph_' + id; S.won = { ...S.won, [k]: (S.won?.[k] || 0) + 1 }; } }
  if (coins) gain(coins, 10 * (b - a)); return { n, up: b > a ? b : 0, coins };
}
function learn(k) { // новый сорт; все девять цветов вида — премия
  if (S.fl?.[k]) return false; S.fl = { ...S.fl, [k]: 1 }; const s = partsOf(k).s, all = FLOWERS.filter(q => partsOf(q).s === s).every(q => S.fl[q]); if (all) gain(SET_COINS, 50); return all;
}
function crossTake(it) {
  if (!wineInfo(it).n) return 'Пока ничего не готово';
  const { a, b, n } = it.cr, R = q => { let h = Math.imul((n || 0) + 11, 2654435761) ^ Math.imul(it.id + q * 7919, 1597334677) ^ Math.imul(Math.floor(it.cr.t / 1000) | 0, 3812015801); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const k = mix(a, b, R(1), R(2)); if (!addTo(S.store, k, 1, RES[k].price)) return 'Склад дома полон — продайте что-нибудь';
  delete it.cr; const fresh = !S.fl?.[k], xp = 6 + partsOf(k).C[6] * (fresh ? 12 : 3), all = learn(k); bump('crossed'); train('garden', xp); gain(0, xp); done(); return { got: [[k, 1]], xp, fresh, all };
}
const bump = (k, n = 1) => { rollDay(); S.st[k] = st(k) + n; };

// какая рыба клюнет: зависит от числа уже пойманных и места, поэтому браузер и сервер получают одно и то же
export function fishFor(x, z) {
  const deep = 1 - Math.abs(z - (RIVER.z0 + RIVER.z1) / 2) / ((RIVER.z1 - RIVER.z0) / 2); // 0 у берега, 1 на середине
  let h = Math.imul((S.st.fish || 0) + 1, 2654435761) ^ Math.imul(Math.round(x * 4) + 911, 1597334677) ^ Math.imul(Math.round(z * 4) + 37, 3812015801);
  h = Math.imul(h ^ (h >>> 15), 2246822519); h = ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  if (h * 9973 % 1 < .015) return 'goldfish'; // редкая
  if (built('beacon') && isNight(now()) && h * 7919 % 1 < .1 + .12 * deep) return 'catfish'; // свет маяка приманивает сома
  const big = fishTime(now()), pike = (.06 + .2 * deep) * (big ? 1.6 : 1); return h < pike ? 'pike' : h < pike + (big ? .42 : .34) ? 'perch' : 'crucian';
}
export const bagFull = () => bagCount() >= bagCap() || (!S.bag.includes(null) && !S.bag.some(x => FISH[x.k]));
// ---------- заказы жителей ----------
// что игрок может добыть или вырастить сам: [товар, цена штуки, больше скольких не просят]
export function orderPool() {
  const L = level().lvl, out = [], mine = new Set(S.plots.flatMap(p => p && p.owner === 'me' ? p.items.map(it => it.type) : []));
  const beds = new Set([...mine].map(k => ITEMS[k]?.bed).filter(Boolean)), home = new Set((S.home?.items || []).map(o => o.type));
  for (const [k, c] of Object.entries(CROPS)) if (c.lvl <= L && beds.has(cropBed(c))) out.push([k, c.sell, 5]);
  for (const k of mine) { const d = ITEMS[k]; if (d?.prod && !d.wine && PRODUCE[k]) out.push([k, d.prod.coins / (ANIMALS[k]?.base || 1), ANIMALS[k] ? 12 : 4]); }
  const res = (k, n, lvl = 1) => L >= lvl && out.push([k, RES[k].price, n]);
  res('logs', 15); res('crucian', 5); res('perch', 4, 2); res('stone', 15, 3); res('copperore', 8, 4); res('ironore', 8, 4); res('pike', 3, 4); res('goldore', 5, 7);
  for (const k of holiday(now()) ? ['cranberry', 'cone'] : ['chanterelle', 'bolete', 'wildberry', 'blueberry']) res(k, 8, 2); // лес по времени года
  for (const k of home) if (k !== 'kitchen') for (const r of CRAFT[k] || []) res(r.k, 4);
  if (home.has('kitchen')) { const can = new Set(out.map(q => q[0])); for (const [k, d] of Object.entries(DISHES)) if (!d.grill && (!d.fire || home.has('stove')) && d.need.every(([g]) => can.has(g))) res(k, 3); } // блюда — только из того, что у игрока растёт и ловится
  if (mine.has('smithy')) { res('horseshoe', 4); res('copperbar', 5); res('ironbar', 5); res('bell', 2, 6); res('samovar', 1, 8); }
  if (mine.has('cheesery')) { res('cottage', 5); res('butter', 4); res('cheese', 3); }
  if (mine.has('winery')) { res('winebottle', 8); res('whitebottle', 6, 7); res('goldbottle', 1, 9); }
  return out;
}
function makeOrder(busy) {
  const R = Math.random, L = level().lvl, sum = (60 + L * 45) * (.7 + R() * .8); let pool = orderPool().filter(([k, c]) => c <= sum * 1.3 && !busy.has(k));
  if (!pool.length) pool = [['logs', RES.logs.price, 15]];
  const kinds = pool.length > 1 && R() < .45 ? 2 : 1, need = []; let v = 0;
  for (let i = 0; i < kinds; i++) { const [[k, c, cap]] = pool.splice(Math.floor(R() * pool.length), 1), n = Math.max(1, Math.min(cap, Math.round(sum / kinds / c))); need.push([k, n]); v += n * c; }
  return { w: Math.floor(R() * FOLK.length), need, c: Math.round(v * (1.7 + R() * .5) * (built('rows') ? 1.15 : 1) / 5) * 5, xp: 5 + L * 2 };
}
export const orderOk = o => !!o && o.need.every(([k, n]) => haveGoods(k) >= n);
export const orderGift = () => 100 + level().lvl * 20;
// ---------- подарок под ёлкой: раз в день, пока идут праздники ----------
const season = () => { const d = new Date(now() + 3 * 3600e3); return d.getUTCFullYear() + (d.getUTCMonth() === 0 ? 0 : 1); };
export const xDays = () => S.xg?.y === season() ? S.xg.n : 0;
export const xReady = () => holiday(now()) && !(S.xg?.y === season() && S.xg.d === today());
// ---------- питомец ----------
export const petReady = () => !!S.pet?.k && now() >= S.pet.t + PET_TIME;
// что принёс: зависит от числа прошлых находок, поэтому браузер и сервер получают одно и то же
export function petFind() {
  const n = st('pet') + 1; let h = Math.imul(n, 2654435761) ^ Math.imul(S.pet.t % 1e6 | 0, 1597334677); h = Math.imul(h ^ (h >>> 15), 2246822519); h = ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  if (['cat', 'penguin', 'gull'].includes(S.pet.k)) return h < .55 ? ['crucian', 2] : h < .85 ? ['perch', 1] : ['pike', 1];
  if (S.pet.k === 'dog') return ['logs', 3 + Math.floor(h * 4)];
  if (S.pet.k === 'raccoon') return h < .4 ? ['stone', 5] : h < .7 ? ['copperore', 3] : h < .93 ? ['ironore', 3] : ['emerald', 1];
  return ['coins', 60 + Math.floor(h * 90)];
}
// кто сегодня ночью во дворе: { k, pi }; лиса приходит только туда, где есть куры, кролики или другие животные
export function visitors() {
  const t = now(), my = myPlots(); if (!isNight(t) || !my.length) return [];
  const n = nightOf(t), farm = my.filter(i => S.plots[i].items.some(it => ANIMALS[it.type])), out = [];
  Object.keys(GUESTS).forEach((k, j) => {
    let h = Math.imul(n * 3 + j + 11, 2654435761) ^ Math.imul(net.uid || 1, 1597334677); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917);
    const at = k === 'fox' ? farm : my; if (!at.length || (S.nt?.n === n && S.nt.got.includes(k)) || ((h ^ (h >>> 16)) >>> 0) / 4294967296 >= GUESTS[k].p) return; out.push({ k, pi: at[n % at.length] });
  });
  return out;
}
// ---------- действия (возвращают текст ошибки или null) ----------
export const act = {
  // новичок: дошёл до нужного места (или поздоровался); освоился сам
  nbSee(i) { if (!int(i) || S.nb !== i || !STEPS[i]?.see) return 'Нельзя'; nbNext(); return done(); },
  nbSkip() { if (S.nb == null) return 'Нельзя'; delete S.nb; return done(); },
  // рубка: 1–4 бревна с дерева, пень отрастает через REGROW
  chop(i) {
    if (!choppable(i)) return 'Нельзя';
    S.hits ??= {};
    if (S.chop[i]) return 'Здесь уже пень';
    const room = bagCap() - bagCount(); if (room <= 0 || slotFor(S.bag, 'logs') < 0) return 'Рюкзак полон — продайте брёвна или выложите их дома';
    // дерево падает за 1–3 подхода (сколько — зависит от номера дерева), каждый подход — 1–3 бревна
    const hits = (S.hits[i] || 0) + 1, n = Math.min(room, logsFor(i, hits) + toolMore('axe') + (built('sawmill') ? 1 : 0)), felled = hits >= chopsFor(i);
    if (felled) { S.chop[i] = now(); delete S.hits[i]; } else S.hits[i] = hits;
    addTo(S.bag, 'logs', n, n * RES.logs.price); const map = felled ? scrap('chop') : 0; if (felled) bump('chop'); train('wood', 3); gain(0, 3);
    if (felled) emit('chop', i); checkGoals(); return save(), emit('change'), { n, xp: 3, map, felled, left: felled ? 0 : chopsFor(i) - hits };
  },
  // лесная находка под деревом i; у каждого игрока свои
  forage(i) {
    const o = Number.isInteger(i) && wildNow(now()).get(i); if (!o) return 'Здесь уже пусто';
    S.fg ??= {}; if (S.fg[i] === o.b) return 'Здесь уже пусто';
    // умение «Грибник»: иногда на одну больше (исход считается, поэтому у браузера и сервера он один)
    const luck = ((Math.imul(i + 1, 2654435761) ^ Math.imul(o.b, 1597334677)) >>> 0) / 4294967296 < up('forager') ? 1 : 0;
    const n = Math.min(o.n + luck, bagCap() - bagCount()), xp = WILD[o.k].xp; if (n <= 0 || slotFor(S.bag, o.k) < 0) return 'Рюкзак полон — выложите добычу дома';
    for (const k in S.fg) if (S.fg[k] < o.b - 8) delete S.fg[k];
    S.fg[i] = o.b; addTo(S.bag, o.k, n, n * RES[o.k].price); const map = scrap('forage'); bump('forage'); train('forager', xp); gain(0, xp); checkGoals(); save(); emit('change');
    return { k: o.k, n, xp, map };
  },
  // рыбалка: вытащить рыбу из точки реки
  fish(x, z) {
    if (typeof x !== 'number' || typeof z !== 'number' || !waterAt(x, z)) return 'Здесь не порыбачить';
    const k = fishFor(x, z), xp = FISH[k].xp, kg = kgOf(k, uidN(), S.st.fish || 0, S.skills?.fisher || 0);
    if (bagCount() >= bagCap() || slotFor(S.bag, k) < 0) return 'Рюкзак полон — выложите добычу дома';
    const n = Math.min(bagCap() - bagCount(), toolLv('rod') >= 3 ? 2 : 1);
    addTo(S.bag, k, n, n * RES[k].price); const map = scrap('fish'), W = weigh(S, k, kg, now()); bump('fish'); train('fisher', xp); gain(0, xp); checkGoals(); save(); emit('change');
    return { k, n, xp, map, kg, ...W };
  },
  // шахта: вырубить клетку, к которой есть проход; S.dug — общие выработки (клетка → когда)
  dig(i) {
    if (!diggable(S.dug, i)) return 'Здесь уже вырублено';
    if (!exposed(S.dug, i)) return 'Сюда пока не добраться';
    const d = dropOf(i), room = bagCap() - bagCount(), fits = d && room > 0 && slotFor(S.bag, d.k) >= 0;
    if ((d?.ore || d?.rare) && !fits) return 'Рюкзак полон — выложите добычу дома'; // земля рубится и с полным рюкзаком, камень просто остаётся
    const n = fits ? Math.min(room, d.n + (d.ore && d.k !== 'emerald' ? toolMore('pick') : 0)) : 0, xp = d?.rare ? 25 : d?.ore ? 4 : 1;
    S.dug[i] = now(); if (n) addTo(S.bag, d.k, n, n * RES[d.k].price);
    const map = scrap('dig'); bump('dig'); train('miner', xp); gain(0, xp); checkGoals(); save(); emit('dug', [i]); emit('change');
    return { k: n ? d.k : null, n, xp, map };
  },
  // загрузить сырьё в постройку (винодельня ← виноград): берём со склада дома, потом из рюкзака
  load(i, id) {
    if (!int(i, id)) return 'Нельзя';
    const it = item(i, id), need = it && def(it).prod?.need;
    if (!need || S.plots[i].owner !== 'me') return 'Нельзя';
    if (it.load) return 'Уже загружено';
    const have = a => a.reduce((s, x) => s + (x && x.k === need.k ? x.n : 0), 0);
    if (have(S.store) + have(S.bag) < need.n) return t('Нужно {} × {}', need.n, t(CROPS[need.k]?.name || need.k));
    let left = need.n;
    for (const a of [S.store, S.bag]) for (let j = 0; j < a.length && left; j++) {
      const x = a[j]; if (!x || x.k !== need.k) continue;
      const take = Math.min(left, x.n); x.c -= Math.round(x.c * take / x.n); x.n -= take; left -= take; if (!x.n) a[j] = null;
    }
    it.load = 1; it.t = now(); emit('change'); save(); return null;
  },
  // винодельня: заказать n штук вина k (виноград со склада дома, потом из рюкзака)
  // питомник: купить саженец, высадить на клумбу (k = null — выкопать), скрестить два сорта со своих клумб
  seedling(k) {
    if (!isFlower(k) || !BASE.includes(partsOf(k).c)) return 'Нельзя'; if (S.coins < SEEDLING) return 'Не хватает монет';
    if (!addTo(S.store, k, 1, RES[k].price)) return 'Склад дома полон — продайте что-нибудь';
    S.coins -= SEEDLING; const all = learn(k); done(); return { k, all };
  },
  bloom(i, id, k) {
    if (!int(i, id) || (k !== null && !isFlower(k))) return 'Нельзя';
    const it = item(i, id); if (!it || !['flowers', 'roses'].includes(it.type) || !isMine(i) || (it.v || null) === k) return 'Нельзя';
    if (k && haveGoods(k) < 1) return t('Не хватает: {}', t(goodsInfo(k).name));
    const old = it.v; if (k) takeGoods(k, 1);
    if (old && !addTo(S.store, old, 1, RES[old].price)) { if (k) addTo(S.store, k, 1, RES[k].price) || addTo(S.bag, k, 1, RES[k].price); return 'Склад дома полон — продайте что-нибудь'; }
    if (k) { it.v = k; bump('bloom'); train('garden', 2); gain(0, 2); } else delete it.v;
    done(); return { k, old: old || null };
  },
  cross(i, id, a, b) {
    if (!int(i, id) || !isFlower(a) || !isFlower(b) || partsOf(a).s !== partsOf(b).s) return 'Нельзя';
    const it = item(i, id), G = planted(); if (!it || it.type !== 'nursery' || S.plots[i].owner !== 'me' || it.cr) return 'Нельзя';
    if (!G[a] || !G[b] || (a === b && G[a] < 2)) return 'Нельзя';
    it.cr = { a, b, t: now(), n: st('cross') }; bump('cross'); done(); return null;
  },
  wineOrder(i, id, k, n) {
    if (!int(i, id, n) || !own(WINE, k) || n < 1 || n > WINE_QUEUE) return 'Нельзя';
    const it = item(i, id), rc = WINE[k]; if (!it || rc.at !== it.type || S.plots[i].owner !== 'me') return 'Нельзя';
    const w = wineSettle(it);
    if (w.rest.length + n > wineMax(it)) return t('В очереди не больше {}', wineMax(it));
    for (const [g, q] of rc.need) if (haveGoods(g) < q * n) return t('Нужно {} × {}', q * n, t(goodsInfo(g).name));
    for (const [g, q] of rc.need) takeGoods(g, q * n);
    if (!it.wq.length) { it.ws = now(); it.wt = 0; }
    for (let j = 0; j < n; j++) it.wq.push(k);
    it.wt = (it.wt || 0) + n * WINE[k].time * wineSpeed(it) * 1000; emit('change'); save(); return null;
  },
  // заказы: появление новых решает сервер (в одиночной игре — браузер)
  orderNew() {
    if (net.on && !net.srv) return null;
    const O = S.ord ??= { list: [null, null, null], at: [0, 0, 0] };
    for (let j = 0; j < 3; j++) if (!O.list[j] && now() >= O.at[j]) O.list[j] = makeOrder(new Set(O.list.flatMap(o => o ? o.need.map(q => q[0]) : [])));
    save(); emit('change'); return null;
  },
  orderGive(j) {
    const o = int(j) && S.ord?.list[j]; if (!o) return 'Нельзя';
    if (!orderOk(o)) return 'Пока не хватает товара';
    for (const [k, n] of o.need) takeGoods(k, n);
    S.ord.list[j] = null; S.ord.at[j] = now() + ORDER_WAIT; bump('order');
    const gift = st('order') % ORDER_GIFT ? 0 : orderGift();
    gain(o.c + gift, o.xp); done(); return { coins: o.c, xp: o.xp, gift };
  },
  orderSkip(j) {
    if (!int(j) || !S.ord?.list[j]) return 'Нельзя';
    S.ord.list[j] = null; S.ord.at[j] = now() + ORDER_SKIP; return done();
  },
  xgift() {
    if (!holiday(now())) return 'Праздники уже закончились';
    if (!xReady()) return 'Новый подарок — завтра';
    const n = xDays() + 1, md = today().slice(5), coins = md === '12-31' || md === '01-01' ? 1000 : 100 + Math.min(n, 14) * 25, k = XGIFTS[n]; let thing = null;
    S.xg = { y: season(), d: today(), n };
    if (own(WEAR, k) && !S.owned.includes(k)) { S.owned.push(k); thing = k; }
    if (own(PETS, k) && !S.pet?.own.includes(k)) { S.pet ??= { k: null, own: [], t: now() }; S.pet.own.push(k); thing = k; }
    gain(coins, 10); done(); return { coins, thing, n };
  },
  // питомец: купить или позвать другого (k = null — никого), забрать находку в рюкзак
  petPick(k) {
    if (k === null) { if (S.pet) S.pet.k = null; return done(); }
    if (!own(PETS, k)) return 'Нельзя';
    const d = PETS[k], P = S.pet || { k: null, own: [], t: now() };
    if (!P.own.includes(k)) {
      if (d.gift) return 'Это подарок из-под ёлки';
      if (level().lvl < d.lvl) return t('🔒 {} ур.', d.lvl);
      if (S.coins < d.price) return 'Не хватает монет';
      S.coins -= d.price; P.own.push(k);
    }
    if (!P.k) P.t = now(); // пока питомца не было, он ничего не искал
    P.k = k; S.pet = P; return done();
  },
  petGift() {
    if (!petReady()) return 'Ещё ищет';
    let [k, n] = petFind();
    if (k === 'coins') gain(n, 2);
    else { n = Math.min(n, bagCap() - bagCount()); if (n <= 0 || slotFor(S.bag, k) < 0) return 'Рюкзак полон — выложите добычу дома'; addTo(S.bag, k, n, n * RES[k].price); gain(0, 2); }
    S.pet.t = now(); bump('pet'); done(); return { k, n };
  },
  // купить ещё одно животное; улучшить постройку
  animalBuy(i, id) {
    const it = int(i, id) && item(i, id), A = it && ANIMALS[it.type];
    if (!A || !isMine(i)) return 'Нельзя';
    if (animals(it) >= A.max) return 'Больше не поместится';
    if (S.coins < A.price) return 'Не хватает монет';
    S.coins -= A.price; it.n = animals(it) + 1; return done();
  },
  buildUp(i, id) {
    const it = int(i, id) && item(i, id), U = it && UPS[it.type];
    if (!U || !isMine(i)) return 'Нельзя';
    const L = bLv(it), price = U.price[L - 1];
    if (!price) return 'Уже лучший уровень';
    if (S.coins < price) return 'Не хватает монет';
    if (def(it).wine) wineSettle(it);
    S.coins -= price; it.lv = L + 1;
    if (def(it).wine && it.wq.length) it.wt = wineInfo(it).left;
    gain(0, 15); return done();
  },
  // выковать инструмент следующей ступени
  forge(i, id, k) {
    const e = forgeCheck(i, id, k); if (e) return e;
    const l = toolLv(k), xp = TOOL_XP[l]; for (const [g, n] of TOOLS[k].need[l]) takeGoods(g, n);
    S.tools = { ...S.tools, [k]: l + 1 }; train('smith', xp); bump('forge'); gain(0, xp); done(); return { k, lv: l + 1, xp };
  },
  // забрать готовое вино на склад дома
  wineTake(i, id) {
    if (!int(i, id)) return 'Нельзя';
    const it = item(i, id); if (!it || !def(it).wine || S.plots[i].owner !== 'me') return 'Нельзя';
    if (it.type === 'nursery') return crossTake(it);
    const w = wineSettle(it), got = Object.entries(it.wo).filter(([, n]) => n > 0);
    if (!got.length) return 'Пока ничего не готово';
    const free = S.store.filter(x => !x).length, need = got.filter(([k]) => !S.store.some(x => x && x.k === k)).length;
    if (need > free) return 'Склад дома полон — продайте что-нибудь';
    let xp = 0; for (const [k, n] of got) { addTo(S.store, k, n, n * RES[k].price); xp += WINE[k].xp * n; }
    if (it.type === 'smithy') { train('smith', xp); bump('smith'); }
    if (it.type === 'cheesery') { train('cook', xp); bump('cheese'); }
    it.wo = {}; gain(0, xp); bump('harvest'); done(); return { got, xp };
  },
  // принести на стройку k до n штук g (или серебра): сколько есть и сколько ещё нужно
  townGive(k, g, n) {
    const P = own(PROJECTS, k) && PROJECTS[k], need = P && P.need.find(q => q[0] === g); if (!need || g === 'work' || !int(n) || n < 1) return 'Нельзя';
    S.town ??= {}; const T = S.town[k] ??= { have: {}, by: {} }; if (T.done) return 'Уже построено';
    const left = need[1] - (T.have[g] || 0), coins = g === 'coins'; n = Math.min(n, left, coins ? Math.floor(S.coins) : haveGoods(g));
    if (left <= 0) return 'Этого уже хватает';
    if (n < 1) return coins ? 'Не хватает монет' : t('Не хватает: {}', t(goodsInfo(g).name));
    if (coins) S.coins -= n; else takeGoods(g, n);
    const v = coins ? n : rawPrice(g) * n, xp = Math.max(1, Math.round(v * .05)), me = 'u' + (net.uid || 1);
    T.have[g] = (T.have[g] || 0) + n; T.by[me] = Math.round((T.by[me] || 0) + v);
    siteCheck(P, T); bump('town'); gain(0, xp); done(); return { n, g, xp, ready: !!T.done };
  },
  // поработать на стройке руками; урок в школе; сеанс в доме культуры; вклад в сберкассе
  townWork(k) {
    const P = own(PROJECTS, k) && PROJECTS[k], need = P && P.need.find(q => q[0] === 'work'); if (!need) return 'Нельзя';
    S.town ??= {}; const T = S.town[k] ??= { have: {}, by: {} }; if (T.done) return 'Уже построено'; if ((T.have.work || 0) >= need[1]) return 'Этого уже хватает'; if (!workLeft()) return 'На сегодня хватит — приходите завтра';
    S.tw = { d: today(), n: WORK_DAY - workLeft() + 1 }; const me = 'u' + (net.uid || 1); T.have.work = (T.have.work || 0) + 1; T.by[me] = (T.by[me] || 0) + WORK_VAL; siteCheck(P, T);
    gain(0, 2); done(); return { xp: 2, more: !T.done && T.have.work < need[1] && workLeft() > 0, ready: !!T.done };
  },
  lesson(k) {
    if (!built('school') || !own(SKILLS, k)) return 'Нельзя'; if (S.ls === today()) return 'На сегодня хватит — приходите завтра';
    S.ls = today(); train(k, LESSON); done(); return { k };
  },
  clubShow() {
    if (!built('club')) return 'Нельзя'; if (!isNight(now())) return 'Сеанс начнётся вечером';
    const T = S.town.club, d = nightOf(now()), me = 'u' + (net.uid || 1); if (T.show?.d !== d) T.show = { d, by: [] }; if (T.show.by.includes(me)) return 'Этот фильм вы уже посмотрели';
    T.show.by.push(me); const F = filmNow(), min = Math.min(30, 5 + T.show.by.length * 5); cheer(F[2], min); done(); return { k: F[2], min };
  },
  bankPut(n) {
    if (!built('bank') || !int(n) || n < 1) return 'Нельзя'; if (S.coins < n) return 'Не хватает монет'; const c = depNow(); if (c + n > DEP_MAX) return 'Больше в сберкассу не положить';
    S.coins -= n; S.dep = { c: c + n, t: now() }; done(); return { n };
  },
  // пожарная часть: облить горящий дом, получить награду за потушенный
  douse() {
    const f = fireNow(); if (!f?.on) return 'Пожара нет'; const T = S.town.fire, me = 'u' + (net.uid || 1); if (T.c?.s !== f.s) T.c = { s: f.s, n: 0, by: {} };
    T.c.n++; T.c.by[me] = (T.c.by[me] || 0) + 1; gain(FIRE_PAY, 2); done(); return { coins: FIRE_PAY, n: T.c.n, out: T.c.n >= FIRE_NEED };
  },
  fireThanks() { const f = fireNow(); if (f?.prize == null) return 'Нельзя'; S.fr = f.prize; S.frn = (S.frn || 0) + 1; gain(FIRE_THANKS, 15); done(); return { coins: FIRE_THANKS, n: S.frn }; },
  // больница: отвар для сегодняшнего больного
  heal() {
    if (!built('hospital')) return 'Нельзя'; const P = patientNow(), id = NEIGHBORS[P.w].id; if (P.ok) return 'На сегодня хватит — приходите завтра'; if (P.need.some(([k, n]) => haveGoods(k) < n)) return 'Пока не хватает товара';
    const coins = Math.round(P.need.reduce((a, [k, n]) => a + rawPrice(k) * n, 0) * 2 / 5) * 5 + 40; for (const [k, n] of P.need) takeGoods(k, n); S.hl = P.d; S.hn = (S.hn || 0) + 1; const pal = isPal(id) ? palAdd(id, 8) : null; gain(coins, 15); done(); return { coins, pal, w: P.w };
  },
  bankTake() { const c = depNow(); if (!built('bank') || !c) return 'Нельзя'; S.coins += c; S.dep = null; done(); return { c }; },
  // зимние забавы: снежинка с катка, спуск с горки, попадание снежком; первые за день дают снежинки
  iceFlake(k) {
    if (!holiday(now())) return 'Зима закончилась'; if (!int(k) || k < 0 || k >= FLAKES) return 'Нельзя';
    const w = winterDay(); if (w.sk >> k & 1) return 'Нельзя'; w.sk |= 1 << k; const all = w.sk === (1 << FLAKES) - 1; gain(all ? 55 : 5, 2); const g = flakeAdd(); done(); return { ...g, all };
  },
  slide() {
    if (!holiday(now())) return 'Зима закончилась';
    const w = winterDay(); bump('slide'); if (w.sl >= RIDES) { done(); return { k: null }; } w.sl++; gain(0, 4); const g = flakeAdd(); done(); return g;
  },
  snowball() {
    if (!holiday(now())) return 'Зима закончилась';
    const w = winterDay(); bump('snowball'); if (w.sb >= BALLS) { done(); return { k: null }; } w.sb++; gain(0, 2); const g = flakeAdd(); done(); return g;
  },
  // дружба с жителями: поговорить (раз в день даёт просьбу), подарить, выполнить просьбу, взять гостинец, позвать полить
  friendHi(id) {
    if (!isPal(id)) return 'Нельзя'; const f = palOf(id), d = today(); if (f.h === d) return { old: true };
    f.h = d; if (f.qd !== d) f.q = { ...wishFor(id, d, level().lvl, orderPool()), d }; const r = palAdd(id, PTS.hi); done(); return r;
  },
  friendGift(id, k) {
    if (!isPal(id) || !isGoods(k)) return 'Нельзя'; const f = palOf(id); if (f.g === today()) return 'Сегодня вы уже дарили подарок';
    if (haveGoods(k) < 1) return t('Не хватает: {}', t(goodsInfo(k).name));
    takeGoods(k, 1); const q = tasteOf(id, k); f.g = today(); f.k = { ...f.k, [k]: q }; bump('gift'); gain(0, 5); const r = palAdd(id, PTS.gift[q]); done(); return { ...r, q };
  },
  friendAsk(id) {
    if (!isPal(id)) return 'Нельзя'; const f = palOf(id), q = f.q; if (!q) return 'Нельзя'; if (haveGoods(q.k) < q.n) return 'Пока не хватает товара';
    takeGoods(q.k, q.n); f.q = null; f.qd = today(); bump('wish'); gain(q.c, 10); const r = palAdd(id, PTS.ask); done(); return { ...r, c: q.c };
  },
  friendBox(id) {
    if (!isPal(id)) return 'Нельзя'; const f = palOf(id); if (heartsOf(f.p) < 4) return 'Нельзя'; if (f.b === today()) return 'Новый гостинец — завтра';
    const [k, n] = PALS[id].box; if (!addTo(S.store, k, n, Math.round(rawPrice(k) * n))) return 'Склад дома полон — продайте что-нибудь';
    f.b = today(); done(); return { k, n };
  },
  friendHelp(id) {
    if (!isPal(id)) return 'Нельзя'; const f = palOf(id); if (heartsOf(f.p) < 5) return 'Нельзя'; if (f.w === today()) return 'Сегодня друг уже помогал'; const beds = [];
    S.plots.forEach((p, i) => { if (isMine(i)) for (const it of p.items || []) if (def(it).bed && it.crop && !it.crop.w && !ready(i, it)) { it.crop.t -= Math.round(growTime(i, it) * 1000 * HELP_CUT); it.crop.w = 1; beds.push([i, it.id]); } });
    if (!beds.length) return 'Поливать пока нечего'; f.w = today(); done(); return { n: beds.length, beds: beds.slice(0, 5) };
  },
  // клад: раскопать место j на карте; друг вычёркивает одно пустое место
  treasureDig(j) {
    const T = S.tr, m = T?.m; if (!m || !int(j) || j < 0 || j > 2 || m.x[j]) return 'Нельзя'; if (j !== m.k) { m.x[j] = 1; gain(0, 5); done(); return { miss: true }; }
    const L = lootOf(uidN(), T.q + T.n * 7919); T.n++; T.m = null; let coins = L.coins; const got = L.got.filter(([k, n]) => addTo(S.store, k, n, n * RES[k].price) || (coins += n * RES[k].price, false)); // нет места — монетами
    const P = TREASURE_PRIZES.find(p => p[0] === T.n); if (P) { const [, kind, k] = P; if (kind === 'wear' && !S.owned.includes(k)) S.owned.push(k); if (kind === 'won') S.won = { ...S.won, [k]: (S.won?.[k] || 0) + 1 }; if (kind === 'pet' && !S.pet?.own.includes(k)) { S.pet ??= { k: null, own: [], t: now() }; S.pet.own.push(k); } }
    const next = mapReady(); bump('treasure'); gain(coins, 40); done(); return { coins, got, n: T.n, gift: P?.[2] || null, next };
  },
  // велосипед: купить, перекрасить, прицепить тележку побольше, сесть или поставить
  bikeBuy(c) {
    if (S.bk || !own(BIKE_COLORS, c)) return 'Нельзя'; if (level().lvl < BIKE.lvl) return 'Рановато — подрастите уровень'; if (S.coins < BIKE.price) return 'Не хватает монет';
    S.coins -= BIKE.price; S.bk = { c, t: 0, on: 1 }; gain(0, 30); done(); return { c };
  },
  bikePaint(c) {
    if (!S.bk || !own(BIKE_COLORS, c) || S.bk.c === c) return 'Нельзя'; if (S.coins < BIKE.paint) return 'Не хватает монет';
    S.coins -= BIKE.paint; S.bk = { ...S.bk, c }; done(); return { c };
  },
  bikeCart() {
    const C = S.bk && CARTS[S.bk.t + 1]; if (!C) return 'Нельзя'; if (level().lvl < C.lvl) return 'Рановато — подрастите уровень'; if (S.coins < C.price) return 'Не хватает монет';
    S.coins -= C.price; S.bk = { ...S.bk, t: S.bk.t + 1 }; gain(0, 20 * S.bk.t); done(); return { t: S.bk.t };
  },
  bikeOn() { if (!S.bk) return 'Нельзя'; S.bk = { ...S.bk, on: S.bk.on ? 0 : 1 }; done(); return { on: S.bk.on }; },
  // праздник: находка на улице, забава на поляне, угощение
  festFind(i) {
    const e = festNow(); if (!e || !int(i) || i < 0 || i >= FINDS || e.h >> i & 1) return 'Нельзя'; S.fe = { ...e, h: e.h | 1 << i };
    const all = S.fe.h === (1 << FINDS) - 1, coins = all ? 105 : 5, k = 1 + (all ? ALL : 0), gift = festAdd(k); gain(coins, all ? 23 : 3); done(); return { k, coins, all, gift };
  },
  festFun() {
    const e = festNow(); if (!e) return 'Праздник закончился'; if (e.f >= FUNS) return 'На сегодня хватит — приходите завтра';
    const k = funPts(uidN(), now(), e.f); S.fe = { ...e, f: e.f + 1 }; const gift = festAdd(k); gain(k * 15, 5); done(); return { k, coins: k * 15, gift };
  },
  festTreat() {
    const e = festNow(), F = festAt(now()); if (!e) return 'Праздник закончился'; if (e.t) return 'На сегодня хватит — приходите завтра'; const d = FESTS[F.k].treat;
    if (!addTo(S.store, d, 2, 2 * RES[d].price)) return 'Склад дома полон — продайте что-нибудь'; S.fe = { ...e, t: 1 }; const gift = festAdd(TREAT); gain(0, 5); done(); return { k: TREAT, d, gift };
  },
  // железная дорога: погрузить n штук в свой вагон, забрать выручку, купить или расширить вагон, билет, покупка в городке, монетка в фонтан
  railLoad(j, k, n) {
    const L = railNow(), cap = int(j) && CAPS[L.m[j]]; if (!cap || L.w[j] || !int(n) || n < 1 || n > cap) return 'Нельзя'; if (haveGoods(k) < n) return 'Пока не хватает товара';
    const hot = railHot().includes(k), c = Math.max(1, Math.round(takeGoods(k, n) * (hot ? HOT : MULT))); L.w[j] = { k, n, c, r: nextRun(now()) }; S.rl = L; done(); return { k, n, c, hot };
  },
  railTake(j) {
    const L = railNow(), w = int(j) && L.w[j]; if (!w) return 'Нельзя'; if (now() < backAt(w.r)) return 'Вагон ещё в пути';
    L.w[j] = null; L.n++; S.rl = L; const xp = 6 + level().lvl; let gift = null; const P = RAIL_PRIZES.find(p => p[0] === L.n); if (P) { gift = P[2]; award(P[1], gift); }
    gain(w.c, xp); done(); return { ...w, xp, gift };
  },
  railWagon(j) {
    const L = railNow(); if (!int(j) || j < 0 || j > L.m.length || j >= WAGONS.length) return 'Нельзя'; const nw = j === L.m.length, lv = nw ? 0 : L.m[j] + 1; if (lv >= CAPS.length || L.w[j]) return 'Нельзя';
    const p = nw ? WAGONS[j] : CAP_COST[lv]; if (S.coins < p) return 'Не хватает монет'; S.coins -= p; L.m[j] = lv; L.w[j] = null; S.rl = L; done(); return { j, cap: CAPS[lv] };
  },
  railTrip() {
    if (!atStation(now())) return 'Поезд уже ушёл'; if (S.coins < TICKET) return 'Не хватает монет'; const L = railNow(); S.coins -= TICKET; L.tr++; S.rl = L; done(); return { ok: 1 };
  },
  townBuy(s, k, n) {
    if (!own(SHOPS, s) || !int(n) || n < 1) return 'Нельзя'; const g = shopGoods(s, now()).find(q => q[1] === k); if (!g) return 'Нельзя';
    const L = railNow(), d = Math.floor(now() / DAY); if (L.d !== d) { L.d = d; L.b = {}; } if ((L.b[k] || 0) + n > g[3]) return 'Нельзя'; const p = g[2] * n; if (S.coins < p) return 'Не хватает монет';
    if (g[0] === 'res') { if (!addTo(S.store, k, n, n * RES[k].price)) return 'Склад дома полон — продайте что-нибудь'; } else award('won', k);
    S.coins -= p; L.b[k] = (L.b[k] || 0) + n; S.rl = L; done(); return { k, n, p };
  },
  townWish() {
    const L = railNow(); if (L.wd === today()) return 'На сегодня хватит — приходите завтра'; if (S.coins < 1) return 'Не хватает монет';
    const k = Object.keys(BUFFS)[Math.floor(trRnd(uidN(), Math.floor(now() / 864e5), 51) * 4)]; S.coins -= 1; L.wd = today(); S.rl = L; cheer(k, 15); done(); return { k, min: 15 };
  },
  // теплоход: список грузов рейса, погрузка (сколько есть), покупка
  shipCall() {
    const t = now(), v = voyage(t); if (!docked(t)) return 'Теплоход уже ушёл'; if (S.sh?.v === v) return null;
    S.sh = { n: 0, ...S.sh, v, o: cargoFor(uidN(), v, level().lvl, orderPool()), b: {} }; save(); emit('change'); return null;
  },
  // кафе: поставить блюдо в меню, забрать обратно, забрать выручку
  cafePut(k, n) {
    if (!own(DISHES, k) || !int(n) || n < 1) return 'Нельзя'; const c = cafeNow(), x = c.m.find(q => q.k === k); if (!x && c.m.length >= cafeSlots(cafeLvl(c.n))) return 'В меню больше нет места';
    n = Math.min(n, haveGoods(k), CAFE_STACK - (x?.n || 0)); if (n < 1) return x?.n >= CAFE_STACK ? 'В меню больше нет места' : 'Пока не хватает товара';
    takeGoods(k, n); if (x) x.n += n; else c.m.push({ k, n }); S.cf = c; done(); return { k, n };
  },
  cafeBack(k) {
    const c = cafeNow(), i = c.m.findIndex(q => q.k === k); if (i < 0) return 'Нельзя'; if (!addTo(S.store, k, c.m[i].n, c.m[i].n * RES[k].price)) return 'Склад дома полон — продайте что-нибудь'; c.m.splice(i, 1); S.cf = c; done(); return {};
  },
  cafeCash() {
    const c = cafeNow(), q = c.g || 0; if (!c.cash) return 'Нельзя'; const coins = c.cash, was = cafeLvl(c.n - q), lvl = cafeLvl(c.n); c.cash = c.g = 0; S.cf = c; train('cook', q * 2); gain(coins, q * 3); done(); return { coins, g: q, lvl, up: lvl > was };
  },
  // дачники: принять, угостить, проводить
  daTake(g, h) {
    if (!isGuest(g)) return 'Нельзя'; const a = daAsk().find(x => x.g === g && x.h === h); if (!a) return 'Гость уже передумал'; const pi = daFree(); if (pi < 0) return 'Все комнаты заняты';
    const D = daNow(), q = daSlot(now()), t = now(); if (D.u.q !== q) D.u = { q, g: [] }; D.u.g.push(g); D.s.push({ g, pi, t, h, w: a.w, f: 0, l: a.l }); D.all++; S.da = D;
    const p = S.plots[pi]; p.dg = [...(p.dg || []).filter(x => x.g !== g), { g, t, e: t + h * 3600e3 }]; done(); return { g, pi };
  },
  daServe(g) {
    const st = daNow().s.find(x => x.g === g); if (!st || st.f) return 'Нельзя'; const [, k, n] = st.w.find(x => x[0] === 'g'); if (haveGoods(k) < n) return 'Пока не хватает товара';
    takeGoods(k, n); st.f = 1; done(); return { k, n };
  },
  daPay(g) {
    const D = daNow(), i = D.s.findIndex(x => x.g === g), st = D.s[i]; if (!st) return 'Нельзя'; if (now() < daEnd(st)) return 'Гость ещё отдыхает';
    const stars = starsOf(daOk(st)), coins = daPayOf(st, stars), xp = xpOf(st, stars), was = hostLvl(D.n), v = D.v[g] || [0, 0]; D.s.splice(i, 1); D.v[g] = [v[0] + 1, v[1] + (stars === 5 ? 1 : 0)];
    let prize = null, gift = null; if (stars >= 4) { D.n++; prize = HOST_PRIZES.find(p => p[0] === D.n)?.[1] || null; if (prize) award('won', prize); }
    if (stars === 5 && st.h >= 3) { const [k, n] = CAST[g].gift; if (addTo(S.store, k, n, Math.round(n * rawPrice(k)))) gift = [k, n]; }
    D.log = [{ g, s: stars, c: coins, n: v[0] }, ...D.log].slice(0, 6); S.da = D; const p = S.plots[st.pi]; if (p?.dg) { p.dg = p.dg.filter(x => x.g !== g); if (!p.dg.length) delete p.dg; }
    gain(coins, xp); done(); return { g, pi: st.pi, stars, coins, xp, gift, prize, lvl: hostLvl(D.n), up: hostLvl(D.n) > was, n: v[0] };
  },
  shipLoad(j) {
    const t = now(), H = S.sh; if (!docked(t) || H?.v !== voyage(t)) return 'Теплоход уже ушёл'; const o = int(j) && H.o[j]; if (!o || o.f >= o.n) return 'Нельзя';
    const n = Math.min(o.n - o.f, haveGoods(o.k)); if (!n) return 'Пока не хватает товара';
    takeGoods(o.k, n); o.f += n; let coins = n * o.c, xp = 1; const full = o.f >= o.n; let gift = null, all = 0;
    if (full) {
      coins += cargoBonus(o); xp += 8 + level().lvl * 2; H.n++; bump('cargo');
      const P = SHIP_PRIZES.find(p => p[0] === H.n); if (P) { gift = P[2]; award(P[1], gift); }
      if (H.o.every(q => q.f >= q.n)) { all = 100 + level().lvl * 20; coins += all; }
    }
    gain(coins, xp); done(); return { k: o.k, n, coins, xp, full, gift, all };
  },
  shipBuy(k, n) {
    const t = now(), v = voyage(t), H = S.sh; if (!docked(t) || H?.v !== v) return 'Теплоход уже ушёл'; if (!int(n) || n < 1) return 'Нельзя';
    const G = shipGoods(v), g = G.goods.find(q => q[0] === k), T = G.thing[1] === k ? G.thing : null; if (!g && !T) return 'Нельзя';
    const had = H.b[k] || 0, sum = (g ? g[1] : T[2]) * n; if (had + n > (g ? g[2] : 1) || T?.[0] === 'wear' && S.owned.includes(k)) return 'Нельзя'; if (S.coins < sum) return 'Не хватает монет';
    if (g) { if (!addTo(S.store, k, n, n * RES[k].price)) return 'Склад дома полон — продайте что-нибудь'; } else award(T[0], k);
    S.coins -= sum; H.b[k] = had + n; done(); return { k, n, sum };
  },
  treasureHint(id) {
    const m = S.tr?.m; if (!isPal(id) || heartsOf(palOf(id).p) < 1 || !m || m.h) return 'Нельзя';
    const L = mapLeft(m).filter(j => j !== m.k); if (!L.length) return 'Нельзя'; m.x[L[0]] = 2; m.h = 1; done(); return { j: L[0] };
  },
  // снеговик: скатать следующий ком, нарядить
  snowRoll(i, id) {
    const it = int(i, id) && item(i, id); if (it?.type !== 'snowman' || !isMine(i) || it.sg == null) return 'Нельзя'; if (!holiday(now())) return 'Зима закончилась';
    it.sg++; const full = it.sg >= 3; if (full) { delete it.sg; bump('snowman'); gain(0, 8); } done(); return { full };
  },
  snowDress(i, id, h, s, f) {
    const it = int(i, id) && item(i, id); if (it?.type !== 'snowman' || !isMine(i) || it.sg != null || !int(h, s, f) || h < 0 || h >= SM_HATS.length || s < 0 || s >= SM_SCARF.length || f < 0 || f >= SM_FACES.length) return 'Нельзя';
    it.sm = [h, s, f]; return done();
  },
  // музей: отдать находку на витрину и получить подарок за собранный зал
  museumGive(k) {
    const z = Object.keys(HALLS).find(h => HALLS[h].give && HALLS[h].k.includes(k)); if (!z) return 'Нельзя';
    if (hasEx(S, k)) return 'Уже на витрине'; if (haveGoods(k) < 1) return t('Не хватает: {}', t(goodsInfo(k).name));
    takeGoods(k, 1); (S.mz ??= { got: {}, done: [] }).got[k] = now(); const xp = RARE.has(k) ? 40 : 10; bump('museum'); gain(0, xp); done(); return { k, xp };
  },
  museumPrize(z) {
    if (typeof z !== 'string' || !own(HALLS, z) || S.mz?.done?.includes(z) || !hallFull(S, z)) return 'Нельзя';
    S.mz ??= { got: {}, done: [] }; S.mz.done.push(z); const all = S.mz.done.length === Object.keys(HALLS).length, p = HALLS[z].prize;
    S.won = { ...S.won, [p]: (S.won?.[p] || 0) + 1 }; gain(300 + (all ? 1000 : 0), 60); done(); return { p, coins: 300 + (all ? 1000 : 0), all };
  },
  // почта: забрать вложение (деньги — в кошелёк, товар — на склад дома), удалить письмо, отметить прочитанным
  mailTake(id) {
    if (!int(id)) return 'Нельзя';
    const m = (S.mail || []).find(x => x.id === id); if (!m) return 'Нет такого письма';
    if (!m.coins && !m.g) return 'Во вложении ничего нет';
    if (m.g && !addTo(S.store, m.g.k, m.g.n, m.g.c)) return 'Склад дома полон — продайте что-нибудь';
    S.coins += m.coins || 0; const got = { coins: m.coins || 0, g: m.g }; m.coins = 0; m.g = null; m.r = 1;
    emit('change'); save(); return got;
  },
  mailDel(id) {
    if (!int(id)) return 'Нельзя';
    const i = (S.mail || []).findIndex(x => x.id === id); if (i < 0) return 'Нет такого письма';
    if (S.mail[i].coins || S.mail[i].g) return 'Сначала заберите вложение';
    S.mail.splice(i, 1); emit('change'); save(); return null;
  },
  mailRead() { let n = 0; for (const m of S.mail || []) if (!m.r) { m.r = 1; n++; } if (n) { emit('change'); save(); } return null; },
  // дом: завести обстановку, купить, переставить, продать мебель
  homeInit() { if (S.home?.items) return null; ensureHome(); emit('change'); save(); return null; },
  furnBuy(type, x, z, r, f = 0) {
    const M = parseMy(type); if (M) { // своя вещь: из готовых — в комнату
      if (!M.furn || !S.mk?.includes(type) || !int(x, z, r, f) || f < 0 || r < 0 || r > 3) return 'Нельзя'; const H = ensureHome(), it = { id: H.nid++, type: M.furn, my: type, x, z, r }; if (f) it.f = f;
      if (!homeFits(H.items, it)) return 'Здесь не помещается'; S.mk.splice(S.mk.indexOf(type), 1); H.items.push(it); emit('change'); save(); return null;
    }
    if (!own(FURN, type) || !int(x, z, r, f) || f < 0 || r < 0 || r > 3) return 'Нельзя';
    const d = FURN[type], H = ensureHome();
    if (level().lvl < d.lvl) return t('Откроется на {} уровне', d.lvl);
    if (d.won && wonLeft(type) < 1) return 'Нельзя';
    if (S.coins < d.price) return 'Не хватает монет';
    const it = { id: H.nid++, type, x, z, r }; if (f) it.f = f;
    if (!homeFits(H.items, it)) return 'Здесь не помещается';
    S.coins -= d.price; H.items.push(it); emit('change'); save(); return null;
  },
  furnMove(id, x, z, r) {
    if (!int(id, x, z, r) || r < 0 || r > 3) return 'Нельзя';
    const H = ensureHome(), it = H.items.find(o => o.id === id); if (!it) return 'Нет предмета';
    if (!homeFits(H.items, { ...it, x, z, r }, id)) return 'Здесь не помещается';
    Object.assign(it, { x, z, r }); emit('change'); save(); return null;
  },
  furnSell(id) {
    if (!int(id)) return 'Нельзя';
    const H = ensureHome(), i = H.items.findIndex(o => o.id === id); if (i < 0) return 'Нет предмета';
    const o = H.items[i];
    if (o.box?.some(Boolean)) return 'Сначала освободите сундук';
    if (o.job) return 'Сначала заберите сделанное';
    if (o.my) { if ((S.mk || []).length >= MY_CAP) return 'Готовых вещей слишком много — продайте часть'; H.items.splice(i, 1); (S.mk ??= []).push(o.my); emit('change'); save(); return null; }
    H.items.splice(i, 1); S.coins += Math.floor(FURN[o.type].price / 2); emit('change'); save(); return null;
  },
  // камин и печь: полено из рюкзака или со склада — огонь на 10 минут (подкинуть — до получаса)
  fireUp(id) {
    if (!int(id)) return 'Нельзя';
    const it = homeItem(id); if (!it || !FURN[it.type].fire) return 'Нельзя';
    const left = burning(it) ? it.fire - now() : 0;
    if (left > (FIRE_MAX - FIRE_TIME) * 1000) return 'Дров и так хватит надолго';
    if (haveGoods('logs') < 1) return 'Нужно полено 🪵 — нарубите дров';
    takeGoods('logs', 1); it.fire = now() + left + FIRE_TIME * 1000; gain(0, 1);
    emit('change'); save(); return { left: Math.round((it.fire - now()) / 1000) };
  },
  // станок: начать работу r (сырьё забирается сразу) и забрать готовое на склад дома
  // на кухне — сразу n порций; блюдо стоит дороже, если продукты были дорогие
  // своя вещь: станок f делает my ('~вид.цвет.второй.узор'); продать i-ю из готовых
  makeMy(f, my) {
    const it = int(f) && homeItem(f), M = parseMy(my); if (!it || !M || M.at !== it.type) return 'Нельзя'; if (it.job) return 'Станок занят';
    for (const [k, q] of M.need) if (haveGoods(k) < q) return t('Не хватает: {}', t(goodsInfo(k).name)); for (const [k, q] of M.need) takeGoods(k, q);
    it.job = { my, t: now() }; emit('change'); save(); return null;
  },
  sellMy(i) {
    const id = int(i) && S.mk?.[i], M = id && parseMy(id); if (!M) return 'Нельзя'; if (M.slot && S.wear[M.slot] === id && S.mk.filter(q => q === id).length < 2) return 'Сначала снимите';
    const w = wishNow(), m = w ? wishMul(w, M) : 1, c = Math.round(myWorth(M) * m); S.mk.splice(i, 1); if (m > 1) S.mkw = Math.floor(now() / DAY); gain(c, 0); done(); return { id, c, m };
  },
  craft(id, r, n = 1) {
    if (!int(id, r, n)) return 'Нельзя';
    const it = homeItem(id), rc = it && CRAFT[it.type]?.[r]; if (!rc) return 'Нельзя';
    if (rc.grill) return 'Нельзя';
    const cook = !!FURN[it.type].cook; if (n < 1 || n > (cook ? COOK_MAX : 1)) return 'Нельзя';
    if (it.job) return cook ? 'Плита занята' : 'Станок занят';
    if (rc.fire && !stoveLit()) return 'Растопите русскую печь';
    for (const [k, q] of rc.need) if (haveGoods(k) < q * n) return t('Не хватает: {}', t(goodsInfo(k).name));
    let c = 0; for (const [k, q] of rc.need) c += takeGoods(k, q * n);
    it.job = cook ? { r, t: now(), n, c: Math.max(RES[rc.k].price * n, Math.round(c * 1.25)) } : { r, t: now() }; emit('change'); save(); return null;
  },
  craftTake(id) {
    if (!int(id)) return 'Нельзя';
    const it = homeItem(id); if (!it?.job) return 'Нечего забрать';
    if (craftProgress(it) < 1) return 'Ещё не готово';
    if (it.job.my) { const M = myRec(it), id = it.job.my; if ((S.mk ??= []).length >= MY_CAP) return 'Готовых вещей слишком много — продайте часть'; S.mk.push(id); S.mkn = (S.mkn || 0) + 1; it.job = null; train(CRAFT_SKILL[it.type], M.xp); gain(0, M.xp); bump('craft'); done(); return { my: id, n: 1, xp: M.xp }; }
    const rc = CRAFT[it.type][it.job.r], n = it.job.n || 1, xp = rc.xp * n;
    if (!addTo(S.store, rc.k, n, it.job.c || RES[rc.k].price)) return 'Склад дома полон — продайте что-нибудь';
    const sk = CRAFT_SKILL[it.type]; if (sk) train(sk, xp); if (FURN[it.type].cook) bump('cook');
    it.job = null; gain(0, xp); bump('craft'); done(); return { k: rc.k, n, xp };
  },
  // съесть блюдо из ячейки рюкзака или склада: прибавка на время, повторная еда продлевает
  eat(b, i) {
    const a = box(b), x = a && int(i) && a[i], d = x && own(DISHES, x.k) && DISHES[x.k]; if (!d) return 'Нельзя';
    const t0 = Math.max(now(), S.food?.[d.buff] || 0), end = t0 + d.min * 60e3;
    if (t0 > now() && end - now() > BUFF_MAX * 60e3) return 'Уже сыты — попробуйте позже';
    x.c -= Math.round(x.c / x.n); if (!--x.n) a[i] = null;
    S.food = { ...S.food, [d.buff]: end }; bump('eat'); done(); return { k: x.k, buff: d.buff, min: d.min };
  },
  // баня и японский сад: после отдыха — прибавка, раз в REST; k: null — отдохнули просто так
  relax(i, id) {
    const it = int(i, id) && item(i, id), R = it && own(RELAX, it.type) && RELAX[it.type]; if (!R) return 'Нельзя';
    if ((S.rx?.[it.type] || 0) > now() - REST) return { k: null };
    S.rx = { ...S.rx, [it.type]: now() }; cheer(R.buff, R.min); done(); return { k: R.buff, min: R.min };
  },
  // ночной гость: лису прогнать (обронит серебро), ёжика погладить (поделится находкой), сову послушать (опыт быстрее)
  critter(k) {
    if (!visitors().some(q => q.k === k)) return 'Никого нет';
    const n = nightOf(now()), L = level().lvl, xp = k === 'fox' ? 10 : 6, out = { k, xp };
    if (k === 'fox') out.coins = 40 + L * 6;
    else if (k === 'owl') { cheer('xp', 10); out.min = 10; }
    else { const ks = wildKinds(now()).filter(q => !WILD[q].rare); out.g = ks[n % ks.length]; out.n = 2; if (slotFor(S.store, out.g) < 0) return 'Склад дома полон — продайте что-нибудь'; addTo(S.store, out.g, out.n, out.n * RES[out.g].price); }
    S.nt = { n, got: [...(S.nt?.n === n ? S.nt.got : []), k] }; (S.mz ??= { got: {}, done: [] }).got[k] ??= now(); bump('night'); gain(out.coins || 0, xp); done(); return out;
  },
  // обсерватория ночью: собранное созвездие (fall = 0) и пойманная звезда (1), каждое — раз за ночь
  star(i, id, fall) {
    const it = int(i, id) && item(i, id); if (it?.type !== 'observatory' || (fall !== 0 && fall !== 1)) return 'Нельзя';
    if (!isNight(now())) return 'Звёзды видно ночью';
    const n = nightOf(now()); if (S.sk?.n !== n) S.sk = { n };
    if (fall) { if (S.sk.fall) return { k: null }; S.sk.fall = 1; cheer('xp', 15); done(); return { k: 'xp', min: 15 }; }
    if (S.sk.sky) return { k: null };
    S.sk.sky = 1; const keys = Object.keys(CONSTS), k = keys[n % keys.length], first = !(S.cons || []).includes(k); if (first) S.cons = [...(S.cons || []), k];
    const all = first && S.cons.length === keys.length, coins = (first ? 200 : 30) + (all ? 1500 : 0), xp = first ? 40 : 8; gain(coins, xp); done(); return { coins, xp, first, all };
  },
  // голубятня: голуби облетели двор и принесли находку из леса, раз в REST
  doves(i, id) {
    const it = int(i, id) && item(i, id); if (it?.type !== 'dovecote' || S.plots[i].owner !== 'me') return 'Нельзя';
    if ((S.rx?.dovecote || 0) > now() - REST) return { k: null };
    const ks = wildKinds(now()), k = ks[Math.floor(now() / 36e5) % ks.length], n = WILD[k].rare ? 1 : 3; if (slotFor(S.store, k) < 0) return 'Склад дома полон — продайте что-нибудь';
    S.rx = { ...S.rx, dovecote: now() }; addTo(S.store, k, n, n * RES[k].price); done(); return { k, n };
  },
  // мангал: блюдо готовится сразу
  grill(i, id, k) {
    const it = int(i, id) && item(i, id), d = own(DISHES, k) && DISHES[k]; if (it?.type !== 'barbecue' || S.plots[i].owner !== 'me' || !d?.grill) return 'Нельзя';
    for (const [g, n] of d.need) if (haveGoods(g) < n) return t('Не хватает: {}', t(goodsInfo(g).name));
    if (slotFor(S.store, k) < 0) return 'Склад дома полон — продайте что-нибудь';
    for (const [g, n] of d.need) takeGoods(g, n);
    addTo(S.store, k, 1, RES[k].price); bump('cook'); train('cook', d.xp); gain(0, d.xp); done(); return { k, xp: d.xp };
  },
  // купить в магазине n штук товара k — в рюкзак
  buy(k, n) {
    const g = own(SHOP, k) && SHOP[k]; n = Math.floor(+n);
    if (!g || !(n >= 1 && n <= bagCap())) return 'Нельзя';
    const cost = g.buy * n;
    if (S.coins < cost) return 'Не хватает монет';
    if (bagCount() + n > bagCap() || slotFor(S.bag, k) < 0) return 'Рюкзак полон';
    S.coins -= cost; addTo(S.bag, k, n, n * RES[k].price); emit('change'); save(); return { n, cost };
  },
  // продать стопку из ячейки: box — 'bag' или 'store'
  sellSlot(b, i) {
    const a = box(b); if (!a || !int(i) || !a[i]) return 'Нечего продать';
    const c = a[i].c; a[i] = null; bump('sold'); gain(c, 0); done(); return { coins: c };
  },
  // переложить n штук из ячейки (fb, fi) в ячейку (tb, ti); ti = -1 — куда подойдёт; n не задано — всю стопку
  // в ту же вещь — сложить, в пустую — положить, на другую вещь целиком — поменять местами
  invMove(fb, fi, tb, ti, n) {
    const A = box(fb), B = box(tb); if (!A || !B || !int(fi) || !A[fi]) return 'Нельзя';
    const s = A[fi]; n = n == null ? s.n : Math.floor(+n);
    if (!(n >= 1 && n <= s.n)) return 'Нельзя';
    if (ti === -1) { ti = slotFor(B, s.k); if (B === A && ti === fi) ti = B.findIndex((x, j) => !x && j !== fi); }
    if (!int(ti) || ti < 0 || ti >= B.length) return tb === 'bag' ? 'Рюкзак полон' : 'Склад дома полон';
    if (A === B && fi === ti) return null;
    const d = B[ti], toBag = tb === 'bag' && fb !== 'bag', fromBag = fb === 'bag' && tb !== 'bag';
    if (d && d.k !== s.k) { // поменять местами
      if (n !== s.n) return 'Сюда не положить';
      if (toBag && bagCount() - d.n + s.n > bagCap()) return 'Рюкзак полон';
      if (fromBag && bagCount() - s.n + d.n > bagCap()) return 'Рюкзак полон';
      A[fi] = d; B[ti] = s; emit('change'); save(); return null;
    }
    if (toBag && bagCount() + n > bagCap()) return 'Рюкзак полон';
    const c = n === s.n ? s.c : Math.round(s.c * n / s.n);
    if (d) { d.n += n; d.c += c; } else B[ti] = { k: s.k, n, c };
    s.n -= n; s.c -= c; if (!s.n) A[fi] = null;
    emit('change'); save(); return null;
  },
  // разделить стопку пополам в свободную ячейку того же места
  split(b, i) {
    const a = box(b); if (!a || !int(i) || !a[i] || a[i].n < 2) return 'Нечего делить';
    const j = a.indexOf(null); if (j < 0) return 'Нет свободной ячейки';
    return act.invMove(b, i, b, j, Math.floor(a[i].n / 2));
  },
  // выложить всё из рюкзака на склад дома
  unload() {
    if (!bagCount()) return 'Рюкзак пуст';
    let left = 0;
    S.bag.forEach((x, i) => { if (x && addTo(S.store, x.k, x.n, x.c)) S.bag[i] = null; else if (x) left++; });
    emit('change'); save(); return left ? 'Склад дома полон' : null;
  },
  // продать всё со склада дома; возвращает { coins }
  sellStore() {
    const c = storeTotal(); if (!S.store.some(Boolean)) return 'Нечего продать';
    S.store = S.store.map(() => null); bump('sold'); gain(c, 0); done(); return { coins: c };
  },
  // гардероб: купить и надеть, надеть своё, снять
  wear(id) {
    const M = parseMy(id); if (M) { if (!M.slot || !S.mk?.includes(id)) return 'Нет такой вещи'; S.wear[M.slot] = id; emit('wear'); emit('change'); save(); return null; }
    if (!own(WEAR, id)) return 'Нет такой вещи';
    const w = WEAR[id];
    if (!S.owned.includes(id)) {
      if (w.fair) return 'Нельзя';
      if (w.gift) return 'Это подарок из-под ёлки';
      if (level().lvl < w.lvl) return t('Откроется на {} уровне', w.lvl);
      if (S.coins < w.price) return 'Не хватает монет';
      S.coins -= w.price; S.owned.push(id);
    }
    S.wear[w.slot] = id; emit('wear'); emit('change'); save(); return null;
  },
  // имя персонажа: его видят другие игроки над героем и на табличке участка
  rename(n) {
    if (typeof n !== 'string') return 'Нельзя';
    n = n.trim().replace(/\s+/g, ' ');
    if (!/^[\p{L}\d _.-]{2,20}$/u.test(n)) return 'Имя: от 2 до 20 букв или цифр';
    if (n === S.name) return null;
    S.name = n; emit('change'); save(); return null;
  },
  unwear(slot) {
    if (!own(SLOTS, slot)) return 'Нельзя';
    if (MUST_WEAR.has(slot)) return 'Без этого никак';
    delete S.wear[slot]; emit('wear'); emit('change'); save(); return null;
  },
  place(i, type, x, z, r) {
    if (!own(ITEMS, type) || !int(i, x, z, r) || r < 0 || r > 3) return 'Нельзя';
    const d = ITEMS[type], p = S.plots[i], town = isTown(i), price = town ? 0 : d.price;
    if (!editable(i)) return 'Это не ваш участок';
    if (d.cat === 'newyear' && !holiday(now())) return 'Нельзя';
    if (d.pub && !town) return 'Только для общественных участков';
    if (d.won && !town && wonLeft(type) < 1) return 'Нельзя';
    if (!town && level().lvl < d.lvl) return t('Откроется на {} уровне', d.lvl);
    if (d.unique && p.items.some(it => it.type === type)) return t('{} на участке уже есть', t(d.name));
    if (S.coins < price) return 'Не хватает монет';
    const it = { id: S.nid++, type, x, z, r };
    if (!canPlace(p.items, it)) return 'Здесь не помещается';
    if (d.prod) it.t = now(); if (type === 'snowman' && !town) it.sg = 0; // первый ком: дальше катать самому
    if (type === 'house') p.house = p.house || { ...START_HOUSE };
    S.coins -= price; p.items.push(it);
    if (!town) gain(0, Math.max(1, Math.round(d.price / 40)));
    if (!town && (d.cat === 'decor' || d.cat === 'shrubs')) bump('place_decor');
    return done();
  },
  move(i0, id, i1, x, z, r) {
    if (!int(i0, id, i1, x, z, r) || r < 0 || r > 3) return 'Нельзя';
    const it = item(i0, id);
    if (!it || !editable(i0) || !editable(i1) || isTown(i0) !== isTown(i1)) return 'Сюда нельзя';
    const p1 = S.plots[i1], d = def(it);
    if (i0 !== i1 && d.unique && p1.items.some(o => o.type === it.type)) return t('{} там уже есть', t(d.name));
    if (!canPlace(p1.items, { ...it, x, z, r }, it.id)) return 'Здесь не помещается';
    if (i0 !== i1 && it.type === 'guesthouse' && S.da?.s.some(x => x.pi === i0)) return 'В домике живёт гость';
    if (i0 !== i1) {
      S.plots[i0].items.splice(S.plots[i0].items.indexOf(it), 1); p1.items.push(it);
      if (it.type === 'house') { p1.house = S.plots[i0].house; S.plots[i0].house = null; }
    }
    Object.assign(it, { x, z, r });
    return done();
  },
  sell(i, id) {
    if (!int(i, id)) return 'Нельзя';
    const p = S.plots[i], it = item(i, id);
    if (!it || !editable(i)) return 'Нельзя';
    if (it.type === 'house' && !isTown(i)) return 'Дом продать нельзя — его можно переставить';
    if (it.type === 'guesthouse' && S.da?.s.some(x => x.pi === i)) return 'В домике живёт гость';
    if (it.v && isMine(i) && !addTo(S.store, it.v, 1, RES[it.v].price)) return 'Склад дома полон — продайте что-нибудь'; // сорт с клумбы — на склад
    p.items.splice(p.items.indexOf(it), 1);
    if (!isTown(i)) S.coins += Math.floor(def(it).price / 2);
    return done();
  },
  plant(i, id, k) {
    if (!own(CROPS, k)) return 'Нельзя';
    const it = item(i, id), c = CROPS[k];
    if (!it || !editable(i) || !def(it).bed) return 'Нельзя';
    if (it.crop) return 'Грядка уже засеяна';
    if (cropBed(c) !== def(it).bed) return t('{} здесь не растёт', t(c.name));
    const seed = isTown(i) ? 0 : c.seed;
    if (!isTown(i) && level().lvl < c.lvl) return t('{} — с {} уровня', t(c.name), c.lvl);
    if (S.coins < seed) return 'Не хватает монет на семена';
    S.coins -= seed; it.crop = { k, t: now() }; if ((!net.on || net.srv) && GOLD_FROM.includes(k) && Math.random() < GOLD_CHANCE) it.crop.g = 1; bump('plant'); // золотой виноград решает сервер, в одиночной игре — браузер
    train('garden', 1); S.lastCrop = k;
    return done();
  },
  // сбор у себя или помощь соседу; возвращает {coins, xp, icon} или строку-ошибку
  harvest(i, id) {
    if (!int(i, id)) return 'Нельзя';
    const it = item(i, id);
    if (!it || !ready(i, it)) return 'Ещё не поспело';
    const v = harvestValue(i, it), owner = S.plots[i].owner, key = def(it).bed ? cropKey(it) : it.type;
    if (owner === 'me' && slotFor(S.store, key) < 0) return 'Склад дома полон — продайте что-нибудь';
    if (isPlayer(owner)) return 'Этот урожай ждёт хозяина'; // у игроков не собирают — им поливают
    if (owner !== 'me') {
      if (S.plots[i].closed) return '🔒 Калитка закрыта — сосед не ждёт гостей';
      if (helpsLeft(owner) <= 0) return 'Сегодня вы уже помогли этому соседу';
      const h = S.helps[owner]?.day === today() ? S.helps[owner] : (S.helps[owner] = { day: today(), n: 0 });
      h.n++; v.coins = Math.round(v.coins * HELP_SHARE); v.xp = Math.ceil(v.xp / 2) + 2; bump('help');
    } else bump('harvest');
    train('garden', v.xp);

    // сосед сразу пересаживает ту же культуру
    if (def(it).bed) it.crop = owner !== 'me' ? { k: it.crop.k, t: now() } : null; else { it.t = now(); if (def(it).prod.need) it.load = 0; } // винодельню — загрузить снова
    if (owner === 'me') { addTo(S.store, key, v.n, v.coins); gain(0, v.xp); v.store = true; } // свой урожай — на склад дома
    else gain(v.coins, v.xp);
    done();
    return v;
  },
  // в гостях: полить грядку соседа
  water(i, id) {
    if (!int(i, id) || !S.plots[i]) return 'Нельзя';
    const it = item(i, id), o = S.plots[i].owner; if (!waterable(i, it)) return 'Здесь уже полито';
    if (S.plots[i].closed) return '🔒 Калитка закрыта — сосед не ждёт гостей';
    if (watersLeft(o) <= 0) return 'Сегодня вы уже полили этому соседу';
    const w = (S.wets ??= {})[o]?.day === today() ? S.wets[o] : (S.wets[o] = { day: today(), n: 0 }); w.n++;
    it.crop.t -= Math.round(growTime(i, it) * 1000 * WATER_CUT); it.crop.w = 1;
    bump('water'); train('garden', 2); gain(2, 3); done(); return { coins: 2, xp: 3 };
  },
  // двор понравился — или передумали
  like(o) {
    if (typeof o !== 'string' || o === 'me' || o === 'town' || o === myId() || !S.plots.some(p => p.owner === o)) return 'Нельзя';
    S.likes ??= {}; const L = Object.hasOwn(S.likes, o) ? S.likes[o] : (S.likes[o] = []), k = L.indexOf(myId());
    if (k < 0) { L.push(myId()); bump('like'); } else { L.splice(k, 1); if (!L.length) delete S.likes[o]; }
    done(); return { on: k < 0 };
  },
  buyPlot(i) {
    if (!int(i) || !S.plots[i]) return 'Нельзя';
    if (S.plots[i].owner || S.plots[i].off) return 'Участок занят';
    const price = nextPlotPrice();
    if (S.coins < price) return 'Не хватает монет';
    S.coins -= price; Object.assign(S.plots[i], { owner: 'me', house: null, items: [], closed: false });
    gain(0, 20); return done();
  },
  fence(i, style) {
    if (!own(FENCES, style)) return 'Нельзя';
    const p = S.plots[i], f = FENCES[style];
    if (!editable(i) || p.fence === style) return null;
    const price = isTown(i) ? 0 : f.price;
    if (S.coins < price) return 'Не хватает монет';
    S.coins -= price; p.fence = style; return done();
  },
  paint(i, key, val) {
    const h = S.plots[i]?.house, ok = { roof: ROOF_TYPES.map(r => r[0]), roofColor: ROOF_COLORS, wall: WALL_COLORS, door: DOOR_COLORS, shutters: SHUTTER_COLORS };
    if (!own(ok, key) || !ok[key].includes(val)) return 'Нельзя';
    if (!h || !editable(i) || h[key] === val) return null;
    const cost = isTown(i) ? 0 : PAINT_COST;
    if (S.coins < cost) return 'Не хватает монет';
    S.coins -= cost; h[key] = val; if (!isTown(i)) bump('paint'); return done();
  },
  toggleGate(i) {
    if (!int(i) || !editable(i)) return 'Это калитка соседа';
    S.plots[i].closed = !S.plots[i].closed; save(); emit('gate', i); emit('change');
    return null;
  },
  // пристройка к дому
  houseExt(i, k) {
    const h = S.plots[i]?.house;
    if (!own(HOUSE_EXT, k) || !h) return 'Нельзя';
    if (!editable(i)) return 'Это не ваш участок';
    const E = HOUSE_EXT[k], cost = isTown(i) ? 0 : E.price;
    if (h.ext?.[k]) return 'Уже построено';
    if (E.xmas && !holiday(now())) return 'Нельзя';
    if (E.need && (h.level || 1) < E.need) return 'Нужен двухэтажный дом';
    if (E.flat && h.roof !== 'flat') return 'Нужна прямая крыша';
    if (S.coins < cost) return 'Не хватает монет';
    S.coins -= cost; h.ext = { ...h.ext, [k]: 1 };
    if (k === 'cellar' && !isTown(i) && S.store.length < STORE_SLOTS + CELLAR_SLOTS) S.store = [...S.store, ...Array(CELLAR_SLOTS).fill(null)];
    if (!isTown(i)) gain(0, 20); return done();
  },
  upgradeHouse(i) {
    const h = S.plots[i]?.house, L = HOUSE_LEVELS[h?.level || 1];
    if (!editable(i)) return 'Это не ваш участок';
    if (!h || !L) return 'Дом уже самый большой';
    const town = isTown(i);
    if (!town && level().lvl < L.lvl) return t('Расширение — с {} уровня', L.lvl);
    if (!town && S.coins < L.price) return 'Не хватает монет';
    if (!town) S.coins -= L.price; h.level = (h.level || 1) + 1; if (!town) gain(0, 40); return done();
  },
};
const fresh_crop = n => { const ks = n.items.filter(e => e[4]).map(e => e[4]); return ks[Math.floor(Math.random() * ks.length)] || 'carrot'; };

// Соседи сами собирают то, что давно поспело, и сразу пересаживают.
// пни отрастают в деревья; список отросших
export function regrow() {
  const out = []; for (const k in S.chop) if (now() - S.chop[k] > REGROW) { delete S.chop[k]; out.push(+k); }
  if (out.length) save(); return out;
}
export function npcTick() {
  let changed = false;
  S.plots.forEach((p, i) => {
    const n = neighbor(i); if (!n || n.player) return;
    for (const it of p.items) {
      const d = def(it), T = growTime(i, it) * 1000;
      if (d.bed && !it.crop) { it.crop = { k: fresh_crop(n), t: now() }; changed = true; }
      const t0 = d.bed ? it.crop?.t : it.t;
      if (T && t0 != null && now() - t0 > T * 2.2 && Math.random() < .25) {
        if (d.bed) it.crop = { k: fresh_crop(n), t: now() }; else { it.t = now(); it.load = 1; }
        changed = true;
      }
    }
  });
  // соседи иногда закрывают калитку и потом открывают
  S.plots.forEach((p, i) => { if (!neighbor(i) || neighbor(i).player) return; const r = Math.random(); if (!p.closed && r < .02 || p.closed && r < .2) { p.closed = !p.closed; changed = true; emit('gate', i); } });
  if (changed) { save(); emit('change'); }
}
export const gateClosedFor = i => !!S.plots[i]?.closed && !isMine(i);
