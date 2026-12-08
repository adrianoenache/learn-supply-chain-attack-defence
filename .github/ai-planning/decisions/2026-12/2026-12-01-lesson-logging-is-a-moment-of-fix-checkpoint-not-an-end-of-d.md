### 2026-12-01 — Lesson logging is a moment-of-fix checkpoint, not an end-of-day task

- **Decision:** Lessons are logged at the moment a mistake is fixed, not
  deferred to session end; and a recurrence UPDATES the existing entry
  (date + count, marked as a graduation candidate) instead of adding a
  duplicate. The context-recovery end-of-session distillation gains an
  explicit required checkpoint ("lessons recorded: yes/none").
- **Context:** The maintainer asked why only some of today's recurrences
  were logged. Root cause: lesson logging depended on voluntary in-the-
  moment discipline, so under delivery pressure it was the first thing
  dropped — the same failure class as Cowork Lesson 3 (a check that can pass
  without checking anything): the "log lessons" step passed green even when
  nothing was logged, because nothing verified it.
- **Rejected alternative:** A deterministic gate that auto-detects mistakes
  and writes entries — mistakes are semantic, not detectable by regex; a
  mechanical logger would produce noise. The fix is a clearer human/AI
  contract (log on fix; recurrence updates; explicit end-of-session
  checkpoint), not automation.
- **Consequences:** self-review skill gains the moment-of-fix and
  recurrence-update rules; context-recovery gains the explicit checkpoint.
  The maintainer's question itself becomes the trigger evidence.
