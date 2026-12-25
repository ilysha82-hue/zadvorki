// Тир: десять выстрелов по уткам. finish(попаданий) → обещание с наградой; again() → оплатить ещё раз.
import { t } from './i18n.js';
import { BULLETS, SHOT_COST } from './fair.js';
import { money } from './i18n.js';
let box = null, raf = 0;
export const tirOpen = () => !!box;
export function closeTir() { cancelAnimationFrame(raf); box?.remove(); box = null; }
export function openTir({ finish, again, left }) {
  closeTir(); box = document.createElement('div'); box.id = 'tir';
  box.innerHTML = '<canvas></canvas><div class="end hide"></div><button class="x">✕</button>'; document.body.appendChild(box);
  const me = box, cv = box.querySelector('canvas'), c = cv.getContext('2d'), E = box.querySelector('.end');
  let W, H, dpr, n = BULLETS, hit = 0, over = false, last = performance.now(), fx = [], aim = null, T0 = last;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = Math.min(innerWidth - 16, 720); H = Math.min(W * (innerWidth < 500 ? 1.05 : .7), innerHeight - 40); cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = W * dpr; cv.height = H * dpr; }; size();
  const lanes = [{ y: .36, v: .2, s: .8 }, { y: .55, v: -.27, s: .95 }, { y: .75, v: .34, s: 1.1 }].map(l => ({ ...l, d: Array.from({ length: 4 }, (_, i) => ({ x: i / 4 + .05, down: 0, gold: 0 })) }));
  const R = () => Math.min(W, 560) * .062, X = d => (d.x * 1.3 - .15) * W;
  async function end() {
    if (over) return; over = true; const r = await finish(hit); if (box !== me) return;
    E.classList.remove('hide'); const L = left();
    E.innerHTML = `<h2>🎯 ${hit}/${BULLETS}</h2><p>${r?.tok ? `+${r.tok} 🎟️` : ''} ${r?.xp ? `+${r.xp} ⭐` : ''}</p>${L > 0 ? `<button class="ok">${t('Ещё раз')} · ${money(SHOT_COST)}</button>` : ''}`;
    const b = E.querySelector('.ok'); if (b) b.onclick = async () => { b.disabled = true; if (await again() && box === me) openTir({ finish, again, left }); else b.disabled = false; };
  }
  cv.addEventListener('pointerdown', e => {
    if (over || !n) return; const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; n--; aim = { x, y, k: 1 }; let ok = false;
    for (const l of [...lanes].reverse()) { const d = l.d.find(d => !d.down && Math.hypot((X(d) - x) / 1.25, l.y * H - y) < R() * l.s + 6); if (d) { d.down = .001; hit++; ok = true; break; } }
    fx.push({ x, y, t: 0, ok }); if (!n) setTimeout(end, 700);
  });
  cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); aim = { x: e.clientX - b.left, y: e.clientY - b.top, k: aim?.k || 0 }; });
  box.querySelector('.x').onclick = async () => { if (!over && n < BULLETS) { over = true; await finish(hit); } closeTir(); };
  const duck = (x, y, r, dir, down) => {
    c.save(); c.translate(x, y + down * r * 1.6); c.scale(dir, Math.max(.05, 1 - down)); c.fillStyle = '#f2b632'; c.strokeStyle = '#8a5a14'; c.lineWidth = r * .07;
    c.beginPath(); c.moveTo(-r * 1.25, -r * .35); c.quadraticCurveTo(-r * .9, r * .75, 0, r * .72); c.quadraticCurveTo(r, r * .7, r * .95, -r * .1); c.quadraticCurveTo(r * .5, -r * .3, r * .1, -r * .1); c.quadraticCurveTo(-r * .6, r * .1, -r * 1.25, -r * .35); c.fill(); c.stroke();
    c.beginPath(); c.arc(r * .62, -r * .5, r * .44, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e8762a'; c.beginPath(); c.moveTo(r, -r * .62); c.lineTo(r * 1.45, -r * .42); c.lineTo(r, -r * .3); c.fill(); c.fillStyle = '#1c1614'; c.beginPath(); c.arc(r * .75, -r * .6, r * .08, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * .1, r * .25, r * .3, 0, 7); c.fill(); c.fillStyle = '#d4432f'; c.beginPath(); c.arc(-r * .1, r * .25, r * .17, 0, 7); c.fill(); c.restore();
  };
  const draw = now => {
    if (box !== me) return; raf = requestAnimationFrame(draw); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)), s = now / 1000; last = now; if (!over && now - T0 > 40e3) end();
    if (Math.abs(Math.min(innerWidth - 16, 720) - W) > 1) size(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd0ea'); g.addColorStop(1, '#d6eef2'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#8cc06a'; c.beginPath(); c.moveTo(0, H * .34); for (let i = 0; i <= 20; i++) c.lineTo(i / 20 * W, H * (.27 + Math.sin(i * .9) * .025)); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    for (const [li, l] of lanes.entries()) {
      for (const d of l.d) { d.x += l.v * dt * (1 + (BULLETS - n) * .05) / 1.3; if (d.x > 1) { d.x -= 1; d.down = 0; } if (d.x < 0) { d.x += 1; d.down = 0; } if (d.down) d.down = Math.min(1, d.down + dt * 5); if (d.down < 1) duck(X(d), l.y * H + Math.sin(s * 3 + d.x * 20) * 3, R() * l.s, Math.sign(l.v), d.down); }
      const y = l.y * H + R() * l.s * .55; c.fillStyle = ['#5fb4d4', '#4a9fc4', '#3a8ab0'][li]; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * W, y + Math.sin(i * 1.3 + s * 2 * Math.sign(l.v)) * H * .012); c.lineTo(W, H); c.fill();
    }
    const q = W / 11; for (let i = 0; i < 11; i++) { c.fillStyle = i % 2 ? '#fbf4e6' : '#d4432f'; c.fillRect(i * q, 0, q + 1, H * .09); c.beginPath(); c.arc(i * q + q / 2, H * .09, q / 2, 0, Math.PI); c.fill(); }
    c.fillStyle = '#a8763f'; c.fillRect(0, H * .9, W, H * .1); c.fillStyle = '#c9975c'; c.fillRect(0, H * .89, W, H * .025);
    for (let i = 0; i < BULLETS; i++) { c.globalAlpha = i < n ? 1 : .25; c.fillStyle = '#e8c23a'; c.beginPath(); c.roundRect(14 + i * 15, H * .93, 8, H * .05, 4); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#fff'; c.font = `900 ${Math.round(H * .055)}px Nunito, sans-serif`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('🎯 ' + hit, W - 14, H * .955);
    fx = fx.filter(f => (f.t += dt) < .6); for (const f of fx) { c.globalAlpha = 1 - f.t / .6; c.fillStyle = f.ok ? '#ffe07a' : '#fff'; for (let i = 0; i < (f.ok ? 9 : 5); i++) { const a = i * 2.4, r = f.t * (f.ok ? 90 : 34); c.beginPath(); c.arc(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, f.ok ? 5 : 3, 0, 7); c.fill(); } c.globalAlpha = 1; }
    if (aim && !over) { aim.k = Math.max(0, aim.k - dt * 5); const r = 17 + aim.k * 10; c.strokeStyle = '#b3261a'; c.lineWidth = 2.5; c.beginPath(); c.arc(aim.x, aim.y, r, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(aim.x + a * r * .5, aim.y + b * r * .5); c.lineTo(aim.x + a * r * 1.4, aim.y + b * r * 1.4); } c.stroke(); }
  };
  raf = requestAnimationFrame(draw);
}
