### 2026-12-04 — Config extraction left stale hash-location references behind

- **Date:** 2026-12-04
- **Rule violated:** context-recovery / change-completeness — a structural
  change must sweep every document that describes the moved thing.
- **Affected files:** `.github/skills/pre-commit-hash-sync/SKILL.md`,
  `.github/instructions/security.instructions.md`,
  `.github/instructions/shell-scripts.instructions.md`,
  `tools/check-hooks.js` (messages), `tools/install-defences.js`,
  `tools/setup-bootstrap.js`, 5 doc pairs in `docs/`.
- **What happened:** The 2026-12-02 extraction of the defence config into
  `.sca-defence.config.json` updated `config.js` but not the writers/readers
  documentation: the hash-sync skill, both instruction files, the check-hooks
  failure message, the installer and setup-bootstrap all still pointed at
  `package.json` — a slot the config file shadows. Found only by M.2 recon
  for the Astro adoption, two days later. Bonus stale reference: `.npmrc`
  told adopters to run `npm run add` (script is `defence:add`).
- **Correction applied:** installer and setup-bootstrap now record the hook
  hash in `.sca-defence.config.json` (package.json only as legacy fallback),
  the installer migrates adopter-defined blocks into the copied config file
  instead of merging defaults into package.json, and every
  skill/instruction/doc reference was updated in the same change.
- **Instruction/agent updated:** the files listed above; future structural
  extractions must grep for the old location across `.github/`, `tools/`,
  and `docs/` before closing the task.

---
