// Музей: здание у северной улицы и зал внутри с витринами. Правила и состав залов — museum.js.
import * as THREE from 'three';
import { Kit, matSolid, matSolid0 } from './kit.js';
import { matWin, matLamp } from './models.js';
import { RX, RZ, furnModel } from './interior.js';
import { HALLS } from './museum.js';
import { RES, FURN, CONSTS, GUESTS } from './data.js';
import { fishes } from './fishing.js';
import { geo as wildGeo } from './forage.js';
import { MAKE as GUEST } from './night.js';

// ---------- здание, крыльцом к +z ----------
export const HOUSE = { w: 12.4, d: 8 };
export function museumHouse(label) {
  const k = new Kit(.03), win = new Kit(0), g = new THREE.Group(), W = '#f0dfae', T = '#fbf6ea', S = '#c9c2b4', Z = 3;
  k.box(13, .5, 7.2, S, 0, .25, -1, 0, 0, 0, .04); k.box(12, 3.4, 6, W, 0, 2.2, -1, 0, 0, 0, .04); k.box(12.5, .28, 6.5, T, 0, 4, -1, 0, 0, 0, .03);
  // крыша: боковые скаты и фронтон над портиком
  k.gable(6.7, 1.7, 12.8, '#4f7f78', 0, 4.1, -1, Math.PI / 2); k.box(12.9, .12, .16, '#3f6a64', 0, 5.8, -1, 0, 0, 0, .02);
  k.box(6.2, .3, 2.4, T, 0, 3.98, 2.6, 0, 0, 0, .03); k.gable(6.2, 1.5, 4.6, T, 0, 4.12, 1.6); k.gable(5.2, 1.18, .06, '#d8b97a', 0, 4.22, 3.93);
  for (const s of [-1, 1]) k.box(3.72, .12, 5, '#4f7f78', s * 1.65, 4.94, 1.55, 0, 0, -s * .45, .02);
  for (const x of [-2.6, -1.1, 1.1, 2.6]) { k.cyl(.2, .25, 3.1, T, x, 2.15, Z + .4, 0, 0, 0, 16); k.box(.6, .16, .6, T, x, .58, Z + .4, 0, 0, 0, .02); k.box(.58, .16, .58, T, x, 3.76, Z + .4, 0, 0, 0, .02); k.torus(.21, .04, T, x, 3.6, Z + .4, Math.PI / 2, 0, 0); }
  k.box(6.6, .5, 2.2, S, 0, .25, 2.9, 0, 0, 0, .03); for (let i = 0; i < 3; i++) k.box(3.6, .14, .34, i % 2 ? S : '#d8d2c6', 0, .43 - i * .15, 4.1 + i * .3, 0, 0, 0, .02);
  // двери и окна
  k.box(1.9, 2.6, .12, T, 0, 1.75, 2.04, 0, 0, 0, .02); for (const s of [-1, 1]) { k.box(.76, 2.3, .1, '#7a4a2a', s * .4, 1.66, 2.1, 0, 0, 0, .02); win.box(.42, .8, .04, '#fff', s * .4, 2.2, 2.17, 0, 0, 0, 0); k.box(.5, .6, .04, '#8f5a35', s * .4, 1.15, 2.16, 0, 0, 0, .02); k.ball(.05, '#e0b040', s * .1, 1.6, 2.2, 1, 1, 1, 8); }
  for (const s of [-1, 1]) for (const x of [4.05, 5.2].map(q => q * s)) { win.box(.62, 1.5, .05, '#fff', x, 2.2, 2.02, 0, 0, 0, 0); for (const [w, h, dx, dy] of [[.86, .12, 0, .82], [.96, .12, 0, -.84], [.1, 1.6, -.36, 0], [.1, 1.6, .36, 0], [.05, 1.5, 0, 0], [.62, .05, 0, .25]]) k.box(w, h, .12, T, x + dx, 2.2 + dy, 2.05, 0, 0, 0, .01); k.gable(.95, .3, .12, T, x, 3.1, 2.05); }
  for (const s of [-1, 1]) for (const z of [-2.6, .4]) { win.box(.05, 1.5, .7, '#fff', s * 6.02, 2.2, z, 0, 0, 0, 0); for (const y of [1.4, 3]) k.box(.14, .12, .95, T, s * 6.04, y, z, 0, 0, 0, .01); for (const q of [-.4, .4]) k.box(.12, 1.6, .1, T, s * 6.04, 2.2, z + q, 0, 0, 0, .01); }
  // полотнища между колоннами и окнами, кусты и вазоны
  for (const [x, c] of [[-3.25, '#b8443a'], [3.25, '#3a6f9a']]) { k.box(.62, 1.9, .05, c, x, 2.7, 2.1, 0, 0, 0, .01); k.gable(.62, -.25, .05, c, x, 1.76, 2.1); k.box(.76, .06, .08, '#d8a83a', x, 3.68, 2.12, 0, 0, 0, .01); k.torus(.15, .03, '#f6e2a0', x, 2.8, 2.14, 0, 0, 0); }
  for (const s of [-1, 1]) { k.cyl(.34, .24, .5, '#c9a37a', s * 2.35, .3, 4.5, 0, 0, 0, 14); k.ball(.4, '#4f8f37', s * 2.35, .82, 4.5, 1, 1, 1, 9); k.ball(.24, '#6aa84a', s * 2.35, 1.2, 4.5, 1, 1, 1, 8); for (let i = 0; i < 3; i++) k.ball(.42, i % 2 ? '#5a9a3e' : '#4f8f37', s * (4 + i * .8), .35, 3, 1, .8, .8, 8); }
  for (const [kit, m] of [[k, matSolid], [win, matWin]]) { const o = new THREE.Mesh(kit.geo(), m); o.castShadow = o.receiveShadow = true; g.add(o); }
  const b = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .55), new THREE.MeshStandardMaterial({ map: label, roughness: .8 })); b.position.set(0, 4.55, 3.98); g.add(b);
  g.traverse(o => { if (o.isMesh) o.userData.pick = { museum: 1 }; }); return g;
}

// ---------- зал ----------
export const ROOM_W = 25, ROOM_D = 14;
// где стоят витрины (от середины зала) и табличка зала: [x, z, ширина ковра, глубина]
export const ZONES = {
  river: { rug: [-9, -4.9, 6.4, 3], c: '#3f7fa5', at: i => [-11.2 + i * 1.5, -5.1] },
  sky: { rug: [0, -4.6, 7.4, 3.6], c: '#2c3870', at: i => [-2.55 + i % 4 * 1.7, -6.85, i < 4 ? 2.3 : 1.2] },
  night: { rug: [9, -4.9, 6.4, 3], c: '#5a4a86', at: i => [7 + i * 2, -5.1] },
  forest: { rug: [-9, 2.1, 6.4, 7.4], c: '#4f7f42', at: i => [-10.9 + i % 3 * 1.9, 0 + Math.floor(i / 3) * 2.3] },
  fair: { rug: [0, 1, 5.6, 3], c: '#b8443a', at: i => [-1.4 + i * 1.4, .9] },
  mine: { rug: [9, 2.1, 6.4, 7.4], c: '#8a6a42', at: i => [7.8 + i % 2 * 2.4, 0 + Math.floor(i / 2) * 2.3] },
};
const SIGN = { river: [-6.6, -3.1], sky: [4.4, -4.6], night: [6.2, -3.1], forest: [-6.3, -1.1], fair: [3.3, 1.2], mine: [6.3, -1.1] };
export function museumRoom() {
  const k = new Kit(.03), lamp = new Kit(0), g = new THREE.Group(), obs = [], x0 = -ROOM_W / 2, x1 = ROOM_W / 2, z0 = -ROOM_D / 2, z1 = ROOM_D / 2, H = 3.9, WALL = '#dfe4d2', T = '#fbf6ea';
  const block = (x, z, w, d) => obs.push([RX + x - w / 2, RZ + z - d / 2, RX + x + w / 2, RZ + z + d / 2]);
  for (let i = 0; i < ROOM_W; i++) for (let j = 0; j < ROOM_D; j++) k.box(.99, .06, .99, (i + j) % 2 ? '#e4dccb' : '#cfc3ac', x0 + i + .5, .02, z0 + j + .5, 0, 0, 0, 0); // плитка шашками
  const wall = (x, z, w, d, h = H) => k.box(w, h, d, WALL, x, h / 2, z, 0, 0, 0, .02), lw = (ROOM_W - 2.2) / 2;
  wall(0, z0 - .1, ROOM_W + .4, .2); wall(x0 - .1, 0, .2, ROOM_D); wall(x1 + .1, 0, .2, ROOM_D); for (const s of [-1, 1]) { wall(s * (1.1 + lw / 2), z1 + .1, lw, .2, .7); block(s * (1.1 + lw / 2), z1 + .1, lw, .4); k.box(.2, 1, .3, '#8a5d31', s * 1.15, .5, z1 + .1, 0, 0, 0, .02); }
  block(0, z0 - .1, ROOM_W + .4, .4); block(x0 - .1, 0, .4, ROOM_D); block(x1 + .1, 0, .4, ROOM_D);
  for (const [x, z, w, d] of [[0, z0 + .03, ROOM_W, .06], [x0 + .03, 0, .06, ROOM_D], [x1 - .03, 0, .06, ROOM_D]]) { k.box(w, .5, d, '#8a6a4a', x, .25, z, 0, 0, 0, 0); k.box(w + .02, .07, d + .05, '#6b4b30', x, .53, z, 0, 0, 0, 0); k.box(w, .2, d + .06, T, x, H - .1, z, 0, 0, 0, 0); }
  for (const x of [-12.3, -4.9, 4.9, 12.3]) { k.cyl(.2, .24, H - .3, T, x, H / 2, z0 + .3, 0, 0, 0, 14); k.box(.6, .2, .6, T, x, .1, z0 + .3, 0, 0, 0, .02); k.box(.58, .18, .58, T, x, H - .25, z0 + .3, 0, 0, 0, .02); block(x, z0 + .3, .5, .5); }
  k.box(9.4, 3, .08, '#1b2348', 0, 1.95, z0 + .08, 0, 0, 0, .02); for (let i = 0; i < 70; i++) lamp.ball(.012 + (i % 5 === 0 ? .012 : 0), '#fff', -4.5 + (i * 2.399 % 9), .6 + (i * 1.618 % 2.75), z0 + .13, 1, 1, .4, 5); // звёздная стена
  for (const z in ZONES) { const [x, y, w, d] = ZONES[z].rug; k.box(w + .3, .02, d + .3, '#e8d9a8', x, .06, y, 0, 0, 0, 0); k.box(w, .02, d, ZONES[z].c, x, .068, y, 0, 0, 0, 0); }
  k.box(2, .03, 4.2, '#a03a34', 0, .065, z1 - 1.9, 0, 0, 0, 0); // дорожка от входа
  // телескоп, скамья, стойка с книгой отзывов
  k.cyl(.07, .1, 1, '#5a3a22', -3.2, .5, -3.9, 0, 0, 0, 10); k.cyl(.17, .11, 1.5, '#d8a83a', -3.2, 1.25, -3.9, -.95, 0, 0, 16); k.cyl(.2, .2, .1, '#8a5d31', -3.2, 1.67, -4.49, -.95, 0, 0, 16); for (const a of [0, 2.1, 4.2]) k.beam([-3.2, .7, -3.9], [-3.2 + Math.sin(a) * .5, .05, -3.9 + Math.cos(a) * .5], .06, '#5a3a22'); block(-3.2, -4, .9, 1);
  for (const x of [-3.4, 3.4]) { k.box(1.9, .12, .6, '#b8443a', x, .52, 4.7, 0, 0, 0, .05); k.box(1.9, .1, .6, '#6b4327', x, .42, 4.7, 0, 0, 0, .02); for (const s of [-.8, .8]) k.box(.1, .4, .5, '#6b4327', x + s, .2, 4.7, 0, 0, 0, .01); block(x, 4.7, 1.9, .6); }
  for (const [kit, m] of [[k, matSolid0], [lamp, matLamp]]) { const o = new THREE.Mesh(kit.geo(), m); o.receiveShadow = true; o.castShadow = m === matSolid0; g.add(o); }
  const under = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W + 80, ROOM_D + 80), new THREE.MeshBasicMaterial({ color: '#2a2622' })); under.rotation.x = -Math.PI / 2; under.position.y = -.02; g.add(under);
  for (const x of [-7, 7]) { const l = new THREE.PointLight('#fff0d0', 14, 20, 1.4); l.position.set(x, 4.5, 0); g.add(l); }
  g.position.set(RX, 0, RZ);
  return { group: g, W: ROOM_W, D: ROOM_D, obs, stairs: null, up: false, door: { x: RX, z: RZ + z1 - 3.4 }, doorOut: { x: RX, z: RZ + z1 + .6 }, bounds: [RX + x0, RZ + z0, RX + x1, RZ + z1 + 1.2] };
}
// табличка зала на двух ножках: клик — состав зала
export function hallSign(z, tex) {
  const k = new Kit(.02), g = new THREE.Group(), [x, y] = SIGN[z]; for (const s of [-1, 1]) { k.box(.07, .95, .07, '#6b4327', s * .7, .47, 0, 0, 0, 0, .01); k.box(.1, .05, .5, '#6b4327', s * .7, .05, 0, 0, 0, 0, .01); }
  k.box(1.9, .74, .07, '#6b4327', 0, 1.16, 0, -.5, 0, 0, .02); g.add(k.mesh(matSolid0)); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.78, .62), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 })); b.position.set(0, 1.18, .042); b.rotation.x = -.5; g.add(b);
  g.position.set(RX + x, 0, RZ + y); g.traverse(o => { if (o.isMesh) o.userData.pick = { hall: z }; }); return g;
}
const DARK = new THREE.MeshStandardMaterial({ color: '#4a4552', roughness: 1, transparent: true, opacity: .75 }), hitM = new THREE.MeshBasicMaterial({ visible: false });
const matGlow = matSolid0.clone(); matGlow.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * .1;'); }; matGlow.customProgramCacheKey = () => 'museumglow';
const GLASS = new THREE.MeshStandardMaterial({ color: '#d4eef5', roughness: .05, transparent: true, opacity: .12, depthWrite: false });
const cache = new Map();
function own(k) { // янтарь и аммонит — свои модели
  if (cache.has(k)) return cache.get(k); const q = new Kit(.02);
  if (ORE[k]) { // кусок породы с жилой
    const gem = k === 'emerald', D = ['#77706a', '#655f5a', '#87807a']; [[0, .2, 0, .27], [-.17, .15, .08, .19], [.18, .14, .05, .2], [.02, .13, .17, .18]].forEach(([x, y, z, r], i) => q.put(new THREE.DodecahedronGeometry(r, 0), D[i % 3], x, y, z, i, i * 2, 0, 1.1, .85, .9));
    for (let i = 0; i < (gem ? 13 : 17); i++) { const a = i * 2.4, r = .055 * Math.sqrt(i) + .02, x = Math.cos(a) * r * 1.3, z = Math.sin(a) * r + .05, y = .43 - r * .75, c = ORE[k][i % 2]; if (gem) { q.cyl(.045, .05, .24 - r * .3, c, x, y + .02, z, z * 1.8, 0, -x * 1.8, 6); q.put(new THREE.ConeGeometry(.045, .06, 6), '#8af0b8', x * 1.32, y + .16 - r * .3, z * 1.32, z * 1.8, 0, -x * 1.8); } else q.put(new THREE.DodecahedronGeometry(.055 + (i % 3) * .015, 0), c, x, y, z, i, i, 0); }
  } else if (k === 'amber') { q.ball(.27, '#f0a020', 0, .24, 0, 1.15, .85, .9, 14); q.ball(.17, '#ffc95a', -.08, .33, .1, 1, .8, .7, 10); q.ball(.05, '#4a2a10', .06, .27, .22, 1.6, .8, .6, 8); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) q.box(.07, .008, .01, '#4a2a10', .02 + i * .04, .27 + s * .05, .245, 0, 0, s * .9, 0); }
  else for (let i = 0; i < 58; i++) { const u = i / 57, a = u * Math.PI * 5.2, r = .035 + u * .29, s = .025 + u * .075; q.ball(s, i % 2 ? '#c2a47c' : '#94744e', Math.cos(a) * r, .38 + Math.sin(a) * r, 0, 1, 1, .95, 8); }
  const g = q.geo(); cache.set(k, g); return g;
}
const ORE = { copperore: ['#e8763a', '#b8501f'], ironore: ['#9fb4cc', '#6f8aa8'], goldore: ['#ffc82e', '#d89a10'], emerald: ['#1fc06a', '#0e8a48'] };
function thing(z, k) { // сам экспонат: стоит на y = 0
  if (z === 'mine') return new THREE.Mesh(own(k), matGlow);
  if (z === 'forest') return new THREE.Mesh(wildGeo(k), matGlow);
  if (z === 'river') { const g = new THREE.Group(), src = fishes[k], m = new THREE.Mesh(src.geometry, matGlow), b = src.geometry.boundingBox || (src.geometry.computeBoundingBox(), src.geometry.boundingBox), s = .8 / (b.max.y - b.min.y); m.rotation.z = Math.PI / 2; m.scale.setScalar(s); m.position.set((b.max.y + b.min.y) / 2 * s, .34, 0); const q = new Kit(0); q.cyl(.02, .02, .26, '#6b4327', 0, .13, 0, 0, 0, 0, 6); g.add(m, q.mesh(matSolid0)); return g; }
  if (z === 'night') { const o = GUEST[k](); o.scale.setScalar(k === 'fox' ? .85 : 1.3); return o; }
  return furnModel(k);
}
// витрина с экспонатом; got — есть ли, plate — табличка с именем
export function showcase(z, i, k, got, plate) {
  const g = new THREE.Group(), [x, y, h] = ZONES[z].at(i), q = new Kit(.02);
  if (z === 'sky') { // созвездие в раме на стене
    q.box(1.5, 1, .08, got ? '#d8a83a' : '#5a5668', 0, 0, 0, 0, 0, 0, .02); q.box(1.36, .86, .03, got ? '#0f1738' : '#22263c', 0, 0, .04, 0, 0, 0, 0); g.add(q.mesh(matSolid0));
    if (got) { const l = new Kit(0), P = CONSTS[k].p.map(([a, b]) => [a * .55, -b * .34]); for (const [a, b] of CONSTS[k].e) l.beam([...P[a], .07], [...P[b], .07], .014, '#fff'); for (const [a, b] of P) l.ball(.04, '#fff', a, b, .08, 1, 1, .6, 8); g.add(new THREE.Mesh(l.geo(), matLamp)); }
    g.position.set(RX + x, h, RZ + y);
  } else {
    const o = thing(z, k), cup = z === 'fair', top = cup ? 0 : .72, big = z === 'night' ? 1.5 : 1.05;
    if (!cup) { q.box(big, .66, .95, '#7a5232', 0, .33, 0, 0, 0, 0, .03); q.box(big + .08, .06, 1.03, '#a8763f', 0, .68, 0, 0, 0, 0, .02); q.box(big - .1, .02, .85, got ? '#7a2f3a' : '#4a4048', 0, .715, 0, 0, 0, 0, 0); g.add(q.mesh(matSolid0)); }
    o.position.y += top; g.add(o); o.traverse(m => { if (m.isMesh) { m.castShadow = got; if (!got) m.material = DARK; } });
    if (!cup) { const gl = new THREE.Mesh(new THREE.BoxGeometry(big - .04, .92, .91), GLASS); gl.position.y = 1.18; g.add(gl); }
    g.position.set(RX + x, 0, RZ + y);
  }
  if (plate) { const p = new THREE.Mesh(new THREE.PlaneGeometry(z === 'sky' ? 1.2 : z === 'fair' ? .5 : .92, z === 'fair' ? .16 : .29), new THREE.MeshStandardMaterial({ map: plate, roughness: .6 })); if (z === 'sky') { p.position.set(0, -.56, .1); p.scale.set(.75, .75, 1); } else p.position.set(0, z === 'fair' ? .3 : .36, z === 'fair' ? .29 : .485); g.add(p); }
  const hit = new THREE.Mesh(new THREE.BoxGeometry(z === 'sky' ? 1.5 : z === 'night' ? 1.5 : 1.05, z === 'sky' ? 1 : 1.7, z === 'sky' ? .2 : 1), hitM); if (z !== 'sky') hit.position.y = .85; g.add(hit);
  g.traverse(m => { m.userData = { ...m.userData, pick: { ex: k } }; }); return g;
}
export const exObs = (z, i) => { if (z === 'sky') return null; const [x, y] = ZONES[z].at(i), w = z === 'night' ? .75 : z === 'fair' ? .35 : .52; return [RX + x - w, RZ + y - .5, RX + x + w, RZ + y + .5]; };
export const exPos = k => { const z = Object.keys(HALLS).find(q => HALLS[q].k.includes(k)), [x, y] = ZONES[z].at(HALLS[z].k.indexOf(k)); return { z, x: RX + x, z1: RZ + y }; };
export const exName = k => (RES[k] || FURN[k] || CONSTS[k] || GUESTS[k]).name;
