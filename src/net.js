// Связь с сервером: вход, действия и общая улица.
// Действие сначала выполняется в браузере (чтобы не ждать), затем уходит на сервер;
// ответ сервера — правда. Сервер присылает только изменения (seq) и только в чанках рядом с камерой.
import { S, act, net, emit, save } from './state.js';
import { newMarket, marketTick, marketSell, marketBuy, marketTake, marketView } from './market.js';
import { newFair, fairTick, fairOp, fairView } from './fair.js';
import { newCups, cupsTick, cupOp, cupView } from './cups.js';
import { now } from './state.js';
import { CHAT_MAX } from './data.js';
import { PLOTS, addPlot, plotChunk, chunkOf } from './layout.js';

const TOKEN = 'zadvorki-token';
let token = localStorage.getItem(TOKEN);
export const hasToken = () => !!token;
let onLost = () => location.reload();

async function call(path, body = {}) {
  let r;
  try {
    r = await fetch('api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
  } catch { return { error: 'Нет связи с сервером' }; }
  const j = await r.json().catch(() => ({ error: 'Сервер недоступен' }));
  if (r.status === 401 && token) { token = null; localStorage.removeItem(TOKEN); onLost(); }
  return j;
}
export async function enter(kind, form) { // kind: 'login' | 'register'
  const j = await call(kind, form);
  if (j.token) { token = j.token; localStorage.setItem(TOKEN, token); }
  return j;
}
export async function logout() { await call('logout'); token = null; localStorage.removeItem(TOKEN); location.reload(); }

// ---------- что у нас есть ----------
export let ME = { id: 0, login: '' };
let seq = 0, boot = null;
let want = new Set();        // чанки, которые нужны сейчас (вокруг камеры)
export let have = new Set(); // чанки, содержимое которых получено
export const wantChunks = list => { want = new Set(list); };
const stub = s => ({ owner: s.owner, closed: s.closed, pub: s.pub, off: s.off, fence: 'picket', house: null, items: [], stub: true });
// запрос синхронизации: с какого seq и какие чанки, из них новые — целиком
function req() { const ch = [...want]; return { seq, boot, chunks: ch, fresh: ch.filter(c => !have.has(c)), sent: ch }; }

function apply(j, r) {
  if (j.now) net.skew = j.now - Date.now();
  if (!j.me) return;
  const own = o => (o === 'u' + j.me.id ? 'me' : o);
  if (j.boot !== boot) { S.decor = {}; S.dug = {}; boot = j.boot; }
  const { id, login, ...mine } = j.me; ME = { id, login }; net.uid = id;
  const before = JSON.stringify(Object.fromEntries(Object.keys(mine).map(k => [k, S[k]])));
  let changed = JSON.stringify(mine) !== before || !!(j.plan || j.chop || j.gone || j.town || j.likes || j.decor?.length || j.ddel?.length || Object.keys(j.plots || {}).length);
  for (const k of Object.keys(S)) if (!['plots', 'chop', 'dug', 'gone', 'decor', 'names', 'nid', 'town', 'likes'].includes(k) && !(k in mine)) delete S[k];
  Object.assign(S, mine); S.nid = j.nid;
  let planChanged = false;
  if (j.plan) {
    const P = j.plan; S.names = P.names;
    const extra = PLOTS.filter(p => p.extra).length;
    for (const e of P.extra.slice(extra)) addPlot(e);
    P.plots.forEach((s, i) => {
      s = { ...s, owner: own(s.owner) };
      if (!!PLOTS[i].off !== s.off) { PLOTS[i].off = s.off; planChanged = true; }
      const p = S.plots[i];
      if (!p || p.stub) S.plots[i] = stub(s);
      else { p.owner = s.owner; p.closed = s.closed; p.off = s.off; if (s.pub) p.pub = s.pub; else delete p.pub; }
    });
    if (P.extra.length !== extra) planChanged = true;
  }
  if (j.chop) S.chop = j.chop;
  if (j.gone) S.gone = j.gone;
  if (j.town) S.town = j.town;
  if (j.likes) S.likes = j.likes;
  if (j.online) online = j.online;
  if (j.chat) gotChat(j.chat, j.chatAll);
  const dl = j.dug ? Object.keys(j.dug).map(Number) : []; // клетки шахты: 1 — вырублена, 0 — снова порода
  for (const i of dl) if (j.dug[i]) S.dug[i] ??= 1; else delete S.dug[i];
  if (dl.length) emit('dug', dl);
  for (const [i, p] of Object.entries(j.plots || {})) S.plots[+i] = { ...p, owner: own(p.owner) };
  for (const d of j.decor || []) S.decor[d.id] = d;
  for (const id of j.ddel || []) delete S.decor[id];
  // чанки, которые больше не нужны: их участки снова заглушки, предметы улицы забываем
  if (r) {
    have = new Set(r.sent);
    S.plots.forEach((p, i) => { if (!p.stub && p.owner !== 'me' && !have.has(plotChunk(i))) { S.plots[i] = stub(p); changed = true; } });
    for (const k in S.decor) { const d = S.decor[k]; if (!have.has(chunkOf(d.x, d.z))) { delete S.decor[k]; changed = true; } }
  }
  seq = j.seq;
  if (planChanged) emit('plan');
  if (!changed) return;
  emit('synced');
  emit('change');
}
// первая загрузка: план посёлка и свои участки; потом — чанки вокруг своего участка
export async function start() {
  S.plots = []; S.decor = {}; S.gone = {}; S.chop = {}; S.dug = {}; S.town = {}; S.likes = {};
  const j = await call('state', req());
  if (j.error) return j;
  net.on = true; apply(j, null);
  const home = S.plots.findIndex(p => p.owner === 'me');
  if (home >= 0) { want = new Set([plotChunk(home)]); const r = req(), k = await call('state', r); if (!k.error) apply(k, r); }
  wrapActs(); loop();
  return j;
}

// очередь запросов: по одному, чтобы ответы не обгоняли друг друга
let chain = Promise.resolve(), pending = 0;
const queue = fn => (chain = chain.then(fn, fn));
function wrapActs() {
  for (const k of Object.keys(act)) {
    const local = act[k];
    act[k] = (...args) => {
      const r = local(...args);
      if (typeof r === 'string') return r; // браузер уже знает, что нельзя
      pending++;
      queue(async () => {
        const q = req(), j = await call('act', { a: k, args, ...q });
        pending--;
        if (j.error) emit('neterror', j.error);
        if (j.me && !pending) apply(j, q); // пока в пути другие действия, ждём последнего ответа
      });
      return r;
    };
  }
}
// правка карты (только админ): ответ — сразу с изменениями
export const top = () => call('top');
// письмо другому игроку: ответ сервера сразу обновляет кошелёк и инвентарь
export function sendMail(m) { return queue(async () => { const q = req(), j = await call('mail', { ...m, ...q }); if (j.me) apply(j, q); return j; }); }
// рынок: op — list, sell, buy, take; в ответе свежий список лотов. В песочнице — те же правила, свой список
export function market(op, b = {}) {
  if (net.on) return queue(async () => { const q = req(), j = await call('market', { op, ...b, ...q }); if (j.me && !pending) apply(j, q); return j; });
  const M = S.mk ??= newMarket(), dataOf = () => S; marketTick(M, dataOf);
  const r = op === 'sell' ? marketSell(M, 1, S, b) : op === 'buy' ? marketBuy(M, 1, S, b, S.name || '', dataOf) : op === 'take' ? marketTake(M, 1, S, b) : {};
  emit('change'); save(); return Promise.resolve({ ...r, lots: marketView(M, 1, () => S.name || '') });
}
// ярмарка: op — list, enter, aim, shoot, ride, buy; в ответе таблицы конкурсов
export function fair(op, b = {}) {
  if (net.on) return queue(async () => { const q = req(), j = await call('fair', { op, ...b, ...q }); if (j.me && !pending) apply(j, q); return j; });
  const F = S.fw ??= newFair(), name = () => S.name || ''; fairTick(F, () => S, name, now()); const r = fairOp(F, 1, S, { ...b, op }, now());
  emit('change'); save(); return Promise.resolve({ ...r, fair: fairView(F, 1, name, now()) });
}
// недельные конкурсы: op — list, enter, vote
export function cups(op, b = {}) {
  if (net.on) return queue(async () => { const q = req(), j = await call('cups', { op, ...b, ...q }); if (j.me && !pending) apply(j, q); return j; });
  const C = S.cups ??= newCups(), U = [[1, S]], name = () => S.name || ''; cupsTick(C, U, S.plots, name, now()); const r = cupOp(C, 1, S, S.plots, { ...b, op });
  emit('change'); save(); return Promise.resolve({ ...r, cups: cupView(C, 1, U, S.plots, name, now()) });
}
export function admin(op, data = {}) {
  pending++;
  return new Promise(ok => queue(async () => {
    const q = req(), j = await call('admin', { op, ...data, ...q });
    pending--;
    if (j.error) emit('neterror', j.error);
    if (j.me && !pending) apply(j, q);
    ok(j);
  }));
}
// ---------- чат ----------
export let log = [], online = [];
let first = true;
function gotChat(list, all) { // all — список целиком: первый вход или админ что-то удалил
  const seen = new Set(log.map(m => m.id)), fresh = list.filter(m => !seen.has(m.id));
  log = all ? list : [...log, ...fresh].slice(-80);
  emit('chat', first ? [] : fresh); first = false;
}
// b: { text } — сказать, { e } — жест, { del } и { mute } — для админа
export function say(b) {
  if (net.on) return queue(async () => { const q = req(), j = await call('chat', { ...b, ...q }); if (j.me && !pending) apply(j, q); return j; });
  const x = String(b.text || '').trim().slice(0, CHAT_MAX); first = false; online = [1];
  if (x) gotChat([{ id: log.length + 1, u: 1, n: S.name || '', x, t: Date.now() }]);
  return Promise.resolve({});
}
let fast = false; export const chatOpen = on => { fast = on; if (on && net.on) tick(); };
// раз в 2 с (раз в секунду, когда рядом игроки или открыт чат; и сразу, когда камера ушла к новым чанкам): где я, кто рядом, что поменялось
export let players = [];
let heroPos = () => null;
export const trackHero = f => { heroPos = f; };
let busy = false;
function tick() {
  if (busy) return; busy = true;
  queue(async () => {
    busy = false;
    if (pending) return;
    const p = heroPos() || {}, q = req(), j = await call('tick', { x: p.x, z: p.z, do: p.do || null, ...q });
    if (j.error || pending) return;
    players = j.players || [];
    apply(j, q);
    emit('players');
  });
}
export const kick = () => { if ([...want].some(c => !have.has(c))) tick(); };
function loop() { let n = 0; setInterval(() => { if (n++ % 2 === 0 || fast || players.length) tick(); }, 1000); }
