### 2026-11-03 — Scaffolding features target v1.1.0; dogfooding stays pre-release

- **Decision:** M.2 (full project scaffolding) and M.3 (AI-infrastructure-only
  scaffolding) are post-v1.0.0 (v1.1.0 scope); M.1 (dogfooding
  `install-defences.js` on `../setup-webpack-stylus-liquid/`) stays
  pre-release, between AI-3.1 and K.
- **Context:** Scaffolding is a large new feature surface; adding it before
  v1.0.0 would delay the release indefinitely. Dogfooding the existing
  installer, by contrast, is *validation* of a feature that ships in v1.0.0.
- **Rejected alternative:** Everything before v1.0.0 (scope creep) or
  everything after (shipping an installer never exercised on a real external
  project).
- **Consequences:** v1.0.0 keeps a bounded scope; the VS Code 1.144
  marketplace/Browse channel is evaluated later as a distribution option for
  the scaffolding features.
