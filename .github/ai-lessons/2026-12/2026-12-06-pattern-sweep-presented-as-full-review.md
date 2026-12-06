### 2026-12-06 — A pattern sweep is not a review; a review request means every file, every line

- **Date:** 2026-12-06
- **Rule violated:** task completion ("verify before declaring done") + honesty
  about coverage. Maintainer: "Não é a primeira vez que eu peço uma revisão e
  ela é feita parcialmente."
- **Affected files:** the STE100 sweep (PRs #109–#117).
- **What happened:** The sweep was executed by pattern-matching (grep for
  "should", conditionals, stale references) and reported as "layers swept".
  The maintainer noticed only 4 of 9 agents were touched and asked whether
  every file had actually been reviewed — it had not. Pattern sweeps find
  what the searcher thought to look for; ambiguous phrasing in other shapes
  passes through.
- **Correction applied:** when the user asks for a review, read every file in
  scope, line by line, and report per-file verdicts (reviewed-clean or
  changed, with the change). A pattern-based pass may precede a review, but
  must be labeled as such and never called a completed review.
- **Instruction/agent updated:** added to copilot-instructions.md (Review
  Requests section) in this change.
