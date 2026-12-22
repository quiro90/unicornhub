---
title: Unicorn documentation
intro: "Your agent can look up a definition in code, a table in a document or which files change together. Everything runs locally on your machine."
sections:
  - { id: ranking, name: "How results are ranked" }
  - { id: code, name: "Search code" }
  - { id: paths, name: "Explore paths" }
  - { id: documents, name: "Read documents" }
  - { id: relations, name: "File relations" }
  - { id: agent, name: "Agent integration" }
  - { id: manager, name: "Unicorn Manager" }
---

The examples on this page are illustrative.

<h2 id="ranking">How results are ranked</h2>

1. **Find by keyword.** Lexical search gathers candidate passages. BM25F gives rare terms more weight and takes their location into account. In a function, for example, a match in the name carries more weight than one in the body.
2. **Compare by meaning.** To search by meaning, Unicorn compares your query with the top candidates using local embeddings. An embedding represents a piece of text as a vector of numbers. Cosine similarity measures whether two vectors point in similar directions, even when the texts use different words.
3. **Combine the rankings.** Reciprocal Rank Fusion (RRF) combines each passage’s position in the lexical and semantic lists. A passage near the top of both gains priority. Unicorn returns the most relevant passages that fit the output budget first.

> Unicorn picks the model for each candidate. `blink-code-16M` compares code snippets and `blink-multilingual-64M` compares prose and documents. Both run on your machine; Unicorn runs no generative LLM. The models are unloaded from memory after you stop searching.

<h2 id="code">Search code</h2>

With rg or grep, the pattern determines which lines match. When your agent adds `--words` or `--weight`, Unicorn can shorten the response and show matches inside their function. If the snippets take up more space than the original lines, it returns the ranked lines.

```text
unicorn rg timeout src/ --words "http client" --weight "src/net/"
```

### Search

The pattern timeout matches both HTTP requests and database queries. Without ranking options, Unicorn reorders the matching lines up to the output limit and may add related definitions and file suggestions.

```text
$ unicorn rg timeout src/
src/net/client.py:8:def fetch(url, timeout=30):
src/db.py:21:    db.connect(timeout=5)
…
```

### Prioritize

With `--words "http client"`, the agent names the topic. Two or more topic words let Blink compare matches by meaning. With `--weight "src/net/"`, matches in that folder get priority. The pattern still searches all of `src/`.

```text
--words "http client"
--weight "src/net/"

1   src/net/client.py
2   src/db.py
```

### Shorten

If the original results take up 2,000 tokens, either option gives the top matches up to 800 tokens (40%) and the rest up to 400 (20%) by default. Unicorn can return less if few matches are useful.

```text
-- high relevance (2 of 84 matches in 12 files):
[1] src/net/client.py:8-9 fetch
8:def fetch(url, timeout=30):
9:    return http.get(url, timeout=timeout)
…
```

> By default, Unicorn applies percentages when the original output exceeds 600 tokens. The combined limit scales between 600 and 5,000 tokens. You can change these values under Advanced in Unicorn Manager.

<h2 id="paths">Explore paths</h2>

With find, fd, ls or tree, Unicorn runs the chosen tool and ranks paths against your query. Your agent reaches the right file sooner without opening dozens of folders.

```text
unicorn find src/ --words "auth session"
```

### List

Unicorn honors the original tool flags and skips noise folders like `.git` or `dist/` according to your configuration.

```text
src/auth/session.ts
src/auth/tokens.ts
src/ui/header.ts
…
```

### Rank

Paths matching `--words` or `--weight` rise to the top, combining lexical filename matches with local semantic similarity.

```text
1   src/auth/session.ts
2   src/auth/tokens.ts
```

### Read directly

Once the file is found, the agent can request just a line range (`FILE:A-B`) or a single definition by name (`FILE#name`).

```text
$ unicorn cat src/auth/session.ts#refreshSession
export async function refreshSession(...) { … }
```

<h2 id="documents">Read documents</h2>

Unicorn converts Office and LibreOffice files to Markdown. With cat, your agent gets the full text up to the output limit, which defaults to 5,000 tokens. Adding `--words` lets it focus on relevant passages.

```text
unicorn cat rollout.docx --words "rollback criteria"
```

### Read

Unicorn opens the file and identifies its format. It can also read a path inside an archive (`.zip`, `.7z`, `.tar.gz`) without unpacking it.

```text
rollout.docx
backup.zip/docs/rollout.docx
```

### Convert

Headings and tables become text that preserves their structure.

```text
# Rollout
## Rollback criteria
| Signal | Threshold |
| Errors | > 5%      |
```

### Select

With `--words`, query terms guide passage selection. The output preserves the exact wording and figures from the document.

```text
## Rollback criteria
Roll back if errors exceed 5% for two minutes.
```

<h2 id="relations">File relations</h2>

Unicorn locally tracks which files change together in Git and which are opened or edited in the same work window. It uses no LLM and stores no chat text—only relative paths, scores and word hashes.

```text
unicorn rg relations_mb crates/ --words "space limit"
```

### Learn

Each Git commit and work session adds weight to pairs of files touched together. Unused pairs in an active project decay gradually.

```text
config/mod.rs  ↔  memory/store.rs
memory/store.rs ↔  memory/batch.rs
```

### Suggest

When searching with rg or grep, Unicorn verifies neighbors that share query terms and suggests up to 3 useful paths at the bottom.

```text
-- often used with:
  crates/unicorn-core/src/memory/store.rs
```

### Avoid repeats

Short-term memory tracks for 2 minutes which files that agent already saw in the project and moves them last on immediate follow-up searches.

```text
-- 2 files already shown 40 s ago, now last:
  config/mod.rs, memory/store.rs
```

> File relations live in `~/.unicorn/memory/relations.db` with a configurable limit (300 MB by default). You can explore, exclude projects or clear relations from Unicorn Manager.

<h2 id="agent">Agent integration</h2>

> Unicorn does not automatically hide `.env` files, keys or certificates. Permissions are always your agent's.

Unicorn Manager installs a skill in each client you choose. This short guide tells the agent when to call Unicorn. In supported clients, a hook automatically adapts searches and reads.

```text
unicorn rg timeout src/
```

### At startup

In supported clients, the `SessionStart` hook adds the guide to the initial context so the agent knows the commands from turn one.

```text
SessionStart
  → Put `unicorn` in front of the usual tools
```

### With a hook

When the client supports rewriting a call before execution, the hook turns a standard search into unicorn while keeping the agent’s own permissions.

```text
rg timeout src/
  → unicorn rg timeout src/
```

### Without a hook

In skill-only clients, the agent follows `SKILL.md` and calls unicorn directly when searching or reading files.

```text
$ unicorn cat src/config.ts#timeout
```

> Unicorn is still experimental. Each client defines its own events and response format, so some commands may behave differently depending on the client or its version.

<h2 id="manager">Unicorn Manager</h2>

You can launch Unicorn Manager right from [npm](https://www.npmjs.com/package/@unicornhub/unicorn) with `npx @unicornhub/unicorn` (requires Node.js) or grab the standalone installer from [GitHub Releases](https://github.com/quiro90/unicorn/releases). If you already installed Unicorn from GitHub, it prompts to update your existing installation.

Unicorn Manager installs everything for your user in `~/.unicorn` with no admin rights. From there you pick agents, view local stats and manage file relations. You can also adjust limits, update or uninstall. Once configured, Unicorn keeps working even when the Manager is closed.

It only goes online to download models or check for updates.

```text
npx @unicornhub/unicorn
```

### Choose

Pick your language, agents and profiles. Before installing, the Manager shows a clear summary to confirm.

```text
Claude Code · Codex · Gemini CLI
Antigravity · Cursor · OpenCode
```

### Install

Copies unicorn and `unicorn-manager` into `~/.unicorn/bin`, adds that folder to your PATH, installs the skill and registers the hook where supported.

```text
~/.unicorn/bin/
  unicorn
  unicorn-manager
```

### Download models

Downloads the two local Blink models (\~318 MB total) and verifies them with SHA-256. Downloads no generative LLMs and requires no API keys.

```text
~/.unicorn/models/
  blink-code-16m
  blink-multilingual-64m
```
