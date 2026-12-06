# Project Evaluation Instructions

These instructions apply when assessing project readiness, updating status reports,
or planning a release.

Applies to: `.github/ai-planning/PROJECT_STATUS_REPORT.md`, `.github/ai-planning/TODO.md`, `.github/ai-planning/PLAN.md`, `package.json`,
`CHANGELOG.md`

## Source of Truth

- Treat `.github/ai-planning/PLAN.md` as the authoritative plan. Session memory
  can be lost; do not rely on session copies.
- When the plan and reality diverge, update the plan in the same change.

## Metrics

- Collect real metrics before scoring:
  - `npm test` result and test count.
  - `npm run test:coverage` line coverage.
  - `npm run lint` result.
  - `npm run defence:check-md-links` result.
  - `npm run defence:verify-defences` result.
  - `npm run defence:check-engines` result.
  - `npm run defence:sync-check` result.
  - `npm run defence:check-hooks` result.

## Scoring

- A 10/10 quality score requires zero open P0 items and passing gates in every
  category (security, code quality, performance, documentation, AI-assisted
  development).
- Do not inflate scores: every category needs concrete evidence.

## Release Gates

- Start the release process only after:
  - A 10/10 score in `.github/ai-planning/PROJECT_STATUS_REPORT.md`.
  - Zero open P0 items in `.github/ai-planning/TODO.md`.
  - Explicit maintainer approval.
- The release plan must include tag creation, GitHub Release notes, and the SBOM
  asset.

## Synchronization

- After a status analysis, update `.github/ai-planning/TODO.md` with any derived
  actions under the correct phase label.
- Keep the `CHANGELOG.md` `[Unreleased]` section up to date with significant
  changes.
