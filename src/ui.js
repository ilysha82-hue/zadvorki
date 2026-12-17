// Интерфейс поверх сцены: верхняя панель, цель, окна справа, каталог, всплывающие надписи.
import { itemIcon, cropIcon, img } from './icons.js';
import { t, LANG, setLang } from './i18n.js';
import { ME, logout } from './net.js';
import { PLOTS, PW, PD, ROADS, CROSS, FOOTPATHS, gateOut } from './layout.js';
import { PUBLIC, DECOR_CATS } from './data.js';
import { net, S, bus, act, level, goal, def, item, isMine, neighbor, progress, ready, timeLeft, harvestValue, uyut, plotBonus, nextPlotPrice, helpsLeft, reset, LOG_PRICE } from './state.js';
import { MODE_CATS, WEAR, SLOTS, SLOT_EMPTY, MUST_WEAR, wearLook, ITEMS, CROPS, cropBed, BED_KINDS, CATS, FENCES, ROOF_TYPES, ROOF_COLORS, WALL_COLORS, DOOR_COLORS, SHUTTER_COLORS, PAINT_COST, HOUSE_LEVELS, UYUT_CAP, HELPS_PER_DAY, HELP_SHARE } from './data.js';

const $ = s => document.querySelector(s);
// заменить содержимое, только если оно изменилось: иначе клик, попавший на перерисовку, теряется
const setHTML = (el, h) => { if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } };
let A, cur = null, cat = 'garden';
const coin = n => `${Math.round(n).toLocaleString(LANG === 'en' ? 'en-US' : 'ru-RU')} <i class="c">🪙</i>`;
export const fmt = s => { const S_ = t('с'), M_ = t('мин'), H_ = t('ч'); s = Math.ceil(s); if (s < 60) return s + ' ' + S_; const m = Math.floor(s / 60); if (m < 60) return m + ' ' + M_ + (s % 60 && m < 10 ? ' ' + (s % 60) + ' ' + S_ : ''); return Math.floor(m / 60) + ' ' + H_ + ' ' + (m % 60) + ' ' + M_; };

export function init(api) {
  A = api; document.title = t('Задворки') + ' — ' + t('улица Садовая');
  document.body.insertAdjacentHTML('beforeend', `
  <div id="top">
    <div class="brand"><span class="logo">🏡</span><div><div class="sn">${t('Задворки')}</div><div class="sub">${t('улица Садовая')}</div></div></div>
    <div class="chip money" id="money"></div>
    <button class="chip logs" id="logs" title="${t('Брёвна: нажмите, чтобы продать')}"></button>
    <div class="chip lvl" id="lvl"><b id="lv"></b><div class="xb"><div id="xb"></div></div><small id="xt"></small></div>
    <div class="sp"></div>
    <button id="mine" title="${t('Показать мои участки')}">🏠 ${t('Мой участок')}</button>
    <button id="gfx" title="${t('Настройки')}">⚙</button>
    <button id="hlp" title="${t('Как играть')}">?</button>
  </div>
  <div id="map"><div class="mh"><b>🗺 ${t('План посёлка')}</b><button id="mapt" title="${t('Свернуть')}">−</button></div><div id="mapb"></div><div class="ml"><i class="me"></i>${t('ваш')} <i class="nb"></i>${t('соседи')} <i class="sl"></i>${t('продаётся')} <i class="pb"></i>${t('парки')}</div></div>
  <div id="goal"></div>
  <nav id="dock"><button id="bbtn" title="${t('Стройка')} (B)"><span class="emo">🔨</span>${t('Стройка')}</button><button id="gbtn" title="${t('Сад')} (G)"><span class="emo">🌳</span>${t('Сад')}</button><button id="hbtn" title="${t('Персонаж')} (C)"><span class="emo">🧑‍🌾</span>${t('Персонаж')}</button><button id="ebtn" class="hide" title="${t('Редактор карты')}"><span class="emo">🗺</span>${t('Редактор')}</button></nav>
  <div id="seedbar" class="hide"><span id="st"></span><button id="sdone">${t('Готово')}</button></div>
  <div id="panel" class="hide"></div>
  <div id="catalog" class="hide"><button id="cdone" class="cdone">✓ ${t('Готово')}</button><div class="tabs"></div><div class="cards"></div></div>
  <div id="placebar" class="hide"><span id="pt"></span><button id="prot">⟳ ${t('Повернуть')}</button><button id="pcancel">${t('Отмена')}</button></div>
  <div id="toasts"></div>
  <div id="floaters"></div>
  <div id="keys">${t('Клик по земле — идти · перетаскивание, WASD — камера · колесо — ближе/дальше · ПКМ или Q/E — поворот')}</div>
  <dialog id="help"><h2>${t('Задворки')}</h2>
    <p>${t('Посёлок у леса: улицы с участками, на некоторых уже живут соседи. Обустраивайте свой двор, растите урожай и покупайте соседние участки.')}</p>
    <p><b>${t('Урожай.')}</b> ${t('Нажмите на пустую грядку и выберите семена. Выбранные семена остаются «в руке»: нажимайте на все пустые грядки подряд, а «Готово» или Esc убирают их. Когда над грядкой или деревом появится значок — нажмите или просто проведите по нему мышью, и вы пойдёте собирать. Можно нажать на несколько подряд — дела встанут в очередь.')}</p>
    <p><b>${t('Персонаж.')}</b> ${t('Кнопка внизу открывает куклу: шляпы, рубахи, штаны, обувь, шарфы, рюкзаки — покупаются за монеты и сразу видны на герое.')}</p>
    <p><b>${t('Стройка.')}</b> ${t('Кнопка внизу открывает каталог: дом, грядки, курятник, уют, дорожки. «Сад» — плодовые и лесные деревья, кусты и цветы. В этом режиме нажатие на свой предмет позволяет переставить, повернуть (R) или продать его.')}</p>
    <p><b>${t('Лес.')}</b> ${t('Нажмите на дерево в лесу вокруг посёлка — герой срубит его: 1–4 бревна. Пень отрастает за 10 минут.')}</p>
    <p><b>${t('Уют')}</b> ${t('— клумбы, скамейки, пруд, беседка — прибавляет к доходу всего участка до +{}%. Колодец ускоряет рост вокруг, пугало и улей прибавляют урожай.', UYUT_CAP)}</p>
    <p><b>${t('Соседи.')}</b> ${t('Зайдите к соседу и соберите поспевшее — получите {}% выручки и опыт, до {} раз в день у каждого.', Math.round(HELP_SHARE * 100), HELPS_PER_DAY)}</p>
    <p>${t('Прогресс сохраняется в этом браузере; растения растут и без вас.')}</p>
    <div class="row"><button id="hclose">${t('Играть')}</button><button id="hreset" class="ghost">${t('Начать заново')}</button></div>
  </dialog>`);
  $('#bbtn').onclick = () => A.setBuild(!(A.build() && A.buildMode() === 'build'), 'build');
  $('#gbtn').onclick = () => A.setBuild(!(A.build() && A.buildMode() === 'sad'), 'sad');
  $('#ebtn').onclick = () => A.setBuild(!(A.build() && A.buildMode() === 'edit'), 'edit');
  $('#cdone').onclick = () => A.setBuild(false);
  $('#hbtn').onclick = () => cur && cur.kind === 'hero' ? close() : open('hero');
  $('#sdone').onclick = () => A.setSeed(null);
  $('#panel').addEventListener('keydown', e => { if (e.target.id === 'hname' && e.key === 'Enter') $('#panel [data-a=rename]').click(); });
  addEventListener('keydown', e => { if ((e.key === 'c' || e.key === 'с') && !e.repeat && !e.target.closest('input,textarea')) $('#hbtn').click(); });
  $('#mine').onclick = () => A.focusMine();
  $('#gfx').onclick = () => cur && cur.kind === 'settings' ? close() : open('settings');
  $('#hlp').onclick = () => $('#help').showModal();
  $('#hclose').onclick = () => $('#help').close();
  if (net.on) $('#hreset').remove(); else $('#hreset').onclick = () => { if (confirm(t('Стереть прогресс и начать сначала?'))) reset(); };
  $('#pcancel').onclick = () => A.cancelPlace();
  $('#prot').onclick = () => A.rotatePlace();
  $('#panel').addEventListener('click', onPanel);
  $('#logs').onclick = () => cur && cur.kind === 'logs' ? close() : open('logs');
  $('#mapt').onclick = () => { const c = $('#map').classList.toggle('mini'); $('#mapt').textContent = c ? '+' : '−'; localStorage.setItem('zadvorki-map', c ? '0' : '1'); };
  if (localStorage.getItem('zadvorki-map') === '0') { $('#map').classList.add('mini'); $('#mapt').textContent = '+'; }
  $('#mapb').addEventListener('click', e => { const t = e.target.closest('[data-p]'); if (!t) return; const i = +t.dataset.p; A.focusPlot(i); open('plot', i); });
  $('#catalog').addEventListener('click', e => {
    const t = e.target.closest('[data-cat]'); if (t) { cat = lastCat[mode] = t.dataset.cat; renderCatalog(); return; }
    const c = e.target.closest('[data-buy]'); if (c && !c.classList.contains('lock')) A.startPlace(c.dataset.buy);
    const ed = e.target.closest('[data-edit]'); if (!ed) return;
    const [tool, v] = ed.dataset.edit.split(':');
    if (tool === 'undo') return A.edit.undoClear();
    A.edit.tool(tool === 'plot' ? { tool, kind: v } : tool === 'decor' ? { tool, type: v, r: 0 } : { tool });
  });
  bus.addEventListener('change', refresh);
  bus.addEventListener('level', e => { toast(t('⭐ Новый уровень {}! Подарок {} 🪙', e.detail.lvl, e.detail.bonus), 'big'); renderCatalog(); });
  bus.addEventListener('goal', e => toast(t('✔ Цель выполнена: {} · +{} 🪙', t(e.detail.text), e.detail.reward), 'big'));
  if (!localStorage.getItem('zadvorki-seen')) { localStorage.setItem('zadvorki-seen', '1'); $('#help').showModal(); }
  refresh();
}

export function toast(msg, cls = '') {
  const el = document.createElement('div'); el.className = 'toast ' + cls; el.innerHTML = t(msg); $('#toasts').appendChild(el);
  setTimeout(() => el.classList.add('out'), 2800); setTimeout(() => el.remove(), 3300);
}
const floaters = [];
export function floater(pos, html, cls = '') {
  const el = document.createElement('div'); el.className = 'fl ' + cls; el.innerHTML = html; $('#floaters').appendChild(el);
  floaters.push({ el, pos: { ...pos }, t: 0 });
}
export function updateFloaters(dt, project) {
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i]; f.t += dt;
    const p = project(f.pos.x, f.pos.y + f.t * 1.2, f.pos.z);
    f.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    f.el.style.opacity = Math.min(1, 2.2 - f.t * 1.3);
    if (f.t > 1.7) { f.el.remove(); floaters.splice(i, 1); }
  }
}

export function refresh() {
  $('#money').innerHTML = coin(S.coins);
  $('#logs').innerHTML = `🪵 ${S.logs}`;
  const L = level();
  $('#lv').textContent = '⭐ ' + L.lvl; $('#xb').style.width = (L.cur / L.need * 100) + '%'; $('#xt').textContent = `${L.cur}/${L.need}`;
  const g = goal();
  $('#goal').innerHTML = g ? `<small>${t('Цель')}</small> ${t(g.text)} <b>+${g.reward} 🪙</b>` : `<small>${t('Цели')}</small> ${t('Все цели выполнены — улица ваша!')}`;
  renderMap();
  $('#bbtn').classList.toggle('on', A.build() && A.buildMode() === 'build'); $('#gbtn').classList.toggle('on', A.build() && A.buildMode() === 'sad'); document.body.classList.toggle('building', A.build());
  $('#ebtn').classList.toggle('hide', !S.admin); $('#ebtn').classList.toggle('on', A.build() && A.buildMode() === 'edit');
  $('#hbtn').classList.toggle('on', cur?.kind === 'hero');
  if (A.build()) renderCatalog();
  if (cur) render();
}

// ---------- каталог ----------
let mode = 'build';
const lastCat = { build: 'garden', sad: 'orchard', edit: 'eplots' };
// вкладки редактора карты: участки, зелень на улицу, декор на улицу, расчистка
const EDIT_TABS = [['eplots', 'Участки', '🗺'], ['etrees', 'Деревья', '🌳'], ['edecor', 'Декор', '⛲'], ['eclear', 'Расчистка', '🪓']];
const ECATS = { etrees: ['trees', 'orchard', 'shrubs'], edecor: ['decor', 'paths'] };
export function showCatalog(on, m = 'build') { $('#catalog').classList.toggle('hide', !on); if (on) { mode = m; cat = lastCat[m]; $('#catalog').dataset.mode = m; renderCatalog(); } }
function renderEditor() {
  const T = A.edit.tool0();
  setHTML($('#catalog .tabs'), EDIT_TABS.map(([k, n, i]) => `<button data-cat="${k}" class="${k === cat ? 'on' : ''}">${i} ${t(n)}</button>`).join(''));
  const card = (key, icon, name, sub, on) => `<div class="card ${on ? 'on' : ''}" data-edit="${key}"><div class="ci emo">${icon}</div><div class="cn">${name}</div><div class="cs">${sub}</div></div>`;
  let h = '';
  if (cat === 'eplots') {
    h += card('plot:sale', '🪧', t('На продажу'), t('игроки смогут купить'), T?.tool === 'plot' && T.kind === 'sale');
    for (const [k, P] of Object.entries(PUBLIC)) h += card('plot:' + k, P.icon, t(P.name), t('общественный'), T?.tool === 'plot' && T.kind === k);
  } else if (cat === 'eclear') {
    h += card('clear', '🪓', t('Кисть'), t('убрать деревья и кусты'), T?.tool === 'clear') + card('undo', '↩', t('Вернуть'), t('последние убранные'), false);
  } else for (const [k, d] of Object.entries(ITEMS)) if (ECATS[cat].includes(d.cat) && DECOR_CATS.includes(d.cat)) h += `<div class="card ${T?.type === k ? 'on' : ''}" data-edit="decor:${k}" title="${t(d.desc)}">${img(itemIcon(k), d.icon, 'ci')}<div class="cn">${t(d.name)}</div><div class="cs">${d.w}×${d.d}</div></div>`;
  setHTML($('#catalog .cards'), h);
}
function renderCatalog() {
  if (mode === 'edit') return renderEditor();
  const L = level().lvl, picked = A.placing();
  setHTML($('#catalog .tabs'), CATS.filter(([k]) => MODE_CATS[mode].includes(k)).map(([k, n, i]) => `<button data-cat="${k}" class="${k === cat ? 'on' : ''}">${i} ${t(n)}</button>`).join(''));
  setHTML($('#catalog .cards'), Object.entries(ITEMS).filter(([k, d]) => d.cat === cat && k !== 'house').map(([k, d]) => {
    const lock = L < d.lvl, poor = S.coins < d.price;
    return `<div class="card ${lock ? 'lock' : ''} ${poor && !lock ? 'poor' : ''} ${picked === k ? 'on' : ''}" data-buy="${k}" title="${t(d.desc)}">
      ${img(itemIcon(k), d.icon, 'ci')}<div class="cn">${t(d.name)}</div>
      <div class="cp">${lock ? t('🔒 {} ур.', d.lvl) : coin(d.price)}</div>
      <div class="cs">${d.w}×${d.d}${d.uyut ? ` · ${t('уют')} +${d.uyut}` : d.prod ? ` · ${d.prod.icon} ${d.prod.coins}` : ''}</div></div>`;
  }).join(''));
}
export function seedBar(c) {
  $('#seedbar').classList.toggle('hide', !c);
  if (c) $('#st').innerHTML = t('<b>{} {}</b> в руке — нажимайте на пустые грядки', CROPS[c].icon, t(CROPS[c].name));
}
export function placeBar(text) { $('#placebar').classList.toggle('hide', !text); if (text) $('#pt').innerHTML = text; }

// ---------- окна ----------
let ftry = null; // {pi, style} — примеряемая ограда
function dropTry() { if (ftry) { A.previewFence(ftry.pi, null); ftry = null; } }
export function open(kind, pi, id, ex) { if (ftry && (kind !== 'plot' || pi !== ftry.pi)) dropTry(); cur = { kind, pi, id, ex }; render(); $('#hbtn').classList.toggle('on', kind === 'hero'); }
export function close() { dropTry(); cur = null; $('#panel').classList.add('hide'); $('#hbtn').classList.remove('on'); }
export const current = () => cur;
export function tick() { if (cur && (cur.kind === 'item' || cur.kind === 'seed' || cur.kind === 'seat')) render(); }

const ownerName = pi => isMine(pi) ? t('Ваш участок') : neighbor(pi) ? t(neighbor(pi).name) : t('Продаётся');
function render() {
  const { kind, pi, id, ex } = cur, p = S.plots[pi], it = id != null ? item(pi, id) : null;
  if (id != null && !it) return close();
  if (pi != null && (!p || p.off)) return close();
  if (kind === 'decor' && !S.decor[ex]) return close();
  let h = '<button class="x" data-a="close">✕</button>';
  if (kind === 'hero') h += heroPanel();
  else if (kind === 'settings') h += `<h2>⚙ ${t('Настройки')}</h2>${net.on ? `<div class="acct"><div class="ab">${t('Вы вошли как')} <b>${ME.login}</b></div><button data-a="logout" class="ghost">${t('Выйти')}</button></div>` : ''}<h3>${t('Язык')}</h3><div class="opts"><button data-a="lang" data-v="ru" class="${LANG === 'ru' ? 'on' : ''}">Русский</button><button data-a="lang" data-v="en" class="${LANG === 'en' ? 'on' : ''}">English</button></div>
      <h3>${t('Графика')}</h3><div class="opts">${A.qualities().map(([k, n]) => `<button data-a="gfx" data-v="${k}" class="${A.quality() === k ? 'on' : ''}">${t(n)}</button>`).join('')}</div>`;
  else if (kind === 'logs') h += `<h2>🪵 ${t('Брёвна')}</h2><div class="ab">${t('Рубите деревья в лесу вокруг посёлка: нажмите на дерево — герой пойдёт и срубит, с дерева 1–4 бревна. Пень отрастает за 10 минут.')}</div>
      <div class="state">${t('На складе: {}', S.logs)}</div><div class="row"><button data-a="selllogs" data-v="10" ${S.logs < 10 ? 'disabled' : ''}>${t('Продать 10')} · +${coin(10 * LOG_PRICE)}</button><button data-a="selllogs" data-v="all" ${!S.logs ? 'disabled' : ''}>${t('Продать все')} · +${coin(S.logs * LOG_PRICE)}</button></div>`;
  else if (kind === 'decor') {
    const d = S.decor[ex], D = ITEMS[d.type];
    h += `<h2>${D.icon} ${t(D.name)}</h2><div class="ab">${t('Предмет на улице — виден всем игрокам.')}</div>
      <div class="row"><button data-a="dmove">✥ ${t('Переставить')}</button><button data-a="drot">⟳ ${t('Повернуть')}</button><button data-a="ddel" class="bad">${t('Удалить')}</button></div>`;
  } else if (kind === 'tree') {
    const tr = A.edit.treeInfo(ex), nm = { fir: 'Ель', birch: 'Берёза', oak: 'Дерево', bush: 'Куст' }[tr?.kind] || 'Дерево';
    h += `<h2>${tr?.kind === 'bush' ? '🌿' : tr?.kind === 'fir' ? '🌲' : '🌳'} ${t(nm)}</h2><div class="ab">${t('Удалённое дерево пропадёт у всех игроков, пня не останется.')}</div>
      <div class="row"><button data-a="tdel" class="bad">🪓 ${t('Удалить')}</button></div>`;
  }
  else if (kind === 'plot') {
    const n = neighbor(pi);
    h += `<h2>${n?.town ? n.icon + ' ' + t(n.name) : t('Участок № {}', pi + 1)}</h2><div class="ab">${n?.town ? t('Участок № {}', pi + 1) + ' · ' + t('общественный: заходить могут все') : ownerName(pi)}${n ? ' · ' + t('помочь сегодня: {} из {}', helpsLeft(n.id), HELPS_PER_DAY) : ''}</div>`;
    if (p.owner) h += `<div class="stats"><div>🌷 ${t('Уют')} <b>${uyut(pi)}</b></div><div>📈 ${t('Доход')} <b>+${Math.round(plotBonus(pi) * 100)}%</b></div><div>📦 ${t('Предметов')} <b>${p.items.length}</b></div></div>`;
    if (S.admin && (!p.owner || p.owner === 'town')) {
      const kind0 = p.pub?.kind || 'sale';
      h += `<div class="adm"><h3>🗺 ${t('Редактор карты')}</h3><div class="opts"><button data-a="pkind" data-v="sale" class="${kind0 === 'sale' ? 'on' : ''}">🪧 ${t('На продажу')}</button>${Object.entries(PUBLIC).map(([k, P]) => `<button data-a="pkind" data-v="${k}" class="${kind0 === k ? 'on' : ''}">${P.icon} ${t(P.name)}</button>`).join('')}</div>
        ${p.pub ? `<div class="hname"><input id="pname" maxlength="30" placeholder="${t('Название')}" value="${(p.pub.name || '').replace(/"/g, '')}"><button data-a="pname">${t('Сохранить')}</button></div>` : ''}
        <div class="ab">${p.pub ? t('Обустраивайте его через «Стройку» и «Сад» — бесплатно.') : ''}</div><button data-a="pdel" class="bad">${t('Удалить участок')}</button></div>`;
    }
    if (p.owner === 'town') { /* общественный: покупать нечего */ }
    else if (!p.owner) {
      const price = nextPlotPrice();
      h += `<p class="ab">${t('Пустой участок 12 × 16 м с калиткой на улицу. Можно построить всё с нуля.')}</p><button data-a="buyplot" ${S.coins < price ? 'disabled' : ''}>${t('Купить за')} ${coin(price)}</button>`;
    } else if (isMine(pi)) {
      const fv = ftry && ftry.pi === pi ? ftry.style : p.fence;
      h += `<h3>${t('Ограда')}</h3><div class="opts">${Object.entries(FENCES).map(([k, f]) => `<button data-a="fence" data-v="${k}" class="${fv === k ? 'on' : ''}">${t(f.name)}${f.price && p.fence !== k ? ` · ${f.price}` : ''}</button>`).join('')}</div>`;
      if (ftry && ftry.pi === pi) { const f = FENCES[ftry.style]; h += `<div class="try"><div class="ab">${t('Примерка: <b>{}</b>. Так ограда будет выглядеть.', t(f.name))}</div><div class="row"><button data-a="fenceok" class="ok" ${S.coins < f.price ? 'disabled' : ''}>OK · ${f.price ? coin(f.price) : t('бесплатно')}</button><button data-a="fencecancel">${t('Отмена')}</button></div></div>`; }
      if (!p.items.some(o => o.type === 'house')) h += `<h3>${t('Дом')}</h3><p class="ab">${t('На участке нет дома.')}</p><button data-a="placehouse">${t('Поставить дом')}</button>`;
      if (p.items.some(o => o.type === 'shed')) h += `<div class="row"><button data-a="all">🧺 ${t('Собрать всё поспевшее')}</button></div>`;
    } else if (n) h += `<p class="ab">${t('Заходите в гости: если у соседа что-то поспело, соберите — получите {}% выручки.', Math.round(HELP_SHARE * 100))}</p>`;
  } else if (kind === 'house') {
    const hs = p.house, L = hs.level || 1, nx = HOUSE_LEVELS[L];
    h += `<h2>${t(HOUSE_LEVELS[L - 1].name)}</h2><div class="ab">${t('Покраска — {} 🪙 · доход участка {}', PAINT_COST, HOUSE_LEVELS[L - 1].bonus ? '+' + HOUSE_LEVELS[L - 1].bonus * 100 + '%' : t('без надбавки'))}</div>`;
    h += `<h3>${t('Крыша')}</h3><div class="opts">${ROOF_TYPES.map(([k, n]) => `<button data-a="paint" data-k="roof" data-v="${k}" class="${hs.roof === k ? 'on' : ''}">${t(n)}</button>`).join('')}</div>`;
    for (const [k, n, list] of [['roofColor', 'Цвет крыши', ROOF_COLORS], ['wall', 'Стены', WALL_COLORS], ['door', 'Дверь', DOOR_COLORS], ['shutters', 'Ставни', SHUTTER_COLORS]])
      h += `<h3>${t(n)}</h3><div class="sw">${list.map(c => `<button data-a="paint" data-k="${k}" data-v="${c}" style="background:${c}" class="${hs[k] === c ? 'on' : ''}"></button>`).join('')}</div>`;
    if (nx) h += `<h3>${t('Расширить: {}', t(nx.name))}</h3><div class="ab">${t('Доход участка')} +${nx.bonus * 100}%</div><button data-a="upgrade" ${level().lvl < nx.lvl || S.coins < nx.price ? 'disabled' : ''}>${level().lvl < nx.lvl ? t('🔒 с {} уровня', nx.lvl) : t('Расширить за') + ' ' + coin(nx.price)}</button>`;
  } else if (kind === 'seed') {
    const L = level().lvl;
    h += `<h2>${t('{}: что посадить?', t(def(it).name))}</h2><div class="ab">${t(BED_KINDS[def(it).bed] + ' культуры.')} ${t('Семена оплачиваются сразу, урожай — когда поспеет.')}</div><div class="list">`;
    for (const [k, c] of Object.entries(CROPS).filter(([, c]) => cropBed(c) === def(it).bed)) {
      const lock = L < c.lvl, val = harvestValue(pi, { ...it, crop: { k } });
      h += `<div class="line ${lock ? 'lock' : ''}">${img(cropIcon(k), c.icon, 'li')}<div><b>${t(c.name)}</b><div class="ab">${fmt(c.time * (def(it).speed || 1))} · ${t('выручка')} ${coin(val.coins)} · ⭐${c.xp}</div></div>
        ${lock ? `<span class="ab">${t('🔒 {} ур.', c.lvl)}</span>` : `<button data-a="plant" data-v="${k}" ${S.coins < c.seed ? 'disabled' : ''}>${coin(c.seed)}</button>`}</div>`;
    }
    h += '</div>';
  } else if (kind === 'item') {
    const d = def(it), mine = isMine(pi), pr = progress(pi, it);
    h += `<h2>${d.icon} ${t(d.name)}</h2><div class="ab">${ownerName(pi)}</div><p class="ab">${t(d.desc)}</p>`;
    if (d.bed || d.prod) {
      const what = d.bed ? (it.crop ? t(CROPS[it.crop.k].name) : t('пусто')) : d.prod.icon;
      if (pr >= 1) {
        const v = harvestValue(pi, it), help = !mine;
        h += `<div class="state okk">${t('Поспело: {}', what)}</div>`;
        h += help ? `<button data-a="harvest" ${helpsLeft(S.plots[pi].owner) <= 0 ? 'disabled' : ''}>${t('Помочь соседу')} · +${coin(Math.round(v.coins * HELP_SHARE))}</button>`
          : `<button data-a="harvest">${t('Собрать')} · +${coin(v.coins)}</button>`;
      } else if (pr >= 0) {
        h += `<div class="state">${t('{}: поспеет через {}', what, fmt(timeLeft(pi, it)))}</div><div class="pb"><div style="width:${pr * 100}%"></div></div>`;
        if (mine) h += `<div class="ab">${t('Выручка:')} ${coin(harvestValue(pi, it).coins)}</div>`;
      } else if (mine) h += `<div class="state">${t('Грядка пустая')}</div><button data-a="seed">${t('Посадить…')}</button>`;
    } else if (d.uyut) h += `<div class="state">${t('Уют')} +${d.uyut}</div>`;
    if (d.type === 'shed' || it.type === 'shed') h += mine ? `<button data-a="all">🧺 ${t('Собрать всё поспевшее')}</button>` : '';
  } else if (kind === 'seat') {
    const d = def(it), si = A.seatInfo(pi, id);
    h += `<h2>${d.icon} ${t(d.name)}</h2><div class="ab">${ownerName(pi)} · ${t('занято {} из {}', si.used, si.cap)}</div><p class="ab">${t(d.desc)}</p>
      <div class="row"><button data-a="sit" data-v="bathe" ${si.used >= si.cap && !si.me ? 'disabled' : ''}>💦 ${it.type === 'kupel' ? t('Сесть в купель') : t('Плескаться')}</button>
      <button data-a="sit" data-v="lie" ${si.used >= si.cap && !si.me ? 'disabled' : ''}>🛌 ${t('Лечь на воду')}</button></div>`;
  } else if (kind === 'bitem') {
    const d = def(it);
    h += `<h2>${d.icon} ${t(d.name)}</h2><p class="ab">${t(d.desc)}</p><div class="row"><button data-a="move">✥ ${t('Переставить')}</button><button data-a="rotate">⟳ ${t('Повернуть')}</button>
      ${it.type === 'house' ? `<button data-a="house">🎨 ${t('Покрасить')}</button>` : `<button data-a="sell" class="bad">${t('Продать')} · +${coin(Math.floor(d.price / 2))}</button>`}</div>`;
  }
  // поле имени не должно сбрасываться, пока его печатают
  const ae = document.activeElement, typing = ae?.id === 'hname' || ae?.id === 'pname' ? { id: ae.id, v: ae.value, s: ae.selectionStart } : null;
  const el = $('#panel'); el.innerHTML = h; el.classList.remove('hide');
  if (typing && $('#' + typing.id)) { const n = $('#' + typing.id); n.value = typing.v; n.focus(); n.setSelectionRange(typing.s, typing.s); }
}
function onPanel(e) {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const { pi, id } = cur, a = b.dataset.a, v = b.dataset.v;
  const err = r => { if (typeof r === 'string') toast(r, 'bad'); }; // toast переводит сам
  if (a === 'close') return close();
  const ex = cur.ex, adm = r => r.then(j => { if (!j.error) toast(t('Готово')); });
  if (a === 'dmove') { close(); return A.edit.moveDecor(ex); }
  if (a === 'drot') return A.edit.rotateDecor(ex);
  if (a === 'ddel') { close(); return adm(A.edit.delDecor(ex)); }
  if (a === 'tdel') { close(); return A.edit.delTree(ex); }
  if (a === 'pkind') return adm(A.edit.plotSet(pi, v, S.plots[pi].pub?.name));
  if (a === 'pname') return adm(A.edit.plotSet(pi, S.plots[pi].pub?.kind, $('#pname').value));
  if (a === 'pdel') { if (!confirm(t('Удалить участок № {} с карты?', pi + 1))) return; close(); return adm(A.edit.plotDel(pi)); }
  if (a === 'logout') return logout();
  if (a === 'rename') { const r = act.rename($('#hname').value); if (!r) toast(t('Имя сохранено: {}', S.name)); return err(r); }
  if (a === 'lang') return v !== LANG && setLang(v);
  if (a === 'gfx') { A.setQuality(v); return render(); }
  if (a === 'selllogs') { const n = v === 'all' ? S.logs : +v, r = act.sellLogs(n); if (!r) toast(t('Продано брёвен: {}', n) + ` · +${coin(n * LOG_PRICE)}`); return err(r); }
  if (a === 'buyplot') { const r = act.buyPlot(pi); if (!r) { toast('🎉 Участок ваш! Поставьте дом через «Стройку»'); A.setBuild(true); } return err(r); }
  if (a === 'fence') { // сначала примерка, платим по OK
    if (v === S.plots[pi].fence) { dropTry(); return render(); }
    ftry = { pi, style: v }; A.previewFence(pi, v); return render();
  }
  if (a === 'fenceok') { const st = ftry?.style; const r = act.fence(pi, st); if (!r) { A.previewFence(pi, null); ftry = null; toast(t('Новая ограда: {}', t(FENCES[st].name))); render(); } return err(r); }
  if (a === 'fencecancel') { dropTry(); return render(); }
  if (a === 'placehouse') { close(); return A.startPlace('house'); }
  if (a === 'paint') return err(act.paint(pi, b.dataset.k, v));
  if (a === 'upgrade') { const r = act.upgradeHouse(pi); if (!r) toast('🏠 Дом расширен!', 'big'); return err(r); }
  if (a === 'seed') return open('seed', pi, id);
  if (a === 'plant') { close(); A.setSeed(v); return A.plant(pi, id, v); }
  if (a === 'slot') { wslot = v; return render(); }
  if (a === 'wear') { const r = act.wear(v); if (!r) toast(`${WEAR[v].icon} ` + t('Надето: {}', t(WEAR[v].name))); return err(r); }
  if (a === 'unwear') return err(act.unwear(v));
  if (a === 'harvest') { close(); return A.harvest(pi, id); }
  if (a === 'sit') return A.sit(pi, id, v);
  if (a === 'all') { close(); return A.harvestAll(pi); }
  if (a === 'move') { close(); return A.startMove(pi, id); }
  if (a === 'rotate') return err(A.rotateItem(pi, id));
  if (a === 'house') return open('house', pi, id);
  if (a === 'sell') { const r = act.sell(pi, id); if (!r) { toast('Продано'); close(); } return err(r); }
}

// ---------- персонаж: кукла и гардероб ----------
let wslot = 'body';
const LEFT = ['head', 'body', 'hands', 'legs'], RIGHT = ['neck', 'back', 'belt', 'feet'];
// силуэт героя, раскрашенный тем, что надето
function figure() {
  const L = wearLook(S.wear), sk = L.skin, sh = L.shirt, pn = L.pants, bt = L.boots, hn = L.gloves || sk, dress = L.shirtK === 'dress', shorts = L.pantsK === 'shorts' || dress;
  const hat = {
    cap: `<path d="M44 14q16-14 32 0v6H44z" fill="${L.headC}"/><path d="M60 16h26q2 6-6 6H60z" fill="${L.headC}"/>`,
    panama: `<path d="M44 16q16-16 32 0v4H44z" fill="${L.headC}"/><ellipse cx="60" cy="20" rx="26" ry="5" fill="${L.headC}"/>`,
    straw: `<path d="M46 4h28l2 16H44z" fill="${L.headC}"/><rect x="44" y="14" width="32" height="5" fill="#c0453a"/><ellipse cx="60" cy="20" rx="36" ry="5" fill="${L.headC}"/>`,
    kerchief: `<path d="M42 22q0-22 18-22t18 22l-4 4H46z" fill="${L.headC}"/><path d="M52 34l8 14 8-14z" fill="${L.headC}"/>`,
    ushanka: `<path d="M42 20q0-20 18-20t18 20z" fill="${L.headC}"/><rect x="40" y="14" width="40" height="8" rx="4" fill="#8a6a50"/><rect x="38" y="20" width="8" height="18" rx="3" fill="#8a6a50"/><rect x="74" y="20" width="8" height="18" rx="3" fill="#8a6a50"/>`,
  }[L.head] || `<path d="M45 20q2-18 15-18t15 18q-6-6-15-6t-15 6z" fill="${L.hair}"/>`;
  const back = { backpack: `<rect x="28" y="50" width="64" height="62" rx="12" fill="${L.backC}"/>`, basket: `<rect x="26" y="44" width="68" height="64" rx="8" fill="${L.backC}"/><circle cx="46" cy="44" r="9" fill="#e8503a"/><circle cx="72" cy="44" r="8" fill="#7cb342"/>`, cape: `<path d="M34 46h52l14 92H20z" fill="${L.backC}"/>` }[L.back] || '';
  const neck = { scarf: `<path d="M44 44q16 8 32 0v8q-16 8-32 0z" fill="${L.neckC}"/><rect x="62" y="48" width="9" height="28" rx="3" fill="${L.neckC}"/>`, beads: `<path d="M46 48q14 18 28 0" fill="none" stroke="${L.neckC}" stroke-width="5" stroke-dasharray="3 3"/>` }[L.neck] || '';
  const belt = { belt: `<rect x="37" y="118" width="46" height="8" fill="${L.beltC}"/><rect x="56" y="117" width="9" height="10" fill="#d9b24a"/>`, tools: `<rect x="37" y="118" width="46" height="8" fill="${L.beltC}"/><rect x="30" y="122" width="12" height="18" rx="2" fill="${L.beltC}"/><rect x="78" y="122" width="12" height="18" rx="2" fill="${L.beltC}"/>`, apron: `<path d="M40 100h40l4 52H36z" fill="${L.beltC}"/><rect x="48" y="120" width="24" height="12" rx="2" fill="#00000018"/>` }[L.belt] || '';
  const overalls = L.pantsK === 'overalls' && !dress ? `<path d="M44 84h32v40H44z" fill="${pn}"/><path d="M44 52l4 34M76 52l-4 34" stroke="${pn}" stroke-width="7"/>` : '';
  const legL = shorts ? `<path d="M48 136v20" stroke="${dress ? sk : pn}" stroke-width="21"/><path d="M48 156l-1 60" stroke="${sk}" stroke-width="15"/>` : `<path d="M48 136l-2 44v38" stroke="${pn}" stroke-width="21"/>`;
  const legR = shorts ? `<path d="M72 136v20" stroke="${dress ? sk : pn}" stroke-width="21"/><path d="M72 156l1 60" stroke="${sk}" stroke-width="15"/>` : `<path d="M72 136l2 44v38" stroke="${pn}" stroke-width="21"/>`;
  const boots = L.bootsK === 'tall' ? `<path d="M36 190h22v38H30q0-12 6-14zM62 190h22v24q6 2 6 14H62z" fill="${bt}"/>` : `<path d="M34 214h22v14H30q0-12 4-14zM64 214h22q4 2 4 14H64z" fill="${bt}"/>`;
  return `<svg viewBox="0 0 120 240" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round" fill="none">
    ${back}
    <path d="M33 56l-8 40-5 32M87 56l8 40 5 32" stroke="${dress ? sk : sh}" stroke-width="13"/>
    <circle cx="19" cy="134" r="${L.gloves ? 9 : 7}" fill="${hn}"/><circle cx="101" cy="134" r="${L.gloves ? 9 : 7}" fill="${hn}"/>
    ${legL}${legR}
    ${dress ? `<path d="M38 50h44l14 100H24z" fill="${sh}"/>` : `<path d="M37 124h46l2 20H35z" fill="${pn}"/><path d="M36 46q24-7 48 0q9 3 9 13l-6 34q-3 18-4 38H37q-1-20-4-38l-6-34q0-10 9-13z" fill="${sh}"/>`}
    ${L.shirtK === 'check' ? `<path d="M30 70h60M30 90h60M32 110h56M48 46v84M72 46v84" stroke="#0003" stroke-width="4"/>` : ''}
    ${L.shirtK === 'knit' ? `<path d="M30 78h60M30 86h60M30 94h60" stroke="#fff8" stroke-width="3"/>` : ''}
    ${overalls}${belt}${boots}
    <path d="M52 34h16v14H52z" fill="${sk}"/><ellipse cx="60" cy="24" rx="14" ry="17" fill="${sk}"/>
    <circle cx="55" cy="25" r="2" fill="#2a2420"/><circle cx="65" cy="25" r="2" fill="#2a2420"/><path d="M56 32q4 3 8 0" stroke="#a0604a" stroke-width="1.6"/>
    ${hat}${neck}
  </g></svg>`;
}
function wslotCell(s) {
  const w = WEAR[S.wear[s]];
  return `<button class="slot ${w ? 'f' : ''} ${wslot === s ? 'on' : ''}" data-a="slot" data-v="${s}" title="${t(SLOTS[s])}${w ? ': ' + t(w.name) : ' — ' + t('пусто')}">
    <span class="si ${w ? '' : 'empty'}">${w ? w.icon : SLOT_EMPTY[s]}</span>${w ? `<i style="background:${w.c}"></i>` : ''}</button>`;
}
function heroPanel() {
  const L = level().lvl, cur = S.wear[wslot];
  let h = `<h2>🧑‍🌾 ${t('Персонаж')}</h2>
    <div class="hname"><input id="hname" maxlength="20" placeholder="${t('Имя персонажа')}" value="${S.name || ME.login || ''}"><button data-a="rename">${t('Сохранить')}</button></div>
    <div class="ab">${net.on ? t('Имя видят другие игроки над вашим героем и на табличке участка.') + ' ' : ''}${t('Кукла и одежда. Нажмите на ячейку, чтобы выбрать, что надеть.')}</div>
    <div class="doll"><div class="col">${LEFT.map(wslotCell).join('')}</div><div class="fig">${figure()}</div><div class="col">${RIGHT.map(wslotCell).join('')}</div></div>
    <h3>${t(SLOTS[wslot])}</h3><div class="list">`;
  if (cur && !MUST_WEAR.has(wslot)) h += `<div class="line"><span class="li">✖</span><div><b>${t('Снять')}</b><div class="ab">${t('Оставить ячейку пустой')}</div></div><button data-a="unwear" data-v="${wslot}">${t('Снять')}</button></div>`;
  for (const [k, w] of Object.entries(WEAR).filter(([, w]) => w.slot === wslot)) {
    const own = S.owned.includes(k), on = cur === k, lock = !own && L < w.lvl;
    h += `<div class="line ${lock ? 'lock' : ''} ${on ? 'worn' : ''}"><span class="li">${w.icon}</span><div><b>${t(w.name)}</b><div class="ab"><span class="dot" style="background:${w.c}"></span>${own ? t('есть в шкафу') : t('в лавке')}</div></div>
      ${on ? `<span class="ab okk">${t('надето')}</span>` : lock ? `<span class="ab">${t('🔒 {} ур.', w.lvl)}</span>` : own ? `<button data-a="wear" data-v="${k}">${t('Надеть')}</button>` : `<button data-a="wear" data-v="${k}" ${S.coins < w.price ? 'disabled' : ''}>${coin(w.price)}</button>`}</div>`;
  }
  return h + '</div>';
}

// ---------- план посёлка (как схема участков в жилом комплексе) ----------
let mapKey = '';
function renderMap() {
  const key = S.plots.map(p => (p.owner || '') + (p.off ? '-' : '') + (p.pub?.name || '')).join() + '|' + nextPlotPrice() + '|' + PLOTS.length;
  if (key === mapKey) return; mapKey = key;
  // границы: улицы и все участки, в том числе новые
  let MX0 = -CROSS - 4, MX1 = CROSS + 4, MZ0 = ROADS[0] - 4, MZ1 = ROADS[ROADS.length - 1] + 4;
  PLOTS.forEach(P => { if (P.off) return; MX0 = Math.min(MX0, P.x - PW / 2 - 2); MX1 = Math.max(MX1, P.x + PW / 2 + 2); MZ0 = Math.min(MZ0, P.z - PD / 2 - 2); MZ1 = Math.max(MZ1, P.z + PD / 2 + 2); });
  const W = MX1 - MX0, H = MZ1 - MZ0;
  let h = `<svg viewBox="${MX0} ${MZ0} ${W} ${H}" preserveAspectRatio="xMidYMid meet">`;
  h += `<rect x="${MX0}" y="${MZ0}" width="${W}" height="${H}" fill="#cfe5a8"/>`;
  for (const z of ROADS) h += `<rect x="${MX0}" y="${z - 2.3}" width="${W}" height="4.6" fill="#e9e2d2"/><rect x="${MX0}" y="${z - 1.6}" width="${W}" height="3.2" fill="#8c8f94"/>`;
  for (const x of [-CROSS, CROSS]) h += `<rect x="${x - 3.2}" y="${ROADS[0]}" width="6.4" height="${ROADS[ROADS.length - 1] - ROADS[0]}" fill="#e9e2d2"/><rect x="${x - 2}" y="${ROADS[0]}" width="4" height="${ROADS[ROADS.length - 1] - ROADS[0]}" fill="#8c8f94"/>`;
  for (const f of FOOTPATHS) h += `<rect x="${f.x - 1.2}" y="${f.z0}" width="2.4" height="${f.z1 - f.z0}" fill="#e9e2d2"/>`;
  PLOTS.forEach((P, i) => {
    if (P.off || !S.plots[i]) return;
    const o = S.plots[i].owner, c = o === 'me' ? 'me' : o === 'town' ? 'pub' : o ? 'nb' : 'sl', g = gateOut(i);
    h += `<g class="mp ${c}" data-p="${i}"><title>${t('Участок № {}', i + 1)} — ${o === 'me' ? t('ваш') : o ? t(neighbor(i)?.name || 'сосед') : t('продаётся')}</title>
      <rect x="${P.x - PW / 2 + .4}" y="${P.z - PD / 2 + .4}" width="${PW - .8}" height="${PD - .8}" rx="1.2"/>
      <rect class="gt" x="${g.x - 1.2}" y="${g.z - P.f * 1.1 - .5}" width="2.4" height="1"/>
      <text x="${P.x}" y="${P.z + 2.2}">${i + 1}</text>${o === 'me' ? `<text class="ic" x="${P.x}" y="${P.z - 3}">🏡</text>` : o === 'town' ? `<text class="ic" x="${P.x}" y="${P.z - 3}">${neighbor(i).icon}</text>` : ''}</g>`;
  });
  h += `<circle id="mhero" r="2" fill="#e0703a" stroke="#fff" stroke-width=".8"/><rect id="mview" fill="none" stroke="#3a2a1e" stroke-width=".6" stroke-dasharray="2 1.4" rx="2"/></svg>`;
  $('#mapb').innerHTML = h;
}
export function mapTick(hx, hz, vx, vz, dist) {
  const c = $('#mhero'), v = $('#mview'); if (!c) return;
  c.setAttribute('cx', hx); c.setAttribute('cy', hz);
  const w = dist * 1.1, d = dist * .8; v.setAttribute('x', vx - w / 2); v.setAttribute('y', vz - d / 2); v.setAttribute('width', w); v.setAttribute('height', d);
}
