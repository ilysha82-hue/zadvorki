// Неподвижный мир: земля, улицы, тротуары, дальние кварталы, деревья вдоль дорог.
import * as THREE from 'three';
import { Kit, matSolid, matWind, srand, rnd } from './kit.js';
import * as M from './models.js';
import { ROOF_COLORS, WALL_COLORS, DOOR_COLORS, SHUTTER_COLORS } from './data.js';

function tex(draw, rep, size = 256) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; draw(cv.getContext('2d'), size);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const noise = (spread, dots) => (c, n) => {
  c.fillStyle = '#fff'; c.fillRect(0, 0, n, n);
  for (let i = 0; i < dots; i++) { const v = 255 - Math.random() * spread; c.fillStyle = `rgb(${v},${v},${v})`; const r = Math.random() * 2 + .5; c.fillRect(Math.random() * n, Math.random() * n, r, r); }
  for (let i = 0; i < 24; i++) { const v = 255 - Math.random() * spread * .5; c.fillStyle = `rgba(${v},${v},${v},.3)`; c.beginPath(); c.arc(Math.random() * n, Math.random() * n, 8 + Math.random() * 30, 0, 7); c.fill(); }
};
export const lawnTex = tex((c, n) => { // газон с полосами покоса
  noise(38, 2600)(c, n);
  for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.0)' : 'rgba(0,40,0,.06)'; c.fillRect(i * n / 4, 0, n / 4, n); }
}, [1, 1]);
lawnTex.repeat.set(3, 2);

export function buildWorld(scene) {
  const flat = (w, d, color, x, z, y, map) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color, roughness: .95, map: map || null }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m;
  };
  const grass = tex(noise(55, 5000), [70, 70]);
  flat(400, 400, '#86b850', 0, 0, 0, grass);
  const asph = tex(noise(70, 9000), [60, 1.5]);
  const walk = tex((c, n) => { c.fillStyle = '#fff'; c.fillRect(0, 0, n, n); noise(30, 1500)(c, n); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * n / 4, 0); c.lineTo(i * n / 4, n); c.stroke(); } c.beginPath(); c.moveTo(0, n / 2); c.lineTo(n, n / 2); c.stroke(); }, [120, 1]);
  const k = new Kit(.03);
  // улицы: [центр z, ширина проезжей части]
  const ROADS = [[-19, 3.2], [3, 3.2], [25, 3.2]];
  for (const [z, w] of ROADS) {
    flat(400, w, '#6a6d72', 0, z, .02, asph);
    for (const s of [-1, 1]) {
      flat(400, 1.4, '#d9d3c6', 0, z + s * (w / 2 + .7), .05, walk);
      k.box(400, .12, .14, '#e8e4da', 0, .06, z + s * (w / 2 + .02), 0, 0, 0, .02); // бордюр
    }
    for (let x = -150; x < 150; x += 3.2) k.box(1.5, .012, .1, '#f2efe4', x, .03, z, 0, 0, 0, 0);
  }
  // проход между участками и поперечные улицы
  const alley = tex(noise(30, 1500), [1, 6]);
  flat(2.6, 16, '#d9d3c6', 0, -8, .04, alley); flat(2.6, 16, '#d9d3c6', 0, 14, .04, alley);
  for (const [z] of ROADS) for (let dz = -1.3; dz <= 1.31; dz += .65) k.box(2.4, .012, .34, '#f2efe4', 0, .03, z + dz, 0, 0, 0, 0); // зебра
  for (const x of [-41, 41]) { flat(4, 44, '#6a6d72', x, 3, .021, tex(noise(70, 9000), [1, 11])); for (const s of [-1, 1]) for (const [z0, z1] of [[-16.7, .7], [5.3, 22.7]]) flat(1.2, z1 - z0, '#d9d3c6', x + s * 2.6, (z0 + z1) / 2, .045); } // тротуары не заходят на проезжую часть
  // фонари вдоль улиц
  for (const [z] of ROADS) for (const x of [-39.4, -26.6, -13.8, 13.8, 26.6, 39.4]) { const lz = z + (z === 3 ? -2.6 : 2.6); k.cyl(.05, .07, 2.4, '#3a3d40', x, 1.2, lz, 0, 0, 0, 7); k.box(.5, .06, .1, '#3a3d40', x + .2, 2.38, lz, 0, 0, 0, .01); k.box(.26, .08, .16, '#fff1c4', x + .4, 2.32, lz, 0, 0, 0, .02); }
  const st = k.mesh(); st.castShadow = false; scene.add(st);

  // дальние кварталы: дома лицом к своей улице
  srand(42);
  const block = new THREE.Group(); scene.add(block);
  const far = (x, z, ry) => {
    const h = { roof: rnd() > .5 ? 'gable' : 'hip', roofColor: ROOF_COLORS[Math.floor(rnd() * ROOF_COLORS.length)], wall: WALL_COLORS[Math.floor(rnd() * WALL_COLORS.length)], door: DOOR_COLORS[Math.floor(rnd() * 6)], shutters: SHUTTER_COLORS[Math.floor(rnd() * 6)], level: rnd() > .7 ? 2 : 1 };
    const o = M.house(h); o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(1.2); block.add(o);
  };
  const yard = new Kit(.04), leaves = new Kit(.06);
  for (let x = -66; x <= 66; x += 8.4) {
    far(x, -26.5, 0); // за верхней улицей
    far(x + 4.2, 33.5, Math.PI); // за нижней улицей
    for (const [zf, s] of [[-22.1, 1], [28.1, -1]]) {
      // палисадники: штакетник и живая изгородь
      yard.box(7.6, .5, .32, '#9fc84a', x + (s > 0 ? 0 : 4.2), .25, zf - s * .5, 0, 0, 0, .12);
      for (let i = -3.6; i <= 3.6; i += .4) yard.box(.08, .6, .03, '#e2b47c', x + (s > 0 ? 0 : 4.2) + i, .3, zf, 0, 0, 0, 0);
      yard.box(7.6, .06, .04, '#c48b55', x + (s > 0 ? 0 : 4.2), .45, zf, 0, 0, 0, 0);
      if (rnd() > .4) { const tx = x + (s > 0 ? 0 : 4.2) + (rnd() > .5 ? 2.8 : -2.8), tz = zf - s * 3.2; yard.cyl(.12, .16, 1.2, '#8a5f3a', tx, .6, tz, 0, 0, 0, 7); leaves.blob(.95, rnd() > .5 ? '#6fae35' : '#82b83f', tx, 1.9, tz); }
      for (let i = 0; i < 3; i++) leaves.blob(.3, '#4f8f37', x + (s > 0 ? 0 : 4.2) - 1.4 + i * 1.4 + rnd() * .2, .3, zf - s * 1.1);
    }
  }
  // не на асфальте и тротуарах: r — запас на крону
  const offRoad = (x, z, r = 0) => ROADS.every(([rz, w]) => Math.abs(z - rz) > w / 2 + 1.4 + r) && !(Math.abs(Math.abs(x) - 41) < 3.2 + r && z > -19 - r && z < 25 + r);
  // деревья вдоль поперечных улиц и в конце
  for (const x of [-45, 45]) for (let z = -16; z <= 22; z += 4.5) { const tx = x + (x > 0 ? 1 : -1) * (.8 + rnd() * 2); if (!offRoad(tx, z, 1.6)) continue; yard.cyl(.13, .18, 1.3, '#8a5f3a', tx, .65, z, 0, 0, 0, 7); leaves.blob(1.05, rnd() > .5 ? '#5f9e33' : '#78b03c', tx, 2.0, z); leaves.blob(.7, '#86bf4a', tx + .5, 2.4, z + .2); }
  for (const x of [-38.5, 38.5]) for (let z = -14; z <= 21; z += 3.5) if (offRoad(x, z, .7)) leaves.blob(.45 + rnd() * .2, '#4f8f37', x + (x > 0 ? .3 : -.3), .4, z);
  scene.add(yard.mesh(), leaves.mesh(matWind));

  // кочки травы
  const tuft = new THREE.ConeGeometry(.06, .26, 4); tuft.translate(0, .13, 0);
  const im = new THREE.InstancedMesh(tuft, new THREE.MeshStandardMaterial({ color: '#79ad4a', roughness: .9 }), 2500);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let n = 0;
  const free = (x, z) => !(z > -21 && z < 28 && Math.abs(x) < 43) && offRoad(x, z, .3);
  while (n < 2500) {
    const x = (Math.random() - .5) * 180, z = -60 + Math.random() * 120;
    if (!free(x, z)) continue;
    const s = .6 + Math.random();
    m4.compose(v.set(x, 0, z), q.setFromEuler(e.set((Math.random() - .5) * .4, Math.random() * 3, (Math.random() - .5) * .4)), sc.set(s, s, s));
    im.setMatrixAt(n, m4); im.setColorAt(n++, c.set('#79ad4a').offsetHSL((Math.random() - .5) * .04, 0, (Math.random() - .5) * .1));
  }
  im.receiveShadow = true; scene.add(im);
}
