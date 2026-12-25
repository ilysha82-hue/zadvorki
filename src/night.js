// Ночные гости двора: лиса крадётся у курятника, ёжик семенит по дорожкам, сова сидит на заборе.
// Кто и когда приходит — state.js (visitors), здесь модели и поведение.
import * as THREE from 'three';
import { make, kits, pet } from './models.js';

// в темноте зверей чуть видно
const matFur = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
matFur.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * .3;'); };
function hedgehog() {
  const g = new THREE.Group(), o = make('pet|hedgehog', () => {
    const [k] = kits(); k.ball(.19, '#8a6546', 0, .2, -.03, 1, .85, 1.25, 12); k.ball(.13, '#e2bf96', 0, .16, .15, .95, .85, 1.1, 10); k.cone(.055, .13, '#e2bf96', 0, .15, .3, Math.PI / 2, 0, 0, 8); k.ball(.026, '#1c1614', 0, .155, .365, 1, 1, 1, 7);
    for (const s of [-1, 1]) { k.ball(.017, '#14100e', s * .062, .205, .25, 1, 1, 1, 6); k.ball(.036, '#c99c70', s * .098, .255, .16, 1, 1, .5, 7); for (const z of [-.14, .1]) k.ball(.038, '#c99c70', s * .09, .035, z, 1, .8, 1.3, 6); }
    for (let i = 0; i < 74; i++) { const u = (i + .5) / 74, a = i * 2.4, y = 1 - u * 1.05, r = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .42 && y < .72) continue; k.beam([x * .17, .2 + y * .15, -.03 + z * .22], [x * .25, .2 + y * .245, -.06 + z * .29], .017, ['#8f6c4c', '#f0dfc0', '#a98460'][i % 3]); }
    return [[k, matFur]];
  });
  g.add(o); return g;
}
function owl() {
  const g = new THREE.Group(), B = '#8a6a4a', D = '#6a4e36', L = '#efe2c8';
  g.add(make('pet|owl', () => {
    const [k] = kits(); k.ball(.17, B, 0, .24, 0, 1, 1.35, .9, 12); k.ball(.13, L, 0, .22, .065, .95, 1.3, .8, 10); for (let i = 0; i < 9; i++) k.box(.035, .018, .02, D, (i % 3 - 1) * .06, .13 + Math.floor(i / 3) * .07, .168 - Math.abs(i % 3 - 1) * .015, 0, 0, 0, 0);
    for (const s of [-1, 1]) { k.ball(.1, D, s * .15, .25, -.02, .45, 1.55, 1, 9); for (let i = 0; i < 3; i++) k.ball(.018, '#e9a23a', s * .06 + (i - 1) * .025, .02, .09, 1, .8, 1.5, 5); } k.box(.13, .2, .03, D, 0, .08, -.14, .35, 0, 0, .01); return [[k, matFur]];
  }));
  const h = make('pet|owlhead', () => {
    const [k] = kits(); k.ball(.155, B, 0, .1, 0, 1.12, .92, .95, 12);
    for (const s of [-1, 1]) { k.cyl(.075, .08, .03, L, s * .068, .11, .125, Math.PI / 2, 0, 0, 14); k.cyl(.047, .047, .02, '#ffc22a', s * .066, .112, .148, Math.PI / 2, 0, 0, 14); k.cyl(.024, .024, .02, '#14100e', s * .064, .112, .156, Math.PI / 2, 0, 0, 10); k.cone(.04, .12, D, s * .105, .245, .02, 0, 0, s * -.35, 5); }
    k.cone(.025, .06, '#e9a23a', 0, .07, .165, Math.PI - .4, 0, 0, 6); return [[k, matFur]];
  });
  h.position.y = .41; g.add(h); g.userData.head = h; return g;
}
export const MAKE = { fox: () => pet('fox', true), hedgehog, owl };
export const guests = new Map(); // вид → { k, pi, o, mode, tx, tz, wait }
const hitGeo = new THREE.SphereGeometry(.6, 8, 6), hitMat = new THREE.MeshBasicMaterial({ visible: false });
export function addGuest(scene, k, pi, x, y, z) {
  const o = MAKE[k](), h = new THREE.Mesh(hitGeo, hitMat); h.position.y = .35; o.add(h); o.traverse(m => { if (m.isMesh) m.userData.pick = { critter: k }; });
  o.position.set(x, y, z); if (k !== 'owl') o.scale.multiplyScalar(k === 'fox' ? 1.05 : 1.35); else o.scale.setScalar(1.25); scene.add(o); const g = { k, pi, o, mode: 'walk', tx: x, tz: z, wait: 1, t: 0, sx: x, sz: z }; guests.set(k, g); return g;
}
export const dropGuest = (scene, k) => { const g = guests.get(k); if (g) { scene.remove(g.o); guests.delete(k); } };
const face = (o, a, k) => { let d = (a - o.rotation.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; o.rotation.y += d * Math.min(1, k); };
// near — герой идёт к этому гостю; spot(pi) — новая точка прогулки; hero — где герой
export function guestTick(scene, dt, t, hero, near, spot) {
  for (const [k, g] of guests) {
    const o = g.o, P = o.position, u = o.userData; g.t += dt; const hd = Math.atan2(hero.x - P.x, hero.z - P.z);
    if (g.mode === 'leave') { // лиса удирает прочь, сова улетает, ёжик уходит под снег и листву
      if (k === 'owl') { P.x += Math.sin(g.a) * dt * 4; P.z += Math.cos(g.a) * dt * 4; P.y += dt * 1.8; o.rotation.set(Math.sin(t * 22) * .12, g.a, 0); } else { const v = k === 'fox' ? 7.5 : 1.1; P.x += Math.sin(g.a) * dt * v; P.z += Math.cos(g.a) * dt * v; P.y = k === 'fox' ? Math.abs(Math.sin(g.t * 11)) * .28 + Math.max(0, .9 - Math.abs(g.t - .55) * 2.2) : 0; face(o, g.a, dt * 14); legs(u, g.t * 18, .9); if (k === 'hedgehog') o.scale.multiplyScalar(1 - dt * .5); }
      if (g.t > (k === 'fox' ? 1.8 : 2.6)) { scene.remove(o); guests.delete(k); } continue;
    }
    if (k === 'owl') { u.head.rotation.y = near ? hd - o.rotation.y : Math.sin(t * .35) > .3 ? Math.sin(t * .35) * 2.4 - .7 : Math.sin(t * .7) * .5; o.scale.y = 1.25 * (1 + Math.sin(t * 2) * .015); continue; }
    if (near === k) { face(o, hd, dt * 6); legs(u, 0, 0); continue; } // заметил героя: замер и смотрит
    const dx = g.tx - P.x, dz = g.tz - P.z, d = Math.hypot(dx, dz), v = k === 'fox' ? 1.5 : .42;
    if (d > .08) { P.x += dx / d * Math.min(d, dt * v); P.z += dz / d * Math.min(d, dt * v); face(o, Math.atan2(dx, dz), dt * 7); legs(u, t * (k === 'fox' ? 9 : 0), .55); P.y = k === 'fox' ? 0 : Math.abs(Math.sin(t * 9)) * .02; o.rotation.z = k === 'fox' ? 0 : Math.sin(t * 9) * .06; }
    else { legs(u, 0, 0); o.rotation.z = 0; o.rotation.x = k === 'hedgehog' ? Math.max(0, Math.sin(t * 5)) * .1 : 0; if ((g.wait -= dt) < 0) { const q = spot(g); g.tx = q.x; g.tz = q.z; g.wait = 1 + Math.random() * 3; o.rotation.x = 0; } }
    if (u.tail) u.tail.rotation.y = Math.sin(t * 2.5) * .3;
  }
}
function legs(u, p, a) { u.legs?.forEach((l, i) => { l.rotation.x = Math.sin(p + (i % 3 ? Math.PI : 0)) * a; }); }
export function leaveGuest(k, hero) { const g = guests.get(k); if (!g || g.mode === 'leave') return; g.mode = 'leave'; g.t = 0; g.a = Math.atan2(g.o.position.x - hero.x, g.o.position.z - hero.z); }
