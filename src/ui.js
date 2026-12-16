// Интерфейс поверх сцены: верхняя панель, цель, окна справа, каталог, всплывающие надписи.
import { S, bus, act, level, goal, def, item, isMine, neighbor, progress, ready, timeLeft, harvestValue, uyut, plotBonus, nextPlotPrice, helpsLeft, reset } from './state.js';
import { ITEMS, CROPS, CATS, FENCES, ROOF_TYPES, ROOF_COLORS, WALL_COLORS, DOOR_COLORS, SHUTTER_COLORS, PAINT_COST, HOUSE_LEVELS, UYUT_CAP, HELPS_PER_DAY, HELP_SHARE } from './data.js';

const $ = s => document.querySelector(s);
let A, cur = null, cat = 'garden';
const coin = n => `${Math.round(n).toLocaleString('ru-RU')} <i class="c">🪙</i>`;
export const fmt = s => { s = Math.ceil(s); if (s < 60) return s + ' с'; const m = Math.floor(s / 60); if (m < 60) return m + ' мин' + (s % 60 && m < 10 ? ' ' + (s % 60) + ' с' : ''); return Math.floor(m / 60) + ' ч ' + (m % 60) + ' мин'; };

export function init(api) {
  A = api;
  document.body.insertAdjacentHTML('beforeend', `
  <div id="top">
    <div class="brand"><span class="logo">🏡</span><div><div class="sn">Задворки</div><div class="sub">улица Садовая</div></div></div>
    <div class="chip money" id="money"></div>
    <div class="chip lvl" id="lvl"><b id="lv"></b><div class="xb"><div id="xb"></div></div><small id="xt"></small></div>
    <div class="sp"></div>
    <button id="mine" title="Показать мои участки">🏠 Мой участок</button>
    <button id="bbtn">🔨 Обустроить</button>
    <button id="gfx" title="Качество графики">⚙</button>
    <button id="hlp" title="Как играть">?</button>
  </div>
  <div id="goal"></div>
  <div id="panel" class="hide"></div>
  <div id="catalog" class="hide"><div class="tabs"></div><div class="cards"></div></div>
  <div id="placebar" class="hide"><span id="pt"></span><button id="prot">⟳ Повернуть</button><button id="pcancel">Отмена</button></div>
  <div id="toasts"></div>
  <div id="floaters"></div>
  <div id="keys">Клик по земле — идти · перетаскивание, WASD — камера · колесо — ближе/дальше · ПКМ или Q/E — поворот</div>
  <dialog id="help"><h2>Задворки</h2>
    <p>Улица Садовая: двенадцать участков, на некоторых уже живут соседи. Обустраивайте свой двор, растите урожай и покупайте соседние участки.</p>
    <p><b>Урожай.</b> Нажмите на пустую грядку и выберите семена. Когда над грядкой или деревом появится значок — нажмите, и вы пойдёте собирать. Можно нажать на несколько подряд — дела встанут в очередь.</p>
    <p><b>Обустроить.</b> Кнопка сверху открывает каталог: дом, грядки, сад, курятник, уют, дорожки. В этом режиме нажатие на свой предмет позволяет переставить, повернуть (R) или продать его.</p>
    <p><b>Уют</b> — клумбы, скамейки, пруд, беседка — прибавляет к доходу всего участка до +${UYUT_CAP}%. Колодец ускоряет рост вокруг, пугало и улей прибавляют урожай.</p>
    <p><b>Соседи.</b> Зайдите к соседу и соберите поспевшее — получите ${Math.round(HELP_SHARE * 100)}% выручки и опыт, до ${HELPS_PER_DAY} раз в день у каждого.</p>
    <p>Прогресс сохраняется в этом браузере; растения растут и без вас.</p>
    <div class="row"><button id="hclose">Играть</button><button id="hreset" class="ghost">Начать заново</button></div>
  </dialog>`);
  $('#bbtn').onclick = () => A.setBuild(!A.build());
  $('#mine').onclick = () => A.focusMine();
  $('#gfx').onclick = () => toast('Графика: ' + A.nextQuality());
  $('#hlp').onclick = () => $('#help').showModal();
  $('#hclose').onclick = () => $('#help').close();
  $('#hreset').onclick = () => { if (confirm('Стереть прогресс и начать сначала?')) reset(); };
  $('#pcancel').onclick = () => A.cancelPlace();
  $('#prot').onclick = () => A.rotatePlace();
  $('#panel').addEventListener('click', onPanel);
  $('#catalog').addEventListener('click', e => {
    const t = e.target.closest('[data-cat]'); if (t) { cat = t.dataset.cat; renderCatalog(); return; }
    const c = e.target.closest('[data-buy]'); if (c && !c.classList.contains('lock')) A.startPlace(c.dataset.buy);
  });
  bus.addEventListener('change', refresh);
  bus.addEventListener('level', e => { toast(`⭐ Новый уровень ${e.detail.lvl}! Подарок ${e.detail.bonus} 🪙`, 'big'); renderCatalog(); });
  bus.addEventListener('goal', e => toast(`✔ Цель выполнена: ${e.detail.text} · +${e.detail.reward} 🪙`, 'big'));
  if (!localStorage.getItem('zadvorki-seen')) { localStorage.setItem('zadvorki-seen', '1'); $('#help').showModal(); }
  refresh();
}

export function toast(t, cls = '') {
  const el = document.createElement('div'); el.className = 'toast ' + cls; el.innerHTML = t; $('#toasts').appendChild(el);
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
  const L = level();
  $('#lv').textContent = '⭐ ' + L.lvl; $('#xb').style.width = (L.cur / L.need * 100) + '%'; $('#xt').textContent = `${L.cur}/${L.need}`;
  const g = goal();
  $('#goal').innerHTML = g ? `<small>Цель</small> ${g.text} <b>+${g.reward} 🪙</b>` : '<small>Цели</small> Все цели выполнены — улица ваша!';
  $('#bbtn').classList.toggle('on', A.build());
  if (A.build()) renderCatalog();
  if (cur) render();
}

// ---------- каталог ----------
export function showCatalog(on) { $('#catalog').classList.toggle('hide', !on); if (on) renderCatalog(); }
function renderCatalog() {
  const L = level().lvl, picked = A.placing();
  $('#catalog .tabs').innerHTML = CATS.map(([k, n, i]) => `<button data-cat="${k}" class="${k === cat ? 'on' : ''}">${i} ${n}</button>`).join('');
  $('#catalog .cards').innerHTML = Object.entries(ITEMS).filter(([k, d]) => d.cat === cat && k !== 'house').map(([k, d]) => {
    const lock = L < d.lvl, poor = S.coins < d.price;
    return `<div class="card ${lock ? 'lock' : ''} ${poor && !lock ? 'poor' : ''} ${picked === k ? 'on' : ''}" data-buy="${k}" title="${d.desc}">
      <div class="ci">${d.icon}</div><div class="cn">${d.name}</div>
      <div class="cp">${lock ? `🔒 ${d.lvl} ур.` : coin(d.price)}</div>
      <div class="cs">${d.w}×${d.d}${d.uyut ? ` · уют +${d.uyut}` : d.prod ? ` · ${d.prod.icon} ${d.prod.coins}` : ''}</div></div>`;
  }).join('');
}
export function placeBar(text) { $('#placebar').classList.toggle('hide', !text); if (text) $('#pt').innerHTML = text; }

// ---------- окна ----------
export function open(kind, pi, id) { cur = { kind, pi, id }; render(); }
export function close() { cur = null; $('#panel').classList.add('hide'); }
export const current = () => cur;
export function tick() { if (cur && (cur.kind === 'item' || cur.kind === 'seed')) render(); }

const ownerName = pi => isMine(pi) ? 'Ваш участок' : neighbor(pi) ? neighbor(pi).name : 'Продаётся';
function render() {
  const { kind, pi, id } = cur, p = S.plots[pi], it = id != null ? item(pi, id) : null;
  if (id != null && !it) return close();
  let h = '<button class="x" data-a="close">✕</button>';
  if (kind === 'plot') {
    const n = neighbor(pi);
    h += `<h2>Участок № ${pi + 1}</h2><div class="ab">${ownerName(pi)}${n ? ` · помочь сегодня: ${helpsLeft(n.id)} из ${HELPS_PER_DAY}` : ''}</div>`;
    if (p.owner) h += `<div class="stats"><div>🌷 Уют <b>${uyut(pi)}</b></div><div>📈 Доход <b>+${Math.round(plotBonus(pi) * 100)}%</b></div><div>📦 Предметов <b>${p.items.length}</b></div></div>`;
    if (!p.owner) {
      const price = nextPlotPrice();
      h += `<p class="ab">Пустой участок 12 × 16 м с калиткой на улицу. Можно построить всё с нуля.</p><button data-a="buyplot" ${S.coins < price ? 'disabled' : ''}>Купить за ${coin(price)}</button>`;
    } else if (isMine(pi)) {
      h += `<h3>Ограда</h3><div class="opts">${Object.entries(FENCES).map(([k, f]) => `<button data-a="fence" data-v="${k}" class="${p.fence === k ? 'on' : ''}">${f.name}${f.price && p.fence !== k ? ` · ${f.price}` : ''}</button>`).join('')}</div>`;
      if (!p.items.some(o => o.type === 'house')) h += `<h3>Дом</h3><p class="ab">На участке нет дома.</p><button data-a="placehouse">Поставить дом</button>`;
      if (p.items.some(o => o.type === 'shed')) h += `<div class="row"><button data-a="all">🧺 Собрать всё поспевшее</button></div>`;
    } else if (n) h += `<p class="ab">Заходите в гости: если у соседа что-то поспело, соберите — получите ${Math.round(HELP_SHARE * 100)}% выручки.</p>`;
  } else if (kind === 'house') {
    const hs = p.house, L = hs.level || 1, nx = HOUSE_LEVELS[L];
    h += `<h2>${HOUSE_LEVELS[L - 1].name}</h2><div class="ab">Покраска — ${PAINT_COST} 🪙 · доход участка ${HOUSE_LEVELS[L - 1].bonus ? '+' + HOUSE_LEVELS[L - 1].bonus * 100 + '%' : 'без надбавки'}</div>`;
    h += `<h3>Крыша</h3><div class="opts">${ROOF_TYPES.map(([k, n]) => `<button data-a="paint" data-k="roof" data-v="${k}" class="${hs.roof === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    for (const [k, n, list] of [['roofColor', 'Цвет крыши', ROOF_COLORS], ['wall', 'Стены', WALL_COLORS], ['door', 'Дверь', DOOR_COLORS], ['shutters', 'Ставни', SHUTTER_COLORS]])
      h += `<h3>${n}</h3><div class="sw">${list.map(c => `<button data-a="paint" data-k="${k}" data-v="${c}" style="background:${c}" class="${hs[k] === c ? 'on' : ''}"></button>`).join('')}</div>`;
    if (nx) h += `<h3>Расширить: ${nx.name}</h3><div class="ab">Доход участка +${nx.bonus * 100}%</div><button data-a="upgrade" ${level().lvl < nx.lvl || S.coins < nx.price ? 'disabled' : ''}>${level().lvl < nx.lvl ? `🔒 с ${nx.lvl} уровня` : 'Расширить за ' + coin(nx.price)}</button>`;
  } else if (kind === 'seed') {
    const L = level().lvl;
    h += `<h2>${def(it).name}: что посадить?</h2><div class="ab">Семена оплачиваются сразу, урожай — когда поспеет.</div><div class="list">`;
    for (const [k, c] of Object.entries(CROPS)) {
      const lock = L < c.lvl, val = harvestValue(pi, { ...it, crop: { k } });
      h += `<div class="line ${lock ? 'lock' : ''}"><span class="li">${c.icon}</span><div><b>${c.name}</b><div class="ab">${fmt(c.time * (def(it).speed || 1))} · выручка ${coin(val.coins)} · ⭐${c.xp}</div></div>
        ${lock ? `<span class="ab">🔒 ${c.lvl} ур.</span>` : `<button data-a="plant" data-v="${k}" ${S.coins < c.seed ? 'disabled' : ''}>${coin(c.seed)}</button>`}</div>`;
    }
    h += '</div>';
  } else if (kind === 'item') {
    const d = def(it), mine = isMine(pi), pr = progress(pi, it);
    h += `<h2>${d.icon} ${d.name}</h2><div class="ab">${ownerName(pi)}</div><p class="ab">${d.desc}</p>`;
    if (d.bed || d.prod) {
      const what = d.bed ? (it.crop ? CROPS[it.crop.k].name : 'пусто') : d.prod.icon;
      if (pr >= 1) {
        const v = harvestValue(pi, it), help = !mine;
        h += `<div class="state okk">Поспело: ${what}</div>`;
        h += help ? `<button data-a="harvest" ${helpsLeft(S.plots[pi].owner) <= 0 ? 'disabled' : ''}>Помочь соседу · +${coin(Math.round(v.coins * HELP_SHARE))}</button>`
          : `<button data-a="harvest">Собрать · +${coin(v.coins)}</button>`;
      } else if (pr >= 0) {
        h += `<div class="state">${what}: поспеет через ${fmt(timeLeft(pi, it))}</div><div class="pb"><div style="width:${pr * 100}%"></div></div>`;
        if (mine) h += `<div class="ab">Выручка: ${coin(harvestValue(pi, it).coins)}</div>`;
      } else if (mine) h += `<div class="state">Грядка пустая</div><button data-a="seed">Посадить…</button>`;
    } else if (d.uyut) h += `<div class="state">Уют +${d.uyut}</div>`;
    if (d.type === 'shed' || it.type === 'shed') h += mine ? `<button data-a="all">🧺 Собрать всё поспевшее</button>` : '';
  } else if (kind === 'bitem') {
    const d = def(it);
    h += `<h2>${d.icon} ${d.name}</h2><p class="ab">${d.desc}</p><div class="row"><button data-a="move">✥ Переставить</button><button data-a="rotate">⟳ Повернуть</button>
      ${it.type === 'house' ? `<button data-a="house">🎨 Покрасить</button>` : `<button data-a="sell" class="bad">Продать · +${coin(Math.floor(d.price / 2))}</button>`}</div>`;
  }
  const el = $('#panel'); el.innerHTML = h; el.classList.remove('hide');
}
function onPanel(e) {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const { pi, id } = cur, a = b.dataset.a, v = b.dataset.v;
  const err = r => { if (typeof r === 'string') toast(r, 'bad'); };
  if (a === 'close') return close();
  if (a === 'buyplot') { const r = act.buyPlot(pi); if (!r) { toast('🎉 Участок ваш! Поставьте дом через «Обустроить»'); A.setBuild(true); } return err(r); }
  if (a === 'fence') return err(act.fence(pi, v));
  if (a === 'placehouse') { close(); return A.startPlace('house'); }
  if (a === 'paint') return err(act.paint(pi, b.dataset.k, v));
  if (a === 'upgrade') { const r = act.upgradeHouse(pi); if (!r) toast('🏠 Дом расширен!', 'big'); return err(r); }
  if (a === 'seed') return open('seed', pi, id);
  if (a === 'plant') { close(); return A.plant(pi, id, v); }
  if (a === 'harvest') { close(); return A.harvest(pi, id); }
  if (a === 'all') { close(); return A.harvestAll(pi); }
  if (a === 'move') { close(); return A.startMove(pi, id); }
  if (a === 'rotate') return err(A.rotateItem(pi, id));
  if (a === 'house') return open('house', pi, id);
  if (a === 'sell') { const r = act.sell(pi, id); if (!r) { toast('Продано'); close(); } return err(r); }
}
