// Язык интерфейса: ключ — русская строка, {} — подстановки по порядку. Английский — в lang-en.js.
import EN from './lang-en.js';
export const LANG = localStorage.getItem('zadvorki-lang') === 'en' ? 'en' : 'ru';
export function t(s, ...a) {
  if (s == null) return s;
  let r = LANG === 'en' && EN[s] != null ? EN[s] : s, i = 0;
  return a.length ? r.replace(/\{\}/g, () => a[i++]) : r;
}
export function setLang(l) { localStorage.setItem('zadvorki-lang', l); location.reload(); }
document.documentElement.lang = LANG;

// деньги: золотые и серебряные, 1 золотой = 1000 серебряных; в игре всё считается в серебряных
export const SILVER = 1000; // золото — крупные деньги: участки, дом, фонтан
const grp = n => n.toLocaleString(LANG === 'en' ? 'en-US' : 'ru-RU');
export function money(n) {
  n = Math.round(n); const neg = n < 0; n = Math.abs(n);
  const g = Math.floor(n / SILVER), s = n % SILVER, out = [];
  if (g) out.push(`${grp(g)}<i class="mc g"></i>`);
  if (s || !g) out.push(`${s}<i class="mc s"></i>`);
  return `<span class="mn">${neg ? '−' : ''}${out.join(' ')}</span>`;
}
// то же простым текстом (для табличек в 3D)
export function moneyTxt(n) {
  n = Math.round(n); const g = Math.floor(n / SILVER), s = n % SILVER, out = [];
  if (g) out.push(grp(g) + (LANG === 'en' ? ' gold' : ' зол.'));
  if (s || !g) out.push(s + (LANG === 'en' ? ' silver' : ' сер.'));
  return out.join(' ');
}
