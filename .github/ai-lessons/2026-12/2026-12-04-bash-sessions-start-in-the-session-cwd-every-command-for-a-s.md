### 2026-12-04 — Bash sessions start in the session cwd: every command for a sibling repo needs an explicit `cd`

- **Date:** 2026-12-04
- **Rule violated:** "Context Before Action" — verify WHERE a command runs,
  not just what it runs.
- **Affected files:** `package.json` (engines overwritten to `=` pins by a
  `node -e` meant for the Astro repo — caught by the check-engines tests,
  reverted), plus 6 commands whose output was misread as the Astro
  project's while actually running in this one (test counts, check-engines,
  pre-commit, a failed `npm run build`).
- **What happened:** While working across two repositories, commands without
  an explicit `cd` ran in the session working directory (this repo). Two
  recurrences produced real risk: a defence:add executed here by mistake and
  the package.json engines overwrite. shellId reuse does NOT persist cwd —
  completed sync sessions are discarded.
- **Correction applied:** every cross-repo command must start with
  `cd <absolute-path> &&` and print `pwd` when the target matters; before
  celebrating gate results, confirm the package name in the output header
  (e.g. `> ae-dev-astro-blueprint@` vs `> learn-supply-chain-attack-defence@`).
- **Instruction/agent updated:** none (rule candidate for
  copilot-instructions.md if it recurs once more — the budget is tight).

---
