/* Language and theme switches. Animations are pure CSS; this is the page's only behavior. */
// Bump the ?v= here whenever i18n.js changes: /js/ is cached as immutable for a year.
import { STRINGS, LANGS, pickInitialLanguage } from './i18n.js?v=4';

const html = document.documentElement;
const themeButton = document.getElementById('theme-toggle');
const langButtons = [...document.querySelectorAll('[data-lang]')];

/* Storage can be blocked (private mode); the switches still work for this visit. */
function readSaved(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Kept in memory only. */ }
}

function currentStrings() {
  return STRINGS[html.lang] ?? STRINGS.en;
}

function updateThemeButton() {
  if (!themeButton) return;
  const strings = currentStrings();
  const dark = html.dataset.theme === 'dark';
  themeButton.textContent = dark ? strings.themeLight : strings.themeDark;
  themeButton.setAttribute('aria-label', dark ? strings.toLight : strings.toDark);
  themeButton.setAttribute('aria-pressed', String(dark));
}

function applyLanguage(lang) {
  html.lang = lang;
  const strings = STRINGS[lang];
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = strings[element.dataset.i18n];
  });
  document.querySelectorAll('[data-i18n-label]').forEach((element) => {
    element.setAttribute('aria-label', strings[element.dataset.i18nLabel]);
  });
  langButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  });
  updateThemeButton();
}

const savedTheme = readSaved('theme');
html.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light';
applyLanguage(pickInitialLanguage(readSaved('lang'), navigator.languages ?? []));

langButtons.forEach((button) => button.addEventListener('click', () => {
  const lang = button.dataset.lang;
  if (!LANGS.includes(lang) || lang === html.lang) return;
  save('lang', lang);
  applyLanguage(lang);
}));

themeButton?.addEventListener('click', () => {
  const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
  html.dataset.theme = next;
  save('theme', next);
  updateThemeButton();
});
