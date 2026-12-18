// Single-pass inline Markdown renderer: `code`, **bold**, and [links](https?://...).
// Builds DOM nodes with textContent only (no innerHTML).
const INLINE_RE = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;

function safeHttpUrl(raw) {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

function appendInline(parent, text) {
  INLINE_RE.lastIndex = 0;
  let lastIndex = 0;
  let match;
  while ((match = INLINE_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parent.append(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    if (match[1] !== undefined) {
      const code = document.createElement('code');
      code.textContent = match[1];
      parent.append(code);
    } else if (match[2] !== undefined) {
      const strong = document.createElement('strong');
      strong.textContent = match[2];
      parent.append(strong);
    } else if (match[3] !== undefined && match[4] !== undefined) {
      const href = safeHttpUrl(match[4]);
      if (href) {
        const link = document.createElement('a');
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = match[3];
        parent.append(link);
      } else {
        parent.append(document.createTextNode(match[0]));
      }
    }
    lastIndex = INLINE_RE.lastIndex;
  }
  if (lastIndex < text.length) {
    parent.append(document.createTextNode(text.slice(lastIndex)));
  }
}

function parseChangelog(md) {
  const releases = [];
  let current;
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.trim();
    const head = line.match(/^##\s+\[?([^\]\s]+)\]?(?:\s+-\s+(\S+))?/);
    if (head && !line.startsWith('###')) {
      current = { version: head[1], date: head[2] ?? '', notes: [], sections: [] };
      releases.push(current);
      continue;
    }
    if (!current || !line) continue;
    if (line.startsWith('### ')) {
      current.sections.push({ title: line.slice(4).trim(), items: [] });
    } else if (/^[-*]\s+/.test(line)) {
      const item = line.replace(/^[-*]\s+/, '');
      if (!current.sections.length) current.sections.push({ title: '', items: [] });
      current.sections.at(-1).items.push(item);
    } else if (!current.sections.length) {
      current.notes.push(line);
    }
  }
  return releases;
}

const RAW_BASE = 'https://raw.githubusercontent.com/quiro90/unicorn/main/';

async function loadEdition() {
  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
  const edition = document.querySelector(`.edition[lang="${lang}"]`);
  if (!edition || edition.dataset.state) return;
  edition.dataset.state = 'loading';
  const entries = edition.querySelector('.entries');
  if (!entries) return;
  entries.textContent = lang === 'es' ? 'Cargando historial…' : 'Loading release notes…';
  try {
    const response = await fetch(RAW_BASE + edition.dataset.file, { cache: 'no-cache' });
    if (!response.ok) throw new Error(String(response.status));
    const releases = parseChangelog(await response.text());
    if (!releases.length) throw new Error('Empty changelog');
    const dates = new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' });
    const articles = releases.map(({ version, date, notes, sections }) => {
      const article = document.createElement('article');
      const header = document.createElement('header');
      const title = document.createElement('h2');
      title.textContent = 'v' + version;
      header.append(title);
      if (date && Number.isFinite(Date.parse(date))) {
        const time = document.createElement('time');
        time.dateTime = date;
        time.textContent = dates.format(new Date(date));
        header.append(time);
      }
      const body = document.createElement('div');
      for (const note of notes) {
        const paragraph = document.createElement('p');
        appendInline(paragraph, note);
        body.append(paragraph);
      }
      for (const group of sections) {
        if (group.title) {
          const heading = document.createElement('h3');
          heading.textContent = group.title;
          body.append(heading);
        }
        const list = document.createElement('ul');
        for (const item of group.items) {
          const li = document.createElement('li');
          appendInline(li, item);
          list.append(li);
        }
        body.append(list);
      }
      article.append(header, body);
      return article;
    });
    entries.replaceChildren(...articles);
    edition.dataset.state = 'ready';
  } catch {
    delete edition.dataset.state;
    entries.textContent = lang === 'es'
      ? 'No se pudo cargar el historial. Podés leerlo en GitHub.'
      : 'Could not load release notes. You can read them on GitHub.';
  }
}

document.addEventListener('unicorn-language', loadEdition);
loadEdition();
