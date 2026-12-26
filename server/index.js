// Сервер «Задворок»: аккаунты, общая улица и проверка каждого действия.
// Правила те же, что в браузере (src/state.js): сервер подставляет игроку его вид улицы,
// выполняет действие и сохраняет результат. Браузер лишь присылает просьбы.
// Улица делится на чанки (layout.js, CH м): игрок получает только чанки рядом с собой
// и только то, что изменилось с прошлого раза (у каждого участка и предмета своя версия).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

// state.js и i18n.js ждут браузер: даём им заглушки
globalThis.localStorage = { getItem: () => null, setItem() { }, removeItem() { } };
globalThis.location = { search: '', reload() { } };
globalThis.document = { documentElement: {} };
const St = await import('../src/state.js');
const { PLOTS, PW, PD, addPlot, plotFree, streetFree, chunkOf, fp, BASE, STATIC } = await import('../src/layout.js');
const { PITW, PITH, PZ, REGROW_PIT, pitPos } = await import('../src/pit.js');
const Mk = await import('../src/market.js');
const Fr = await import('../src/fair.js');
const Cu = await import('../src/cups.js');
const { skillUp, TOOL_SKILL, EMOTES, NEIGHBORS, CHAT_MAX, MY_PLOT, ITEMS, DECOR_CATS, PUBLIC, TOOL_SPEED, levelOf } = await import('../src/data.js');
const { cleanDo } = await import('../src/doing.js');
St.net.on = true; St.net.srv = true;

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = +(process.env.PORT || 4650), HOST = process.env.HOST || '127.0.0.1';
const DB = process.env.DB || path.join(ROOT, 'data', 'zadvorki.sqlite');
const DAY = 864e5, SESSION = 90 * DAY;

fs.mkdirSync(path.dirname(DB), { recursive: true });
const db = new DatabaseSync(DB);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY, login TEXT NOT NULL, key TEXT NOT NULL UNIQUE, email TEXT UNIQUE,
    salt BLOB NOT NULL, hash BLOB NOT NULL, created INTEGER NOT NULL, seen INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS world (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS map_history (id INTEGER PRIMARY KEY, time INTEGER NOT NULL, user INTEGER NOT NULL, op TEXT NOT NULL, data TEXT NOT NULL);
`);
// админ (редактор карты) появился позже: npm run admin -- <логин>
if (!db.prepare('PRAGMA table_info(users)').all().some(c => c.name === 'admin')) db.exec('ALTER TABLE users ADD COLUMN admin INTEGER NOT NULL DEFAULT 0');
const q = {
  byKey: db.prepare('SELECT * FROM users WHERE key = ?'),
  byEmail: db.prepare('SELECT * FROM users WHERE email = ?'),
  byToken: db.prepare('SELECT user FROM sessions WHERE token = ? AND expires > ?'),
  addUser: db.prepare('INSERT INTO users (login, key, email, salt, hash, created, data) VALUES (?, ?, ?, ?, ?, ?, ?)'),
  all: db.prepare('SELECT id, login, data, admin FROM users'),
  saveUser: db.prepare('UPDATE users SET data = ?, seen = ? WHERE id = ?'),
  addSession: db.prepare('INSERT INTO sessions (token, user, expires) VALUES (?, ?, ?)'),
  dropSession: db.prepare('DELETE FROM sessions WHERE token = ?'),
  oldSessions: db.prepare('DELETE FROM sessions WHERE expires < ?'),
  world: db.prepare('SELECT data FROM world WHERE id = 1'),
  saveWorld: db.prepare('INSERT INTO world (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data'),
  history: db.prepare('INSERT INTO map_history (time, user, op, data) VALUES (?, ?, ?, ?)'),
  trimHistory: db.prepare('DELETE FROM map_history WHERE id <= (SELECT MAX(id) FROM map_history) - 300'),
};

// ---------- общая улица и игроки в памяти ----------
const W = (() => { try { return JSON.parse(q.world.get()?.data); } catch { return null; } })() || { nid: 1, chop: {}, plots: [] };
W.chop ??= {}; W.dug ??= {}; W.gone ??= {}; W.extra ??= []; W.decor ??= []; W.market ??= Mk.newMarket(); W.fair ??= Fr.newFair(); W.cups ??= Cu.newCups(); W.town ??= {}; W.likes ??= {}; W.chat ??= []; W.mute ??= {};
// посёлок вырос (Заречье): новые участки встают сразу за прежними, участки из редактора сдвигаются за них
{ const was = W.plots.length ? W.plots.length - W.extra.length : STATIC; if (was < STATIC && W.plots.length > was) W.plots.splice(was, 0, ...Array.from({ length: STATIC - was }, St.emptyPlot)); W.static = STATIC; }
for (const e of W.extra) addPlot(e); // участки из редактора карты — после исходных, по порядку
St.grow(W); // новые участки и соседи-жители, если посёлок вырос
let furnished = false;
// v2 раскладок общественных участков (входы со всех сторон): один раз переставить заново
if ((W.pubv || 1) < 2) { W.plots.forEach(p => { if (p.owner === 'town' && PUBLIC[p.pub?.kind]?.layout) p.items = []; }); W.pubv = 2; }
W.plots.forEach((p, i) => { if (p.off) PLOTS[i].off = true; else if (p.owner === 'town' && St.furnish(W, i)) { furnished = true; console.log('furnished', i, p.pub?.kind); } }); // пустые общественные — наполнить по виду
const users = new Map(); // id → { id, login, admin, data, x, z, seen, last: {} }
for (const r of q.all.all()) users.set(r.id, { id: r.id, login: r.login, admin: !!r.admin, data: St.fixPlayer(JSON.parse(r.data)), x: null, z: null, seen: 0, last: {} });
const nameOf = u => u.data.name || u.login;
const names = () => Object.fromEntries([...users.values()].map(u => ['u' + u.id, nameOf(u)]));

// версии: seq растёт с каждой правкой; у участка, предмета улицы и общих списков — номер последней правки
const BOOT = Date.now().toString(36);
let seq = 1;
const pver = W.plots.map(() => 1), dver = new Map(W.decor.map(d => [d.id, 1])), ddel = new Map();
const ver = { plan: 1, chop: 1, gone: 1, town: 1, likes: 1, cdel: 1 };
const cver = new Map(W.chat.map(m => [m.id, 1])); // сообщения чата: номер правки, когда пришло
const mver = new Map(Object.keys(W.dug).map(i => [+i, 1])); // клетки шахты: номер последней правки
const touchDug = i => { mver.set(i, ++seq); worldDirty = true; };
let worldDirty = furnished; const userDirty = new Set(); // наполненные при запуске участки — сразу в базу
const touchPlot = i => { pver[i] = ++seq; worldDirty = true; };
const touch = k => { ver[k] = ++seq; worldDirty = true; };
function flush() {
  if (!worldDirty && !userDirty.size) return;
  db.exec('BEGIN'); // улица и игроки — разом: иначе при сбое товар с рынка мог бы пропасть или удвоиться
  try {
    if (worldDirty) q.saveWorld.run(JSON.stringify(W));
    for (const id of userDirty) { const u = users.get(id); if (u) q.saveUser.run(JSON.stringify(u.data), u.seen, id); }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); console.error('flush', e.message); return; }
  worldDirty = false; userDirty.clear();
}
setInterval(flush, 3000);
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { flush(); process.exit(0); });

const clone = o => structuredClone(o);
const summary = p => JSON.stringify([p.owner, !!p.closed, p.pub, !!p.off]);
// план посёлка: все участки без содержимого (для карты и покупки)
const plan = () => ({ extra: W.extra, names: names(), plots: W.plots.map(p => ({ owner: p.owner, closed: !!p.closed, pub: p.pub, off: !!p.off })) });

// улица глазами игрока для проверки действия: его участки помечены 'me', как в одиночной игре.
// Копируются только участки, которые действие может тронуть (свои и названные в просьбе).
function viewFor(u, touched) {
  const me = 'u' + u.id;
  const plots = W.plots.map((p, i) => {
    if (p.owner !== me && !touched.has(i)) return p;
    const c = clone(p); if (c.owner === me) c.owner = 'me'; return c;
  });
  return { ...clone(u.data), admin: u.admin, nid: W.nid, dug: W.dug, town: clone(W.town), likes: clone(W.likes), chop: { ...W.chop }, names: {}, plots };
}
function commit(u, v, touched) {
  const me = 'u' + u.id;
  v.plots.forEach((p, i) => {
    if (p === W.plots[i]) return;
    const back = p.owner === 'me' ? { ...p, owner: me } : p;
    const was = W.plots[i];
    if (JSON.stringify(back) !== JSON.stringify(was)) { if (summary(back) !== summary(was)) touch('plan'); W.plots[i] = back; touchPlot(i); }
  });
  if (JSON.stringify(v.chop) !== JSON.stringify(W.chop)) { W.chop = v.chop; touch('chop'); }
  if (JSON.stringify(v.town) !== JSON.stringify(W.town)) {
    const fresh = Object.keys(v.town).filter(k => v.town[k].done && !W.town[k]?.done); W.town = v.town; touch('town');
    for (const k of fresh) for (const id of Object.keys(v.town[k].by)) { const o = users.get(+id.slice(1)); if (o) { St.siteThanks(o === u ? v : o.data, v.town[k].done); userDirty.add(o.id); } } // здание готово — письма участникам
  }
  if (JSON.stringify(v.likes) !== JSON.stringify(W.likes)) { W.likes = v.likes; touch('likes'); }
  W.nid = v.nid;
  const { plots, nid, chop, dug, town, likes, names: _, admin, ...data } = v;
  u.data = data; userDirty.add(u.id);
}

// жители-соседи сами пересаживают и открывают калитки; пни отрастают
setInterval(() => {
  const before = W.plots.map(p => p.owner && !String(p.owner).startsWith('u') && p.owner !== 'town' ? JSON.stringify(p) : null);
  const v = { ...St.newPlayer(), nid: W.nid, chop: W.chop, town: W.town, names: {}, plots: W.plots };
  St.useState(v); St.npcTick();
  W.nid = v.nid;
  W.plots.forEach((p, i) => { if (before[i] != null && JSON.stringify(p) !== before[i]) { touchPlot(i); if (summary(p) !== summary(JSON.parse(before[i]))) touch('plan'); } });
  const back = St.regrow(); for (const k of back) delete W.chop[k];
  if (back.length) touch('chop');
  // порода в шахте осыпается обратно, но не там, где кто-то стоит рядом
  const t = Date.now(), near = [...users.values()].filter(u => u.z != null && u.z < -1000 && t - u.seen < 30e3);
  for (const k in W.dug) if (t - W.dug[k] > REGROW_PIT) { const c = pitPos(+k); if (near.some(u => Math.hypot(u.x - c.x, u.z - c.z) < 8)) continue; delete W.dug[k]; touchDug(+k); }
}, 4000);

// ---------- что отправить игроку: изменения с его seq в его чанках ----------
function sync(u, b) {
  const fresh = b.boot !== BOOT, since = fresh ? 0 : Math.max(0, +b.seq || 0);
  const chunks = new Set((Array.isArray(b.chunks) ? b.chunks : []).slice(0, 80).map(String));
  const anew = new Set((Array.isArray(b.fresh) ? b.fresh : []).slice(0, 80).map(String));
  const me = 'u' + u.id, out = { now: Date.now(), boot: BOOT, seq, nid: W.nid, me: { ...u.data, id: u.id, login: u.login, admin: u.admin } };
  if (ver.plan > since) out.plan = plan();
  if (ver.chop > since) out.chop = W.chop;
  if (ver.gone > since) out.gone = W.gone;
  if (ver.town > since) out.town = W.town;
  if (ver.likes > since) out.likes = W.likes;
  if (ver.cdel > since) { out.chat = W.chat; out.chatAll = 1; } else { const c = W.chat.filter(m => cver.get(m.id) > since); if (c.length) out.chat = c; }
  out.dug = {}; for (const [i, v] of mver) if (v > since) out.dug[i] = W.dug[i] ? 1 : 0;
  const plots = {};
  W.plots.forEach((p, i) => {
    if (p.off && pver[i] <= since) return;
    const c = chunkOf(PLOTS[i].x, PLOTS[i].z), mine = p.owner === me;
    if (!(mine || chunks.has(c))) return;
    if (pver[i] > since || (anew.has(c) && !mine) || (fresh && mine)) plots[i] = p;
  });
  out.plots = plots;
  out.decor = W.decor.filter(d => { const c = chunkOf(d.x, d.z); return chunks.has(c) && (dver.get(d.id) > since || anew.has(c)); });
  out.ddel = [...ddel].filter(([, v]) => v > since).map(([id]) => id);
  const t = Date.now();
  out.online = [...users.values()].filter(o => t - o.seen < 20e3).map(o => o.id);
  out.players = [...users.values()].filter(o => o !== u && o.x != null && t - o.seen < 20e3 && chunks.has(chunkOf(o.x, o.z)))
    .map(o => ({ id: o.id, name: nameOf(o), x: o.x, z: o.z, wear: o.data.wear, pet: o.data.pet?.k || null, bk: o.data.bk?.on ? { c: o.data.bk.c, t: o.data.bk.t } : null, lvl: levelOf(o.data.xp || 0).lvl, do: o.do || null, tl: o.do ? ['axe', 'pick', 'rod'].map(k => o.data.tools?.[k] | 0) : null, emo: o.emo && t - o.emo.t < 6000 ? { k: o.emo.k, n: o.emo.n, to: o.emo.to } : null }));
  return out;
}

// ---------- рейтинг: по уровню и по деньгам (пересчёт не чаще раза в 15 секунд) ----------
let topCache = null, topAt = 0;
function top(u) {
  if (!topCache || Date.now() - topAt > 15e3) {
    const all = [...users.values()].map(o => ({ id: o.id, name: nameOf(o), lvl: levelOf(o.data.xp || 0).lvl, xp: o.data.xp || 0, coins: Math.floor(o.data.coins || 0) }));
    topCache = { lvl: [...all].sort((a, b) => b.xp - a.xp || a.id - b.id), rich: [...all].sort((a, b) => b.coins - a.coins || a.id - b.id) }; topAt = Date.now();
  }
  const cut = list => ({ list: list.slice(0, 50).map(({ id, ...o }) => ({ ...o, me: id === u.id })), place: list.findIndex(o => o.id === u.id) + 1, total: list.length });
  return { lvl: cut(topCache.lvl), rich: cut(topCache.rich) };
}

// ---------- действия игрока ----------
const ACTS = new Set(['daTake', 'daServe', 'daPay', 'nbSee', 'nbSkip', 'douse', 'fireThanks', 'heal', 'cafePut', 'cafeBack', 'cafeCash', 'townWork', 'lesson', 'clubShow', 'bankPut', 'bankTake', 'makeMy', 'sellMy', 'homeInit', 'furnBuy', 'furnMove', 'furnSell', 'fireUp', 'craft', 'craftTake', 'eat', 'wineOrder', 'forge', 'wineTake', 'water', 'forage', 'relax', 'star', 'doves', 'grill', 'critter', 'museumGive', 'museumPrize', 'seedling', 'bloom', 'cross', 'treasureDig', 'treasureHint', 'railLoad', 'railTake', 'railWagon', 'railTrip', 'townBuy', 'townWish', 'shipCall', 'shipLoad', 'shipBuy', 'festFind', 'festFun', 'festTreat', 'bikeBuy', 'bikePaint', 'bikeCart', 'bikeOn', 'friendHi', 'friendGift', 'friendAsk', 'friendBox', 'friendHelp', 'iceFlake', 'slide', 'snowball', 'snowRoll', 'snowDress', 'like', 'townGive', 'mailTake', 'mailDel', 'mailRead', 'load', 'buy', 'chop', 'dig', 'fish', 'sellSlot', 'invMove', 'split', 'unload', 'sellStore', 'wear', 'unwear', 'place', 'move', 'sell', 'plant', 'harvest', 'buyPlot', 'fence', 'paint', 'toggleGate', 'upgradeHouse', 'houseExt', 'xgift', 'orderNew', 'orderGive', 'orderSkip', 'petPick', 'petGift', 'animalBuy', 'buildUp', 'rename']);
// не чаще, чем можно успеть руками (мс)
const GAP = { daTake: 500, daServe: 300, daPay: 500, douse: 1300, fireThanks: 500, heal: 500, cafePut: 200, cafeBack: 200, cafeCash: 300, townWork: 2500, lesson: 500, clubShow: 500, bankPut: 250, bankTake: 250, makeMy: 300, sellMy: 250, railLoad: 300, railTake: 300, railWagon: 500, railTrip: 1500, townBuy: 200, townWish: 1000, festFun: 2000, festFind: 200, treasureDig: 2500, shipLoad: 300, shipBuy: 200, friendGift: 500, friendAsk: 500, friendBox: 500, friendHelp: 1000, slide: 3000, snowball: 500, snowRoll: 1000, critter: 600, museumGive: 400, museumPrize: 800, grill: 2500, relax: 1000, doves: 1000, star: 300, water: 500, forage: 600, like: 400, orderNew: 1500, buy: 200, chop: 1800, dig: 1300, fish: 3200, harvest: 250, plant: 250, buyPlot: 1000, rename: 1000 };
const TOOL_OF = { chop: 'axe', dig: 'pick', fish: 'rod' };
// какие аргументы — номера участков
const PLOT_ARGS = { place: [0], move: [0, 2], sell: [0], plant: [0], harvest: [0], buyPlot: [0], fence: [0], paint: [0], toggleGate: [0], upgradeHouse: [0], houseExt: [0], animalBuy: [0], buildUp: [0], water: [0], bloom: [0], cross: [0], snowRoll: [0], snowDress: [0], relax: [0], star: [0], doves: [0], grill: [0] };
function doAct(u, a, args) {
  if (!ACTS.has(a) || !Array.isArray(args) || args.length > 6 || !args.every(x => x === null || ['number', 'string'].includes(typeof x) && String(x).length <= 40)) return { error: 'Нельзя' };
  const t = Date.now(), touched = new Set((PLOT_ARGS[a] || []).map(k => args[k]).filter(i => Number.isInteger(i) && W.plots[i]));
  const gap = (GAP[a] || 0) * (TOOL_OF[a] ? TOOL_SPEED[Math.min(3, u.data.tools?.[TOOL_OF[a]] | 0)] * ((u.data.food?.work || 0) > t - 8000 ? .75 : 1) * (1 - skillUp(TOOL_SKILL[TOOL_OF[a]], u.data.skills?.[TOOL_SKILL[TOOL_OF[a]]])) : 1); // с хорошим инструментом работают быстрее
  if (gap && t - (u.last[a] || 0) < gap) { if (a === 'dig' && Number.isInteger(args[0]) && args[0] >= 0 && args[0] < PITW * PITH) touchDug(args[0]); return { error: 'Слишком быстро', touched }; }
  const v = viewFor(u, touched);
  let r;
  try { St.useState(v); St.net.uid = u.id; r = St.act[a](...args); St.checkGoals(); } catch (e) { console.error('act', a, e.message); return { error: 'Нельзя', touched }; }
  if (a === 'dig' && Number.isInteger(args[0]) && args[0] >= 0 && args[0] < PITW * PITH) touchDug(args[0]); // и при отказе: вернуть клетку как есть
  if (typeof r === 'string') return { error: r, touched };
  u.last[a] = t; commit(u, v, touched);
  if (a === 'water') guestLog(W.plots[args[0]].owner, u, 'water'); else if (a === 'like' && r.on) guestLog(args[0], u, 'like');
  return { ok: true, res: r && typeof r === 'object' ? r : null };
}

// ---------- гости: кто заходил к хозяину, полил или отметил двор ----------
function guestLog(owner, u, k) {
  const o = users.get(+String(owner).slice(1)); if (!/^u\d+$/.test(owner) || !o || o === u) return;
  const L = o.data.glog ??= [], t = Date.now(), f = 'u' + u.id, w = L.find(x => x.f === f && x.k === k && (k === 'like' || t - x.t < 12 * 3600e3));
  if (w) { if (k === 'like') return; w.n++; w.t = t; L.sort((a, b) => b.t - a.t); } else L.unshift({ f, k, n: 1, t });
  L.length = Math.min(L.length, 30); userDirty.add(o.id);
}

// ---------- чат посёлка и жесты ----------
const CHAT_KEEP = 80;
function chat(u, b) {
  const t = Date.now();
  if (b.del != null || b.mute != null) { // порядок в чате — только админ
    if (!u.admin) return { error: 'Только для админа' };
    if (b.del != null) W.chat = W.chat.filter(m => m.id !== b.del);
    else { const o = users.get(+b.mute); if (!o || o.admin) return { error: 'Нельзя' }; W.mute[o.id] = t + 3600e3; W.chat = W.chat.filter(m => m.u !== o.id); }
    touch('cdel'); return { ok: true };
  }
  if (b.e != null) {
    const to = b.e === 'snow' && (users.has(b.to) || NEIGHBORS.some(n => n.id === b.to)) ? b.to : undefined; // снежок — в игрока или жителя
    if (typeof b.e !== 'string' || (to === undefined && !Object.hasOwn(EMOTES, b.e))) return { error: 'Нельзя' };
    if (t - (u.emo?.t || 0) < 1000) return { error: 'Слишком быстро' };
    u.emo = { k: b.e, to, t, n: (u.emo?.n || 0) + 1 }; return { ok: true };
  }
  const x = (typeof b.text === 'string' ? b.text : '').replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, CHAT_MAX); if (!x) return { error: 'Пустое сообщение' };
  if (W.mute[u.id] > t) return { error: 'Админ отключил вам чат на час' };
  u.said = (u.said || []).filter(s => t - s < 20e3);
  if (t - (u.said.at(-1) || 0) < 800 || u.said.length >= 6) return { error: 'Слишком быстро' };
  u.said.push(t); W.cid = (W.cid || 0) + 1;
  const m = { id: W.cid, u: u.id, n: nameOf(u), x, t }; W.chat.push(m); cver.set(m.id, ++seq); worldDirty = true;
  while (W.chat.length > CHAT_KEEP) cver.delete(W.chat.shift().id);
  return { ok: true };
}

// ---------- почта: письмо, деньги или товар другому игроку по нику; 5 серебряных за письмо ----------
const MAIL_COST = 5, MAIL_BOX = 40;
function mailSend(u, b) {
  if (Date.now() - (u.last.mail || 0) < 2000) return { error: 'Слишком быстро' };
  const to = String(b.to || '').trim().toLowerCase(); if (!to) return { error: 'Укажите ник получателя' };
  const all = [...users.values()], r = all.find(o => o.login.toLowerCase() === to) || all.find(o => nameOf(o).toLowerCase() === to);
  if (!r) return { error: 'Нет игрока с таким ником' };
  if (r === u) return { error: 'Себе отправлять не нужно' };
  const text = String(b.text || '').replace(/[<>]/g, '').trim().slice(0, 300), coins = Math.floor(+b.coins || 0), d = u.data;
  if (!(coins >= 0 && coins <= 1e9)) return { error: 'Нельзя' };
  let g = null, a = null, i = -1;
  if (b.box != null) {
    a = b.box === 'bag' ? d.bag : b.box === 'store' ? d.store : null; i = +b.i;
    const x = Array.isArray(a) && Number.isInteger(i) && a[i], n = Math.floor(+b.n);
    if (!x || !(n >= 1 && n <= x.n)) return { error: 'Нельзя' };
    g = { k: x.k, n, c: n === x.n ? x.c : Math.round(x.c * n / x.n) };
  }
  if (!text && !coins && !g) return { error: 'Письмо пустое' };
  if ((d.coins || 0) < MAIL_COST + coins) return { error: 'Не хватает монет' };
  if (!Array.isArray(r.data.mail)) r.data.mail = [];
  if (r.data.mail.length >= MAIL_BOX) return { error: 'Почтовый ящик получателя переполнен' };
  if (g) { const x = a[i]; x.n -= g.n; x.c -= g.c; if (!x.n) a[i] = null; }
  d.coins -= MAIL_COST + coins; u.last.mail = Date.now();
  r.data.mnid = (r.data.mnid || 0) + 1;
  r.data.mail.unshift({ id: r.data.mnid, from: nameOf(u), t: Date.now(), text, coins, g, r: 0 });
  userDirty.add(u.id); userDirty.add(r.id);
  return { ok: true, to: nameOf(r) };
}

// ---------- рынок: лоты игроков и жителей (правила — src/market.js) ----------
const dataOf = id => users.get(id)?.data || null;
function marketWalk() { const r = Mk.marketTick(W.market, dataOf); if (r.ch) worldDirty = true; for (const id of r.paid) userDirty.add(id); }
setInterval(marketWalk, 30e3); marketWalk();
function market(u, b) {
  const op = b.op, M = W.market; let r = {};
  if (op !== 'list') {
    if (Date.now() - (u.last.market || 0) < 250) return { error: 'Слишком быстро' };
    u.last.market = Date.now();
    r = op === 'sell' ? Mk.marketSell(M, u.id, u.data, b) : op === 'buy' ? Mk.marketBuy(M, u.id, u.data, b, nameOf(u), dataOf) : op === 'take' ? Mk.marketTake(M, u.id, u.data, b) : { error: 'Нельзя' };
    if (r.ok) { worldDirty = true; userDirty.add(u.id); if (r.seller) userDirty.add(r.seller); delete r.seller; }
  }
  return { ...r, lots: Mk.marketView(M, u.id, id => (users.has(id) ? nameOf(users.get(id)) : '…')) };
}

// ---------- недельные конкурсы (правила — src/cups.js) ----------
const cupUsers = () => [...users.values()].map(o => [o.id, o.data]);
function cupWalk() { const r = Cu.cupsTick(W.cups, cupUsers(), W.plots, fairName); if (r.ch) worldDirty = true; for (const id of r.paid) userDirty.add(id); for (const i of r.plq) touchPlot(i); }
function cups(u, b) {
  cupWalk(); let r = {};
  if (b.op !== 'list') {
    if (Date.now() - (u.last.cups || 0) < 300) return { error: 'Слишком быстро' };
    u.last.cups = Date.now(); r = Cu.cupOp(W.cups, u.id, u.data, W.plots, b); if (r.ok) { worldDirty = true; userDirty.add(u.id); }
  }
  return { ...r, cups: Cu.cupView(W.cups, u.id, cupUsers(), W.plots, fairName) };
}
// ---------- ярмарка выходного дня (правила — src/fair.js) ----------
const fairName = id => (users.has(id) ? nameOf(users.get(id)) : '…');
function fairWalk() { const r = Fr.fairTick(W.fair, dataOf, fairName); if (r.ch) worldDirty = true; for (const id of r.paid) userDirty.add(id); }
setInterval(() => { fairWalk(); cupWalk(); }, 20e3); fairWalk(); cupWalk();
function fair(u, b) {
  fairWalk(); let r = {};
  if (b.op !== 'list') {
    if (Date.now() - (u.last.fair || 0) < 300) return { error: 'Слишком быстро' };
    u.last.fair = Date.now(); r = Fr.fairOp(W.fair, u.id, u.data, b); if (r.ok) { worldDirty = true; userDirty.add(u.id); }
  }
  return { ...r, fair: Fr.fairView(W.fair, u.id, fairName) };
}

// ---------- редактор карты (только админ) ----------
const STREET = new Set(Object.keys(ITEMS).filter(k => DECOR_CATS.includes(ITEMS[k].cat)));
const cleanName = s => String(s || '').trim().replace(/\s+/g, ' ').slice(0, 30).replace(/[<>&"]/g, '');
const isInt = (...a) => a.every(Number.isInteger);
const decorSize = (type, r) => { const [w, d] = fp(type, r); return [w, d]; };
function admin(u, b) {
  const op = String(b.op);
  const snap = () => { q.history.run(Date.now(), u.id, op, JSON.stringify({ extra: W.extra, decor: W.decor, gone: W.gone, plots: W.plots.map(p => (p.owner && p.owner !== 'town' ? { owner: p.owner } : p)) })); q.trimHistory.run(); };
  const okPlot = i => isInt(i) && W.plots[i] && !W.plots[i].off && (!W.plots[i].owner || W.plots[i].owner === 'town');
  const pub = (kind, name) => (PUBLIC[kind] ? { kind, name: cleanName(name) || PUBLIC[kind].name } : null);
  if (op === 'plotAdd') {
    const x = +b.x, z = +b.z, f = +b.f;
    if (!plotFree(x, z, f)) return { error: 'Здесь участок не поместится' };
    if (b.kind !== 'sale' && !PUBLIC[b.kind]) return { error: 'Нельзя' };
    snap();
    const e = { x, z, f }; W.extra.push(e); const i = addPlot(e);
    W.plots[i] = St.emptyPlot();
    const P = pub(b.kind, b.name); if (P) { Object.assign(W.plots[i], { owner: 'town', pub: P }); St.furnish(W, i); } // сразу скамейки, деревья и прочее по виду участка
    pver[i] = 0; touchPlot(i); touch('plan');
    return { ok: true, i };
  }
  if (op === 'plotSet') {
    const i = b.i; if (!okPlot(i)) return { error: 'Этот участок занят игроком' };
    if (b.kind !== 'sale' && !PUBLIC[b.kind]) return { error: 'Нельзя' };
    snap();
    const p = W.plots[i], P = pub(b.kind, b.name);
    if (P) { Object.assign(p, { owner: 'town', pub: P, closed: false }); St.furnish(W, i); } else { p.owner = null; delete p.pub; }
    touchPlot(i); touch('plan'); return { ok: true };
  }
  if (op === 'plotDel') {
    const i = b.i; if (!okPlot(i)) return { error: 'Этот участок занят игроком' };
    snap();
    W.plots[i] = { ...St.emptyPlot(), off: true }; PLOTS[i].off = true;
    touchPlot(i); touch('plan'); return { ok: true };
  }
  if (op === 'decorAdd' || op === 'decorMove') {
    const old = op === 'decorMove' ? W.decor.find(d => d.id === b.id) : null;
    if (op === 'decorMove' && !old) return { error: 'Нет такого предмета' };
    const type = old ? old.type : String(b.type), x = Math.round(+b.x * 2) / 2, z = Math.round(+b.z * 2) / 2, r = +b.r;
    if (!STREET.has(type) || !isInt(r) || r < 0 || r > 3) return { error: 'Нельзя' };
    const [w, d] = decorSize(type, r);
    if (!streetFree(x, z, w, d)) return { error: 'Здесь ставить нельзя: дорога или участок' };
    if (W.decor.some(o => o !== old && Math.abs(o.x - x) * 2 < w + decorSize(o.type, o.r)[0] && Math.abs(o.z - z) * 2 < d + decorSize(o.type, o.r)[1])) return { error: 'Мешает другой предмет' };
    if (W.decor.length >= 3000 && !old) return { error: 'Слишком много предметов на улице' };
    snap();
    if (old) Object.assign(old, { x, z, r }); else { const it = { id: W.nid++, type, x, z, r }; if (ITEMS[type].prod) it.t = Date.now(); W.decor.push(it); }
    const id = old ? old.id : W.decor[W.decor.length - 1].id;
    dver.set(id, ++seq); worldDirty = true; return { ok: true, id };
  }
  if (op === 'decorDel') {
    const k = W.decor.findIndex(d => d.id === b.id); if (k < 0) return { error: 'Нет такого предмета' };
    snap(); W.decor.splice(k, 1); ddel.set(b.id, ++seq); dver.delete(b.id); worldDirty = true; return { ok: true };
  }
  if (op === 'treeDel' || op === 'treeBack') {
    const list = Array.isArray(b.list) ? b.list.slice(0, 120).filter(i => isInt(i) && i >= 0 && i < 5000) : [];
    if (!list.length) return { error: 'Нечего убирать' };
    snap();
    for (const i of list) if (op === 'treeDel') W.gone[i] = 1; else delete W.gone[i];
    touch('gone'); return { ok: true, n: list.length };
  }
  return { error: 'Нет такой правки' };
}
function freePlot() { // свободный участок для новичка: сперва прежний «свой», потом по порядку
  const ok = p => p && !p.owner && !p.off;
  if (ok(W.plots[MY_PLOT])) return MY_PLOT;
  return W.plots.findIndex(ok);
}

// ---------- аккаунты ----------
const hashOf = (pw, salt) => crypto.scryptSync(pw, salt, 32);
const LOGIN = /^[\p{L}\d_-]{3,20}$/u, EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const fails = new Map(); // ip → { n, t } — неудачные входы
const limited = ip => { const f = fails.get(ip); return f && f.n >= 10 && Date.now() - f.t < 10 * 60e3; };
const failed = ip => { const f = fails.get(ip); fails.set(ip, f && Date.now() - f.t < 10 * 60e3 ? { n: f.n + 1, t: f.t } : { n: 1, t: Date.now() }); };
const regs = new Map(); // ip → регистраций за сутки
function session(u) { const token = crypto.randomBytes(32).toString('hex'); q.addSession.run(token, u.id, Date.now() + SESSION); return token; }

function register(b, ip) {
  const login = String(b.login || '').trim(), pw = String(b.password || ''), email = String(b.email || '').trim().toLowerCase();
  if (!LOGIN.test(login)) return { error: 'Логин: от 3 до 20 букв или цифр' };
  if (pw.length < 6 || pw.length > 100) return { error: 'Пароль: не короче 6 знаков' };
  if (email && (email.length > 100 || !EMAIL.test(email))) return { error: 'Почта указана неверно' };
  if (q.byKey.get(login.toLowerCase())) return { error: 'Такой логин уже занят' };
  if (email && q.byEmail.get(email)) return { error: 'Эта почта уже привязана к другому игроку' };
  const r = regs.get(ip); if (r && r.day === new Date().toDateString() && r.n >= 20) return { error: 'Слишком много регистраций, попробуйте завтра' };
  const pi = freePlot(); if (pi < 0) return { error: 'На улице нет свободных участков' };
  const salt = crypto.randomBytes(16), data = { ...St.newPlayer(), nb: 0 };
  const id = Number(q.addUser.run(login, login.toLowerCase(), email || null, salt, hashOf(pw, salt), Date.now(), JSON.stringify(data)).lastInsertRowid);
  const u = { id, login, admin: false, data, x: null, z: null, seen: 0, last: {} }; users.set(id, u);
  const v = { nid: W.nid, plots: W.plots }; St.starterPlot(v, pi, 'u' + id); W.nid = v.nid; touchPlot(pi); touch('plan'); flush();
  regs.set(ip, r && r.day === new Date().toDateString() ? { ...r, n: r.n + 1 } : { day: new Date().toDateString(), n: 1 });
  return { token: session(u) };
}
function login(b, ip) {
  if (limited(ip)) return { error: 'Слишком много попыток, подождите 10 минут' };
  const name = String(b.login || '').trim().toLowerCase(), pw = String(b.password || '');
  const row = name.includes('@') ? q.byEmail.get(name) : q.byKey.get(name);
  if (!row || !crypto.timingSafeEqual(hashOf(pw, row.salt), row.hash)) { failed(ip); return { error: 'Неверный логин или пароль' }; }
  return { token: session(users.get(row.id)) };
}
const userOf = req => { const m = /^Bearer ([0-9a-f]{64})$/.exec(req.headers.authorization || ''); const s = m && q.byToken.get(m[1], Date.now()); return s ? users.get(s.user) : null; };

// ---------- HTTP ----------
function send(res, code, obj) { const b = JSON.stringify(obj); res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(b); }
function body(req) {
  return new Promise((ok, no) => {
    let n = 0; const ch = [];
    req.on('data', c => { n += c.length; if (n > 8192) { no(new Error('big')); req.destroy(); } else ch.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(ch).toString() || '{}')); } catch { ok({}); } });
  });
}
const ipOf = req => (process.env.TRUST_PROXY && req.headers['x-real-ip']) || req.socket.remoteAddress;

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), p = url.pathname;
  if (req.method !== 'POST' || !p.startsWith('/api/')) return send(res, 404, { error: 'Нет такого адреса' });
  let b; try { b = await body(req); } catch { return send(res, 413, { error: 'Слишком большой запрос' }); }
  const ip = ipOf(req);
  if (p === '/api/register') { const r = register(b, ip); return send(res, r.error ? 400 : 200, r); }
  if (p === '/api/login') { const r = login(b, ip); return send(res, r.error ? 400 : 200, r); }
  const u = userOf(req);
  if (!u) return send(res, 401, { error: 'Войдите в игру' });
  u.seen = Date.now();
  if (p === '/api/logout') { q.dropSession.run((req.headers.authorization || '').slice(7)); return send(res, 200, { ok: true }); }
  if (p === '/api/act') {
    const { touched, ...r } = doAct(u, String(b.a), b.args), out = { ...r, ...sync(u, b) };
    if (r.error) { for (const i of touched || []) out.plots[i] = W.plots[i]; out.chop = W.chop; out.town = W.town; out.likes = W.likes; } // браузер успел показать своё — вернуть как было
    return send(res, r.error ? 400 : 200, out);
  }
  if (p === '/api/admin') {
    if (!u.admin) return send(res, 403, { error: 'Только для админа' });
    let r; try { r = admin(u, b); } catch (e) { console.error('admin', b.op, e.message); r = { error: 'Нельзя' }; }
    return send(res, r.error ? 400 : 200, { ...r, ...sync(u, b) });
  }
  if (p === '/api/top') return send(res, 200, top(u));
  if (p === '/api/market') { const r = market(u, b); return send(res, r.error ? 400 : 200, { ...r, ...sync(u, b) }); }
  if (p === '/api/fair') { const r = fair(u, b); return send(res, r.error ? 400 : 200, { ...r, ...sync(u, b) }); }
  if (p === '/api/cups') { const r = cups(u, b); return send(res, r.error ? 400 : 200, { ...r, ...sync(u, b) }); }
  if (p === '/api/chat') { const r = chat(u, b); return send(res, r.error ? 400 : 200, { ...r, ...sync(u, b) }); }
  if (p === '/api/mail') { const r = mailSend(u, b); return send(res, r.error ? 400 : 200, { ...r, ...sync(u, b) }); }
  if (p === '/api/state' || p === '/api/tick') { // где я стою; кто рядом; что поменялось в моих чанках
    if (Number.isFinite(b.x) && Number.isFinite(b.z) && Math.abs(b.x) < 300 && (Math.abs(b.z) < 300 || Math.abs(b.z - PZ) < 60)) { u.x = b.x; u.z = b.z; }
    u.do = cleanDo(b.do); // чем занят — увидят соседи
    return send(res, 200, sync(u, b));
  }
  send(res, 404, { error: 'Нет такого адреса' });
}).listen(PORT, HOST, () => console.log(`zadvorki server on ${HOST}:${PORT}, ${users.size} players, ${W.plots.length} plots`));
setInterval(() => q.oldSessions.run(Date.now()), 6 * 3600e3);
