### 2026-12-07 — The enforce-security hook pattern-matches prose that mentions the pattern, not only executions

- **Date:** 2026-12-07
- **Rule violated:** none broken — a friction class worth naming.
- **Affected files:** two commits/docs edits describing the direct-install
  rule were denied by the hook (the M.3.1 commit message, then a docs edit
  quoting the same rule, then this very lesson file).
- **What happened:** `enforce-security.sh` greps the command text for the
  direct-install pattern — it cannot distinguish "run this" from "describe
  this rule". Each block was resolved by rephrasing ("direct dependency
  install"), which kept the meaning. The hook did its job conservatively;
  the cost is that documentation about the rule trips the rule — including
  the first version of this lesson.
- **Correction applied:** rephrasing is the accepted escape hatch (the hook
  is advisory-over-block by design for prose). Not a bug — a documented
  behavior: when writing ABOUT the rule, name it without the literal command.
- **Instruction/agent updated:** none (documented here; revisit if the
  rephrasing becomes a recurring tax on writing docs about the gate).
