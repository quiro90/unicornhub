document.querySelectorAll('.example').forEach(example => {
  const buttons = example.querySelectorAll('button');
  const frames = example.querySelectorAll('.frame');
  buttons.forEach((button, index) => {
    button.onclick = () => {
      buttons.forEach((item, n) => item.setAttribute('aria-pressed', String(index === n)));
      frames.forEach((frame, n) => {
        frame.hidden = index !== n;
      });
    };
  });
});

const progressBar = document.getElementById('progress');
if (progressBar) {
  function progress() {
    const height = document.documentElement.scrollHeight - innerHeight;
    progressBar.style.width = (height ? (scrollY / height) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', progress, { passive: true });
  progress();
}
