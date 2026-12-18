// Runs before first paint so the chosen theme applies without flashing.
try {
  const saved = localStorage.getItem('unicorn-theme');
  document.documentElement.dataset.theme = saved === 'light' || saved === 'dark' ? saved : '';
} catch {
  document.documentElement.dataset.theme = '';
}
