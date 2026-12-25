// Грибы, ягоды и шишки под деревьями: модели и показ рядом с камерой. Что где растёт — wild.js.
import * as THREE from 'three';
import { Kit } from './kit.js';
import { wildNow } from './wild.js';
import { streetFree } from './layout.js';

const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .65 }), hit = new THREE.MeshBasicMaterial({ visible: false }), hitGeo = new THREE.SphereGeometry(.75, 8, 6), geos = new Map();
mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * .3;'); }; // заметны и в тени
const shroom = (k, x, z, s, cap, stem, flat) => { k.cyl(.07 * s, .1 * s, .34 * s, stem, x, .17 * s, z, 0, 0, 0, 9); k.ball(.24 * s, cap, x, .34 * s, z, 1, flat, 1, 12); k.cyl(.2 * s, .15 * s, .04 * s, '#f3e3bd', x, .32 * s, z, 0, 0, 0, 12); };
const bush = (k, leaf, berry, r) => {
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = .08 + i * .035; k.ball(.15, i % 2 ? leaf : '#74b34a', Math.cos(a) * d, .1 + (i % 3) * .05, Math.sin(a) * d, 1.3, .45, .9, 6); }
  for (let i = 0; i < 13; i++) { const a = i * 2.4 + .9, d = .11 * Math.sqrt(i + .5); k.ball(r, berry, Math.cos(a) * d, .31 - d * .28, Math.sin(a) * d, 1, 1, 1, 8); }
};
const MAKE = {
  chanterelle: k => { for (const [x, z, s] of [[-.16, 0, 1], [.17, .08, .85], [.03, -.2, .7], [.05, .24, .6]]) { k.cyl(.23 * s, .06 * s, .36 * s, '#f2a21f', x, .18 * s, z, 0, 0, 0, 11); k.cyl(.17 * s, .23 * s, .03, '#ffc14a', x, .37 * s, z, 0, 0, 0, 11); } },
  bolete: k => { shroom(k, -.12, 0, 1.15, '#8a5a34', '#eee6d8', .62); shroom(k, .22, .12, .8, '#a06c40', '#eee6d8', .62); },
  porcini: k => { shroom(k, 0, 0, 1.5, '#6e3d1c', '#f2e4c4', .7); k.ball(.16, '#f2e4c4', 0, .14, 0, 1, 1, 1, 10); shroom(k, .34, .14, .8, '#80492a', '#f2e4c4', .7); },
  wildberry: k => bush(k, '#63a83c', '#ff4338', .075),
  blueberry: k => bush(k, '#559048', '#5a70e0', .07),
  cranberry: k => bush(k, '#559a52', '#f0283c', .075),
  cone: k => { for (const [x, z, a, s] of [[-.15, 0, .5, 1], [.17, .12, 2.2, .9], [.05, -.2, 4, .8]]) for (let i = 0; i < 5; i++) k.cyl(.04 * s, (.14 - i * .018) * s, .1 * s, i % 2 ? '#7a4a26' : '#935c30', x + Math.cos(a) * i * .075 * s, .12 * s, z + Math.sin(a) * i * .075 * s, 0, -a, -Math.PI / 2, 8); },
  glowcap: k => { for (const [x, z, s] of [[0, 0, 1.2], [.24, .1, .8], [-.2, .12, .7], [.05, -.22, .6]]) { k.cyl(.04 * s, .07 * s, .42 * s, '#e4fff8', x, .21 * s, z, 0, 0, 0, 9); k.ball(.21 * s, '#1fe0c8', x, .4 * s, z, 1, .8, 1, 14); for (let i = 0; i < 5; i++) k.ball(.035 * s, '#e8fffb', x + Math.cos(i * 1.26) * .14 * s, .5 * s, z + Math.sin(i * 1.26) * .14 * s, 1, .6, 1, 6); } },
  oyster: k => { k.cyl(.2, .24, .3, '#7a5232', 0, .15, 0, 0, 0, 0, 9); for (let i = 0; i < 6; i++) { const a = i * 1.1; k.ball(.17, i % 2 ? '#a9b0bd' : '#c3c8d2', Math.cos(a) * .22, .16 + i * .045, Math.sin(a) * .22, 1.1, .38, 1, 10); } },
};
export const geo = k => { if (!geos.has(k)) { const q = new Kit(.02); MAKE[k](q); geos.set(k, q.geo()); } return geos.get(k); };
// место у дерева i: ближе к зрителю, чтобы не пряталось под кроной, и не на дороге, участке или другом дереве
const spots = new WeakMap();
function spotOf(forest, t) {
  let C = spots.get(forest); if (!C) spots.set(forest, C = new Map()); if (C.has(t.i)) return C.get(t.i);
  let p = null;
  for (const a of [.3, -.3, .9, -.9, 1.5, -1.5, 3.1]) {
    const x = t.x + Math.sin(a + t.ry * .05) * 1.7, z = t.z + Math.cos(a + t.ry * .05) * 1.7;
    if (streetFree(x, z, .8, .8) && !forest.trees.some(o => o !== t && forest.alive(o) && Math.abs(o.x - x) < 1.1 && o.z - z < 1.9 && z - o.z < .9)) { p = { x, z }; break; }
  }
  C.set(t.i, p); return p;
}
export const root = new THREE.Group(), live = new Map(); // номер дерева → группа
export function placeOf(i) { const g = live.get(i); return g ? { x: g.position.x, z: g.position.z, k: g.userData.k } : null; }
export function forageSync(forest, ms, got, x, z, R = 62) {
  const M = wildNow(ms), seen = new Set();
  for (const [i, o] of M) {
    const t = forest.trees[i]; if (!t || t.gone || t.blocked || got?.[i] === o.b || Math.abs(t.x - x) > R || Math.abs(t.z - z) > R) continue;
    const p = spotOf(forest, t); if (!p) continue; seen.add(i);
    let g = live.get(i); if (g && g.userData.k !== o.k) { root.remove(g); g = null; }
    if (g) continue;
    g = new THREE.Group(); const m = new THREE.Mesh(geo(o.k), mat), h = new THREE.Mesh(hitGeo, hit); m.castShadow = m.receiveShadow = true; m.scale.setScalar(1.25); h.position.y = .3; h.userData.pick = m.userData.pick = { wild: i };
    g.add(m, h); g.position.set(p.x, 0, p.z); g.rotation.y = t.ry; g.userData.k = o.k; root.add(g); live.set(i, g);
  }
  for (const [i, g] of live) if (!seen.has(i)) { root.remove(g); live.delete(i); }
}
