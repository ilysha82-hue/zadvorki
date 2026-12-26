// Процедурные модели: дома, грядки, сад, хозяйство, уют, ограды, люди, машины.
// Каждая модель — склеенные куски Kit (один меш на материал), геометрия кэшируется по ключу.
import * as THREE from 'three';
import { houseLights, xmodel } from './newyear.js';
import { snowman } from './snowfun.js';
import { holiday } from './data.js';
import { ghost } from './fest3d.js';
import { highModel } from './models-high.js';
import { patOn } from './atelier3d.js';
import { semaphore, railclock, toytrain } from './rail-items.js';
import { COLORS } from './flowers.js';
import { uTime, Kit, matSolid, matWind, matSolid0, matWind0, srand, rnd, waterize } from './kit.js';
import { PW, PD } from './layout.js';
import { t } from './i18n.js';

export const matWinOff = new THREE.MeshStandardMaterial({ color: '#46566e', roughness: .25 }); // погасшее окно
export const matWin = new THREE.MeshStandardMaterial({ color: '#ffe3a6', emissive: '#ffb64f', emissiveIntensity: .7, roughness: .35 });
export const matGlass = new THREE.MeshStandardMaterial({ color: '#d4eef5', roughness: .05, metalness: .1, transparent: true, opacity: .32, depthWrite: false, side: THREE.DoubleSide });
export const matWater = waterize(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .08, metalness: .1, transparent: true, opacity: .9 }), { scale: 2.4, deep: '#1f6f98', shallow: '#4aaec6' });
export const matLamp = new THREE.MeshStandardMaterial({ color: '#fff1c4', emissive: '#ffcf70', emissiveIntensity: 1.8 });
export const matFire = new THREE.MeshStandardMaterial({ color: '#ff8a2a', emissive: '#ff5a14', emissiveIntensity: 1.2 });
export const matSteam = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .28, depthWrite: false });
const NOSHADOW = new Set([matGlass, matWater, matFire, matSteam]);

const sh = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 2147483646 + 1; };
const cache = new Map();
// на ком и на чём снег не лежит: люди, звери, посевы, дорожки
const NOSNOW = /^(bed|gh|tr|wb|crop|pb|pl|pa|car|bunny|chick|duck|pet|path)\||^sheep|^hi\|bathopen/;
export function make(key, fn) {
  let parts = cache.get(key);
  if (!parts) {
    srand(hash(key));
    parts = fn().filter(([k]) => k.parts.length).map(([k, m]) => [k.geo(), NOSNOW.test(key) ? m === matSolid ? matSolid0 : m === matWind ? matWind0 : m : m]);
    cache.set(key, parts);
  }
  const g = new THREE.Group();
  for (const [geo, m] of parts) { const mesh = new THREE.Mesh(geo, m); mesh.castShadow = !NOSHADOW.has(m); mesh.receiveShadow = true; g.add(mesh); }
  return g;
}
export const kits = () => [new Kit(.05), new Kit(.07), new Kit(0), new Kit(0)]; // твёрдое, листва, окна, стекло/вода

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
export function roof(k, type, w, d, h, color, y0, { x = 0, z = 0, wall = '#f2e4c6', rows = 6 } = {}) {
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
export function win(k, gl, x, y, z, shut, box) {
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
// балкон: плита, перила с балясинами, дверь и цветы; стена в точке (x, z), наружу — вдоль поворота ry
function balcony(k, gl, h, x, y, z, w, d, ry) {
  const c = new Kit(.02), g = new Kit(.0), R = '#fbf6ea';
  c.box(w, .1, d, '#d8d1c3', 0, .05, d / 2, 0, 0, 0, .02); c.box(w + .06, .05, d + .04, R, 0, -.01, d / 2, 0, 0, 0, .01);
  c.box(w, .06, .07, R, 0, .62, d - .04, 0, 0, 0, .015); c.box(w, .04, .05, R, 0, .16, d - .04, 0, 0, 0, 0);
  for (const s of [-1, 1]) { c.box(.07, .06, d, R, s * (w / 2 - .04), .62, d / 2, 0, 0, 0, .015); c.box(.08, .6, .08, R, s * (w / 2 - .04), .38, d - .04, 0, 0, 0, .015); for (let i = 1; i < 4; i++) c.box(.035, .48, .035, R, s * (w / 2 - .04), .38, d * i / 4, 0, 0, 0, 0); }
  const n = Math.round(w / .16); for (let i = 1; i < n; i++) c.box(.035, .48, .035, R, -w / 2 + w * i / n, .38, d - .04, 0, 0, 0, 0);
  c.box(.72, 1.06, .05, R, 0, .63, .02, 0, 0, 0, .015); c.box(.58, .95, .05, h.door, 0, .6, .04, 0, 0, 0, .01); for (const s of [-1, 1]) g.box(.2, .7, .03, '#ffe3a6', s * .13, .66, .065, 0, 0, 0, 0); // двустворчатая дверь
  for (const s of w > 1.6 ? [-1, 1] : [0]) { // ящики с цветами на перилах
    c.box(.6, .15, .15, '#8a5a34', s * w * .27, .52, d + .06, 0, 0, 0, .02);
    for (let i = 0; i < 6; i++) c.ball(.065, i % 2 ? '#5c9a3c' : ['#ef6f8e', '#f6d34a', '#ffffff', '#e8453c'][(i + (s > 0 ? 1 : 0)) % 4], s * w * .27 - .24 + i * .096, .62, d + .07, 1, 1, 1, 6);
  }
  k.addKit(c, x, y, z, ry); gl.addKit(g, x, y, z, ry);
}
// прямая крыша: плита с парапетом; у мансарды — надстройка сзади; terrace — настил, зонт, шезлонги
function flatRoof(k, gl, h, L, W, D, y0, terrace) {
  const w = W + .34, d = D + .34, P = sh(h.roofColor, .8);
  k.box(w, .14, d, '#fbf6ea', 0, y0 + .07, 0, 0, 0, 0, .02); k.box(w - .2, .03, d - .2, terrace ? '#b8854a' : '#a9a59c', 0, y0 + .15, 0, 0, 0, 0, 0);
  for (const s of [-1, 1]) { k.box(w, .2, .12, h.roofColor, 0, y0 + .22, s * (d / 2 - .06), 0, 0, 0, .015); k.box(.12, .2, d, h.roofColor, s * (w / 2 - .06), y0 + .22, 0, 0, 0, 0, .015); k.box(w + .06, .05, .18, P, 0, y0 + .34, s * (d / 2 - .06), 0, 0, 0, .01); k.box(.18, .05, d + .06, P, s * (w / 2 - .06), y0 + .34, 0, 0, 0, 0, .01); }
  if (L === 2) { const x = -W * .2, z = -D * .25; k.box(1.5, .8, .95, h.wall, x, y0 + .5, z, 0, 0, 0, .02); k.box(1.7, .1, 1.15, h.roofColor, x, y0 + .95, z, 0, 0, 0, .02); win(k, gl, x + .3, y0 + .55, z + .47, null, false); k.box(.4, .68, .05, h.door, x - .4, y0 + .5, z + .49, 0, 0, 0, .01); }
  if (!terrace) return;
  for (let i = 0; i < Math.floor((w - .24) / .22); i++) k.box(.2, .025, d - .26, i % 2 ? '#b8854a' : '#a8763f', -w / 2 + .23 + i * .22, y0 + .18, 0, 0, 0, 0, 0);
  for (const sx of [-1, 1]) { k.box(.05, .34, .05, '#fbf6ea', sx * (w / 2 - .06), y0 + .52, d / 2 - .06, 0, 0, 0, 0); k.box(.05, .34, .05, '#fbf6ea', sx * (w / 2 - .06), y0 + .52, -d / 2 + .06, 0, 0, 0, 0); k.box(.05, .05, d - .1, '#fbf6ea', sx * (w / 2 - .06), y0 + .69, 0, 0, 0, 0, 0); }
  for (let i = 1; i < 5; i++) k.box(.04, .34, .04, '#fbf6ea', -w / 2 + w * i / 5, y0 + .52, d / 2 - .06, 0, 0, 0, 0); k.box(w - .1, .05, .05, '#fbf6ea', 0, y0 + .69, d / 2 - .06, 0, 0, 0, 0);
  const ux = W * .1, uz = D * .22; k.cyl(.025, .025, 1.15, '#8a5d31', ux, y0 + .75, uz, 0, 0, 0, 7); // зонт
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.put(new THREE.ConeGeometry(.62, .3, 3, 1, false, a, Math.PI / 4), i % 2 ? '#fff6e6' : '#e8574a', ux, y0 + 1.36, uz); }
  for (const s of [-1, 1]) { k.box(.32, .05, .72, '#fff6e6', ux + s * .42, y0 + .32, uz + .06, 0, 0, 0, .02); k.box(.32, .05, .34, '#3e8fb0', ux + s * .42, y0 + .43, uz - .4, .9, 0, 0, .02); for (const q of [-.22, .3]) k.box(.3, .12, .04, '#8a5d31', ux + s * .42, y0 + .24, uz + q, 0, 0, 0, 0); }
  for (const [x, z] of [[-w / 2 + .3, d / 2 - .32], [w / 2 - .3, d / 2 - .32]]) { k.cyl(.11, .08, .2, '#c0603a', x, y0 + .28, z, 0, 0, 0, 8); k.blob(.18, '#4f8f37', x, y0 + .5, z); }
}
// погреб, дождевая бочка, солнечные панели
function extras(k, h, X, W, D, b, y0, RH, RD, L, flat) {
  if (X.cellar) { const x = -W / 2 - .36; k.box(.62, .22, .96, '#bdb19a', x, .11, -.1, 0, 0, 0, .03); for (const s of [-1, 1]) { k.box(.56, .05, .42, '#8a5d31', x, .27, -.1 + s * .215, 0, 0, .22, .015); for (const q of [-.16, .16]) k.box(.05, .02, .38, '#5f4227', x + q, .3 + q * .22, -.1 + s * .215, 0, 0, .22, 0); k.ball(.03, '#3a3d40', x - .14, .28, -.1 + s * .07, 1, 1, 1, 6); } }
  if (X.rain) { const x = W / 2 + .3, z = D / 2 - .28; k.cyl(.2, .17, .56, '#8a5d31', x, .34, z, 0, 0, 0, 12); for (const y of [.18, .5]) k.cyl(.205, .205, .05, '#59616a', x, y, z, 0, 0, 0, 12); k.cyl(.16, .16, .02, '#5fbfcc', x, .62, z, 0, 0, 0, 12); k.box(.07, y0 - .75, .07, '#e9e6de', W / 2 + .08, .75 + (y0 - .75) / 2, z, 0, 0, 0, .01); k.box(.28, .06, .06, '#e9e6de', W / 2 + .2, .76, z, 0, 0, .25, .01); }
  if (X.solar) {
    const panel = (x, y, z, w, d, a) => { const c = new Kit(.0); c.box(w, .05, d, '#e8ebee', 0, 0, 0, 0, 0, 0, .01); c.box(w - .06, .03, d - .06, '#1d3f7a', 0, .03, 0, 0, 0, 0, 0); for (let i = 1; i < 3; i++) c.box(.015, .01, d - .06, '#7fa3d8', -w / 2 + w * i / 3, .047, 0, 0, 0, 0, 0); for (let i = 1; i < 4; i++) c.box(w - .06, .01, .015, '#7fa3d8', 0, .047, -d / 2 + d * i / 4, 0, 0, 0, 0); k.addKit(c, x, y, z, 0, a); };
    if (flat) for (const x of L === 2 ? [W * .24] : [-W * .2, W * .12]) { panel(x, y0 + .46, -D * .28, .85, .7, .5); for (const s of [-1, 1]) k.box(.04, .4, .04, '#8b9096', x + s * .35, y0 + .34, -D * .28 - .22, 0, 0, 0, 0); }
    else { const a = Math.atan(RH / (RD / 2)), hip = h.roof === 'hip', t = hip ? .64 : .5, x = hip ? .78 : W * .36; for (const s of [-1, 1]) panel(s * x, y0 + RH * (1 - t) + .07, RD / 2 * t + .03, hip ? .6 : .72, hip ? .7 : .95, a); }
  }
}
function houseInto(k, gl, h) {
  const X = h.ext || {}, flat = h.roof === 'flat', bal = X.balcony && (h.level || 1) >= 3;
  const L = h.level || 1, W = L > 1 ? 3.3 : 3.0, D = L > 1 ? 2.5 : 2.3, H = L === 3 ? 2.75 : 1.5, b = .24, fz = D / 2;
  k.box(W + .24, b, D + .24, '#bdb19a', 0, b / 2, 0, 0, 0, 0, .04);
  k.box(W, H, D, h.wall, 0, b + H / 2, 0, 0, 0, 0, .03);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(.13, H, .13, '#fbf6ea', sx * W / 2, b + H / 2, sz * D / 2, 0, 0, 0, .03);
  if (L === 3) k.box(W + .05, .1, D + .05, '#fbf6ea', 0, b + 1.36, 0, 0, 0, 0, .02);
  const floors = L === 3 ? [b + .78, b + 2.1] : [b + H * .56];
  floors.forEach((y, fi) => { for (const x of fi === 0 ? [-W * .31, W * .31] : bal ? [-W * .36, W * .36] : [-W * .31, 0, W * .31]) win(k, gl, x, y, fz, h.shutters, fi === 0); });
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
  for (const s of [-1, 1]) k.box(.08, bal ? 1.3 : 1.1, .08, '#fbf6ea', s * (bal ? .78 : .46), b + (bal ? .65 : .55), fz + (bal ? .68 : .55), 0, 0, 0, .02);
  if (bal) balcony(k, gl, h, 0, b + 1.36, fz, 1.8, .8, 0);
  else { const pk = new Kit(.02); roof(pk, 'gable', .82, 1.22, .42, h.roofColor, 0, { wall: h.wall, rows: 3 }); k.addKit(pk, 0, b + 1.1, fz + .42, Math.PI / 2); }
  if (X.balcony2 && L >= 3) balcony(k, gl, h, W / 2, b + 1.36, 0, 1.4, .62, Math.PI / 2);
  // крыша
  const y0 = b + H, RW = W + .55, RD = D + .62, RH = L === 3 ? 1.05 : h.roof === 'hip' ? 1.15 : 1.25;
  if (flat) flatRoof(k, gl, h, L, W, D, y0, !!X.terrace); else roof(k, h.roof, RW, RD, RH, h.roofColor, y0, { wall: h.wall, rows: 6 });
  extras(k, h, X, W, D, b, y0, RH, RD, L, flat);
  if (L === 2 && !flat) { // мансардное окно
    const dz = RD * .22, dy = y0 + RH * .42;
    k.box(.78, .62, .7, h.wall, 0, dy + .1, dz, 0, 0, 0, .02);
    win(k, gl, 0, dy + .12, dz + .35, null, false);
    const dk = new Kit(.02); roof(dk, 'gable', .62, .96, .38, h.roofColor, 0, { wall: h.wall, rows: 2 });
    k.addKit(dk, 0, dy + .41, dz + .02, Math.PI / 2);
  }
  const chx = flat ? W * .4 : -W * .27, chy = flat ? y0 + .55 : y0 + RH * .55, chz = flat ? -D * .36 : -D * .14;
  k.box(.34, 1.0, .34, '#b9674a', chx, chy, chz, 0, 0, 0, .02); k.box(.42, .1, .42, '#8e4a35', chx, chy + .52, chz, 0, 0, 0, .02);
  // антенна
  const ax = flat ? -W * .38 : W * .22, ay = flat ? y0 + (L === 2 ? .95 : .1) : y0 + RH;
  k.cyl(.022, .022, .8, '#f1f1ee', ax, ay + .4, 0, 0, 0, 0, 6);
  for (let i = 0; i < 3; i++) k.box(.55 - i * .1, .03, .03, '#f1f1ee', ax, ay + .5 + i * .14, 0, 0, 0, 0, 0);
  for (let i = 0; i < 4; i++) k.box(.025, .14, .025, '#f1f1ee', ax - .2 + i * .13, ay + .56, 0, 0, 0, 0, 0);
  // кусты у крыльца
  for (const s of [-1, 1]) { k.blob(.28, '#4f8f37', s * (W / 2 - .05), .26, fz + .42); k.blob(.2, '#5c9e3f', s * (W / 2 + .3), .2, fz + .25); }
}
export function house(h) {
  const g = make('house|' + [h.roof, h.roofColor, h.wall, h.door, h.shutters, h.level, Object.keys(h.ext || {}).sort().join('+')].join(), () => {
    const [k, , gl] = kits(); houseInto(k, gl, h); return [[k, matSolid], [gl, matWin]];
  });
  if (h.ext?.garland) g.add(houseLights(h));
  return g;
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
    case 'corn':
      w.cyl(.022, .03, 1 * s, '#6fa53a', x, y + .5 * s, z, 0, 0, 0, 6);
      for (let a = 0; a < 6; a++) w.leaf(.42 * s, .1, a % 2 ? '#5f9a3a' : '#78b045', x, y + (.15 + a * .12) * s, z, -.7, a0 + a * 2.4, 0);
      if (st >= 2) for (let j = 0; j < (st === 3 ? 2 : 1); j++) { const a = a0 + j * 3; k.cyl(.035, .05, .24 * s, st === 3 ? '#f7cf3a' : '#a9c95a', x + Math.cos(a) * .08, y + (.5 + j * .16) * s, z + Math.sin(a) * .08, Math.sin(a) * .35, 0, -Math.cos(a) * .35, 8); }
      w.cone(.04, .16 * s, '#d9b85a', x, y + 1.05 * s, z, 0, 0, 0, 5);
      break;
    case 'watermelon':
      for (let a = 0; a < 4; a++) w.leaf(.3 * s, .22, '#5a9a48', x, y, z, -1.2, a0 + a * 1.6, 0);
      if (st >= 2) { const r = st === 3 ? .2 : .11; k.ball(r, st === 3 ? '#2f7a3a' : '#7fae5a', x, y + r * .85, z, 1.15, 1, 1, 12); if (st === 3) for (let j = 0; j < 5; j++) k.torus(r * 1.0, .013, '#a9d07a', x, y + r * .85, z, 0, j * .63, 0); }
      break;
    case 'pepper':
      w.cyl(.018, .022, .5 * s, '#5f8a3a', x, y + .25 * s, z, 0, 0, 0, 5); w.blob(.18 * s, '#4c8f3a', x, y + .42 * s, z, 1.1, 1, 1.1);
      if (st === 3) for (let j = 0; j < 4; j++) { const a = a0 + j * 1.6; k.ball(.06, ['#e2402c', '#f7c12a', '#3f9a3a', '#e2402c'][j], x + Math.cos(a) * .17, y + .3 + (j % 2) * .16, z + Math.sin(a) * .17, 1, 1.45, 1, 8); }
      break;
    case 'pineapple':
      for (let a = 0; a < 7; a++) w.leaf(.42 * s, .07, '#5a9a6a', x, y, z, -.75, a0 + a * .9, 0);
      if (st >= 2) { k.ball(.12 * s, st === 3 ? '#eaa52a' : '#a8b04a', x, y + .27 * s, z, 1, 1.5, 1, 9); for (let a = 0; a < 6; a++) w.leaf(.2 * s, .05, '#3f8a4a', x, y + .42 * s, z, -.35, a0 + a * 1.05, 0); }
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
// одно спелое растение — для иконки семян
export function cropPlant(crop) {
  return make('crop|' + crop, () => { const [k, w] = kits(); plant(k, w, crop, 3, 0, 0, 0); return [[k, matSolid], [w, matWind]]; });
}
export function bed(crop, stage) {
  return make(`bed|${crop}|${stage}`, () => { const [k, w] = kits(); bedInto(k, w, crop, stage); return [[k, matSolid], [w, matWind]]; });
}
export function greenhouse(crop, stage) {
  return make(`gh|${crop}|${stage}`, () => {
    const [k, w, , g] = kits();
    k.box(1.96, .12, 1.96, '#cfc6b4', 0, .06, 0, 0, 0, 0, .03);
    const H = 1.05, hw = .92, y0 = .12;
    for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) k.box(.06, H, .06, '#f6f6f2', sx * hw, y0 + H / 2, sz * hw, 0, 0, 0, .01);
    for (const sz of [-1, 0, 1]) for (const sx of [-1, 1]) k.box(.06, H, .06, '#f6f6f2', sx * hw, y0 + H / 2, sz * hw, 0, 0, 0, .01);
    for (const s of [-1, 1]) { k.box(hw * 2, .07, .07, '#f6f6f2', 0, y0 + H, s * hw, 0, 0, 0, .01); k.box(.07, .07, hw * 2, '#f6f6f2', s * hw, y0 + H, 0, 0, 0, 0, .01); k.box(hw * 2, .05, .05, '#f6f6f2', 0, y0 + H * .5, s * hw, 0, 0, 0, 0); }
    for (const s of [-1, 1]) { g.box(.02, H, hw * 2, '#d4eef5', s * hw, y0 + H / 2, 0, 0, 0, 0, 0); g.box(hw * 2, H, .02, '#d4eef5', 0, y0 + H / 2, s * hw, 0, 0, 0, 0); }
    const yr = y0 + H, RH = .7;
    g.put(roofGeo('gable', hw * 2 + .1, hw * 2 + .1, RH), '#d4eef5', 0, yr, 0, 0, Math.PI / 2, 0);
    g.put(roofGeo('gable', hw * 2 + .1, hw * 2 + .1, RH, true), '#d4eef5', 0, yr, 0, 0, Math.PI / 2, 0);
    for (const z of [-hw, 0, hw]) for (const s of [-1, 1]) k.beam([s * (hw + .05), yr, z], [0, yr + RH, z], .05, '#f6f6f2');
    k.box(.07, .07, hw * 2 + .1, '#f6f6f2', 0, yr + RH, 0, 0, 0, 0, .01);
    k.box(.42, .85, .03, '#e8e8e2', 0, y0 + .43, hw + .02, 0, 0, 0, .01); k.ball(.025, '#d8b04a', .14, y0 + .45, hw + .05, 1, 1, 1, 5);
    const bk = new Kit(.05), bw = new Kit(.07); bedInto(bk, bw, crop, stage, 1.7);
    k.addKit(bk, 0, y0, 0); w.addKit(bw, 0, y0, 0);
    return [[k, matSolid], [w, matWind], [g, matGlass]];
  });
}
// шпалера: грядка с решёткой посередине, вьющиеся по обе стороны
export function trellis(crop, stage) {
  return make(`tr|${crop}|${stage}`, () => {
    const [k, w] = kits();
    bedInto(k, w, null, 0);
    const wood = '#b98a55', H = 1.75;
    for (const x of [-.8, 0, .8]) k.box(.08, H, .08, '#8a6440', x, .2 + H / 2, 0, 0, 0, 0, .02);
    for (let i = 1; i <= 4; i++) k.box(1.7, .04, .04, wood, 0, .2 + i * H / 4.4, 0, 0, 0, 0, 0);
    for (let i = 0; i < 7; i++) { const x = -.72 + i * .24; k.beam([x - .12, .35, 0], [x + .12, .2 + H * .95, 0], .03, wood); k.beam([x + .12, .35, 0], [x - .12, .2 + H * .95, 0], .03, wood); }
    k.box(1.85, .07, .1, '#8a6440', 0, .2 + H, 0, 0, 0, 0, .02);
    if (crop && stage > 0) {
      const top = .3 + (stage === 1 ? .45 : stage === 2 ? 1.0 : 1.5), gr = /grape$/.test(crop), leafC = gr ? '#5f9a3a' : '#5fa83a';
      for (const sz of [-1, 1]) for (let i = 0; i < 6; i++) {
        const x = -.75 + i * .3;
        w.cyl(.012, .012, top - .25, '#6a8a3a', x, .25 + (top - .25) / 2, sz * .07, 0, 0, (i % 2 - .5) * .15, 4);
        for (let y = .4; y < top; y += .22) w.leaf(gr ? .22 : .17, gr ? .22 : .15, leafC, x + (rnd() - .5) * .15, y, sz * .07, sz * -1.2, sz > 0 ? 0 : Math.PI, (rnd() - .5) * 1.5);
        if (stage === 3) {
          const y = .55 + rnd() * (top - .7);
          if (crop === 'cucumber') k.cyl(.035, .03, .2, '#3f7f2a', x + .05, y, sz * .14, 0, 0, .15, 7);
          else if (crop === 'kiwi') { for (const [dx, dy] of [[0, 0], [.09, -.05], [.02, -.12]]) k.ball(.05, '#8a6a3a', x + dx, y + dy, sz * .14, 1, 1.25, 1, 7); }
          else if (crop === 'peas') { k.box(.05, .17, .03, '#8bc34a', x + .05, y, sz * .13, 0, 0, .2, .02); k.box(.05, .15, .03, '#8bc34a', x - .07, y + .2, sz * .13, 0, 0, -.2, .02); }
          else for (let j = 0; j < 7; j++) k.ball(.035, crop === 'goldgrape' ? '#ffc21a' : crop === 'whitegrape' ? '#cfe06a' : '#5b2a6e', x + (j % 3 - 1) * .04, y - Math.floor(j / 3) * .05, sz * .15, 1, 1, 1, 5);
        }
      }
    }
    return [[k, matSolid], [w, matWind]];
  });
}
// мокрая грядка: залитая водой, для риса и лотоса
export function wetbed(crop, stage) {
  return make(`wb|${crop}|${stage}`, () => {
    const [k, w, , g] = kits();
    for (const s of [-1, 1]) { k.box(1.9, .3, .14, '#7b5534', 0, .15, s * .88, 0, 0, 0, .03); k.box(.14, .3, 1.9, '#7b5534', s * .88, .15, 0, 0, 0, 0, .03); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(.17, .36, .17, '#6a4a2c', sx * .88, .18, sz * .88, 0, 0, 0, .03);
    k.box(1.65, .1, 1.65, '#3e3226', 0, .06, 0, 0, 0, 0, .01);
    g.box(1.64, .03, 1.64, '#4aa9c4', 0, .24, 0, 0, 0, 0, 0);
    for (let i = 0; i < 5; i++) k.ball(.07, '#9f998d', -.7 + rnd() * 1.4, .12, rnd() > .5 ? .72 : -.72, 1.3, .6, 1, 6);
    if (crop && stage > 0) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const x = -.5 + j * .5, z = -.5 + i * .5, s = stage === 1 ? .45 : stage === 2 ? .75 : 1;
      if (crop === 'rice') {
        const c = stage === 3 ? '#d9c25a' : '#7fb848';
        for (let n = 0; n < 6; n++) { const a = n * 1.05 + rnd(); w.cyl(.008, .012, .7 * s, c, x + Math.cos(a) * .05, .25 + .35 * s, z + Math.sin(a) * .05, Math.cos(a) * .25, 0, Math.sin(a) * .25, 3); }
        if (stage === 3) for (let n = 0; n < 4; n++) { const a = n * 1.6 + rnd(); w.ball(.03, '#e3c96a', x + Math.cos(a) * .17, .88, z + Math.sin(a) * .17, 1, 2.2, 1, 5); }
      } else {
        w.cyl(.17 * s, .17 * s, .015, '#4f9a3a', x + .06, .265, z - .05, 0, 0, 0, 10);
        w.cyl(.12 * s, .12 * s, .015, '#5fa843', x - .1, .265, z + .08, 0, 0, 0, 9);
        if (stage >= 2) w.cyl(.012, .012, .3, '#5f9a3a', x, .4, z, 0, 0, 0, 4);
        if (stage === 2) w.cone(.05, .14, '#f2a6c2', x, .6, z, 0, 0, 0, 6);
        if (stage === 3) { for (let n = 0; n < 7; n++) w.leaf(.16, .1, n % 2 ? '#f6b8cf' : '#f08ab0', x, .55, z, -.6, n * .9, 0); k.cyl(.045, .04, .04, '#f3cf3a', x, .58, z, 0, 0, 0, 8); }
      }
    }
    return [[k, matSolid], [w, matWind], [g, matWater]];
  });
}

// ---------- сад ----------
const LEAF = { apple: '#6fae35', cherry: '#5d9f37', pear: '#82b23c', plum: '#5f9440', peach: '#8bb84a' };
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
    const fc = { apple: '#e23d2f', cherry: '#b3122b', pear: '#dccf4a', plum: '#6a3f9a', peach: '#f59a5a' }[type];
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
// овчарня 3×2: дощатый хлев с соломенной крышей, загон, сено; ripe — корзина с шерстью
export function sheepfold(ripe) {
  return make('sheepfold|' + ripe, () => {
    const [k, w] = kits(), WD = '#a8743f', WD2 = '#946234';
    k.box(1.5, .14, 1.5, '#8f8a80', -.7, .07, -.15, 0, 0, 0, .02);
    for (let i = 0; i < 7; i++) k.box(.2, 1.15, 1.4, i % 2 ? WD : WD2, -1.3 + i * .2, .72, -.15, 0, 0, 0, .01);
    k.box(.5, .8, .05, '#4a3424', -.7, .55, .56, 0, 0, 0, .02); k.box(.06, .9, .06, '#d9c9a8', -.7, .55, .6, 0, 0, Math.atan2(.5, .8), 0); k.box(.06, .9, .06, '#d9c9a8', -.7, .55, .6, 0, 0, -Math.atan2(.5, .8), 0); // ворота с крестом
    k.box(.3, .22, .05, '#3a2a20', -.7, 1.12, .56, 0, 0, 0, .01);
    roof(k, 'gable', 1.75, 1.75, .75, '#d9b35a', 1.29, { x: -.7, z: -.15, wall: WD, rows: 4 }); // солома
    const px0 = .05, px1 = 1.42, pz0 = -.9, pz1 = .9; // загон: жерди
    for (const [x, z] of [[px0, pz0], [px1, pz0], [px1, pz1], [px0, pz1], [(px0 + px1) / 2, pz0], [(px0 + px1) / 2, pz1], [px1, 0]]) k.box(.09, .62, .09, '#7a5232', x, .31, z, 0, 0, 0, .01);
    for (const y of [.25, .5]) { k.box(px1 - px0, .05, .05, '#b8854a', (px0 + px1) / 2, y, pz0, 0, 0, 0, .01); k.box(.05, .05, pz1 - pz0, '#b8854a', px1, y, 0, 0, 0, 0, .01); k.box((px1 - px0) * .45, .05, .05, '#b8854a', px0 + (px1 - px0) * .22, y, pz1, 0, 0, 0, .01); }
    k.box(.5, .32, .36, '#e3c25e', .45, .16, -.55, 0, .2, 0, .06); k.box(.48, .03, .37, '#c9a544', .45, .2, -.55, 0, .2, 0, 0); // сено
    k.box(.6, .16, .24, '#8a5a34', 1.0, .14, -.6, 0, 0, 0, .02); k.box(.52, .05, .18, '#d8c070', 1.0, .22, -.6, 0, 0, 0, .01); // кормушка
    k.ball(.2, '#f4f0e6', .85, .32, .25, 1.25, .9, 1, 8); for (let i = 0; i < 5; i++) k.ball(.1, '#fbf8f0', .72 + i * .07, .44, .2 + (i % 2) * .1, 1, 1, 1, 6); // овца в загоне
    k.ball(.09, '#3a3430', 1.12, .36, .3, 1.1, 1, 1, 7); for (const [x, z] of [[.72, .15], [.72, .35], [.98, .15], [.98, .35]]) k.box(.05, .18, .05, '#3a3430', x, .09, z, 0, 0, 0, 0);
    w.blob(.16, '#6aa640', 1.35, .12, -.95); w.blob(.12, '#5c9a3c', -1.45, .1, .7);
    if (ripe) { k.cyl(.2, .16, .2, '#b8874a', .35, .1, .55, 0, 0, 0, 10); for (let i = 0; i < 4; i++) k.ball(.09, '#fbf8f0', .3 + (i % 2) * .1, .25, .5 + (i > 1 ? .1 : 0), 1, .8, 1, 7); }
    return [[k, matSolid], [w, matWind]];
  });
}
// овца, что бродит у овчарни
export function sheep() {
  return make('sheep', () => {
    const [k] = kits();
    k.ball(.2, '#f4f0e6', 0, .3, 0, 1, .85, 1.3, 8);
    for (let i = 0; i < 6; i++) k.ball(.1, '#fbf8f0', (i % 2 - .5) * .16, .42, -.18 + Math.floor(i / 2) * .16, 1, 1, 1, 6);
    k.ball(.09, '#3a3430', 0, .36, .28, 1, 1, 1.2, 7); for (const s of [-1, 1]) k.ball(.035, '#3a3430', s * .09, .4, .25, 1.4, .6, 1, 5);
    for (const [x, z] of [[-.09, -.14], [.09, -.14], [-.09, .14], [.09, .14]]) k.box(.05, .18, .05, '#3a3430', x, .09, z, 0, 0, 0, 0);
    return [[k, matSolid]];
  });
}
// винодельня 3×3: каменный низ, фахверк, бочки у входа, ящики винограда; ripe — бутылки на столе
export function winery(ripe) {
  return make('winery|' + ripe, () => {
    const [k, w, win] = kits(), ST = '#c9bfae', TB = '#6b4a33';
    k.box(2.5, .9, 1.9, ST, 0, .45, -.35, 0, 0, 0, .04);
    for (let i = 0; i < 18; i++) k.box(.36, .2, .04, i % 3 ? '#b8ad9a' : '#d6cdbd', -1.05 + (i % 6) * .42 - (Math.floor(i / 6) % 2) * .2, .2 + Math.floor(i / 6) * .26, .61, 0, 0, 0, .02); // камни фасада
    k.box(2.5, 1.0, 1.9, '#f2e4c6', 0, 1.4, -.35, 0, 0, 0, .02);
    for (const x of [-1.2, -.4, .4, 1.2]) k.box(.09, 1.0, .05, TB, x, 1.4, .62, 0, 0, 0, 0); // фахверк
    k.box(2.52, .09, .05, TB, 0, .93, .62, 0, 0, 0, 0); k.box(2.52, .09, .05, TB, 0, 1.87, .62, 0, 0, 0, 0);
    for (const s of [-1, 1]) k.beam([s * .4, .95, .63], [s * 1.2, 1.85, .63], .05, TB);
    roof(k, 'gable', 2.8, 2.3, 1.0, '#a8442f', 1.9, { z: -.35, wall: '#f2e4c6', rows: 5 });
    k.box(.66, .95, .06, '#5a3a22', 0, .48, .63, 0, 0, 0, .02); k.cyl(.33, .33, .06, '#5a3a22', 0, .95, .63, Math.PI / 2, 0, 0, 12); // арочная дверь
    for (let i = 0; i < 3; i++) k.box(.03, .9, .065, '#3f2817', -.2 + i * .2, .5, .64, 0, 0, 0, 0);
    for (const x of [-.8, .8]) { win.box(.42, .42, .04, '#bfe3f0', x, 1.42, .63, 0, 0, 0, 0); k.box(.5, .06, .1, TB, x, 1.2, .66, 0, 0, 0, .01); }
    k.box(.6, .34, .05, '#2f2420', 0, 1.62, .66, 0, 0, 0, .02); for (let i = 0; i < 6; i++) k.ball(.045, '#9a5ab0', (i % 3 - 1) * .07 + (i > 2 ? .035 : 0), 1.68 - Math.floor(i / 3) * .08, .69, 1, 1, 1, 5); // вывеска-гроздь
    const barrel = (x, z, y = 0, lie = false) => { // бочка: стоя или лёжа (ось по z)
      const cy = y + .27;
      k.cyl(.26, .26, .52, '#9a6438', x, cy, z, lie ? Math.PI / 2 : 0, 0, 0, 12);
      for (const t of [-.17, .17]) k.torus(.27, .022, '#4a4440', x, lie ? cy : cy + t, lie ? z + t : z, lie ? 0 : Math.PI / 2, 0, 0);
    };
    barrel(-1.0, 1.0, 0, true); barrel(-.45, 1.0, 0, true); barrel(-.72, 1.0, .45, true); barrel(1.15, .95);
    for (const [x, z] of [[.55, 1.05], [.75, .78]]) { k.box(.4, .2, .3, '#b8854a', x, .1, z, 0, .2, 0, .02); for (let i = 0; i < 6; i++) k.ball(.06, i % 2 ? '#6a2f7a' : '#8a4a9a', x - .12 + (i % 3) * .12, .22, z - .05 + (i > 2 ? .1 : 0), 1, 1, 1, 5); } // ящики винограда
    w.blob(.2, '#4f8f37', 1.3, .25, -1.2); w.blob(.16, '#5c9a3c', -1.35, .2, -1.25);
    if (ripe) { k.box(.5, .05, .35, '#7a5232', .1, .5, 1.25, 0, 0, 0, .01); for (const s of [-1, 1]) k.box(.05, .5, .3, '#6b4a2e', .1 + s * .2, .25, 1.25, 0, 0, 0, 0); for (let i = 0; i < 3; i++) { const x = -.04 + i * .14; k.cyl(.04, .04, .2, '#3a5a2a', x, .63, 1.25, 0, 0, 0, 7); k.cyl(.014, .02, .08, '#3a5a2a', x, .77, 1.25, 0, 0, 0, 5); k.box(.05, .05, .01, '#f2e4c6', x, .62, 1.295, 0, 0, 0, 0); } }
    return [[k, matSolid], [w, matWind], [win, matGlass]];
  });
}
// кузница: навес на столбах, каменный горн с трубой и углями, наковальня на колоде, мехи, бочка, инструменты; ripe — слитки на столе
export function smithy(ripe) {
  return make('smithy|' + ripe, () => {
    const [k] = kits(), f = new Kit(0), ST = ['#8f8a84', '#a39c93', '#7d7872'], TB = '#6b4a33', IR = '#3d4248';
    k.box(2.7, .1, 2.5, '#8b8378', 0, .05, 0, 0, 0, 0, .03); for (let i = 0; i < 20; i++) k.box(.48, .03, .55, ST[(i * 7) % 3], -1.06 + (i % 5) * .53, .1, -.93 + Math.floor(i / 5) * .62, 0, 0, 0, .02);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) k.box(.36, .25, .22, ST[(i * 5 + j * 3) % 3], -1.1 + i * .365 + (j % 2 ? .05 : -.04), .24 + j * .27, -1.08, 0, 0, 0, .04); // задняя стена
    for (const x of [-1.2, 1.2]) { k.box(.15, 1.75, .15, TB, x, .95, -.42, 0, 0, 0, .02); k.box(.24, .16, .24, ST[0], x, .16, -.42, 0, 0, 0, .03); k.beam([x, 1.4, -.42], [x * .7, 1.78, -.42], .08, TB); }
    k.box(2.6, .13, .13, TB, 0, 1.84, -.42, 0, 0, 0, .02);
    roof(k, 'gable', 2.9, 1.25, .5, '#5d6b7a', 1.88, { z: -.8, wall: '#8a5f3c', rows: 3 }); // навес только над задней половиной — горн виден сверху
    k.box(.46, 1.3, .46, ST[0], -.72, 2.4, -.95, 0, 0, 0, .04); for (let i = 0; i < 3; i++) k.box(.5, .04, .5, ST[2], -.72, 2.1 + i * .33, -.95, 0, 0, 0, 0); k.box(.58, .14, .58, ST[1], -.72, 3.05, -.95, 0, 0, 0, .03); k.box(.34, .03, .34, '#2b2320', -.72, 3.13, -.95, 0, 0, 0, 0);
    k.box(1.05, .66, .95, ST[0], -.72, .43, .05, 0, 0, 0, .04); for (let i = 0; i < 6; i++) k.box(.32, .2, .06, ST[i % 3], -1.06 + (i % 3) * .34, .28 + Math.floor(i / 3) * .24, .53, 0, 0, 0, .03); // горн
    for (const [x, z, w, d] of [[-.72, .48, 1.07, .12], [-.72, -.38, 1.07, .12], [-1.2, .05, .12, .9], [-.24, .05, .12, .9]]) k.box(w, .14, d, ST[1], x, .81, z, 0, 0, 0, .03);
    k.box(.86, .06, .76, '#241f1d', -.72, .77, .05, 0, 0, 0, 0); for (let i = 0; i < 24; i++) (i % 4 ? f : k).ball(.078, i % 4 ? '#ff8a2a' : '#2b2320', -1.05 + (i % 6) * .132, .82 + (i % 2) * .025, -.22 + Math.floor(i / 6) * .18, 1, .8, 1, 6);
    f.cone(.13, .36, '#ff8a2a', -.74, 1.02, .02, 0, 0, 0, 7); f.cone(.08, .25, '#ffb03a', -.55, .98, .12, 0, 0, .1, 6); f.cone(.07, .22, '#ffb03a', -.92, .97, .1, 0, 0, -.1, 6);
    k.box(.3, .06, .07, '#59616a', -.28, .93, .2, 0, .25, .06, .01); f.box(.2, .062, .072, '#ff9a3a', -.5, .915, .255, 0, .25, .06, .01); // заготовка в углях
    k.box(.52, .09, .34, '#7a4a2a', .17, .74, -.12, 0, 0, .18, .03); k.box(.46, .22, .3, '#4a2f22', .17, .6, -.12, 0, 0, .1, .06); k.box(.5, .08, .34, '#7a4a2a', .17, .46, -.12, 0, 0, 0, .03); k.cone(.06, .24, IR, -.14, .62, -.12, 0, 0, Math.PI / 2, 8); for (const z of [-.24, 0]) k.box(.42, .36, .05, TB, .17, .25, z, 0, 0, 0, .01); // мехи
    k.cyl(.26, .3, .42, '#8a5f3a', .3, .3, .75, 0, 0, 0, 12); k.cyl(.27, .27, .04, '#b98a5a', .3, .51, .75, 0, 0, 0, 12); k.torus(.28, .02, IR, .3, .38, .75, Math.PI / 2); // наковальня на колоде
    k.box(.3, .08, .2, IR, .3, .57, .75, 0, 0, 0, .02); k.box(.17, .12, .14, IR, .3, .66, .75, 0, 0, 0, .02); k.box(.5, .12, .22, '#6d7680', .32, .77, .75, 0, 0, 0, .02); k.cone(.1, .3, '#6d7680', -.08, .78, .75, 0, 0, Math.PI / 2, 10); f.box(.24, .035, .06, '#ff9a3a', .3, .85, .75, 0, .2, 0, .01);
    k.cyl(.035, .035, .4, '#9a6a3c', .5, .87, .8, Math.PI / 2, 0, .5, 6); k.box(.1, .1, .2, IR, .42, .89, .64, 0, .5, 0, .02); // молот на наковальне
    k.cyl(.2, .18, .5, '#9a6438', 1.08, .35, .85, 0, 0, 0, 12); for (const y of [.22, .48]) k.torus(.2, .02, IR, 1.08, y, .85, Math.PI / 2); k.cyl(.17, .17, .02, '#4d8ac9', 1.08, .59, .85, 0, 0, 0, 12); // бочка с водой
    k.box(.66, .07, .5, '#8a5f3a', .92, .62, .1, 0, 0, 0, .02); for (const [x, z] of [[.64, -.1], [1.2, -.1], [.64, .3], [1.2, .3]]) k.box(.07, .5, .07, TB, x, .36, z, 0, 0, 0, 0);
    if (ripe) for (let i = 0; i < 5; i++) k.box(.2, .08, .1, ['#e8763a', '#9fb4cc', '#ffcc33'][i % 3], .72 + (i % 3) * .2 + (i > 2 ? .1 : 0), .7 + (i > 2 ? .08 : 0), .1, 0, .1 * i, 0, .02);
    else { k.box(.05, .03, .4, '#9a6a3c', .78, .67, .1, 0, .3, 0, .01); k.torus(.08, .02, '#8b9399', 1.05, .67, .1, Math.PI / 2); }
    for (const s of [-1, 1]) k.beam([s * .1, 1.78, -.33], [s * .13, 2.02, -.33], .045, '#d8b25a'); k.torus(.115, .032, '#d8b25a', 0, 1.76, -.33, 0, 0, 0); // подкова над входом
    return [[k, matSolid], [f, matFire]];
  });
}
// питомец: [тело, светлое, тёмное, масштаб]; ноги и хвост — отдельно, чтобы бегал и вилял
const PET = { cat: ['#8f8a86', '#f4f0e8', '#5d5956', .8], dog: ['#c98a4a', '#f6ead2', '#7a4a26', 1], raccoon: ['#8d9094', '#e9e9e6', '#33353a', .88], fox: ['#e2702c', '#fbf3e6', '#3a2a24', .95], deer: ['#b5793f', '#f6ead2', '#5a3a22', 1.12] };
// инструмент в руке жителя за работой
export function npcTool(kind) {
  const o = make('pet|tool|' + kind, () => {
    const [k] = kits();
    if (kind === 'hammer') { k.cyl(.018, .02, .34, '#8a5d31', 0, 0, .12, Math.PI / 2, 0, 0, 7); k.box(.07, .16, .08, '#6b7178', 0, 0, .29, 0, 0, 0, .015); }
    else if (kind === 'pick') { k.cyl(.02, .024, .62, '#8a5d31', 0, 0, .2, Math.PI / 2, 0, 0, 7); for (const s of [-1, 1]) k.cone(.035, .26, '#6b7178', 0, s * .13, .5 - .03, s < 0 ? Math.PI : 0, 0, 0, 6); }
    else if (kind === 'broom') { k.cyl(.018, .018, 1, '#a8763f', 0, -.12, 0, 0, 0, 0, 7); for (let i = 0; i < 9; i++) k.cyl(.014, .034, .26, i % 2 ? '#c89a4a' : '#b0803a', (i % 3 - 1) * .045, -.66, (Math.floor(i / 3) - 1) * .03, 0, 0, 0, 5); }
    else if (kind === 'can') { const C = '#4f9a6a'; k.cyl(.12, .13, .22, C, 0, -.08, .04, 0, 0, 0, 12); k.cyl(.025, .035, .3, C, 0, -.02, .24, .9, 0, 0, 7); k.cyl(.06, .03, .05, '#3d7d55', 0, .08, .36, .9, 0, 0, 9); k.torus(.1, .016, '#3d7d55', 0, .05, .02, 0, Math.PI / 2, 0); }
    else { k.cyl(.008, .02, 1.7, '#7a5232', 0, -.42, .56, Math.PI / 2 + .65, 0, 0, 7); k.cyl(.004, .004, 1.7, '#e8eef2', 0, -1.27, .46, 1.15, 0, 0, 4); }
    return [[k, matSolid]];
  });
  o.position.set(0, -.45, 0); return o;
}
// попугай: летит за хозяином, машет крыльями
function parrot(gull) {
  const g = new THREE.Group(), P = (n, f) => { const o = make((gull ? 'pet|gull|' : 'pet|parrot|') + n, () => { const [k] = kits(); f(k); return [[k, matSolid]]; }); g.add(o); return o; }, [R, B, Y] = gull ? ['#fbfaf6', '#5c6670', '#b9c2ca'] : ['#d8342c', '#2f74c8', '#f4c234'];
  const body = P('body', k => {
    k.ball(.12, R, 0, .3, 0, .9, 1.35, .95, 13); k.ball(.105, R, 0, .5, .035, 1, 1, 1, 12); for (const s of [-1, 1]) { k.ball(.045, '#fbf6ea', s * .06, .51, .09, .8, 1, .8, 8); k.ball(.017, '#14161a', s * .077, .52, .122, 1, 1, .7, 6); }
    k.cone(.04, gull ? .16 : .1, gull ? '#f0a02a' : '#3a3238', 0, .475, .15, Math.PI - .5, 0, 0, 8); k.ball(.035, '#efe2c8', 0, .5, .135, 1, .8, .9, 7); for (const [x, c] of [[-.035, B], [0, R], [.035, Y]]) k.box(.03, .3, .014, c, x, .06, -.1, .45, 0, x * 1.5, .006);
    for (const s of [-1, 1]) k.cyl(.012, .012, .06, '#6b6468', s * .04, .13, .02, 0, 0, 0, 5);
  });
  const wings = [-1, 1].map(s => { const o = P('wing' + s, k => { k.ball(.1, R, s * .08, 0, 0, 1.1, .25, 1, 9); k.ball(.1, Y, s * .16, 0, -.015, 1, .22, .95, 9); k.ball(.1, B, s * .25, 0, -.035, 1.25, .2, .85, 9); }); o.position.set(s * .08, .37, 0); return o; });
  g.userData = { body, legs: [], tail: new THREE.Object3D(), wings }; return g;
}
// пингвин: ходит вразвалку на двух лапах, вместо хвоста машет крыльями
function penguin() {
  const g = new THREE.Group(), P = (n, f) => { const o = make('pet|penguin|' + n, () => { const [k] = kits(); f(k); return [[k, matSolid]]; }); g.add(o); return o; }, B = '#2b3442', W = '#f7f8fa', O = '#f2982c';
  const body = P('body', k => {
    k.ball(.19, B, 0, .3, 0, .95, 1.25, .88, 13); k.ball(.165, W, 0, .275, .045, .9, 1.2, .85, 12); k.ball(.135, B, 0, .6, .01, 1, .95, 1, 12);
    for (const s of [-1, 1]) { k.ball(.062, W, s * .05, .6, .085, 1, 1.25, .7, 8); k.ball(.02, '#14161a', s * .055, .625, .13, 1, 1, .7, 6); k.ball(.007, '#ffffff', s * .051, .633, .143, 1, 1, 1, 4); }
    k.cone(.035, .1, O, 0, .58, .165, Math.PI / 2, 0, 0, 7); k.torus(.118, .032, '#d4322f', 0, .485, .01, Math.PI / 2); k.box(.06, .15, .03, '#d4322f', .07, .4, .165, -.15, 0, .2, .01); k.box(.06, .025, .034, W, .078, .35, .172, -.15, 0, .2, 0);
  });
  const legs = [-1, 1].map(s => { const o = P('leg', k => { k.box(.1, .035, .15, O, 0, -.06, .05, 0, 0, 0, .015); k.cyl(.02, .02, .08, O, 0, -.02, 0, 0, 0, 0, 6); }); o.position.set(s * .075, .08, .02); return o; });
  const tail = P('wings', k => { for (const s of [-1, 1]) k.ball(.05, B, s * .19, -.02, 0, .55, 2.4, 1.15, 8); }); tail.position.y = .35;
  g.userData = { body, legs, tail }; return g;
}
export function pet(kind, wild) { // wild — без ошейника
  if (kind === 'penguin') return penguin(); if (kind === 'ghost') return ghost(); if (kind === 'parrot' || kind === 'gull') return parrot(kind === 'gull');
  const [c, lt, dk, s] = PET[kind], g = new THREE.Group(), P = (n, f) => { const o = make(`pet|${kind}|${n}${wild ? '|w' : ''}`, () => { const [k] = kits(); f(k); return [[k, matSolid]]; }); g.add(o); return o; };
  const body = P('body', k => {
    k.ball(.15, c, 0, .31, -.02, .95, .95, 1.65, 10); k.ball(.1, lt, 0, .27, .13, .95, 1, 1.1, 8);
    k.ball(.135, c, 0, .47, .27, 1.08, .95, 1, 10);
    k.ball(.068, kind === 'raccoon' || kind === 'fox' || kind === 'dog' ? lt : c, 0, .43, .39, 1, .8, kind === 'fox' ? 1.7 : 1.3, 8); k.ball(kind === 'deer' ? .036 : .024, kind === 'deer' ? '#e2322a' : '#241c1a', 0, .445, kind === 'fox' ? .5 : .47, 1.2, .9, 1, 6);
    for (const x of [-1, 1]) {
      if (kind === 'raccoon') k.ball(.045, dk, x * .06, .485, .365, 1.2, .85, .8, 7);
      k.ball(.021, '#161616', x * .058, .495, .39, 1, 1.1, .7, 6); k.ball(.007, '#ffffff', x * .054, .503, .404, 1, 1, 1, 4);
      if (kind === 'deer') { k.ball(.05, c, x * .15, .54, .23, 1.5, .6, .7, 7); k.beam([x * .05, .58, .24], [x * .1, .76, .2], .022, dk); k.beam([x * .085, .69, .215], [x * .15, .74, .25], .018, dk); }
      else if (kind === 'dog') k.box(.07, .15, .035, dk, x * .135, .5, .25, 0, 0, x * .25, .02);
      else if (kind === 'raccoon') { k.ball(.05, dk, x * .095, .59, .24, 1, 1, .5, 7); k.ball(.03, lt, x * .095, .59, .255, 1, 1, .5, 6); }
      else { k.cone(.055, .14, c, x * .085, .62, .25, 0, 0, x * -.15, 4); k.cone(.03, .08, kind === 'fox' ? dk : '#e8a9a4', x * .085, .615, .268, 0, 0, x * -.15, 4); }
    }
    if (!wild) k.torus(.1, .018, { cat: '#d4432f', dog: '#3d7ac4', raccoon: '#f0b429', fox: '#4e9a5a', deer: '#d4322f' }[kind], 0, .39, .19, Math.PI / 2 - .5, 0, 0); if (!wild) k.ball(.022, '#ffd23a', 0, .345, .29, 1, 1, 1, 6);
    if (kind === 'cat') for (const z of [-.12, 0, .1]) k.box(.2, .02, .035, dk, 0, .452, z, 0, 0, 0, .008);
  });
  const legs = [[-.075, .15], [.075, .15], [-.075, -.17], [.075, -.17]].map(([x, z]) => { const o = P('leg', k => { k.cyl(.035, .03, .24, c, 0, -.1, 0, 0, 0, 0, 7); k.ball(.04, kind === 'cat' || kind === 'dog' ? lt : dk, 0, -.2, .012, 1, .7, 1.25, 7); }); o.position.set(x, .225, z); return o; });
  const tail = P('tail', k => {
    if (kind === 'deer') k.ball(.05, lt, 0, 0, -.01, .8, 1.2, .8, 7);
    else if (kind === 'cat') { for (let i = 0; i < 7; i++) k.ball(.034, i > 5 ? lt : c, 0, .03 + i * .045, -i * .022 + (i > 4 ? (i - 4) * .02 : 0), 1, 1.2, 1, 6); }
    else if (kind === 'dog') for (let i = 0; i < 5; i++) k.ball(.04 - i * .003, i > 3 ? lt : c, 0, .03 + i * .045, -.03 - Math.sin(i * .7) * .05, 1, 1.1, 1, 6);
    else for (let i = 0; i < 6; i++) k.ball(.05 + Math.sin((i + 1) / 7 * Math.PI) * .04, kind === 'raccoon' ? (i % 2 ? dk : c) : i > 4 ? lt : c, 0, .01 + i * .018, -.04 - i * .062, 1, 1, .95, 8);
  });
  tail.position.set(0, .36, -.25); g.scale.setScalar(s); g.userData = { body, legs, tail }; return g;
}
// кролик, что скачет у крольчатника
export function bunny(c = '#f4f0e8') {
  return make('bunny|' + c, () => {
    const [k] = kits(); k.ball(.13, c, 0, .13, 0, 1, .9, 1.25, 8); k.ball(.085, c, 0, .24, .13, 1, 1, 1, 7); k.ball(.045, '#ffffff', 0, .15, -.17, 1, 1, 1, 6);
    for (const s of [-1, 1]) { k.box(.035, .15, .025, c, s * .035, .36, .11, -.15, 0, s * -.15, .01); k.ball(.013, '#1c1c1c', s * .05, .26, .2, 1, 1, 1, 5); } k.ball(.015, '#e08a9a', 0, .235, .215, 1, 1, 1, 5);
    return [[k, matSolid]];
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
// клумба с сортом из питомника: девять цветков в деревянном ящике
const matPetal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }); // цвет сорта виден и ночью
matPetal.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * .22;'); };
matPetal.customProgramCacheKey = () => 'petal';
function bloom(k, f, sp, x, y, z, s, c, h, i) {
  k.cyl(.013 * s, .017 * s, y, '#4f8f37', x, y / 2, z, 0, 0, 0, 5);
  for (const q of [0, 2.6]) k.leaf(.2 * s, .06 * s, '#6aa84a', x + Math.cos(i + q) * .05, y * .42, z + Math.sin(i + q) * .05, .9, i + q, 0);
  if (sp === 'tulip') { f.ball(.075 * s, c, x, y + .05 * s, z, 1, 1.25, 1, 9); for (let j = 0; j < 5; j++) { const a = j * 1.257 + i; f.cone(.036 * s, .1 * s, j % 2 ? c : h, x + Math.cos(a) * .05 * s, y + .13 * s, z + Math.sin(a) * .05 * s, Math.sin(a) * .2, 0, -Math.cos(a) * .2, 5); } }
  else if (sp === 'rose') { f.ball(.085 * s, c, x, y + .04 * s, z, 1, .8, 1, 10); for (let j = 0; j < 6; j++) { const a = j * 1.047 + i; f.ball(.052 * s, j % 2 ? c : h, x + Math.cos(a) * .07 * s, y + .035 * s, z + Math.sin(a) * .07 * s, 1, .75, 1, 7); } for (let j = 0; j < 3; j++) { const a = j * 2.1; f.ball(.034 * s, j ? c : h, x + Math.cos(a) * .026 * s, y + .1 * s, z + Math.sin(a) * .026 * s, 1, .8, 1, 7); } }
  else { for (let j = 0; j < 6; j++) { const a = j * 1.047 + i; f.ball(.075 * s, j % 2 ? c : h, x + Math.cos(a) * .085 * s, y + .055 * s, z + Math.sin(a) * .085 * s, .5 + Math.abs(Math.cos(a)) * .75, .4, .5 + Math.abs(Math.sin(a)) * .75, 7); } f.ball(.032 * s, '#ffd84a', x, y + .08 * s, z, 1, 1, 1, 6); }
}
export function sortBed(v) {
  return make('pl|sort|' + v, () => {
    const [k] = kits(), f = kits()[0], [sp, cn] = v.split('_'), [, , c, h] = COLORS[cn];
    for (const s of [-1, 1]) { k.box(.92, .16, .07, '#a8763f', 0, .08, s * .42, 0, 0, 0, .02); k.box(.07, .16, .92, '#a8763f', s * .42, .08, 0, 0, 0, 0, .02); for (const q of [-1, 1]) k.box(.1, .2, .1, '#7a5232', s * .42, .1, q * .42, 0, 0, 0, .02); }
    k.box(.8, .1, .8, '#5a3b25', 0, .07, 0, 0, 0, 0, .02);
    for (let i = 0; i < 9; i++) bloom(k, f, sp, (i % 3 - 1) * .25 + (i % 2) * .03, .38 + (i * 5 % 4) * .035, (Math.floor(i / 3) - 1) * .25, 1.18, c, h, i);
    return [[k, matSolid], [f, matPetal]];
  });
}
// питомник 2×2: стол с горшками, решётчатая арка, стеклянный колпак для скрещивания
export function nursery(st) {
  return make('pl|nursery|' + st, () => {
    const [k, w, , g] = kits(), f = kits()[0], T = '#a8763f', D = '#7a5232', P = '#c9693e';
    k.box(1.86, .06, 1.86, '#cbb490', 0, .03, 0, 0, 0, 0, .02);
    for (const x of [-.82, .82]) for (const z of [-.72, -.1]) k.box(.09, 1.7, .09, D, x, .85, z, 0, 0, 0, .02);
    k.box(1.8, .08, .1, T, 0, 1.7, -.72, 0, 0, 0, .02); k.box(1.8, .08, .1, T, 0, 1.7, -.1, 0, 0, 0, .02); for (let i = 0; i < 8; i++) k.box(.07, .05, .95, i % 2 ? T : '#b98650', -.77 + i * .22, 1.77, -.41, 0, 0, 0, .01);
    for (let i = 0; i < 6; i++) { k.box(.04, 1.05, .03, T, -.65 + i * .26, 1.12, -.74, 0, 0, 0, 0); if (i < 4) k.box(1.6, .04, .03, T, 0, .74 + i * .26, -.73, 0, 0, 0, 0); }
    for (let i = 0; i < 15; i++) w.blob(.1, i % 2 ? '#4f8f37' : '#6aa84a', -.8 + i * .115, 1.62 + Math.sin(i * 1.7) * .16, -.68 + (i % 3) * .08, 1, .8, .8); for (let i = 0; i < 9; i++) f.ball(.045, ['#f27aa8', '#f6f4ee', '#b896ea'][i % 3], -.72 + i * .18, 1.68 + Math.sin(i * 2.3) * .13, -.56, 1, .8, 1, 7);
    k.box(1.7, .08, .62, T, 0, .72, -.38, 0, 0, 0, .02); k.box(1.6, .05, .5, D, 0, .28, -.38, 0, 0, 0, .02);
    const pot = (x, y, z, s) => { k.cyl(.11 * s, .075 * s, .16 * s, P, x, y + .08 * s, z, 0, 0, 0, 11); k.cyl(.125 * s, .125 * s, .035 * s, '#d97f52', x, y + .16 * s, z, 0, 0, 0, 11); };
    [['tulip', 'red', -.64], ['rose', 'yellow', -.36], ['lily', 'white', .64]].forEach(([sp, cn, x], i) => { pot(x, .76, -.4, 1); const q = new Kit(.03), r = new Kit(.03); bloom(q, r, sp, 0, .2, 0, 1.25, COLORS[cn][2], COLORS[cn][3], i); for (const [a, b] of [[q, k], [r, f]]) for (const p of a.parts) { p.translate(x, .92, -.4); b.parts.push(p); } });
    pot(.14, .76, -.36, 1.15); // под колпаком
    if (st) { k.cyl(.014, .018, st > 1 ? .22 : .12, '#5c9a3c', .14, st > 1 ? 1.05 : 1, -.36, 0, 0, 0, 6); for (const s of [-1, 1]) k.leaf(.14, .06, '#8ac858', .14 + s * .05, 1, -.36, .8, s * 1.5, 0); if (st > 1) for (let j = 0; j < 6; j++) f.ball(.05, ['#f27aa8', '#f6c928', '#7ab4ff'][j % 3], .14 + Math.cos(j * 1.05) * .06, 1.18, -.36 + Math.sin(j * 1.05) * .06, 1, .7, 1, 7); }
    g.cyl(.2, .2, .32, '#d4eef5', .14, .95, -.36, 0, 0, 0, 16); g.ball(.2, '#d4eef5', .14, 1.11, -.36, 1, .8, 1, 14); k.ball(.03, '#d8a83a', .14, 1.29, -.36, 1, 1, 1, 7); k.torus(.2, .015, '#d8a83a', .14, .79, -.36, Math.PI / 2, 0, 0);
    for (const [x, z, s] of [[-.5, -.38, 1.1], [-.15, -.4, 1], [.4, -.36, 1.2]]) pot(x, .3, z, s);
    k.cyl(.13, .1, .22, '#6f93a8', .66, .17, .42, 0, 0, 0, 12); k.cyl(.02, .03, .28, '#6f93a8', .84, .24, .42, 0, 0, -.9, 7); k.torus(.09, .014, '#5a7a8e', .62, .3, .42, 0, 0, 0); // лейка
    k.box(.5, .2, .34, '#b98650', -.52, .15, .5, 0, .2, 0, .02); k.box(.42, .04, .26, '#5a3b25', -.52, .25, .5, 0, .2, 0, 0); for (let i = 0; i < 5; i++) { k.cyl(.009, .012, .13, '#5c9a3c', -.68 + i * .08, .32, .5 + (i % 2) * .07, 0, 0, 0, 5); w.ball(.035, '#8ac858', -.68 + i * .08, .39, .5 + (i % 2) * .07, 1.2, .7, 1, 6); } // ящик рассады
    return [[k, matSolid], [w, matWind], [f, matPetal], [g, matGlass]];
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
    for (const s of [-1, 1]) { k.beam([s * .44, 0, -.42], [s * .42, 1.82, 0], .08, '#c08a52'); k.beam([s * .44, 0, .42], [s * .42, 1.82, 0], .08, '#c08a52'); k.box(.06, .06, .7, '#a8743f', s * .43, .5, 0, 0, 0, 0, .01); }
    k.cyl(.055, .055, .98, '#a8743f', 0, 1.82, 0, 0, 0, Math.PI / 2, 8);
    return [[k, matSolid]];
  });
}
// сиденье качелей на цепях: точка подвеса — начало координат, качается вокруг x
export function swingSeat() {
  return make('swingseat', () => {
    const [k] = kits();
    for (const s of [-1, 1]) { k.cyl(.012, .012, 1.25, '#777', s * .2, -.63, 0, 0, 0, 0, 3); k.torus(.03, .01, '#666', s * .2, -.01, 0, 0, Math.PI / 2, 0); }
    k.box(.5, .05, .28, '#e05a4a', 0, -1.27, 0, 0, 0, 0, .02);
    return [[k, matSolid]];
  });
}
// вход в шахту: скала с деревянным порталом (смотрит на +z), рельсы, вагонетка, фонарь
export function mineGate() {
  return make('minegate', () => {
    const [k] = kits(), R = new THREE.DodecahedronGeometry(1, 1);
    const rock = (x, y, z, sx, sy, sz, c) => k.put(R, c, x, y, z, x, z * 2, y, sx, sy, sz);
    rock(0, .9, -2.9, 4.2, 3, 2.6, '#8a857d'); rock(-3.1, .6, -1.5, 2, 2.2, 1.8, '#7d7870'); rock(3.1, .6, -1.6, 2, 2, 1.8, '#948e85'); rock(-1.2, 2.5, -2.4, 2, 1.5, 1.8, '#9a948a'); rock(1.5, 2.6, -2.8, 1.9, 1.5, 1.7, '#86817a');
    rock(-4.3, .2, -.4, 1, .9, .9, '#8f8980'); rock(4.2, .2, .1, .9, .8, .9, '#7f7a72'); rock(3.3, .15, 1.2, .5, .45, .5, '#9a948a'); rock(-3.3, .15, 1.1, .6, .5, .5, '#86817a');
    for (const [x, y, z, s] of [[-1.4, 3.75, -2.5, 1.2], [1.4, 3.85, -2.8, 1.1], [0, 3.7, -3, 1.3], [-3, 2.5, -1.8, .9], [3.1, 2.4, -1.9, .9]]) k.blob(s, '#6fa33c', x, y, z, 1.2, .3, 1); // трава на скале
    k.box(2.1, 2.3, .5, '#0d0906', 0, 1.15, .3, 0, 0, 0, 0); // тёмный проём
    for (const s of [-1, 1]) { k.box(.34, 2.5, .4, '#7a5532', s * 1.2, 1.25, .5, 0, 0, s * -.04, .04); k.box(.3, 1, .24, '#6b4a2c', s * .86, 2.16, .5, 0, 0, s * .8, .03); }
    k.box(3.2, .38, .46, '#8a6038', 0, 2.6, .52, 0, 0, 0, .05); k.box(2.9, .12, .6, '#5f4227', 0, 2.83, .5, 0, 0, 0, .03);
    k.box(1.1, .5, .07, '#e2c08a', 0, 3.2, .62, 0, 0, 0, .03); // вывеска: две кирки
    for (const s of [-1, 1]) { k.box(.05, .42, .03, '#7a5532', 0, 3.2, .67, 0, 0, s * .8, .01); k.box(.28, .06, .04, '#59616a', s * .14, 3.34, .68, 0, 0, s * -.75, .01); }
    for (let i = 0; i < 7; i++) k.box(1.1, .06, .16, '#6b4a2c', 0, .03, .7 + i * .55, 0, 0, 0, .01); // рельсы
    for (const s of [-.34, .34]) k.box(.06, .07, 3.9, '#8b9096', s, .09, 2.3, 0, 0, 0, .01);
    k.box(.76, .5, 1.05, '#6a5138', 1.9, .5, 2.3, 0, 0, 0, .04); k.box(.84, .07, 1.13, '#4b4f55', 1.9, .76, 2.3, 0, 0, 0, .02);
    for (const a of [-.3, .3]) for (const s of [-.34, .34]) k.cyl(.14, .14, .07, '#3a3d40', 1.9 + s, .16, 2.3 + a, 0, 0, Math.PI / 2, 10);
    for (let i = 0; i < 8; i++) k.put(new THREE.DodecahedronGeometry(.17, 0), ['#8a8580', '#e8763a', '#9fb4cc', '#ffcc33'][i % 4], 1.72 + (i % 2) * .34, .84 + (i % 3) * .04, 1.95 + Math.floor(i / 2) * .23, i, i * 2, 0);
    k.cyl(.04, .05, 1.7, '#5a3d24', -1.95, .85, 1.5, 0, 0, 0, 7); k.box(.4, .05, .05, '#5a3d24', -1.8, 1.66, 1.5, 0, 0, 0, 0); k.box(.17, .22, .17, '#ffe1a0', -1.64, 1.48, 1.5, 0, 0, 0, .03); k.box(.22, .05, .22, '#3a3d40', -1.64, 1.62, 1.5, 0, 0, 0, .01);
    return [[k, matSolid]];
  });
}
// рыночный прилавок 2.8 × 2: лицом к +z; навес наклонён назад, чтобы товар был виден сверху
export function marketStall() {
  return make('market', () => {
    const [k, aw] = kits(), TB = '#7a5232', A = '#d4432f', B = '#f4f1ea', W = 2.7;
    for (let i = 0; i < 7; i++) k.box(.4, .08, 2.1, i % 2 ? '#a9794a' : '#b98754', -1.2 + i * .4, .05, 0, 0, 0, 0, .01); // помост
    for (const x of [-1.25, 1.25]) { k.box(.1, 2.16, .1, TB, x, 1.08, -.15, 0, 0, 0, .02); k.box(.1, 2.4, .1, TB, x, 1.2, -.95, 0, 0, 0, .02); k.beam([x, 1.75, -.15], [x, 2.06, .2], .06, TB); }
    for (let i = 0; i < 9; i++) { const x = -W / 2 + W / 18 + i * W / 9, c = i % 2 ? B : A; aw.box(W / 9 + .005, .05, 1.35, c, x, 2.3, -.4, .24, 0, 0, .005); aw.box(W / 9 + .005, .2, .04, c, x, 2.06, .25, 0, 0, 0, .01); }
    for (let i = 0; i < 5; i++) k.box(.5, .74, .05, i % 2 ? '#9a6a3c' : '#a8763f', -1.02 + i * .51, .46, .82, 0, 0, 0, .01); // прилавок
    k.box(2.66, .07, .8, '#c9975c', 0, .86, .5, 0, 0, 0, .02); for (const x of [-1.2, 1.2]) k.box(.08, .74, .7, TB, x, .46, .48, 0, 0, 0, .01);
    const tray = (x, c, f) => { k.box(.56, .05, .52, '#8a5d31', x, .93, .52, .14, 0, 0, .01); for (const s of [-1, 1]) { k.box(.56, .13, .04, '#a8763f', x, .98, .52 + s * .26, .14, 0, 0, .01); k.box(.04, .13, .52, '#a8763f', x + s * .28, .98, .52, .14, 0, 0, .01); } for (let i = 0; i < 9; i++) f(x - .17 + (i % 3) * .17, 1.01 + (i % 2) * .02, .36 + Math.floor(i / 3) * .16, c, i); };
    tray(-.95, '#d4432f', (x, y, z, c) => k.ball(.085, c, x, y, z, 1, .9, 1, 8));
    tray(-.32, '#f08a2c', (x, y, z, c) => { k.cone(.05, .2, c, x, y, z, Math.PI / 2, 0, 0, 7); k.cone(.04, .1, '#4f9a3a', x, y, z - .13, -Math.PI / 2, 0, 0, 5); });
    tray(.32, '#7cb84a', (x, y, z, c, i) => { if (i % 2 === 0) k.ball(.11, i % 4 ? '#93c95c' : c, x, y + .02, z, 1, .85, 1, 7); });
    tray(.95, '#9fb4cc', (x, y, z, c, i) => k.box(.13, .07, .09, ['#e8763a', '#9fb4cc', '#ffcc33'][i % 3], x, y, z, 0, i * .3, 0, .015));
    k.box(.5, .42, .42, '#a8763f', -.85, .3, -.6, 0, .1, 0, .02); for (let i = 0; i < 5; i++) k.ball(.1, '#e9a13a', -1.0 + (i % 3) * .15, .54, -.68 + Math.floor(i / 3) * .16, 1, .85, 1, 7); // ящик и мешки
    for (const [x, c] of [[.45, '#d9c39a'], [.92, '#cdb487']]) { k.ball(.24, c, x, .3, -.6, 1, 1.15, 1, 9); k.cyl(.08, .13, .1, c, x, .6, -.6, 0, 0, 0, 8); k.torus(.09, .018, '#8a5d31', x, .56, -.6, Math.PI / 2); }
    k.cyl(.012, .012, .3, '#3a3d40', .62, 2.02, .16, 0, 0, 0, 5); k.box(.3, .02, .03, '#3a3d40', .62, 1.87, .16, 0, 0, 0, 0); for (const s of [-1, 1]) { k.cyl(.005, .005, .16, '#8b9399', .62 + s * .13, 1.79, .16, 0, 0, 0, 4); k.cyl(.08, .05, .03, '#d8b25a', .62 + s * .13, 1.7, .16, 0, 0, 0, 10); } // весы
    return [[k, matSolid0], [aw, matSolid0]]; // под навесом снега нет
  });
}
// почтовый ящик у калитки; flag — флажок, поднят, когда есть непрочитанные письма
export function mailbox() {
  const g = make('mailbox', () => {
    const [k] = kits();
    k.box(.08, .98, .08, '#6b4a33', 0, .49, 0, 0, 0, 0, .01); k.box(.2, .04, .3, '#6b4a33', 0, .96, 0, 0, 0, 0, .01);
    k.box(.26, .18, .44, '#3d7ac4', 0, 1.07, 0, 0, 0, 0, .02); k.cyl(.13, .13, .44, '#3d7ac4', 0, 1.16, 0, Math.PI / 2, 0, 0, 14);
    k.box(.24, .26, .02, '#2f6aa8', 0, 1.12, .225, 0, 0, 0, .01); k.box(.1, .02, .02, '#f2e4c6', 0, 1.18, .24, 0, 0, 0, 0); k.ball(.02, '#d8b04a', 0, 1.06, .24, 1, 1, 1, 5);
    k.box(.16, .04, .005, '#f4f1ea', 0, 1.0, .235, 0, 0, 0, 0);
    return [[k, matSolid]];
  });
  const f = make('mailflag', () => { const [k] = kits(); k.box(.02, .3, .025, '#8a8a8a', 0, .15, 0, 0, 0, 0, 0); k.box(.015, .1, .15, '#d4432f', 0, .26, -.07, 0, 0, 0, .005); return [[k, matSolid]]; });
  f.position.set(.14, 1.02, .05); g.add(f); g.userData.flag = f; return g;
}
// уточка в пруду
export function duck(c = '#f4f0e6') {
  return make('duck|' + c, () => {
    const [k] = kits();
    k.ball(.12, c, 0, .07, 0, 1, .7, 1.35, 8); k.ball(.07, c === '#8a6a4a' ? '#2f7a4a' : c, 0, .2, .1, 1, 1, 1, 8);
    k.cone(.03, .08, '#f0a020', 0, .19, .19, Math.PI / 2, 0, 0, 5); k.box(.06, .05, .08, sh(c, .85), 0, .11, -.15, -.5, 0, 0, .02);
    for (const s of [-1, 1]) k.ball(.012, '#1a1614', s * .045, .22, .15, 1, 1, 1, 4);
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
// надувной бассейн на троих
export function pool() {
  return make('pool', () => {
    const [k, , , g] = kits();
    k.cyl(.95, .95, .04, '#7fb6d0', 0, .02, 0, 0, 0, 0, 24);
    k.torus(.82, .14, '#3d8fd6', 0, .15, 0, Math.PI / 2, 0, 0); k.torus(.82, .14, '#f4f1ea', 0, .42, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.box(.05, .26, .3, '#e8503a', Math.sin(a) * .96, .42, Math.cos(a) * .96, 0, a, 0, .02); }
    k.cyl(.03, .03, .07, '#f4f1ea', .55, .56, .55, 0, 0, 0, 6);
    g.cyl(.72, .72, .02, '#5ec8e0', 0, .4, 0, 0, 0, 0, 24);
    k.ball(.08, '#f6d34a', -.3, .44, .25, 1.3, .8, 1, 8); k.ball(.05, '#f6d34a', -.22, .52, .25, 1, 1, 1, 7); k.cone(.02, .05, '#f08c30', -.17, .52, .25, 0, 0, -Math.PI / 2, 5);
    const bc = ['#e8503a', '#f4f1ea', '#3d8fd6', '#f6d34a'];
    for (let i = 0; i < 4; i++) k.put(new THREE.SphereGeometry(.17, 10, 8, i * Math.PI / 2, Math.PI / 2), bc[i], 1.0, .17, -.75);
    return [[k, matSolid], [g, matWater]];
  });
}
// купель-чан на камнях над костром: приступок с мылом, стиральная доска, пар
export function kupel() {
  return make('kupel', () => {
    const [k, , f, g] = kits(), st = new Kit(0), R = .74, Y = .42, TAU = Math.PI * 2;
    const STONE = '#a9a49a', STONE2 = '#8f8a80', DARK = '#3a2a1e', CREAM = '#f4ecd8';
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16; k.ball(.07 + rnd() * .025, rnd() < .5 ? STONE : STONE2, Math.sin(a) * .86, .04, Math.cos(a) * .86, 1, .75, 1, 6); }
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 1.05; k.box(.2, Y, .2, STONE2, Math.sin(a) * .5, Y / 2, Math.cos(a) * .5, 0, a, 0, .05); }
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; k.cyl(.05, .05, .62, i % 2 ? DARK : '#4a2f1c', Math.sin(a) * .4, .07, Math.cos(a) * .4, Math.PI / 2, a, 0, 7); }
    k.cyl(R, R - .04, .08, DARK, 0, Y + .04, 0, 0, 0, 0, 20);
    for (let i = 0; i < 20; i++) { const a = i * TAU / 20; k.box(.235, .62, .09, i % 2 ? '#b9743c' : '#a8652f', Math.sin(a) * R, Y + .31, Math.cos(a) * R, 0, a, 0, .02); }
    for (const [y, c, t] of [[.12, '#8d9499', .035], [.36, '#a4503a', .028], [.56, '#8d9499', .035]]) k.torus(R + .05, t, c, 0, Y + y, 0, Math.PI / 2);
    for (let i = 0; i < 3; i++) k.box(.09, .06, .86, i % 2 ? '#a0703c' : '#8a5d31', .84 + i * .095, .5, .12, 0, 0, 0, .015);
    for (const z of [-.24, .48]) k.box(.08, .47, .08, DARK, .99, .235, z);
    k.box(.24, .05, .18, '#a4503a', .9, .56, .22, 0, .2); k.box(.19, .09, .13, '#f4f1ea', .9, .62, .22, 0, .2, 0, .04);
    for (const x of [-.25, .25]) k.box(.08, .78, .07, '#a8652f', x, 1.2, -.54, -.1, 0, 0);
    k.box(.5, .2, .06, '#a8652f', 0, 1.49, -.57, -.1, 0, 0); k.box(.42, .4, .03, '#aab6bd', 0, 1.18, -.54, -.1, 0, 0);
    for (let i = 0; i < 6; i++) k.cyl(.016, .016, .42, '#d7e0e4', 0, 1.02 + i * .065, -.5 - i * .0065, 0, 0, Math.PI / 2, 6);
    for (const s of [-1, 1]) k.torus(.06, .012, CREAM, s * .07, 1.49, -.525, -.1, 0, s < 0 ? 0 : Math.PI, Math.PI);
    g.cyl(R - .03, R - .03, .02, '#4aa9c4', 0, Y + .52, 0, 0, 0, 0, 24);
    // под чаном — тлеющие угли; живые языки пламени добавляет flames() и двигает main.js
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .2, r = i % 2 ? .6 : .38; f.ball(.06 + rnd() * .03, i % 3 ? '#ff5a1e' : '#ffb21f', Math.sin(a) * r, .05, Math.cos(a) * r, 1, .55, 1, 6); }
    for (let i = 0; i < 6; i++) { const a = i * 2.4; st.ball(.07 + i * .012, '#ffffff', Math.sin(a) * .42, Y + .62 + i * .1, Math.cos(a) * .42, 1, 1, 1, 7); }
    return [[k, matSolid], [f, matFire], [g, matWater], [st, matSteam]];
  });
}
export function path(kind) {
  return make('path|' + kind, () => {
    const [k] = kits();
    if (kind === 'path_stone') for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(.44, .06, .44, rnd() > .5 ? '#d6d1c6' : '#c9c3b6', sx * .24, .03, sz * .24, 0, (rnd() - .5) * .08, 0, .04);
    else if (kind === 'path_gravel') { k.box(.98, .04, .98, '#d8c9a3', 0, .02, 0, 0, 0, 0, .02); for (let i = 0; i < 14; i++) k.ball(.04, rnd() > .5 ? '#bfae88' : '#e6dbbd', (rnd() - .5) * .8, .04, (rnd() - .5) * .8, 1.3, .5, 1, 4); }
    else if (kind === 'path_wood') { for (let i = 0; i < 5; i++) k.box(.96, .07, .18, ['#b8854a', '#a8763f', '#c0905a'][Math.floor(rnd() * 3)], (rnd() - .5) * .04, .04, -.39 + i * .195, 0, (rnd() - .5) * .03, 0, .02); for (const x of [-.4, .4]) for (let i = 0; i < 5; i++) k.box(.03, .02, .03, '#5a4030', x, .08, -.39 + i * .195, 0, 0, 0, 0); }
    else if (kind === 'path_cobble') { k.box(.98, .03, .98, '#6d6a66', 0, .015, 0, 0, 0, 0, .01); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) k.box(.21, .07, .21, ['#8f8c86', '#7d7a74', '#a19d95'][Math.floor(rnd() * 3)], -.36 + j * .24 + (i % 2) * .06 - .03, .04, -.36 + i * .24, 0, (rnd() - .5) * .2, 0, .05); }
    else if (kind === 'path_hex') { k.box(.98, .03, .98, '#cfc6b4', 0, .015, 0, 0, 0, 0, .01); for (const [x, z] of [[-.25, -.29], [.25, -.29], [0, 0], [-.5, 0], [.5, 0], [-.25, .29], [.25, .29]]) k.cyl(.17, .17, .07, rnd() > .5 ? '#d9a77a' : '#c99366', x * .96, .04, z * .96 * 1.12, 0, Math.PI / 6, 0, 6); }
    else if (kind === 'path_steps') { const n = 1 + Math.floor(rnd() * 2); for (let i = 0; i < n + 1; i++) k.cyl(.2 + rnd() * .08, .22 + rnd() * .08, .06, rnd() > .5 ? '#bdb8ae' : '#a9a49a', (rnd() - .5) * .45, .03, -.28 + i * .5 / n + (rnd() - .5) * .1, 0, rnd() * 3, 0, 7); }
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
  return it.type + '|' + (it.v || '') + (it.cr ? 'c' : '') + (it.sg != null ? 's' + it.sg : '') + (it.sm || '') + '|' + (it.lv || 1) + '|' + (it.crop?.k || '') + (it.crop?.g ? 'g' : '') + '|' + stage + (it.type === 'house' && hs ? '|' + JSON.stringify(hs) : '');
}
const shrink = (o, k) => { const g = new THREE.Group(); o.scale.setScalar(k); g.add(o); return g; };
// что добавляется к постройке с уровнем: 2 — фонарь и гирлянда флажков, 3 — ещё башенка-хранилище
function upgrades(type, lv) {
  return make(`up|${type}|${lv}`, () => {
    const [k, , gl] = kits(), tank = type === 'greenhouse', px = .95, pz = .95;
    for (const s of [-1, 1]) k.cyl(.03, .04, 1.15, '#6b4a33', s * px, .57, pz, 0, 0, 0, 7);
    for (let i = 0; i < 9; i++) { const t = (i + .5) / 9, x = -px + t * px * 2, y = 1.1 - Math.sin(t * Math.PI) * .2; k.put(new THREE.ConeGeometry(.07, .15, 3), ['#e8574a', '#f6d34a', '#5ea65a', '#4d8ac9'][i % 4], x, y - .08, pz, Math.PI, 0, 0, 1, 1, .25); k.box(px * 2 / 9 + .01, .015, .015, '#fbf6ea', x, y, pz, 0, 0, -Math.cos(t * Math.PI) * .32, 0); }
    k.box(.16, .05, .16, '#3a3d40', px, 1.2, pz, 0, 0, 0, .01); gl.box(.12, .15, .12, '#ffe3a6', px, 1.3, pz, 0, 0, 0, 0); k.cone(.13, .1, '#3a3d40', px, 1.43, pz, 0, Math.PI / 4, 0, 4);
    if (lv >= 3) {
      const x = -.82, z = -.86, c = tank ? '#5fa8c8' : '#d8d1c3';
      k.cyl(.2, .2, 1.5, c, x, .85, z, 0, 0, 0, 14); for (const y of [.35, .85, 1.35]) k.cyl(.21, .21, .05, '#8b9096', x, y, z, 0, 0, 0, 14);
      k.cone(.26, .3, tank ? '#3e6f9a' : '#c0432f', x, 1.75, z, 0, 0, 0, 14); k.ball(.04, '#f6d34a', x, 1.93, z, 1, 1, 1, 8); k.box(.05, 1.4, .05, '#8b9096', x + .22, .8, z + .05, 0, 0, 0, 0);
    }
    return [[k, matSolid], [gl, matWin]];
  });
}
export function itemModel(it, hs, stage) {
  if (it.lv > 1) { const g = new THREE.Group(); g.add(itemModel({ ...it, lv: 1 }, hs, stage), upgrades(it.type, it.lv)); return g; }
  switch (it.type) {
    case 'house': { const g = new THREE.Group(), o = house(hs || {}); o.scale.setScalar(1.25); o.position.z = -.18; g.add(o); return g; }
    case 'bed': return bed(it.crop?.k, stage);
    case 'greenhouse': return greenhouse(it.crop?.k, stage);
    case 'trellis': return trellis(it.crop?.g && stage === 3 ? 'goldgrape' : it.crop?.k, stage);
    case 'wetbed': return wetbed(it.crop?.k, stage);
    case 'cowshed': case 'cheesery': return highModel(it.type, stage === 1);
    case 'apple': case 'cherry': case 'pear': case 'plum': case 'peach': return fruitTree(it.type, stage === 1);
    case 'birch': return birch();
    case 'spruce': return spruce();
    case 'berrybush': return berrybush(stage === 1);
    case 'coop': return coop(stage === 1);
    case 'sheepfold': return shrink(sheepfold(stage === 1), .66); // 2×2 клетки
    case 'smithy': return shrink(smithy(stage === 1), .7);
    case 'winery': return shrink(winery(stage === 1), .72);
    case 'hive': return hive(stage === 1);
    case 'rabbits': return rabbits(stage === 1);
    case 'shed': return shed();
    case 'well': return well();
    case 'scarecrow': return scarecrow();
    case 'garage': return garage();
    case 'flowers': return it.v ? sortBed(it.v) : flowers();
    case 'roses': return it.v ? sortBed(it.v) : roses();
    case 'nursery': return nursery(stage === 1 ? 2 : it.cr ? 1 : 0);
    case 'bush': return bush();
    case 'bench': return bench();
    case 'lantern': return lantern();
    case 'semaphore': return semaphore();
    case 'railclock': return railclock();
    case 'toytrain': return toytrain(uTime);
    case 'gnome': return gnome();
    case 'swing': { const g = swing(), s = swingSeat(); s.position.y = 1.82; g.add(s); g.userData.swingSeat = s; return g; }
    case 'pond': return pond();
    case 'pool': return pool();
    case 'kupel': return kupel();
    case 'gazebo': return gazebo();
    case 'fountain': return fountain();
    case 'store': return store();
    case 'slide': return slide();
    case 'sandbox': return sandbox();
    case 'seesaw': return seesaw();
    case 'carousel': return carousel();
    case 'snowman': return snowman(it.sg != null ? it.sg + 1 : 3, it.sm || [0, 0, 0], !holiday());
    default: return highModel(it.type) || xmodel(it.type) || path(it.type);
  }
}

// ---------- общественные участки: магазин и детская площадка ----------
// деревенский магазинчик 5×4: бревенчатый сруб, крыльцо с полосатым навесом, витрины, вывеска
let signTex = null;
export function store() {
  const g = make('store', () => {
    const [k, , win] = kits(), W = 4.4, D = 3.1, H = 2.3, WOOD = '#b9783f', WOOD2 = '#a8692f', TRIM = '#f4ecd8';
    k.box(W + .3, .3, D + .3, '#9a9488', 0, .15, -.2, 0, 0, 0, .03); // фундамент
    for (let i = 0; i < 9; i++) { const y = .42 + i * .25; k.box(W, .24, D, i % 2 ? WOOD : WOOD2, 0, y, -.2, 0, 0, 0, .06); } // брёвна
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 9; i++) k.cyl(.13, .13, .26, '#c88a50', sx * (W / 2 + .06), .42 + i * .25, -.2 + sz * (D / 2 + .06), 0, 0, 0, 8); // торцы брёвен
    // крыша: два ската вдоль фасада, фронтоны
    const RY = H + .3, RH = 1.3, slope = Math.atan2(RH, D / 2 + .4);
    for (const s of [-1, 1]) k.box(W + .7, .14, Math.hypot(D / 2 + .5, RH) + .1, s < 0 ? '#3d7f5b' : '#4a9068', 0, RY + RH / 2, -.2 + s * (D / 4 + .25), -s * slope, 0, 0, .02);
    k.box(W + .75, .14, .22, '#2f5f45', 0, RY + RH + .03, -.2, 0, 0, 0, .03);
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) { const h = (RH + .15) / 6; k.box(.12, h + .01, (D - .1) * (1 - (j + .5) / 6), WOOD2, s * (W / 2 - .04), RY - .3 + h * (j + .5), -.2, 0, 0, 0, .005); } // фронтоны
    for (const s of [-1, 1]) k.box(.08, 1.0, .08, '#5a3c22', s * 1.1, RY + RH + .5, -.2, 0, 0, 0, .01); // стойки вывески на коньке
    k.box(2.6, .78, .1, '#f2d28a', 0, RY + RH + .78, -.25, 0, 0, 0, .02);
    // фасад (+z): дверь, две витрины, наличники
    const fz = -.2 + D / 2 + .02;
    k.box(1, 1.75, .08, '#6b4a33', 0, .3 + .9, fz, 0, 0, 0, .02); k.box(1.16, .1, .1, TRIM, 0, 2.12, fz + .02, 0, 0, 0, .01); k.ball(.05, '#d8b04a', .32, 1.15, fz + .06, 1, 1, 1, 6);
    for (const sx of [-1.45, 1.45]) { win.box(1.05, .85, .04, '#bfe3f0', sx, 1.35, fz + .02, 0, 0, 0, 0); for (const [w, h, x, y] of [[1.22, .1, 0, .48], [1.22, .12, 0, -.48], [.1, .95, -.56, 0], [.1, .95, .56, 0], [.05, .85, 0, 0]]) k.box(w, h, .08, TRIM, sx + x, 1.35 + y, fz + .04, 0, 0, 0, .01); k.box(1.1, .16, .3, '#7a5232', sx, .86, fz + .14, 0, 0, 0, .02); for (let i = 0; i < 4; i++) k.ball(.08, ['#e0503a', '#f2b632', '#5bb04a', '#e07a2a'][i], sx - .36 + i * .24, 1.0, fz + .16, 1, 1, 1, 6); }
    // крыльцо и полосатый навес
    k.box(2.2, .16, .9, '#8a5d31', 0, .16, fz + .45, 0, 0, 0, .02); k.box(1.6, .12, .4, '#8a5d31', 0, .06, fz + 1.05, 0, 0, 0, .02);
    for (let i = 0; i < 8; i++) k.box(W / 8 + .02, .05, 1.05, i % 2 ? '#f4f1ea' : '#d4432f', -W / 2 + W / 16 + i * W / 8, 2.42, fz + .5, -.35, 0, 0, .005);
    for (let i = 0; i < 16; i++) k.cone(.14, .16, i % 2 ? '#f4f1ea' : '#d4432f', -W / 2 + .14 + i * (W - .28) / 15, 2.2, fz + 1, Math.PI, 0, 0, 3);
    for (const sx of [-2, 2]) k.cyl(.05, .05, 2.2, '#6b4a33', sx, 1.1, fz + .95, 0, 0, 0, 6);
    // у входа: ящики с яблоками и бочка
    k.box(.5, .32, .4, '#a8763f', -1.85, .16, fz + .55, 0, 0, 0, .02); for (let i = 0; i < 6; i++) k.ball(.08, '#d4432f', -2.0 + (i % 3) * .14, .36, fz + .48 + Math.floor(i / 3) * .14, 1, 1, 1, 6);
    k.cyl(.24, .22, .55, '#8a5d31', 1.9, .28, fz + .55, 0, 0, 0, 10); for (const y of [.12, .44]) k.torus(.235, .02, '#555', 1.9, y, fz + .55, Math.PI / 2, 0, 0);
    k.box(.12, .5, .12, '#7a5232', 2.3, 2.5, fz - .3, 0, 0, 0, .01); // труба
    return [[k, matSolid], [win, matGlass]];
  });
  // вывеска «Магазин» над входом
  if (!signTex) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#2f5f45'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#f2d28a'; x.lineWidth = 10; x.strokeRect(8, 8, 496, 112);
    x.fillStyle = '#f8e7b0'; x.font = '900 72px "Nunito Variable", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t('МАГАЗИН'), 256, 68);
    signTex = new THREE.CanvasTexture(c); signTex.colorSpace = THREE.SRGBColorSpace;
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .62), new THREE.MeshStandardMaterial({ map: signTex, roughness: .7 }));
  sign.position.set(0, 2.6 + 1.3 + .78, -.19); g.add(sign); // на коньке — видно сверху
  return g;
}
// горка 3×2: лесенка, площадка с крышей-домиком, скат
export function slide() {
  return make('slide', () => {
    const [k] = kits(), P = '#f2b632', R = '#e0503a', B = '#4a8ad0';
    for (const sx of [-1.25, -.45]) for (const sz of [-.45, .45]) k.cyl(.05, .05, 2.1, B, sx, 1.05, sz, 0, 0, 0, 8);
    k.box(.95, .08, 1.05, '#c08a52', -.85, 1.2, 0, 0, 0, 0, .02);
    for (const s of [-1, 1]) k.beam([-1.25, 2.1, s * .55], [-.85, 2.45, s * .55], .05, R), k.beam([-.45, 2.1, s * .55], [-.85, 2.45, s * .55], .05, R);
    k.box(.95, .05, 1.2, R, -.85, 2.3, 0, 0, 0, 0, .01);
    for (let i = 0; i < 5; i++) k.box(.06, .05, .6, '#c08a52', -1.45, .25 + i * .22, 0, 0, 0, 0, .01); // ступени
    for (const s of [-1, 1]) k.beam([-1.55, 0, s * .3], [-1.3, 1.2, s * .3], .05, B);
    const L = Math.hypot(1.9, 1.15), a = Math.atan2(1.15, 1.9); // скат
    k.box(L, .06, .6, P, .55, .64, 0, 0, 0, -a, .02);
    for (const s of [-1, 1]) k.box(L, .14, .05, P, .55, .72, s * .3, 0, 0, -a, .02);
    k.box(.5, .06, .6, P, 1.45, .08, 0, 0, 0, 0, .02);
    return [[k, matSolid]];
  });
}
// песочница 2×2: рамка с бортиками-сиденьями, песок, ведёрко и грибок
export function sandbox() {
  return make('sandbox', () => {
    const [k] = kits();
    k.box(1.8, .05, 1.8, '#ecd49a', 0, .2, 0, 0, 0, 0, .1);
    for (const [x, z, w, d] of [[0, -.88, 1.96, .2], [0, .88, 1.96, .2], [-.88, 0, .2, 1.56], [.88, 0, .2, 1.56]]) k.box(w, .28, d, '#c08a52', x, .14, z, 0, 0, 0, .03);
    k.ball(.18, '#e0c07a', -.35, .2, .2, 1.4, .5, 1.2, 7); k.ball(.12, '#e0c07a', .3, .2, -.3, 1, .6, 1, 6);
    k.cyl(.09, .07, .16, '#e0503a', .35, .3, .35, 0, 0, 0, 8); k.box(.05, .02, .22, '#4a8ad0', .1, .24, .45, 0, .5, 0, 0);
    k.cyl(.04, .04, 1.3, '#f4f1ea', .55, .85, -.55, 0, 0, 0, 6); k.cone(.55, .35, '#e0503a', .55, 1.55, -.55, 0, 0, 0, 12);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; k.ball(.05, '#f4f1ea', .55 + Math.cos(a) * .3, 1.5, -.55 + Math.sin(a) * .3, 1, .6, 1, 5); }
    return [[k, matSolid]];
  });
}
// качалка-балансир 3×1
export function seesaw() {
  return make('seesaw', () => {
    const [k] = kits();
    k.box(.3, .42, .3, '#4a8ad0', 0, .21, 0, 0, 0, 0, .04); k.cyl(.05, .05, .5, '#555', 0, .42, 0, Math.PI / 2, 0, 0, 6);
    k.box(2.7, .07, .26, '#f2b632', 0, .5, 0, 0, 0, .12, .02);
    for (const s of [-1, 1]) { const y = .5 - s * .16; k.box(.3, .06, .28, '#e0503a', s * 1.15, y + .06, 0, 0, 0, .12, .02); k.beam([s * .95, y + .04, -.1], [s * .95, y + .38, -.1], .03, '#555'); k.beam([s * .95, y + .04, .1], [s * .95, y + .38, .1], .03, '#555'); k.cyl(.025, .025, .24, '#555', s * .95, y + .38, 0, Math.PI / 2, 0, 0, 5); }
    return [[k, matSolid]];
  });
}
// карусель 2×2: круглая платформа, ручки, столб с крышей-зонтиком
export function carousel() {
  return make('carousel', () => {
    const [k] = kits(), C = ['#e0503a', '#f2b632', '#4a8ad0', '#5bb04a', '#b25ac4', '#e07a2a'];
    k.cyl(.95, .95, .12, '#6d6f78', 0, .14, 0, 0, 0, 0, 24);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; k.box(.9, .03, .3, C[i], Math.cos(a + .5) * .45, .215, Math.sin(a + .5) * .45, 0, -(a + .5), 0, 0); }
    k.cyl(.06, .06, 1.1, '#f4f1ea', 0, .75, 0, 0, 0, 0, 8); k.cone(.5, .3, '#e0503a', 0, 1.42, 0, 0, 0, 0, 12); k.ball(.08, '#f2b632', 0, 1.6, 0, 1, 1, 1, 6);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; k.beam([Math.cos(a) * .78, .2, Math.sin(a) * .78], [Math.cos(a) * .55, .75, Math.sin(a) * .55], .03, '#d8d8d8'); k.beam([Math.cos(a) * .55, .75, Math.sin(a) * .55], [0, .9, 0], .025, '#d8d8d8'); }
    return [[k, matSolid]];
  });
}

// ---------- ограды ----------
// open4 — общественный участок: проходы посередине всех четырёх сторон
export function fence(style, open4) {
  return make('fence|' + style + (open4 ? '|4' : ''), () => {
    const [k, w] = kits();
    const hw = PW / 2 - .1, hd = PD / 2 - .1, gate = open4 ? .95 : .6;
    // отрезки: [x1, z1, x2, z2]
    const segs = open4
      ? [[-hw, -hd, -gate, -hd], [gate, -hd, hw, -hd], [-hw, -hd, -hw, -gate], [-hw, gate, -hw, hd], [hw, -hd, hw, -gate], [hw, gate, hw, hd], [-hw, hd, -gate, hd], [gate, hd, hw, hd]]
      : [[-hw, -hd, hw, -hd], [-hw, -hd, -hw, hd], [hw, -hd, hw, hd], [-hw, hd, -gate, hd], [gate, hd, hw, hd]];
    const gaps = open4 ? [[0, hd, 1], [0, -hd, 1], [-hw, 0, 0], [hw, 0, 0]] : [[0, hd, 1]]; // центр проёма и ось (1 — вдоль x)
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
      } else if (style === 'wattle') { // плетень: колья и переплетённые прутья
        const n = Math.round(len / .45);
        for (let i = 0; i <= n; i++) at(len * i / n, (x, z) => { k.cyl(.035, .045, 1.0, '#7a5a3a', x, .5, z, 0, 0, 0, 5); });
        for (let r = 0; r < 6; r++) { const y = .2 + r * .12; for (let i = 0; i < n; i++) { const o = ((i + r) % 2 ? .035 : -.035); at(len * (i + .5) / n, (x, z) => k.box(along ? len / n + .04 : .05, .05, along ? .05 : len / n + .04, r % 2 ? '#a8824e' : '#946f40', x + (along ? 0 : o), y, z + (along ? o : 0), 0, 0, 0, .02)); } }
      } else if (style === 'ranch') { // жердевой забор: столбы и три жерди
        for (const y of [.28, .55, .82]) bx(len, .09, .09, '#b88a56', y, .03);
        const m = Math.max(1, Math.round(len / 2));
        for (let i = 0; i <= m; i++) at(len * i / m, (x, z) => k.box(.16, 1.0, .16, '#8a5f38', x, .5, z, 0, 0, 0, .03));
      } else if (style === 'brick') { // кирпичный низ, столбы с шапками, решётка
        bx(len, .55, .3, '#b4583e', .27, .02);
        for (let r = 0; r < 4; r++) for (let i = 0; i < len / .5; i++) at(i * .5 + (r % 2) * .25, (x, z) => k.box(along ? .02 : .32, .01, along ? .32 : .02, '#d8c8b0', x, .1 + r * .14, z, 0, 0, 0, 0));
        bx(len + .04, .07, .36, '#d8cfc0', .58, .02);
        const n = Math.round(len / .18); for (let i = 0; i <= n; i++) at(len * i / n, (x, z) => k.box(.025, .55, .025, '#2f3438', x, .88, z, 0, 0, 0, 0));
        bx(len, .04, .04, '#2f3438', 1.15, .01);
        const m = Math.max(1, Math.round(len / 2.6));
        for (let i = 0; i <= m; i++) at(len * i / m, (x, z) => { k.box(.38, 1.3, .38, '#a84f37', x, .65, z, 0, 0, 0, .02); k.box(.46, .09, .46, '#d8cfc0', x, 1.33, z, 0, 0, 0, .02); });
      } else if (style === 'iron') { // кованая ограда парка: прутья с пиками, кирпичные столбы
        const IR = '#2f3438';
        for (const y of [.12, .82]) bx(len, .05, .05, IR, y, .01);
        const n = Math.round(len / .16);
        for (let i = 0; i <= n; i++) at(len * i / n, (x, z) => { k.box(.025, .9, .025, IR, x, .5, z, 0, 0, 0, 0); k.cone(.035, .1, '#3a4045', x, 1.0, z, 0, 0, 0, 4); });
        for (let i = 0; i < len / .64; i++) at(i * .64 + .32, (x, z) => k.torus(.1, .012, IR, x, .62, z, 0, along ? 0 : Math.PI / 2, 0)); // завитки
        const m = Math.max(1, Math.round(len / 3));
        for (let i = 0; i <= m; i++) at(len * i / m, (x, z) => { k.box(.3, 1.05, .3, '#a8553a', x, .52, z, 0, 0, 0, .02); k.box(.38, .08, .38, '#d8cfc0', x, 1.08, z, 0, 0, 0, .02); k.ball(.08, '#d8cfc0', x, 1.17, z, 1, 1, 1, 6); });
      } else if (style === 'chain') { // сквер: белые столбики с провисающей цепью
        const m = Math.max(1, Math.round(len / 1.5));
        for (let i = 0; i <= m; i++) at(len * i / m, (x, z) => { k.cyl(.07, .08, .55, '#f1ede4', x, .27, z, 0, 0, 0, 8); k.ball(.08, '#3a4045', x, .58, z, 1, 1, 1, 7); });
        for (let i = 0; i < m; i++) for (let j = 1; j < 9; j++) { const t = (i + j / 9) / m, sag = Math.sin(j / 9 * Math.PI) * .14; at(len * t, (x, z) => k.ball(.025, '#3a4045', x, .5 - sag, z, 1, 1, 1, 4)); }
      } else if (style === 'kids') { // детская площадка: низкий разноцветный штакетник с круглыми верхушками
        const C = ['#e0503a', '#f2b632', '#4a8ad0', '#5bb04a', '#b25ac4'];
        bx(len, .06, .05, '#f4f1ea', .2, .015); bx(len, .06, .05, '#f4f1ea', .42, .015);
        const n = Math.round(len / .24);
        for (let i = 0; i <= n; i++) at(len * i / n, (x, z) => { const c = C[i % C.length]; k.box(.15, .5, .04, c, x, .27, z, 0, along ? 0 : Math.PI / 2, 0, .02); k.cyl(.075, .075, .04, c, x, .52, z, along ? Math.PI / 2 : 0, 0, along ? 0 : Math.PI / 2, 10); });
      } else if (style === 'shrub') { // магазин: низкая стриженая изгородь с деревянной жердью
        bx(len, .5, .45, '#5b9a3c', .25, .15);
        const n = Math.round(len / .6);
        for (let i = 0; i <= n; i++) at(len * i / n, (x, z) => w.blob(.24, i % 2 ? '#64a443' : '#549236', x, .5, z, 1, .55, 1));
      } else {
        bx(len, .5, .34, '#b9b2a3', .25, .04); bx(len + .06, .08, .42, '#d6d0c4', .53, .03);
        for (let i = 0; i < len / .5; i++) at(i * .5 + .25, (x, z) => k.box(.02, .48, .36, '#a29b8c', x, .25, z, 0, along ? 0 : Math.PI / 2, 0, 0));
        const m = Math.max(1, Math.round(len / 3));
        for (let i = 0; i <= m; i++) at(len * i / m, (x, z) => { k.box(.36, .72, .36, '#c7c0b1', x, .36, z, 0, 0, 0, .04); k.box(.44, .08, .44, '#ddd7cb', x, .76, z, 0, 0, 0, .03); });
      }
    }
    // столбы калитки
    for (const [gx, gz, ax] of gaps) for (const s of [-1, 1]) {
      const P = (o) => [gx + (ax ? s * (gate + o) : 0), gz + (ax ? 0 : s * (gate + o))]; // столб у края проёма
      if (style === 'brick') { const [x, z] = P(.12); k.box(.4, 1.4, .4, '#a84f37', x, .7, z, 0, 0, 0, .02); k.box(.48, .1, .48, '#d8cfc0', x, 1.45, z, 0, 0, 0, .02); continue; }
      if (style === 'iron') { const [x, z] = P(.1); k.box(.34, 1.4, .34, '#a8553a', x, .7, z, 0, 0, 0, .02); k.box(.42, .1, .42, '#d8cfc0', x, 1.43, z, 0, 0, 0, .02); k.ball(.13, '#d8cfc0', x, 1.58, z, 1, 1, 1, 7); continue; }
      const [x, z] = P(.02);
      if (style === 'chain' || style === 'shrub') { k.cyl(.09, .1, .8, style === 'chain' ? '#f1ede4' : '#c48b55', x, .4, z, 0, 0, 0, 8); k.ball(.1, style === 'chain' ? '#3a4045' : '#e8d3a8', x, .84, z, 1, 1, 1, 7); continue; }
      if (style === 'kids') { k.cyl(.1, .1, 1.3, s < 0 ? '#e0503a' : '#4a8ad0', x, .65, z, 0, 0, 0, 10); k.ball(.16, '#f2b632', x, 1.38, z, 1, 1, 1, 8); continue; }
      k.box(.18, 1.0, .18, style === 'stone' ? '#c7c0b1' : style === 'hedge' ? '#c48b55' : post, x, .5, z, 0, 0, 0, .03);
      k.ball(.08, style === 'stone' ? '#ddd7cb' : '#e8d3a8', x, 1.05, z, 1, 1, 1, 7);
    }
    return [[k, matSolid], [w, matWind]];
  });
}

// створки калитки на петлях: {root, leaves:[левая, правая]}; поворот створки 0 — закрыта, ~1.4 — открыта внутрь
export const GATE_HALF = .6;
export function gate(style, noLeaves) {
  const root = new THREE.Group(), hd = PD / 2 - .1, g = GATE_HALF;
  const gc = style === 'stone' || style === 'iron' || style === 'brick' ? '#2f3438' : style === 'wattle' ? '#946f40' : style === 'ranch' ? '#b88a56' : style === 'white' ? '#f4f1ea' : '#c48b55', open = noLeaves || ['chain', 'kids', 'shrub'].includes(style); // у сквера, площадки и магазина вход без створок
  const leaves = [-1, 1].map(s => {
    const piv = new THREE.Group(); piv.position.set(s * g, 0, hd); root.add(piv);
    const leaf = make('gleaf|' + style, () => {
      const [k] = kits();
      k.box(g - .06, .07, .05, gc, g / 2, .22, 0, 0, 0, 0, .01); k.box(g - .06, .07, .05, gc, g / 2, .6, 0, 0, 0, 0, .01);
      for (let i = 0; i < 3; i++) k.box(.06, .62, .04, gc, .16 + i * .17, .4, 0, 0, 0, 0, .01);
      k.box(.04, .66, .05, gc, .08, .41, 0, 0, 0, 0, .01);
      k.ball(.03, '#d8b04a', g - .1, .42, .04, 1, 1, 1, 5);
      return [[k, matSolid]];
    });
    if (s > 0) leaf.rotation.y = Math.PI;
    if (!open) piv.add(leaf); return piv;
  });
  return { root, leaves };
}

// ---------- люди и машины ----------
// человек: c — цвета и надетое (см. wearLook): shirtK, pantsK, bootsK, head, neck, back, belt, gloves
// сарафан своей расцветки: узор кольцами по юбке и на груди, пояс и кайма
function dressPat(k, [p, q]) {
  patOn(k, p, q, 0, 1.02, .127, .3, .2, .09); k.box(.36, .045, .262, q, 0, .885, 0, 0, 0, 0, .02); k.cyl(.325, .345, .035, q, 0, .475, 0, 0, Math.PI / 4, 0, 8);
  if (!p) return; if (p === 'stripes' || p === 'check') { for (let i = 0; i < 3; i++) { const h = .55 + i * .1, r = .34 * (1 - (h - .45) / .5) + .008; k.cyl(r - .02, r, .035, q, 0, h, 0, 0, Math.PI / 4, 0, 8); } }
  if (p !== 'stripes') for (let j = 0; j < 3; j++) { const h = .54 + j * .1, r = .335 * (1 - (h - .45) / .5) * .96 + .012, n = 10 - j * 2; for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r; if (p === 'flowers') { for (let m = 0; m < 5; m++) { const e = m * 1.257; k.ball(.013, q, x + Math.cos(a) * Math.sin(e) * .02, h + Math.cos(e) * .02, z - Math.sin(a) * Math.sin(e) * .02, 1, 1, 1, 5); } k.ball(.012, '#edc043', x * 1.03, h, z * 1.03, 1, 1, 1, 5); } else if (p === 'hearts') { for (const s of [-1, 1]) k.ball(.018, q, x + Math.cos(a) * s * .013, h + .01, z - Math.sin(a) * s * .013, 1, 1, 1, 6); k.ball(.016, q, x, h - .01, z, 1, 1.3, 1, 6); } else k.ball(.02, q, x, h + (p === 'zigzag' ? (i % 2 - .5) * .04 : 0), z, 1, 1, 1, 6); } }
}
export function person(c) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const key = JSON.stringify(c);
  body.add(make('pb|' + key, () => {
    const [k] = kits(), SH = c.shirt, PN = c.pants;
    // туловище
    if (c.shirtK === 'dress') { k.box(.4, .3, .25, SH, 0, 1.0, 0, 0, 0, 0, .09); k.cone(.34, .5, SH, 0, .7, 0, 0, Math.PI / 4, 0, 8); if (c.shirtP) dressPat(k, c.shirtP); else for (let i = 0; i < 10; i++) k.ball(.025, '#fff6f0', (i % 3 - 1) * .12, .62 + Math.floor(i / 3) * .12, .2 + (i % 2) * .02, 1, 1, .4, 5); }
    else k.box(.42, .48, .26, SH, 0, .92, 0, 0, 0, 0, .09);
    if (c.shirtP && c.shirtK !== 'dress') { const [p, q] = c.shirtP, J = c.shirtK === 'jumper'; for (const f of ['z', '-z']) patOn(k, p, q, 0, .92, f === 'z' ? .131 : -.131, .34, .36, .1, f); if (p === 'stripes') for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.box(.012, .04, .19, q, s * .21, .785 + i * .09, 0, 0, 0, 0, 0); k.box(J ? .2 : .17, J ? .08 : .035, J ? .28 : .27, q, 0, J ? 1.15 : 1.16, 0, 0, 0, 0, .02); if (J) k.box(.44, .06, .28, q, 0, .71, 0, 0, 0, 0, .03); }
    if (c.shirtK === 'check') for (let i = 0; i < 4; i++) { k.box(.43, .035, .27, sh(SH, .7), 0, .76 + i * .11, 0); k.box(.035, .49, .27, sh(SH, .7), -.15 + i * .1, .92, 0); }
    if (c.shirtK === 'knit') { k.box(.44, .07, .28, sh(SH, .8), 0, .7, 0, 0, 0, 0, .03); k.box(.2, .07, .28, sh(SH, .8), 0, 1.15, 0, 0, 0, 0, .03); for (let i = 0; i < 3; i++) k.box(.44, .02, .27, '#f4efe2', 0, .86 + i * .07, 0); }
    if (c.shirtK === 'stripes') { for (let i = 0; i < 6; i++) k.box(.43, .032, .27, '#2f5f9c', 0, .735 + i * .072, 0, 0, 0, 0, .012); k.box(.2, .06, .28, '#2f5f9c', 0, 1.15, 0, 0, 0, 0, .03); }
    if (c.shirtK === 'uniform') { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.ball(.02, '#e8b83a', s * .06, .8 + i * .09, .135, 1, 1, .6, 6); k.box(.22, .07, .28, sh(SH, .7), 0, 1.14, 0, 0, 0, 0, .03); for (const s of [-1, 1]) k.box(.1, .03, .2, '#e8b83a', s * .17, 1.165, 0, 0, 0, 0, .01); k.box(.44, .05, .28, '#1c1f28', 0, .72, 0, 0, 0, 0, .02); }
    if (c.shirtK === 'deer') { // олень на груди и снежинки по поясу
      const F = '#fbf6ea', px = (x, y) => k.box(.034, .034, .012, F, x * .034, .93 + y * .034, .134, 0, 0, 0, 0); k.box(.44, .06, .28, sh(SH, .8), 0, .7, 0, 0, 0, 0, .03); k.box(.2, .07, .28, sh(SH, .8), 0, 1.15, 0, 0, 0, 0, .03);
      for (const [x, y] of [[-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [-3, -1], [1, -1], [-3, -2], [1, -2], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [2, 2], [3, 2], [2, 3], [1, 4], [3, 4], [-4, 1]]) px(x, y); for (let i = 0; i < 6; i++) k.box(.03, .03, .275, F, -.17 + i * .068, 1.09 - (i % 2) * .025, 0, 0, 0, .78, 0);
    }
    if (c.shirtK === 'coat') { k.cone(.33, .5, SH, 0, .72, 0, 0, Math.PI / 8, 0, 14); const FW = '#f7f3ea'; k.torus(.27, .05, FW, 0, .5, 0, Math.PI / 2); k.box(.08, .62, .05, FW, 0, .88, .13, -.12, 0, 0, .02); k.torus(.14, .05, FW, 0, 1.15, 0, Math.PI / 2); k.box(.44, .06, .28, '#e8b83a', 0, .86, 0, 0, 0, 0, .02); }
    else if (c.shirtK !== 'dress') k.box(.4, .16, .25, PN, 0, .66, 0, 0, 0, 0, .05);
    if (c.pantsK === 'overalls' && c.shirtK !== 'dress') { k.box(.3, .28, .265, PN, 0, .85, 0, 0, 0, 0, .04); for (const s of [-1, 1]) { k.box(.05, .36, .27, PN, s * .12, 1.0, 0); k.ball(.025, '#e2c25a', s * .12, 1.0, .14, 1, 1, 1, 5); } }
    // голова
    k.ball(.21, c.skin, 0, 1.38, 0, 1, 1, 1, 12);
    if (c.head !== 'kerchief' && c.head !== 'ushanka') k.ball(.225, c.hair, 0, 1.45, -.04, 1, .82, 1, 12);
    for (const s of [-1, 1]) k.ball(.028, '#2a2420', s * .075, 1.39, .19, 1, 1, 1, 5);
    k.ball(.03, sh(c.skin, .88), 0, 1.33, .21, 1, 1, 1, 5);
    const HC = c.headC;
    if (c.head === 'cap') { k.ball(.23, HC, 0, 1.5, -.01, 1, .62, 1, 12); k.box(.24, .03, .18, c.headP?.[1] || HC, 0, 1.5, .2, -.15, 0, 0, .02); k.ball(.03, c.headP?.[1] || '#fff', 0, 1.64, 0, 1, 1, 1, 5); }
    if (c.head === 'panama') { k.ball(.23, HC, 0, 1.52, 0, 1, .6, 1, 12); k.cyl(.33, .36, .04, HC, 0, 1.52, 0, .08, 0, 0, 16); if (c.headP) k.cyl(.226, .234, .05, c.headP[1], 0, 1.56, 0, .04, 0, 0, 20); }
    if (c.head === 'straw') { k.cyl(.19, .22, .18, HC, 0, 1.62, 0, 0, 0, 0, 14); k.cyl(.45, .45, .03, HC, 0, 1.53, 0, 0, 0, 0, 18); k.cyl(.225, .225, .05, '#c0453a', 0, 1.57, 0, 0, 0, 0, 14); }
    if (c.head === 'kerchief') { k.ball(.235, HC, 0, 1.45, -.02, 1, .85, 1.02, 12); k.cone(.09, .14, HC, 0, 1.28, -.2, 2.6, 0, 0, 5); for (let i = 0; i < 5; i++) k.ball(.02, '#fff', -.12 + i * .06, 1.55, .12, 1, 1, .5, 4); }
    if (c.head === 'santa') { k.torus(.2, .055, '#f7f3ea', 0, 1.5, -.01, Math.PI / 2 - .08); k.cone(.21, .3, HC, 0, 1.66, -.02, -.1, 0, 0, 14); k.cone(.1, .24, HC, .07, 1.79, -.1, -.9, 0, -.7, 10); k.ball(.065, '#f7f3ea', .17, 1.79, -.18, 1, 1, 1, 8); }
    if (c.head === 'pirate') { k.ball(.225, HC, 0, 1.52, -.02, 1, .85, 1, 13); k.cyl(.36, .3, .05, HC, 0, 1.5, -.02, 0, 0, 0, 18); k.box(.56, .2, .05, HC, 0, 1.6, .2, -.25, 0, 0, .03); for (const s of [-1, 1]) k.box(.05, .2, .46, HC, s * .24, 1.6, -.1, 0, s * .5, s * -.25, .03); k.box(.58, .025, .055, '#e8b23a', 0, 1.7, .176, -.25, 0, 0, .01); k.ball(.055, '#fbf6ea', 0, 1.615, .232, 1, 1, .4, 9); k.box(.06, .035, .02, '#fbf6ea', 0, 1.565, .243, 0, 0, 0, .008); for (const s of [-1, 1]) k.ball(.014, '#1c1a20', s * .02, 1.62, .253, 1, 1, .5, 5); }
    if (c.head === 'captain') { k.cyl(.27, .225, .12, HC, 0, 1.62, -.02, .06, 0, 0, 20); k.cyl(.222, .222, .1, '#24324a', 0, 1.53, -.01, 0, 0, 0, 20); k.cyl(.226, .226, .025, '#e8b23a', 0, 1.555, -.01, 0, 0, 0, 20); k.box(.26, .025, .14, '#1c1f28', 0, 1.49, .2, .3, 0, 0, .012); k.ball(.04, '#e8b23a', 0, 1.6, .225, 1, 1.2, .5, 8); }
    if (c.head === 'bunny') { k.torus(.215, .022, '#e77fa0', 0, 1.46, 0, 0, 0, 0); for (const s of [-1, 1]) { k.ball(.06, HC, s * .1, 1.78, -.01, 1, 2.9, .6, 10); k.ball(.034, '#f7b3c6', s * .1, 1.78, .025, 1, 3.4, .5, 8); } }
    if (c.head === 'party') { k.cone(.17, .42, HC, .04, 1.76, -.01, 0, 0, -.12, 18); for (let i = 0; i < 12; i++) { const h = i / 12, a = i * 2.2, r = .165 * (1 - h) + .01; k.ball(.024, ['#f2b632', '#fbf6ea', '#e8506a'][i % 3], .02 + h * .045 + Math.cos(a) * r, 1.57 + h * .38, Math.sin(a) * r, 1, 1, 1, 6); } k.ball(.06, '#f2b632', .066, 1.97, -.01, 1, 1, 1, 9); }
    if (c.head === 'witch') { k.cyl(.4, .42, .03, HC, 0, 1.53, -.01, -.06, 0, 0, 24); k.cone(.215, .42, HC, 0, 1.73, -.02, -.08, 0, 0, 16); k.cone(.09, .24, HC, .05, 1.95, -.09, -.8, 0, -.6, 9); k.cyl(.212, .216, .06, '#e8762a', 0, 1.57, -.01, -.06, 0, 0, 20); k.box(.08, .07, .02, '#f2c93a', 0, 1.58, .21, -.06, 0, 0, .008); }
    if (c.head === 'pompom' && c.headP) { const q = c.headP[1]; k.ball(.235, HC, 0, 1.5, -.01, 1, .82, 1, 13); k.torus(.205, .05, q, 0, 1.46, -.01, Math.PI / 2 - .06); k.ball(.085, q, 0, 1.73, -.02, 1, 1, 1, 9); k.torus(.19, .016, q, 0, 1.6, -.015, Math.PI / 2 - .06); }
    else if (c.head === 'pompom') { k.ball(.235, HC, 0, 1.5, -.01, 1, .82, 1, 13); k.torus(.205, .05, '#fbf6ea', 0, 1.46, -.01, Math.PI / 2 - .06); k.ball(.085, '#fbf6ea', 0, 1.73, -.02, 1, 1, 1, 9); for (let i = 0; i < 9; i++) { const a = i * .698; k.ball(.024, '#fbf6ea', Math.cos(a) * .205, 1.56, Math.sin(a) * .205 - .01, 1, 1, 1, 5); } }
    if (c.head === 'wreath') for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, x = Math.sin(a) * .23, z = Math.cos(a) * .23 - .02; k.ball(i % 2 ? .045 : .062, i % 2 ? '#5d9a3c' : [HC, '#f2d23a', '#fbf4e6', '#6f8fe0'][(i >> 1) % 4], x, 1.55, z, 1, .8, 1, 7); }
    if (c.head === 'ushanka') { k.ball(.25, HC, 0, 1.47, -.01, 1, .78, 1, 12); k.box(.42, .1, .1, sh(HC, 1.2), 0, 1.58, .18, 0, 0, 0, .04); for (const s of [-1, 1]) k.box(.08, .22, .18, sh(HC, 1.2), s * .23, 1.32, 0, 0, 0, s * .1, .04); }
    // шея
    if (c.neck === 'scarf') { k.torus(.15, .05, c.neckC, 0, 1.17, 0, Math.PI / 2); k.box(.1, .26, .05, c.neckC, .08, 1.02, .15, .1, 0, .1, .02); }
    if (c.neck === 'candy') { for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6; k.ball(.062, i % 2 ? c.neckC : c.neckP?.[1] || '#fbf6ea', Math.sin(q) * .15, 1.17, Math.cos(q) * .15, 1, .9, 1, 7); } for (let i = 0; i < 5; i++) k.box(.11, .062, .05, i % 2 ? c.neckP?.[1] || '#fbf6ea' : c.neckC, .08, 1.12 - i * .06, .17, .1, 0, .06, .015); }
    if (c.neck === 'bagels') for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI - Math.PI / 2; k.torus(.055, .024, i % 2 ? c.neckC : '#e8b566', Math.sin(a) * .19, 1.12 - Math.cos(a) * .2, .13 + Math.cos(a) * .035, 0, i % 2 * .7, 0); }
    if (c.neck === 'beads') for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI - Math.PI / 2; k.ball(.032, i % 2 ? c.neckC : '#f4e9c0', Math.sin(a) * .15, 1.12 - Math.cos(a) * .07, .13 + Math.cos(a) * .02, 1, 1, 1, 5); }
    // за спиной
    const BC = c.backC;
    if (c.back === 'backpack') { k.box(.34, .4, .16, BC, 0, .95, -.2, 0, 0, 0, .06); k.box(.26, .14, .05, sh(BC, .8), 0, .86, -.29, 0, 0, 0, .03); for (const s of [-1, 1]) k.box(.05, .42, .03, sh(BC, .7), s * .13, .97, .135); }
    if (c.back === 'basket') { k.cyl(.2, .16, .46, BC, 0, 1.0, -.25, 0, 0, 0, 10); k.cyl(.205, .205, .04, sh(BC, .7), 0, 1.22, -.25, 0, 0, 0, 10); k.ball(.08, '#e8503a', -.06, 1.26, -.26); k.ball(.07, '#7cb342', .07, 1.27, -.22); for (const s of [-1, 1]) k.box(.04, .42, .03, sh(BC, .6), s * .13, .97, .135); }
    if (c.back === 'cape') { k.box(.5, .66, .05, BC, 0, .82, -.17, .08, 0, 0, .03); k.box(.46, .08, .3, BC, 0, 1.16, 0, 0, 0, 0, .04); k.ball(.2, BC, 0, 1.3, -.16, 1, .8, .6, 10); if (c.backP) { const [p, q] = c.backP; patOn(k, p, q, 0, .84, -.212, .42, .5, .13, '-z'); k.box(.47, .05, .31, q, 0, 1.13, 0, 0, 0, 0, .02); k.box(.51, .05, .06, q, 0, .51, -.195, .08, 0, 0, .02); } }
    // пояс
    const LC = c.beltC;
    if (c.belt === 'belt' || c.belt === 'tools') { k.box(.43, .06, .27, LC, 0, .72, 0, 0, 0, 0, .02); k.box(.07, .06, .02, '#d9b24a', 0, .72, .14); }
    if (c.belt === 'tools') { k.box(.1, .14, .07, sh(LC, .8), .17, .65, .1, 0, 0, 0, .02); k.cyl(.012, .012, .14, '#c4c8cc', .15, .76, .12, 0, 0, 0, 5); k.box(.06, .04, .03, '#d04a3a', .2, .8, .12); k.box(.09, .12, .07, sh(LC, .8), -.17, .65, .1, 0, 0, 0, .02); }
    if (c.belt === 'apron') { k.box(.36, .46, .02, LC, 0, .7, .14, 0, 0, 0, .01); k.box(.2, .1, .025, sh(LC, .85), 0, .63, .155, 0, 0, 0, .01); k.box(.44, .04, .27, c.beltP?.[1] || sh(LC, .85), 0, .86, 0); if (c.beltP) { patOn(k, c.beltP[0], c.beltP[1], 0, .7, .152, .3, .3, .09); k.box(.36, .03, .024, c.beltP[1], 0, .485, .14, 0, 0, 0, .008); } }
    return [[k, matSolid]];
  }));
  const limb = (key, fn, x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); p.add(make(key, fn)); body.add(p); return p; };
  const tall = c.bootsK === 'tall', shorts = c.pantsK === 'shorts' || c.shirtK === 'dress', BT = c.boots || '#3a2c24';
  const PP = c.shirtK === 'dress' ? null : c.pantsP, legs = [-1, 1].map(s => limb(`pl|${c.pants}|${BT}|${tall}|${shorts}|${c.skin}|${PP || ''}`, () => {
    const [k] = kits();
    if (shorts) { if (c.shirtK !== 'dress') k.box(.155, .2, .175, c.pants, 0, -.1, 0, 0, 0, 0, .05); k.box(.12, shorts && c.shirtK === 'dress' ? .52 : .34, .13, c.skin, 0, shorts && c.shirtK === 'dress' ? -.26 : -.36, 0, 0, 0, 0, .04); }
    else k.box(.15, .52, .17, c.pants, 0, -.26, 0, 0, 0, 0, .05);
    if (PP) { const H = shorts ? .15 : .42, y = shorts ? -.1 : -.25, z = shorts ? .091 : .088; for (const f of ['z', '-z']) patOn(k, PP[0], PP[1], 0, y, f === 'z' ? z : -z, .11, H, .075, f); k.box(shorts ? .16 : .156, .03, .18, PP[1], 0, shorts ? -.2 : -.49, 0, 0, 0, 0, .01); }
    if (tall) k.box(.17, .3, .2, BT, 0, -.44, .01, 0, 0, 0, .05);
    k.box(.16, .1, .25, BT, 0, -.55, .03, 0, 0, 0, .04);
    if (c.bootsK === '' && BT === '#f2f2ee') k.box(.165, .03, .255, '#d0453a', 0, -.58, .03);
    return [[k, matSolid]];
  }, s * .1, .62));
  const HN = c.gloves || c.skin, sleeve = c.shirtK === 'dress' ? c.skin : c.shirt, CF = c.shirtK !== 'dress' && c.shirtP?.[1];
  const arms = [-1, 1].map(s => limb('pa|' + sleeve + HN + (CF || '') + (c.glovesP || ''), () => { const [k] = kits(); k.box(.12, .42, .14, sleeve, 0, -.19, 0, 0, 0, 0, .05); if (CF) k.box(.128, .045, .148, CF, 0, -.36, 0, 0, 0, 0, .02); if (c.glovesP) k.box(.135, .06, .155, c.glovesP[1], 0, -.4, 0, 0, 0, 0, .03); k.ball(c.gloves ? .08 : .07, HN, 0, -.45, 0, 1, 1, 1, 7); return [[k, matSolid]]; }, s * .28, 1.12));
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

// лоуполи-деревья для леса (как в «Зелёном Городе»): ель, берёза, лиственное; k.off — где стоит
export function treeKit(k, x, z, kind, s = 1) {
  k.off = [x, 0, z];
  if (kind === 'fir') { k.cyl(.07 * s, .11 * s, .5 * s, '#5a3a24', 0, .25 * s, 0); for (let i = 0; i < 4; i++) k.cone((.62 - i * .13) * s, .7 * s, ['#2f6b47', '#357651', '#3d825a', '#468d62'][i], (rnd() - .5) * .04, (.65 + i * .42) * s, 0, 0, rnd() * 3, 0, 9); }
  else if (kind === 'birch') {
    k.cyl(.06 * s, .09 * s, 1.5 * s, '#f1ede4', 0, .75 * s, 0, 0, 0, .04); for (let i = 0; i < 7; i++) k.box(.09 * s, .025, .06, '#3a352f', (rnd() - .5) * .06, (.2 + i * .18) * s, .06 * s, 0, rnd() * 2 - 1, 0, 0);
    for (let i = 0; i < 6; i++) { const a = i * 1.1; k.blob((.36 - i * .02) * s, ['#8bb04a', '#9cbf52', '#7da544'][i % 3], Math.cos(a) * .26 * s, (1.15 + i * .18) * s, Math.sin(a) * .26 * s, 1, 1.15, 1); }
  } else { k.cyl(.09 * s, .15 * s, .9 * s, '#7a5232', 0, .45 * s, 0); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.blob((.48 - (i > 4) * .06) * s, ['#4f8f3f', '#5d9d47', '#468338'][i % 3], Math.cos(a) * .36 * s * (i < 5), (1.15 + (i % 2) * .25 + (i > 4) * .42) * s, Math.sin(a) * .36 * s * (i < 5)); } }
  k.off = [0, 0, 0];
}

// живые языки пламени под купелью: группа конусов, main.js качает их каждый кадр (userData.fl)
const flameGeo = new THREE.ConeGeometry(1, 1, 7); flameGeo.translate(0, .5, 0);
const flameMats = ['#ffd23a', '#ff9a26', '#ff6a1a'].map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending }));
const sparkGeo = new THREE.OctahedronGeometry(.025);
export function flames() {
  const g = new THREE.Group(), fl = [];
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI * 2 / 16 + (i % 2) * .2, r = i % 2 ? .6 : .4, m = new THREE.Mesh(flameGeo, flameMats[i % 3]);
    m.position.set(Math.sin(a) * r, .04, Math.cos(a) * r); m.castShadow = false; m.renderOrder = 2;
    fl.push({ m, ph: i * 1.7, sp: 7 + (i % 5), w: .085 + (i % 3) * .02, h: .3 + (i % 4) * .07 }); g.add(m);
  }
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(sparkGeo, flameMats[0]); fl.push({ m, ph: i / 8, spark: true, a: i * 2.4, r: .3 + (i % 3) * .15 }); g.add(m); }
  g.userData.fl = fl; return g;
}
// огонь в очаге: языки в ряд шириной w (камин, печь)
export function hearthFlames(w = .6, k = .6) {
  const g = new THREE.Group(), fl = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(flameGeo, flameMats[i % 3]); m.position.set((i / 8 - .5) * w, 0, ((i * 5) % 3 - 1) * .06); m.renderOrder = 2;
    fl.push({ m, ph: i * 1.3, sp: 7 + (i % 4), w: (.07 + (i % 3) * .02) * k / .6, h: (.32 + (i % 4) * .08) * k / .6 }); g.add(m);
  }
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(sparkGeo, flameMats[0]); fl.push({ m, ph: i / 5, spark: true, a: i * 2.4, r: .08 + (i % 3) * .05 }); g.add(m); }
  g.userData.fl = fl; return g;
}
export function animFlames(g, t) {
  for (const f of g.userData.fl) {
    if (f.spark) { const k = (t * .7 + f.ph) % 1; f.m.position.set(Math.sin(f.a + k * 2) * f.r, .1 + k * .45, Math.cos(f.a + k * 2) * f.r); f.m.scale.setScalar(1 - k); continue; }
    const s = .65 + .35 * Math.sin(t * f.sp + f.ph) + .15 * Math.sin(t * 17 + f.ph * 3);
    f.m.scale.set(f.w * (1.1 - s * .25), f.h * s, f.w * (1.1 - s * .25));
    f.m.rotation.set(Math.sin(t * 5 + f.ph) * .18, 0, Math.cos(t * 6 + f.ph) * .18);
  }
}
