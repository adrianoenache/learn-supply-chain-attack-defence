# scaffold-ai-infra

`scaffold-ai-infra.js` installs the project's **portable AI infrastructure** (`.github/`) into any Node.js project — the complement of the defence tools, with zero dependency on them. This is the Fase M.3 deliverable: the AI layer as a standalone, adoptable pack.

## What it scaffolds

- `.github/copilot-instructions.md` — a generic always-on file (context before action, validation before done, commit granularity, no secrets, session continuity).
- **Portable skills** — `context-recovery` and `self-review` (the two that carry zero coupling to the defence toolkit).
- **Planning skeleton** — `ai-planning/PLAN.md`, `TODO.md`, `DECISIONS.md` templates and the `ai-lessons-learned.md` index.
- **Parameterized generic hooks** — `enforce-security` (denies credential-bearing network calls, force-push to shared branches, direct dependency installs) and `enforce-write-paths` (denies writes to `.env`, `.git`, workspace escapes; warns on `.husky/` and `package.json`), plus the shared hook helpers (`parse-hook-input.js`, `log-hook-event.js`). The hooks run on plain `node` — no defence tools required.

## Layers

The pack is layered by adoption: the **core** lands everywhere; the
**defence layer** (the 10 gate-orchestrating skills — security-audit,
dependency-review, docs-update, docs-completeness, validate-urls,
educational-code-review, project-status-evaluation, pre-commit-hash-sync,
code-review-pass, release-checklist — and the defence-bound hooks) is added
when the target already adopted the defence toolkit (auto-detected from a
`defence:*` script in its package.json) or when `--with-defences` is passed.

Templates live in `tools/templates/ai-infra/` — they are the portable versions, not copies of this repo's own `.github/` files (which reference defence tools).

## Usage

```bash
# Scaffold into a Node.js project
node ./tools/scaffold-ai-infra.js /path/to/target-project

# Preview without writing
node ./tools/scaffold-ai-infra.js /path/to/target-project --dry-run

# Overwrite existing files (backup created first)
node ./tools/scaffold-ai-infra.js /path/to/target-project --force
```

## Safety rules

- Requires a `package.json` in the target (the hooks run on `node`).
- Skips byte-identical files; refuses divergent existing files without `--force` (backup first) — the installer's contract.
- No network calls; everything derives from the bundled templates.

## What it deliberately does NOT scaffold

The toolkit-coupled layer — the 9 domain agents, the defence-dependent skills (security-audit, docs-update, …), and the defence-bound hooks (`sync-pre-commit-hash`, `suggest-validation`) — only makes sense once the project adopts the defence tools (`install-defences.js`). Adopt the defences first, then this pack grows with `ai-infra-discovery` (M.3.2).

Implemented in [tools/scaffold-ai-infra.js](../../../tools/scaffold-ai-infra.js).
