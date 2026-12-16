// Связь с сервером: вход, действия и общая улица.
// Действие сначала выполняется в браузере (чтобы не ждать), затем уходит на сервер;
// ответ сервера — правда: его состояние заменяет наше.
import { S, act, net, applyServer, emit } from './state.js';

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

export let ME = { id: 0, login: '' };
let ver = 0;
function apply(j) {
  if (j.now) net.skew = j.now - Date.now();
  if (!j.me) return;
  const { id, login, ...mine } = j.me; ME = { id, login };
  const w = j.world || { nid: S.nid, chop: S.chop, names: S.names, plots: S.plots.map(p => p) };
  if (j.world) ver = j.world.ver;
  const { ver: _, ...wv } = w;
  applyServer({ ...mine, ...wv, plots: wv.plots.map(p => ({ ...p, owner: p.owner === 'u' + id ? 'me' : p.owner })) });
  emit('synced');
  emit('change');
}
// первая загрузка: без состояния игра не начинается
export async function start() {
  const j = await call('state');
  if (j.error) return j;
  net.on = true; apply(j);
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
        const j = await call('act', { a: k, args });
        pending--;
        if (j.error && !j.me) { emit('neterror', j.error); return; }
        if (j.error) emit('neterror', j.error);
        if (!pending) apply(j); // пока в пути другие действия, ждём последнего ответа
      });
      return r;
    };
  }
}
// раз в 2 с: где я, кто рядом, что поменялось на улице
export let players = [];
let heroPos = () => null;
export const trackHero = f => { heroPos = f; };
function loop() {
  setInterval(() => queue(async () => {
    if (pending) return;
    const p = heroPos() || {};
    const j = await call('tick', { x: p.x, z: p.z, ver });
    if (j.error || pending) return;
    players = j.players || [];
    if (j.world) apply(j); else if (j.me) { const { id, login, ...mine } = j.me; if (j.now) net.skew = j.now - Date.now(); if (JSON.stringify(mine.wear) !== JSON.stringify(S.wear) || mine.coins !== S.coins) apply(j); }
    emit('players');
  }), 2000);
}
