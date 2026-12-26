// Узоры и мебель своей расцветки: a — основной цвет, b — второй (узор, ножки, подушки), p — узор.
import * as THREE from 'three';
const sh = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const S2 = Math.SQRT1_2;
// узор p цветом c на плоскости w×h с центром (x, y, z): f 'z' — смотрит вперёд, '-z' — назад, 'y' — вверх; s — размер мотива; rx — наклон вокруг x (для 'z')
export function patOn(k, p, c, x, y, z, w, h, s = .12, f = 'z') {
  if (!p) return; const T = .012, sg = f === '-z' ? -1 : 1;
  const rect = (u, v, du, dv, a = 0, cc = c) => f === 'y' ? k.box(du, T, dv, cc, x + u, y, z - v, 0, a, 0, 0) : k.box(du, dv, T, cc, x + u * sg, y + v, z, 0, 0, a * sg, 0);
  const disc = (u, v, r, cc = c, up = 0) => f === 'y' ? k.ball(r, cc, x + u, y + up, z - v, 1, .16, 1, 9) : k.ball(r, cc, x + u * sg, y + v, z + up * sg, 1, 1, .16, 9);
  const cells = (q, fn) => { const nx = Math.max(1, Math.round(w / q)), ny = Math.max(1, Math.round(h / q)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (j % 2 && i === nx - 1 && nx > 1) continue; fn((i + .5 + (j % 2) * .5) * w / nx - w / 2, (j + .5) * h / ny - h / 2, i + j); } };
  if (p === 'stripes') { const n = Math.max(2, Math.round(h / s)); for (let i = 0; i < n; i++) rect(0, (i + .5) * h / n - h / 2, w, h / n * .45); }
  else if (p === 'check') { const n = Math.max(2, Math.round(h / s / 1.3)), m = Math.max(2, Math.round(w / s / 1.3)); for (let i = 0; i < n; i++) rect(0, (i + .5) * h / n - h / 2, w, h / n * .28); for (let i = 0; i < m; i++) rect((i + .5) * w / m - w / 2, 0, w / m * .28, h); }
  else if (p === 'dots') cells(s, (u, v) => disc(u, v, s * .2));
  else if (p === 'flowers') cells(s * 1.35, (u, v) => { for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4; disc(u + Math.sin(a) * s * .2, v + Math.cos(a) * s * .2, s * .15); } disc(u, v, s * .13, c === '#edc043' ? '#c8402f' : '#edc043', .008); });
  else if (p === 'hearts') cells(s * 1.25, (u, v) => { const r = s * .19; for (const q of [-1, 1]) disc(u + q * r * S2, v + r * S2, r); rect(u, v, r * 2, r * 2, Math.PI / 4); });
  else if (p === 'zigzag') { const n = Math.max(1, Math.round(h / s / 1.3)), m = Math.max(2, Math.round(w / s) * 2), dx = w / m; for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) rect((i + .5) * dx - w / 2, (j + .5) * h / n - h / 2, dx * 1.5, s * .24, i % 2 ? -Math.PI / 4 : Math.PI / 4); }
}
const legs = (k, w, d, h, c, t = .06, z0 = 0) => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(t, h, t, c, a * (w / 2 - t), h / 2, z0 + b * (d / 2 - t), 0, 0, 0, .01); };
const GOLD = '#d8b04a', W = '#8a5d31';
export const MY_MODELS = {
  rug(k, l, g, a, b, p) { k.box(2.9, .02, 1.9, b, 0, .07, 0, 0, 0, 0, .02); k.box(2.62, .026, 1.62, a, 0, .075, 0, 0, 0, 0, .02); patOn(k, p, b, 0, .09, 0, 2.4, 1.4, .28, 'y'); for (const s of [-1, 1]) for (let i = 0; i < 16; i++) k.box(.08, .012, .03, sh(b, .85), s * 1.48, .066, -.86 + i * .115, 0, 0, 0, 0); },
  chair(k, l, g, a, b, p) { k.box(.5, .06, .48, a, 0, .45, .04, 0, 0, 0, .02); k.box(.42, .05, .4, b, 0, .49, .05, 0, 0, 0, .02); k.box(.5, .46, .06, a, 0, .82, -.18, 0, 0, 0, .025); patOn(k, p, b, 0, .82, -.148, .4, .34, .13); for (const s of [-1, 1]) k.box(.06, .3, .06, sh(a, .8), s * .2, .58, -.18, 0, 0, 0, .01); legs(k, .5, .48, .44, sh(a, .8), .055, .04); },
  coffee(k, l, g, a, b, p) { k.box(.84, .06, .74, a, 0, .42, 0, 0, 0, 0, .02); k.box(.76, .04, .66, b, 0, .37, 0, 0, 0, 0, .01); patOn(k, p, b, 0, .452, 0, .7, .6, .17, 'y'); legs(k, .8, .7, .38, b, .07); },
  table(k, l, g, a, b, p) { k.box(1.88, .07, .88, a, 0, .76, 0, 0, 0, 0, .02); k.box(1.7, .1, .7, b, 0, .68, 0, 0, 0, 0, .01); patOn(k, p, b, 0, .797, 0, 1.7, .72, .22, 'y'); legs(k, 1.8, .8, .72, b, .09); k.cyl(.17, .12, .1, '#fbf6ea', 0, .85, 0, 0, 0, 0, 14); for (let i = 0; i < 4; i++) k.ball(.065, ['#d4432f', '#f2b632', '#5bb04a'][i % 3], Math.cos(i * 1.57) * .07, .92, Math.sin(i * 1.57) * .07, 1, 1, 1, 7); },
  armchair(k, l, g, a, b, p) { k.box(.8, .36, .8, a, 0, .32, .03, 0, 0, 0, .1); k.box(.8, .78, .2, a, 0, .62, -.32, 0, 0, 0, .1); patOn(k, p, b, 0, .78, -.214, .46, .34, .15); for (const s of [-1, 1]) { k.box(.18, .55, .8, sh(a, .86), s * .36, .42, 0, 0, 0, 0, .08); k.box(.12, .02, .6, b, s * .36, .7, .02, 0, 0, 0, .01); } k.box(.52, .1, .56, b, 0, .52, .12, 0, 0, 0, .05); legs(k, .74, .74, .14, W, .07); },
  sofa(k, l, g, a, b, p) { k.box(2.7, .38, .85, a, 0, .34, .02, 0, 0, 0, .1); k.box(2.7, .84, .26, a, 0, .62, -.32, 0, 0, 0, .1); patOn(k, p, b, 0, .87, -.184, 2.2, .28, .16); for (const s of [-1, 1]) { k.box(.22, .62, .85, sh(a, .86), s * 1.3, .42, 0, 0, 0, 0, .1); k.box(1.1, .2, .55, sh(a, 1.08), s * .58, .6, .12, 0, 0, 0, .09); k.box(.36, .32, .12, b, s * .92, .84, -.08, .2, 0, 0, .06); } patOn(k, p, b, 0, .34, .452, 2.2, .2, .16); legs(k, 2.6, .8, .14, W, .08); },
  bed(k, l, g, a, b, p) {
    k.box(1.85, .4, 1.9, W, 0, .3, .05, 0, 0, 0, .04); k.box(1.75, .2, 1.75, '#f7f3ea', 0, .6, .08, 0, 0, 0, .08); k.box(1.84, .14, 1.2, a, 0, .73, .36, 0, 0, 0, .06); k.box(1.86, .15, .2, b, 0, .735, -.2, 0, 0, 0, .06); patOn(k, p, b, 0, .802, .42, 1.66, .98, .27, 'y');
    for (const s of [-.45, .45]) k.box(.72, .16, .4, s < 0 ? b : sh(b, 1.06), s, .77, -.6, 0, 0, 0, .08); k.box(1.92, 1.1, .12, sh(W, .85), 0, .72, -.92, 0, 0, 0, .03); k.box(1.7, .42, .04, a, 0, 1.02, -.85, 0, 0, 0, .02); patOn(k, p, b, 0, 1.02, -.826, 1.55, .32, .16);
  },
  chest(k, l, g, a, b, p) { k.box(.84, .42, .54, a, 0, .24, 0, 0, 0, 0, .03); k.cyl(.27, .27, .84, sh(a, .88), 0, .45, 0, 0, 0, Math.PI / 2, 14); k.box(.86, .04, .56, b, 0, .45, 0, 0, 0, 0, .01); patOn(k, p, b, 0, .24, .274, .74, .32, .14); for (const s of [-1, 1]) k.box(.05, .46, .56, b, s * .4, .24, 0, 0, 0, 0, .01); k.box(.1, .13, .05, GOLD, 0, .43, .29, 0, 0, 0, .01); },
  dresser(k, l, g, a, b, p) { k.box(.92, .86, .5, a, 0, .49, -.1, 0, 0, 0, .02); k.box(.98, .05, .56, b, 0, .94, -.1, 0, 0, 0, .02); for (let i = 0; i < 3; i++) { const y = .22 + i * .27; k.box(.82, .23, .02, sh(a, 1.08), 0, y, .155, 0, 0, 0, .01); patOn(k, p, b, 0, y, .167, .74, .17, .11); k.ball(.03, GOLD, 0, y, .185, 1, 1, 1, 7); } legs(k, .86, .46, .1, b, .07, -.1); g.box(.6, .8, .03, '#d4eef5', 0, 1.42, -.3, 0, 0, 0, 0); k.box(.72, .92, .05, b, 0, 1.42, -.33, 0, 0, 0, .03); },
  wardrobe(k, l, g, a, b, p) { k.box(1.56, 2.2, .65, a, 0, 1.18, -.12, 0, 0, 0, .03); k.box(1.66, .1, .74, b, 0, 2.32, -.1, 0, 0, 0, .02); k.box(1.6, .1, .7, b, 0, .06, -.1, 0, 0, 0, .02); for (const s of [-1, 1]) { k.box(.7, 1.98, .03, sh(a, 1.08), s * .37, 1.18, .21, 0, 0, 0, .01); patOn(k, p, b, s * .37, 1.18, .23, .56, 1.76, .2); k.ball(.045, GOLD, s * .07, 1.18, .245, 1, 1, 1, 8); } },
};
