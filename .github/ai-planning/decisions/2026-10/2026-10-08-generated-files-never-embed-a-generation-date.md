### 2026-10-08 — Generated files never embed a generation date

- **Decision:** `generate-skills-index.js` omits `Last generated:`; chronology
  comes from git history.
- **Context:** The drift check failed the next day with zero content change —
  a false positive that would train contributors to ignore the guard.
- **Rejected alternative:** Normalize the date in the drift comparison — keeps
  a value with no informational purpose.
- **Consequences:** Drift checks are deterministic; the rule applies to any
  future generated file.
