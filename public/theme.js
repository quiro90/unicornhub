// Runs before first paint so the chosen theme applies without flashing.
try {
  const pair = document.cookie
    .split(';')
    .map(part => part.trim())
    .find(part => part.startsWith('unicorn_pref='))
    ?.slice('unicorn_pref='.length);
  const shared = pair ? pair.split('.')[1] : '';
  const saved = shared === 'light' || shared === 'dark' ? shared : localStorage.getItem('unicorn-theme');
  document.documentElement.dataset.theme = saved === 'light' || saved === 'dark' ? saved : '';
} catch {
  document.documentElement.dataset.theme = '';
}
