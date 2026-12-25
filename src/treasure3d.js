// Клады в мире: крест из досок, яма, лопата, сундук с крышкой, комья земли.
import * as THREE from 'three';
import { Kit, matSolid0 } from './kit.js';
import { make, kits } from './models.js';

const W = '#7a4a26', D = '#5a3418', G = '#e8b23a', E = '#6e4a30';
export const cross = () => make('pl|trcross', () => { const [k] = kits(); for (const s of [-1, 1]) { k.box(1.35, .07, .22, '#c9362c', 0, .09 + (s > 0 ? .05 : 0), 0, 0, s * .785, 0, .02); } k.cyl(.75, .85, .05, '#8a6446', 0, .02, 0, 0, 0, 0, 16); return [[k, matSolid0]]; });
export const hole = () => make('pl|trhole', () => { const [k] = kits(); k.cyl(.62, .62, .03, '#2c1c12', 0, .03, 0, 0, 0, 0, 18); for (let i = 0; i < 13; i++) { const a = i * .483; k.ball(.16 + (i % 3) * .05, i % 2 ? E : '#83593a', Math.cos(a) * .74, .05, Math.sin(a) * .74, 1.2, .75, 1, 7); } return [[k, matSolid0]]; });
export function shovel() { const k = new Kit(.02); k.cyl(.022, .022, .95, '#a8763f', 0, -.3, 0, 0, 0, 0, 7); k.box(.16, .035, .04, '#7a5232', 0, .18, 0, 0, 0, 0, .01); k.box(.2, .27, .03, '#7b848c', 0, -.88, 0, 0, 0, 0, .012); const m = k.mesh(matSolid0); m.visible = false; return m; }
export function chestInto(k) { // нижняя половина сундука с золотом; крышка отдельно
  k.box(.9, .42, .58, W, 0, .23, 0, 0, 0, 0, .03); for (const x of [-.36, 0, .36]) k.box(.07, .45, .61, G, x, .23, 0, 0, 0, 0, .01); k.box(.92, .05, .6, D, 0, .43, 0, 0, 0, 0, .01);
  for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i / 34); k.cyl(.06, .06, .02, i % 4 ? '#f6c83a' : '#ffe27a', Math.cos(a) * r * .36, .46 + (1 - r) * .1, Math.sin(a) * r * .2, (i % 5) * .25, 0, (i % 3) * .3, 9); }
  k.ball(.05, '#2fae6a', .15, .56, .06, 1, 1, 1, 6); k.ball(.05, '#d4322f', -.17, .53, .1, 1, 1, 1, 6); k.ball(.045, '#3d7ac4', .02, .58, -.02, 1, 1, 1, 6);
}
export function lidInto(k, y = 0, z = 0) { k.cyl(.29, .29, .9, W, 0, y, z, 0, 0, Math.PI / 2, 18); for (const x of [-.36, 0, .36]) k.cyl(.305, .305, .07, G, x, y, z, 0, 0, Math.PI / 2, 18); }
export function chest() {
  const g = new THREE.Group(), box = make('pl|trchest', () => { const [k] = kits(); chestInto(k); return [[k, matSolid0]]; }), hinge = new THREE.Group();
  const lid = make('pl|trlid', () => { const [k] = kits(); lidInto(k, 0, .29); k.box(.12, .16, .05, G, 0, -.02, .59, 0, 0, 0, .02); return [[k, matSolid0]]; }); hinge.position.set(0, .44, -.29); hinge.add(lid); g.add(box, hinge);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0, depthWrite: false })); glow.position.y = .6; glow.scale.set(1.1, .6, .8); g.add(glow);
  g.userData = { hinge, glow }; return g;
}
// сундук поднимается из ямы и открывается; t — секунды с начала
export function chestPose(g, t) { const u = Math.min(1, t / .9), o = Math.max(0, Math.min(1, (t - 1) / .6)), b = Math.max(0, Math.min(1, (t - 6.5) / 1)); g.position.y = -.65 + .67 * u * (2 - u) - b * .8; g.userData.hinge.rotation.x = -1.9 * o * (2 - o); g.userData.glow.material.opacity = o * .09 * (1 - b) * (1 + Math.sin(t * 5) * .25); return t < 7.6; }
const clods = [], geo = new THREE.IcosahedronGeometry(.07, 0), mat = new THREE.MeshStandardMaterial({ color: E, roughness: 1 });
export function dirt(scene, x, z, n = 7) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat), a = Math.random() * 6.28, s = .7 + Math.random() * 1.1; m.position.set(x, .2, z); m.scale.setScalar(.7 + Math.random()); m.userData = { x: Math.cos(a) * s, y: 2.4 + Math.random() * 1.6, z: Math.sin(a) * s }; scene.add(m); clods.push(m); } }
export function dirtTick(scene, dt) { for (let i = clods.length - 1; i >= 0; i--) { const m = clods[i], v = m.userData; v.y -= 9 * dt; m.position.x += v.x * dt; m.position.y += v.y * dt; m.position.z += v.z * dt; m.rotation.x += dt * 7; if (m.position.y < .03) { scene.remove(m); clods.splice(i, 1); } } }
