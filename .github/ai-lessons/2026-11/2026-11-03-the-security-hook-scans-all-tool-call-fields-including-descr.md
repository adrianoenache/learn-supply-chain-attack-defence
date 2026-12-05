### 2026-11-03 — The security hook scans ALL tool-call fields, including descriptions

- **Date:** 2026-11-03
- **Rule violated:** (variant of the 2026-10-05 commit-message block)
- **Affected files:** `.github/hooks/scripts/enforce-security.sh`
- **What happened:** During the M.1 dogfooding, four bash calls were denied
  even though the *command* was legal — the dangerous literal appeared in the
  tool call's `description` field, which the hook scans as part of the
  combined toolArgs. The unified observability log (AI-3.3) diagnosed it in
  one query — its first real-world payoff, the same day it shipped.
- **Correction applied:** none needed in the hook (conservative scanning is
  intended); the practice rule is: keep dangerous command literals out of
  descriptions and messages, or document the sanctioned path explicitly.
- **Instruction/agent updated:** none — recorded here for future sessions.

---
