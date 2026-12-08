# Testing Instructions

These instructions apply when writing or modifying tests for the defense scripts.

Applies to: `tools/**/*.test.js`

## Test Framework

- Use the native Node.js test runner: `import { test } from 'node:test'`.
- Use strict assertions: `import assert from 'node:assert/strict'`.
- Do not introduce Jest, Mocha, Vitest, or other third-party test frameworks.

## Mocking

- Prefer dependency injection over monkey-patching globals.
- When a production module exposes `set*Impl` / `reset*Impl` functions, use them.
- For subprocess behavior, inject `spawnSync` through the module's setter
  function, and reset it after each test.

## Test Structure

- Name test files `*.test.js` and place each next to the module it covers.
- When it improves readability, group related tests with `describe()`.
- Give every test that can hang a `timeout` option.

## Gates Must Prove They Check (Cowork Lesson 3)

Ship every gate (a defense script that can fail a commit or a CI run) with at
least one test that makes it **fail on purpose** — assert the failing exit
code or the blocked outcome, not just the happy path. A gate that can only
pass eventually passes while checking nothing (real incidents here: the
transitive age-gate no-op, caught by the v1.0.0 release checklist; Microsoft's
`lint-size-check | tail` case).

- When you add or change a gate, land the failing-path test in the same commit.
- Test the decision boundary: feed the gate an input it must reject, and
  assert `exit 1` or the blocking message.
- When you fix a gate, revert-and-retest: the regression test must fail
  without the fix (that failure is the evidence that the test tests something).
- Audit trail: on 2026-11-12 all 12 blocking gates were audited and have
  explicit failing-path tests (see the ADR index in
  `.github/ai-planning/DECISIONS.md`, ADR 2026-11-12).

## Coverage

- The project targets ≥ 95% line coverage with the native Node.js coverage
  (`node --experimental-test-coverage`).
- Do not add external coverage tools: they may introduce license-incompatible
  transitive dependencies.

## Fixtures

- Keep fixtures deterministic and version-pinned.
- When a fixture value is intentionally hardcoded, document it with an inline
  comment.
- Use the shared registry cache and retry-fetch layers; do not call
  `https.get` directly.

## Validation

After you add or change tests, run:

```bash
npm test
npm run test:coverage
npm run lint
```
