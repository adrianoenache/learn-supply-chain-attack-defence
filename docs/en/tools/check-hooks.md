# check-hooks

`check-hooks.js` verifies that `.husky/pre-commit` matches the SHA-256 hash stored in `.sca-defence.config.json`. It detects accidental or malicious modifications to the commit gate.

## What it does

- Reads the configured `huskyPreCommitHash` from the layered config (canonical home: `.sca-defence.config.json`).
- Computes the SHA-256 hash of `.husky/pre-commit`.
- Reports whether they match and exits non-zero on mismatch.

Implemented in [tools/check-hooks.js](../../../tools/check-hooks.js).

## Configuration

Store the expected hash in `.sca-defence.config.json`:

```json
{
  "defences": {
    "huskyPreCommitHash": "<sha256-of-.husky/pre-commit>"
  }
}
```

After a deliberate hook change, follow the `pre-commit-hash-sync` skill: recompute the SHA-256 of the hook, update `defences.huskyPreCommitHash` in `.sca-defence.config.json`, run `npm run defence:verify-defences:fix` to refresh the manifest, and commit all three files together. Running `verify-defences:fix` alone is not enough — it only updates the manifest, not the hash in `.sca-defence.config.json`.

## Usage

```bash
npm run defence:check-hooks

# Quiet mode (exit code only)
npm run defence:check-hooks -- --quiet
```

`--silent` is kept as a compatibility alias of `--quiet`.

## Output example

```text
  ✓ OK   pre-commit hook integrity verified

── Summary ───────────────────────────────────────────
  ✓ OK   1 passed
```

## Related defense layer

- [Defense Layer 12 — Pre-commit hook integrity](../security/defense-layer-12-hook-integrity.md)
