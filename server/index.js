// Сервер «Задворок»: аккаунты, общая улица и проверка каждого действия.
// Правила те же, что в браузере (src/state.js): сервер подставляет игроку его вид улицы,
// выполняет действие и сохраняет результат. Браузер лишь присылает просьбы.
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
const { PLOTS } = await import('../src/layout.js');
const { MY_PLOT } = await import('../src/data.js');
St.net.on = true;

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
`);
const q = {
  byKey: db.prepare('SELECT * FROM users WHERE key = ?'),
  byEmail: db.prepare('SELECT * FROM users WHERE email = ?'),
  byToken: db.prepare('SELECT user FROM sessions WHERE token = ? AND expires > ?'),
  addUser: db.prepare('INSERT INTO users (login, key, email, salt, hash, created, data) VALUES (?, ?, ?, ?, ?, ?, ?)'),
  all: db.prepare('SELECT id, login, data FROM users'),
  saveUser: db.prepare('UPDATE users SET data = ?, seen = ? WHERE id = ?'),
  addSession: db.prepare('INSERT INTO sessions (token, user, expires) VALUES (?, ?, ?)'),
  dropSession: db.prepare('DELETE FROM sessions WHERE token = ?'),
  oldSessions: db.prepare('DELETE FROM sessions WHERE expires < ?'),
  world: db.prepare('SELECT data FROM world WHERE id = 1'),
  saveWorld: db.prepare('INSERT INTO world (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data'),
};

// ---------- общая улица и игроки в памяти ----------
const W = (() => { try { return JSON.parse(q.world.get()?.data); } catch { return null; } })() || { nid: 1, chop: {}, plots: [] };
St.grow(W); // новые участки и соседи-жители, если посёлок вырос
W.chop ??= {}; W.ver = 1;
const users = new Map(); // id → { id, login, data, x, z, seen, last: {} }
for (const r of q.all.all()) users.set(r.id, { id: r.id, login: r.login, data: JSON.parse(r.data), x: null, z: null, seen: 0, last: {} });
const nameOf = u => u.data.name || u.login;
const names = () => Object.fromEntries([...users.values()].map(u => ['u' + u.id, nameOf(u)]));

let worldDirty = false; const userDirty = new Set();
function flush() {
  if (worldDirty) { const { ver, ...w } = W; q.saveWorld.run(JSON.stringify(w)); worldDirty = false; }
  for (const id of userDirty) { const u = users.get(id); if (u) q.saveUser.run(JSON.stringify(u.data), u.seen, id); }
  userDirty.clear();
}
setInterval(flush, 3000);
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { flush(); process.exit(0); });
const touchWorld = () => { W.ver++; worldDirty = true; };

const clone = o => structuredClone(o);
// улица глазами игрока: его участки помечены 'me', как в одиночной игре
function viewFor(u) {
  const me = 'u' + u.id;
  return { ...clone(u.data), nid: W.nid, chop: W.chop, names: names(), plots: W.plots.map(p => { const c = clone(p); if (c.owner === me) c.owner = 'me'; return c; }) };
}
function commit(u, v) {
  const me = 'u' + u.id;
  const { plots, nid, chop, names: _, ...data } = v;
  W.plots = plots.map(p => (p.owner === 'me' ? { ...p, owner: me } : p)); W.nid = nid; W.chop = chop;
  u.data = data; userDirty.add(u.id); touchWorld();
}
const publicWorld = () => ({ ver: W.ver, nid: W.nid, chop: W.chop, names: names(), plots: W.plots });

// жители-соседи сами пересаживают и открывают калитки
setInterval(() => {
  const v = { ...St.newPlayer(), nid: W.nid, chop: W.chop, names: {}, plots: W.plots };
  const before = JSON.stringify(W.plots);
  St.useState(v); St.npcTick();
  for (const k of St.regrow()) delete W.chop[k];
  W.nid = v.nid;
  if (JSON.stringify(W.plots) !== before) touchWorld();
}, 4000);

// ---------- действия ----------
const ACTS = new Set(['chop', 'sellLogs', 'wear', 'unwear', 'place', 'move', 'sell', 'plant', 'harvest', 'buyPlot', 'fence', 'paint', 'toggleGate', 'upgradeHouse', 'rename']);
// не чаще, чем можно успеть руками (мс)
const GAP = { chop: 1800, harvest: 250, plant: 250, buyPlot: 1000, rename: 1000 };
function doAct(u, a, args) {
  if (!ACTS.has(a) || !Array.isArray(args) || args.length > 6 || !args.every(x => x === null || ['number', 'string'].includes(typeof x) && String(x).length <= 40)) return { error: 'Нельзя' };
  const t = Date.now();
  if (GAP[a] && t - (u.last[a] || 0) < GAP[a]) return { error: 'Слишком быстро' };
  const v = viewFor(u);
  let r;
  try { St.useState(v); r = St.act[a](...args); St.checkGoals(); } catch (e) { console.error('act', a, e.message); return { error: 'Нельзя' }; }
  if (typeof r === 'string') return { error: r };
  u.last[a] = t; commit(u, v);
  return { ok: true, res: r && typeof r === 'object' ? r : null };
}
function me(u) { const { ...d } = u.data; return { ...d, id: u.id, login: u.login }; }
function free() { // свободный участок для новичка: сперва прежний «свой», потом по порядку
  if (!W.plots[MY_PLOT].owner) return MY_PLOT;
  return W.plots.findIndex(p => !p.owner);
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
  const pi = free(); if (pi < 0) return { error: 'На улице нет свободных участков' };
  const salt = crypto.randomBytes(16), data = St.newPlayer();
  const id = Number(q.addUser.run(login, login.toLowerCase(), email || null, salt, hashOf(pw, salt), Date.now(), JSON.stringify(data)).lastInsertRowid);
  const u = { id, login, data, x: null, z: null, seen: 0, last: {} }; users.set(id, u);
  const v = { nid: W.nid, plots: W.plots }; St.starterPlot(v, pi, 'u' + id); W.nid = v.nid; touchWorld(); flush();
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
  if (p === '/api/state') return send(res, 200, { now: Date.now(), me: me(u), world: publicWorld() });
  if (p === '/api/act') {
    const r = doAct(u, String(b.a), b.args);
    return send(res, r.error ? 400 : 200, { ...r, now: Date.now(), me: me(u), world: publicWorld() });
  }
  if (p === '/api/tick') { // где я стою; кто ещё на улице; изменилась ли улица
    if (Number.isFinite(b.x) && Number.isFinite(b.z) && Math.abs(b.x) < 200 && Math.abs(b.z) < 200) { u.x = b.x; u.z = b.z; }
    const t = Date.now();
    const others = [...users.values()].filter(o => o !== u && o.x != null && t - o.seen < 20e3).map(o => ({ id: o.id, name: nameOf(o), x: o.x, z: o.z, wear: o.data.wear }));
    return send(res, 200, { now: t, me: me(u), players: others, ...(b.ver === W.ver ? {} : { world: publicWorld() }) });
  }
  send(res, 404, { error: 'Нет такого адреса' });
}).listen(PORT, HOST, () => console.log(`zadvorki server on ${HOST}:${PORT}, ${users.size} players`));
setInterval(() => q.oldSessions.run(Date.now()), 6 * 3600e3);
