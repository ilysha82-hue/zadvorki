import '@fontsource-variable/nunito';
import './style.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { fenceLights } from './newyear.js';
import { WINTER, XT, townTree, initWinter, winterTick, pop } from './winter.js';
import { uTime, snowy, matSolid0, matWind0, matSolid, matWind, Kit } from './kit.js';
import * as M from './models.js';
import { buildWorld, lawnTex } from './world.js';
import { ITEMS, CROPS, cropBed, NEIGHBORS, MY_PLOT, START_HOUSE, wearLook, PUBLIC, FURN, WEAR, PETS, TOOLS, TOOL_TIER, toolIcon } from './data.js';
import { animals, cropKey, petReady, xReady, toolLv, toolSpeed, fed, forgeCheck, homeSize, homeFits, homeFloors, ffp, burning, craftProgress, wineInfo } from './state.js';
import { GUESTS, BUFFS, CONSTS, SPY, CRAFT, RES } from './data.js';
import { PLOTS, PW, PD, COLS, ROWS, GATE, ROADS, fp, canPlace, cellPos, itemPos, localCell, cellAt, toWorld, plotAt, gateIn, gateOut, netPath, onStreet, groundY, plotChunk, chunkOf, chunksNear, plotSpot, plotFree, streetFree, MAP_X, MAP_Z0, MAP_Z1, PITDOOR, PITFRONT, MARKETS, SITES, waterAt, RIVER, BRIDGES, SIDE } from './layout.js';
import { wonLeft, visitors, S, bus, act, def, item, isMine, isTown, editable, neighbor, progress, ready, helpsLeft, myPlots, npcTick, level, checkGoals, nextPlotPrice, gateClosedFor, regrow, net, goodsInfo, fishFor, bagFull } from './state.js';
import * as NET from './net.js';
import * as NAV from './nav.js';
import * as ROOM from './interior.js';
import { siteModel } from './sites.js';
import { PROJECTS } from './data.js';
import { siteFrac, isPlayer, waterable, watersLeft } from './state.js';
import { EMOTES } from './data.js';
import { WILD, wildKinds, wildNow } from './wild.js';
import { isNight } from './weather.js';
import { LIFE, planAt, darkAt } from './village.js';
import { CAST as DACHA } from './dacha.js';
import { daHas, daNow, daEnd } from './state.js';
import * as SF from './snowfun.js';
import { PALS, heartsOf } from './friends.js';
import { SPOTS as TRS, PARTS } from './treasure.js';
import * as TR from './treasure3d.js';
import { pal, friendDay } from './state.js';
import { FLAKES, RIDES, BALLS, flakeSpots } from './snow.js';
import { winterNow, winterDate } from './state.js';
import { RINK, HILL } from './layout.js';
import * as CHAT from './chat.js';
import { cow } from './models-high.js';
import * as AL from './alive.js';
import * as NG from './night.js';
import { THEMES } from './cups.js';
import { fairOn, fairNext, SHOTS } from './fair.js';
import { fairField, sitOn, SPOTS, BLOCKS } from './fair-art.js';
import { openTir } from './tir.js';
import { FAIR, MUSEUM } from './layout.js';
import { fireNow } from './state.js';
import { FIRE_NEED } from './rescue.js';
import { fireModel, truckModel, jet, jetTick, nozzle } from './rescue3d.js';
import { CAFE } from './layout.js';
import { cafeModel, CHAIRS, TABLES, CAFE_BLOCKS } from './cafe3d.js';
import { PIER } from './layout.js';
import { shipAt, docked, voyage } from './ship.js';
import { shipModel, shipPose, pierModel } from './ship3d.js';
import { FESTS, FUNS, festAt, festSpots, effigyOn } from './fest.js';
import * as FS from './fest3d.js';
import { isWork } from './doing.js';
import { gear } from './fishing.js';
import { trainAt, atStation, backAt, runOf, nextRun, SHOPS } from './rail.js';
import * as RL from './rail3d.js';
import { RAIL } from './layout.js';
import { parseMy } from './atelier.js';
import { BIKE } from './bike.js';
import * as BK from './bike3d.js';
import { hourAt } from './weather.js';
import { festNow, bagCount, bagCap } from './state.js';
import * as MZ from './museum-art.js';
import { FISH } from './data.js';
import { SET_COINS } from './flowers.js';
import { HALLS, hasEx, hallFull, hintOf } from './museum.js';
import { haveGoods } from './state.js';
import { openStars, starsOpen, closeStars } from './stars.js';
import { root as wildRoot, live as wildLive, placeOf, forageSync } from './forage.js';
import { initSky, skyTick, setPools, headlight, SUN, W as SKY, force as skyForce } from './sky.js';
import { now as nowMs } from './state.js';
import { nbStep, nbOpen, choppable } from './state.js';
import * as UI from './ui.js';
import { buildMine } from './mine.js';
import { clickMark, ripple, tickRings, rod, ROD, bobber, line, setLine, fishes } from './fishing.js';
import { PITW, PITH, PCELL, PX, PZ, LADDER, pitPos, pxz, pidx, isOpen, exposed, diggable, digTime } from './pit.js';
import { t as tr, money, moneyTxt } from './i18n.js'; // tr: в main.js t часто — время или текстура

// ---------- сцена ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.localClippingEnabled = true; // недостроенные здания срезаны по высоте
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
document.getElementById('app').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#dde9d6', 70, 150);
{
  const sky = new THREE.Mesh(new THREE.SphereGeometry(240, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); gl_FragColor = vec4(mix(vec3(1.,.95,.84), vec3(.56,.77,.94), pow(h, .5)), 1.); }' }));
  scene.add(sky); scene.background = new THREE.Color('#eef0dc');
}
const overlay = new THREE.Scene(); // значки и таблички рисуются поверх, мимо затенения
const sun = new THREE.DirectionalLight('#ffe9c6', 3.0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .035;
const hemi = new THREE.HemisphereLight('#dcefff', '#a8b07a', 1.25); scene.add(sun, sun.target, hemi);
const cam = new THREE.PerspectiveCamera(30, 1, 1, 400);
const HOME = myPlots()[0] ?? MY_PLOT, home = PLOTS[HOME]; // свой участок: в сетевой игре его выдаёт сервер
// камера как в «Зелёном Городе»: наклон постоянный, можно приближать и вращать, далеко не отъехать
const PITCH = .92, ZMIN = 12, ZMAX = 52;
const view = { tx: home.x, tz: home.z + 1.5, dist: 38, yaw: 0, pitch: PITCH }, cur = { ...view };
function placeCam(dt) {
  const k = 1 - Math.exp(-dt * 9); for (const key in view) cur[key] += (view[key] - cur[key]) * k;
  const { tx, tz, dist, yaw, pitch } = cur;
  cam.position.set(tx + Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, tz + Math.cos(yaw) * Math.cos(pitch) * dist);
  cam.lookAt(tx, 0, tz);
  // тень следует за взглядом
  const ext = Math.min(50, Math.max(18, dist * .8)), sx = Math.round(tx / 2) * 2, sz = Math.round(tz / 2) * 2;
  sun.position.set(sx + SUN.x, SUN.y, sz + SUN.z); sun.target.position.set(sx, 0, sz);
  const c = sun.shadow.camera;
  if (c.right !== ext) { Object.assign(c, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 120 }); c.updateProjectionMatrix(); }
}
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType }));
composer.addPass(new RenderPass(scene, cam));
const gtao = new GTAOPass(scene, cam, 1, 1); gtao.updateGtaoMaterial({ radius: .6, distanceExponent: 1.6, thickness: 1.2, scale: 1.1, samples: 12 }); gtao.blendIntensity = .85; composer.addPass(gtao);
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .3, .5, .92); composer.addPass(bloom);
composer.addPass(new OutputPass());
const QN = { auto: 'Авто', high: 'Высокая', mid: 'Средняя', low: 'Низкая' }, QL = Object.keys(QN);
let qPick = localStorage.getItem('zadvorki-gfx') || 'auto', qNow = '', usePost = false;
function applyQuality(q) {
  if (q === qNow) return; qNow = q;
  renderer.setPixelRatio(q === 'high' ? Math.min(devicePixelRatio, 2) : q === 'mid' ? Math.min(devicePixelRatio, 1.25) : 1);
  usePost = q === 'high';
  const ms = q === 'low' ? 1024 : 2048; if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  resize();
}
let fpsAcc = 0, fpsN = 0, fpsWait = 3;
function watchFps(dt) {
  if (qPick !== 'auto' || document.hidden || (fpsWait -= dt) > 0) return;
  fpsAcc += dt; fpsN++;
  if (fpsAcc > 2.5) { const avg = fpsAcc / fpsN; fpsAcc = fpsN = 0; if (avg > 1 / 42 && avg < .2 && qNow !== 'low') { applyQuality(qNow === 'high' ? 'mid' : 'low'); fpsWait = 2; } }
}
function setQuality(q) { qPick = q; localStorage.setItem('zadvorki-gfx', q); fpsAcc = fpsN = 0; fpsWait = 2; applyQuality(q === 'auto' ? 'high' : q); return QN[q]; }
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  if (usePost) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight); }
  cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
}
addEventListener('resize', resize);
setQuality(qPick);
initWinter({ scene, sun, hemi }); initSky({ scene, overlay, sun, hemi });
// где ночью светло: уличные фонари, окна домов, садовые фонарики, огонь под купелью, готовые стройки
function poolsSync() {
  if (IN || MN || SKY.night < .01) return;
  const L = [...world.lamps];
  views.forEach((v, i) => { for (const it of S.plots[i].items) { const s = it.type === 'lantern' ? 5 : it.type === 'kupel' ? 4.5 : it.type === 'house' && !v.dark || it.type === 'store' ? 8 : ['bathhouse', 'treehouse', 'observatory', 'cheesery', 'guesthouse'].includes(it.type) ? 6 : it.type === 'japan' || it.type === 'barbecue' ? 3.5 : 0; if (!s) continue; const c = itemPos(it), w = toWorld(i, c.x, c.z), f = PLOTS[i].f; L.push([w.x, w.z + (s === 8 ? f * 2.6 : 0), s]); } });
  for (const d of Object.values(S.decor || {})) if (d.type === 'lantern') L.push([d.x, d.z, 5]);
  for (const s of SITES) if (siteFrac(s.k) >= 1) L.push([s.x - 3.2, s.z + 4, 5], [s.x + 3.2, s.z + 4, 5], [s.x, s.z + 3, 8]);
  for (const m of MARKETS) L.push([m.x, m.z + 1, 5]); L.push([MUSEUM.x, MUSEUM.z + 4.6, 8], [MUSEUM.x - 4.6, MUSEUM.z + 3, 5], [MUSEUM.x + 4.6, MUSEUM.z + 3, 5]);
  if (festG) L.push([RINK.x - 5.6, RINK.z + 1.4, 6], [RINK.x, RINK.z - .6, 7], [RINK.x + 5.2, RINK.z - 2.5, 7]);
  for (const x of [-13.6, -6.5, 3, 12]) L.push([RAIL.x + x, RAIL.z + 4, 5]); L.push([RAIL.x + 7.2, RAIL.z + 9.6, 5]);
  L.push([CAFE.x - 3.6, CAFE.z + 1, 10], [CAFE.x + 2.4, CAFE.z + 1.6, 7]);
  L.push([PIER.x - 4.5, PIER.z - .5, 6], [PIER.x + 3.7, PIER.z - 1.6, 5]);
  if (fun) L.push([RINK.x - 4, RINK.z, 8], [RINK.x + 4, RINK.z, 8], [HILL.x - 5, HILL.z, 7], [HILL.x + 3, HILL.z, 7]);
  if (fairG?.on) L.push([FAIR.x, FAIR.z - 2.6, 9], [FAIR.x - 6, FAIR.z + 3, 6], [FAIR.x + 6, FAIR.z + 3, 6], [FAIR.x + 6.4, FAIR.z - 3, 6], [FAIR.x - 6.4, FAIR.z - 4, 5], [FAIR.x, FAIR.z + 6.2, 6]);
  setPools(L.sort((a, b) => Math.hypot(a[0] - cur.tx, a[1] - cur.tz) - Math.hypot(b[0] - cur.tx, b[1] - cur.tz)));
}
// где стоит ёлка из дела героя: городская (id нет) или на участке
function xtAt(j) { if (j.id == null) return XT; const it = item(j.pi, j.id); if (!it) return null; const c = itemPos(it); return toWorld(j.pi, c.x, c.z); }
function openGift(j) { // подарок из-под ёлки: монеты, вещь и хлопушка
  const w = xtAt(j), h = hero.root.position; if (!w) return; turn(hero.root, Math.atan2(w.x - h.x, w.z - h.z), 1);
  const r = act.xgift(); if (typeof r === 'string') return UI.toast(r);
  const x = (w.x + h.x) / 2, z = (w.z + h.z) / 2; pop(x, .8, z); UI.floater({ x, y: 2, z }, `🎁 +${money(r.coins)} <small>+10 ⭐</small>`, 'plant');
  if (r.thing) { const d = WEAR[r.thing] || PETS[r.thing]; UI.toast(`🎁 ${d.icon} ${tr(d.name)}!`, 'big'); }
  syncBubbles();
}
// неподвижный мир; строится заново, когда админ добавил или убрал участок
let world = buildWorld(scene), forest = world.forest;
scene.add(wildRoot);
function wildSync() { if (!IN && !MN) forageSync(forest, nowMs(), S.fg, cur.tx, cur.tz); }
function treesFromState() { for (const k in S.chop) forest.setChopped(+k, true); for (const k in S.gone) forest.setGone(+k, true); }
treesFromState();
bus.addEventListener('chop', e => forest.setChopped(e.detail, true));
function rebuildWorld() {
  scene.remove(world.root);
  world.root.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  world = buildWorld(scene); forest = world.forest; treesFromState();
  for (const i of [...views.keys()]) if (views[i] && PLOTS[i].off) dropView(i);
}

// ---------- участки ----------
const LAWN = { me: '#8ccb4a', npc: '#88c449', none: '#a2c062', pub: '#7fc25a' };
function gridLines() {
  const v = [];
  for (let x = 0; x <= COLS; x++) v.push(-COLS / 2 + x, .035, -ROWS / 2, -COLS / 2 + x, .035, ROWS / 2);
  for (let z = 0; z <= ROWS; z++) v.push(-COLS / 2, .035, -ROWS / 2 + z, COLS / 2, .035, -ROWS / 2 + z);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .38 }));
}
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function label(text, color = '#4a3524') {
  const t = canvasTex(512, 112, c => {
    c.font = '800 50px "Nunito Variable", sans-serif'; const w = Math.min(500, c.measureText(text).width + 56);
    c.fillStyle = 'rgba(255,248,236,.94)'; c.beginPath(); c.roundRect(256 - w / 2, 10, w, 86, 40); c.fill();
    c.lineWidth = 5; c.strokeStyle = '#e7d3b1'; c.stroke(); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 256, 55);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false })); s.scale.set(3.4, .75, 1); s.center.set(.5, 0); return s;
}
function saleSign(price) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.5, .12), new THREE.MeshStandardMaterial({ color: '#8a5f3a' })); post.position.y = .75; post.castShadow = true; g.add(post);
  const t = canvasTex(256, 140, c => {
    c.fillStyle = '#fff8ec'; c.fillRect(0, 0, 256, 140); c.lineWidth = 10; c.strokeStyle = '#c0432f'; c.strokeRect(5, 5, 246, 130);
    c.fillStyle = '#c0432f'; c.font = '900 40px "Nunito Variable", sans-serif'; c.textAlign = 'center'; c.fillText(tr('ПРОДАЁТСЯ'), 128, 60);
    c.fillStyle = '#4a3524'; c.font = '800 34px "Nunito Variable", sans-serif'; c.fillText(moneyTxt(price), 128, 108);
  });
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.7, .95, .06), [0, 0, 0, 0, 1, 0].map(f => f ? new THREE.MeshStandardMaterial({ map: t, roughness: .8 }) : new THREE.MeshStandardMaterial({ color: '#fff8ec' })));
  board.position.set(0, 1.35, .08); board.castShadow = true; g.add(board);
  return g;
}
// участки в сцене — только в чанках рядом с камерой (views — разреженный массив)
const views = [];
function ensureView(i) {
  if (views[i]) return views[i];
  const P = PLOTS[i];
  const g = new THREE.Group(); g.position.set(P.x, 0, P.z); g.rotation.y = P.f > 0 ? 0 : Math.PI; scene.add(g);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(PW - .2, PD - .2), snowy(new THREE.MeshStandardMaterial({ color: LAWN.none, map: lawnTex, roughness: .95 }), .84, true, 'f'));
  lawn.rotation.x = -Math.PI / 2; lawn.position.y = .015; lawn.receiveShadow = true; g.add(lawn);
  const items = new THREE.Group(); g.add(items);
  const grid = gridLines(); grid.visible = build && editable(i); g.add(grid);
  return (views[i] = { g, lawn, items, grid, objs: new Map(), fenceKey: '', fence: null, gate: null, signKey: '', sign: null });
}
function dropView(i) {
  const v = views[i]; if (!v) return;
  scene.remove(v.g); if (v.sign) overlay.remove(v.sign);
  v.g.traverse(o => { if (o.geometry && o.isLineSegments) o.geometry.dispose(); });
  delete views[i];
  if (hoverPick && hoverPick.pi === i) setHover(null);
}
const stageOf = (i, it) => def(it).wine ? (isMine(i) && wineInfo(it).n ? 1 : 0) : M.stageOf(progress(i, it), !!def(it).bed);
const tag = (o, data) => o.traverse(m => { if (m.isMesh) m.userData.pick = data; });
let moving = null; // {pi, id} — предмет в руках при перестановке
const fenceTry = {}; // примерка ограды до покупки: участок → стиль
function previewFence(i, style) { if (style) fenceTry[i] = style; else delete fenceTry[i]; syncPlot(i); }
const houseTry = {}; // примерка покраски дома до оплаты: участок → {ключ: значение}
function previewHouse(i, h) { if (h && Object.keys(h).length) houseTry[i] = h; else delete houseTry[i]; syncPlot(i); }
function plaque(q) { // деревянная стойка с медалью и значком темы
  const g = new THREE.Group(), k = new Kit(.02), c = ['#f0b429', '#c3ccd4', '#cd7f42'][q.n - 1]; k.cyl(.05, .06, 1.1, '#7a5232', 0, .55, 0, 0, 0, 0, 8); k.box(.86, .66, .07, '#8a5d38', 0, 1.3, 0, 0, 0, 0, .04); k.box(.96, .08, .16, '#6b4628', 0, 1.67, 0, 0, 0, 0, .02); k.torus(.42, .025, c, 0, 1.3, .03, 0, 0, 0); k.ball(.07, c, 0, 1.77, 0, 1, 1, 1, 10);
  const m = k.mesh(); m.castShadow = true; g.add(m); const f = new THREE.Mesh(new THREE.PlaneGeometry(.78, .58), new THREE.MeshStandardMaterial({ roughness: .8, map: canvasTex(256, 190, x => { x.fillStyle = '#fff4d8'; x.fillRect(0, 0, 256, 190); x.strokeStyle = c; x.lineWidth = 12; x.strokeRect(6, 6, 244, 178); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '92px serif'; x.fillText(THEMES[q.t].icon, 88, 100); x.fillText(['🥇', '🥈', '🥉'][q.n - 1], 178, 100); }) }));
  f.position.set(0, 1.3, .04); g.add(f); return g;
}
function syncPlot(i) {
  const P = S.plots[i], v = views[i]; if (!v || !P) return;
  const style = fenceTry[i] || (P.owner === 'town' && PUBLIC[P.pub?.kind]?.fence) || P.fence; // у общественных — своя оградка
  const pub = P.owner === 'town', fk = style + (pub ? '|4' : '');
  if (v.fenceKey !== fk) {
    if (v.fence) v.g.remove(v.fence, v.gate.root);
    v.fence = M.fence(style, pub); v.gate = M.gate(style, pub); tag(v.gate.root, { gate: i });
    const a = P.closed ? 0 : 1.35; v.gate.leaves[0].rotation.y = a; v.gate.leaves[1].rotation.y = -a;
    v.g.add(v.fence, v.gate.root); v.fenceKey = fk;
  }
  v.lawn.material.color.set(P.owner === 'me' ? LAWN.me : P.owner === 'town' ? LAWN.pub : P.owner ? LAWN.npc : LAWN.none);
  const sk = P.owner ? P.owner + (neighbor(i)?.name || '') : 'sale' + myPlots().length;
  if (v.signKey !== sk) {
    if (v.sign) { v.g.remove(v.sign); overlay.remove(v.sign); }
    if (!P.owner) { v.sign = saleSign(nextPlotPrice()); v.sign.position.set(-2.6, 0, PD / 2 - .55); }
    else { const n = neighbor(i); v.sign = label(P.owner === 'me' ? '🏡 ' + tr('Ваш участок') : n?.town ? n.icon + ' ' + tr(n.name) : '🏠 ' + tr(n?.name || 'Сосед'), P.owner === 'me' ? '#3f7d2f' : n?.town ? '#2f6a8a' : '#4a3524'); v.sign.position.set(0, 1.5, PD / 2 + .1); }
    tag(v.sign, { plot: i }); if (v.sign.isSprite) v.sign.userData.pick = { plot: i };
    if (v.sign.isSprite) { const w = toWorld(i, v.sign.position.x, v.sign.position.z); v.sign.position.x = w.x; v.sign.position.z = w.z; overlay.add(v.sign); } else v.g.add(v.sign);
    v.signKey = sk;
  }
  // почтовый ящик справа от калитки — у участков игроков
  const hasMail = P.owner === 'me' || /^u\d+$/.test(P.owner || '');
  if (hasMail && !v.mail) { v.mail = M.mailbox(); v.mail.position.set(1.5, 0, PD / 2 + .42); tag(v.mail, { mail: i }); v.g.add(v.mail); }
  if (!hasMail && v.mail) { v.g.remove(v.mail); v.mail = null; }
  if (v.mail) v.mail.userData.flag.rotation.z = P.owner === 'me' && (S.mail || []).some(m => !m.r) ? 0 : -Math.PI / 2;
  { const q = P.plq, key = q ? q.n + ':' + q.t : ''; if ((v.pq || '') !== key) { if (v.po) v.g.remove(v.po); v.po = q ? plaque(q) : null; if (v.po) { v.po.position.set(-1.9, 0, PD / 2 + .3); tag(v.po, { cup: 1 }); v.g.add(v.po); } v.pq = key; } } // табличка победителя конкурса дворов
  const seen = new Set(); let house = houseTry[i] ? { ...P.house, ...houseTry[i] } : P.house;
  if (WINTER && house && !hasMail && P.owner && P.owner !== 'town') house = { ...house, ext: { ...house.ext, garland: 1 } }; // жители украшают дома сами
  const xl = house?.ext?.garland ? 'g' : WINTER && P.owner === 'town' ? 't' : '';
  if ((v.xl || '') !== xl) { if (v.xo) v.g.remove(v.xo); v.xo = xl ? fenceLights(xl === 't') : null; if (v.xo) v.g.add(v.xo); v.xl = xl; }
  for (const it of P.items) {
    if (moving && moving.pi === i && moving.id === it.id) continue;
    seen.add(it.id);
    const st = stageOf(i, it), key = M.itemKey(it, house, st);
    let r = v.objs.get(it.id);
    if (!r || r.key !== key) {
      if (r) v.items.remove(r.o);
      const o = M.itemModel(it, house, st); tag(o, { pi: i, id: it.id });
      if (it.type === 'kupel') { const f = M.flames(); o.add(f); fires.add(f); } // огонь под чаном
      r = { o, key }; v.objs.set(it.id, r); v.items.add(o);
    }
    const pos = itemPos(it); r.o.position.set(pos.x, 0, pos.z); r.o.rotation.y = it.r * Math.PI / 2;
  }
  for (const [id, r] of v.objs) if (!seen.has(id)) { v.items.remove(r.o); v.objs.delete(id); }
}
// ---------- ярмарка выходного дня ----------
let fairG = null;
function fairSync() {
  const on = fairOn(nowMs()), days = on ? 0 : Math.ceil((fairNext(nowMs()) - nowMs()) / 864e5), key = on + ':' + days; if (fairG?.key === key || IN || MN) return;
  if (fairG) { if (H.seat?.pose === 'ride') standUp(H); scene.remove(fairG.g); fairG.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
  const label = canvasTex(512, 200, c => { c.fillStyle = '#fff3d6'; c.fillRect(0, 0, 512, 200); c.fillStyle = '#c0392b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 74px Nunito, sans-serif'; c.fillText(tr('ЯРМАРКА'), 256, 68, 480); c.fillStyle = '#4a3524'; c.font = '800 50px Nunito, sans-serif'; c.fillText(on ? tr('сегодня') : days === 1 ? tr('завтра') : tr('через {} дн.', days), 256, 146, 480); });
  const g = fairField(on, label); g.position.set(FAIR.x, 0, FAIR.z); scene.add(g);
  if (on) { const b = new THREE.Mesh(new THREE.PlaneGeometry(3.9, .62), new THREE.MeshStandardMaterial({ transparent: true, map: canvasTex(768, 122, c => { c.fillStyle = '#fff3d6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 104px Nunito, sans-serif'; c.fillText(tr('ЯРМАРКА'), 384, 66, 740); }) })); b.position.set(0, 3.05, 6.26); g.add(b); }
  fairG = { g, on, key };
}
async function fairShot() { const j = await NET.fair('aim'); if (j.error) { UI.toast(j.error, 'bad'); return false; } return true; }
function fairAct(k) {
  if (!fairG?.on || k === 'judge' || k === 'sign') return UI.open('fair', null, null, 'judge');
  if (k === 'shop') return UI.open('fair', null, null, 'shop');
  if (k === 'gun') return fairShot().then(ok => ok && openTir({ again: fairShot, left: () => SHOTS - (S.fr?.shots || 0), finish: async n => { const j = await NET.fair('shoot', { n }); if (j.error) UI.toast(j.error, 'bad'); return j; } }));
  const P = hero.root.position; H.path = []; H.seat = { pi: 'fair', id: 0, n: 0, t: 0, pose: 'ride', back: { x: P.x, z: P.z } }; // на лошадку
}
function horsePose(p, t) {
  const h = fairG.g.userData.horse; h.updateWorldMatrix(true, false); rideV.set(0, -.42, -.05).applyMatrix4(h.matrixWorld);
  p.root.position.copy(rideV); p.root.rotation.y = h.rotation.y + h.parent.rotation.y; sitOn(p); p.body.rotation.set(0, 0, 0); p.body.position.set(0, 0, 0); if (Math.sin(t * .8) > .5) p.arms[1].rotation.x = -2.7 + Math.sin(t * 9) * .3;
}
const rideV = new THREE.Vector3();
function rideTick(dt) {
  const s = H.seat; if (!fairG?.g.userData.horse) return standUp(H); s.t += dt; horsePose(hero, s.t);
  if (s.t > 14) { const p = { x: rideV.x, y: 2.6, z: rideV.z }; standUp(H); NET.fair('ride').then(j => { if (j.tok) UI.floater(p, `🎠 +${j.tok} 🎟️`, 'plant'); }); }
}
// ---------- зимние забавы: каток, горка, снежки ----------
const fun = WINTER ? { rink: SF.rinkModel(), hill: SF.hillModel(), fl: [], day: '' } : null;
if (fun) { scene.add(fun.rink, fun.hill); for (let i = 0; i < FLAKES; i++) { const o = SF.flake(); scene.add(o); fun.fl.push(o); } }
const onIce = P => !!fun && !IN && !MN && SF.inRink(P);
function flakeGot(r, p) { // показать полученную снежинку и подарок
  if (typeof r === 'string') return UI.toast(r, 'bad'); if (!r?.k) return;
  UI.floater(p, `❄️ +1${r.all ? ` &nbsp;+${money(55)}` : ''}`, 'plant');
  if (r.gift) { const d = WEAR[r.gift] || PETS[r.gift] || FURN[r.gift]; pop(p.x, 1.2, p.z); UI.toast(`🎁 ${d.icon} ${tr(d.name)}!`, 'big'); }
}
function funTick(dt, t) {
  SF.ballsTick(scene, dt); if (!fun) return;
  const w = winterNow(), P = hero.root.position, d = winterDate(); if (fun.day !== d) { fun.day = d; fun.spots = flakeSpots(d); }
  const ice = onIce(P); fun.fl.forEach((o, i) => {
    const [x, z] = fun.spots[i]; o.visible = !(w.sk >> i & 1); if (!o.visible) return;
    o.position.set(RINK.x + x * RINK.rx, .6 + Math.sin(t * 2 + i) * .08, RINK.z + z * RINK.rz); o.rotation.y = t * 1.6 + i;
    if (ice && Math.hypot(o.position.x - P.x, o.position.z - P.z) < .75) flakeGot(act.iceFlake(i), { x: o.position.x, y: 1.9, z: o.position.z });
  });
}
// скольжение героя: разгон и торможение по льду, клик — куда катиться
function skateStep(dt) {
  const P = hero.root.position, on = onIce(P); if (!on) { if (H.v) { H.v = null; SF.skates(hero, false); hero.body.rotation.set(0, 0, 0); } return false; }
  SF.skates(hero, true); const v = H.v ??= { x: Math.sin(hero.root.rotation.y) * 2.5, z: Math.cos(hero.root.rotation.y) * 2.5 };
  while (H.path.length > 1 && SF.inRink(H.path[1]) && SF.inRink(H.path[0])) H.path.shift();
  const g = H.path[0];
  if (g) { const dx = g.x - P.x, dz = g.z - P.z, d = Math.hypot(dx, dz) || 1, sp = Math.min(5.8, 1.8 + d * 1.5), k = Math.min(1, dt * 2.6); if (d < .5) H.path.shift(); v.x += (dx / d * sp - v.x) * k; v.z += (dz / d * sp - v.z) * k; }
  else { const k = Math.max(0, 1 - dt * 1.2); v.x *= k; v.z *= k; }
  let n = { x: P.x + v.x * dt, z: P.z + v.z * dt }; if (!g && !SF.inRink(n, .95)) { v.x *= .2; v.z *= .2; n = P; }
  P.x = n.x; P.z = n.z; P.y = .07; const s = Math.hypot(v.x, v.z); if (s > .3) turn(hero.root, Math.atan2(v.x, v.z), dt * .7); SF.skatePose(H, s, dt);
  if (!g && s < .3) { v.x = v.z = 0; return false; } return !!g || !(H.job || H.queue.length);
}
// спуск: w — кто едет, t — время от начала; true — ещё едет
function ridePose(w, t, c) {
  w.tube ??= SF.tube(c); if (t > SF.RIDE) { w.tube.removeFromParent(); return false; }
  const r = SF.rideAt(t), R = w.p.root, [L, Q] = w.p.legs, [A, B] = w.p.arms; R.position.set(HILL.x + r.x, r.y, HILL.z); R.rotation.y = r.ry;
  if (r.walk) { const s = Math.sin(t * 9); L.rotation.x = s * .7; Q.rotation.x = -s * .7; A.rotation.x = -s * .5; B.rotation.x = s * .5; w.tube.removeFromParent(); return true; }
  if (!w.tube.parent) scene.add(w.tube); w.tube.position.set(HILL.x + r.x, r.y, HILL.z); w.tube.rotation.set(0, r.ry, 0); w.tube.rotateX(r.tilt); R.position.y = r.y - .28 * .82;
  w.p.body.rotation.x = r.tilt * .8 - .12; L.rotation.set(-1.45, 0, -.16); Q.rotation.set(-1.45, 0, .16); A.rotation.x = B.rotation.x = r.fast ? -2.7 + Math.sin(t * 16) * .15 : -.7;
  if (r.fast && Math.random() < .5) SF.puff(scene, HILL.x + r.x + .4, r.y + .15, HILL.z + (Math.random() - .5)); return true;
}
function rideOff(w) { w.tube?.removeFromParent(); w.p.body.rotation.set(0, 0, 0); for (const l of w.p.legs) l.rotation.set(0, 0, 0); }
function startHill() { H.path = []; H.seat = { pi: 'hill', id: 0, n: 0, t: 0, pose: 'hill', back: { ...SF.HILL_OUT } }; }
function hillTick(dt) { const s = H.seat; s.t += dt; if (ridePose(H, s.t, 0)) return; standUp(H); flakeGot(act.slide(), { x: SF.HILL_OUT.x, y: 2.2, z: SF.HILL_OUT.z }); }
// снежки: цель — житель (его имя) или другой игрок (номер)
const snowWho = id => { if (typeof id === 'number') return others.get(id) || (id === (NET.ME.id || 1) ? H : null); const n = npcs.find(q => q.n.id === id); return n && !n.hid ? n : null; };
const headOf = w => { const P = w.p.root.position; return { x: P.x, y: P.y + 1, z: P.z }; };
function hurl(from, id, hit) { // замах и бросок
  const to = snowWho(id); if (!to) return; const A = from.p.root.position, B = to.p.root.position; if (!from.path.length && !from.seat && !from.fun) turn(from.p.root, Math.atan2(B.x - A.x, B.z - A.z), 1); from.emo = { k: 'throw', t: T };
  setTimeout(() => { const o = headOf(from); SF.throwBall(scene, new THREE.Vector3(o.x, o.y + .35, o.z), () => { const w = snowWho(id); return w && !(w === H && (IN || MN)) ? headOf(w) : null; }, e => { pop(e.x, e.y + .1, e.z, 'snow'); hit?.(to); }); }, 260);
}
let snowT = 0;
function throwAt(id) {
  if (T < snowT) return; snowT = T + .8; const who = snowWho(id); if (!who) return; NET.say({ e: 'snow', to: id });
  hurl(H, id, w => {
    flakeGot(act.snowball(), { x: w.p.root.position.x, y: 2.3, z: w.p.root.position.z }); if (typeof id === 'number') return;
    if (!w.seat && !w.fun) { if (!w.on) w.pause = Math.max(w.pause || 0, 3); w.mate = H; w.emo = { k: 'laugh', t: T }; }
    if (Math.random() < .7) setTimeout(() => { if (!w.hid && !IN && !MN && Math.hypot(w.p.root.position.x - hero.root.position.x, w.p.root.position.z - hero.root.position.z) < 13) hurl(w, NET.ME.id || 1); }, 1300); // сдачи
  });
}
// ---------- клады: кресты на земле, раскопки, сундук ----------
const trG = new THREE.Group(); scene.add(trG); let trKey = '', trChest = null;
function trSync() {
  const m = S.tr?.m, key = m ? JSON.stringify([m.c, m.x]) : ''; if (key === trKey) return; trKey = key; trG.clear(); if (!m) return;
  m.c.forEach((s, j) => { const c = m.x[j]; if (c === 2) return; const o = c ? TR.hole() : TR.cross(); o.position.set(TRS[s][0], 0, TRS[s][1]); if (!c) tag(o, { cross: j }); trG.add(o); });
}
const trAt = j => { const s = S.tr?.m && !S.tr.m.x[j] && TRS[S.tr.m.c[j]]; return s ? { x: s[0], z: s[1] } : null; };
function trTick(dt) {
  TR.dirtTick(scene, dt); if (trChest && !TR.chestPose(trChest.g, trChest.t += dt)) { scene.remove(trChest.g, trChest.h); trChest = null; }
}
function scrapGot(r) { // выпал обрывок карты
  if (!r?.map) return; const P = hero.root.position; setTimeout(() => { UI.floater({ x: P.x, y: P.y + 2.5, z: P.z }, '📜 +1', 'plant'); UI.toast(r.map === 2 ? '🗺️ ' + tr('Карта собрана!') : `📜 ${S.tr.s}/${PARTS}`, 'big'); }, 500);
}
function trDone(j) {
  const w = trAt(j); if (!w) return; const r = act.treasureDig(j); if (typeof r === 'string') return UI.toast(r, 'bad'); trSync();
  if (r.miss) { H.emo = { k: 'bow', t: T }; return UI.floater({ x: w.x, y: 1.4, z: w.z }, '💨'); }
  if (trChest) scene.remove(trChest.g, trChest.h); const g = TR.chest(), h = TR.hole(), P = hero.root.position; g.position.set(w.x, -.65, w.z); g.rotation.y = Math.atan2(P.x - w.x, P.z - w.z); h.position.set(w.x, 0, w.z); scene.add(g, h); trChest = { g, h, t: 0 };
  setTimeout(() => { pop(w.x, .9, w.z); H.emo = { k: 'love', t: T }; UI.floater({ x: w.x, y: 1.9, z: w.z }, `+${money(r.coins)} ${r.got.map(([k, n]) => `${RES[k].icon}${n > 1 ? '×' + n : ''}`).join(' ')} <small>+40 ⭐</small>`, 'plant'); UI.toast(`🧰 ${tr('Клад найден!')} +${money(r.coins)} ${r.got.map(([k, n]) => `${RES[k].icon}${n > 1 ? '×' + n : ''}`).join(' ')}`, 'big'); const G = r.gift && (WEAR[r.gift] || PETS[r.gift] || FURN[r.gift]); if (G) UI.toast(`🎁 ${G.icon} ${tr(G.name)}!`, 'big'); if (r.next) UI.toast('🗺️ ' + tr('Карта собрана!'), 'big'); }, 1300);
}
// ---------- дружба: подойти к жителю, поговорить, подарить, позвать на помощь ----------
const palAt = id => { const n = npcs.find(q => q.n.id === id); if (!n) return 'home'; if (n.hid) return n.plan?.k === 'sleep' ? 'sleep' : 'home'; const A = hero.root.position, B = n.p.root.position; return !IN && !MN && Math.hypot(A.x - B.x, A.z - B.z) < 5 ? 'near' : 'out'; };
function palHold(n, s = 2) { if (n.fun) { const P = n.p.root.position; if (n.fun.k === 'skate') { n.fun.x = P.x; n.fun.z = P.z; } npcFunOff(n); n.wait = 1; } n.pause = Math.max(n.pause || 0, s); n.mate = H; if (n.seat) n.wait = Math.max(n.wait, s); }
function palTalk(id) {
  if (nbStep()?.k === 'hi' && id === nbGuide().id) return nbHello();
  const n = snowWho(id); if (!n) return; const A = hero.root.position, B = n.p.root.position; palHold(n, 4); if (!H.seat) turn(hero.root, Math.atan2(B.x - A.x, B.z - A.z), 1);
  const r = act.friendHi(id); if (!n.seat) n.emo = { k: 'wave', t: T }; if (r && r.n) { bubble(n, tr(PALS[id].hi), 5); palUp(n, r); } UI.open('friend', null, null, id);
}
function palUp(n, r) { const P = n.p.root.position; if (r.n > 0) UI.floater({ x: P.x, y: P.y + 2.5, z: P.z }, `❤️ +${r.n}${r.coins ? ' ' + money(r.coins) : ''}`, 'coin'); if (r.up) { UI.toast('❤️'.repeat(r.up) + ' ' + tr(n.n.name) + ' · ' + ['🪙', '🤫', '🖼️', '📦', '💧'][r.up - 1], 'big'); if (!n.seat) n.emo = { k: 'love', t: T }; } }
function palTick() { // раз в секунду: собеседник ждёт, друзья здороваются первыми
  const id = UI.friendOn(); if (id) { const n = npcs.find(q => q.n.id === id); if (n && palAt(id) === 'near') palHold(n); }
  if (IN || MN) return; const P = hero.root.position;
  for (const n of npcs) { if (n.hid || n.seat || n.fun || n.emo || n.help || T < (n.hiT || 0) || !heartsOf(pal(n.n.id).p)) continue; const N = n.p.root.position; if (Math.hypot(P.x - N.x, P.z - N.z) > 4.5) continue; n.hiT = T + 90; n.look = 2.5; if (!n.on && n.n.id !== id) { n.pause = 2.5; n.mate = H; } n.emo = { k: 'wave', t: T }; bubble(n, '👋', 2.5, true); }
}
// друг идёт с лейкой по грядкам (сам полив уже засчитан)
function palHelp(id, beds) { const n = snowWho(id); if (!n) return; if (n.seat) standUp(n); n.pause = 0; n.on = n.go = n.dest = null; n.path = []; n.help = { beds: beds.filter(([i, b]) => S.plots[i].items.some(o => o.id === b)), t: 0, end: T + 100 }; npcTool(n, 'can'); }
function palHelpTick(n, dt) {
  const h = n.help, b = h.beds[0], it = b && S.plots[b[0]].items.find(o => o.id === b[1]); if (!it || T > h.end) { if (b && T <= h.end) { h.beds.shift(); h.go = false; return; } n.help = null; npcTool(n, null); for (const a of n.p.arms) a.rotation.x = 0; n.wait = 1; n.done = false; return; }
  if (!h.go) { h.go = true; n.path = route(n.p.root.position, b[0], nearItem(it), it.id); h.t = 2.6; return; }
  if (stepWalker(n, dt, 2.6)) return; const P = n.p.root.position, c = itemPos(it), w = toWorld(b[0], c.x, c.z); turn(n.p.root, Math.atan2(w.x - P.x, w.z - P.z), dt);
  n.p.arms[1].rotation.x = -1.25 + Math.sin(T * 5) * .1; if (Math.random() < dt * 14) { const r = n.p.root.rotation.y; drop(P.x + Math.sin(r) * .75 + (Math.random() - .5) * .3, .85, P.z + Math.cos(r) * .75 + (Math.random() - .5) * .3); }
  if ((h.t -= dt) < 0) { n.p.arms[1].rotation.x = 0; h.beds.shift(); h.go = false; }
}
function funClick(k) {
  if (k === 'sign') { const s = SF.HILL_IN, P = hero.root.position; return UI.open('winter', null, null, Math.abs(P.x - s.x) < 14 ? 'hill' : 'rink'); }
  UI.close(); if (H.seat?.pose === 'hill') return; walkTo([]); queueJob({ kind: 'hill', pi: -13, id: 'hill' });
}
// ---------- музей ----------
const musG = MZ.museumHouse(canvasTex(1024, 166, c => { c.fillStyle = '#3a2a1e'; c.fillRect(0, 0, 1024, 166); c.strokeStyle = '#e8c36a'; c.lineWidth = 8; c.strokeRect(10, 10, 1004, 146); c.fillStyle = '#ffe9b0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 100px Nunito, sans-serif'; c.fillText(tr('МУЗЕЙ'), 512, 90, 960); }));
musG.position.set(MUSEUM.x, 0, MUSEUM.z); scene.add(musG);
function enterMuseum() {
  if (IN || MN) return;
  standUp(H); H.queue.length = 0; H.job = null; H.path = []; if (build) setBuild(false);
  const room = MZ.museumRoom(), furn = new THREE.Group(), P = hero.root.position; scene.add(room.group, furn);
  IN = { museum: true, pi: -1, room, furn, objs: new Map(), ex: new Map(), floor: 0, back: { x: P.x, z: P.z }, view: { tx: view.tx, tz: view.tz, dist: view.dist } };
  for (const z in HALLS) furn.add(MZ.hallSign(z, canvasTex(512, 178, c => { c.fillStyle = '#fff3d6'; c.fillRect(0, 0, 512, 178); c.fillStyle = '#4a3524'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 76px Nunito, sans-serif'; c.fillText(tr(HALLS[z].name), 256, 94, 480); })));
  museumSync(); NAV.buildRoom(room.bounds, [...room.obs, ...Object.keys(HALLS).flatMap(z => HALLS[z].k.map((k, i) => MZ.exObs(z, i)).filter(Boolean))]);
  P.set(room.door.x, 0, room.door.z); turn(hero.root, Math.PI, 1);
  view.tx = cur.tx = ROOM.RX; view.tz = cur.tz = ROOM.RZ - .8; view.dist = cur.dist = 33; view.yaw = cur.yaw = 0;
  UI.close(); UI.inside(true); UI.toast('🏛️ ' + tr('Музей'));
}
// витрины: пересобираем только то, что изменилось
function museumSync() {
  if (!IN?.museum) return;
  for (const z in HALLS) HALLS[z].k.forEach((k, i) => {
    const got = hasEx(S, k), r = IN.ex.get(k); if (r && r.got === got) return; if (r) IN.furn.remove(r.o);
    const plate = got && canvasTex(384, 120, c => { c.fillStyle = '#e2bb62'; c.fillRect(0, 0, 384, 120); c.strokeStyle = '#8a6420'; c.lineWidth = 5; c.strokeRect(5, 5, 374, 110); c.fillStyle = '#3a2610'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 44px Nunito, sans-serif'; c.fillText(tr(MZ.exName(k)), 192, 42, 350); c.font = '700 32px Nunito, sans-serif'; c.fillText(S.name || NET.ME?.login || tr('Вы'), 192, 88, 350); });
    const o = MZ.showcase(z, i, k, got, plate); IN.furn.add(o); IN.ex.set(k, { o, got });
  });
}
const pickEx = () => { for (const h of ray.intersectObjects(IN.furn.children, true)) { const p = h.object.userData.pick; if (p?.ex || p?.hall) return p; } return null; };
function museumClick() {
  const p = pickEx(); UI.close();
  if (p) { const e = p.ex && MZ.exPos(p.ex), path = p.ex ? NAV.findPath(hero.root.position, (x, z) => Math.abs(x - e.x) < 1.3 && z > e.z1 && z - e.z1 < (e.z === 'sky' ? 3.4 : 1.7), { x: e.x, z: e.z1 + 1 }) : [];
    if (p.hall || !path) return UI.open('museum', null, null, p.hall || e.z);
    walkTo(path); H.job = { kind: 'exhibit', pi: -12, id: p.ex }; return; }
  return false;
}
function exhibitAt(k) { // подошёл к витрине: есть находка — ставим, нет — подсказка
  const e = MZ.exPos(k), P = hero.root.position; turn(hero.root, Math.atan2(e.x - P.x, e.z1 - P.z), 1);
  if (!hasEx(S, k) && HALLS[e.z].give && haveGoods(k)) return museumGive(k);
  if (!hasEx(S, k)) UI.toast(`${tr(MZ.exName(k))}: ${tr(hintOf(k))}`);
  UI.open('museum', null, null, e.z);
}
function museumGive(k) {
  const r = act.museumGive(k); if (typeof r === 'string') return UI.toast(r, 'bad'); const e = MZ.exPos(k);
  museumSync(); pop(e.x, 1.4, e.z1); UI.floater({ x: e.x, y: 2.4, z: e.z1 }, `${RES[k].icon} 🏛️ <small>+${r.xp} ⭐</small>`, 'plant');
  if (hallFull(S, e.z)) UI.open('museum', null, null, e.z);
}
const fires = new Set(); // языки пламени под купелями в сцене
const syncAll = () => { views.forEach((v, i) => syncPlot(i)); syncDecor(); syncSites(); syncBubbles(); syncChickens(); };
// общие стройки: модель по готовности (шаг 2%), табличка с процентом, праздник, когда здание готово
const sites = new Map(); // вид → { g, q: показанная готовность, was, pct, label }
function syncSites() {
  for (const v of sites.values()) if (v.label) v.label.visible = !IN && !MN;
  if (IN || MN) return;
  for (const s of SITES) {
    const f = siteFrac(s.k), q = f >= 1 ? 1 : f > 0 ? Math.max(.02, Math.floor(f * 50) / 50) : 0; let v = sites.get(s.k);
    if (!v) sites.set(s.k, v = { q: -1, was: f, pct: -1 });
    if (v.q !== q) {
      if (v.g) { scene.remove(v.g); v.g.userData.drop(); }
      const g = siteModel(s.k, q); g.position.set(s.x, 0, s.z); g.traverse(o => { if (o.isMesh) o.userData.pick = { site: s.k }; }); scene.add(g);
      v.g = g; v.q = q;
    }
    const pct = f >= 1 ? 100 : Math.floor(f * 100);
    if (v.pct !== pct) {
      if (v.label) { overlay.remove(v.label); v.label.material.map.dispose(); v.label.material.dispose(); v.label = null; }
      v.pct = pct;
      if (pct < 100) {
        const P = PROJECTS[s.k], m = new THREE.SpriteMaterial({ depthWrite: false, map: canvasTex(512, 150, c => {
          c.fillStyle = '#fffaf0'; c.strokeStyle = '#d9b98a'; c.lineWidth = 8; c.beginPath(); c.roundRect(6, 6, 500, 138, 34); c.fill(); c.stroke();
          c.fillStyle = '#4a3524'; c.font = '800 40px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`${P.icon} ${tr(P.name)}`, 256, 50, 470);
          c.fillStyle = '#eadcc6'; c.beginPath(); c.roundRect(36, 88, 340, 30, 15); c.fill(); c.fillStyle = '#5ea65a'; if (pct) { c.beginPath(); c.roundRect(36, 88, Math.max(30, 3.4 * pct), 30, 15); c.fill(); }
          c.fillStyle = '#4a3524'; c.fillText(pct + '%', 434, 104);
        }) });
        const l = new THREE.Sprite(m); l.scale.set(4.6, 1.35, 1); l.position.set(s.x, 4, s.z + 3.4); l.userData.pick = { site: s.k }; l.renderOrder = 4; overlay.add(l); v.label = l;
      }
    }
    if (f >= 1 && v.was < 1) { UI.toast(`🎉 ${tr('Построено')}: ${tr(PROJECTS[s.k].name)}! ${tr(PROJECTS[s.k].bonus)}`, 'big'); for (let i = 0; i < 26; i++) setTimeout(() => pop(s.x - 5 + Math.random() * 10, 3 + Math.random() * 6, s.z + 3 + Math.random() * 3, i % 2 === 0), i * 260); }
    v.was = f;
  }
}

// ---------- чанки: что держать в сцене ----------
const LOAD_R = 70, KEEP_R = 100; // ближе LOAD_R — подгрузить, дальше KEEP_R — выгрузить
let near = new Set();
function chunksTick() {
  if (IN || MN) return; // дома и в шахте посёлок не трогаем
  const x = cur.tx, z = cur.tz, keep = new Set(chunksNear(x, z, KEEP_R));
  const next = new Set(chunksNear(x, z, LOAD_R)); for (const c of near) if (keep.has(c)) next.add(c);
  near = next;
  if (net.on) { NET.wantChunks([...near]); NET.kick(); }
  const loaded = net.on ? NET.have : near;
  PLOTS.forEach((P, i) => {
    const on = !P.off && S.plots[i] && !S.plots[i].stub && (loaded.has(plotChunk(i)) || isMine(i));
    if (on && !views[i]) { ensureView(i); syncPlot(i); } else if (!on && views[i]) dropView(i);
  });
}
// ---------- предметы улицы (фонтаны, деревья, скамейки — ставит админ) ----------
const decorViews = new Map(); // id → { o, key }
function syncDecor() {
  const seen = new Set();
  for (const d of Object.values(S.decor || {})) {
    if (editMove && editMove.id === d.id) continue;
    seen.add(d.id);
    const key = d.type + '|' + d.x + '|' + d.z + '|' + d.r;
    let v = decorViews.get(d.id);
    if (v && v.key === key) continue;
    if (v) scene.remove(v.o);
    const o = M.itemModel({ ...d, crop: null }, null, 0); o.position.set(d.x, 0, d.z); o.rotation.y = d.r * Math.PI / 2;
    tag(o, { decor: d.id }); scene.add(o); decorViews.set(d.id, { o, key });
  }
  for (const [id, v] of decorViews) if (!seen.has(id)) { scene.remove(v.o); decorViews.delete(id); }
}

// ---------- значки над поспевшим ----------
const bubbleMats = new Map();
// значок-картинка (SVG) дорисовывается поверх пузыря, когда загрузится
function svgOn(mat, svg) {
  const im = new Image(); im.onload = () => { const c = mat.map.image.getContext('2d'); c.drawImage(im, 30, 26, 68, 68); mat.map.needsUpdate = true; };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="68" height="68" '));
}
function bubbleMat(icon, ring) {
  if (icon[0] === '<') { const key = icon + ring; if (!bubbleMats.has(key)) { const m = bubbleMat('', ring).clone(); m.map = canvasTex(128, 148, c => c.drawImage(bubbleMat('', ring).map.image, 0, 0)); bubbleMats.set(key, m); svgOn(m, icon); } return bubbleMats.get(key); }
  const key = icon + ring;
  if (!bubbleMats.has(key)) bubbleMats.set(key, new THREE.SpriteMaterial({ depthWrite: false, map: canvasTex(128, 148, c => {
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(64, 140, 22, 6, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 60, 52, 0, 7); c.fill(); c.beginPath(); c.moveTo(48, 104); c.lineTo(64, 128); c.lineTo(80, 104); c.fill();
    c.lineWidth = 8; c.strokeStyle = ring; c.beginPath(); c.arc(64, 60, 50, 0, 7); c.stroke();
    c.font = '58px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(icon, 64, 64);
  }) }));
  return bubbleMats.get(key);
}
const bubbles = new Map();
// колба над винодельней: наполняется снизу вверх по ходу всей очереди, под ней — сколько осталось
function drawFlask(c, fill, text, done, hot) { // hot — над кузницей: расплав вместо вина
  c.clearRect(0, 0, 128, 148);
  const cx = 64, cy = 76, r = 36;
  const body = () => { c.beginPath(); c.moveTo(cx - 12, 12); c.arc(cx, cy, r, -Math.PI / 2 - .34, -Math.PI / 2 + .34, true); c.lineTo(cx + 12, 12); };
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(cx, 142, 22, 5, 0, 0, 7); c.fill();
  body(); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill();
  c.save(); body(); c.clip(); // вино снизу вверх
  const top = cy + r - fill * (2 * r + 6);
  const g = c.createLinearGradient(0, top, 0, cy + r); g.addColorStop(0, hot === 3 ? '#ffb0d0' : hot === 2 ? '#fffbe8' : hot ? '#ffc23a' : done ? '#b0306a' : '#9a3a7a'); g.addColorStop(1, hot === 3 ? '#d8437a' : hot === 2 ? '#f2d27a' : hot ? '#d8431a' : '#5a1440'); c.fillStyle = g; c.fillRect(0, top, 128, 148);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, top, 128, 4); c.restore();
  body(); c.lineWidth = 6; c.strokeStyle = done ? '#5ea65a' : '#7a5a8a'; c.stroke();
  c.fillStyle = '#c8a070'; c.fillRect(cx - 15, 6, 30, 9); // пробка
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(cx - 18, cy - 4, 5, 13, -.3, 0, 7); c.fill(); // блик
  c.font = '800 22px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const tw = c.measureText(text).width + 16; c.fillStyle = done ? '#5ea65a' : '#4a3524'; c.beginPath(); c.roundRect(cx - tw / 2, 114, tw, 26, 13); c.fill();
  c.fillStyle = '#fff'; c.fillText(text, cx, 128);
}
const clock2 = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`; };
function wineFlask(i, it, seen) {
  const w = wineInfo(it); if (!w.rest.length && !w.n) return;
  if (moving && moving.pi === i && moving.id === it.id) return;
  const key = 'w' + i + ':' + it.id; seen.add(key);
  let b = bubbles.get(key);
  if (!b || !b.flask) {
    if (b) overlay.remove(b);
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 148;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    b = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false })); b.center.set(.5, 0); b.renderOrder = 5; b.flask = { cv, tex, sig: '' };
    overlay.add(b); bubbles.set(key, b);
  }
  const done = !w.rest.length, text = done ? '✓ ' + w.n : clock2(w.left) + (w.n ? ' · ' + w.n : ''), sig = text + '|' + Math.round(w.fill * 60);
  if (b.flask.sig !== sig) { drawFlask(b.flask.cv.getContext('2d'), w.fill, text, done, it.type === 'smithy' ? 1 : it.type === 'cheesery' ? 2 : it.type === 'nursery' ? 3 : 0); b.flask.tex.needsUpdate = true; b.flask.sig = sig; }
  const pos = itemPos(it), c = toWorld(i, pos.x, pos.z);
  b.userData = { pick: { pi: i, id: it.id }, base: new THREE.Vector3(c.x, (def(it).h || 2) + .3, c.z), s: 1.15, ph: it.id * .7 };
}
function giftBub(key, seen, pick, x, y, z, s) {
  seen.add(key); let b = bubbles.get(key);
  if (!b) { b = new THREE.Sprite(bubbleMat('🎁', '#d4322f')); b.center.set(.5, 0); b.renderOrder = 5; overlay.add(b); bubbles.set(key, b); }
  b.userData = { pick, base: new THREE.Vector3(x, y, z), s, ph: x };
}
function syncBubbles() {
  const seen = new Set();
  if (!IN && !MN && !build) for (const [k, g] of NG.guests) { if (g.mode === 'leave') continue; const key = 'ng' + k; seen.add(key); let b = bubbles.get(key); if (!b) { b = new THREE.Sprite(bubbleMat(GUESTS[k].icon, '#6a78c8')); b.center.set(.5, 0); b.renderOrder = 5; overlay.add(b); bubbles.set(key, b); } b.userData = { pick: { critter: k, pi: -10 }, base: g.o.position, up: k === 'hedgehog' ? .75 : .95, s: .72, ph: 1 }; }
  dachBubbles(seen);
  if (spyT > Date.now() && !IN && !MN) for (const [i, g] of wildLive) { const key = 'spy' + i, m = bubbleMat(RES[g.userData.k].icon, WILD[g.userData.k].rare ? '#8a5ad0' : '#e0a030'); seen.add(key); let b = bubbles.get(key); if (!b) { b = new THREE.Sprite(m); b.center.set(.5, 0); b.renderOrder = 5; overlay.add(b); bubbles.set(key, b); } b.material = m; b.userData = { pick: { wild: i, pi: -9 }, base: new THREE.Vector3(g.position.x, 1, g.position.z), s: 1.3, ph: i }; }
  S.plots.forEach((p, i) => {
    if (!p.owner || !views[i]) return;
    const mine = p.owner === 'me', canHelp = !mine && !isPlayer(p.owner) && helpsLeft(p.owner) > 0;
    for (const it of p.items) {
      const d = def(it);
      if (d.wine && mine) { wineFlask(i, it, seen); continue; }
      if (it.type === 'xtree' && mine && xReady() && !(moving && moving.pi === i && moving.id === it.id)) { const c = itemPos(it), w = toWorld(i, c.x, c.z); giftBub(i + ':' + it.id, seen, { pi: i, id: it.id }, w.x, d.h + .3, w.z, 1); continue; }
      if (!d.bed && !d.prod) continue;
      if (moving && moving.pi === i && moving.id === it.id) continue;
      const pr = progress(i, it); let icon = null, ring, small = false;
      if (pr >= 1 && (mine || canHelp)) { icon = d.bed ? goodsInfo(cropKey(it)).icon : d.prod.icon; ring = mine ? '#5ea65a' : '#4a8ad0'; }
      else if (mine && pr < 0 && d.prod?.need) { icon = CROPS[d.prod.need.k].icon; ring = '#d49a2a'; small = true; } // винодельня ждёт винограда
      if (!icon) continue;
      const key = i + ':' + it.id; seen.add(key);
      let b = bubbles.get(key);
      if (!b || b.material !== bubbleMat(icon, ring)) { if (b) overlay.remove(b); b = new THREE.Sprite(bubbleMat(icon, ring)); b.center.set(.5, 0); b.renderOrder = 5; overlay.add(b); bubbles.set(key, b); }
      const pos = itemPos(it);
      b.userData = { pick: { pi: i, id: it.id }, base: (w => new THREE.Vector3(w.x, (d.h || 1.2) + .25, w.z))(toWorld(i, pos.x, pos.z)), s: small ? .75 : 1, ph: it.id * .7 };
    }
  });
  if (townTree && xReady()) giftBub('xt', seen, { xt: 1 }, XT.x, 5.9, XT.z, 1.3);
  for (const [k, b] of bubbles) if (!seen.has(k)) { overlay.remove(b); bubbles.delete(k); }
}
function animBubbles(t) {
  for (const b of bubbles.values()) {
    const u = b.userData, q = queued(u.pick);
    b.position.copy(u.base); b.position.y += (u.up || 0) + Math.sin(t * 2.6 + u.ph) * .08;
    const s = u.s * (q ? .8 : 1) * (hoverPick && hoverPick.pi === u.pick.pi && hoverPick.id === u.pick.id ? 1.15 : 1);
    b.scale.set(.95 * s, 1.1 * s, 1); b.material.opacity = 1;
    b.visible = !q;
  }
}

// ---------- люди ----------
const hero = M.person(wearLook(S.wear));
// переодеться: новое тело в тот же корень, поза сохраняется
function dressHero() {
  const np = M.person(wearLook(S.wear)), old = hero.body;
  np.body.position.copy(old.position); np.body.rotation.copy(old.rotation);
  hero.root.remove(old); hero.root.add(np.body); hero.body = np.body; hero.legs = np.legs; hero.arms = np.arms;
}
const axe = mkAxe(0), pickaxe = mkPick(0), hammer = (() => { const k = new Kit(.02); k.cyl(.025, .03, .5, '#8a5f3a', 0, -.25, 0, 0, 0, 0, 6); k.box(.11, .11, .26, '#59616a', 0, -.5, 0, 0, 0, 0, .02); const m = k.mesh(matSolid0); m.visible = false; return m; })();
function mkAxe(l) { const k = new Kit(.02); k.cyl(.025, .03, .7, '#8a5f3a', 0, -.35, 0, 0, 0, 0, 6); k.box(.05, .16, .2, TOOL_TIER[l][1], 0, -.66, .1, 0, 0, 0, .01); if (l) k.box(.055, .05, .06, '#4a3524', 0, -.66, 0, 0, 0, 0, .01); const m = k.mesh(matSolid0); m.visible = false; return m; }
function mkPick(l) { const C = TOOL_TIER[l][1], k = new Kit(.02); k.cyl(.025, .03, .8, '#8a5f3a', 0, -.38, 0, 0, 0, 0, 6); for (const s of [-1, 1]) { k.box(.06, .07, .24, C, 0, -.72, s * .12, s * -.3, 0, 0, .01); k.cone(.04, .16, C, 0, -.67, s * .3, s * 1.25, 0, 0, 5); } const m = k.mesh(matSolid0); m.visible = false; return m; }
// в руках — инструмент той ступени, что выкована
let toolSig = '';
const reel = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .07, 12), new THREE.MeshStandardMaterial({ roughness: .4 })); reel.rotation.z = Math.PI / 2; reel.position.z = .06; rod.add(reel);
function syncTools() {
  const sig = toolLv('axe') + '|' + toolLv('pick') + '|' + toolLv('rod'); if (sig === toolSig) return; toolSig = sig;
  for (const [m, n] of [[axe, mkAxe(toolLv('axe'))], [pickaxe, mkPick(toolLv('pick'))]]) { m.geometry.dispose(); m.geometry = n.geometry; }
  reel.visible = toolLv('rod') > 0; reel.material.color.set(TOOL_TIER[toolLv('rod')][1]);
}
const can = (() => { const k = new Kit(.02), C = '#4f9a6a'; k.cyl(.12, .13, .22, C, 0, -.08, .04, 0, 0, 0, 12); k.cyl(.025, .035, .3, C, 0, -.02, .24, .9, 0, 0, 7); k.cyl(.06, .03, .05, '#3d7d55', 0, .08, .36, .9, 0, 0, 9); k.torus(.1, .016, '#3d7d55', 0, .05, .02, 0, Math.PI / 2, 0); const m = k.mesh(matSolid0); m.visible = false; return m; })(); // лейка
// капли из лейки
const drops = [], dropGeo = new THREE.SphereGeometry(.035, 6, 5), dropMat = new THREE.MeshBasicMaterial({ color: '#7fd0ee' });
function drop(x, y, z) { const m = new THREE.Mesh(dropGeo, dropMat); m.position.set(x, y, z); m.scale.y = 1.7; m.userData.v = 0; scene.add(m); drops.push(m); }
function dropsTick(dt) { for (let i = drops.length - 1; i >= 0; i--) { const m = drops[i]; m.userData.v += dt * 7; m.position.y -= m.userData.v * dt; if (m.position.y < .12) { scene.remove(m); drops.splice(i, 1); } } }
// ---------- теплоход ----------
const pierG = pierModel(canvasTex(512, 100, c => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, 512, 100); c.fillStyle = '#24466f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 72px "Nunito Variable", Nunito, sans-serif'; c.fillText(tr('ПРИЧАЛ'), 256, 55, 480); }));
// пожарная машина у части, на пожаре — у калитки; огонь на крыше
const truckG = truckModel(), flameG = fireModel(), fireV = { s: null, i: -1, top: new THREE.Vector3(), k: 0 }; truckG.visible = flameG.visible = false; scene.add(truckG, flameG, jet); truckG.traverse(o => { if (o.isMesh) o.userData.pick = { site: 'fire' }; });
function fireTick(t, dt) {
  const f = IN || MN ? null : fireNow(); if (!f) { if (!IN && !MN) truckG.visible = flameG.visible = false; jet.visible = false; return; }
  const i = f.on ? S.plots.findIndex(p => p?.owner === NEIGHBORS[f.w].id) : -1, S0 = SITES.find(o => o.k === 'fire'); truckG.visible = true;
  if (f.prize != null && fireV.ask !== f.prize) { fireV.ask = f.prize; const r = act.fireThanks(); if (typeof r !== 'string') { UI.toast(`🚒 ${tr('Пожар потушен!')} +${UI.coin(r.coins)}`, 'big'); H.emo = { k: 'clap', t: T }; } }
  if (i >= 0) {
    if (fireV.i !== i || fireV.s !== f.s) { const it = S.plots[i].items.find(q => q.type === 'house'), o = it && views[i]?.objs.get(it.id)?.o; if (!o) return; o.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(o); fireV.i = i; fireV.s = f.s; fireV.k = 1; b.getCenter(fireV.top); fireV.top.y = b.max.y - 1.35; fireV.top.z += PLOTS[i].f * 1.3; flameG.position.copy(fireV.top); flameG.traverse(m => { if (m.isMesh) m.userData.pick = { burn: 1 }; }); UI.toast(`🚒 ${tr('Пожар')}: ${tr(NEIGHBORS[f.w].name)}`, 'big'); }
    fireV.k += (1 - f.n / FIRE_NEED * .8 - fireV.k) * Math.min(1, dt * 3); const g = gateOut(i), q = PLOTS[i].f; truckG.position.set(g.x + 4.6, 0, g.z + q * 1.7); truckG.rotation.y = 0;
  } else { fireV.i = -1; fireV.k = Math.max(0, fireV.k - dt * .5); truckG.position.set(S0.x - 2.9, 0, S0.z + 2.6); truckG.rotation.y = -Math.PI / 2; }
  flameG.visible = fireV.k > .01; if (flameG.visible) flameG.userData.tick(t, fireV.k); truckG.userData.tick(t, i >= 0);
  jet.visible = H.job?.kind === 'douse' && !H.path?.length; if (jet.visible) { const P = hero.root.position, r = hero.root.rotation.y; jetTick(t, jv.set(P.x + Math.sin(r) * .7, 1.15, P.z + Math.cos(r) * .7), fireV.top); }
}
const jv = new THREE.Vector3();
const cafeG = cafeModel(canvasTex(512, 122, c => { c.fillStyle = '#8a4a2e'; c.fillRect(0, 0, 512, 122); c.strokeStyle = '#ffdf9a'; c.lineWidth = 7; c.strokeRect(8, 8, 496, 106); c.fillStyle = '#fff4d8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 76px "Nunito Variable", Nunito, sans-serif'; c.fillText('☕ ' + tr('Кафе'), 256, 66); }));
cafeG.position.set(CAFE.x, 0, CAFE.z); scene.add(cafeG);
pierG.position.set(PIER.x, 0, PIER.z); scene.add(pierG); let shipG = null, shipIn = null;
const SHIP_Z = PIER.z + 3.05, SHIP_MID = (RIVER.z0 + RIVER.z1) / 2;
function shipTick(t) {
  const ms = nowMs(), P = IN || MN ? null : shipAt(ms, PIER.x + .4, SHIP_Z, SHIP_MID), on = docked(ms);
  if (P && !shipG) { shipG = shipModel(); scene.add(shipG); } if (shipG) { shipG.visible = !!P; if (P) { shipG.position.set(P.x, 0, P.z); shipG.rotation.set(0, P.ry, 0); shipPose(shipG, t, P.move); } }
  if (shipIn !== null && on && !shipIn) UI.toast('⛴️ ' + tr('Теплоход у причала!'), 'big'); shipIn = on;
}
// ---------- железная дорога ----------
const railG = RL.stationModel(canvasTex(512, 96, c => { c.fillStyle = '#24466f'; c.fillRect(0, 0, 512, 96); c.strokeStyle = '#fbf3e0'; c.lineWidth = 6; c.strokeRect(7, 7, 498, 82); c.fillStyle = '#fbf3e0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 56px Nunito, sans-serif'; c.fillText(tr('САДОВАЯ'), 256, 52, 460); }));
railG.position.set(RAIL.x, 0, RAIL.z); const railRoad = RL.rails(400); railRoad.position.z = RAIL.z; scene.add(railG, railRoad); let trainG = null, wagBack = null;
function railTick(t, dt) {
  const ms = nowMs(), out = !IN && !MN, P = out ? trainAt(ms, RAIL.x) : null; if (IN?.town) { RL.trainPose(IN.room.train, 0, 0, t); if (Math.random() < dt * 22) { const a = Math.random() * 6.28; drop(ROOM.RX + Math.cos(a) * .75, 1.95, ROOM.RZ + Math.sin(a) * .75); } for (const f of IN.folk) { RL.folkTick(f, dt); if (!stepWalker(f, dt, 1.9)) { for (const l of [...f.p.legs, ...f.p.arms]) l.rotation.x *= .8; } } }
  if (P && !trainG) { trainG = RL.trainModel(); trainG.position.z = RAIL.z; scene.add(trainG); } if (trainG) { trainG.visible = !!P; if (P) { trainG.position.x = P.x; RL.trainPose(trainG, P.x, P.move, t); const r = runOf(ms), W = S.rl?.w || []; trainG.userData.loads.forEach((l, j) => l.visible = !!W[j] && W[j].r === r); } }
  const M = railG.userData.man, w = P && Math.sin(t * .6) > .1; M.arms[1].rotation.x += ((w ? -2.7 : -.05) - M.arms[1].rotation.x) * Math.min(1, dt * 8); M.arms[1].rotation.z = w ? Math.sin(t * 7) * .3 : 0;
  if (P?.move) { const q = hero.root.position; if (Math.abs(q.z - RAIL.z) < 1.35 && q.x > P.x - 17 && q.x < P.x + 13.5) { q.z = RAIL.z + (q.z >= RAIL.z ? 1.6 : -1.6); H.path = []; } } // поезд идёт — с путей
  const n = (S.rl?.w || []).filter(q => q && ms >= backAt(q.r)).length; if (wagBack !== null && n > wagBack) UI.toast('🚂 ' + tr('Вагон вернулся с выручкой!'), 'big'); wagBack = n;
}
function goTown() { // билет, дорога за окном, площадь городка
  if (IN || MN) return; const r = act.railTrip(); if (typeof r === 'string') return UI.toast(r, 'bad'); UI.close(); standUp(H); H.queue.length = 0; H.job = null; H.path = []; if (build) setBuild(false); UI.ride(enterTown);
}
function enterTown() {
  if (IN || MN) return; const signs = {}; for (const k in SHOPS) signs[k] = canvasTex(512, 64, c => { c.fillStyle = '#fff3d6'; c.fillRect(0, 0, 512, 64); c.fillStyle = '#4a3524'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 46px Nunito, sans-serif'; c.fillText(tr(SHOPS[k].name).toUpperCase(), 256, 35, 490); });
  const room = RL.townRoom(signs), furn = new THREE.Group(), P = hero.root.position, folk = RL.townFolk(); for (const f of folk) furn.add(f.p.root); scene.add(room.group, furn);
  IN = { town: true, pi: -1, room, furn, folk, objs: new Map(), floor: 0, back: { x: RAIL.x, z: RAIL.z + 2.6 }, view: { tx: RAIL.x, tz: RAIL.z + 3, dist: view.dist } };
  NAV.buildRoom(room.bounds, room.obs); P.set(room.door.x, 0, room.door.z); turn(hero.root, Math.PI, 1); view.tx = cur.tx = ROOM.RX; view.tz = cur.tz = ROOM.RZ - 2.6; view.dist = cur.dist = 34; view.yaw = cur.yaw = 0; UI.inside(true, null, '🚂 ' + tr('В посёлок')); UI.toast('🚂 ' + tr('Городок'));
}
const pickTown = () => { for (const h of ray.intersectObjects(IN.room.group.children, true)) { const p = h.object.userData.pick; if (p?.shop || p?.wish || p?.rail) return p; } return null; };
function townClick() {
  const p = pickTown(); UI.close(); if (!p) return false; if (p.rail) { UI.leave(); return; }
  const [x, z] = p.shop ? RL.SHOP_AT[p.shop] : RL.WISH_AT, path = NAV.findPath(hero.root.position, { x: ROOM.RX + x, z: ROOM.RZ + z }); if (!path) return UI.toast('Туда не пройти', 'bad'); walkTo(path); H.job = { kind: 'town', pi: -19, id: p.shop || 'wish' };
}
function townAt(k) {
  turn(hero.root, Math.PI, 1); if (k !== 'wish') return UI.open('town', null, null, k); const r = act.townWish(), P = hero.root.position; if (typeof r === 'string') return UI.toast(r, 'bad');
  drop(P.x, 1, P.z - 1.2); drop(P.x + .1, 1.1, P.z - 1.3); ripple(scene, P.x, P.z - 1.5, .6); H.emo = { k: 'love', t: T }; UI.floater({ x: P.x, y: 2.4, z: P.z }, `🪙 → ${BUFFS[r.k].icon} ${BUFFS[r.k].text} · ${r.min} ${tr('мин')}`, 'plant');
}
// ---------- праздники круглый год ----------
let festG = null, festSky = 0;
function festSync() {
  if (IN || MN) return; const F = festAt(nowMs()), key = F ? F.y : '';
  if ((festG?.key || '') !== key) {
    if (festG) { if (H.seat?.pose === 'fest') standUp(H); scene.remove(festG.g, festG.gates, festG.finds); festG.g.traverse(o => { if (o.isMesh && !o.parent.userData.legs) o.geometry.dispose(); }); festG = null; }
    if (F) { const g = FS.festField(F.k, FESTS[F.k].icon); g.position.set(RINK.x, 0, RINK.z); festG = { g, key, k: F.k, gates: new THREE.Group(), finds: new THREE.Group(), own: '', day: -1 }; scene.add(g, festG.gates, festG.finds); if (festNow().d !== S.fe?.d) UI.toast(`${FESTS[F.k].icon} ${tr(FESTS[F.k].name)}!`, 'big'); }
  }
  if (!festG) return; festG.F = F;
  const own = S.plots.map((p, i) => p?.owner && p.owner !== 'town' && !PLOTS[i].off ? i : '').join(); // украшения у калиток
  if (own !== festG.own) { festG.own = own; festG.gates.clear(); S.plots.forEach((p, i) => { if (!p?.owner || p.owner === 'town' || PLOTS[i].off) return; const o = FS.gateDecor(F.k, i), w = toWorld(i, -1.55, PD / 2 + .42); o.position.set(w.x, 0, w.z); o.rotation.y = PLOTS[i].f > 0 ? 0 : Math.PI; festG.gates.add(o); }); }
  if (F.i !== festG.day) { festG.day = F.i; festG.finds.clear(); festG.at = festSpots(nowMs()); festG.at.forEach(([x, z], i) => { const o = FS.findModel(F.k, i); tag(o, { festf: i }); o.position.set(x, .6, z); festG.finds.add(o); }); }
}
function festGot(r, p, icon = FESTS[festG?.k]?.icon) {
  if (typeof r === 'string') return UI.toast(r, 'bad'); UI.floater(p, `${icon} +${r.k}${r.coins ? ` &nbsp;+${money(r.coins)}` : ''}${r.d ? ` &nbsp;${RES[r.d].icon} ×2 → 🏠` : ''}`, 'plant'); if (r.all) { pop(p.x, 1.2, p.z); UI.toast(`${FESTS[festG.k].find[0]} 10/10!`, 'big'); }
  if (r.gift) { const d = WEAR[r.gift] || PETS[r.gift] || FURN[r.gift]; pop(p.x, 1.2, p.z); UI.toast(`🎁 ${d.icon} ${tr(d.name)}!`, 'big'); }
}
function festAct(k) { // дошёл до стола, забавы или щита
  if (!festG || k === 'sign') return UI.open('fest'); const P = hero.root.position, p = { x: P.x, y: 2.2, z: P.z };
  if (k === 'treat') { if (festNow().t) return UI.open('fest'); H.emo = { k: 'love', t: T }; return festGot(act.festTreat(), p); }
  if (festNow().f >= FUNS) { UI.toast('На сегодня хватит — приходите завтра'); return UI.open('fest'); }
  H.path = []; H.seat = { pi: 'fest', id: 0, n: 0, t: 0, pose: 'fest', k: festG.k, back: { x: RINK.x + FS.FUN_AT[0], z: RINK.z + FS.FUN_AT[1] } }; festG.g.userData.n = festNow().f;
}
function festPlay(dt) { // забава: лезет на столб, катает яйца, пускает салют, варит зелье
  if (!festPose(H, H.seat, dt)) return; standUp(H); for (const l of [...hero.arms, ...hero.legs]) l.rotation.set(0, 0, 0); festGot(act.festFun(), { x: RINK.x, y: 2.3, z: RINK.z + 1.7 }); H.emo = { k: 'love', t: T };
}
function festPose(w, s, dt) { // true — забава кончилась
  const a = s.t, t = s.t += dt, R = w.p.root, [A, B] = w.p.arms, [L, Q] = w.p.legs; turn(R, Math.PI, dt);
  if (s.k === 'pancake') {
    const up = Math.min(1, t / 2.6), dn = Math.max(0, Math.min(1, (t - 3.5) / .8)), y = (up * up * (3 - 2 * up)) * 3.3 * (1 - dn * dn), on = t < 2.6; R.position.set(RINK.x, y, RINK.z - .28); const w = Math.sin(t * 9);
    A.rotation.x = on ? -2.6 + w * .35 : dn ? -1.9 : -1.9; B.rotation.x = on ? -2.6 - w * .35 : dn ? -1.9 : -3 + Math.sin(t * 14) * .2; L.rotation.x = -.9 + (on ? w * .3 : 0); Q.rotation.x = -.9 - (on ? w * .3 : 0); if (a < 2.7 && t >= 2.7) pop(RINK.x, 5, RINK.z - .6);
  } else {
    const thr = s.k === 'halloween' ? Math.sin(Math.min(1, t / .8) * Math.PI) : 0; A.rotation.x = B.rotation.x = t > 1.6 ? -2.8 + Math.sin(t * 12) * .2 : -.4 - thr * 1.4;
    if (s.k === 'village') for (const q of [.3, .75, 1.1, 1.5, 1.8]) if (a < q && t >= q) FS.rocket(scene, RINK.x - 1 + q * 1.1, RINK.z - .8, 7);
    if (s.k === 'halloween' && a < .8 && t >= .8) pop(RINK.x, 1.6, RINK.z - .8, true);
  }
  return t >= 4.3;
}
function festTick(dt, t) {
  FS.rocketsTick(scene, dt); if (!festG || IN || MN) return; const ms = nowMs(), e = festNow(), P = hero.root.position; if (!e) return;
  FS.fieldTick(festG.g, t, H.seat?.pose === 'fest' ? H.seat.t : [...others.values()].find(o => o.fs)?.fs.t ?? null, effigyOn(festG.F, hourAt(ms)), SKY.night);
  festG.finds.children.forEach((o, i) => { o.visible = !(e.h >> i & 1); if (!o.visible) return; o.position.y = .62 + Math.sin(t * 2 + i) * .08; o.rotation.y = t * 1.4 + i; if (Math.hypot(o.position.x - P.x, o.position.z - P.z) < .8) festGot(act.festFind(i), { x: o.position.x, y: 1.9, z: o.position.z }, FESTS[festG.k].find[0]); });
  if (festG.k === 'village' && SKY.night > .35 && (festSky -= dt) < 0) { festSky = .7 + Math.random() * 1.6; const near = Math.random() < .6; FS.rocket(scene, (near ? cur.tx : RINK.x) + (Math.random() - .5) * 22, (near ? cur.tz : RINK.z) - 6 + Math.random() * 6, 7); }
}
const spade = TR.shovel();
function holdAxe() { hero.arms[1].add(nozzle); hero.arms[1].add(spade); spade.position.set(0, -.45, 0); spade.rotation.set(Math.PI / 2 - .5, 0, 0); hero.arms[1].add(can); can.position.set(0, -.5, .05); can.rotation.set(1.5, 0, 0); for (const t of [axe, pickaxe, hammer]) { hero.arms[1].add(t); t.position.set(0, -.45, 0); t.rotation.set(Math.PI / 2, 0, 0); } hero.arms[1].add(rod); rod.position.set(0, -.45, 0); rod.rotation.set(-1.05, 0, 0); }
holdAxe();
bus.addEventListener('wear', () => { dressHero(); holdAxe(); });
scene.add(hero.root);
{ const c = cellPos(GATE.x, GATE.z - 2), w = toWorld(HOME, c.x, c.z); hero.root.position.set(w.x, 0, w.z); hero.root.rotation.y = home.f > 0 ? 0 : Math.PI; }
const H = { p: hero, path: [], job: null, queue: [], work: 0, walk: 0, speed: 1, seat: null };
let T = 0, mapT = 0;
const npcs = NEIGHBORS.map(n => {
  const p = M.person({ ...n.look, skin: '#f0c8a4' }); scene.add(p.root);
  const c = cellPos(GATE.x, GATE.z - 1), w = toWorld(n.plot, c.x, c.z); p.root.position.set(w.x, 0, w.z);
  tag(p.root, { npc: n.id });
  return { p, n, path: [], wait: 1 + Math.random() * 4, walk: 0, speed: .55 };
});
const DIR8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function blocked(pi, ignoreId) {
  const b = new Uint8Array(COLS * ROWS);
  for (const it of S.plots[pi].items) {
    if (it.id === ignoreId || def(it).path) continue;
    const [w, d] = fp(it.type, it.r);
    for (let x = it.x; x < it.x + w; x++) for (let z = it.z; z < it.z + d; z++) b[x * ROWS + z] = 1;
  }
  return b;
}
function bfs(pi, start, goal, ignoreId) {
  const b = blocked(pi, ignoreId), prev = new Int32Array(COLS * ROWS).fill(-2), id = (x, z) => x * ROWS + z;
  const s = id(start.x, start.z); prev[s] = -1; const q = [s];
  for (let h = 0; h < q.length; h++) {
    const c = q[h], cx = Math.floor(c / ROWS), cz = c % ROWS;
    if (goal(cx, cz, b)) { const out = []; for (let k = c; k !== -1; k = prev[k]) out.push({ x: Math.floor(k / ROWS), z: k % ROWS }); return out.reverse(); }
    for (const [dx, dz] of DIR8) {
      const nx = cx + dx, nz = cz + dz; if (nx < 0 || nz < 0 || nx >= COLS || nz >= ROWS) continue;
      const n = id(nx, nz); if (prev[n] !== -2 || b[n]) continue;
      if (dx && dz && (b[id(cx + dx, cz)] || b[id(cx, cz + dz)])) continue;
      prev[n] = c; q.push(n);
    }
  }
  return null;
}
// цель — клетка рядом с предметом
const nearItem = it => { const [w, d] = fp(it.type, it.r); return (x, z, b) => !b[x * ROWS + z] && x >= it.x - 1 && x <= it.x + w && z >= it.z - 1 && z <= it.z + d && !(x >= it.x && x < it.x + w && z >= it.z && z < it.z + d) && (x >= it.x && x < it.x + w || z >= it.z && z < it.z + d); };
const atCell = c => (x, z, b) => x === c.x && z === c.z || (b[c.x * ROWS + c.z] && Math.abs(x - c.x) <= 1 && Math.abs(z - c.z) <= 1 && !b[x * ROWS + z]);
const clampC = c => ({ x: Math.min(COLS - 1, Math.max(0, c.x)), z: Math.min(ROWS - 1, Math.max(0, c.z)) });
const cw = (i, c) => { const p = cellPos(c.x, c.z); return toWorld(i, p.x, p.z); };
const streetPath = (a, b) => netPath(a, b); // по тротуарам, дорожкам и переходам
// маршрут от точки from до участка pi (goal — условие на клетку) или до точки на улице (pi = -1, to)
function route(from, pi, goal, ignoreId, to) {
  const pts = [], fp0 = plotAt(from.x, from.z);
  const startCell = i => clampC(cellAt(i, from.x, from.z));
  const add = (i, path) => path && path.slice(1).forEach(c => pts.push(cw(i, c)));
  if (fp0 >= 0 && fp0 === pi) { add(pi, bfs(pi, startCell(pi), goal, ignoreId)); return pts; }
  let a = from;
  if (fp0 >= 0) { add(fp0, bfs(fp0, startCell(fp0), (x, z) => x === GATE.x && z === GATE.z)); pts.push(gateIn(fp0)); a = gateOut(fp0); pts.push(a); }
  if (pi < 0) { pts.push(...streetPath(a, to)); return pts; }
  pts.push(...streetPath(a, gateOut(pi)), gateIn(pi));
  add(pi, bfs(pi, GATE, goal, ignoreId));
  return pts;
}
const onPath = p => { const i = plotAt(p.x, p.z); if (i < 0) return true; const c = cellAt(i, p.x, p.z); return S.plots[i].items.some(it => def(it).path && it.x === c.x && it.z === c.z); };
// за столиком кафе: сидит и прихлёбывает
const cafeTaken = () => new Set([...npcs.filter(n => n.on?.sit != null).map(n => n.on.sit), ...(H.seat?.pose === 'cafe' ? [H.seat.id] : [])]);
function cafeSit(w, i, t) {
  const [x, z, r] = CHAIRS[i], p = w.p || hero, q = (t + i * 1.9) % 7, sip = q < 1.8 ? Math.sin(q / 1.8 * Math.PI) : 0; p.root.position.set(CAFE.x + x, .07, CAFE.z + z); p.root.rotation.y = r; p.body.rotation.x = .04; p.body.position.y = 0;
  for (const l of p.legs) l.rotation.x = -1.45; p.arms[0].rotation.x = -.7; p.arms[1].rotation.x = -.75 - sip * 1.35;
}
function cafeOff(n) { if (n.on?.sit == null) return; n.p.root.position.y = 0; n.p.body.rotation.x = 0; for (const l of [...n.p.legs, ...n.p.arms]) l.rotation.x = 0; }
function A_fire(look) { if (IN || MN) return UI.toast(IN ? 'Сначала выйдите из дома' : 'Сначала выйдите из шахты', 'bad'); if (fireV.i < 0) return; UI.close(); const P = PLOTS[fireV.i]; if (look) { view.tx = P.x; view.tz = P.z; view.dist = Math.max(20, Math.min(view.dist, 26)); } walkTo([]); queueJob({ kind: 'douse', pi: -21, id: 0 }); }
function stepWalker(w, dt, base) {
  const P = w.p.root.position, t = w.path[0];
  if (!t) return false;
  const dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz), sp = base * (onPath(P) ? 1.35 : 1) * w.speed;
  if (d < sp * dt) { P.x = t.x; P.z = t.z; w.path.shift(); } else { P.x += dx / d * sp * dt; P.z += dz / d * sp * dt; }
  P.y = groundY(P.x, P.z); // по мостику — вверх и вниз
  if (d > .01) turn(w.p.root, Math.atan2(dx, dz), dt);
  w.walk += dt * sp * 2.4;
  const s = Math.sin(w.walk);
  w.p.legs[0].rotation.x = s * .6; w.p.legs[1].rotation.x = -s * .6; w.p.arms[0].rotation.x = -s * .5; w.p.arms[1].rotation.x = s * .5;
  w.p.body.position.y = Math.abs(Math.cos(w.walk)) * .05;
  return true;
}
function turn(o, a, dt) { let d = a - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * 12); }
// ---------- велосипед ----------
// по улице едет, если впереди хотя бы 5 м; у калитки и у дела слезает, велосипед ждёт рядом
const bikeLight = () => { const g = new THREE.Group(), l = headlight(); g.rotation.y = -Math.PI / 2; l.scale.set(3.2, 1, 1.7); l.position.set(2.2, .14, 0); g.add(l); return g; };
const newBike = (c, t) => { const g = BK.bikeModel(c, t); g.userData.light = bikeLight(); g.add(g.userData.light); g.traverse(o => { if (o.isMesh) o.userData.pick = { bike: 1 }; }); return g; };
const bagFill = () => bagCount() / bagCap();
function streetLeft(w) { let a = w.p.root.position, s = 0; for (const q of w.path) { if (plotAt(q.x, q.z) >= 0) break; s += Math.hypot(q.x - a.x, q.z - a.z); if (s > 6) break; a = q; } return s; }
function mount(w) { w.riding = true; w.ph = 0; w.cy = w.p.root.rotation.y; const g = w.bike; g.removeFromParent(); g.scale.setScalar(1); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.userData.stand.visible = false; g.userData.light.visible = true; w.p.root.add(g); }
function dismount(w) { w.riding = false; w.p.body.position.set(0, 0, 0); w.p.body.rotation.set(0, 0, 0); for (const l of [...w.p.legs, ...w.p.arms]) l.rotation.set(0, 0, 0); w.bike?.removeFromParent(); }
function parkBike(x, z, ry) { const g = H.bike, U = g.userData; g.scale.setScalar(.82); g.position.set(x, groundY(x, z), z); g.rotation.set(0, ry, U.cart ? 0 : .1); U.stand.visible = true; U.light.visible = false; if (U.cart) U.cart.rotation.y = 0; scene.add(g); }
function parkHome() { const w = toWorld(HOME, -2.9, PD / 2 + .45); parkBike(w.x, w.z, home.f > 0 ? Math.PI / 2 : -Math.PI / 2); }
function ridePedal(w, dt, moved) { // поза: ноги крутят педали, руки на руле
  w.ph += dt * (moved > .001 ? 8 : 0); const s = Math.sin(w.ph) * .36, B = w.p.body, U = w.bike.userData, ry = w.p.root.rotation.y; B.position.set(0, .27 + Math.abs(Math.cos(w.ph)) * .015, -.24); B.rotation.set(.16, 0, Math.sin(w.ph) * .025);
  w.p.legs[0].rotation.set(-.42 + s, 0, 0); w.p.legs[1].rotation.set(-.42 - s, 0, 0); if (w.emo?.k !== 'throw') w.p.arms[1].rotation.set(-1.12, 0, 0); w.p.arms[0].rotation.set(-1.12, 0, 0); BK.roll(w.bike, moved, w.ph);
  if (U.cart) { let d = ry - w.cy; d = Math.atan2(Math.sin(d), Math.cos(d)); w.cy += d * Math.min(1, dt * 5); U.cart.rotation.y = Math.max(-1, Math.min(1, -d)); }
}
let bikeSig = '', rideCam = null;
function bikeStep(dt) { // до хода героя: сесть или слезть
  const b = S.bk, sig = b ? b.c + b.t : ''; if (sig !== bikeSig) { bikeSig = sig; const old = H.bike, at = old && !H.riding && { x: old.position.x, z: old.position.z, r: old.rotation.y }; if (H.riding) dismount(H); old?.removeFromParent(); H.bike = b ? newBike(b.c, b.t) : null; if (b) { if (at) parkBike(at.x, at.z, at.r); else parkHome(); } }
  if (!b) return; const P = hero.root.position, ok = b.on && !IN && !MN && !H.seat && !F && !(H.work > 0) && H.path.length > 0 && plotAt(P.x, P.z) < 0 && !onIce(P), go = ok && (H.riding ? true : streetLeft(H) > 5);
  if (go && !H.riding) { mount(H); rideCam = Math.hypot(view.tx - P.x, view.tz - P.z) < Math.max(12, view.dist * .5) ? { x: view.tx, z: view.tz } : null; }
  if (!go && H.riding) { dismount(H); const q = H.bp; parkBike(q.x + Math.cos(q.r) * .7 - Math.sin(q.r) * .7, q.z - Math.sin(q.r) * .7 - Math.cos(q.r) * .7, q.r); }
  if (H.bike.userData.cart) BK.cargoShow(H.bike, bagFill());
}
function bikeMove(dt, x, z) { // после хода: педали, камера едет следом, пока её не трогают
  if (!H.riding) return; const P = hero.root.position, dx = P.x - x, dz = P.z - z; ridePedal(H, dt, Math.hypot(dx, dz)); H.bp = { x: P.x, z: P.z, r: hero.root.rotation.y };
  if (!rideCam) return; if (Math.hypot(view.tx - rideCam.x, view.tz - rideCam.z) > .6) { rideCam = null; return; } view.tx += dx; view.tz += dz; rideCam = { x: view.tx, z: view.tz };
}
function otherBike(o, dt, moved) { // другой игрок на велосипеде
  const P = o.p.root.position, b = o.bk, sig = b ? b.c + b.t : ''; if (sig !== (o.bsig || '')) { if (o.riding) dismount(o); o.bsig = sig; o.bike = b ? newBike(b.c, b.t) : null; if (b?.t) BK.cargoShow(o.bike, .4); }
  o.bt = o.path.length ? 1.2 : (o.bt || 0) - dt; const go = b && P.z > -1000 && !(o.do && !o.path.length) && plotAt(P.x, P.z) < 0 && !onIce(P) && (o.riding ? o.bt > 0 : streetLeft(o) > 2);
  if (go && !o.riding) mount(o); if (!go && o.riding) dismount(o); if (o.riding) ridePedal(o, dt, moved);
}
// ---------- жесты ----------
// w.emo = { k, t — когда начат }; поза накладывается поверх покоя, движение её прерывает
function emoPose(w, still) {
  const E = w.emo; if (!E) return;
  const a = T - E.t, D = E.k === 'throw' ? .75 : EMOTES[E.k][1], [L, R] = w.p.arms, B = w.p.body;
  if (a < 0) return;
  if (E.k === 'throw') { if (a > D) { w.emo = null; R.rotation.x = 0; return; } R.rotation.x = a < .28 ? -a / .28 * 3 : -3 + Math.min(1, (a - .28) / .2) * 2.6; return; } // бросок снежка — и на ходу
  if (a > D || !still) { w.emo = null; L.rotation.z = R.rotation.z = 0; B.rotation.set(0, 0, 0); B.position.y = 0; return; }
  const q = Math.min(1, a * 5, (D - a) * 5), s = Math.sin(a * 9); // плавно начать и закончить
  if (E.k === 'wave') { R.rotation.z = q * (2.55 + s * .35); R.rotation.x = 0; }
  else if (E.k === 'love') { R.rotation.z = q * 2.75; L.rotation.z = -q * 2.75; B.rotation.z = Math.sin(a * 5) * .08 * q; }
  else if (E.k === 'clap') { const c = Math.abs(Math.sin(a * 11)) * .35; L.rotation.x = R.rotation.x = -1.45 * q; L.rotation.z = q * (.5 - c); R.rotation.z = -q * (.5 - c); }
  else if (E.k === 'laugh') { B.rotation.x = -.16 * q; B.position.y = Math.abs(Math.sin(a * 14)) * .04 * q; L.rotation.x = R.rotation.x = -.75 * q; L.rotation.z = .35 * q; R.rotation.z = -.35 * q; }
  else if (E.k === 'bow') { B.rotation.x = Math.sin(Math.min(1, a / D) * Math.PI) * .75; }
  else { B.rotation.y = Math.sin(a * 4.5) * .55 * q; B.position.y = Math.abs(s) * .1 * q; R.rotation.z = q * (1.5 + Math.sin(a * 4.5) * 1.1); L.rotation.z = -q * (1.5 - Math.sin(a * 4.5) * 1.1); w.p.legs[0].rotation.x = s * .35 * q; w.p.legs[1].rotation.x = -s * .35 * q; }
}
function heroEmote(k) {
  H.emo = { k, t: T }; bubble('me', EMOTES[k][0], EMOTES[k][1], true);
  if (k === 'wave' && !IN && !MN) for (const n of npcs) { // соседи машут в ответ
    const P = hero.root.position, N = n.p.root.position; if (n.seat || n.hid || n.fun || Math.hypot(P.x - N.x, P.z - N.z) > 8) continue;
    if (!n.on) { n.path = []; n.go = n.dest = null; } n.wait = 4; n.look = 3.5; n.emo = { k, t: T + .7 + Math.random() * .5 }; setTimeout(() => bubble(n, '👋', 2.5, true), 700);
  }
}
// облачка над головой: ключ — 'me', номер игрока или сосед-житель
const says = new Map();
function bubble(key, text, sec = 7, big = false) {
  let b = says.get(key); if (!b) { const el = document.createElement('div'); document.getElementById('floaters').appendChild(el); says.set(key, b = { el }); }
  b.el.className = 'say' + (big ? ' big' : ''); b.el.textContent = text; b.end = T + sec;
}
function saysTick() {
  for (const [key, b] of says) {
    const p = key === 'me' ? hero : typeof key === 'number' ? others.get(key)?.p : key.p;
    if (!p || T > b.end) { b.el.remove(); says.delete(key); continue; }
    const P = p.root.position, s = project(P.x, P.y + (key === 'me' ? 2 : 2.65), P.z), off = s.x < -50 || s.x > innerWidth + 50 || s.y < 0 || s.y > innerHeight + 50 || (!!IN && key !== 'me');
    b.el.style.display = off ? 'none' : ''; b.el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
  }
}
bus.addEventListener('chat', e => { for (const m of e.detail) if (!CHAT.isHidden(m.u)) bubble(m.u === (NET.ME.id || 1) ? 'me' : m.u, m.x, 5 + m.x.length * .05); });
function idle(w, dt) { for (const l of [...w.p.legs, ...w.p.arms]) l.rotation.x *= Math.max(0, 1 - dt * 10); w.p.body.position.y *= .8; }

// ---------- места: скамейка, бассейн, купель ----------
// [x, y сиденья, z, поворот сидящего]; lie — где лежат
const SEATS = {
  bench: { slots: [[-.42, .43, .02, 0], [.42, .43, .02, 0]] },
  swing: { slots: [[0, .57, 0, 0]], swing: true },
  pool: { slots: [0, 1, 2].map(i => { const a = i * 2.094 + .5; return [Math.sin(a) * .42, .1, Math.cos(a) * .42, a + Math.PI]; }), lie: [[-.38, .48, .62, 0], [0, .48, .62, 0], [.38, .48, .62, 0]] },
  bathhouse: { slots: [[-.72, .76, -.9, 0], [-.08, .76, -.9, 0]], steam: true },
  japan: { slots: [[-1.12, .2, -.12, Math.PI / 2]], zen: true },
  treehouse: { slots: [[-.55, 1.89, .82, 0], [-.05, 1.89, .82, 0]], spy: true },
  kupel: { slots: [[-.3, .5, .06, Math.PI / 2], [.3, .5, .06, -Math.PI / 2]], lie: [[.6, 1.02, -.2, Math.PI / 2], [.6, 1.02, .2, Math.PI / 2]] },
};
const seated = new Map(), skey = (pi, id) => pi + ':' + id;
// сиденья на участках и мебель в доме (pi === 'home')
const seatIt = (pi, id) => pi === 'home' ? S.home?.items.find(o => o.id === id) : item(pi, id);
const seatO = (pi, id) => pi === 'home' ? IN?.objs.get(id)?.o : views[pi]?.objs.get(id)?.o;
const seatDef = it => it && (SEATS[it.type] || ROOM.FURN_SEATS[it.type]);
function seatInfo(pi, id) { const it = seatIt(pi, id), s = seatDef(it); if (!s) return null; const a = seated.get(skey(pi, id)) || []; return { used: a.filter(Boolean).length, cap: s.slots.length, me: a.includes(H) }; }
function sitDown(w, pi, id, pose, slot) {
  const it = seatIt(pi, id), s = seatDef(it); if (!s) return false;
  const k = skey(pi, id), a = seated.get(k) || [], n = s.slots[slot] && !a[slot] ? slot : s.slots.findIndex((_, i) => !a[i]); if (n < 0) return false;
  a[n] = w; seated.set(k, a); w.seat = { pi, id, n, t: 0, pose: s.steam ? 'steam' : s.zen ? 'zen' : s.spy ? 'spy' : s.swing ? 'swing' : s.bed ? 'sleep' : s.lie ? pose : 'sit', back: { x: w.p.root.position.x, z: w.p.root.position.z } }; w.path = [];
  return true;
}
const propOf = (w, k) => w === H ? AL[k] : (w.props ??= {})[k] ??= AL[k].clone();
function standUp(w) {
  if (!w.seat) return;
  const a = seated.get(skey(w.seat.pi, w.seat.id)); if (a) a[w.seat.n] = null;
  { const o = seatO(w.seat.pi, w.seat.id); if (o && w.seat.pose === 'steam' && !a?.some(Boolean)) AL.openBath(o, false); if (o && w.seat.pose === 'zen') AL.petals(o, false); for (const k of ['spyglass', 'broom']) if (w === H || w.props?.[k]) propOf(w, k).removeFromParent(); for (const l of w.p.legs) l.rotation.set(0, 0, 0); }
  if (w.seat.pose === 'hill') rideOff(w);
  const sw = seatO(w.seat.pi, w.seat.id)?.userData.swingSeat; if (sw) sw.rotation.x = 0;
  w.p.root.position.set(w.seat.back.x, 0, w.seat.back.z); w.p.body.rotation.set(0, 0, 0); w.p.body.position.set(0, 0, 0); w.seat = null;
}
const sv = new THREE.Vector3();
function seatPose(w, t) {
  const s = w.seat, o = seatO(s.pi, s.id), it = seatIt(s.pi, s.id), sd = seatDef(it);
  if (!o || !it || !sd) return standUp(w);
  const lie = s.pose === 'lie', [lx, ly, lz, tn] = (lie ? sd.lie : sd.slots)[s.n];
  const R = w.p.root, B = w.p.body, L = w.p.legs, A = w.p.arms;
  sv.set(lx, ly, lz); o.updateWorldMatrix(true, false); sv.applyMatrix4(o.matrixWorld);
  const yaw = o.rotation.y + tn; R.rotation.y = yaw;
  if (s.pose === 'swing') { // качается: сиденье и человечек ходят вокруг перекладины
    const a = Math.sin(t * 2.3 + s.n) * .55, seat = o.userData.swingSeat; if (seat) seat.rotation.x = a;
    sv.set(0, 1.82 - 1.25 * Math.cos(a) + .03, -1.25 * Math.sin(a)); sv.applyMatrix4(o.matrixWorld);
    R.position.set(sv.x, sv.y - .51, sv.z); B.rotation.x = a; B.position.set(0, 0, 0);
    L[0].rotation.x = L[1].rotation.x = -1.45 - a * .6; A[0].rotation.x = A[1].rotation.x = -2.5; return;
  }
  if (s.pose === 'steam') { // парится: хлещет себя веником
    AL.openBath(o, true); AL.bathTick(o, t); { const b = propOf(w, 'broom'); if (b.parent !== A[1]) A[1].add(b); }
    B.rotation.x = .1; B.position.set(0, 0, 0); R.position.set(sv.x, sv.y - .51, sv.z); L[0].rotation.x = L[1].rotation.x = -1.35; A[0].rotation.x = -.5; A[1].rotation.x = -2.2 + Math.sin(t * 6) * .75; return;
  }
  if (s.pose === 'zen') { // медитирует, понемногу всплывая над камнями
    AL.petals(o, true, t); const up = Math.min(1, s.t / 5) * (.16 + Math.sin(t * 1.5) * .05); B.rotation.x = 0; B.position.set(0, 0, 0); R.position.set(sv.x, sv.y - .42 + up, sv.z);
    L.forEach((l, i) => l.rotation.set(-1.5, 0, i ? -.75 : .75)); A[0].rotation.x = A[1].rotation.x = -.6; return;
  }
  if (s.pose === 'spy') { // по лестнице наверх, потом смотрит в подзорную трубу
    const c = Math.min(1, s.t / 2), m = Math.min(1, Math.max(0, (s.t - 2) / .8)), F0 = Math.PI; B.rotation.x = 0; B.position.set(0, 0, 0);
    if (m < 1) sv.set(.75 + (lx - .75) * m, 1.89 * c, 1.66 - .3 * c - (1.36 - lz) * m); else sv.set(lx, ly, lz);
    sv.applyMatrix4(o.matrixWorld); R.position.copy(sv); const k = Math.sin(t * 9) * (m < 1 ? .6 : 0);
    if (m < 1) { R.rotation.y = o.rotation.y + F0; L[0].rotation.x = k - (c < 1 ? .4 : 0); L[1].rotation.x = -k - (c < 1 ? .4 : 0); A[0].rotation.x = (c < 1 ? -2 : 0) - k; A[1].rotation.x = (c < 1 ? -2 : 0) + k; return; }
    { const g = propOf(w, 'spyglass'); if (g.parent !== B) B.add(g); } R.rotation.y = yaw + Math.sin(t * .5) * .8; L[0].rotation.x = L[1].rotation.x = 0; A[0].rotation.x = A[1].rotation.x = -1.95; return;
  }
  if (s.pose === 'sleep') { // спит в кровати на спине, головой к изголовью
    R.position.set(sv.x, sv.y - .1, sv.z); B.rotation.x = -Math.PI / 2; B.position.set(0, Math.sin(t * 1.2) * .006, 0);
    L[0].rotation.x = L[1].rotation.x = 0; A[0].rotation.x = A[1].rotation.x = -.1; return;
  }
  if (lie) { // лежит на спине на воде, ногами вперёд
    R.position.set(sv.x, sv.y - .1 + Math.sin(t * 1.4 + s.n) * .015, sv.z); B.rotation.x = -Math.PI / 2; B.position.set(0, 0, 0);
    L[0].rotation.x = L[1].rotation.x = 0; A[0].rotation.x = -.15 + Math.sin(t * 1.3) * .12; A[1].rotation.x = -.15 - Math.sin(t * 1.3) * .12;
    return;
  }
  B.rotation.x = 0; B.position.set(0, 0, 0); R.position.set(sv.x, sv.y - .51, sv.z); L[0].rotation.x = L[1].rotation.x = -1.45;
  if (s.pose === 'sit') { A[0].rotation.x = A[1].rotation.x = -.35; return; }
  R.position.y += Math.sin(t * 2 + s.n * 2) * .018; // плещется
  A[0].rotation.x = -1.15 + Math.sin(t * 3.4 + s.n) * .55; A[1].rotation.x = -1.15 - Math.sin(t * 3.4 + s.n) * .55;
}
// отдых идёт: через пять секунд бани или сада — прибавка, наверху дома на дереве — метки над находками леса
let spyT = 0;
function relaxTick(dt) {
  const s = H.seat; if (!s) return; const was = s.t; s.t += dt;
  if (s.pose === 'spy' && was < 2.8 && s.t >= 2.8) { spyT = Date.now() + SPY; view.dist = ZMAX; syncBubbles(); UI.toast(`🔭 ${wildKinds(nowMs()).map(k => RES[k].icon).join(' ')}`, 'big'); }
  if ((s.pose === 'steam' || s.pose === 'zen') && was < 5 && s.t >= 5) { const r = act.relax(s.pi, s.id); if (typeof r === 'string') UI.toast(r, 'bad'); else cheerToast(s.pose === 'steam' ? '🧖' : '🧘', r); }
}
// все находки, что видны с дерева: для плана посёлка
const spyList = () => { if (spyT < Date.now()) return []; const L = []; for (const [i, o] of wildNow(nowMs())) { const q = forest.trees[i]; if (q && !q.gone && !q.blocked && S.fg?.[i] !== o.b) L.push([q.x, q.z, !!WILD[o.k].rare]); } return L; };
function cheerToast(icon, r) { if (r?.k) UI.toast(`${icon} ${BUFFS[r.k].icon} ${tr(BUFFS[r.k].name)} ${BUFFS[r.k].text} · ${r.min} ${tr('мин')}`, 'big'); }
function starDone(kind, r, key) {
  if (typeof r === 'string') return UI.toast(r, 'bad'); if (kind === 'fall') return cheerToast('🌠', r);
  if (r?.coins) UI.toast(`✨ ${tr(CONSTS[key].name)} +${money(r.coins)} · ⭐${r.xp}${r.all ? ' 🏆' : ''}`, 'big');
}
function goSit(pi, id, pose) {
  if (blockedFor(hero.root.position, pi)) return UI.toast('🔒 Калитка закрыта', 'bad');
  const i = seatInfo(pi, id); if (i && i.used >= i.cap && !i.me) return UI.toast('Все места заняты', 'bad');
  standUp(H); H.queue = [{ kind: 'sit', pi, id, pose }]; H.job = null; H.path = []; H.work = 0; UI.close();
}

// ---------- дела героя ----------
const same = (j, k) => k.tree != null ? j.tree === k.tree : j.pi === k.pi && j.id === k.id;
const queued = k => (H.job && same(H.job, k)) || H.queue.some(j => same(j, k));
// к дереву: по тротуарам до ближайшей точки, дальше напрямик; встаём в шаге от ствола
function treeSpot(t) { const P = hero.root.position, d = Math.hypot(P.x - t.x, P.z - t.z) || 1; return { x: t.x + (P.x - t.x) / d * .9, z: t.z + (P.z - t.z) / d * .9 }; }
// ---------- свободная ходьба героя (nav.js): что мешает пройти ----------
const NO_BLOCK = new Set(['flowers', 'roses']), THIN = new Set(['lantern', 'scarecrow', 'gnome']);
function obstacle(type, r, x, z, out) {
  const d = ITEMS[type]; if (!d || d.path || NO_BLOCK.has(type)) return;
  const [w, dd] = fp(type, r);
  if (d.tree || type === 'birch' || type === 'spruce') return out.circles.push([x, z, .35]); // только ствол
  if (type === 'bush' || type === 'berrybush') return out.circles.push([x, z, .3]);
  if (THIN.has(type)) return out.circles.push([x, z, .2]);
  const k = d.bed ? .35 : .12; // грядки и шпалеры ужаты — между соседними проход
  out.rects.push([x - w / 2 + k, z - dd / 2 + k, x + w / 2 - k, z + dd / 2 - k]);
}
function navBuild(ignore) {
  const out = { plots: [], rects: [], circles: [] }, P0 = hero.root.position, here = plotAt(P0.x, P0.z);
  PLOTS.forEach((P, i) => {
    const p = S.plots[i]; if (P.off || !p) return;
    out.plots.push({ i, gateOpen: here === i || !(p.closed && !isMine(i)), open4: p.owner === 'town' });
    for (const it of p.items || []) { if (ignore && ignore.pi === i && ignore.id === it.id) continue; if (moving && moving.pi === i && moving.id === it.id) continue; const c = itemPos(it), w = toWorld(i, c.x, c.z); obstacle(it.type, it.r, w.x, w.z, out); }
  });
  for (const d of Object.values(S.decor || {})) obstacle(d.type, d.r, d.x, d.z, out);
  out.rects.push([PITDOOR.x - 4.6, PITDOOR.z - 5, PITDOOR.x + 4.6, PITDOOR.z + .8], [PITDOOR.x + 1.4, PITDOOR.z + 1.6, PITDOOR.x + 2.5, PITDOOR.z + 3]); // скала у входа в шахту, вагонетка
  for (const s of SITES) { const P = PROJECTS[s.k], f = siteFrac(s.k), e = f >= 1 ? .1 : .6; if (f > 0) out.rects.push([s.x - P.w / 2 - e, s.z - P.d / 2 - e, s.x + P.w / 2 + e, s.z + P.d / 2 + e]); } // стройки
  out.rects.push([MUSEUM.x - 6.6, MUSEUM.z - 4.7, MUSEUM.x + 6.6, MUSEUM.z + 4.1]); // музей
  for (const m of MARKETS) out.rects.push([m.x - 1.3, m.z - 1, m.x + 1.3, m.z + .85]); // рынок
  if (fun) out.rects.push([HILL.x - 4.6, HILL.z - 1.3, HILL.x + 9.4, HILL.z + 1.3], [HILL.x + 4.4, HILL.z + 3.7, HILL.x + 6, HILL.z + 4.1], [RINK.x + 2.8, RINK.z + RINK.rz + .7, RINK.x + 4.4, RINK.z + RINK.rz + 1.1]); // горка, щиты
  if (festG) for (const [a, b, c, d] of FS.BLOCKS) out.rects.push([RINK.x + a, RINK.z + b, RINK.x + c, RINK.z + d]); // праздничная поляна
  for (const [a, b, c, d] of CAFE_BLOCKS) out.rects.push([CAFE.x + a, CAFE.z + b, CAFE.x + c, CAFE.z + d]); for (const [x, z] of TABLES) out.circles.push([CAFE.x + x, CAFE.z + z, .4]);
  out.rects.push([PIER.x + 2.5, PIER.z - 3.7, PIER.x + 4.9, PIER.z - 1.7], [PIER.x - 4.1, PIER.z - 3, PIER.x - 1.2, PIER.z - 1.5]); // будка и ящики у причала
  { const h = RL.HOUSE, X = RAIL.x, Z = RAIL.z; out.rects.push([X + h.x - h.w / 2 - .2, Z + h.z - h.d / 2 - .2, X + h.x + h.w / 2 + .2, Z + h.z + h.d / 2 + .2], [X + 3.5, Z + 3.4, X + 4.9, Z + 4], [X - 10.9, Z + 3.8, X - 9.1, Z + 4.4], [X - 5.3, Z + 3.8, X - 3.5, Z + 4.4]); if (atStation(nowMs())) out.rects.push([X - 16, Z - 1.1, X + 13, Z + 1.1]); } // вокзал, скамьи, поезд у платформы
  if (fairG) for (const [a, b, c, d] of fairG.on ? BLOCKS : []) out.rects.push([FAIR.x + a, FAIR.z + b, FAIR.x + c, FAIR.z + d]); // ярмарка
  for (const t of forest.trees) if (forest.alive(t) && t.kind !== 'bush') out.circles.push([t.x, t.z, .45]);
  if (townTree) out.circles.push([XT.x, XT.z, 1.15]);
  NAV.build(out);
}
// путь героя: к точке или к предмету (встать вплотную) или к дереву
function heroPath(goal, hint, ignore) { if (!IN && !MN) navBuild(ignore); return NAV.findPath(hero.root.position, goal, hint); }
// ---------- рыбалка ----------
// F — заброшенная удочка: { x, z, phase: cast → wait → bite → pull, t, wait, k }; клюнуло — надо успеть кликнуть
let F = null;
scene.add(bobber, line, ...Object.values(fishes));
const biteMark = new THREE.Sprite(bubbleMat('❗', '#e0483a')); biteMark.center.set(.5, 0); biteMark.visible = false; overlay.add(biteMark);
const BITE = 1.6;
function goFish(g) {
  const path = heroPath((x, z) => { const d = Math.hypot(x - g.x, z - g.z); return d < 6 && d > 1.1 && z > RIVER.z0 - 1.9 && z < RIVER.z1 + 1.9; }, g);
  if (!path) return UI.toast('Не подойти — путь загорожен', 'bad');
  if (bagFull()) return UI.toast('Рюкзак полон — выложите добычу дома', 'bad');
  walkTo(path); H.job = { kind: 'fish', x: g.x, z: g.z }; ripple(scene, g.x, g.z, .7);
}
const cast = j => { F = { job: j, x: j.x, z: j.z, phase: 'cast', t: 0 }; };
function stopFish() { F = null; rod.visible = bobber.visible = line.visible = biteMark.visible = false; for (const k in fishes) fishes[k].visible = false; hero.body.rotation.x = 0; }
function hookFish() { F.phase = 'pull'; F.t = 0; F.k = fishFor(F.x, F.z); ripple(scene, F.x, F.z, 1.4); }
const tip = new THREE.Vector3(), hook = new THREE.Vector3();
function fishTick(dt, t) {
  const P = hero.root.position, [L, R] = hero.arms; F.t += dt;
  turn(hero.root, Math.atan2(F.x - P.x, F.z - P.z), dt);
  let a = -1.3 + Math.sin(t * 1.4) * .03;
  if (F.phase === 'cast') a = F.t < .35 ? -1.3 - F.t / .35 * 1.25 : -2.55 + Math.min(1, (F.t - .35) / .2) * 1.25;
  if (F.phase === 'bite') a += Math.sin(t * 34) * .06;
  if (F.phase === 'pull') a = -1.3 - Math.min(1, F.t / .5) * .7;
  R.rotation.x = a; L.rotation.x = a + .12; L.rotation.z = 0; hero.body.rotation.x = F.phase === 'pull' ? -.12 : .03; for (const l of hero.legs) l.rotation.x *= .8;
  rod.visible = line.visible = true; hero.root.updateMatrixWorld(true); rod.localToWorld(tip.set(0, -ROD, 0));
  bobber.visible = F.phase !== 'pull'; biteMark.visible = F.phase === 'bite';
  let sag = .5;
  if (F.phase === 'cast') { // поплавок летит дугой от кончика удилища
    const k = Math.min(1, Math.max(0, (F.t - .4) / .5)); hook.set(tip.x + (F.x - tip.x) * k, tip.y * (1 - k) + .06 * k + Math.sin(k * Math.PI) * 1.1, tip.z + (F.z - tip.z) * k); if (!k) hook.y -= .4; sag = .1;
    if (k >= 1) { F.phase = 'wait'; F.t = 0; F.wait = (3 + Math.random() * 5) * toolSpeed('rod'); F.nib = .8 + Math.random(); ripple(scene, F.x, F.z); }
  } else if (F.phase === 'wait') {
    hook.set(F.x, .05 + Math.sin(t * 2.1) * .025, F.z);
    if (F.t > F.nib) { F.nib = F.t + 1.2 + Math.random() * 1.6; ripple(scene, F.x, F.z, .5); }
    if (F.t > F.wait) { F.phase = 'bite'; F.t = 0; F.nib = 0; }
  } else if (F.phase === 'bite') { // клюёт: поплавок уходит под воду
    hook.set(F.x + Math.sin(t * 17) * .05, -.06 + Math.sin(t * 13) * .07, F.z); sag = .12;
    if (F.t > F.nib) { F.nib = F.t + .3; ripple(scene, F.x, F.z, 1.1); }
    const s = 1 + Math.sin(t * 12) * .1; biteMark.position.set(F.x, .5, F.z); biteMark.scale.set(1.15 * s, 1.33 * s, 1);
    if (F.t > BITE) { UI.floater({ x: F.x, y: .6, z: F.z }, '🐟 💨'); F.phase = 'wait'; F.t = 0; F.wait = 3 + Math.random() * 5; F.nib = .6; }
  } else { // рыба выходит из воды и летит к герою
    const k = Math.min(1, F.t / .75), e = k * k * (3 - 2 * k), f = fishes[F.k]; f.visible = true;
    hook.set(F.x + (tip.x - F.x) * e * .75, .1 + (tip.y * .62) * e + Math.sin(k * Math.PI) * .5, F.z + (tip.z - F.z) * e * .75); f.position.copy(hook); f.rotation.set(0, Math.atan2(F.x - P.x, F.z - P.z), Math.sin(t * 26) * .35 * (1 - k * .5)); sag = .05;
    if (F.t > 1.15) {
      f.visible = false; const j = F.job, r = act.fish(F.x, F.z);
      if (typeof r === 'string') { H.job = null; stopFish(); return UI.toast(r, 'bad'); }
      UI.floater({ x: P.x, y: 2, z: P.z }, `${goodsInfo(r.k).icon} +${r.n} 🎒 <small>${UI.kgs(r.kg)}</small>`, 'plant');
      scrapGot(r); if (r.cup) { UI.toast(`🎣 ${tr('Турнир')}: ${UI.kgs(r.kg)}`, 'big'); H.emo = { k: 'clap', t: T }; } else if (r.rec && S.st.fish > 1) UI.toast(`⚖️ ${tr('Рекорд')}: ${tr(RES[r.k].name)} ${UI.kgs(r.kg)}`); if (FISH[r.k].rare) { pop(P.x, 1, P.z); UI.toast(`${RES[r.k].icon} ${tr(RES[r.k].name)}!`, 'big'); }
      if (bagFull()) { H.job = null; stopFish(); return UI.toast('Рюкзак полон — выложите добычу дома', 'bad'); }
      return cast(j); // закидываем снова, пока не уйдёт
    }
  }
  bobber.position.copy(hook); setLine(tip, hook, sag);
}
// ---------- шахта ----------
// MN = { pit, back, view, marks: Set клеток на вырубку, env } — пока герой под землёй
let MN = null;
const pitNav = () => { NAV.buildPit(PX - (PITW + 1) * PCELL / 2, PZ - (PITH + 1) * PCELL / 2, PITW, PITH, PCELL, i => isOpen(S.dug, i)); NAV.block(PX - 3.1, PZ + 3.2, 1, .7); };
function enterMine() {
  if (IN || MN) return;
  standUp(H); H.queue.length = 0; H.job = null; H.path = []; if (build) setBuild(false);
  const P = hero.root.position;
  MN = { pit: buildMine(scene, () => S.dug, renderer.capabilities.getMaxAnisotropy()), back: { x: P.x, z: P.z }, view: { tx: view.tx, tz: view.tz, dist: view.dist }, marks: new Set(), wait: 0,
    env: { fog: scene.fog, bg: scene.background, sun: sun.intensity, sunC: sun.color.clone(), hemi: hemi.intensity } };
  scene.fog = new THREE.Fog('#0a0705', 26, 58); scene.background = new THREE.Color('#0a0705'); sun.intensity = .75; sun.color.set('#9fb0d8'); hemi.intensity = .62; hemi.color.set('#dcefff'); hemi.groundColor.set('#a8b07a');
  pitNav(); P.set(LADDER.x, 0, LADDER.z + .9); hero.root.rotation.y = 0;
  view.tx = cur.tx = PX; view.tz = cur.tz = PZ; view.dist = cur.dist = Math.min(view.dist, 24); view.yaw = cur.yaw = 0;
  if (net.on) { NET.wantChunks([...near, ...chunksNear(PX, PZ, 60)]); NET.kick(); } // и те, кто копает рядом
  document.body.classList.add('pit'); UI.close(); UI.inside(true); UI.toast('⛏️ ' + tr('Вы в шахте'));
}
function leaveMine() {
  if (!MN) return;
  const { pit, back, env } = MN; pit.dispose(); standUp(H); dropTools();
  H.path = []; H.queue.length = 0; H.job = null; H.work = 0; H.exit = false;
  scene.fog = env.fog; scene.background = env.bg; sun.intensity = env.sun; sun.color.copy(env.sunC); hemi.intensity = env.hemi;
  hero.root.position.set(back.x, 0, back.z); Object.assign(view, MN.view); Object.assign(cur, MN.view);
  MN = null; document.body.classList.remove('pit'); UI.inside(false); chunksTick();
}
const dropTools = () => { spade.visible = can.visible = axe.visible = pickaxe.visible = hammer.visible = nozzle.visible = false; hero.body.rotation.x = 0; };
function stopDig() { if (H.job?.kind === 'dig') { MN?.pit.stop(H.job.cell); H.job = null; H.work = 0; H.path = []; dropTools(); } }
// отметить клетку на вырубку или снять отметку
function markCell(i, on) {
  if (on === MN.marks.has(i) || (on && !diggable(S.dug, i))) return;
  if (on) { if (MN.marks.size >= 250) return; if (!H.job) H.path = []; H.exit = false; MN.marks.add(i); MN.wait = 0; }
  else { MN.marks.delete(i); if (H.job?.cell === i) stopDig(); }
  MN.pit.setMarks(MN.marks);
}
// быстро протянули мышью — отметить и клетки между
function markLine(a, b, on) {
  let [x, z] = pxz(a); const [bx, bz] = pxz(b); // ступеньками, без диагоналей: иначе в клетку не пройти
  markCell(a, on);
  while (x !== bx || z !== bz) { if (Math.abs(bx - x) >= Math.abs(bz - z)) x += Math.sign(bx - x); else z += Math.sign(bz - z); markCell(pidx(x, z), on); }
}
function clearMarks() { if (!MN) return; stopDig(); MN.marks.clear(); MN.pit.setMarks(MN.marks); }
// из отмеченных берём ближайшую, до которой есть проход
function nextDig(dt) {
  if (!MN.marks.size || (MN.wait -= dt) > 0) return false;
  const P = hero.root.position, h = PCELL / 2;
  const list = [...MN.marks].filter(i => exposed(S.dug, i)).map(i => { const c = pitPos(i); return { i, c, d: Math.hypot(c.x - P.x, c.z - P.z) }; }).sort((a, b) => a.d - b.d);
  for (const { i, c } of list.slice(0, 6)) {
    const path = NAV.findPath(P, (x, z) => { const dx = Math.abs(x - c.x), dz = Math.abs(z - c.z); return (dx < h - .2 && dz < h + .85) || (dz < h - .2 && dx < h + .85); }, c);
    if (path) { H.job = { kind: 'dig', cell: i }; H.path = path; return true; }
  }
  MN.wait = .7; return false;
}
function finishDig(j) {
  const c = pitPos(j.cell), r = act.dig(j.cell);
  if (typeof r === 'string') { MN.pit.stop(j.cell); if (diggable(S.dug, j.cell)) clearMarks(); return UI.toast(r, 'bad'); }
  if (r.n && r.xp === 25) UI.toast(`${RES[r.k].icon} ${tr(RES[r.k].name)}!`, 'big'); // редкая находка
  scrapGot(r); MN.pit.collapse(j.cell); UI.floater({ x: c.x, y: 1.6, z: c.z }, `${r.n ? goodsInfo(r.k).icon + ' +' + r.n + ' 🎒 ' : ''}<small>+${r.xp} ⭐</small>`, 'plant');
}
// клетки вырублены (нами или другими) или осыпались
bus.addEventListener('dug', e => {
  if (!MN) return;
  for (const i of e.detail) if (isOpen(S.dug, i)) { MN.marks.delete(i); if (H.job?.cell === i) stopDig(); }
  MN.pit.refresh(e.detail); MN.pit.setMarks(MN.marks); pitNav();
});
function pitClick() {
  const i = MN.pit.pick(ray); UI.close();
  if (i >= 0) return markCell(i, !MN.marks.has(i));
  const g = groundHit(); if (i === -2 || !g) return; clearMarks();
  if (Math.hypot(g.x - LADDER.x, g.z - LADDER.z + .4) < 1.1) return UI.leave();
  const path = NAV.findPath(hero.root.position, g); if (path) { walkTo(path); clickMark(scene, g.x, g.z); } else UI.toast('Туда не пройти', 'bad');
}
// ---------- внутри дома ----------
let IN = null; // { pi, room, back: {x, z}, view } — пока герой дома
function enterHouse(pi) {
  if (IN || !isMine(pi)) return;
  const p = S.plots[pi], it = p.items.find(x => x.type === 'house'); if (!it) return;
  standUp(H); H.queue.length = 0; H.job = null; H.path = [];
  if (!S.home?.items) act.homeInit(); // первый раз — стартовая обстановка
  IN = { pi, ...shellFor(pi, 0), back: { x: hero.root.position.x, z: hero.root.position.z }, view: { tx: view.tx, tz: view.tz, dist: view.dist } };
  syncHome();
  hero.root.position.set(IN.room.door.x, 0, IN.room.door.z); turn(hero.root, Math.PI, 1);
  view.tx = cur.tx = ROOM.RX + (IN.room.stairs ? 1 : 0); view.tz = cur.tz = ROOM.RZ + .5; view.dist = cur.dist = Math.min(34, (IN.room.W + (IN.room.stairs ? 2 : 0)) * 1.9);
  UI.close(); UI.inside(true, floorBtn()); UI.toast('🏠 ' + tr('Вы дома'));
}
function shellFor(pi, floor) {
  const [W, D] = homeSize(), room = ROOM.buildShell(W, D, S.plots[pi].house || {}, { stairs: homeFloors() > 1, up: floor > 0 }), furn = new THREE.Group();
  scene.add(room.group, furn); return { room, furn, objs: new Map(), floor };
}
const dropShell = () => { scene.remove(IN.room.group, IN.furn); IN.room.group.traverse(o => o.geometry?.dispose()); };
// подняться на второй этаж или спуститься
function setFloor(n) {
  if (!IN || n === IN.floor || n >= homeFloors()) return;
  standUp(H); H.queue.length = 0; H.job = null; H.path = []; if (build) setBuild(false); UI.close();
  dropShell(); Object.assign(IN, shellFor(IN.pi, n)); syncHome();
  const s = IN.room.stairs; hero.root.position.set(s.x, 0, s.z); hero.root.rotation.y = -Math.PI / 2; view.tx = s.x - 4; UI.inside(true, floorBtn());
}
const floorBtn = () => homeFloors() > 1 ? (IN.floor ? '⬇️ 1' : '⬆️ 2') : null;
function goFloor() { if (!IN?.room.stairs) return; const p = NAV.findPath(hero.root.position, IN.room.stairs); walkTo(p || []); H.exit = 'floor'; }
// мебель из S.home: модели по местам, сетка ходьбы — стены и мебель (кроме ковров)
function syncHome() {
  if (!IN) return; if (IN.museum) return museumSync(); if (IN.town) return;
  const { W, D } = IN.room, seen = new Set(), obs = [...IN.room.obs];
  for (const it of S.home?.items || []) {
    if ((it.f || 0) !== IN.floor) continue; // стоит на другом этаже
    const [w, d] = ffp(it.type, it.r), p = ROOM.furnPos(W, D, it, w, d);
    if (!FURN[it.type].flat) obs.push([p.x - w / 2 + .12, p.z - d / 2 + .12, p.x + w / 2 - .12, p.z + d / 2 - .12]);
    if (PL?.home && PL.moving === it.id) continue; // переставляем — виден только призрак
    seen.add(it.id);
    const key = [it.my || it.type, it.x, it.z, it.r].join();
    let r = IN.objs.get(it.id);
    if (!r || r.key !== key) {
      if (r) IN.furn.remove(r.o);
      const o = ROOM.furnModel(it.type, it.my); o.position.set(p.x, 0, p.z); o.rotation.y = it.r * Math.PI / 2;
      o.traverse(m => { m.userData.pick = { furn: it.id }; });
      IN.furn.add(o); r = { o, key }; IN.objs.set(it.id, r);
    }
  }
  for (const [id, r] of IN.objs) if (!seen.has(id)) { IN.furn.remove(r.o); IN.objs.delete(id); }
  NAV.buildRoom(IN.room.bounds, obs);
  homeTick();
}
// огонь в камине и печи, готовое на станках — пузырь над станком
function homeTick() {
  if (!IN || IN.museum || IN.town) return;
  for (const it of S.home?.items || []) {
    const r = IN.objs.get(it.id); if (!r) continue;
    const f = r.o.userData.fire; if (f) f.visible = burning(it);
    const pot = r.o.userData.cook; if (pot) pot.visible = !!it.job && craftProgress(it) < 1;
    const ready = FURN[it.type].craft && craftProgress(it) >= 1, icon = ready && (it.job.my ? parseMy(it.job.my).icon : RES[CRAFT[it.type][it.job.r].k].icon);
    if (r.bub && r.bubIcon !== icon) { IN.furn.remove(r.bub); r.bub = null; }
    if (icon && !r.bub) {
      const b = new THREE.Sprite(bubbleMat(icon, '#5ea65a')); b.center.set(.5, 0); b.renderOrder = 5; b.scale.set(.75, .87, 1);
      b.position.set(r.o.position.x, 2.1, r.o.position.z); b.userData.pick = { furn: it.id }; IN.furn.add(b); r.bub = b; r.bubIcon = icon;
    }
  }
}
// дома: подойти к мебели и сесть, лечь, растопить, открыть сундук или станок
function homeUse(id) {
  const it = S.home?.items.find(o => o.id === id); if (!it) return false;
  const d = FURN[it.type], what = d.sit || d.lie ? 'sit' : d.fire ? 'fire' : d.box ? 'chest' : d.craft ? 'craft' : null;
  if (!what) return false;
  if (H.seat && H.seat.pi === 'home' && H.seat.id === id) return true;
  const [w, dd] = ffp(it.type, it.r), p = ROOM.furnPos(IN.room.W, IN.room.D, it, w, dd);
  const near = (x, z) => Math.hypot(Math.max(0, Math.abs(x - p.x) - w / 2), Math.max(0, Math.abs(z - p.z) - dd / 2)) <= .75;
  const path = NAV.findPath(hero.root.position, near, p);
  if (!path) { UI.toast('Не подойти — путь загорожен', 'bad'); return true; }
  walkTo(path); H.job = { home: true, id, what, at: p }; UI.close(); return true;
}
function homeAct(j) {
  const it = S.home?.items.find(o => o.id === j.id); if (!it) return;
  turn(hero.root, Math.atan2(j.at.x - hero.root.position.x, j.at.z - hero.root.position.z), 1);
  if (j.what === 'sit') { if (!sitDown(H, 'home', j.id, 'sit')) UI.toast('Все места заняты', 'bad'); return; }
  if (j.what === 'fire') {
    const r = act.fireUp(j.id); if (typeof r === 'string') return UI.toast(r, 'bad');
    UI.floater({ x: j.at.x, y: 1.6, z: j.at.z }, `🔥 −1 🪵 <small>${Math.round(r.left / 60)} ${tr('мин')}</small>`, 'plant'); homeTick(); return;
  }
  H.work = .5; // присел у сундука или станка
  UI.open(j.what, null, null, j.id);
}
const pickFurn = () => { if (!IN) return null; for (const h of ray.intersectObjects(IN.furn.children, true)) { const p = h.object.userData.pick; if (p?.furn != null) return p.furn; } return null; };
function homeMove(id) {
  const it = S.home?.items.find(o => o.id === id); if (!it) return;
  if (!build) setBuild(true);
  const [w, d] = ffp(it.type, it.r);
  PL = { type: it.type, my: it.my, r: it.r, moving: id, home: true }; PL.at = ROOM.furnPos(IN.room.W, IN.room.D, it, w, d);
  makeGhost(); updateGhost(PL.at); placeBar(); syncHome();
}
function homeRotate(id) {
  const it = S.home?.items.find(o => o.id === id); if (!it) return 'Нет предмета';
  for (let k = 1; k < 4; k++) { const r = (it.r + k) % 4; if (homeFits(S.home.items, { ...it, r }, id)) return act.furnMove(id, it.x, it.z, r); }
  return 'Не повернуть — мешает соседняя мебель';
}
function leaveHouse() {
  if (!IN) return;
  standUp(H);
  if (build) setBuild(false);
  dropShell();
  hero.root.position.set(IN.back.x, 0, IN.back.z); H.path = []; H.queue.length = 0; H.job = null;
  Object.assign(view, IN.view); Object.assign(cur, IN.view);
  IN = null; UI.inside(false); chunksTick();
}
function itemGoal(pi, it) {
  const c = itemPos(it), w = toWorld(pi, c.x, c.z), [fw, fd] = fp(it.type, it.r);
  return { hint: w, ok: (x, z) => plotAt(x, z) === pi && Math.hypot(Math.max(0, Math.abs(x - w.x) - fw / 2), Math.max(0, Math.abs(z - w.z) - fd / 2)) <= 1 };
}
function beginJob(j) {
  if (j.kind === 'hill') { const path = heroPath(SF.HILL_IN); if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return; }
  if (j.kind === 'treasure') { const w = trAt(j.id); if (!w) return; const path = heroPath((x, z) => Math.hypot(x - w.x, z - w.z) <= 1.15, w) || heroPath((x, z) => Math.hypot(x - w.x, z - w.z) <= 2.2, w); if (!path) return UI.toast('Не подойти — путь загорожен', 'bad'); H.job = j; H.path = path; return; }
  if (j.kind === 'talk') { const w = snowWho(j.id), A = hero.root.position; if (!w) return; if (H.seat) standUp(H); palHold(w, 1); const B = { ...w.p.root.position }, d = Math.hypot(A.x - B.x, A.z - B.z), at = r => heroPath((x, z) => Math.hypot(x - B.x, z - B.z) < r, { x: B.x, z: B.z }), path = d < 2.2 ? [] : at(1.7) || at(3.2) || (d < 4.5 ? [] : null); if (!path) return UI.toast('Туда не пройти', 'bad'); palHold(w, 3 + d / 3); H.job = j; H.path = path; return; }
  if (j.kind === 'snow') { const w = snowWho(j.id), A = hero.root.position; if (!w) return; const B = { ...w.p.root.position }, near = Math.hypot(A.x - B.x, A.z - B.z) < 7.5, path = near ? [] : heroPath((x, z) => Math.hypot(x - B.x, z - B.z) < 5.5, { x: w.p.root.position.x, z: w.p.root.position.z }); if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return; }
  if (j.kind === 'critter') { // к ночному гостю: он замирает и ждёт
    const g = NG.guests.get(j.id); if (!g || g.mode === 'leave') return; const w = g.o.position, R = j.id === 'fox' ? 1.9 : j.id === 'owl' ? 1.3 : .95;
    const path = heroPath((x, z) => Math.hypot(x - w.x, z - w.z) <= R, { x: w.x, z: w.z }); if (!path) return UI.toast('Не подойти — путь загорожен', 'bad'); H.job = j; H.path = path; return;
  }
  if (j.kind === 'xgift') {
    const w = xtAt(j); if (!w) return; const D = (x, z) => Math.hypot(x - w.x, z - w.z), pl = plotAt(w.x, w.z), path = heroPath((x, z) => D(x, z) <= 2.3 && D(x, z) > 1.3 && plotAt(x, z) === pl, w); // не через забор
    if (!path) return UI.toast('Не подойти — путь загорожен', 'bad'); H.job = j; H.path = path; return;
  }
  if (j.kind === 'site' || j.kind === 'build') {
    const s = SITES.find(o => o.k === j.id), path = heroPath({ x: s.x + (j.kind === 'build' ? (net.uid || 1) * 1.7 % 6 - 3 : 0), z: s.z + (j.kind === 'build' ? 5.1 : 5.8) });
    if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return;
  }
  if (j.kind === 'fair') {
    const s = SPOTS[j.id], path = heroPath({ x: FAIR.x + s[0], z: FAIR.z + s[1] }); if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return;
  }
  if (j.kind === 'fest') { const [x, z] = j.id === 'treat' ? FS.TREAT_AT : j.id === 'sign' ? [5.6, 5.4] : FS.FUN_AT, path = heroPath({ x: RINK.x + x, z: RINK.z + z }); if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return; }
  if (j.kind === 'rail') { const path = heroPath({ x: RAIL.x, z: RAIL.front }); if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return; }
  if (j.kind === 'douse') { if (!fireNow()?.on || fireV.i < 0) return; const g = gateOut(fireV.i), at = { x: g.x + (net.uid || 1) * 1.3 % 4 - 2, z: g.z }, T0 = fireV.top, F = PLOTS[fireV.i].f, near = { x: T0.x + (net.uid || 1) * 1.3 % 4 - 2, z: T0.z + F * 3.6 }, path = heroPath((x, z) => Math.hypot(x - near.x, z - near.z) < 1.4, near) || heroPath(at); if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return; }
  if (j.kind === 'cafe') { const at = j.id === 'menu' ? { x: CAFE.x + 1.6, z: CAFE.z + 2.6 } : { x: CAFE.x + CHAIRS[j.id][0], z: CAFE.z + CHAIRS[j.id][1] }, path = heroPath((x, z) => Math.hypot(x - at.x, z - at.z) < .75, at); if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return; }
  if (j.kind === 'ship') { const path = heroPath({ x: PIER.x, z: PIER.front }); if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return; }
  if (j.kind === 'museum') { const path = heroPath({ x: MUSEUM.x, z: MUSEUM.z + 5.2 }); if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return; }
  if (j.kind === 'market') {
    const P = hero.root.position, m = [...MARKETS].sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0], path = heroPath({ x: m.x, z: m.z + 1.5 });
    if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return;
  }
  if (j.kind === 'forage') {
    const w = placeOf(j.id); if (!w) return; const path = heroPath((x, z) => Math.hypot(x - w.x, z - w.z) <= .85, w);
    if (!path) return UI.toast('Не подойти — путь загорожен', 'bad'); H.job = j; H.path = path; return;
  }
  if (j.kind === 'pit') { const path = heroPath({ ...PITFRONT }); if (!path) return UI.toast('Туда не пройти', 'bad'); H.job = j; H.path = path; return; }
  if (j.tree != null) {
    const t = forest.trees[j.tree]; if (!t || t.chopped) return;
    const path = heroPath((x, z) => Math.hypot(x - t.x, z - t.z) <= 1.3, t);
    if (!path) return UI.toast('Не подойти — путь загорожен', 'bad');
    H.job = j; H.path = path; return;
  }
  const it = item(j.pi, j.id); if (!it) return;
  if (blockedFor(hero.root.position, j.pi)) return UI.toast('🔒 Калитка закрыта', 'bad');
  const g = itemGoal(j.pi, it); let path = null;
  if (j.kind === 'forge') { const a = seatO(j.pi, j.id)?.localToWorld(new THREE.Vector3(.21, 0, 1.2)); if (a) path = heroPath((x, z) => Math.hypot(x - a.x, z - a.z) < .4, a); } // встать к наковальне
  path ||= heroPath(g.ok, g.hint);
  if (!path) return UI.toast('Не подойти — путь загорожен', 'bad');
  H.job = j; H.path = path;
}
function finishJob() {
  const j = H.job; H.job = null;
  if (j.kind === 'dig') return finishDig(j);
  if (j.kind === 'enter') return enterHouse(j.pi);
  if (j.kind === 'douse') { const r = act.douse(); if (typeof r === 'string') return; const p = fireV.top; UI.floater({ x: p.x, y: p.y + .6, z: p.z }, `💧 ${r.n}/${FIRE_NEED} <small>+${UI.coin(r.coins)}</small>`, 'plant'); if (!r.out && !H.queue.length) queueJob(j); return; }
  if (j.kind === 'build') { const r = act.townWork(j.id), P = hero.root.position; if (typeof r === 'string') return UI.toast(r, 'bad'); UI.floater({ x: P.x, y: 2.2, z: P.z }, `🔨 +1 <small>+${r.xp} ⭐</small>`, 'plant'); syncSites(); if (r.more && !H.queue.length) queueJob(j); return; }
  if (j.kind === 'critter') return critterDone(j.id);
  if (j.kind === 'treasure') return trDone(j.id);
  if (j.kind === 'forage') {
    const w = placeOf(j.id); if (!w) return; const r = act.forage(j.id); if (typeof r === 'string') { H.queue = H.queue.filter(q => q.kind !== 'forage'); wildSync(); return UI.toast(r, 'bad'); }
    scrapGot(r); UI.floater({ x: w.x, y: 1.1, z: w.z }, `${RES[r.k].icon} +${r.n} 🎒 <small>+${r.xp} ⭐</small>`, 'plant'); if (WILD[r.k].rare) { pop(w.x, .4, w.z); UI.toast(`${RES[r.k].icon} ${tr(RES[r.k].name)}!`, 'big'); } wildSync(); return;
  }
  if (j.kind === 'chop') {
    const t = forest.trees[j.tree], r = act.chop(j.tree);
    if (typeof r === 'string') return UI.toast(r, 'bad');
    scrapGot(r); UI.floater({ x: t.x, y: 2.2, z: t.z }, `🪵 +${r.n} 🎒 <small>+${r.xp} ⭐</small>`, 'plant');
    if (!r.felled) H.queue.unshift(j); // дерево ещё стоит — следующий подход
    return;
  }
  const it = item(j.pi, j.id); if (!it) return;
  const pos = itemPos(it), wp = { ...toWorld(j.pi, pos.x, pos.z), y: (def(it).h || 1.2) };
  if (j.kind === 'forge') {
    const r = act.forge(j.pi, j.id, j.tool); if (typeof r === 'string') return UI.toast(r, 'bad');
    pop(hero.root.position.x, 1.2, hero.root.position.z); UI.floater(wp, `${toolIcon(r.k, r.lv)} <small>+${r.xp} ⭐</small>`, 'plant'); UI.toast(`${toolIcon(r.k, r.lv)} ${tr(TOOLS[r.k].name)} ${'★'.repeat(r.lv)}`, 'big'); return;
  }
  if (j.kind === 'feed') { FEED = null; UI.floater(wp, '🦆 🍞 💛', 'plant'); return; }
  if (j.kind === 'stars') return openStars(j.pi, j.id, starDone);
  if (j.kind === 'doves') { AL.flock(scene, wp.x, 1.9, wp.z); if (!isMine(j.pi)) return; const r = act.doves(j.pi, j.id); if (typeof r === 'string') return UI.toast(r, 'bad'); if (r.k) UI.floater(wp, `🕊️ ${RES[r.k].icon} +${r.n} 🏠`, 'plant'); return; }
  if (j.kind === 'grill') { const r = act.grill(j.pi, j.id, j.dish); if (typeof r === 'string') return UI.toast(r, 'bad'); UI.floater(wp, `${RES[r.k].icon} +1 🏠 <small>+${r.xp} ⭐</small>`, 'plant'); return; }
  if (j.kind === 'wine') {
    const r = act.wineTake(j.pi, j.id);
    if (typeof r === 'string') return UI.toast(r, 'bad');
    UI.floater(wp, `${r.got.map(([k, n]) => `${RES[k].icon} ×${n}`).join(' ')} 🏠 <small>+${r.xp} ⭐</small>`, ''); syncAll();
    if (r.fresh) { pop(wp.x, 1.3, wp.z); UI.toast(`${RES[r.got[0][0]].icon} ${tr('Новый сорт')}: ${tr(RES[r.got[0][0]].name)}!`, 'big'); } if (r.all) setTimeout(() => UI.toast('💐 ' + tr('Собраны все девять цветов!') + ` +${money(SET_COINS)}`, 'big'), 1600);
  } else if (j.kind === 'roll') {
    const r = act.snowRoll(j.pi, j.id); if (typeof r === 'string') return UI.toast(r, 'bad'); syncAll(); pop(wp.x, .7, wp.z, 'snow'); if (r.full) UI.open('snowman', j.pi, j.id);
  } else if (j.kind === 'bloom') {
    const r = act.bloom(j.pi, j.id, j.v); if (typeof r === 'string') return UI.toast(r, 'bad'); syncAll(); UI.floater(wp, r.k ? `${RES[r.k].icon} 🌱` : `${RES[r.old].icon} 🏠`, 'plant');
  } else if (j.kind === 'water') {
    const r = act.water(j.pi, j.id); if (typeof r === 'string') { H.queue = H.queue.filter(q => q.kind !== 'water'); return UI.toast(r, 'bad'); }
    UI.floater(wp, `💧 +${money(r.coins)} <small>+${r.xp} ⭐</small>`, 'help');
  } else if (j.kind === 'harvest') {
    const r = act.harvest(j.pi, j.id);
    if (typeof r === 'string') return UI.toast(r, 'bad');
    UI.floater(wp, r.store ? `${r.icon} +${r.n || 1} 🏠 <small>+${r.xp} ⭐</small>` : `${r.icon} +${money(r.coins)} <small>+${r.xp} ⭐</small>`, r.store ? '' : 'help');
  } else if (j.kind === 'sit') {
    if (!sitDown(H, j.pi, j.id, j.pose)) UI.toast('Все места заняты', 'bad');
  } else if (j.kind === 'plant') {
    const r = act.plant(j.pi, j.id, j.crop);
    if (r) return UI.toast(r, 'bad');
    UI.floater(wp, `${CROPS[j.crop].icon} −${money(CROPS[j.crop].seed)}`, 'plant');
  }
}
function heroTick(dt, t) {
  bikeStep(dt);
  if (F) { if (H.job !== F.job || H.path.length || H.queue.length) stopFish(); else return fishTick(dt, t); }
  if (H.seat) { if (H.path.length || H.queue.length || H.job) standUp(H); else if (H.seat.pose === 'hill') return hillTick(dt); else if (H.seat.pose === 'fest') return festPlay(dt); else if (H.seat.pose === 'cafe') return cafeSit(H, H.seat.id, t); else if (H.seat.pose === 'ride') return rideTick(dt); else { seatPose(H, t); return relaxTick(dt); } }
  if (H.work > 0) {
    H.work -= dt;
    if (H.job && H.job.kind === 'chop') { // замах топором двумя руками
      const s = Math.max(0, Math.sin(t * 7)), a = -2.6 + s * 2.1; hero.arms[0].rotation.x = hero.arms[1].rotation.x = a; hero.body.rotation.x = s * .25;
      axe.visible = true;
    } else if (H.job && H.job.kind === 'dig') { // замах киркой; на каждый удар клетка вздрагивает и сыплется
      const ph = t * 8, s = Math.max(0, Math.sin(ph)), a = -2.7 + s * 2.2; hero.arms[0].rotation.x = hero.arms[1].rotation.x = a; hero.body.rotation.x = s * .22; pickaxe.visible = true;
      const b = Math.floor((ph - 1.2) / (Math.PI * 2)); if (b !== H.beat) { H.beat = b; MN.pit.hit(H.job.cell, 1 - Math.max(0, H.work) / H.total, hero.root.position); }
    } else if (H.job && H.job.kind === 'treasure') { // копает лопатой, летят комья
      const ph = t * 5, s = Math.max(0, Math.sin(ph)); hero.arms[1].rotation.x = -.55 - s * .9; hero.arms[0].rotation.x = -.85 - s * .8; hero.body.rotation.x = .32 - s * .3; spade.visible = true;
      const b = Math.floor((ph - .6) / (Math.PI * 2)), w = trAt(H.job.id); if (b !== H.beat) { if (H.beat !== -1 && w) TR.dirt(scene, w.x, w.z); H.beat = b; }
    } else if (H.job && (H.job.kind === 'forge' || H.job.kind === 'build')) { // удары молотом, из-под молота искры
      const ph = t * 6, s = Math.max(0, Math.sin(ph)); hero.arms[1].rotation.x = -2.3 + s * 1.5; hero.arms[0].rotation.x = -.9; hero.body.rotation.x = .08 + s * .12; hammer.visible = true;
      const b = Math.floor((ph - 1.5) / (Math.PI * 2)), P = hero.root.position, r = hero.root.rotation.y; if (b !== H.beat) { if (H.beat !== -1) pop(P.x + Math.sin(r) * .7, .85, P.z + Math.cos(r) * .7, true); H.beat = b; }
    } else if (H.job && H.job.kind === 'douse') { // держит брандспойт
      hero.arms[0].rotation.x = hero.arms[1].rotation.x = -1.3 + Math.sin(t * 16) * .03; hero.body.rotation.x = -.06; nozzle.visible = true;
    } else if (H.job && H.job.kind === 'water') { // наклонить лейку, капли
      hero.arms[1].rotation.x = -1.25 + Math.sin(t * 5) * .1; hero.body.rotation.x = .12; can.visible = true;
      if (Math.random() < dt * 14) { const P = hero.root.position, r = hero.root.rotation.y; drop(P.x + Math.sin(r) * .75 + (Math.random() - .5) * .3, .85, P.z + Math.cos(r) * .75 + (Math.random() - .5) * .3); }
    } else if (H.job && H.job.kind === 'critter') { if (H.job.id === 'fox') { hero.arms[0].rotation.x = hero.arms[1].rotation.x = -2.6 + Math.sin(t * 20) * .35; } else if (H.job.id === 'hedgehog') { hero.body.rotation.x = .7; hero.arms[1].rotation.x = -1.1 + Math.sin(t * 7) * .15; } else hero.arms[1].rotation.x = -2.3 + Math.sin(t * 9) * .3; // машет, гладит, здоровается
    } else if (H.job && H.job.kind === 'forage') { const s = Math.sin(Math.min(1, (1 - H.work) * 1.2) * Math.PI); hero.body.rotation.x = s * .75; hero.arms[0].rotation.x = -s * .9; hero.arms[1].rotation.x = -s * 1.1; // нагнуться и сорвать
    } else if (H.job && (H.job.kind === 'feed' || H.job.kind === 'doves')) { const s = Math.max(0, Math.sin(t * 5)); hero.arms[1].rotation.x = -.4 - s * 1.5; hero.arms[0].rotation.x = -.9; hero.body.rotation.x = s * .12;
    } else { const s = Math.sin(t * 16); hero.arms[0].rotation.x = -1.2 + s * .4; hero.arms[1].rotation.x = -1.2 - s * .4; hero.body.position.y = Math.abs(s) * .03; }
    if (H.work <= 0) { dropTools(); if (H.job) finishJob(); }
    return;
  }
  if (skateStep(dt) || stepWalker(H, dt, (fed('walk') ? 5.2 : 4) * (H.riding ? BIKE.speed : 1))) return;
  if (H.job?.kind === 'hill') { H.job = null; return startHill(); }
  if (H.job?.kind === 'treasure') { const w = trAt(H.job.id), P = hero.root.position; if (!w) { H.job = null; return; } turn(hero.root, Math.atan2(w.x - P.x, w.z - P.z), 1); H.beat = -1; H.work = 3.8; return; }
  if (H.job?.kind === 'talk') { const j = H.job; H.job = null; const at = palAt(j.id); if (at === 'near') return palTalk(j.id); if (at === 'out' && (j.n = (j.n || 0) + 1) < 4) return beginJob(j); return; }
  if (H.job?.kind === 'snow') { const j = H.job, w = snowWho(j.id); H.job = null; if (!w) return; const A = hero.root.position, B = w.p.root.position; if (Math.hypot(A.x - B.x, A.z - B.z) > 9 && (j.n = (j.n || 0) + 1) < 4) return beginJob(j); return throwAt(j.id); }
  if (H.exit === 'floor') { H.exit = false; return IN && setFloor(1 - IN.floor); }
  if (H.exit) { H.exit = false; return MN ? leaveMine() : IN?.town ? UI.ride(leaveHouse, true) : leaveHouse(); } // дошёл до двери изнутри
  if (H.job?.home) { const j = H.job; H.job = null; return homeAct(j); }
  if (H.job?.kind === 'fish') return cast(H.job);
  if (H.job?.kind === 'forage') { const w = placeOf(H.job.id), P = hero.root.position; if (!w) { H.job = null; return; } turn(hero.root, Math.atan2(w.x - P.x, w.z - P.z), 1); H.work = 1; return; }
  if (H.job?.kind === 'xgift') { const j = H.job; H.job = null; return openGift(j); }
  if (H.job?.kind === 'critter') { const k = H.job.id, g = NG.guests.get(k), P = hero.root.position; if (!g) { H.job = null; return; } turn(hero.root, Math.atan2(g.o.position.x - P.x, g.o.position.z - P.z), 1); H.work = k === 'fox' ? .7 : 1.3; return; }
  if (H.job?.kind === 'douse') { const P = hero.root.position; turn(hero.root, Math.atan2(fireV.top.x - P.x, fireV.top.z - P.z), 1); H.beat = -1; H.work = 1.7; return; }
  if (H.job?.kind === 'build') { turn(hero.root, Math.PI, 1); H.beat = -1; H.work = 3.1; return; }
  if (H.job?.kind === 'site') { const k = H.job.id; H.job = null; turn(hero.root, Math.PI, 1); return UI.open('site', null, null, k); }
  if (H.job?.kind === 'fair') { const k = H.job.id; H.job = null; turn(hero.root, Math.PI, 1); return fairAct(k); }
  if (H.job?.kind === 'market') { H.job = null; turn(hero.root, Math.PI, 1); return UI.open('market'); }
  if (H.job?.kind === 'fest') { const k = H.job.id; H.job = null; turn(hero.root, Math.PI, 1); return festAct(k); }
  if (H.job?.kind === 'rail') { H.job = null; turn(hero.root, Math.PI, 1); return UI.open('rail'); }
  if (H.job?.kind === 'town') { const k = H.job.id; H.job = null; return IN?.town && townAt(k); }
  if (H.job?.kind === 'cafe') {
    const k = H.job.id, P = hero.root.position; H.job = null; if (k === 'menu') { turn(hero.root, 2.6, 1); return UI.open('cafe'); }
    H.path = []; H.seat = { pi: 'cafe', id: k, n: 0, t: 0, pose: 'cafe', back: { x: P.x, z: P.z } }; return;
  }
  if (H.job?.kind === 'ship') { H.job = null; turn(hero.root, 0, 1); act.shipCall(); return UI.open('ship'); }
  if (H.job?.kind === 'pit') { H.job = null; return enterMine(); }
  if (H.job?.kind === 'museum') { H.job = null; return enterMuseum(); }
  if (H.job?.kind === 'exhibit') { const k = H.job.id; H.job = null; return exhibitAt(k); }
  if (H.job?.kind === 'dig') {
    if (!diggable(S.dug, H.job.cell)) { H.job = null; return; }
    const c = pitPos(H.job.cell); turn(hero.root, Math.atan2(c.x - hero.root.position.x, c.z - hero.root.position.z), 1);
    H.work = H.total = digTime(H.job.cell) * toolSpeed('pick'); return;
  }
  if (H.job && H.job.kind === 'chop') {
    const tr = forest.trees[H.job.tree]; if (!tr || tr.chopped) { H.job = null; return; }
    turn(hero.root, Math.atan2(tr.x - hero.root.position.x, tr.z - hero.root.position.z), 1);
    H.work = 2.4 * toolSpeed('axe'); return;
  }
  if (H.job) {
    const it = item(H.job.pi, H.job.id); if (!it) { H.job = null; return; }
    const p = itemPos(it), w = toWorld(H.job.pi, p.x, p.z); turn(hero.root, Math.atan2(w.x - hero.root.position.x, w.z - hero.root.position.z), 1);
    // работать можно только вплотную: дошёл до края предмета или нет
    const [fw, fd] = fp(it.type, it.r), P = hero.root.position, gap = Math.hypot(Math.max(0, Math.abs(P.x - w.x) - fw / 2), Math.max(0, Math.abs(P.z - w.z) - fd / 2));
    if (gap > 1.25) { H.job = null; return UI.toast('Не подойти — путь загорожен', 'bad'); }
    if (H.job.kind === 'sit' || H.job.kind === 'enter') return finishJob();
    if (H.job.kind === 'stars') return finishJob();
    if (H.job.kind === 'grill' || H.job.kind === 'doves') { H.work = H.job.kind === 'grill' ? 3 : 1.6; return; }
    if (H.job.kind === 'feed') { FEED = H.job.pi + ':' + H.job.id; H.work = 3.5; return; }
    if (H.job.kind === 'forge') { const e = forgeCheck(H.job.pi, H.job.id, H.job.tool); if (e) { H.job = null; return UI.toast(e, 'bad'); } H.beat = -1; H.work = 4.6; const a = seatO(H.job.pi, H.job.id)?.localToWorld(new THREE.Vector3(.21, 0, .53)), P = hero.root.position; if (a) turn(hero.root, Math.atan2(a.x - P.x, a.z - P.z), 1); return; }
    H.work = H.job.kind === 'water' ? 1.1 : H.job.kind === 'roll' ? 2 : .6; return;
  }
  if (MN && nextDig(dt)) return;
  if (H.queue.length) return beginJob(H.queue.shift());
  idle(H, dt);
}
// снять дерево с рубки: остальная очередь остаётся
function unqueueTree(i) {
  H.queue = H.queue.filter(j => j.tree !== i);
  if (H.job?.tree === i) { H.job = null; H.work = 0; H.path = []; axe.visible = false; hero.body.rotation.x = 0; }
}
function queueJob(j) {
  if (queued(j)) return;
  H.queue.push(j);
}
// закрытая чужая калитка не пускает внутрь (выйти можно всегда)
const blockedFor = (from, pi, who = 'me') => {
  if (pi < 0 || plotAt(from.x, from.z) === pi) return false;
  const P = S.plots[pi]; return !!P.closed && P.owner !== who;
};
function onGateClosed(i) {
  const gi = gateIn(i), owner = S.plots[i].owner;
  for (const n of npcs) {
    if (n.n.id === owner || n.hid) continue;
    if (n.seat && n.seat.pi === i) standUp(n);
    if (n.go && n.go.pi === i) n.go = null;
    if (n.plan?.k === 'shop' || n.plan?.k === 'bench') { n.dest = null; n.done = true; }
    const P = n.p.root.position;
    if (plotAt(P.x, P.z) === i) { n.path = route(P, n.n.plot, atCell({ x: GATE.x, z: GATE.z - 2 })); n.wait = 2; continue; } // гостю пора домой
    const k = n.path.findIndex(q => Math.abs(q.x - gi.x) < .01 && Math.abs(q.z - gi.z) < .01);
    if (k >= 0) { n.path.length = k; n.wait = 1; } // дошёл до калитки — развернулся
  }
}
bus.addEventListener('gate', e => { if (S.plots[e.detail].closed) onGateClosed(e.detail); });
// ---------- жизнь посёлка: распорядок жителей (правила — village.js) ----------
const SHOVEL = { site2: 'hammer', site3: 'hammer', site4: 'hammer', pit: 'pick', sweep: 'broom', fish: 'rod' };
const doorOf = i => { // клетка перед дверью дома
  const h = S.plots[i].items.find(o => o.type === 'house'), [x, z, r] = h ? [h.x, h.z, h.r || 0] : (NEIGHBORS.find(n => n.plot === i)?.items.find(o => o[0] === 'house') || [0, 3, 1]).slice(1).concat(0), [w, d] = fp('house', r);
  return clampC({ x: x + Math.floor(w / 2), z: z + d });
};
const townPlots = () => PLOTS.map((_, i) => i).filter(i => !PLOTS[i].off && S.plots[i]?.owner === 'town' && views[i]);
const shopAt = () => { for (const i of townPlots()) { const it = S.plots[i].items.find(o => o.type === 'store'); if (it) return { i, it }; } return null; };
function jobSpot(k) { // место работы: [x, z, куда смотрит]
  if (k === 'pit') return [PITFRONT.x + 2.6, PITFRONT.z + .3, 2.6];
  if (k.startsWith('site')) { const s = SITES[+k[4]]; return [s.x + 2.9, s.z + 4.7, Math.PI]; }
  if (k.startsWith('stall')) { const m = MARKETS[+k[5]]; return [m.x + 1.7, m.z + 1, .25]; }
  if (k === 'fish') return [BRIDGES[1] + .75, (RIVER.z0 + RIVER.z1) / 2, Math.PI / 2];
  return [MUSEUM.x - 8, ROADS[0] - SIDE, .5];
}
function npcTool(n, k) {
  if (n.toolK === k) return; if (n.tool) n.tool.removeFromParent(); n.tool = null; n.toolK = k; if (!k) return;
  n.tool = M.npcTool(k); n.p.arms[1].add(n.tool);
}
// отправить жителя: hide — где скроется за дверью (на sec секунд), face — куда повернётся
const npcGo = (n, path, dest = {}) => { n.path = path; n.dest = dest; n.on = null; };
function npcShow(n) { if (!n.hid) return; n.hid = null; n.p.root.visible = true; }
function npcPlan(n) {
  const pl = nbPlan(n) || planAt(n.n.id, nowMs(), !!fairG?.on); if (n.plan?.key === pl.key) return;
  const inside = pl.k === 'sleep' || pl.k === 'home'; n.plan = pl; n.done = false;
  if (inside && n.hid === 'home') return;
  if (n.seat) standUp(n); cafeOff(n); npcFunOff(n); npcShow(n); n.go = n.dest = n.on = null; n.path = []; n.wait = Math.random() * 2; npcTool(n, null);
}
function npcFunOff(n) { if (!n.fun) return; const f = n.fun; n.fun = null; rideOff(n); SF.skates(n.p, false); n.p.root.position.set(f.x, 0, f.z); }
function npcFun(n, dt) { // катается, пока не кончится его время
  const f = n.fun, i = npcs.indexOf(n); f.t += dt;
  if (f.k === 'hill') { if (f.t < 0) { n.p.root.position.set(f.x, 0, f.z); turn(n.p.root, -Math.PI / 2, dt); idle(n, dt); return; } if (!ridePose(n, f.t, i)) { rideOff(n); f.t = -2 - Math.random() * 5; } return; }
  const R = n.p.root, a = f.a -= dt * (.34 + i % 3 * .06), q = .6 + (i % 4) * .09, x = RINK.x + Math.cos(a) * RINK.rx * q, z = RINK.z + Math.sin(a) * RINK.rz * q, dx = x - R.position.x, dz = z - R.position.z, d = Math.hypot(dx, dz);
  const st = Math.min(d, dt * 3.4); if (d > .001) { R.position.x += dx / d * st; R.position.z += dz / d * st; } R.position.y = .07; SF.skates(n.p, true); SF.skatePose(n, 2.4, dt);
  if (f.t % 13 > 11.2) { R.rotation.y += dt * 11; n.p.arms[0].rotation.x = n.p.arms[1].rotation.x = -2.9; } else turn(R, Math.atan2(dx, dz), dt * .8); // пируэт
}
// ---------- первые полчаса: сосед встречает новичка (шаги — newbie.js) ----------
let nbG = null, nbAt = null, nbT = 0, nbEl = null;
const nbGuide = () => nbG ??= (i => NEIGHBORS.filter(n => !['sokol', 'lena'].includes(n.id)).reduce((a, b) => Math.hypot(PLOTS[a.plot].x - PLOTS[i].x, PLOTS[a.plot].z - PLOTS[i].z) <= Math.hypot(PLOTS[b.plot].x - PLOTS[i].x, PLOTS[b.plot].z - PLOTS[i].z) ? a : b))(myPlots()[0] ?? 0);
const nbNpc = () => npcs.find(n => n.n === nbGuide());
const nbShop = () => S.plots.findIndex((p, i) => p.owner === 'town' && p.pub?.kind === 'shop' && !PLOTS[i].off);
const nbPlan = n => { const s = nbStep(); return s && s.k !== 'order' && n.n === nbGuide() ? { k: 'guide', key: 'guide:' + (['chop', 'help', 'shop'].includes(s.k) ? s.k : 'yard') } : null; };
function nbHelp() { // где помогать: у провожатого, а если у него ещё не поспело — у ближайшего соседа
  const o = nbGuide().plot, P = hero.root.position, ok = n => { const p = S.plots[n.plot]; return p?.owner === n.id && !p.closed && helpsLeft(n.id) > 0 && p.items.some(q => ready(n.plot, q)); };
  if (ok(nbGuide())) return o; const d = n => Math.hypot(PLOTS[n.plot].x - P.x, PLOTS[n.plot].z - P.z); return NEIGHBORS.filter(ok).sort((a, b) => d(a) - d(b))[0]?.plot ?? o;
}
function nbTree() { // ближайшее к своему двору дерево, до которого есть смысл идти
  const o = PLOTS[myPlots()[0] ?? 0]; let b = null, d = 1e9;
  forest.trees.forEach((q, i) => { if (!choppable(i) || q.kind === 'bush' || q.chopped || q.gone || q.blocked || !forest.alive(q)) return; const e = Math.hypot(q.x - o.x, q.z - o.z); if (e < d) { d = e; b = q; } }); return b;
}
function nbRoute(P) { // где сосед ждёт на этом шаге
  const k = nbStep()?.k, i = myPlots()[0] ?? 0;
  if (k === 'help') return route(P, nbGuide().plot, atCell({ x: GATE.x + 1, z: GATE.z - 2 }));
  if (k === 'shop') { const j = nbShop(); if (j >= 0) return route(P, -1, null, null, near1(gateOut(j))); }
  if (k === 'chop') { const q = nbTree(); if (q) return route(P, -1, null, null, near1(q)); }
  return blockedFor(P, i, nbGuide().id) ? route(P, -1, null, null, near1(gateOut(i))) : route(P, i, atCell({ x: GATE.x + 1, z: GATE.z - 2 }));
}
function nbTarget() { // куда показывает стрелка
  const k = nbStep()?.k, i = myPlots()[0], I = S.plots[i]?.items; if (!k || !I) return null;
  const at = (pi, it) => { if (!it) return null; const c = itemPos(it), w = toWorld(pi, c.x, c.z); return { x: w.x, y: (def(it).h || (def(it).bed ? .6 : 1.4)) + (ready(pi, it) ? 2.1 : .7), z: w.z }; }, beds = I.filter(q => def(q).bed);
  if (k === 'hi') { const P = nbNpc().p.root.position; return { x: P.x, y: P.y + 2.5, z: P.z }; }
  if (k === 'harvest') return at(i, beds.find(q => ready(i, q)) || beds.find(q => q.crop) || beds[0]);
  if (k === 'plant') return at(i, beds.find(q => !q.crop));
  if (k === 'sell') return at(i, I.find(q => q.type === 'house'));
  if (k === 'chop') { const q = nbTree(); return q && { x: q.x, y: 4.4, z: q.z }; }
  if (k === 'help') { const j = nbHelp(), q = S.plots[j].items.find(q => ready(j, q)), g = gateOut(j); return at(j, q) || { x: g.x, y: 2, z: g.z }; }
  if (k === 'shop') { const j = nbShop(); if (j < 0) return null; const s = S.plots[j].items.find(q => q.type === 'store'), g = gateOut(j); return at(j, s) || { x: g.x, y: 2, z: g.z }; }
  return null;
}
function nbHello() {
  const n = nbNpc(); palHold(n, 5); n.emo = { k: 'wave', t: T }; act.nbSee(0);
}
function nbGo() { // нажали на карточку: показать место, а если надо дойти — пойти
  const s = nbStep(), p = nbTarget(); if (!s) return;
  if (IN || MN) return UI.toast(IN ? 'Сначала выйдите из дома' : 'Сначала выйдите из шахты', 'bad');
  if (s.k === 'bed' || s.k === 'decor') return setBuild(true, s.k === 'bed' ? 'build' : 'sad');
  if (s.k === 'order') return UI.open('orders');
  if (!p) return; UI.close(); const o = project(p.x, p.y, p.z);
  if (o.x < 60 || o.x > innerWidth - 60 || o.y < 200 || o.y > innerHeight - 140) { view.tx = p.x; view.tz = p.z; view.dist = Math.min(view.dist, 26); } // место уже видно — камеру не дёргать
  if (s.k === 'hi') return API.friendGo(nbGuide().id);
  if (s.k === 'help' || s.k === 'shop') { const g = gateOut(s.k === 'help' ? nbHelp() : nbShop()), w = heroPath((x, z) => Math.hypot(x - g.x, z - g.z) < 1.2, g); if (w) walkTo(w); }
}
bus.addEventListener('newbie', e => { // сосед радуется и зовёт к следующему делу
  const n = nbNpc(), s = nbStep(); nbT = 0; if (['bed', 'decor'].includes(e.detail.s.k)) setTimeout(() => build && setBuild(false), 700); if (!n) return; if (n.hid) npcShow(n);
  if (!n.seat && !n.fun) n.emo = { k: e.detail.end || e.detail.s.k !== 'hi' ? 'clap' : 'wave', t: T };
  if (s) setTimeout(() => nbStep() === s && bubble(n, tr(s.say), 7), e.detail.s.k === 'hi' ? 2600 : 900);
});
let nbSaid = false;
function nbTick(dt) {
  const s = nbStep(); if (!s && !nbEl) return;
  if ((nbT -= dt) < 0) {
    nbT = .4; nbAt = s && !IN && !MN && !build ? nbTarget() : null; const P = hero.root.position, N = s && nbNpc();
    if (s?.k === 'hi' && !nbSaid && Math.hypot(P.x - N.p.root.position.x, P.z - N.p.root.position.z) < 14) { nbSaid = true; N.emo = { k: 'wave', t: T }; bubble(N, tr(s.say), 9); }
    if (s?.k === 'shop' && !IN && !MN) { const j = nbShop(), g = j >= 0 && gateOut(j); if (j < 0 || plotAt(P.x, P.z) === j || Math.hypot(P.x - g.x, P.z - g.z) < 3.5) act.nbSee(S.nb); }
  }
  if (!nbEl) { nbEl = document.createElement('div'); nbEl.className = 'nbp'; nbEl.innerHTML = '<i></i>'; document.getElementById('floaters').appendChild(nbEl); }
  if (!s) { nbEl.remove(); nbEl = null; return; }
  nbEl.style.display = nbAt ? '' : 'none'; if (!nbAt) return;
  if (s.k === 'hi') Object.assign(nbAt, { x: nbNpc().p.root.position.x, z: nbNpc().p.root.position.z });
  // за краем экрана стрелка прижимается к краю и поворачивается к месту; точку за спиной камеры project отражает
  const v = new THREE.Vector3(nbAt.x, nbAt.y, nbAt.z).project(cam), f = v.z > 1 ? -1 : 1, m = 44, W = innerWidth, Hh = innerHeight, x = (v.x * f + 1) / 2 * W, y = (1 - v.y * f) / 2 * Hh, x1 = Math.max(m, Math.min(W - m, x)), y1 = Math.max(250, Math.min(Hh - 130, y)), off = f < 0 || x1 !== x || y > y1 || y < 90;
  const a = off ? Math.atan2(y - y1, x - x1) * 180 / Math.PI - 90 : 0;
  const say = !off && s.k === 'hi' && says.get(nbNpc())?.el; // не прятать стрелку за словами соседа
  nbEl.style.transform = `translate(${off ? x1 : x}px, ${(off ? y1 : y) - (say ? say.offsetHeight + 12 : 0)}px) rotate(${a}deg)`;
}
function npcDecide(n) { // чем заняться прямо сейчас
  const P = n.p.root.position, mine = n.n.plot, k = n.done ? 'yard' : n.plan.k, D = n.dog, onRoad = (x, z) => route(P, -1, null, null, { x, z });
  if (k === 'guide') { if (D) D.leash = false; return npcGo(n, nbRoute(P), { face: 0 }); }
  if (D?.leash && k !== 'dog') { if (plotAt(P.x, P.z) === mine) D.leash = false; else return npcGo(n, route(P, mine, atCell({ x: GATE.x, z: GATE.z - 3 }))); } // сначала отвести собаку домой
  if (k === 'sleep' || k === 'home') return npcGo(n, route(P, mine, atCell(doorOf(mine))), { hide: 'home' });
  if (k === 'museum' || k === 'job' && LIFE[n.n.id].job === 'museum') return npcGo(n, onRoad(MUSEUM.x, MUSEUM.z + 4.5), { hide: 'museum', sec: k === 'job' ? 1e9 : 45 + Math.random() * 40 });
  if (k === 'shop' || k === 'job' && LIFE[n.n.id].job === 'shop') { const s = shopAt(); if (s && !blockedFor(P, s.i, n.n.id)) return npcGo(n, route(P, s.i, nearItem(s.it), s.it.id), { hide: 'shop', sec: k === 'job' ? 1e9 : 25 + Math.random() * 30 }); }
  if (k === 'job' && LIFE[n.n.id].job !== 'shop') { const j = LIFE[n.n.id].job, [x, z, face] = jobSpot(j); return npcGo(n, onRoad(x, z), { face, work: j }); }
  if (k === 'market') { const m = MARKETS[npcs.indexOf(n) % 2]; return npcGo(n, onRoad(m.x - 1.6 + (npcs.indexOf(n) >> 1) * .68, m.z + 1.6), { face: Math.PI }); }
  if (k === 'skate' && fun) return npcGo(n, onRoad(RINK.x + 1 - npcs.indexOf(n) % 3, RINK.z + RINK.rz + .6), { fun: 'skate' });
  if (k === 'hill' && fun) return npcGo(n, onRoad(SF.HILL_IN.x, HILL.z + 2.2 + npcs.indexOf(n) % 3 * .5), { fun: 'hill' });
  if (k === 'fest' && festG) return npcGo(n, onRoad(RINK.x - 4 + npcs.indexOf(n) * .9, RINK.z + 5.5 + Math.random() * .6), { face: Math.PI });
  if (k === 'cafe') { const i = npcs.indexOf(n) % CHAIRS.length; return npcGo(n, onRoad(CAFE.x + CHAIRS[i][0], CAFE.z + CHAIRS[i][1]), { face: CHAIRS[i][2], sit: i }); }
  if (k === 'fair') return npcGo(n, onRoad(FAIR.x - 4 + npcs.indexOf(n) * .9, FAIR.z + 6.3 + Math.random()), { face: Math.PI });
  if (k === 'bench') { // свободная скамейка в парке или сквере
    const L = townPlots().filter(i => !blockedFor(P, i, n.n.id)).flatMap(i => S.plots[i].items.filter(it => it.type === 'bench' && (seatInfo(i, it.id)?.used || 0) < 2).map(it => [i, it]));
    if (L.length) { const [i, it] = L[Math.floor(Math.random() * L.length)]; npcGo(n, route(P, i, nearItem(it), it.id), null); n.go = { pi: i, id: it.id, pose: 'sit' }; return; }
  }
  if (k === 'dog' && D) {
    if (!D.leash) { if (plotAt(P.x, P.z) === mine) { D.leash = true; n.wait = 1.5; return; } return npcGo(n, route(P, mine, atCell(doorOf(mine)))); }
    const g = Math.floor(Math.random() * PLOTS.length), to = PLOTS[g].off || Math.hypot(PLOTS[g].x - P.x, PLOTS[g].z - P.z) > 45 ? { x: P.x + (Math.random() - .5) * 30, z: P.z } : gateOut(g); // прогулка недалеко
    return npcGo(n, route(P, -1, null, null, near1(to)));
  }
  npcStroll(n, k === 'visit' ? .75 : .1);
}
const near1 = p => ({ x: Math.max(-92, Math.min(92, p.x)), z: ROADS.flatMap(z => [z - SIDE, z + SIDE]).reduce((a, z) => Math.abs(z - p.z) < Math.abs(a - p.z) ? z : a) }); // ближайший тротуар
function npcTickWalk(n, dt) {
  if (n.help) { if (n.hid) npcShow(n); return palHelpTick(n, dt); }
  if ((n.pt = (n.pt || 0) - dt) <= 0) { n.pt = .5 + Math.random() * .3; npcPlan(n); }
  if (!n.ready) { // при входе в игру все уже на своих местах
    n.ready = true; npcDecide(n); const e = n.path.at(-1); if (e) { n.p.root.position.set(e.x, groundY(e.x, e.z), e.z); n.path = []; }
  }
  if (n.hid) { if ((n.hidT -= dt) > 0) return; npcShow(n); n.done = true; n.wait = .5; }
  if (n.seat) { seatPose(n, T); if ((n.wait -= dt) > 0) return; if (n.plan.k === 'bench' && !n.done) { n.wait = 5; return; } standUp(n); n.wait = 1 + Math.random() * 2; return; }
  if (n.fun) return npcFun(n, dt);
  if (n.pause > 0) { n.pause -= dt; const N = n.p.root.position, Q = n.mate.p.root.position; turn(n.p.root, Math.atan2(Q.x - N.x, Q.z - N.z), dt); idle(n, dt); return; }
  if (n.look > 0) { n.look -= dt; const P = hero.root.position, N = n.p.root.position; turn(n.p.root, Math.atan2(P.x - N.x, P.z - N.z), dt); }
  if (stepWalker(n, dt, n.plan?.k === 'guide' ? 3.4 : 1.9)) return;
  if (n.go) { const g = n.go; n.go = null; if (!blockedFor(n.p.root.position, g.pi, n.n.id) && sitDown(n, g.pi, g.id, g.pose)) { n.wait = 10 + Math.random() * 14; return; } }
  if (n.dest) {
    const d = n.dest; n.dest = null;
    if (d.hide) { n.hid = d.hide; n.hidT = d.sec || 1e9; n.p.root.visible = false; n.emo = null; return; }
    if (d.fun) { const P = n.p.root.position; n.fun = { k: d.fun, t: 0, a: 1.57, x: P.x, z: P.z }; return; }
    if (d.face != null) { n.on = d; if (d.work) npcTool(n, SHOVEL[d.work] || null); }
  }
  if (n.on?.sit != null && !n.done && n.plan.k === 'cafe') { if (H.seat?.pose === 'cafe' && H.seat.id === n.on.sit) { cafeOff(n); n.on = null; n.done = true; n.wait = 0; } else return cafeSit(n, n.on.sit, T); }
  idle(n, dt);
  if (n.on && !n.done && ['guide'].includes(n.plan.k)) { const P = hero.root.position, N = n.p.root.position; turn(n.p.root, Math.atan2(P.x - N.x, P.z - N.z), dt); return; }
  if (n.on && !n.done && ['job', 'market', 'fair'].includes(n.plan.k)) { if (!(n.look > 0)) turn(n.p.root, n.on.face, dt); npcWork(n, dt); return; }
  if ((n.wait -= dt) > 0) return;
  n.wait = n.plan.k === 'dog' ? 1 + Math.random() * 3 : 3 + Math.random() * 7;
  npcDecide(n);
}
function npcWork(n, dt) {
  const [L, R] = n.p.arms, w = n.on.work, t = T + npcs.indexOf(n) * 1.7;
  if (w === 'fish') { R.rotation.x = -1.15 + Math.sin(t * .8) * .05; L.rotation.x = -.9; return; }
  if (w === 'sweep') { // метёт тротуар, понемногу переходя
    R.rotation.x = -.75 + Math.sin(t * 4) * .3; L.rotation.x = -.6 + Math.sin(t * 4) * .3;
    if ((n.sw = (n.sw ?? 5) - dt) < 0) { n.sw = 4 + Math.random() * 4; const d = n.on; npcGo(n, [{ x: MUSEUM.x - 8 + Math.random() * 16, z: ROADS[0] - SIDE }], d); } return;
  }
  if (w && SHOVEL[w]) { if (t % 9 < 6.5) { const a = t * (w === 'pit' ? 4 : 6); R.rotation.x = -1.35 - Math.sin(a) * .75; if (w === 'pit') L.rotation.x = R.rotation.x; } return; }
  if (!n.emo && (n.sw = (n.sw ?? 6) - dt) < 0) { n.sw = 9 + Math.random() * 14; n.emo = { k: w ? 'wave' : Math.random() < .6 ? 'clap' : 'laugh', t: T }; } // торговец зазывает, гость радуется
}
// встретились на улице — остановились и помахали друг другу
function npcMeet() {
  for (let i = 0; i < npcs.length; i++) for (let j = i + 1; j < npcs.length; j++) {
    const a = npcs[i], b = npcs[j]; if (a.hid || b.hid || a.seat || b.seat || a.fun || b.fun || !a.path.length || a.pause > 0 || b.pause > 0 || T < (a.met || 0) || T < (b.met || 0)) continue;
    const A = a.p.root.position, B = b.p.root.position; if (Math.hypot(A.x - B.x, A.z - B.z) > 2) continue;
    for (const [n, m, d] of [[a, b, .2], [b, a, .7]]) { n.met = T + 50; if (n.on?.work) { n.emo = { k: 'wave', t: T + d }; continue; } n.pause = 3.4; n.mate = m; n.emo = { k: 'wave', t: T + d }; }
  }
}
// собаки жителей: днём бродят по двору, вечером гуляют на поводке
for (const n of npcs) {
  const c = LIFE[n.n.id]?.dog; if (c == null) continue;
  const o = M.pet('dog'), tint = ['#ffffff', '#8c7a72', '#ffd8a0', '#b9c2d6'][c]; o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(tint); } }); o.scale.multiplyScalar([1, 1.15, .9, .8][c]);
  const p = gateIn(n.n.plot); o.position.set(p.x + .8, 0, p.z); scene.add(o);
  const rope = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(21), 3)), new THREE.LineBasicMaterial({ color: '#7a2f2a' })); rope.frustumCulled = false; rope.visible = false; scene.add(rope);
  n.dog = { o, rope, walk: 0, run: false, path: [], wait: 2, leash: false };
}
function dogsTick(dt, t) {
  for (const n of npcs) {
    const D = n.dog; if (!D) continue; const Q = D.o.position, P = n.p.root.position;
    D.o.visible = !(n.hid === 'home' && n.plan?.k === 'sleep'); D.rope.visible = D.leash && !n.hid; if (!D.o.visible) continue;
    if (D.leash) {
      follow(D, P, n.p.root.rotation.y, dt); D.path = [];
      const a = D.rope.geometry.attributes.position, h = n.p.root.rotation.y, hx = P.x - Math.cos(h) * .3, hz = P.z + Math.sin(h) * .3, r = D.o.rotation.y, s = D.o.scale.x, nx = Q.x + Math.sin(r) * .19 * s, nz = Q.z + Math.cos(r) * .19 * s;
      for (let i = 0; i < 7; i++) { const u = i / 6; a.setXYZ(i, hx + (nx - hx) * u, P.y + .62 + (Q.y + .42 * s - P.y - .62) * u - Math.sin(u * Math.PI) * .16, hz + (nz - hz) * u); } a.needsUpdate = true;
    } else {
      const q = D.path[0]; D.run = !!q;
      if (q) { const dx = q.x - Q.x, dz = q.z - Q.z, d = Math.hypot(dx, dz), sp = dt * 1.5; if (d < sp) { Q.x = q.x; Q.z = q.z; D.path.shift(); } else { Q.x += dx / d * sp; Q.z += dz / d * sp; turn(D.o, Math.atan2(dx, dz), dt); } D.walk += dt * 9; }
      else if ((D.wait -= dt) < 0) { D.wait = 4 + Math.random() * 9; if (Math.hypot(Q.x - cur.tx, Q.z - cur.tz) < 45) D.path = route(Q, n.n.plot, atCell({ x: Math.floor(Math.random() * COLS), z: 5 + Math.floor(Math.random() * 9) })); }
    }
    petLegs(D, dt, t); Q.y = groundY(Q.x, Q.z) + (D.run ? Math.abs(Math.sin(D.walk)) * .04 : 0);
  }
}
// ---------- дачники: живут на участке, гуляют по двору, в конце ждут у калитки с чемоданом (правила — dacha.js) ----------
const dachs = new Map(), dachTold = new Set();
const caseModel = () => { const k = new Kit(.02); k.box(.3, .24, .12, '#8a4a2a', 0, -.12, 0, 0, 0, 0, .03); for (const s of [-1, 1]) k.box(.035, .25, .13, '#e8b83a', s * .08, -.12, 0, 0, 0, 0, .01); k.box(.1, .04, .03, '#3a2a1e', 0, .02, 0, 0, 0, 0, .01); const m = k.mesh(); m.castShadow = true; return m; };
function dachSync() {
  const want = new Set(), ms = nowMs();
  S.plots.forEach((p, i) => { if (!p?.dg || !views[i]) return; for (const o of p.dg) {
    const C = DACHA[o.g], key = i + ':' + o.g; if (!C) continue; want.add(key); let w = dachs.get(key); if (w?.bye) { scene.remove(w.p.root); dachs.delete(key); w = null; }
    if (!w) {
      const q = M.person({ ...C.look, skin: '#f0c8a4' }), at = ms - o.t < 25e3 ? gateOut(i) : gateIn(i); scene.add(q.root); q.root.position.set(at.x, 0, at.z); tag(q.root, { dach: o.g, dpi: i, pi: -22 });
      w = { p: q, g: o.g, pi: i, path: [], wait: .5, walk: 0, speed: .55, seat: null, hid: false, bag: caseModel() }; w.bag.position.set(0, -.5, .02); q.arms[0].add(w.bag); dachs.set(key, w);
      if (ms - o.t < 25e3) { w.fresh = true; w.emo = { k: 'wave', t: T + .4 }; } else { w.skip = true; w.wait = 0; } }
    w.end = o.e;
  } });
  for (const [key, w] of dachs) if (!want.has(key) && !w.bye) { // уезжает: помахал и пошёл по улице
    if (w.seat) standUp(w); w.hid = false; w.p.root.visible = true; w.bag.visible = true; const P = w.p.root.position; w.bye = T + 40; w.wait = 1.6; w.emo = { k: 'wave', t: T }; w.path = views[w.pi] ? route(P, -1, null, null, near1({ x: P.x + (P.x > 0 ? -26 : 26), z: P.z })) : [];
  }
  for (const st of daNow().s) { const k = st.g + st.t; if (ms >= daEnd(st) && !dachTold.has(k)) { dachTold.add(k); UI.toast(`${DACHA[st.g].icon} 🧳 ${tr(DACHA[st.g].name)}`, 'big'); } }
}
function dachTick(w, key, dt) {
  const P = w.p.root.position, i = w.pi;
  if (w.bye) { if ((w.wait -= dt) > 0) { idle(w, dt); return; } if (!stepWalker(w, dt, 2.6) || T > w.bye) { scene.remove(w.p.root); dachs.delete(key); } return; }
  const ms = nowMs(), out = ms >= w.end, h = hourAt(ms), night = !out && (h >= 22.3 || h < 6.6), I = S.plots[i].items, house = I.find(o => o.type === 'guesthouse') || I.find(o => o.type === 'house');
  w.bag.visible = out || !!w.fresh;
  if (w.look > 0) { w.look -= dt; if (!w.seat) { const Q = hero.root.position; turn(w.p.root, Math.atan2(Q.x - P.x, Q.z - P.z), dt); idle(w, dt); return; } }
  if (w.hid) { if (night) return; w.hid = false; w.p.root.visible = true; w.mode = ''; w.wait = 0; }
  const mode = out ? 'out' : night ? 'night' : w.fresh ? 'in' : ''; if (w.mode !== mode) { w.mode = mode; if (w.seat) standUp(w); w.go = null; w.wait = 0; w.path = []; w.there = false; }
  if (w.skip && w.path.length) { const e = w.path.at(-1); w.skip = false; P.x = e.x; P.z = e.z; w.path = []; } // при входе в игру гость уже на месте
  if (w.seat) { seatPose(w, T); if ((w.wait -= dt) < 0) { standUp(w); w.wait = 1 + Math.random() * 3; } return; }
  if (stepWalker(w, dt, 1.9)) return;
  if (w.go) { const g = w.go; w.go = null; if (sitDown(w, i, g.id, g.pose)) { w.wait = 14 + Math.random() * 16; return; } }
  if (w.there) { if (mode === 'night') { w.hid = true; w.p.root.visible = false; return; } if (mode === 'in') { w.fresh = false; return; } }
  idle(w, dt); if (mode === 'out' && w.there) { const g = gateOut(i); turn(w.p.root, Math.atan2(g.x - P.x, g.z - P.z), dt); if (!w.emo && Math.random() < dt * .12) w.emo = { k: 'wave', t: T }; return; }
  if ((w.wait -= dt) > 0) return; w.wait = 3 + Math.random() * 6;
  if (mode) { w.there = true; w.path = route(P, i, mode === 'out' ? atCell({ x: GATE.x - 1, z: GATE.z - 1 }) : house ? nearItem(house) : atCell(GATE), mode === 'out' ? null : house?.id); return; }
  const L = I.filter(it => def(it).seat && (seatInfo(i, it.id)?.used || 0) < SEATS[it.type].slots.length);
  if (L.length && Math.random() < .45) { const it = L[Math.floor(Math.random() * L.length)]; w.path = route(P, i, nearItem(it), it.id); w.go = { id: it.id, pose: it.type === 'bench' || it.type === 'swing' ? 'sit' : Math.random() < .3 ? 'lie' : 'bathe' }; return; }
  w.path = route(P, i, atCell({ x: Math.floor(Math.random() * COLS), z: 4 + Math.floor(Math.random() * (ROWS - 4)) }));
}
const dachAt = g => { for (const w of dachs.values()) if (w.g === g && isMine(w.pi) && !w.bye) return w; };
function dachBubbles(seen) { // чемодан — пора проводить, угощение — уже есть чем порадовать
  if (IN || MN || build) return; const ms = nowMs();
  for (const st of daNow().s) {
    const w = dachAt(st.g); if (!w || w.hid) continue; const f = st.w.find(x => x[0] === 'g'), end = ms >= daEnd(st), icon = end ? '🧳' : !st.f && haveGoods(f[1]) >= f[2] ? goodsInfo(f[1]).icon : null; if (!icon) continue;
    const key = 'da' + st.g, m = bubbleMat(icon, end ? '#5ea65a' : '#d49a2a'); seen.add(key); let b = bubbles.get(key); if (!b) { b = new THREE.Sprite(m); b.center.set(.5, 0); b.renderOrder = 5; overlay.add(b); bubbles.set(key, b); }
    b.material = m; b.userData = { pick: { dach: st.g, dpi: w.pi, pi: -22 }, base: w.p.root.position, up: w.seat ? 1.95 : 1.85, s: end ? 1 : .75, ph: w.pi };
  }
}
function dachClick(p) {
  const w = dachs.get(p.dpi + ':' + p.dach); if (!w || w.bye) return; w.look = 3; if (!w.seat) { w.path = []; w.go = null; w.there = false; w.wait = 3; w.emo = { k: 'wave', t: T }; } bubble(w, tr(DACHA[p.dach].hi), 5);
  if (isMine(p.dpi)) UI.open('dacha');
}
// вечером хозяева ложатся спать — окна гаснут; свой дом светится всегда
function windowsTick() {
  const ms = nowMs();
  views.forEach((v, i) => {
    const o = S.plots[i]?.owner, dark = !!o && o !== 'me' && o !== 'town' && darkAt(o, ms); v.dark = dark;
    for (const it of S.plots[i]?.items || []) if (it.type === 'house') v.objs.get(it.id)?.o.traverse(m => { if (m.isMesh && (m.material === M.matWin || m.material === M.matWinOff)) m.material = dark ? M.matWinOff : M.matWin; });
  });
}
function npcStroll(n, far) { // по двору, в гости или до чужой калитки
  const from = n.p.root.position, mine = n.n.plot;
  const r = Math.random() < far ? .6 + Math.random() * .4 : 0, c = { x: Math.floor(Math.random() * COLS), z: Math.floor(Math.random() * ROWS) };
  let guest = 0; for (let q = 0; q < 8; q++) { guest = Math.floor(Math.random() * PLOTS.length); if (Math.hypot(PLOTS[guest].x - from.x, PLOTS[guest].z - from.z) < 45) break; } // недалеко
  const gOff = PLOTS[guest].off, here = plotAt(from.x, from.z), seatHere = here >= 0 && views[here] && S.plots[here].items.filter(it => def(it).seat && (seatInfo(here, it.id)?.used || 0) < SEATS[it.type].slots.length);
  if (seatHere && seatHere.length && Math.random() < .4) { // присесть или искупаться
    const it = seatHere[Math.floor(Math.random() * seatHere.length)];
    n.path = route(from, here, nearItem(it), it.id); n.go = { pi: here, id: it.id, pose: Math.random() < .3 ? 'lie' : 'bathe' }; return;
  }
  if (r < .6 || here >= 0 && here !== mine) { // по своему двору (с улицы и из гостей — домой)
    n.path = blockedFor(from, mine, n.n.id) ? [] : route(from, mine, atCell(c));
  } else if (r < .8 && guest !== mine && !gOff && !blockedFor(from, guest, n.n.id)) { // в гости через открытую калитку
    n.path = route(from, guest, atCell(c));
  } else { // прогулка по улице до чужой калитки
    if (gOff) return;
    const to = gateOut(guest); to.x += (Math.random() - .5) * 3;
    n.path = route(from, -1, null, null, to);
  }
}

// ---------- машины и куры ----------
const cars = ROADS.flatMap(z => [[z - .8, 1], [z + .8, -1]]).map(([z, dir], i) => {
  const o = M.carModel(['#d8473b', '#3d7ac4', '#f0c040', '#5a9a5a', '#f4f1ea', '#7a5aa8'][i % 6]); o.rotation.y = dir > 0 ? 0 : Math.PI; o.position.set(-90 + i * 31, 0, z); o.add(headlight()); scene.add(o);
  return { o, dir, v: 5.5 + Math.random() * 3 };
});
// животные не выходят за ограду своего участка
const inYard = (i, k, v) => { const c = PLOTS[i][k], h = (k === 'x' ? PW : PD) / 2 - .9; return Math.min(c + h, Math.max(c - h, v)); };
const hens = new Map();
let FEED = null; // какой пруд сейчас кормят (ключ участок:предмет)
function syncChickens() {
  const seen = new Set();
  S.plots.forEach((p, i) => views[i] && p.items.forEach(it => {
    if ((!animals(it) && it.type !== 'pond') || (moving && moving.id === it.id)) return;
    const key = i + ':' + it.id; seen.add(key);
    const pos = itemPos(it), c = toWorld(i, pos.x, pos.z);
    let h = hens.get(key);
    if (!h && it.type === 'pond') { h = ['#f4f0e6', '#8a6a4a', '#f4f0e6'].map((col, j) => { const o = M.duck(col), a = j * 2.1; o.position.set(c.x + Math.cos(a) * .5, .02, c.z + Math.sin(a) * .5); scene.add(o); return { o, tx: o.position.x, tz: o.position.z, wait: Math.random() * 3, r: .15, v: .3, duck: true, key }; }); hens.set(key, h); } // утки в пруду
    if (!h) hens.set(key, h = []);
    const n = animals(it); // куры, овцы, кролики: столько, сколько куплено
    while (n && h.length > n) scene.remove(h.pop().o);
    while (h.length < n) {
      const j = h.length, o = it.type === 'cowshed' ? cow(j) : it.type === 'sheepfold' ? M.sheep() : it.type === 'rabbits' ? M.bunny(['#f4f0e8', '#b8a890', '#8a7a68'][j % 3]) : M.chicken(j % 3 === 1 ? '#c8763a' : '#f8f4ea'), sh = it.type === 'sheepfold' || it.type === 'cowshed', a = j * 2.1;
      o.position.set(inYard(i, 'x', c.x + Math.cos(a) * 1.5), 0, inYard(i, 'z', c.z + Math.sin(a) * 1.5)); scene.add(o); h.push({ o, pi: i, tx: o.position.x, tz: o.position.z, wait: Math.random() * 3, r: sh ? 1.5 : 1.2, v: sh ? .45 : .7, hop: it.type === 'rabbits' });
    }
    h.forEach(x => x.c = c);
  }));
  for (const [k, h] of hens) if (!seen.has(k)) { h.forEach(x => scene.remove(x.o)); hens.delete(k); }
}
// питомцы: свой и других игроков; бегут за хозяином, стоят рядом и виляют хвостом
const pets = new Map(); let petBub = null, petHop = 0;
const petV = new THREE.Vector3();
function follow(p, P, ry, dt, fast) { // бежать за хозяином
  const Q = p.o.position, dx = P.x - Q.x, dz = P.z - Q.z, d = Math.hypot(dx, dz);
  if (d > 14) { Q.set(P.x - Math.sin(ry) * .9, P.y, P.z - Math.cos(ry) * .9); return false; }
  p.run = d > (p.run ? 1 : 1.7);
  if (p.run) { const sp = Math.min(d - .9, dt * Math.min(fast ? 11 : 5.5, 1.2 + d * (fast ? 3 : 1.3))); Q.x += dx / d * Math.max(0, sp); Q.z += dz / d * Math.max(0, sp); p.walk += dt * 13; }
  if (d > .2) turn(p.o, Math.atan2(dx, dz), dt * (p.run ? 1 : .3));
  return true;
}
function petLegs(p, dt, t) {
  const u = p.o.userData; if (u.wings) { u.wings.forEach((w, j) => { w.rotation.z = (j ? 1 : -1) * Math.sin(t * (p.run ? 17 : 11)) * .75; }); u.body.rotation.x = p.run ? .35 : .1; } u.legs.forEach((l, j) => { l.rotation.x = p.run ? Math.sin(p.walk + (j % 3 ? Math.PI : 0)) * .7 : l.rotation.x * Math.max(0, 1 - dt * 10); });
  u.tail.rotation.y = Math.sin(t * (p.run ? 12 : 6)) * .45;
}
function petsTick(dt, t) {
  const want = [['me', S.pet?.k, hero.root.position, hero.root.rotation.y]]; others.forEach((o, id) => want.push([id, o.petK, o.p.root.position, o.p.root.rotation.y]));
  const seen = new Set();
  for (const [id, k, P, ry] of want) {
    if (!k || others.get(id)?.hid) continue; seen.add(id);
    let p = pets.get(id); if (p && p.k !== k) { scene.remove(p.o); p = null; }
    if (!p) { p = { o: M.pet(k), k, walk: 0, run: false }; p.o.position.set(P.x - Math.sin(ry) * .9, P.y, P.z - Math.cos(ry) * .9); if (id === 'me') tag(p.o, { pet: 1 }); scene.add(p.o); pets.set(id, p); }
    const Q = p.o.position, w = id === 'me' ? H : others.get(id), air = k === 'parrot' || k === 'gull' || k === 'ghost';
    if (w?.riding && w.bike.userData.cart && !air) { BK.petSeat(w.bike, id === 'me' ? bagFill() : .4, petV); Q.copy(petV); p.o.rotation.y = ry + (w.bike.userData.t > 2 ? 0 : w.bike.userData.cart.rotation.y); p.run = false; petLegs(p, dt, t); continue; } // едет в тележке
    if (!follow(p, P, ry, dt, w?.riding)) continue;
    petLegs(p, dt, t);
    if (id === 'me' && petHop > 0) petHop -= dt;
    Q.y = (IN || MN ? P.y : groundY(Q.x, Q.z)) + (k === 'parrot' || k === 'gull' || k === 'ghost' ? .85 + Math.sin(t * 2.6) * .08 : 0) + (p.run ? Math.abs(Math.sin(p.walk)) * .05 : id === 'me' && petHop > 0 ? Math.abs(Math.sin(petHop * 9)) * .25 : 0);
  }
  for (const [id, p] of pets) if (!seen.has(id)) { scene.remove(p.o); pets.delete(id); }
  // находка: подарок над головой
  const me = pets.get('me'), on = !!me && petReady() && !IN && !MN;
  if (on && !petBub) { petBub = new THREE.Sprite(bubbleMat('🎁', '#e0902a')); petBub.center.set(.5, 0); petBub.renderOrder = 6; petBub.userData.pick = { pet: 1 }; overlay.add(petBub); }
  if (petBub) { petBub.visible = on; if (on) { petBub.position.set(me.o.position.x, me.o.position.y + .95 + Math.sin(t * 3) * .07, me.o.position.z); petBub.scale.set(.8, .93, 1); } }
}
// ---------- ночные гости: лиса, ёжик, сова ----------
const rayDown = new THREE.Raycaster(); rayDown.camera = cam;
const yardSpot = g => { const P = PLOTS[g.pi], farm = g.k === 'fox' && S.plots[g.pi].items.find(it => animals(it)), c = farm ? toWorld(g.pi, itemPos(farm).x, itemPos(farm).z) : null, a = Math.random() * 6.28, r = 1.7 + Math.random() * 1.6;
  let q = null; for (let i = 0; i < 12; i++) { q = c && Math.random() < .7 ? { x: c.x + Math.cos(a + i) * r, z: c.z + Math.sin(a + i) * r } : { x: P.x + (Math.random() - .5) * PW, z: P.z + (Math.random() - .5) * PD }; q = { x: inYard(g.pi, 'x', q.x), z: inYard(g.pi, 'z', q.z) };
    if (!S.plots[g.pi].items.some(it => { const d = def(it); if (d.path) return false; const p = itemPos(it), w = toWorld(g.pi, p.x, p.z), [fw, fd] = fp(it.type, it.r); return Math.abs(q.x - w.x) < fw / 2 + .2 && Math.abs(q.z - w.z) < fd / 2 + .2; })) break; } return q; };
function guestSync() {
  const list = visitors(), want = new Map(list.map(v => [v.k, v.pi]));
  for (const [k, g] of NG.guests) if (g.mode !== 'leave' && (want.get(k) !== g.pi || !views[g.pi])) { if (views[g.pi] && !IN && !MN) NG.leaveGuest(k, hero.root.position); else NG.dropGuest(scene, k); }
  if (IN || MN) return;
  for (const [k, pi] of want) {
    if (NG.guests.has(k) || !views[pi]) continue;
    if (k === 'owl') { const w = toWorld(pi, PW / 2 - .02, PD / 2 - .02); rayDown.set(new THREE.Vector3(w.x, 14, w.z), new THREE.Vector3(0, -1, 0)); const h = rayDown.intersectObject(views[pi].g, true).find(q => q.object.isMesh && q.object.visible && q.point.y < 3.5); NG.addGuest(scene, k, pi, w.x, h && h.point.y > .3 ? h.point.y : 1.1, w.z); }
    else { const g = { k, pi }, q = yardSpot(g); NG.addGuest(scene, k, pi, q.x, 0, q.z); }
  }
}
function critterDone(k) {
  const g = NG.guests.get(k); if (!g || g.mode === 'leave') return; const P = g.o.position, wp = { x: P.x, y: P.y + 1, z: P.z }, r = act.critter(k); if (typeof r === 'string') return UI.toast(r, 'bad');
  UI.floater(wp, r.coins ? `🦊 +${money(r.coins)} <small>+${r.xp} ⭐</small>` : r.g ? `🦔 ${RES[r.g].icon} +${r.n} 🏠 <small>+${r.xp} ⭐</small>` : `🦉 <small>+${r.xp} ⭐</small>`, 'plant'); if (r.min) cheerToast('🦉', { k: 'xp', min: r.min });
  NG.leaveGuest(k, hero.root.position);
}
function petClick() {
  const p = pets.get('me'); if (!p) return; const P = p.o.position;
  if (!petReady()) { petHop = .7; return UI.floater({ x: P.x, y: 1.1, z: P.z }, '❤️', 'plant'); }
  const r = act.petGift(); if (typeof r === 'string') return UI.toast(r, 'bad');
  petHop = .7; UI.floater({ x: P.x, y: 1.3, z: P.z }, r.k === 'coins' ? `+${money(r.n)}` : `${goodsInfo(r.k).icon} +${r.n} 🎒`, 'plant');
}
function animHens(dt, t) {
  for (const h of hens.values()) for (const x of h) {
    if (x.duck && FEED === x.key && x.wait > .5) { // кормят — плывут к берегу, где стоит человечек
      const P0 = hero.root.position, ax = P0.x - x.c.x, az = P0.z - x.c.z, ad = Math.hypot(ax, az) || 1, j = h.indexOf(x) - 1;
      x.tx = x.c.x + ax / ad * .75 - az / ad * j * .28; x.tz = x.c.z + az / ad * .75 + ax / ad * j * .28; x.wait = .5;
    }
    const P = x.o.position, dx = x.tx - P.x, dz = x.tz - P.z, d = Math.hypot(dx, dz);
    if (x.duck) { // плывёт и покачивается на воде
      if (d > .05) { P.x += dx / d * Math.min(d, dt * x.v * (FEED === x.key ? 2 : 1)); P.z += dz / d * Math.min(d, dt * x.v * (FEED === x.key ? 2 : 1)); turn(x.o, Math.atan2(dx, dz), dt); }
      else if ((x.wait -= dt) < 0) { const a = Math.random() * 6.28, r = .2 + Math.random() * .6; x.tx = x.c.x + Math.cos(a) * r; x.tz = x.c.z + Math.sin(a) * r; x.wait = 2 + Math.random() * 4; }
      P.y = .02 + Math.sin(t * 2.4 + x.tx * 7) * .012; x.o.rotation.x = FEED === x.key && d < .1 ? Math.max(0, Math.sin(t * 6 + x.tx)) * .5 : 0; continue;
    }
    if (d > .05) { P.x += dx / d * Math.min(d, dt * x.v); P.z += dz / d * Math.min(d, dt * x.v); turn(x.o, Math.atan2(dx, dz), dt); x.o.rotation.x = 0; P.y = x.hop ? Math.abs(Math.sin(t * 9)) * .12 : Math.abs(Math.sin(t * 14)) * .03; }
    else { x.o.rotation.x = Math.max(0, Math.sin(t * 5 + x.tx * 9)) * .5; if ((x.wait -= dt) < 0) { const a = Math.random() * 6.28, r = x.r + Math.random() * .7; x.tx = x.c.x + Math.cos(a) * r; x.tz = x.c.z + Math.sin(a) * r; if (x.pi != null) { x.tx = inYard(x.pi, 'x', x.tx); x.tz = inYard(x.pi, 'z', x.tz); } x.wait = 1 + Math.random() * 3; } }
  }
}

// ---------- режим «Обустроить» и размещение ----------
let build = false, PL = null; // PL: {type, r, moving, it}
const ghostMat = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .62, emissive: '#1f6a12', emissiveIntensity: .6, depthWrite: false });
const footMat = new THREE.MeshBasicMaterial({ color: '#5bd35b', transparent: true, opacity: .35, depthWrite: false });
const ghost = new THREE.Group(); scene.add(ghost); ghost.visible = false;
let ghostFoot = null;
let buildMode = 'build'; // build — «Стройка», sad — «Сад»
function setBuild(on, mode = 'build') {
  if (MN && on) return UI.toast('Сначала выйдите из шахты', 'bad');
  if (IN?.museum && on) return UI.toast('Сначала выйдите из музея', 'bad');
  if (IN?.town && on) return UI.toast('Сначала вернитесь из городка', 'bad');
  if (IN && on) mode = 'home'; // дома — каталог мебели
  if (on && (mode === 'build' || mode === 'sad') && !nbOpen(mode)) return; // новичку эта кнопка ещё не открыта
  if (on && build && mode !== buildMode) cancelPlace();
  if (on && mode === 'edit' && !S.admin) return;
  if (build && buildMode === 'edit' && (!on || mode !== 'edit')) editTool(null);
  build = on; buildMode = mode; if (!on) cancelPlace(); else setSeed(null);
  views.forEach((v, i) => v.grid.visible = on && editable(i));
  UI.showCatalog(on, mode); UI.close(); UI.refresh();
  if (IN) document.getElementById('leave')?.classList.toggle('hide', !!on);
  if (on && mode === 'home') UI.toast('Выберите мебель в каталоге или нажмите на свою, чтобы переставить');
  else if (on) UI.toast(mode === 'edit' ? 'Редактор карты: выберите, что поставить, или нажмите на дерево, предмет улицы или участок' : mode === 'sad' ? 'Выберите дерево, куст или цветы и нажмите на свой участок' : 'Выберите предмет в каталоге или нажмите на свой предмет, чтобы переставить');
}
function makeGhost() {
  ghost.clear();
  if (PL.home) {
    const o = ROOM.furnModel(PL.type, PL.my); o.traverse(m => { if (m.isLight) m.visible = false; if (m.isMesh) { m.material = ghostMat; m.castShadow = false; } }); ghost.add(o);
    const [w, d] = ffp(PL.type, 0); ghostFoot = new THREE.Mesh(new THREE.PlaneGeometry(w - .06, d - .06), footMat); ghostFoot.rotation.x = -Math.PI / 2; ghostFoot.position.y = .1; ghost.add(ghostFoot);
    ghost.visible = false; return;
  }
  const sample = PL.it ? { ...PL.it, r: 0 } : { type: PL.type, r: 0 };
  const hs = PL.moving ? S.plots[PL.moving.pi].house : START_HOUSE;
  const o = M.itemModel(sample, hs, 0); o.traverse(m => { if (m.isMesh) { m.material = ghostMat; m.castShadow = false; } });
  ghost.add(o);
  const [w, d] = fp(PL.type, 0);
  ghostFoot = new THREE.Mesh(new THREE.PlaneGeometry(w - .06, d - .06), footMat); ghostFoot.rotation.x = -Math.PI / 2; ghostFoot.position.y = .05; ghost.add(ghostFoot);
  ghost.visible = false;
}
function startPlace(type) {
  if (IN) { // мебель
    const M = parseMy(type); if (M) { if (!M.furn || !S.mk?.includes(type)) return; PL = { type: M.furn, my: type, r: 0, moving: null, home: true }; makeGhost(); placeBar(); UI.close(); UI.refresh(); return; }
    const f = FURN[type]; if (!f) return;
    if (level().lvl < f.lvl) return UI.toast(tr('{} откроется на {} уровне', tr(f.name), f.lvl), 'bad');
    if (S.coins < f.price) return UI.toast('Не хватает монет', 'bad');
    PL = { type, r: 0, moving: null, home: true }; makeGhost(); placeBar(); UI.close(); UI.refresh(); return;
  }
  const d = ITEMS[type];
  if (!S.admin && level().lvl < d.lvl) return UI.toast(tr('{} откроется на {} уровне', tr(d.name), d.lvl), 'bad');
  if (!S.admin && S.coins < d.price) return UI.toast('Не хватает монет', 'bad');
  PL = { type, r: 0, moving: null }; makeGhost(); placeBar(); UI.close(); UI.refresh();
}
function startMove(pi, id) {
  const it = item(pi, id); if (!it) return;
  if (!build) setBuild(true);
  PL = { type: it.type, r: it.r, moving: { pi, id }, it: { ...it } }; moving = { pi, id };
  const [w, d] = fp(it.type, it.r); PL.at = toWorld(pi, -COLS / 2 + it.x + Math.floor((w - 1) / 2) + .5, -ROWS / 2 + it.z + Math.floor((d - 1) / 2) + .5);
  makeGhost(); updateGhost(PL.at); placeBar(); syncAll();
}
function cancelPlace() { const h = PL?.home; PL = null; moving = null; ghost.visible = false; UI.placeBar(null); if (h) syncHome(); else syncAll(); UI.refresh(); }
// постройку сначала ставим «призраком» (PL.at), двигаем пальцем или мышью, а покупаем по OK; дорожки рисуются сразу
function placeBar() {
  if (!PL) return UI.placeBar(null);
  const d = PL.home ? FURN[PL.type] : ITEMS[PL.type], pin = PL.at && !d.path;
  const hint = d.path ? tr('проведите по своему участку.') : pin ? tr('перетащите, если нужно, и нажмите OK.') : PL.home ? tr('нажмите на свободное место в комнате.') : tr('нажмите на свой участок.');
  UI.placeBar(`${tr(PL.moving ? 'Переставляем' : 'Ставим')}: <b>${d.icon} ${tr(d.name)}</b>${PL.moving || PL.my || d.won ? '' : ` · ${money(d.price)}`} <span class="ph">— ${hint}</span>`, pin ? !!ghostAt?.ok : null);
}
function okPlace() { if (PL?.at) { updateGhost(PL.at); commitPlace(); } }
let ghostAt = null;
function updateGhost(hit) {
  ghostAt = null;
  if (!PL || !hit) { ghost.visible = false; return; }
  if (PL.home) { // клетки комнаты
    const { W, D } = IN.room, [w, d] = ffp(PL.type, PL.r);
    const cx = Math.floor(hit.x - (ROOM.RX - W / 2)), cz = Math.floor(hit.z - (ROOM.RZ - D / 2));
    const x = Math.min(W - w, Math.max(0, cx - Math.floor((w - 1) / 2))), z = Math.min(D - d, Math.max(0, cz - Math.floor((d - 1) / 2)));
    const ok = homeFits(S.home?.items || [], { type: PL.type, x, z, r: PL.r, f: IN.floor }, PL.moving) && (PL.moving != null || PL.my || (FURN[PL.type].won ? wonLeft(PL.type) > 0 : S.coins >= FURN[PL.type].price));
    const p = ROOM.furnPos(W, D, { x, z }, w, d); ghost.position.set(p.x, .02, p.z); ghost.rotation.y = PL.r * Math.PI / 2; ghost.visible = true;
    ghostMat.emissive.set(ok ? '#1f6a12' : '#8a1a10'); footMat.color.set(ok ? '#5bd35b' : '#e0503a');
    ghostAt = { home: true, x, z, ok }; return;
  }
  const pi = plotAt(hit.x, hit.z);
  if (pi < 0) { ghost.visible = false; return; }
  const [w, d] = fp(PL.type, PL.r), c = cellAt(pi, hit.x, hit.z);
  const x = Math.min(COLS - w, Math.max(0, c.x - Math.floor((w - 1) / 2))), z = Math.min(ROWS - d, Math.max(0, c.z - Math.floor((d - 1) / 2)));
  const cand = { type: PL.type, x, z, r: PL.r }, def0 = ITEMS[PL.type], P = S.plots[pi];
  const ok = editable(pi) && canPlace(P.items, cand, PL.moving?.id) && (PL.moving ? !(PL.moving.pi !== pi && def0.unique && P.items.some(o => o.type === PL.type)) : (isTown(pi) || S.coins >= def0.price) && !(def0.unique && P.items.some(o => o.type === PL.type)));
  const pos = itemPos(cand);
  const gw = toWorld(pi, pos.x, pos.z); ghost.position.set(gw.x, .02, gw.z); ghost.rotation.y = PL.r * Math.PI / 2 + (PLOTS[pi].f > 0 ? 0 : Math.PI); ghost.visible = true;
  ghostMat.emissive.set(ok ? '#1f6a12' : '#8a1a10'); footMat.color.set(ok ? '#5bd35b' : '#e0503a');
  ghostAt = { pi, x, z, ok };
}
function commitPlace() {
  if (!PL || !ghostAt) return false;
  if (PL.home) {
    const { x, z, ok } = ghostAt;
    if (!ok) { UI.toast('Сюда не помещается', 'bad'); return false; }
    const r = PL.moving != null ? act.furnMove(PL.moving, x, z, PL.r) : act.furnBuy(PL.my || PL.type, x, z, PL.r, IN.floor);
    if (r) { UI.toast(r, 'bad'); return false; }
    if (PL.moving == null && !PL.my && !FURN[PL.type].won) UI.floater({ x: ghost.position.x, y: 1, z: ghost.position.z }, `−${money(FURN[PL.type].price)}`, 'plant');
    cancelPlace(); return true;
  }
  const { pi, x, z, ok } = ghostAt;
  if (!ok) { UI.toast(editable(pi) ? 'Сюда не помещается' : 'Это не ваш участок — купите его', 'bad'); return false; }
  if (PL.moving) {
    const r = act.move(PL.moving.pi, PL.moving.id, pi, x, z, PL.r);
    if (r) { UI.toast(r, 'bad'); return false; }
    cancelPlace(); setHover(null); return true;
  }
  const r = act.place(pi, PL.type, x, z, PL.r);
  if (r) { UI.toast(r, 'bad'); return false; }
  const d = ITEMS[PL.type];
  if (!isTown(pi) && !d.won) UI.floater({ x: ghost.position.x, y: 1, z: ghost.position.z }, `−${money(d.price)}`, 'plant');
  if (!d.repeat || (!isTown(pi) && S.coins < d.price)) cancelPlace(); else { syncAll(); if (PL.at) { updateGhost(PL.at); placeBar(); } }
  return true;
}
function rotateItem(pi, id) {
  const it = item(pi, id); if (!it) return 'Нет предмета';
  for (let k = 1; k < 4; k++) { const r = (it.r + k) % 4; if (canPlace(S.plots[pi].items, { ...it, r }, it.id)) return act.move(pi, id, pi, it.x, it.z, r); }
  return 'Повернуть не получится: мешают соседние предметы';
}

// ---------- редактор карты (только админ) ----------
// EDIT: { tool: 'plot', kind } — новый участок; { tool: 'decor', type, r } — предмет на улицу; { tool: 'clear' } — кисть, убирает деревья
let EDIT = null, editMove = null, editAt = null; // editMove: { id, type, r } — переставляем предмет улицы
const editing = () => build && buildMode === 'edit';
const eghost = new THREE.Group(); scene.add(eghost); eghost.visible = false;
const eMat = new THREE.MeshBasicMaterial({ color: '#5bd35b', transparent: true, opacity: .38, depthWrite: false });
function editTool(spec) {
  EDIT = spec; editMove = null; eghost.clear(); eghost.visible = false; editAt = null;
  if (spec?.tool === 'plot') {
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), eMat); lot.rotation.x = -Math.PI / 2; lot.position.y = .06; eghost.add(lot);
    const gate = new THREE.Mesh(new THREE.BoxGeometry(2, .4, .3), eMat); gate.position.set(0, .2, PD / 2); eghost.add(gate);
  } else if (spec?.tool === 'decor') decorGhost(spec.type);
  else if (spec?.tool === 'clear') { const ring = new THREE.Mesh(new THREE.RingGeometry(2.7, 3, 40), eMat); ring.rotation.x = -Math.PI / 2; ring.position.y = .08; eghost.add(ring); }
  editBar(); syncDecor(); UI.refresh();
}
function decorGhost(type) {
  const o = M.itemModel({ type, r: 0 }, null, 0); o.traverse(m => { if (m.isMesh) { m.material = ghostMat; m.castShadow = false; } }); eghost.add(o);
}
function startDecorMove(id) {
  const d = S.decor[id]; if (!d) return;
  editTool(null); editMove = { id, type: d.type, r: d.r }; decorGhost(d.type); syncDecor(); editBar(); UI.close();
}
function editBar() {
  const o = editMove || EDIT;
  if (!o) return UI.placeBar(null);
  const txt = editMove ? tr('Переставляем: <b>{}</b>', ITEMS[o.type].icon + ' ' + tr(ITEMS[o.type].name)) + ' — ' + tr('нажмите на улицу.') + ` <span class="k">R</span> — ${tr('повернуть')}`
    : o.tool === 'plot' ? tr('Новый участок: <b>{}</b>', o.kind === 'sale' ? tr('на продажу') : PUBLIC[o.kind].icon + ' ' + tr(PUBLIC[o.kind].name)) + ' — ' + tr('ведите вдоль улицы: калитка прилипает к тротуару.')
    : o.tool === 'decor' ? tr('Ставим на улицу: <b>{}</b>', ITEMS[o.type].icon + ' ' + tr(ITEMS[o.type].name)) + ` — ${tr('нажмите на газон.')} <span class="k">R</span> — ${tr('повернуть')}`
    : tr('Расчистка: проведите кистью по деревьям и кустам — они исчезнут у всех');
  UI.placeBar(txt + ` · <span class="k">Esc</span> — ${tr('отмена')}`);
}
const decorFree = (x, z, w, d, ignore) => streetFree(x, z, w, d) && !Object.values(S.decor).some(o => { if (o.id === ignore) return false; const [ow, od] = fp(o.type, o.r); return Math.abs(o.x - x) * 2 < w + ow && Math.abs(o.z - z) * 2 < d + od; });
function editGhost(hit) {
  editAt = null;
  const o = editMove || EDIT;
  if (!o || !hit) { eghost.visible = false; return; }
  eghost.visible = true;
  if (o.tool === 'plot') {
    const p = plotSpot(hit.x, hit.z), ok = plotFree(p.x, p.z, p.f);
    eghost.position.set(p.x, 0, p.z); eghost.rotation.y = p.f > 0 ? 0 : Math.PI; eMat.color.set(ok ? '#5bd35b' : '#e0503a');
    editAt = { ...p, ok };
  } else if (o.tool === 'clear') { eghost.position.set(hit.x, 0, hit.z); eghost.rotation.y = 0; eMat.color.set('#e0a33a'); }
  else {
    const x = Math.round(hit.x * 2) / 2, z = Math.round(hit.z * 2) / 2, [w, d] = fp(o.type, o.r), ok = decorFree(x, z, w, d, editMove?.id);
    eghost.position.set(x, .02, z); eghost.rotation.y = o.r * Math.PI / 2; ghostMat.emissive.set(ok ? '#1f6a12' : '#8a1a10');
    editAt = { x, z, ok };
  }
}
async function editClick() {
  if (editMove || EDIT?.tool === 'decor') {
    if (!editAt) return;
    if (!editAt.ok) return UI.toast('Здесь ставить нельзя: дорога, участок или другой предмет', 'bad');
    const o = editMove || EDIT, j = editMove ? await NET.admin('decorMove', { id: o.id, x: editAt.x, z: editAt.z, r: o.r }) : await NET.admin('decorAdd', { type: o.type, x: editAt.x, z: editAt.z, r: o.r });
    if (!j.error && editMove) { editMove = null; eghost.clear(); eghost.visible = false; editBar(); syncDecor(); }
    return;
  }
  if (EDIT?.tool === 'plot') {
    if (!editAt) return;
    if (!editAt.ok) return UI.toast('Здесь участок не поместится: дорога, дорожка или другой участок', 'bad');
    const j = await NET.admin('plotAdd', { x: editAt.x, z: editAt.z, f: editAt.f, kind: EDIT.kind });
    if (!j.error) UI.toast(tr('Участок № {} добавлен', j.i + 1));
    return;
  }
  if (EDIT?.tool === 'clear') return;
  // без инструмента: выбрать дерево, предмет улицы или участок
  const p = pickAt(), g = groundHit();
  if (p?.decor != null) return UI.open('decor', null, null, p.decor);
  if (p?.tree != null) return UI.open('tree', null, null, p.tree);
  if (p?.pi != null) return editable(p.pi) ? UI.open('bitem', p.pi, p.id) : UI.open('plot', p.pi);
  if (p?.plot != null) return UI.open('plot', p.plot);
  const pi = g ? plotAt(g.x, g.z) : -1;
  if (pi >= 0) return UI.open('plot', pi);
  UI.close();
}
// кисть расчистки: деревья в радиусе 3 м исчезают сразу, на сервер уходят пачкой
let brushList = [], brushT = 0, lastCleared = [];
function brushAt(g) {
  if (!g) return;
  for (const t of forest.trees) if (!t.gone && !t.blocked && (t.x - g.x) ** 2 + (t.z - g.z) ** 2 < 9) { forest.setGone(t.i, true); S.gone[t.i] = 1; brushList.push(t.i); }
  if (brushList.length >= 100 || (brushList.length && performance.now() - brushT > 400)) flushBrush();
}
function flushBrush() {
  if (!brushList.length) return;
  const list = brushList; brushList = []; brushT = performance.now(); lastCleared.push(...list);
  NET.admin('treeDel', { list }).then(j => { if (j.error) for (const i of list) { delete S.gone[i]; forest.setGone(i, false); } });
}
async function undoClear() {
  if (!lastCleared.length) return UI.toast('Нечего возвращать');
  const list = lastCleared.splice(-120);
  const j = await NET.admin('treeBack', { list });
  if (j.error) lastCleared.push(...list); else UI.toast(tr('Вернули деревьев: {}', list.length));
}
const editApi = {
  tool: editTool, tool0: () => EDIT, undoClear, moveDecor: startDecorMove,
  rotateDecor: id => { const d = S.decor[id]; return d && NET.admin('decorMove', { id, x: d.x, z: d.z, r: (d.r + 1) % 4 }); },
  delDecor: id => NET.admin('decorDel', { id }),
  delTree: i => { forest.setGone(i, true); S.gone[i] = 1; lastCleared.push(i); return NET.admin('treeDel', { list: [i] }); },
  plotSet: (i, kind, name) => NET.admin('plotSet', { i, kind, name }),
  plotDel: i => NET.admin('plotDel', { i }),
  treeInfo: i => forest.trees[i],
};

// ---------- ввод ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), gp = new THREE.Vector3();
ray.camera = cam;
function setRay(e) { ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(ndc, cam); }
function groundHit() { return ray.ray.intersectPlane(ground, gp) ? { x: gp.x, z: gp.z } : null; }
let pickPoint = null;
function pickAt() {
  const list = [...bubbles.values()]; if (petBub?.visible) list.push(petBub);
  views.forEach(v => { list.push(v.items); if (v.sign) list.push(v.sign); if (v.gate) list.push(v.gate.root); if (v.mail) list.push(v.mail); });
  if (!editing()) list.push(wildRoot, trG); for (const g of NG.guests.values()) if (g.mode !== 'leave') list.push(g.o); list.push(...forest.meshes);
  for (const v of decorViews.values()) list.push(v.o); others.forEach(o => list.push(o.p.root));
  if (fun) list.push(fun.rink, fun.hill); if (!editing() && !build) { for (const n of npcs) if (!n.hid) list.push(n.p.root); for (const w of dachs.values()) if (!w.hid) list.push(w.p.root); }
  if (fairG) list.push(fairG.g); if (shipG?.visible) list.push(shipG); if (trainG?.visible) list.push(trainG); if (H.bike && !H.riding) list.push(H.bike); if (festG) list.push(festG.g, festG.finds); if (flameG.visible) list.push(flameG); if (truckG.visible) list.push(truckG); list.push(cafeG, railG, pierG, world.pit, musG, ...world.stalls); for (const v of sites.values()) { list.push(v.g); if (v.label) list.push(v.label); } if (townTree) list.push(townTree);
  for (const h of ray.intersectObjects(list, true)) {
    const tr = h.object.userData.trees;
    if (tr) { const t = tr[h.instanceId]; if (forest.alive(t) && (editing() || forest.can(t))) return { tree: t.i }; continue; }
    const p = h.object.userData.pick; if (!p || (p.decor != null && !editing())) continue;
    if (p.id != null) { const it = item(p.pi, p.id); if (!it || def(it).path) continue; }
    pickPoint = h.point; return p;
  }
  const my = pets.get('me'); if (my && ray.intersectObject(my.o, true).length) return { pet: 1 }; // питомец не заслоняет грядки
  return null;
}
// подсветка под курсором
const hl = m => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.emissive.set('#5a4210'); c.emissiveIntensity = .35; return c; };
const HL = new Map([matSolid, matWind, matSolid0, matWind0].map(m => [m, hl(m)]));
let hoverPick = null, hoverObj = null;
function setHover(p) {
  hoverPick = p;
  const o = p && p.id != null ? views[p.pi]?.objs.get(p.id)?.o : p && p.decor != null ? decorViews.get(p.decor)?.o : null;
  if (o === hoverObj) return;
  if (hoverObj) hoverObj.traverse(m => { if (m.isMesh && m.userData.m0) { m.material = m.userData.m0; delete m.userData.m0; } });
  hoverObj = o;
  if (o) o.traverse(m => { if (m.isMesh && HL.has(m.material)) { m.userData.m0 = m.material; m.material = HL.get(m.material); } });
  renderer.domElement.style.cursor = p ? (p.tree != null && !editing() ? 'crosshair' : 'pointer') : '';
}
function onClick(e) {
  setRay(e);
  if (PL) {
    const g = groundHit();
    if (!PL.home && ITEMS[PL.type].path) { updateGhost(g); commitPlace(); return; }
    if (g) { PL.at = { x: g.x, z: g.z }; updateGhost(PL.at); placeBar(); }
    return;
  }
  if (MN) return pitClick();
  if (editing()) return editClick();
  if (IN) { // дома: ходим по комнате, к двери — выйти; в стройке — мебель
    if (build) { const f = pickFurn(); if (f != null) return UI.open('furn', null, null, f); return; }
    if (IN.museum && museumClick() !== false) return; if (IN.town && townClick() !== false) return;
    const f = pickFurn(); if (f != null && homeUse(f)) return;
    const g = groundHit(); if (!g) return;
    const d = IN.room.doorOut;
    const st = IN.room.stairs; if (st && Math.abs(g.x - st.x) < 1.2 && g.z > st.z - 3 && g.z < st.z + 1.2) return goFloor(); // лестница
    if (!IN.floor && Math.abs(g.x - d.x) < 1.2 && g.z > d.z - 1.4) return UI.leave();
    const path = NAV.findPath(hero.root.position, g); if (path) { walkTo(path); clickMark(scene, g.x, g.z); } else UI.toast('Туда не пройти', 'bad');
    return;
  }
  const p = pickAt(), g = groundHit();
  if (F?.phase === 'bite') { const b = project(F.x, .6, F.z); if (Math.hypot(e.clientX - b.x, e.clientY - b.y) < 110 || (g && waterAt(g.x, g.z))) return hookFish(); } // клюёт — подсечь
  if (F?.phase === 'pull' && g && waterAt(g.x, g.z)) return;
  if (p && p.mail != null) { const o = S.plots[p.mail].owner; return UI.open('mail', null, null, o === 'me' ? '' : neighbor(p.mail)?.name || ''); } // почта: свой ящик — письма, чужой — написать хозяину
  if (p && p.man != null) return UI.open('man', null, null, p.man); // другой игрок
  if (p && p.snow) return funClick(p.snow);
  if (p && p.cross != null) { const j = { kind: 'treasure', pi: -16, id: p.cross }; UI.close(); if (queued(j)) return walkTo([]); walkTo([]); return queueJob(j); } // крест: копать, второй клик отменяет
  if (p && p.dach) return dachClick(p); // дачник
  if (p && p.npc) return API.friendGo(p.npc); // к жителю — поговорить
  if (p && p.critter) { const j = { kind: 'critter', pi: -10, id: p.critter }; UI.close(); if (queued(j)) return; walkTo([]); queueJob(j); return; }
  if (p && p.pet) return petClick();
  if (p && p.xt) { UI.close(); walkTo([]); queueJob({ kind: 'xgift', pi: -6 }); return; }
  if (p && p.site) { UI.close(); walkTo([]); queueJob({ kind: 'site', pi: -8, id: p.site }); return; } // общая стройка
  if (p && p.cup) return UI.open('cups', null, null, 'yard');
  if (p && p.fair) { UI.close(); if (H.seat?.pose === 'ride') return standUp(H); walkTo([]); queueJob({ kind: 'fair', pi: -11, id: p.fair }); return; } // ярмарка
  if (p && p.market) { UI.close(); walkTo([]); queueJob({ kind: 'market', pi: -7, id: 0 }); return; } // рынок: подойти к прилавку
  if (p && p.museum) { UI.close(); walkTo([]); queueJob({ kind: 'museum', pi: -12, id: 0 }); return; }
  if (p && p.bike) return UI.open('bike');
  if (p && p.festf != null) { const [x, z] = festG.at[p.festf]; UI.close(); walkTo([]); const path = heroPath((a, b) => Math.hypot(a - x, b - z) < .7, { x, z }); return path ? walkTo(path) : UI.toast('Туда не пройти', 'bad'); }
  if (p && p.fest) { UI.close(); if (H.seat?.pose === 'fest') return; walkTo([]); queueJob({ kind: 'fest', pi: -18, id: p.fest }); return; } // праздничная поляна
  if (p && p.rail) { UI.close(); walkTo([]); queueJob({ kind: 'rail', pi: -19, id: 0 }); return; } // станция и поезд
  if (p && p.burn) return A_fire();
  if (p && p.cafe) { // домик — меню, столик — сесть
    UI.close(); if (H.seat?.pose === 'cafe' && p.cafe === 'sit') return standUp(H); let id = 'menu';
    if (p.cafe === 'sit') { const q = pickPoint, B = cafeTaken(), L = CHAIRS.map((c, i) => [q ? Math.hypot(CAFE.x + c[0] - q.x, CAFE.z + c[1] - q.z) : 0, i]).filter(o => !B.has(o[1])).sort((a, b) => a[0] - b[0]); if (!L.length || L[0][0] > 2.2) { const g = ground(e); if (g) return clickGround(g); return; } id = L[0][1]; }
    walkTo([]); queueJob({ kind: 'cafe', pi: -20, id }); return;
  }
  if (p && p.ship) { UI.close(); walkTo([]); queueJob({ kind: 'ship', pi: -17, id: 0 }); return; } // теплоход и причал
  if (p && p.pit) { UI.close(); walkTo([]); queueJob({ kind: 'pit', pi: -5, id: 0 }); return; } // вход в шахту
  if (p && p.decor != null) return;
  if (p && p.plot != null) return UI.open('plot', p.plot);
  if (p && p.wild != null) { const j = { kind: 'forage', pi: -9, id: p.wild }; UI.close(); if (queued(j)) { H.queue = H.queue.filter(q => !same(q, j)); if (H.job && same(H.job, j)) { H.job = null; H.work = 0; H.path = []; hero.body.rotation.x = 0; } return; } standUp(H); queueJob(j); return; } // гриб или ягоды: второй клик отменяет
  if (p && p.tree != null) { UI.close(); if (queued({ tree: p.tree })) return unqueueTree(p.tree); standUp(H); queueJob({ kind: 'chop', tree: p.tree }); return; } // второй клик по дереву снимает его с рубки
  if (p && p.gate != null) {
    const r = act.toggleGate(p.gate);
    if (r) return UI.toast(S.plots[p.gate].closed ? 'Калитка соседа закрыта' : 'Калитка соседа открыта — можно зайти');
    return UI.toast(S.plots[p.gate].closed ? '🔒 Калитка закрыта: чужие не войдут' : '🔓 Калитка открыта');
  }
  if (p) {
    const it = item(p.pi, p.id), d = def(it), mine = isMine(p.pi), ed = editable(p.pi);
    if (build) { if (ed) return UI.open('bitem', p.pi, p.id); return UI.open('plot', p.pi); }
    if (it.type === 'guesthouse' && mine) return UI.open('dacha');
    if (it.type === 'house') return ed ? UI.open('house', p.pi, p.id) : UI.open('plot', p.pi);
    if (d.seat) {
      if (H.seat && H.seat.pi === p.pi && H.seat.id === p.id) { standUp(H); return UI.close(); }
      return goSit(p.pi, p.id, it.type === 'bench' || it.type === 'swing' ? 'sit' : 'bathe'); // скамейка, качели — сесть; бассейн, купель — сесть и плескаться
    }
    if (SEATS[it.type]) { if (H.seat && H.seat.pi === p.pi && H.seat.id === p.id) { standUp(H); return UI.close(); } return goSit(p.pi, p.id, 'sit'); } // баня, сад, дом на дереве
    if (it.type === 'observatory' || it.type === 'dovecote' || (it.type === 'barbecue' && mine)) {
      if (blockedFor(hero.root.position, p.pi)) return UI.toast('🔒 Калитка закрыта', 'bad');
      if (it.type === 'barbecue') return UI.open('grill', p.pi, p.id);
      if (it.type === 'observatory' && !isNight(nowMs())) return UI.toast('Звёзды видно ночью');
      standUp(H); queueJob({ kind: it.type === 'dovecote' ? 'doves' : 'stars', pi: p.pi, id: p.id }); UI.close(); return;
    }
    if (it.type === 'pond') { // пруд: покормить уток
      if (blockedFor(hero.root.position, p.pi)) return UI.toast('🔒 Калитка закрыта', 'bad');
      standUp(H); queueJob({ kind: 'feed', pi: p.pi, id: p.id }); UI.close(); return;
    }
    if (d.wine && mine) { // винодельня: есть готовое — забрать, иначе окно заказов
      if (wineInfo(it).n) { queueJob({ kind: 'wine', pi: p.pi, id: p.id }); UI.close(); return; }
      return UI.open('wine', p.pi, p.id);
    }
    if (waterable(p.pi, it) && watersLeft(S.plots[p.pi].owner) > 0) { // чужая грядка растёт — полить
      if (blockedFor(hero.root.position, p.pi)) return UI.toast('🔒 Калитка закрыта — сосед не ждёт гостей', 'bad');
      queueJob({ kind: 'water', pi: p.pi, id: p.id }); UI.close(); return;
    }
    if ((d.bed || d.prod) && ready(p.pi, it) && !isPlayer(S.plots[p.pi].owner)) {
      if (!mine && helpsLeft(S.plots[p.pi].owner) <= 0) return UI.toast('Сегодня вы уже помогли этому соседу', 'bad');
      if (blockedFor(hero.root.position, p.pi)) return UI.toast('🔒 Калитка закрыта — сосед не ждёт гостей', 'bad');
      queueJob({ kind: 'harvest', pi: p.pi, id: p.id }); UI.close(); return;
    }
    if (ed && d.bed && !it.crop) {
      if (SEED) { // семена «в руке»: каждая пустая грядка подходящего вида
        if (cropBed(CROPS[SEED]) !== d.bed) return UI.toast(`${CROPS[SEED].icon} ` + tr('{} здесь не растёт', tr(CROPS[SEED].name)), 'bad');
        return plantJob(p.pi, p.id, SEED);
      }
      if (S.lastCrop && e.shiftKey) return plantJob(p.pi, p.id, S.lastCrop);
      return UI.open('seed', p.pi, p.id);
    }
    if (it.type === 'xtree' && WINTER && xReady()) { UI.close(); queueJob({ kind: 'xgift', pi: p.pi, id: p.id }); return; }
    if (mine && (it.type === 'flowers' || it.type === 'roses')) return UI.open('bloom', p.pi, p.id); // клумба: какой сорт растёт
    if (mine && it.type === 'snowman' && WINTER) { if (it.sg == null) return UI.open('snowman', p.pi, p.id); UI.close(); return queueJob({ kind: 'roll', pi: p.pi, id: p.id }); } // катать ком или нарядить
    if (it.type === 'store') return UI.open('shop', p.pi, p.id); // магазин: покупка и продажа
    return UI.open('item', p.pi, p.id);
  }
  if (!g) return;
  const pi = plotAt(g.x, g.z);
  if (pi >= 0) {
    if (build && editable(pi)) return UI.open('plot', pi);
    if (!isMine(pi)) UI.open('plot', pi); else UI.close();
    if (blockedFor(hero.root.position, pi)) return UI.toast('🔒 Калитка закрыта', 'bad');
  } else UI.close();
  // ходим куда угодно по земле: в обход заборов, реки и построек
  if (!build && waterAt(g.x, g.z)) return goFish(g); // река — закинуть удочку
  const path = heroPath(g); if (path) { walkTo(path); clickMark(scene, g.x, g.z); } else UI.toast('Туда не пройти', 'bad');
}
function walkTo(path) { FEED = null; standUp(H); H.queue.length = 0; H.job = null; H.work = 0; H.path = path; H.exit = false; }
function plantJob(pi, id, crop) { queueJob({ kind: 'plant', pi, id, crop }); }
let SEED = null;
function setSeed(c) { SEED = c; UI.seedBar(c); }

const el = renderer.domElement, ptrs = new Map();
let drag = null, pinch = 0;
el.addEventListener('contextmenu', e => e.preventDefault());
el.addEventListener('pointerdown', e => {
  el.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); drag = null; return; }
  drag = { x: e.clientX, y: e.clientY, b: e.button, moved: false, paint: PL && !PL.home && ITEMS[PL.type].path && !PL.moving && e.button === 0, brush: EDIT?.tool === 'clear' && e.button === 0 };
  if (drag.paint) { setRay(e); updateGhost(groundHit()); if (ghostAt?.ok) commitPlace(); }
  else if (PL?.at && e.button === 0) { // палец или мышь на призраке — тащим его, а не камеру
    setRay(e); const g = groundHit(), [w, d] = PL.home ? ffp(PL.type, PL.r) : fp(PL.type, PL.r);
    if (g && ghost.visible && Math.hypot(g.x - ghost.position.x, g.z - ghost.position.z) < Math.max(w, d) / 2 + (e.pointerType === 'touch' ? 1.6 : .9)) drag.ghost = { ox: PL.at.x - g.x, oz: PL.at.z - g.z };
  }
  if (drag.brush) { setRay(e); brushAt(groundHit()); }
  if (MN && e.button === 0 && e.pointerType !== 'touch') { setRay(e); const i = MN.pit.pick(ray); if (i >= 0) { drag.dig = { on: !MN.marks.has(i), last: i }; UI.close(); markCell(i, drag.dig.on); } } // протянуть мышью — отметить полосу клеток
});
el.addEventListener('pointermove', e => {
  const pp = ptrs.get(e.pointerId); if (pp) { pp.x = e.clientX; pp.y = e.clientY; }
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) view.dist = Math.min(ZMAX, Math.max(ZMIN, view.dist * pinch / d)); pinch = d; return; }
  setRay(e);
  if (MN && (!drag || drag.dig)) { const i = MN.pit.pick(ray); MN.pit.hover(i); el.style.cursor = i >= 0 ? 'crosshair' : ''; if (drag?.dig && i >= 0) { markLine(drag.dig.last, i, drag.dig.on); drag.dig.last = i; } return; }
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.paint) { updateGhost(groundHit()); if (ghostAt?.ok) commitPlace(); return; }
    if (drag.ghost) { const g = groundHit(); if (g && (PL.home || plotAt(g.x + drag.ghost.ox, g.z + drag.ghost.oz) >= 0)) { PL.at = { x: g.x + drag.ghost.ox, z: g.z + drag.ghost.oz }; updateGhost(PL.at); placeBar(); } return; }
    if (drag.brush) { const g = groundHit(); editGhost(g); brushAt(g); return; }
    if (drag.moved) {
      if (drag.b === 2) view.yaw -= dx * .006; // только поворот, наклон не меняется
      else { const k = .536 * view.dist / innerHeight, sy = Math.sin(view.yaw), cy = Math.cos(view.yaw), f = 1 / Math.sin(view.pitch);
        view.tx += -dx * k * cy - dy * k * f * sy; view.tz += dx * k * sy - dy * k * f * cy; clampView(); }
      drag.x = e.clientX; drag.y = e.clientY;
    }
    return;
  }
  if (PL) { if (!PL.at) updateGhost(groundHit()); setHover(null); return; }
  if (EDIT || editMove) { editGhost(groundHit()); setHover(null); return; }
  const hp = IN?.museum ? pickEx() : IN?.town ? pickTown() : pickAt(); setHover(hp); const hg = !hp && !IN && !build && groundHit(); el.style.cursor = hp || (hg && waterAt(hg.x, hg.z)) ? 'pointer' : ''; // палец над тем, что можно нажать
  if (!build && !H.seat && !F && hp && hp.id != null && isMine(hp.pi)) { const it = item(hp.pi, hp.id); if (it && def(it).wine && wineInfo(it).n) queueJob({ kind: 'wine', pi: hp.pi, id: hp.id }); else if (it && (def(it).bed || def(it).prod) && ready(hp.pi, it)) queueJob({ kind: 'harvest', pi: hp.pi, id: hp.id }); }
});
el.addEventListener('pointerup', e => {
  ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0;
  if (drag?.brush) flushBrush();
  if (drag && !drag.moved && !drag.paint && !drag.brush && !drag.ghost && !drag.dig) { if (drag.b === 0) onClick(e); else if (drag.b === 2 && PL) cancelPlace(); else if (drag.b === 2 && (EDIT || editMove)) editTool(null); }
  drag = null;
});
el.addEventListener('wheel', e => { view.dist = Math.min(ZMAX, Math.max(ZMIN, view.dist * Math.pow(1.0015, e.deltaY))); e.preventDefault(); }, { passive: false });
// камеру можно увести до опушки леса
// границы — посёлок с новыми участками и немного леса вокруг
let BX = 88, BZ0 = ROADS[0] - 22, BZ1 = ROADS[ROADS.length - 1] + 22;
function viewBounds() { BX = 120; BZ0 = ROADS[0] - 36; BZ1 = ROADS[ROADS.length - 1] + 22; for (const P of PLOTS) if ((P.extra || P.river || P.side) && !P.off) { BX = Math.max(BX, Math.abs(P.x) + 26); BZ0 = Math.min(BZ0, P.z - 18); BZ1 = Math.max(BZ1, P.z + 18); } if (S.admin) { BX = Math.max(BX, MAP_X); BZ0 = Math.min(BZ0, MAP_Z0); BZ1 = Math.max(BZ1, MAP_Z1); } }
const clampView = () => { if (MN) { view.tx = Math.min(PX + PITW, Math.max(PX - PITW, view.tx)); view.tz = Math.min(PZ + PITH, Math.max(PZ - PITH, view.tz)); view.pitch = PITCH; view.dist = Math.min(32, Math.max(ZMIN, view.dist)); return; } if (IN) { const b = IN.room.bounds; view.tx = Math.min(b[2], Math.max(b[0], view.tx)); view.tz = Math.min(b[3] + 2, Math.max(b[1] - (IN.museum ? 3 : IN.town ? 4 : 0), view.tz)); view.pitch = PITCH; view.dist = Math.min(34, Math.max(ZMIN, view.dist)); return; } view.tx = Math.min(BX, Math.max(-BX, view.tx)); view.tz = Math.min(BZ1, Math.max(BZ0, view.tz)); view.pitch = PITCH; view.dist = Math.min(ZMAX, Math.max(ZMIN, view.dist)); };
const keys = new Set();
addEventListener('keydown', e => {
  if (e.target.closest?.('input,textarea') || document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase(); keys.add(e.code);
  if (k === 'escape') { if (SEED) setSeed(null); else if (PL) cancelPlace(); else if (EDIT || editMove) editTool(null); else if (UI.current()) UI.close(); else if (build) setBuild(false); }
  if ((k === 'r' || k === 'к') && PL) rotatePlace();
  if (k === 'enter' && PL?.at) okPlace();
  if ((k === 'r' || k === 'к') && (EDIT?.tool === 'decor' || editMove)) { const o = editMove || EDIT; o.r = (o.r + 1) % 4; editGhost(lastHit); }
  if (k === 'b' || k === 'и') setBuild(!(build && buildMode === 'build'), 'build');
  if (k === 'g' || k === 'п') setBuild(!(build && buildMode === 'sad'), 'sad');
});
addEventListener('keyup', e => keys.delete(e.code));
function rotatePlace() { if (!PL) return; PL.r = (PL.r + 1) % 4; const p = PL.at || lastHit; if (p) updateGhost(p); placeBar(); }
let lastHit = null;
el.addEventListener('pointermove', () => { lastHit = groundHit(); });
function keyCam(dt) {
  const sy = Math.sin(view.yaw), cy = Math.cos(view.yaw), s = view.dist * .9 * dt;
  let f = 0, r = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) f++; if (keys.has('KeyS') || keys.has('ArrowDown')) f--;
  if (keys.has('KeyD') || keys.has('ArrowRight')) r++; if (keys.has('KeyA') || keys.has('ArrowLeft')) r--;
  if (keys.has('KeyQ')) view.yaw += dt * 1.4; if (keys.has('KeyE')) view.yaw -= dt * 1.4;
  if (f || r) { view.tx += (r * cy - f * sy) * s; view.tz += (-r * sy - f * cy) * s; clampView(); }
}
let mineIdx = 0;
function focusPlot(i) { view.tx = PLOTS[i].x; view.tz = PLOTS[i].z + 2 * PLOTS[i].f; view.dist = Math.min(view.dist, 40); }
function focusMine() { const m = myPlots(); if (!m.length) return; const i = m[mineIdx++ % m.length]; view.tx = PLOTS[i].x; view.tz = PLOTS[i].z + 2 * PLOTS[i].f; view.dist = Math.min(view.dist, 40); }

// ---------- запуск ----------
const API = {
  nbGo, nbGuide: () => ({ name: nbGuide().name, icon: PALS[nbGuide().id].icon }),
  emote: k => { heroEmote(k); },
  // в гости: камера к двору, герой идёт к нему; открыта калитка — заходит
  visit: i => {
    if (IN || MN) return UI.toast(IN ? 'Сначала выйдите из дома' : 'Сначала выйдите из шахты', 'bad');
    if (build) setBuild(false); focusPlot(i); UI.open('plot', i);
    const o = gateOut(i), g = gateIn(i), d = Math.hypot(g.x - o.x, g.z - o.z) || 1, to = { x: g.x + (g.x - o.x) / d * 2.4, z: g.z + (g.z - o.z) / d * 2.4 }; // чуть дальше калитки
    const path = (!blockedFor(hero.root.position, i) && heroPath((x, z) => Math.hypot(x - to.x, z - to.z) < 1, to)) || heroPath(gateOut(i)); if (path) walkTo(path);
  },
  waterAll: i => {
    if (blockedFor(hero.root.position, i)) return UI.toast('🔒 Калитка закрыта — сосед не ждёт гостей', 'bad');
    const L = S.plots[i].items.filter(it => waterable(i, it)).slice(0, watersLeft(S.plots[i].owner)); L.forEach(it => queueJob({ kind: 'water', pi: i, id: it.id })); if (L.length) UI.close();
  },
  man: id => NET.players.find(p => p.id === id),
  focusSite: k => { if (MN || IN) return; const s = SITES.find(o => o.k === k); view.tx = s.x; view.tz = s.z + 1; view.dist = Math.min(view.dist, 34); },
  museumGive, focusMuseum: () => { if (MN || IN) return; view.tx = MUSEUM.x; view.tz = MUSEUM.z + 2; view.dist = Math.min(view.dist, 34); },
  winter: () => ({ ...winterNow() }), focusFun: k => { if (MN || IN) return; const s = k === 'hill' ? HILL : RINK; view.tx = s.x; view.tz = s.z + 2; view.dist = Math.min(view.dist, 30); },
  bikeToggle: () => { const r = act.bikeOn(); if (typeof r === 'string') return UI.toast(r, 'bad'); if (!r.on) { if (H.riding) dismount(H); parkHome(); } },
  focusFest: () => { if (MN || IN) return; view.tx = RINK.x; view.tz = RINK.z + 1; view.dist = Math.min(view.dist, 26); },
  festGo: k => { if (IN || MN) return UI.toast(IN ? 'Сначала выйдите из дома' : 'Сначала выйдите из шахты', 'bad'); UI.close(); view.tx = RINK.x; view.tz = RINK.z + 1; view.dist = Math.min(view.dist, 26); walkTo([]); queueJob({ kind: 'fest', pi: -18, id: k }); },
  festLook: () => { if (IN || MN || !festG) return; const h = festNow().h, P = hero.root.position, L = festG.at.filter((_, i) => !(h >> i & 1)).sort((a, b) => Math.hypot(a[0] - P.x, a[1] - P.z) - Math.hypot(b[0] - P.x, b[1] - P.z)); if (L[0]) { UI.close(); view.tx = L[0][0]; view.tz = L[0][1]; view.dist = Math.min(view.dist, 24); } },
  shipGo: () => { if (IN || MN) return UI.toast(IN ? 'Сначала выйдите из дома' : 'Сначала выйдите из шахты', 'bad'); UI.close(); view.tx = PIER.x; view.tz = PIER.z; view.dist = Math.min(view.dist, 26); walkTo([]); queueJob({ kind: 'ship', pi: -17, id: 0 }); },
  shipGot: (html, big) => { const P = hero.root.position; UI.floater({ x: P.x, y: P.y + 2.2, z: P.z }, html, 'plant'); if (big) { pop(P.x, 1.2, P.z + .6); H.emo = { k: 'love', t: T }; } },
  goTown, railGo: () => { if (IN || MN) return UI.toast(IN ? 'Сначала выйдите из дома' : 'Сначала выйдите из шахты', 'bad'); UI.close(); view.tx = RAIL.x; view.tz = RAIL.z + 3; view.dist = Math.min(view.dist, 30); walkTo([]); queueJob({ kind: 'rail', pi: -19, id: 0 }); },
  fireGo: () => A_fire(1),
  cafeGo: () => { if (IN || MN) return UI.toast(IN ? 'Сначала выйдите из дома' : 'Сначала выйдите из шахты', 'bad'); UI.close(); view.tx = CAFE.x; view.tz = CAFE.z + 4; view.dist = Math.min(view.dist, 24); walkTo([]); queueJob({ kind: 'cafe', pi: -20, id: 'menu' }); },
  siteWork: k => { UI.close(); walkTo([]); queueJob({ kind: 'build', pi: -8, id: k }); },
  heroAt: () => IN || MN ? null : hero.root.position,
  treasureGo: j => { const w = trAt(j); if (!w) return; if (IN || MN) return UI.toast(IN ? 'Сначала выйдите из дома' : 'Сначала выйдите из шахты', 'bad'); view.tx = w.x; view.tz = w.z; view.dist = Math.min(view.dist, 24); walkTo([]); const p = heroPath((x, z) => Math.hypot(x - w.x, z - w.z) <= 1.6, w); if (p) walkTo(p); },
  treasureTold: id => { const n = snowWho(id); if (n) { palHold(n, 4); bubble(n, tr('Там точно ничего нет!'), 4); } trSync(); UI.toast('🗺️ ✏️', 'big'); },
  friendAt: palAt, friendGo: id => { UI.close(); if (H.path.length || H.job) walkTo([]); queueJob({ kind: 'talk', pi: -15, id }); }, friendSnow: throwAt,
  friendFind: id => { if (IN || MN || palAt(id) === 'sleep' || palAt(id) === 'home') return UI.open('friend', null, null, id); const P = npcs.find(n => n.n.id === id).p.root.position; view.tx = P.x; view.tz = P.z; view.dist = Math.min(view.dist, 20); UI.open('friend', null, null, id); },
  friendGot: (id, r, icon) => { const n = snowWho(id); if (!n) return; palHold(n, 4); H.emo = { k: 'bow', t: T }; if (icon) { const P = n.p.root.position; UI.floater({ x: P.x, y: P.y + 1.6, z: P.z }, icon, 'plant'); } setTimeout(() => { bubble(n, ['😕', '🙂', '😊', '❤️'][r.q], 3, true); if (!n.seat && r.q) n.emo = { k: r.q === 3 ? 'love' : r.q === 2 ? 'clap' : 'bow', t: T }; palUp(n, r); }, 450); },
  friendHelp: (id, beds) => { UI.close(); palHelp(id, beds); },
  snowMan: id => { UI.close(); queueJob({ kind: 'snow', pi: -14, id }); },
  focusFair: () => { if (MN || IN) return; view.tx = FAIR.x; view.tz = FAIR.z + 1; view.dist = Math.min(view.dist, 34); },
  focusMarket: () => { if (MN || IN) return; const m = [...MARKETS].sort((a, b) => Math.abs(a.x - view.tx) - Math.abs(b.x - view.tx))[0]; view.tx = m.x; view.tz = m.z + 1; view.dist = Math.min(view.dist, 30); },
  dachaShow: g => { const w = dachAt(g); if (w && !IN && !MN) { const P = w.p.root.position; view.tx = P.x; view.tz = P.z; view.dist = Math.min(view.dist, 26); } }, dachaCheer: (g, k) => { const w = dachAt(g); if (w && !w.seat) { w.path = []; w.go = null; w.wait = 3; w.emo = { k, t: T }; } if (w) bubble(w, k === 'love' ? '❤️' : '👋', 3, true); },
  goFloor, focusPlot, focusPit: () => { if (MN || IN) return; view.tx = PITDOOR.x; view.tz = PITDOOR.z + 3; view.dist = Math.min(view.dist, 40); },
  build: () => build, buildMode: () => buildMode, setBuild, startPlace, startMove, cancelPlace, rotatePlace, okPlace, rotateItem, focusMine,
  placing: () => PL && !PL.moving ? PL.my || PL.type : null,
  nextQuality: () => setQuality(QL[(QL.indexOf(qPick) + 1) % QL.length]),
  qualities: () => QL.map(k => [k, QN[k]]), quality: () => qPick, setQuality,
  harvest: (pi, id) => queueJob({ kind: 'harvest', pi, id }),
  bloom: (pi, id, v) => { H.queue = H.queue.filter(q => !(q.kind === 'bloom' && q.pi === pi && q.id === id)); queueJob({ kind: 'bloom', pi, id, v }); },
  wineTake: (pi, id) => queueJob({ kind: 'wine', pi, id }),
  forge: (pi, id, tool) => { H.queue = H.queue.filter(q => q.kind !== 'forge'); queueJob({ kind: 'forge', pi, id, tool }); },
  edit: editApi,
  sit: goSit, grill: (pi, id, dish) => { standUp(H); H.queue.push({ kind: 'grill', pi, id, dish }); UI.close(); }, seatInfo, previewFence, previewHouse,
  enter: pi => { const it = S.plots[pi].items.find(x => x.type === 'house'); if (it) queueJob({ kind: 'enter', pi, id: it.id }); },
  homeMove, homeRotate, inside: () => !!IN,
  ate: (icon, html) => { const p = hero.root.position; UI.floater({ x: p.x, y: p.y + 2.1, z: p.z }, `${icon} ${html}`, 'plant'); },
  leave: () => { if (MN) { clearMarks(); const p = NAV.findPath(hero.root.position, { x: LADDER.x, z: LADDER.z + .4 }); if (!p) return leaveMine(); walkTo(p); H.exit = true; return; } if (!IN) return; if (IN.floor) return leaveHouse(); const d = IN.room.doorOut, p = NAV.findPath(hero.root.position, d); walkTo(p || []); H.exit = true; },
  plant: plantJob, setSeed,
  harvestAll: pi => {
    const list = S.plots[pi].items.filter(it => (def(it).bed || def(it).prod) && ready(pi, it) || def(it).wine && wineInfo(it).n);
    if (!list.length) return UI.toast('Пока ничего не поспело');
    list.forEach(it => queueJob({ kind: def(it).wine ? 'wine' : 'harvest', pi, id: it.id })); UI.toast(tr('В очереди: {}', list.length));
  },
};
UI.init(API); CHAT.init(API, UI);
// ---------- сетевая игра: что пришло с сервера и другие игроки ----------
let seenChop = new Set(Object.keys(S.chop).map(Number)), seenGone = new Set(Object.keys(S.gone).map(Number)), seenGate = S.plots.map(p => !!p.closed), seenWear = JSON.stringify(S.wear);
bus.addEventListener('synced', () => {
  const now = new Set(Object.keys(S.chop).map(Number));
  for (const i of now) if (!seenChop.has(i)) forest.setChopped(i, true);
  for (const i of seenChop) if (!now.has(i)) forest.setChopped(i, false);
  seenChop = now;
  const gone = new Set(Object.keys(S.gone).map(Number));
  for (const i of gone) if (!seenGone.has(i)) forest.setGone(i, true);
  for (const i of seenGone) if (!gone.has(i)) forest.setGone(i, false);
  seenGone = gone;
  S.plots.forEach((p, i) => { if (!!p.closed !== seenGate[i] && p.closed) onGateClosed(i); seenGate[i] = !!p.closed; });
  const w = JSON.stringify(S.wear); if (w !== seenWear) { seenWear = w; dressHero(); holdAxe(); }
});
bus.addEventListener('neterror', e => UI.toast(e.detail, 'bad'));
bus.addEventListener('plan', () => { rebuildWorld(); seenChop = new Set(Object.keys(S.chop).map(Number)); seenGone = new Set(Object.keys(S.gone).map(Number)); viewBounds(); chunksTick(); });
const others = new Map(); // id → {p, path, walk, speed, wear, tag}
NET.trackHero(() => { const P = IN ? IN.back : H.seat ? H.seat.back : hero.root.position; return { x: +P.x.toFixed(2), z: +P.z.toFixed(2), do: myDoing() }; }); // дома — для других стоим у двери
// ---------- чем занят: своё — соседям, чужое — на экран ----------
let mine = null, mineN = 0; // { d, sig, at }
function doWatch() { // каждый кадр: что я делаю сейчас
  let d = null, sig = ''; const s = H.seat, j = H.job;
  if (IN) d = { k: IN.town ? 'town' : 'home' };
  else if (s) { d = s.pose === 'hill' || s.pose === 'ride' ? { k: s.pose } : s.pose === 'fest' ? { k: 'fest', v: s.k } : typeof s.pi === 'number' ? { k: 'sit', pi: s.pi, id: s.id, s: s.n, v: s.pose } : null; if (d) sig = s.pi + ':' + s.id; }
  else if (F) { d = { k: 'fish', x: +F.x.toFixed(2), z: +F.z.toFixed(2), p: F.phase === 'bite' ? 1 : F.phase === 'pull' ? 2 : 0, ...(F.phase === 'pull' ? { f: F.k } : {}) }; sig = d.x + ':' + d.z; }
  else if (H.work > 0 && j) { d = { k: MARK[j.kind] || WORK_K.has(j.kind) ? j.kind : 'work', r: +hero.root.rotation.y.toFixed(2) }; sig = j.pi + ':' + (j.tree ?? j.cell ?? j.id); }
  if (!d) { if (mine) mine.now = false; return; }
  sig = d.k + sig; if (!mine?.now || mine.sig !== sig) mineN++; mine = { d: { ...d, n: mineN }, sig, at: T, now: true };
}
const WORK_K = new Set(['douse', 'dig', 'forge', 'build', 'feed', 'doves', 'grill', 'roll']);
const myDoing = () => mine && (mine.now || (isWork(mine.d.k) && T - mine.at < 1.1)) ? mine.d : null;
const TOOLP = { chop: l => mkAxe(l), dig: l => mkPick(l), forge: () => hammer, build: () => hammer, douse: () => nozzle, treasure: () => spade, water: () => can }, protos = new Map();
function takeTool(o, k) { // инструмент в руку: той же ступени, что у соседа
  const l = Math.min(3, k === 'chop' ? o.tl?.[0] || 0 : k === 'dig' ? o.tl?.[1] || 0 : 0), key = TOOLP[k] ? k + l : ''; if (o.toolK === key) return; o.toolK = key; o.tool?.removeFromParent(); o.tool = null; if (!key) return;
  if (!protos.has(key)) protos.set(key, TOOLP[k](l)); const m = o.tool = protos.get(key).clone(); m.visible = true; o.p.arms[1].add(m); m.position.set(0, k === 'water' ? -.5 : -.45, k === 'water' ? .05 : 0); m.rotation.set(k === 'water' ? 1.5 : k === 'treasure' ? Math.PI / 2 - .5 : Math.PI / 2, 0, 0);
}
function workPose(o, D, dt, t) {
  const [A, B] = o.p.arms, Q = o.p.body, R = o.p.root, P = R.position, ry = D.r; turn(R, ry, dt); takeTool(o, D.k); for (const l of o.p.legs) l.rotation.x *= .8; Q.position.y = 0;
  const beat = (ph, f) => { const b = Math.floor(ph / (Math.PI * 2)); if (b !== o.beat) { if (o.beat != null) f(); o.beat = b; } };
  if (D.k === 'chop') { const s = Math.max(0, Math.sin(t * 7)); A.rotation.x = B.rotation.x = -2.6 + s * 2.1; Q.rotation.x = s * .25; }
  else if (D.k === 'dig') { const s = Math.max(0, Math.sin(t * 8)); A.rotation.x = B.rotation.x = -2.7 + s * 2.2; Q.rotation.x = s * .22; }
  else if (D.k === 'treasure') { const s = Math.max(0, Math.sin(t * 5)); B.rotation.x = -.55 - s * .9; A.rotation.x = -.85 - s * .8; Q.rotation.x = .32 - s * .3; beat(t * 5 - .6, () => TR.dirt(scene, P.x + Math.sin(ry) * .7, P.z + Math.cos(ry) * .7)); }
  else if (D.k === 'douse') { A.rotation.x = B.rotation.x = -1.3 + Math.sin(t * 16) * .03; if (Math.random() < .5) drop(P.x + Math.sin(ry) * 1.2, 1.2, P.z + Math.cos(ry) * 1.2); }
  else if (D.k === 'forge' || D.k === 'build') { const s = Math.max(0, Math.sin(t * 6)); B.rotation.x = -2.3 + s * 1.5; A.rotation.x = -.9; Q.rotation.x = .08 + s * .12; beat(t * 6 - 1.5, () => pop(P.x + Math.sin(ry) * .7, .85, P.z + Math.cos(ry) * .7, true)); }
  else if (D.k === 'water') { B.rotation.x = -1.25 + Math.sin(t * 5) * .1; Q.rotation.x = .12; if (Math.random() < dt * 14) drop(P.x + Math.sin(ry) * .75 + (Math.random() - .5) * .3, .85, P.z + Math.cos(ry) * .75 + (Math.random() - .5) * .3); }
  else if (D.k === 'forage') { const s = Math.abs(Math.sin(t * 2.6)); Q.rotation.x = s * .75; A.rotation.x = -s * .9; B.rotation.x = -s * 1.1; }
  else if (D.k === 'feed' || D.k === 'doves') { const s = Math.max(0, Math.sin(t * 5)); B.rotation.x = -.4 - s * 1.5; A.rotation.x = -.9; Q.rotation.x = s * .12; }
  else if (D.k === 'critter') { Q.rotation.x = .4; B.rotation.x = -1.3 + Math.sin(t * 8) * .2; }
  else { const s = Math.sin(t * 16); A.rotation.x = -1.2 + s * .4; B.rotation.x = -1.2 - s * .4; Q.position.y = Math.abs(s) * .03; }
}
const oTip = new THREE.Vector3(), oHook = new THREE.Vector3();
function fishPose(o, D, dt, t) { // сосед рыбачит: заброс, поплавок, рыба
  const g = o.gear ??= gear(), [A, B] = o.p.arms, P = o.p.root.position; if (!g.on) { g.on = true; g.c = 0; g.p = 0; o.p.arms[1].add(g.rod); scene.add(g.bob, g.line); }
  if (g.x !== D.x || g.z !== D.z || (g.p === 2 && D.p !== 2)) { g.x = D.x; g.z = D.z; g.c = 0; } if (g.p !== D.p) { g.p = D.p; g.t = 0; if (D.p === 2) { ripple(scene, D.x, D.z, 1.4); g.fish?.removeFromParent(); g.fish = fishes[D.f].clone(); g.fish.visible = true; scene.add(g.fish); } } g.c += dt; g.t = (g.t || 0) + dt;
  takeTool(o, ''); turn(o.p.root, Math.atan2(D.x - P.x, D.z - P.z), dt); for (const l of o.p.legs) l.rotation.x *= .8;
  const cast = g.c < .95 && D.p !== 2, a = cast ? (g.c < .35 ? -1.3 - g.c / .35 * 1.25 : -2.55 + Math.min(1, (g.c - .35) / .2) * 1.25) : D.p === 2 ? -1.3 - Math.min(1, g.t / .5) * .7 : -1.3 + Math.sin(t * (D.p ? 34 : 1.4)) * (D.p ? .06 : .03);
  B.rotation.x = a; A.rotation.x = a + .12; o.p.body.rotation.x = D.p === 2 ? -.12 : .03; o.p.root.updateMatrixWorld(true); g.rod.localToWorld(oTip.set(0, -ROD, 0)); let sag = .5; g.bob.visible = D.p !== 2;
  if (D.p === 2) { const k = Math.min(1, g.t / .75), e = k * k * (3 - 2 * k), f = g.fish; oHook.set(D.x + (oTip.x - D.x) * e * .75, .1 + oTip.y * .62 * e + Math.sin(k * Math.PI) * .5, D.z + (oTip.z - D.z) * e * .75); f.position.copy(oHook); f.rotation.set(0, Math.atan2(D.x - P.x, D.z - P.z), Math.sin(t * 26) * .35 * (1 - k * .5)); sag = .05; }
  else { if (g.fish) { g.fish.removeFromParent(); g.fish = null; }
    if (cast) { const k = Math.min(1, Math.max(0, (g.c - .4) / .5)); oHook.set(oTip.x + (D.x - oTip.x) * k, oTip.y * (1 - k) + .06 * k + Math.sin(k * Math.PI) * 1.1 - (k ? 0 : .4), oTip.z + (D.z - oTip.z) * k); sag = .1; g.rp = 0; }
    else { oHook.set(D.x + (D.p ? Math.sin(t * 17) * .05 : 0), D.p ? -.06 + Math.sin(t * 13) * .07 : .05 + Math.sin(t * 2.1) * .025, D.z); if ((g.rp -= dt) < 0) { ripple(scene, D.x, D.z, D.p ? 1.1 : .5); g.rp = D.p ? .3 : 1.5 + Math.random() * 1.5; } } }
  g.bob.position.copy(oHook); setLine(oTip, oHook, sag, g.line);
}
function fishOff(o) { const g = o.gear; if (!g?.on) return; g.on = false; g.x = null; g.p = 0; for (const m of [g.rod, g.bob, g.line, g.fish]) m?.removeFromParent(); g.fish = null; }
function workOff(o) { if (!o.busy) return; o.busy = false; o.beat = null; takeTool(o, ''); fishOff(o); o.p.body.rotation.set(0, 0, 0); o.p.body.position.y = 0; }
function tagName(o, home) { if (o.tagH === home) return; o.tagH = home; const g = label((home || '') + o.name, '#5a3a8a'); g.position.y = 2.3; o.tag.removeFromParent(); o.tag.material.map?.dispose(); o.tag.material.dispose(); o.tag = g; o.p.root.add(g); }
function dropOther(id, o) { if (o.seat) standUp(o); workOff(o); if (o.run != null) rideOff(o); scene.remove(o.p.root); overlay.remove(o.tag); others.delete(id); }
function otherTick(o, dt, t) {
  const P = o.p.root.position, there = !o.path.length; if (o.next !== undefined && (o.next || T > o.doT)) { o.do = o.next; o.next = undefined; } const D = o.do, k = there ? D?.k : null;
  if ((k === 'home' || k === 'town') !== !!o.hid) { o.hid = k === 'home' || k === 'town'; o.p.body.visible = !o.hid; tagName(o, o.hid && (k === 'town' ? '🚂 ' : '🏠 ')); }
  if (o.run != null) { if (ridePose(o, o.run += dt, 2)) return; o.run = null; rideOff(o); P.set(SF.HILL_OUT.x, 0, SF.HILL_OUT.z); return; }
  if (o.fs) { if (!festPose(o, o.fs, dt)) return; o.fs = null; P.set(RINK.x + FS.FUN_AT[0], 0, RINK.z + FS.FUN_AT[1]); for (const l of [...o.p.arms, ...o.p.legs]) l.rotation.set(0, 0, 0); o.emo = { k: 'love', t: T }; return; }
  if (o.seat && !(D?.k === 'sit' && D.pi === o.seat.pi && D.id === o.seat.id)) standUp(o);
  if (o.horse && (k !== 'ride' || !fairG?.on)) { o.horse = 0; P.y = 0; for (const l of [...o.p.arms, ...o.p.legs]) l.rotation.set(0, 0, 0); }
  if (k && !o.hid && o.riding) dismount(o);
  if (k === 'hill' && fun && D.n !== o.dn) { o.dn = D.n; workOff(o); o.run = 0; return; }
  if (k === 'fest' && festG?.k === D.v && D.n !== o.dn) { o.dn = D.n; workOff(o); o.fs = { t: 0, k: D.v }; return; }
  if (k === 'sit' && !o.seat && seatO(D.pi, D.id)) { workOff(o); sitDown(o, D.pi, D.id, D.v, D.s); }
  if (o.seat) { o.seat.t += dt; seatPose(o, t); return; }
  if (k === 'ride' && fairG?.on && H.seat?.pose !== 'ride') { workOff(o); o.horse = (o.horse || 0) + dt; horsePose(o.p, o.horse); return; }
  const work = k && (k === 'fish' || isWork(k)); if (!work) workOff(o);
  const ice = onIce(P), x = P.x, z = P.z, mv = stepWalker(o, dt, ice ? 3.6 : o.v || 1.9); otherBike(o, dt, Math.hypot(P.x - x, P.z - z)); if (ice || o.p.blades) SF.skates(o.p, ice);
  if (ice) { o.sv = (o.sv || 0) + (Math.hypot(P.x - x, P.z - z) / Math.max(dt, .01) - (o.sv || 0)) * Math.min(1, dt * 3); SF.skatePose(o, o.sv, dt); P.y = .07; } else if (o.sv) { o.sv = 0; o.p.body.rotation.set(0, 0, 0); }
  else if (work) { o.busy = true; if (k === 'fish') fishPose(o, D, dt, t); else { fishOff(o); workPose(o, D, dt, t); } } else if (!mv && !o.riding) idle(o, dt);
  emoPose(o, !o.path.length && !o.riding && !work);
}
bus.addEventListener('players', () => {
  const live = new Set();
  for (const pl of NET.players) {
    live.add(pl.id);
    let o = others.get(pl.id); const wk = JSON.stringify(pl.wear) + pl.name;
    if (o && o.wk !== wk) { dropOther(pl.id, o); o = null; }
    if (!o) {
      const p = M.person(wearLook(pl.wear || {})); p.root.position.set(pl.x, 0, pl.z); scene.add(p.root);
      const tg = label(pl.name, '#5a3a8a'); tg.position.y = 2.3; p.root.add(tg);
      o = { p, path: [], walk: 0, speed: 1, wk, tag: tg, name: pl.name, tagH: false, en: pl.emo?.n }; others.set(pl.id, o); tag(p.root, { man: pl.id });
    }
    o.petK = pl.pet; o.bk = pl.bk; o.tl = pl.tl; o.next = pl.do || null; if (pl.do) o.doT = T + 1; // конец дела — не раньше, чем через секунду
    if (pl.emo?.k === 'snow' && pl.emo.n !== o.en) { o.en = pl.emo.n; hurl(o, pl.emo.to); }
    if (pl.emo && pl.emo.n !== o.en && EMOTES[pl.emo.k]) { o.en = pl.emo.n; o.emo = { k: pl.emo.k, t: T }; if (!CHAT.isHidden(pl.id)) bubble(pl.id, EMOTES[pl.emo.k][0], EMOTES[pl.emo.k][1], true); }
    if (o.run != null || o.fs || (pl.do && (o.horse && pl.do.k === 'ride' || o.seat && pl.do.k === 'sit' && pl.do.pi === o.seat.pi && pl.do.id === o.seat.id))) { o.path = []; continue; } // на месте
    if (o.seat) standUp(o);
    const P = o.p.root.position, to = { x: pl.x, z: pl.z };
    if (to.z < -1000) { if (Math.hypot(P.x - to.x, P.z - to.z) > 25) P.set(to.x, 0, to.z); else if (Math.hypot(P.x - to.x, P.z - to.z) > .3) { o.path = [to]; o.v = 3; } continue; } // под землёй — напрямик
    if (Math.hypot(P.x - to.x, P.z - to.z) > 25) { P.set(to.x, 0, to.z); o.path = []; }
    else if (Math.hypot(P.x - to.x, P.z - to.z) > .3) { const pi = plotAt(to.x, to.z); o.path = pi >= 0 ? route(P, pi, atCell(cellAt(pi, to.x, to.z))) : route(P, -1, null, null, to); if (!o.path?.length) o.path = [to]; let L = 0, q = P; for (const w of o.path) { L += Math.hypot(w.x - q.x, w.z - q.z); q = w; } o.v = Math.min(pl.bk ? 7.5 : 4.4, Math.max(1.9, L / 1.6)); } // не отставать
  }
  for (const [id, o] of others) if (!live.has(id)) dropOther(id, o);
});
bus.addEventListener('change', () => { syncHome(); chunksTick(); syncAll(); views.forEach((v, i) => v.grid.visible = build && editable(i)); });
checkGoals();
viewBounds(); chunksTick();
syncAll();

// значки над тем, что стоит в очереди дел героя: 🪓 рубить, 🧺 собрать, 🌱 посадить; номер — порядок
const marks = new Map(), MARK = { treasure: '⛏️', critter: '👋', forage: '🧺', water: '💧', chop: '🪓', harvest: '🧺', plant: '🌱' };
function queueMarks() {
  const seen = new Set();
  [H.job, ...H.queue].forEach((j, n) => {
    if (!j || !MARK[j.kind]) return;
    let pos;
    if (j.tree != null) { const t = forest.trees[j.tree]; if (!t || t.chopped) return; pos = { x: t.x, y: t.kind === 'fir' ? 4.6 : 3.8, z: t.z }; }
    else if (j.kind === 'critter') { const w = NG.guests.get(j.id)?.o.position; if (!w) return; pos = { x: w.x, y: w.y + 1.2, z: w.z }; }
    else if (j.kind === 'treasure') { const w = trAt(j.id); if (!w) return; pos = { x: w.x, y: 1.3, z: w.z }; }
    else if (j.kind === 'forage') { const w = placeOf(j.id); if (!w) return; pos = { x: w.x, y: 1.1, z: w.z }; }
    else { const it = item(j.pi, j.id); if (!it) return; const c = itemPos(it), w = toWorld(j.pi, c.x, c.z); pos = { x: w.x, y: (def(it).h || 1.2) + 1.1, z: w.z }; }
    const k = j.tree != null ? 't' + j.tree : j.pi + ':' + j.id; seen.add(k);
    let m = marks.get(k);
    if (!m) { m = document.createElement('div'); m.className = 'qm'; document.getElementById('floaters').appendChild(m); marks.set(k, m); }
    const html = `${MARK[j.kind]}<b>${n + (H.job ? 0 : 1) || ''}</b>`; if (m.dataset.h !== html) { m.innerHTML = html; m.dataset.h = html; }
    m.classList.toggle('now', j === H.job);
    const p = project(pos.x, pos.y, pos.z); m.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
  });
  for (const [k, m] of marks) if (!seen.has(k)) { m.remove(); marks.delete(k); }
}
const project = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; };
const clock = new THREE.Clock();
let acc1 = 0, acc4 = 0, accC = 0;
function frame() {
  const dt = Math.min(clock.getDelta(), .1), t = clock.elapsedTime; T = t; clampView();
  if ((mapT -= dt) < 0) { mapT = .15; if (!net.on && Math.random() < .05) for (const i of regrow()) forest.setChopped(i, false); UI.mapTick(hero.root.position.x, hero.root.position.z, cur.tx, cur.tz, cur.dist); }
  uTime.value = t; // вода, ветер — в шейдерах
  keyCam(dt); placeCam(dt); watchFps(dt);
  { const P = hero.root.position, x = P.x, z = P.z; heroTick(dt, t); bikeMove(dt, x, z); if (MN) { const dx = P.x - x, dz = P.z - z; if (Math.abs(dx) + Math.abs(dz) < 1) { view.tx += dx; view.tz += dz; } MN.pit.tick(dt, t, P); } } // в шахте камера идёт за героем
  shipTick(t); railTick(t, dt); festTick(dt, t); trTick(dt); npcs.forEach(n => { npcTickWalk(n, dt); emoPose(n, !n.path.length && !n.seat && !n.fun); }); dachs.forEach((w, k) => { dachTick(w, k, dt); emoPose(w, !w.path.length && !w.seat); });
  emoPose(H, !H.path.length && !H.seat && !F && !(H.work > 0)); dropsTick(dt);
  for (const c of cars) { c.o.position.x += c.dir * c.v * dt; if (c.o.position.x > 150) c.o.position.x = -150; if (c.o.position.x < -150) c.o.position.x = 150; }
  syncTools(); skyTick(nowMs(), dt, cur, MN ? 'pit' : IN && !IN.town ? 'in' : 'out', hero.root.position, renderer.domElement.height); winterTick(t, dt, cur, (!IN || !!IN.town) && !MN, renderer.domElement.height, SKY.snow, SKY.wind); tickRings(dt); petsTick(dt, t); dogsTick(dt, t); funTick(dt, t); AL.flockTick(scene, dt); NG.guestTick(scene, dt, t, hero.root.position, H.job?.kind === 'critter' ? H.job.id : null, yardSpot); animHens(dt, t); animBubbles(t);
  for (const f of fires) { if (!f.parent?.parent) { fires.delete(f); continue; } M.animFlames(f, t); }
  if (!IN && !MN) for (const v of sites.values()) v.g.userData.tick?.(t, nowMs());
  fireTick(t, dt);
  if (!IN && !MN) cafeG.userData.tick(t);
  if (!IN && !MN && fairG) { fairG.g.userData.tick?.(t); if (fairG.on) fairG.g.userData.roof.visible = H.seat?.pose !== 'ride'; } // катаемся — крыша не заслоняет
  if (IN) for (const r of IN.objs.values()) { const ck = r.o.userData.cook; if (ck?.visible) ROOM.steamTick(ck, t); const f = r.o.userData.fire; if (f?.visible) { M.animFlames(f.userData.flames, t); const L = f.children.at(-1); L.intensity = L.userData.base * (.85 + Math.sin(t * 9) * .08 + Math.sin(t * 23) * .06); } }
  views.forEach((v, i) => { if (!v.gate) return; const a = S.plots[i].closed ? 0 : 1.35, L = v.gate.leaves, k = Math.min(1, dt * 6); L[0].rotation.y += (a - L[0].rotation.y) * k; L[1].rotation.y += (-a - L[1].rotation.y) * k; });
  if ((acc1 += dt) > 1) { acc1 = 0; syncAll(); UI.tick(); UI.mapSpy(spyList()); guestSync(); fairSync(); festSync(); homeTick(); npcMeet(); palTick(); trSync(); windowsTick(); dachSync(); }
  if ((accC += dt) > .5) { accC = 0; chunksTick(); poolsSync(); wildSync(); }
  if ((acc4 += dt) > 4) { acc4 = 0; if (!net.on) npcTick(); }
  doWatch(); others.forEach(o => otherTick(o, dt, t));
  UI.updateFloaters(dt, project); queueMarks(); saysTick(); nbTick(dt);
  if (usePost) composer.render(); else renderer.render(scene, cam);
  renderer.autoClear = false; renderer.clearDepth(); renderer.render(overlay, cam); renderer.autoClear = true;
}
renderer.setAnimationLoop(frame);
window.__Z = { dachs, dachSync, others, goTown, enterTown, railG, get trainG() { return trainG; }, UI, get festG() { return festG; }, festSync, festAct, get shipG() { return shipG; }, trAt, trSync, trDone, palAt, palTalk, API, fun, throwAt, npcDecide, enterMuseum, exhibitAt, MZ, get IN() { return IN; }, leaveHouse, enterHouse, fairAct, fairSync, get fairG() { return fairG; }, NG, net, wildLive, wildSync, sky: skyForce, SKY, S, view, H, act, syncAll, heroPath, goSit, npcs, seatInfo, frame, get forest() { return forest; }, queueJob, views, decorViews, edit: editApi, setBuild, editTool, PLOTS, enterHouse, leaveHouse, setFloor, get IN() { return IN; }, get MN() { return MN; }, enterMine, leaveMine, markCell, get F() { return F; }, goFish, startPlace, commitPlace: () => commitPlace(), homeMove, homeRotate, homeUse };
