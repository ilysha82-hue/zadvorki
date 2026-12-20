// Зима: снегопад, сумеречный свет, городская ёлка и хлопушка. Включается на новогодние праздники.
import * as THREE from 'three';
import { uTime, uSnow } from './kit.js';
import { holiday } from './data.js';
import { ROADS } from './layout.js';
import { matWin, matLamp } from './models.js';
import { matLA, matLB, xtree } from './newyear.js';

export const WINTER = holiday();
export const XT = { x: 0, z: ROADS[ROADS.length - 1] + 6.2 }; // городская ёлка: просвет между участками у южной улицы
uSnow.value = WINTER ? 1 : 0;
const W = 64, H = 30;
let flakes = null, dusk = null, L = null;
export let townTree = null;

// light: { scene, sun, hemi }
export function initWinter(light) {
  L = light; if (!WINTER) return;
  const n = 1500, p = new Float32Array(n * 3), r = new Float32Array(n);
  for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * W; p[i * 3 + 1] = Math.random() * H; p[i * 3 + 2] = Math.random() * W; r[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('rnd', new THREE.BufferAttribute(r, 1));
  flakes = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime, uC: { value: new THREE.Vector3() }, uH: { value: 900 } },
    vertexShader: `uniform float uTime, uH; uniform vec3 uC; attribute float rnd; varying float vA;
      void main() {
        vec3 p = position; p.y -= uTime * (1.1 + rnd * 1.1); p.x += uTime * .45 + sin(uTime * .9 + rnd * 40.) * .7; p.z += cos(uTime * .7 + rnd * 60.) * .6;
        p.xz = mod(p.xz - uC.xz, ${W}.) - ${W / 2}. + uC.xz; p.y = mod(p.y, ${H}.);
        vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m;
        gl_PointSize = clamp((.07 + rnd * .08) * uH * 1.8 / -m.z, 1.5, 14.); vA = .5 + rnd * .4; }`,
    fragmentShader: 'varying float vA; void main() { float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(1., 1., 1., vA * smoothstep(.5, .15, d)); }',
  }));
  flakes.frustumCulled = false; flakes.renderOrder = 4; L.scene.add(flakes);
  townTree = xtree(true); townTree.position.set(XT.x, 0, XT.z);
  townTree.traverse(o => { if (o.isMesh) o.userData.pick = { xt: 1 }; }); L.scene.add(townTree);
}
// outdoors — герой на улице: дома и в шахте свет обычный и снег не идёт
export function winterTick(t, dt, cur, outdoors, height) {
  const s = Math.sin(t * 1.6); matLA.color.setScalar(.75 + Math.max(0, s) * 1.5); matLB.color.setScalar(.75 + Math.max(0, -s) * 1.5);
  popTick(dt);
  if (!WINTER) return;
  flakes.visible = outdoors; flakes.material.uniforms.uC.value.set(cur.tx, 0, cur.tz); flakes.material.uniforms.uH.value = height / 2;
  if (dusk === outdoors) return; dusk = outdoors; const o = outdoors, { sun, hemi, scene } = L;
  sun.color.set(o ? '#ffdcba' : '#ffe9c6'); sun.intensity = o ? 1.95 : 3;
  hemi.color.set(o ? '#a9c0ee' : '#dcefff'); hemi.groundColor.set(o ? '#8c9ac0' : '#a8b07a'); hemi.intensity = o ? 1.3 : 1.25;
  scene.fog.color.set(o ? '#aebbd8' : '#dde9d6'); matWin.emissiveIntensity = o ? 1.5 : .7; matLamp.emissiveIntensity = o ? 2.6 : 1.8;
}
// хлопушка: горсть конфетти
const pops = [], SP = ['#fff0a0', '#ffc93a', '#ff8a2a'], CC = ['#ff4a3d', '#ffc93a', '#3fd06a', '#4aa8ff', '#ff7ad0', '#ffffff'];
export function pop(x, y, z, spark = false) { // spark — искры из-под молота
  const C = spark ? SP : CC, n = spark ? 16 : 70, p = new Float32Array(n * 3), c = new Float32Array(n * 3), v = [], q = new THREE.Color();
  for (let i = 0; i < n; i++) { p.set([x, y, z], i * 3); q.set(C[i % C.length]).toArray(c, i * 3); const a = Math.random() * 6.28, s = 1 + Math.random() * 2.6; v.push([Math.cos(a) * s, (spark ? 1 : 3.5) + Math.random() * 3, Math.sin(a) * s]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const o = new THREE.Points(g, new THREE.PointsMaterial({ size: spark ? .07 : .16, vertexColors: true, transparent: true, depthWrite: false })); o.frustumCulled = false; L.scene.add(o); pops.push({ o, v, t: spark ? 1.5 : 0 });
}
function popTick(dt) {
  for (let j = pops.length - 1; j >= 0; j--) {
    const b = pops[j], P = b.o.geometry.attributes.position; b.t += dt;
    b.v.forEach((v, i) => { v[1] -= dt * 7; P.setXYZ(i, P.getX(i) + v[0] * dt, Math.max(.05, P.getY(i) + v[1] * dt), P.getZ(i) + v[2] * dt); });
    P.needsUpdate = true; b.o.material.opacity = Math.min(1, (2.2 - b.t) * 1.5);
    if (b.t > 2.2) { L.scene.remove(b.o); b.o.geometry.dispose(); b.o.material.dispose(); pops.splice(j, 1); }
  }
}
