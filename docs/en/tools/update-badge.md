# update-badge

`update-badge.js` refreshes the test-count badge in `README.md` by counting `test()` calls across all `tools/*.test.js`, `tools/lib/*.test.js`, and `tools/perf/*.test.js` files.

## What it does

- Counts top-level `test(...)` invocations, ignoring nested tests and comments.
- Updates the badge string in `README.md` to `Tests-N/N passing`.
- Supports dry-run mode for CI checks.

Implemented in [tools/update-badge.js](../../../tools/update-badge.js).

## Usage

```bash
# Update README badge
npm run defence:update-badge

# Dry run
npm run defence:update-badge:dry-run
```

## Output example

```text
  ✓ OK   README.md test badge updated to 998/998 passing

── Summary ───────────────────────────────────────────
  ✓ OK   1 passed
  Next: commit README.md
```

(The real output shows the live count, which changes as tests are added.)

## Related defense layer

- Documentation maintenance gate.
- Enforced by `.husky/pre-commit` to keep the badge accurate.
- Adopter projects usually have no badge line in `README.md`: the tool then
  skips with exit 0 instead of failing the gate. Set `updateBadge.required`
  to `true` in `.sca-defence.config.json` to enforce the badge (this
  repository does).
