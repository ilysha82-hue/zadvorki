// Интерфейс поверх сцены: верхняя панель, цель, окна справа, каталог, всплывающие надписи.
import { myIcon, itemIcon, cropIcon, img, furnIcon, petIcon } from './icons.js';
import { t, LANG, setLang, money } from './i18n.js';
import * as CHAT from './chat.js';
import { wildKinds } from './wild.js';
import { DAY as WDAY, WEATHER, WET, SLOT, weatherOf, weatherAt, iconAt, clockAt, isNight, slotOf } from './weather.js';
import { ME, logout, top, sendMail, market, fair, cups } from './net.js';
import { THEMES, KG, cupEnd, cupWeek, fishOf, themeOf } from './cups.js';
import { CONTESTS, TRIES, FAIR_SHOP, PLACES, fairEnd, fairNext, mine as fairMine } from './fair.js';
import { PLOTS, PW, PD, ROADS, CROSSES, CROSS2, ALL_PATHS, gateOut, RIVER, QUAY, QUAY_X, BRIDGES, PITDOOR, MARKETS, SITES, FAIR, MUSEUM } from './layout.js';
import { FLOWERS, SPECIES, COLORS, BASE, SEEDLING, CROSS_TIME, partsOf } from './flowers.js';
import { planted } from './state.js';
import { PARTS, SPOTS, TREASURE_PRIZES, mapLeft } from './treasure.js';
import { docked, voyage, shipLeft, shipWait, shipGoods, cargoBonus, SHIP_PRIZES } from './ship.js';
import { PIER } from './layout.js';
import { DOING } from './doing.js';
import { MAKE, COLORS as DYES, PATS, myId as dyeId, parseMy, wishMul } from './atelier.js';
import { myRec, myWorth, wishNow } from './state.js';
import { WORK_DAY, LESSON, DEP_MAX, DEP_DAYS } from './data.js';
import { fireNow, patientNow } from './state.js';
import { FIRE_NEED, FIRE_THANKS } from './rescue.js';
import { cafeNow } from './state.js';
import { daRooms, daNow, daFree, daAsk, daOk, daHas, daEnd, daPayOf } from './state.js';
import { CAST, HOST, SLOT as DASLOT, hostLvl, starsOf, payOf, reviewOf } from './dacha.js';
import { CAFE_LV, CAFE_STACK, cafeLvl, cafeSlots, favOf } from './cafe.js';
import { CAFE } from './layout.js';
import { workLeft, depNow, filmNow, showBy, today } from './state.js';
import { wearOf } from './data.js';
import { SHOPS, shopGoods, atStation, trainLeft, trainWait, backAt, nextRun, runOf, WAGONS, CAPS, CAP_COST, MULT, HOT, TICKET, RAIL_PRIZES } from './rail.js';
import { railNow, railHot } from './state.js';
import { RAIL } from './layout.js';
import { BIKE, BIKE_COLORS, CARTS } from './bike.js';
import { bikeIcon } from './icons.js';
import { FESTS, FINDS, FUNS, festAt, festNext } from './fest.js';
import { festNow } from './state.js';
import { PALS, HEARTS, TASTE, heartsOf, heartFill } from './friends.js';
import { pal, friendDay } from './state.js';
import { NEIGHBORS } from './data.js';
import { FLAKES, RIDES, BALLS, PRIZES, SM_HATS, SM_SCARF, SM_FACES } from './snow.js';
import { RINK, HILL } from './layout.js';
import { HALLS, hasEx, hallHave, hallFull, hintOf } from './museum.js';
import { baseOf, feeOf, LOTS_MAX } from './market.js';
import { GUESTS, CONSTS } from './data.js';
import { DAILY, dailyPay, dailyGift, SKILL_UP, skillUp, PROJECTS, SITE_THANKS, DISHES, BUFFS, COOK_MAX, PUBLIC, DECOR_CATS, RES, SHOP, SKILLS, skillOf, FURN, FURN_CATS, CRAFT, WINE, ANIMALS, UPS, FOLK, PETS, ORDER_GIFT, holiday, TOOLS, TOOL_TIER, TOOL_MORE, TOOL_SPEED, toolIcon } from './data.js';
import { wonLeft, net, S, bus, act, bagCap, toolLv, level, goals, daily, dailyHave, wineSpeed, def, item, isMine, neighbor, progress, ready, timeLeft, harvestValue, uyut, plotBonus, nextPlotPrice, helpsLeft, reset, bagCount, storeTotal, goodsInfo, stoveLit, isPlayer, waterable, watersLeft, likesOf, myId, siteFrac, isTown, box, homeItem, haveGoods, craftProgress, craftTime, now, wineInfo, animals, bLv, wineMax, cropKey, orderOk, orderGift, petReady } from './state.js';
import { MODE_CATS, WEAR, SLOTS, SLOT_EMPTY, MUST_WEAR, wearLook, ITEMS, CROPS, cropBed, BED_KINDS, CATS, FENCES, ROOF_TYPES, ROOF_COLORS, WALL_COLORS, DOOR_COLORS, SHUTTER_COLORS, PAINT_COST, HOUSE_LEVELS, HOUSE_EXT, UYUT_CAP, HELPS_PER_DAY, HELP_SHARE } from './data.js';

import { STEPS, OPENS } from './newbie.js';
import { nbStep, nbOpen } from './state.js';
const $ = s => document.querySelector(s);
// заменить содержимое, только если оно изменилось: иначе клик, попавший на перерисовку, теряется
const setHTML = (el, h) => { if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } };
let A, cur = null, cat = 'garden';
export const coin = money;
export const fmt = s => { const S_ = t('с'), M_ = t('мин'), H_ = t('ч'); s = Math.ceil(s); if (s < 60) return s + ' ' + S_; const m = Math.floor(s / 60); if (m < 60) return m + ' ' + M_ + (s % 60 && m < 10 ? ' ' + (s % 60) + ' ' + S_ : ''); return Math.floor(m / 60) + ' ' + H_ + ' ' + (m % 60) + ' ' + M_; };

export function init(api) {
  A = api; document.title = t('Задворки') + ' — ' + t('улица Садовая');
  document.body.insertAdjacentHTML('beforeend', `
  <div id="top">
    <div class="brand"><span class="logo">🏡</span><div><div class="sn">${t('Задворки')}</div><div class="sub">${t('улица Садовая')}</div></div></div>
    <div class="chip money" id="money"></div>
    <button class="chip logs" id="logs" title="${t('Рюкзак')}"></button>
    <div class="chip lvl" id="lvl"><b id="lv"></b><div class="xb"><div id="xb"></div></div><small id="xt"></small></div>
    <div class="sp"></div>
    <button id="mine" title="${t('Показать мои участки')}">🏠<span class="bt"> ${t('Мой участок')}</span></button>
    <button id="topb" title="${t('Рейтинг')}">🏆</button>
    <button id="gfx" title="${t('Настройки')}">⚙</button>
    <button id="hlp" title="${t('Как играть')}">?</button>
  </div>
  <div id="map"><button id="mapt" title="${t('План посёлка')}"><span>◀</span></button><div class="mh"><b>🗺 ${t('План посёлка')}</b></div><div id="mapb"></div><div class="ml"><i class="me"></i>${t('ваш')} <i class="nb"></i>${t('соседи')} <i class="sl"></i>${t('продаётся')} <i class="pb"></i>${t('парки')}</div></div>
  <div id="goal"></div>
  <nav id="dock"><button id="bbtn" title="${t('Стройка')} (B)"><span class="emo">🔨</span>${t('Стройка')}</button><button id="gbtn" title="${t('Сад')} (G)"><span class="emo">🌳</span>${t('Сад')}</button><button id="hbtn" title="${t('Персонаж')} (C)"><span class="emo">🧑‍🌾</span>${t('Персонаж')}</button><button id="obtn" title="${t('Заказы')} (O)"><span class="emo">📋</span>${t('Заказы')}<i id="obn" class="hide"></i></button><button id="ebtn" class="hide" title="${t('Редактор карты')}"><span class="emo">🗺</span>${t('Редактор')}</button></nav>
  <div id="seedbar" class="hide"><span id="st"></span><button id="sdone">${t('Готово')}</button></div>
  <div id="panel" class="hide"></div>
  <div id="catalog" class="hide"><button id="cdone" class="cdone">✓ ${t('Готово')}</button><div class="tabs"></div><div class="cards"></div></div>
  <div id="placebar" class="hide"><span id="pt"></span><div class="pbtn"><button id="pok" class="ok hide">✓ OK</button><button id="prot">⟳ <span>${t('Повернуть')}</span></button><button id="pcancel">✕ <span>${t('Отмена')}</span></button></div></div>
  <div id="toasts"></div>
  <div id="floaters"></div>
  <div id="keys">${t('Клик по земле — идти · перетаскивание, WASD — камера · колесо — ближе/дальше · ПКМ или Q/E — поворот')}</div>
  <dialog id="help"><h2>${t('Задворки')}</h2>
    <p>${t('Посёлок у леса: улицы с участками, на некоторых уже живут соседи. Обустраивайте свой двор, растите урожай и покупайте соседние участки.')}</p>
    <p><b>${t('Урожай.')}</b> ${t('Нажмите на пустую грядку и выберите семена. Выбранные семена остаются «в руке»: нажимайте на все пустые грядки подряд, а «Готово» или Esc убирают их. Когда над грядкой или деревом появится значок — нажмите или просто проведите по нему мышью, и вы пойдёте собирать. Можно нажать на несколько подряд — дела встанут в очередь.')}</p>
    <p><b>${t('Персонаж.')}</b> ${t('Кнопка внизу открывает куклу: шляпы, рубахи, штаны, обувь, шарфы, рюкзаки — покупаются за монеты и сразу видны на герое.')}</p>
    <p><b>${t('Стройка.')}</b> ${t('Кнопка внизу открывает каталог: дом, грядки, курятник, уют, дорожки. «Сад» — плодовые и лесные деревья, кусты и цветы. В этом режиме нажатие на свой предмет позволяет переставить, повернуть (R) или продать его.')}</p>
    <p><b>${t('Дом и рюкзак.')}</b> ${t('Свой урожай попадает на склад дома: нажмите на дом, вкладка «Инвентарь» — там его можно продать. Брёвна герой несёт в рюкзаке (🎒 вверху), его можно продать или выложить в дом.')}</p>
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
  $('#obtn').onclick = () => cur && cur.kind === 'orders' ? close() : open('orders');
  addEventListener('keydown', e => { if ((e.key === 'o' || e.key === 'щ') && !e.repeat && !e.target.closest('input,textarea')) $('#obtn').click(); });
  $('#sdone').onclick = () => A.setSeed(null);
  $('#panel').addEventListener('keydown', e => { if (e.target.id === 'hname' && e.key === 'Enter') $('#panel [data-a=rename]').click(); });
  addEventListener('keydown', e => { if ((e.key === 'c' || e.key === 'с') && !e.repeat && !e.target.closest('input,textarea')) $('#hbtn').click(); });
  $('#mine').onclick = () => A.focusMine();
  $('#gfx').onclick = () => cur && cur.kind === 'settings' ? close() : open('settings');
  $('#goal').addEventListener('click', e => { if (e.target.closest('.nbs')) return nbSkip(); if (e.target.closest('.nbc')) return A.nbGo(); if (e.target.closest('.bkb')) return A.bikeToggle(); if (e.target.closest('.fsb')) return cur && cur.kind === 'fest' ? close() : open('fest'); if (e.target.closest('.shb')) return A.shipGo(); if (e.target.closest('.rlb')) return A.railGo(); if (e.target.closest('.trb')) return cur && cur.kind === 'treasure' ? close() : open('treasure'); if (e.target.closest('.frb')) return A.fireGo(); if (e.target.closest('.cub')) return cur && cur.kind === 'cups' ? close() : open('cups'); if (e.target.closest('.dly')) return cur && cur.kind === 'daily' ? close() : open('daily'); if (e.target.closest('.wth')) cur && cur.kind === 'sky' ? close() : open('sky'); });
  $('#topb').onclick = () => cur && cur.kind === 'top' ? close() : open('top');
  $('#hlp').onclick = () => $('#help').showModal();
  $('#hclose').onclick = () => $('#help').close();
  if (net.on) $('#hreset').remove(); else $('#hreset').onclick = () => { if (confirm(t('Стереть прогресс и начать сначала?'))) reset(); };
  $('#pcancel').onclick = () => A.cancelPlace();
  $('#prot').onclick = () => A.rotatePlace();
  $('#pok').onclick = () => A.okPlace();
  $('#panel').addEventListener('click', onPanel);
  $('#panel').addEventListener('input', e => { const k = { mto: 'to', mtext: 'text', mcoins: 'coins', mn: 'n' }[e.target.id]; if (k) mailForm[k] = e.target.value; if (e.target.id === 'kn') kform.n = e.target.value; if (e.target.id === 'kp') kform.p = e.target.value; if (/^k[np]$/.test(e.target.id)) ksum(); });
  // перетаскивание вещей между ячейками рюкзака и склада (мышью и пальцем)
  let dg = null, skipClick = 0;
  $('#panel').addEventListener('pointerdown', e => { const c = e.target.closest('.cell.f[data-b]'); if (c) dg = { b: c.dataset.b, i: +c.dataset.i, x: e.clientX, y: e.clientY, src: c, el: null }; });
  addEventListener('pointermove', e => {
    if (!dg) return;
    if (!dg.el) { if (Math.hypot(e.clientX - dg.x, e.clientY - dg.y) < 7) return; dg.el = dg.src.cloneNode(true); dg.el.classList.add('drag'); document.body.append(dg.el); dg.src.classList.add('from'); }
    dg.el.style.left = e.clientX + 'px'; dg.el.style.top = e.clientY + 'px';
    document.querySelectorAll('#panel .cell.over').forEach(c => c.classList.remove('over'));
    document.elementFromPoint(e.clientX, e.clientY)?.closest('#panel .cell[data-b]')?.classList.add('over');
  });
  const drop = e => {
    if (!dg) return; const d = dg; dg = null; if (!d.el) return;
    d.el.remove(); d.src.classList.remove('from'); skipClick = Date.now();
    const tg = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY)?.closest('#panel .cell[data-b]');
    if (tg) { const r = act.invMove(d.b, d.i, tg.dataset.b, +tg.dataset.i); if (typeof r === 'string') toast(r, 'bad'); else isel = { b: tg.dataset.b, i: +tg.dataset.i }; }
    render();
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  $('#panel').addEventListener('click', e => { if (Date.now() - skipClick < 300) e.stopImmediatePropagation(); }, true);
  $('#logs').onclick = () => cur && cur.kind === 'bag' ? close() : open('bag');
  // план посёлка внизу слева: язычок прячет его за край экрана и достаёт обратно
  $('#mapt').onclick = () => { const c = $('#map').classList.toggle('mini'); localStorage.setItem('zadvorki-map', c ? '0' : '1'); };
  if (localStorage.getItem('zadvorki-map') === '0' || (localStorage.getItem('zadvorki-map') == null && innerWidth < 700)) $('#map').classList.add('mini');
  $('#mapb').addEventListener('click', e => { if (e.target.closest('[data-pit]')) return A.focusPit(); if (e.target.closest('[data-fest]')) return A.focusFest(); if (e.target.closest('[data-ship]')) return A.shipGo(); if (e.target.closest('[data-cafe]')) return A.cafeGo(); if (e.target.closest('[data-rail]')) return A.railGo(); if (e.target.closest('[data-market]')) return A.focusMarket(); if (e.target.closest('[data-fair]')) return A.focusFair(); { const f = e.target.closest('[data-fun]'); if (f) return A.focusFun(f.dataset.fun); } if (e.target.closest('[data-museum]')) return A.focusMuseum(); { const s = e.target.closest('[data-site]'); if (s) return A.focusSite(s.dataset.site); } const t = e.target.closest('[data-p]'); if (!t) return; const i = +t.dataset.p; A.focusPlot(i); open('plot', i); });
  $('#catalog').addEventListener('click', e => {
    const t = e.target.closest('[data-cat]'); if (t) { cat = lastCat[mode] = t.dataset.cat; renderCatalog(); return; }
    const c = e.target.closest('[data-buy]'); if (c && !c.classList.contains('lock')) A.startPlace(c.dataset.buy);
    const ed = e.target.closest('[data-edit]'); if (!ed) return;
    const [tool, v] = ed.dataset.edit.split(':');
    if (tool === 'undo') return A.edit.undoClear();
    A.edit.tool(tool === 'plot' ? { tool, kind: v } : tool === 'decor' ? { tool, type: v, r: 0 } : { tool });
  });
  bus.addEventListener('change', refresh); bus.addEventListener('change', mailCheck);
  bus.addEventListener('level', e => { toast(t('⭐ Новый уровень {}! Подарок {}', e.detail.lvl, coin(e.detail.bonus)), 'big'); renderCatalog(); });
  bus.addEventListener('skill', e => toast(`${SKILLS[e.detail.k].icon} ${t(SKILLS[e.detail.k].name)}: ${t('{} ур.', e.detail.lvl)}`, 'big'));
  bus.addEventListener('daily', e => toast(`${e.detail.k ? DAILY[e.detail.k].icon + ' ✔' : '🎁 ' + t('Задания дня')} +${coin(e.detail.coins)} · ⭐${e.detail.xp}`, 'big'));
  bus.addEventListener('goal', e => toast(t('✔ Цель выполнена: {} · +{}', t(e.detail.text), coin(e.detail.reward)), 'big'));
  bus.addEventListener('newbie', e => { skipAsk = 0; toast(`${e.detail.end ? '🎉' : '✔'} ${t(e.detail.end ? 'Вы освоились в посёлке!' : e.detail.s.text)} · +${coin(e.detail.coins)}`, 'big'); });
  if (S.nb != null) localStorage.setItem('zadvorki-seen', '1'); // новичка встречает сосед, а не длинная справка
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

// новичок: вместо целей — одно дело от соседа; кнопки, до которых не дошли, спрятаны
let skipAsk = 0;
function nbSkip() { if (Date.now() - skipAsk > 4000) { skipAsk = Date.now(); refresh(); setTimeout(() => { if (nbStep()) refresh(); }, 4100); return; } skipAsk = 0; act.nbSkip(); }
const NB_BTN = { build: ['#bbtn'], sad: ['#gbtn'], hero: ['#hbtn'], bag: ['#logs'], map: ['#map', '#mine'], orders: ['#obtn'], rest: ['#topb'] };
function nbButtons() {
  const s = nbStep();
  for (const [k, L] of Object.entries(NB_BTN)) for (const q of L) { const e = $(q), hot = !!s && OPENS[k] === s.k && k !== 'map' && k !== 'hero'; e.classList.toggle('nbh', !nbOpen(k)); e.disabled = !nbOpen(k); e.classList.toggle('nbnew', hot); }
}
const nbCard = s => { const g = A.nbGuide(); return `<button class="nbc" title="${t('Показать')}"><span class="nba">${g.icon}</span><span class="nbt"><small>${t(g.name)} · ${S.nb + 1}/${STEPS.length}</small>${s.icon} ${t(s.text)}</span><b>+${coin(s.coins)}</b></button><button class="nbs">${t(Date.now() - skipAsk < 4000 ? 'Точно пропустить?' : 'Пропустить')}</button>`; };

export function refresh() {
  $('#money').innerHTML = coin(S.coins);
  const bn = bagCount(); $('#logs').innerHTML = `🎒 ${bn}<small>/${bagCap()}</small>`; $('#logs').classList.toggle('full', bn >= bagCap());
  const L = level();
  $('#lv').textContent = '⭐ ' + L.lvl; $('#xb').style.width = (L.cur / L.need * 100) + '%'; $('#xt').textContent = `${L.cur}/${L.need}`;
  const G = goals(), nb = nbStep(); nbButtons(); $('#goal').classList.toggle('nb', !!nb);
  $('#goal').innerHTML = nb ? nbCard(nb) : `<small>${t('Цели')}</small>` + (G.map(g => `<p><span>${t(g.text)}${g.n > 1 ? ` ${Math.min(g.v(), g.n)}/${g.n}` : ''}</span><b>+${coin(g.reward)}</b></p>`).join('') || t('Все цели выполнены — улица ваша!'));
  $('#goal').insertAdjacentHTML('beforeend', '<div id="buffs"></div>'); buffTick();
  renderMap();
  $('#bbtn').classList.toggle('on', A.build() && (A.buildMode() === 'build' || A.buildMode() === 'home')); $('#gbtn').classList.toggle('on', A.build() && A.buildMode() === 'sad'); document.body.classList.toggle('building', A.build());
  $('#ebtn').classList.toggle('hide', !S.admin); $('#ebtn').classList.toggle('on', A.build() && A.buildMode() === 'edit');
  $('#hbtn').classList.toggle('on', cur?.kind === 'hero'); $('#obtn').classList.toggle('on', cur?.kind === 'orders');
  { const n = (S.ord?.list || []).filter(orderOk).length; $('#obn').textContent = n; $('#obn').classList.toggle('hide', !n); }
  if (A.build()) renderCatalog();
  if (cur) render();
}

// ---------- каталог ----------
let mode = 'build';
const lastCat = { build: 'garden', sad: 'orchard', edit: 'eplots', home: 'living' };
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
  if (mode === 'home') { // мебель для дома
    const L = level().lvl, picked = A.placing(), myF = [...new Set(S.mk || [])].filter(q => parseMy(q)?.furn); if (cat === 'my' && !myF.length) cat = 'living';
    setHTML($('#catalog .tabs'), FURN_CATS.filter(([k]) => k === 'my' ? myF.length : k !== 'won' || Object.keys(S.won || {}).length).map(([k, n, i]) => `<button data-cat="${k}" class="${k === cat ? 'on' : ''}">${i} ${t(n)}</button>`).join(''));
    if (cat === 'my') return setHTML($('#catalog .cards'), myF.map(q => { const d = parseMy(q), f = FURN[d.furn]; return `<div class="card ${picked === q ? 'on' : ''}" data-buy="${q}">${img(myIcon(q), d.icon, 'ci')}<div class="cn">${t(d.name)}</div><div class="cp">×${S.mk.filter(o => o === q).length}</div><div class="cs">${f.w}×${f.d}</div></div>`; }).join(''));
    setHTML($('#catalog .cards'), Object.entries(FURN).filter(([k, d]) => d.cat === cat && (!d.won || S.won?.[k])).map(([k, d]) => {
      const lock = L < d.lvl, poor = d.won ? wonLeft(k) < 1 : S.coins < d.price;
      return `<div class="card ${lock ? 'lock' : ''} ${poor && !lock ? 'poor' : ''} ${picked === k ? 'on' : ''}" data-buy="${k}">${img(furnIcon(k), d.icon, 'ci')}<div class="cn">${t(d.name)}</div><div class="cp">${d.won ? '×' + wonLeft(k) : lock ? t('🔒 {} ур.', d.lvl) : coin(d.price)}</div><div class="cs">${d.w}×${d.d}</div></div>`;
    }).join(''));
    return;
  }
  const L = level().lvl, picked = A.placing();
  setHTML($('#catalog .tabs'), CATS.filter(([k]) => MODE_CATS[mode].includes(k) && (k !== 'newyear' || holiday())).map(([k, n, i]) => `<button data-cat="${k}" class="${k === cat ? 'on' : ''}">${i} ${t(n)}</button>`).join(''));
  setHTML($('#catalog .cards'), Object.entries(ITEMS).filter(([k, d]) => d.cat === cat && k !== 'house' && (!d.pub || S.admin) && (!d.won || S.won?.[k])).map(([k, d]) => {
    const lock = L < d.lvl, poor = d.won ? wonLeft(k) < 1 : S.coins < d.price;
    return `<div class="card ${lock ? 'lock' : ''} ${poor && !lock ? 'poor' : ''} ${picked === k ? 'on' : ''}" data-buy="${k}" title="${t(d.desc)}">
      ${img(itemIcon(k), d.icon, 'ci')}<div class="cn">${t(d.name)}</div>
      <div class="cp">${d.won ? '×' + wonLeft(k) : lock ? t('🔒 {} ур.', d.lvl) : coin(d.price)}</div>
      <div class="cs">${d.w}×${d.d}${d.uyut ? ` · ${t('уют')} +${d.uyut}` : d.prod ? ` · ${d.prod.icon} ${d.prod.coins}` : ''}</div></div>`;
  }).join(''));
}
export function seedBar(c) {
  $('#seedbar').classList.toggle('hide', !c);
  if (c) $('#st').innerHTML = t('<b>{} {}</b> в руке — нажимайте на пустые грядки', CROPS[c].icon, t(CROPS[c].name));
}
export function placeBar(text, ok = null) {
  $('#placebar').classList.toggle('hide', !text); if (!text) return;
  if ($('#pt').innerHTML !== text) $('#pt').innerHTML = text;
  $('#pok').classList.toggle('hide', ok == null); $('#pok').disabled = !ok;
}

// ---------- окна ----------
let ftry = null; // {pi, style} — примеряемая ограда
// рейтинг игроков: вкладка 'lvl' | 'rich', данные с сервера (в песочнице — только вы)
let ttab = 'lvl', topData = null, topAt = 0;
function loadTop() {
  if (!net.on) { const me = { name: S.name || t('Вы'), lvl: level().lvl, coins: S.coins, me: true }; topData = { lvl: { list: [me], place: 1, total: 1 }, rich: { list: [me], place: 1, total: 1 } }; return; }
  if (Date.now() - topAt < 10e3) return; topAt = Date.now();
  top().then(j => { if (!j.error) { topData = j; if (cur?.kind === 'top') render(); } });
}
function topPanel() {
  const d = topData?.[ttab];
  let h = `<h2>🏆 ${t('Рейтинг')}</h2><div class="ptabs"><button data-a="ttab" data-v="lvl" class="${ttab === 'lvl' ? 'on' : ''}">⭐ ${t('Уровень')}</button><button data-a="ttab" data-v="rich" class="${ttab === 'rich' ? 'on' : ''}"><i class="mc g"></i> ${t('Богатство')}</button><button data-a="ttab" data-v="yard" class="${ttab === 'yard' ? 'on' : ''}">❤️ ${t('Дворы')}</button></div>`;
  if (ttab === 'yard') return h + `<div class="rks">${CHAT.yards().map((o, k) => `<div class="rk ${o.me ? 'me' : ''}"><b>${k < 3 ? ['🥇', '🥈', '🥉'][k] : k + 1}</b><span>${esc(o.name)}</span><em>❤️ ${o.n} ${o.me ? '' : `<button data-a="visit" data-v="${o.o}" class="mini">🏠</button>`}</em></div>`).join('')}</div>`;
  if (!d) return h + '<div class="rk">…</div>';
  h += `<div class="rks">${d.list.map((o, k) => `<div class="rk ${o.me ? 'me' : ''}"><b>${k < 3 ? ['🥇', '🥈', '🥉'][k] : k + 1}</b><span>${String(o.name).replace(/[<>&"]/g, '')}</span><em>${ttab === 'lvl' ? '⭐ ' + o.lvl : coin(o.coins)}</em></div>`).join('')}</div>`;
  if (d.place > d.list.length) h += `<div class="rk me"><b>${d.place}</b><span>${S.name || ME.login || ''}</span><em>${ttab === 'lvl' ? '⭐ ' + level().lvl : coin(S.coins)}</em></div>`;
  return h;
}
let ftab = 'bar', htab = 'inv', stab = 'buy', isel = null, iother = 'store';
// почта: вкладка, черновик письма и выбранный для вложения товар
let mtab = 'in', mailForm = { to: '', text: '', coins: '', n: '' }, mailAt = null, lastMail = null;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const when = ms => new Date(ms).toLocaleString(LANG === 'en' ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function attGrid(b, mailAt = mailAtNow(), a = 'matt') { // ячейки, из которых можно вложить товар в письмо
  return `<div class="inv ${b !== 'bag' ? 'big' : ''}">${(box(b) || []).map((x, i) => x ? `<button class="cell f ${mailAt && mailAt.b === b && mailAt.i === i ? 'on' : ''}" data-a="${a}" data-mb="${b}" data-v="${i}" title="${t(goodsInfo(x.k).name)}"><span>${goodsInfo(x.k).icon}</span><b>${x.n}</b></button>` : '<div class="cell"></div>').join('')}</div>`;
}
const mailAtNow = () => mailAt;
// ---------- рынок ----------
let ktab = 'buy', kf = '', kat = null, kform = { n: '', p: '' }, klots = null, kAt = 0, kbusy = false, lastSold = null;
function kload() { kAt = Date.now(); market('list').then(kgot); }
function kgot(j) { if (j.lots) klots = j.lots; if (cur?.kind === 'market') render(); return j; }
const knum = () => { const x = kat && box(kat.b)?.[kat.i]; return x ? { x, n: Math.max(1, Math.min(x.n, Math.floor(+kform.n || x.n))), p: Math.max(0, Math.min(1e6, Math.floor(+kform.p || 0))) } : null; };
const ktotal = q => `+${coin(q.n * q.p - feeOf(q.n * q.p))}`;
function ksum() { const q = knum(), e = $('#ks'); if (q && e) { e.innerHTML = ktotal(q); e.closest('button').disabled = !q.p; } }
// общая стройка: сколько собрано, что принести, кто помогал
// что делают в готовой организации
function orgPanel(k) {
  if (k === 'fire') { const f = fireNow(), n = NEIGHBORS[f.w]; return f.on ? `<div class="film on"><span>🔥</span><b>${t(n.name)}</b><em>💧 ${f.n}/${FIRE_NEED} · ${fmt((f.to - now()) / 1000)}</em><i>🎁 ${coin(FIRE_THANKS)}</i></div><button class="ok big" data-a="firego">🚒 ${t('На выезд')}</button>` : `<div class="film"><span>🚒</span><b>${t('Всё спокойно')}</b><em>${t('Выездов')}: ${S.frn || 0}</em></div>`; }
  if (k === 'hospital') { const P = patientNow(), n = NEIGHBORS[P.w], can = P.need.every(([q, m]) => haveGoods(q) >= m); return `<div class="film"><span>${P.ok ? '😊' : P.ill[1]}</span><b>${t(n.name)}</b><em>${P.ok ? '✔ ' + t('Здоров') : t(P.ill[0])}</em></div>` + (P.ok ? '' : `<div class="list">${P.need.map(([q, m]) => { const g = goodsInfo(q), h = haveGoods(q); return `<div class="line sneed ${h >= m ? 'full' : ''}"><span class="gic">${g.icon}</span><div><b>${t(g.name)}</b></div><span class="ab">${Math.min(h, m)}/${m}</span></div>`; }).join('')}</div><button class="ok big" data-a="heal" ${can ? '' : 'disabled'}>🌿 ${t('Вылечить')}</button>`); }
  if (k === 'beacon') { const n = isNight(now()); return `<div class="film ${n ? 'on' : ''}"><span class="gic">${goodsInfo('catfish').icon}</span><b>${t('Сом')}</b><em>${n ? '🌙 ' + t('Клюёт сейчас') : '☀️ ' + t('Клюёт ночью')}</em>${S.rec?.catfish ? `<i>⚖️ ${kgs(S.rec.catfish)}</i>` : ''}</div>`; }
  if (k === 'school') { const no = S.ls === today(); return `<div class="orgs">${Object.entries(SKILLS).map(([q, s]) => { const o = skillOf(S.skills?.[q]); return `<button data-a="lesson" data-v="${q}" ${no ? 'disabled' : ''}><span class="li">${s.icon}</span><b>${t(s.name)}</b><i>${o.lvl}</i><div class="pb"><div style="width:${o.cur / o.need * 100}%"></div></div></button>`; }).join('')}</div>${no ? `<div class="ab">✔ ${t('Урок на сегодня пройден')}</div>` : ''}`; }
  if (k === 'club') { const F = filmNow(), by = showBy(), me = by.includes('u' + (net.uid || 1)), n = isNight(now()), B = BUFFS[F[2]]; return `<div class="film ${n ? 'on' : ''}"><span>${F[1]}</span><b>${t(F[0])}</b><em>${B.icon} ${B.text} · ${Math.min(30, 10 + (by.length - me) * 5)} ${t('мин')}</em><i>🎟️ ${by.length}</i></div><button class="ok big" data-a="cshow" ${n && !me ? '' : 'disabled'}>${me ? '✔' : n ? '🎬 ' + t('Смотреть') : '🌙 21:00'}</button>`; }
  if (k === 'bank') { const c = depNow(), room = Math.max(0, DEP_MAX - c), have = Math.floor(S.coins), d = S.dep ? Math.min(DEP_DAYS, (now() - S.dep.t) / 864e5) : 0, L = [...new Set([100, 1000, 5000, Math.min(room, have)])].filter(q => q > 0 && q <= Math.min(room, have)).sort((a, b) => a - b).slice(0, 4);
    return `<div class="safe"><b>${coin(c)}</b><div class="pb"><div style="width:${d / DEP_DAYS * 100}%"></div></div></div><div class="row">${L.map(q => `<button data-a="bput" data-v="${q}">+${coin(q)}</button>`).join('')}</div>${c ? `<button class="ok big" data-a="btake">${t('Забрать')} · ${coin(c)}</button>` : ''}`; }
  return '';
}
function sitePanel(k) {
  const P = PROJECTS[k], T = S.town?.[k] || { have: {}, by: {} }, f = siteFrac(k), who = Object.entries(T.by).sort((a, b) => b[1] - a[1]).slice(0, 8), me = 'u' + (net.uid || 1);
  let h = `<h2>${P.icon} ${t(P.name)}</h2><div class="sbon">${t(P.bonus)}</div>`;
  if (T.done) h += `<div class="state okk">✔ ${t('Построено')} · ${when(T.done)}</div>` + orgPanel(k);
  else {
    h += `<div class="sbig"><div class="pb"><div style="width:${f * 100}%"></div></div><b>${Math.floor(f * 100)}%</b></div><div class="list">`;
    for (const [g, n] of P.need) {
      if (g === 'work') { const got = T.have.work || 0, L = workLeft(); h += `<div class="line sneed ${got >= n ? 'full' : ''}"><span class="gic">🔨</span><div><b>${t('Работа руками')}</b> <small>${got}/${n}</small><div class="pb"><div style="width:${got / n * 100}%"></div></div></div>${got >= n ? '<span class="ab">✔</span>' : `<span class="gbt"><button data-a="swork" ${L ? '' : 'disabled'}>${t('Строить')} · ${L}</button></span>`}</div>`; continue; }
      const coins = g === 'coins', G = coins ? { icon: '<i class="mc s"></i>', name: 'Серебро' } : goodsInfo(g), got = T.have[g] || 0, have = coins ? Math.floor(S.coins) : haveGoods(g), max = Math.min(n - got, have), st = coins ? [100, 1000] : [1, 10];
      const opts = [...new Set([...st.filter(q => q < max), max])].filter(q => q > 0);
      h += `<div class="line sneed ${got >= n ? 'full' : ''}"><span class="gic">${G.icon}</span><div><b>${t(G.name)}</b> <small>${got}/${n}</small><div class="pb"><div style="width:${got / n * 100}%"></div></div></div>${got >= n ? '<span class="ab">✔</span>' : `<span class="gbt">${opts.length ? opts.map(q => `<button data-a="sgive" data-v="${g}" data-n="${q}">+${q}</button>`).join('') : '<button disabled>+1</button>'}</span>`}</div>`;
    }
    h += `</div><div class="ab">🎁 ${coin(SITE_THANKS)} ${t('каждому помощнику')}</div>`;
  }
  if (who.length) h += `<h3>${t('Помощники')}</h3><div class="rks">${who.map(([id, v], i) => `<div class="rk ${id === me ? 'me' : ''}"><b>${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</b><span>${esc(id === me ? S.name || ME.login || t('Вы') : S.names?.[id] || '…')}</span><em>${coin(v)}</em></div>`).join('')}</div>`;
  return h;
}
// погода: сейчас, что она даёт, и что будет дальше
// задания дня: три дела, награда за каждое и подарок за все
function dailyPanel() {
  const D = daily(), L = level().lvl, p = dailyPay(L), a = dailyGift(L), left = 864e5 - (now() + 108e5) % 864e5, pay = q => `${coin(q.coins)} · ⭐${q.xp}`;
  return `<h2>📅 ${t('Задания дня')}</h2><div class="list">` + D.k.map(([k, n], j) => { const ok = D.got.includes(j), v = ok ? n : dailyHave(D, j); return `<div class="line"><span class="li">${DAILY[k].icon}</span><div><b>${t(DAILY[k].text)}</b><div class="pb"><div style="width:${v / n * 100}%"></div></div><div class="ab">${pay(p)}</div></div><span class="ab ${ok ? 'okk' : ''}">${ok ? '✔' : `${v}/${n}`}</span></div>`; }).join('')
    + `</div><div class="ogift"><div class="dots">${D.k.map((_, j) => `<i class="${j < D.got.length ? 'on' : ''}"></i>`).join('')}</div>🎁 ${pay(a)}</div><div class="ab">⏳ ${fmt(left / 1000)}</div>${festCal()}`;
}
function skyPanel() {
  const n = now(), k = weatherAt(n), B = [], pc = Math.round((WET - 1) * 100);
  if (WEATHER[k].wet) B.push(`🌱 ${t('Грядки и деревья растут на {}% быстрее', pc)}`); if (WEATHER[k].fish || isNight(n)) B.push(`🎣 ${t('Чаще клюёт крупная рыба')}`);
  B.push(`🌲 ${wildKinds(n).map(q => `<span title="${t(RES[q].name)}">${RES[q].icon}</span>`).join(' ')}`); // что сейчас в лесу
  let h = `<h2>${iconAt(n)} ${t(WEATHER[k].name)} · ${clockAt(n)}</h2>${B.map(b => `<div class="sbon">${b}</div>`).join('')}<div class="fcast">`;
  for (let i = 0; i < 6; i++) { const s = slotOf(n) + i, at = i ? s * SLOT : n, w = WEATHER[weatherOf(s)]; h += `<div class="${i ? '' : 'on'}" title="${t(w.name)}"><small>${i ? clockAt(at) : t('сейчас')}</small><b>${iconAt(at)}</b><small>${i ? '+' + Math.max(1, Math.round((at - n) / 60e3)) + ' ' + t('мин') : ''}</small>${w.wet ? '<i>🌱</i>' : w.fish || isNight(at) ? '<i>🎣</i>' : '<i></i>'}</div>`; }
  return h + '</div>';
}
// ---------- ярмарка: конкурсы и лавка ----------
let fcat = 'harvest', fdata = null, fAt = 0, fbusy = false;
const fload = () => { fAt = Date.now(); fair('list').then(fgot); };
function fgot(j) { if (j.fair) fdata = j.fair; if (cur?.kind === 'fair') render(); return j; }
const fscore = (c, s) => CONTESTS[c].kg ? `${String(s).replace('.', LANG === 'en' ? '.' : ',')} ${t('кг')}` : s;
// ---------- зима: подарки за снежинки, наряд снеговика ----------
function winterPanel() {
  const w = A.winter(), top = PRIZES.at(-1)[0], G = k => WEAR[k] || PETS[k] || FURN[k];
  return `<h2>❄️ ${w.f}</h2><div class="wday"><span>⛸️ ${popc(w.sk)}/${FLAKES}</span><span>🛷 ${w.sl}/${RIDES}</span><span>⚪ ${w.sb}/${BALLS}</span></div>
    <div class="wpr">${PRIZES.map(([n, kind, k]) => { const ok = w.f >= n; return `<div class="${ok ? 'ok' : ''}" title="${t(G(k).name)}">${kind === 'pet' ? img(petIcon(k), G(k).icon, 'li') : kind === 'won' ? img(furnIcon(k), G(k).icon, 'li') : `<span class="li" ${''}>${G(k).icon}</span>`}<b>${t(G(k).name)}</b><i>${ok ? '✔' : `❄️ ${n}`}</i></div>`; }).join('')}</div><div class="pb"><div style="width:${Math.min(100, w.f / top * 100)}%"></div></div>`;
}
const popc = n => { let c = 0; for (; n; n &= n - 1) c++; return c; };
// друг-житель: сердечки, просьба, подарок, награды
export const friendOn = () => cur?.kind === 'friend' ? cur.ex : null;
let frTip = false;
const hearts = p => { const l = heartsOf(p); return `<span class="hrt">${HEARTS.map((_, i) => `<i style="--f:${i < l ? 100 : i === l ? Math.round(heartFill(p) * 100) : 0}%">❤</i>`).join('')}</span>`; };
function friendPanel(id) {
  const P = PALS[id], f = pal(id), l = heartsOf(f.p), d = friendDay(), at = A.friendAt(id), near = at === 'near', nm = NEIGHBORS.find(n => n.id === id).name;
  let h = `<h2>${P.icon} ${t(nm)}</h2>${hearts(f.p)}<div class="guest">${near ? `<button data-a="emo" data-v="wave" title="${t('Помахать')}">👋</button>${holiday() ? `<button data-a="frsnow" title="${t('Снежок')}">⚪</button>` : ''}${S.tr?.m && !S.tr.m.h && l >= 1 && mapLeft(S.tr.m).length > 1 ? `<button data-a="trhint" title="${t('Карта сокровищ')}">🗺️ 💡</button>` : ''}` : at === 'out' ? `<button data-a="frgo">🚶 ${t('Подойти')}</button>` : `<span class="ab">${at === 'sleep' ? '😴' : '🏠'} ${t('Сейчас не на улице')}</span>`}</div>`;
  const W = [['🪙', 1], ['🤫', 1], ['🖼️', 1], [goodsInfo(P.box[0]).icon, f.b !== d], ['💧', f.w !== d]], T = ['Монеты', 'Секрет', 'Фото', 'Гостинец', 'Полить грядки'];
  h += `<div class="frw">${W.map(([ic, on], i) => { const ok = i < l, act = ok && on && (i === 1 || i > 2 && near); return `<button ${act ? `data-a="frw" data-v="${i}"` : 'disabled'} class="${ok ? 'ok' : ''} ${act && i > 2 ? 'new' : ''}" title="${t(T[i])}"><span>${i === 2 && ok ? img(furnIcon('ph_' + id), ic, 'fi') : ic}</span><i>${ok ? i > 2 && !on ? '⏳' : '✔' : i + 1 + '❤'}</i></button>`; }).join('')}</div>`;
  if (frTip && l >= 2) h += `<div class="state">🤫 ${t(P.tip)}</div>`;
  if (f.q) { const g = goodsInfo(f.q.k), hv = haveGoods(f.q.k), ok = hv >= f.q.n; h += `<div class="line ord"><span class="gic">${g.icon}</span><div><b>${t(g.name)}</b><div class="ond"><span class="${ok ? 'got' : 'lack'}">${Math.min(hv, f.q.n)}/${f.q.n}</span></div><div class="ab">${coin(f.q.c)} · ❤</div></div><button data-a="frask" class="ok" ${ok && near ? '' : 'disabled'}>${t('Отдать')}</button></div>`; }
  if (f.g === d) return h + `<h3>🎁 ✔</h3>`; if (!near) return h;
  const G = {}; for (const a of [S.store, S.bag]) for (const x of a) if (x) G[x.k] = (G[x.k] || 0) + x.n;
  return h + `<h3>🎁 ${t('Подарить')}</h3><div class="inv big frg">${Object.entries(G).map(([k, n]) => { const g = goodsInfo(k), q = f.k?.[k]; return `<button class="cell f" data-a="frgift" data-v="${k}" title="${t(g.name)}"><span>${g.icon}</span><b>${n}</b>${q != null ? `<em>${TASTE[q]}</em>` : ''}</button>`; }).join('')}</div>`;
}
const friendList = () => `<div class="list frl">${NEIGHBORS.map(n => { const f = pal(n.id), at = A.friendAt(n.id), d = friendDay(); return `<button class="line" data-a="friend" data-v="${n.id}"><span class="face">${PALS[n.id].icon}</span><div><b>${t(n.name)}</b>${hearts(f.p)}</div><span class="ab">${f.g === d ? '' : '🎁'}${f.q ? goodsInfo(f.q.k).icon : ''} ${at === 'sleep' ? '😴' : at === 'home' ? '🏠' : ''}</span></button>`; }).join('')}</div>`;
// теплоход: три груза, заморские товары, подарки за погрузки
const prize = (n, kind, k, have, ic) => { const G = WEAR[k] || PETS[k] || FURN[k], ok = have >= n; return `<div class="${ok ? 'ok' : ''}">${kind === 'pet' ? img(petIcon(k), G.icon, 'li') : kind === 'won' ? img(furnIcon(k), G.icon, 'li') : `<span class="li">${G.icon}</span>`}<b>${t(G.name)}</b><i>${ok ? '✔' : `${ic} ${n}`}</i></div>`; };
// велосипед: цвет сначала примеряют, тележка меняется на большую
let btry = null;
function bikePanel() {
  const b = S.bk, c = btry || b?.c || 'red', L = level().lvl, nx = CARTS[(b?.t || 0) + 1], pay = (n, l, a, x = '') => L < l ? `<span class="ab">${t('🔒 {} ур.', l)}</span>` : `<button data-a="${a}" ${x} class="ok" ${S.coins < n ? 'disabled' : ''}>${coin(n)}</button>`;
  return `<div class="bkp">${img(bikeIcon(c, b?.t || 0), '🚲', 'bki')}</div><div class="wday"><span>💨 ×${String(BIKE.speed).replace('.', LANG === 'en' ? '.' : ',')}</span><span>🎒 +${CARTS[b?.t]?.add || 0}</span></div>
    <div class="sw bks">${Object.entries(BIKE_COLORS).map(([k, v]) => `<button data-a="bktry" data-v="${k}" style="background:${v}" class="${c === k ? 'on' : ''}"></button>`).join('')}</div>`
    + (!b ? `<div class="row">${pay(BIKE.price, BIKE.lvl, 'bkbuy')}</div>` : (c !== b.c ? `<div class="row"><button data-a="bkok" class="ok" ${S.coins < BIKE.paint ? 'disabled' : ''}>${t('ОК')} · ${coin(BIKE.paint)}</button><button data-a="bkno" class="ghost">${t('Отмена')}</button></div>` : '')
      + (nx ? `<div class="goods"><div class="good"><span class="gic">${img(bikeIcon(c, b.t + 1), '🛒', 'fi')}</span><b>${t(nx.name)}<br><small>🎒 +${nx.add}</small></b>${pay(nx.price, nx.lvl, 'bkcart')}</div></div>` : ''));
}
function festPanel() {
  const n = now(), F = festAt(n); if (!F) return `<h2>🎉 ${t('Праздники')}</h2>${festCal()}`; const X = FESTS[F.k], e = festNow(), got = popc(e.h), left = Math.ceil((F.end - n) / 864e5);
  const row = (ic, name, v, m, a, tt) => `<div class="line"><span class="li">${ic}</span><div><b>${t(name)}</b><div class="pb"><div style="width:${v / m * 100}%"></div></div></div>${v >= m ? '<span class="ab okk">✔</span>' : `<span class="ab">${v}/${m}</span><button data-a="${a}" data-v="${tt}">🚶</button>`}</div>`;
  return `<h2>${X.icon} ${t(X.name)}</h2><div class="wday"><span>⏳ ${left} ${t('дн.')}</span><span>${X.icon} ${e.n}</span></div><div class="list">${row(...X.find, got, FINDS, 'fslook', 1)}${row(...X.fun, e.f, FUNS, 'fsgo', 'fun')}${row(RES[X.treat].icon, RES[X.treat].name, e.t, 1, 'fsgo', 'treat')}</div>
    <div class="wpr tr3 fsw">${X.prizes.map(([q, kind, k]) => prize(q, kind, k, e.n, X.icon)).join('')}</div>${festCal()}`;
}
// календарь праздников на год вперёд
function festCal() {
  const n = now(), D = ms => new Date(ms + 432e5).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short', timeZone: 'Europe/Moscow' }).replace('.', '');
  return `<div class="fcal">${festNext(n).map(f => { const X = FESTS[f.k] || { icon: '🎄', name: 'Новый год' }, on = f.from <= n; return `<div class="${on ? 'on' : ''}"><b>${X.icon}</b><span>${t(X.name)}</span><i>${D(f.from)} – ${D(f.to)}</i></div>`; }).join('')}</div>`;
}
function shipPanel() {
  const n = now(), on = docked(n), H = S.sh, my = on && H?.v === voyage(n) ? H : null; let h = `<h2>⛴️ ${t('Теплоход')}</h2><div class="wday"><span>${on ? '⚓' : '🌊'} ${fmt((on ? shipLeft(n) : shipWait(n)) / 1000)}</span><span>📦 ${H?.n || 0}</span></div>`;
  if (my) {
    h += `<div class="goods lots">${my.o.map((o, j) => { const g = goodsInfo(o.k), full = o.f >= o.n, q = Math.min(o.n - o.f, haveGoods(o.k)); return `<div class="good shc ${full ? 'full' : ''}"><span class="gic">${g.icon}</span><div class="lt"><b>${t(g.name)}</b><div class="pb"><div style="width:${o.f / o.n * 100}%"></div></div><small>${o.f}/${o.n} · 🏠 ${haveGoods(o.k)}</small></div><em>${coin(o.c * o.n + cargoBonus(o))}</em>${full ? '<span class="ab okk">✔</span>' : `<span class="gbt"><button data-a="shload" data-v="${j}" title="${t('Погрузить')}" ${q ? '' : 'disabled'}>📦 ${q || ''}</button></span>`}</div>`; }).join('')}</div>`;
    const G = shipGoods(my.v), [kind, tk, tp] = G.thing, W = WEAR[tk] || FURN[tk], got = my.b[tk] || kind === 'wear' && S.owned.includes(tk);
    h += `<div class="goods lots">${G.goods.map(([k, p, m]) => { const g = goodsInfo(k), left = m - (my.b[k] || 0); return `<div class="good"><span class="gic">${g.icon}<i>${left}</i></span><div class="lt"><b>${t(g.name)}</b><small>❤️</small></div><em>${coin(p)}</em>${left ? `<span class="gbt">${[...new Set([1, left])].map(q => `<button data-a="shbuy" data-v="${k}" data-n="${q}" title="${p * q}" ${S.coins < p * q ? 'disabled' : ''}>×${q}</button>`).join('')}</span>` : '<span class="ab okk">✔</span>'}</div>`; }).join('')}
      <div class="good"><span class="gic">${kind === 'won' ? img(furnIcon(tk), W.icon, 'fi') : W.icon}</span><div class="lt"><b>${t(W.name)}</b></div><em>${coin(tp)}</em>${got ? '<span class="ab okk">✔</span>' : `<span class="gbt"><button data-a="shbuy" data-v="${tk}" data-n="1" ${S.coins < tp ? 'disabled' : ''}>×1</button></span>`}</div></div>`;
  }
  return h + `<div class="wpr tr3">${SHIP_PRIZES.map(([q, kind, k]) => prize(q, kind, k, H?.n || 0, '📦')).join('')}</div>`;
}
// ---------- своё: конструктор одежды и мебели ----------
let ctab = 'rec', MD = {}; // вкладка станка; что выбрано у каждого станка: { k, a, b, p }
const mdOf = at => MD[at] ??= { k: Object.keys(MAKE).find(k => MAKE[k].at === at), a: 2, b: 0, p: 3 };
// узор в SVG: определение для <defs>; s — масштаб
function svgPat(id, p, c, s = 1) {
  const y = c === '#edc043' ? '#c8402f' : '#edc043', fl = (x, y0) => [0, 1, 2, 3, 4].map(i => `<circle cx="${(x + Math.sin(i * 1.257) * 3).toFixed(1)}" cy="${(y0 + Math.cos(i * 1.257) * 3).toFixed(1)}" r="2.3" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y0}" r="2" fill="${y}"/>`, ht = (x, y0) => `<path d="M${x} ${y0 + 4.5}l-4.500-4.500a2.600 2.600 0 0 1 4.500-3.200a2.600 2.600 0 0 1 4.500 3.200z" fill="${c}"/>`;
  const [w, h, d] = { stripes: [10, 11, `<path d="M0 3h10" stroke="${c}" stroke-width="4.500"/>`], check: [15, 15, `<path d="M0 5h15M5 0v15" stroke="${c}" stroke-width="3.500" opacity=".85"/>`], dots: [14, 14, `<circle cx="4" cy="4" r="2.500" fill="${c}"/><circle cx="11" cy="11" r="2.500" fill="${c}"/>`], flowers: [22, 22, fl(6, 6) + fl(17, 17)], hearts: [20, 20, ht(5.5, 5) + ht(15, 15)], zigzag: [12, 12, `<path d="M0 9l6-6 6 6" fill="none" stroke="${c}" stroke-width="3"/>`] }[p] || [9, 9, ''];
  return `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="scale(${s})">${d}</pattern>`;
}
function myPanel(it) {
  const D = mdOf(it.type), M = MAKE[D.k], id = dyeId(D.k, D.a, D.b, D.p), I = parseMy(id), ok = !it.job && M.need.every(([k, n]) => haveGoods(k) >= n), W = wishNow(), w = W && parseMy(W);
  const sw = (key, v) => `<div class="mysw">${DYES.map((c, i) => `<button data-a="mdset" data-v="${key}.${i}" class="${v === i ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div>`;
  let h = `<div class="myk">${Object.entries(MAKE).filter(([, m]) => m.at === it.type).map(([k, m]) => `<button data-a="mdkind" data-v="${k}" class="${k === D.k ? 'on' : ''}" title="${t(m.name)}">${img(myIcon(dyeId(k, D.a, D.b, D.p)), m.icon, 'fi')}</button>`).join('')}</div>
    <div class="mypv">${img(myIcon(id, S.wear), M.icon, 'mybig')}<b>${t(M.name)}</b><em>${coin(myWorth(I))}</em></div>${sw('a', D.a)}${sw('b', D.b)}`;
  if (M.pat) h += `<div class="mypt">${PATS.map((p, i) => `<button data-a="mdset" data-v="p.${i}" class="${D.p === i ? 'on' : ''}"><svg viewBox="0 0 40 26"><defs>${svgPat('sw' + i, p, DYES[D.b], .8)}</defs><rect width="40" height="26" fill="${DYES[D.a]}"/><rect width="40" height="26" fill="url(#sw${i})"/></svg></button>`).join('')}</div>`;
  h += `<button class="ok big" data-a="mymake" data-v="${id}" ${ok ? '' : 'disabled'}>${it.type === 'loom' ? '🧵 ' + t('Сшить') : '🔨 ' + t('Собрать')} · ${M.need.map(([k, n]) => `${goodsInfo(k).icon} ${Math.min(haveGoods(k), n)}/${n}`).join(' ')} · ${fmt(craftTime(M, it.type))}</button>`;
  if (w) h += `<button class="mywish" data-a="mywish" data-v="${W}" ${w.at === it.type ? '' : 'disabled'} title="${t('Заказ дня')}">⭐ ${img(myIcon(W), w.icon, 'fi')}<b>${t(w.name)}</b><em>${coin(Math.round(myWorth(w) * 1.6))}</em></button>`;
  const L = (S.mk || []).map((q, i) => [q, i, parseMy(q)]).filter(q => q[2]?.at === it.type);
  if (L.length) h += `<div class="goods lots mygd">${L.map(([q, i, d]) => { const on = d.slot && S.wear[d.slot] === q, m = W ? wishMul(W, d) : 1; return `<div class="good ${m > 1 ? 'hot' : ''}"><span class="gic">${img(myIcon(q), d.icon, 'fi')}</span><div class="lt"><b>${t(d.name)}</b></div><span class="gbt">${d.slot ? on ? '<span class="ab okk">✔</span>' : `<button data-a="wear" data-v="${q}">${t('Надеть')}</button>` : `<button data-a="myput" data-v="${q}">${t('Поставить')}</button>`}<button class="ghost" data-a="mysell" data-v="${i}">${coin(Math.round(myWorth(d) * m))}</button></span></div>`; }).join('')}</div>`;
  return h;
}
// станция: билет в городок, свои вагоны, что сегодня в цене, подарки за рейсы
let rsel = null; // вагон, для которого выбирают товар
const railStock = () => { const M = new Map(); for (const a of [S.store, S.bag]) for (const x of a) if (x) { const q = M.get(x.k) || { k: x.k, n: 0, c: 0 }; q.n += x.n; q.c += x.c; M.set(x.k, q); } return [...M.values()]; };
function railPanel() {
  const n = now(), on = atStation(n), L = railNow(), hot = railHot(), T = s => fmt(Math.max(0, s) / 1000);
  let h = `<h2>🚂 ${t('Железная дорога')}</h2><div class="wday"><span>${on ? '🚉' : '🛤️'} ${T(on ? trainLeft(n) : trainWait(n))}</span><span>📦 ${L.n}</span></div>
    <button class="ok big" data-a="rltrip" ${on && S.coins >= TICKET ? '' : 'disabled'}>🎟️ ${t('В городок')} · ${coin(TICKET)}</button><div class="goods lots rlw">`;
  for (let j = 0; j < WAGONS.length; j++) {
    const lv = L.m[j], w = L.w[j], cap = CAPS[lv];
    if (lv == null) { if (j === L.m.length) h += `<div class="good shc"><span class="gic">🚃</span><div class="lt"><b>${t('Вагон')} ${j + 1}</b><small>📦 ${CAPS[0]}</small></div><span class="gbt"><button class="ok" data-a="rlwag" data-v="${j}" ${S.coins < WAGONS[j] ? 'disabled' : ''}>${coin(WAGONS[j])}</button></span></div>`; continue; }
    const up = CAPS[lv + 1], back = w && n >= backAt(w.r), g = w && goodsInfo(w.k), here = w && !back && nextRun(n) <= w.r;
    h += `<div class="good shc ${back ? 'full' : ''} ${rsel === j && !w ? 'on' : ''}"><span class="gic">${w ? g.icon : '🚃'}</span><div class="lt"><b>${w ? `${t(g.name)} ×${w.n}` : `${t('Вагон')} ${j + 1}`}</b>${w ? `<small>${back ? '💰' : here ? '🚉' : '🚂'} ${back ? '' : T(backAt(w.r) - n)}</small>` : `<small>📦 ${cap}</small>`}</div>
      <span class="gbt">${back ? `<button class="ok" data-a="rltake" data-v="${j}">+${coin(w.c)}</button>` : w ? `<span class="ab">${coin(w.c)}</span>` : `${up ? `<button data-a="rlwag" data-v="${j}" title="📦 ${cap} → ${up}" ${S.coins < CAP_COST[lv + 1] ? 'disabled' : ''}>⬆️ ${coin(CAP_COST[lv + 1])}</button>` : ''}<button class="ok" data-a="rlsel" data-v="${j}" title="${t('Погрузить')}">📦</button>`}</span></div>`;
  }
  h += '</div>'; if (rsel != null && (L.m[rsel] == null || L.w[rsel])) rsel = null;
  if (rsel != null) {
    const cap = CAPS[L.m[rsel]], G = railStock().sort((a, b) => hot.includes(b.k) - hot.includes(a.k) || b.c - a.c);
    h += `<div class="goods lots rlg">${G.map(q => { const g = goodsInfo(q.k), m = Math.min(cap, q.n), H = hot.includes(q.k), c = k => coin(Math.max(1, Math.round(q.c / q.n * k * (H ? HOT : MULT)))); return `<div class="good ${H ? 'hot' : ''}"><span class="gic">${g.icon}<i>${q.n}</i></span><div class="lt"><b>${t(g.name)}</b>${H ? '<small>🔥</small>' : ''}</div><span class="gbt">${[...new Set([Math.ceil(m / 2), m])].map(k => `<button data-a="rlload" data-v="${q.k}" data-n="${k}">×${k}<br>${c(k)}</button>`).join('')}</span></div>`; }).join('') || `<div class="good"><b>${t('Пока не хватает товара')}</b></div>`}</div>`;
  } else h += `<div class="wday rlh"><span>🔥 ${hot.map(k => { const g = goodsInfo(k); return `<span title="${t(g.name)}">${g.icon}</span>`; }).join(' ')} ×${HOT}</span></div>`;
  return h + `<div class="wpr tr3">${RAIL_PRIZES.map(([q, kind, k]) => prize(q, kind, k, L.n, '📦')).join('')}</div>`;
}
function townPanel(s) {
  const n = now(), L = railNow(), b = L.d === Math.floor(n / WDAY) ? L.b : {};
  return `<h2>${SHOPS[s].icon} ${t(SHOPS[s].name)}</h2><div class="goods lots">${shopGoods(s, n).map(([kind, k, p, m]) => { const g = kind === 'res' ? goodsInfo(k) : FURN[k] || ITEMS[k], left = m - (b[k] || 0), I = kind === 'res' ? g.icon : img(FURN[k] ? furnIcon(k) : itemIcon(k), g.icon, 'fi');
    return `<div class="good"><span class="gic">${I}${kind === 'res' ? `<i>${left}</i>` : ''}</span><div class="lt"><b>${t(g.name)}</b>${kind === 'res' ? '<small>❤️</small>' : ''}</div><em>${coin(p)}</em>${left > 0 ? `<span class="gbt">${[...new Set([1, left])].map(q => `<button data-a="twbuy" data-v="${k}" data-n="${q}" ${S.coins < p * q ? 'disabled' : ''}>×${q}</button>`).join('')}</span>` : '<span class="ab okk">✔</span>'}</div>`; }).join('')}</div>`;
}
// дорога за окном вагона: cb — когда экран закрыт; back — едем обратно
export function ride(cb, back) {
  if (document.getElementById('ride')) return; const d = document.createElement('div'); d.id = 'ride'; if (back) d.className = 'back';
  const svg = (w, h, s) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${s}</svg>`)}")`, tree = (x, y, s, c) => `<path d="M${x} ${y - 90 * s}l${26 * s} ${46 * s}h${-12 * s}l${18 * s} ${34 * s}h${-64 * s}l${18 * s} ${-34 * s}h${-12 * s}z" fill="${c}"/><path d="M${x - 5 * s} ${y - 10 * s}h${10 * s}v${14 * s}h${-10 * s}z" fill="#6b4a30"/>`;
  const far = svg(900, 260, '<path d="M0 260V120Q120 30 260 110T520 90T760 120T900 120V260z" fill="#9fc6a6"/><path d="M0 260V170Q160 90 320 170T640 150T900 170V260z" fill="#84b46a"/><g fill="#fbf3e0"><path d="M330 178h34v-22h-34zM700 172h30v-20h-30z"/></g><g fill="#c0533f"><path d="M325 157l22-17 22 17zM695 153l20-15 20 15z"/></g>'), mid = svg(700, 240, `<path d="M0 240V200Q180 170 350 200T700 200V240z" fill="#6fa04a"/>${tree(90, 206, 1.2, '#3f7a44')}${tree(160, 204, .9, '#4c8a4e')}${tree(420, 206, 1.3, '#3a7040')}${tree(600, 206, 1, '#4c8a4e')}`), pole = svg(520, 420, '<path d="M250 0h12v420h-12z" fill="#7a5a3c"/><path d="M206 60h100v9H206z" fill="#7a5a3c"/><path d="M0 74Q130 110 256 66T520 74" fill="none" stroke="#3a3d40" stroke-width="2.500"/>');
  d.innerHTML = `<div class="rwin"><i class="r1"></i><i class="r2"></i><i class="r3"></i><b></b></div>`; document.body.appendChild(d); [far, mid, pole].forEach((u, i) => { d.querySelector('.r' + (i + 1)).style.backgroundImage = u; });
  requestAnimationFrame(() => d.classList.add('on')); setTimeout(() => cb(), 700); setTimeout(() => d.classList.remove('on'), 2900); setTimeout(() => d.remove(), 3400);
}
// карта сокровищ: старая бумага, посёлок чернилами, три креста
const PAPER = (() => {
  const I = '#7a5230', q = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }; let h = '';
  for (let i = 0; i < 150; i++) { const x = -119 + q(i) * 238, z = -86 + q(i + 500) * 204; if (Math.abs(x) < 101 && z > -58 && z < 66 || z > 80 && z < 99) continue; h += `<path d="M${x.toFixed(1)} ${z.toFixed(1)}l-2.4 5h4.8zM${x.toFixed(1)} ${(z + 5).toFixed(1)}v1.8" fill="none" stroke="${I}" stroke-width=".7" opacity=".55"/>`; }
  for (const z of ROADS) h += `<path d="M-120 ${z}H120" stroke="${I}" stroke-width="2.6" opacity=".45"/>`; for (const x of CROSSES) h += `<path d="M${x} ${ROADS[0]}V${ROADS.at(-1)}" stroke="${I}" stroke-width="2.6" opacity=".45"/>`;
  for (let i = 0; i < 2; i++) h += `<path d="M-122 ${RIVER.z0 + 2 + i * 4}${'q5 -3 10 0t10 0'.repeat(12)}" fill="none" stroke="#4a7a94" stroke-width="1.1"/>`; for (const x of BRIDGES) h += `<path d="M${x - 1.5} ${RIVER.z0 - 2}V${RIVER.z1 + 2}M${x + 1.5} ${RIVER.z0 - 2}V${RIVER.z1 + 2}" stroke="${I}" stroke-width="1"/>`;
  for (const p of PLOTS) if (!p.off) h += `<path d="M${p.x - 3} ${p.z + 3}v-4l3 -3l3 3v4z" fill="none" stroke="${I}" stroke-width=".8" opacity=".7"/>`;
  return h + `<g transform="translate(104 -72)" fill="none" stroke="${I}" stroke-width="1"><circle r="9"/><path d="M0 -13L2.5 0L0 13L-2.5 0Z" fill="${I}"/><path d="M-13 0H13"/></g>`;
})();
function treasurePanel() {
  const T = S.tr || { s: 0, n: 0, m: null }, m = T.m, G = k => WEAR[k] || PETS[k] || FURN[k], Q = [[-122, -90], [0, -90], [-122, 15], [0, 15]];
  let g = m ? `<rect x="-122" y="-90" width="244" height="210" fill="#ecd9ab"/>${PAPER}` : Q.map(([x, y], i) => i < T.s ? `<svg x="${x}" y="${y}" width="122" height="105" viewBox="${x} ${y} 122 105"><rect x="${x}" y="${y}" width="122" height="105" fill="#ecd9ab"/>${PAPER}</svg>` : `<text x="${x + 61}" y="${y + 66}" text-anchor="middle" font-size="36" fill="#0002" font-weight="900">?</text>`).join('') + '<path d="M0 -90q5 13 -1 26t2 26t-2 26t2 27t-2 26t2 26t-1 26t0 27M-122 15q15 5 30 0t31 1t30 -2t31 1t30 1t31 -2t30 1t31 0" fill="none" stroke="#8a6a44" stroke-width="1.4"/>';
  if (m) { m.c.forEach((s, j) => { const [x, z] = SPOTS[s], c = m.x[j]; g += c ? `<g opacity=".55"><path d="M${x - 5} ${z - 5}l10 10m0 -10l-10 10" stroke="#6d5a48" stroke-width="2.6"/><path d="M${x - 9} ${z}h18" stroke="#6d5a48" stroke-width="1.6"/></g>` : `<g class="trx" data-a="trgo" data-v="${j}"><circle cx="${x}" cy="${z}" r="14" fill="#c9362c22"/><path d="M${x - 6} ${z - 6}l12 12m0 -12l-12 12" stroke="#c9362c" stroke-width="4" stroke-linecap="round"/></g>`; }); const P = A.heroAt(); if (P) g += `<circle cx="${P.x}" cy="${P.z}" r="4" fill="#e0703a" stroke="#fff" stroke-width="1.6"/>`; }
  const pals = m && !m.h && mapLeft(m).length > 1 ? NEIGHBORS.filter(n => heartsOf(pal(n.id).p) >= 1) : [];
  return `<h2>🗺️ ${t('Карта сокровищ')}</h2><svg class="trm" viewBox="-122 -90 244 210">${g}</svg><div class="wday"><span>📜 ${Math.min(T.s, PARTS)}/${PARTS}</span><span>🧰 ${T.n}</span></div>${pals.length ? `<div class="kinds trp"><b>💡</b>${pals.map(n => `<button data-a="friend" data-v="${n.id}" title="${t(n.name)}">${PALS[n.id].icon}</button>`).join('')}</div>` : ''}
    <div class="wpr tr3">${TREASURE_PRIZES.map(([n, kind, k]) => { const ok = T.n >= n; return `<div class="${ok ? 'ok' : ''}">${kind === 'pet' ? img(petIcon(k), G(k).icon, 'li') : kind === 'won' ? img(furnIcon(k), G(k).icon, 'li') : `<span class="li">${G(k).icon}</span>`}<b>${t(G(k).name)}</b><i>${ok ? '✔' : `🧰 ${n}`}</i></div>`; }).join('')}</div>`;
}
function snowmanPanel(it) {
  const m = it.sm || [0, 0, 0], row = (j, L, f) => `<div class="kinds">${L.map((x, i) => `<button data-a="smd" data-v="${j}:${i}" class="${m[j] === i ? 'on' : ''}">${f(x)}</button>`).join('')}</div>`;
  return `<h2>⛄ ${t('Снеговик')}</h2>` + row(0, SM_HATS, x => x) + row(1, SM_SCARF, c => `<i class="smc" style="background:${c}"></i>`) + row(2, SM_FACES, x => x) + `<div class="guest"><button data-a="smove" class="ghost">⚙️</button></div>`;
}
// ---------- питомник и клумбы ----------
let flA = null, flB = null, flS = 'rose';
function bloomPanel(pi, it) { // клумба: высадить сорт со склада или выкопать
  const have = FLOWERS.filter(k => haveGoods(k) && k !== it.v), q = it.v && goodsInfo(it.v);
  return `<h2>${q ? q.icon : def(it).icon} ${t(q ? q.name : def(it).name)}</h2><div class="ab">🌿 ${t('Уют')} +${def(it).uyut + (it.v ? COLORS[partsOf(it.v).c][5] : 0)}</div>`
    + (have.length ? `<div class="inv big">${have.map(k => `<button class="cell f" data-a="bloom" data-v="${k}" title="${t(goodsInfo(k).name)}"><span>${goodsInfo(k).icon}</span><b>${haveGoods(k)}</b></button>`).join('')}</div>` : `<div class="ab">🏠 ${t('Пока пусто')}</div>`)
    + (it.v ? `<button data-a="bloom" data-v="">⛏️ ${t('Выкопать')}</button>` : '');
}
function nurseryPanel(pi, it) {
  const G = planted(), w = wineInfo(it), ic = k => goodsInfo(k).icon;
  if (flA && !G[flA]) flA = null; if (flB && !(G[flB] - (flB === flA ? 1 : 0) > 0)) flB = null;
  let h = `<h2>${def(it).icon} ${t(def(it).name)}</h2>`;
  if (it.cr) h += `<div class="xfl"><span>${ic(it.cr.a)}</span>＋<span>${ic(it.cr.b)}</span>＝<span class="q">?</span></div>` + (w.n ? `<button data-a="wtake" class="ok">🏠 ${t('Забрать на склад')}</button>` : `<div class="state">⏳ ${fmt(w.left / 1000)}</div><div class="pb"><div style="width:${w.fill * 100}%"></div></div>`);
  else h += `<div class="xfl"><button data-a="flun" data-v="a" class="${flA ? '' : 'e'}">${flA ? ic(flA) : ''}</button>＋<button data-a="flun" data-v="b" class="${flB ? '' : 'e'}">${flB ? ic(flB) : ''}</button>＝<span class="q">?</span><button data-a="flx" class="ok" ${flA && flB ? '' : 'disabled'}>⏳ ${fmt(CROSS_TIME)}</button></div>`;
  h += `<div class="kinds">${Object.keys(SPECIES).map(s => `<button data-a="fls" data-v="${s}" class="${flS === s ? 'on' : ''}" title="${t(SPECIES[s].name)}">${ic(s + '_' + (S.fl?.[s + '_blue'] ? 'blue' : 'red'))}</button>`).join('')}</div>`;
  h += `<div class="inv big mz">${Object.keys(COLORS).map(c => { const k = flS + '_' + c, n = G[k] || 0, know = S.fl?.[k] || n || haveGoods(k); return `<button class="cell ${know ? 'got' : 'no'} ${n ? 'gr' : ''}" data-a="flp" data-v="${k}" title="${t(know ? goodsInfo(k).name : '?')}"><span>${ic(k)}</span>${n ? `<b>🌱${n}</b>` : ''}</button>`; }).join('')}</div>`;
  h += `<div class="kinds buy3">${BASE.map(c => `<button data-a="flbuy" data-v="${flS}_${c}" title="${t(goodsInfo(flS + '_' + c).name)}" ${S.coins < SEEDLING ? 'disabled' : ''}>${ic(flS + '_' + c)} ${coin(SEEDLING)}</button>`).join('')}</div>`;
  return h;
}
// ---------- музей: залы, экспонаты, подарок за собранный зал ----------
let mzHall = 'river';
const exInfo = k => RES[k] || FURN[k] || GUESTS[k] || { ...CONSTS[k], icon: '✨' };
function museumPanel() {
  const Z = HALLS[mzHall], n = hallHave(S, mzHall), full = n === Z.k.length, took = S.mz?.done?.includes(mzHall), p = FURN[Z.prize];
  return `<h2>🏛️ ${t('Музей')}</h2><div class="kinds">${Object.entries(HALLS).map(([k, q]) => `<button data-a="mzhall" data-v="${k}" class="${mzHall === k ? 'on' : ''} ${hallFull(S, k) && !S.mz?.done?.includes(k) ? 'gift' : ''}" title="${t(q.name)}">${q.icon}</button>`).join('')}</div><h3>${t(Z.name)} · ${n}/${Z.k.length}</h3>`
    + `<div class="inv big mz">${Z.k.map(k => { const got = hasEx(S, k), can = !got && Z.give && haveGoods(k) > 0, q = exInfo(k); return `<button class="cell ${got || can ? 'f' : 'no'} ${got ? 'got' : ''}" data-a="${can ? 'mzgive' : 'mzhint'}" data-v="${k}" title="${t(q.name)}"><span>${q.icon}</span>${got ? '<b>✔</b>' : can ? '<b>＋</b>' : ''}</button>`; }).join('')}</div>`
    + `<div class="line"><span class="li">${img(furnIcon(Z.prize), p.icon, 'fi')}</span><div><b>${t(p.name)}</b><div class="ab">${coin(300)} · +60 ⭐</div></div>${took ? '<span class="ab okk">✔</span>' : `<button data-a="mzprize" ${full ? '' : 'disabled'}>${t('Забрать')}</button>`}</div>`;
}
// кафе: слава, выручка, меню и последние гости
function cafePanel() {
  const c = cafeNow(), l = cafeLvl(c.n), a = CAFE_LV[l - 1], z = CAFE_LV[l], f = favOf(net.uid || 1, Math.floor(now() / WDAY)), room = cafeSlots(l) - c.m.length, mine = Object.keys(DISHES).filter(k => haveGoods(k));
  let h = `<h2>☕ ${t('Кафе')}</h2><div class="cfl"><b>${'★'.repeat(l)}${'☆'.repeat(5 - l)}</b><div class="pb"><div style="width:${z ? (c.n - a) / (z - a) * 100 : 100}%"></div></div><small>${z ? `${c.n}/${z}` : c.n}</small></div>`;
  h += `<div class="cuph"><span class="gic">${goodsInfo(f).icon}</span><div><b>${t('Блюдо дня')}: ${t(goodsInfo(f).name)}</b><div class="ab">+40%</div></div></div>`;
  h += `<div class="inv big cfm">${c.m.map(x => `<button class="cell f ${x.k === f ? 'fav' : ''}" data-a="cfback" data-v="${x.k}" title="${t(goodsInfo(x.k).name)}"><span>${goodsInfo(x.k).icon}</span><b>${x.n}</b></button>`).join('')}${'<div class="cell"></div>'.repeat(Math.max(0, room))}</div>`;
  h += `<button class="ok big" data-a="cfcash" ${c.cash ? '' : 'disabled'}>${t('Забрать')} · ${coin(c.cash)}</button>`;
  h += mine.length ? `<div class="list cfd">${mine.map(k => { const x = c.m.find(q => q.k === k), have = haveGoods(k), max = !x && room <= 0 ? 0 : Math.min(have, CAFE_STACK - (x?.n || 0)); return `<div class="line"><span class="gic">${goodsInfo(k).icon}</span><div><b>${t(goodsInfo(k).name)}</b> <small>${have}</small></div><span class="gbt">${(max > 1 ? [1, max] : [1]).map(q => `<button data-a="cfput" data-v="${k}" data-n="${q}" ${max ? '' : 'disabled'}>+${q}</button>`).join('')}</span></div>`; }).join('')}</div>` : `<div class="ab">🍳 ${t('Нет готовых блюд')}</div>`;
  if (c.log.length) h += `<h3>${t('Гости')}</h3><div class="rks">${c.log.map(e => `<div class="rk"><b>${goodsInfo(e.k).icon}</b><span>${e.w < 0 ? '🎩 ' + t('Горожанин') : t(NEIGHBORS[e.w].name)}</span><em>${coin(e.c)}</em></div>`).join('')}</div>`;
  return h;
}
// дачники: кто живёт, кто просится, отзывы
const daWish = ([k, id, n], ok) => { const nm = k === 'u' ? t('Уют') : t(k === 'g' ? goodsInfo(id).name : (k === 'y' ? ITEMS : FURN)[id].name), ic = k === 'u' ? '🌷' : k === 'g' ? `<span class="gic">${goodsInfo(id).icon}</span>` : img(k === 'y' ? itemIcon(id) : furnIcon(id), (k === 'y' ? ITEMS : FURN)[id].icon, 'fi'); return `<button class="daw ${ok ? 'ok' : ''}" data-a="dahint" data-v="${esc(nm + (n > 1 ? ' ×' + n : ''))}" title="${esc(nm)}">${ic}${n > 1 ? `<small>${n}</small>` : ''}${ok ? '<b>✔</b>' : ''}</button>`; };
const stars5 = n => `<i class="tier">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</i>`;
function dachaPanel() {
  const D = daNow(), n = now(), l = hostLvl(D.n), a = HOST[l - 1], z = HOST[l], rooms = Math.max(daRooms().length, D.s.length), free = daFree() >= 0, lov = g => (D.v[g]?.[1] ? ` <small class="dah">❤️${D.v[g][1]}</small>` : '');
  let h = `<h2>🧳 ${t('Дачники')}</h2><div class="cfl"><b>${'★'.repeat(l)}${'☆'.repeat(5 - l)}</b><div class="pb"><div style="width:${z ? (D.n - a) / (z - a) * 100 : 100}%"></div></div><small>🛏️ ${D.s.length}/${rooms}</small></div>`;
  for (const st of D.s) {
    const C = CAST[st.g], ok = daOk(st), end = daEnd(st), out = n >= end, f = st.w.find(x => x[0] === 'g'), can = !st.f && haveGoods(f[1]) >= f[2];
    h += `<div class="dac ${out ? 'out' : ''}"><button class="dai" data-a="dashow" data-v="${st.g}">${C.icon}</button><div class="dab"><b>${t(C.name)}${lov(st.g)}</b><div>${stars5(starsOf(ok))} · ${coin(daPayOf(st))}</div>${out ? '' : `<div class="pb"><div style="width:${(n - st.t) / (end - st.t) * 100}%"></div></div>`}</div><small>${out ? '🧳' : fmt((end - n) / 1000)}</small>
      <div class="daws">${st.w.map((w, i) => daWish(w, ok[i])).join('')}${out ? `${can ? `<button class="ghost" data-a="daserve" data-v="${st.g}">${t('Угостить')}</button>` : ''}<button class="ok" data-a="dapay" data-v="${st.g}">${t('Проводить')}</button>` : st.f ? '' : `<button class="ok" data-a="daserve" data-v="${st.g}" ${can ? '' : 'disabled'}>${t('Угостить')}</button>`}</div></div>`;
  }
  const L = daAsk(); h += `<h3>${t('Хотят приехать')} <small class="dat">⏳ ${fmt((DASLOT - n % DASLOT) / 1000)}</small></h3>`;
  for (const x of L) { const C = CAST[x.g], st = { ...x, f: 1 }; h += `<div class="dac"><span class="dai">${C.icon}</span><div class="dab"><b>${t(C.name)}${lov(x.g)}</b><div>⏱ ${x.h} ${t('ч')} · ${t('до {}', coin(payOf(st, 5, D.v[x.g]?.[1], l)))}</div></div><div class="daws">${x.w.map(w => daWish(w, w[0] === 'g' ? haveGoods(w[1]) >= w[2] : daHas(w))).join('')}<button class="ok" data-a="datake" data-v="${x.g}" data-n="${x.h}" ${free ? '' : 'disabled'}>${t('Принять')}</button></div></div>`; }
  if (D.log.length) h += `<h3>📖 ${t('Отзывы')}</h3>${D.log.map(e => `<div class="dar"><span>${CAST[e.g].icon}</span><div>${stars5(e.s)}<p>${t(reviewOf(e.g, e.s, e.n))}</p></div><em>${coin(e.c)}</em></div>`).join('')}`;
  return h;
}
// недельные конкурсы: рыбацкий// недельные конкурсы: рыбацкий турнир и конкурс дворов
let ctb = 'fish', cdata = null, cAt = 0;
const cload = () => { cAt = Date.now(); cups('list').then(cgot); };
function cgot(j) { if (j.cups) cdata = j.cups; if (cur?.kind === 'cups') render(); return j; }
export const kgs = s => `${s.toFixed(2).replace('.', LANG === 'en' ? '.' : ',')} ${t('кг')}`;
function cupsPanel() {
  const n = now(), left = cupEnd(n) - n, d = Math.floor(left / 864e5), who = e => esc(e.me ? S.name || ME.login || t('Вы') : e.npc ? t(e.w) : e.w), med = i => ['🥇', '🥈', '🥉'][i - 1] || i;
  let h = `<h2>🏅 ${t('Конкурсы')}</h2><div class="ptabs">${[['fish', '🎣 ' + t('Турнир')], ['yard', '🏡 ' + t('Дворы')]].map(([k, q]) => `<button data-a="cuptab" data-v="${k}" class="${ctb === k ? 'on' : ''}">${q}</button>`).join('')}</div>`;
  if (!cdata) return h + '<div class="ab">…</div>';
  const clock = `<div class="ab">⏳ ${d ? d + ' ' + t('дн.') + ' ' : ''}${fmt((left - d * 864e5) / 1000)}</div>`, pr = `<div class="ab fpr">${PLACES.map((p, i) => `<span>${med(i + 1)} ${coin(p.coins)} · 🏆${!i ? ctb === 'fish' ? ' · 🐟' : ' · 🪧' : ctb === 'yard' ? ' · 🪧' : ''}</span>`).join('')}</div>`;
  if (ctb === 'fish') {
    const F = cdata.fish, g = goodsInfo(F.k), row = e => `<div class="rk ${e.me ? 'me' : ''}"><b>${med(e.pl)}</b><span>${who(e)}</span><em>${kgs(e.kg)}</em></div>`;
    h += `<div class="cuph"><span class="gic">${g.icon}</span><div><b>${t('Рыба недели')}: ${t(g.name)}</b>${clock}</div></div><div class="rks">${F.L.map(row).join('')}</div>${pr}`;
    if (S.rec) h += `<h3>⚖️ ${t('Мои рекорды')}</h3><div class="crec">${Object.keys(KG).filter(k => S.rec[k]).map(k => `<span title="${t(goodsInfo(k).name)}">${goodsInfo(k).icon}<b>${kgs(S.rec[k])}</b></span>`).join('')}</div>`;
    if (F.last?.win.length) h += `<h3>${t('Прошлая неделя')} · ${t(goodsInfo(F.last.k).name)}</h3><div class="rks">${F.last.win.map(row).join('')}</div>`;
    return h;
  }
  const Y = cdata.yard, T = THEMES[Y.t], mine = S.plots.map((p, i) => i).filter(i => S.plots[i]?.owner === 'me'), inn = Y.L.find(e => e.me);
  h += `<div class="cuph"><span class="cic">${T.icon}</span><div><b>${t(T.name)}</b>${clock}</div></div><div class="cth">${T.k.map(k => `<span title="${t(ITEMS[k].name)}">${img(itemIcon(k), ITEMS[k].icon, 'fi')}</span>`).join('')}</div>`;
  if (mine.length) h += `<div class="row cin">${mine.map(i => `<button data-a="cupin" data-v="${i}" ${inn?.p === i ? 'disabled' : ''}>${inn?.p === i ? '✔ ' : '🏡 '}${mine.length > 1 || inn ? t('Участок № {}', i + 1) : t('Участвовать')}</button>`).join('')}</div>`;
  h += `<div class="rks cyl">${Y.L.map(e => `<div class="rk ${e.me ? 'me' : ''}"><b>${med(e.pl)}</b><span><button class="clk" data-a="cupgo" data-v="${e.p}">🔍</button> ${who(e)}${e.me ? (e.n ? ` <small>★ ${e.avg.toFixed(1)} (${e.n})</small>` : '') : `<i class="cst">${[1, 2, 3, 4, 5].map(q => `<button data-a="cupst" data-v="${e.p}" data-n="${q}" class="${e.my >= q ? 'on' : ''}">★</button>`).join('')}</i>`}</span><em>${e.s}</em></div>`).join('')}</div>${pr}`;
  if (Y.last?.win.length) h += `<h3>${t('Прошлая неделя')} · ${THEMES[Y.last.t].icon} ${t(THEMES[Y.last.t].name)}</h3><div class="rks">${Y.last.win.map(e => `<div class="rk ${e.me ? 'me' : ''}"><b>${med(e.pl)}</b><span>${who(e)}</span><em>${e.s}</em></div>`).join('')}</div>`;
  return h;
}
function fairPanel(ex) {
  const n = now(), on = !!fdata?.on, left = (on ? fairEnd(n) : fairNext(n)) - n, d = Math.floor(left / 864e5), tok = `<span class="ftok">🎟️ ${S.tok || 0}</span>`, clock = `⏳ ${d ? d + ' ' + t('дн.') + ' ' : ''}${fmt((left - d * 864e5) / 1000)}`;
  if (!fdata) return `<h2>🎪 ${t('Ярмарка')}</h2><div class="ab">…</div>`;
  if (ex === 'shop') return `<h2>🎁 ${t('Лавка')} ${tok}</h2><div class="list">${Object.entries(FAIR_SHOP).map(([k, p]) => { const w = WEAR[k], q = w || FURN[k], own = w && S.owned.includes(k), c = !w && S.won?.[k]; return `<div class="line"><span class="li">${w ? w.icon : img(furnIcon(k), q.icon, 'fi')}</span><div><b>${t(q.name)}</b>${c ? `<div class="ab">×${c}</div>` : ''}</div>${own ? '<span class="ab okk">✔</span>' : `<button data-a="fbuy" data-v="${k}" ${fbusy || !on || (S.tok || 0) < p ? 'disabled' : ''}>🎟️ ${p}</button>`}</div>`; }).join('')}</div>`;
  const C = CONTESTS[fcat], L = (on ? fdata.cats : fdata.last)?.[fcat] || [], used = on && S.fr ? fairMine({ id: S.fr.id }, S, n).tries[fcat] || 0 : 0;
  let h = `<h2>🎪 ${t('Ярмарка')} ${tok}</h2><div class="ab">${clock}</div><div class="kinds">${Object.entries(CONTESTS).map(([k, q]) => `<button data-a="fcat" data-v="${k}" class="${fcat === k ? 'on' : ''}" title="${t(q.name)}">${q.icon}</button>`).join('')}</div><h3>${t(C.name)}</h3>`;
  h += L.length ? `<div class="rks">${L.map(e => `<div class="rk ${e.me ? 'me' : ''}"><b>${['🥇', '🥈', '🥉'][e.p - 1] || e.p}</b><span>${goodsInfo(e.k).icon} ${esc(e.me ? S.name || ME.login || t('Вы') : e.npc ? t(e.w) : e.w)}</span><em>${fscore(fcat, e.s)}</em></div>`).join('')}</div>` : `<div class="ab">${t('Пока пусто')}</div>`;
  h += `<div class="ab fpr">${PLACES.map((p, i) => `<span>${['🥇', '🥈', '🥉'][i]} ${coin(p.coins)} · 🎟️${p.tok} · 🏆</span>`).join('')}</div>`;
  if (on) {
    const have = C.k.map(k => [k, haveGoods(k)]).filter(q => q[1]);
    h += `<div class="ogift"><div class="dots">${Array.from({ length: TRIES }, (_, i) => `<i class="${i < TRIES - used ? 'on' : ''}"></i>`).join('')}</div></div>`;
    h += have.length ? `<div class="inv big">${have.map(([k, m]) => `<button class="cell f" data-a="fenter" data-v="${k}" title="${t(goodsInfo(k).name)}" ${fbusy || used >= TRIES ? 'disabled' : ''}><span>${goodsInfo(k).icon}</span><b>${m}</b></button>`).join('')}</div>` : `<div class="ab">🏠 ${t('Пока пусто')}</div>`;
  }
  return h;
}
function marketPanel() {
  const lots = klots || [], mine = lots.filter(l => l.mine), all = lots.filter(l => !l.mine);
  let h = `<h2>⚖️ ${t('Рынок')}</h2><div class="ptabs">${[['buy', 'Купить'], ['sell', 'Продать'], ['mine', 'Мои лоты']].map(([k, n]) => `<button data-a="ktab" data-v="${k}" class="${ktab === k ? 'on' : ''}">${t(n)}${k === 'mine' && mine.length ? ` (${mine.length})` : ''}</button>`).join('')}</div>`;
  if (ktab === 'buy') {
    const kinds = [...new Set(all.map(l => l.k))]; if (kf && !kinds.includes(kf)) kf = '';
    if (kinds.length > 1) h += `<div class="kinds">${kinds.map(k => `<button data-a="kf" data-v="${k}" class="${kf === k ? 'on' : ''}" title="${t(goodsInfo(k).name)}">${goodsInfo(k).icon}</button>`).join('')}</div>`;
    const list = all.filter(l => !kf || l.k === kf).slice(0, 80);
    h += klots ? (list.length ? '' : `<div class="ab">${t('Пока пусто')}</div>`) : '<div class="ab">…</div>';
    h += `<div class="goods lots">${list.map(l => { const g = goodsInfo(l.k), q = [...new Set([1, Math.min(5, l.n), l.n])]; return `<div class="good"><span class="gic">${g.icon}<i>${l.n}</i></span><div class="lt"><b>${t(g.name)}</b><small>${esc(l.npc ? t(l.who) : l.who)}</small></div><em>${coin(l.p)}</em><span class="gbt">${q.map(n => `<button data-a="kbuy" data-v="${l.id}" data-n="${n}" data-p="${l.p}" title="${n * l.p}" ${kbusy || S.coins < l.p * n ? 'disabled' : ''}>×${n}</button>`).join('')}</span></div>`; }).join('')}</div>`;
  } else if (ktab === 'sell') {
    const q = knum(); if (!q) kat = null;
    h += `<div class="ab">🎒</div>${attGrid('bag', kat, 'kpick')}<div class="ab">🏠</div>${attGrid('store', kat, 'kpick')}`;
    if (q) {
      const g = goodsInfo(q.x.k);
      h += `<div class="ksell"><div class="row att">${g.icon} ${t(g.name)} <span class="ab">${t('скупщик даёт {}', coin(Math.max(1, Math.round(q.x.c / q.x.n))))}</span></div><div class="kf"><label>${t('Сколько')} / ${q.x.n}<input id="kn" type="number" inputmode="numeric" min="1" max="${q.x.n}" value="${esc(kform.n || q.x.n)}"></label><label>${t('Цена за штуку, серебром')}<input id="kp" type="number" inputmode="numeric" min="1" step="1" value="${esc(kform.p)}"></label></div>
        <button data-a="kput" class="ok" ${kbusy || !q.p || mine.length >= LOTS_MAX ? 'disabled' : ''}>${t('Выставить')} · <span id="ks">${ktotal(q)}</span></button></div>`;
    }
  } else {
    h += mine.length ? `<div class="goods lots">${mine.map(l => { const g = goodsInfo(l.k); return `<div class="good"><span class="gic">${g.icon}<i>${l.n}</i></span><div class="lt"><b>${t(g.name)}</b><small>${l.old ? t('Срок вышел') : ''}</small></div><em>${coin(l.p)}</em><span class="gbt"><button data-a="ktake" data-v="${l.id}" ${kbusy ? 'disabled' : ''}>${t('Снять')}</button></span></div>`; }).join('')}</div>` : `<div class="ab">${t('Пока пусто')}</div>`;
    const log = S.mlog || [];
    if (log.length) h += `<h3>${t('Продано')}</h3><div class="klog">${log.map(o => `<div><span>${goodsInfo(o.k).icon} ×${o.n}</span><small>${esc(t(o.who))} · ${when(o.t)}</small><b>+${coin(o.coins)}</b></div>`).join('')}</div>`;
  }
  return h;
}
// купили мой товар — сказать
function soldCheck() {
  const log = S.mlog || [], top = S.mlid || 0;
  if (lastSold != null) for (const o of log.filter(o => o.id > lastSold).slice(0, 3).reverse()) toast(`⚖️ ${t('Продано на рынке')}: ${goodsInfo(o.k).icon} ×${o.n} · +${coin(o.coins)}`, 'big');
  lastSold = top;
}
// новое письмо пришло — сказать
export function mailCheck() {
  const top = Math.max(0, ...(S.mail || []).map(m => m.id));
  if (lastMail != null && top > lastMail) { const m = S.mail.find(x => x.id === top); if (m && !m.r) toast(t('✉️ Новое письмо: {}', m.sys ? t(m.from) : m.from || '…'), 'big'); }
  lastMail = top; soldCheck();
} // вкладка окна дома; выбранная ячейка { b: 'bag' | 'store', i }
// сетка ячеек рюкзака или склада; ячейки можно перетаскивать, нажатие — выбрать
function invGrid(b) {
  const a = box(b) || [];
  return `<div class="inv ${b !== 'bag' ? 'big' : ''}">${a.map((x, i) => { if (!x) return `<div class="cell" data-b="${b}" data-i="${i}"></div>`; const g = goodsInfo(x.k), on = isel && isel.b === b && isel.i === i; return `<button class="cell f ${on ? 'on' : ''}" data-a="isel" data-b="${b}" data-i="${i}" title="${t(g.name)}"><span>${g.icon}</span><b>${x.n}</b></button>`; }).join('')}</div>`;
}
// кнопки для выбранной ячейки: продать, разделить, переложить в дом или в рюкзак
function invBar(boxes, shop) {
  const x = isel && boxes.includes(isel.b) && box(isel.b)?.[isel.i];
  if (!x) { isel = null; return ''; }
  const other = iother = boxes.length > 1 ? boxes.find(q => q !== isel.b) : isel.b === 'bag' ? 'store' : 'bag', ic = q => q === 'bag' ? '🎒' : q === 'store' ? '🏠' : '🧰';
  const dish = !shop && DISHES[x.k] ? `<div class="row ibar"><button data-a="eat" class="ok">🍽 ${t('Съесть')}</button>${buffText(x.k)}</div>` : '';
  return `${dish}<div class="row ibar"><button data-a="isell" class="ok" title="${t('Продать')}">${goodsInfo(x.k).icon} +${coin(x.c)}</button>${x.n > 1 ? `<button data-a="isplit" title="${t('Разделить')}">✂ ½</button>` : ''}${shop ? '' : `<button data-a="imove" title="${other === 'store' ? t('В дом') : other === 'bag' ? t('В рюкзак') : t('В сундук')}">${ic(isel.b)} → ${ic(other)}</button>`}</div>`;
}
// прибавка от блюда: 💪 −25% ⏱ · 10 мин
const buffText = k => { const d = DISHES[k], B = d && BUFFS[d.buff]; return d ? `<span title="${t(B.name)}">${B.icon} ${B.text} · ${d.min} ${t('мин')}</span>` : ''; };
// полоска действующих прибавок под целью
const buffs = () => `<button class="wth" title="${t(WEATHER[weatherAt(now())].name)}">${iconAt(now())} ${clockAt(now())}</button>` + (nbStep() ? '' : (D => `<button class="dly ${D.all ? 'all' : ''}" title="${t('Задания дня')}">📅 ${D.got.length}/${D.k.length}</button>`)(daily()) + `<button class="dly cub" title="${t('Конкурсы')}">🏅</button>` + (f => f?.on ? `<button class="dly frb all" title="${t('Пожар')}">🚒 ${fmt((f.to - now()) / 1000)}</button>` : '')(fireNow()) + (S.bk ? `<button class="dly bkb ${S.bk.on ? 'all' : ''}" title="${t('Велосипед')}">🚲</button>` : '') + (T => T && (T.m || T.s || T.n) ? `<button class="dly trb ${T.m ? 'all' : ''}" title="${t('Карта сокровищ')}">🗺️ ${T.m ? '❌' : `${T.s}/${PARTS}`}</button>` : '')(S.tr) + (F => F ? `<button class="dly fsb ${F.d == null || festNow().d !== S.fe?.d ? 'all' : ''}" title="${t(FESTS[F.k].name)}">${FESTS[F.k].icon} ${festNow().n}</button>` : '')(festAt(now())) + (L => { const n = now(), w = L?.w.some(q => q && n >= backAt(q.r)); return atStation(n) || w ? `<button class="dly rlb ${w ? 'all' : ''}" title="${t('Железная дорога')}">🚂 ${w ? '💰' : fmt(trainLeft(n) / 1000)}</button>` : ''; })(S.rl) + (docked(now()) ? `<button class="dly shb" title="${t('Теплоход')}">⛴️ ${fmt(shipLeft(now()) / 1000)}</button>` : '')) + Object.entries(BUFFS).filter(([k]) => (S.food?.[k] || 0) > now()).map(([k, B]) => { const s = Math.ceil((S.food[k] - now()) / 1000); return `<span title="${t(B.name)} ${B.text}">${B.icon} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</span>`; }).join('');
function buffTick() { const e = $('#buffs'), h = buffs(); if (e && e.dataset.h !== h) { e.innerHTML = h; e.dataset.h = h; } }
let htry = null; // {pi, h: {ключ: значение}} — примеряемая покраска дома
function dropTry() { if (ftry) { A.previewFence(ftry.pi, null); ftry = null; } if (htry) { A.previewHouse(htry.pi, null); htry = null; } }
export function open(kind, pi, id, ex) { btry = null; if (kind === 'museum' && ex) mzHall = ex; if (kind === 'fair') fload(); if (kind === 'cups') { if (ex) ctb = ex; cload(); } if (document.getElementById('chat') && !document.getElementById('chat').classList.contains('hide')) CHAT.show(false); if ((ftry && (kind !== 'plot' || pi !== ftry.pi)) || (htry && (kind !== 'house' || pi !== htry.pi))) dropTry(); if (kind === 'house' && cur?.kind !== 'house') htab = 'inv'; if (kind === 'shop' && cur?.kind !== 'shop') { stab = 'buy'; isel = null; } if (kind === 'market' && cur?.kind !== 'market') { ktab = 'buy'; kat = null; kf = ''; kload(); } if (kind === 'mail' && cur?.kind !== 'mail') { mtab = ex ? 'new' : 'in'; if (ex) mailForm.to = ex; mailAt = null; if (mtab === 'in') act.mailRead(); } cur = { kind, pi, id, ex }; render(); $('#hbtn').classList.toggle('on', kind === 'hero'); $('#obtn').classList.toggle('on', kind === 'orders'); orderTick(); }
// пришло время нового заказа — попросить
let ordAsk = 0;
function orderTick() { const O = S.ord; if (Date.now() - ordAsk > 4000 && (!O || O.list.some((o, j) => !o && now() >= O.at[j]))) { ordAsk = Date.now(); act.orderNew(); } }
// кнопка «Выйти» поверх экрана, пока герой дома
export function inside(on, floor, text) {
  let b = $('#leave');
  if (!b) { b = document.createElement('button'); b.id = 'leave'; b.onclick = () => A.leave(); document.body.appendChild(b); }
  b.textContent = text || '🚪 ' + t('Выйти'); b.classList.toggle('hide', !on);
  let f = $('#floor'); if (!f) { f = document.createElement('button'); f.id = 'floor'; f.onclick = () => A.goFloor(); document.body.appendChild(f); }
  f.textContent = floor || ''; f.classList.toggle('hide', !on || !floor);
}
export const leave = () => A.leave();
export function close() { dropTry(); cur = null; $('#panel').classList.add('hide'); $('#panel').dataset.h = ''; $('#hbtn').classList.remove('on'); $('#obtn').classList.remove('on'); }
export const current = () => cur;
export function tick() { orderTick(); buffTick(); if (cur?.kind === 'cafe' || cur?.kind === 'dacha' || cur?.kind === 'friend' || cur?.kind === 'treasure' || cur?.kind === 'ship' || cur?.kind === 'rail') render(); if (cur?.kind === 'market' && Date.now() - kAt > 5000) kload(); if (cur?.kind === 'cups' && Date.now() - cAt > 10000) cload(); if (cur?.kind === 'fair') { if (Date.now() - fAt > 8000) fload(); else render(); } if (cur && (cur.kind === 'orders' || cur.kind === 'sky' || cur.kind === 'daily' || (cur.kind === 'hero' && ptab === 'pet'))) render(); if (cur && (cur.kind === 'item' || cur.kind === 'seed' || cur.kind === 'seat' || cur.kind === 'craft' || cur.kind === 'wine')) render(); }

const ownerName = pi => isMine(pi) ? t('Ваш участок') : neighbor(pi) ? t(neighbor(pi).name) : t('Продаётся');
// животные и улучшение постройки — одинаково в окне постройки, винодельни, теплицы и в стройке
function husbandry(pi, it) {
  if (!isMine(pi)) return '';
  const A1 = ANIMALS[it.type], U = UPS[it.type]; let h = '';
  if (A1) { const n = animals(it), full = n >= A1.max; h += `<div class="line hus"><span class="li">${A1.icon}</span><div><b>${n}/${A1.max}</b><div class="dots">${Array.from({ length: A1.max }, (_, j) => `<i class="${j < n ? 'on' : ''}"></i>`).join('')}</div></div>${full ? '<span class="ab">✔</span>' : `<button data-a="abuy" ${S.coins < A1.price ? 'disabled' : ''}>+1 · ${coin(A1.price)}</button>`}</div>`; }
  if (U) { const L = bLv(it), pr = U.price[L - 1]; h += `<div class="line hus"><span class="li">🔨</span><div><b>${t('{} ур.', L)} ${'★'.repeat(L)}${'☆'.repeat(3 - L)}</b><div class="ab">${t(U.text[Math.min(1, L - 1)])}</div></div>${pr ? `<button data-a="bup" ${S.coins < pr ? 'disabled' : ''}>${coin(pr)}</button>` : '<span class="ab">✔</span>'}</div>`; }
  return h ? `<div class="list">${h}</div>` : '';
}
function render() {
  const { kind, pi, id, ex } = cur, p = S.plots[pi], it = id != null ? item(pi, id) : null;
  if (id != null && !it) return close();
  if (pi != null && (!p || p.off)) return close();
  if (kind === 'decor' && !S.decor[ex]) return close();
  let h = '<button class="x" data-a="close">✕</button>';
  if (kind === 'hero') h += heroPanel();
  else if (kind === 'orders') { // заказы жителей
    const O = S.ord, done = (S.st.order || 0) % ORDER_GIFT;
    h += `<h2>📋 ${t('Заказы')}</h2><div class="ogift"><div class="dots">${Array.from({ length: ORDER_GIFT }, (_, j) => `<i class="${j < done ? 'on' : ''}"></i>`).join('')}</div>🎁 ${coin(orderGift())}</div><div class="list">`;
    for (let j = 0; j < 3; j++) {
      const o = O?.list[j];
      if (!o) { h += `<div class="line ord wait"><span class="face">⏳</span><b>${O && O.at[j] > now() ? fmt((O.at[j] - now()) / 1000) : '…'}</b></div>`; continue; }
      const [face, nm] = FOLK[o.w] || FOLK[0];
      h += `<div class="line ord"><span class="face">${face}</span><div><b>${t(nm)}</b><div class="ond">${o.need.map(([k, n]) => { const g = goodsInfo(k), hv = haveGoods(k); return `<span class="${hv < n ? 'lack' : 'got'}" title="${t(g.name)}">${g.icon} ${Math.min(hv, n)}/${n}</span>`; }).join('')}</div><div class="ab">${coin(o.c)} · ⭐${o.xp}</div></div><span class="obt"><button data-a="ogive" data-v="${j}" ${orderOk(o) ? '' : 'disabled'}>${t('Отдать')}</button><button data-a="oskip" data-v="${j}" class="ghost" title="${t('Другой заказ')}">✕</button></span></div>`;
    }
    h += '</div>';
  }
  else if (kind === 'top') { loadTop(); h += topPanel(); }
  else if (kind === 'settings') h += `<h2>⚙ ${t('Настройки')}</h2>${net.on ? `<div class="acct"><div class="ab">${t('Вы вошли как')} <b>${ME.login}</b></div><button data-a="logout" class="ghost">${t('Выйти')}</button></div>` : ''}<h3>${t('Имя персонажа')}</h3>
      <div class="hname"><input id="hname" maxlength="20" placeholder="${t('Имя персонажа')}" value="${S.name || ME.login || ''}"><button data-a="rename">${t('Сохранить')}</button></div><h3>${t('Язык')}</h3><div class="opts"><button data-a="lang" data-v="ru" class="${LANG === 'ru' ? 'on' : ''}">Русский</button><button data-a="lang" data-v="en" class="${LANG === 'en' ? 'on' : ''}">English</button></div>
      <h3>${t('Графика')}</h3><div class="opts">${A.qualities().map(([k, n]) => `<button data-a="gfx" data-v="${k}" class="${A.quality() === k ? 'on' : ''}">${t(n)}</button>`).join('')}</div>`;
  else if (kind === 'bag') {
    const bn = bagCount();
    h += `<h2>🎒 ${bn}/${bagCap()}</h2><div class="pb bagbar"><div style="width:${bn / bagCap() * 100}%"></div></div>${invGrid('bag')}${invBar(['bag'])}`;
  }
  else if (kind === 'furn') { // мебель в доме
    const it = S.home?.items.find(o => o.id === ex); if (!it) return close();
    const d = FURN[it.type];
    h += `<h2>${d.icon} ${t(d.name)}</h2><div class="row"><button data-a="fmove">✥ ${t('Переставить')}</button><button data-a="frot">⟳ ${t('Повернуть')}</button><button data-a="fsell" class="bad">${homeItem(ex)?.my ? t('Убрать') : `${t('Продать')} · +${coin(Math.floor(d.price / 2))}`}</button></div>`;
  }
  else if (kind === 'chest') { // сундук в доме: 30 ячеек, перекладывать из рюкзака и обратно
    if (!homeItem(ex)) return close();
    const bn = bagCount();
    h += `<h2>🧰 ${t('Сундук')}</h2>${invGrid('c:' + ex)}<h3>🎒 ${bn}/${bagCap()}</h3>${invGrid('bag')}${invBar(['bag', 'c:' + ex])}`;
  }
  else if (kind === 'craft') { // станок: рецепты, работа, забрать готовое
    const it = homeItem(ex); if (!it || !CRAFT[it.type]) return close();
    const d = FURN[it.type], pr = craftProgress(it), need = q => q.map(([k, n]) => { const g = goodsInfo(k), have = haveGoods(k); return `<span class="${have < n ? 'lack' : ''}">${g.icon} ${Math.min(have, n)}/${n}</span>`; }).join(' ');
    h += `<h2>${d.icon} ${t(d.name)}</h2>`;
    if (it.job) {
      const rc = myRec(it), g = it.job.my ? { name: rc.name, icon: img(myIcon(it.job.my), rc.icon, 'fi') } : goodsInfo(rc.k);
      h += pr >= 1 && it.job.my ? `<button data-a="ctake" class="ok big mytk">${g.icon} ${t('Забрать')}</button>` : pr >= 1 ? `<div class="state okk">${t('Готово: {}', t(g.name))}</div><button data-a="ctake" class="ok">${g.icon}${it.job.n > 1 ? ' ×' + it.job.n : ''} ${t('Забрать в дом')} · ≈ ${coin(it.job.c || RES[rc.k].price)}</button>`
        : `<div class="state">${g.icon} ${t('{}: готово через {}', t(g.name), fmt(Math.max(0, craftTime(rc, it.type) * (it.job.n || 1) * (1 - pr))))}</div><div class="pb"><div style="width:${pr * 100}%"></div></div>`;
    }
    if (d.cook) { // кухня: порции ×1 ×3 ×5, печь и прибавка от блюда
      const lit = stoveLit();
      return show(h + '<div class="list dishes">' + CRAFT[it.type].map((rc, i) => {
        if (rc.grill) return '';
        const g = goodsInfo(rc.k), nd = rc.need.map(([k, n]) => `<span class="${haveGoods(k) < n ? 'lack' : ''}" title="${t(goodsInfo(k).name)}">${goodsInfo(k).icon} ${Math.min(haveGoods(k), 99)}/${n}</span>`).join(' ') + (rc.fire ? ` <span class="${lit ? '' : 'lack'}" title="${t('Русская печь')}">🔥</span>` : '');
        return `<div class="line"><span class="gic">${g.icon}</span><div class="dsh"><div><b>${t(g.name)}</b>${buffText(rc.k)}</div><div class="ab nd">${nd}</div><div><span class="ab">${fmt(craftTime(rc, it.type))} · ≈ ${coin(RES[rc.k].price)}</span><span class="gbt">${[1, 3, COOK_MAX].map(n => `<button data-a="craft" data-v="${i}" data-n="${n}" ${!it.job && (!rc.fire || lit) && rc.need.every(([k, q]) => haveGoods(k) >= q * n) ? '' : 'disabled'}>×${n}</button>`).join('')}</span></div></div></div>`;
      }).join('') + '</div>');
    }
    if (Object.values(MAKE).some(m => m.at === it.type)) { h += `<div class="ptabs"><button data-a="ctab" data-v="rec" class="${ctab === 'rec' ? 'on' : ''}">🧵 ${t('Материалы')}</button><button data-a="ctab" data-v="my" class="${ctab === 'my' ? 'on' : ''}">🎨 ${t('Своё')}</button></div>`; if (ctab === 'my') return show(h + myPanel(it)); }
    h += '<div class="list">' + CRAFT[it.type].map((rc, i) => { const g = goodsInfo(rc.k), ok = !it.job && rc.need.every(([k, n]) => haveGoods(k) >= n); return `<div class="line"><span class="gic">${g.icon}</span><div><b>${t(g.name)}</b><div class="ab">${need(rc.need)} · ${fmt(craftTime(rc, it.type))} · ≈ ${coin(RES[rc.k].price)} · ⭐${rc.xp}</div></div><button data-a="craft" data-v="${i}" ${ok ? '' : 'disabled'}>${t('Сделать')}</button></div>`; }).join('') + '</div>';
  }
  else if (kind === 'winter') h += winterPanel();
  else if (kind === 'snowman') h += snowmanPanel(it);
  else if (kind === 'friend') h += friendPanel(ex);
  else if (kind === 'bike') h += `<h2>🚲 ${t('Велосипед')}</h2>${bikePanel()}`;
  else if (kind === 'fest') h += festPanel();
  else if (kind === 'rail') h += railPanel(); else if (kind === 'town') h += townPanel(ex);
  else if (kind === 'ship') h += shipPanel();
  else if (kind === 'treasure') h += treasurePanel();
  else if (kind === 'bloom') h += bloomPanel(pi, it);
  else if (kind === 'wine' && it.type === 'nursery') h += nurseryPanel(pi, it);
  else if (kind === 'wine') { // винодельня и кузница: заказ, очередь, готовое
    const forge = it.type === 'smithy', raw = forge ? ftab === 'bar' ? ['copperore', 'ironore', 'goldore', 'logs'] : ['copperbar', 'ironbar', 'goldbar', 'emerald', 'logs'] : it.type === 'cheesery' ? ['cowshed'] : ['grape', 'whitegrape', 'goldgrape'];
    const need = (q, m = 1) => q.map(([k, n]) => `<span class="${haveGoods(k) < n * m ? 'lack' : ''}" title="${t(goodsInfo(k).name)}">${goodsInfo(k).icon} ${n}</span>`).join(' ');
    const w = wineInfo(it), cnt = {}; w.rest.forEach(k => cnt[k] = (cnt[k] || 0) + 1);
    h += `<h2>${def(it).icon} ${t(def(it).name)}</h2><div class="ab raw">${raw.map(k => `${goodsInfo(k).icon} <b>${haveGoods(k)}</b>`).join(' &nbsp; ')} · ${t('в очереди')} ${w.rest.length}/${wineMax(it)}</div>`;
    if (w.rest.length) h += `<div class="state">⏳ ${Object.entries(cnt).map(([k, n]) => `${goodsInfo(k).icon} ×${n}`).join(' ')} · ${t('всё будет готово через {}', fmt(w.left / 1000))}</div><div class="pb"><div style="width:${w.fill * 100}%"></div></div>`;
    if (w.n) h += `<div class="state okk">${t('Готово')}: ${Object.entries(w.out).filter(([, n]) => n).map(([k, n]) => `${goodsInfo(k).icon} ×${n}`).join(' ')}</div><button data-a="wtake" class="ok">🏠 ${t('Забрать на склад')}</button>`;
    h += husbandry(pi, it);
    if (forge) h += `<div class="ptabs">${[['bar', 'Слитки'], ['item', 'Изделия'], ['tool', 'Инструменты']].map(([k, n]) => `<button data-a="ftab" data-v="${k}" class="${ftab === k ? 'on' : ''}">${t(n)}</button>`).join('')}</div>`;
    if (forge && ftab === 'tool') return show(h + '<div class="list">' + Object.entries(TOOLS).map(([k, T]) => {
      const l = toolLv(k), nd = T.need[l], lv = Math.min(3, l + 1), ok = nd && nd.every(([g, n]) => haveGoods(g) >= n), plus = k === 'sickle' ? `🥕 +${lv * 10}%` : `⏱ −${Math.round((1 - TOOL_SPEED[lv]) * 100)}%${k === 'rod' ? lv === 3 ? ' · 🐟 ×2' : '' : TOOL_MORE[lv] ? ` · ${T.job} +${TOOL_MORE[lv]}` : ''}`;
      return `<div class="line"><span class="gic">${toolIcon(k, lv)}</span><div><b>${t(T.name)} <i class="tier">${'★'.repeat(l)}${'☆'.repeat(3 - l)}</i></b><div class="ab">${plus}</div>${nd ? `<div class="ab">${need(nd)}</div>` : ''}</div>${nd ? `<button data-a="forge" data-v="${k}" ${ok ? '' : 'disabled'}>${t('Ковать')}</button>` : '<span class="ab">✔</span>'}</div>`;
    }).join('') + '</div>');
    h += '<div class="list">' + Object.entries(WINE).filter(([, d]) => d.at === it.type && (!forge || !!d.bar === (ftab === 'bar'))).map(([k, d]) => { const g = goodsInfo(k), room = wineMax(it) - w.rest.length, max = Math.min(...d.need.map(([g, q]) => Math.floor(haveGoods(g) / q))); return `<div class="line"><span class="gic">${g.icon}</span><div><b>${t(g.name)}</b><div class="ab">${need(d.need)} · ${fmt(d.time * wineSpeed(it))} · ≈ ${coin(RES[k].price)} · ⭐${d.xp}</div></div><span class="gbt">${[1, 5, 10].map(n => `<button data-a="worder" data-v="${k}" data-n="${n}" ${max < n || room < n ? 'disabled' : ''}>×${n}</button>`).join('')}</span></div>`; }).join('') + '</div>';
  }
  else if (kind === 'grill') { // мангал
    h += `<h2>${def(it).icon} ${t(def(it).name)}</h2><div class="list dishes">` + Object.entries(DISHES).filter(([, d]) => d.grill).map(([k, d]) => { const g = goodsInfo(k), ok = d.need.every(([q, n]) => haveGoods(q) >= n); return `<div class="line"><span class="gic">${g.icon}</span><div class="dsh"><div><b>${t(g.name)}</b>${buffText(k)}</div><div class="ab nd">${d.need.map(([q, n]) => `<span class="${haveGoods(q) < n ? 'lack' : ''}" title="${t(goodsInfo(q).name)}">${goodsInfo(q).icon} ${Math.min(haveGoods(q), 99)}/${n}</span>`).join(' ')}</div></div><button data-a="grill" data-v="${k}" ${ok ? '' : 'disabled'}>🔥</button></div>`; }).join('') + '</div>';
  }
  else if (kind === 'market') h += marketPanel();
  else if (kind === 'site') h += sitePanel(ex);
  else if (kind === 'fair') h += fairPanel(ex);
  else if (kind === 'cups') h += cupsPanel();
  else if (kind === 'cafe') h += cafePanel();
  else if (kind === 'dacha') h += dachaPanel();
  else if (kind === 'museum') h += museumPanel();
  else if (kind === 'sky') h += skyPanel();
  else if (kind === 'daily') h += dailyPanel();
  else if (kind === 'man') { // другой игрок
    const m = A.man(ex); if (!m) return close(); const o = 'u' + m.id, has = S.plots.some(p => p.owner === o);
    h += `<h2>🧑‍🌾 ${esc(m.name)}</h2>${m.do && DOING[m.do.k] ? `<div class="wday"><span>${DOING[m.do.k][0]} ${t(DOING[m.do.k][1])}</span></div>` : ''}<div class="stats"><div>⭐ ${t('Уровень')} <b>${m.lvl}</b></div><div>❤️ <b>${likesOf(o).length}</b></div></div>
      <div class="guest"><button data-a="emo" data-v="wave">👋 ${t('Помахать')}</button>${holiday() ? `<button data-a="snowat" data-v="${m.id}" title="${t('Снежок')}">⚪</button>` : ''}${has ? `<button data-a="visit" data-v="${o}">🏠 ${t('В гости')}</button>` : ''}<button data-a="mailto" data-v="${esc(m.name)}" class="ghost" title="${t('Написать письмо')}">✉️</button></div>`;
  }
  else if (kind === 'mail') { // почтовый ящик: входящие и новое письмо
    const list = S.mail || [], un = list.filter(m => !m.r).length;
    h += `<h2>📮 ${t('Почта')}</h2><div class="ptabs"><button data-a="mtab" data-v="in" class="${mtab === 'in' ? 'on' : ''}">📥 ${t('Входящие')}${un ? ` (${un})` : ''}</button><button data-a="mtab" data-v="new" class="${mtab === 'new' ? 'on' : ''}">✉️ ${t('Написать')}</button></div>`;
    if (mtab === 'in') {
      if (!list.length) h += `<div class="ab">${t('Писем пока нет')}</div>`;
      h += '<div class="mails">' + list.map(m => { const g = m.g && goodsInfo(m.g.k); return `<div class="mail ${m.r ? '' : 'new'}"><div class="mhd"><b>${esc(m.sys ? t(m.from) : m.from)}</b><span>${when(m.t)}</span></div>${m.text ? `<div class="mt">${esc(m.sys ? t(m.text) : m.text)}</div>` : ''}${m.coins || m.g ? `<div class="row"><span class="att">📎 ${m.coins ? coin(m.coins) : ''} ${g ? g.icon + ' ' + t(g.name) + ' ×' + m.g.n : ''}</span><button data-a="mtake" data-v="${m.id}" class="ok">${t('Забрать')}</button></div>` : `<div class="row"><button data-a="mdel" data-v="${m.id}" class="ghost">🗑 ${t('Удалить')}</button></div>`}</div>`; }).join('') + '</div>';
    } else {
      const att = mailAt && box(mailAt.b)?.[mailAt.i]; if (mailAt && !att) mailAt = null;
      const cost = 5 + Math.max(0, Math.floor(+mailForm.coins || 0));
      h += `<div class="mf"><label>${t('Кому (ник персонажа)')}<input id="mto" maxlength="30" value="${esc(mailForm.to)}"></label><label>${t('Сообщение')}<textarea id="mtext" maxlength="300" rows="3">${esc(mailForm.text)}</textarea></label><label>${t('Деньги (серебряных)')}<input id="mcoins" type="number" min="0" step="1" value="${esc(mailForm.coins)}"></label></div>`;
      h += `<h3>📎 ${t('Вложить товар')}</h3><div class="ab">🎒</div>${attGrid('bag')}<div class="ab">🏠</div>${attGrid('store')}`;
      if (att) h += `<div class="row att">${goodsInfo(att.k).icon} ${t(goodsInfo(att.k).name)}: <input id="mn" type="number" min="1" max="${att.n}" value="${esc(mailForm.n || att.n)}"> / ${att.n}<button data-a="matt0" class="ghost">✕</button></div>`;
      h += `<div class="row"><button data-a="msend" class="ok" ${S.coins < cost ? 'disabled' : ''}>📮 ${t('Отправить')} · ${coin(cost)}</button></div><div class="ab">${t('Отправка одного письма — {}', coin(5))}</div>`;
    }
  }
  else if (kind === 'shop') { // магазин: вкладки «Купить» и «Продать»
    h += `<h2>🏪 ${t('Магазин')}</h2><div class="ptabs"><button data-a="stab" data-v="buy" class="${stab === 'buy' ? 'on' : ''}">🛒 ${t('Купить')}</button><button data-a="stab" data-v="sell" class="${stab === 'sell' ? 'on' : ''}">💰 ${t('Продать')}</button><button data-a="stab" data-v="bike" class="${stab === 'bike' ? 'on' : ''}">🚲 ${t('Велосипед')}</button></div>`;
    if (stab === 'bike') h += bikePanel(); else if (stab === 'buy') h += `<div class="goods">${Object.entries(SHOP).map(([k, s]) => { const g = goodsInfo(k); return `<div class="good"><span class="gic">${g.icon}</span><b>${t(g.name)}</b><em>${coin(s.buy)}</em><span class="gbt">${[1, 5, 10].map(n => `<button data-a="sbuy" data-v="${k}" data-n="${n}" ${S.coins < s.buy * n ? 'disabled' : ''}>×${n}</button>`).join('')}</span></div>`; }).join('')}</div><div class="ab">🎒 ${bagCount()}/${bagCap()}</div>`;
    else { const bn = bagCount(), tot = S.bag.reduce((a, x) => a + (x ? x.c : 0), 0); h += `${invGrid('bag')}${invBar(['bag'], true)}${bn ? `<div class="row"><button data-a="sellbag" class="ok">${t('Продать всё')} · +${coin(tot)}</button></div>` : ''}`; }
  }
  else if (kind === 'decor') {
    const d = S.decor[ex], D = ITEMS[d.type];
    h += `<h2>${D.icon} ${t(D.name)}</h2>
      <div class="row"><button data-a="dmove">✥ ${t('Переставить')}</button><button data-a="drot">⟳ ${t('Повернуть')}</button><button data-a="ddel" class="bad">${t('Удалить')}</button></div>`;
  } else if (kind === 'tree') {
    const tr = A.edit.treeInfo(ex), nm = { fir: 'Ель', birch: 'Берёза', oak: 'Дерево', bush: 'Куст' }[tr?.kind] || 'Дерево';
    h += `<h2>${tr?.kind === 'bush' ? '🌿' : tr?.kind === 'fir' ? '🌲' : '🌳'} ${t(nm)}</h2>
      <div class="row"><button data-a="tdel" class="bad">🪓 ${t('Удалить')}</button></div>`;
  }
  else if (kind === 'plot') {
    const n = neighbor(pi);
    h += `<h2>${n?.town ? n.icon + ' ' + t(n.name) : t('Участок № {}', pi + 1)}</h2><div class="ab">${n?.town ? t('Участок № {}', pi + 1) + ' · ' + t('общественный: заходить могут все') : ownerName(pi)}${n && !n.player ? ' · ' + t('помочь сегодня: {} из {}', helpsLeft(n.id), HELPS_PER_DAY) : ''}</div>`;
    if (p.owner) h += `<div class="stats"><div>🌷 ${t('Уют')} <b>${uyut(pi)}</b></div><div>📈 ${t('Доход')} <b>+${Math.round(plotBonus(pi) * 100)}%</b></div><div>📦 ${t('Предметов')} <b>${p.items.length}</b></div></div>`;
    if (p.owner && p.owner !== 'town') { // гости: отметка двору, полив, письмо
      const L = likesOf(p.owner), mineL = L.includes(myId()), w = isMine(pi) ? 0 : Math.min(watersLeft(p.owner), p.items.filter(it => waterable(pi, it)).length);
      h += `<div class="guest">${isMine(pi) ? `<span>❤️ ${L.length}</span>` : `<button data-a="like" data-v="${p.owner}" class="${mineL ? 'on' : 'ghost'}">${mineL ? '❤️' : '🤍'} ${L.length}</button><button data-a="wateryard" ${w > 0 ? '' : 'disabled'}>💧 ${t('Полить')}${w > 0 ? ' · ' + w : ''}</button>${isPlayer(p.owner) ? `<button data-a="mailto" data-v="${esc(n?.name)}" class="ghost" title="${t('Написать письмо')}">✉️</button>` : ''}`}</div>`;
    }
    if (S.admin && (!p.owner || p.owner === 'town')) {
      const kind0 = p.pub?.kind || 'sale';
      h += `<div class="adm"><h3>🗺 ${t('Редактор карты')}</h3><div class="opts"><button data-a="pkind" data-v="sale" class="${kind0 === 'sale' ? 'on' : ''}">🪧 ${t('На продажу')}</button>${Object.entries(PUBLIC).map(([k, P]) => `<button data-a="pkind" data-v="${k}" class="${kind0 === k ? 'on' : ''}">${P.icon} ${t(P.name)}</button>`).join('')}</div>
        ${p.pub ? `<div class="hname"><input id="pname" maxlength="30" placeholder="${t('Название')}" value="${(p.pub.name || '').replace(/"/g, '')}"><button data-a="pname">${t('Сохранить')}</button></div>` : ''}
        <button data-a="pdel" class="bad">${t('Удалить участок')}</button></div>`;
    }
    if (p.owner === 'town') { /* общественный: покупать нечего */ }
    else if (!p.owner) {
      const price = nextPlotPrice();
      h += `<button data-a="buyplot" ${S.coins < price ? 'disabled' : ''}>${t('Купить за')} ${coin(price)}</button>`;
    } else if (isMine(pi)) {
      const fv = ftry && ftry.pi === pi ? ftry.style : p.fence;
      h += `<h3>${t('Ограда')}</h3><div class="opts">${Object.entries(FENCES).map(([k, f]) => `<button data-a="fence" data-v="${k}" class="${fv === k ? 'on' : ''}">${t(f.name)}${f.price && p.fence !== k ? ` · ${coin(f.price)}` : ''}</button>`).join('')}</div>`;
      if (ftry && ftry.pi === pi) { const f = FENCES[ftry.style]; h += `<div class="try"><div class="row"><button data-a="fenceok" class="ok" ${S.coins < f.price ? 'disabled' : ''}>OK · ${f.price ? coin(f.price) : t('бесплатно')}</button><button data-a="fencecancel">${t('Отмена')}</button></div></div>`; }
      if (!p.items.some(o => o.type === 'house')) h += `<h3>${t('Дом')}</h3><button data-a="placehouse">${t('Поставить дом')}</button>`;
      if (p.items.some(o => o.type === 'shed')) h += `<div class="row"><button data-a="all">🧺 ${t('Собрать всё поспевшее')}</button></div>`;
    }
  } else if (kind === 'house') {
    const real = p.house, hs = htry && htry.pi === pi ? { ...real, ...htry.h } : real, L = real.level || 1, nx = HOUSE_LEVELS[L], town = isTown(pi), tab = town && htab === 'inv' ? 'look' : htab;
    h += `<h2>${t(HOUSE_LEVELS[L - 1].name)}</h2>`;
    h += `<div class="ptabs">${[['inv', '📦', 'Инвентарь'], ['look', '🎨', 'Внешний вид'], ['up', '🔨', 'Улучшения']].filter(x => !town || x[0] !== 'inv').map(([k, ic, n]) => `<button data-a="htab" data-v="${k}" class="${tab === k ? 'on' : ''}">${ic} ${t(n)}</button>`).join('')}</div>`;
    if (!town && isMine(pi)) h += `<div class="row"><button data-a="enter" class="ok">🚪 ${t('Войти в дом')}</button>${daRooms().length || daNow().s.length ? `<button data-a="daopen">🧳 ${t('Дачники')}</button>` : ''}</div>`;
    if (tab === 'inv') {
      const total = storeTotal(), bn = bagCount();
      h += `<h3>🏠</h3>${invGrid('store')}<h3>🎒 ${bn}/${bagCap()}</h3>${invGrid('bag')}${invBar(['bag', 'store'])}`;
      h += `<div class="row">${total ? `<button data-a="sellstore">🏠 ${t('Продать всё')} · +${coin(total)}</button>` : ''}${bn ? `<button data-a="unload">🎒 → 🏠 ${t('всё')}</button>` : ''}</div>`;
      return show(h);
    }
    if (tab === 'up') { // сначала показать на доме, платим по OK
      const up = htry?.up, lock = nx && !town && level().lvl < nx.lvl;
      h += '<div class="list">';
      if (nx) h += `<div class="line hup ${up === 'level' ? 'worn' : ''} ${lock ? 'lock' : ''}"><span class="li">🏠</span><div><b>${t(nx.name)}</b><div class="ab">📈 +${Math.round(nx.bonus * 100)}%${L === 2 ? ` · 🪜 ${t('второй этаж')}` : ''}</div></div><button data-a="hup" data-v="level" ${lock ? 'disabled' : ''}>${lock ? t('🔒 {} ур.', nx.lvl) : town ? t('Показать') : coin(nx.price)}</button></div>`;
      for (const [k, E] of Object.entries(HOUSE_EXT)) {
        if (E.xmas && !real.ext?.[k] && !holiday()) continue;
        const has = real.ext?.[k], no = E.need && L < E.need ? t('Двухэтажный дом') : E.flat && real.roof !== 'flat' ? t('Прямая крыша') : '';
        h += `<div class="line hup ${up === k ? 'worn' : ''} ${no ? 'lock' : ''}"><span class="li">${E.icon}</span><div><b>${t(E.name)}</b><div class="ab">${E.uyut ? `🌸 +${E.uyut}` : t(E.text)}</div></div>${no ? `<span class="ab">🔒 ${no}</span>` : has ? '<span class="ab">✔</span>' : `<button data-a="hup" data-v="${k}">${town ? t('Показать') : coin(E.price)}</button>`}</div>`;
      }
      h += '</div>';
      if (up) { const cost = town ? 0 : up === 'level' ? nx.price : HOUSE_EXT[up].price; h += `<div class="try sticky"><div class="row"><button data-a="hupok" class="ok" ${S.coins < cost ? 'disabled' : ''}>OK · ${cost ? coin(cost) : t('бесплатно')}</button><button data-a="paintcancel">${t('Отмена')}</button></div></div>`; }
      return show(h);
    }
    h += `<div class="ab">🎨 ${coin(PAINT_COST)}${HOUSE_LEVELS[L - 1].bonus ? ' · 📈 +' + HOUSE_LEVELS[L - 1].bonus * 100 + '%' : ''}</div>`;
    h += `<h3>${t('Крыша')}</h3><div class="opts">${ROOF_TYPES.map(([k, n]) => `<button data-a="paint" data-k="roof" data-v="${k}" class="${hs.roof === k ? 'on' : ''}">${t(n)}</button>`).join('')}</div>`;
    for (const [k, n, list] of [['roofColor', 'Цвет крыши', ROOF_COLORS], ['wall', 'Стены', WALL_COLORS], ['door', 'Дверь', DOOR_COLORS], ['shutters', 'Ставни', SHUTTER_COLORS]])
      h += `<h3>${t(n)}</h3><div class="sw">${list.map(c => `<button data-a="paint" data-k="${k}" data-v="${c}" style="background:${c}" class="${hs[k] === c ? 'on' : ''}"></button>`).join('')}</div>`;
    if (htry && htry.pi === pi) { const n = Object.keys(htry.h).length, cost = town ? 0 : n * PAINT_COST; h += `<div class="try sticky"><div class="row"><button data-a="paintok" class="ok" ${S.coins < cost ? 'disabled' : ''}>OK · ${cost ? coin(cost) : t('бесплатно')}</button><button data-a="paintcancel">${t('Отмена')}</button></div></div>`; }
  } else if (kind === 'seed') {
    const L = level().lvl;
    h += `<h2>${t('{}: что посадить?', t(def(it).name))}</h2><div class="list">`;
    for (const [k, c] of Object.entries(CROPS).filter(([, c]) => cropBed(c) === def(it).bed)) {
      const lock = L < c.lvl, val = harvestValue(pi, { ...it, crop: { k } });
      h += `<div class="line ${lock ? 'lock' : ''}">${img(cropIcon(k), c.icon, 'li')}<div><b>${t(c.name)}</b><div class="ab">${fmt(c.time * (def(it).speed || 1))} · ${t('выручка')} ${coin(val.coins)} · ⭐${c.xp}</div></div>
        ${lock ? `<span class="ab">${t('🔒 {} ур.', c.lvl)}</span>` : `<button data-a="plant" data-v="${k}" ${S.coins < c.seed ? 'disabled' : ''}>${coin(c.seed)}</button>`}</div>`;
    }
    h += '</div>' + husbandry(pi, it);
  } else if (kind === 'item') {
    const d = def(it), mine = isMine(pi), pr = progress(pi, it);
    h += `<h2>${d.icon} ${t(d.name)}</h2><div class="ab">${ownerName(pi)}</div>`;
    if (d.bed || d.prod) {
      const what = d.bed ? (it.crop ? t(pr >= 1 ? goodsInfo(cropKey(it)).name : CROPS[it.crop.k].name) : t('пусто')) : d.prod.icon + (pr >= 1 ? ' ×' + harvestValue(pi, it).n : '');
      if (pr >= 1) {
        const v = harvestValue(pi, it), help = !mine;
        h += `<div class="state okk">${t('Поспело: {}', what)}</div>`;
        h += help && isPlayer(S.plots[pi].owner) ? '' : help ? `<button data-a="harvest" ${helpsLeft(S.plots[pi].owner) <= 0 ? 'disabled' : ''}>${t('Помочь соседу')} · +${coin(Math.round(v.coins * HELP_SHARE))}</button>`
          : `<button data-a="harvest">${t('Собрать в дом')} · ${v.icon} ≈ ${coin(v.coins)}</button>`;
      } else if (pr >= 0) {
        h += `<div class="state">${t('{}: поспеет через {}', what, fmt(timeLeft(pi, it)))}</div><div class="pb"><div style="width:${pr * 100}%"></div></div>`;
        if (mine) h += `<div class="ab">${t('Выручка:')} ${coin(harvestValue(pi, it).coins)}</div>`;
      } else if (mine && d.prod?.need) { // винодельня ждёт сырья
        const nd = d.prod.need, c = CROPS[nd.k], have = [...S.store, ...S.bag].reduce((s, x) => s + (x && x.k === nd.k ? x.n : 0), 0);
        h += `<div class="state">${t('Нужно {} × {}', nd.n, c.icon + ' ' + t(c.name))} · ${t('есть {}', have)}</div><button data-a="load" ${have < nd.n ? 'disabled' : ''}>${c.icon} ${t('Загрузить')} ${nd.n} → ${d.prod.icon} ≈ ${coin(harvestValue(pi, it).coins)}</button>`;
      } else if (mine) h += `<div class="state">${t('Грядка пустая')}</div><button data-a="seed">${t('Посадить…')}</button>`;
    } else if (d.uyut) h += `<div class="state">${t('Уют')} +${d.uyut}</div>`;
    h += husbandry(pi, it);
    if (d.type === 'shed' || it.type === 'shed') h += mine ? `<button data-a="all">🧺 ${t('Собрать всё поспевшее')}</button>` : '';
  } else if (kind === 'seat') {
    const d = def(it), si = A.seatInfo(pi, id);
    h += `<h2>${d.icon} ${t(d.name)}</h2><div class="ab">${ownerName(pi)} · ${t('занято {} из {}', si.used, si.cap)}</div>
      <div class="row"><button data-a="sit" data-v="bathe" ${si.used >= si.cap && !si.me ? 'disabled' : ''}>💦 ${it.type === 'kupel' ? t('Сесть в купель') : t('Плескаться')}</button>
      <button data-a="sit" data-v="lie" ${si.used >= si.cap && !si.me ? 'disabled' : ''}>🛌 ${t('Лечь на воду')}</button></div>`;
  } else if (kind === 'bitem') {
    const d = def(it);
    h += `<h2>${d.icon} ${t(d.name)}</h2><div class="row"><button data-a="move">✥ ${t('Переставить')}</button><button data-a="rotate">⟳ ${t('Повернуть')}</button>
      ${it.type === 'house' ? `<button data-a="house">🎨 ${t('Покрасить')}</button>` : `<button data-a="sell" class="bad">${t('Продать')} · +${coin(Math.floor(d.price / 2))}</button>`}</div>${husbandry(pi, it)}`;
  }
  show(h);
}
function show(h) {
  // поле имени не должно сбрасываться, пока его печатают
  const ae = document.activeElement, typing = ['hname', 'pname', 'mto', 'mtext', 'mcoins', 'mn', 'kn', 'kp'].includes(ae?.id) ? { id: ae.id, v: ae.value, s: ae.selectionStart } : null;
  const el = $('#panel'); el.classList.remove('hide'); if (el.dataset.h === h) return; el.innerHTML = h; el.dataset.h = h;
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
  if (a === 'isel') { isel = { b: b.dataset.b, i: +b.dataset.i }; return render(); }
  if (a === 'isell') { const r = act.sellSlot(isel.b, isel.i); if (r && r.coins != null) toast(t('Продано') + ` · +${coin(r.coins)}`); return err(r); }
  if (a === 'isplit') return err(act.split(isel.b, isel.i));
  if (a === 'imove') { const r = act.invMove(isel.b, isel.i, iother, -1); if (!r) isel = null; return err(r); }
  if (a === 'unload') { const n = bagCount(), r = act.unload(); if (!r) toast(t('Выложено в дом: {}', n)); return err(r); }
  if (a === 'sellstore') { const r = act.sellStore(); if (r && r.coins != null) toast(t('Продано') + ` · +${coin(r.coins)}`); return err(r); }
  if (a === 'htab') { dropTry(); htab = v; return render(); }
  if (a === 'load') return err(act.load(pi, id));
  if (a === 'enter') { close(); return A.enter(pi); }
  if (a === 'fmove') { const f = ex; close(); return A.homeMove(f); }
  if (a === 'ctab') { ctab = v; return render(); }
  if (a === 'mdkind') { mdOf(homeItem(ex).type).k = v; return render(); }
  if (a === 'mdset') { const [k, i] = v.split('.'); mdOf(homeItem(ex).type)[k] = +i; return render(); }
  if (a === 'mywish') { const w = parseMy(v); MD[w.at] = { k: w.k, a: w.a, b: w.b, p: w.p }; return render(); }
  if (a === 'mymake') return err(act.makeMy(ex, v));
  if (a === 'mysell') { const r = act.sellMy(+v); if (r && r.c) toast(`${r.m > 1 ? '⭐ ' : ''}+${coin(r.c)}`, r.m > 1 ? 'big' : undefined); return err(r); }
  if (a === 'myput') { close(); A.setBuild(true); return A.startPlace(v); }
  if (a === 'craft') return err(act.craft(ex, +v, +(b.dataset.n || 1)));
  if (a === 'eat') { const ic = goodsInfo(box(isel.b)[isel.i].k).icon, r = act.eat(isel.b, isel.i); if (r && r.k) { toast(`${ic} ${t(BUFFS[r.buff].name)}: ${BUFFS[r.buff].icon} ${BUFFS[r.buff].text} · ${r.min} ${t('мин')}`, 'big'); A.ate(ic, BUFFS[r.buff].icon); buffTick(); } return err(r); }
  if (a === 'ptab') { ptab = v; return render(); }
  if (a === 'swork') return A.siteWork(ex);
  if (a === 'lesson') { const r = act.lesson(v); if (r && r.k) toast(`📚 ${SKILLS[r.k].icon} ${t(SKILLS[r.k].name)} +${LESSON}`, 'big'); return err(r); }
  if (a === 'cshow') { const r = act.clubShow(); if (r && r.k) toast(`🎬 ${BUFFS[r.k].icon} ${t(BUFFS[r.k].name)} ${BUFFS[r.k].text} · ${r.min} ${t('мин')}`, 'big'); return err(r); }
  if (a === 'bput') return err(act.bankPut(+v));
  if (a === 'btake') { const r = act.bankTake(); if (r && r.c) toast(`+${coin(r.c)}`, 'big'); return err(r); }
  if (a === 'sgive') { const r = act.townGive(ex, v, +b.dataset.n); if (r && r.n) toast(`${r.g === 'coins' ? coin(r.n) : goodsInfo(r.g).icon + ' ×' + r.n} → ${PROJECTS[ex].icon} · +${r.xp} ⭐`); return err(r); }
  if (a === 'smd') { const it = item(pi, id), m = [...(it?.sm || [0, 0, 0])], [j, i] = v.split(':').map(Number); m[j] = i; const r = act.snowDress(pi, id, ...m); if (typeof r === 'string') return err(r); return render(); }
  if (a === 'smove') return open('item', pi, id);
  if (a === 'friend') { frTip = false; return A.friendFind(v); }
  if (a === 'fsgo') return A.festGo(v);
  if (a === 'fslook') return A.festLook();
  if (a === 'rltrip') return A.goTown();
  if (a === 'rlsel') { rsel = rsel === +v ? null : +v; return render(); }
  if (a === 'rlwag') { const r = act.railWagon(+v); if (r && r.cap) toast(`🚃 📦 ${r.cap}`); return err(r); }
  if (a === 'rlload') { const r = act.railLoad(rsel, v, +b.dataset.n); if (r && r.n) { A.shipGot(`${goodsInfo(r.k).icon} ×${r.n} → 🚃`); rsel = null; } return err(r); }
  if (a === 'rltake') { const r = act.railTake(+v); if (r && r.n) { A.shipGot(`+${coin(r.c)} <small>+${r.xp} ⭐</small>`, true); if (r.gift) { const G = WEAR[r.gift] || FURN[r.gift]; toast(`🎁 ${G.icon} ${t(G.name)}!`, 'big'); } } return err(r); }
  if (a === 'twbuy') { const r = act.townBuy(cur.ex, v, +b.dataset.n); if (r && r.n) { const G = FURN[v] || ITEMS[v]; toast(RES[v] ? `${goodsInfo(v).icon} ×${r.n} → 🏠` : `🎁 ${G.icon} ${t(G.name)}`); } return err(r); }
  if (a === 'shload') { const r = act.shipLoad(+v); if (r && r.n) { A.shipGot(`${goodsInfo(r.k).icon} ×${r.n} +${coin(r.coins)} <small>+${r.xp} ⭐</small>`, r.full); if (r.all) toast(`⛴️ 📦📦📦 +${coin(r.all)}`, 'big'); if (r.gift) { const G = WEAR[r.gift] || FURN[r.gift] || PETS[r.gift]; toast(`🎁 ${G.icon} ${t(G.name)}!`, 'big'); } } return err(r); }
  if (a === 'shbuy') { const r = act.shipBuy(v, +b.dataset.n); if (r && r.n) { const G = WEAR[v] || FURN[v]; toast(G ? `🎁 ${G.icon} ${t(G.name)}` : `${goodsInfo(v).icon} ×${r.n} → 🏠`); } return err(r); }
  if (a === 'trgo') { close(); return A.treasureGo(+v); }
  if (a === 'trhint') { const r = act.treasureHint(ex); if (r && r.j != null) A.treasureTold(ex); return err(r); }
  if (a === 'frgo') return A.friendGo(ex);
  if (a === 'frsnow') return A.friendSnow(ex);
  if (a === 'frgift') { const r = act.friendGift(ex, v); if (r && r.n) A.friendGot(ex, r, goodsInfo(v).icon); return err(r); }
  if (a === 'frask') { const r = act.friendAsk(ex); if (r && r.n) A.friendGot(ex, { ...r, q: 2, coins: r.coins + r.c }); return err(r); }
  if (a === 'frw') { if (v === '1') { frTip = !frTip; return render(); } if (v === '3') { const r = act.friendBox(ex); if (r && r.k) toast(`${goodsInfo(r.k).icon} ×${r.n} → 🏠`, 'big'); return err(r); } const r = act.friendHelp(ex); if (r && r.n) { toast(`💧 ×${r.n}`, 'big'); A.friendHelp(ex, r.beds); } return err(r); }
  if (a === 'snowat') return A.snowMan(+v);
  if (a === 'bloom') { close(); return A.bloom(pi, id, v || null); }
  if (a === 'fls') { flS = v; return render(); }
  if (a === 'flun') { if (v === 'a') { flA = flB; flB = null; } else flB = null; return render(); }
  if (a === 'flp') { const G = planted(), n = G[v] || 0; if (S.plots[pi] && item(pi, id)?.cr) return; if (!n) return toast(S.fl?.[v] || haveGoods(v) ? 'Сначала посадите на клумбу' : 'Этот сорт ещё не выведен');
    if (!flA || partsOf(flA).s !== partsOf(v).s) { flA = v; flB = null; } else if (v === flA && n < 2) return toast('Нужны две такие клумбы'); else flB = v; return render(); }
  if (a === 'flx') { const r = act.cross(pi, id, flA, flB); if (typeof r === 'string') return err(r); flA = flB = null; return render(); }
  if (a === 'flbuy') { const r = act.seedling(v); if (typeof r === 'string') return err(r); toast(`${goodsInfo(v).icon} +1 🏠`); return render(); }
  if (a === 'mzhall') { mzHall = v; return render(); }
  if (a === 'mzhint') return toast(`${t(exInfo(v).name)}${hasEx(S, v) ? ' ✔' : ': ' + t(hintOf(v))}`);
  if (a === 'mzgive') { A.museumGive(v); return render(); }
  if (a === 'mzprize') { const r = act.museumPrize(mzHall); if (typeof r === 'string') return err(r); toast(`${FURN[r.p].icon} ${t(FURN[r.p].name)} · ${coin(r.coins)}`, 'big'); if (r.all) setTimeout(() => toast('🏛️ ' + t('Музей собран целиком!'), 'big'), 1500); return render(); }
  if (a === 'daopen') return open('dacha');
  if (a === 'dahint') return toast(v);
  if (a === 'dashow') return A.dachaShow(v);
  if (a === 'datake') { const r = act.daTake(v, +b.dataset.n); if (r && r.g) toast(`🧳 ${CAST[v].icon} ${t(CAST[v].name)}`, 'big'); return err(r); }
  if (a === 'daserve') { const r = act.daServe(v); if (r && r.k) { toast(`${goodsInfo(r.k).icon} → ${CAST[v].icon} ❤️`); A.dachaCheer(v, 'love'); } return err(r); }
  if (a === 'dapay') {
    A.dachaCheer(v, 'wave'); const r = act.daPay(v); if (!r || !r.g) return err(r);
    toast(`${CAST[v].icon} ${'★'.repeat(r.stars)} +${coin(r.coins)} · ⭐${r.xp}`, 'big'); let q = 900; const more = m => { setTimeout(() => toast(m, 'big'), q); q += 900; };
    if (r.gift) more(`🎁 ${goodsInfo(r.gift[0]).icon} ${t(goodsInfo(r.gift[0]).name)} ×${r.gift[1]}`); if (r.prize) more(`🎁 ${FURN[r.prize].icon} ${t(FURN[r.prize].name)}!`); if (r.up) more(`🧳 ${'★'.repeat(r.lvl)}`); return;
  }
  if (a === 'cfput') { const r = act.cafePut(v, +b.dataset.n); if (typeof r === 'string') return err(r); return render(); }
  if (a === 'cfback') { const r = act.cafeBack(v); if (typeof r === 'string') return err(r); return render(); }
  if (a === 'cfcash') { const r = act.cafeCash(); if (typeof r === 'string') return err(r); toast(`☕ +${coin(r.coins)} · ⭐${r.g * 3}`, 'big'); if (r.up) setTimeout(() => toast(`☕ ${t('Кафе')}: ${'★'.repeat(r.lvl)}`, 'big'), 900); return render(); }
  if (a === 'firego') return A.fireGo();
  if (a === 'heal') { const r = act.heal(); if (typeof r === 'string') return err(r); toast(`😊 ${t(NEIGHBORS[r.w].name)}: +${coin(r.coins)}${r.pal ? ' · ❤️' : ''}`, 'big'); return render(); }
  if (a === 'cuptab') { ctb = v; return render(); }
  if (a === 'cupgo') { A.focusPlot(+v); return; }
  if (a === 'cupin') return cups('enter', { p: +v }).then(j => { if (j.error) toast(j.error, 'bad'); else toast(`🏡 ${t('Двор участвует!')}`, 'big'); cgot(j); });
  if (a === 'cupst') return cups('vote', { p: +v, s: +b.dataset.n }).then(j => { if (j.error) toast(j.error, 'bad'); cgot(j); });
  if (a === 'fcat') { fcat = v; return render(); }
  if (a === 'fenter' || a === 'fbuy') {
    if (fbusy) return; fbusy = true; const c = fcat; render();
    return (a === 'fbuy' ? fair('buy', { k: v }) : fair('enter', { c, k: v })).then(j => {
      fbusy = false; if (j.error) toast(j.error, 'bad'); else if (a === 'fbuy') toast(`🎁 ${t((WEAR[v] || FURN[v]).name)}`, 'big');
      else toast(`${goodsInfo(j.k).icon} ${fscore(c, j.s)} · ${['🥇', '🥈', '🥉'][j.place - 1] || t('{} место', j.place)}${j.tok ? ` · +${j.tok} 🎟️` : ''}`, 'big');
      fgot(j);
    });
  }
  if (a === 'ktab') { ktab = v; return render(); }
  if (a === 'kf') { kf = kf === v ? '' : v; return render(); }
  if (a === 'kpick') { kat = { b: b.dataset.mb, i: +v }; const x = box(kat.b)[kat.i]; kform = { n: '', p: String(Math.ceil((baseOf(x.k) || x.c / x.n) * 1.3)) }; return render(); }
  if (a === 'kbuy' || a === 'kput' || a === 'ktake') {
    if (kbusy) return; const q = knum();
    if (a === 'kput' && !q) return; kbusy = true; b.disabled = true;
    const r = a === 'kbuy' ? market('buy', { id: +v, n: +b.dataset.n, p: +b.dataset.p }) : a === 'ktake' ? market('take', { id: +v }) : market('sell', { box: kat.b, i: kat.i, k: q.x.k, n: q.n, p: q.p });
    return r.then(j => {
      kbusy = false; kAt = Date.now();
      if (j.error) toast(j.error, 'bad');
      else if (a === 'kbuy') toast(`${goodsInfo(j.k).icon} +${j.n} 🏠 · −${coin(j.sum)}`);
      else if (a === 'ktake') toast(`${goodsInfo(j.k).icon} +${j.n} 🏠`);
      else { kat = null; ktab = 'mine'; }
      kgot(j);
    });
  }
  if (a === 'mtab') { mtab = v; if (v === 'in') act.mailRead(); return render(); }
  if (a === 'mtake') { const r = act.mailTake(+v); if (r && typeof r === 'object') toast(`📎 ${r.coins ? '+' + coin(r.coins) : ''} ${r.g ? goodsInfo(r.g.k).icon + ' ×' + r.g.n + ' 🏠' : ''}`); return err(r); }
  if (a === 'mdel') return err(act.mailDel(+v));
  if (a === 'matt') { mailAt = { b: b.dataset.mb, i: +v }; mailForm.n = ''; return render(); }
  if (a === 'matt0') { mailAt = null; return render(); }
  if (a === 'msend') {
    if (!net.on) return toast('Почта работает только в сетевой игре', 'bad');
    const att = mailAt && box(mailAt.b)?.[mailAt.i], n = att ? Math.min(att.n, Math.max(1, Math.floor(+mailForm.n || att.n))) : 0;
    b.disabled = true;
    return sendMail({ to: mailForm.to, text: mailForm.text, coins: Math.floor(+mailForm.coins || 0), box: att ? mailAt.b : null, i: att ? mailAt.i : null, n }).then(j => {
      if (j.error) { b.disabled = false; return toast(j.error, 'bad'); }
      toast(t('📮 Письмо отправлено: {}', j.to)); mailForm = { to: mailForm.to, text: '', coins: '', n: '' }; mailAt = null; render();
    });
  }
  if (a === 'worder') { const n = +b.dataset.n, r = act.wineOrder(pi, id, v, n); if (!r) toast(`${goodsInfo(v).icon} ×${n} · ${WINE[v].need.map(([g, q]) => `−${q * n} ${goodsInfo(g).icon}`).join(' ')}`); return err(r); }
  if (a === 'ftab') { ftab = v; return render(); }
  if (a === 'forge') { close(); return A.forge(pi, id, v); }
  if (a === 'ogive') { const r = act.orderGive(+v); if (typeof r === 'string') return err(r); toast(`📋 +${coin(r.coins)} · +${r.xp} ⭐`); if (r.gift) toast(`🎁 +${coin(r.gift)}`, 'big'); return; }
  if (a === 'oskip') return err(act.orderSkip(+v));
  if (a === 'pet') { const was = S.pet?.own.length || 0, r = act.petPick(v || null); if (!r && (S.pet?.own.length || 0) > was) toast(`${PETS[v].icon} ${t(PETS[v].name)}!`, 'big'); return err(r); }
  if (a === 'abuy') { const r = act.animalBuy(pi, id); if (!r) toast(`${ANIMALS[item(pi, id).type].icon} +1`); return err(r); }
  if (a === 'bup') { const r = act.buildUp(pi, id); if (!r) toast(`${def(item(pi, id)).icon} ${t('{} ур.', bLv(item(pi, id)))}`, 'big'); return err(r); }
  if (a === 'wtake') { close(); return A.wineTake(pi, id); }
  if (a === 'ctake') { const r = act.craftTake(ex); if (r && r.my) { ctab = 'my'; toast(`${parseMy(r.my).icon} ${t(parseMy(r.my).name)} · +${r.xp} ⭐`, 'big'); } else if (r && r.k) toast(`${goodsInfo(r.k).icon} +${r.n} 🏠 · +${r.xp} ⭐`); return err(r); }
  if (a === 'frot') return err(A.homeRotate(ex));
  if (a === 'fsell') { const my = homeItem(ex)?.my, r = act.furnSell(ex); if (!r) { toast(my ? 'Убрано' : 'Продано'); close(); } return err(r); }
  if (a === 'bktry') { btry = v; return render(); }
  if (a === 'bkno') { btry = null; return render(); }
  if (a === 'bkbuy') { const r = act.bikeBuy(btry || 'red'); btry = null; if (typeof r !== 'string') toast(`🚲 ${t('Велосипед')}!`, 'big'); return err(r); }
  if (a === 'bkok') { const r = act.bikePaint(btry); btry = null; return err(r); }
  if (a === 'bkcart') { const r = act.bikeCart(); if (typeof r !== 'string') toast(`🛒 ${t(CARTS[r.t].name)}!`, 'big'); return err(r); }
  if (a === 'stab') { btry = null; stab = v; isel = null; return render(); }
  if (a === 'sbuy') { const r = act.buy(v, +b.dataset.n); if (r && r.cost != null) toast(`${goodsInfo(v).icon} +${r.n} 🎒 · −${coin(r.cost)}`); return err(r); }
  if (a === 'sellbag') { let sum = 0; for (let i = 0; i < S.bag.length; i++) if (S.bag[i]) { const r = act.sellSlot('bag', i); if (r && r.coins != null) sum += r.coins; } isel = null; if (sum) toast(t('Продано') + ` · +${coin(sum)}`); return render(); }
  if (a === 'like') { const r = act.like(v); if (r && r.on) A.emote('love'); return err(r); }
  if (a === 'wateryard') return A.waterAll(pi);
  if (a === 'mailto') return open('mail', null, null, v);
  if (a === 'visit') return CHAT.visit(v);
  if (a === 'emo') return CHAT.emote(v);
  if (a === 'ttab') { ttab = v; return render(); }

  if (a === 'buyplot') { const r = act.buyPlot(pi); if (!r) { toast('🎉 Участок ваш! Поставьте дом через «Стройку»'); A.setBuild(true); } return err(r); }
  if (a === 'fence') { // сначала примерка, платим по OK
    if (v === S.plots[pi].fence) { dropTry(); return render(); }
    ftry = { pi, style: v }; A.previewFence(pi, v); return render();
  }
  if (a === 'fenceok') { const st = ftry?.style; const r = act.fence(pi, st); if (!r) { A.previewFence(pi, null); ftry = null; toast(t('Новая ограда: {}', t(FENCES[st].name))); render(); } return err(r); }
  if (a === 'fencecancel') { dropTry(); return render(); }
  if (a === 'placehouse') { close(); return A.startPlace('house'); }
  if (a === 'paint') { // сначала примерка, платим по OK
    const k = b.dataset.k; if (!htry || htry.pi !== pi || htry.up) { dropTry(); htry = { pi, h: {} }; }
    if (S.plots[pi].house[k] === v) delete htry.h[k]; else htry.h[k] = v;
    if (!Object.keys(htry.h).length) { dropTry(); return render(); }
    A.previewHouse(pi, { ...htry.h }); return render();
  }
  if (a === 'paintcancel') { dropTry(); return render(); }
  if (a === 'paintok') {
    const ch = Object.entries(htry?.h || {}), cost = isTown(pi) ? 0 : ch.length * PAINT_COST;
    if (S.coins < cost) return toast(t('Не хватает монет'), 'bad');
    for (const [k, val] of ch) { const r = act.paint(pi, k, val); if (r) { err(r); break; } }
    A.previewHouse(pi, null); htry = null; toast(t('Дом перекрашен')); return render();
  }
  if (a === 'hup') { // примерка улучшения
    const real = S.plots[pi].house; if (htry?.up === v) { dropTry(); return render(); }
    dropTry(); htry = { pi, up: v, h: v === 'level' ? { level: (real.level || 1) + 1 } : { ext: { ...real.ext, [v]: 1 } } };
    A.previewHouse(pi, { ...htry.h }); return render();
  }
  if (a === 'hupok') {
    const up = htry?.up; if (!up) return; dropTry(); const r = up === 'level' ? act.upgradeHouse(pi) : act.houseExt(pi, up); if (r) { render(); return err(r); }
    toast(up === 'level' ? '🏠 Дом расширен!' : `${HOUSE_EXT[up].icon} ${t(HOUSE_EXT[up].name)}`, 'big'); return render();
  }
  if (a === 'seed') return open('seed', pi, id);
  if (a === 'plant') { close(); A.setSeed(v); return A.plant(pi, id, v); }
  if (a === 'slot') { wslot = v; return render(); }
  if (a === 'wear') { const r = act.wear(v), W = wearOf(v); if (!r && W) toast(`${W.icon} ` + t('Надето: {}', t(W.name))); return err(r); }
  if (a === 'unwear') return err(act.unwear(v));
  if (a === 'harvest') { close(); return A.harvest(pi, id); }
  if (a === 'grill') return A.grill(pi, id, v);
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
// кукла героя: мягкий «чиби»-рисунок, раскрашенный тем, что надето
// part — фигура с контуром и объёмом (свет слева, тень справа)
const OUT = 'rgba(70,45,30,.45)';
const part = (d, c, w = 2.2) => `<path d="${d}" fill="${c}" stroke="${OUT}" stroke-width="${w}"/><path d="${d}" fill="url(#shade)"/>`;
const limb = (d, c, w) => `<path d="${d}" stroke="${OUT}" stroke-width="${w + 4}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
function figure() {
  const L = wearLook(S.wear), sk = L.skin, sh = L.shirt, pn = L.pants, bt = L.boots, hn = L.gloves || sk, coat = L.shirtK === 'coat', dress = L.shirtK === 'dress', shorts = L.pantsK === 'shorts' || dress;
  const hat = {
    cap: part('M44 54q0-38 36-38t36 38z', L.headC) + part('M84 50h42q4 9-8 11H84z', L.headP?.[1] || L.headC) + '<circle cx="80" cy="17" r="4" fill="#fff8"/>',
    panama: part('M80 54m-46 0a46 10 0 1 0 92 0a46 10 0 1 0-92 0', L.headC) + part('M50 52q2-34 30-34t30 34z', L.headC) + (L.headP ? `<path d="M50 48h60" stroke="${L.headP[1]}" stroke-width="7"/>` : ''),
    straw: part('M80 54m-56 0a56 11 0 1 0 112 0a56 11 0 1 0-112 0', L.headC) + part('M54 50l4-32h44l4 32z', L.headC) + '<path d="M55 42h50v7H55z" fill="#c0453a"/>' + '<path d="M60 26h40M58 34h44" stroke="#0002" stroke-width="2"/>',
    kerchief: part('M42 68q-2-50 38-50t38 50q-8-16-38-18t-38 18z', L.headC) + part('M70 92l10 16 10-16z', L.headC) + '<circle cx="66" cy="34" r="3" fill="#fff9"/><circle cx="92" cy="30" r="3" fill="#fff9"/><circle cx="80" cy="44" r="3" fill="#fff9"/>',
    santa: part('M44 54q2-40 40-42q28 2 42 30l-12 6q-6-8-10-8l12 14z', L.headC) + part('M40 46h80q6 0 6 8t-6 8H40q-6 0-6-8t6-8z', '#f7f3ea') + `<circle cx="122" cy="50" r="9" fill="#f7f3ea" stroke="${OUT}" stroke-width="2"/>`,
    ushanka: part('M36 62h20v34q-10 4-20-2z', '#8a6a50') + part('M104 62h20v32q-10 6-20 2z', '#8a6a50') + part('M42 54q0-40 38-40t38 40z', L.headC) + part('M38 46h84v16q-42 6-84 0z', '#8a6a50'),
    bunny: part('M58 44q-16-46-4-50q14 0 16 46z', L.headC) + part('M102 44q16-46 4-50q-14 0-16 46z', L.headC) + '<path d="M61 34q-8-28-4-32q7 4 7 31zM99 34q8-28 4-32q-7 4-7 31z" fill="#f7b3c6"/><path d="M42 62q4-26 38-26t38 26" fill="none" stroke="#e77fa0" stroke-width="6"/>',
    party: part('M56 48L84-4L106 48q-25 9-50 0z', L.headC) + '<circle cx="84" cy="-2" r="8" fill="#f2b632" stroke="#4a3524" stroke-width="2"/><circle cx="76" cy="36" r="4" fill="#f2b632"/><circle cx="92" cy="30" r="4" fill="#fbf6ea"/><circle cx="82" cy="18" r="3.500" fill="#e8506a"/>',
    witch: part('M52 48L74 2q14-8 26 2l-10 8l18 36z', L.headC) + part('M53 40q27 8 54 0l2 9q-29 8-58 0z', '#e8762a') + part('M26 54q54-16 108 0q-54 15-108 0z', L.headC),
    captain: part('M34 40q4-24 46-24t46 24q-8 10-46 10t-46-10z', L.headC) + part('M46 44h68v13H46z', '#24324a') + part('M54 56h52q-4 6-26 6t-26-6z', '#1c1f28') + '<path d="M46 48h68" stroke="#e8b23a" stroke-width="3"/><circle cx="80" cy="36" r="6" fill="#e8b23a" stroke="#4a3524" stroke-width="1.5"/>',
    pompom: part('M42 56q0-42 38-42t38 42z', L.headC) + part('M38 46h84q6 0 6 8t-6 8H38q-6 0-6-8t6-8z', L.headP?.[1] || '#fbf6ea') + `<circle cx="80" cy="12" r="10" fill="${L.headP?.[1] || '#fbf6ea'}" stroke="#4a3524" stroke-width="2.5"/>`,
    pirate: part('M34 56q-6-14 6-26q20 2 40-14q20 16 40 14q12 12 6 26q-46-14-92 0z', L.headC) + '<path d="M42 32q20 2 38-12q18 14 38 12" fill="none" stroke="#e8b23a" stroke-width="3"/><circle cx="80" cy="37" r="6" fill="#fbf6ea"/><circle cx="77.6" cy="36.5" r="1.4"/><circle cx="82.4" cy="36.5" r="1.4"/>',
  }[L.head] || part('M44 62q-4-46 36-46t36 46q-4-18-18-20q-6 8-18 7q-12-2-18-8q-14 4-18 21z', L.hair) + part('M44 62q-2 14 4 24l4-24z', L.hair, 1.5) + part('M116 62q2 14-4 24l-4-24z', L.hair, 1.5);
  const back = {
    backpack: part('M40 108q0-10 10-10h60q10 0 10 10v62q0 10-10 10H50q-10 0-10-10z', L.backC),
    basket: part('M36 100h88l-8 70q-1 8-9 8H53q-8 0-9-8z', L.backC) + '<path d="M40 118h80M42 136h76M44 154h72" stroke="#0002" stroke-width="3"/><circle cx="62" cy="98" r="10" fill="#e8503a" stroke="' + OUT + '" stroke-width="2"/><circle cx="92" cy="96" r="9" fill="#7cb342" stroke="' + OUT + '" stroke-width="2"/>',
    cape: part('M56 100h48l26 116q-50 10-100 0z', L.backC),
  }[L.back] || '';
  const neck = {
    scarf: part('M60 98q20 12 40 0l2 10q-22 14-44 0z', L.neckC) + part('M88 106h11l3 30h-12z', L.neckC) + '<path d="M90 128h11" stroke="#0003" stroke-width="2"/>',
    candy: part('M60 98q20 12 40 0l2 10q-22 14-44 0z', L.neckC) + part('M88 106h11l3 34h-12z', L.neckC) + `<path d="M66 102l-1 10M78 105v11M91 104l2 10M90 116h11M91 126h11M91 136h11" stroke="${L.neckP?.[1] || '#fbf6ea'}" stroke-width="5"/>`,
    beads: `<path d="M62 102q18 24 36 0" fill="none" stroke="${L.neckC}" stroke-width="6" stroke-linecap="round" stroke-dasharray=".1 8"/>`,
  }[L.neck] || '';
  const belt = {
    belt: `<path d="M52 150h56v9H52z" fill="${L.beltC}" stroke="${OUT}" stroke-width="1.5"/><rect x="74" y="148" width="12" height="13" rx="2" fill="#e2bd55" stroke="${OUT}" stroke-width="1.5"/>`,
    tools: `<path d="M52 150h56v9H52z" fill="${L.beltC}"/>` + part('M44 154h14v20q0 4-4 4h-6q-4 0-4-4z', L.beltC, 1.5) + part('M102 154h14v20q0 4-4 4h-6q-4 0-4-4z', L.beltC, 1.5),
    apron: part('M58 118h44l6 62q-28 6-56 0z', L.beltC) + '<path d="M66 150h28v12H66z" fill="#0001"/>',
  }[L.belt] || '';
  const overalls = L.pantsK === 'overalls' && !dress ? part('M62 120h36v38H62z', pn, 1.5) + `<path d="M62 120l-6-18M98 120l6-18" stroke="${pn}" stroke-width="6" stroke-linecap="round"/><circle cx="66" cy="124" r="2.5" fill="#e2bd55"/><circle cx="94" cy="124" r="2.5" fill="#e2bd55"/>` : '';
  const legs = shorts
    ? (dress ? '' : part('M54 152h24l-1 34H55zM82 152h24l-1 34H83z', pn)) + limb('M66 182v32', sk, 15) + limb('M94 182v32', sk, 15)
    : part('M54 152h25l-2 66H56zM81 152h25l-2 66H83z', pn) + '<path d="M80 160v20" stroke="#0002" stroke-width="2"/>';
  const boots = L.bootsK === 'tall'
    ? part('M54 190h24v32q0 6-6 6H50q-6 0-5-6q1-6 9-8z', bt) + part('M82 190h24v24q8 2 9 8q1 6-5 6H88q-6 0-6-6z', bt)
    : part('M54 210h24v12q0 6-6 6H50q-7 0-6-6q1-8 10-12z', bt) + part('M82 210h24q9 4 10 12q1 6-6 6H88q-6 0-6-6z', bt);
  const PO = 'M56 102q24-8 48 0q10 4 10 16l-4 40q-1 8-10 8H60q-9 0-10-8l-4-40q0-12 10-16z', PD_ = 'M58 100h44q8 2 10 12l14 86q-46 10-92 0l14-86q2-10 10-12z', over = (d, P, id) => P ? `<path d="${d}" fill="url(#${id})"/>` : '', SP2 = L.shirtP, defs = [['shirtP', 'pS'], ['pantsP', 'pP'], ['backP', 'pB'], ['beltP', 'pA']].map(([k, id]) => L[k] ? svgPat(id, L[k][0], L[k][1]) : '').join('');
  const mine = SP2 ? dress ? over(PD_, SP2, 'pS') + part('M51 144h58v8H51z', SP2[1], 1.2) + part('M36 190q44 10 88 0l2 8q-46 10-92 0z', SP2[1], 1.2) : over(PO, SP2, 'pS') + part('M62 98q18 10 36 0l3 8q-21 12-42 0z', SP2[1], 1.2) + (L.shirtK === 'jumper' ? part('M51 158h58q-1 9-9 9H60q-8 0-9-9z', SP2[1], 1.2) : '') : '';
  const torso = coat ? part('M56 102q24-8 48 0q10 4 10 16l8 70q-42 10-84 0l8-70q0-12 10-16z', sh) : dress ? part('M58 100h44q8 2 10 12l14 86q-46 10-92 0l14-86q2-10 10-12z', sh) : part('M56 102q24-8 48 0q10 4 10 16l-4 40q-1 8-10 8H60q-9 0-10-8l-4-40q0-12 10-16z', sh);
  const pattern = coat ? part('M37 182q43 10 86 0l1 12q-44 10-88 0z', '#f7f3ea') + part('M74 104h12v84H74z', '#f7f3ea') + part('M58 98q22 12 44 0l3 11q-25 12-50 0z', '#f7f3ea') + part('M48 146h64v9H48z', '#3a2c24') + '<rect x="72" y="144" width="16" height="13" rx="3" fill="#e2bd55"/>' : L.shirtK === 'uniform' ? '<path d="M80 104v66" stroke="#0003" stroke-width="2"/><path d="M50 152h60v8H50z" fill="#1c1f28"/><g fill="#e8b83a">' + [112, 124, 136, 148].map(y => `<circle cx="73" cy="${y}" r="2.6"/><circle cx="87" cy="${y}" r="2.6"/>`).join('') + '<rect x="75" y="151" width="10" height="10" rx="2"/></g>' : L.shirtK === 'stripes' ? '<path d="M50 112h60M50 122h60M50 132h60M50 142h60M50 152h60M50 162h60" stroke="#2f5f9c" stroke-width="4"/>' : L.shirtK === 'check' ? '<path d="M50 120h60M50 136h60M50 152h60M66 102v62M94 102v62" stroke="#0002" stroke-width="3"/>' : L.shirtK === 'knit' ? '<path d="M50 126h60M50 134h60M50 142h60" stroke="#fff7" stroke-width="3"/>' : '';
  const sleeve = dress ? sk : sh;
  return `<svg viewBox="0 0 160 240" aria-hidden="true">
    <defs><linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a2010" stop-opacity=".2"/></linearGradient>
      <radialGradient id="glow" cx=".5" cy=".42" r=".55"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient>${defs}</defs>
    <ellipse cx="80" cy="118" rx="76" ry="112" fill="url(#glow)"/>
    <ellipse cx="80" cy="230" rx="46" ry="7" fill="#3a2a1e" opacity=".16"/>
    ${back}${L.back === 'cape' ? over('M56 100h48l26 116q-50 10-100 0z', L.backP, 'pB') : ''}${legs}${dress ? '' : over(shorts ? 'M54 152h24l-1 34H55zM82 152h24l-1 34H83z' : 'M54 152h25l-2 66H56zM81 152h25l-2 66H83z', L.pantsP, 'pP')}${boots}
    ${limb('M56 112q-14 18-16 46', sleeve, 15)}${limb('M104 112q14 18 16 46', sleeve, 15)}
    <circle cx="40" cy="164" r="${L.gloves ? 9 : 8}" fill="${hn}" stroke="${OUT}" stroke-width="2"/><circle cx="120" cy="164" r="${L.gloves ? 9 : 8}" fill="${hn}" stroke="${OUT}" stroke-width="2"/>
    ${torso}${pattern}${mine}${overalls}${belt}${L.belt === 'apron' && L.beltP ? over('M58 118h44l6 62q-28 6-56 0z', 1, 'pA') + `<path d="M52 150h56" stroke="${L.beltP[1]}" stroke-width="5"/>` : ''}
    ${part('M71 88h18v16H71z', sk, 1.5)}
    <circle cx="44" cy="66" r="8" fill="${sk}" stroke="${OUT}" stroke-width="2"/><circle cx="116" cy="66" r="8" fill="${sk}" stroke="${OUT}" stroke-width="2"/>
    ${part('M80 26c22 0 36 16 36 38s-14 32-36 32-36-10-36-32 14-38 36-38z', sk)}
    <ellipse cx="62" cy="76" rx="7" ry="4.5" fill="#ff7b6b" opacity=".35"/><ellipse cx="98" cy="76" rx="7" ry="4.5" fill="#ff7b6b" opacity=".35"/>
    <ellipse cx="68" cy="65" rx="4.6" ry="6" fill="#2a2420"/><ellipse cx="92" cy="65" rx="4.6" ry="6" fill="#2a2420"/>
    <circle cx="69.8" cy="62.6" r="1.8" fill="#fff"/><circle cx="93.8" cy="62.6" r="1.8" fill="#fff"/>
    <path d="M62 54q6-4 11-1M87 53q5-3 11 1" stroke="${L.hair}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="M73 79q7 6 14 0" stroke="#8a4a3a" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    ${hat}${neck}
  </svg>`;
}
function wslotCell(s) {
  const w = wearOf(S.wear[s]);
  return `<button class="slot ${w ? 'f' : ''} ${wslot === s ? 'on' : ''}" data-a="slot" data-v="${s}" title="${t(SLOTS[s])}${w ? ': ' + t(w.name) : ' — ' + t('пусто')}">
    <span class="si ${w ? '' : 'empty'}">${w ? w.my ? img(myIcon(w.id), w.icon, 'fi') : w.icon : SLOT_EMPTY[s]}</span>${w ? `<i style="background:${w.c}"></i>` : ''}</button>`;
}
let ptab = 'look'; // вкладка окна персонажа
function petPanel(L) {
  return '<div class="list">' + Object.entries(PETS).map(([k, d]) => {
    const own = S.pet?.own.includes(k), on = S.pet?.k === k, lock = !own && (d.gift || L < d.lvl); if (d.gift && !own && (d.win || !holiday())) return '';
    return `<div class="line ${lock ? 'lock' : ''} ${on ? 'worn' : ''}">${img(petIcon(k), d.icon, 'li')}<div><b>${t(d.name)}</b><div class="finds">${d.finds.map(f => f === 'coins' ? '<i class="mc s"></i>' : goodsInfo(f).icon).join(' ')}</div></div>
      ${on ? `<button data-a="pet" data-v="" class="ghost">${t('Отпустить')}</button>` : lock ? `<span class="ab">${d.gift ? '🎄🎁' : t('🔒 {} ур.', d.lvl)}</span>` : own ? `<button data-a="pet" data-v="${k}">${t('Позвать')}</button>` : `<button data-a="pet" data-v="${k}" ${S.coins < d.price ? 'disabled' : ''}>${coin(d.price)}</button>`}</div>`;
  }).join('') + '</div>';
}
// знак у бонуса умения: прибавка к урожаю и находкам или время работы
const skillSign = { garden: '🥕 +', forager: '🍄 +', wood: '⏱ −', carpenter: '⏱ −', smith: '⏱ −', miner: '⏱ −', tailor: '⏱ −', fisher: '⏱ −', cook: '⏱ −' };
function heroPanel() {
  const L = level().lvl, cur = S.wear[wslot];
  const tabs = `<h2>🧑‍🌾 ${S.name || ME.login || t('Персонаж')}</h2><div class="ptabs"><button data-a="ptab" data-v="look" class="${ptab === 'look' ? 'on' : ''}">👕 ${t('Одежда')}</button><button data-a="ptab" data-v="skills" class="${ptab === 'skills' ? 'on' : ''}">⭐ ${t('Умения')}</button><button data-a="ptab" data-v="pet" class="${ptab === 'pet' ? 'on' : ''}">🐾 ${t('Питомец')}</button><button data-a="ptab" data-v="fr" class="${ptab === 'fr' ? 'on' : ''}">❤️ ${t('Друзья')}</button></div>`;
  if (ptab === 'fr') return tabs + friendList();
  if (ptab === 'pet') return tabs + petPanel(L);
  if (ptab === 'skills') return tabs + `<div class="mytools">${Object.keys(TOOLS).map(k => `<span title="${t(TOOLS[k].name)}">${toolIcon(k, toolLv(k))}<i>${'★'.repeat(toolLv(k)) || '·'}</i></span>`).join('')}</div>` + '<div class="skills">' + Object.entries(SKILLS).map(([k, s]) => { const o = skillOf(S.skills?.[k]); return `<div class="skill"><span class="li">${s.icon}</span><div><b>${t(s.name)}</b><div class="pb"><div style="width:${o.cur / o.need * 100}%"></div></div></div>${skillUp(k, S.skills?.[k]) ? `<i>${skillSign[k]}${Math.round(skillUp(k, S.skills[k]) * 100)}%</i>` : ''}<em>${o.lvl}</em></div>`; }).join('') + '</div>';
  let h = tabs + `
    <div class="doll"><div class="col">${LEFT.map(wslotCell).join('')}</div><div class="fig">${figure()}</div><div class="col">${RIGHT.map(wslotCell).join('')}</div></div>
    <h3>${t(SLOTS[wslot])}</h3><div class="list">`;
  if (cur && !MUST_WEAR.has(wslot)) h += `<div class="line"><span class="li">✖</span><div><b>${t('Снять')}</b></div><button data-a="unwear" data-v="${wslot}">${t('Снять')}</button></div>`;
  for (const k of new Set(S.mk || [])) { const w = parseMy(k); if (w?.slot !== wslot) continue; const on = cur === k; h += `<div class="line ${on ? 'worn' : ''}"><span class="li">${img(myIcon(k), w.icon, 'fi')}</span><div><b>${t(w.name)}</b><div class="ab"><span class="dot" style="background:${w.c}"></span><span class="dot" style="background:${w.c2}"></span></div></div>${on ? `<span class="ab okk">${t('надето')}</span>` : `<button data-a="wear" data-v="${k}">${t('Надеть')}</button>`}</div>`; }
  for (const [k, w] of Object.entries(WEAR).filter(([, w]) => w.slot === wslot)) {
    const own = S.owned.includes(k), on = cur === k, lock = !own && (w.gift || L < w.lvl); if (w.gift && !own && (w.fair || !holiday())) continue;
    h += `<div class="line ${lock ? 'lock' : ''} ${on ? 'worn' : ''}"><span class="li">${w.icon}</span><div><b>${t(w.name)}</b><div class="ab"><span class="dot" style="background:${w.c}"></span></div></div>
      ${on ? `<span class="ab okk">${t('надето')}</span>` : lock ? `<span class="ab">${w.gift ? '🎄🎁' : t('🔒 {} ур.', w.lvl)}</span>` : own ? `<button data-a="wear" data-v="${k}">${t('Надеть')}</button>` : `<button data-a="wear" data-v="${k}" ${S.coins < w.price ? 'disabled' : ''}>${coin(w.price)}</button>`}</div>`;
  }
  return h + '</div>';
}

// ---------- план посёлка (как схема участков в жилом комплексе) ----------
let mapKey = '';
function renderMap() {
  const key = S.plots.map(p => (p.owner || '') + (p.off ? '-' : '') + (p.pub?.name || '')).join() + '|' + nextPlotPrice() + '|' + PLOTS.length;
  if (key === mapKey) return; mapKey = key;
  // границы: улицы и все участки, в том числе новые
  let MX0 = -CROSS2 - 4, MX1 = CROSS2 + 4, MZ0 = RAIL.z - 5, MZ1 = ROADS[ROADS.length - 1] + 4;
  PLOTS.forEach(P => { if (P.off) return; MX0 = Math.min(MX0, P.x - PW / 2 - 2); MX1 = Math.max(MX1, P.x + PW / 2 + 2); MZ0 = Math.min(MZ0, P.z - PD / 2 - 2); MZ1 = Math.max(MZ1, P.z + PD / 2 + 2); });
  for (const s of SITES) { MX0 = Math.min(MX0, s.x - 9); MX1 = Math.max(MX1, s.x + 9); }
  const W = MX1 - MX0, H = MZ1 - MZ0;
  let h = `<svg viewBox="${MX0} ${MZ0} ${W} ${H}" preserveAspectRatio="xMidYMid meet">`;
  h += `<rect x="${MX0}" y="${MZ0}" width="${W}" height="${H}" fill="#cfe5a8"/>`;
  for (const z of ROADS) h += `<rect x="${MX0}" y="${z - 2.3}" width="${W}" height="4.6" fill="#e9e2d2"/><rect x="${MX0}" y="${z - 1.6}" width="${W}" height="3.2" fill="#8c8f94"/>`;
  for (const x of CROSSES) h += `<rect x="${x - 3.2}" y="${ROADS[0]}" width="6.4" height="${ROADS[ROADS.length - 1] - ROADS[0]}" fill="#e9e2d2"/><rect x="${x - 2}" y="${ROADS[0]}" width="4" height="${ROADS[ROADS.length - 1] - ROADS[0]}" fill="#8c8f94"/>`;
  h += `<path d="M${MX0} ${RAIL.z}H${MX1}" stroke="#6b5a48" stroke-width="3.4" stroke-dasharray="1.2 1.8"/><path d="M${MX0} ${RAIL.z - .9}H${MX1}M${MX0} ${RAIL.z + .9}H${MX1}" stroke="#7d848c" stroke-width=".6"/><rect x="${RAIL.x - 1.2}" y="${RAIL.z + 2}" width="2.4" height="${ROADS[0] - RAIL.z - 4}" fill="#e9e2d2"/>`;
  for (const f of ALL_PATHS) h += `<rect x="${f.x - 1.2}" y="${f.z0}" width="2.4" height="${f.z1 - f.z0}" fill="#e9e2d2"/>`;
  h += `<rect x="${MX0}" y="${RIVER.z0}" width="${W}" height="${RIVER.z1 - RIVER.z0}" fill="#7cc6de"/><rect x="${-QUAY_X}" y="${QUAY - 1}" width="${QUAY_X * 2}" height="2" fill="#e9e2d2"/>`;
  for (const bx of BRIDGES) h += `<rect x="${bx - 1.2}" y="${ROADS[ROADS.length - 1] + 2}" width="2.4" height="${QUAY - ROADS[ROADS.length - 1] - 2}" fill="#e9e2d2"/><rect x="${bx - 1.5}" y="${RIVER.z0 - .8}" width="3" height="${RIVER.z1 - RIVER.z0 + 1.6}" fill="#b8854a"/>`;
  PLOTS.forEach((P, i) => {
    if (P.off || !S.plots[i]) return;
    const o = S.plots[i].owner, c = o === 'me' ? 'me' : o === 'town' ? 'pub' : o ? 'nb' : 'sl', g = gateOut(i);
    h += `<g class="mp ${c}" data-p="${i}"><title>${t('Участок № {}', i + 1)} — ${o === 'me' ? t('ваш') : o ? t(neighbor(i)?.name || 'сосед') : t('продаётся')}</title>
      <rect x="${P.x - PW / 2 + .4}" y="${P.z - PD / 2 + .4}" width="${PW - .8}" height="${PD - .8}" rx="1.2"/>
      <rect class="gt" x="${g.x - 1.2}" y="${g.z - P.f * 1.1 - .5}" width="2.4" height="1"/>
      <text x="${P.x}" y="${P.z + 2.2}">${i + 1}</text>${o === 'me' ? `<text class="ic" x="${P.x}" y="${P.z - 3}">🏡</text>` : o === 'town' ? `<text class="ic" x="${P.x}" y="${P.z - 3}">${neighbor(i).icon}</text>` : ''}</g>`;
  });
  h += `<g class="mp pit" data-pit="1"><title>${t('Шахта')}</title><circle cx="${PITDOOR.x}" cy="${PITDOOR.z - 1}" r="6" fill="#f4e6c8" stroke="#4a3524" stroke-width=".8"/><text x="${PITDOOR.x}" y="${PITDOOR.z + 1.6}" style="font-size:7px">⛏</text></g>`;
  for (const s of SITES) h += `<g class="mp pit" data-site="${s.k}"><title>${t(PROJECTS[s.k].name)}</title><circle cx="${s.x}" cy="${s.z + 1}" r="7" fill="#f4e6c8" stroke="#4a3524" stroke-width=".8"/><text x="${s.x}" y="${s.z + 4.2}" style="font-size:8.5px">${PROJECTS[s.k].icon}</text></g>`;
  h += `<g class="mp pit" data-fair="1"><title>${t('Ярмарка')}</title><circle cx="${FAIR.x}" cy="${FAIR.z + 3}" r="7" fill="#f4e6c8" stroke="#4a3524" stroke-width=".8"/><text x="${FAIR.x}" y="${FAIR.z + 6.2}" style="font-size:8.5px">🎪</text></g>`;
  h += `<g class="mp pit" data-museum="1"><title>${t('Музей')}</title><circle cx="${MUSEUM.x}" cy="${MUSEUM.z + 2}" r="7" fill="#f4e6c8" stroke="#4a3524" stroke-width=".8"/><text x="${MUSEUM.x}" y="${MUSEUM.z + 5.2}" style="font-size:8.5px">🏛️</text></g>`;
  if (holiday()) for (const [k, s, i, n] of [['rink', RINK, '⛸️', 'Каток'], ['hill', HILL, '🛷', 'Горка']]) h += `<g class="mp pit" data-fun="${k}"><title>${t(n)}</title><circle cx="${s.x}" cy="${s.z + 2}" r="7" fill="#dff1fb" stroke="#4a3524" stroke-width=".8"/><text x="${s.x}" y="${s.z + 5.2}" style="font-size:8.5px">${i}</text></g>`;
  { const F = festAt(now()); if (F) h += `<g class="mp pit" data-fest="1"><title>${t(FESTS[F.k].name)}</title><circle cx="${RINK.x}" cy="${RINK.z + 2}" r="7" fill="#ffe9b0" stroke="#4a3524" stroke-width=".8"/><text x="${RINK.x}" y="${RINK.z + 5.2}" style="font-size:8.5px">${FESTS[F.k].icon}</text></g>`; }
  h += `<g class="mp pit" data-rail="1"><title>${t('Железная дорога')}</title><circle cx="${RAIL.x}" cy="${RAIL.z + 5}" r="7" fill="#f4e6c8" stroke="#4a3524" stroke-width=".8"/><text x="${RAIL.x}" y="${RAIL.z + 8.2}" style="font-size:8.5px">🚂</text></g>`;
  h += `<g class="mp pit" data-cafe="1"><title>${t('Кафе')}</title><circle cx="${CAFE.x}" cy="${CAFE.z}" r="7" fill="#f4e6c8" stroke="#4a3524" stroke-width=".8"/><text x="${CAFE.x}" y="${CAFE.z + 3.2}" style="font-size:8.5px">☕</text></g>`;
  h += `<g class="mp pit" data-ship="1"><title>${t('Причал')}</title><circle cx="${PIER.x}" cy="${PIER.z - 2}" r="7" fill="#dff1fb" stroke="#4a3524" stroke-width=".8"/><text x="${PIER.x}" y="${PIER.z + 1.2}" style="font-size:8.5px">⛴️</text></g>`;
  for (const m of MARKETS) h += `<g class="mp pit" data-market="1"><title>${t('Рынок')}</title><circle cx="${m.x}" cy="${m.z - 4}" r="4.6" fill="#f4e6c8" stroke="#4a3524" stroke-width=".8"/><text x="${m.x}" y="${m.z - 2}" style="font-size:5.5px">⚖️</text></g>`;
  h += `<circle id="mhero" r="2" fill="#e0703a" stroke="#fff" stroke-width=".8"/><rect id="mview" fill="none" stroke="#3a2a1e" stroke-width=".6" stroke-dasharray="2 1.4" rx="2"/></svg>`;
  $('#mapb').innerHTML = h;
}
// находки леса на плане, пока действует подзорная труба: список [x, z, редкая]
let spySig = '';
export function mapSpy(L) {
  const g = $('#mhero')?.parentNode, sig = L.length + ':' + L.map(q => q[0] | 0).join(); if (!g || (sig === spySig && (!L.length || g.querySelector('.mspy')))) return; spySig = sig;
  g.querySelectorAll('.mspy').forEach(x => x.remove()); $('#mhero').insertAdjacentHTML('beforebegin', L.map(([x, z, r]) => `<circle class="mspy" cx="${x}" cy="${z}" r="${r ? 3.4 : 2.4}" fill="${r ? '#8a4ad8' : '#e23d2f'}" stroke="#fff" stroke-width=".8"/>`).join(''));
}
export function mapTick(hx, hz, vx, vz, dist) {
  const c = $('#mhero'), v = $('#mview'); if (!c) return;
  c.setAttribute('cx', hx); c.setAttribute('cy', hz);
  const w = dist * 1.1, d = dist * .8; v.setAttribute('x', vx - w / 2); v.setAttribute('y', vz - d / 2); v.setAttribute('width', w); v.setAttribute('height', d);
}
