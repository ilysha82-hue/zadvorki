// Подземелье: клетки породы с рудой, проходы, отметки на вырубку, пыль. Вид — как в «Хранителе Подземелья».
import * as THREE from 'three';
import { Kit, matSolid0 as matSolid } from './kit.js';
import { hearthFlames, animFlames } from './models.js';
import { createEarthTopTexture, createEarthSideTexture, createDirtFloorTexture, createOreAssets, ORE_VARIANTS } from './earth-art.js';
import { PITW, PITH, PCELL, PX, PZ, LADDER, pitPos, pxz, pidx, isOpen, isEdge, diggable, sides, hash, ORE_MAP, ORES } from './pit.js';

export const ROCK = 1.5; // высота клетки: ниже, чем в «Хранителе», чтобы герой был виден из-за южной стены
const N = PITW * PITH, ZERO = new THREE.Matrix4().makeScale(0, 0, 0), D = new THREE.Object3D(), C = new THREE.Color();
const TINT = { gold: [1.5, 1.2, .35], ore: [.8, 1, 1.3], emerald: [.6, 1.3, .8], copper: [1.45, .85, .55] };
const MAX_MARKS = 260;
let art = null; // текстуры и руды рисуются один раз, при первом спуске
function assets(aniso) {
  if (art) return art;
  const mk = map => new THREE.MeshStandardMaterial({ map, roughness: .93, metalness: .04 });
  const top = mk(createEarthTopTexture(aniso)), side = mk(createEarthSideTexture(aniso));
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = 'rgba(253,224,71,.34)'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#fde047'; c.lineWidth = 12; c.strokeRect(6, 6, 116, 116);
  c.lineWidth = 7; c.beginPath(); c.moveTo(34, 34); c.lineTo(94, 94); c.moveTo(94, 34); c.lineTo(34, 94); c.stroke();
  const mt = new THREE.CanvasTexture(cv); mt.colorSpace = THREE.SRGBColorSpace;
  art = {
    earth: [side, side, top, side, side, side], floor: mk(createDirtFloorTexture(aniso)), ores: {},
    mark: new THREE.MeshBasicMaterial({ map: mt, transparent: true, depthWrite: false, fog: false }),
    dust: new THREE.MeshStandardMaterial({ color: '#9b6e49', roughness: 1 }),
    line: new THREE.LineBasicMaterial({ color: '#fef08a', fog: false }),
    cap: new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: .25, depthWrite: false }),
  };
  for (const t in ORES) art.ores[t] = Array.from({ length: ORE_VARIANTS }, (_, v) => { const a = createOreAssets(t, v); a.material.metalness = .25; a.material.emissiveIntensity *= 1.5; return a; }); // карты отражений здесь нет — металл был бы тёмным
  return art;
}

// dug() — актуальный список вырубленных клеток
export function buildMine(scene, dug, aniso) {
  const A = assets(aniso), g = new THREE.Group(); scene.add(g);
  const layer = (geo, mat, n, shadow) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = !!shadow; g.add(m); return m; };
  const box = new THREE.BoxGeometry(PCELL, ROCK, PCELL), earth = layer(box, A.earth, N, true);
  const floor = layer(new THREE.PlaneGeometry(PCELL, PCELL).rotateX(-Math.PI / 2), A.floor, N);
  const marks = layer(new THREE.BoxGeometry(PCELL + .06, ROCK + .06, PCELL + .06), A.mark, MAX_MARKS); marks.receiveShadow = false; marks.renderOrder = 4; marks.count = 0;
  // место каждой рудной клетки в слоях: крышка и четыре бока
  const slots = new Map(), cnt = {}, oreL = {};
  for (const [i, o] of ORE_MAP) { const v = Math.floor(hash(...pxz(i), 313) * 97) % ORE_VARIANTS, k = o.type + v; cnt[k] ??= 0; slots.set(i, { k, o, v, n: cnt[k]++ }); }
  for (const s of slots.values()) if (!oreL[s.k]) { const a = A.ores[s.o.type][s.v], L = oreL[s.k] = layer(a.geometry, a.material, cnt[s.k] * 5); for (let j = 0; j < cnt[s.k] * 5; j++) L.setMatrixAt(j, ZERO); }
  const under = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: '#0a0705', fog: false })); under.rotation.x = -Math.PI / 2; under.position.set(PX, -.05, PZ); g.add(under);

  const shake = new Map(), progress = new Map();
  const heightOf = i => ROCK + (hash(...pxz(i), 709) - .5) * .09 - (progress.get(i) || 0) * .22;
  function cell(i) {
    const P = pitPos(i), [x, z] = pxz(i), slot = slots.get(i), L = slot && oreL[slot.k], at = slot && slot.n * 5;
    const sh = shake.has(i) ? .07 : 0, sx = (Math.random() - .5) * sh, sz = (Math.random() - .5) * sh, q = Math.floor(hash(x, z, 101) * 53) % 4 * Math.PI / 2;
    D.rotation.set(0, q, 0); D.scale.set(1, 1, 1);
    if (isOpen(dug(), i)) {
      earth.setMatrixAt(i, ZERO); if (L) for (let j = 0; j < 5; j++) L.setMatrixAt(at + j, ZERO);
      D.position.set(P.x, 0, P.z); D.updateMatrix(); floor.setMatrixAt(i, D.matrix);
      const f = .95 + hash(x, z, 313) * .25; floor.setColorAt(i, C.setRGB(f * 1.2, f * 1.15, f * 1.1)); return;
    }
    const h = heightOf(i), p = progress.get(i) || 0;
    floor.setMatrixAt(i, ZERO); floor.setColorAt(i, C.setRGB(1, 1, 1));
    D.position.set(P.x + sx, h / 2, P.z + sz); D.scale.y = h / ROCK; D.updateMatrix(); earth.setMatrixAt(i, D.matrix);
    const s = (.84 + hash(x, z, 101) * .28) * (1 - p * .25) * (isEdge(i) ? .45 : 1); C.setRGB(s * 1.05, s * .96, s * .88);
    if (slot) { const k = Math.min(.8, (.08 + slot.o.amount * .06) * 2), t = TINT[slot.o.type]; C.r *= 1 + (t[0] - 1) * k; C.g *= 1 + (t[1] - 1) * k; C.b *= 1 + (t[2] - 1) * k; } // пласт окрашен в цвет жилы
    earth.setColorAt(i, C);
    if (!L) return;
    const a = slot.o.amount, size = .62 + a * .11;
    D.position.set(P.x + sx, h + .005, P.z + sz); D.rotation.set(0, q, 0); D.scale.set(size, .75 + a * .13, size); D.updateMatrix(); L.setMatrixAt(at, D.matrix);
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dz], j) => { // самородки на стенах, открытых в проход
      const nx = x + dx, nz = z + dz;
      if (nx < 0 || nz < 0 || nx >= PITW || nz >= PITH || !isOpen(dug(), pidx(nx, nz))) return L.setMatrixAt(at + 1 + j, ZERO);
      D.position.set(P.x + dx * (PCELL / 2 + .02) + sx, h / 2, P.z + dz * (PCELL / 2 + .02) + sz); D.rotation.set(dz * Math.PI / 2, 0, -dx * Math.PI / 2);
      D.scale.set(size * .72, .8 + a * .1, size * .72); D.updateMatrix(); L.setMatrixAt(at + 1 + j, D.matrix);
    });
  }
  const flush = () => { for (const m of [earth, floor, ...Object.values(oreL)]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
  for (let i = 0; i < N; i++) cell(i);
  flush();

  // ---------- зал под выходом: лестница, свет сверху, крепь, факелы, вагонетка ----------
  const k = new Kit(.04), lx = LADDER.x, lz = LADDER.z - .75;
  for (const s of [-.34, .34]) k.cyl(.05, .05, 4.2, '#9a6b3c', lx + s, 2.05, lz + .22, -.12, 0, 0, 7);
  for (let i = 0; i < 9; i++) k.cyl(.03, .03, .74, '#b8854a', lx, .3 + i * .44, lz + .43 - i * .053, 0, 0, Math.PI / 2, 6);
  for (const s of [-1, 1]) k.box(.26, 2.1, .26, '#6b4a2c', lx + s * 1.25, 1.05, lz - .05, 0, 0, 0, .03);
  k.box(3, .26, .3, '#7a5532', lx, 2.15, lz - .05, 0, 0, 0, .04);
  const X = PX - 3.4, Z = PZ + 3.2; // вагонетка с рудой и рельсы
  for (let i = 0; i < 6; i++) k.box(.14, .05, 1, '#6b4a2c', X - 1 + i * .55, .03, Z, 0, 0, 0, .01);
  for (const s of [-.3, .3]) k.box(3.1, .06, .05, '#8b9096', X + .35, .08, Z + s, 0, 0, 0, .01);
  k.box(1.1, .5, .76, '#6a5138', X + .3, .5, Z, 0, 0, 0, .04); k.box(1.18, .07, .84, '#4b4f55', X + .3, .76, Z, 0, 0, 0, .02);
  for (const a of [-.32, .32]) for (const s of [-.3, .3]) k.cyl(.14, .14, .07, '#3a3d40', X + .3 + a, .17, Z + s, Math.PI / 2, 0, 0, 10);
  for (let i = 0; i < 9; i++) k.put(new THREE.DodecahedronGeometry(.17, 0), ['#8a8580', '#e8763a', '#9fb4cc', '#ffcc33'][i % 4], X + .02 + (i % 3) * .28, .82 + (i % 2) * .08, Z - .2 + Math.floor(i / 3) * .2, i, i * 2, 0);
  const torches = [];
  for (const [x, z] of [[-4.6, -4.6], [4.6, -4.6], [-4.6, 4.6], [4.6, 4.6]]) {
    k.cyl(.05, .07, 1.5, '#5a3d24', PX + x, .75, PZ + z, 0, 0, 0, 7); k.cyl(.13, .08, .16, '#3a3d40', PX + x, 1.52, PZ + z, 0, 0, 0, 8);
    const f = hearthFlames(.12, .5); f.position.set(PX + x, 1.6, PZ + z); g.add(f); torches.push(f);
  }
  const km = k.mesh(matSolid); g.add(km);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.5, 7, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffeab5', transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); beam.position.set(lx, 3.5, LADDER.z); g.add(beam);
  const hall = new THREE.PointLight('#ffbe7c', 32, 17, 1.5); hall.position.set(PX, 3.4, PZ); g.add(hall);
  const lamp = new THREE.PointLight('#ffdca6', 17, 14, 1.5); g.add(lamp); // фонарь героя

  // ---------- подсветка клетки, пыль, обвал ----------
  const hover = new THREE.Group(); hover.visible = false; g.add(hover);
  const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(PCELL + .06, ROCK + .08, PCELL + .06)), A.line); wire.position.y = ROCK / 2; hover.add(wire);
  const cap = new THREE.Mesh(new THREE.PlaneGeometry(PCELL * .96, PCELL * .96).rotateX(-Math.PI / 2), A.cap); cap.position.y = ROCK + .1; hover.add(cap);
  const bitG = new THREE.DodecahedronGeometry(.09, 0), bits = [], falls = [];
  const burst = (x, y, z, n, up, mat = A.dust) => {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(bitG, mat); m.position.set(x + (Math.random() - .5) * .9, y + Math.random() * .6, z + (Math.random() - .5) * .9); m.scale.setScalar(.5 + Math.random() * 1.3); g.add(m);
      bits.push({ m, vx: (Math.random() - .5) * 2.6, vy: up * (.6 + Math.random()), vz: (Math.random() - .5) * 2.6, t: .9 });
    }
  };
  // осколки руды: у её материала цвета по вершинам, у осколков их нет — свой простой материал
  const chip = {}; for (const [t, c] of [['gold', '#ffcc33'], ['copper', '#e8763a'], ['ore', '#9fb4cc'], ['emerald', '#1fe07a']]) chip[t] = new THREE.MeshStandardMaterial({ color: c, roughness: .4, metalness: .4 });
  const chipOf = i => { const s = slots.get(i); return s ? chip[s.o.type] : A.dust; };

  return {
    group: g,
    // клетки поменялись (вырублены или осыпались): их и соседей перерисовать
    refresh(list) { const all = new Set(); for (const i of list) { all.add(i); for (const j of sides(i)) all.add(j); } for (const i of all) cell(i); flush(); },
    setMarks(set) { let n = 0; for (const i of set) { if (n >= MAX_MARKS) break; const P = pitPos(i); D.position.set(P.x, heightOf(i) / 2, P.z); D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1); D.updateMatrix(); marks.setMatrixAt(n++, D.matrix); } marks.count = n; marks.instanceMatrix.needsUpdate = true; },
    // клетка породы под лучом: номер, −2 — порода, которую не рубят, −1 — мимо (пол)
    pick(ray) { const h = ray.intersectObject(earth)[0]; return !h ? -1 : diggable(dug(), h.instanceId) ? h.instanceId : -2; },
    hover(i) { hover.visible = i >= 0; if (i >= 0) { const P = pitPos(i); hover.position.set(P.x, 0, P.z); } },
    hit(i, p, from) { progress.set(i, p); shake.set(i, .16); const P = pitPos(i), dx = from.x - P.x, dz = from.z - P.z, m = Math.max(Math.abs(dx), Math.abs(dz)) || 1; burst(P.x + dx / m * 1.05, .7, P.z + dz / m * 1.05, 3, 1.6, Math.random() < .5 ? chipOf(i) : A.dust); },
    stop(i) { if (progress.delete(i)) { cell(i); flush(); } },
    collapse(i) {
      const P = pitPos(i); progress.delete(i); shake.delete(i);
      const m = new THREE.Mesh(box, A.earth); m.position.set(P.x, ROCK / 2, P.z); m.scale.set(.94, .85, .94); g.add(m); falls.push({ m, t: 0 });
      burst(P.x, .6, P.z, 12, 2.6); if (slots.has(i)) burst(P.x, .8, P.z, 7, 3, chipOf(i));
    },
    tick(dt, t, hero) {
      lamp.position.set(hero.x, 2.3, hero.z + .3); lamp.intensity = 17 * (.95 + Math.sin(t * 9) * .03 + Math.sin(t * 21) * .03); hall.intensity = 32 * (.95 + Math.sin(t * 7) * .04);
      for (const f of torches) animFlames(f, t);
      if (shake.size) { for (const [i, s] of [...shake]) { if (s - dt <= 0) shake.delete(i); else shake.set(i, s - dt); cell(i); } flush(); }
      for (let j = bits.length - 1; j >= 0; j--) {
        const b = bits[j], p = b.m.position; b.t -= dt; b.vy -= 9 * dt; p.x += b.vx * dt; p.y = Math.max(.05, p.y + b.vy * dt); p.z += b.vz * dt; b.m.rotation.x += dt * 8;
        if (p.y <= .05) { b.vx *= .8; b.vz *= .8; } if (b.t < .25) b.m.scale.multiplyScalar(.85); if (b.t <= 0) { g.remove(b.m); bits.splice(j, 1); }
      }
      for (let j = falls.length - 1; j >= 0; j--) { const f = falls[j]; f.t = Math.min(1, f.t + dt / .36); f.m.scale.set(.94 - f.t * .3, Math.max(.02, .85 * (1 - f.t)), .94 - f.t * .3); f.m.position.y = ROCK / 2 * (1 - f.t); if (f.t >= 1) { g.remove(f.m); falls.splice(j, 1); } }
    },
    dispose() {
      scene.remove(g); for (const m of [earth, floor, marks, ...Object.values(oreL)]) m.dispose();
      for (const o of [box, floor.geometry, marks.geometry, km.geometry, beam.geometry, beam.material, wire.geometry, cap.geometry, bitG, under.geometry, under.material, ...Object.values(chip)]) o.dispose();
    },
  };
}
