// Новогодние модели: ёлка, гирлянды, снеговик, подарки, олень, сани, ледяной замок.
import * as THREE from 'three';
import { Kit, matSolid, matSolid0 } from './kit.js';
import { PW, PD } from './layout.js';

// лампочки гирлянд: две очереди мигают попеременно
export const matLA = new THREE.MeshBasicMaterial({ vertexColors: true }), matLB = matLA.clone();
const LC = ['#ff4a3d', '#ffc93a', '#3fd06a', '#4aa8ff', '#ff7ad0'];
const sh = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const cache = new Map();
// fn(k, a, b): твёрдое, первая и вторая очередь лампочек
function make(key, fn, solid = matSolid0) {
  let parts = cache.get(key);
  if (!parts) { const k = new Kit(.04), a = new Kit(0), b = new Kit(0); fn(k, a, b); cache.set(key, parts = [[k, solid], [a, matLA], [b, matLB]].filter(([x]) => x.parts.length).map(([x, m]) => [x.geo(), m])); }
  const g = new THREE.Group();
  for (const [geo, m] of parts) { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = m === solid; g.add(o); }
  return g;
}
const bulb = (k, r, c, x, y, z, sy = 1) => k.put(new THREE.OctahedronGeometry(r, 1), c, x, y, z, 0, 0, 0, 1, sy, 1);
// провод с провисом между точками a и b; лампочки через step
function strand(k, la, lb, a, b, sag, step, r = .05, n0 = 0) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), N = Math.max(2, Math.round(L / step));
  const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t];
  for (let i = 0; i < N; i++) {
    if (i % 2 === 0) k.beam(P(i / N), P(Math.min(1, (i + 2) / N)), .018, '#2d3a2c');
    const [x, y, z] = P((i + .5) / N); bulb(i % 2 ? la : lb, r, LC[(i + n0) % 5], x, y - .05, z, 1.35);
  }
  return N;
}
// на доме: под карнизом кругом и венок на двери
export function houseLights(h) {
  const L = h.level || 1, flat = h.roof === 'flat';
  return make(`house|${L}|${flat}`, (k, a, b) => {
    const W = L > 1 ? 3.3 : 3, D = L > 1 ? 2.5 : 2.3, y = .24 + (L === 3 ? 2.75 : 1.5) + (flat ? .1 : .02), x = W / 2 + (flat ? .16 : .3), z = D / 2 + (flat ? .18 : .36);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) strand(k, a, b, [-x + i * x / 2, y, s * z], [-x + (i + 1) * x / 2, y, s * z], .1, .17, .042, i);
      for (let i = 0; i < 3; i++) strand(k, a, b, [s * x, y, -z + i * z * 2 / 3], [s * x, y, -z + (i + 1) * z * 2 / 3], .1, .17, .042, i);
    }
    const fz = D / 2 + .13; k.torus(.15, .05, '#2f7a3c', 0, .86, fz, 0, 0, 0); k.torus(.15, .03, '#4f9a4a', 0, .86, fz + .03, 0, 0, .3);
    for (let i = 0; i < 7; i++) k.ball(.024, i % 2 ? '#e23d2f' : '#f6c93a', Math.cos(i * .9) * .15, .86 + Math.sin(i * .9) * .15, fz + .06, 1, 1, 1, 5);
    for (const s of [-1, 1]) k.box(.1, .06, .03, '#d4322f', s * .06, .7, fz + .06, 0, 0, s * .5, .01);
  });
}
// вдоль ограды на столбиках: перед и бока (open4 — общественный участок, проходы со всех сторон)
export function fenceLights(open4) {
  return make('fence|' + !!open4, (k, a, b) => {
    const hw = PW / 2 - .1, hd = PD / 2 - .1, g = open4 ? 1.1 : .75, H = 1.35;
    const line = (x1, z1, x2, z2) => {
      const N = Math.max(1, Math.round(Math.hypot(x2 - x1, z2 - z1) / 2.4)), P = i => [x1 + (x2 - x1) * i / N, H - .04, z1 + (z2 - z1) * i / N]; let c = 0;
      for (let i = 0; i <= N; i++) { const [x, , z] = P(i); k.cyl(.035, .045, H, '#7a5232', x, H / 2, z, 0, 0, 0, 6); k.ball(.055, '#f6c93a', x, H + .03, z, 1, 1, 1, 6); if (i < N) c += strand(k, a, b, P(i), P(i + 1), .26, .32, .058, c); }
    };
    line(-hw, hd, -g, hd); line(g, hd, hw, hd);
    if (open4) { line(-hw, -hd, -g, -hd); line(g, -hd, hw, -hd); for (const s of [-1, 1]) { line(s * hw, -hd, s * hw, -g); line(s * hw, g, s * hw, hd); } }
    else for (const s of [-1, 1]) line(s * hw, -hd, s * hw, hd);
  });
}
function giftBox(k, x, z, w, h, c, r, y = 0, ry = 0) {
  const g = new Kit(.02); g.box(w, h, w, c, 0, h / 2, 0, 0, 0, 0, .02); g.box(w * 1.06, h * .22, w * 1.06, sh(c, .86), 0, h * .92, 0, 0, 0, 0, .015);
  g.box(w * .2, h * 1.07, w * 1.08, r, 0, h * .53, 0, 0, 0, 0, .006); g.box(w * 1.08, h * 1.07, w * .2, r, 0, h * .53, 0, 0, 0, 0, .006);
  for (const s of [-1, 1]) g.torus(w * .15, w * .05, r, s * w * .14, h * 1.12, 0, 0, s * .5, 0);
  k.addKit(g, x, y, z, ry);
}
// ёлка: ярусы лап, шары, гирлянда спиралью, звезда; big — городская, с горой подарков
export function xtree(big) {
  return make('tree|' + !!big, (k, a, b) => {
    const T = big ? 7 : 5, H = big ? 4.6 : 3, R = big ? 1.5 : .98, rad = y => R * (1 - (y - .4) / (H + .25));
    k.cyl(.12, .16, .6, '#6e4e31', 0, .3, 0, 0, 0, 0, 8); k.cyl(.36, .3, .3, '#c0432f', 0, .15, 0, 0, 0, 0, 12); k.cyl(.38, .38, .06, '#f6c93a', 0, .29, 0, 0, 0, 0, 12);
    for (let i = 0; i < T; i++) {
      const y = .45 + i * H / T, r = rad(y) * 1.06, n = 11 - Math.floor(i * .6), hh = H / T * 1.75;
      k.cone(r * .86, hh, i % 2 ? '#4a9f5e' : '#418f55', 0, y + hh / 2, 0, 0, i * .4, 0, 12);
      for (let j = 0; j < n; j++) { const q = j / n * 6.283 + i * .5; k.cone(r * .24, r * .62, i % 2 ? '#55ac69' : '#4a9f5e', Math.cos(q) * r * .7, y + .07, Math.sin(q) * r * .7, 0, -q, -1.95, 5); k.ball(r * .085, '#f6faff', Math.cos(q) * r * .97, y + .02, Math.sin(q) * r * .97, 1.3, .6, 1.3, 8); }
    }
    const BC = ['#e23d2f', '#f6c93a', '#4d8ac9', '#f4f1ea', '#c05ad0'], nb = big ? 44 : 22;
    for (let i = 0; i < nb; i++) { const y = .62 + (i / nb) * (H - .5), q = i * 2.4, r = rad(y) * .94; k.ball(big ? .1 : .075, BC[i % 5], Math.cos(q) * r, y, Math.sin(q) * r, 1, 1, 1, 8); }
    const nl = big ? 90 : 44; for (let i = 0; i < nl; i++) { const t = i / nl, y = .55 + t * (H - .25), q = t * (big ? 38 : 26), r = rad(y) * 1.01; bulb(i % 2 ? a : b, big ? .058 : .045, LC[i % 5], Math.cos(q) * r, y, Math.sin(q) * r); }
    const sy = H + .62, sr = big ? .34 : .22; // звезда
    for (let i = 0; i < 5; i++) { const q = i * Math.PI * .4; k.put(new THREE.ConeGeometry(sr * .42, sr * 1.25, 4), '#ffd23a', Math.sin(q) * sr * .6, sy + Math.cos(q) * sr * .6, 0, 0, 0, -q, 1, 1, .5); }
    a.ball(sr * .42, '#ffd23a', 0, sy, 0, 1, 1, .8, 8);
    const G = big ? [[-.85, 1.15, .42, '#d4322f', '#f6e9c0'], [-.3, 1.35, .34, '#3d8a4e', '#f6c93a'], [.25, 1.25, .46, '#3d7ac4', '#fbf6ea'], [.85, 1.05, .36, '#f0b429', '#d4322f'], [1.15, .45, .3, '#9a5ad0', '#f6c93a'], [-1.2, .45, .32, '#f4f1ea', '#d4322f']]
      : [[-.45, .68, .24, '#d4322f', '#f6e9c0'], [.05, .78, .28, '#3d7ac4', '#f6c93a'], [.52, .62, .22, '#3d8a4e', '#fbf6ea']];
    for (const [x, z, w, c, r] of G) giftBox(k, x, z, w, w * .86, c, r, 0, x * .8);
  });
}
const MODELS = {
  snowman(k) {
    const S = '#e9eff6';
    k.ball(.36, S, 0, .3, 0, 1, .9, 1, 14); k.ball(.26, S, 0, .78, 0, 1, .95, 1, 13); k.ball(.19, S, 0, 1.14, 0, 1, 1, 1, 12);
    for (const x of [-1, 1]) { k.ball(.025, '#22201f', x * .07, 1.19, .17, 1, 1, 1, 6); k.beam([x * .22, .84, 0], [x * .52, 1.06, .05], .03, '#6b4a33'); for (const d of [-.08, .08]) k.beam([x * .46, 1.02, .04], [x * .56, 1.08 + d, .1], .02, '#6b4a33'); }
    k.cone(.035, .2, '#f08c30', 0, 1.13, .26, Math.PI / 2, 0, 0, 7); for (let i = 0; i < 5; i++) k.ball(.013, '#22201f', (i - 2) * .035, 1.065 - (2 - Math.abs(i - 2)) * .012, .178, 1, 1, 1, 4);
    for (const y of [.68, .8, .92]) k.ball(.025, '#22201f', 0, y, .245, 1, 1, 1, 6);
    k.torus(.17, .045, '#d4322f', 0, .99, 0, Math.PI / 2); k.box(.1, .28, .04, '#d4322f', .12, .84, .22, -.15, 0, .15, .015); k.box(.1, .04, .045, '#fbf6ea', .135, .74, .24, -.15, 0, .15, .01);
    k.cyl(.17, .14, .2, '#8b9096', 0, 1.38, -.02, -.12, 0, .08, 12); k.cyl(.175, .175, .03, '#6d7278', 0, 1.47, -.03, -.12, 0, .08, 12); // ведро
  },
  giftpile(k) { for (const a of [[-.18, -.12, .44, .36, '#d4322f', '#f6e9c0', 0, .2], [.22, 0, .36, .32, '#3d7ac4', '#f6c93a', 0, -.3], [-.06, .26, .28, .22, '#3d8a4e', '#fbf6ea', 0, .5], [-.14, -.1, .28, .26, '#f0b429', '#d4322f', .38, .7], [.2, 0, .2, .18, '#9a5ad0', '#f6c93a', .34, .2]]) giftBox(k, ...a); },
  candycane(k) {
    for (const [x, z, h, ry] of [[-.14, 0, 1, 0], [.18, .1, .78, 2.4]]) {
      const c = new Kit(0), n = 14, st = h * .72, p = u => { const l = u * (st + .47); if (l < st) return [0, l]; const q = (l - st) / .15; return [.15 - Math.cos(q) * .15, st + Math.sin(q) * .15]; };
      for (let i = 0; i < n; i++) { const [x0, y0] = p(i / n), [x1, y1] = p((i + 1) / n); c.beam([x0, y0, 0], [x1 + (x1 - x0) * .15, y1 + (y1 - y0) * .15, 0], .075, i % 2 ? '#d4322f' : '#fbf6ea'); }
      k.addKit(c, x, 0, z, ry);
    }
    for (const s of [-1, 1]) k.box(.13, .08, .05, '#3d8a4e', -.14 + s * .07, .5, .05, 0, 0, s * .4, .015); k.ball(.035, '#f6c93a', -.14, .5, .08, 1, 1, 1, 6);
    k.ball(.3, '#e9eff6', 0, 0, .04, 1.2, .35, .9, 10);
  },
  glowdeer(k, a, b) { // из светящейся проволоки
    let n = 0;
    const W = (p, q) => { k.beam(p, q, .035, '#d8b25a'); const L = Math.hypot(...p.map((v, i) => q[i] - v)), m = Math.max(1, Math.round(L / .13)); for (let i = 0; i < m; i++) { const u = (i + .5) / m; bulb(n++ % 2 ? a : b, .032, '#ffe08a', ...p.map((v, j) => v + (q[j] - v) * u)); } };
    for (const s of [-1, 1]) {
      const x = s * .14; W([x, .98, .42], [x, .95, -.45]); W([x, .7, .4], [x, .68, -.42]); W([x, .98, .42], [x, .7, .4]); W([x, .95, -.45], [x, .68, -.42]);
      W([x, .7, .38], [x, 0, .44]); W([x, .68, -.4], [x, .36, -.5]); W([x, .36, -.5], [x, 0, -.42]);
      W([x, .98, .4], [s * .07, 1.36, .62]); W([s * .07, 1.36, .62], [s * .04, 1.26, .9]); W([s * .06, 1.2, .58], [s * .04, 1.2, .86]);
      W([s * .06, 1.38, .6], [s * .22, 1.72, .5]); W([s * .14, 1.55, .55], [s * .3, 1.6, .7]); W([s * .22, 1.72, .5], [s * .16, 1.88, .6]); W([s * .22, 1.72, .5], [s * .36, 1.84, .4]);
    }
    for (const [y, z] of [[.98, .4], [.97, 0], [.95, -.42], [.69, 0]]) W([-.14, y, z], [.14, y, z]);
    a.ball(.05, '#ff4a3d', 0, 1.24, .93, 1, 1, 1, 7); k.box(.5, .05, 1.2, '#e9eff6', 0, .025, 0, 0, 0, 0, .02);
  },
  sleigh(k) {
    const R = '#b8282c', G = '#e8b83a';
    for (const s of [-1, 1]) {
      const x = s * .52; k.box(.07, .07, 2, G, x, .08, -.1, 0, 0, 0, .02);
      for (let i = 0; i < 6; i++) { const q = i * .42; k.beam([x, .1 + (1 - Math.cos(q)) * .3, .88 + Math.sin(q) * .3], [x, .1 + (1 - Math.cos(q + .46)) * .3, .88 + Math.sin(q + .46) * .3], .07, G); }
      for (const z of [-.7, 0, .6]) k.box(.05, .3, .05, G, x, .24, z, 0, 0, 0, .01);
      k.box(.07, .5, 1.5, R, x, .62, -.15, 0, 0, 0, .03); k.box(.08, .34, .5, R, x, .95, -.65, 0, 0, 0, .05); k.box(.1, .05, 1.55, G, x, .88, -.1, 0, 0, 0, .02); for (let i = 0; i < 4; i++) k.ball(.05, G, x + s * .04, .62, -.7 + i * .36, .5, 1, 1, 7);
    }
    k.box(1.05, .06, 1.5, '#7a4a2a', 0, .4, -.15, 0, 0, 0, .01); k.box(1.05, .72, .08, R, 0, .78, -.9, -.16, 0, 0, .04); k.box(1.05, .5, .08, R, 0, .64, .6, .25, 0, 0, .04); k.box(1.08, .06, .1, G, 0, 1.14, -.96, 0, 0, 0, .02);
    k.box(.96, .12, .4, '#f0e3c4', 0, .56, -.62, 0, 0, 0, .05); k.ball(.4, '#8a5a34', -.1, .78, -.1, 1, 1.05, .95, 12); k.torus(.16, .05, '#d8b25a', -.1, 1.15, -.1, Math.PI / 2); // мешок
    for (const a of [[-.18, -.2, .22, .2, '#3d7ac4', '#f6c93a', 1.12, .3], [.06, -.05, .2, .18, '#3d8a4e', '#fbf6ea', 1.1, .8], [.32, .3, .3, .26, '#d4322f', '#f6e9c0', .43, .3], [-.25, .38, .26, .22, '#f0b429', '#d4322f', .43, -.4]]) giftBox(k, ...a);
  },
  icecastle(k, a, b) { // башенки из голубых кирпичей, зубцы, светящиеся окна
    const I = ['#cfeafa', '#e2f4fd', '#b9def4'], q = 1; let n = 0;
    k.box(2.7, .1, 2.7, '#dfeaf5', 0, .05, 0, 0, 0, 0, .04);
    const wall = (x1, z1, x2, z2, h) => {
      const L = Math.hypot(x2 - x1, z2 - z1), m = Math.round(L / .3), ry = Math.atan2(-(z2 - z1), x2 - x1), B = (i, y, w, hh, c) => k.box(w, hh, .24, c, x1 + (x2 - x1) * (i + .5) / m, y, z1 + (z2 - z1) * (i + .5) / m, 0, ry, 0, .03);
      for (let j = 0; j < h; j++) for (let i = 0; i < m; i++) { const gate = z1 > .5 && z2 > .5 && Math.abs((i + .5) / m - .5) < .2 && j < 3; if (!gate) B(i, .22 + j * .25, L / m - .02, .23, I[n++ % 3]); }
      for (let i = 0; i < m; i += 2) B(i, .18 + h * .25, L / m, .16, I[1]);
    };
    wall(-q, q, q, q, 4); wall(-q, -q, q, -q, 4); wall(-q, -q, -q, q, 4); wall(q, -q, q, q, 4);
    for (const x of [-q, q]) for (const z of [-q, q]) {
      const h = z < 0 ? 2.05 : 1.6; for (let j = 0; j < h / .25; j++) k.cyl(.31, .32, .24, I[(j + (x > 0 ? 1 : 0)) % 3], x, .2 + j * .25, z, 0, j * .3, 0, 10);
      k.cone(.4, .6, '#8cc8f0', x, h + .42, z, 0, 0, 0, 10); k.ball(.05, '#ffffff', x, h + .75, z, 1, 1, 1, 6); (x > 0 ? a : b).box(.12, .2, .06, '#ffe08a', x, h - .25, z + .3, 0, 0, 0, .02);
    }
    for (let j = 0; j < 9; j++) k.cyl(.4, .42, .24, I[j % 3], 0, .2 + j * .25, -.2, 0, j * .3, 0, 12); k.cone(.52, .8, '#78b4ea', 0, 2.72, -.2, 0, 0, 0, 12);
    a.box(.16, .26, .06, '#ffe08a', 0, 1.75, .2, 0, 0, 0, .02); b.box(.16, .26, .06, '#ffe08a', 0, 1.2, .21, 0, 0, 0, .02);
    strand(k, a, b, [-q, 1.5, q + .34], [q, 1.5, q + .34], .22, .18, .04);
  },
};
// модель новогоднего предмета участка или null
export const xmodel = type => type === 'xtree' ? xtree() : MODELS[type] ? make(type, MODELS[type]) : null;
