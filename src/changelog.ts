export interface Release {
  version: string;
  date: string;
  notes: string[];
  sections: { title: string; items: string[] }[];
}

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Inline Markdown subset used by the changelog: `code`, **bold** and [links](url).
const inline = (s: string) =>
  escape(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

export function parseChangelog(md: string): Release[] {
  const releases: Release[] = [];
  let current: Release | undefined;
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
      const item = inline(line.replace(/^[-*]\s+/, ''));
      if (!current.sections.length) current.sections.push({ title: '', items: [] });
      current.sections.at(-1)!.items.push(item);
    } else if (!current.sections.length) {
      current.notes.push(inline(line));
    }
  }
  return releases;
}

