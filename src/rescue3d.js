// Пожар на крыше, струя воды и пожарная машина.
import * as THREE from 'three';
import { Kit, matSolid } from './kit.js';
import { kits, matLamp } from './models.js';

export function fireModel() { // языки пламени, искры и дым; tick(t, сила 0…1)
  const g = new THREE.Group(), F = [], S = [], fg = new THREE.ConeGeometry(.34, 1.1, 7).translate(0, .5, 0), sg = new THREE.SphereGeometry(.34, 8, 6), C = ['#ff5a1f', '#ff8a24', '#ffc23a'];
  for (let i = 0; i < 15; i++) { const m = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: C[i % 3], transparent: true, opacity: .92, toneMapped: false })), a = i * 2.4, r = .25 + (i % 5) * .22; m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * .75); F.push(m); g.add(m); }
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: '#5a5553', transparent: true, opacity: 0, depthWrite: false, roughness: 1 })); S.push(m); g.add(m); }
  g.userData.tick = (t, k) => {
    F.forEach((m, i) => { const w = .65 + Math.sin(t * 9 + i * 1.7) * .22 + Math.sin(t * 14 + i) * .12, q = Math.max(0, Math.min(1, k * F.length - i)); m.visible = q > 0; m.scale.set(.9 * q + .1, w * (1.5 - (i % 5) * .16) * q + .01, .9 * q + .1); m.rotation.z = Math.sin(t * 6 + i) * .12; });
    S.forEach((m, i) => { const u = (t * .32 + i / S.length) % 1; m.position.set(Math.sin(u * 4 + i) * .4 + u * .9, .8 + u * 3.6, Math.cos(i * 3) * .3); m.scale.setScalar(.6 + u * 1.9); m.material.opacity = Math.sin(u * Math.PI) * (.25 + k * .4); });
  };
  return g;
}
const N = 26, jg = new THREE.SphereGeometry(.085, 7, 6), jm = new THREE.MeshStandardMaterial({ color: '#9fdcff', transparent: true, opacity: .85, roughness: .15, emissive: '#3a86b8', emissiveIntensity: .35 });
export const jet = new THREE.InstancedMesh(jg, jm, N); jet.visible = false; jet.frustumCulled = false;
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), E = new THREE.Vector3();
export function jetTick(t, a, b) { // струя дугой из a в b
  const h = 1 + a.distanceTo(b) * .16; for (let i = 0; i < N; i++) { const u = (i / N + t * 1.6) % 1; V.lerpVectors(a, b, u); V.y += Math.sin(u * Math.PI) * h; V.x += Math.sin(i * 9) * u * .2; V.z += Math.cos(i * 7) * u * .2; M.compose(V, Q, E.setScalar(.7 + u * 1.1)); jet.setMatrixAt(i, M); } jet.instanceMatrix.needsUpdate = true;
}
export const nozzle = (() => { const k = new Kit(.01); k.cyl(.06, .035, .5, '#d8b25a', 0, -.52, .16, 1.35, 0, 0, 10); k.cyl(.07, .07, .16, '#a8332b', 0, -.52, -.06, 1.35, 0, 0, 10); const m = k.mesh(); m.visible = false; return m; })();
export function truckModel() { // кабиной к +x
  const g = new THREE.Group(), [k, , gl] = kits(), R = '#d43a2c', W = '#fbf7ee', D = '#2c2f36';
  k.box(4.1, .25, 1.5, D, 0, .5, 0, 0, 0, 0, .03); k.box(1.2, 1.35, 1.6, R, 1.4, 1.2, 0, 0, 0, 0, .12); k.box(2.7, 1.1, 1.6, R, -.65, 1.12, 0, 0, 0, 0, .06); k.box(4.12, .16, 1.64, W, 0, .88, 0, 0, 0, 0, .02);
  gl.box(.05, .5, 1.3, '#bfe4f2', 2.01, 1.5, 0, 0, 0, 0, 0); for (const s of [-1, 1]) { gl.box(.7, .46, .04, '#bfe4f2', 1.45, 1.5, s * .805, 0, 0, 0, 0); for (let i = 0; i < 3; i++) k.box(.72, .6, .04, '#c4ccd2', -1.5 + i * .84, 1.24, s * .81, 0, 0, 0, .02); for (const x of [-1.25, 1.25]) { k.cyl(.42, .42, .3, '#24262b', x, .42, s * .72, Math.PI / 2, 0, 0, 18); k.cyl(.2, .2, .32, '#cdd4d8', x, .42, s * .73, Math.PI / 2, 0, 0, 12); } k.ball(.11, '#fff1c4', 2.02, .82, s * .55, .5, 1, 1, 8); }
  for (const s of [-.28, .28]) k.box(3.3, .08, .08, '#d8dde0', -.55, 1.86, s, 0, 0, 0, .01); for (let i = 0; i < 9; i++) k.box(.06, .06, .56, '#d8dde0', -2 + i * .38, 1.86, 0, 0, 0, 0, .01); k.cyl(.3, .3, .3, '#8a3a2c', -2.12, 1.1, 0, 0, 0, Math.PI / 2, 14); k.box(.12, .2, 1.4, W, 2.04, .52, 0, 0, 0, 0, .02);
  for (const [q, m] of [[k, matSolid], [gl, matLamp]]) { const o = new THREE.Mesh(q.geo(), m); o.castShadow = o.receiveShadow = true; g.add(o); }
  const L = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.BoxGeometry(.3, .16, .3), new THREE.MeshBasicMaterial({ color: '#2f6fe0', toneMapped: false })); m.position.set(1.4, 1.96, s * .4); g.add(m); return m; });
  g.userData.tick = (t, on) => L.forEach((m, i) => m.material.color.set(on && Math.floor(t * 5) % 2 === i ? '#8fc0ff' : '#2a4f9a')); return g;
}
