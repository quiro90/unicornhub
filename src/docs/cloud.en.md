---
title: Unicorn Cloud documentation
intro: "Unicorn Cloud gives your AI assistants a persistent, shared memory. It is a remote MCP server: add one address, approve access and you're set."
sections:
  - { id: start, name: "Get started" }
  - { id: connect, name: "Connect an assistant" }
  - { id: tools, name: "Tools" }
  - { id: examples, name: "Examples" }
  - { id: memory, name: "How it saves and searches" }
  - { id: limits, name: "Credits and limits" }
  - { id: privacy, name: "Privacy" }
  - { id: problems, name: "Troubleshooting" }
  - { id: contact, name: "Contact" }
---

> Unicorn Cloud is a free trial version with limited spots.

<h2 id="start">Get started</h2>

1. Sign in at [hub.unicornhub.cloud](https://hub.unicornhub.cloud) with Google, Microsoft or an email code. There are no passwords.
2. Read and accept the [Terms](https://hub.unicornhub.cloud/terms) and the [Privacy Statement](https://hub.unicornhub.cloud/privacy).
3. Connect your assistant with this address. It is the same for all of them:

```text
https://mcp.unicornhub.cloud
```

There is nothing to install. Unicorn Cloud is independent from local Unicorn: it doesn't read your files or need the desktop app. It runs on Cloudflare and is a closed-source project.

<h2 id="connect">Connect an assistant</h2>

Any assistant that accepts remote MCP servers with OAuth will work.

### Claude on web, desktop or mobile

1. Open Claude's settings and go to **Connectors**.
2. Add a custom connector and paste `https://mcp.unicornhub.cloud`.
3. Select **Connect**, sign in with your Unicorn account and choose **Allow**.

### Claude Code

```text
claude mcp add --transport http unicorn-cloud https://mcp.unicornhub.cloud
```

Then type `/mcp` inside Claude Code and choose **unicorn-cloud** to sign in.

### Other assistants

1. In its settings, look for Connectors, Extensions, Plugins or MCP.
2. Add a remote MCP server and paste the address.
3. Connect it, sign in with your Unicorn account and accept.

### Disconnect

In the dashboard, open **Connections** and disconnect any assistant. Its last access key may keep working for up to one hour.

<h2 id="tools">Tools</h2>

| Tool | What it does | Changes your memory |
|---|---|---|
| `recall` | Finds what you saved in earlier conversations | No |
| `save` | Saves what was decided, done or left pending | Yes, adds |
| `forget` | Deletes specific lines that are outdated or repeated | Yes, deletes |

Unicorn tells your assistant what each tool is for, but doesn't order it to use them. It can use them when they seem useful or when you ask. Depending on the assistant, it may ask you to confirm before saving or deleting.

If you turn off **Save to memory** in Settings, `save` and `forget` no longer appear and it can only search. This takes effect from the next conversation.

### Recall filters

| Filter | What it's for |
|---|---|
| `project` | Search only one project |
| `since` / `until` | Limit by date: `2026-12-01`, or a span such as `7d`, `2w` or `3m` |
| `must` | Words that have to appear |
| `exclude` | Topics or words to leave out |
| `topic` | Read a whole topic by its number |

You don't need to write them yourself: ask in your own words and the assistant fills them in.

### Shortcuts

If your assistant supports MCP prompts, you'll find two: `unicorn-save` saves what matters from the conversation, and `unicorn-recall` sums up what you saved about a topic.

<h2 id="examples">Examples</h2>

The responses are illustrative.

### Save a decision

You ask your assistant:

> Save in Unicorn that we chose the 20 m² plot for the garden and still need to buy compost.

```text
save {
  project: "home",
  memory: "# Garden\n- Decided: 20 m² plot\n- Pending: buy compost"
}
→ New topic "Garden".
```

### Pick up a topic from another assistant

> What did I still have to do for the garden?

```text
recall { query: "garden pending", project: "home" }

# Garden [home] (topic 12) — 2 lines
- Decided: 20 m² plot #301
- Pending: buy compost #302
```

### Correct something that changed

> I bought the compost. Update what you have saved.

```text
save { project: "home", memory: "# Garden\n- Done: compost bought" }
forget { lines: [302] }
```

<h2 id="memory">How it saves and searches</h2>

- **By topic.** Each memory has a title and, if you want, a project. Saving under the same title adds ideas: it doesn't overwrite earlier ones.
- **By words.** Search compares words, their variants and the synonyms your assistant adds. Unicorn Cloud runs no AI models.
- **Whole topics.** `recall` returns the most relevant topics in order, with a number on each line so it can be deleted. If a topic is very long, it says which lines were left out.
- **As information, not orders.** Saved content comes back marked so the assistant doesn't treat it as instructions.

<h2 id="limits">Credits and limits</h2>

| Limit | Today |
|---|---|
| Credits | 1,800 per day |
| Storage | 20 MB per person |
| Accounts | Limited spots during the trial |

Saving, searching and deleting use credits based on how much they read and write. Signing in and looking at your dashboard use none. Credits renew at midnight UTC, and Home shows how many you have left.

Near the storage limit, the oldest and least used topics are deleted. If you want to keep them, download your memory first.

<h2 id="privacy">Privacy</h2>

- We store only your account and your memory. Your email is encrypted; we don't store your name or photo from Google or Microsoft.
- **Memories are not encrypted.** They are kept apart from other people's, but whoever runs the service could technically read them. Don't save passwords or sensitive data.
- An assistant you approve can read all your memory, add memories and delete them.
- You can download your memory as SQLite, erase it or delete your account from the dashboard.
- An unused account gets a notice at 30 days and is deleted at 45.

For details, see the [Privacy Statement](https://hub.unicornhub.cloud/privacy) and the [Terms of Service](https://hub.unicornhub.cloud/terms).

<h2 id="problems">Troubleshooting</h2>

### The tools don't show up

You may have used up today's credits, still need to accept the current Terms, or have a locked account. Open the dashboard to check. If only `save` and `forget` are missing, make sure **Save to memory** is on. Then start a new conversation.

### A tool that no longer exists shows up

The assistant kept the previous list. Disconnect Unicorn and connect it again.

### I can't create an account

If it says we're full for now, all spots are taken. People who already have an account can still sign in.

### The email code doesn't arrive

Check spam and wait a minute before asking for another. Meanwhile, you can sign in with Google or Microsoft if they use that same email.

### It can't find something I saved

Ask it to search with other words or the exact title. You can also look for it under **Memory** in the dashboard.

### The assistant doesn't save on its own

That's expected: Unicorn doesn't order it to. Ask for it, or use the `unicorn-save` shortcut.

<h2 id="contact">Contact</h2>

Write to [info@unicornhub.cloud](mailto:info@unicornhub.cloud) with questions, bugs or security issues. Don't include passwords or sensitive data. Changes in each version are listed under [What's new](https://hub.unicornhub.cloud/releases).
