// Свободная ходьба героя: сетка 0,5 м на весь посёлок, поиск пути A* в 8 направлениях и спрямление.
// Мешают: заборы участков (кроме калиток), река (кроме мостиков), стволы деревьев, постройки, грядки —
// но грядки и деревья ужаты, так что между соседними можно пройти.
import { PLOTS, PW, PD, RIVER, BRIDGES } from './layout.js';

export const CELL = .5;
let X0 = -170, Z0 = -140; const NX = 680, NZ = 580; // покрытие: x −170…170, z −140…150 (внутри дома — своя область)
const grid = new Uint8Array(NX * NZ);
const ix = x => Math.floor((x - X0) / CELL), iz = z => Math.floor((z - Z0) / CELL);
const cx = i => X0 + (i + .5) * CELL, cz = j => Z0 + (j + .5) * CELL;
const inside = (i, j) => i >= 0 && j >= 0 && i < NX && j < NZ;
export const blockedAt = (x, z) => { const i = ix(x), j = iz(z); return !inside(i, j) || grid[j * NX + i] === 1; };

function rect(x0, z0, x1, z1) {
  const a = Math.max(0, ix(x0 + CELL / 2)), b = Math.min(NX - 1, ix(x1 - CELL / 2)), c = Math.max(0, iz(z0 + CELL / 2)), d = Math.min(NZ - 1, iz(z1 - CELL / 2));
  for (let j = c; j <= d; j++) grid.fill(1, j * NX + a, j * NX + b + 1);
}
function circle(x, z, r) {
  for (let j = iz(z - r); j <= iz(z + r); j++) for (let i = ix(x - r); i <= ix(x + r); i++)
    if (inside(i, j) && (cx(i) - x) ** 2 + (cz(j) - z) ** 2 <= r * r) grid[j * NX + i] = 1;
  const i = ix(x), j = iz(z); if (inside(i, j)) grid[j * NX + i] = 1; // хотя бы клетка под стволом
}

// obs: { plots: [{ i, gateOpen }], rects: [[x0,z0,x1,z1]], circles: [[x,z,r]] }
// внутри дома: всё закрыто, кроме комнаты [x0, z0, x1, z1]; rects — мебель
export function buildRoom(b, rects) {
  X0 = b[0] - 2; Z0 = b[1] - 2; grid.fill(1);
  const a = ix(b[0] + .3), c = ix(b[2] - .3), d = iz(b[1] + .3), e = iz(b[3]);
  for (let j = d; j <= e; j++) grid.fill(0, j * NX + a, j * NX + c + 1);
  for (const r of rects) rect(...r);
}
// шахта: w×h клеток со стороной c, левый верхний угол (x0, z0); open(i) — есть ли проход. У стен — полоса в полметра
export function buildPit(x0, z0, w, h, c, open) {
  X0 = x0; Z0 = z0; grid.fill(1); const n = c / CELL, ok = (a, b) => a >= 0 && b >= 0 && a < w && b < h && open(b * w + a);
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
    if (!ok(a, b)) continue;
    const l = ok(a - 1, b) ? 0 : 1, r = ok(a + 1, b) ? 0 : 1, t = ok(a, b - 1) ? 0 : 1, d = ok(a, b + 1) ? 0 : 1;
    for (let j = b * n + t; j < (b + 1) * n - d; j++) grid.fill(0, j * NX + a * n + l, j * NX + (a + 1) * n - r);
  }
}
export const block = (x, z, hw, hd) => rect(x - hw, z - hd, x + hw, z + hd);
export function build(obs) {
  X0 = -170; Z0 = -140; grid.fill(0);
  // река: от берега до берега, кроме мостиков
  const z0 = RIVER.z0 + .2, z1 = RIVER.z1 - .2;
  let x = X0;
  for (const b of [...BRIDGES].sort((a, c) => a - c)) { rect(x, z0, b - 1.15, z1); x = b + 1.15; }
  rect(x, z0, X0 + NX * CELL, z1);
  // заборы: периметр участка полосой в одну клетку, в калитке проём 2 м
  for (const { i, gateOpen, open4 } of obs.plots) {
    const P = PLOTS[i], L = P.x - PW / 2, R = P.x + PW / 2, T = P.z - PD / 2, B = P.z + PD / 2, w = .3;
    if (open4) { // общественный: проходы посередине всех сторон
      const g = .9;
      for (const z of [T, B]) { rect(L - w, z - w, P.x - g, z + w); rect(P.x + g, z - w, R + w, z + w); }
      for (const x of [L, R]) { rect(x - w, T - w, x + w, P.z - g); rect(x - w, P.z + g, x + w, B + w); }
      continue;
    }
    const gz = P.f > 0 ? B : T, other = P.f > 0 ? T : B;
    rect(L - w, other - w, R + w, other + w);
    rect(L - w, T - w, L + w, B + w); rect(R - w, T - w, R + w, B + w);
    if (gateOpen) { rect(L - w, gz - w, P.x - 1.1, gz + w); rect(P.x + 1.1, gz - w, R + w, gz + w); }
    else rect(L - w, gz - w, R + w, gz + w);
  }
  for (const r of obs.rects) rect(...r);
  for (const c of obs.circles) circle(...c);
}

// ближайшая свободная клетка к точке (по спирали)
function freeNear(i, j, maxR = 12) {
  if (inside(i, j) && !grid[j * NX + i]) return [i, j];
  for (let r = 1; r <= maxR; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
    const a = i + di, b = j + dj; if (inside(a, b) && !grid[b * NX + a]) return [a, b];
  }
  return null;
}
// прямая видимость: отрезок не задевает занятые клетки
function clear(ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (CELL * .4));
  for (let k = 1; k < n; k++) { const t = k / n; if (blockedAt(ax + (bx - ax) * t, az + (bz - az) * t)) return false; }
  return true;
}

// путь от from к цели: goal — точка {x, z} или функция (x, z) → годится ли клетка (подойти к предмету), hint — куда тянуться
// возвращает список точек без начальной; null — не дойти
export function findPath(from, goal, hint) {
  let si = ix(from.x), sj = iz(from.z);
  if (!inside(si, sj)) return null;
  const start = grid[sj * NX + si] ? freeNear(si, sj, 4) : [si, sj]; if (!start) return null;
  [si, sj] = start;
  let ok, hx, hz, end = null;
  if (typeof goal === 'function') { ok = (i, j) => goal(cx(i), cz(j)); hx = hint.x; hz = hint.z; }
  else { const g = freeNear(ix(goal.x), iz(goal.z)); if (!g) return null; end = g; ok = (i, j) => i === g[0] && j === g[1]; hx = cx(g[0]); hz = cz(g[1]); }
  const H = (i, j) => { const dx = Math.abs(cx(i) - hx), dz = Math.abs(cz(j) - hz); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
  const gs = new Map(), prev = new Map(), heap = [], key = (i, j) => j * NX + i;
  const push = (f, k) => { heap.push([f, k]); let n = heap.length - 1; while (n > 0) { const p = (n - 1) >> 1; if (heap[p][0] <= heap[n][0]) break; [heap[p], heap[n]] = [heap[n], heap[p]]; n = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let n = 0; for (;;) { const l = 2 * n + 1, r = l + 1; let m = n; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === n) break; [heap[m], heap[n]] = [heap[n], heap[m]]; n = m; } } return top; };
  const sk = key(si, sj); gs.set(sk, 0); push(H(si, sj), sk);
  let found = null, budget = 160000;
  while (heap.length && budget-- > 0) {
    const [, k] = pop(), i = k % NX, j = (k - i) / NX, g = gs.get(k);
    if (ok(i, j)) { found = k; break; }
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const a = i + di, b = j + dj; if (!inside(a, b) || grid[b * NX + a]) continue;
      if (di && dj && (grid[j * NX + a] || grid[b * NX + i])) continue; // не срезать углы
      const nk = key(a, b), ng = g + (di && dj ? 1.414 : 1) * CELL;
      if (ng < (gs.get(nk) ?? Infinity)) { gs.set(nk, ng); prev.set(nk, k); push(ng + H(a, b), nk); }
    }
  }
  if (found == null) return null;
  const cells = [];
  for (let k = found; k !== sk; k = prev.get(k)) cells.unshift({ x: cx(k % NX), z: cz((k - k % NX) / NX) });
  if (end && typeof goal !== 'function' && !grid[iz(goal.z) * NX + ix(goal.x)]) cells.push({ x: goal.x, z: goal.z }); // в точку клика
  // спрямление: из каждой точки идём в самую дальнюю видимую
  const out = []; let a = { x: from.x, z: from.z }, n = 0;
  while (n < cells.length) {
    let far = n; for (let m = cells.length - 1; m > n; m--) if (clear(a.x, a.z, cells[m].x, cells[m].z)) { far = m; break; }
    a = cells[far]; out.push(a); n = far + 1;
  }
  return out;
}
