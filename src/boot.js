// Вход в игру: логин и пароль (почта — по желанию, на случай восстановления).
// ?sandbox — одиночная игра без сервера, для проверок.
import '@fontsource-variable/nunito';
import './style.css';
import { t, LANG, setLang } from './i18n.js';
import { hasToken, enter, start } from './net.js';

const sandbox = new URLSearchParams(location.search).has('sandbox');
// ?sandbox&date=2027-03-10T12:00 — посмотреть игру в другой день
if (sandbox) { const d = Date.parse(new URLSearchParams(location.search).get('date')); if (d) { const now = Date.now.bind(Date), s = d - now(); Date.now = () => now() + s; } }
const play = () => import('./main.js');

function screen(msg = '') {
  document.body.insertAdjacentHTML('beforeend', `
  <div id="auth"><form class="box" autocomplete="on">
    <div class="ah"><span class="logo">🏡</span><div><h1>${t('Задворки')}</h1><div class="sub">${t('улица Садовая')}</div></div></div>
    <div class="tabs"><button type="button" data-m="login" class="on">${t('Вход')}</button><button type="button" data-m="register">${t('Регистрация')}</button></div>
    <label>${t('Логин')}<input name="login" autocomplete="username" required minlength="3" maxlength="20"></label>
    <label class="em hide">${t('Почта')} <small>${t('необязательно — чтобы восстановить доступ')}</small><input name="email" type="email" autocomplete="email" maxlength="100"></label>
    <label>${t('Пароль')}<input name="password" type="password" autocomplete="current-password" required minlength="6" maxlength="100"></label>
    <label class="pw2 hide">${t('Пароль ещё раз')}<input name="password2" type="password" autocomplete="new-password" maxlength="100"></label>
    <div class="err">${msg}</div>
    <button class="go" type="submit">${t('Войти')}</button>
    <div class="note login">${t('Вход по логину или почте.')}</div>
    <div class="note reg hide">${t('Вам дадут свой участок на общей улице, где живут другие игроки.')}</div>
    <div class="lang"><button type="button" data-l="ru" class="${LANG === 'ru' ? 'on' : ''}">RU</button><button type="button" data-l="en" class="${LANG === 'en' ? 'on' : ''}">EN</button></div>
  </form></div>`);
  const f = document.querySelector('#auth form'), $ = s => f.querySelector(s);
  let mode = 'login';
  const setMode = m => {
    mode = m; f.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    for (const s of ['.em', '.pw2', '.reg']) $(s).classList.toggle('hide', m !== 'register');
    $('.login').classList.toggle('hide', m === 'register');
    $('.go').textContent = m === 'register' ? t('Зарегистрироваться') : t('Войти');
    $('[name=password]').autocomplete = m === 'register' ? 'new-password' : 'current-password';
    $('.err').textContent = '';
  };
  f.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
  f.querySelectorAll('[data-l]').forEach(b => b.onclick = () => b.dataset.l !== LANG && setLang(b.dataset.l));
  f.onsubmit = async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (mode === 'register' && d.password !== d.password2) { $('.err').textContent = t('Пароли не совпадают'); return; }
    $('.go').disabled = true; $('.err').textContent = '';
    const j = await enter(mode, { login: d.login, password: d.password, email: mode === 'register' ? d.email : undefined });
    if (j.error) { $('.go').disabled = false; $('.err').textContent = t(j.error); return; }
    const s = await start();
    if (s.error) { $('.go').disabled = false; $('.err').textContent = t(s.error); return; }
    document.getElementById('auth').remove(); play();
  };
  $('[name=login]').focus();
}

if (sandbox) play();
else if (hasToken()) start().then(j => j.error ? screen(t(j.error)) : play());
else screen();
