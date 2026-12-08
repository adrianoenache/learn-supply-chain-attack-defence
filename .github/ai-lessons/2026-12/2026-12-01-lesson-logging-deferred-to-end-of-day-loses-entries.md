### 2026-12-01 — Lesson logging deferred to end-of-day loses entries

- **Date:** 2026-12-01
- **Rule violated:** self-review skill step 5 ("log the lesson") — the rule
  existed but had no moment-of-fix enforcement.
- **Affected files:** `.github/ai-lessons-learned.md` itself.
- **What happened:** The day had two recurrences (lint:fix-before-commit,
  push-without-verifying) that were only logged after the maintainer asked
  why today's entries were missing. Logging depended on voluntary
  in-the-moment discipline, which delivery pressure dropped first.
- **Correction applied:** the rule is now log-at-the-moment-of-fix (not
  end-of-day), recurrences update the existing entry, and the end-of-session
  distillation has an explicit required checkpoint.
- **Instruction/agent updated:** `.github/skills/self-review/SKILL.md` and
  `.github/skills/context-recovery/SKILL.md`.
