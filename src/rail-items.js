// Вещи из лавки «Сад и двор» городка: семафор, станционные часы, игрушечная железная дорога.
import * as THREE from 'three';
import { Kit, matSolid } from './kit.js';
import { make, matLamp } from './models.js';

const GD = '#1f4a37', R = '#c0392b', K = '#2a2c31', Y = '#e8b83a', W = '#fbf3e0', TB = '#7a5232';
export function clockInto(k, l, x, y, z, r) { k.cyl(r, r, .12, K, x, y, z, Math.PI / 2, 0, 0, 22); l.cyl(r * .86, r * .86, .14, '#fff6dc', x, y, z, Math.PI / 2, 0, 0, 22); k.box(r * .1, r * .55, .15, K, x, y + r * .22, z, 0, 0, 0, 0); k.box(r * .5, r * .1, .15, K, x + r * .2, y, z, 0, 0, 0, 0); }
// ---------- вещи для участка ----------
export const semaphore = () => make('semaphore', () => { const k = new Kit(.02), l = new Kit(0); k.box(.46, .14, .46, '#8f887b', 0, .07, 0, 0, 0, 0, .02); k.cyl(.05, .07, 2.3, W, 0, 1.25, 0, 0, 0, 0, 9); for (const y of [.5, 1, 1.5]) k.cyl(.062, .066, .16, K, 0, y, 0, 0, 0, 0, 9); k.box(.72, .17, .04, R, -.3, 2.2, .06, 0, 0, -.5, .01); k.box(.09, .17, .045, W, -.5, 2.31, .062, 0, 0, -.5, .01); k.box(.16, .34, .12, K, .1, 2.02, .04, 0, 0, 0, .02); l.ball(.055, '#ff6a5a', .1, 2.1, .1, 1, 1, .6, 8); l.ball(.055, '#7dff9a', .1, 1.94, .1, 1, 1, .6, 8); k.ball(.07, Y, 0, 2.46, 0, 1, 1, 1, 8); return [[k, matSolid], [l, matLamp]]; });
export const railclock = () => make('railclock', () => { const k = new Kit(.02), l = new Kit(0); k.cyl(.2, .26, .16, GD, 0, .08, 0, 0, 0, 0, 14); k.cyl(.05, .07, 1.75, GD, 0, .98, 0, 0, 0, 0, 10); for (const y of [.34, 1.5]) k.torus(.075, .025, Y, 0, y, 0, Math.PI / 2); clockInto(k, l, 0, 2.05, 0, .33); k.torus(.33, .035, GD, 0, 2.05, .02); for (const s of [-1, 1]) k.torus(.14, .022, GD, s * .16, 1.66, 0, 0, 0, s < 0 ? Math.PI / 2 : 0, Math.PI / 2); k.cone(.1, .18, Y, 0, 2.48, 0, 0, 0, 0, 10); return [[k, matSolid], [l, matLamp]]; });
const LOOP = a => [Math.cos(a) * 1.12, Math.sin(a) * 1.12];
export function toytrain(time) {
  const g = make('toytrain', () => {
    const k = new Kit(.02), l = new Kit(0); k.cyl(1.44, 1.46, .14, TB, 0, .07, 0, 0, 0, 0, 40); k.cyl(1.38, 1.38, .06, '#7cb34a', 0, .15, 0, 0, 0, 0, 40);
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, [x, z] = LOOP(a); k.box(.26, .03, .07, '#6b4a30', x, .19, z, 0, -a, 0, 0); } for (const r of [1.06, 1.18]) k.torus(r, .014, '#aeb5bb', 0, .215, 0, Math.PI / 2);
    k.ball(.55, '#6aa340', -.3, .12, -.3, 1, .95, 1, 14); k.ball(.24, '#f4f7fa', -.3, .52, -.3, 1, .6, 1, 10); k.box(.34, .24, .28, W, .4, .3, .3, 0, .4, 0, .01); k.gable(.4, .18, .4, R, .4, .42, .3, .4); l.box(.07, .09, .3, '#ffe08a', .4, .3, .3, 0, .4, 0, 0); for (const [x, z, s] of [[.45, -.35, 1], [.2, -.55, .8], [-.35, .45, 1], [.05, .55, .7], [.7, -.05, .7]]) { k.cyl(.02 * s, .03 * s, .1, TB, x, .22, z, 0, 0, 0, 6); for (let i = 0; i < 3; i++) k.cone((.15 - i * .035) * s, .17 * s, '#3d8a4e', x, .3 + i * .1 * s, z, 0, 0, 0, 9); }
    return [[k, matSolid], [l, matLamp]];
  });
  const cars = [0, 1, 2].map(i => make('toycar|' + i, () => { const k = new Kit(.01); k.box(.34, .05, .16, K, 0, .06, 0, 0, 0, 0, .01); if (i) { k.box(.32, .15, .19, ['', '#3f7fb5', Y][i], 0, .16, 0, 0, 0, 0, .02); k.box(.34, .025, .21, W, 0, .25, 0, 0, 0, 0, .01); } else { k.cyl(.075, .075, .24, R, .04, .16, 0, 0, 0, Math.PI / 2, 12); k.box(.12, .2, .18, R, -.12, .18, 0, 0, 0, 0, .02); k.box(.16, .025, .22, K, -.12, .29, 0, 0, 0, 0, .01); k.cyl(.035, .022, .13, K, .1, .28, 0, 0, 0, 0, 9); k.ball(.025, Y, .165, .18, 0, 1, 1, 1, 7); } for (const x of [-.1, .1]) for (const s of [-1, 1]) k.cyl(.045, .045, .02, '#8a3a30', x, .05, s * .08, Math.PI / 2, 0, 0, 10); return [[k, matSolid]]; }));
  const pose = () => cars.forEach((c, i) => { const a = -time.value * .55 + i * .35, [x, z] = LOOP(a); c.position.set(x, .2, z); c.rotation.y = -a + Math.PI / 2; });
  cars.forEach(c => g.add(c)); pose(); cars[0].traverse(o => { if (o.isMesh) o.onBeforeRender = pose; }); return g;
}
