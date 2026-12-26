// Общие стройки: площадка, леса и пять зданий. Здание растёт снизу вверх: всё, что выше уровня
// готовности, срезано плоскостью; вокруг — строительные леса. Лицом к +z (к улице).
import * as THREE from 'three';
import { Kit, matSolid } from './kit.js';
import { kits, roof, win, matWin, matLamp } from './models.js';
import { PROJECTS } from './data.js';

const ST = ['#b3aa9a', '#a69c8b', '#c0b7a6'], IR = '#4a5058';
// ряд камней или кирпичей по кругу радиуса r на высоте y
const ring = (k, r, y, n, h, cs, w) => { for (let i = 0; i < n; i++) { const a = (i + (Math.round(y / h) % 2) * .5) / n * Math.PI * 2; k.box(w, h * .9, .14, cs[(i * 7 + Math.round(y * 5)) % cs.length], Math.sin(a) * r, y, Math.cos(a) * r, 0, a, 0, .03); } };

const MODELS = {
  sawmill(k) {
    for (const x of [-3, 0, 3]) for (const z of [-1.9, 1.5]) { k.box(.26, 2.5, .26, '#7a5232', x, 1.25, z, 0, 0, 0, .03); k.box(.42, .2, .42, ST[0], x, .1, z, 0, 0, 0, .03); if (x) k.beam([x, 1.8, z], [x * .78, 2.45, z], .12, '#7a5232'); }
    for (const z of [-1.9, 1.5]) k.box(6.5, .2, .2, '#6b4628', 0, 2.5, z, 0, 0, 0, .03);
    for (let i = 0; i < 13; i++) k.box(.48, 1.9 + (i % 3) * .06, .07, i % 2 ? '#b07b48' : '#a06c3c', -3 + i * .5, 1.02, -1.95, 0, 0, 0, .01); // задняя стена
    roof(k, 'gable', 7, 3.4, 1.4, '#a8503a', 2.6, { z: -.7, wall: '#b07b48', rows: 6 });
    k.box(3.4, .12, .9, '#8a5f3a', .2, .82, 1.1, 0, 0, 0, .02); for (const x of [-1.3, 1.7]) for (const z of [.8, 1.4]) k.box(.12, .78, .12, '#6b4628', x, .4, z, 0, 0, 0, .01); // пильный стол
    k.cyl(.2, .2, 2.2, '#8a5d31', -.5, 1.08, 1.1, 0, 0, Math.PI / 2, 10); k.cyl(.18, .18, .03, '#e8c792', .61, 1.08, 1.1, 0, 0, Math.PI / 2, 10);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) { const z = -.2 + i * .46 + r * .23; k.cyl(.22, .22, 1.5, ['#8a5d31', '#7a5232', '#94663a'][(i + r) % 3], -2.5, .24 + r * .39, z, 0, 0, Math.PI / 2, 9); k.cyl(.19, .19, .03, '#e8c792', -1.74, .24 + r * .39, z, 0, 0, Math.PI / 2, 9); } // брёвна
    for (let r = 0; r < 7; r++) for (let i = 0; i < 4; i++) k.box(1.2, .09, .27, (i + r) % 2 ? '#e0b87c' : '#d6a868', 2.75, .1 + r * .12, .2 + i * .32, 0, 0, 0, .01); // доски
    for (let i = 0; i < 14; i++) k.ball(.2, '#e6c890', .9 + Math.sin(i * 2.4) * .6, .06, 1.8 + Math.cos(i * 1.7) * .35, 1.3, .45, 1, 6); // опилки
    k.box(1.9, .5, .08, '#e2c08a', 0, 2.35, 1.66, 0, 0, 0, .03); k.box(1.1, .1, .03, IR, 0, 2.4, 1.72, 0, 0, 0, .01); for (let i = 0; i < 9; i++) k.cone(.05, .09, IR, -.48 + i * .12, 2.31, 1.72, Math.PI, 0, 0, 4); // вывеска-пила
  },
  water(k, gl) {
    const BR = ['#b5654a', '#a85a42', '#c07558'];
    for (let i = 0; i < 3; i++) ring(k, 1.75, .12 + i * .24, 16, .24, ST, .72); k.cyl(1.7, 1.75, .74, ST[1], 0, .37, 0, 0, 0, 0, 20);
    k.cyl(1.32, 1.5, 4, '#a85a42', 0, 2.7, 0, 0, 0, 0, 20); for (let i = 0; i < 12; i++) ring(k, 1.5 - i * .0155, .95 + i * .32, 16, .32, BR, .5);
    k.box(.8, 1.35, .12, '#f2e8d4', 0, 1.35, 1.5, 0, 0, 0, .03); k.box(.62, 1.2, .1, '#3f7a6a', 0, 1.3, 1.55, 0, 0, 0, .02); k.ball(.04, '#d8b25a', .2, 1.3, 1.62, 1, 1, 1, 6);
    win(k, gl, 0, 3.4, 1.42, null, false);
    k.cyl(2.0, 1.4, .5, '#f2e8d4', 0, 4.85, 0, 0, 0, 0, 20); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.beam([Math.sin(a) * 1.36, 4.3, Math.cos(a) * 1.36], [Math.sin(a) * 1.95, 5.0, Math.cos(a) * 1.95], .12, '#6b4628'); }
    k.cyl(1.96, 1.96, 2.1, '#9a6a3c', 0, 6.1, 0, 0, 0, 0, 24); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; k.box(.46, 2.1, .08, i % 2 ? '#a8763f' : '#946234', Math.sin(a) * 1.98, 6.1, Math.cos(a) * 1.98, 0, a, 0, .02); }
    for (const y of [5.4, 6.1, 6.8]) k.torus(2.03, .05, IR, 0, y, 0, Math.PI / 2);
    k.cone(2.45, 1.5, '#3e7f9a', 0, 7.9, 0, 0, 0, 0, 20); k.cyl(2.47, 2.47, .1, '#336a82', 0, 7.15, 0, 0, 0, 0, 20); for (const [y, r] of [[7.5, 1.9], [7.9, 1.25], [8.25, .68]]) k.cyl(r + .02, r + .07, .06, '#336a82', 0, y, 0, 0, 0, 0, 20); k.ball(.14, '#d8b25a', 0, 8.72, 0, 1, 1, 1, 8);
    for (const s of [-.2, .2]) k.beam([1.64, .1, s], [2.12, 7, s], .06, IR); for (let i = 0; i < 17; i++) k.box(.05, .04, .4, IR, 1.66 + i * .0285, .35 + i * .4, 0, 0, 0, 0, 0); // лестница
    k.cyl(.1, .1, 1.3, IR, -1.2, 1.2, .9, 0, 0, Math.PI / 2, 8); k.cyl(.1, .1, .4, IR, -1.8, 1.05, .9, 0, 0, 0, 8); k.box(1, .42, .8, '#8a5f3a', -1.85, .25, 1, 0, 0, 0, .03); k.box(.84, .03, .64, '#6cc8d6', -1.85, .45, 1, 0, 0, 0, 0); // колонка
  },
  mill(k, gl) {
    const N = 8, A = Math.PI / 8;
    k.cyl(2.2, 2.35, 1, ST[1], 0, .5, 0, 0, A, 0, N); for (let i = 0; i < 4; i++) ring(k, 2.2, .13 + i * .25, 18, .25, ST, .78);
    k.cyl(1.42, 2.15, 4.7, '#f0e6d0', 0, 3.35, 0, 0, A, 0, N);
    for (let i = 0; i < 8; i++) { const a = A + i * Math.PI / 4; k.beam([Math.sin(a) * 2.15, 1, Math.cos(a) * 2.15], [Math.sin(a) * 1.42, 5.7, Math.cos(a) * 1.42], .15, '#7a5232'); } // рёбра
    for (const [y, r] of [[1.02, 2.2], [3.3, 1.84], [5.68, 1.48]]) k.cyl(r, r, .14, '#7a5232', 0, y, 0, 0, A, 0, N);
    k.cyl(2.65, 2.65, .1, '#a8763f', 0, 2.25, 0, 0, A, 0, 16); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; k.box(.07, .6, .07, '#8a5d31', Math.sin(a) * 2.55, 2.58, Math.cos(a) * 2.55, 0, a, 0, .01); k.box(1.02, .07, .07, '#8a5d31', Math.sin(a) * 2.53, 2.88, Math.cos(a) * 2.53, 0, a, 0, .01); if (i % 2) k.beam([Math.sin(a) * 2, 1.5, Math.cos(a) * 2], [Math.sin(a) * 2.5, 2.2, Math.cos(a) * 2.5], .09, '#7a5232'); } // галерея
    k.box(.9, 1.35, .16, '#fbf6ea', 0, .75, 2.16, 0, 0, 0, .03); k.box(.72, 1.22, .1, '#a8332b', 0, .72, 2.24, 0, 0, 0, .02); k.ball(.04, '#d8b25a', .24, .72, 2.31, 1, 1, 1, 6); k.box(1.2, .14, .5, ST[2], 0, .08, 2.45, 0, 0, 0, .03);
    win(k, gl, 0, 4.0, 1.58, '#a8332b', false);
    k.cone(1.85, 1.7, '#a8503a', 0, 6.55, 0, 0, A, 0, N); for (const [y, r] of [[5.8, 1.82], [6.2, 1.4], [6.6, .95], [7, .52]]) k.cyl(r, r + .08, .08, '#8d4230', 0, y, 0, 0, A, 0, N); k.ball(.13, '#d8b25a', 0, 7.45, 0, 1, 1, 1, 8);
    k.cyl(.16, .16, 1.2, '#5a3d24', 0, 5.55, 1.7, Math.PI / 2, 0, 0, 10);
    for (const [x, z] of [[-2.3, 2.4], [-2.65, 2.0], [-1.9, 2.5]]) { k.ball(.34, '#e6d3a8', x, .36, z, 1, 1.15, 1, 9); k.cyl(.1, .17, .14, '#d9c39a', x, .78, z, 0, 0, 0, 8); } // мешки
    k.torus(.45, .16, ST[0], 2.3, .5, 2.2, 0, .3, 0); k.cyl(.43, .43, .2, ST[1], 2.3, .5, 2.2, Math.PI / 2, .3, 0, 14); // жёрнов
  },
  clock(k, gl) {
    const W = '#f4ead6', R = '#2f6f7f', T = '#fffaf0';
    k.box(7.4, .4, 4.4, ST[1], 0, .2, -.2, 0, 0, 0, .04);
    for (const s of [-1, 1]) { k.box(2.4, 2.5, 3.6, W, s * 2.35, 1.65, -.3, 0, 0, 0, .03); roof(k, 'hip', 4, 2.8, 1.1, R, 2.9, { x: s * 2.35, z: -.3, rows: 5 }); win(k, gl, s * 2.35, 1.7, 1.48, '#3f8a7a', true); k.box(2.46, .12, 3.66, T, s * 2.35, 2.82, -.3, 0, 0, 0, .02); }
    k.box(2.6, 6.2, 2.6, W, 0, 3.5, .1, 0, 0, 0, .03); for (const x of [-1.24, 1.24]) for (let i = 0; i < 11; i++) k.box(.34, .34, .1, i % 2 ? T : '#e2d4b8', x - Math.sign(x) * (i % 2) * .05, .65 + i * .55, 1.42, 0, 0, 0, .02); // углы
    k.box(1.1, 1.75, .12, T, 0, 1.25, 1.44, 0, 0, 0, .04); k.box(.88, 1.6, .1, '#7a4a2a', 0, 1.2, 1.5, 0, 0, 0, .03); for (const s of [-1, 1]) k.ball(.04, '#d8b25a', s * .1, 1.2, 1.57, 1, 1, 1, 6); k.box(1.7, .16, .7, ST[2], 0, .42, 1.9, 0, 0, 0, .03); k.box(2, .16, 1, ST[0], 0, .2, 2, 0, 0, 0, .03);
    win(k, gl, 0, 3.15, 1.42, null, true);
    for (const y of [2.3, 4, 6.55]) k.box(2.85, .16, 2.85, T, 0, y, .1, 0, 0, 0, .03);
    for (let r = 0; r < 4; r++) { const a = r * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), rz = r % 2 ? Math.PI / 2 : 0, rx = r % 2 ? 0 : Math.PI / 2; k.cyl(.98, .98, .1, '#d8b25a', s * 1.33, 5.25, .1 + c * 1.33, rx, 0, rz, 28); k.cyl(.86, .86, .14, '#fffdf5', s * 1.33, 5.25, .1 + c * 1.33, rx, 0, rz, 28); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.box(i % 3 ? .05 : .08, i % 3 ? .12 : .2, .02, '#3a2a1e', Math.sin(a) * .72, 5.25 + Math.cos(a) * .72, 1.51, 0, 0, -a, 0); }
    for (const x of [-.95, .95]) for (const z of [-.85, 1.05]) k.box(.26, 1.3, .26, W, x, 7.25, z, 0, 0, 0, .03); // звонница
    k.cone(.42, .6, '#d8b25a', 0, 7.35, .1, 0, 0, 0, 14); k.cyl(.45, .45, .07, '#c09a3c', 0, 7.06, .1, 0, 0, 0, 14); k.ball(.09, '#8a6a2a', 0, 6.98, .1, 1, 1, 1, 6); k.box(2.1, .12, .12, '#7a5232', 0, 7.72, .1, 0, 0, 0, .02);
    k.box(2.5, .16, 2.5, T, 0, 7.95, .1, 0, 0, 0, .03); roof(k, 'hip', 2.7, 2.7, 1.9, R, 8, { z: .1, rows: 6 }); k.cyl(.03, .03, .9, IR, 0, 10.2, .1, 0, 0, 0, 5); k.ball(.12, '#d8b25a', 0, 10, .1, 1, 1, 1, 8); k.box(.5, .22, .03, '#d4432f', .27, 10.5, .1, 0, 0, 0, 0);
  },
  school(k, gl) {
    const W = '#e9b98a', T = '#fffaf0', R = '#a8443a', B = '#c98f62';
    k.box(9.6, .4, 5, ST[1], 0, .2, -.1, 0, 0, 0, .04); k.box(9.2, 3.4, 3.8, W, 0, 2.1, -.5, 0, 0, 0, .03); for (let r = 0; r < 8; r++) for (let i = 0; i < 9; i++) if ((r * 5 + i * 3) % 4 === 0) k.box(.42, .16, .03, B, -4.2 + i * 1.02 + (r % 2) * .3, .7 + r * .38, 1.41, 0, 0, 0, .01);
    k.box(9.35, .16, 3.95, T, 0, 2.2, -.5, 0, 0, 0, .02); k.box(9.45, .2, 4.05, T, 0, 3.85, -.5, 0, 0, 0, .02); roof(k, 'hip', 9.9, 4.5, 1.5, R, 3.92, { z: -.5, rows: 6 });
    for (const x of [-3.7, -2.4, 2.4, 3.7]) for (const y of [1.4, 3.0]) win(k, gl, x, y, 1.4, null, y < 2);
    k.box(2.6, 4.7, 1.2, W, 0, 2.55, 1.1, 0, 0, 0, .03); roof(k, 'gable', 3, 1.7, 1.1, R, 4.9, { z: 1.1, wall: W, rows: 4 }); for (const s of [-1, 1]) k.box(.28, 4.5, .1, T, s * 1.2, 2.5, 1.72, 0, 0, 0, .02);
    k.cyl(.46, .46, .1, '#d8b25a', 0, 4.35, 1.72, Math.PI / 2, 0, 0, 24); k.cyl(.39, .39, .12, '#fffdf5', 0, 4.35, 1.73, Math.PI / 2, 0, 0, 24); k.box(.05, .26, .02, '#3a2a1e', 0, 4.46, 1.8, 0, 0, 0, 0); k.box(.2, .05, .02, '#3a2a1e', .09, 4.35, 1.8, 0, 0, 0, 0);
    for (const s of [-1, 1]) win(k, gl, s * .5, 3.2, 1.7, null, false); k.box(1.5, 1.75, .1, T, 0, 1.3, 1.73, 0, 0, 0, .04); for (const s of [-1, 1]) { k.box(.6, 1.55, .08, '#3f7a6a', s * .32, 1.22, 1.79, 0, 0, 0, .02); k.box(.36, .5, .03, '#cfe6e0', s * .32, 1.55, 1.84, 0, 0, 0, .01); k.ball(.04, '#d8b25a', s * .08, 1.15, 1.86, 1, 1, 1, 6); }
    k.box(2.2, .2, .8, ST[2], 0, .4, 2.1, 0, 0, 0, .03); k.box(2.7, .18, 1.2, ST[0], 0, .16, 2.25, 0, 0, 0, .03);
    k.box(2.3, .5, .08, '#2f5a50', 0, 2.42, 1.76, 0, 0, 0, .03); k.box(.62, .32, .04, T, 0, 2.42, 1.82, 0, 0, 0, .02); k.box(.03, .32, .05, '#c8b48a', 0, 2.42, 1.83, 0, 0, 0, 0); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.box(.2, .02, .05, '#8a8f96', s * .16, 2.33 + i * .08, 1.835, 0, 0, 0, 0); // раскрытая книга на вывеске
    k.box(.7, .8, .7, T, 0, 6.35, 1.1, 0, 0, 0, .03); k.cone(.24, .34, '#d8b25a', 0, 6.35, 1.48, 0, 0, 0, 12); k.cone(.62, .7, R, 0, 7.05, 1.1, 0, Math.PI / 4, 0, 4); k.ball(.08, '#d8b25a', 0, 7.45, 1.1, 1, 1, 1, 8); // школьный звонок
    k.cyl(.04, .05, 4, IR, -4.4, 2.2, 2.3, 0, 0, 0, 7); k.box(.9, .5, .03, '#3d7ac4', -3.93, 3.9, 2.3, 0, 0, 0, 0); k.box(.9, .16, .035, '#ffd25a', -3.93, 3.9, 2.3, 0, 0, 0, 0);
    for (const x of [2.6, 3.9]) { k.box(.9, .06, .4, '#a8763f', x, .85, 2.2, 0, 0, 0, .01); k.box(.8, .05, .3, '#c0453a', x, .6, 2.62, 0, 0, 0, .01); for (const s of [-.36, .36]) k.box(.06, .45, .5, IR, x + s, .6, 2.3, 0, 0, 0, .01); k.box(.3, .05, .22, '#3d7ac4', x, .9, 2.2, 0, .3, 0, 0); } // парты
  },
  club(k, gl) {
    const W = '#dfc3dc', T = '#fffaf0', R = '#6a4a86', G = '#d8b25a';
    k.box(9.4, .44, 5.2, ST[1], 0, .22, 0, 0, 0, 0, .04); k.box(8.8, 3.7, 3.6, W, 0, 2.25, -.7, 0, 0, 0, .03); k.box(9.1, .22, 3.9, T, 0, 4.1, -.7, 0, 0, 0, .03); roof(k, 'hip', 9.2, 4, .9, R, 4.2, { z: -.7, rows: 4 });
    for (const x of [-3.5, 3.5]) { win(k, gl, x, 3.1, 1.1, null, false); k.box(1.3, 1.5, .08, G, x, 1.5, 1.14, 0, 0, 0, .02); k.box(1.12, 1.32, .06, x < 0 ? '#2f5f9c' : '#c0453a', x, 1.5, 1.18, 0, 0, 0, .01); k.ball(.28, '#ffe7ac', x, 1.72, 1.2, 1, 1, .15, 12); k.box(.8, .3, .03, x < 0 ? '#e8842e' : '#33333b', x, 1.12, 1.22, 0, 0, .1, .01); } // афиши
    for (let i = 0; i < 4; i++) { const x = -2.1 + i * 1.4; k.cyl(.2, .24, 3.2, T, x, 2.05, 2.0, 0, 0, 0, 14); k.box(.56, .16, .56, T, x, .5, 2.0, 0, 0, 0, .03); k.box(.54, .18, .54, T, x, 3.7, 2.0, 0, 0, 0, .03); }
    k.box(5.2, .3, 3.2, T, 0, 3.94, .75, 0, 0, 0, .03); roof(k, 'gable', 3.5, 5.3, 1.35, R, 4.1, { z: .75, wall: W, rows: 4 });
    k.box(5.1, .8, .12, R, 0, 4.42, 2.42, 0, 0, 0, .04); for (const s of [-1, 1]) { k.ball(.27, s < 0 ? '#ffe7ac' : '#cfe0ee', s * .34, 4.95, 2.5, 1, 1.2, .35, 12); for (const e of [-1, 1]) k.ball(.035, '#2a201a', s * .34 + e * .09, 5.0, 2.6, 1, 1.3, .5, 6); k.torus(.1, .02, '#2a201a', s * .34, s < 0 ? 4.9 : 4.76, 2.6, 0, 0, s < 0 ? Math.PI : 0, Math.PI); } // маски
    for (let i = 0; i < 17; i++) for (const y of [4.1, 4.74]) gl.ball(.05, '#ffe08a', -2.4 + i * .3, y, 2.5, 1, 1, 1, 6); // лампочки
    for (const x of [-1.4, 0, 1.4]) { k.box(1.0, 2, .1, T, x, 1.45, 1.13, 0, 0, 0, .03); for (const s of [-1, 1]) { k.box(.42, 1.8, .06, '#7a4a2a', x + s * .22, 1.4, 1.18, 0, 0, 0, .02); gl.box(.24, .8, .03, '#ffe3a6', x + s * .22, 1.75, 1.22, 0, 0, 0, 0); } }
    for (let i = 0; i < 3; i++) k.box(5.6 - i * .3, .15, .4, ST[i], 0, .37 - i * .13, 2.55 + i * .3, 0, 0, 0, .02); k.box(1.2, .03, 1.7, '#c0392b', 0, .47, 1.95, 0, 0, 0, 0);
    k.cyl(.05, .05, 1.2, IR, 0, 5.9, .75, 0, 0, 0, 6); k.box(.6, .32, .03, '#c0392b', .31, 6.3, .75, 0, 0, 0, 0);
  },
  bank(k, gl) {
    const W = '#cfd9d2', T = '#fbf8ee', R = '#3f6f63', G = '#e0ac3a';
    k.box(7.8, .5, 4.8, ST[1], 0, .25, -.05, 0, 0, 0, .04); k.box(7.2, 3.8, 3.5, W, 0, 2.4, -.6, 0, 0, 0, .03); for (const x of [-3.5, 3.5]) for (let i = 0; i < 7; i++) k.box(.42, .44, .12, i % 2 ? T : '#e4dfd0', x - Math.sign(x) * (i % 2) * .06, .78 + i * .54, 1.16, 0, 0, 0, .03);
    k.box(7.5, .24, 3.8, T, 0, 4.36, -.6, 0, 0, 0, .03); roof(k, 'hip', 7.7, 4, 1.2, R, 4.48, { z: -.6, rows: 5 });
    for (const x of [-2.5, 2.5]) for (const y of [1.65, 3.35]) { win(k, gl, x, y, 1.15, null, false); if (y < 2) for (let i = -2; i < 3; i++) k.box(.03, .66, .03, IR, x + i * .12, y, 1.3, 0, 0, 0, 0); }
    k.box(3.2, .3, 1.5, T, 0, 4.0, 1.5, 0, 0, 0, .03); roof(k, 'gable', 3.5, 1.7, 1, R, 4.16, { z: 1.5, wall: T, rows: 3 }); for (const x of [-1.3, 1.3]) { k.cyl(.21, .26, 3.1, T, x, 2.3, 1.95, 0, 0, 0, 14); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.cyl(.03, .035, 2.9, '#e4dfd0', x + Math.sin(a) * .23, 2.3, 1.95 + Math.cos(a) * .23, 0, 0, 0, 5); } k.box(.62, .2, .62, T, x, .68, 1.95, 0, 0, 0, .03); k.box(.6, .2, .6, T, x, 3.78, 1.95, 0, 0, 0, .03); }
    k.box(1.5, 2.3, .1, T, 0, 1.7, 1.18, 0, 0, 0, .04); for (const s of [-1, 1]) { k.box(.62, 2.1, .08, '#6b4628', s * .33, 1.6, 1.24, 0, 0, 0, .02); for (const y of [1.0, 2.1]) k.box(.4, .7, .03, '#8a5f3a', s * .33, y, 1.29, 0, 0, 0, .02); k.ball(.05, G, s * .09, 1.55, 1.32, 1, 1, 1, 7); }
    k.cyl(.6, .6, .1, G, 0, 6.05, 2.05, Math.PI / 2, 0, 0, 26); k.cyl(.48, .48, .13, '#f6d06a', 0, 6.05, 2.06, Math.PI / 2, 0, 0, 26); k.box(.1, .56, .04, '#a8741c', -.08, 6.05, 2.14, 0, 0, 0, .01); k.torus(.15, .045, '#a8741c', .03, 6.18, 2.14, 0, 0, -Math.PI / 2, Math.PI); k.box(.32, .06, .04, '#a8741c', .02, 5.93, 2.14, 0, 0, 0, .01); k.box(.3, .8, .3, T, 0, 5.3, 1.95, 0, 0, 0, .02); // монета
    for (let i = 0; i < 3; i++) k.box(3.8 - i * .3, .17, .42, ST[i], 0, .42 - i * .15, 2.45 + i * .3, 0, 0, 0, .02);
    for (const x of [-3, 3]) { k.box(1, .5, .7, '#9a8f7e', x, .5, 1.9, 0, 0, 0, .04); for (let i = 0; i < 6; i++) k.ball(.2, '#4e8a3c', x - .3 + (i % 3) * .3, .85, 1.78 + Math.floor(i / 3) * .25, 1, 1, 1, 7); }
  },
  rows(k, gl) {
    const W = '#f6e2b8', T = '#fffaf0', AW = ['#d4432f', '#3f8a5a', '#3d7ac4'];
    k.box(9.4, .34, 5, ST[1], 0, .17, 0, 0, 0, 0, .04); k.box(9, 2.7, 2.6, W, 0, 1.7, -1, 0, 0, 0, .03); k.box(9.2, .16, 4.3, T, 0, 3.12, -.15, 0, 0, 0, .03);
    for (let i = 0; i < 7; i++) { const x = -4.35 + i * 1.45; k.cyl(.17, .2, 2.5, T, x, 1.6, 1.8, 0, 0, 0, 12); k.box(.5, .18, .5, T, x, .43, 1.8, 0, 0, 0, .03); k.box(.46, .14, .46, T, x, 2.86, 1.8, 0, 0, 0, .03); if (i < 6) k.torus(.62, .08, T, x + .725, 2.42, 1.8, 0, 0, 0, Math.PI); } // аркада
    for (let i = 0; i < 3; i++) {
      const x = -2.9 + i * 2.9, c = AW[i]; gl.box(1.9, 1.15, .05, '#ffe3a6', x, 1.75, .33, 0, 0, 0, 0); k.box(2.1, .1, .12, '#7a5232', x, 2.36, .36, 0, 0, 0, .02); k.box(2.1, .14, .4, '#8a5f3a', x, 1.12, .5, 0, 0, 0, .02); for (const q of [-1, 0, 1]) k.box(.07, 1.2, .08, '#7a5232', x + q * .98, 1.75, .36, 0, 0, 0, .01);
      for (let j = 0; j < 8; j++) { k.box(.28, .05, 1.0, j % 2 ? '#f4f1ea' : c, x - .98 + j * .28, 2.42, 2.4, .42, 0, 0, .005); k.box(.28, .18, .04, j % 2 ? '#f4f1ea' : c, x - .98 + j * .28, 2.14, 2.86, 0, 0, 0, .01); } // витрины и маркизы
    }
    roof(k, 'hip', 9.8, 5, 1.5, '#8f4a3a', 3.2, { z: -.15, rows: 6 });
    k.box(1.9, 1.5, 1.5, W, 0, 4.5, .75, 0, 0, 0, .03); k.box(2.1, .12, 1.7, T, 0, 5.25, .75, 0, 0, 0, .02); roof(k, 'hip', 2.3, 1.9, 1, '#8f4a3a', 5.3, { z: .75, rows: 4 }); k.ball(.13, '#d8b25a', 0, 6.45, .75, 1, 1, 1, 8);
    k.cyl(.48, .48, .1, '#d8b25a', 0, 4.7, 1.52, Math.PI / 2, 0, 0, 22); k.cyl(.4, .4, .12, '#fff6dc', 0, 4.7, 1.53, Math.PI / 2, 0, 0, 22); for (const s of [-1, 1]) { k.box(.2, .05, .03, '#c09a3c', s * .22, 4.58, 1.61, 0, 0, 0, 0); for (const q of [-1, 1]) k.beam([s * .22 + q * .09, 4.6, 1.61], [s * .22, 4.87, 1.61], .02, '#7a5a1a'); } k.box(.5, .045, .03, '#7a5a1a', 0, 4.88, 1.61, 0, 0, 0, 0); k.box(.045, .5, .03, '#7a5a1a', 0, 4.68, 1.61, 0, 0, 0, 0); k.box(.22, .05, .03, '#7a5a1a', 0, 4.43, 1.61, 0, 0, 0, 0); // весы
    for (const [x, c] of [[-4.2, '#d4432f'], [-3.5, '#f29a2e'], [3.5, '#7cb84a'], [4.2, '#e9c23a']]) { k.box(.62, .36, .5, '#a8763f', x, .52, 2.25, 0, 0, 0, .02); for (let i = 0; i < 6; i++) k.ball(.11, c, x - .18 + (i % 3) * .18, .74, 2.15 + Math.floor(i / 3) * .19, 1, .9, 1, 7); }
    for (const x of [-1.45, 1.45]) { k.cyl(.26, .23, .62, '#8a5d31', x, .65, 2.25, 0, 0, 0, 11); for (const y of [.48, .82]) k.torus(.26, .02, IR, x, y, 2.25, Math.PI / 2); }
  },
};
// движущиеся части готовых зданий
function moving(key) {
  const g = new THREE.Group(), spin = new Kit(.03);
  if (key === 'mill') {
    for (let i = 0; i < 4; i++) {
      const c = new Kit(.03); c.box(.13, 3.3, .1, '#7a5232', 0, 1.75, 0, 0, 0, 0, .02); for (let j = 0; j < 8; j++) c.box(.82, .05, .05, '#8a5d31', .4, .85 + j * .33, 0, 0, 0, 0, 0); c.box(.05, 2.4, .05, '#8a5d31', .8, 2, 0, 0, 0, 0, 0); c.box(.72, 2.3, .03, '#fff6e2', .42, 2, -.03, 0, 0, 0, 0);
      const q = c.geo(); q.rotateZ(i * Math.PI / 2); spin.parts.push(q);
    }
    spin.ball(.24, '#d8b25a', 0, 0, .08, 1, 1, .7, 10); const m = spin.mesh(); m.position.set(0, 5.55, 2.72); g.add(m); g.userData.tick = t => { m.rotation.z = -t * .55; };
  } else if (key === 'sawmill') {
    spin.cyl(.5, .5, .03, '#c8d0d6', 0, 0, 0, Math.PI / 2, 0, 0, 22); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; spin.box(.1, .1, .03, '#aab4bc', Math.sin(a) * .5, Math.cos(a) * .5, 0, 0, 0, -a + .6, 0); } spin.cyl(.1, .1, .06, IR, 0, 0, 0, Math.PI / 2, 0, 0, 8);
    const m = spin.mesh(); m.position.set(.98, 1.05, 1.1); g.add(m); g.userData.tick = t => { m.rotation.z = t * 9; };
  } else if (key === 'clock') {
    const hand = (w, l, z) => { const c = new Kit(0); c.box(w, l, .03, '#2a201a', 0, l / 2 - .08, 0, 0, 0, 0, 0); const m = c.mesh(); m.position.set(0, 5.25, z); g.add(m); return m; }, h = hand(.1, .55, 1.55), mi = hand(.065, .78, 1.58);
    g.userData.tick = () => { const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; mi.rotation.z = -m / 60 * Math.PI * 2; h.rotation.z = -(d.getHours() % 12 + m / 60) / 12 * Math.PI * 2; }; // настоящее время
  }
  return g;
}
const geos = new Map();
function parts(key) {
  if (!geos.has(key)) { const [k, , gl] = kits(); MODELS[key](k, gl); geos.set(key, [[k, matSolid], [gl, matWin]].filter(([x]) => x.parts.length).map(([x, m]) => [x.geo(), m])); }
  return geos.get(key);
}
function lot(done) { // площадка 11×9
  const k = new Kit(.05);
  if (done) {
    for (let x = 0; x < 11; x++) for (let z = 0; z < 9; z++) k.box(.96, .07, .96, ST[(x * 5 + z * 3) % 3], -5 + x, .035, -4 + z, 0, 0, 0, .02);
    for (const s of [-1, 1]) { k.box(1.5, .34, .6, '#9a8f7e', s * 4.5, .2, 3.9, 0, 0, 0, .04); for (let i = 0; i < 9; i++) k.ball(.13, i % 2 ? '#5c9a3c' : ['#ef6f8e', '#f6d34a', '#ffffff', '#b88ae0'][i % 4], s * 4.5 - .6 + i * .15, .46, 3.85 + (i % 3) * .07, 1, 1, 1, 6); k.cyl(.05, .07, 2.3, '#3a3d40', s * 3.2, 1.15, 4, 0, 0, 0, 7);  k.cone(.24, .18, '#3a3d40', s * 3.2, 2.64, 4, 0, 0, 0, 6); }
    return k;
  }
  k.box(11, .06, 9, '#b08a5c', 0, .03, 0, 0, 0, 0, 0); for (let i = 0; i < 26; i++) k.ball(.12 + (i % 3) * .05, i % 2 ? '#9a7448' : '#c09a6a', Math.sin(i * 12.9) * 5, .07, Math.cos(i * 7.7) * 4, 1.6, .4, 1.3, 5);
  for (let i = 0; i < 12; i++) k.box(.1, .8, .1, i % 2 ? '#f4f1ea' : '#d4432f', i < 6 ? -5.4 : 5.4, .4, -4.3 + (i % 6) * 1.72, 0, 0, 0, .01);
  for (const s of [-1, 1]) k.box(.05, .1, 8.7, '#f4d04a', s * 5.4, .68, 0, 0, 0, 0, .01); k.box(10.8, .1, .05, '#f4d04a', 0, .68, -4.3, 0, 0, 0, .01); for (let i = 1; i < 6; i++) k.box(.1, .8, .1, i % 2 ? '#f4f1ea' : '#d4432f', -5.4 + i * 1.8, .4, -4.3, 0, 0, 0, .01); // ограждение
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) k.box(1.5, .09, .24, (i + r) % 2 ? '#e0b87c' : '#d6a868', -4.3, .12 + r * .11, 3.1 + i * .27, 0, 0, 0, .01); // доски и камни
  for (let i = 0; i < 9; i++) k.put(new THREE.DodecahedronGeometry(.27, 0), ST[i % 3], 4.1 + (i % 3) * .34, .22 + Math.floor(i / 6) * .34, 3.2 + (i % 2) * .4, i, i * 2, 0);
  return k;
}
function scaffold(P, h) { // стойки, настилы и раскосы вокруг здания до высоты h
  const k = new Kit(.04), X = P.w / 2 + .35, Z = P.d / 2 + .35, C = '#c89a5c', nx = Math.max(2, Math.round(P.w / 2)), L = Math.max(1, Math.ceil(h / 1.7)), top = L * 1.7 + .3;
  for (const z of [-Z, Z]) for (let i = 0; i <= nx; i++) k.box(.1, top, .1, C, -X + 2 * X * i / nx, top / 2, z, 0, 0, 0, .01);
  for (let l = 1; l <= L; l++) {
    const y = l * 1.7;
    for (const z of [-Z, Z]) { k.box(2 * X + .2, .07, .45, '#d8b078', 0, y, z, 0, 0, 0, .01); k.box(2 * X, .06, .06, C, 0, y - .85, z, 0, 0, 0, 0); }
    for (const x of [-X, X]) k.box(.45, .07, 2 * Z, '#d8b078', x, y, 0, 0, 0, 0, .01);
    for (const s of [-1, 1]) k.beam([s * X, y - 1.65, Z], [s * (X - 2 * X / nx), y - .05, Z], .07, C);
  }
  for (const s of [-.17, .17]) k.beam([X + .9, 0, Z + s], [X + .05, top, Z + s], .06, '#a8763f'); for (let i = 0; i < top / .35 - 1; i++) { const q = i * .35 / top; k.box(.05, .05, .36, '#a8763f', X + .9 - .85 * q, .25 + i * .35, Z, 0, 0, 0, 0); } // лестница
  return k;
}
const clip = (m, plane) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.clippingPlanes = [plane]; c.clipShadows = true; c.side = THREE.DoubleSide; return c; };
// стройка key с готовностью f (0…1)
export function siteModel(key, f) {
  const g = new THREE.Group(), P = PROJECTS[key], done = f >= 1, own = [], mats = [];
  const add = (k, mat) => { const m = k.mesh(mat); own.push(m.geometry); g.add(m); }; add(lot(done));
  if (done) { const l = new Kit(0); for (const s of [-1, 1]) l.box(.26, .3, .26, '#fff1c4', s * 3.2, 2.4, 4, 0, 0, 0, .03); add(l, matLamp); }
  if (f > 0) {
    const h = .3 + P.h * f, plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), h);
    for (const [geo, m] of parts(key)) { const o = new THREE.Mesh(geo, done ? m : clip(m, plane)); o.castShadow = m === matSolid; o.receiveShadow = true; g.add(o); if (!done) mats.push(o.material); }
    if (done) { const mv = moving(key); g.add(mv); g.userData.tick = mv.userData.tick; } else add(scaffold(P, Math.min(P.h, h)));
  }
  g.userData.drop = () => { own.forEach(x => x.dispose()); mats.forEach(m => m.dispose()); };
  return g;
}
