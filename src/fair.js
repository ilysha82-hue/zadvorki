// Ярмарка выходного дня: конкурсы, лавка за жетоны, тир и карусель. Одни правила для сервера и песочницы.
// F = { id: суббота ярмарки, e: [{ c, u, k, s, t }], last: { id, win: { конкурс: [{ u, w, k, s }] } } } — общее,
// у игрока: d.fr — попытки этой ярмарки, d.tok — жетоны, d.won — кубки и вещи с ярмарки для дома.
import { CROPS, DISHES, FOLK, WEAR, FURN, skillUp, SKILL_UP } from './data.js';
import { baseOf } from './market.js';
import { FLOWERS } from './flowers.js';

const DAY = 864e5, MSK = 3 * 3600e3;
const dayOf = t => Math.floor((t + MSK) / DAY), dow = t => (dayOf(t) + 4) % 7; // 0 — воскресенье
export const fairOn = t => dow(t) === 6 || dow(t) === 0;
const satOf = t => dayOf(t) - (dow(t) === 0 ? 1 : 0);                          // номер дня субботы этой ярмарки
export const fairEnd = t => (satOf(t) + 2) * DAY - MSK;                        // полночь после воскресенья
export const fairNext = t => (dayOf(t) + (6 - dow(t))) * DAY - MSK;            // ближайшая суббота (в будни)

export const CONTESTS = {
  harvest: { name: 'Урожай', icon: '🥕', skill: 'garden', k: Object.keys(CROPS) },
  dish: { name: 'Блюда', icon: '🍲', skill: 'cook', k: Object.keys(DISHES) },
  fish: { name: 'Рыба', icon: '🐟', skill: 'fisher', k: ['crucian', 'perch', 'pike'], kg: { crucian: [.3, 1.7], perch: [.2, 1.4], pike: [1.2, 8.5] } },
  dairy: { name: 'Сыр и масло', icon: '🧀', skill: 'cook', k: ['cottage', 'butter', 'cheese'] },
  flower: { name: 'Цветы', icon: '🌸', skill: 'garden', k: FLOWERS },
  wine: { name: 'Вино', icon: '🍷', skill: 'garden', k: ['winebottle', 'whitebottle', 'goldbottle'] },
};
export const TRIES = 3, SHOTS = 3, SHOT_COST = 20, BULLETS = 10, ENTRY_TOK = 5, RIDE_TOK = 3;
export const PLACES = [{ coins: 500, tok: 20, cup: 'cupgold' }, { coins: 300, tok: 12, cup: 'cupsilver' }, { coins: 150, tok: 6, cup: 'cupbronze' }];
// лавка: вещи для дома (won) и одежда — только за жетоны
export const FAIR_SHOP = { bagels: 25, balloons: 30, teddy: 40, wreath: 50, gingerhouse: 60, minicarousel: 120 };

export const newFair = () => ({ id: null, e: [], last: null });
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const rng = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x6d2b79f5 | 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }; };
const r1 = x => Math.round(x * 10) / 10;
// чем дороже товар внутри конкурса, тем выше его ступень: 0…1
const tier = (c, k) => { const L = CONTESTS[c].k.map(baseOf).sort((a, b) => a - b); return L.length < 2 ? 1 : L.indexOf(baseOf(k)) / (L.length - 1); };
export function judge(c, k, xp, rnd = Math.random) {
  const C = CONTESTS[c], up = skillUp(C.skill, xp) / (SKILL_UP[C.skill] * 10); // умение: 0…1
  if (C.kg) { const [a, b] = C.kg[k]; return r1(a + (b - a) * Math.min(1, rnd() ** 1.5 + up * .15)); }
  return Math.round(38 + tier(c, k) * 20 + up * 14 + rnd() * 28);
}
// жители тоже участвуют: по четыре на конкурс, приносят своё в течение двух дней
export function folkEntries(id, t = Infinity) {
  const out = [];
  for (const c of Object.keys(CONTESTS)) {
    const R = rng(id + c), C = CONTESTS[c], who = FOLK.map(f => [R(), f]).sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < 4; i++) {
      const k = C.k[Math.floor(R() * C.k.length)], s = C.kg ? r1(C.kg[k][0] + (C.kg[k][1] - C.kg[k][0]) * R() * .85) : Math.round(48 + R() * 38), at = (id * DAY - MSK) + (i ? R() * 1.7 * DAY : 0);
      if (at <= t) out.push({ c, u: 0, w: who[i][1][1], k, s, t: at });
    }
  }
  return out;
}
const board = (F, c, t) => [...F.e, ...folkEntries(F.id, t)].filter(e => e.c === c).sort((a, b) => b.s - a.s || a.t - b.t);
// открыть новую ярмарку, закрыть прошедшую: места, письма с призами. dataOf(u) — данные игрока
export function fairTick(F, dataOf, nameOf, t = Date.now()) {
  const id = fairOn(t) ? satOf(t) : null, paid = new Set(); if (F.id === id) return { ch: false, paid };
  if (F.id != null) {
    const win = {};
    for (const [c, C] of Object.entries(CONTESTS)) {
      win[c] = board(F, c, Infinity).slice(0, 3).map(e => ({ u: e.u, w: e.u ? nameOf(e.u) : e.w, k: e.k, s: e.s }));
      win[c].forEach((e, i) => {
        const d = e.u && dataOf(e.u); if (!d) return; const P = PLACES[i];
        d.mnid = (d.mnid || 0) + 1; (d.mail ??= []).unshift({ id: d.mnid, from: 'Ярмарка', sys: 1, t, text: `${['🥇', '🥈', '🥉'][i]} ${C.name}: ${i + 1} место`, coins: P.coins, g: null, r: 0 });
        (d.won ??= {})[P.cup] = (d.won[P.cup] || 0) + 1; d.tok = (d.tok || 0) + P.tok; paid.add(e.u);
      });
    }
    F.last = { id: F.id, win };
  }
  F.id = id; F.e = []; return { ch: true, paid };
}
// попытки игрока на этой ярмарке; тир и карусель — на каждый день
export function mine(F, d, t = Date.now()) {
  const f = d.fr?.id === F.id && d.fr ? d.fr : { id: F.id, tries: {} }, day = dayOf(t);
  return f.day === day ? f : { ...f, day, shots: 0, ride: 0, aim: 0 };
}
export function fairOp(F, u, d, b, t = Date.now()) {
  if (b.op === 'list') return {};
  if (b.op === 'buy') {
    if (!own(FAIR_SHOP, b.k) || F.id == null) return { error: 'Нельзя' };
    const p = FAIR_SHOP[b.k]; if ((d.tok || 0) < p) return { error: 'Не хватает жетонов' };
    if (WEAR[b.k]) { if (d.owned.includes(b.k)) return { error: 'Уже есть' }; d.owned.push(b.k); } else if (FURN[b.k]) (d.won ??= {})[b.k] = (d.won[b.k] || 0) + 1; else return { error: 'Нельзя' };
    d.tok -= p; return { ok: true, k: b.k };
  }
  if (F.id == null) return { error: 'Ярмарка закрыта' };
  const f = d.fr = mine(F, d, t);
  if (b.op === 'enter') {
    const C = own(CONTESTS, b.c) && CONTESTS[b.c]; if (!C || !C.k.includes(b.k)) return { error: 'Нельзя' };
    const n = f.tries[b.c] || 0; if (n >= TRIES) return { error: 'Попыток больше нет' };
    const a = [d.store, d.bag].find(a => a.some(x => x?.k === b.k)); if (!a) return { error: 'Нельзя' };
    const i = a.findIndex(x => x?.k === b.k), x = a[i], c = x.n === 1 ? x.c : Math.round(x.c / x.n); x.n--; x.c -= c; if (!x.n) a[i] = null;
    const s = judge(b.c, b.k, d.skills?.[C.skill] || 0), old = F.e.find(e => e.u === u && e.c === b.c), best = !old || s > old.s;
    f.tries[b.c] = n + 1; d.xp = (d.xp || 0) + 8; let tok = 0; if (!n) { tok = ENTRY_TOK; d.tok = (d.tok || 0) + tok; }
    if (best) { if (old) F.e.splice(F.e.indexOf(old), 1); F.e.push({ c: b.c, u, k: b.k, s, t }); }
    return { ok: true, k: b.k, s, best, tok, place: board(F, b.c, t).findIndex(e => e.u === u) + 1 };
  }
  if (b.op === 'aim') { // заплатить и взять ружьё
    if (f.shots >= SHOTS) return { error: 'На сегодня хватит — приходите завтра' };
    if ((d.coins || 0) < SHOT_COST) return { error: 'Не хватает монет' };
    d.coins -= SHOT_COST; f.shots++; f.aim = t; return { ok: true };
  }
  if (b.op === 'shoot') {
    if (!f.aim || t - f.aim < 1000 || t - f.aim > 180e3 || !Number.isInteger(b.n) || b.n < 0 || b.n > BULLETS) return { error: 'Нельзя' };
    f.aim = 0; const tok = Math.floor(b.n / 2); d.tok = (d.tok || 0) + tok; d.xp = (d.xp || 0) + b.n; return { ok: true, tok, xp: b.n };
  }
  if (b.op === 'ride') { if (f.ride) return { ok: true, tok: 0 }; f.ride = 1; d.tok = (d.tok || 0) + RIDE_TOK; return { ok: true, tok: RIDE_TOK }; }
  return { error: 'Нельзя' };
}
// таблицы для игрока
export function fairView(F, u, nameOf, t = Date.now()) {
  const cats = {};
  if (F.id != null) for (const c of Object.keys(CONTESTS)) { const L = board(F, c, t).map((e, i) => ({ w: e.u ? nameOf(e.u) : e.w, npc: !e.u, me: e.u === u, k: e.k, s: e.s, p: i + 1 })); cats[c] = L.filter(e => e.p <= 6 || e.me); }
  return { on: F.id != null, cats, last: F.last && Object.fromEntries(Object.entries(F.last.win).map(([c, L]) => [c, L.map((e, i) => ({ w: e.w, npc: !e.u, me: e.u === u, k: e.k, s: e.s, p: i + 1 }))])) };
}
