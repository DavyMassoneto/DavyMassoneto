// Rewrites the npm table in README.md with the last 30 days of downloads.
// Runs daily in GitHub Actions. No dependencies.
import { readFile, writeFile } from "node:fs/promises"

const packages = [
  { repo: "pi-obsidian-memory", npm: "pi-obsidian-memory", what: "Long-term memory for coding agents, stored as Markdown in Obsidian vaults" },
  { repo: "opencode-monitor", npm: "@davy121/opencode-monitor", what: "Wakes the agent when a background command finishes or matches a pattern" },
  { repo: "opencode-obsidian-memory", npm: "opencode-obsidian-memory", what: "The same memory model for the OpenCode agent" },
  { repo: "pi-mic", npm: "pi-mic", what: "Voice input for the pi coding agent" },
  { repo: "opencode-vigia", npm: "@davy121/opencode-vigia", what: "Warns the delegating agent when a subagent stalls or drifts" },
]

const fmt = (n) => n.toLocaleString("en-US")

async function downloads(name) {
  const res = await fetch(`https://api.npmjs.org/downloads/point/last-month/${name}`)
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`)
  const body = await res.json()
  return body.downloads ?? 0
}

const rows = []
for (const p of packages) rows.push({ ...p, n: await downloads(p.npm) })
rows.sort((a, b) => b.n - a.n)
const total = rows.reduce((s, r) => s + r.n, 0)
const today = new Date().toISOString().slice(0, 10)

const table = [
  "<!-- npm:start -->",
  "| Package | What it does | npm downloads, last 30 days |",
  "| --- | --- | ---: |",
  ...rows.map((r) => `| [${r.repo}](https://github.com/DavyMassoneto/${r.repo}) | ${r.what} | ${fmt(r.n)} |`),
  `| **Total** | | **${fmt(total)}** |`,
  "",
  `<sub>Updated daily by a GitHub Action from the npm registry API. Last update: ${today}.</sub>`,
  "<!-- npm:end -->",
].join("\n")

const readme = await readFile("README.md", "utf8")
const next = readme.replace(/<!-- npm:start -->[\s\S]*<!-- npm:end -->/, table)
if (next !== readme) await writeFile("README.md", next)
console.log(`total ${total} on ${today}`)
