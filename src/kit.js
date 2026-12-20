// Конструктор моделей: примитивы с цветом склеиваются в одну геометрию.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const uTime = { value: 0 };
export const matSolid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0 });
// листва и посевы качаются на ветру
export const matWind = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, side: THREE.DoubleSide });
matWind.onBeforeCompile = sh => {
  sh.uniforms.uTime = uTime;
  sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
    vec3 transformed = vec3(position);
    #ifdef USE_INSTANCING
      vec4 wpw = modelMatrix * instanceMatrix * vec4(position,1.);
    #else
      vec4 wpw = modelMatrix * vec4(position,1.);
    #endif
    float sw = max(0., position.y);
    sw = min(sw, 1.2);
    transformed.x += sin(uTime*1.7 + wpw.x*.55 + wpw.z*.35)*.055*sw;
    transformed.z += cos(uTime*1.3 + wpw.x*.4 + wpw.z*.6)*.035*sw;`);
};
// снег: белит то, что смотрит вверх. amt — сколько снега, flat — для земли (снег пятнами)
export const uSnow = { value: 0 };
export function snowy(mat, amt = 1, flat = false, kind = '') {
  const prev = mat.onBeforeCompile, A = { value: amt };
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r); sh.uniforms.uSnow = uSnow; sh.uniforms.uSnowA = A;
    sh.vertexShader = 'varying vec3 vSnP, vSnN;\n' + sh.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>
      { vec4 snp = vec4(transformed, 1.); vec3 snn = objectNormal;
      #ifdef USE_INSTANCING
        snp = instanceMatrix * snp; snn = mat3(instanceMatrix) * snn;
      #endif
      vSnP = (modelMatrix * snp).xyz; vSnN = normalize(mat3(modelMatrix) * snn); }`);
    sh.fragmentShader = `uniform float uSnow, uSnowA; varying vec3 vSnP, vSnN;
      float snH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float snV(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(snH(i), snH(i + vec2(1., 0.)), f.x), mix(snH(i + vec2(0., 1.)), snH(i + vec2(1.)), f.x), f.y); }
      ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (uSnow > 0.) {
        float n = snV(vSnP.xz * 1.1) * .6 + snV(vSnP.xz * 3.7) * .4;
        float f = ${flat ? 'smoothstep(.28, .72, uSnowA + (n - .5) * .7)' : 'smoothstep(.5, .95, vSnN.y + (n - .5) * .55) * uSnowA'};
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.78, .86, .98), vec3(.95, .97, 1.), snV(vSnP.xz * .35) * .6 + n * .4), f * uSnow);
      }`);
  };
  mat.customProgramCacheKey = () => 'snow' + flat + kind;
  return mat;
}
// без снега: люди, звери, посевы, мебель
export const matSolid0 = matSolid.clone(), matWind0 = matWind.clone(); matWind0.onBeforeCompile = matWind.onBeforeCompile; matWind0.customProgramCacheKey = () => 'wind0';
snowy(matSolid); snowy(matWind, .9, false, 'w');
export const matGlow = new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffb545, emissiveIntensity: 1.1, roughness: .5 });
export const matWater = new THREE.MeshStandardMaterial({ color: 0x4fa9b8, roughness: .12, metalness: .05, transparent: true, opacity: .88 });
// живая вода: сетка бликов-каустик (ячеистый шум), рябь, пена у берега, течение.
// o: { scale — частота бликов, flow — скорость течения по x, edge — [z0, z1] берега реки (пена и глубина), deep, shallow — цвета }
export function waterize(mat, o = {}) {
  const U = { uTime, uFlow: { value: o.flow || 0 }, uScale: { value: o.scale || 1.4 }, uEdge: { value: new THREE.Vector2(...(o.edge || [0, 0])) },
    uDeep: { value: new THREE.Color(o.deep || '#2f86a8') }, uShallow: { value: new THREE.Color(o.shallow || '#6cc8d6') } };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      #ifdef USE_INSTANCING
        vWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;
      #else
        vWp = (modelMatrix * vec4(transformed, 1.)).xyz;
      #endif`);
    sh.fragmentShader = `uniform float uTime, uFlow, uScale; uniform vec2 uEdge; uniform vec3 uDeep, uShallow; varying vec3 vWp;
      vec2 wh2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      float wcell(vec2 p, float t) { // расстояние до границы ячеек: 0 на «нитях» бликов
        vec2 g = floor(p), f = fract(p); float d1 = 8., d2 = 8.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
          vec2 o = vec2(float(x), float(y)), r = .5 + .45 * sin(t + 6.2831 * wh2(g + o)); float d = length(o + r - f);
          if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
        return d2 - d1; }
      ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec2 p = vWp.xz * uScale; float t = uTime;
        vec2 fl = vec2(t * uFlow, 0.);
        p += vec2(sin(p.y * .7 + t * .9), cos(p.x * .6 + t * .8)) * .18; // лёгкое колыхание узора
        float a = wcell(p + fl, t * .8), b = wcell(p * 1.7 - fl * 1.3 + 3.7, t * 1.1 + 2.);
        float la = 1. - smoothstep(.0, .15, a), lb = 1. - smoothstep(.0, .12, b);
        float lines = la * la * .5 + lb * lb * .3 + la * lb * .5; // мягкие нити, ярче на пересечениях
        float spot = .5 + .5 * sin(vWp.x * .23 + t * .35) * sin(vWp.z * .31 - t * .27 + vWp.x * .1);
        lines *= .35 + .65 * spot; // блики пятнами, а не сплошной сеткой
        float depth = .55, foam = 0.;
        if (uEdge.y > uEdge.x) { // река: у берега светлее и пена с волнистой кромкой
          float d = min(vWp.z - uEdge.x, uEdge.y - vWp.z);
          float wob = sin(vWp.x * 1.3 + t * 1.6) * .12 + sin(vWp.x * 3.1 - t * 2.3) * .06;
          depth = smoothstep(.2, 3.2, d);
          foam = 1. - smoothstep(.12, .55, d + wob);
          foam += (1. - smoothstep(.0, .06, abs(d - .85 - wob * 1.5))) * .5 * (.6 + .4 * sin(vWp.x * .8 - t * 1.2));
        }
        vec3 base = mix(uShallow, uDeep, depth);
        base = mix(base, vec3(.82, .96, 1.), clamp(lines, 0., 1.) * mix(.5, .32, depth));
        vec2 sc = vWp.xz * 5.; float ph = wh2(floor(sc)).x * 6.2831;
        float sp = step(.93, wh2(floor(sc) + 17.).y) * pow(max(0., sin(t * 2.2 + ph)), 24.) * (1. - smoothstep(.05, .25, length(fract(sc) - .5))); // редкие мерцающие искорки
        base += sp * .5;
        diffuseColor.rgb = mix(base, vec3(.97, 1., 1.), clamp(foam, 0., 1.) * .9);
        diffuseColor.a = mix(diffuseColor.a, 1., clamp(foam + lines * .3, 0., 1.));
      }`);
  };
  mat.customProgramCacheKey = () => 'water' + (o.edge ? 'r' : '');
  return mat;
}

let seed = 7;
export const srand = s => { seed = s; };
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed & 0xfffff) / 0x100000; };
const col = new THREE.Color(), m4 = new THREE.Matrix4(), eu = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();

export class Kit {
  constructor(jitter = .06) { this.parts = []; this.j = jitter; this.off = [0, 0, 0]; }
  put(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    m4.compose(v.set(x + this.off[0], y + this.off[1], z + this.off[2]), q.setFromEuler(eu.set(rx, ry, rz)), sc.set(sx, sy, sz));
    g.applyMatrix4(m4);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox, h = Math.max(.001, max.y - min.y), P = g.attributes.position, c = new Float32Array(P.count * 3);
    col.set(color); const k = 1 + (rnd() - .5) * 2 * this.j;
    for (let i = 0; i < P.count; i++) {
      const s = k * (h > .12 ? .84 + .2 * (P.getY(i) - min.y) / h : 1); // лёгкая тень к низу детали
      c[i * 3] = col.r * s; c[i * 3 + 1] = col.g * s; c[i * 3 + 2] = col.b * s;
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    this.parts.push(g); return this;
  }
  box(w, h, d, color, x, y, z, rx, ry, rz, r = .03) {
    const rr = Math.min(r, Math.min(w, h, d) * .45);
    return this.put(rr > .012 ? new RoundedBoxGeometry(w, h, d, 1, rr) : new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz);
  }
  cyl(rt, rb, h, color, x, y, z, rx, ry, rz, n = 10) { return this.put(new THREE.CylinderGeometry(rt, rb, h, n), color, x, y, z, rx, ry, rz); }
  cone(r, h, color, x, y, z, rx, ry, rz, n = 10) { return this.put(new THREE.ConeGeometry(r, h, n), color, x, y, z, rx, ry, rz); }
  ball(r, color, x, y, z, sx, sy, sz, n = 10) { return this.put(new THREE.SphereGeometry(r, n, Math.max(5, n - 3)), color, x, y, z, 0, 0, 0, sx, sy, sz); }
  // мягкий комок листвы
  blob(r, color, x, y, z, sx = 1, sy = 1, sz = 1) {
    const g = new THREE.IcosahedronGeometry(r, this.lo ? 1 : 2), P = g.attributes.position, a = rnd() * 9;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i);
      const k = 1 + .09 * Math.sin(v.x / r * 5 + a) * Math.sin(v.y / r * 5 + a * 2) + .07 * Math.sin(v.z / r * 7 + a);
      P.setXYZ(i, v.x * k, v.y * k, v.z * k);
    }
    g.computeVertexNormals();
    return this.put(g, color, x, y, z, 0, 0, 0, sx, sy, sz);
  }
  torus(r, t, color, x, y, z, rx, ry, rz, arc = Math.PI * 2) { return this.put(new THREE.TorusGeometry(r, t, 6, 16, arc), color, x, y, z, rx, ry, rz); }
  // lo — упрощённая листва для дальнего леса
  // треугольный фронтон толщиной d вдоль z
  gable(w, h, d, color, x, y, z, ry = 0) {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
    return this.put(g, color, x, y, z, 0, ry, 0);
  }
  // лепесток/лист — вытянутый ромб
  leaf(l, w, color, x, y, z, rx, ry, rz) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, w / 2, l * .5, .03, 0, l, 0, 0, 0, 0, 0, l, 0, -w / 2, l * .5, .03], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, .9, .4, 0, .9, .4, 0, .9, .4, 0, .9, .4, 0, .9, .4, 0, .9, .4], 3)); return this.put(g, color, x, y, z, rx, ry, rz);
  }
  // вставить готовую разноцветную сборку другого Kit со сдвигом и поворотом
  addKit(other, x = 0, y = 0, z = 0, ry = 0, rx = 0) {
    if (!other.parts.length) return this;
    const g = other.geo(); g.applyMatrix4(m4.compose(v.set(x + this.off[0], y + this.off[1], z + this.off[2]), q.setFromEuler(eu.set(rx, ry, 0)), sc.set(1, 1, 1)));
    this.parts.push(g); return this;
  }
  // брус между двумя точками
  beam(a, b, t, color) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length();
    const g = new THREE.BoxGeometry(t, t, len).toNonIndexed();
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()));
    g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    return this.put(g, color);
  }
  geo() { return mergeGeometries(this.parts); }
  mesh(mat = matSolid) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = m.receiveShadow = true; return m; }

  // ---------- крупные узлы ----------
  // сруб из брёвен: w по x, d по z
  logs(w, d, h, color, x = 0, y0 = 0, z = 0, r = .115) {
    const rows = Math.round(h / (r * 1.8)), st = h / rows;
    for (let i = 0; i < rows; i++) {
      const y = y0 + st * (i + .5);
      for (const s of [-1, 1]) {
        this.cyl(r, r, w + .3, color, x, y, z + s * d / 2, 0, 0, Math.PI / 2, 7);
        this.cyl(r, r, d + .3, color, x + s * w / 2, y + (i < rows - 1 ? st * .25 : -.02), z, Math.PI / 2, 0, 0, 7);
        for (const e of [-1, 1]) { // светлые торцы
          this.cyl(r * .86, r * .86, .02, '#e8c792', x + e * (w / 2 + .155), y, z + s * d / 2, 0, 0, Math.PI / 2, 7);
          this.cyl(r * .86, r * .86, .02, '#e8c792', x + s * w / 2, y + (i < rows - 1 ? st * .25 : -.02), z + e * (d / 2 + .155), Math.PI / 2, 0, 0, 7);
        }
      }
    }
    return this.box(w, h, d, color, x, y0 + h / 2, z);
  }
  // двускатная крыша, конёк вдоль z; y0 — низ ската
  roof(w, d, h, color, x, y0, z, { over = .28, rows = 5, trim = '#f4ead6', gable = '#c98f55', scallop = true } = {}) {
    const a = Math.atan2(h, w / 2), L = Math.hypot(h, w / 2) + over, D = d + over * 1.7;
    this.gable(w, h, d, gable, x, y0, z);
    for (const s of [-1, 1]) for (let i = 0; i < rows; i++) {
      const t = (i + .5) / rows * L, px = s * (w / 2 * 0 + (L - t) * Math.cos(a) - 0), py = y0 + h - (L - t) * Math.sin(a) + .05;
      this.box(L / rows * 1.16, .085, D, color, x + px, py, z, 0, 0, -s * (a - .09), .02);
    }
    this.cyl(.075, .075, D + .1, trim, x, y0 + h + .1, z, Math.PI / 2, 0, 0, 8);
    // причелины — резные доски по краю
    for (const e of [-1, 1]) for (const s of [-1, 1]) {
      const px = s * L / 2 * Math.cos(a), py = y0 + h - L / 2 * Math.sin(a) + .02;
      this.box(L, .15, .05, trim, x + px, py, z + e * (D / 2 + .01), 0, 0, -s * a, .015);
      if (scallop) for (let i = 1; i < 6; i++) {
        const t = i / 6 * L;
        this.ball(.055, trim, x + s * t * Math.cos(a), y0 + h - t * Math.sin(a) - .07, z + e * (D / 2 + .01), 1, 1, .5, 6);
      }
    }
    return this;
  }
  // окно с наличником; ry=0 смотрит в +z
  window(x, y, z, ry, frame = '#f6efdf', shut = '#2f7f86', s = 1) {
    const c = Math.cos(ry), n = Math.sin(ry), P = (lx, ly, lz) => [x + (lx * c + lz * n) * s, y + ly * s, z + (-lx * n + lz * c) * s];
    const b = (w, h, d, cl, lx, ly, lz) => this.box(w * s, h * s, d * s, cl, ...P(lx, ly, lz), 0, ry, 0, .015);
    b(.4, .46, .06, frame, 0, 0, 0); b(.3, .36, .04, '#7fb6c4', 0, 0, .025); b(.03, .36, .05, frame, 0, 0, .03); b(.3, .03, .05, frame, 0, .06, .03);
    b(.5, .06, .12, frame, 0, -.25, .03);
    this.put(gableGeo(.54 * s, .2 * s, .07 * s), frame, ...P(0, .23, 0), 0, ry, 0);
    this.ball(.04 * s, shut, ...P(0, .29, .04), 1, 1, 1, 6);
    if (shut) for (const e of [-1, 1]) b(.15, .44, .04, shut, e * .29, 0, .01);
    return this;
  }
  door(x, y, z, ry, color = '#8a4b2c', frame = '#f6efdf', w = .46, h = .82) {
    const c = Math.cos(ry), n = Math.sin(ry), P = (lx, ly, lz) => [x + lx * c + lz * n, y + ly, z - lx * n + lz * c];
    this.box(w + .14, h + .08, .05, frame, ...P(0, h / 2 + .02, 0), 0, ry, 0, .015);
    this.box(w, h, .05, color, ...P(0, h / 2, .03), 0, ry, 0, .015);
    for (const e of [-.3, 0, .3]) this.box(.025, h * .9, .02, '#6d381f', ...P(e * w, h / 2, .06), 0, ry, 0, 0);
    return this.ball(.03, '#e0a52c', ...P(w * .35, h * .48, .08), 1, 1, 1, 6);
  }
  // плетень
  wattle(len, x, z, ry, h = .42) {
    const c = Math.cos(ry), n = Math.sin(ry), k = Math.max(2, Math.round(len / .5));
    for (let i = 0; i <= k; i++) { const t = -len / 2 + len * i / k; this.cyl(.032, .04, h + .12, '#8a623c', x + t * c, (h + .12) / 2, z - t * n, 0, 0, (rnd() - .5) * .1, 6); }
    for (let j = 0; j < 3; j++) this.cyl(.028, .028, len, j % 2 ? '#b08553' : '#9c7345', x, .12 + j * h / 3.2, z, 0, ry, Math.PI / 2, 5);
    return this;
  }
}
function gableGeo(w, h, d) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
