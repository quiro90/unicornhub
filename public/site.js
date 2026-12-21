const petPhrases = {
 es:[
"Vivo para ahorrar tus tokens. Mi creador vive gastándolos. ¡Ayudalo!",
"¡Hermoso día! Qué lindo es recibir ayuda, ¿no? Mi creador piensa lo mismo.",
"Yo te doy un poquito de magia. Dale a mi creador un poquito de esperanza.",
"Yo me alimento de los tokens que te ahorro. Mi creador vive de la esperanza de que alguien le done un dólar.",
"¿Sabías que, para ahorrar los tokens de tu agente, mi creador tuvo que gastar los de otro? Irónico, ¿no?",
"¡Mi creador me hizo con mucho cariño para ayudarte! ¡Una donación también es una forma de devolver ese cariño!",
"No puedo decirte exactamente cuántos tokens te ahorro, pero sé que con pocos dólares podés ayudar mucho a mi creador.",
"¡Mi creador me enseñó a ser eficiente! Ahora estoy intentando enseñarle a él.",
"Mi creador lleva horas enseñándome a ahorrar tokens. Creo que no entiende cómo funciona el ahorro.",
"Mi creador dice que soy un proyecto de código abierto. Creo que su billetera también.",
"Hoy aprendí a ahorrar todavía más tokens. Mi creador tuvo que comprar más tokens. ¡Estoy muy orgulloso de él!",
"Mi creador dice que el tiempo es dinero. Lleva meses trabajando en mí. No entiendo dónde está el dinero.",
"Mi creador dice que la felicidad no se compra con dinero. Creo que está intentando justificar algo."
 ],
 en:[
"I live to save your tokens. My creator lives to spend them. Help him out!",
"Beautiful day! Isn't it nice to get some help? My creator thinks so too.",
"I give you a little magic. Give my creator a little hope.",
"I feed on the tokens I save you. My creator lives on the hope that someone will donate a dollar.",
"Did you know my creator had to spend another agent's tokens to save yours? Ironic, isn't it?",
"My creator made me with lots of love to help you! A donation is a little way to give that love back!",
"I can't tell you exactly how many tokens I save you, but I know a few dollars could really help my creator.",
"My creator taught me how to be efficient! Now I'm trying to teach him.",
"My creator has spent hours teaching me how to save tokens. I don't think he understands how saving works.",
"My creator says I'm an open-source project. I think his wallet is open too.",
"Today I learned how to save even more tokens. My creator had to buy more tokens. I'm so proud of him!",
"My creator says time is money. He's been working on me for months. I don't understand where the money is.",
"My creator says money can't buy happiness. I think he's trying to justify something."
 ]
};
const petAside = document.getElementById('pet-aside');
let phraseIndex = Math.floor(Math.random() * petPhrases.es.length);
function showPetPhrase() {
  if (petAside) petAside.textContent = petPhrases[lang][phraseIndex];
}
if (petAside) {
  setInterval(() => {
    phraseIndex = (phraseIndex + 1) % petPhrases.es.length;
    showPetPhrase();
  }, 90_000);
}

let lang = document.documentElement.lang;
function syncLanguage() {
  lang = document.documentElement.lang;
  showPetPhrase();
}
document.addEventListener('unicorn-language', syncLanguage);
syncLanguage();
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(e=>observer.observe(e));

// The document handles vertical travel. Only the relative motion of each layer needs JS.
const chapterElements = [...document.querySelectorAll('main section')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const progressBar = document.getElementById('progress');
const rainbow = document.querySelector('.rainbow');
progressBar.classList.add('scroll-track');

const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
function smooth(n) {
  n = clamp(n);
  return n * n * (3 - 2 * n);
}
const bankShape='M-50 125 C-5 80 35 82 64 99 C80 42 155 30 205 78 C240 10 325 13 363 69 C420 24 478 38 505 92 C550 18 646 16 685 70 C725 43 802 26 845 84 C886 18 972 22 1009 77 C1056 24 1136 41 1169 90 C1235 30 1306 30 1342 90 C1380 48 1430 63 1490 104 L1490 173 C1448 195 1382 211 1332 181 C1285 230 1204 228 1156 183 C1111 226 1031 228 982 182 C934 213 872 224 821 183 C775 229 689 231 644 185 C601 223 532 227 480 182 C425 224 350 232 300 184 C254 219 177 221 130 183 C68 218 7 209 -50 177Z';
const puffShape='M23 82 C7 82 1 67 10 55 C15 47 24 44 34 46 C35 26 51 15 67 16 C83 16 97 28 101 43 C116 33 136 39 142 56 C159 53 176 63 176 78 C176 90 166 97 151 97 H30 C18 97 13 90 23 82Z';

// Keep the filtered SVG static inside each moving layer.
function bank(cls, fill) {
  return `<div class="cloud-bank ${cls}"><svg viewBox="0 0 1440 240" preserveAspectRatio="none"><path fill="${fill}" d="${bankShape}"/></svg></div>`;
}
function puff(cls, fill) {
  return `<div class="cloud-puff ${cls}"><svg viewBox="0 0 184 104"><path fill="${fill}" d="${puffShape}"/></svg></div>`;
}
const pairs = [
  { size: '',     colors: ['var(--puff-main)', 'var(--puff-main)'], offset: .32, height: .51, opacity: .95 },
  { size: 'tiny', colors: ['var(--puff-a1)', 'var(--puff-a2)'],     offset: .22, height: .82, opacity: .78 },
  { size: 'mini', colors: ['var(--puff-main)', 'var(--puff-main)'], offset: .10, height: .66, opacity: .88 },
  { size: 'tiny', colors: ['var(--puff-b1)', 'var(--puff-b2)'],     offset: .43, height: .92, opacity: .68 },
];
const boundaries = chapterElements.slice(1).map((section, i) => {
  const node = document.createElement('div');
  node.className = 'cloud-boundary';
  node.setAttribute('aria-hidden', 'true');
  node.innerHTML = bank('back', i % 2 ? 'var(--cloud-back-b)' : 'var(--cloud-back-a)') + bank('front', 'var(--cloud-front)') +
    pairs.map(({ size, colors }) => puff(size, colors[0]) + puff(size, colors[1])).join('');
  section.before(node);
  const [back, front, ...puffs] = node.children;
  return { section, node, back, front, puffs, top: 0, active: false };
});

let width, height, bankH, maxScroll, rainbowTop;
let needsMeasure = true;
let framePending = false;

// Read geometry together, only when the viewport or page layout changes.
function measure(scroll) {
  width = window.innerWidth;
  height = window.innerHeight;
  bankH = width <= 760 ? clamp(height * .15, 75, 135) : clamp(height * .21, 95, 205);
  maxScroll = document.documentElement.scrollHeight - height;
  for (const boundary of boundaries) {
    boundary.top = boundary.section.getBoundingClientRect().top + scroll;
  }
  // SVG has no offsetTop. Read its CSS inset without the current parallax transform.
  if (rainbow && rainbow.parentElement) {
    rainbowTop = rainbow.parentElement.getBoundingClientRect().top + scroll + parseFloat(getComputedStyle(rainbow).top);
  }
  needsMeasure = false;
}

function updateClouds(boundary, y) {
  const near = y > -bankH * 2.3 && y < height + bankH * 1.35;
  if (near !== boundary.active) {
    boundary.node.classList.toggle('is-near', near);
    boundary.active = near;
  }
  if (!near) return;

  const { back, front, puffs } = boundary;
  const progress = clamp(1 - y / height);
  const middle = Math.sin(Math.PI * progress);
  const fade = smooth((y + bankH * 1.85) / (bankH * 1.12)) *
    smooth((height + bankH * 1.4 - y) / (bankH * 1.35));
  const shift = progress - .5;
  back.style.transform = `translate3d(${shift * 1.8}%,${bankH * (-.74 + shift * .28)}px,0)`;
  back.style.opacity = (.58 + .18 * middle) * fade;
  front.style.transform = `translate3d(${-shift * 1.2}%,${bankH * (-.49 - shift * .08)}px,0)`;
  front.style.opacity = (.87 + .09 * middle) * fade;

  const open = smooth(progress / .87);
  const opacity = (1 - smooth((progress - .18) / .68)) * fade;
  for (let i = 0; i < pairs.length; i++) {
    const pair = pairs[i];
    const spread = pair.offset + (.17 + i * .035) * open;
    const dy = -bankH * (pair.height + (.12 + i * .055) * open);
    const left = puffs[i * 2], right = puffs[i * 2 + 1];
    // The percentage centers each puff without measuring its rendered width.
    left.style.transform = `translate3d(calc(${width * (.5 - spread)}px - 50%),${dy}px,0)`;
    right.style.transform = `translate3d(calc(${width * (.5 + spread)}px - 50%),${dy}px,0)`;
    left.style.opacity = right.style.opacity = opacity * pair.opacity;
  }
}

function renderScroll() {
  framePending = false;
  const scroll = window.scrollY;
  if (needsMeasure) measure(scroll);
  progressBar.style.transform = `scaleX(${maxScroll > 0 ? clamp(scroll / maxScroll) : 0})`;
  if (reduced.matches) {
    if (rainbow) rainbow.style.translate = '';
    return;
  }
  if (rainbow) {
    const offset = clamp((rainbowTop - scroll - height / 3) * .06, -35, 35);
    rainbow.style.translate = `0 ${offset}px`;
  }
  for (const boundary of boundaries) updateClouds(boundary, boundary.top - scroll);
}

function scheduleScroll() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(renderScroll);
}
function invalidateLayout() {
  needsMeasure = true;
  scheduleScroll();
}
window.addEventListener('scroll', scheduleScroll, { passive: true });
window.addEventListener('resize', invalidateLayout);
reduced.addEventListener('change', invalidateLayout);
const sectionResize = new ResizeObserver(invalidateLayout);
sectionResize.observe(document.body);
chapterElements.forEach(section => sectionResize.observe(section));
renderScroll();

const buttons = [...document.querySelectorAll('[data-example]')];
const examples = [...document.querySelectorAll('.example')];
buttons.forEach((button, index) => button.addEventListener('click', () => {
  examples.forEach((example, i) => {
    example.hidden = i !== index;
    buttons[i].setAttribute('aria-pressed', String(i === index));
  });
}));

document.querySelectorAll('[data-dialog]').forEach(trigger => {
  const dialog = document.getElementById(trigger.dataset.dialog);
  if (!dialog) return;
  const close = dialog.querySelector('[data-close]');
  trigger.addEventListener('click', () => {
    close.setAttribute('aria-label', lang === 'es' ? 'Cerrar' : 'Close');
    dialog.showModal();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
});

document.querySelectorAll('[data-copy]').forEach(button => {
  let resetTimer;
  button.addEventListener('click', async () => {
    const text = button.dataset.copy;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); } catch {}
      area.remove();
    }
    const isEs = document.documentElement.lang !== 'en';
    button.textContent = isEs ? (button.dataset.copiedEs ?? 'Copiado') : (button.dataset.copiedEn ?? 'Copied');
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      const currentEs = document.documentElement.lang !== 'en';
      button.textContent = currentEs ? button.dataset.es : button.dataset.en;
    }, 1800);
  });
});
