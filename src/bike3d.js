// Велосипед и тележка. Перед — по +z, размеры — в мерках человечка (он уменьшен в .82 раза).
import * as THREE from 'three';
import { matSolid0 } from './kit.js';
import { make, kits, matLamp } from './models.js';
import { BIKE_COLORS } from './bike.js';

const DK = '#2c2c34', ST = '#b9bec6', WD = '#b98545', WD2 = '#8a5d31', TAU = 6.2832, R = .34;
const wheel = (r, key) => make('bk|w|' + key, () => {
  const [k] = kits(); k.torus(r, .036, DK, 0, 0, 0, 0, Math.PI / 2, 0); k.torus(r * .87, .016, ST, 0, 0, 0, 0, Math.PI / 2, 0); k.cyl(.035, .035, .1, ST, 0, 0, 0, 0, 0, Math.PI / 2, 8);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.beam([0, 0, 0], [0, Math.cos(a) * r * .88, Math.sin(a) * r * .88], .01, '#d8dce2'); } return [[k, matSolid0]];
});
export const cartTop = [0, .5, .56, .6]; // высота дна тележки
export function bikeModel(c = 'red', t = 0) {
  const g = new THREE.Group(), C = BIKE_COLORS[c] || BIKE_COLORS.red, U = { t, wheels: [], cargo: [] };
  g.add(make('bk|f|' + c, () => {
    const [k] = kits(), p = (y, z, x = 0) => [x, y, z], S = p(.72, -.2), H = p(.84, .34), B = p(.33, -.04), b = (a, q, w, col = C) => k.beam(a, q, w, col);
    b(S, H, .055); b(B, H, .065); b(B, S, .055); for (const s of [-1, 1]) { b(p(R, -.56, s * .055), p(.33, -.04, s * .04), .03); b(p(R, -.56, s * .055), p(.68, -.19, s * .03), .03); b(p(R, .56, s * .055), p(.8, .37, s * .05), .035, ST); }
    b(H, p(1.06, .27), .04, ST); b(p(1.06, .27, -.12), p(1.06, .27, .12), .035, ST); for (const s of [-1, 1]) { b(p(1.06, .27, s * .1), p(1.1, .16, s * .3), .032, ST); b(p(1.1, .16, s * .28), p(1.09, .04, s * .32), .05, DK); }
    b(S, p(.84, -.24), .04, ST); k.box(.2, .07, .26, '#6a4228', 0, .87, -.25, 0, 0, 0, .035); k.box(.1, .06, .16, '#6a4228', 0, .87, -.09, 0, 0, 0, .03);
    for (const z of [-.56, .56]) for (let i = 0; i < 7; i++) { const a = -1.05 + i * .35 + (z < 0 ? -.3 : -.15), q = a + .35, r = R + .055; k.beam([0, R + Math.cos(a) * r, z + Math.sin(a) * r], [0, R + Math.cos(q) * r, z + Math.sin(q) * r], .06, C); }
    k.box(.24, .03, .4, ST, 0, .79, -.58, 0, 0, 0, .01); for (const s of [-1, 1]) b(p(.78, -.68, s * .1), p(R, -.56, s * .07), .02, ST); k.box(.07, .06, .03, '#e03a2a', 0, .72, -.79, 0, 0, 0, .01);
    k.box(.36, .2, .24, WD, 0, .98, .47, 0, 0, 0, .03); k.box(.3, .02, .18, WD2, 0, 1.08, .47, 0, 0, 0, 0); for (const y of [.92, 1.0]) k.box(.375, .02, .255, WD2, 0, y, .47, 0, 0, 0, 0); // корзинка
    k.ball(.045, '#e8c04a', .16, 1.12, .2, 1, .8, 1, 9); return [[k, matSolid0]];
  }));
  const L = make('bk|l', () => { const [, , l] = kits(); l.ball(.06, '#fff', 0, .84, .5, 1, 1, .7, 10); return [[l, matLamp]]; }); g.add(L);
  for (const z of [.56, -.56]) { const w = wheel(R, 'b'); w.position.set(0, R, z); g.add(w); U.wheels.push([w, R]); }
  U.crank = make('bk|c', () => { const [k] = kits(); k.cyl(.1, .1, .02, ST, .06, 0, 0, 0, 0, Math.PI / 2, 14); for (const s of [-1, 1]) { k.beam([s * .08, 0, 0], [s * .08, s * .15, 0], .028, DK); k.box(.12, .03, .09, DK, s * .14, s * .15, 0, 0, 0, 0, .01); } return [[k, matSolid0]]; }); U.crank.position.set(0, .33, -.04); g.add(U.crank);
  U.stand = make('bk|s', () => { const [k] = kits(); k.beam([-.03, .34, -.3], [-.26, .02, -.34], .03, ST); return [[k, matSolid0]]; }); g.add(U.stand);
  if (t) g.add(U.cart = cart(t, C, U)); g.scale.setScalar(1); g.userData = U; return g;
}
function cart(t, C, U) { // ось сцепки — в начале координат группы
  const g = new THREE.Group(), W = [0, .62, .8, .86][t], D = [0, .7, 1.02, 1.12][t], Z = -.36 - D / 2, Y = cartTop[t], r = [0, .24, .29, .3][t]; g.position.set(0, 0, -.72);
  g.add(make(`bk|t|${t}|${C}`, () => {
    const [k] = kits(); k.beam([0, .42, .06], [0, Y - .06, Z + D / 2], .045, DK); k.box(W, .05, D, WD2, 0, Y - .03, Z, 0, 0, 0, .01); k.beam([-W / 2 - .08, r, Z], [W / 2 + .08, r, Z], .035, ST); for (const s of [-1, 1]) k.beam([s * W * .4, r, Z], [s * W * .4, Y - .04, Z], .04, DK);
    if (t < 3) { const n = t === 1 ? 2 : 3; for (let i = 0; i < n; i++) { const y = Y + .06 + i * .115, c = i === n - 1 ? C : WD; for (const s of [-1, 1]) { k.box(.035, .095, D, c, s * W / 2, y, Z, 0, 0, 0, .01); k.box(W, .095, .035, c, 0, y, Z + s * D / 2, 0, 0, 0, .01); } } for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(.05, n * .115 + .03, .05, WD2, s * W / 2, Y + n * .0575, Z + q * D / 2, 0, 0, 0, .01); }
    else { // фургончик с навесом в полоску
      for (const s of [-1, 1]) { k.box(.04, .34, D, C, s * W / 2, Y + .17, Z, 0, 0, 0, .015); k.box(.045, .06, D * 1.01, '#fbf6ea', s * W / 2, Y + .3, Z, 0, 0, 0, .01); k.box(W, .34, .04, C, 0, Y + .17, Z + s * D / 2, 0, 0, 0, .015); for (const q of [-1, 1]) k.box(.045, .92, .045, WD2, s * W / 2, Y + .46, Z + q * D / 2, 0, 0, 0, .01); }
      const N = 9; for (let i = 0; i < N; i++) { const a = -1.15 + i / (N - 1) * 2.3; k.box(.135, .035, D * 1.08, i % 2 ? '#fbf6ea' : C, Math.sin(a) * W * .57, Y + .72 + Math.cos(a) * .3, Z, 0, 0, -a, .01); }
    }
    return [[k, matSolid0]];
  }));
  for (const s of [-1, 1]) { const w = wheel(r, 'c' + t); w.position.set(s * (W / 2 + .08), r, Z); g.add(w); U.wheels.push([w, r]); }
  // груз: чем полнее рюкзак, тем больше видно
  for (let q = 0; q < 3; q++) { const o = make(`bk|g|${t}|${q}`, () => {
    const [k] = kits(); if (q === 0) for (let i = 0; i < 4; i++) { const x = (i - 1.5) * W * .2; k.cyl(.065, .065, D * .86, '#8a5a34', x, Y + .07, Z, Math.PI / 2, 0, 0, 9); k.cyl(.052, .052, D * .87, '#e3bd84', x, Y + .07, Z, Math.PI / 2, 0, 0, 9); }
    if (q === 1) { for (const [x, z, c] of [[-.2, .22, '#d9c39a'], [.2, .24, '#cdb488']]) { k.ball(.16, c, x * W, Y + .25, Z + z * D, 1, 1, .9, 10); k.cone(.06, .1, c, x * W, Y + .42, Z + z * D, Math.PI, 0, 0, 7); } }
    if (q === 2) { k.box(W * .62, .2, D * .3, '#c79a5e', 0, Y + .24, Z - D * .22, 0, .1, 0, .02); for (let i = 0; i < 5; i++) k.ball(.06, ['#e8762a', '#d4432f', '#7ab84a'][i % 3], (i - 2) * W * .12, Y + .37, Z - D * .22 + (i % 2 ? .05 : -.05), 1, .95, 1, 8); } return [[k, matSolid0]];
  }); g.add(o); U.cargo.push(o); }
  U.seat = new THREE.Vector3(0, Y, Z); return g;
}
export const cargoShow = (g, f) => g.userData.cargo.forEach((o, i) => { o.visible = f > [0, .35, .7][i]; });
export const petSeat = (g, f, v) => { const U = g.userData; if (U.t > 2) return g.localToWorld(v.set(0, .81, -.78)); v.copy(U.seat); // под навесом тесно — на багажник
  v.y += f > .35 ? .36 : f > 0 ? .13 : 0; return U.cart.localToWorld(v); };
// крутить: пройденный путь s, фаза педалей ph, тележка отстаёт в повороте
export function roll(g, s, ph) { const U = g.userData; for (const [w, r] of U.wheels) w.rotation.x += s / .82 / r; U.crank.rotation.x = ph; }
