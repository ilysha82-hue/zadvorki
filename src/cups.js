// Недельные конкурсы: рыбацкий турнир и конкурс дворов. Одни правила для сервера и песочницы, без графики.
// C = { fish: { id: неделя, last }, yard: { id, e: [{ u, p }], v: { участок: { игрок: звёзды } }, last } } — общее;
// у игрока: d.cw — лучшая рыба недели { id, k, kg, t }, d.cwp — прошлая, d.rec — рекорды { рыба: кг }.
import { NEIGHBORS, ITEMS, skillUp, SKILL_UP } from './data.js';
import { CONTESTS, PLACES } from './fair.js';
import { rnd } from './treasure.js';

const DAY = 864e5, MSK = 3 * 3600e3;
export const cupWeek = t => Math.floor((Math.floor((t + MSK) / DAY) + 3) / 7); // недели с понедельника
export const cupStart = w => (w * 7 - 3) * DAY - MSK, cupEnd = t => cupStart(cupWeek(t) + 1);
const r2 = x => Math.round(x * 100) / 100;

// ---------- рыба ----------
export const KG = { ...CONTESTS.fish.kg, goldfish: [.3, 1.1], catfish: [3, 24] };
const WEEK_FISH = ['pike', 'crucian', 'perch'];
export const fishOf = w => WEEK_FISH[w % 3];
// вес рыбы: зависит от игрока и номера улова, поэтому у браузера и сервера одинаков; крупная попадается редко
export function kgOf(k, uid, n, xp = 0) { const [a, b] = KG[k], q = rnd(uid, n, 71); return r2(a + (b - a) * Math.min(1, q ** 2.4 * .92 + skillUp('fisher', xp) / (SKILL_UP.fisher * 10) * .08)); }
// записать улов: новый рекорд? улучшил ли место на турнире?
export function weigh(d, k, kg, t) {
  const w = cupWeek(t), rec = !(d.rec?.[k] >= kg); if (rec) d.rec = { ...d.rec, [k]: kg };
  if (d.cw && d.cw.id !== w) { d.cwp = d.cw; d.cw = null; }
  const cup = k === fishOf(w) && !(d.cw?.kg >= kg); if (cup) d.cw = { id: w, k, kg, t }; return { rec, cup };
}
function folkFish(w, t) { // пятеро жителей ловят всю неделю
  const [a, b] = KG[fishOf(w)];
  return NEIGHBORS.map((n, i) => [rnd(i + 1, w, 72), n, i]).sort((p, q) => p[0] - q[0]).slice(0, 5).map(([, n, i], j) => ({ u: 0, w: n.name, kg: r2(a + (b - a) * (.3 + rnd(i + 1, w, 73) * .52)), t: cupStart(w) + (j ? rnd(i + 1, w, 74) * 5 * DAY : 0) })).filter(e => e.t <= t);
}
const fishBoard = (w, users, t) => [...users.map(([u, d]) => [u, [d.cw, d.cwp].find(c => c?.id === w)]).filter(q => q[1]).map(([u, c]) => ({ u, kg: c.kg, t: c.t })), ...folkFish(w, t)].sort((a, b) => b.kg - a.kg || a.t - b.t);

// ---------- дворы ----------
export const THEMES = [
  { name: 'Сад у воды', icon: '💧', k: ['pond', 'fountain', 'pool', 'kupel', 'well', 'japan', 'wetbed'] },
  { name: 'Цветущий двор', icon: '🌷', k: ['flowers', 'roses', 'nursery', 'berrybush', 'cherry', 'apple', 'peach'] },
  { name: 'Щедрый огород', icon: '🥕', k: ['bed', 'trellis', 'greenhouse', 'wetbed', 'scarecrow', 'well', 'shed'] },
  { name: 'Уютный вечер', icon: '🏮', k: ['lantern', 'bench', 'gazebo', 'barbecue', 'swing', 'kupel', 'bathhouse'] },
  { name: 'Весёлая ферма', icon: '🐔', k: ['coop', 'hive', 'rabbits', 'sheepfold', 'cowshed', 'cheesery', 'scarecrow'] },
  { name: 'Сказочный двор', icon: '🧙', k: ['gnome', 'dovecote', 'treehouse', 'japan', 'fountain', 'toytrain', 'spruce'] },
  { name: 'Фруктовый сад', icon: '🍎', k: ['apple', 'cherry', 'pear', 'plum', 'peach', 'berrybush', 'bench'] },
];
export const themeOf = w => THEMES[w % THEMES.length];
// двор набирает до 70 за сами постройки по теме и уют и до 30 за звёзды гостей
export function yardAuto(p, w) {
  const T = themeOf(w).k, L = p.items.filter(it => T.includes(it.type)), kinds = new Set(L.map(it => it.type)).size;
  const cosy = p.items.reduce((a, it) => a + (ITEMS[it.type]?.uyut || 0), 0);
  return Math.round(Math.min(5, kinds) * 7 + Math.min(8, L.length) * 2 + Math.min(19, cosy / 6));
}
export const starsOf = v => { const L = Object.values(v || {}); return { n: L.length, avg: L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0, pts: Math.round((6 + L.reduce((a, b) => a + b, 0)) / (2 + L.length) * 6) }; };
const ownerIs = (p, u) => p && (p.owner === 'u' + u || p.owner === 'me'), folkAt = p => p?.owner && p.owner !== 'town' && NEIGHBORS.find(n => n.id === p.owner);
function yardBoard(Y, plots) {
  const e = Y.e.filter(e => ownerIs(plots[e.p], e.u)).map(e => ({ ...e })); plots.forEach((p, i) => { const n = folkAt(p); if (n) e.push({ u: 0, w: n.name, p: i }); });
  return e.map(q => { const s = starsOf(Y.v[q.p]); return { ...q, n: s.n, avg: s.avg, s: yardAuto(plots[q.p], Y.id) + s.pts }; }).sort((a, b) => b.s - a.s || a.p - b.p);
}

export const newCups = () => ({ fish: { id: null, last: null }, yard: { id: null, e: [], v: {}, last: null } });
const MED = ['🥇', '🥈', '🥉'];
function prize(d, i, name, t) {
  const P = PLACES[i]; d.mnid = (d.mnid || 0) + 1; (d.mail ??= []).unshift({ id: d.mnid, from: name, sys: 1, t, text: `${MED[i]} ${name}: ${i + 1} место`, coins: P.coins, g: null, r: 0 });
  d.won = { ...d.won, [P.cup]: (d.won?.[P.cup] || 0) + 1 }; if (!i && name === 'Рыбацкий турнир') d.won.fishtrophy = (d.won.fishtrophy || 0) + 1;
}
// закрыть прошедшую неделю и открыть новую: users — [[номер, данные]…]; paid — кому прислали приз, plq — где новая табличка
export function cupsTick(C, users, plots, nameOf, t = Date.now()) {
  const w = cupWeek(t), out = { ch: false, paid: new Set(), plq: [] }, dataOf = u => users.find(q => q[0] === u)?.[1];
  if (C.fish.id !== w) {
    if (C.fish.id != null) {
      const L = fishBoard(C.fish.id, users, Infinity).slice(0, 3); L.forEach((e, i) => { const d = e.u && dataOf(e.u); if (d) { prize(d, i, 'Рыбацкий турнир', t); out.paid.add(e.u); } });
      C.fish.last = { k: fishOf(C.fish.id), win: L.map(e => ({ u: e.u, w: e.u ? nameOf(e.u) : e.w, kg: e.kg })) };
    }
    C.fish.id = w; out.ch = true;
  }
  if (C.yard.id !== w) {
    if (C.yard.id != null) {
      const L = yardBoard(C.yard, plots).slice(0, 3), T = C.yard.id % THEMES.length;
      plots.forEach((p, i) => { if (p.plq && folkAt(p)) { delete p.plq; out.plq.push(i); } }); // у жителей табличка на неделю, у игроков — насовсем
      L.forEach((e, i) => { plots[e.p].plq = { n: i + 1, t: T, w: C.yard.id }; out.plq.push(e.p); const d = e.u && dataOf(e.u); if (d) { prize(d, i, 'Конкурс дворов', t); out.paid.add(e.u); } });
      C.yard.last = { t: T, win: L.map(e => ({ u: e.u, w: e.u ? nameOf(e.u) : e.w, p: e.p, s: e.s })) };
    }
    C.yard = { id: w, e: [], v: {}, last: C.yard.last }; out.ch = true;
  }
  return out;
}
export function cupOp(C, u, d, plots, b) {
  const Y = C.yard; if (b.op === 'list') return {};
  if (!Number.isInteger(b.p) || !plots[b.p]) return { error: 'Нельзя' };
  if (b.op === 'enter') { if (!ownerIs(plots[b.p], u)) return { error: 'Нельзя' }; const i = Y.e.findIndex(e => e.u === u); if (i >= 0) { if (Y.e[i].p === b.p) return { error: 'Уже участвует' }; delete Y.v[Y.e[i].p]; Y.e.splice(i, 1); } Y.e.push({ u, p: b.p }); return { ok: true }; }
  if (b.op === 'vote') {
    if (!Number.isInteger(b.s) || b.s < 1 || b.s > 5 || ownerIs(plots[b.p], u) || !(folkAt(plots[b.p]) || Y.e.some(e => e.p === b.p))) return { error: 'Нельзя' };
    const V = Y.v[b.p] ??= {}, first = !V[u]; V[u] = b.s; if (first) d.xp = (d.xp || 0) + 5; return { ok: true, xp: first ? 5 : 0 };
  }
  return { error: 'Нельзя' };
}
export function cupView(C, u, users, plots, nameOf, t = Date.now()) {
  const row = (e, i) => ({ w: e.u ? nameOf(e.u) : e.w, npc: !e.u, me: e.u === u, pl: i + 1, ...(e.kg != null ? { kg: e.kg } : { p: e.p, s: e.s, n: e.n, avg: e.avg, my: C.yard.v[e.p]?.[u] || 0 }) });
  const back = L => L && { ...L, win: L.win.map((e, i) => ({ ...e, u: undefined, me: e.u === u, npc: !e.u, pl: i + 1 })) };
  return { fish: { k: fishOf(C.fish.id), L: fishBoard(C.fish.id, users, t).map(row).filter(e => e.pl <= 8 || e.me), last: back(C.fish.last) }, yard: { t: C.yard.id % THEMES.length, L: yardBoard(C.yard, plots).map(row), last: back(C.yard.last) } };
}
