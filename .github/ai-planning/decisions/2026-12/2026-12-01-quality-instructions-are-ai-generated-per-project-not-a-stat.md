### 2026-12-01 — Quality instructions are AI-generated per project, not a static bundle

- **Decision:** Code-quality instructions for a project are produced by a
  dedicated infra skill (`generate-quality-instructions`) that DISCOVERS the
  target's technologies and GENERATES per-technology instruction files
  calibrated from the `code-quality-standards` rubric — rather than shipping
  a fixed set of pre-written files. Generated content is wrapped in a
  `MANAGED` marker block so re-runs only refresh that block and never touch
  adopter-written content (the "preserve-mark" policy).
- **Context:** The maintainer pushed back on a static coverage idea
  (`*.js`, `*.sh` only): the adopted infra must serve Back-End Node AND
  Front-End stacks (TypeScript, Astro, …) without one overloaded file, and
  must refresh gaps as a project evolves. The key insight: the deliverable
  is not quality files but a GENERATOR calibrated by the rubric and the
  project's own values. This repo validated the generator on itself
  (build-here-first): discovery found JavaScript (110) + Shell (10),
  CommonJS, no TS → produced `code-quality.javascript.instructions.md` and
  `code-quality.shell.instructions.md`.
- **Rejected alternative:** A static bundle of per-tech instruction files —
  it only covers technologies the author pre-wrote, needs a manual file for
  each new tech, and cannot re-detect gaps. Static `applyTo` globs are not
  a limitation here: the GLOBS are static, but the FILES are generated.
- **Consequences:** The skill runs at install/setup, after setup, or on
  demand; Fase M wires its invocation into `install-defences.js` /
  `create-defended-project.js` for target projects. The quality layer is
  now: rubric (skill) → generator (skill) → per-tech instructions
  (conditional) → deterministic gates (check-complexity, Biome, defence
  gates) → review (agents/code-review-pass).
