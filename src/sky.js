// Свет и погода на экране: ход солнца, сумерки, луна, фонари и окна ночью, дождь, туман, молнии, светлячки.
// Что за погода и который час — решает weather.js (одинаково у всех).
import * as THREE from 'three';
import { uTime } from './kit.js';
import { matWin, matLamp } from './models.js';
import { WINTER } from './winter.js';
import { hourAt, weatherAt } from './weather.js';

const C = s => new THREE.Color(s);
// час: солнце [сила, цвет], небо [сила, верх, низ], дымка
const NIGHT = [WINTER ? 1.05 : 1.45, '#9db4f2', WINTER ? .95 : 1.5, '#6a86cc', '#414c74', '#2a3758'], DAYS = WINTER
  ? [2.15, '#ffe2c4', 1.3, '#b2c6f0', '#8c9ac0', '#bccae6'] : [3, '#ffe9c6', 1.25, '#dcefff', '#a8b07a', '#dde9d6'];
const K = [[0, NIGHT], [4.7, NIGHT], [5.5, [.12, '#b98fb0', .95, '#8b92c8', '#5e6488', '#6f7ba6']], [6.6, [WINTER ? 1.5 : 1.8, '#ffb880', 1.05, '#d4cdea', '#9a9a96', '#d2c8d0']],
  [9, DAYS], [17, DAYS], [19.3, [WINTER ? 1.6 : 2.1, '#ff9f5e', 1.02, '#e2bfd0', '#98868c', '#d8b8ac']], [20.5, [.12, '#c07a80', .98, '#978cc4', '#625e86', '#746e98']], [21.4, NIGHT], [24, NIGHT]]
  .map(([h, [a, b, c, d, e, f]]) => ({ h, si: a, sc: C(b), hi: c, hc: C(d), hg: C(e), fog: C(f) }));
const now = { si: 1, hi: 1, sc: C('#fff'), hc: C('#fff'), hg: C('#fff'), fog: C('#fff') }, GREY = C('#8d98a8'), grey = C('#fff');
export const SUN = new THREE.Vector3(-24, 36, -8); // откуда светит — для тени в main.js
export const W = { rain: 0, snow: 0, fog: 0, cloud: 0, wind: 0, storm: 0, night: 0 }; // сейчас на экране, 0…1
const AIM = { clear: {}, clouds: { cloud: .6 }, fog: { fog: 1, cloud: .45 }, rain: { rain: 1, cloud: .85 }, storm: { rain: 1.6, cloud: 1.1, storm: 1, wind: .6 }, snow: { snow: .65, cloud: .55 }, blizzard: { snow: 1.6, cloud: .9, wind: 1, fog: .45 } };
export const force = { h: null, w: null }; // для проверок в песочнице
let L, mist, drift = 0, rain, splash, flies, pools, lantern, flash = 0, flashT = 6, first = true;
const BOX = 56, TOP = 24;

// ---------- свет на земле под фонарями и окнами ----------
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.5)'); r.addColorStop(.7, 'rgba(255,255,255,.13)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
export const matPool = new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffb660', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const poolGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), MAXP = 420, m4 = new THREE.Matrix4();
export function setPools(list) { // [x, z, размер]
  const n = Math.min(MAXP, list.length); for (let i = 0; i < n; i++) { const [x, z, s] = list[i]; m4.makeScale(s, 1, s).setPosition(x, .13, z); pools.setMatrixAt(i, m4); }
  pools.count = n; pools.instanceMatrix.needsUpdate = true;
}
// свет фар на дороге перед машиной
export function headlight() { const m = new THREE.Mesh(poolGeo, matPool); m.scale.set(5, 1, 2.6); m.position.set(3.6, .14, 0); m.renderOrder = 3; return m; }

export function initSky(light) {
  L = light;
  const G = (n, per, fn) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * per * 3), r = new Float32Array(n * per), e = new Float32Array(n * per); for (let i = 0; i < n; i++) { const a = [Math.random() * BOX, Math.random() * TOP, Math.random() * BOX], q = Math.random(); for (let j = 0; j < per; j++) { p.set(a, (i * per + j) * 3); r[i * per + j] = q; e[i * per + j] = j; } } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('rnd', new THREE.BufferAttribute(r, 1)); g.setAttribute('e', new THREE.BufferAttribute(e, 1)); return g; };
  const U = () => ({ uTime, uC: { value: new THREE.Vector3() }, uA: { value: 0 }, uN: { value: 0 }, uH: { value: 900 }, uW: { value: 0 } });
  const wrap = `p.xz = mod(p.xz - uC.xz, ${BOX}.) - ${BOX / 2}. + uC.xz;`;
  rain = new THREE.LineSegments(G(1700, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U(),
    vertexShader: `uniform float uTime, uN, uW; uniform vec3 uC; attribute float rnd, e; varying float vA;
      void main() { vec3 p = position; float v = 15. + rnd * 5.; p.y = mod(p.y - uTime * v, ${TOP}.); p.x -= (${TOP}. - p.y) * (.06 + uW * .22); ${wrap}
        p.y += e * .85; p.x += e * .85 * (.06 + uW * .22); vA = step(rnd, uN) * (.25 + .75 * e); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: 'uniform float uA; varying float vA; void main() { if (vA < .01) discard; gl_FragColor = vec4(.8, .89, 1., vA * uA); }' }));
  splash = new THREE.Points(G(700, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U(),
    vertexShader: `uniform float uTime, uN, uH; uniform vec3 uC; attribute float rnd; varying float vT;
      void main() { float t = uTime * 1.9 + rnd * 17., c = floor(t); vT = fract(t); vec3 p = position; p.x += c * 7.31; p.z += c * 3.77; ${wrap} p.y = .11;
        vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = step(rnd, uN) * (.1 + vT * .34) * uH * 3.7 / -m.z; }`,
    fragmentShader: 'uniform float uA; varying float vT; void main() { vec2 q = gl_PointCoord - .5; q.y *= 1.35; float d = length(q) * 2.; float a = smoothstep(.28, .0, abs(d - .72)) * (1. - vT); if (a < .02) discard; gl_FragColor = vec4(.9, .96, 1., a * uA); }' }));
  flies = new THREE.Points(G(130, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U(),
    vertexShader: `uniform float uTime, uH; uniform vec3 uC; attribute float rnd; varying float vA;
      void main() { vec3 p = position; p.x += sin(uTime * .35 + rnd * 70.) * 2.2; p.z += cos(uTime * .3 + rnd * 50.) * 2.2; ${wrap} p.y = .5 + rnd * 1.3 + sin(uTime * .9 + rnd * 33.) * .3;
        vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = .3 * uH * 3.7 / -m.z; vA = smoothstep(.1, .9, sin(uTime * (1. + rnd) + rnd * 90.)); }`,
    fragmentShader: 'uniform float uA; varying float vA; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = (smoothstep(.28, 0., d) + smoothstep(1., 0., d) * .35) * vA * uA; if (a < .01) discard; gl_FragColor = vec4(.85, 1., .4, a); }' }));
  for (const o of [rain, splash, flies]) { o.frustumCulled = false; o.renderOrder = 4; o.visible = false; L.scene.add(o); }
  // дымка тумана и метели: плывущие клочья поверх картинки, под значками
  mist = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uD: { value: 0 }, uA: { value: 0 }, uS: { value: 0 }, uCol: { value: C('#fff') } },
    vertexShader: 'varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uD, uA, uS; uniform vec3 uCol; varying vec2 vP;
      float hs(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.), f.x), f.y); }
      void main() { vec2 p = vP * mix(vec2(.085), vec2(.05, .2), uS) - vec2(uD, uD * .2); float n = ns(p) * .55 + ns(p * 2.1 - uD * .5) * .3 + ns(p * 4.3) * .15; gl_FragColor = vec4(uCol, uA * smoothstep(.12, .8, n)); }` }));
  mist.frustumCulled = false; mist.renderOrder = -10; mist.visible = false; L.overlay.add(mist);
  pools = new THREE.InstancedMesh(poolGeo, matPool, MAXP); pools.frustumCulled = false; pools.renderOrder = 3; pools.count = 0; L.scene.add(pools);
  lantern = new THREE.PointLight('#ffc078', 0, 11, 1.5); L.scene.add(lantern); // тёплый свет вокруг героя ночью
}
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// place: 'out' — улица, 'in' — дом, 'pit' — шахта (там свет свой)
export function skyTick(ms, dt, cur, place, P, height) {
  const h = force.h ?? hourAt(ms), k = force.w ?? weatherAt(ms), A = AIM[k], s = first ? 1 : 1 - Math.exp(-dt / 2.5); first = false;
  for (const q of ['rain', 'snow', 'fog', 'cloud', 'wind', 'storm']) W[q] += ((A[q] || 0) - W[q]) * s;
  W.night = h > 12 ? smooth(19.4, 21, h) : 1 - smooth(4.9, 6.6, h);
  const out = place === 'out', { sun, hemi, scene } = L; lantern.intensity = out ? W.night * 7 : 0; lantern.position.set(P.x, 2.6, P.z + .6);
  rain.visible = splash.visible = out && W.rain > .03; flies.visible = out && !WINTER && W.night > .2 && W.rain < .3; pools.visible = out && W.night > .02; matPool.opacity = W.night * .62;
  { const u = mist.material.uniforms, f = Math.max(W.fog * .85, W.snow > .9 ? W.wind * .6 : 0); mist.visible = out && f > .02; mist.position.set(cur.tx, 1.5, cur.tz); drift += dt * (.06 + W.wind * .9); u.uD.value = drift; u.uA.value = f * (1 - W.night * .35); u.uS.value = W.wind; u.uCol.value.setRGB(.91, .94, .97).multiplyScalar(1 - W.night * .5); }
  if (place === 'pit') return;
  if (!out) { // в доме всегда светло
    sun.color.set('#ffe9c6'); sun.intensity = 3; hemi.color.set('#dcefff'); hemi.groundColor.set('#a8b07a'); hemi.intensity = 1.25; scene.fog.color.set('#dde9d6'); scene.fog.near = 70; scene.fog.far = 150; matWin.emissiveIntensity = .7; matLamp.emissiveIntensity = 1.8; SUN.set(-24, 36, -8); return;
  }
  let i = 0; while (K[i + 1].h < h) i++; const a = K[i], b = K[i + 1], t = (h - a.h) / (b.h - a.h);
  now.si = a.si + (b.si - a.si) * t; now.hi = a.hi + (b.hi - a.hi) * t; for (const q of ['sc', 'hc', 'hg', 'fog']) now[q].lerpColors(a[q], b[q], t);
  // тучи прячут солнце и сереют; ночью луна за тучами
  const c = Math.min(1, W.cloud); grey.copy(GREY).multiplyScalar(1 - W.night * .72);
  if ((flashT -= dt) < 0) { flashT = 3 + Math.random() * 8; if (W.storm > .6) flash = 1; } flash = Math.max(0, flash - dt * 3.2); const F = flash * (flash > .62 && flash < .8 ? .2 : 1); // молния — двойная вспышка
  sun.intensity = now.si * (1 - c * .72); sun.color.copy(now.sc);
  hemi.intensity = now.hi * (1 - c * .1) + F * 3.4; hemi.color.copy(now.hc).lerp(grey, c * .4); hemi.groundColor.copy(now.hg).lerp(grey, c * .25);
  scene.fog.color.copy(now.fog).lerp(grey, c * .45); const f = Math.min(1, W.fog), d = cur.dist;
  scene.fog.near = 70 + (d * .62 - 70) * f; scene.fog.far = 150 + (d * 1.75 + 8 - 150) * f;
  const lit = Math.max(W.night, c * .35 + W.fog * .25); matWin.emissiveIntensity = .25 + lit * 1.9; matLamp.emissiveIntensity = .12 + Math.max(W.night, W.fog * .4) * 3.4;
  if (h >= 5.5 && h < 20.5) { const u = (h - 5.5) / 15, x = Math.cos(u * Math.PI); SUN.set(-34 * x, 26 + 14 * Math.sin(u * Math.PI), -12 + 5 * Math.abs(x)); } else SUN.set(-18, 36, -15); // солнце с востока на запад, потом луна
  const night = 1 - W.night * .45;
  for (const o of [rain, splash, flies]) { const u = o.material.uniforms; u.uC.value.set(cur.tx, 0, cur.tz); u.uH.value = height / 2; u.uW.value = W.wind; }
  rain.material.uniforms.uN.value = Math.min(1, W.rain * .62); rain.material.uniforms.uA.value = .72 * night; splash.material.uniforms.uN.value = Math.min(1, W.rain * .6); splash.material.uniforms.uA.value = .75 * night; flies.material.uniforms.uA.value = W.night;
}
