// Удочка, поплавок, леска и круги на воде; тем же кругом отмечается клик по земле
import * as THREE from 'three';
import { Kit } from './kit.js';
import { groundY } from './layout.js';

// ---------- расходящиеся круги ----------
const ringG = new THREE.RingGeometry(.8, 1, 36).rotateX(-Math.PI / 2), dotG = new THREE.CircleGeometry(.5, 24).rotateX(-Math.PI / 2), rings = [];
function ring(scene, geo, x, y, z, color, from, to, life, alpha) {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, depthWrite: false, fog: false, toneMapped: false }));
  m.position.set(x, y, z); m.scale.setScalar(from); m.renderOrder = 5; scene.add(m); rings.push({ m, from, to, life, alpha, t: 0 });
}
// клик по земле принят: кружок сжимается к точке и гаснет
export function clickMark(scene, x, z) { const y = groundY(x, z) + .09; ring(scene, ringG, x, y, z, '#fff6c8', .62, .2, .55, .95); ring(scene, dotG, x, y, z, '#ffe27a', .5, .12, .55, .6); }
export const ripple = (scene, x, z, to = .9) => ring(scene, ringG, x, .075, z, '#eafcff', .1, to, 1.1, .75);
export function tickRings(dt) {
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i]; r.t += dt / r.life; if (r.t >= 1) { r.m.removeFromParent(); r.m.material.dispose(); rings.splice(i, 1); continue; }
    r.m.scale.setScalar(r.from + (r.to - r.from) * (1 - (1 - r.t) ** 2)); r.m.material.opacity = r.alpha * (1 - r.t * r.t);
  }
}

// ---------- снасть ----------
export const ROD = 2.5;
export const rod = (() => {
  const k = new Kit(.02);
  k.cyl(.035, .03, .5, '#6b4327', 0, .12, 0, 0, 0, 0, 7); k.cyl(.022, .008, ROD, '#c08a4a', 0, -ROD / 2, 0, Math.PI, 0, 0, 7); k.cyl(.06, .06, .05, '#59616a', 0, 0, .06, 0, 0, Math.PI / 2, 10);
  const m = k.mesh(); m.visible = false; return m;
})();
export const bobber = (() => { const k = new Kit(.02); k.ball(.1, '#e8402c', 0, .05, 0, 1, 1, 1, 10); k.ball(.098, '#ffffff', 0, .0, 0, 1, .85, 1, 10); k.cyl(.012, .012, .2, '#2b2b2b', 0, .2, 0, 0, 0, 0, 5); const m = k.mesh(); m.visible = false; return m; })();
const N = 12, lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
export const line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: '#f4f4ee', transparent: true, opacity: .8 })); line.frustumCulled = false; line.visible = false;
// леска от кончика удилища a до точки b, sag — провис
export function setLine(a, b, sag, l = line) { const p = l.geometry.attributes.position; for (let i = 0; i < N; i++) { const t = i / (N - 1); p.setXYZ(i, a.x + (b.x - a.x) * t, Math.max(.06, a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * sag), a.z + (b.z - a.z) * t); } p.needsUpdate = true; }
// снасть другого игрока
export function gear() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const l = new THREE.Line(g, line.material), r = rod.clone(false), b = bobber.clone(); l.frustumCulled = false; r.visible = b.visible = true; r.position.set(0, -.45, 0); r.rotation.set(-1.05, 0, 0); return { rod: r, bob: b, line: l, fish: null };
}
// рыбка носом вверх (висит на леске)
export const fishes = (() => {
  const mk = (len, w, body, back, belly, fin, bars) => { // len — длина, w — высота тела; x — к спине
    const k = new Kit(.02), cone = (r, h, c, x, y, rz, sz) => k.put(new THREE.ConeGeometry(r, h, 5), c, x, y, 0, 0, 0, rz, 1, 1, sz);
    k.ball(.2, body, 0, -len / 2, 0, w, len / .4, .42, 14); k.ball(.18, back, w * .035, -len * .5, 0, w * .95, len / .42, .36, 12); k.ball(.18, belly, -w * .04, -len * .5, 0, w * .9, len / .44, .36, 12);
    cone(.13, .26, fin, 0, -len - .06, 0, .22); cone(.09, .22, fin, w * .2, -len * (len > .9 ? .72 : .48), -.9, .2); cone(.06, .14, fin, -w * .19, -len * .62, 2.2, .25);
    for (const z of [-1, 1]) { k.ball(.034, '#ffffff', w * .05, -len * .17, z * .06, 1, 1, .7, 8); k.ball(.019, '#161616', w * .05, -len * .165, z * .08, 1, 1, .7, 6); }
    for (let i = 0; i < bars; i++) k.box(w * .24, .035, .172 - i * .012, '#3c4d22', w * .06, -len * (.36 + i * .15), 0, 0, 0, 0, .01);
    const m = k.mesh(); m.visible = false; return m;
  };
  return { crucian: mk(.55, 1.05, '#e0a63c', '#b57a22', '#f7dc93', '#d9772e', 0), perch: mk(.68, .9, '#8fa53f', '#566f2a', '#eef0c0', '#e0452f', 3), pike: mk(1.15, .72, '#7c9a5a', '#4b6b3c', '#e6ecc8', '#b5703a', 0), catfish: mk(1.3, .95, '#6f6a78', '#46424f', '#d9d2cf', '#57525f', 0), goldfish: mk(.6, 1.1, '#ffb41f', '#f08a12', '#fff0a8', '#ff6a2a', 0) };
})();
