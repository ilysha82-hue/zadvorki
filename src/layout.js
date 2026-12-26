// Геометрия посёлка и сетки участка. Участок 12×16, сетка 11×15 клеток по 1 м.
// Посёлок собирается из полос между улицами (BANDS): чтобы добавить участки, допишите полосу.
// Номера участков идут в порядке полос в BANDS, поэтому старые сохранения не сбиваются.
import { ITEMS, PROJECTS } from './data.js';

export const PW = 12, PD = 16, COLS = 11, ROWS = 15;
export const GATE = { x: 5, z: 14 }; // клетка у калитки: занимать можно только дорожкой
export const CROSS = 47.5;            // поперечные улицы x = ±CROSS
const ROAD_W = 3.2, WALK = 1.4;       // проезжая часть и тротуар
export const SIDE = ROAD_W / 2 + WALK / 2; // от оси улицы до оси тротуара

// виды полос: где стоят участки (x, ряд) и где пешеходные дорожки
const KINDS = {
  // пары участков, между ними пешеходная дорожка
  pair: { depth: 1, cols: [-30.5, 0, 30.5], plots: [-37.8, -23.2, -7.3, 7.3, 23.2, 37.8].map(x => [x, 0]) },
  // одиночные участки, между ними проходы
  single: { depth: 1, cols: [-30.24, -15.12, 0, 15.12, 30.24], plots: [-37.8, -22.68, -7.56, 7.56, 22.68, 37.8].map(x => [x, 0]) },
  // кварталы по четыре участка квадратом: два калиткой к нижней улице, два — к верхней
  quad: { depth: 2, cols: [-15.7, 15.7], plots: [-31.4, 0, 31.4].flatMap(c => [[c - 6.4, 0], [c + 6.4, 0], [c - 6.4, 1], [c + 6.4, 1]]) },
};
// полосы сверху вниз; order — номер полосы при нумерации участков (старые 12 участков — полосы 0 и 1)
export const BANDS = [
  { kind: 'quad', order: 2 },
  { kind: 'pair', order: 0 },
  { kind: 'single', order: 1 },
  { kind: 'quad', order: 3 },
];
const FIRST_ROAD = -58;
const bandH = k => KINDS[k].depth === 1 ? 22 : 39; // от оси улицы до оси следующей
export const ROADS = [FIRST_ROAD];
BANDS.forEach(b => ROADS.push(ROADS[ROADS.length - 1] + bandH(b.kind)));

// участки: f = 1 — калитка на нижнюю улицу (+z), f = -1 — развёрнут, калитка на верхнюю
export const PLOTS = [];
const byOrder = BANDS.map((b, i) => ({ ...b, i })).sort((a, b) => a.order - b.order);
for (const b of byOrder) {
  const top = ROADS[b.i], bot = ROADS[b.i + 1], K = KINDS[b.kind], edge = ROAD_W / 2 + WALK;
  for (const [x, row] of K.plots) {
    // ряд 0 — у нижней улицы, калитка вниз; ряд 1 (в кварталах) — у верхней, калитка вверх
    const f = row === 0 ? 1 : -1, z = f > 0 ? bot - edge - PD / 2 : top + edge + PD / 2;
    PLOTS.push({ x, z, f, band: b.i, kind: b.kind });
  }
}
// исходные участки: по ним строится лес (номера деревьев не должны зависеть от новых участков)
export const BASE = PLOTS.length, BASE_PLOTS = PLOTS.map(p => ({ ...p }));
const EDGE = ROAD_W / 2 + WALK; // от оси улицы до края участка

// ---------- Заречье: на юге за последней улицей река с двумя мостиками ----------
// ряд A — участки калиткой на южную улицу, задом к реке; за рекой набережная и ряд B калиткой на неё.
// Участки Заречья идут сразу после исходных (до участков из редактора); лес их не видит — деревья там просто скрыты.
const SOUTH = ROADS[ROADS.length - 1];
const RIVER_COLS = [-37.8, -22.68, -7.56, 7.56, 22.68, 37.8];
export const BRIDGES = [-15.12, 15.12];             // мостики через реку (x), к ним дорожки между участками
export const RIVER = { z0: SOUTH + EDGE + PD + 2.5, z1: SOUTH + EDGE + PD + 10.5 }; // вода от берега до берега
export const QUAY = RIVER.z1 + 2.5;                 // набережная: ось дорожки на том берегу
export const QUAY_X = 46;                           // набережная тянется от −QUAY_X до QUAY_X
for (const x of RIVER_COLS) PLOTS.push({ x, z: SOUTH + EDGE + PD / 2, f: -1, river: 'a' });
for (const x of RIVER_COLS) PLOTS.push({ x, z: QUAY + .7 + PD / 2, f: -1, river: 'b' });
// ---------- окраины: по три колонки участков слева и справа, за ними ещё по одной поперечной улице ----------
// Лес их не видит (как и Заречье). Пять мест у x ±57 не заняты намеренно: там на сервере стоят участки из редактора
// (сквер, парк, магазин, площадка и свободный), а на северных углах — рощицы.
export const CROSS2 = 95.5;
export const CROSSES = [-CROSS2, -CROSS, CROSS, CROSS2];
{
  const rows = BANDS.flatMap((b, i) => KINDS[b.kind].depth === 2 ? [[i, -1], [i, 1]] : [[i, 1]]);
  const skip = new Set(['-57:1', '57:1', '57:2', '-57:3:-1', '-86:0:-1', '86:0:-1']);
  for (const [b, f] of rows) for (const s of [-1, 1]) for (const c of s < 0 && b === 2 ? [73.4, 86] : [57, 73, 86]) {
    const x = s * c; if (skip.has(`${x}:${b}`) || skip.has(`${x}:${b}:${f}`)) continue;
    PLOTS.push({ x, z: f > 0 ? ROADS[b + 1] - EDGE - PD / 2 : ROADS[b] + EDGE + PD / 2, f, side: true });
  }
}
export const STATIC = PLOTS.length; // участки посёлка без редактора: исходные, Заречье и окраины
// поляна за рекой без деревьев: ряд B с запасом
export const CLEARING = { x0: -QUAY_X - 1, x1: QUAY_X + 1, z0: RIVER.z1, z1: QUAY + .7 + PD + 3 };
// вход в шахту: скала с порталом в северо-восточном лесу, дорожка от тротуара; портал смотрит на улицу
export const PITDOOR = { x: 80, z: ROADS[0] - 12 };
export const PITFRONT = { x: PITDOOR.x, z: PITDOOR.z + 2.6 };
export const pitHit = (x, z, hw = 0, hd = hw) => Math.abs(x - PITDOOR.x) < 5.6 + hw && z - hd < ROADS[0] - EDGE && z + hd > PITDOOR.z - 5.5;
// общие стройки: площадки 11×9 вдоль северной улицы, лицом к ней (+z)
export const SITES = Object.keys(PROJECTS).map((k, i) => ({ k, x: [-80, -48, -16, 16, 48, -99, 99, -116, 86, -78, -60][i], z: { fire: -49, hospital: 72, beacon: 78 }[k] ?? ROADS[0] - EDGE - 5 }));
export const siteHit = (x, z, hw = 0, hd = hw) => SITES.some(s => Math.abs(x - s.x) < 5.7 + hw && Math.abs(z - s.z) < 4.9 + hd);
// ярмарка выходного дня: поляна между стройками, лицом к северной улице
export const FAIR = { x: 0, z: ROADS[0] - EDGE - 7.5 };
export const fairHit = (x, z, hw = 0, hd = hw) => Math.abs(x - FAIR.x) < 9.9 + hw && Math.abs(z - FAIR.z) < 7.6 + hd;
// музей посёлка: здание между стройками, крыльцом к северной улице
export const MUSEUM = { x: 32, z: ROADS[0] - EDGE - 6.4 };
export const museumHit = (x, z, hw = 0, hd = hw) => Math.abs(x - MUSEUM.x) < 7.6 + hw && Math.abs(z - MUSEUM.z) < 6.2 + hd;
// причал теплохода на северном берегу реки, восточнее участков; дорожка к нему от южной улицы
export const PIER = { x: 55, z: RIVER.z0, front: RIVER.z0 - 1.3 };
export const shipHit = (x, z, hw = 0, hd = hw) => z + hd > SOUTH + SIDE && z - hd < RIVER.z0 && Math.abs(x - PIER.x) < (z + hd > PIER.z - 5 ? 6 : 1.4) + hw;
// кафе у реки: домик и терраса лицом к воде, вход с южной улицы
export const CAFE = { x: 72, z: 73 };
export const cafeHit = (x, z, hw = 0, hd = hw) => Math.abs(x - CAFE.x) < 7.6 + hw && Math.abs(z - CAFE.z) < 6 + hd;
// железная дорога в лесу за стройками: пути вдоль x, x — где останавливается вагон; к платформе — дорожка от северной улицы
export const RAIL = { x: 64, z: ROADS[0] - 29, front: ROADS[0] - 26.2 };
export const railHit = (x, z, hw = 0, hd = hw) => (Math.abs(z - RAIL.z) < 2 + hd) || (x + hw > RAIL.x - 15.6 && x - hw < RAIL.x + 15 && z + hd > RAIL.z && z - hd < RAIL.z + 4.8) || (Math.abs(x - RAIL.x - 7.2) < 3.3 + hw && Math.abs(z - RAIL.z - 7) < 2.6 + hd) || (Math.abs(x - RAIL.x) < 1.4 + hw && z + hd > RAIL.z && z - hd < ROADS[0] - SIDE);
// рынок: два одинаковых прилавка в просветах между участками на центральной улице, лицом к ней (+z)
// зимние забавы: каток (полуоси льда rx, rz) и ледяная горка
export const RINK = { x: -32, z: ROADS[0] - EDGE - 6.8, rx: 8, rz: 4.9 }, HILL = { x: -64, z: ROADS[0] - EDGE - 5.6 };
// праздничная поляна — на месте катка, когда зима закончилась
export const festHit = (x, z, hw = 0, hd = hw) => Math.abs(x - RINK.x) < 9.9 + hw && Math.abs(z - RINK.z) < 6.6 + hd;
export const snowHit = (x, z, hw = 0, hd = hw) => [RINK, HILL].some(s => Math.abs(x - s.x) < 9.9 + hw && Math.abs(z - s.z) < 6.6 + hd);
export const MARKETS = [-15.25, 15.25].map(x => ({ x, z: ROADS[2] - EDGE - 1.5 }));
// новый участок из редактора карты дописывается в конец: номера прежних не меняются
export const addPlot = p => { PLOTS.push({ x: p.x, z: p.z, f: p.f, extra: true }); return PLOTS.length - 1; };
// пешеходная сеть: тротуары вдоль улиц, поперечные улицы, дорожки внутри полос, переходы
export const LINES = ROADS.flatMap(z => [z - SIDE, z + SIDE]);
export const FOOTPATHS = BANDS.flatMap((b, i) => KINDS[b.kind].cols.map(x => ({ x, z0: ROADS[i] + SIDE, z1: ROADS[i + 1] - SIDE, band: i })));
// дорожки между колонками на окраинах (слева в полосе 2 проход занят участком из редактора)
export const SIDE_PATHS = BANDS.flatMap((b, i) => [-65, 65].filter(x => !(x < 0 && i === 2)).map(x => ({ x, z0: ROADS[i] + SIDE, z1: ROADS[i + 1] - SIDE, band: i })));
export const ALL_PATHS = [...FOOTPATHS, ...SIDE_PATHS];
export const SEGS = [
  ...LINES.map(z => ({ h: true, z, x0: -150, x1: 150 })), // тротуары тянутся вдоль всей улицы
  ...CROSSES.map(x => ({ h: false, x, z0: LINES[0], z1: LINES[LINES.length - 1] })),
  ...ALL_PATHS.map(p => ({ h: false, x: p.x, z0: p.z0, z1: p.z1 })),
  // Заречье: дорожки к мостикам и через них, набережная
  ...BRIDGES.map(x => ({ h: false, x, z0: SOUTH + SIDE, z1: QUAY })),
  { h: true, z: QUAY, x0: -QUAY_X, x1: QUAY_X },
  // зебры: у каждой дорожки через обе соседние улицы
  ...ALL_PATHS.flatMap(p => [p.z0 - SIDE, p.z1 + SIDE].map(rz => ({ h: false, x: p.x, z0: rz - SIDE, z1: rz + SIDE, zebra: rz }))),
];
export const ZEBRAS = SEGS.filter(s => s.zebra != null).map(s => ({ x: s.x, z: s.zebra }));

export const fp = (type, r = 0) => { const d = ITEMS[type]; return r % 2 ? [d.d, d.w] : [d.w, d.d]; };
export const covers = (it, x, z) => { const [w, d] = fp(it.type, it.r); return x >= it.x && x < it.x + w && z >= it.z && z < it.z + d; };
export function canPlace(items, it, ignoreId) {
  const [w, d] = fp(it.type, it.r);
  if (it.x < 0 || it.z < 0 || it.x + w > COLS || it.z + d > ROWS) return false;
  if (!ITEMS[it.type].path && GATE.x >= it.x && GATE.x < it.x + w && GATE.z >= it.z && GATE.z < it.z + d) return false;
  return !items.some(o => {
    if (o.id != null && o.id === ignoreId) return false;
    const [ow, od] = fp(o.type, o.r);
    return it.x < o.x + ow && it.x + w > o.x && it.z < o.z + od && it.z + d > o.z;
  });
}
export const cellPos = (cx, cz) => ({ x: -COLS / 2 + cx + .5, z: -ROWS / 2 + cz + .5 });
export const itemPos = it => { const [w, d] = fp(it.type, it.r); return { x: -COLS / 2 + it.x + w / 2, z: -ROWS / 2 + it.z + d / 2 }; };
export const localCell = (lx, lz) => ({ x: Math.floor(lx + COLS / 2), z: Math.floor(lz + ROWS / 2) });
// локальные координаты участка ↔ мир (развёрнутый участок повёрнут на 180°)
export const toWorld = (i, lx, lz) => { const P = PLOTS[i]; return { x: P.x + P.f * lx, z: P.z + P.f * lz }; };
export const toLocal = (i, x, z) => { const P = PLOTS[i]; return { x: P.f * (x - P.x), z: P.f * (z - P.z) }; };
export const cellAt = (i, x, z) => { const l = toLocal(i, x, z); return localCell(l.x, l.z); };
export const plotAt = (x, z) => PLOTS.findIndex(p => !p.off && Math.abs(x - p.x) < PW / 2 - .1 && Math.abs(z - p.z) < PD / 2 - .1);
export const gateIn = i => toWorld(i, 0, cellPos(GATE.x, GATE.z).z);
export const gateOut = i => toWorld(i, 0, PD / 2 + .7);

// путь по пешеходной сети от точки a до точки b (обе — на тротуаре или дорожке): список точек без a
const near = p => {
  let best = null, bd = Infinity;
  for (const s of SEGS) {
    const q = s.h ? { x: Math.min(s.x1, Math.max(s.x0, p.x)), z: s.z } : { x: s.x, z: Math.min(s.z1, Math.max(s.z0, p.z)) };
    const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; best = { s, q }; }
  }
  return best;
};
export function netPath(a, b) {
  const A = near(a), B = near(b), key = p => `${Math.round(p.x * 100)},${Math.round(p.z * 100)}`;
  const pts = new Map(), adj = new Map();
  const add = p => { const k = key(p); if (!pts.has(k)) { pts.set(k, p); adj.set(k, []); } return k; };
  for (const s of SEGS) {
    const on = [];
    if (s.h) { on.push({ x: s.x0, z: s.z }, { x: s.x1, z: s.z }); for (const t of SEGS) if (!t.h && t.x >= s.x0 && t.x <= s.x1 && s.z >= t.z0 - .01 && s.z <= t.z1 + .01) on.push({ x: t.x, z: s.z }); }
    else { on.push({ x: s.x, z: s.z0 }, { x: s.x, z: s.z1 }); for (const t of SEGS) if (t.h && t.z >= s.z0 - .01 && t.z <= s.z1 + .01 && s.x >= t.x0 && s.x <= t.x1) on.push({ x: s.x, z: t.z }); }
    for (const E of [A, B]) if (E.s === s) on.push(E.q);
    on.sort((p, q) => s.h ? p.x - q.x : p.z - q.z);
    for (let i = 1; i < on.length; i++) { const u = add(on[i - 1]), v = add(on[i]), d = Math.hypot(on[i].x - on[i - 1].x, on[i].z - on[i - 1].z); adj.get(u).push([v, d]); adj.get(v).push([u, d]); }
  }
  const sk = add(A.q), tk = add(B.q), dist = new Map([[sk, 0]]), prev = new Map(), done = new Set();
  while (true) {
    let u = null, du = Infinity;
    for (const [k, d] of dist) if (!done.has(k) && d < du) { du = d; u = k; }
    if (u === null || u === tk) break;
    done.add(u);
    for (const [v, w] of adj.get(u)) if (du + w < (dist.get(v) ?? Infinity)) { dist.set(v, du + w); prev.set(v, u); }
  }
  const out = [b];
  for (let k = tk; k !== sk && k; k = prev.get(k)) out.unshift(pts.get(k));
  out.unshift(A.q);
  // убрать точки на прямой
  return out.filter((p, i) => i === 0 || i === out.length - 1 || !((Math.abs(out[i - 1].x - p.x) < .01 && Math.abs(out[i + 1].x - p.x) < .01) || (Math.abs(out[i - 1].z - p.z) < .01 && Math.abs(out[i + 1].z - p.z) < .01)));
}
// на тротуаре/дорожке ли точка (а не на участке или газоне)
export const onStreet = (x, z) => near({ x, z }).q && Math.hypot(near({ x, z }).q.x - x, near({ x, z }).q.z - z) < 1.6;

// ---------- карта: чанки и проверки редактора ----------
export const CH = 48; // сторона чанка, м
export const chunkOf = (x, z) => Math.floor(x / CH) + ',' + Math.floor(z / CH);
export const plotChunk = i => chunkOf(PLOTS[i].x, PLOTS[i].z);
// чанки, чей квадрат ближе r от точки
export function chunksNear(x, z, r) {
  const out = [], a = Math.floor((x - r) / CH), b = Math.floor((x + r) / CH), c = Math.floor((z - r) / CH), d = Math.floor((z + r) / CH);
  for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) {
    const dx = Math.max(i * CH - x, 0, x - (i + 1) * CH), dz = Math.max(j * CH - z, 0, z - (j + 1) * CH);
    if (dx * dx + dz * dz <= r * r) out.push(i + ',' + j);
  }
  return out;
}
export const MAP_X = 140, MAP_Z0 = ROADS[0] - 60, MAP_Z1 = ROADS[ROADS.length - 1] + 60;
// новый участок прилипает калиткой к ближайшему тротуару
export function plotSpot(x, z) {
  let best = null;
  for (const rz of ROADS) for (const f of [1, -1]) { const pz = rz - f * (EDGE + PD / 2), d = Math.abs(pz - z); if (!best || d < best.d) best = { x: Math.round(x * 5) / 5, z: pz, f, d }; }
  return { x: best.x, z: best.z, f: best.f };
}
// можно ли поставить участок: не на дорогах, дорожках и других участках
export function plotFree(x, z, f) {
  if (![1, -1].includes(f) || !Number.isFinite(x) || !Number.isFinite(z)) return false;
  if (Math.abs(x) > MAP_X || z < MAP_Z0 || z > MAP_Z1) return false;
  if (!ROADS.some(rz => Math.abs(rz - f * (EDGE + PD / 2) - z) < .01)) return false; // калитка на тротуар
  if (ROADS.some(rz => Math.abs(z - rz) < PD / 2 + EDGE - .01)) return false;
  const Z0 = ROADS[0], Z1 = ROADS[ROADS.length - 1];
  if (z + PD / 2 > Z0 && z - PD / 2 < Z1 && CROSSES.some(cx => Math.abs(x - cx) < PW / 2 + 3.3)) return false;
  if (ALL_PATHS.some(p => Math.abs(x - p.x) < PW / 2 + 1.3 && z + PD / 2 > p.z0 && z - PD / 2 < p.z1)) return false;
  if (riverHit(x, z, PW / 2, PD / 2) || pitHit(x, z, PW / 2, PD / 2) || siteHit(x, z, PW / 2, PD / 2) || fairHit(x, z, PW / 2, PD / 2) || museumHit(x, z, PW / 2, PD / 2) || snowHit(x, z, PW / 2, PD / 2) || shipHit(x, z, PW / 2, PD / 2) || cafeHit(x, z, PW / 2, PD / 2) || railHit(x, z, PW / 2, PD / 2)) return false;
  return !PLOTS.some(p => !p.off && Math.abs(x - p.x) < PW + .4 && Math.abs(z - p.z) < PD + .4);
}
// можно ли поставить предмет на улице (центр x,z; размеры w×d м): не на асфальте, тротуарах, дорожках и участках
export function streetFree(x, z, w, d) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > MAP_X + 10 || z < MAP_Z0 - 10 || z > MAP_Z1 + 10) return false;
  const hw = w / 2, hd = d / 2, Z0 = ROADS[0], Z1 = ROADS[ROADS.length - 1];
  if (ROADS.some(rz => Math.abs(z - rz) < EDGE + hd)) return false;
  if (z + hd > Z0 && z - hd < Z1 && CROSSES.some(cx => Math.abs(x - cx) < 3.2 + hw)) return false;
  if (ALL_PATHS.some(p => Math.abs(x - p.x) < 1.2 + hw && z + hd > p.z0 && z - hd < p.z1)) return false;
  if (riverHit(x, z, hw, hd) || pitHit(x, z, hw, hd) || siteHit(x, z, hw, hd) || fairHit(x, z, hw, hd) || museumHit(x, z, hw, hd) || snowHit(x, z, hw, hd) || shipHit(x, z, hw, hd) || cafeHit(x, z, hw, hd) || railHit(x, z, hw, hd)) return false;
  if (MARKETS.some(m => Math.abs(x - m.x) < 1.6 + hw && Math.abs(z - m.z) < 2.2 + hd)) return false;
  return !PLOTS.some(p => !p.off && Math.abs(x - p.x) < PW / 2 + hw && Math.abs(z - p.z) < PD / 2 + hd);
}

// задевает ли прямоугольник (центр x,z; полуразмеры hw,hd) реку, набережную или дорожки к мостикам
export function riverHit(x, z, hw, hd) {
  if (z + hd > RIVER.z0 - .5 && z - hd < RIVER.z1 + .5) return true;
  if (Math.abs(z - QUAY) < .65 + hd && Math.abs(x) < QUAY_X + hw) return true;
  return BRIDGES.some(bx => Math.abs(x - bx) < 1.2 + hw && z + hd > SOUTH + SIDE && z - hd < QUAY);
}
// открытая вода реки: сюда можно закинуть удочку (под мостиком — нет)
export const waterAt = (x, z) => z > RIVER.z0 + .35 && z < RIVER.z1 - .35 && Math.abs(x) < 165 && !BRIDGES.some(b => Math.abs(x - b) < 1.45);
// высота земли под ногами: на мостиках настил горбиком
export function groundY(x, z) {
  if (x > RAIL.x - 15 && x < RAIL.x + 13 && z > RAIL.z + 1.35 && z < RAIL.z + 4.4) return .16; // платформа станции
  const L = RIVER.z1 - RIVER.z0 + 2, t = (z - RIVER.z0 + 1) / L;
  if (t <= 0 || t >= 1 || !BRIDGES.some(b => Math.abs(x - b) < 1.4)) return 0;
  return .13 + Math.sin(t * Math.PI) * .55;
}
