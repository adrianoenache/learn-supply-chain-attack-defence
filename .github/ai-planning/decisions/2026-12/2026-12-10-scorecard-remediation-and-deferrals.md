### 2026-12-10 — OpenSSF Scorecard 5.5: remediation adopted, four checks deferred

- **Decision:** Act on the three code-side checks now (Token-Permissions,
  Security-Policy, SAST/CodeQL — fixed in the scorecard-remediation PR) and
  defer four checks with documented reasons: **Signed-Releases** (no signing
  key / provenance decision yet — revisit when the project distributes a
  consumable artifact, not just a cloneable repo), **Fuzzing** (real effort;
  candidate for a dedicated phase — the tools parse untrusted registry data,
  so property-based fuzzing of `validate-external-content.js` is the highest
  value target), **CII-Best-Practices** (bestpractices.dev certification is
  a separate questionnaire process; evaluate after public disclosure),
  **Code-Review / Contributors** (structural to a solo-maintainer project:
  the checks expect approved reviews from non-authors and multiple
  contributing organizations — no code change can fix them; recorded so the
  numbers are not misread as negligence).
- **Context:** First published score (2026-12-10): 5.5/10. Eight checks at
  10/10 (Pinned-Dependencies, Dangerous-Workflow, Binary-Artifacts,
  Vulnerabilities, License, CI-Tests, Maintained, Dependency-Update-Tool).
  The weighted score is dragged by high-weight zeros: Token-Permissions
  (fixed), Fuzzing (deferred), SAST (fixed via CodeQL), Branch-Protection
  (4 → improved via repo settings, maintainer action), Security-Policy
  (fixed), Signed-Releases (deferred), CII (deferred), Code-Review and
  Contributors (structural).
- **Rejected alternative:** Chasing a 10/10 immediately — signing releases,
  standing up fuzzing infrastructure, and starting the CII process in the
  same week as the v1.2.0 release would be scope explosion driven by a
  number, not by risk. The project's own rule applies: concrete evidence
  per category, no inflated scores.
- **Consequences:** Expected score after the remediation PR merges and the
  branch-protection settings land: ~7+. The deferred checks are revisit
  items, tracked here — not in TODO.md, because none is a planned action.
  The scorecard runs weekly (Wednesday) and on every main push, so drift
  is visible without a new process.
