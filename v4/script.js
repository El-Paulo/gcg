const root = document.documentElement;
const themeButton = document.querySelector('[data-theme-toggle]');
const themeIcon = document.querySelector('[data-theme-icon]');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function preferredTheme(){
  return localStorage.getItem('gcg-v4-theme') || (systemDark.matches ? 'dark' : 'light');
}
function applyTheme(theme, persist=false){
  root.dataset.theme = theme;
  themeButton?.setAttribute('aria-pressed', String(theme === 'dark'));
  if(themeIcon) themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
  themeMeta?.setAttribute('content', theme === 'dark' ? '#08131d' : '#fbfaf6');
  if(persist) localStorage.setItem('gcg-v4-theme', theme);
}
applyTheme(preferredTheme());
themeButton?.addEventListener('click',()=>applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
systemDark.addEventListener?.('change',()=>{if(!localStorage.getItem('gcg-v4-theme')) applyTheme(preferredTheme());});

const menuButton = document.querySelector('[data-menu-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');
menuButton?.addEventListener('click',()=>{
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  mobileMenu?.classList.toggle('is-open', !open);
});
mobileMenu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
  mobileMenu.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded','false');
}));

const revealNodes = document.querySelectorAll('.reveal');
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  revealNodes.forEach(el=>el.classList.add('is-visible'));
}else{
  const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
  }),{threshold:.12});
  revealNodes.forEach(el=>observer.observe(el));
}
