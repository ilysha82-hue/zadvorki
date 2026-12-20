// Чат посёлка: сообщения и жесты, кто сейчас на улице, кто заходил в гости.
// Отдельное окно (не #panel): его не перерисовывает каждое изменение игры, поэтому черновик не теряется.
import { S, net, bus, act, neighbor, likesOf } from './state.js';
import { EMOTES, CHAT_MAX } from './data.js';
import { t, LANG } from './i18n.js';
import * as NET from './net.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clock = ms => new Date(ms).toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit' });
const HIDE = 'zadvorki-hide';
const hidden = new Set(JSON.parse(localStorage.getItem(HIDE) || '[]')); // кого игрок скрыл у себя
export const isHidden = id => hidden.has(id);
let A, UI, tab = 'chat', unread = 0, pick = null, lastG = null;
const isOpen = () => !$('#chat').classList.contains('hide');
const me = () => NET.ME.id || 1;
const nameOf = id => (id === me() ? S.name || NET.ME.login || t('Вы') : S.names?.['u' + id] || '…');

export function init(api, ui) {
  A = api; UI = ui;
  $('#dock').insertAdjacentHTML('beforeend', `<button id="tbtn" title="${t('Чат')} (Enter)"><span class="emo">💬</span>${t('Чат')}<i id="tbn" class="hide"></i></button>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="chat" class="hide">
    <div class="ct"><button data-t="chat">💬 ${t('Чат')}</button><button data-t="street">🚶 <b id="con"></b></button><button data-t="guests">🏡 ${t('Гости')}</button><button class="cx" data-x>✕</button></div>
    <div class="cl"></div>
    <div class="ce">${Object.entries(EMOTES).map(([k, [i]]) => `<button data-e="${k}">${i}</button>`).join('')}</div>
    <form class="cf"><input maxlength="${CHAT_MAX}" autocomplete="off" enterkeyhint="send" placeholder="${t('Сообщение')}"><button>➤</button></form></div>`);
  $('#tbtn').onclick = () => show(!isOpen());
  $('#chat').addEventListener('click', onClick);
  for (const ev of ['keydown', 'keyup']) $('#chat').addEventListener(ev, e => { e.stopPropagation(); if (ev === 'keydown' && e.key === 'Escape') show(false); });
  $('#chat form').onsubmit = e => {
    e.preventDefault(); const f = $('#chat input'), x = f.value.trim(); if (!x) return;
    f.value = ''; NET.say({ text: x }).then(j => { if (j.error) { UI.toast(j.error, 'bad'); if (!f.value) f.value = x; } });
  };
  addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && !e.target.closest('input,textarea,button,dialog') && !document.querySelector('dialog[open]')) { e.preventDefault(); show(true); tab = 'chat'; draw(true); $('#chat input').focus(); } });
  bus.addEventListener('chat', e => {
    const fresh = e.detail.filter(m => m.u !== me() && !isHidden(m.u));
    if (fresh.length && !(isOpen() && tab === 'chat')) { unread += fresh.length; badge(); }
    if (tab === 'chat') draw();
  });
  bus.addEventListener('change', () => { guestCheck(); if (tab === 'guests') draw(); });
  bus.addEventListener('players', () => { if (tab === 'street') draw(); con(); });
  guestCheck(); con();
}
function con() { $('#con').textContent = Math.max(1, NET.online.length); }
function badge() { const b = $('#tbn'); b.textContent = unread > 9 ? '9+' : unread; b.classList.toggle('hide', !unread); }
export function show(on) {
  if (on) UI.close();
  $('#chat').classList.toggle('hide', !on); $('#tbtn').classList.toggle('on', on); NET.chatOpen(on); pick = null;
  if (on) { if (tab === 'chat') { unread = 0; badge(); } draw(true); } else document.activeElement?.blur?.();
}
export const emote = k => { const r = A.emote(k); if (r !== false) NET.say({ e: k }); };
// кто-то полил грядки или отметил двор — сказать
function guestCheck() {
  const top = S.glog?.[0]?.t || 0;
  if (lastG != null && top > lastG) { const g = S.glog[0]; UI.toast(`${g.k === 'like' ? '❤️' : '💧'} ${esc(S.names?.[g.f] || '…')}: ${t(g.k === 'like' ? 'понравился ваш двор' : 'полив ваших грядок')}`, 'big'); if (!isOpen()) { unread++; badge(); } }
  lastG = top;
}
let html = '';
function draw(force) {
  if (!isOpen() && !force) return;
  const L = $('#chat .cl'), low = L.scrollHeight - L.scrollTop - L.clientHeight < 40; let h = '';
  if (tab === 'chat') {
    for (const m of NET.log) {
      if (isHidden(m.u)) continue; const mine = m.u === me();
      h += `<div class="cm ${mine ? 'me' : ''}" data-m="${m.id}"><b>${esc(mine ? nameOf(m.u) : m.n)}</b> <i>${clock(m.t)}</i><p>${esc(m.x)}</p></div>`;
      if (pick === m.id) h += `<div class="ca">${mine ? '' : `<button data-go="u${m.u}">🏠 ${t('В гости')}</button><button data-mail="${m.u}">✉️</button><button data-hide="${m.u}">🙈 ${t('Скрыть')}</button>`}${S.admin ? `<button data-del="${m.id}">🗑</button>${mine ? '' : `<button data-mute="${m.u}">🔇 ${t('1 ч')}</button>`}` : ''}</div>`;
    }
    h ||= `<div class="c0">💬</div>`;
  } else if (tab === 'street') {
    for (const id of [...new Set([me(), ...NET.online])]) h += row('u' + id, nameOf(id), id === me());
    for (const id of hidden) h += `<div class="cr off"><span>🙈 ${esc(nameOf(id))}</span><button data-hide="${id}">${t('Показать')}</button></div>`;
  } else {
    h += `<div class="c1">❤️ ${likesOf('me').length}</div>`;
    for (const g of S.glog || []) h += `<div class="cr"><span>${g.k === 'like' ? '❤️' : `💧 ×${g.n}`} ${esc(S.names?.[g.f] || '…')}</span><button data-go="${esc(g.f)}">🏠</button></div>`;
    if (!S.glog?.length) h += `<div class="c0">🏡</div>`;
  }
  $('#chat').querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  $('#chat .cf').classList.toggle('hide', tab !== 'chat'); $('#chat .ce').classList.toggle('hide', tab !== 'chat');
  if (h !== html) { L.innerHTML = html = h; if (tab === 'chat' && (low || force)) L.scrollTop = 1e6; } else if (force && tab === 'chat') L.scrollTop = 1e6;
}
const row = (o, name, mine) => `<div class="cr"><span>🧑‍🌾 ${esc(name)}</span><em>❤️ ${likesOf(mine ? 'me' : o).length}</em>${mine ? '' : `<button data-go="${o}">🏠</button><button data-mail="${o.slice(1)}">✉️</button>`}</div>`;
function onClick(e) {
  const b = e.target.closest('button'), d = b?.dataset || {};
  if (d.x != null) return show(false);
  if (d.t) { tab = d.t; pick = null; if (tab === 'chat') { unread = 0; badge(); } return draw(true); }
  if (d.e) return emote(d.e);
  if (d.go) return visit(d.go);
  if (d.mail) return UI.open('mail', null, null, nameOf(+d.mail));
  if (d.hide) { const id = +d.hide; hidden.has(id) ? hidden.delete(id) : hidden.add(id); localStorage.setItem(HIDE, JSON.stringify([...hidden])); pick = null; return draw(); }
  if (d.del) { pick = null; return NET.say({ del: +d.del }).then(j => j.error && UI.toast(j.error, 'bad')); }
  if (d.mute) { pick = null; return NET.say({ mute: +d.mute }).then(j => j.error && UI.toast(j.error, 'bad')); }
  const m = e.target.closest('.cm'); if (m && !b) { const id = +m.dataset.m; pick = pick === id ? null : id; draw(); }
}
export function visit(owner) {
  const i = S.plots.findIndex(p => p.owner === owner); if (i < 0) return UI.toast('У игрока пока нет участка', 'bad');
  show(false); A.visit(i);
}
// рейтинг дворов: по отметкам «нравится»
export const yards = () => [...new Set(S.plots.map(p => p.owner).filter(o => o && o !== 'town'))]
  .map(o => ({ o, me: o === 'me', name: o === 'me' ? S.name || NET.ME.login || t('Вы') : t(neighbor(S.plots.findIndex(p => p.owner === o))?.name || '…'), n: likesOf(o).length }))
  .sort((a, b) => b.n - a.n).slice(0, 50);
