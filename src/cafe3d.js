// Кафе у реки: домик с витриной и полосатым навесом, терраса со столиками, гирлянда, меловая доска. Лицом к +z.
import * as THREE from 'three';
import { Kit, matSolid } from './kit.js';
import { kits, roof, win, matWin, matLamp } from './models.js';

export const TABLES = [[-5.6, -2.6], [-2.2, -2.6], [-5.6, .6], [-2.2, .6], [-3.9, 3.8]];
// места: [x, z, поворот лицом к столу]
export const CHAIRS = TABLES.flatMap(([x, z]) => [[x - .95, z, Math.PI / 2], [x + .95, z, -Math.PI / 2]]);
export const CAFE_BLOCKS = [[.3, -4, 6.6, .8], [6.1, 1.2, 6.9, 2.6], [-.2, 1.5, .8, 2.1]];
export function cafeModel(sign) {
  const g = new THREE.Group(), [k, , gl] = kits(), l = new Kit(0), d = new Kit(.03), W = '#f6dcc0', T = '#fffaf0', R = '#2f7f78', A = '#d8584a', TB = '#7a5232';
  const add = (q, m, pick) => { const o = new THREE.Mesh(q.geo(), m); o.castShadow = m === matSolid; o.receiveShadow = true; o.userData.pick = { cafe: pick }; g.add(o); };
  for (let i = 0; i < 15; i++) d.box(.96, .08, 11.2, i % 2 ? '#c89a62' : '#bd8e56', -7 + i, .04, .2, 0, 0, 0, .01); // настил
  k.box(6.2, .3, 4.6, '#a69c8b', 3.4, .15, -1.6, 0, 0, 0, .03); k.box(5.9, 2.9, 4.2, W, 3.4, 1.7, -1.6, 0, 0, 0, .03); k.box(6, .5, 4.3, '#c98f62', 3.4, .5, -1.6, 0, 0, 0, .02); for (const x of [.5, 6.3]) k.box(.2, 2.9, .2, T, x, 1.7, .48, 0, 0, 0, .02);
  roof(k, 'hip', 6.7, 5, 1.5, R, 3.2, { x: 3.4, z: -1.6, rows: 6 }); k.box(.6, 1.3, .6, '#b5654a', 5, 4.4, -2.4, 0, 0, 0, .03); k.box(.74, .14, .74, '#8d4a36', 5, 5.05, -2.4, 0, 0, 0, .02);
  gl.box(2.5, 1.25, .05, '#ffe3a6', 2.1, 1.65, .52, 0, 0, 0, 0); for (const x of [.8, 1.67, 2.53, 3.4]) k.box(.08, 1.4, .1, T, x, 1.65, .55, 0, 0, 0, .01); for (const y of [1, 2.3]) k.box(2.7, .1, .12, T, 2.1, y, .55, 0, 0, 0, .01); // витрина
  for (let i = 0; i < 4; i++) { const x = 1.1 + i * .66; k.cyl(.17, .14, .05, T, x, 1.08, .74, 0, 0, 0, 14); k.cyl(.13, .14, .12, ['#a5672f', '#f3b8c4', '#e8a93a', '#7a4326'][i], x, 1.16, .74, 0, 0, 0, 12); k.ball(.05, ['#fff', '#d4432f', '#fff', '#f3e0c0'][i], x, 1.25, .74, 1, 1, 1, 7); } k.box(2.8, .06, .36, TB, 2.1, 1.03, .72, 0, 0, 0, .01); // пирожные на прилавке
  k.box(1.15, 2.1, .1, T, 5, 1.35, .52, 0, 0, 0, .03); k.box(.95, 1.95, .1, '#8a4a2e', 5, 1.28, .56, 0, 0, 0, .02); gl.box(.6, .8, .05, '#ffe3a6', 5, 1.65, .6, 0, 0, 0, 0); k.ball(.05, '#d8b25a', 5.32, 1.2, .64, 1, 1, 1, 7); k.box(1.4, .14, .6, '#c0b7a6', 5, .12, .95, 0, 0, 0, .02);
  for (let j = 0; j < 20; j++) { const x = .55 + j * .3, c = j % 2 ? '#fbf7ee' : A; k.box(.3, .05, 1.35, c, x, 2.72, 1.1, .32, 0, 0, .005); k.box(.3, .2, .05, c, x, 2.42, 1.76, 0, 0, 0, .01); } // навес
  win(k, gl, 2, 3.0, .46, null, false); for (const z of [-2.6, -.8]) { k.box(.07, .9, .9, T, .44, 1.85, z, 0, 0, 0, .02); gl.box(.04, .72, .72, '#ffe3a6', .4, 1.85, z, 0, 0, 0, 0); k.box(.2, .16, .9, '#8a5a34', .34, 1.32, z, 0, 0, 0, .02); for (let i = 0; i < 6; i++) k.ball(.08, i % 2 ? '#5c9a3c' : ['#ef6f8e', '#f6d34a', '#fff'][i % 3], .3, 1.44, z - .36 + i * .14, 1, 1, 1, 6); }
  { const y = 5.15, x = 2.1, z = .1; k.cyl(.45, .3, .6, T, x, y, z, 0, 0, 0, 20); k.cyl(.4, .4, .03, '#6b3f22', x, y + .3, z, 0, 0, 0, 20); k.torus(.19, .055, T, x + .5, y + .02, z, 0, 0, 0); k.cyl(.62, .5, .07, T, x, y - .33, z, 0, 0, 0, 22); k.box(.12, .7, .12, TB, x, y - .65, z, 0, 0, 0, .01); k.cyl(.455, .425, .1, A, x, y + .1, z, 0, 0, 0, 20); } // большая чашка на крыше
  for (const [x, z] of TABLES) { d.cyl(.52, .52, .06, '#fbf7ee', x, .84, z, 0, 0, 0, 22); d.torus(.52, .03, TB, x, .84, z, Math.PI / 2); d.cyl(.05, .05, .76, '#4a5058', x, .46, z, 0, 0, 0, 8); d.cyl(.3, .34, .05, '#4a5058', x, .1, z, 0, 0, 0, 14); d.cyl(.06, .05, .12, '#e9f1f5', x, .93, z, 0, 0, 0, 9); d.ball(.07, '#ef6f8e', x, 1.05, z, 1, 1, 1, 7); for (const s of [-1, 1]) { d.cyl(.1, .08, .02, '#dfe8ec', x + s * .28, .88, z + .12, 0, 0, 0, 12); d.cyl(.055, .045, .09, s > 0 ? A : R, x + s * .28, .93, z + .12, 0, 0, 0, 10); } }
  for (const [x, z, r] of CHAIRS) { const s = r > 0 ? -1 : 1; d.cyl(.25, .25, .06, '#d9a860', x, .5, z, 0, 0, 0, 14); for (const a of [-1, 1]) for (const b of [-1, 1]) d.beam([x + a * .15, .5, z + b * .15], [x + a * .21, .08, z + b * .21], .045, TB); for (const b of [-.18, 0, .18]) d.box(.04, .5, .05, TB, x + s * .23, .78, z + b, 0, 0, 0, .01); d.box(.06, .1, .5, '#d9a860', x + s * .24, 1.03, z, 0, 0, 0, .02); }
  k.box(.7, 1, .06, TB, .3, .62, 1.8, -.16, 0, 0, .02); k.box(.58, .84, .03, '#2c3a34', .3, .65, 1.84, -.16, 0, 0, .01); for (let i = 0; i < 4; i++) k.box(.36 - (i % 2) * .1, .035, .02, i ? '#f2efe4' : '#ffd25a', .3, .92 - i * .16, 1.9 - i * .026, -.16, 0, 0, 0); // меловая доска
  const P = [[-7.2, -5], [-7.2, 5.4], [.2, 5.4], [6.9, 5.4]]; for (const [x, z] of P) { k.cyl(.05, .06, 2.9, TB, x, 1.45, z, 0, 0, 0, 7); k.ball(.09, '#d8b25a', x, 2.94, z, 1, 1, 1, 8); }
  for (let j = 0; j < 3; j++) { const [a, b] = [P[j], P[j + 1]], n = 11; let q = null; for (let i = 0; i <= n; i++) { const u = i / n, p = [a[0] + (b[0] - a[0]) * u, 2.85 - Math.sin(u * Math.PI) * .45, a[1] + (b[1] - a[1]) * u]; if (q) k.beam(q, p, .02, '#4a5058'); if (i && i < n) l.ball(.075, '#ffdf8a', p[0], p[1] - .09, p[2], 1, 1.2, 1, 7); q = p; } } // гирлянда
  for (const [x, z] of [[-7, -3.8], [6.5, 1.9], [-7, 4.4], [6.5, 4.6]]) { k.cyl(.3, .22, .5, '#b5654a', x, .33, z, 0, 0, 0, 14); for (let i = 0; i < 7; i++) k.ball(.2, i % 3 ? '#4e8a3c' : '#ef6f8e', x + Math.sin(i * 2.4) * .2, .72 + (i % 2) * .14, z + Math.cos(i * 2.4) * .2, 1, 1, 1, 7); }
  add(d, matSolid, 'sit'); add(k, matSolid, 'menu'); add(gl, matWin, 'menu'); add(l, matLamp, 'menu');
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .62), new THREE.MeshStandardMaterial({ map: sign, roughness: .8 })); s.position.set(3.4, 3.16, 1.02); s.rotation.x = -.12; s.userData.pick = { cafe: 'menu' }; g.add(s);
  const steam = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); m.userData.i = i; g.add(m); return m; });
  g.userData.tick = t => { for (const m of steam) { const u = (t * .3 + m.userData.i / 3) % 1; m.position.set(2.1 + Math.sin(u * 5 + m.userData.i) * .12, 5.5 + u * 1.1, .1); m.scale.setScalar(.6 + u); m.material.opacity = Math.sin(u * Math.PI) * .55; } };
  return g;
}
