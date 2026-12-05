### 2026-12-01 — lint:fix before the first commit of a changed file (recurrence)

- **Date:** 2026-12-01
- **Rule violated:** Required Validation Commands (lint before declaring done).
- **Affected files:** `tools/check-complexity.js`, `tools/check-lib-prints.js`,
  `tools/check-complexity.test.js` (and the move commit)
- **What happened:** The pre-commit failed on formatting three separate times
  today because I committed before running `lint:fix` on freshly written or
  freshly edited files — the exact recurrence the 2026-11-03 lesson warned
  about. Each time the fix was `lint:fix` + recommit — pure friction.
- **Correction applied:** run `npm run lint:fix` (and `lint`) on any file I
  created or edited BEFORE staging it, not after the pre-commit fails.
- **Recurrence 2026-12-05:** P2.4 commit (`check-licenses` SPDX variants)
  attempted before `lint:fix`; pre-commit formatter blocked it again.
  Per the rule above (candidate to graduate on the next recurrence), this
  is now promoted to `.github/copilot-instructions.md`.
- **Instruction/agent updated:** recurring pattern — second recurrence, so it
  is now noted as a candidate to graduate to `.github/copilot-instructions.md`
  if it recurs once more.
