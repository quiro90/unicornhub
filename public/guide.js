// En pantallas chicas el índice arranca cerrado, para no tapar el texto.
const index = document.querySelector('.docs details');
if (index) {
  const narrow = window.matchMedia('(max-width: 800px)');
  const fit = () => { index.open = !narrow.matches; };
  fit();
  narrow.addEventListener('change', fit);
  index.addEventListener('click', e => {
    if (narrow.matches && e.target.closest('a')) index.open = false;
  });
}

// Marca en el índice la sección que se está leyendo, y cuánto se avanzó.
const progressBar = document.getElementById('progress');
const entries = [...document.querySelectorAll('.docs .toc a')].map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }));
function progress() {
  const height = document.documentElement.scrollHeight - innerHeight;
  if (progressBar) progressBar.style.width = (height ? (scrollY / height) * 100 : 0) + '%';
  const current = scrollY >= height - 2 ? entries.at(-1) : entries.findLast(({ section }) => section.getBoundingClientRect().top <= 120);
  entries.forEach(entry => {
    if (entry === current) entry.link.setAttribute('aria-current', 'true');
    else entry.link.removeAttribute('aria-current');
  });
}
// Al llegar con un enlace a una sección, va directo: cerrar el índice mueve el texto y frenaba el desplazamiento suave.
function arrive() {
  const section = location.hash && document.getElementById(location.hash.slice(1));
  if (section) section.scrollIntoView({ behavior: 'instant' });
}
arrive();
window.addEventListener('load', arrive, { once: true });
window.addEventListener('scroll', progress, { passive: true });
progress();
