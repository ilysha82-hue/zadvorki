// Ярмарочная поляна: шатёр судей, лавка, тир, пьедестал, карусель, флажки. Лицом к +z (к улице).
import * as THREE from 'three';
import { Kit, matSolid, matSolid0 } from './kit.js';
import { kits, matLamp, person } from './models.js';
import { wearLook } from './data.js';

const R = '#d4432f', W = '#fbf4e6', B = '#3f7fb5', Y = '#f2b632', G = '#4e9a5a', TB = '#7a5232', PK = '#e77fa0', FL = [R, Y, B, G, PK];
// где встаёт герой (от середины поляны)
export const SPOTS = { judge: [-6, 5], shop: [6, 5], gun: [6.4, -1.7], ride: [0, 1.9], sign: [3.6, 7.3] };
export const BLOCKS = [[-8.3, -.4, -3.7, 3.9], [3.7, -.4, 8.3, 3.9], [4.3, -6.6, 8.5, -2.7], [-8.4, -5.9, -4.4, -3.5], [-3.1, -5.7, 3.1, .5]];
const SEAT = 2.25, SPIN = .55;

// шатёр: полосатая крыша-пирамида с фестонами, стены-полотнища, прилавок
function tent(k, aw, x, z, c, w = 4.4, d = 3.4) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(.07, .08, 2.3, TB, x + sx * w / 2, 1.15, z + sz * d / 2, 0, 0, 0, 8);
  const n = 10, top = [x, 4.1, z], v = [];
  const side = (ax, az, bx, bz) => { for (let i = 0; i < n; i++) { const p = q => [ax + (bx - ax) * q, 2.3, az + (bz - az) * q], a = p(i / n), b = p((i + 1) / n); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...top, ...b, ...a, ...top.map((q, j) => j === 1 ? q - .03 : q)], 3)); g.computeVertexNormals(); aw.put(g, i % 2 ? W : c); const mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, al = Math.abs(bx - ax) > Math.abs(bz - az), L = Math.hypot(b[0] - a[0], b[2] - a[2]); aw.box(al ? L : .05, .3, al ? .05 : L, i % 2 ? W : c, mx, 2.2, mz, 0, 0, 0, .01); aw.cyl(L / 2, L / 2, .05, i % 2 ? W : c, mx, 2.06, mz, al ? Math.PI / 2 : 0, 0, al ? 0 : Math.PI / 2, 10); } };
  const X = w / 2 + .25, Z = d / 2 + .25; side(x - X, z + Z, x + X, z + Z); side(x + X, z + Z, x + X, z - Z); side(x + X, z - Z, x - X, z - Z); side(x - X, z - Z, x - X, z + Z);
  for (let i = 0; i < 11; i++) aw.box(w / 11 + .005, 2.2, .05, i % 2 ? W : c, x - w / 2 + w / 22 + i * w / 11, 1.12, z - d / 2, 0, 0, 0, 0); // задняя стенка
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) aw.box(.05, 2.2, .3, i % 2 ? W : c, x + s * w / 2, 1.12, z - d / 2 + .15 + i * .3, 0, 0, 0, 0);
  k.cyl(.03, .03, .9, TB, x, 4.4, z, 0, 0, 0, 6); k.ball(.07, Y, x, 4.88, z, 1, 1, 1, 8); k.box(.5, .28, .02, c, x + .27, 4.65, z, 0, 0, .06, 0);
}
function counter(k, x, z, w, c) { for (let i = 0; i < 8; i++) k.box(w / 8 - .01, .8, .06, i % 2 ? c : W, x - w / 2 + w / 16 + i * w / 8, .45, z + .3, 0, 0, 0, .01); k.box(w + .1, .08, .8, '#c9975c', x, .9, z, 0, 0, 0, .02); }
const cup = (k, x, y, z, c, s = 1) => { k.box(.2 * s, .1 * s, .2 * s, '#5a3a22', x, y + .05 * s, z, 0, 0, 0, .01); k.cyl(.025 * s, .05 * s, .14 * s, c, x, y + .16 * s, z, 0, 0, 0, 10); k.cyl(.14 * s, .06 * s, .2 * s, c, x, y + .32 * s, z, 0, 0, 0, 14); for (const q of [-1, 1]) k.torus(.06 * s, .014 * s, c, x + q * .15 * s, y + .33 * s, z, 0, 0, 0); };
// гирлянда флажков от точки к точке
function bunting(k, a, b, sag = .5) { const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / .42); let p = a; for (let i = 1; i <= n; i++) { const q = i / n, o = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * sag, a[2] + (b[2] - a[2]) * q]; k.beam(p, o, .012, '#5a4636'); k.cone(.11, .24, FL[i % 5], (p[0] + o[0]) / 2, (p[1] + o[1]) / 2 - .13, (p[2] + o[2]) / 2, Math.PI, 0, 0, 3); p = o; } }
const mesh = (parts, g, pick) => { for (const [k, m] of parts) if (k.parts.length) { const o = new THREE.Mesh(k.geo(), m); o.castShadow = m !== matLamp; o.receiveShadow = true; if (pick) o.userData.pick = { fair: pick }; g.add(o); } };
const folk = (g, x, z, ry, wear, base, pick, s = 1) => { const p = person(wearLook(wear, base)); p.root.position.set(x, 0, z); p.root.rotation.y = ry; p.root.scale.setScalar(s); p.root.traverse(o => { if (o.isMesh && pick) o.userData.pick = { fair: pick }; }); g.add(p.root); return p; };

function horse(k, c, m) {
  k.ball(.3, c, 0, .02, 0, .72, .78, 1.45, 12); k.beam([0, .1, .3], [0, .5, .52], .2, c); k.ball(.15, c, 0, .54, .6, .8, .85, 1.35, 10); k.ball(.09, '#f3d9c4', 0, .5, .76, 1, .9, .9, 8);
  for (const s of [-1, 1]) { k.cone(.04, .12, c, s * .07, .7, .53, 0, 0, 0, 5); k.ball(.02, '#1c1614', s * .115, .57, .64, 1, 1, 1, 6); k.beam([s * .13, -.1, .28], [s * .13, -.42, .5], .08, c); k.beam([s * .13, -.42, .5], [s * .13, -.6, .34], .07, c); k.beam([s * .13, -.1, -.3], [s * .13, -.4, -.5], .08, c); k.beam([s * .13, -.4, -.5], [s * .13, -.6, -.62], .07, c); }
  for (let i = 0; i < 6; i++) k.ball(.075, m, 0, .3 + i * .075, .28 + i * .035, .6, 1, 1, 7); for (let i = 0; i < 5; i++) k.ball(.07, m, 0, .1 - i * .09, -.44 - Math.sin(i * .7) * .1, .8, 1.1, .8, 7);
  k.box(.42, .07, .4, m, 0, .24, -.04, 0, 0, 0, .03); k.box(.3, .1, .24, '#7a3a24', 0, .29, -.04, 0, 0, 0, .04); k.torus(.13, .02, Y, 0, .3, .43, .6, 0, 0);
}
function carousel() {
  const g = new THREE.Group(), base = new Kit(.04), spin = new THREE.Group(), k = new Kit(.03), l = new Kit(0), rf = new Kit(.03), roof = new THREE.Group();
  base.cyl(3, 3.1, .3, R, 0, .15, 0, 0, 0, 0, 28); base.cyl(3.02, 3.02, .06, Y, 0, .3, 0, 0, 0, 0, 28); base.box(1.1, .16, .5, '#b98754', 0, .08, 3.2, 0, 0, 0, .02); mesh([[base, matSolid]], g, 'ride');
  k.cyl(2.92, 2.92, .05, '#c9975c', 0, .35, 0, 0, 0, 0, 28); k.cyl(.5, .6, 2.7, W, 0, 1.65, 0, 0, 0, 0, 12);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.box(.1, 2.6, .06, i % 2 ? R : Y, Math.sin(a) * .56, 1.65, Math.cos(a) * .56, 0, a, 0, .01); l.ball(.05, '#fff1c4', Math.sin(a) * 3.0, 3.12, Math.cos(a) * 3.0, 1, 1, 1, 7); }
  const N = 16, H = 1.35; for (let i = 0; i < N; i++) { const p = q => [Math.sin(q / N * 6.2832) * 3.05, 3.2, Math.cos(q / N * 6.2832) * 3.05], a = p(i), b = p(i + 1), t = [0, 3.2 + H, 0], geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...t, ...b, ...a, 0, 3.16, 0], 3)); geo.computeVertexNormals(); rf.put(geo, i % 2 ? W : R); const m = (i + .5) / N * 6.2832; k.box(1.2, .3, .06, i % 2 ? Y : B, Math.sin(m) * 3.0, 3.1, Math.cos(m) * 3.0, 0, m, 0, .02); }
  rf.ball(.16, Y, 0, 4.62, 0, 1, 1, 1, 10); mesh([[k, matSolid0], [l, matLamp]], spin, 'ride'); mesh([[rf, matSolid0]], roof, 'ride'); spin.add(roof); g.userData.roof = roof;
  const hs = [['#f4efe6', R], ['#c98a4a', B], ['#6b5a50', Y], ['#f4efe6', G], ['#e0b48a', PK], ['#8d9094', R]].map(([c, m], i) => { const o = new THREE.Group(), q = new Kit(.03); horse(q, c, m); q.cyl(.03, .03, 2.7, '#d8b25a', 0, .65, .12, 0, 0, 0, 8); mesh([[q, matSolid0]], o, 'ride'); const a = i * Math.PI / 3; o.position.set(Math.sin(a) * SEAT, 1.05, Math.cos(a) * SEAT); o.rotation.y = a + Math.PI / 2; spin.add(o); return o; });
  // дети на лошадках: первая свободна для героя
  const kids = [[2, { body: 'tee', legs: 'jeans', feet: 'shoes', head: 'cap' }, { hair: '#7a4a24' }], [4, { body: 'tee', legs: 'jeans', feet: 'sneakers', head: 'panama' }, { hair: '#d9a441' }]].map(([i, w, b]) => { const p = person(wearLook(w, b)); p.root.scale.setScalar(.72); p.root.position.set(0, -.3, -.05); sitOn(p); p.root.traverse(o => { if (o.isMesh) o.userData.pick = { fair: 'ride' }; }); hs[i].add(p.root); return p; });
  g.add(spin); g.userData.tick = t => { spin.rotation.y = t * SPIN; hs.forEach((h, i) => { h.position.y = 1.05 + Math.sin(t * 2.4 + i * 1.9) * .2; }); kids.forEach((p, i) => { p.arms[0].rotation.x = Math.sin(t * .5 + i * 3) > .6 ? -2.7 + Math.sin(t * 9) * .3 : -.9; }); }; g.userData.horse = hs[0]; return g;
}
export function sitOn(p) { p.legs[0].rotation.set(-1.0, 0, -.45); p.legs[1].rotation.set(-1.0, 0, .45); p.arms[0].rotation.x = p.arms[1].rotation.x = -.9; }

// вся поляна: on — ярмарка идёт, иначе только указатель
export function fairField(on, label) {
  const g = new THREE.Group(), [k, aw] = kits(), lamp = new Kit(0);
  k.put(new THREE.CircleGeometry(1, 48), '#d9bd86', 0, .02, -.2, -Math.PI / 2, 0, 0, 9.3, 6.7, 1); // песок
  for (const [x, z, r] of [[-9, 5.6, .3], [-8.4, 6.2, 1.2], [9, 5.9, 2]]) { k.box(.95, .55, .6, '#e0bb5a', x, .28, z, 0, r, 0, .06); for (const s of [-.25, .25]) k.box(.03, .57, .62, '#a8763f', x + Math.cos(r) * s, .28, z - Math.sin(r) * s, 0, r, 0, 0); } // тюки
  mesh([[k, matSolid]], g);
  { const q = new Kit(.03); q.cyl(.07, .08, 2.1, TB, 3.6, 1.05, 6.5, 0, 0, 0, 8); q.box(1.9, .8, .08, '#a8763f', 3.6, 1.65, 6.6, -.45, 0, 0, .03); const c = q.cone(.1, .14, R, 3.6, 2.17, 6.5, 0, 0, 0, 8); mesh([[c, matSolid]], g, 'sign'); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.78, .7), new THREE.MeshStandardMaterial({ map: label, roughness: .8 })); b.position.set(3.6, 1.672, 6.645); b.rotation.x = -.45; b.userData.pick = { fair: 'sign' }; g.add(b); }
  if (!on) return g;
  { // арка у входа
    const q = new Kit(.03), l = new Kit(0); for (const s of [-1, 1]) { q.cyl(.13, .15, 3.3, W, s * 2.1, 1.65, 6.2, 0, 0, 0, 10); for (let i = 0; i < 6; i++) q.torus(.14, .04, R, s * 2.1, .3 + i * .55, 6.2, Math.PI / 2 + .3, 0, 0); q.ball(.2, Y, s * 2.1, 3.42, 6.2, 1, 1, 1, 10); for (let i = 0; i < 3; i++) { q.ball(.17, FL[(i + s + 1) % 5], s * 2.45 + (i - 1) * .22, 2.8 + (i % 2) * .3, 6.35, 1, 1.18, 1, 10); q.beam([s * 2.45 + (i - 1) * .22, 2.62 + (i % 2) * .3, 6.35], [s * 2.2, 1.9, 6.25], .008, '#6a5a4a'); } }
    q.box(4.2, .75, .1, R, 0, 3.05, 6.2, 0, 0, 0, .06); for (let i = 0; i < 15; i++) l.ball(.045, '#fff1c4', -1.96 + i * .28, 3.47, 6.26, 1, 1, 1, 6); mesh([[q, matSolid0], [l, matLamp]], g);
  }
  { // судейский шатёр: на прилавке весы, тыква, сыр, рыба
    const [q, a] = kits(); tent(q, a, -6, 1.6, R); counter(q, -6, 3.3, 3.8, R); q.ball(.2, '#f08a2c', -7.3, 1.1, 3.3, 1.15, .85, 1.15, 10); q.cyl(.03, .03, .1, '#5d8a3a', -7.3, 1.3, 3.3, 0, 0, 0, 5); q.cyl(.2, .2, .15, '#f2c84a', -6.7, 1.02, 3.35, 0, 0, 0, 16);
    q.box(.3, .1, .24, '#5a6672', -5.8, .99, 3.3, 0, 0, 0, .02); q.cyl(.02, .02, .3, '#5a6672', -5.8, 1.15, 3.3, 0, 0, 0, 6); q.cyl(.2, .14, .05, '#c9d2d8', -5.8, 1.3, 3.3, 0, 0, 0, 14); q.ball(.12, '#7c9a5a', -5.8, 1.37, 3.3, 2, .6, .7, 9); cup(q, -5.05, .94, 3.3, '#f0b429', .9); q.cyl(.07, .07, .24, '#8a1f4a', -4.55, 1.06, 3.3, 0, 0, 0, 9); q.cyl(.025, .03, .12, '#2f4a2a', -4.55, 1.24, 3.3, 0, 0, 0, 7);
    mesh([[q, matSolid], [a, matSolid]], g, 'judge');
  }
  { // лавка: мишки, шарики, баранки
    const [q, a] = kits(); tent(q, a, 6, 1.6, B); counter(q, 6, 3.3, 3.8, B);
    for (const [x, c] of [[4.7, '#b07a45'], [5.2, '#e8d2ae']]) { q.ball(.14, c, x, 1.07, 3.3, 1, 1.05, .9, 9); q.ball(.11, c, x, 1.29, 3.32, 1, 1, 1, 9); for (const s of [-1, 1]) { q.ball(.04, c, x + s * .09, 1.38, 3.3, 1, 1, .6, 7); q.ball(.014, '#1c1614', x + s * .04, 1.31, 3.42, 1, 1, 1, 5); } q.ball(.03, '#1c1614', x, 1.27, 3.43, 1.2, .8, 1, 6); }
    q.box(.5, .3, .4, '#8a4f2a', 6, 1.09, 3.3, 0, 0, 0, .03); for (const s of [-1, 1]) q.box(.36, .05, .48, '#6b3a1e', 6 + s * .13, 1.34, 3.3, 0, 0, s * -.65, .01); for (let i = 0; i < 5; i++) q.ball(.03, '#fff', 5.8 + i * .1, 1.2, 3.51, 1, 1, 1, 5);
    for (let i = 0; i < 3; i++) q.torus(.09, .035, '#d99a45', 6.65 + i * .02, .98 + i * .07, 3.3, Math.PI / 2, 0, 0); for (let i = 0; i < 6; i++) q.torus(.08, .03, '#d99a45', 7.9, 1.2 + i * .13, 3.4, 0, i % 2, 0);
    for (let i = 0; i < 5; i++) { const x = 8.0 + Math.sin(i * 2.2) * .3, y = 2.7 + (i % 3) * .28, z = 4.2 + Math.cos(i * 1.7) * .25; q.ball(.19, FL[i], x, y, z, 1, 1.18, 1, 10); q.beam([x, y - .2, z], [7.9, 1.1, 4], .008, '#6a5a4a'); }
    mesh([[q, matSolid], [a, matSolid0]], g, 'shop');
  }
  { // тир: навес, ряды уток и мишени
    const [q, a] = kits(), x = 6.4, z = -4.6; for (const s of [-1, 1]) { q.box(.12, 2.5, .12, TB, x + s * 2, 1.25, z + 1.6, 0, 0, 0, .02); q.box(.12, 2.7, .12, TB, x + s * 2, 1.35, z - 1.4, 0, 0, 0, .02); q.box(.06, 2.4, 3, '#a8763f', x + s * 2.02, 1.2, z + .1, 0, 0, 0, .01); }
    q.box(4, 2.5, .08, '#2f5f86', x, 1.25, z - 1.4, 0, 0, 0, .01); for (let i = 0; i < 11; i++) a.box(4.4 / 11 + .005, .06, 3.6, i % 2 ? W : G, x - 2.2 + .2 + i * .4, 2.72, z + .15, .08, 0, 0, 0); for (let i = 0; i < 11; i++) a.box(4.4 / 11 + .005, .28, .05, i % 2 ? W : G, x - 2 + i * .4, 2.45, z + 1.94, 0, 0, 0, .01);
    for (let r = 0; r < 3; r++) { q.box(3.9, .22, .06, ['#4a9fc4', '#3f8fb5', '#347fa5'][r], x, .75 + r * .55, z - .5 - r * .3, 0, 0, 0, .02); for (let i = 0; i < 4; i++) { const dx = x - 1.45 + i * .95 + (r % 2) * .3, y = .98 + r * .55, dz = z - .5 - r * .3; q.ball(.13, Y, dx, y, dz, 1.35, .85, .5, 9); q.ball(.08, Y, dx + .14, y + .14, dz, 1, 1, .7, 8); q.cone(.035, .1, '#e8762a', dx + .25, y + .13, dz, 0, 0, -Math.PI / 2, 5); } }
    counter(q, x, z + 1.5, 3.9, G); for (const s of [-.8, .4]) { q.box(.1, .1, .55, TB, x + s, .99, z + 1.45, 0, .5, 0, .02); q.cyl(.02, .02, .5, '#3a3d40', x + s - .2, 1.02, z + 1.08, Math.PI / 2, 0, -.5, 6); } mesh([[q, matSolid], [a, matSolid]], g, 'gun');
  }
  { // пьедестал с кубками
    const q = new Kit(.03); for (const [x, h, c, n] of [[-6.4, .9, '#f0b429', 1], [-7.6, .62, '#c3ccd4', 2], [-5.2, .44, '#c9793a', 3]]) { q.box(1.15, h, 1.2, W, x, h / 2, -4.7, 0, 0, 0, .03); q.box(1.18, .12, 1.24, R, x, h - .05, -4.7, 0, 0, 0, .02); for (let i = 0; i < n; i++) q.box(.07, .26, .03, R, x + (i - (n - 1) / 2) * .13, h * .45, -4.09, 0, 0, 0, 0); cup(q, x, h, -4.7, c, 1.7); }
    mesh([[q, matSolid]], g, 'judge');
  }
  const car = carousel(); car.position.set(0, 0, -2.6); g.add(car);
  const f = new Kit(0); for (const s of [-1, 1]) { bunting(f, [s * 2.1, 3.3, 6.2], [s * 6, 4.1, 1.6], .7); bunting(f, [s * 2.9, 3.4, -1.6], [s * 6, 4.1, 1.6], .6); bunting(f, [s * 2.9, 3.4, -3.4], [s * 6.4, 2.75, -4.4], .4); } mesh([[f, matSolid0]], g);
  const P = [folk(g, -6.2, 2.3, 0, { body: 'tee', legs: 'jeans', feet: 'shoes', head: 'straw', neck: 'scarf' }, { hair: '#cfcac2' }, 'judge'), folk(g, 6.2, 2.3, 0, { body: 'tee', legs: 'jeans', feet: 'shoes', head: 'kerchief', belt: 'apron' }, { hair: '#8a4a24' }, 'shop'), folk(g, 8.9, -2.3, -.5, { body: 'tee', legs: 'jeans', feet: 'rubber', head: 'cap' }, { hair: '#3a2a20' }, 'gun'), folk(g, -3.4, 4.6, 2.3, { body: 'tee', legs: 'jeans', feet: 'shoes', head: 'panama', neck: 'beads' }, { hair: '#5a3a24' }), folk(g, -3.0, 3.7, -.6, { body: 'tee', legs: 'jeans', feet: 'sneakers' }, { hair: '#e0b050' }, null, .72)];
  g.userData.tick = t => { car.userData.tick(t); P.forEach((p, i) => { const s = Math.sin(t * .6 + i * 1.7); p.body.rotation.y = s * .2; p.body.position.y = Math.abs(Math.sin(t * 1.6 + i)) * .015; p.arms[1].rotation.x = s > .55 ? -2.3 + Math.sin(t * 8) * .35 : p.arms[1].rotation.x * .9; }); };
  g.userData.horse = car.userData.horse; g.userData.roof = car.userData.roof; return g;
}
