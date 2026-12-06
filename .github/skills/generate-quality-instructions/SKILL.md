---
name: generate-quality-instructions
description: Discover a project's technologies and generate (or update) per-technology code-quality instruction files under .github/instructions/, calibrated from the code-quality-standards rubric and the project's conventions. Use at install/setup, after setup, or whenever a project's stack has changed and its quality instructions may have gaps.
argument-hint: "[optional: project path, default current workspace]"
disable-model-invocation: true
---

# Generate Quality Instructions

Generates **per-technology code-quality instructions** for a target project —
not a static bundle, but files calibrated to what the project actually uses.
The generator reads the project's technologies, applies the
[`code-quality-standards`](../code-quality-standards/SKILL.md) rubric, and
writes one `.github/instructions/code-quality.<tech>.instructions.md` per
relevant technology, each with the correct `applyTo` glob.

Run it at install/setup, after setup, or re-run it any time the project's
stack changed to close gaps.

## Inputs (what to read first)

1. **The rubric:** `.github/skills/code-quality-standards/SKILL.md` — the
   language-agnostic axes (structure/size, clarity, correctness/failure,
   security invariants, testability). Every generated file derives from it;
   never contradict it, only specialize it.
2. **The project's conventions:** its always-on instructions (here,
   `.github/copilot-instructions.md`), any existing `code-quality*` files,
   and `package.json` / configs to learn the stack and style.
3. **The target's technologies** (the discovery step below).

## Step 1 — Discover technologies

Scan the project root for source files and configs. Map extensions and
frameworks to the technologies that warrant a focused instruction:

| Signal | Technology | `applyTo` glob |
| --- | --- | --- |
| `.js`, `.mjs`, `.cjs`, `.jsx` | JavaScript (Node/browser) | `**/*.{js,mjs,cjs,jsx}` |
| `.ts`, `.tsx`, `tsconfig.json` | TypeScript | `**/*.{ts,tsx}` |
| `.sh`, `.husky/` | Shell scripts | `**/*.sh` |
| `.astro` | Astro | `**/*.astro` |
| `.md`, `.mdx` | Documentation / MDX | `**/*.{md,mdx}` |
| `.json` configs (package.json, biome.json, …) | Config files | `**/*.json` |
| any other detected (`.py`, `.go`, `.rs`, `.vue`, `.svelte`, …) | report them; generate only if confidently in scope |

Report every technology found; generate instructions only for those you can
calibrate confidently. Technologies you cannot calibrate are reported as
gaps, not guessed at.

## Step 2 — Generate per-technology files

For each technology, write
`.github/instructions/code-quality.<tech>.instructions.md`:

- **Frontmatter:** a one-line `# <Tech> Code Quality Instructions` title and
  an `Applies to:` line with the glob from the table.
- **Managed block:** wrap the generated body in markers so re-runs only
  update this block and never touch adopter-written content:
  `<!-- BEGIN MANAGED: generate-quality-instructions -->` …
  `<!-- END MANAGED -->`.
- **Body (calibrated, not generic):** start from the rubric's five axes,
  then specialize for the technology. Write the body in the controlled
  style (`controlled-writing.instructions.md`): imperative verbs, one rule
  per sentence, condition before action, explicit negatives. Examples of
  specialization:
  - **TypeScript:** strict typing, no `any` without a justification comment,
    discriminated unions over boolean flags, type imports.
  - **JavaScript (Node):** async error handling (no unhandled rejections),
    bounded loops/retries, dependency hygiene.
  - **Shell:** `set -euo pipefail`, quoting, no unquoted variables, JSON via
    a parser not `sed`.
  - **Astro:** island boundaries, minimal client JS, frontmatter hygiene,
    accessibility of components.
  - **Docs/MDX:** clear language, valid links, real command samples.

Keep each file focused (the project rule: split domain detail into
conditional instructions rather than one overloaded file). Reference the
rubric for the shared reasoning instead of repeating it.

## Step 3 — Report gaps and preserve adopters' work

- **Never overwrite outside the managed block.** If a technology file
  exists with adopter-written content, update only the managed block and
  say what was preserved.
- **Report:** technologies detected, files created, files updated (managed
  block only), files left untouched (adopter content), and detected
  technologies left as uncalibrated gaps.

## Re-running (gap refresh)

Re-invoke after the stack changes. The discovery step is idempotent: files
with only managed blocks are regenerated; files with adopter content have
just the managed block refreshed; new technologies get new files; removed
technologies are reported (their stale files are flagged for the
maintainer, never deleted automatically).

## Rules

- The rubric is the single source of truth for the *why*; generated files
  only specialize the *how* per technology.
- Zero new dependencies. Everything is read/write of Markdown.
- Every generated file must carry the managed-block markers so future
  updates are safe and auditable.
