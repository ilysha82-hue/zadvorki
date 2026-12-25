// Каток, ледяная горка, ватрушка, коньки, снежки: модели и движение. Лицом к +z (к улице).
import * as THREE from 'three';
import { Kit, matSolid0 } from './kit.js';
import { make, kits, matLamp } from './models.js';
import { matLA, matLB } from './newyear.js';
import { RINK, HILL } from './layout.js';
import { SM_SCARF } from './snow.js';

const SN = '#eef3f9', TB = '#8a5d38', TD = '#6b4629';
const add = (g, parts, pick) => { for (const [k, m] of parts) if (k.parts.length) { const o = new THREE.Mesh(k.geo(), m); o.castShadow = m === matSolid0; o.receiveShadow = true; if (pick) o.userData.pick = { snow: pick }; g.add(o); } };
const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const iceTex = () => canvas(1024, 640, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, w * .55); g.addColorStop(0, '#d9f1fb'); g.addColorStop(1, '#a8d6ec'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 120; i++) { c.lineWidth = .8 + Math.random() * 1.6; c.beginPath(); c.ellipse(w / 2 + (Math.random() - .5) * w * .8, h / 2 + (Math.random() - .5) * h * .8, 40 + Math.random() * 230, 25 + Math.random() * 120, Math.random() * 3, 0, .5 + Math.random() * 1.4); c.stroke(); }
  c.translate(w / 2, h / 2); c.strokeStyle = 'rgba(70,140,190,.5)'; c.lineWidth = 9; c.lineCap = 'round'; // большая снежинка в середине
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -105); c.moveTo(0, -55); c.lineTo(-26, -80); c.moveTo(0, -55); c.lineTo(26, -80); c.stroke(); c.rotate(Math.PI / 3); }
});
const matDrift = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, emissive: '#93a9c4', emissiveIntensity: .28 }); // мягкие светлые сугробы
const matIce = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .16, metalness: .05, emissive: '#6fb8dc', emissiveIntensity: .16 });
// щит с подарками у катка и горки
function sign(g, x, z, icon) {
  const q = new Kit(.03); for (const s of [-.5, .5]) q.cyl(.05, .06, 1.5, TD, x + s, .75, z, 0, 0, 0, 8); q.box(1.35, .95, .08, TB, x, 1.35, z + .02, -.2, 0, 0, .03); q.box(1.5, .14, .2, SN, x, 1.86, z - .08, -.2, 0, 0, .05); add(g, [[q, matSolid0]], 'sign');
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .8), new THREE.MeshStandardMaterial({ map: canvas(384, 256, c => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, 384, 256); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '130px sans-serif'; c.fillStyle = '#3d7ac4'; c.fillText(icon, 120, 134); c.font = '96px sans-serif'; c.fillText('🎁', 284, 138); }) }));
  b.position.set(x, 1.35, z + .07); b.rotation.x = -.2; b.userData.pick = { snow: 'sign' }; g.add(b);
}
function lights(k, a, b, P) { // столбики с гирляндой
  P.forEach(([x, z], i) => {
    k.cyl(.05, .065, 2.1, TD, x, 1.05, z, 0, 0, 0, 8); k.ball(.1, SN, x, 2.12, z, 1, .7, 1, 8); const q = P[i + 1]; if (!q) return;
    const n = 9; let p = null; for (let j = 0; j <= n; j++) { const u = j / n, c = [x + (q[0] - x) * u, 2 - Math.sin(u * Math.PI) * .38, z + (q[1] - z) * u]; if (p) k.beam(p, c, .013, '#3a4a40'); p = c; if (j && j < n) (j % 2 ? a : b).ball(.06, ['#ff5a4a', '#ffd23a', '#4ad07a', '#5ab4ff', '#ff8ad0'][(j + i) % 5], c[0], c[1] - .06, c[2], 1, 1.25, 1, 7); }
  });
}
export function rinkModel() {
  const g = new THREE.Group(), { rx, rz } = RINK, [k] = kits(), a = new Kit(0), b = new Kit(0), dr = new Kit(0); g.position.set(RINK.x, 0, RINK.z);
  matIce.map ??= iceTex(); const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 56), matIce); ice.rotation.x = -Math.PI / 2; ice.scale.set(rx, rz, 1); ice.position.y = .07; ice.receiveShadow = true; g.add(ice);
  for (let i = 0; i < 46; i++) { const q = i / 46 * 6.2832, front = Math.abs(q - Math.PI / 2) < .62; if (front) continue; const s = .34 + (i * 7 % 5) * .05; dr.ball(s * 1.25, i % 3 ? '#ffffff' : SN, Math.cos(q) * (rx + .35), .05, Math.sin(q) * (rz + .35), 1.45, .85, 1.25, 12); }
  lights(k, a, b, Array.from({ length: 11 }, (_, i) => { const q = Math.PI + .25 + i / 10 * (Math.PI - .5); return [Math.cos(q) * (rx + .75), Math.sin(q) * (rz + .75)]; }));
  for (const s of [-1, 1]) { k.box(1.5, .09, .42, TB, s * 6.4, .45, rz + .35, 0, s * -.35, 0, .02); for (const q of [-.55, .55]) k.box(.1, .42, .36, TD, s * 6.4 + q * Math.cos(.35), .21, rz + .35 + q * s * Math.sin(.35), 0, s * -.35, 0, .02); } // лавочки
  add(g, [[k, matSolid0], [dr, matDrift], [a, matLA], [b, matLB]]); sign(g, 3.6, rz + .9, '⛸️'); return g;
}
// горка: высота льда над землёй в точке x (местные координаты)
const TOP = 4.2, LOW = -4.4, HT = 3;
export const hillY = x => { if (x >= TOP) return HT; if (x <= LOW) return .1; const u = (x - LOW) / (TOP - LOW); return .1 + (HT - .1) * u * u * (3 - 2 * u); };
export function hillModel() {
  const g = new THREE.Group(), [k] = kits(), a = new Kit(0), b = new Kit(0), dr = new Kit(0); g.position.set(HILL.x, 0, HILL.z);
  const prof = d => { const s = new THREE.Shape(); s.moveTo(-9, 0); for (let i = 0; i <= 40; i++) { const x = -9 + i / 40 * (TOP + 9); s.lineTo(x, hillY(x) + d); } s.lineTo(TOP, 0); return s; };
  const ext = (shape, w, m, z) => { const o = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false }), m); o.position.z = z; o.castShadow = o.receiveShadow = true; o.userData.pick = { snow: 'hill' }; g.add(o); };
  const snow = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .95, emissive: '#93a9c4', emissiveIntensity: .22 }), ice = new THREE.MeshStandardMaterial({ color: '#a9d8ee', roughness: .14 });
  ext(prof(-.02), 1.7, ice, -.85); ext(prof(.2), .32, snow, -1.15); ext(prof(.2), .32, snow, .83);
  // башенка с лестницей
  k.box(2.1, .14, 2.5, TB, TOP + 1.03, HT - .07, 0, 0, 0, 0, .02);
  for (const x of [TOP + .1, TOP + 1.95]) for (const z of [-1.12, 1.12]) k.box(.16, HT + 2.3, .16, TD, x, (HT + 2.3) / 2, z, 0, 0, 0, .02);
  for (const z of [-1.12, 1.12]) { k.box(1.9, .1, .08, TB, TOP + 1.03, HT + .85, z, 0, 0, 0, .02); for (let i = 0; i < 6; i++) k.box(.07, .8, .05, '#b98650', TOP + .3 + i * .3, HT + .42, z, 0, 0, 0, .01); k.beam([TOP + .1, .2, z], [TOP + 1.95, HT - .3, z], .1, TD); }
  for (const s of [-1, 1]) { k.box(2.5, .1, 1.62, '#c0432f', TOP + 1.03, HT + 2.62, s * .68, s * .55, 0, 0, .02); k.box(2.55, .09, 1.5, SN, TOP + 1.03, HT + 2.74, s * .64, s * .55, 0, 0, .04); }
  for (let i = 0; i < 11; i++) k.box(.34, .08, 1.5, i % 2 ? TB : '#9a6c42', TOP + 2.2 + i * .28, HT - .2 - i * .27, 0, 0, 0, 0, .02);
  for (const z of [-.8, .8]) { k.beam([TOP + 2.05, HT - .15, z], [TOP + 5.1, .1, z], .11, TD); k.beam([TOP + 2.05, HT + .85, z], [TOP + 5.1, 1, z], .07, TB); k.box(.09, 1, .09, TD, TOP + 5.1, .5, z, 0, 0, 0, .02); }
  k.cyl(.025, .025, 1, TD, TOP + 1.03, HT + 3.5, 0, 0, 0, 0, 6); k.box(.55, .3, .02, '#3d7ac4', TOP + 1.32, HT + 3.8, 0, 0, .1, .05, 0);
  for (let i = 0; i < 9; i++) dr.ball(.5 + (i % 3) * .1, i % 2 ? '#ffffff' : SN, -9.7 + (i % 3) * .12, .05, -1.5 + i * .37, 1.1, .95, 1.1, 12); // сугроб в конце
  tubeInto(k, 8.6, .16, 2, 0); tubeInto(k, 8.75, .42, 2.05, 1); tubeInto(k, 7.9, .5, 2.2, 2, 1.25); // ватрушки у лестницы
  lights(k, a, b, [[-9.2, -1.9], [-5.4, -1.9], [-1.6, -1.9], [2.2, -1.9]]);
  add(g, [[k, matSolid0], [dr, matDrift], [a, matLA], [b, matLB]], 'hill'); sign(g, 5.2, 3.9, '🛷'); return g;
}
function tubeInto(k, x, y, z, c, rx = 0) { k.torus(.34, .15, ['#d4322f', '#3d7ac4', '#f0b429', '#3d8a4e'][c % 4], x, y, z, Math.PI / 2 - rx, 0, 0); k.cyl(.3, .3, .06, '#33383f', x, y - .04, z, rx, 0, 0, 12); }
export const tube = c => make('pl|tube|' + c % 4, () => { const [k] = kits(); tubeInto(k, 0, .15, 0, c); return [[k, matSolid0]]; });
// спуск: время → место и поза. Лестница → площадка → лёд → разгон до сугроба
export const RIDE = 8.2;
export function rideAt(t) {
  const L = (a, b, u) => a + (b - a) * u, c = u => Math.max(0, Math.min(1, u));
  if (t < 2.4) { const u = c(t / 2.4); return { x: L(TOP + 5.1, TOP + 2, u), y: L(0, HT, u), ry: -Math.PI / 2, walk: true }; }
  if (t < 3.3) return { x: L(TOP + 2, TOP + .3, (t - 2.4) / .9), y: HT, ry: -Math.PI / 2, walk: true };
  if (t < 3.8) return { x: TOP + .3, y: HT, ry: -Math.PI / 2, tilt: 0 };
  const u = c((t - 3.8) / 3.6), x = L(TOP + .3, -8.9, u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u) * .999); // разогнались и затормозили
  return { x, y: hillY(x), ry: -Math.PI / 2 + Math.sin(u * 9) * .16 * u, tilt: Math.atan2(hillY(x + .3) - hillY(x - .3), .6), fast: u > .1 && u < .85 };
}
export const HILL_IN = { x: HILL.x + TOP + 5.6, z: HILL.z + .3 }, HILL_OUT = { x: HILL.x - 8.6, z: HILL.z + 1.9 };
export const inRink = (P, s = 1) => ((P.x - RINK.x) / RINK.rx) ** 2 + ((P.z - RINK.z) / RINK.rz) ** 2 < s * s;
// коньки надеваются сами, когда человечек на льду
export function skates(p, on) {
  if (!p.blades) { if (!on) return; p.blades = [0, 1].map(() => make('pl|blade', () => { const [k] = kits(); k.box(.025, .05, .34, '#c9d3dc', 0, -.655, .04, 0, 0, 0, .008); for (const z of [-.05, .12]) k.box(.03, .05, .04, '#8b949c', 0, -.62, z, 0, 0, 0, 0); return [[k, matSolid0]]; })); }
  p.blades.forEach((b, i) => { if (b.parent !== p.legs[i]) p.legs[i].add(b); b.visible = on; }); if (!on) p.legs.forEach(l => l.rotation.z = 0);
}
export function skatePose(w, v, dt) { // v — скорость
  const q = Math.min(1, v / 2.6), [L, R] = w.p.legs, [A, B] = w.p.arms; w.walk += dt * (2.2 + v * .7); const s = Math.sin(w.walk);
  L.rotation.x = s * .42 * q; R.rotation.x = -s * .42 * q; L.rotation.z = -Math.max(0, -s) * .42 * q; R.rotation.z = Math.max(0, s) * .42 * q;
  A.rotation.x = -s * .7 * q; B.rotation.x = s * .7 * q; w.p.body.rotation.x = .2 * q; w.p.body.rotation.z = s * .07 * q; w.p.body.position.y = 0;
}
// снежинки на льду
const matFlake = new THREE.MeshStandardMaterial({ color: '#7fd0ff', emissive: '#4ab0ff', emissiveIntensity: .75, roughness: .3 });
let flakeGeo = null;
export function flake() {
  if (!flakeGeo) { const k = new Kit(0); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; k.box(.055, .62, .05, '#fff', 0, 0, 0, 0, 0, a, .01); for (const s of [-1, 1]) for (const e of [-1, 1]) { const r = .2 * s; k.box(.04, .17, .045, '#fff', -Math.sin(a) * r + Math.cos(a) * e * .055, Math.cos(a) * r + Math.sin(a) * e * .055, 0, 0, 0, a - e * s * .8, 0); } } flakeGeo = k.geo(); }
  const o = new THREE.Mesh(flakeGeo, matFlake); o.castShadow = true; return o;
}
// снежки в полёте
const balls = [], ballGeo = new THREE.SphereGeometry(.09, 9, 7), ballMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .8 });
export function throwBall(scene, from, target, hit) { // target() — куда летит сейчас, null — цель пропала
  const o = new THREE.Mesh(ballGeo, ballMat); o.castShadow = true; o.position.copy(from); scene.add(o); const e = target(); balls.push({ o, a: from.clone(), target, hit, t: 0, d: e ? Math.max(.25, Math.hypot(e.x - from.x, e.z - from.z) / 11) : .3 });
}
export function ballsTick(scene, dt) {
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i], e = b.target(); b.t += dt; const u = Math.min(1, b.t / b.d); if (e) b.e = e;
    if (b.e) b.o.position.set(b.a.x + (b.e.x - b.a.x) * u, b.a.y + (b.e.y - b.a.y) * u + Math.sin(u * Math.PI) * b.d * 1.1, b.a.z + (b.e.z - b.a.z) * u);
    if (u >= 1 || !b.e) { scene.remove(b.o); balls.splice(i, 1); if (e) b.hit(e); }
  }
}
// снежная пыль из-под ватрушки
export function puff(scene, x, y, z) { const from = new THREE.Vector3(x, y, z), e = { x: x + .5 + Math.random() * .6, y: .1, z: z + (Math.random() - .5) * 1.2 }; const o = new THREE.Mesh(ballGeo, ballMat); o.scale.setScalar(.5 + Math.random() * .6); o.position.copy(from); scene.add(o); balls.push({ o, a: from, target: () => e, hit() {}, t: 0, d: .4 }); }
// снеговик: stage — скатано комов (3 — готов), наряд [шапка, шарф, лицо], melt — лето: лужа и шапка
export function snowman(stage, [h, s, f], melt) {
  return make(`sm|${melt ? 'm' : stage}|${h}|${s}|${f}`, () => {
    const [k] = kits(), S = '#e9eff6', D = '#22201f', C = SM_SCARF[s] || SM_SCARF[0];
    const hat = (y, z, t) => {
      if (h === 1) { k.cyl(.24, .24, .03, '#26262c', 0, y - .1, z, t, 0, 0, 16); k.cyl(.15, .16, .26, '#26262c', 0, y + .04, z, t, 0, 0, 14); k.cyl(.165, .165, .05, C, 0, y - .05, z, t, 0, 0, 14); }
      else if (h === 2) { k.torus(.165, .05, '#f7f3ea', 0, y - .08, z, Math.PI / 2 + t); k.cone(.17, .3, '#d4322f', 0, y + .08, z, t, 0, 0, 13); k.cone(.08, .2, '#d4322f', .07, y + .2, z - .02, -.4, 0, -.9, 9); k.ball(.055, '#f7f3ea', .16, y + .23, z - .04, 1, 1, 1, 7); }
      else if (h === 3) { k.ball(.2, C, 0, y - .06, z, 1, .8, 1, 13); k.torus(.18, .045, '#fbf6ea', 0, y - .09, z, Math.PI / 2 + t); k.ball(.07, '#fbf6ea', 0, y + .13, z, 1, 1, 1, 8); }
      else { k.cyl(.17, .14, .2, '#8b9096', 0, y, z, t, 0, .08, 12); k.cyl(.175, .175, .03, '#6d7278', 0, y + .09, z - .01, t, 0, .08, 12); }
    };
    if (melt) { k.cyl(.4, .42, .03, '#9ccbe0', 0, .02, 0, 0, 0, 0, 18); k.cone(.035, .2, '#f08c30', .2, .06, .12, Math.PI / 2, .6, 0, 7); hat(.16, 0, .15); return [[k, matSolid0]]; }
    k.ball(.36, S, 0, .3, 0, 1, .9, 1, 14); if (stage > 1) k.ball(.26, S, 0, .78, 0, 1, .95, 1, 13);
    if (stage < 3) { for (let i = 0; i < 5; i++) k.blob(.1, '#dfe8f2', Math.cos(i * 1.3) * .42, .05, Math.sin(i * 1.3) * .42, 1.2, .7, 1); return [[k, matSolid0]]; }
    k.ball(.19, S, 0, 1.14, 0, 1, 1, 1, 12);
    for (const x of [-1, 1]) { k.ball(f === 1 ? .032 : .025, D, x * .07, 1.19, .17, 1, f === 2 ? .55 : 1, 1, 6); k.beam([x * .22, .84, 0], [x * .52, 1.06, .05], .03, '#6b4a33'); for (const d of [-.08, .08]) k.beam([x * .46, 1.02, .04], [x * .56, 1.08 + d, .1], .02, '#6b4a33'); }
    k.cone(.035, .2, '#f08c30', 0, 1.13, .26, Math.PI / 2, 0, 0, 7);
    if (f === 1) k.torus(.028, .01, D, 0, 1.05, .175, 0, 0, 0); else if (f === 2) { k.ball(.05, D, 0, 1.055, .155, 1.1, .6, .5, 8); k.ball(.026, '#d4322f', 0, 1.04, .175, 1, .5, .5, 6); } else for (let i = 0; i < 5; i++) k.ball(.013, D, (i - 2) * .035, 1.065 - (2 - Math.abs(i - 2)) * .012, .178, 1, 1, 1, 4);
    for (const y of [.68, .8, .92]) k.ball(.025, D, 0, y, .245, 1, 1, 1, 6);
    k.torus(.17, .045, C, 0, .99, 0, Math.PI / 2); k.box(.1, .28, .04, C, .12, .84, .22, -.15, 0, .15, .015); k.box(.1, .04, .045, '#fbf6ea', .135, .74, .24, -.15, 0, .15, .01);
    hat(1.38, -.02, -.12); return [[k, matSolid0]];
  });
}
