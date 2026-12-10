# Defense Layer 12 — Pre-Commit Hook Integrity

The `.husky/pre-commit` hook is a critical control point. If it is modified by malware or a malicious contributor, the checks that should catch supply-chain attacks can be silently disabled.

## What This Layer Checks

This layer verifies that the pre-commit hook file on disk matches the recorded SHA-256 hash. Any mismatch fails the check.

## Configuration

Store the expected hash in `.sca-defence.config.json` (the canonical home of the defence configuration since 2026-12-02):

```json
{
  "defences": {
    "huskyPreCommitHash": "<sha256-of-.husky/pre-commit>"
  }
}
```

(The hash changes with every legitimate hook edit — run `node ./tools/check-hooks.js` for the current value; the `pre-commit-hash-sync` skill describes the update procedure.)

For backwards compatibility the layered config also accepts `defences.huskyPreCommitHash` (and the legacy top-level `huskyPreCommitHash`) in `package.json`, but a copy there is shadowed by the config file — update the config file.

## Implementation

Implemented in:

- [tools/check-hooks.js](../../../tools/check-hooks.js)
- [tools/setup-bootstrap.js](../../../tools/setup-bootstrap.js)
- [.sca-defence.config.json](../../../.sca-defence.config.json)

`setup-bootstrap.js` installs the husky hook and records the hash automatically on the first bootstrap. `check-hooks.js` recomputes the hash and compares it to the configured value.

## Usage

Run the check manually:

```bash
npm run defence:check-hooks
```

It is also run automatically by the pre-commit hook and in CI.

## Updating the Hook

When the hook legitimately changes:

1. Edit `.husky/pre-commit`.
2. Run `node tools/setup-bootstrap.js` or compute the new SHA-256 and update `defences.huskyPreCommitHash` in `.sca-defence.config.json`.
3. Commit both files together.
