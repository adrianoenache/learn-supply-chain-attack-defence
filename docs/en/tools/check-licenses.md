# check-licenses

`check-licenses.js` scans dependencies and classifies their licenses against an allow-list and a prohibited list. It is read-only and safe to run at any time.

## What it does

- Reads direct or transitive dependencies from `package.json` and `package-lock.json`.
- Normalizes SPDX expressions including `OR` and `AND`.
- Classifies each license as allowed, prohibited, or unknown.
- Emits table, JSON, or Markdown reports.
- Fails on prohibited or missing licenses when `--fail` is set; unknown licenses only fail when `licensesCheck.failOnUnknown` is `true`.

Implemented in [tools/check-licenses.js](../../../tools/check-licenses.js).

## Configuration

Lists are configured in `package.json` under `licensesCheck`:

```json
{
  "licensesCheck": {
    "allowed": ["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "0BSD"],
    "prohibited": ["GPL-3.0", "AGPL-3.0"],
    "failOnUnknown": false
  }
}
```

## Usage

```bash
# Scan direct dependencies
npm run defence:license-check

# Include transitive dependencies
npm run defence:license-check -- --transitive

# Fail if prohibited or missing licenses are found
npm run defence:license-check -- --fail

# JSON output
npm run defence:license-check -- --format=json

# Markdown output (PRs/issues)
npm run defence:license-check -- --format=markdown

# Suppress output (CI) — --silent is a kept alias
npm run defence:license-check -- --quiet

# Check a single package by exact name and version
npm run defence:license-check -- --pkg=lodash@4.17.21
```

## Output example

```text
📋 Dependency license check — 3 package(s) scanned:

  Prohibited (1):
    ✗ FAIL evil-dep@1.0.0 — GPL-3.0 (prohibited license)

  Flagged for review (1):
    ⚠ WARN custom-lib@2.0.0 — Custom (unknown license)

  Allowed (1):
    ✓ OK   lodash@4.17.21 — MIT

── Summary ───────────────────────────────────────────
  ✓ OK   1 passed
  ✗ FAIL 1 failed
  ⚠ WARN 1 warned
  Next: remove or replace prohibited packages — see docs/en/security/defense-layer-9-license-check.md
```

The summary uses the canonical Phase N vocabulary: `failed` counts prohibited packages, `warned` counts flagged ones.

## Related defense layer

- [Defense Layer 9 — License check](../security/defense-layer-9-license-check.md)
