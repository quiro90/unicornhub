const raw = 'https://raw.githubusercontent.com/quiro90/unicorn/main/';

export async function readProjectFile(name: string) {
  const url = raw + name;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not read ${url} (HTTP ${response.status})`);
  return response.text();
}
