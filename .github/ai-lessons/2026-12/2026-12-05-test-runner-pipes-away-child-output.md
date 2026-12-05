### 2026-12-05 — node:test default reporter hides child-process stdout/stderr

- **Date:** 2026-12-05
- **Rule violated:** gates must surface their signal, not just their exit code.
- **Affected files:** `.github/skills/skills.sanity.test.js` (always-on budget).
- **What happened:** An advisory over-budget warning written with
  `console.warn`, `t.diagnostic()`, `process.stderr.write`, and even
  `process.stdout.write` never appeared in the default test report — the
  runner pipes child output away. The advisory existed but was invisible.
- **Correction applied:** the advisory became a separate always-green test
  whose NAME carries the state ("is at or below the 3 KB preferred target
  (advisory)"), visible in every report; the byte count goes to stderr for
  direct runs. Pattern reusable for other advisory gates.
- **Instruction/agent updated:** none (pattern documented here; apply to
  future advisory gates).
