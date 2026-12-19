import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Земля (верх, срез, пол) и залежи руд для шахты — взято из «Хранителя Подземелья» (dungeon/src/EarthArt.js).

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvasTexture(anisotropy, draw) {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  draw(canvas.getContext('2d'), S);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

function blotches(ctx, rand, S, count, colors, rMin, rMax, alpha = 1) {
  for (let i = 0; i < count; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const r = rMin + rand() * (rMax - rMin);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const c = colors[Math.floor(rand() * colors.length)];
    g.addColorStop(0, `rgba(${c}, ${(0.22 + rand() * 0.3) * alpha})`);
    g.addColorStop(1, `rgba(${c}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function grain(ctx, rand, S, count) {
  for (let i = 0; i < count; i++) {
    const t = rand();
    ctx.fillStyle = t > 0.66 ? 'rgba(214, 170, 122, 0.30)' : t > 0.33 ? 'rgba(30, 17, 8, 0.42)' : 'rgba(140, 100, 66, 0.35)';
    const s = 1 + rand() * 3;
    ctx.fillRect(rand() * S, rand() * S, s, s);
  }
}

// Неровный камень с тенью и бликом
function pebble(ctx, rand, x, y, rx, ry, base) {
  const pts = [];
  const n = 8;
  const rot = rand() * Math.PI;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 0.75 + rand() * 0.4;
    const px = Math.cos(a) * rx * k;
    const py = Math.sin(a) * ry * k;
    pts.push([x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]);
  }
  const path = (dx, dy) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px + dx, py + dy) : ctx.moveTo(px + dx, py + dy)));
    ctx.closePath();
  };
  path(3, 4);
  ctx.fillStyle = 'rgba(12, 6, 2, 0.5)';
  ctx.fill();
  path(0, 0);
  const g = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  g.addColorStop(0, `rgb(${base[0] + 38}, ${base[1] + 34}, ${base[2] + 28})`);
  g.addColorStop(0.55, `rgb(${base[0]}, ${base[1]}, ${base[2]})`);
  g.addColorStop(1, `rgb(${base[0] - 34}, ${base[1] - 30}, ${base[2] - 24})`);
  ctx.fillStyle = g;
  ctx.fill();
}

function crack(ctx, rand, x, y, len, width) {
  let a = rand() * Math.PI * 2;
  const pts = [[x, y]];
  for (let i = 0; i < len; i++) {
    a += (rand() - 0.5) * 1.1;
    x += Math.cos(a) * 11;
    y += Math.sin(a) * 11;
    pts.push([x, y]);
  }
  for (const [color, off, w] of [['rgba(196, 150, 105, 0.22)', 2, width], ['rgba(20, 10, 4, 0.6)', 0, width]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py + off) : ctx.moveTo(px, py + off)));
    ctx.stroke();
  }
}

function root(ctx, rand, x, y, angle, len, width) {
  ctx.lineCap = 'round';
  for (let i = 0; i < len && width > 0.6; i++) {
    const nx = x + Math.cos(angle) * 14;
    const ny = y + Math.sin(angle) * 14;
    ctx.strokeStyle = 'rgba(30, 16, 6, 0.55)';
    ctx.lineWidth = width + 2;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 3);
    ctx.lineTo(nx + 2, ny + 3);
    ctx.stroke();
    ctx.strokeStyle = '#a57a4c';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(nx, ny);
    ctx.stroke();
    if (rand() < 0.22) root(ctx, rand, nx, ny, angle + (rand() - 0.5) * 2, Math.floor(len / 2), width * 0.55);
    x = nx;
    y = ny;
    angle += (rand() - 0.5) * 0.6;
    width *= 0.88;
  }
}

export function createEarthTopTexture(anisotropy) {
  return canvasTexture(anisotropy, (ctx, S) => {
    const rand = rng(4201);
    ctx.fillStyle = '#6d4829';
    ctx.fillRect(0, 0, S, S);
    blotches(ctx, rand, S, 190, ['160, 112, 70', '50, 30, 14', '122, 80, 44', '92, 66, 40'], 14, 70);
    // комья земли
    for (let i = 0; i < 90; i++) pebble(ctx, rand, rand() * S, rand() * S, 8 + rand() * 18, 7 + rand() * 13, [104, 70, 42]);
    grain(ctx, rand, S, 3200);
    for (let i = 0; i < 9; i++) crack(ctx, rand, rand() * S, rand() * S, 4 + Math.floor(rand() * 8), 1.5 + rand() * 2);
    for (let i = 0; i < 34; i++) pebble(ctx, rand, 20 + rand() * (S - 40), 20 + rand() * (S - 40), 5 + rand() * 11, 4 + rand() * 8, [128, 112, 98]);
    for (let i = 0; i < 2; i++) root(ctx, rand, rand() * S, rand() * S, rand() * 6.3, 6, 4);
    // мягкая кромка, чтобы клетки читались
    ctx.strokeStyle = 'rgba(28, 15, 6, 0.5)';
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, S - 12, S - 12);
    ctx.strokeStyle = 'rgba(190, 142, 94, 0.22)';
    ctx.lineWidth = 5;
    ctx.strokeRect(16, 16, S - 32, S - 32);
  });
}

export function createEarthSideTexture(anisotropy) {
  return canvasTexture(anisotropy, (ctx, S) => {
    const rand = rng(8803);
    // пласты разных пород
    const layers = [
      [0, '#6b4426'],
      [92, '#8a5a30'],
      [186, '#5d3b24'],
      [272, '#74462a'],
      [360, '#503322'],
      [434, '#35231a'],
    ];
    const wave = (y, x) => y + Math.sin((x / S) * Math.PI * 4 + y) * 7 + Math.sin((x / S) * Math.PI * 10 + y * 3) * 3;
    for (let i = 0; i < layers.length; i++) {
      const [y, color] = layers[i];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, i ? wave(y, 0) : 0);
      for (let x = 0; x <= S; x += 16) ctx.lineTo(x, i ? wave(y, x) : 0);
      ctx.lineTo(S, S);
      ctx.lineTo(0, S);
      ctx.closePath();
      ctx.fill();
      if (i) {
        ctx.strokeStyle = 'rgba(22, 10, 3, 0.55)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let x = 0; x <= S; x += 16) (x ? ctx.lineTo(x, wave(y, x)) : ctx.moveTo(x, wave(y, x)));
        ctx.stroke();
      }
    }
    blotches(ctx, rand, S, 130, ['170, 120, 76', '34, 19, 9'], 12, 46);
    grain(ctx, rand, S, 2600);
    for (let i = 0; i < 34; i++) {
      const dark = rand() > 0.5;
      pebble(ctx, rand, rand() * S, 40 + rand() * (S - 90), 7 + rand() * 20, 5 + rand() * 12, dark ? [92, 78, 68] : [140, 118, 96]);
    }
    for (let i = 0; i < 8; i++) crack(ctx, rand, rand() * S, rand() * S, 3 + Math.floor(rand() * 5), 2);
    // корни свисают сверху
    for (let i = 0; i < 6; i++) root(ctx, rand, 30 + rand() * (S - 60), 4, Math.PI / 2 + (rand() - 0.5) * 0.9, 6 + Math.floor(rand() * 7), 4 + rand() * 4);
    // верхний дёрн и тень у пола
    const topG = ctx.createLinearGradient(0, 0, 0, 40);
    topG.addColorStop(0, 'rgba(206, 160, 106, 0.55)');
    topG.addColorStop(1, 'rgba(206, 160, 106, 0)');
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, S, 40);
    const botG = ctx.createLinearGradient(0, S - 90, 0, S);
    botG.addColorStop(0, 'rgba(10, 5, 2, 0)');
    botG.addColorStop(1, 'rgba(10, 5, 2, 0.65)');
    ctx.fillStyle = botG;
    ctx.fillRect(0, S - 90, S, 90);
    for (let i = 0; i < 22; i++) pebble(ctx, rand, rand() * S, S - 14 - rand() * 22, 9 + rand() * 15, 7 + rand() * 9, [88, 72, 58]);
  });
}

export function createDirtFloorTexture(anisotropy) {
  return canvasTexture(anisotropy, (ctx, S) => {
    const rand = rng(7311);
    ctx.fillStyle = '#5c3d25';
    ctx.fillRect(0, 0, S, S);
    blotches(ctx, rand, S, 150, ['132, 92, 58', '40, 24, 12', '104, 74, 46'], 16, 52, 0.45);
    grain(ctx, rand, S, 4200);
    for (let i = 0; i < 46; i++) pebble(ctx, rand, rand() * S, rand() * S, 3 + rand() * 9, 3 + rand() * 6, [118, 100, 84]);
    for (let i = 0; i < 7; i++) crack(ctx, rand, rand() * S, rand() * S, 3 + Math.floor(rand() * 6), 1.5);
    // следы маленьких ног
    ctx.fillStyle = 'rgba(30, 16, 7, 0.22)';
    for (let i = 0; i < 5; i++) {
      const x = 40 + rand() * (S - 80);
      const y = 40 + rand() * (S - 80);
      ctx.beginPath();
      ctx.ellipse(x, y, 10, 15, rand() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

// ---------------- Залежи ----------------

function paint(geo, hex) {
  const color = new THREE.Color(hex);
  const n = geo.attributes.position.count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) color.toArray(colors, i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function lumpy(rand, base) {
  const geo = base;
  const pos = geo.attributes.position;
  const jitter = new Map();
  for (let i = 0; i < pos.count; i++) {
    const key = pos.getX(i).toFixed(2) + pos.getY(i).toFixed(2) + pos.getZ(i).toFixed(2);
    if (!jitter.has(key)) jitter.set(key, 0.68 + rand() * 0.64);
    const k = jitter.get(key);
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  return geo;
}

const ORE_LOOK = {
  gold: { metal: [0xffd23f, 0xf4b41a, 0xffe681, 0xe09a10], rock: [0x6a4a22, 0x80602c], emissive: 0x6a4400, glow: 0.6, metalness: 0.75, roughness: 0.28 },
  copper: { metal: [0xe8763a, 0xc95a24, 0xf59a5c, 0xb4491c], rock: [0x4f3426, 0x6a4a38], extra: [0x2fae8f, 0x4cc9a4], emissive: 0x4a1500, glow: 0.5, metalness: 0.7, roughness: 0.34 },
  ore: { metal: [0x9fb4cc, 0x7f93ad, 0xc4d4e6, 0x66788f], rock: [0x3a3d46, 0x4c505b], extra: [0xa5532c, 0x8a4322], emissive: 0x16202c, glow: 0.5, metalness: 0.7, roughness: 0.4 },
  emerald: { metal: [0x1fe07a, 0x12b862, 0x6cf5ac, 0x0e9a58], rock: [0x24382c, 0x31493a], emissive: 0x0a5c30, glow: 0.9, metalness: 0.2, roughness: 0.12 },
};

// Кластер на плоскости (ось Y — наружу): порода, прожилки и самородки/кристаллы
function buildCluster(type, variant) {
  const look = ORE_LOOK[type];
  const rand = rng(77 + variant * 1009 + type.length * 131 + type.charCodeAt(0) * 7);
  const parts = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const put = (geo, color, x, y, z, sx, sy, sz, rx, ry, rz) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    q.setFromEuler(e.set(rx, ry, rz));
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
    g.applyMatrix4(m);
    parts.push(paint(g, color));
  };
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const rock = () => lumpy(rand, new THREE.IcosahedronGeometry(1, 0));

  // выходы породы
  for (let i = 0; i < 7; i++) {
    const a = rand() * Math.PI * 2;
    const d = 0.12 + rand() * 0.55;
    const s = 0.1 + rand() * 0.12;
    put(rock(), pick(look.rock), Math.cos(a) * d, 0.0, Math.sin(a) * d, s, s * 0.45, s, rand(), rand() * 3, rand());
  }

  // извилистые прожилки от центра
  const veins = type === 'emerald' ? 2 : 3;
  for (let v = 0; v < veins; v++) {
    let a = (v / veins) * Math.PI * 2 + rand();
    let x = 0;
    let z = 0;
    for (let s = 0; s < 6; s++) {
      a += (rand() - 0.5) * 1.3;
      const len = 0.16;
      const nx = x + Math.cos(a) * len;
      const nz = z + Math.sin(a) * len;
      if (Math.abs(nx) > 0.8 || Math.abs(nz) > 0.8) break;
      const w = 0.075 * (1 - s / 8);
      put(new THREE.BoxGeometry(len * 1.25, 0.03, w), pick(look.metal), (x + nx) / 2, 0.018, (z + nz) / 2, 1, 1, 1, 0, -a, 0);
      if (rand() < 0.6) {
        const r = 0.035 + rand() * 0.045;
        put(rock(), pick(look.metal), nx, 0.04, nz, r, r * 0.75, r, rand() * 3, rand() * 3, rand() * 3);
      }
      x = nx;
      z = nz;
    }
  }

  if (type === 'emerald') {
    // друза шестигранных кристаллов
    for (let i = 0; i < 8; i++) {
      const a = rand() * Math.PI * 2;
      const d = i === 0 ? 0 : 0.1 + rand() * 0.45;
      const h = (i === 0 ? 0.38 : 0.14 + rand() * 0.2);
      const r = h * 0.24;
      const tiltX = Math.sin(a) * d * 1.1;
      const tiltZ = -Math.cos(a) * d * 1.1;
      const color = pick(look.metal);
      const body = new THREE.CylinderGeometry(r, r * 1.1, h, 6);
      const tip = new THREE.ConeGeometry(r, h * 0.38, 6);
      tip.translate(0, h * 0.69, 0);
      const crystal = mergeGeometries([body.toNonIndexed(), tip.toNonIndexed()]);
      crystal.translate(0, h * 0.45, 0);
      put(crystal, color, Math.cos(a) * d, 0, Math.sin(a) * d, 1, 1, 1, tiltX, rand(), tiltZ);
    }
  } else {
    // крупные самородки
    const big = type === 'ore' ? 8 : type === 'gold' ? 17 : 11;
    for (let i = 0; i < big; i++) {
      const a = i * 2.399 + variant;
      const d = i === 0 ? 0 : 0.12 + Math.sqrt(i / big) * 0.45;
      const s = (i === 0 ? 0.2 : 0.065 + rand() * 0.08) * (type === 'ore' ? 1.1 : 1);
      const base = type === 'ore' ? new THREE.OctahedronGeometry(1, 0) : new THREE.IcosahedronGeometry(1, 0);
      put(lumpy(rand, base), pick(look.metal), Math.cos(a) * d, s * 0.45, Math.sin(a) * d, s, s * 0.7, s, rand() * 3, rand() * 3, rand() * 3);
    }
    // патина меди / ржавчина железа
    if (look.extra) {
      for (let i = 0; i < 11; i++) {
        const a = rand() * Math.PI * 2;
        const d = 0.1 + rand() * 0.6;
        const s = 0.035 + rand() * 0.06;
        put(rock(), pick(look.extra), Math.cos(a) * d, 0.025, Math.sin(a) * d, s, s * 0.4, s, 0, rand() * 3, 0);
      }
    }
  }

  const merged = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return merged;
}

export function createOreAssets(type, variant) {
  const look = ORE_LOOK[type];
  return {
    geometry: buildCluster(type, variant),
    material: new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: look.metalness,
      roughness: look.roughness,
      emissive: look.emissive,
      emissiveIntensity: look.glow,
      flatShading: true,
    }),
  };
}

export const ORE_VARIANTS = 2;
