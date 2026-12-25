// Праздничная поляна и украшения: Масленица, Пасха, День посёлка, Хэллоуин. Лицом к +z (к улице).
import * as THREE from 'three';
import { Kit, matSolid0 } from './kit.js';
import { make, kits, matLamp, matFire, flames, animFlames } from './models.js';

const TB = '#7a5232', DK = '#c9975c', W = '#fbf6ea', R = '#d4432f', Y = '#f2b632', B = '#3f7fb5', G = '#4e9a5a', PK = '#e77fa0', V = '#8a5ac4', O = '#e8762a', COL = [R, Y, B, G, PK, V], TAU = 6.2832;
const THEME = { pancake: [R, Y, W], easter: [PK, '#9ad0ea', '#f6e58d', '#b6e0a0'], village: [R, W, B, Y], halloween: [O, '#2c2833', V] };
const add = (g, k, m, pick) => { if (!k.parts.length) return null; const o = new THREE.Mesh(k.geo(), m); o.castShadow = m !== matLamp; o.receiveShadow = true; if (pick) o.userData.pick = { fest: pick }; g.add(o); return o; };
const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---------- части, общие с мебелью ----------
export function jackInto(k, l, s = 1, x = 0, y = 0, z = 0, ry = 0) { // тыква-фонарь
  const c = Math.cos(ry), n = Math.sin(ry), P = (a, b) => [x + (a * c + b * n) * s, z + (b * c - a * n) * s];
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, [u, w] = P(Math.sin(a) * .2, Math.cos(a) * .2); k.ball(.24 * s, i % 2 ? O : '#dc6620', u, y + .27 * s, w, .78, 1.08, .78, 10); }
  k.cyl(.035 * s, .055 * s, .16 * s, '#5d7a34', x, y + .58 * s, z, .2, 0, .15, 7);
  // лицо смотрит чуть вверх: тёмный вырез и огонёк в нём
  const F = (a, h, w, g, r = 0) => { const q = .418 * Math.sqrt(1 - ((h - .27) / .3) ** 2) - Math.abs(a) * .3; for (const [m, e, c, o] of [[k, .035, '#3a1a08', 0], [l, 0, '#ffb01f', .015]]) { const [u, v] = P(a, q + o); m.box((w + e) * s, (g + e) * s, .05 * s, c, u, y + h * s, v, 0, ry + a * 2.2, r, 0); } };
  for (const q of [-1, 1]) { F(q * .13, .38, .11, .09, q * .4); F(q * .09, .195, .1, .06, q * .25); F(q * .175, .23, .1, .05, q * .6); } F(0, .29, .05, .05, .78); F(0, .185, .09, .06);
}
export function eggInto(k, r, x, y, z, c, i = 0) { // расписное яйцо
  k.ball(r, c, x, y, z, 1, 1.32, 1, 14); const C = [W, Y, R, B][(i + 1) % 4], D = [B, R, W, G][i % 4];
  for (const [h, q] of [[-.35, C], [.35, C]]) { const rr = r * Math.sqrt(1 - h * h) * 1.0; k.torus(rr, r * .055, q, x, y + h * r * 1.32, z, Math.PI / 2, 0, 0); }
  for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; k.ball(r * .1, D, x + Math.cos(a) * r * .985, y + (j % 2 ? .08 : -.08) * r, z + Math.sin(a) * r * .985, 1, 1, 1, 6); }
}
export function basketInto(k, s = 1, x = 0, y = 0, z = 0, n = 6) {
  k.cyl(.34 * s, .25 * s, .26 * s, '#b98545', x, y + .13 * s, z, 0, 0, 0, 16); for (const h of [.06, .15, .25]) k.torus((.27 + h * .28) * s, .025 * s, h > .2 ? '#8a5d31' : '#a8763f', x, y + h * s, z, Math.PI / 2, 0, 0);
  for (let i = 0; i < 9; i++) { const a = Math.PI * i / 9, b = Math.PI * (i + 1) / 9, p = q => [x + Math.cos(q) * .32 * s, y + (.25 + Math.sin(q) * .38) * s, z]; k.beam(p(a), p(b), .035 * s, '#8a5d31'); }
  for (let i = 0; i < 9; i++) k.cone(.04 * s, .14 * s, '#7db84a', x + Math.cos(i * .7) * .27 * s, y + .3 * s, z + Math.sin(i * .7) * .27 * s, 0, 0, Math.cos(i) * .5, 4);
  for (let i = 0; i < n; i++) { const a = i * TAU / Math.max(1, n - 1), q = i ? .16 : 0; eggInto(k, .1 * s, x + Math.cos(a) * q * s, y + (i ? .3 : .36) * s, z + Math.sin(a) * q * s, COL[i % 6], i); }
}
export function sunInto(k, r, x, y, z) { // солнце с лицом и лучами
  k.cyl(r, r, .12, Y, x, y, z, Math.PI / 2, 0, 0, 26); k.torus(r, .035, '#e8902a', x, y, z + .05, 0, 0, 0);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, q = r * 1.3; k.cone(r * .17, r * .5, i % 2 ? '#e8762a' : Y, x + Math.cos(a) * q, y + Math.sin(a) * q, z, 0, 0, a - Math.PI / 2, 4); }
  for (const s of [-1, 1]) { k.ball(r * .1, '#4a3524', x + s * r * .34, y + r * .2, z + .065, 1, 1, .4, 8); k.ball(r * .16, '#f08a6a', x + s * r * .52, y - r * .1, z + .06, 1, .8, .25, 8); }
  for (let i = -4; i <= 4; i++) k.ball(r * .045, '#a8432a', x + i * r * .085, y - r * .34 + i * i * r * .014, z + .065, 1, 1, .5, 5); k.ball(r * .09, '#e8902a', x, y, z + .07, 1, 1, .7, 7);
}
export function samovarInto(k, x, y, z, s = 1) {
  const C = '#dca53a'; k.cyl(.1 * s, .14 * s, .1 * s, '#b8842a', x, y + .05 * s, z, 0, 0, 0, 14); k.cyl(.19 * s, .12 * s, .34 * s, C, x, y + .27 * s, z, 0, 0, 0, 18); k.torus(.19 * s, .015 * s, '#b8842a', x, y + .44 * s, z, Math.PI / 2); k.cyl(.12 * s, .18 * s, .08 * s, C, x, y + .48 * s, z, 0, 0, 0, 16);
  k.cyl(.02 * s, .025 * s, .14 * s, C, x, y + .22 * s, z + .2 * s, Math.PI / 2, 0, 0, 8); k.box(.02 * s, .07 * s, .02 * s, '#5a3a22', x, y + .27 * s, z + .24 * s); for (const q of [-1, 1]) k.torus(.06 * s, .015 * s, '#5a3a22', x + q * .22 * s, y + .34 * s, z, 0, 0, 0);
  k.ball(.1 * s, W, x, y + .6 * s, z, 1.1, .8, 1.1, 12); k.ball(.055 * s, R, x, y + .61 * s, z + .075 * s, 1, .8, .6, 8); k.ball(.02 * s, W, x, y + .7 * s, z, 1, 1, 1, 6);
}
export function pancakesInto(k, x, y, z, s = 1, n = 7) {
  k.cyl(.24 * s, .18 * s, .03 * s, W, x, y + .015 * s, z, 0, 0, 0, 20); for (let i = 0; i < n; i++) k.cyl(.19 * s, .19 * s, .022 * s, i % 2 ? '#e8b45a' : '#d99a3f', x + Math.sin(i * 2) * .012 * s, y + (.042 + i * .024) * s, z + Math.cos(i * 3) * .012 * s, 0, 0, 0, 18);
  k.box(.07 * s, .03 * s, .07 * s, '#fff0a0', x, y + (.05 + n * .024) * s, z, 0, .4, 0, .01);
}
export function cakeInto(k, l, x, y, z, s = 1) {
  k.cyl(.44 * s, .4 * s, .04 * s, W, x, y + .02 * s, z, 0, 0, 0, 24);
  [[.38, .22, PK], [.28, .2, W], [.17, .17, PK]].reduce((h, [r, d, c], i) => { k.cyl(r * s, r * s, d * s, c, x, y + (h + d / 2) * s, z, 0, 0, 0, 24); const n = 14 - i * 4; for (let j = 0; j < n; j++) { const a = j / n * TAU; k.ball(.045 * s, i % 2 ? '#e8506a' : W, x + Math.cos(a) * r * s * .96, y + (h + d) * s, z + Math.sin(a) * r * s * .96, 1, .8, 1, 7); } return h + d; }, .04);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, u = x + Math.cos(a) * .1 * s, w = z + Math.sin(a) * .1 * s; k.cyl(.012 * s, .012 * s, .13 * s, COL[i], u, y + .7 * s, w, 0, 0, 0, 6); l.ball(.022 * s, '#ffd76a', u, y + .79 * s, w, .8, 1.5, .8, 6); }
}
const bunch = (k, x, z, h, C = COL, n = 5) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, u = x + Math.cos(a) * .2, w = z + Math.sin(a) * .2, y = h + (i % 2) * .22; k.ball(.17, C[i % C.length], u, y, w, 1, 1.2, 1, 11); k.beam([x, h - .85, z], [u, y - .2, w], .01, '#eee6d4'); } };

// ---------- приведение (питомец и ночные гости) ----------
const matGhost = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, emissive: '#9fc4ff', emissiveIntensity: .35, transparent: true, opacity: .88 });
export function ghost() {
  const g = new THREE.Group(), o = make('pet|ghost', () => {
    const [k] = kits(), C = '#f4f8ff'; k.ball(.17, C, 0, .42, 0, 1, 1.05, 1, 16); k.cyl(.17, .2, .24, C, 0, .3, 0, 0, 0, 0, 18); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.ball(.062, C, Math.cos(a) * .145, .17 - (i % 2) * .03, Math.sin(a) * .145, 1, 1.2, 1, 8); }
    for (const s of [-1, 1]) { k.ball(.028, '#22202c', s * .06, .46, .15, 1, 1.45, .6, 8); k.ball(.03, '#ffb0c0', s * .1, .4, .135, 1, .7, .5, 7); k.ball(.05, C, s * .2, .35, .05, 1.2, .8, .8, 8); } k.ball(.022, '#22202c', 0, .39, .163, 1, 1.2, .5, 7);
    return [[k, matGhost]];
  }); o.castShadow = false; o.children.forEach(m => { m.castShadow = false; }); g.add(o); g.userData = { body: o, legs: [], tail: new THREE.Object3D() }; return g;
}

// ---------- находки на улицах ----------
export function findModel(k, i) {
  return make(`fest|find|${k}|${i % 6}`, () => {
    const [q, , , ] = kits(), l = new Kit(0), C = COL[i % 6];
    if (k === 'pancake') { q.cone(.15, .2, '#e8b23a', 0, .02, 0, 0, 0, 0, 16); q.ball(.11, '#e8b23a', 0, .08, 0, 1, 1, 1, 14); q.torus(.15, .022, '#c98a1e', 0, -.08, 0, Math.PI / 2); q.ball(.045, '#8a5a1a', 0, -.11, 0, 1, 1, 1, 8); for (const s of [-1, 1]) q.box(.13, .07, .04, R, s * .08, .22, 0, 0, 0, s * .4, .015); }
    if (k === 'easter') eggInto(q, .15, 0, 0, 0, C, i);
    if (k === 'village') { q.ball(.2, C, 0, .15, 0, 1, 1.2, 1, 14); q.cone(.035, .06, C, 0, -.11, 0, 0, 0, 0, 6); q.ball(.045, W, -.07, .25, .13, 1, 1.4, .5, 7); for (let j = 0; j < 5; j++) q.beam([Math.sin(j * 1.3) * .02, -.13 - j * .07, 0], [Math.sin((j + 1) * 1.3) * .02, -.2 - j * .07, 0], .01, '#eee6d4'); }
    if (k === 'halloween') { q.ball(.11, C, 0, 0, 0, 1.15, .95, .95, 13); q.torus(.105, .018, W, 0, 0, 0, 0, Math.PI / 2, 0); for (const s of [-1, 1]) { q.cone(.09, .13, C, s * .18, 0, 0, 0, 0, s * Math.PI / 2, 7); } }
    return [[q, matSolid0], [l, matLamp]].filter(p => p[0].parts.length);
  });
}
// у калитки каждого жилого участка
export function gateDecor(k, i) {
  return make(`fest|gate|${k}|${k === 'pancake' || k === 'halloween' ? 0 : i % 3}`, () => {
    const [q] = kits(), l = new Kit(0);
    if (k === 'pancake') { q.cyl(.035, .045, 1.2, TB, 0, .6, 0, 0, 0, 0, 7); sunInto(q, .24, 0, 1.35, 0); for (let j = 0; j < 4; j++) q.box(.045, .5, .012, [R, G, B, PK][j], (j - 1.5) * .06, .92, .05, 0, 0, (j - 1.5) * .16, 0); }
    if (k === 'easter') { q.box(.5, .34, .5, DK, 0, .17, 0, 0, 0, 0, .03); basketInto(q, .8, 0, .34, 0, 5 + i % 3); }
    if (k === 'village') { q.box(.16, .2, .16, B, 0, .1, 0, 0, 0, 0, .02); bunch(q, 0, 0, 1.35, i % 3 === 0 ? [R, W, B] : i % 3 === 1 ? [Y, R, G] : [PK, B, Y]); }
    if (k === 'halloween') { jackInto(q, l, .9); jackInto(q, l, .5, .42, 0, .14, .3); }
    return [[q, matSolid0], [l, matFire]].filter(p => p[0].parts.length);
  });
}

// ---------- поляна ----------
export const FUN_AT = [0, 1.7], TREAT_AT = [-5.6, 2.9], POLE_H = 4.1;
export const BLOCKS = [[-7.2, .4, -4, 2], [-1.9, -3.2, 1.9, .7], [3.4, -4.1, 7, -1]];
export function festField(kind, icon) {
  const g = new THREE.Group(), [k] = kits(), l = new Kit(0), T = THEME[kind], U = { kind }; const f = new Kit(.03), fl = new Kit(0), jl = new Kit(0);
  // столбы с флажками вокруг
  const P = [[-9, 5.4], [-9.2, 0], [-8.6, -5.2], [-3, -5.8], [3, -5.8], [8.6, -5.2], [9.2, 0], [9, 5.4]];
  P.forEach(([x, z], i) => { k.cyl(.06, .08, 2.9, kind === 'halloween' ? '#3a3038' : TB, x, 1.45, z, 0, 0, 0, 8); if (kind === 'halloween') jackInto(k, jl, .42, x, 2.86, z, Math.atan2(-x, 6 - z)); else k.ball(.12, T[0], x, 2.95, z, 1, 1, 1, 9);
    const q = P[i + 1]; if (!q) return; const L = Math.hypot(q[0] - x, q[1] - z), n = Math.round(L / .42), at = u => [x + (q[0] - x) * u, 2.8 - Math.sin(u * Math.PI) * .55, z + (q[1] - z) * u];
    for (let j = 0; j < n; j++) { const a = at(j / n), b = at((j + 1) / n), m = at((j + .5) / n); k.beam(a, b, .014, '#6a5a48'); if (j % 4 === 3) l.ball(.055, '#ffe7ac', m[0], m[1] - .05, m[2], 1, 1.2, 1, 6); else k.cone(.11, .24, T[j % T.length], m[0], m[1] - .13, m[2], Math.PI, Math.atan2(q[0] - x, q[1] - z), 0, 3); } });
  // стол с угощением
  const tx = -5.6, tz = 1.2, tk = new Kit(.03), tl = new Kit(0), H = .82;
  tk.box(2.7, .08, 1.1, DK, tx, H - .04, tz, 0, 0, 0, .02); tk.box(2.5, .03, 1.16, T[0], tx, H + .005, tz, 0, 0, 0, .01); for (let i = 0; i < 11; i++) tk.box(.2, .22, .02, T[i % T.length], tx - 1.15 + i * .23, H - .11, tz + .57, 0, 0, 0, .01); for (const a of [-1, 1]) for (const b of [-1, 1]) tk.box(.1, H - .06, .1, TB, tx + a * 1.2, (H - .06) / 2, tz + b * .42, 0, 0, 0, .01);
  if (kind === 'pancake') { samovarInto(tk, tx, H + .02, tz - .1, 1.25); pancakesInto(tk, tx - .8, H + .02, tz + .08, 1.35, 9); pancakesInto(tk, tx + .8, H + .02, tz + .1, 1.35, 7); for (const s of [-.4, .4]) { tk.cyl(.1, .07, .1, W, tx + s, H + .07, tz + .33, 0, 0, 0, 12); tk.cyl(.085, .085, .01, s < 0 ? R : '#e8a02a', tx + s, H + .12, tz + .33, 0, 0, 0, 12); } }
  if (kind === 'easter') { for (const [x, s] of [[-.75, 1.2], [.05, 1.5], [.8, 1.1]]) { tk.cyl(.19 * s, .17 * s, .32 * s, '#c98a4a', tx + x, H + .16 * s, tz - .12, 0, 0, 0, 18); tk.ball(.2 * s, W, tx + x, H + .33 * s, tz - .12, 1.02, .55, 1.02, 14); for (let j = 0; j < 9; j++) tk.ball(.016 * s, COL[j % 6], tx + x + Math.cos(j * 2.4) * .12 * s, H + .43 * s - (j % 3) * .012, tz - .12 + Math.sin(j * 2.4) * .12 * s, 1, 1, 1, 5); } for (let j = 0; j < 7; j++) eggInto(tk, .075, tx - 1 + j * .33, H + .1, tz + .32, COL[j % 6], j); }
  if (kind === 'village') { cakeInto(tk, tl, tx, H + .02, tz, 1.25); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { tk.cyl(.07, .05, .17, ['#f08a3a', '#e8506a', '#7ab84a'][j], tx + s * (.72 + j * .19), H + .1, tz + (j % 2 ? .28 : .05), 0, 0, 0, 10); tk.cyl(.008, .008, .2, W, tx + s * (.72 + j * .19) + .02, H + .2, tz + (j % 2 ? .28 : .05), 0, 0, -.2, 5); } }
  if (kind === 'halloween') { jackInto(tk, jl, .75, tx, H + .02, tz - .15); for (const s of [-1, 1]) { tk.cyl(.27, .22, .05, '#5a3a22', tx + s * .8, H + .04, tz, 0, 0, 0, 16); tk.cyl(.25, .25, .07, O, tx + s * .8, H + .09, tz, 0, 0, 0, 16); tk.torus(.25, .035, '#d9a05a', tx + s * .8, H + .11, tz, Math.PI / 2); for (let j = 0; j < 5; j++) tk.ball(.045, [PK, G, V, Y, R][j], tx + s * (.35 + j * .13), H + .06, tz + .36, 1.2, .9, 1, 7); } }
  add(g, tk, matSolid0, 'treat'); add(g, tl, matLamp, 'treat');
  // щит с подарками
  const s0 = new Kit(.03); for (const s of [-.5, .5]) s0.cyl(.05, .06, 1.5, TB, 5.6 + s, .75, 4.4, 0, 0, 0, 8); s0.box(1.35, .95, .08, DK, 5.6, 1.35, 4.42, -.2, 0, 0, .03); add(g, s0, matSolid0, 'sign');
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .8), new THREE.MeshStandardMaterial({ map: canvas(384, 256, c => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, 384, 256); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '130px "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; c.fillText(icon, 120, 138); c.fillText('🎁', 275, 138); }) })); b.position.set(5.6, 1.35, 4.47); b.rotation.x = -.2; b.userData.pick = { fest: 'sign' }; g.add(b);
  if (kind === 'pancake') { // столб с призами и чучело
    f.cyl(.62, .7, .16, DK, 0, .08, -.6, 0, 0, 0, 18); f.cyl(.11, .15, 5.3, '#d9b27a', 0, 2.7, -.6, 0, 0, 0, 14); for (let i = 0; i < 12; i++) f.torus(.135, .03, i % 2 ? R : Y, 0, .5 + i * .4, -.6, Math.PI / 2 + .3, 0, 0); f.torus(.75, .05, TB, 0, 5.2, -.6, Math.PI / 2); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * .75, z = -.6 + Math.sin(a) * .75; f.beam([0, 5.3, -.6], [x, 5.2, z], .035, TB); f.beam([x, 5.2, z], [x, 4.95, z], .012, W); if (i % 3 === 0) f.box(.22, .2, .22, COL[i], x, 4.85, z, 0, a, 0, .02); else if (i % 3 === 1) f.torus(.11, .04, '#d99a45', x, 4.82, z); else f.ball(.11, R, x, 4.84, z, 1, 1, 1, 9); f.box(.05, 1, .012, COL[i], x * 1.02, 4.72, z, 0, a, .12, 0); } sunInto(f, .3, 0, 5.75, -.6);
    const e = new Kit(.03), E = new THREE.Group(), S = '#e2bf62'; e.cyl(.07, .08, 1.3, TB, 0, .65, 0, 0, 0, 0, 8); e.cone(.72, 1.35, R, 0, 1.25, 0, 0, 0, 0, 18); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; e.box(.14, .16, .02, i % 2 ? Y : W, Math.cos(a) * .66, .68, Math.sin(a) * .66, 0, -a + Math.PI / 2, 0, 0); } e.ball(.3, S, 0, 1.95, 0, 1, 1.05, .85, 12); e.beam([-1, 2.05, 0], [1, 2.05, 0], .13, S); for (const s of [-1, 1]) for (let j = 0; j < 5; j++) e.beam([s, 2.05, 0], [s * 1.2, 1.9 + j * .08, (j - 2) * .05], .025, S); e.ball(.27, S, 0, 2.5, 0, 1, 1.1, 1, 14); e.ball(.3, '#b5203a', 0, 2.56, -.06, 1, 1.02, 1, 14); e.cone(.1, .2, '#b5203a', 0, 2.28, .18, .4, 0, 0, 6); for (const s of [-1, 1]) { e.ball(.03, '#4a3524', s * .09, 2.53, .24, 1, 1, .5, 6); e.ball(.05, '#e8705a', s * .15, 2.45, .215, 1, .7, .4, 7); } e.box(.12, .025, .02, '#a8432a', 0, 2.4, .255, 0, 0, 0, .008);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = .75 + (i % 3) * .12; e.beam([Math.cos(a) * q, .04, Math.sin(a) * q], [Math.cos(a) * .2, .55, Math.sin(a) * .2], .07, i % 2 ? '#8a5d31' : TB); } add(E, e, matSolid0); E.position.set(5.2, 0, -2.5); g.add(E); U.fire = [0, 1, 2].map(i => { const F = flames(); F.scale.set(1.45 - i * .42, 2.3 - i * .3, 1.45 - i * .42); F.position.y = .08 + i * .75; F.visible = false; E.add(F); return F; }); U.effigy = E;
  }
  if (kind === 'easter') { // горка для яиц и большое яйцо
    f.put(new THREE.BoxGeometry(1.9, .1, 2.9), DK, 0, .72, -1.1, .42, 0, 0); for (const x of [-.98, -.33, .33, .98]) f.put(new THREE.BoxGeometry(.06, .2, 2.9), x * x > .5 ? PK : W, x, .8, -1.1, .42, 0, 0); for (const s of [-1, 1]) { f.box(.12, 1.3, .12, TB, s * .85, .65, -2.35, 0, 0, 0, .01); f.box(.1, .2, .1, TB, s * .85, .1, .1, 0, 0, 0, .01); } f.box(2.2, .05, 1.1, '#8cc65a', 0, .03, .95, 0, 0, 0, .02);
    U.eggs = [-.66, 0, .66].map((x, i) => { const m = findModel('easter', i); m.position.set(x, 1.52, -2.2); m.traverse(o => { if (o.isMesh) o.userData.pick = { fest: 'fun' }; }); g.add(m); return m; });
    eggInto(k, .82, 5.2, 1.2, -2.5, '#e8506a', 1); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.ball(.09, i % 2 ? Y : W, 5.2 + Math.cos(a) * .6, 1.2 + .82 * 1.32 * .66, -2.5 + Math.sin(a) * .6, 1, 1, 1, 8); } k.cyl(.7, .9, .26, '#8a5d31', 5.2, .13, -2.5, 0, 0, 0, 18); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; k.cone(.06, .34, i % 2 ? '#7db84a' : '#5d9a3c', 5.2 + Math.cos(a) * .82, .34, -2.5 + Math.sin(a) * .82, 0, 0, -Math.cos(a) * .4, 4); } basketInto(k, 1.5, 3.2, 0, -4, 7); basketInto(k, 1.2, -3.4, 0, -4.2, 6);
  }
  if (kind === 'village') { // батарея салюта и торт-сцена
    f.box(2.8, .14, 1.4, DK, 0, .07, -.8, 0, 0, 0, .02); for (let i = 0; i < 9; i++) { const x = -1.05 + (i % 5) * .52 + (i > 4 ? .26 : 0), z = i > 4 ? -1.15 : -.5; f.cyl(.15, .17, .85, COL[i % 6], x, .55, z, i > 4 ? -.08 : .08, 0, (x) * -.12, 14); f.torus(.15, .03, W, x + x * .05, .96, z, Math.PI / 2); f.cyl(.1, .1, .03, '#2a2a30', x + x * .05, .965, z, 0, 0, 0, 12); }
    k.cyl(1.7, 1.8, .3, DK, 5.2, .15, -2.5, 0, 0, 0, 24); k.cyl(1.72, 1.72, .05, R, 5.2, .3, -2.5, 0, 0, 0, 24); cakeInto(k, l, 5.2, .32, -2.5, 2.5); for (const [x, z] of [[-3.4, -4.3], [3.1, -4.6], [7.4, 1.5]]) { k.box(.24, .28, .24, B, x, .14, z, 0, 0, 0, .02); bunch(k, x, z, 1.9, COL, 7); }
  }
  if (kind === 'halloween') { // котёл, кривое дерево, тыквы
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; f.ball(.17, i % 2 ? '#77736c' : '#8f8a80', Math.cos(a) * .85, .1, -.8 + Math.sin(a) * .85, 1.1, .75, 1, 7); } for (let i = 0; i < 5; i++) f.beam([Math.cos(i * 1.26) * .6, .06, -.8 + Math.sin(i * 1.26) * .6], [0, .22, -.8], .1, TB); f.ball(.72, '#2f2d38', 0, .92, -.8, 1, .82, 1, 20); f.torus(.62, .08, '#23212a', 0, 1.36, -.8, Math.PI / 2); for (const s of [-1, 1]) f.torus(.12, .035, '#23212a', s * .74, 1.12, -.8, 0, Math.PI / 2, 0); fl.cyl(.58, .58, .04, '#8dff6a', 0, 1.36, -.8, 0, 0, 0, 22);
    U.fire = [flames()]; U.fire[0].position.set(0, .06, -.8); U.fire[0].scale.set(1, .9, 1); g.add(U.fire[0]); const bm = new THREE.MeshStandardMaterial({ color: '#9dff7a', emissive: '#6be04a', emissiveIntensity: .7, transparent: true, opacity: .85 }); U.bub = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8), bm); g.add(m); return m; });
    const N = '#4a3b46', br = (a, b, w) => k.beam(a, b, w, N); k.cyl(.16, .34, 1.7, N, 5.2, .85, -2.6, 0, 0, .12, 9); br([5.1, 1.6, -2.6], [4.7, 2.6, -2.5], .22); br([4.7, 2.6, -2.5], [5.3, 3.5, -2.6], .15); br([4.7, 2.5, -2.5], [3.8, 3, -2.3], .12); br([3.8, 3, -2.3], [3.3, 2.8, -2.2], .07); br([5.05, 1.7, -2.6], [6.1, 2.5, -2.7], .17); br([6.1, 2.5, -2.7], [6.9, 2.6, -2.5], .1); br([6.1, 2.5, -2.7], [6.2, 3.3, -2.8], .1); br([5.3, 3.5, -2.6], [5.9, 3.9, -2.7], .07); br([5.3, 3.5, -2.6], [4.9, 4.1, -2.5], .07); k.beam([3.6, 2.92, -2.25], [3.6, 2.3, -2.25], .015, W); jackInto(k, jl, .5, 3.6, 2, -2.25); k.beam([6.6, 2.55, -2.55], [6.6, 2, -2.55], .015, W); jackInto(k, jl, .42, 6.6, 1.75, -2.55);
    for (const [x, z, s, r] of [[4, -1.5, 1.1, .2], [6.3, -1.4, .85, -.3], [5.2, -.9, .6, 0], [-3.4, -4.2, 1.3, .3], [-4.2, -3.6, .7, .5], [2.8, -4.8, .9, -.2], [-7.5, -2.4, 1, .6], [7.8, 1.4, .9, -.5]]) jackInto(k, jl, s, x, 0, z, r); for (const [x, z] of [[-6, -4.2], [-5.1, -4.6]]) k.cyl(.42, .42, .8, '#d9b45a', x, .42, z, Math.PI / 2, 0, x, 16);
    U.ghosts = [0, 1, 2].map(i => { const o = ghost(); o.scale.setScalar(1.5); g.add(o); return o; });
  }
  add(g, f, matSolid0, 'fun'); add(g, fl, matLamp, 'fun'); add(g, k, matSolid0); add(g, l, matLamp); add(g, jl, matFire); g.userData = U; return g;
}
// жизнь поляны: play — секунды с начала забавы (или null), burn — горит ли чучело, night 0…1
export function fieldTick(g, t, play, burn, night) {
  const U = g.userData; if (U.kind === 'pancake') { U.fire.forEach(F => { F.visible = burn; if (burn) animFlames(F, t); }); return; }
  if (U.kind === 'easter') U.eggs.forEach((m, i) => { const u = play == null ? 0 : Math.max(0, Math.min(1, (play - .3 - i * .12) / (1.5 + (i * 7 + (g.userData.n || 0) * 5) % 3 * .25))), q = u * u; m.position.z = -2.2 + q * 3.2; m.position.y = q < .74 ? 1.52 - q * 1.62 : .22 + Math.max(0, .8 - q) * 2; m.rotation.set(Math.PI / 2 * Math.min(1, u * 8) + q * 13, 0, 0); });
  if (U.kind === 'halloween') {
    animFlames(U.fire[0], t); const hot = play == null ? 1 : 2.6; U.bub.forEach((m, i) => { const q = (t * .45 * hot + i / 7) % 1; m.position.set(Math.cos(i * 2.4) * .36, 1.36 + q * .55 * hot, -.8 + Math.sin(i * 2.4) * .36); m.scale.setScalar(Math.sin(q * Math.PI) * (.6 + i % 3 * .3)); });
    U.ghosts.forEach((o, i) => { o.visible = night > .3 || play != null; if (!o.visible) return; const a = t * .35 + i * 2.09, r = play != null ? .4 + Math.min(1, play / 2.5) * 4.5 : 5 + Math.sin(t * .3 + i) * 1.2; o.position.set(Math.cos(a) * r, (play != null ? 1.2 : .7) + Math.sin(t * 1.3 + i * 2) * .35, -1 + Math.sin(a) * r * .55); o.rotation.y = -a; });
  }
}

// ---------- салют ----------
const dot = canvas(32, 32, c => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }), SPARK = { map: dot, transparent: true, depthWrite: false, toneMapped: false };
const rockets = [], RC = ['#ff5a4a', '#ffd23a', '#5ad06a', '#5ab0ff', '#ff8ae0', '#c08aff', '#fff3c4'];
export function rocket(scene, x, z, h = 9) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([x, 1, z]), 3)); const c = RC[Math.floor(Math.random() * RC.length)], o = new THREE.Points(g, new THREE.PointsMaterial({ ...SPARK, size: .5, color: '#ffe9a0' })); o.frustumCulled = false; scene.add(o); rockets.push({ o, x, z, h: h + Math.random() * 2, c, t: 0, v: null }); }
export function rocketsTick(scene, dt) {
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i], P = r.o.geometry.attributes.position; r.t += dt;
    if (!r.v) { const u = Math.min(1, r.t / .9); P.setXYZ(0, r.x + Math.sin(r.t * 9) * .08, 1 + (r.h - 1) * u * (2 - u), r.z); P.needsUpdate = true; if (u < 1) continue;
      const n = 130, p = new Float32Array(n * 3), c = new Float32Array(n * 3), A = new THREE.Color(r.c), B2 = new THREE.Color(RC[Math.floor(Math.random() * RC.length)]); r.v = []; for (let j = 0; j < n; j++) { const y = 1 - (j + .5) / n * 2, q = Math.sqrt(1 - y * y), a = j * 2.4, s = (j % 3 ? 4.6 : 2.6) * (.92 + Math.random() * .16); r.v.push([Math.cos(a) * q * s, y * s, Math.sin(a) * q * s]); p.set([r.x, r.h, r.z], j * 3); (j % 3 ? A : B2).toArray(c, j * 3); }
      r.o.geometry.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); r.o.geometry = g; r.o.material.dispose(); r.o.material = new THREE.PointsMaterial({ ...SPARK, size: .42, vertexColors: true }); r.t = 0; continue; }
    const k = Math.exp(-dt * 1.5); r.v.forEach((v, j) => { v[0] *= k; v[2] *= k; v[1] = v[1] * k - dt * 1.7; P.setXYZ(j, P.getX(j) + v[0] * dt, P.getY(j) + v[1] * dt, P.getZ(j) + v[2] * dt); }); P.needsUpdate = true; r.o.material.opacity = Math.min(1, (2 - r.t) * 1.2);
    if (r.t > 2) { scene.remove(r.o); r.o.geometry.dispose(); r.o.material.dispose(); rockets.splice(i, 1); }
  }
}
