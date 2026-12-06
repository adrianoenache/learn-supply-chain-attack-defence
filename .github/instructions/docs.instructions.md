# Documentation Instructions

These instructions apply when writing or modifying project documentation.

Applies to: `docs/**/*.md`, `README.md`

## Bilingual Documentation

- For every user-facing document in `docs/en/`, write the corresponding translation in `docs/pt-BR/`.
- Keep structure, headings, and code examples aligned between the two languages.
- Use the [glossary](../../docs/en/glossary.md) for consistent terminology.

## Link Validation

- Prefer relative links over absolute URLs for internal references.
- After you edit markdown files, run `npm run defence:check-md-links`.
- Do not link to files that do not exist yet.

## Style

- Write clear, concise language for learners and practitioners.
- Include concrete examples and command snippets when they help.
- Keep threat-model terminology consistent with the security-layer pages.

## Merge-Conflict Shaping (append files)

Append-mostly files are merge-conflict hotspots when several branches add a
line at the same place (Copilot Cowork Lesson 4). This repository's policy:

- **CHANGELOG.md** is the only hand-maintained append file. Put new entries
  **directly under the section header** (`## [Unreleased]`, then the new
  `### …` block before older blocks), so concurrent branches touch the same
  anchor line instead of a moving end-of-file tail.
- Never hand-edit the test-count badge — `tools/update-badge.js`
  regenerates it (the regenerate-don't-merge pattern).
- When parallel contributors or agents produce repeated conflicts, move to
  one-file-per-entry (a `changelog.d/` directory assembled at release time)
  before you accept repeated manual merges.

## Sample Output Accuracy

- Sample tool outputs must be **real output, in English** — captured or
  derived from the actual tool. Never translate them. Never invent them.
  Tools print in English regardless of the page language.
- In `pt-BR` pages, keep the English sample and add the note "(A saída da
  ferramenta é em inglês.)".
- When a tool's output changes, update the sample in the same commit (the
  Phase N migrations are the reference pattern).
- Fictional samples found so far (fixed in Fase N, 2026-11-05): check-sync,
  check-secrets, check-lockfile-integrity, add-package, generate-trust-report,
  setup-bootstrap, monitor-install, analyze-lifecycle-scripts, update-badge
  (mostly pt-BR pages). See the lessons index in
  `.github/ai-lessons-learned.md`.

## AI Guidelines

- Do not create or reference a separate `docs/ai/` directory.
- Put AI-related guidance for humans in `docs/en/ai-guidelines.md` and `docs/pt-BR/ai-guidelines.md`.
