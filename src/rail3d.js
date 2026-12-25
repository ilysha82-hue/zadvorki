// Паровоз с вагонами, пути, станция и городок. Правила — rail.js.
import * as THREE from 'three';
import { Kit, matSolid, matSolid0 } from './kit.js';
import { matWin, matLamp, person, fountain, birch, bench, lantern, roses } from './models.js';
import { wearLook } from './data.js';
import { RX, RZ } from './interior.js';
import { SHOPS } from './rail.js';
import { clockInto } from './rail-items.js';

const G = '#2f6b4f', R = '#c0392b', K = '#2a2c31', Y = '#e8b83a', W = '#fbf3e0', TB = '#7a5232', DK = '#c9975c';
const mesh = (g, k, m) => { if (!k.parts.length) return; const o = new THREE.Mesh(k.geo(), m); o.castShadow = m !== matLamp; o.receiveShadow = true; g.add(o); return o; };
const pick = (g, p) => { g.traverse(o => { if (o.isMesh) o.userData.pick = p; }); return g; };
export const CARGO_X = [-13.9, -9.9, -5.9]; // платформы для груза от середины состава
const wheelGeo = new Map();
function wheel(r) {
  if (!wheelGeo.has(r)) { const k = new Kit(0); k.torus(r - .04, .05, K, 0, 0, 0); k.cyl(r - .05, r - .05, .05, '#7d2a22', 0, 0, 0, Math.PI / 2, 0, 0, 18); for (let i = 0; i < 6; i++) k.box(.045, r * 1.7, .075, R, 0, 0, 0, 0, 0, i * Math.PI / 6, 0); k.cyl(r * .22, r * .22, .12, Y, 0, 0, 0, Math.PI / 2, 0, 0, 10); wheelGeo.set(r, k.geo()); }
  const m = new THREE.Mesh(wheelGeo.get(r), matSolid0); m.castShadow = true; m.userData.r = r; return m;
}
// нос к +x; начало координат — середина пассажирского вагона
export function trainModel() {
  const g = new THREE.Group(), k = new Kit(.04), l = new Kit(0), w = new Kit(0), wheels = [], wh = (x, r) => { for (const s of [-1, 1]) { const m = wheel(r); m.position.set(x, r + .14, s * .56); g.add(m); wheels.push(m); } };
  // паровоз: котёл, будка, труба, колпаки, фонарь
  const E = 9.4; k.box(4.9, .22, 1.35, R, E, .78, 0, 0, 0, 0, .03); k.cyl(.62, .62, 2.9, G, E + .65, 1.52, 0, 0, 0, Math.PI / 2, 22); for (const x of [-.6, .3, 1.2, 1.95]) k.cyl(.64, .64, .07, Y, E + x, 1.52, 0, 0, 0, Math.PI / 2, 22);
  k.cyl(.57, .6, .18, K, E + 2.18, 1.52, 0, 0, 0, Math.PI / 2, 22); k.cyl(.12, .12, .06, Y, E + 2.3, 1.52, 0, 0, 0, Math.PI / 2, 12);
  k.cyl(.17, .15, .7, K, E + 1.6, 2.4, 0, 0, 0, 0, 14); k.cyl(.3, .18, .26, K, E + 1.6, 2.82, 0, 0, 0, 0, 16); k.torus(.29, .035, Y, E + 1.6, 2.94, 0, Math.PI / 2);
  for (const [x, r] of [[.75, .25], [-.1, .22]]) { k.cyl(r, r, .24, Y, E + x, 2.2, 0, 0, 0, 0, 14); k.ball(r, Y, E + x, 2.32, 0, 1, .8, 1, 14); }
  k.box(1.35, 1.7, 1.6, G, E - 1.6, 1.75, 0, 0, 0, 0, .05); k.box(1.75, .12, 1.95, K, E - 1.6, 2.68, 0, 0, 0, 0, .05); k.box(1.4, .08, 1.64, Y, E - 1.6, 1.32, 0, 0, 0, 0, .01); for (const s of [-1, 1]) { k.box(.72, .7, .04, Y, E - 1.5, 2.06, s * .8, 0, 0, 0, .02); w.box(.58, .56, .05, '#fff', E - 1.5, 2.06, s * .805, 0, 0, 0, 0); }
  k.cyl(.17, .17, .22, Y, E + 2.2, 2.3, 0, 0, 0, Math.PI / 2, 14); l.cyl(.14, .14, .03, '#fff1c4', E + 2.32, 2.3, 0, 0, 0, Math.PI / 2, 14); k.box(.16, .26, 1.6, R, E + 2.45, .72, 0, 0, 0, 0, .02); for (const s of [-1, 1]) { k.cyl(.14, .14, .16, K, E + 2.6, .74, s * .5, 0, 0, Math.PI / 2, 12); k.cyl(.17, .17, .7, K, E + 1.7, .72, s * .74, 0, 0, Math.PI / 2, 14); k.box(2.5, .07, .06, '#b9bec4', E + .1, .62, s * .68, 0, 0, 0, .01); }
  for (let i = 0; i < 6; i++) k.beam([E + 2.5, .55, (i - 2.5) * .24], [E + 2.95, .16, (i - 2.5) * .12], .06, R);
  wh(E + 1.9, .28); wh(E + .85, .44); wh(E - .15, .44); wh(E - 1.6, .32);
  // тендер с углём
  const T = 5.6; k.box(2.1, .2, 1.3, R, T, .78, 0, 0, 0, 0, .02); k.box(2.05, .85, 1.45, G, T, 1.3, 0, 0, 0, 0, .04); k.box(2.1, .07, 1.5, Y, T, 1.7, 0, 0, 0, 0, .01); for (let i = 0; i < 22; i++) k.ball(.2, i % 2 ? '#23252a' : '#33363c', T - .8 + (i * .618 % 1) * 1.6, 1.72 + (i % 3) * .06, -.5 + (i * .755 % 1), 1, .8, 1, 5); wh(T - .6, .28); wh(T + .6, .28);
  // пассажирский вагон
  k.box(7.2, .2, 1.4, K, 0, .76, 0, 0, 0, 0, .02); k.box(6.9, 1.55, 1.7, '#a8362c', 0, 1.62, 0, 0, 0, 0, .06); k.box(6.94, .5, 1.74, '#7d2620', 0, 1.1, 0, 0, 0, 0, .04); k.box(6.96, .06, 1.76, Y, 0, 1.38, 0, 0, 0, 0, .01); k.box(7.3, .14, 1.95, '#e9e0cc', 0, 2.47, 0, 0, 0, 0, .06); k.box(6.4, .16, 1.2, '#d8cdb4', 0, 2.6, 0, 0, 0, 0, .06);
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { const x = -2.05 + i * .82; k.box(.6, .7, .04, W, x, 1.86, s * .85, 0, 0, 0, .02); w.box(.48, .56, .05, '#fff', x, 1.86, s * .86, 0, 0, 0, 0); } for (const x of [-2.95, 2.95]) { k.box(.62, 1.45, .05, '#8a5d31', x, 1.58, s * .86, 0, 0, 0, .02); w.box(.36, .5, .05, '#fff', x, 1.9, s * .87, 0, 0, 0, 0); k.ball(.04, Y, x + .2, 1.5, s * .9, 1, 1, 1, 6); k.box(.7, .06, .3, TB, x, .48, s * .92, 0, 0, 0, .01); } } for (const x of [-2.4, 2.4]) { wh(x - .45, .28); wh(x + .45, .28); }
  // платформы для груза
  const loads = CARGO_X.map((X, j) => {
    k.box(3.5, .16, 1.5, K, X, .74, 0, 0, 0, 0, .02); for (let i = 0; i < 9; i++) k.box(.37, .06, 1.5, i % 2 ? '#a8763f' : DK, X - 1.56 + i * .39, .85, 0, 0, 0, 0, .01); wh(X - 1.1, .28); wh(X + 1.1, .28);
    for (const s of [-1, 1]) { k.box(3.5, .34, .07, '#3f7fb5', X, 1.05, s * .74, 0, 0, 0, .01); for (const x of [-1.7, -.6, .6, 1.7]) k.box(.08, .46, .1, '#2c5a84', X + x, 1.05, s * .75, 0, 0, 0, .01); k.box(.07, .34, 1.5, '#3f7fb5', X + s * 1.72, 1.05, 0, 0, 0, 0, .01); }
    const q = new Kit(.02), h = new THREE.Group(); for (const [x, y, z, s] of [[-1.15, 0, .3, .62], [-1.2, 0, -.36, .6], [-.4, 0, 0, .7], [-.95, .56, 0, .52], [1.2, 0, .3, .6]]) { q.box(s, s * .86, s, '#b8854a', x, .88 + y + s * .43, z, 0, x * 2, 0, .02); q.box(s * 1.03, s * .13, s * 1.03, TB, x, .88 + y + s * .43, z, 0, x * 2, 0, .01); } for (const [x, z] of [[.4, .3], [.45, -.32], [1.15, -.34]]) { q.ball(.3, '#d9c08a', x, 1.14, z, 1, 1.05, 1, 9); q.cone(.12, .2, '#c9ac70', x, 1.48, z, Math.PI, 0, 0, 7); }
    mesh(h, q, matSolid0); h.position.x = X; h.visible = false; g.add(h); return h;
  });
  for (const x of [7, 4.05, -3.85, -7.9, -11.9]) k.box(.5, .08, .12, '#55595f', x, .72, 0, 0, 0, 0, .01); // сцепки
  mesh(g, k, matSolid0); mesh(g, l, matLamp); mesh(g, w, matWin);
  const smoke = [], sg = new THREE.SphereGeometry(.3, 10, 8); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: '#eceff1', transparent: true, opacity: 0, depthWrite: false, roughness: 1 })); g.add(m); smoke.push(m); }
  const dr = person(wearLook({ body: 'railcoat', head: 'railcap', legs: 'jeans', feet: 'boots' }, { hair: '#7a5a3a' })); dr.root.position.set(E - 2, .75, .35); dr.root.rotation.y = Math.PI / 2; dr.root.scale.setScalar(.82); g.add(dr.root);
  pick(g, { rail: 1 }); g.userData = { wheels, smoke, loads, sx: E + 1.6 }; return g;
}
export function trainPose(g, x, move, t) {
  const u = g.userData; for (const w of u.wheels) w.rotation.z = -x / w.userData.r; g.position.y = move ? Math.abs(Math.sin(x * 1.3)) * .015 : 0;
  u.smoke.forEach((m, i) => { const q = (t * (.2 + move * .35) + i / u.smoke.length) % 1; m.position.set(u.sx - q * (.4 + move * 7), 3 + q * 2.4, Math.sin(i * 2.4 + t * .5) * .22 * q); m.scale.setScalar(.4 + q * 2); m.material.opacity = Math.sin(q * Math.PI) * (.3 + move * .4); });
}
export function rails(len, big = true) {
  const g = new THREE.Group(), k = new Kit(.02), n = Math.floor(len / .8); k.box(len, .1, 2.5, '#a59c8c', 0, .02, 0, 0, 0, 0, 0); for (const s of [-1, 1]) { k.box(len, .09, .08, '#7d848c', 0, .19, s * .56, 0, 0, 0, 0); k.box(len, .03, .1, '#c3c9ce', 0, .235, s * .56, 0, 0, 0, 0); }
  mesh(g, k, matSolid0); const s = new Kit(.02); s.box(.3, .1, 1.9, '#6b4a30', 0, .1, 0, 0, 0, 0, .02); const im = new THREE.InstancedMesh(s.geo(), big ? matSolid : matSolid0, n), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) im.setMatrixAt(i, M.makeTranslation(-len / 2 + (i + .5) * .8, 0, 0)); im.receiveShadow = true; im.frustumCulled = false; g.add(im); return g;
}
// станция: начало координат — где стоит пассажирский вагон, пути вдоль x, платформа и вокзал к +z
export const PLAT = { x0: -15, x1: 13, z0: 1.35, z1: 4.4 }, HOUSE = { x: 7.2, z: 7, w: 5.2, d: 3.4 };
export function stationModel(label) {
  const g = new THREE.Group(), k = new Kit(.03), l = new Kit(0), w = new Kit(0), cx = (PLAT.x0 + PLAT.x1) / 2, L = PLAT.x1 - PLAT.x0, cz = (PLAT.z0 + PLAT.z1) / 2;
  k.box(L, .16, PLAT.z1 - PLAT.z0, '#b9b2a4', cx, .08, cz, 0, 0, 0, .02); k.box(L, .02, .16, Y, cx, .17, PLAT.z0 + .35, 0, 0, 0, 0); k.box(L + .1, .2, .18, '#8f887b', cx, .1, PLAT.z0 + .05, 0, 0, 0, .02);
  const { x: X, z: Z, w: HW, d: HD } = HOUSE; k.box(HW + .3, .3, HD + .3, '#a59c8c', X, .15, Z, 0, 0, 0, .03); k.box(HW, 2.5, HD, '#e9c98a', X, 1.5, Z, 0, 0, 0, .04); k.gable(HD + 1.3, 1.35, HW + .9, '#8f3a30', X, 2.75, Z, Math.PI / 2); k.box(HW + .06, .14, HD + .06, W, X, 2.68, Z, 0, 0, 0, .02); k.box(HW + .06, .4, HD + .06, '#b5553f', X, .5, Z, 0, 0, 0, .02);
  for (const s of [-1, 1]) { const z = Z + s * HD / 2; k.box(1.1, 1.95, .1, W, X, 1.28, z, 0, 0, 0, .02); k.box(.86, 1.8, .14, G, X, 1.2, z, 0, 0, 0, .02); w.box(.5, .6, .16, '#fff', X, 1.65, z, 0, 0, 0, 0); for (const q of [-1.7, 1.7]) { k.box(1.1, 1.15, .1, W, X + q, 1.6, z, 0, 0, 0, .02); w.box(.88, .92, .14, '#fff', X + q, 1.6, z, 0, 0, 0, 0); k.box(.06, .92, .16, W, X + q, 1.6, z, 0, 0, 0, 0); k.box(1.1, .22, .3, TB, X + q, .98, z + s * .14, 0, 0, 0, .02); for (let i = 0; i < 5; i++) k.ball(.1, i % 2 ? '#e8506a' : '#f2c93a', X + q - .4 + i * .2, 1.14, z + s * .16, 1, 1, 1, 6); } }
  k.box(.5, 1.1, .5, '#a5533f', X + 1.4, 3.75, Z - .5, 0, 0, 0, .02); for (const s of [-1, 1]) k.gable(HD + .6, .95, .1, '#f3e2bd', X + s * (HW / 2 + .3), 2.8, Z, Math.PI / 2); k.box(2.7, .6, .08, '#24466f', X, 3.04, Z + HD / 2 + .95, -.3, 0, 0, .02); k.box(.9, .8, .5, '#e9c98a', X, 3.7, Z + HD / 2 + .3, 0, 0, 0, .02); k.gable(1.2, .5, .9, '#8f3a30', X, 4.08, Z + HD / 2 + .25); clockInto(k, l, X, 3.72, Z + HD / 2 + .56, .32);
  // часы на столбе, фонари, скамьи, багаж, семафор
  k.cyl(.05, .07, 2.6, K, -1.9, 1.4, PLAT.z1 - .35, 0, 0, 0, 8); clockInto(k, l, -1.9, 2.75, PLAT.z1 - .35, .32);
  for (const x of [-13.6, -6.5, 3, 12]) { k.cyl(.045, .07, 2.5, K, x, 1.35, PLAT.z1 - .25, 0, 0, 0, 7); l.box(.22, .26, .22, '#fff1c4', x, 2.7, PLAT.z1 - .25, 0, 0, 0, .03); k.cone(.2, .15, K, x, 2.9, PLAT.z1 - .25, 0, Math.PI / 4, 0, 4); }
  for (const x of [-10, -4.4]) { for (let i = 0; i < 3; i++) k.box(1.7, .05, .13, DK, x, .58, PLAT.z1 - .5 + i * .16, 0, 0, 0, .01); for (let i = 0; i < 2; i++) k.box(1.7, .13, .05, DK, x, .82 + i * .18, PLAT.z1 - .06, 0, 0, 0, .01); for (const s of [-.7, .7]) k.box(.07, .5, .5, K, x + s, .38, PLAT.z1 - .3, 0, 0, 0, .01); }
  for (const [x, y, z, a, b, c] of [[3.9, .16, 3.7, .7, .42, '#8a4a2a'], [4.55, .16, 3.65, .5, .36, '#3f6f8f'], [4, .58, 3.7, .5, .3, '#c9975c']]) { k.box(a, b, .34, c, x, y + b / 2, z, 0, .15, 0, .03); k.box(a * .3, .04, .06, K, x, y + b + .02, z, 0, .15, 0, .01); for (const s of [-.25, .25]) k.box(.05, b + .02, .36, Y, x + s * a, y + b / 2, z, 0, .15, 0, 0); }
  k.cyl(.06, .08, 4.2, W, 14.6, 2.1, 2, 0, 0, 0, 8); k.box(1.2, .22, .05, R, 14.05, 3.85, 2.06, 0, 0, -.5, .01); l.ball(.11, '#7dff9a', 14.62, 3.4, 2.1, 1, 1, 1, 8); k.box(.5, .1, .5, K, 14.6, .06, 2, 0, 0, 0, .02);
  mesh(g, k, matSolid); mesh(g, l, matLamp); mesh(g, w, matWin);
  for (const [x, y, z, s] of [[X, 2.95, Z + HD / 2 + .5, .9], [-7.6, 2.1, PLAT.z1 - .2, 1]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.7 * s, .5 * s), new THREE.MeshStandardMaterial({ map: label, roughness: .8 })); b.position.set(x, s < 1 ? 3.05 : y, z + (s < 1 ? .5 : .06)); if (s < 1) b.rotation.x = -.3; g.add(b); }
  { const q = new Kit(.02); q.box(2.8, .6, .06, '#24466f', -7.6, 2.1, PLAT.z1 - .2, 0, 0, 0, .02); for (const s of [-1.2, 1.2]) q.box(.08, 2.1, .08, K, -7.6 + s, 1.1, PLAT.z1 - .24, 0, 0, 0, .01); mesh(g, q, matSolid0); }
  const m = person(wearLook({ body: 'railcoat', head: 'railcap', legs: 'jeans', feet: 'boots' }, { hair: '#d9d2c4' })); m.root.position.set(1.9, .16, 2.3); m.root.rotation.y = -.3; g.add(m.root); g.userData.man = m;
  return pick(g, { rail: 1 });
}

// ---------- городок ----------
export const TOWN = { x0: -17, x1: 17, z0: -7.6, z1: 7.4 };
export const SHOP_AT = { sweets: [-11.2, -6.4], homey: [0, -6.4], yard: [11.2, -6.4] }, WISH_AT = [0, 3.1];
function facade(g, key, x, o, tex) {
  const k = new Kit(.03), l = new Kit(0), w = new Kit(0), { W: WD = 7.6, H, c, roof } = o, z = -10.2, F = z + 2.6, A = SHOPS[key].c;
  k.box(WD, H, 5.2, c, 0, H / 2, z, 0, 0, 0, .05); k.box(WD + .1, .35, 5.3, '#a59c8c', 0, .17, z, 0, 0, 0, .02); k.box(WD + .3, .2, 5.5, W, 0, H, z, 0, 0, 0, .03);
  if (o.gable) { k.gable(WD + .7, 2.3, 5.9, roof, 0, H + .1, z); k.gable(WD - .6, 1.9, .12, c, 0, H + .1, F + .4); clockInto(k, l, 0, H + .85, F + .5, .46); } else { k.gable(6.2, 1.9, WD + .5, roof, 0, H + .1, z, Math.PI / 2); for (const s of [-1.9, 1.9]) { k.box(1.1, 1.1, 1, c, s, H + .75, F - .75, 0, 0, 0, .02); k.gable(1.4, .6, 1.4, roof, s, H + 1.3, F - .8); w.box(.6, .6, .06, '#fff', s, H + .8, F - .22, 0, 0, 0, 0); } }
  k.box(.6, 1.3, .6, '#a5533f', WD / 2 - 1.2, H + 1.7, z - .8, 0, 0, 0, .02);
  for (let y = 4.1; y < H - .5; y += 2) for (let i = 0; i < 4; i++) { const q = -WD / 2 + WD / 8 + i * WD / 4; k.box(1.05, 1.35, .1, W, q, y, F, 0, 0, 0, .02); w.box(.8, 1.1, .14, '#fff', q, y, F, 0, 0, 0, 0); k.box(.05, 1.1, .17, W, q, y, F, 0, 0, 0, 0); k.box(1.1, .2, .28, TB, q, y - .75, F + .14, 0, 0, 0, .02); for (let j = 0; j < 4; j++) k.ball(.1, ['#e8506a', '#f2c93a', '#fbf6ea'][(i + j) % 3], q - .36 + j * .24, y - .58, F + .16, 1, 1, 1, 6); }
  // витрины, дверь, маркиза
  for (const s of [-1, 1]) { k.box(2.5, 1.75, .12, W, s * 2.15, 1.5, F, 0, 0, 0, .02); w.box(2.2, 1.5, .14, '#fff', s * 2.15, 1.5, F, 0, 0, 0, 0); k.box(.06, 1.5, .18, W, s * 2.15, 1.5, F, 0, 0, 0, 0); k.box(2.5, .2, .34, A, s * 2.15, .58, F + .1, 0, 0, 0, .02); } k.box(1.25, 2.1, .12, W, 0, 1.25, F, 0, 0, 0, .02); k.box(1, 1.95, .16, A, 0, 1.17, F, 0, 0, 0, .02); w.box(.62, .9, .2, '#fff', 0, 1.55, F, 0, 0, 0, 0); k.ball(.05, Y, .36, 1.1, F + .12, 1, 1, 1, 7); k.box(1.5, .14, .7, '#c9c2b4', 0, .08, F + .4, 0, 0, 0, .02);
  const n = 12; for (let i = 0; i < n; i++) k.box(WD * .94 / n, .07, 1.3, i % 2 ? W : A, -WD * .47 + (i + .5) * WD * .94 / n, 2.62, F + .6, .32, 0, 0, .01); k.box(4.9, .78, .1, '#4a3524', 0, 3.2, F + .92, -.45, 0, 0, .03); for (const s of [-2, 2]) k.beam([s, 2.7, F + .7], [s, 3.3, F], .06, '#4a3524');
  const h = new THREE.Group(); mesh(h, k, matSolid); mesh(h, l, matLamp); mesh(h, w, matWin); const b = new THREE.Mesh(new THREE.PlaneGeometry(4.6, .56), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 })); b.position.set(0, 3.225, F + .972); b.rotation.x = -.45; h.add(b); h.position.x = x; g.add(pick(h, { shop: key }));
}
export function townRoom(signs) {
  const g = new THREE.Group(), k = new Kit(.03), l = new Kit(0), obs = [], B = (x, z, w, d) => obs.push([RX + x - w / 2, RZ + z - d / 2, RX + x + w / 2, RZ + z + d / 2]);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), new THREE.MeshStandardMaterial({ color: '#86b850', roughness: .95 })); under.rotation.x = -Math.PI / 2; under.position.y = -.05; under.receiveShadow = true; g.add(under);
  k.box(36, .06, 16.4, '#cdc3b0', 0, 0, .1, 0, 0, 0, 0); for (let r = 0; r < 5; r++) for (let i = 0, n = 14 + r * 9; i < n; i++) { const a = i / n * Math.PI * 2, q = 2.7 + r * .75; k.box(.6, .03, .5, ['#b9ae99', '#dcd3c1', '#c3a98a'][(i + r) % 3], Math.sin(a) * q, .035, Math.cos(a) * q, 0, a, 0, .02); } // круги брусчатки у фонтана
  for (let i = 0; i < 34; i++) for (let j = 0; j < 15; j++) { const x = -16.5 + i, z = -7 + j; if (Math.hypot(x, z) < 6.4 || (i * 7 + j * 13) % 3) continue; k.box(.86, .02, .86, (i + j) % 2 ? '#d9d0be' : '#bfb49f', x, .035, z, 0, 0, 0, .02); }
  facade(g, 'sweets', -11.2, { H: 6.2, c: '#f3c9c4', roof: '#8f4a3a' }, signs.sweets); facade(g, 'homey', 0, { H: 8.2, W: 8.4, c: '#efe0b4', roof: '#4f7f78', gable: true }, signs.homey); facade(g, 'yard', 11.2, { H: 6.2, c: '#c4dcd8', roof: '#8a5d38' }, signs.yard);
  // соседние дома по краям и крыши позади
  for (const [x, z, w, h, d, c, r] of [[-20.6, -9.4, 5, 5, 6, '#e8d29a', '#7a4a3a'], [20.6, -9.4, 5, 5.4, 6, '#e6b98f', '#5f6f7a'], [-13, -18, 8, 6, 5, '#d9d2c4', '#8f4a3a'], [-3, -18.5, 7, 7.5, 5, '#e2c0a8', '#6d6f78'], [7, -18, 8, 6.4, 5, '#cfe0c8', '#8a5d38'], [17, -18.4, 7, 7, 5, '#efe0b4', '#4f7f78'], [-22.4, .5, 5, 4.4, 7, '#cfd8e2', '#8f4a3a'], [22.4, .5, 5, 4.4, 7, '#f0d8b0', '#7a4a3a']]) { k.box(w, h, d, c, x, h / 2, z, 0, 0, 0, .04); k.gable(d + .8, 2, w + .6, r, x, h, z, Math.PI / 2); for (let i = 0; i < 3; i++) for (let y = 1.6; y < h - .8; y += 2.1) { l.box(.7, .95, .06, '#ffe3a6', x - w / 3 + i * w / 3, y, z + d / 2 + .01, 0, 0, 0, 0); if (Math.abs(x) > 19) l.box(.06, .95, .7, '#ffe3a6', x - Math.sign(x) * (w / 2 + .01), y, z - d / 3 + i * d / 3, 0, 0, 0, 0); } }
  const put = (o, x, z, s = 1, ry = 0, b = 0) => { o.position.set(x, 0, z); o.scale.setScalar(s); o.rotation.y = ry; g.add(o); if (b) B(x, z, b, b); };
  const ft = fountain(); put(ft, 0, 0, 1.75); pick(ft, { wish: 1 }); B(0, 0, 3.7, 3.7);
  for (const s of [-1, 1]) { put(birch(), s * 5.7, -6.2, 1.15, 0, .7); put(birch(), s * 16.2, 5.4, 1.3, 1, .7); put(birch(), s * 16.3, -2, 1.2, 2, .7); put(bench(), s * 8, 3.4, 1.05, s * -.5); B(s * 8, 3.4, 2, 1.2); put(bench(), s * 8, -2.8, 1.05, s * -.6); B(s * 8, -2.8, 1.8, 1.2); for (const [x, z] of [[5, 5], [12.4, .4], [15, -6.5], [5.4, -3.6]]) put(lantern(), s * x, z, 1.35, 0, .5); for (let i = 0; i < 3; i++) put(roses(), s * (12.6 + i * .9), 4.2, 1, i); B(s * 13.5, 4.2, 2.8, 1); }
  // гирлянда флажков над площадью
  for (const s of [-1, 1]) for (let i = 1; i < 26; i++) { const q = i / 26, x = s * (5 + q * 11), z = -3.6 + q * 1.6, y = 2.6 - Math.sin(q * Math.PI) * .5 + .4; if (i > 1) { const p = (i - 1) / 26; k.beam([s * (5 + p * 11), 3.1 - Math.sin(p * Math.PI) * .5, -3.6 + p * 1.6], [x, y + .1, z], .02, TB); } k.cone(.11, .22, [R, Y, '#3f7fb5', '#4e9a5a', '#e77fa0'][i % 5], x, y, z, Math.PI, 0, 0, 3); if (i % 4 === 0) l.ball(.05, '#fff1c4', x, y + .1, z, 1, 1, 1, 6); }
  // платформа и поезд внизу площади
  k.box(36, .14, 1.5, '#b9b2a4', 0, .07, 8, 0, 0, 0, .02); k.box(36, .02, .14, Y, 0, .15, 8.5, 0, 0, 0, 0); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (3 + i * 2.6); k.box(2.5, .07, .07, W, x + s * 1.3, .85, 7.2, 0, 0, 0, .01); k.box(2.5, .05, .05, W, x + s * 1.3, .5, 7.2, 0, 0, 0, .01); k.box(.1, .95, .1, W, x, .48, 7.2, 0, 0, 0, .01); B(x + s * 1.3, 7.2, 2.6, .5); }
  mesh(g, k, matSolid); mesh(g, l, matLamp); const rl = rails(120); rl.position.z = 10.3; g.add(rl); const tr = trainModel(); tr.position.set(0, 0, 10.3); g.add(tr);
  g.position.set(RX, 0, RZ);
  return { group: g, train: tr, W: 34, D: 15, obs, stairs: null, up: false, door: { x: RX, z: RZ + 5.6 }, doorOut: { x: RX, z: RZ + 7.9 }, bounds: [RX + TOWN.x0, RZ + TOWN.z0, RX + TOWN.x1, RZ + TOWN.z1 + 1.1] };
}
// прохожие: кольцо вокруг фонтана и двери лавок
const FOLK = [{ body: 'tee', legs: 'jeans', feet: 'shoes', head: 'straw' }, { body: 'telnyashka', legs: 'jeans', feet: 'boots', head: 'cap' }, { body: 'deersweater', legs: 'jeans', feet: 'boots', neck: 'scarf' }, { body: 'tee', legs: 'jeans', feet: 'shoes', back: 'backpack', head: 'panama' }];
export function townFolk() { return FOLK.map((w, i) => { const p = person(wearLook(w, { hair: ['#8a5a34', '#2f2620', '#c98a3a', '#6a4a3a'][i], skin: ['#f1c7a0', '#d9a679', '#f1c7a0', '#e8b890'][i] })), a = i * 1.57; p.root.position.set(RX + Math.sin(a) * 5, 0, RZ + Math.cos(a) * 5); return { p, path: [], walk: i, speed: .55 + i * .08, a, dir: i % 2 ? 1 : -1, wait: i, wear: w }; }); }
export function folkTick(f, dt) { if (f.path.length || (f.wait -= dt) > 0) return; f.wait = Math.random() < .35 ? 2 + Math.random() * 4 : 0; const s = Object.values(SHOP_AT)[Math.floor(Math.random() * 3)]; if (Math.random() < .12) { f.path = [[s[0] * .42, -4.6], [s[0], -5], [s[0] * .42, -4.6]].map(([x, z]) => ({ x: RX + x, z: RZ + z })); f.wait = 2; return; } f.a += f.dir * .5; f.path = [{ x: RX + Math.sin(f.a) * 4.75, z: RZ + Math.cos(f.a) * 4.75 }]; }
