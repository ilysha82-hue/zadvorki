// Теплоход и причал: белый речной пароходик с трубой, дымом и капитаном; настил, будка, фонарь, грузы.
import * as THREE from 'three';
import { Kit, matSolid, matSolid0 } from './kit.js';
import { kits, matLamp, person } from './models.js';
import { wearLook } from './data.js';

const W = '#fbf7ee', N = '#24466f', R = '#d4432f', Y = '#f2b632', TB = '#7a5232', DK = '#c9975c';
const slab = (L, w, h, bow = 1.5) => { const s = new THREE.Shape(); s.moveTo(L / 2, -w * .8); s.quadraticCurveTo(L / 2, -w, L / 2 - .4, -w); s.lineTo(-L / 2 + bow, -w); s.quadraticCurveTo(-L / 2 + .3, -w * .6, -L / 2, 0); s.quadraticCurveTo(-L / 2 + .3, w * .6, -L / 2 + bow, w); s.lineTo(L / 2 - .4, w); s.quadraticCurveTo(L / 2, w, L / 2, w * .8); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-Math.PI / 2); return g; };
const box1 = (k, x, y, z, s, c = '#b8854a') => { k.box(s, s * .86, s, c, x, y + s * .43, z, 0, x * 3, 0, .02); k.box(s * 1.03, s * .12, s * 1.03, TB, x, y + s * .43, z, 0, x * 3, 0, .01); };
const mesh = (g, k, m) => { const o = new THREE.Mesh(k.geo(), m); o.castShadow = m !== matLamp; o.receiveShadow = true; g.add(o); return o; };
const pick = g => g.traverse(o => { if (o.isMesh) o.userData.pick = { ship: 1 }; });

function foamTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 260; i++) { const u = Math.random(), v = (Math.random() + Math.random()) / 2, a = Math.sin(u * Math.PI) * .5; x.fillStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.arc(8 + u * 240, 8 + v * 48, 1.5 + Math.random() * 4, 0, 7); x.fill(); } return new THREE.CanvasTexture(c); }
export function shipModel() { // нос к −x
  const g = new THREE.Group(), [k] = kits(), l = new Kit(0);
  k.put(slab(7.6, 1.22, .5), N, 0, -.12, 0, 0, 0, 0); k.put(slab(7.76, 1.3, .1), R, 0, .06, 0, 0, 0, 0); k.put(slab(7.9, 1.36, .34), W, 0, .36, 0, 0, 0, 0); k.put(slab(7.6, 1.24, .04), DK, 0, .69, 0, 0, 0, 0);
  // первая палуба с окнами, вторая с рубкой
  k.box(4.2, .95, 1.75, W, .75, 1.2, 0, 0, 0, 0, .06); k.box(4.7, .1, 2.35, W, .75, 1.72, 0, 0, 0, 0, .03); k.box(4.74, .05, 2.39, N, .75, 1.66, 0, 0, 0, 0, .01);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { k.box(.46, .46, .04, N, -.95 + i * .68, 1.28, s * .875, 0, 0, 0, .02); l.box(.36, .36, .05, '#ffe7ac', -.95 + i * .68, 1.28, s * .88, 0, 0, 0, .01); }
  k.box(1.5, .85, 1.35, W, -.25, 2.18, 0, 0, 0, 0, .05); k.box(1.8, .09, 1.65, R, -.25, 2.65, 0, 0, 0, 0, .03);
  for (let i = 0; i < 3; i++) l.box(.05, .36, .34, '#ffe7ac', -1.0, 2.28, -.42 + i * .42, 0, 0, 0, .01); for (const s of [-1, 1]) for (const x of [-.6, .05]) l.box(.42, .36, .05, '#ffe7ac', x, 2.28, s * .68, 0, 0, 0, .01);
  // труба
  k.cyl(.3, .34, 1.15, R, 1.35, 2.3, 0, 0, 0, -.1, 18); k.cyl(.325, .335, .2, W, 1.38, 2.46, 0, 0, 0, -.1, 18); k.cyl(.32, .32, .16, '#2a2a30', 1.41, 2.86, 0, 0, 0, -.1, 18);
  // перила: корма верхней палубы и нос
  const rail = (P, y, h) => { for (let i = 0; i < P.length; i++) { const [x, z] = P[i]; k.cyl(.02, .02, h, W, x, y + h / 2, z, 0, 0, 0, 5); if (i) for (const q of [h, h * .55]) k.beam([P[i - 1][0], y + q, P[i - 1][1]], [x, y + q, z], .025, q === h ? DK : W); } };
  rail([[1, 1.1], [1.7, 1.1], [2.4, 1.1], [3, 1.1], [3, .4], [3, -.4], [3, -1.1], [2.4, -1.1], [1.7, -1.1], [1, -1.1]], 1.77, .42);
  rail([[-1.6, 1.24], [-2.3, 1.2], [-2.9, .92], [-3.4, .5], [-3.7, 0], [-3.4, -.5], [-2.9, -.92], [-2.3, -1.2], [-1.6, -1.24]], .72, .42); rail([[2.95, 1.2], [3.6, 1.2], [3.72, .5], [3.72, -.5], [3.6, -1.2], [2.95, -1.2]], .72, .42);
  for (const s of [-1, 1]) for (const x of [-1.32, 2.72]) { k.torus(.17, .05, R, x, 1.2, s * .92, 0, 0, 0); for (let i = 0; i < 4; i++) k.ball(.055, W, x + Math.cos(i * 1.571) * .17, 1.2 + Math.sin(i * 1.571) * .17, s * .92, 1, 1, 1.05, 6); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.torus(.13, .05, '#2c2c30', -1.4 + i * 1.3, .42, s * 1.38, 0, 0, 0); // кранцы
  for (const [x, z, s] of [[-2.2, .45, .5], [-2.3, -.4, .42], [-2.75, .05, .36], [3.3, .5, .4]]) box1(k, x, .73, z, s);
  // мачта с флажками
  k.cyl(.03, .04, 1.3, TB, -1.0, 3.3, 0, 0, 0, 0, 7); k.box(.02, .3, .5, N, -1.0, 3.8, -.27, 0, 0, 0, 0); k.box(.022, .08, .5, W, -1.0, 3.8, -.27, 0, 0, 0, 0); k.cyl(.025, .025, .8, TB, 3.75, 1.4, 0, 0, 0, -.2, 6); k.box(.42, .28, .02, R, 4.0, 1.68, 0, 0, 0, 0, 0);
  for (const [a, b] of [[[-1, 3.9, 0], [-3.7, 1.2, 0]], [[-1, 3.9, 0], [3.0, 2.2, 0]]]) for (let i = 1; i < 14; i++) { const q = i / 14, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * .25; k.cone(.075, .16, [R, Y, '#3f7fb5', '#4e9a5a', '#e77fa0'][i % 5], x, y - .08, 0, Math.PI, 0, 0, 3); if (i % 3 === 0) l.ball(.04, '#fff1c4', x, y + .03, 0, 1, 1, 1, 6); }
  mesh(g, k, matSolid0); mesh(g, l, matLamp);
  const cap = person(wearLook({ body: 'telnyashka', head: 'captain', legs: 'jeans', feet: 'boots' }, { hair: '#e9e4da' })); cap.root.position.set(-1.75, .73, .72); cap.root.rotation.y = Math.PI; cap.root.scale.setScalar(.85); g.add(cap.root);
  const smoke = [], sg = new THREE.SphereGeometry(.24, 10, 8); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: '#e9ecef', transparent: true, opacity: 0, depthWrite: false, roughness: 1 })); g.add(m); smoke.push(m); }
  const fm = new THREE.MeshBasicMaterial({ map: foamTex(), color: '#f4fbff', transparent: true, opacity: 0, depthWrite: false }), foam = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.1), fm); m.rotation.set(-Math.PI / 2, 0, -s * .12); m.position.set(2.6, .02, s * 1.75); g.add(m); return m; });
  const plank = new Kit(.02); plank.box(.8, .06, 1.5, DK, 0, 0, 0, 0, 0, 0, .01); for (let i = 0; i < 6; i++) plank.box(.78, .03, .05, TB, 0, .04, -.6 + i * .24, 0, 0, 0, 0); const pl = mesh(g, plank, matSolid0); pl.position.set(-1.7, .5, -1.65); pl.rotation.x = -.32;
  pick(g); g.userData = { cap, smoke, foam: fm, plank: pl }; return g;
}
// покачивание, дым, пена; капитан машет, пока стоит у причала
export function shipPose(g, t, move) {
  const u = g.userData; g.position.y = .06 + Math.sin(t * 1.1) * .035; g.rotation.x = Math.sin(t * .9) * .012; g.rotation.z = Math.sin(t * .7) * .008; u.plank.visible = move === 0; u.foam.opacity = Math.min(1, move * 2) * .5;
  u.smoke.forEach((m, i) => { const q = (t * (.16 + move * .12) + i / u.smoke.length) % 1; m.position.set(1.45 + q * (.5 + move * 2.4), 3 + q * 1.9, Math.sin(i * 2.4 + t * .4) * .2 * q); m.scale.setScalar(.45 + q * 1.7); m.material.opacity = Math.sin(q * Math.PI) * (.28 + move * .34); });
  const w = Math.sin(t * .5) > .25; u.cap.arms[1].rotation.x = w ? -2.7 : -.05; u.cap.arms[1].rotation.z = w ? Math.sin(t * 7) * .3 : 0;
}
// причал: начало координат — середина кромки берега, вода в сторону +z
export function pierModel(board) {
  const g = new THREE.Group(), [k] = kits(), l = new Kit(0);
  for (let i = 0; i < 26; i++) k.box(.38, .09, 2.3, i % 2 ? '#a8763f' : '#b8854a', -4.88 + i * .39, .13, .2, 0, 0, 0, .01); k.box(10.2, .1, .12, TB, 0, .06, 1.3, 0, 0, 0, .01);
  for (let i = 0; i < 6; i++) { const x = -4.9 + i * 1.96; k.cyl(.11, .12, 1.1, '#5a3d24', x, -.1, 1.34, 0, 0, 0, 8); k.cyl(.13, .13, .05, '#e8e0cc', x, .47, 1.34, 0, 0, 0, 8); }
  for (const x of [-3.9, 3.9]) { k.cyl(.12, .15, .34, '#33363a', x, .34, .95, 0, 0, 0, 10); k.cyl(.17, .17, .07, '#33363a', x, .52, .95, 0, 0, 0, 10); } // кнехты
  // будка
  const X = 3.7, Z = -2.7; k.box(1.9, 1.7, 1.4, '#3f7fb5', X, .9, Z, 0, 0, 0, .03); for (let i = 0; i < 6; i++) k.box(.05, 1.66, 1.42, '#2f6a9c', X - .8 + i * .32, .9, Z, 0, 0, 0, 0); k.box(2.3, .1, 1.85, W, X, 1.8, Z, 0, 0, 0, .03); k.box(2.1, .24, 1.6, R, X, 1.95, Z, 0, 0, 0, .06);
  l.box(1.05, .6, .05, '#ffe7ac', X, 1.15, Z + .7, 0, 0, 0, .01); k.box(1.3, .08, .34, DK, X, .8, Z + .8, 0, 0, 0, .02); for (const s of [-1, 1]) k.box(.08, .7, .07, W, X + s * .57, 1.15, Z + .72, 0, 0, 0, .01); k.torus(.2, .055, R, X - 1, 1.1, Z, 0, Math.PI / 2, 0);
  // фонарь и мачта с вымпелом
  k.cyl(.05, .07, 2.5, '#3a3d40', -4.5, 1.3, -.6, 0, 0, 0, 7); l.box(.18, .1, .28, '#fff1c4', -4.5, 2.5, -.45, 0, 0, 0, .02); k.cyl(.05, .07, 3.2, W, 4.8, 1.6, -.5, 0, 0, 0, 8); k.cone(.18, .9, R, 4.35, 3, -.5, 0, 0, Math.PI / 2, 3); k.ball(.08, Y, 4.8, 3.25, -.5, 1, 1, 1, 8);
  for (const [x, z, s, y = 0] of [[-3.2, -2.4, .62], [-2.5, -2.55, .55], [-3.7, -1.8, .46], [-2.9, -2.45, .44, .54]]) box1(k, x, y, z, s); for (const [x, z] of [[-1.75, -2.6], [-1.5, -2.05]]) { k.cyl(.24, .24, .6, '#8a5d31', x, .3, z, 0, 0, 0, 12); for (const y of [.12, .48]) k.cyl(.25, .25, .05, '#5b5f66', x, y, z, 0, 0, 0, 12); }
  mesh(g, k, matSolid); mesh(g, l, matLamp); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.75, .34), new THREE.MeshStandardMaterial({ map: board })); b.scale.setScalar(1.12); b.position.set(X, 2.02, Z + .9); b.rotation.x = -.55; g.add(b); pick(g); return g;
}
