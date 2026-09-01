const root = document.documentElement;
const toggle = document.querySelector('[data-theme-toggle]');
const toggleIcon = document.querySelector('[data-theme-icon]');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function getTheme() {
  const stored = localStorage.getItem('gcg-review-theme');
  return stored || (systemDark.matches ? 'dark' : 'light');
}
function setTheme(theme, persist = false) {
  root.dataset.theme = theme;
  toggle?.setAttribute('aria-pressed', String(theme === 'dark'));
  if (toggleIcon) toggleIcon.textContent = theme === 'dark' ? '☀' : '◐';
  themeMeta?.setAttribute('content', theme === 'dark' ? '#11110f' : '#f4f2ed');
  if (persist) localStorage.setItem('gcg-review-theme', theme);
}
setTheme(getTheme());
toggle?.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
systemDark.addEventListener?.('change', () => {
  if (!localStorage.getItem('gcg-review-theme')) setTheme(getTheme());
});

const design = new URLSearchParams(location.search).get('design');
const select = document.getElementById('design-select');
const map = { v1: 'Propuesta 1', v2: 'Propuesta 2', v3: 'Propuesta 3', v4: 'Propuesta 4' };
if (select && map[design]) select.value = map[design];
