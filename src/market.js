// Рынок: игроки выставляют товар за свою цену, другие покупают сколько нужно.
// Одни правила для сервера и для песочницы. M = { nid, lots, at, res } — общий список,
// лот: { id, u: номер продавца (0 — житель), w: имя жителя, k, n, c: цена всей стопки у скупщика, p: цена за штуку, t }.
import { RES, CROPS, ITEMS, ANIMALS, NEIGHBORS } from './data.js';
import { addTo } from './state.js';

export const LOTS_MAX = 12, LOT_LIFE = 14 * 864e5, FEE = .05, PRICE_MAX = 1e6;
const RES_LOTS = 6, RES_WAIT = 3600e3, RES_LIFE = 6 * 3600e3, VISIT = 10 * 60e3, LOG = 20;
export const newMarket = () => ({ nid: 1, lots: [], at: Array(RES_LOTS).fill(0), visit: 0 });
// сколько даёт за штуку скупщик
export const baseOf = k => { const d = Object.hasOwn(ITEMS, k) && ITEMS[k]; return RES[k]?.price || CROPS[k]?.sell || (d?.prod ? d.prod.coins / (ANIMALS[k]?.base || 1) : 0) || 0; };
export const feeOf = sum => Math.ceil(sum * FEE);
const isInt = (...a) => a.every(Number.isInteger);
const cut = (x, n) => n === x.n ? x.c : Math.round(x.c * n / x.n);
const alive = (l, t) => l.u ? t - l.t < LOT_LIFE : t - l.t < RES_LIFE;

// товар ушёл: деньги продавцу за вычетом сбора, запись о продаже
function sold(M, l, n, who, seller, t) {
  const sum = l.p * n, got = sum - feeOf(sum), c = cut(l, n);
  l.n -= n; l.c -= c; if (!l.n) M.lots.splice(M.lots.indexOf(l), 1);
  if (seller) {
    seller.coins = (seller.coins || 0) + got; seller.mlid = (seller.mlid || 0) + 1;
    seller.mlog = [{ id: seller.mlid, k: l.k, n, coins: got, who, t }, ...(seller.mlog || [])].slice(0, LOG);
  }
  return c;
}
const POOL = ['carrot', 'cabbage', 'strawberry', 'tomato', 'pumpkin', 'logs', 'stone', 'copperore', 'ironore', 'goldore', 'crucian', 'perch', 'copperbar', 'ironbar', 'grape'];
const folk = () => NEIGHBORS[Math.floor(Math.random() * NEIGHBORS.length)].name;
// жители: держат несколько своих лотов и понемногу скупают недорогие лоты игроков. dataOf(u) — данные продавца
export function marketTick(M, dataOf, t = Date.now()) {
  const paid = new Set(); let ch = false;
  for (let i = M.lots.length - 1; i >= 0; i--) if (!M.lots[i].u && !alive(M.lots[i], t)) { M.lots.splice(i, 1); ch = true; }
  for (let s = 0; s < RES_LOTS; s++) {
    if (M.lots.some(l => !l.u && l.s === s)) { M.at[s] = t + RES_WAIT; continue; } // раскупили — новый лот не раньше чем через час
    if (t < M.at[s]) continue;
    const pool = POOL.filter(k => !M.lots.some(l => !l.u && l.k === k)), k = pool[Math.floor(Math.random() * pool.length)], b = baseOf(k);
    const n = Math.max(1, Math.min(20, Math.round((300 + Math.random() * 500) / b)));
    M.lots.push({ id: M.nid++, u: 0, w: folk(), s, k, n, c: Math.round(b * n), p: Math.ceil(b * (1.9 + Math.random() * .4)), t }); ch = true;
  }
  if (t - M.visit > VISIT) {
    M.visit = t; ch = true;
    const by = new Map(); for (const l of M.lots) if (l.u && alive(l, t) && l.p <= Math.ceil(baseOf(l.k) * 1.3)) by.set(l.u, [...(by.get(l.u) || []), l]);
    for (const [u, list] of by) { const d = dataOf(u); if (!d) continue; const l = list[Math.floor(Math.random() * list.length)]; sold(M, l, Math.min(l.n, Math.max(1, Math.floor(300 / l.p))), folk(), d, t); paid.add(u); }
  }
  return { ch, paid };
}
// выставить: ячейка i рюкзака или склада, n штук по p за штуку
export function marketSell(M, u, d, b, t = Date.now()) {
  const a = b.box === 'bag' ? d.bag : b.box === 'store' ? d.store : null, x = Array.isArray(a) && isInt(b.i) ? a[b.i] : null;
  if (!x || x.k !== b.k || !isInt(b.n, b.p) || b.n < 1 || b.n > x.n) return { error: 'Нельзя' };
  if (b.p < 1 || b.p > PRICE_MAX) return { error: 'Укажите цену' };
  if (M.lots.filter(l => l.u === u).length >= LOTS_MAX) return { error: 'У вас уже 12 лотов' };
  const c = cut(x, b.n); x.n -= b.n; x.c -= c; if (!x.n) a[b.i] = null;
  M.lots.push({ id: M.nid++, u, k: b.k, n: b.n, c, p: b.p, t }); return { ok: true };
}
// купить n штук: товар — на склад дома. p — цена, которую видел покупатель
export function marketBuy(M, u, d, b, who, dataOf, t = Date.now()) {
  const l = M.lots.find(x => x.id === b.id);
  if (!l || !alive(l, t)) return { error: 'Этот лот уже купили' };
  if (l.u === u || !isInt(b.n) || b.n < 1 || l.p !== b.p) return { error: 'Нельзя' };
  if (b.n > l.n) return { error: 'Столько уже нет' };
  const sum = l.p * b.n; if ((d.coins || 0) < sum) return { error: 'Не хватает монет' };
  if (!addTo(d.store, l.k, b.n, cut(l, b.n))) return { error: 'Склад дома полон — продайте что-нибудь' };
  d.coins -= sum; sold(M, l, b.n, who, l.u ? dataOf(l.u) : null, t);
  return { ok: true, k: l.k, n: b.n, sum, seller: l.u };
}
// снять свой лот: остаток — на склад дома
export function marketTake(M, u, d, b) {
  const l = M.lots.find(x => x.id === b.id && x.u === u && u); if (!l) return { error: 'Этот лот уже купили' };
  if (!addTo(d.store, l.k, l.n, l.c)) return { error: 'Склад дома полон — продайте что-нибудь' };
  M.lots.splice(M.lots.indexOf(l), 1); return { ok: true, k: l.k, n: l.n };
}
// список для игрока: дешёвые первыми; просроченные видит только хозяин
export const marketView = (M, u, nameOf, t = Date.now()) => M.lots.filter(l => l.u === u || alive(l, t)).sort((a, b) => a.p / (baseOf(a.k) || 1) - b.p / (baseOf(b.k) || 1) || a.id - b.id)
  .map(l => ({ id: l.id, k: l.k, n: l.n, p: l.p, who: l.u ? nameOf(l.u) : l.w, ...(l.u ? {} : { npc: 1 }), ...(l.u === u ? { mine: 1, old: !alive(l, t) } : {}) }));
