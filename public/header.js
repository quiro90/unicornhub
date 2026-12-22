const menu = document.getElementById('menu');
const button = document.getElementById('menubtn');
const langButton = document.getElementById('lang');
const themeButton = document.getElementById('theme');

if (menu && button && langButton && themeButton) {
  const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');

  function openMenu(open) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }
  button.onclick = () => openMenu(menu.hidden);
  // Unicorn y Unicorn Cloud abren solos, sin JavaScript. Acá se cierran al tocar afuera, al elegir o con Escape.
  const drops = [...document.querySelectorAll('.nav-drop')];
  document.addEventListener('click', e => {
    if (!button.contains(e.target)) openMenu(false);
    drops.forEach(drop => {
      if (!drop.querySelector('summary').contains(e.target)) drop.open = false;
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!menu.hidden) {
      openMenu(false);
      button.focus();
    }
    drops.filter(drop => drop.open).forEach(drop => {
      drop.open = false;
      drop.querySelector('summary').focus();
    });
  });

  function readSharedPref() {
    try {
      const pair = document.cookie
        .split(';')
        .map(part => part.trim())
        .find(part => part.startsWith('unicorn_pref='))
        ?.slice('unicorn_pref='.length);
      if (!pair) return { language: null, theme: null };
      const [rawLang, rawTheme] = pair.split('.');
      return {
        language: rawLang === 'es' || rawLang === 'en' ? rawLang : null,
        theme: rawTheme === 'light' || rawTheme === 'dark' ? rawTheme : null,
      };
    } catch {
      return { language: null, theme: null };
    }
  }

  function writeSharedPref(language, theme) {
    if (!language && !theme) return;
    try {
      const host = location.hostname;
      const domain = host === 'unicornhub.cloud' || host.endsWith('.unicornhub.cloud') ? '; Domain=.unicornhub.cloud' : '';
      const secure = location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `unicorn_pref=${language ?? ''}.${theme ?? ''}; Path=/; Max-Age=31536000; SameSite=Lax${domain}${secure}`;
    } catch {}
  }

  function readStorage(key, values) {
    try {
      const value = localStorage.getItem(key);
      return values.find(item => item === value) ?? null;
    } catch {
      return null;
    }
  }

  function systemLanguage() {
    try {
      return (navigator.language ?? '').toLowerCase().startsWith('es') ? 'es' : 'en';
    } catch {
      return 'en';
    }
  }

  const shared = readSharedPref();
  let chosenLanguage = shared.language ?? readStorage('unicorn-language', ['es', 'en']);
  let chosenTheme = shared.theme ?? readStorage('unicorn-theme', ['light', 'dark']);

  function currentTheme() {
    const chosen = document.documentElement.dataset.theme;
    if (chosen === 'light' || chosen === 'dark') return chosen;
    return darkMedia.matches ? 'dark' : 'light';
  }

  function syncThemeControl() {
    const dark = currentTheme() === 'dark';
    const isEs = document.documentElement.lang !== 'en';
    themeButton.dataset.mode = dark ? 'dark' : 'light';
    themeButton.setAttribute(
      'aria-label',
      dark
        ? (isEs ? 'Cambiar a modo claro' : 'Switch to light mode')
        : (isEs ? 'Cambiar a modo oscuro' : 'Switch to dark mode'),
    );
    themeButton.setAttribute(
      'title',
      dark
        ? (isEs ? 'Modo claro' : 'Light mode')
        : (isEs ? 'Modo oscuro' : 'Dark mode'),
    );
  }

  function syncLangControl(lang) {
    const isEs = lang !== 'en';
    langButton.querySelectorAll('[data-lang-part]').forEach(part => {
      part.classList.toggle('active', part.dataset.langPart === (isEs ? 'es' : 'en'));
    });
    langButton.setAttribute('aria-label', isEs ? 'Cambiar idioma a inglés' : 'Switch language to Spanish');
    langButton.setAttribute('title', isEs ? 'Cambiar a inglés' : 'Switch to Spanish');
  }

  // Las guías tienen una dirección por idioma: en español la de siempre, y en inglés la misma con /en/ adelante.
  const GUIDES = ['/how-it-works/', '/cloud/how-it-works/'];
  const guideAddress = (path, lang) => (lang === 'en' ? '/en' : '') + path.replace(/^\/en\//, '/');
  const pageLanguage = document.documentElement.dataset.pageLang;
  const openIn = lang => guideAddress(location.pathname, lang) + location.search + location.hash;

  function translate(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll('a[href]').forEach(link => {
      if (link.origin !== location.origin || !GUIDES.includes(guideAddress(link.pathname, 'es'))) return;
      if (!link.getAttribute('href').startsWith('#')) link.pathname = guideAddress(link.pathname, lang);
    });
    document.querySelectorAll('[data-es][data-en]').forEach(el => {
      el.textContent = el.dataset[lang];
    });
    syncLangControl(lang);
    syncThemeControl();
    document.dispatchEvent(new Event('unicorn-language'));
  }

  const wanted = chosenLanguage ?? systemLanguage();
  // la dirección en español es la de siempre: quien usa el sitio en inglés sigue a la suya. La de inglés no se mueve.
  if (pageLanguage === 'es' && wanted === 'en') location.replace(openIn('en'));
  translate(pageLanguage ?? wanted);

  langButton.onclick = () => {
    chosenLanguage = document.documentElement.lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('unicorn-language', chosenLanguage); } catch {}
    writeSharedPref(chosenLanguage, chosenTheme);
    if (pageLanguage) location.assign(openIn(chosenLanguage));
    else translate(chosenLanguage);
  };

  themeButton.onclick = () => {
    chosenTheme = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = chosenTheme;
    try { localStorage.setItem('unicorn-theme', chosenTheme); } catch {}
    writeSharedPref(chosenLanguage, chosenTheme);
    syncThemeControl();
  };

  darkMedia.addEventListener('change', () => {
    if (!document.documentElement.dataset.theme) syncThemeControl();
  });
}
