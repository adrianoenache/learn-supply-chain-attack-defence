---
name: project-status-evaluation
description: Evaluate project readiness for the v1.0.0 release by collecting real metrics (tests, coverage, lint, link checks) and checking for open P0 items. Use when asked for a status evaluation or a release-readiness verdict.
disable-model-invocation: true
context: fork
---
# Project Status Evaluation

Evaluate the current project status against the release readiness criteria.

## Context

The project aims for a 10/10 quality score across security, code quality, performance,
documentation, and AI-assisted development before planning release v1.0.0. The
authoritative plan is `.github/ai-planning/PLAN.md`.

## Task

1. Read `.github/ai-planning/PLAN.md` and `.github/ai-planning/TODO.md` to
   identify the current phase and the open items.
2. Collect current metrics:
   - `npm test` result and test count.
   - `npm run test:coverage` line coverage.
   - `npm run lint` result.
   - `npm run defence:check-md-links` result.
   - `npm run defence:verify-defences` result.
3. Check `.github/ai-planning/TODO.md` for open P0 items.
4. Compare the state with the previous `.github/ai-planning/PROJECT_STATUS_REPORT.md`
   (when it exists).
5. Decide whether the project has reached 10/10 or what remains.
6. When the project is ready, outline the release plan (tag, GitHub Release,
   SBOM asset).

## Constraints

- Do not declare release readiness without explicit maintainer approval.
- A 10/10 score requires zero open P0 items and passing all gates.
- Update `.github/ai-planning/TODO.md` with any derived actions under the correct phase label.

## Output

Provide:
1. Overall readiness verdict (ready / not ready) with evidence.
2. Current metrics summary.
3. Open blockers, if any.
4. Recommended next steps or release plan outline.
