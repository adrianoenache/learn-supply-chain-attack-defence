### 2026-12-05 — After a rebase that touches manifest-tracked files, regenerate the manifest LAST

- **Date:** 2026-12-05
- **Rule violated:** delivery choreography — gates must be green on the
  branch as pushed, not as it was before the rebase.
- **Affected files:** `.defence-manifest.json` (PR #102 CI failure).
- **What happened:** A branch was rebased onto a `dev` that had merged
  sibling PRs touching the SAME tools (`add-package.js`,
  `install-defences.js`). During conflict resolution I regenerated the
  manifest mid-rebase — before the last commits replayed — so the pushed
  manifest hashed the pre-merge content of those files. Local tests were
  green (they don't verify the manifest), and `verify-defences` was run
  before, not after, the final rebase step. CI's verify-defences gate
  caught it — the gate working as designed.
- **Correction applied:** post-rebase checklist for any branch whose commits
  touch manifest-tracked files: finish the rebase, run
  `npm run defence:verify-defences:fix`, then `verify-defences`, and only
  then push.
- **Instruction/agent updated:** none yet (single occurrence; the checklist
  above is the rule to follow).

---
