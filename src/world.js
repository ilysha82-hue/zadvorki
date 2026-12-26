// Неподвижный мир: земля, улицы, тротуары, дальние кварталы, деревья вдоль дорог.
import * as THREE from 'three';
import { Kit, matSolid, matWind, srand, rnd, waterize, snowy } from './kit.js';
import * as M from './models.js';
import { treeKit } from './models.js';
import { ROOF_COLORS, WALL_COLORS, DOOR_COLORS, SHUTTER_COLORS, holiday } from './data.js';
import { choppable, TREES, SIDE_TREES } from './state.js';
import { festAt } from './fest.js';
import { ROADS, CROSS, CROSSES, CROSS2, FOOTPATHS, SIDE_PATHS, ALL_PATHS, ZEBRAS, PLOTS, BASE_PLOTS, PW, PD, SIDE, gateOut, RIVER, QUAY, QUAY_X, BRIDGES, CLEARING, riverHit, pitHit, siteHit, fairHit, museumHit, snowHit, festHit, shipHit, cafeHit, railHit, RAIL, PIER, MUSEUM, PITDOOR, MARKETS } from './layout.js';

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

// Мир строится заново, когда админ добавляет или убирает участок: всё в одной группе root.
// blockers — новые участки: дальние дома, деревья, фонари и трава под ними не ставятся.
// Лес и зелень перечислены по номерам (forest.trees): номера зависят только от исходных участков.
export function buildWorld(scene0) {
  const scene = new THREE.Group(); scene0.add(scene);
  const blockers = PLOTS.filter(p => (p.extra || p.river || p.side) && !p.off);
  // занято: участки из редактора и Заречья, река с набережной, поляна за рекой
  const blocked = (x, z, r = 0) => blockers.some(p => Math.abs(x - p.x) < PW / 2 + r && Math.abs(z - p.z) < PD / 2 + r)
    || (z > ROADS[0] - r && z < ROADS[ROADS.length - 1] + r && Math.abs(Math.abs(x) - CROSS2) < 3.2 + r) // новые поперечные улицы и дорожки окраин
    || SIDE_PATHS.some(f => Math.abs(x - f.x) < 1.3 + r && z > f.z0 - r && z < f.z1 + r)
    || pitHit(x, z, r) || siteHit(x, z, r) || fairHit(x, z, r) || museumHit(x, z, r) || shipHit(x, z, r) || cafeHit(x, z, r) || railHit(x, z, r) || (holiday() && snowHit(x, z, r)) || (festAt(Date.now()) && festHit(x, z, r)) || riverHit(x, z, r, r) || (x > CLEARING.x0 - r && x < CLEARING.x1 + r && z > CLEARING.z0 - r && z < CLEARING.z1 + r);
  const flat = (w, d, color, x, z, y, map) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), snowy(new THREE.MeshStandardMaterial({ color, roughness: .95, map: map || null }), color === '#86b850' ? 1 : color === '#6a6d72' ? .2 : .55, true, 'f'));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m;
  };
  const grass = tex(noise(55, 5000), [70, 70]);
  flat(400, 400, '#86b850', 0, 0, 0, grass);
  const asph = tex(noise(70, 9000), [60, 1.5]);
  const walk = tex((c, n) => { c.fillStyle = '#fff'; c.fillRect(0, 0, n, n); noise(30, 1500)(c, n); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * n / 4, 0); c.lineTo(i * n / 4, n); c.stroke(); } c.beginPath(); c.moveTo(0, n / 2); c.lineTo(n, n / 2); c.stroke(); }, [120, 1]);
  const k = new Kit(.03), lk = new Kit(.0), lamps = []; // lk — плафоны фонарей: ночью горят
  // улицы с востока на запад: оси в ROADS (layout.js)
  const RW = 3.2, Z0 = ROADS[0], Z1 = ROADS[ROADS.length - 1];
  for (const z of ROADS) {
    flat(400, RW, '#6a6d72', 0, z, .02, asph);
    for (const s of [-1, 1]) {
      flat(400, 1.4, '#d9d3c6', 0, z + s * (RW / 2 + .7), .05, walk);
      k.box(400, .12, .14, '#e8e4da', 0, .06, z + s * (RW / 2 + .02), 0, 0, 0, .02); // бордюр
    }
    for (let x = -182.4; x < 182; x += 3.2) k.box(1.5, .012, .1, '#f2efe4', x, .03, z, 0, 0, 0, 0);
  }
  // пешеходные дорожки внутри полос и зебры на переходах
  const alley = tex(noise(30, 1500), [1, 6]);
  for (const f of ALL_PATHS) { const L = f.z1 - f.z0 - 1.4; flat(2.4, L, '#d9d3c6', f.x, (f.z0 + f.z1) / 2, .04, alley); }
  const zseen = new Set();
  for (const zb of ZEBRAS) { const key = zb.x + ':' + zb.z; if (zseen.has(key)) continue; zseen.add(key); for (let dz = -1.3; dz <= 1.31; dz += .65) k.box(2.4, .012, .34, '#f2efe4', zb.x, .03, zb.z + dz, 0, 0, 0, 0); }
  // поперечные улицы: между крайними улицами, тротуары не заходят на проезжую часть
  for (const x of CROSSES) {
    flat(4, Z1 - Z0, '#6a6d72', x, (Z0 + Z1) / 2, .021, tex(noise(70, 9000), [1, (Z1 - Z0) / 4]));
    for (let i = 0; i + 1 < ROADS.length; i++) { const z0 = ROADS[i] + SIDE + .7, z1 = ROADS[i + 1] - SIDE - .7; for (const s of [-1, 1]) flat(1.2, z1 - z0, '#d9d3c6', x + s * 2.6, (z0 + z1) / 2, .045); }
  }
  // вход в шахту: тропинка от тротуара и скала с порталом
  { const a = PITDOOR.z + .8, b = Z0 - SIDE - .7; flat(2.2, b - a, '#b59468', PITDOOR.x, (a + b) / 2, .035, alley); }
  const pit = M.mineGate(); pit.position.set(PITDOOR.x, 0, PITDOOR.z); pit.traverse(o => { if (o.isMesh) o.userData.pick = { pit: 1 }; }); scene.add(pit);
  { const a = MUSEUM.z + 4.6, b = Z0 - SIDE - .7; flat(3.2, b - a, '#d9d3c6', MUSEUM.x, (a + b) / 2, .035, walk); } // дорожка к музею
  const stalls = MARKETS.map(m => { const o = M.marketStall(); o.position.set(m.x, 0, m.z); o.traverse(x => { if (x.isMesh) x.userData.pick = { market: 1 }; }); scene.add(o); return o; }); // рынок
  // фонари у бордюра, не напротив калиток и дорожек
  const gates = PLOTS.map((p, i) => p.off ? null : gateOut(i)).filter(Boolean);
  for (const z of ROADS) for (const s of [-1, 1]) for (let n = 5, x = -88; x <= 88.1; x += 8.8, n++) {
    const lz = z + s * (RW / 2 + .35), lineZ = z + s * SIDE;
    if (gates.some(g => Math.abs(g.z - lineZ) < .5 && Math.abs(g.x - x) < 2.2) || ALL_PATHS.some(f => Math.abs(f.x - x) < 2)) continue;
    if ((n + (s > 0 ? 1 : 0)) % 2 || blocked(x, lz, .5)) continue; // через один, вразбежку по сторонам
    k.cyl(.05, .07, 2.4, '#3a3d40', x, 1.2, lz, 0, 0, 0, 7); k.box(.1, .06, .5, '#3a3d40', x, 2.38, lz - s * .2, 0, 0, 0, .01); lk.box(.16, .08, .26, '#fff1c4', x, 2.32, lz - s * .4, 0, 0, 0, .02); lamps.push([x, lz - s * .4, 6.5]);
  }
  const st = k.mesh(); st.castShadow = false; scene.add(st);

  // ---------- река с мостиками, набережная Заречья ----------
  const RW2 = RIVER.z1 - RIVER.z0, RZ = (RIVER.z0 + RIVER.z1) / 2;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, RW2), waterize(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .1, metalness: .08, transparent: true, opacity: .93 }), { scale: .6, flow: .3, edge: [RIVER.z0, RIVER.z1], deep: '#1d6690', shallow: '#5fbfcc' }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, .035, RZ); water.receiveShadow = true; scene.add(water);
  const rk = new Kit(.04), reeds = new Kit(.05);
  for (const [bz, s] of [[RIVER.z0, -1], [RIVER.z1, 1]]) {
    flat(400, 1.1, '#cdb98a', 0, bz + s * .45, .03); // песчаный берег
    for (let x = -190; x < 190; x += 1.3 + Math.random() * 1.6) {
      if (BRIDGES.some(b => Math.abs(x - b) < 2)) continue;
      rk.ball(.16 + Math.random() * .14, Math.random() < .5 ? '#a9a49a' : '#8f8a80', x, .04, bz + s * (.05 + Math.random() * .3), 1.2, .55, 1, 6);
      if (Math.random() < .35) for (let j = 0; j < 4; j++) reeds.cyl(.018, .025, .5 + Math.random() * .5, j % 2 ? '#6f9a3a' : '#88b04a', x + .4 + j * .09, .3, bz - s * (.25 + Math.random() * .3), (Math.random() - .5) * .3, 0, (Math.random() - .5) * .3, 5);
    }
  }
  for (let i = 0; i < 26; i++) { const x = -90 + Math.random() * 180; if (BRIDGES.some(b => Math.abs(x - b) < 3)) continue; const z = RIVER.z0 + 1.2 + Math.random() * (RW2 - 2.4), r = .3 + Math.random() * .18; rk.put(new THREE.CylinderGeometry(r, r, .02, 14, 1, false, 0, 5.6), Math.random() < .5 ? '#5d9a3e' : '#6aa847', x, .05, z, 0, Math.random() * 6, 0); // кувшинка с вырезом
    if (Math.random() < .35) { for (let j = 0; j < 6; j++) { const a = j * 1.05; rk.cone(.07, .14, j % 2 ? '#f7d3e0' : '#f2a8c4', x + Math.cos(a) * .06, .12, z + Math.sin(a) * .06, Math.cos(a) * .5, 0, -Math.sin(a) * .5, 4); } rk.ball(.04, '#f5cd3a', x, .13, z, 1, 1, 1, 5); } }
  // дорожки к мостикам и набережная
  const alley2 = tex(noise(30, 1500), [1, 6]);
  for (const bx of BRIDGES) {
    flat(2.4, RIVER.z0 - (ROADS[ROADS.length - 1] + SIDE + .7), '#d9d3c6', bx, (RIVER.z0 + ROADS[ROADS.length - 1] + SIDE + .7) / 2, .04, alley2);
    flat(2.4, QUAY - RIVER.z1, '#d9d3c6', bx, (QUAY + RIVER.z1) / 2, .04, alley2);
    // деревянный мостик: настил горбиком, перила
    const L = RW2 + 2, N = 14;
    for (let j = 0; j <= N; j++) { const t = j / N, z = RIVER.z0 - 1 + t * L, y = .08 + Math.sin(t * Math.PI) * .55; rk.box(2.6, .09, L / N + .02, j % 2 ? '#a8763f' : '#b8854a', bx, y, z, 0, 0, 0, .01); }
    for (const sx of [-1.25, 1.25]) {
      for (let j = 0; j <= 6; j++) { const t = j / 6, z = RIVER.z0 - 1 + t * L, y = .08 + Math.sin(t * Math.PI) * .55; rk.box(.09, .7, .09, '#7a5232', bx + sx, y + .35, z, 0, 0, 0, .01); }
      for (let j = 0; j < 12; j++) { const t0 = j / 12, t1 = (j + 1) / 12, z0 = RIVER.z0 - 1 + t0 * L, z1 = RIVER.z0 - 1 + t1 * L, y0 = .78 + Math.sin(t0 * Math.PI) * .55, y1 = .78 + Math.sin(t1 * Math.PI) * .55; rk.box(.08, .07, Math.hypot(z1 - z0, y1 - y0) + .02, '#8a5d31', bx + sx, (y0 + y1) / 2, (z0 + z1) / 2, -Math.atan2(y1 - y0, z1 - z0), 0, 0, .01); }
    }
    for (const z of [RIVER.z0 + 1.5, RIVER.z1 - 1.5]) for (const sx of [-1, 1]) rk.cyl(.12, .12, 1.2, '#5a3d24', bx + sx, -.2, z, 0, 0, 0, 7); // сваи
  }
  { const a = RAIL.z + 4.4, b = ROADS[0] - SIDE - .7; flat(2.2, b - a, '#d9d3c6', RAIL.x, (a + b) / 2, .04, alley2); flat(5.4, 1.3, '#d9d3c6', RAIL.x + 3.6, RAIL.z + 9.4, .038, alley2); } // к станции
  { const a = ROADS[ROADS.length - 1] + SIDE + .7, b = RIVER.z0 - .9; flat(2.2, b - a, '#d9d3c6', PIER.x, (a + b) / 2, .04, alley2); flat(10.4, 2.6, '#d9d3c6', PIER.x, b - 1, .042, alley2); } // к причалу
  flat(QUAY_X * 2 + 2.4, 1.6, '#d9d3c6', 0, QUAY, .045, tex(noise(30, 1500), [12, 1]));
  for (let x = -QUAY_X; x <= QUAY_X; x += 9.2) if (!BRIDGES.some(b => Math.abs(x - b) < 2.5)) { // фонари и скамьи вдоль набережной
    rk.cyl(.05, .07, 2.4, '#3a3d40', x, 1.2, QUAY - 1.05, 0, 0, 0, 7); lk.box(.16, .08, .26, '#fff1c4', x, 2.32, QUAY - .9, 0, 0, 0, .02); lamps.push([x, QUAY - .9, 6.5]);
  }
  const lm = lk.mesh(M.matLamp); lm.castShadow = false; scene.add(lm);
  const rm = rk.mesh(); rm.castShadow = true; rm.receiveShadow = true; scene.add(rm); scene.add(reeds.mesh(matWind));

  // дальние кварталы за крайними улицами: дома лицом к своей улице
  srand(42);
  const block = new THREE.Group(); scene.add(block);
  const far = (x, z, ry) => {
    const h = { roof: rnd() > .5 ? 'gable' : 'hip', roofColor: ROOF_COLORS[Math.floor(rnd() * ROOF_COLORS.length)], wall: WALL_COLORS[Math.floor(rnd() * WALL_COLORS.length)], door: DOOR_COLORS[Math.floor(rnd() * 6)], shutters: SHUTTER_COLORS[Math.floor(rnd() * 6)], level: rnd() > .7 ? 2 : 1 };
    if (blocked(x, z, 4)) return;
    if (holiday() && Math.round(x) % 3) h.ext = { garland: 1 };
    lamps.push([x, z + Math.cos(ry) * 4, 7]); const o = M.house(h); o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(1.2); block.add(o);
  };
  const yard = new Kit(.04), leaves = new Kit(.06);
  for (let x = -66; x <= 66; x += 8.4) {
    far(x, Z0 - 7.5, 0); far(x + 4.2, Z1 + 8.5, Math.PI);
    for (const [zf, s] of [[Z0 - 3.1, 1], [Z1 + 3.1, -1]]) {
      const cx = x + (s > 0 ? 0 : 4.2), skip = blocked(cx, zf, 4); // случайные числа берём всегда: иначе соседние дома поменяются
      if (!skip) {
        yard.box(7.6, .5, .32, '#9fc84a', cx, .25, zf - s * .5, 0, 0, 0, .12);
        for (let i = -3.6; i <= 3.6; i += .4) yard.box(.08, .6, .03, '#e2b47c', cx + i, .3, zf, 0, 0, 0, 0);
        yard.box(7.6, .06, .04, '#c48b55', cx, .45, zf, 0, 0, 0, 0);
      }
      if (rnd() > .4) { const tx = cx + (rnd() > .5 ? 2.8 : -2.8), tz = zf - s * 3.2, c = rnd() > .5 ? '#6fae35' : '#82b83f'; if (!skip) { yard.cyl(.12, .16, 1.2, '#8a5f3a', tx, .6, tz, 0, 0, 0, 7); leaves.blob(.95, c, tx, 1.9, tz); } }
      for (let i = 0; i < 3; i++) { const bx = cx - 1.4 + i * 1.4 + rnd() * .2; if (!skip) leaves.blob(.3, '#4f8f37', bx, .3, zf - s * 1.1); }
    }
  }
  // не на асфальте, тротуарах, дорожках и участках: r — запас на крону
  const offRoad = (x, z, r = 0) => ROADS.every(rz => Math.abs(z - rz) > RW / 2 + 1.4 + r)
    && !(Math.abs(Math.abs(x) - CROSS) < 3.2 + r && z > Z0 - r && z < Z1 + r)
    && !FOOTPATHS.some(f => Math.abs(x - f.x) < 1.3 + r && z > f.z0 - r && z < f.z1 + r)
    && !BASE_PLOTS.some(p => Math.abs(x - p.x) < PW / 2 + r && Math.abs(z - p.z) < PD / 2 + r);
  // деревья за поперечными улицами и кусты в просветах кварталов — в общий список зелени (их можно убрать в редакторе)
  const town = [];
  for (const x of [-CROSS - 4.5, CROSS + 4.5]) for (let z = Z0 + 3; z <= Z1 - 3; z += 4.5) { const tx = x + (x > 0 ? 1 : -1) * rnd() * 2; if (!offRoad(tx, z, 1.6)) continue; town.push({ x: tx, z, kind: 'oak', v: rnd() > .5 ? 0 : 1, s: 1.3, ry: tx * 3.1 }); }
  for (const f of FOOTPATHS) for (let z = f.z0 + 2; z < f.z1 - 2; z += 2.6) for (const s of [-1, 1]) { const bx = f.x + s * 1.9; if (offRoad(bx, z, .2)) town.push({ x: bx, z, kind: 'bush', v: 0, s: (.38 + rnd() * .12) / .45, ry: z * 1.7, flat: 1 }); }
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
    forest.cut = T.length; // рубить можно только лес: номера 0…cut-1
    // у опушки — кусты (после деревьев: те же случайные числа, что и раньше)
    for (let i = 0; i < 140; i++) {
      const x = (rnd() - .5) * 240, z = ZI0 - 45 + rnd() * (ZI1 - ZI0 + 90);
      if (inner(x, z) || !offRoad(x, z, .8) || T.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 2)) continue;
      const r = .45 + rnd() * .3; T.push({ i: T.length, x, z, kind: 'bush', v: i % 3, s: r / .45, ry: 0, town: true });
    }
    for (const t of town) T.push({ ...t, i: T.length, town: true });
    // лес за новыми окраинами: дописан в конец списка, старые номера не меняются
    srand(4242);
    for (let tries = 0, from = T.length; T.length < from + 240 && tries < 6000; tries++) {
      const x = (rnd() > .5 ? 1 : -1) * (100 + rnd() * 62), z = Z0 - 60 + rnd() * (Z1 - Z0 + 120), r = rnd(), v = Math.floor(rnd() * 3), s = .8 + rnd() * .5, ry = rnd() * 6.28;
      if (ROADS.some(rz => Math.abs(z - rz) < RW / 2 + 2.8) || riverHit(x, z, 1.4, 1.4) || T.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 6.5)) continue;
      const kind = r < .45 ? 'fir' : r < .72 ? 'birch' : 'oak';
      T.push({ i: T.length, x, z, kind, v, s: (kind === 'fir' ? 2.2 : 2) * s, ry });
    }
    forest.can = t => choppable(t.i) && t.kind !== 'bush'; // лес и дубы за поперечными улицами
    if (T.filter(t => t.town && t.kind !== 'bush').some(t => !choppable(t.i))) console.warn('TOWN_OAKS в state.js не совпадает с world.js');
    if (T.length !== SIDE_TREES[1] || T.findIndex((t, i) => i > TREES && t.kind !== 'bush' && !t.town) !== SIDE_TREES[0]) console.warn('SIDE_TREES в state.js не совпадает с world.js', T.findIndex((t, i) => i > TREES && t.kind !== 'bush' && !t.town), T.length);
    // по три варианта каждой породы; деревья — экземпляры (InstancedMesh), чтобы их можно было рубить и убирать по одному
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3(), sv = new THREE.Vector3();
    const matOf = t => m4.compose(pv.set(t.x, 0, t.z), q.setFromAxisAngle(up, t.ry), t.kind === 'bush' && !t.flat ? sv.set(t.s, t.s, t.s) : sv.setScalar(t.s));
    for (const kind of ['fir', 'birch', 'oak', 'bush']) for (let v = 0; v < 3; v++) {
      const list = T.filter(t => t.kind === kind && t.v === v); if (!list.length) continue;
      srand(900 + v * 7 + kind.length); const k = new Kit(.05);
      if (kind === 'bush') k.blob(.45, ['#4f8f37', '#5d9d47', '#3f7f33'][v], 0, .35, 0, 1.3, .8, 1.2); else treeKit(k, 0, 0, kind, 1);
      const im = new THREE.InstancedMesh(k.geo(), matSolid, list.length); im.castShadow = im.receiveShadow = true;
      list.forEach((t, n) => { t.mesh = im; t.n = n; t.blocked = blocked(t.x, t.z, .8); im.setMatrixAt(n, t.blocked ? new THREE.Matrix4().makeScale(0, 0, 0) : matOf(t)); });
      im.userData.trees = list; im.computeBoundingSphere(); scene.add(im); forest.meshes.push(im);
    }
    // пни: видны только у срубленных
    const sk = new Kit(.03); sk.cyl(.16, .2, .22, '#7a5232', 0, .11, 0, 0, 0, 0, 9); sk.cyl(.15, .15, .02, '#e2c49a', 0, .225, 0, 0, 0, 0, 9);
    const stumps = new THREE.InstancedMesh(sk.geo(), matSolid, T.length); stumps.castShadow = true; scene.add(stumps);
    const hide = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < T.length; i++) stumps.setMatrixAt(i, hide);
    // показать дерево как есть: срублено — пень, убрано админом или под новым участком — ничего
    const show = t => {
      const off = t.gone || t.blocked;
      t.mesh.setMatrixAt(t.n, off || t.chopped ? hide : matOf(t));
      if (forest.can(t)) stumps.setMatrixAt(t.i, t.chopped && !off ? m4.compose(pv.set(t.x, 0, t.z), q.setFromAxisAngle(up, t.ry), sv.setScalar(t.s * .9)) : hide);
      t.mesh.instanceMatrix.needsUpdate = stumps.instanceMatrix.needsUpdate = true;
    };
    forest.setChopped = (i, on) => { const t = T[i]; if (!t || !forest.can(t)) return; t.chopped = on; show(t); };
    forest.setGone = (i, on) => { const t = T[i]; if (!t) return; t.gone = on; show(t); };
    forest.alive = t => t && !t.gone && !t.blocked && !t.chopped;
  }

  // кочки травы
  const tuft = new THREE.ConeGeometry(.06, .26, 4); tuft.translate(0, .13, 0);
  const im = new THREE.InstancedMesh(tuft, new THREE.MeshStandardMaterial({ color: '#79ad4a', roughness: .9 }), 3400);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let n = 0;
  const free = (x, z) => offRoad(x, z, .3) && !blocked(x, z);
  while (n < 3400) {
    const x = (Math.random() - .5) * 240, z = ROADS[0] - 40 + Math.random() * (ROADS[ROADS.length - 1] - ROADS[0] + 80);
    if (!free(x, z)) continue;
    const s = .6 + Math.random();
    m4.compose(v.set(x, 0, z), q.setFromEuler(e.set((Math.random() - .5) * .4, Math.random() * 3, (Math.random() - .5) * .4)), sc.set(s, s, s));
    im.setMatrixAt(n, m4); im.setColorAt(n++, c.set('#79ad4a').offsetHSL((Math.random() - .5) * .04, 0, (Math.random() - .5) * .1));
  }
  im.receiveShadow = true; im.visible = !holiday(); scene.add(im);
  return { forest, root: scene, water, pit, stalls, lamps };
}
