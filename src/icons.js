// Иконки для меню: маленькие снимки настоящих 3D-моделей (как в «Зелёном Городе»), один раз на предмет.
import * as THREE from 'three';
import * as M from './models.js';
import { uSnow } from './kit.js';
import { furnModel } from './interior.js';
import { bikeModel } from './bike3d.js';
import { ITEMS, CROPS, cropBed, START_HOUSE } from './data.js';

const SIZE = 160, cache = new Map();
let R, scene, cam;
function setup() {
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setSize(SIZE, SIZE, false); R.setPixelRatio(1);
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; R.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight('#fff1d6', 2.6); sun.position.set(3, 5, 4);
  scene.add(sun, new THREE.HemisphereLight('#e6f3ff', '#b5a27a', 1.5));
  cam = new THREE.PerspectiveCamera(26, 1, .05, 200);
}
const DIR = new THREE.Vector3(.85, .78, 1.15).normalize(), box = new THREE.Box3(), sph = new THREE.Sphere();
function shoot(obj) {
  if (!R) setup();
  scene.add(obj); obj.updateMatrixWorld(true);
  box.setFromObject(obj); box.getBoundingSphere(sph);
  const dist = sph.radius / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2)) * .92;
  cam.position.copy(sph.center).addScaledVector(DIR, dist); cam.lookAt(sph.center); cam.near = dist / 20; cam.far = dist * 4; cam.updateProjectionMatrix();
  const sn = uSnow.value; uSnow.value = 0; R.render(scene, cam); uSnow.value = sn; // на иконках снега нет
  scene.remove(obj);
  return R.domElement.toDataURL('image/png');
}
// что показать на иконке предмета: грядки — с урожаем, плодовые — с плодами
const SAMPLE = { bed: 'carrot', greenhouse: 'tomato', trellis: 'grape', wetbed: 'lotus' };
export function furnIcon(type) {
  const key = 'f:' + type; if (cache.has(key)) return cache.get(key);
  let url = ''; try { const o = furnModel(type); o.traverse(x => { if (x.isLight) x.visible = false; }); url = shoot(o); } catch { url = ''; }
  cache.set(key, url); return url;
}
export function itemIcon(type) {
  const key = 'i:' + type; if (cache.has(key)) return cache.get(key);
  const d = ITEMS[type]; let url = '';
  try {
    const it = { type, r: 0, crop: SAMPLE[type] ? { k: SAMPLE[type] } : null };
    url = shoot(M.itemModel(it, START_HOUSE, d.bed ? 3 : 1));
  } catch { url = ''; }
  cache.set(key, url); return url;
}
export function cropIcon(k) {
  const key = 'c:' + k; if (cache.has(key)) return cache.get(key);
  let url = '';
  try {
    const c = CROPS[k], bed = cropBed(c);
    url = shoot(bed === 'soil' ? M.cropPlant(k) : bed === 'trellis' ? M.trellis(k, 3) : M.wetbed(k, 3));
  } catch { url = ''; }
  cache.set(key, url); return url;
}
export function bikeIcon(c, t = 0) {
  const key = `b:${c}|${t}`; if (cache.has(key)) return cache.get(key);
  let url = ''; try { url = shoot(bikeModel(c, t)); } catch { url = ''; }
  cache.set(key, url); return url;
}
export function petIcon(k) {
  const key = 'p:' + k; if (cache.has(key)) return cache.get(key);
  let url = ''; try { url = shoot(M.pet(k)); } catch { url = ''; }
  cache.set(key, url); return url;
}
// картинка или запасной значок-эмодзи
export const img = (url, emo, cls) => url ? `<img class="${cls}" src="${url}" alt="" draggable="false">` : `<span class="${cls}">${emo}</span>`;
