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

// Enviar con el endpoint AJAX de FormSubmit evita abandonar GitHub Pages.
// Así no dependemos de la página intermedia ni del enlace "Return to original site".
const reviewForm = document.querySelector('.review-form');
if (reviewForm) {
  const submitButton = reviewForm.querySelector('.submit-btn');
  const originalButtonHtml = submitButton?.innerHTML || 'Enviar comentario →';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.style.margin = '0';
  status.style.fontWeight = '800';
  status.hidden = true;
  reviewForm.append(status);

  reviewForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!reviewForm.reportValidity()) return;

    const formData = new FormData(reviewForm);
    const payload = {};
    for (const [key, value] of formData.entries()) payload[key] = value;

    // _next no aplica al endpoint AJAX. _url deja registrada la URL exacta del formulario.
    delete payload._next;
    payload._url = 'https://el-paulo.github.io/gcg/';

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Enviando…';
    }
    status.hidden = true;

    try {
      const response = await fetch('https://formsubmit.co/ajax/paulo@oncotech.com.mx', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));
      const success = response.ok && (data.success === true || data.success === 'true');
      if (!success) throw new Error(data.message || 'FormSubmit no confirmó el envío');

      reviewForm.reset();
      if (select && map[design]) select.value = map[design];
      status.textContent = 'Comentario enviado. Gracias por la revisión.';
      status.hidden = false;
      if (submitButton) submitButton.innerHTML = 'Comentario enviado ✓';

      try {
        history.replaceState(null, '', '/gcg/?enviado=1#comentarios');
      } catch (_) {
        location.hash = 'comentarios';
      }

      status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      window.setTimeout(() => {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = originalButtonHtml;
        }
      }, 2500);
    } catch (error) {
      console.error('Error al enviar comentario:', error);
      status.textContent = 'No se pudo enviar el comentario. Tus respuestas siguen aquí; inténtalo de nuevo.';
      status.hidden = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonHtml;
      }
    }
  });
}
