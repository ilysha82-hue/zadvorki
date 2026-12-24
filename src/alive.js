// Живые постройки: баня с раскрытой крышей и паром, лепестки сакуры, голуби, подзорная труба и веник.
import * as THREE from 'three';
import { Kit, matSolid, matSolid0 } from './kit.js';
import { matSteam } from './models.js';
import { highModel } from './models-high.js';

const mesh = fn => { const k = new Kit(.03); fn(k); const m = new THREE.Mesh(k.geo(), matSolid0); m.castShadow = true; return m; };
export const spyglass = mesh(k => { k.cyl(.035, .045, .22, '#8a5a2a', 0, 1.42, .3, Math.PI / 2, 0, 0, 10); k.cyl(.05, .055, .16, '#e0b25a', 0, 1.42, .47, Math.PI / 2, 0, 0, 10); });
export const broom = mesh(k => { k.cyl(.02, .025, .22, '#8a5d31', 0, -.42, .08, 1.2, 0, 0, 6); for (let i = 0; i < 9; i++) k.ball(.075, i % 2 ? '#6aa83c' : '#4f8f33', (i % 3 - 1) * .06, -.4 + (i % 2) * .04, .22 + Math.floor(i / 3) * .1, 1, .7, 1.2, 6); });
// баня: пока внутри парятся, вместо сруба видна парная
export function openBath(o, on) {
  let c = o.userData.cut;
  if (on && !c) { c = o.userData.cut = highModel('bathopen'); c.traverse(m => { if (m.isMesh) m.userData.pick = o.children[0]?.userData.pick; }); c.userData.puffs = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 9, 7), matSteam); m.userData.p = i / 9; c.add(m); return m; }); o.add(c); }
  if (c) for (const m of o.children) m.visible = (m === c) === on;
}
export function bathTick(o, t) {
  for (const m of o.userData.cut?.userData.puffs || []) { const q = (t * .22 + m.userData.p) % 1, a = m.userData.p * 40; m.position.set(.72 + Math.sin(a + t * .3) * .25 - q * .7, .95 + q * 1.7, -.85 + Math.cos(a) * .25 + q * .4); m.scale.setScalar(.3 + Math.sin(q * Math.PI) * 1.3); }
}
// лепестки над садом, пока медитируют
const petalMat = new THREE.MeshStandardMaterial({ color: '#ffc4d8', emissive: '#f08ab0', emissiveIntensity: .25, side: THREE.DoubleSide }), petalGeo = new THREE.CircleGeometry(.05, 5);
export function petals(o, on, t) {
  let g = o.userData.petals; if (!on) { if (g) { o.remove(g); o.userData.petals = null; } return; }
  if (!g) { g = o.userData.petals = new THREE.Group(); for (let i = 0; i < 26; i++) g.add(new THREE.Mesh(petalGeo, petalMat)); o.add(g); }
  g.children.forEach((m, i) => { const q = (t * (.1 + i % 5 * .012) + i * .137) % 1, a = i * 2.4; m.position.set(.8 - q * 1.8 + Math.sin(a) * .55 + Math.sin(t + i) * .1, 1.7 - q * 1.6, -.6 + q * .9 + Math.cos(a) * .5); m.rotation.set(t * 1.3 + i, t + i * 2, 0); });
}
// стая голубей: взлетели, сделали круг-другой над двором и вернулись
const flocks = [], dove = c => {
  const g = new THREE.Group(), body = mesh(k => { k.ball(.12, c, 0, 0, 0, .9, .8, 1.7, 8); k.ball(.075, c, 0, .08, .18, 1, 1, 1, 8); k.cone(.022, .06, '#e8973a', 0, .07, .27, Math.PI / 2, 0, 0, 5); k.box(.13, .02, .16, c, 0, .02, -.24, 0, 0, 0, 0); }); g.add(body);
  g.userData.w = [-1, 1].map(s => { const p = new THREE.Group(), w = mesh(k => { k.box(.3, .02, .17, c, s * .17, 0, 0, 0, 0, 0, 0); k.box(.12, .02, .1, '#c3cad4', s * .36, 0, -.02, 0, 0, 0, 0); }); p.position.set(s * .07, .05, 0); p.add(w); g.add(p); return p; }); return g;
};
export function flock(scene, x, y, z) { if (flocks.some(f => f.x === x && f.z === z)) return; const f = { x, y, z, t: 0, b: Array.from({ length: 9 }, (_, i) => { const o = dove(['#ffffff', '#f2f4f8', '#cfd6e0'][i % 3]); scene.add(o); return o; }) }; flocks.push(f); }
export function flockTick(scene, dt) {
  for (let j = flocks.length - 1; j >= 0; j--) {
    const f = flocks[j]; f.t += dt; const D = 11, q = f.t / D; if (q >= 1) { f.b.forEach(o => scene.remove(o)); flocks.splice(j, 1); continue; }
    f.b.forEach((o, i) => { const P = s => { const k = Math.min(1, Math.sin(Math.min(1, Math.max(0, s)) * Math.PI) * 1.7), a = s * Math.PI * 5 + i * .24, r = k * (3 + i % 3 * .45); return [f.x + Math.cos(a) * r, f.y + k * (2 + i % 4 * .35), f.z + Math.sin(a) * r]; };
      const s = q - i * .006, [x, y, z] = P(s), [u, v, w] = P(s + .004); o.position.set(x, y, z); o.rotation.y = Math.atan2(u - x, w - z); const b = Math.sin(f.t * 17 + i * 1.7) * .85; o.userData.w[0].rotation.z = b; o.userData.w[1].rotation.z = -b; });
  }
}
