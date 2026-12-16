// Неподвижный мир: земля, улицы, тротуары, дальние кварталы, деревья вдоль дорог.
import * as THREE from 'three';
import { Kit, matSolid, matWind, srand, rnd } from './kit.js';
import * as M from './models.js';
import { treeKit } from './models.js';
import { ROOF_COLORS, WALL_COLORS, DOOR_COLORS, SHUTTER_COLORS } from './data.js';
import { ROADS, CROSS, FOOTPATHS, ZEBRAS, PLOTS, PW, PD, SIDE, gateOut } from './layout.js';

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
  // улицы с востока на запад: оси в ROADS (layout.js)
  const RW = 3.2, Z0 = ROADS[0], Z1 = ROADS[ROADS.length - 1];
  for (const z of ROADS) {
    flat(400, RW, '#6a6d72', 0, z, .02, asph);
    for (const s of [-1, 1]) {
      flat(400, 1.4, '#d9d3c6', 0, z + s * (RW / 2 + .7), .05, walk);
      k.box(400, .12, .14, '#e8e4da', 0, .06, z + s * (RW / 2 + .02), 0, 0, 0, .02); // бордюр
    }
    for (let x = -150; x < 150; x += 3.2) k.box(1.5, .012, .1, '#f2efe4', x, .03, z, 0, 0, 0, 0);
  }
  // пешеходные дорожки внутри полос и зебры на переходах
  const alley = tex(noise(30, 1500), [1, 6]);
  for (const f of FOOTPATHS) { const L = f.z1 - f.z0 - 1.4; flat(2.4, L, '#d9d3c6', f.x, (f.z0 + f.z1) / 2, .04, alley); }
  const zseen = new Set();
  for (const zb of ZEBRAS) { const key = zb.x + ':' + zb.z; if (zseen.has(key)) continue; zseen.add(key); for (let dz = -1.3; dz <= 1.31; dz += .65) k.box(2.4, .012, .34, '#f2efe4', zb.x, .03, zb.z + dz, 0, 0, 0, 0); }
  // поперечные улицы: между крайними улицами, тротуары не заходят на проезжую часть
  for (const x of [-CROSS, CROSS]) {
    flat(4, Z1 - Z0, '#6a6d72', x, (Z0 + Z1) / 2, .021, tex(noise(70, 9000), [1, (Z1 - Z0) / 4]));
    for (let i = 0; i + 1 < ROADS.length; i++) { const z0 = ROADS[i] + SIDE + .7, z1 = ROADS[i + 1] - SIDE - .7; for (const s of [-1, 1]) flat(1.2, z1 - z0, '#d9d3c6', x + s * 2.6, (z0 + z1) / 2, .045); }
  }
  // фонари у бордюра, не напротив калиток и дорожек
  const gates = PLOTS.map((_, i) => gateOut(i));
  for (const z of ROADS) for (const s of [-1, 1]) for (let n = 0, x = -44; x <= 44; x += 8.8, n++) {
    const lz = z + s * (RW / 2 + .35), lineZ = z + s * SIDE;
    if (gates.some(g => Math.abs(g.z - lineZ) < .5 && Math.abs(g.x - x) < 2.2) || FOOTPATHS.some(f => Math.abs(f.x - x) < 2)) continue;
    if ((n + (s > 0 ? 1 : 0)) % 2) continue; // через один, вразбежку по сторонам
    k.cyl(.05, .07, 2.4, '#3a3d40', x, 1.2, lz, 0, 0, 0, 7); k.box(.1, .06, .5, '#3a3d40', x, 2.38, lz - s * .2, 0, 0, 0, .01); k.box(.16, .08, .26, '#fff1c4', x, 2.32, lz - s * .4, 0, 0, 0, .02);
  }
  const st = k.mesh(); st.castShadow = false; scene.add(st);

  // дальние кварталы за крайними улицами: дома лицом к своей улице
  srand(42);
  const block = new THREE.Group(); scene.add(block);
  const far = (x, z, ry) => {
    const h = { roof: rnd() > .5 ? 'gable' : 'hip', roofColor: ROOF_COLORS[Math.floor(rnd() * ROOF_COLORS.length)], wall: WALL_COLORS[Math.floor(rnd() * WALL_COLORS.length)], door: DOOR_COLORS[Math.floor(rnd() * 6)], shutters: SHUTTER_COLORS[Math.floor(rnd() * 6)], level: rnd() > .7 ? 2 : 1 };
    const o = M.house(h); o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(1.2); block.add(o);
  };
  const yard = new Kit(.04), leaves = new Kit(.06);
  for (let x = -66; x <= 66; x += 8.4) {
    far(x, Z0 - 7.5, 0); far(x + 4.2, Z1 + 8.5, Math.PI);
    for (const [zf, s] of [[Z0 - 3.1, 1], [Z1 + 3.1, -1]]) {
      const cx = x + (s > 0 ? 0 : 4.2);
      yard.box(7.6, .5, .32, '#9fc84a', cx, .25, zf - s * .5, 0, 0, 0, .12);
      for (let i = -3.6; i <= 3.6; i += .4) yard.box(.08, .6, .03, '#e2b47c', cx + i, .3, zf, 0, 0, 0, 0);
      yard.box(7.6, .06, .04, '#c48b55', cx, .45, zf, 0, 0, 0, 0);
      if (rnd() > .4) { const tx = cx + (rnd() > .5 ? 2.8 : -2.8), tz = zf - s * 3.2; yard.cyl(.12, .16, 1.2, '#8a5f3a', tx, .6, tz, 0, 0, 0, 7); leaves.blob(.95, rnd() > .5 ? '#6fae35' : '#82b83f', tx, 1.9, tz); }
      for (let i = 0; i < 3; i++) leaves.blob(.3, '#4f8f37', cx - 1.4 + i * 1.4 + rnd() * .2, .3, zf - s * 1.1);
    }
  }
  // не на асфальте, тротуарах, дорожках и участках: r — запас на крону
  const offRoad = (x, z, r = 0) => ROADS.every(rz => Math.abs(z - rz) > RW / 2 + 1.4 + r)
    && !(Math.abs(Math.abs(x) - CROSS) < 3.2 + r && z > Z0 - r && z < Z1 + r)
    && !FOOTPATHS.some(f => Math.abs(x - f.x) < 1.3 + r && z > f.z0 - r && z < f.z1 + r)
    && !PLOTS.some(p => Math.abs(x - p.x) < PW / 2 + r && Math.abs(z - p.z) < PD / 2 + r);
  // деревья за поперечными улицами
  for (const x of [-CROSS - 4.5, CROSS + 4.5]) for (let z = Z0 + 3; z <= Z1 - 3; z += 4.5) { const tx = x + (x > 0 ? 1 : -1) * rnd() * 2; if (!offRoad(tx, z, 1.6)) continue; yard.cyl(.13, .18, 1.3, '#8a5f3a', tx, .65, z, 0, 0, 0, 7); leaves.blob(1.05, rnd() > .5 ? '#5f9e33' : '#78b03c', tx, 2.0, z); leaves.blob(.7, '#86bf4a', tx + .5, 2.4, z + .2); }
  // кусты в просветах кварталов (между задними заборами и по краям дорожек)
  for (const f of FOOTPATHS) for (let z = f.z0 + 2; z < f.z1 - 2; z += 2.6) for (const s of [-1, 1]) { const bx = f.x + s * 1.9; if (offRoad(bx, z, .2)) leaves.blob(.38 + rnd() * .12, '#4f8f37', bx, .35, z); }
  scene.add(yard.mesh(), leaves.mesh(matWind));

  // лесок вокруг посёлка: ели, берёзы, лиственные — у каждого дерева номер, его можно срубить
  const forest = { trees: [], meshes: [] };
  {
    srand(777);
    const XI = 74, ZI0 = Z0 - 17, ZI1 = Z1 + 18; // внутри — посёлок и дальние дома
    const inner = (x, z) => Math.abs(x) < XI && z > ZI0 && z < ZI1;
    const T = forest.trees;
    for (let tries = 0; T.length < 520 && tries < 9000; tries++) {
      const x = (rnd() - .5) * 240, z = ZI0 - 45 + rnd() * (ZI1 - ZI0 + 90);
      if (inner(x, z) || !offRoad(x, z, 1.4)) continue;
      const dx = Math.max(0, Math.abs(x) - XI), dz = Math.max(0, ZI0 - z, z - ZI1), edge = Math.hypot(dx, dz);
      if (edge < 12 && rnd() > edge / 12 + .15) continue; // у опушки реже
      if (T.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 6.5)) continue;
      const r = rnd(), kind = r < .45 ? 'fir' : r < .72 ? 'birch' : 'oak';
      T.push({ i: T.length, x, z, kind, v: Math.floor(rnd() * 3), s: (kind === 'fir' ? 2.2 : 2) * (.8 + rnd() * .5), ry: rnd() * 6.28 });
    }
    // по три варианта каждой породы; деревья — экземпляры (InstancedMesh), чтобы их можно было рубить по одному
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3(), sv = new THREE.Vector3();
    for (const kind of ['fir', 'birch', 'oak']) for (let v = 0; v < 3; v++) {
      const list = T.filter(t => t.kind === kind && t.v === v); if (!list.length) continue;
      srand(900 + v * 7 + kind.length); const k = new Kit(.05); treeKit(k, 0, 0, kind, 1);
      const im = new THREE.InstancedMesh(k.geo(), matSolid, list.length); im.castShadow = im.receiveShadow = true;
      list.forEach((t, n) => { im.setMatrixAt(n, m4.compose(pv.set(t.x, 0, t.z), q.setFromAxisAngle(up, t.ry), sv.setScalar(t.s))); t.mesh = im; t.n = n; });
      im.userData.trees = list; im.computeBoundingSphere(); scene.add(im); forest.meshes.push(im);
    }
    // пни: видны только у срубленных
    const sk = new Kit(.03); sk.cyl(.16, .2, .22, '#7a5232', 0, .11, 0, 0, 0, 0, 9); sk.cyl(.15, .15, .02, '#e2c49a', 0, .225, 0, 0, 0, 0, 9);
    const stumps = new THREE.InstancedMesh(sk.geo(), matSolid, T.length); stumps.castShadow = true; scene.add(stumps);
    const hide = new THREE.Matrix4().makeScale(0, 0, 0);
    T.forEach(t => stumps.setMatrixAt(t.i, hide));
    // срубить (on) или вырастить заново
    forest.setChopped = (i, on) => {
      const t = T[i]; if (!t) return;
      t.mesh.setMatrixAt(t.n, on ? hide : m4.compose(pv.set(t.x, 0, t.z), q.setFromAxisAngle(up, t.ry), sv.setScalar(t.s)));
      stumps.setMatrixAt(i, on ? m4.compose(pv.set(t.x, 0, t.z), q.setFromAxisAngle(up, t.ry), sv.setScalar(t.s * .9)) : hide);
      t.mesh.instanceMatrix.needsUpdate = stumps.instanceMatrix.needsUpdate = true; t.chopped = on;
    };
    // у опушки — кусты
    const fk = new Kit(.05);
    for (let i = 0; i < 140; i++) {
      const x = (rnd() - .5) * 240, z = ZI0 - 45 + rnd() * (ZI1 - ZI0 + 90);
      if (inner(x, z) || !offRoad(x, z, .8) || T.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 2)) continue;
      fk.blob(.45 + rnd() * .3, ['#4f8f37', '#5d9d47', '#3f7f33'][i % 3], x, .35, z, 1.3, .8, 1.2);
    }
    scene.add(fk.mesh(matWind));
  }

  // кочки травы
  const tuft = new THREE.ConeGeometry(.06, .26, 4); tuft.translate(0, .13, 0);
  const im = new THREE.InstancedMesh(tuft, new THREE.MeshStandardMaterial({ color: '#79ad4a', roughness: .9 }), 2500);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let n = 0;
  const free = (x, z) => offRoad(x, z, .3);
  while (n < 2500) {
    const x = (Math.random() - .5) * 180, z = ROADS[0] - 40 + Math.random() * (ROADS[ROADS.length - 1] - ROADS[0] + 80);
    if (!free(x, z)) continue;
    const s = .6 + Math.random();
    m4.compose(v.set(x, 0, z), q.setFromEuler(e.set((Math.random() - .5) * .4, Math.random() * 3, (Math.random() - .5) * .4)), sc.set(s, s, s));
    im.setMatrixAt(n, m4); im.setColorAt(n++, c.set('#79ad4a').offsetHSL((Math.random() - .5) * .04, 0, (Math.random() - .5) * .1));
  }
  im.receiveShadow = true; scene.add(im);
  return { forest };
}
