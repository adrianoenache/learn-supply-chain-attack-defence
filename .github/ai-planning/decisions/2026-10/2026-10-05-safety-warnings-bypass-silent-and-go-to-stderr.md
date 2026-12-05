### 2026-10-05 — Safety warnings bypass `--silent` and go to stderr

- **Decision:** `check-updates.js` always prints the out-of-sync and offline
  fallback warnings, even with `--silent`, and emits them on stderr.
- **Context:** Silently skipping them looked like "no updates found" (a false
  negative); printing to stdout corrupted the `node --test` TAP stream.
- **Rejected alternative:** Keep warnings gated by `--silent` — hides real risk
  exactly when automation is least supervised.
- **Consequences:** `--silent` suppresses reports only; stdout stays
  machine-parseable for `--format=json`.
