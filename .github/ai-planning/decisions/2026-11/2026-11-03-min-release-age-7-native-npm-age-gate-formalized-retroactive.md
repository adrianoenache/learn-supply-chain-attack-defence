### 2026-11-03 — min-release-age=7: native npm age gate, formalized retroactively

- **Decision:** Keep `min-release-age=7` in `.npmrc` as a native npm layer
  alongside the custom `check-package-age.js`, and document the tradeoff
  explicitly: when the age window blocks a security patch, npm fails
  **closed** — it keeps the old (vulnerable) version, warns, and exits
  non-zero. Emergency escape: temporary `min-release-age-exclude[]=<pkg>`.
- **Context:** The setting was already adopted before this ADR existed
  (retroactive formalization, Fase L.3). The 7-day value matches the custom
  age gate so both layers agree; the custom tool still adds what npm cannot:
  reporting, intermediate-version discovery, and quarantine classification.
- **Rejected alternative:** Rely only on the custom tool (single point of
  failure) or only on npm's setting (no reporting, no intermediates, and the
  fail-closed behavior is invisible without docs).
- **Consequences:** Two independent age gates enforced at different layers
  (config and tooling); the tradeoff "wait out the compromise window × patch
  fast" is a documented teaching point in `npmrc-hardening.md` with the
  exclusion escape hatch.
