### 2026-11-03 — New files fail Biome formatting on the first commit attempt

- **Date:** 2026-11-03
- **Rule violated:** Required Validation Commands (lint before declaring done)
- **Affected files:** several new files across the L.1/L.2/AI-4.2/AI-3.3/J
  commits
- **What happened:** Four times today, the first commit of a freshly written
  file failed the pre-commit because the new code had not been through
  `biome check --write` (line wrapping, spacing). Every time the fix was
  `lint:fix` + recommit — pure friction.
- **Correction applied:** run `npm run lint:fix` (or `lint`) on new files
  *before* the first commit attempt, not after the failure.
- **Instruction/agent updated:** none — practice rule recorded here.

---
