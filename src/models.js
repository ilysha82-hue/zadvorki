// Процедурные модели: дома, грядки, сад, хозяйство, уют, ограды, люди, машины.
// Каждая модель — склеенные куски Kit (один меш на материал), геометрия кэшируется по ключу.
import * as THREE from 'three';
import { Kit, matSolid, matWind, srand, rnd } from './kit.js';
import { PW, PD } from './layout.js';

export const matWin = new THREE.MeshStandardMaterial({ color: '#ffe3a6', emissive: '#ffb64f', emissiveIntensity: .7, roughness: .35 });
export const matGlass = new THREE.MeshStandardMaterial({ color: '#d4eef5', roughness: .05, metalness: .1, transparent: true, opacity: .32, depthWrite: false, side: THREE.DoubleSide });
export const matWater = new THREE.MeshStandardMaterial({ color: '#4aa9c4', roughness: .06, metalness: .15, transparent: true, opacity: .86 });
export const matLamp = new THREE.MeshStandardMaterial({ color: '#fff1c4', emissive: '#ffcf70', emissiveIntensity: 1.8 });
const NOSHADOW = new Set([matGlass, matWater]);

const sh = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 2147483646 + 1; };
const cache = new Map();
function make(key, fn) {
  let parts = cache.get(key);
  if (!parts) {
    srand(hash(key));
    parts = fn().filter(([k]) => k.parts.length).map(([k, m]) => [k.geo(), m]);
    cache.set(key, parts);
  }
  const g = new THREE.Group();
  for (const [geo, m] of parts) { const mesh = new THREE.Mesh(geo, m); mesh.castShadow = !NOSHADOW.has(m); mesh.receiveShadow = true; g.add(mesh); }
  return g;
}
const kits = () => [new Kit(.05), new Kit(.07), new Kit(0), new Kit(0)]; // твёрдое, листва, окна, стекло/вода

// ---------- крыши ----------
function roofGeo(type, w, d, h, ends = false) {
  const r = type === 'hip' ? Math.max(.04, (w - d) / 2) : w / 2, v = [];
  const A = [-w / 2, 0, d / 2], B = [w / 2, 0, d / 2], C = [w / 2, 0, -d / 2], D = [-w / 2, 0, -d / 2], E = [-r, h, 0], F = [r, h, 0];
  const tri = (a, b, c) => v.push(...a, ...b, ...c);
  if (ends) { tri(D, A, E); tri(B, C, F); }
  else { tri(A, B, F); tri(A, F, E); tri(C, D, E); tri(C, E, F); if (type === 'hip') { tri(D, A, E); tri(B, C, F); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}
// крыша с рядами черепицы; конёк вдоль x, скаты смотрят в ±z
function roof(k, type, w, d, h, color, y0, { x = 0, z = 0, wall = '#f2e4c6', rows = 6 } = {}) {
  k.put(roofGeo(type, w, d, h), color, x, y0, z);
  if (type === 'gable') k.put(roofGeo('gable', w - .34, d - .34, h - .14, true), wall, x, y0, z);
  const r = type === 'hip' ? Math.max(.04, (w - d) / 2) : w / 2;
  for (let i = 0; i < rows; i++) {
    const t = i / rows, y = y0 + h * t + .02, zh = d / 2 * (1 - t), xh = type === 'hip' ? w / 2 - (w / 2 - r) * t : w / 2;
    const c = sh(color, i === 0 ? .7 : i % 2 ? .9 : .8), th = i === 0 ? .1 : .055;
    for (const s of [-1, 1]) k.box(xh * 2 + .03, th, .1, c, x, y, z + s * (zh + .015), 0, 0, 0, .02);
    if (type === 'hip') for (const s of [-1, 1]) k.box(.1, th, zh * 2 + .03, c, x + s * (xh + .015), y, z, 0, 0, 0, .02);
  }
  const rc = sh(color, .68);
  k.box(type === 'hip' ? 2 * r + .12 : w + .06, .12, .16, rc, x, y0 + h + .02, z, 0, 0, 0, .04);
  if (type === 'hip') for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.beam([x + sx * w / 2, y0 + .02, z + sz * d / 2], [x + sx * r, y0 + h + .02, z], .1, rc);
  return k;
}

// ---------- дом ----------
function win(k, gl, x, y, z, shut, box) {
  k.box(.66, .66, .07, '#fbf6ea', x, y, z + .02, 0, 0, 0, .02);
  gl.box(.5, .5, .04, '#ffe3a6', x, y, z + .05, 0, 0, 0, 0);
  k.box(.04, .5, .03, '#fbf6ea', x, y, z + .08, 0, 0, 0, 0); k.box(.5, .04, .03, '#fbf6ea', x, y + .05, z + .08, 0, 0, 0, 0);
  if (shut) for (const s of [-1, 1]) { k.box(.2, .62, .05, shut, x + s * .44, y, z + .04, 0, 0, 0, .015); k.box(.12, .03, .02, sh(shut, .75), x + s * .44, y + .12, z + .075, 0, 0, 0, 0); k.box(.12, .03, .02, sh(shut, .75), x + s * .44, y - .12, z + .075, 0, 0, 0, 0); }
  k.box(.76, .06, .16, '#fbf6ea', x, y - .36, z + .08, 0, 0, 0, .015);
  if (box) {
    k.box(.7, .17, .17, '#8a5a34', x, y - .48, z + .12, 0, 0, 0, .02);
    const fl = ['#ef6f8e', '#f6d34a', '#ffffff', '#e8453c', '#b88ae0'];
    for (let i = 0; i < 6; i++) k.ball(.07, i % 2 ? '#5c9a3c' : fl[(i + Math.round(x * 7)) % 5], x - .28 + i * .112, y - .36 + (i % 2) * -.02, z + .13, 1, 1, 1, 6);
  }
}
function houseInto(k, gl, h) {
  const L = h.level || 1, W = L > 1 ? 3.3 : 3.0, D = L > 1 ? 2.5 : 2.3, H = L === 3 ? 2.75 : 1.5, b = .24, fz = D / 2;
  k.box(W + .24, b, D + .24, '#bdb19a', 0, b / 2, 0, 0, 0, 0, .04);
  k.box(W, H, D, h.wall, 0, b + H / 2, 0, 0, 0, 0, .03);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(.13, H, .13, '#fbf6ea', sx * W / 2, b + H / 2, sz * D / 2, 0, 0, 0, .03);
  if (L === 3) k.box(W + .05, .1, D + .05, '#fbf6ea', 0, b + 1.36, 0, 0, 0, 0, .02);
  const floors = L === 3 ? [b + .78, b + 2.1] : [b + H * .56];
  floors.forEach((y, fi) => { for (const x of fi === 0 ? [-W * .31, W * .31] : [-W * .31, 0, W * .31]) win(k, gl, x, y, fz, h.shutters, fi === 0); });
  // окна сбоку и сзади
  for (const s of [-1, 1]) { const y = floors[0]; k.box(.07, .55, .55, '#fbf6ea', s * (W / 2 + .02), y, 0, 0, 0, 0, .02); gl.box(.04, .42, .42, '#ffe3a6', s * (W / 2 + .04), y, 0, 0, 0, 0, 0); }
  for (const x of [-W * .25, W * .25]) { k.box(.55, .55, .07, '#fbf6ea', x, floors[0], -fz - .02, 0, 0, 0, .02); gl.box(.42, .42, .04, '#ffe3a6', x, floors[0], -fz - .04, 0, 0, 0, 0); }
  // дверь и крыльцо
  k.box(.64, 1.04, .06, '#fbf6ea', 0, b + .52, fz + .02, 0, 0, 0, .015);
  k.box(.48, .92, .06, h.door, 0, b + .46, fz + .05, 0, 0, 0, .015);
  for (const y of [.28, .64]) k.box(.34, .28, .02, sh(h.door, .82), 0, b + y, fz + .085, 0, 0, 0, .01);
  k.ball(.035, '#e3b44c', .16, b + .46, fz + .1, 1, 1, 1, 6);
  gl.box(.4, .07, .03, '#ffe3a6', 0, b + .97, fz + .05, 0, 0, 0, 0);
  k.box(1.05, .12, .56, '#d8d1c3', 0, .06, fz + .4, 0, 0, 0, .03); k.box(.85, .12, .34, '#e6e0d4', 0, .17, fz + .3, 0, 0, 0, .03);
  for (const s of [-1, 1]) k.box(.08, 1.1, .08, '#fbf6ea', s * .46, b + .55, fz + .55, 0, 0, 0, .02);
  const pk = new Kit(.02); roof(pk, 'gable', .82, 1.22, .42, h.roofColor, 0, { wall: h.wall, rows: 3 });
  k.addKit(pk, 0, b + 1.1, fz + .42, Math.PI / 2);
  // крыша
  const y0 = b + H, RW = W + .55, RD = D + .62, RH = L === 3 ? 1.05 : h.roof === 'hip' ? 1.15 : 1.25;
  roof(k, h.roof, RW, RD, RH, h.roofColor, y0, { wall: h.wall, rows: 6 });
  if (L === 2) { // мансардное окно
    const dz = RD * .22, dy = y0 + RH * .42;
    k.box(.78, .62, .7, h.wall, 0, dy + .1, dz, 0, 0, 0, .02);
    win(k, gl, 0, dy + .12, dz + .35, null, false);
    const dk = new Kit(.02); roof(dk, 'gable', .62, .96, .38, h.roofColor, 0, { wall: h.wall, rows: 2 });
    k.addKit(dk, 0, dy + .41, dz + .02, Math.PI / 2);
  }
  k.box(.34, 1.0, .34, '#b9674a', -W * .27, y0 + RH * .55, -D * .14, 0, 0, 0, .02); k.box(.42, .1, .42, '#8e4a35', -W * .27, y0 + RH * .55 + .52, -D * .14, 0, 0, 0, .02);
  // антенна
  const ax = W * .22, ay = y0 + RH;
  k.cyl(.022, .022, .8, '#f1f1ee', ax, ay + .4, 0, 0, 0, 0, 6);
  for (let i = 0; i < 3; i++) k.box(.55 - i * .1, .03, .03, '#f1f1ee', ax, ay + .5 + i * .14, 0, 0, 0, 0, 0);
  for (let i = 0; i < 4; i++) k.box(.025, .14, .025, '#f1f1ee', ax - .2 + i * .13, ay + .56, 0, 0, 0, 0, 0);
  // кусты у крыльца
  for (const s of [-1, 1]) { k.blob(.28, '#4f8f37', s * (W / 2 - .05), .26, fz + .42); k.blob(.2, '#5c9e3f', s * (W / 2 + .3), .2, fz + .25); }
}
export function house(h) {
  return make('house|' + [h.roof, h.roofColor, h.wall, h.door, h.shutters, h.level].join(), () => {
    const [k, , gl] = kits(); houseInto(k, gl, h); return [[k, matSolid], [gl, matWin]];
  });
}

// ---------- огород ----------
function plant(k, w, c, st, x, y, z) {
  const s = st === 1 ? .45 : st === 2 ? .75 : 1, a0 = rnd() * 3;
  switch (c) {
    case 'carrot':
      for (let a = 0; a < 5; a++) w.leaf(.4 * s, .13, '#5fa83a', x, y, z, -.3, a0 + a * 1.25, 0);
      if (st === 3) { k.cyl(.075, .06, .07, '#f08c30', x, y + .02, z, 0, 0, 0, 8); }
      break;
    case 'cabbage':
      for (let a = 0; a < 5; a++) w.leaf(.32 * s, .26, '#6fae45', x, y, z, -1.05, a0 + a * 1.25, 0);
      if (st >= 2) k.ball(.15 * s, st === 3 ? '#b9de7e' : '#8fc15a', x, y + .12 * s, z, 1, .85, 1, 9);
      break;
    case 'strawberry':
      for (let a = 0; a < 5; a++) w.leaf(.26 * s, .2, '#4f9a3a', x, y, z, -1.15, a0 + a * 1.25, 0);
      if (st === 3) for (let j = 0; j < 3; j++) k.cone(.06, .13, '#e0333d', x + Math.cos(a0 + j * 2.1) * .13, y + .07, z + Math.sin(a0 + j * 2.1) * .13, Math.PI, 0, 0, 7);
      break;
    case 'tomato':
      k.cyl(.015, .015, .75 * s, '#c9a26b', x + .1, y + .37 * s, z, 0, 0, 0, 5);
      w.blob(.17 * s, '#4f8f35', x, y + .3 * s, z, 1, 1.4, 1);
      if (st === 3) for (let j = 0; j < 4; j++) k.ball(.065, '#e2402c', x + Math.cos(a0 + j * 1.6) * .14, y + .2 + (j % 2) * .17, z + Math.sin(a0 + j * 1.6) * .14, 1, 1, 1, 7);
      break;
    case 'pumpkin':
      for (let a = 0; a < 3; a++) w.leaf(.32 * s, .3, '#5d9a3c', x, y, z, -1.2, a0 + a * 2.1, 0);
      if (st >= 2) {
        const r = st === 3 ? .19 : .1, cl = st === 3 ? '#f0962a' : '#9cbf4a';
        for (let j = 0; j < 6; j++) k.ball(r * .62, cl, x + Math.cos(j * 1.047) * r * .45, y + r * .65, z + Math.sin(j * 1.047) * r * .45, 1, 1.1, 1, 7);
        k.cyl(.02, .025, .09, '#6b8a3a', x, y + r * 1.35, z, .2, 0, 0, 5);
      }
      break;
    case 'sunflower':
      w.cyl(.025, .03, .95 * s, '#5f9a3a', x, y + .47 * s, z, 0, 0, 0, 5);
      for (const e of [-1, 1]) w.leaf(.22 * s, .18, '#5f9a3a', x, y + .4 * s, z, -1.2, e * 1.57, 0);
      if (st >= 2) {
        const hy = y + .95 * s;
        k.cyl(.17 * s, .17 * s, .035, st === 3 ? '#f6c624' : '#c7d36a', x, hy, z + .03, 1.25, 0, 0, 12);
        k.cyl(.09 * s, .09 * s, .05, '#6b4423', x, hy + .01, z + .05, 1.25, 0, 0, 10);
      }
      break;
  }
}
function bedInto(k, w, crop, stage, size = 1.9) {
  const hs = size / 2 - .06;
  for (const s of [-1, 1]) { k.box(size, .24, .12, '#9a6a3d', 0, .12, s * hs, 0, 0, 0, .03); k.box(.12, .24, size, '#9a6a3d', s * hs, .12, 0, 0, 0, 0, .03); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(.16, .3, .16, '#86592f', sx * hs, .15, sz * hs, 0, 0, 0, .03);
  k.box(size - .22, .16, size - .22, '#5a3b25', 0, .12, 0, 0, 0, 0, .02);
  for (let i = 0; i < 3; i++) k.box(size - .35, .08, .36, '#6b4630', 0, .22, -.5 + i * .5, 0, 0, 0, .04);
  if (crop && stage > 0) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) plant(k, w, crop, stage, -.5 + j * .5, .25, -.5 + i * .5);
}
export function bed(crop, stage) {
  return make(`bed|${crop}|${stage}`, () => { const [k, w] = kits(); bedInto(k, w, crop, stage); return [[k, matSolid], [w, matWind]]; });
}
export function greenhouse(crop, stage) {
  return make(`gh|${crop}|${stage}`, () => {
    const [k, w, , g] = kits();
    k.box(2.8, .18, 3.8, '#cfc6b4', 0, .09, 0, 0, 0, 0, .03);
    const H = 1.35, hw = 1.35, hd = 1.85;
    for (const sx of [-1, 1]) for (let i = 0; i <= 4; i++) k.box(.07, H, .07, '#f6f6f2', sx * hw, .18 + H / 2, -hd + i * hd / 2, 0, 0, 0, .01);
    for (const sz of [-1, 1]) for (const x of [-hw, -.45, .45, hw]) k.box(.07, H, .07, '#f6f6f2', x, .18 + H / 2, sz * hd, 0, 0, 0, .01);
    for (const sx of [-1, 1]) k.box(.08, .08, hd * 2, '#f6f6f2', sx * hw, .18 + H, 0, 0, 0, 0, .01);
    for (const sz of [-1, 1]) k.box(hw * 2, .08, .08, '#f6f6f2', 0, .18 + H, sz * hd, 0, 0, 0, .01);
    // стеклянные стены и крыша (конёк вдоль z)
    for (const sx of [-1, 1]) g.box(.02, H, hd * 2, '#d4eef5', sx * hw, .18 + H / 2, 0, 0, 0, 0, 0);
    for (const sz of [-1, 1]) g.box(hw * 2, H, .02, '#d4eef5', 0, .18 + H / 2, sz * hd, 0, 0, 0, 0);
    g.put(roofGeo('gable', hd * 2 + .1, hw * 2 + .1, .85), '#d4eef5', 0, .18 + H, 0, 0, Math.PI / 2, 0);
    g.put(roofGeo('gable', hd * 2 + .1, hw * 2 + .1, .85, true), '#d4eef5', 0, .18 + H, 0, 0, Math.PI / 2, 0);
    const yr = .18 + H;
    for (let i = 0; i <= 4; i++) { const z = -hd + i * hd / 2; for (const s of [-1, 1]) k.beam([s * (hw + .05), yr, z], [0, yr + .85, z], .06, '#f6f6f2'); }
    k.box(.08, .08, hd * 2 + .1, '#f6f6f2', 0, yr + .85, 0, 0, 0, 0, .01);
    k.box(.55, .95, .04, '#e8e8e2', 0, .18 + .48, hd + .02, 0, 0, 0, .01);
    // две грядки внутри
    for (const sx of [-1, 1]) {
      k.box(.95, .22, 3.2, '#9a6a3d', sx * .72, .29, 0, 0, 0, 0, .03); k.box(.8, .06, 3.05, '#5a3b25', sx * .72, .4, 0, 0, 0, 0, .02);
      if (crop && stage > 0) for (let i = 0; i < 6; i++) plant(k, w, crop, stage, sx * .72, .42, -1.3 + i * .52);
    }
    return [[k, matSolid], [w, matWind], [g, matGlass]];
  });
}

// ---------- сад ----------
const LEAF = { apple: '#6fae35', cherry: '#5d9f37', pear: '#82b23c' };
function crown(w, x, y, z, s, c) {
  w.blob(.95 * s, c, x, y, z); w.blob(.7 * s, sh(c, 1.1), x - .55 * s, y - .18 * s, z + .25 * s); w.blob(.72 * s, sh(c, .9), x + .5 * s, y + .02 * s, z - .22 * s);
  w.blob(.62 * s, sh(c, 1.14), x + .08 * s, y + .58 * s, z + .18 * s); w.blob(.55 * s, sh(c, .95), x + .1 * s, y - .25 * s, z + .6 * s);
}
export function fruitTree(type, ripe) {
  return make(`tree|${type}|${ripe}`, () => {
    const [k, w] = kits();
    k.cyl(.12, .19, 1.35, '#8a5f3a', 0, .67, 0, 0, 0, 0, 8);
    k.cyl(.06, .08, .7, '#8a5f3a', .22, 1.25, 0, 0, 0, -.6, 6); k.cyl(.05, .07, .6, '#8a5f3a', -.2, 1.2, .1, .3, 0, .6, 6);
    k.cyl(.5, .6, .04, '#6f9a3c', 0, .02, 0, 0, 0, 0, 14);
    crown(w, 0, 1.95, 0, 1, LEAF[type]);
    const fc = { apple: '#e23d2f', cherry: '#b3122b', pear: '#dccf4a' }[type];
    const n = ripe ? 14 : 7;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + rnd(), yy = 1.55 + (i % 4) * .28, r = .92 - Math.abs(yy - 1.95) * .35;
      const x = Math.cos(a) * r, z = Math.sin(a) * r + .15;
      if (!ripe) { w.ball(.06, type === 'cherry' ? '#f4e6ec' : '#a7cf5a', x, yy, z, 1, 1, 1, 5); continue; }
      if (type === 'cherry') { w.ball(.07, fc, x, yy, z, 1, 1, 1, 6); w.ball(.07, fc, x + .1, yy - .03, z, 1, 1, 1, 6); }
      else w.ball(.11, fc, x, yy, z, 1, type === 'pear' ? 1.3 : 1, 1, 7);
    }
    return [[k, matSolid], [w, matWind]];
  });
}
export function birch() {
  return make('birch', () => {
    const [k, w] = kits();
    k.cyl(.1, .15, 2.4, '#ece6d6', 0, 1.2, 0, 0, 0, 0, 8);
    for (let i = 0; i < 6; i++) k.box(.13, .05, .02, '#4c4c44', (i % 2 ? .05 : -.04), .4 + i * .32, .12, 0, 0, 0, 0);
    w.blob(.75, '#86bf4a', 0, 2.5, 0, 1, 1.3, 1); w.blob(.55, '#9ccf55', -.45, 2.15, .2); w.blob(.55, '#7ab342', .42, 2.3, -.1); w.blob(.45, '#9ccf55', .1, 3.1, .1);
    return [[k, matSolid], [w, matWind]];
  });
}
export function spruce() {
  return make('spruce', () => {
    const [k, w] = kits();
    k.cyl(.1, .14, .7, '#6e4e31', 0, .35, 0, 0, 0, 0, 7);
    for (let i = 0; i < 4; i++) w.cone(.95 - i * .2, 1.05, sh('#2f7a46', 1 + i * .06), 0, .95 + i * .62, 0, 0, i * .4, 0, 9);
    return [[k, matSolid], [w, matWind]];
  });
}
export function berrybush(ripe) {
  return make('berry|' + ripe, () => {
    const [k, w] = kits();
    w.blob(.4, '#4f9a3a', 0, .4, 0, 1, .85, 1); w.blob(.28, '#5fa843', .2, .55, .15); w.blob(.28, '#468c33', -.22, .5, -.1);
    if (ripe) for (let i = 0; i < 12; i++) { const a = i * 2.3; w.ball(.05, '#3a2a6a', Math.cos(a) * .36, .3 + (i % 4) * .12, Math.sin(a) * .36 + .05, 1, 1, 1, 5); }
    k.cyl(.3, .34, .05, '#6b4a30', 0, .025, 0, 0, 0, 0, 10);
    return [[k, matSolid], [w, matWind]];
  });
}

// ---------- хозяйство ----------
export function coop(ripe) {
  return make('coop|' + ripe, () => {
    const [k, w] = kits();
    k.box(1.3, .25, 1.1, '#7a5636', 0, .125, -.25, 0, 0, 0, .02);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(.1, .35, .1, '#6b4a2e', sx * .55, .17, -.25 + sz * .45, 0, 0, 0, .02);
    k.box(1.3, .85, 1.1, '#c8874a', 0, .35 + .42, -.25, 0, 0, 0, .03);
    for (let i = 0; i < 5; i++) k.box(1.32, .025, 1.12, '#b07440', 0, .45 + i * .16, -.25, 0, 0, 0, 0);
    k.box(.36, .42, .05, '#3a2a20', -.25, .58, .31, 0, 0, 0, .02);
    k.box(.3, .3, .05, '#fbf6ea', .3, .82, .31, 0, 0, 0, .02); k.box(.22, .22, .05, '#5d4636', .3, .82, .33, 0, 0, 0, 0);
    roof(k, 'gable', 1.6, 1.45, .6, '#c0432f', 1.2, { z: -.25, wall: '#c8874a', rows: 4 });
    k.box(.3, .04, .7, '#9a6a3d', -.25, .2, .6, -.45, 0, 0, .01);
    for (let i = 0; i < 4; i++) k.box(.3, .03, .03, '#7a5636', -.25, .12 + i * .09, .34 + i * .14, 0, 0, 0, 0);
    // корытце и зерно
    k.box(.5, .12, .2, '#8a5a34', .5, .06, .65, 0, 0, 0, .02); k.box(.42, .04, .14, '#e9c86a', .5, .12, .65, 0, 0, 0, .01);
    if (ripe) { k.cyl(.2, .15, .16, '#c49a5a', -.62, .08, .65, 0, 0, 0, 10); for (let i = 0; i < 4; i++) k.ball(.06, '#f8f1e2', -.62 + (i % 2 - .5) * .12, .19, .65 + (i > 1 ? .07 : -.05), 1, 1.25, 1, 6); }
    w.blob(.18, '#6aa640', .7, .15, -.8);
    return [[k, matSolid], [w, matWind]];
  });
}
export function chicken(c = '#f8f4ea') {
  return make('chick|' + c, () => {
    const [k] = kits();
    k.ball(.13, c, 0, .17, 0, 1, .9, 1.2, 8); k.ball(.08, c, 0, .3, .1, 1, 1, 1, 7);
    k.cone(.03, .07, '#f0a020', 0, .3, .19, Math.PI / 2, 0, 0, 5); k.box(.03, .06, .06, '#d8352a', 0, .39, .1, 0, 0, 0, 0);
    k.box(.12, .12, .05, sh(c, .9), 0, .25, -.15, -.4, 0, 0, .02);
    for (const s of [-1, 1]) k.cyl(.012, .012, .1, '#f0a020', s * .04, .05, 0, 0, 0, 0, 4);
    return [[k, matSolid]];
  });
}
export function hive(ripe) {
  return make('hive|' + ripe, () => {
    const [k] = kits();
    k.box(.7, .14, .7, '#7a5636', 0, .07, 0, 0, 0, 0, .02);
    for (let i = 0; i < 3; i++) k.box(.6, .28, .6, i % 2 ? '#f2d27a' : '#f8e5a8', 0, .28 + i * .29, 0, 0, 0, 0, .03);
    k.box(.2, .04, .05, '#4a3420', 0, .2, .31, 0, 0, 0, 0);
    roof(k, 'gable', .78, .78, .26, '#b9674a', 1.0, { wall: '#f8e5a8', rows: 2 });
    for (let i = 0; i < 4; i++) k.ball(.03, '#2a2a20', Math.cos(i * 1.6) * .45, .7 + (i % 2) * .3, Math.sin(i * 1.6) * .45 + .2, 1.2, 1, 1, 5);
    if (ripe) { k.cyl(.1, .1, .2, '#e8a62a', .35, .1, .4, 0, 0, 0, 8); k.cyl(.11, .11, .04, '#e9e2d0', .35, .22, .4, 0, 0, 0, 8); }
    return [[k, matSolid]];
  });
}
export function rabbits(ripe) {
  return make('rab|' + ripe, () => {
    const [k, w] = kits();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(.1, .4, .1, '#6b4a2e', sx * .75, .2, -.35 + sz * .3, 0, 0, 0, .02);
    k.box(1.65, .75, .8, '#b98852', 0, .78, -.35, 0, 0, 0, .03);
    for (let i = 0; i < 10; i++) k.box(.025, .5, .02, '#5a5a5a', -.6 + i * .085, .78, .06, 0, 0, 0, 0);
    k.box(.8, .52, .03, '#3a2c22', -.35, .78, .04, 0, 0, 0, 0);
    k.box(.6, .5, .04, '#a07140', .45, .78, .06, 0, 0, 0, .02);
    k.box(1.85, .08, 1.0, '#7d6a52', 0, 1.2, -.35, -.12, 0, 0, .02);
    // загончик
    for (let i = 0; i <= 6; i++) k.box(.05, .3, .05, '#c9a06a', -.85 + i * .283, .15, .95, 0, 0, 0, .01);
    k.box(1.75, .04, .04, '#c9a06a', 0, .26, .95, 0, 0, 0, 0);
    for (const [x, z, c] of [[-.4, .5, '#f4f0e8'], [.3, .62, '#b8a890']]) {
      k.ball(.15, c, x, .14, z, 1, .85, 1.2, 8); k.ball(.1, c, x, .25, z + .15, 1, 1, 1, 7);
      for (const s of [-1, 1]) k.box(.04, .16, .03, c, x + s * .04, .38, z + .12, 0, 0, s * .15, .01);
    }
    if (ripe) for (let i = 0; i < 3; i++) k.cone(.04, .22, '#f08c30', .6 + i * .08, .05, .5, Math.PI / 2, 0, .3 * i, 6);
    w.blob(.15, '#6aa640', -.7, .12, .55);
    return [[k, matSolid], [w, matWind]];
  });
}
export function shed() {
  return make('shed', () => {
    const [k] = kits();
    k.box(1.7, .1, 1.6, '#9c8e78', 0, .05, 0, 0, 0, 0, .02);
    k.box(1.55, 1.3, 1.45, '#9b6b42', 0, .75, 0, 0, 0, 0, .02);
    for (let i = 0; i < 8; i++) k.box(.02, 1.28, 1.47, '#84592f', -.7 + i * .2, .75, 0, 0, 0, 0, 0);
    k.box(.6, 1.0, .05, '#6f4a2c', -.2, .6, .74, 0, 0, 0, .02); k.box(.6, .06, .03, '#4f3420', -.2, .6, .78, 0, 0, -.6, 0);
    k.ball(.03, '#d8b04a', .02, .6, .79, 1, 1, 1, 5);
    roof(k, 'gable', 1.95, 1.8, .6, '#5f6b52', 1.4, { wall: '#9b6b42', rows: 3 });
    k.cyl(.02, .02, 1.1, '#b08553', .55, .55, .82, .15, 0, .1, 5); k.box(.3, .04, .08, '#6b6b6b', .6, 1.07, .9, 0, 0, 0, 0);
    k.box(.35, .35, .3, '#b07a42', .55, .18, .9, 0, 0, 0, .02);
    return [[k, matSolid]];
  });
}
export function well() {
  return make('well', () => {
    const [k, , , g] = kits();
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.box(.24, .5, .14, i % 2 ? '#a9a49a' : '#bdb7ab', Math.cos(a) * .34, .25, Math.sin(a) * .34, 0, -a + Math.PI / 2, 0, .04); }
    k.cyl(.3, .3, .3, '#2c3a40', 0, .3, 0, 0, 0, 0, 12); g.cyl(.28, .28, .02, '#4aa9c4', 0, .38, 0, 0, 0, 0, 12);
    for (const s of [-1, 1]) k.box(.08, 1.15, .08, '#7a5636', s * .4, .9, 0, 0, 0, 0, .02);
    k.cyl(.05, .05, .9, '#8a6440', 0, 1.2, 0, 0, 0, Math.PI / 2, 6);
    roof(k, 'gable', .95, 1.0, .4, '#a24a33', 1.45, { wall: '#8a6440', rows: 2 });
    k.cyl(.08, .07, .14, '#8d8d86', .1, .95, 0, 0, 0, 0, 8); k.cyl(.005, .005, .25, '#444', .1, 1.08, 0, 0, 0, 0, 3);
    return [[k, matSolid], [g, matWater]];
  });
}
export function scarecrow() {
  return make('scare', () => {
    const [k] = kits();
    k.cyl(.04, .05, 1.6, '#8a6440', 0, .8, 0, 0, 0, 0, 6); k.cyl(.035, .035, 1.1, '#8a6440', 0, 1.15, 0, 0, 0, Math.PI / 2, 6);
    k.box(.42, .5, .2, '#4f7fb5', 0, 1.05, 0, 0, 0, 0, .05); for (const s of [-1, 1]) k.box(.35, .14, .16, '#4f7fb5', s * .3, 1.17, 0, 0, 0, 0, .04);
    for (const s of [-1, 1]) k.cone(.06, .15, '#e5c35a', s * .56, 1.17, 0, 0, 0, s * Math.PI / 2, 5);
    k.ball(.16, '#d9bf8a', 0, 1.47, 0, 1, 1, 1, 9); k.ball(.025, '#2a2a2a', -.06, 1.5, .14, 1, 1, 1, 4); k.ball(.025, '#2a2a2a', .06, 1.5, .14, 1, 1, 1, 4);
    k.cyl(.3, .3, .03, '#d6b25a', 0, 1.58, 0, 0, 0, 0, 12); k.cone(.17, .22, '#d6b25a', 0, 1.7, 0, 0, 0, 0, 10);
    return [[k, matSolid]];
  });
}
export function garage() {
  return make('garage', () => {
    const [k, , gl] = kits();
    k.box(2.85, .06, 1.5, '#b2aca0', 0, .03, 1.2, 0, 0, 0, .02);
    k.box(2.7, 1.7, 2.3, '#d6cdbd', 0, .85, -.75, 0, 0, 0, .03);
    k.box(2.0, 1.35, .05, '#e9e6de', 0, .7, .42, 0, 0, 0, .02);
    for (let i = 0; i < 7; i++) k.box(1.96, .025, .03, '#c4c0b6', 0, .1 + i * .19, .46, 0, 0, 0, 0);
    k.box(2.9, .14, 2.6, '#6b6f74', 0, 1.77, -.75, 0, 0, 0, .03); k.box(2.95, .08, 2.65, '#56595e', 0, 1.86, -.75, 0, 0, 0, .02);
    gl.box(.18, .12, .05, '#ffe3a6', -1.2, 1.4, .43, 0, 0, 0, 0);
    car(k, gl, '#d8473b', 0, 1.22, Math.PI / 2, .8);
    return [[k, matSolid], [gl, matWin]];
  });
}

// ---------- уют ----------
export function flowers() {
  return make('flowers', () => {
    const [k, w] = kits();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; k.box(.16, .1, .1, '#c2bbad', Math.cos(a) * .38, .05, Math.sin(a) * .38, 0, -a, 0, .03); }
    k.cyl(.36, .36, .08, '#5a3b25', 0, .05, 0, 0, 0, 0, 12);
    const fl = ['#f06f9a', '#f6d34a', '#ffffff', '#b88ae0', '#f39a3a'];
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = i ? .12 + (i % 3) * .08 : 0, x = Math.cos(a) * r, z = Math.sin(a) * r; w.cyl(.012, .012, .2, '#5c9a3c', x, .17, z, 0, 0, 0, 4); w.ball(.07, fl[i % 5], x, .28, z, 1, .7, 1, 6); }
    return [[k, matSolid], [w, matWind]];
  });
}
export function roses() {
  return make('roses', () => {
    const [k, w] = kits();
    w.blob(.34, '#3f7f34', 0, .34, 0, 1, .9, 1);
    for (let i = 0; i < 9; i++) { const a = i * 2.3; w.ball(.07, i % 3 ? '#d42f45' : '#f07a8c', Math.cos(a) * .3, .3 + (i % 3) * .13, Math.sin(a) * .3, 1, .8, 1, 6); }
    k.cyl(.28, .3, .05, '#5a3b25', 0, .025, 0, 0, 0, 0, 10);
    return [[k, matSolid], [w, matWind]];
  });
}
export function bush() {
  return make('bush', () => { const [, w] = kits(); w.blob(.36, '#4f8f37', 0, .32, 0, 1, .85, 1); w.blob(.22, '#5ea442', .15, .48, .1); return [[w, matWind]]; });
}
export function bench() {
  return make('bench', () => {
    const [k] = kits();
    for (const s of [-1, 1]) { k.box(.08, .42, .4, '#4a4a4a', s * .78, .21, 0, 0, 0, 0, .02); k.box(.08, .4, .06, '#4a4a4a', s * .78, .6, -.18, -.2, 0, 0, .02); }
    for (let i = 0; i < 3; i++) k.box(1.75, .05, .12, '#c08a52', 0, .43, -.13 + i * .13, 0, 0, 0, .015);
    for (let i = 0; i < 2; i++) k.box(1.75, .1, .04, '#c08a52', 0, .62 + i * .14, -.22 - i * .03, -.2, 0, 0, .015);
    return [[k, matSolid]];
  });
}
export function lantern() {
  return make('lantern', () => {
    const [k, , gl] = kits();
    k.cyl(.12, .16, .14, '#3a3d40', 0, .07, 0, 0, 0, 0, 8); k.cyl(.035, .045, 1.4, '#3a3d40', 0, .8, 0, 0, 0, 0, 8);
    gl.box(.2, .26, .2, '#fff1c4', 0, 1.62, 0, 0, 0, 0, .03);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(.025, .28, .025, '#3a3d40', sx * .11, 1.62, sz * .11, 0, 0, 0, 0);
    k.cone(.2, .16, '#3a3d40', 0, 1.83, 0, 0, Math.PI / 4, 0, 4); k.ball(.03, '#3a3d40', 0, 1.93, 0, 1, 1, 1, 5);
    return [[k, matSolid], [gl, matLamp]];
  });
}
export function gnome() {
  return make('gnome', () => {
    const [k] = kits();
    k.cyl(.13, .16, .3, '#3e6fb0', 0, .15, 0, 0, 0, 0, 9); k.ball(.1, '#f1c7a0', 0, .38, .02, 1, 1, 1, 8);
    k.cone(.14, .22, '#f2f2f0', 0, .3, .07, -.3, 0, 0, 8); k.cone(.11, .32, '#d6352f', 0, .56, 0, -.15, 0, 0, 8);
    k.ball(.025, '#e88a7a', 0, .38, .12, 1, 1, 1, 5);
    return [[k, matSolid]];
  });
}
export function swing() {
  return make('swing', () => {
    const [k] = kits();
    for (const s of [-1, 1]) { k.beam([s * .85, 0, -.5], [s * .85, 1.8, 0], .09, '#c08a52'); k.beam([s * .85, 0, .5], [s * .85, 1.8, 0], .09, '#c08a52'); }
    k.cyl(.06, .06, 1.9, '#a8743f', 0, 1.8, 0, 0, 0, Math.PI / 2, 8);
    for (const x of [-.35, .35]) for (const s of [-1, 1]) k.cyl(.01, .01, 1.25, '#777', x + s * .2, 1.17, 0, 0, 0, 0, 3);
    for (const x of [-.35, .35]) k.box(.5, .05, .28, x < 0 ? '#e05a4a' : '#4a8ad0', x, .55, 0, 0, 0, 0, .02);
    return [[k, matSolid]];
  });
}
export function pond() {
  return make('pond', () => {
    const [k, w, , g] = kits();
    const shape = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = 1.15 + Math.sin(a * 3) * .12 + Math.cos(a * 2) * .08; i ? shape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : shape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const water = new THREE.ShapeGeometry(shape); water.rotateX(-Math.PI / 2);
    k.put(water.clone().scale(1.08, 1, 1.08), '#3c5a4a', 0, .03, 0);
    g.put(water, '#4aa9c4', 0, .06, 0);
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, r = 1.28 + Math.sin(a * 3) * .12 + Math.cos(a * 2) * .08; k.ball(.15 + rnd() * .06, rnd() > .5 ? '#b5afa3' : '#9f998d', Math.cos(a) * r, .06, -Math.sin(a) * r, 1.2, .6, 1, 7); }
    for (const [x, z] of [[-.4, .2], [.3, -.35], [.5, .4]]) { k.cyl(.17, .17, .02, '#5a9a3a', x, .08, z, 0, 0, 0, 10); }
    k.ball(.06, '#f4a4c0', -.4, .12, .2, 1, .6, 1, 6);
    for (let i = 0; i < 7; i++) w.cyl(.015, .015, .6 + rnd() * .3, '#6a8a3a', -1.1 + rnd() * .3, .35, -.6 + rnd() * .5, (rnd() - .5) * .2, 0, (rnd() - .5) * .2, 4);
    return [[k, matSolid], [w, matWind], [g, matWater]];
  });
}
export function gazebo() {
  return make('gazebo', () => {
    const [k, , gl] = kits();
    k.cyl(1.35, 1.4, .2, '#cdbfa4', 0, .1, 0, 0, Math.PI / 6, 0, 6);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.box(.11, 1.55, .11, '#fbf6ea', Math.cos(a) * 1.2, .97, Math.sin(a) * 1.2, 0, 0, 0, .02);
      if (i !== 1) { const a2 = a + Math.PI / 6; k.box(1.15, .07, .06, '#fbf6ea', Math.cos(a2) * 1.04, .62, Math.sin(a2) * 1.04, 0, -a2 + Math.PI / 2, 0, .01); for (let j = -2; j <= 2; j++) k.box(.03, .38, .03, '#fbf6ea', Math.cos(a2) * 1.04 - Math.sin(a2) * j * .2 * -1, .4, Math.sin(a2) * 1.04 + Math.cos(a2) * j * .2 * -1, 0, 0, 0, 0); } }
    k.cone(1.65, .95, '#3d7f5b', 0, 2.2, 0, 0, Math.PI / 6, 0, 6); k.cyl(1.6, 1.6, .1, '#2f6a4a', 0, 1.74, 0, 0, Math.PI / 6, 0, 6);
    k.ball(.09, '#e8c25a', 0, 2.72, 0, 1, 1, 1, 6);
    k.cyl(.45, .45, .06, '#c08a52', 0, .62, 0, 0, 0, 0, 12); k.cyl(.06, .08, .42, '#8a5f3a', 0, .4, 0, 0, 0, 0, 6);
    gl.box(.12, .16, .12, '#fff1c4', 0, 1.6, 0, 0, 0, 0, .02);
    return [[k, matSolid], [gl, matLamp]];
  });
}
export function fountain() {
  return make('fountain', () => {
    const [k, , , g] = kits();
    k.cyl(.95, 1.0, .35, '#c9c2b4', 0, .17, 0, 0, 0, 0, 16); g.cyl(.85, .85, .03, '#4aa9c4', 0, .34, 0, 0, 0, 0, 16);
    k.cyl(.12, .16, .8, '#d8d2c6', 0, .6, 0, 0, 0, 0, 10); k.cyl(.45, .3, .15, '#d8d2c6', 0, 1.02, 0, 0, 0, 0, 12); g.cyl(.4, .4, .03, '#6cc2da', 0, 1.1, 0, 0, 0, 0, 12);
    k.cyl(.06, .09, .35, '#d8d2c6', 0, 1.25, 0, 0, 0, 0, 8); k.ball(.1, '#d8d2c6', 0, 1.45, 0, 1, 1, 1, 8);
    g.cone(.38, .55, '#bfe8f2', 0, .78, 0, Math.PI, 0, 0, 12);
    return [[k, matSolid], [g, matWater]];
  });
}
export function path(kind) {
  return make('path|' + kind, () => {
    const [k] = kits();
    if (kind === 'path_stone') for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(.44, .06, .44, rnd() > .5 ? '#d6d1c6' : '#c9c3b6', sx * .24, .03, sz * .24, 0, (rnd() - .5) * .08, 0, .04);
    else if (kind === 'path_gravel') { k.box(.98, .04, .98, '#d8c9a3', 0, .02, 0, 0, 0, 0, .02); for (let i = 0; i < 14; i++) k.ball(.04, rnd() > .5 ? '#bfae88' : '#e6dbbd', (rnd() - .5) * .8, .04, (rnd() - .5) * .8, 1.3, .5, 1, 4); }
    else for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) k.box(.44, .06, .2, rnd() > .5 ? '#b4583e' : '#c56a4a', (j - .5) * .48 + (i % 2) * .12 - .06, .03, -.36 + i * .24, 0, 0, 0, .02);
    return [[k, matSolid]];
  });
}

// ---------- предмет участка по описанию ----------
export function stageOf(prog, isBed) {
  if (prog < 0) return 0;
  if (!isBed) return prog >= 1 ? 1 : 0;
  return prog >= 1 ? 3 : prog < .45 ? 1 : 2;
}
export function itemKey(it, hs, stage) {
  return it.type + '|' + (it.crop?.k || '') + '|' + stage + (it.type === 'house' && hs ? '|' + Object.values(hs).join() : '');
}
export function itemModel(it, hs, stage) {
  switch (it.type) {
    case 'house': { const g = new THREE.Group(), o = house(hs || {}); o.scale.setScalar(1.25); o.position.z = -.18; g.add(o); return g; }
    case 'bed': return bed(it.crop?.k, stage);
    case 'greenhouse': return greenhouse(it.crop?.k, stage);
    case 'apple': case 'cherry': case 'pear': return fruitTree(it.type, stage === 1);
    case 'birch': return birch();
    case 'spruce': return spruce();
    case 'berrybush': return berrybush(stage === 1);
    case 'coop': return coop(stage === 1);
    case 'hive': return hive(stage === 1);
    case 'rabbits': return rabbits(stage === 1);
    case 'shed': return shed();
    case 'well': return well();
    case 'scarecrow': return scarecrow();
    case 'garage': return garage();
    case 'flowers': return flowers();
    case 'roses': return roses();
    case 'bush': return bush();
    case 'bench': return bench();
    case 'lantern': return lantern();
    case 'gnome': return gnome();
    case 'swing': return swing();
    case 'pond': return pond();
    case 'gazebo': return gazebo();
    case 'fountain': return fountain();
    default: return path(it.type);
  }
}

// ---------- ограды ----------
export function fence(style) {
  return make('fence|' + style, () => {
    const [k, w] = kits();
    const hw = PW / 2 - .1, hd = PD / 2 - .1, gate = .6;
    // отрезки: [x1, z1, x2, z2]
    const segs = [[-hw, -hd, hw, -hd], [-hw, -hd, -hw, hd], [hw, -hd, hw, hd], [-hw, hd, -gate, hd], [gate, hd, hw, hd]];
    const wood = style === 'white' ? '#f4f1ea' : '#d9a66c', post = style === 'white' ? '#fbfaf6' : '#c48b55';
    for (const [x1, z1, x2, z2] of segs) {
      const len = Math.hypot(x2 - x1, z2 - z1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, along = z1 === z2;
      const bx = (l, h, t, c, y, r = .02, ox = 0, oz = 0) => k.box(along ? l : t, h, along ? t : l, c, cx + ox, y, cz + oz, 0, 0, 0, r);
      const at = (t, fn) => fn(along ? x1 + t : x1, along ? z1 : z1 + t);
      if (style === 'picket' || style === 'white') {
        for (const y of [.25, .55]) bx(len, .07, .05, post, y, .015);
        const n = Math.round(len / .22);
        for (let i = 0; i <= n; i++) at(len * i / n, (x, z) => { k.box(.09, .72, .035, wood, x, .36, z, 0, along ? 0 : Math.PI / 2, 0, 0); k.cone(.064, .08, wood, x, .76, z, 0, along ? Math.PI / 4 : Math.PI / 4, 0, 4); });
        const m = Math.max(1, Math.round(len / 1.6));
        for (let i = 0; i <= m; i++) at(len * i / m, (x, z) => k.box(.13, .86, .13, post, x, .43, z, 0, 0, 0, .02));
        if (style === 'picket') { const inset = .42, ox = along ? 0 : (x1 < 0 ? inset : -inset), oz = along ? (z1 < 0 ? inset : -inset) : 0; w.box(along ? len - .5 : .38, .42, along ? .38 : len - .5, '#a8cc3e', cx + ox, .21, cz + oz, 0, 0, 0, .15); }
      } else if (style === 'hedge') {
        bx(len, .95, .55, '#4f8f35', .48, .22);
        const n = Math.round(len / .7);
        for (let i = 0; i <= n; i++) at(len * i / n, (x, z) => w.blob(.3, i % 2 ? '#5a9c3c' : '#4a8a32', x, .92, z, 1, .6, 1));
      } else {
        bx(len, .5, .34, '#b9b2a3', .25, .04); bx(len + .06, .08, .42, '#d6d0c4', .53, .03);
        for (let i = 0; i < len / .5; i++) at(i * .5 + .25, (x, z) => k.box(.02, .48, .36, '#a29b8c', x, .25, z, 0, along ? 0 : Math.PI / 2, 0, 0));
        const m = Math.max(1, Math.round(len / 3));
        for (let i = 0; i <= m; i++) at(len * i / m, (x, z) => { k.box(.36, .72, .36, '#c7c0b1', x, .36, z, 0, 0, 0, .04); k.box(.44, .08, .44, '#ddd7cb', x, .76, z, 0, 0, 0, .03); });
      }
    }
    // калитка
    const gc = style === 'stone' ? '#3c4246' : style === 'white' ? '#f4f1ea' : '#c48b55';
    for (const s of [-1, 1]) {
      k.box(.18, 1.0, .18, style === 'stone' ? '#c7c0b1' : style === 'hedge' ? '#c48b55' : post, s * (gate + .02), .5, hd, 0, 0, 0, .03);
      k.ball(.08, style === 'stone' ? '#ddd7cb' : '#e8d3a8', s * (gate + .02), 1.05, hd, 1, 1, 1, 7);
      k.box(gate - .06, .07, .05, gc, s * gate / 2, .22, hd, 0, 0, 0, .01); k.box(gate - .06, .07, .05, gc, s * gate / 2, .6, hd, 0, 0, 0, .01);
      for (let i = 0; i < 3; i++) k.box(.06, .62, .04, gc, s * (.1 + i * .17), .4, hd, 0, 0, 0, .01);
    }
    return [[k, matSolid], [w, matWind]];
  });
}

// ---------- люди и машины ----------
export function person(c) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  body.add(make(`pb|${c.shirt}|${c.hair}|${c.skin}`, () => {
    const [k] = kits();
    k.box(.42, .48, .26, c.shirt, 0, .92, 0, 0, 0, 0, .09);
    k.box(.4, .16, .25, c.pants, 0, .66, 0, 0, 0, 0, .05);
    k.ball(.21, c.skin, 0, 1.38, 0, 1, 1, 1, 12);
    k.ball(.225, c.hair, 0, 1.45, -.04, 1, .82, 1, 12);
    for (const s of [-1, 1]) k.ball(.028, '#2a2420', s * .075, 1.39, .19, 1, 1, 1, 5);
    k.ball(.03, sh(c.skin, .88), 0, 1.33, .21, 1, 1, 1, 5);
    return [[k, matSolid]];
  }));
  const limb = (key, fn, x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); p.add(make(key, fn)); body.add(p); return p; };
  const legs = [-1, 1].map(s => limb('pl|' + c.pants, () => { const [k] = kits(); k.box(.15, .52, .17, c.pants, 0, -.26, 0, 0, 0, 0, .05); k.box(.16, .1, .25, '#3a2c24', 0, -.55, .03, 0, 0, 0, .04); return [[k, matSolid]]; }, s * .1, .62));
  const arms = [-1, 1].map(s => limb('pa|' + c.shirt + c.skin, () => { const [k] = kits(); k.box(.12, .42, .14, c.shirt, 0, -.19, 0, 0, 0, 0, .05); k.ball(.07, c.skin, 0, -.45, 0, 1, 1, 1, 7); return [[k, matSolid]]; }, s * .28, 1.12));
  root.scale.setScalar(.82);
  return { root, body, legs, arms };
}
function car(k, gl, color, x, z, ry, s = 1) {
  const c = Math.cos(ry), n = Math.sin(ry), P = (lx, ly, lz) => [x + (lx * c + lz * n) * s, ly * s, z + (-lx * n + lz * c) * s];
  const b = (w, h, d, cl, lx, ly, lz, r = .06) => k.box(w * s, h * s, d * s, cl, ...P(lx, ly, lz), 0, ry, 0, r * s);
  b(2.0, .5, .98, color, 0, .45, 0, .14);
  b(1.05, .42, .9, color, -.12, .86, 0, .12);
  b(1.0, .32, .92, '#33424f', -.12, .86, 0, .08);
  b(.08, .1, .2, '#fff6d8', 1.0, .5, .3, .02); b(.08, .1, .2, '#fff6d8', 1.0, .5, -.3, .02);
  b(.06, .08, .2, '#c43a2a', -1.0, .52, .32, .02); b(.06, .08, .2, '#c43a2a', -1.0, .52, -.32, .02);
  for (const wx of [-.62, .62]) for (const wz of [-.47, .47]) { k.cyl(.2 * s, .2 * s, .14 * s, '#2a2a2c', ...P(wx, .2, wz), Math.PI / 2, 0, -ry, 12); k.cyl(.1 * s, .1 * s, .15 * s, '#c9c9c9', ...P(wx, .2, wz), Math.PI / 2, 0, -ry, 8); }
}
export function carModel(color) { return make('car|' + color, () => { const [k, , gl] = kits(); car(k, gl, color, 0, 0, 0); return [[k, matSolid]]; }); }
export function houseQuick(h) { return house(h); }
