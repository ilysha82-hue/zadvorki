// Обсерватория: ночное небо в окуляре. Зажигаешь звёзды — складывается созвездие; падающую звезду можно поймать.
import { CONSTS } from './data.js';
import { S, act, nightOf, now, isMine } from './state.js';
import { isNight } from './weather.js';
import { t } from './i18n.js';

let box = null, raf = 0;
export const starsOpen = () => !!box;
export function closeStars() { cancelAnimationFrame(raf); box?.remove(); box = null; }
// done(вид, итог) — показать награду
export function openStars(pi, id, done) {
  closeStars();
  const keys = Object.keys(CONSTS), key = keys[nightOf(now()) % keys.length], C = CONSTS[key], lit = new Set(), seen = S.sk?.n === nightOf(now()) && S.sk.sky;
  if (seen) C.p.forEach((_, i) => lit.add(i));
  let full = seen, glow = seen ? 1 : 0, fall = null, next = performance.now() + 2500, wish = [];
  box = document.createElement('div'); box.id = 'stars';
  box.innerHTML = `<canvas></canvas><h2></h2><div class="cons"></div><button class="x">✕</button>`; document.body.appendChild(box);
  const cv = box.querySelector('canvas'), c = cv.getContext('2d'), H2 = box.querySelector('h2'), L = box.querySelector('.cons');
  const list = () => { L.innerHTML = keys.map(k => { const q = CONSTS[k], on = (S.cons || []).includes(k); return `<span class="${on ? 'on' : ''}" title="${on ? t(q.name) : ''}"><svg viewBox="-1.2 -1.2 2.4 2.4">${on ? q.e.map(([a, b]) => `<line x1="${q.p[a][0]}" y1="${q.p[a][1]}" x2="${q.p[b][0]}" y2="${q.p[b][1]}"/>`).join('') : ''}${q.p.map(([x, y]) => on ? `<circle cx="${x}" cy="${y}" r=".11"/>` : '').join('')}</svg></span>`; }).join(''); H2.textContent = full ? t(C.name) : ''; };
  list();
  const back = Array.from({ length: 260 }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 1.1 + .3, Math.random() * 6]);
  let W, R, dpr; const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = Math.min(innerWidth, innerHeight - 90) - 16; R = W / 2; cv.style.width = cv.style.height = W + 'px'; cv.width = cv.height = W * dpr; }; size();
  const at = i => [R + C.p[i][0] * R * .66, R + C.p[i][1] * R * .66];
  const tap = e => {
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (fall && Math.hypot(x - fall.x, y - fall.y) < 55) { wish.push({ x: fall.x, y: fall.y, t: 0 }); fall = null; next = performance.now() + 12e3; return done('fall', act.star(pi, id, 1)); }
    let n = -1, d = 30; C.p.forEach((_, i) => { const [a, q] = at(i), r = Math.hypot(a - x, q - y); if (r < d) { d = r; n = i; } });
    if (n < 0 || lit.has(n)) return; lit.add(n);
    if (lit.size === C.p.length && !full) { full = true; const r = act.star(pi, id, 0); list(); done('sky', r, key); }
  };
  cv.addEventListener('pointerdown', tap); box.querySelector('.x').onclick = closeStars; box.addEventListener('pointerdown', e => { if (e.target === box) closeStars(); });
  let last = performance.now();
  const draw = T => {
    if (!box) return; raf = requestAnimationFrame(draw); const dt = Math.min(.1, Math.max(0, (T - last) / 1000)), s = T / 1000; last = T; if (!isNight(now())) return closeStars();
    if (Math.abs(Math.min(innerWidth, innerHeight - 90) - 16 - W) > 1) size();
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(R, R, R - 9, 0, 7); c.clip();
    const g = c.createRadialGradient(R, R * .8, 0, R, R, R); g.addColorStop(0, '#2b3f86'); g.addColorStop(.6, '#161f52'); g.addColorStop(1, '#080c26'); c.fillStyle = g; c.fillRect(0, 0, W, W);
    c.save(); c.translate(R, R); c.rotate(-.7); const m = c.createLinearGradient(0, -R * .4, 0, R * .4); m.addColorStop(0, 'rgba(190,180,255,0)'); m.addColorStop(.5, 'rgba(200,190,255,.16)'); m.addColorStop(1, 'rgba(190,180,255,0)'); c.fillStyle = m; c.fillRect(-W, -R * .4, W * 2, R * .8); c.restore(); // Млечный Путь
    for (const [x, y, r, p] of back) { c.globalAlpha = .35 + .35 * Math.sin(s * 1.4 + p); c.fillStyle = '#dfe8ff'; c.beginPath(); c.arc(R + x * R, R + y * R, r, 0, 7); c.fill(); } c.globalAlpha = 1;
    if (full) glow = Math.min(1, glow + dt * 1.4);
    for (const [a, b] of C.e) if (lit.has(a) && lit.has(b)) { const [x, y] = at(a), [u, v] = at(b); c.strokeStyle = `rgba(255,226,150,${.55 + glow * .35})`; c.lineWidth = 2 + glow * 1.5; c.shadowColor = '#ffd36a'; c.shadowBlur = glow * 14; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); c.shadowBlur = 0; }
    C.p.forEach((_, i) => {
      const [x, y] = at(i), on = lit.has(i), r = on ? 6.5 : 4.5 + Math.sin(s * 3 + i) * .7, h = c.createRadialGradient(x, y, 0, x, y, r * 3.4); h.addColorStop(0, on ? 'rgba(255,220,120,.9)' : 'rgba(190,215,255,.75)'); h.addColorStop(1, 'rgba(160,190,255,0)');
      c.fillStyle = h; c.beginPath(); c.arc(x, y, r * 3.4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? r * .42 : r * 1.35; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill();
      if (!on) { const q = (s * .7 + i * .13) % 1; c.strokeStyle = `rgba(255,255,255,${(1 - q) * .45})`; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 9 + q * 13, 0, 7); c.stroke(); }
    });
    if (!fall && T > next) { const l = Math.random() < .5 ? 1 : -1; fall = { x: R - l * R * .75, y: R * (.25 + Math.random() * .4), vx: l * R * .75, vy: R * (.2 + Math.random() * .25), t: 0 }; }
    if (fall) { fall.t += dt; fall.x += fall.vx * dt; fall.y += fall.vy * dt; const f = fall, q = c.createLinearGradient(f.x, f.y, f.x - f.vx * .4, f.y - f.vy * .4); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(160,200,255,0)'); c.strokeStyle = q; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x - f.vx * .4, f.y - f.vy * .4); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x, f.y, 5, 0, 7); c.fill(); if (f.t > 2) { fall = null; next = T + 3500 + Math.random() * 4000; } }
    wish = wish.filter(w => (w.t += dt) < 1); for (const w of wish) for (let k = 0; k < 10; k++) { const a = k * .628; c.globalAlpha = 1 - w.t; c.fillStyle = '#ffe28a'; c.beginPath(); c.arc(w.x + Math.cos(a) * w.t * 70, w.y + Math.sin(a) * w.t * 70, 4 * (1 - w.t) + 1, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.restore(); c.lineWidth = 12; c.strokeStyle = '#7a5226'; c.beginPath(); c.arc(R, R, R - 8, 0, 7); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#e0b25a'; c.beginPath(); c.arc(R, R, R - 13, 0, 7); c.stroke(); // латунный ободок
  };
  raf = requestAnimationFrame(draw);
}
