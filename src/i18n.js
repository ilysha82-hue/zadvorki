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
