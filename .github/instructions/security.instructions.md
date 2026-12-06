# Security Instructions

These instructions apply when working on defense scripts, npm configuration, and the project manifest.

Applies to: `tools/**`, `.npmrc`, `package.json`

## Defense-in-Depth Principles

- Never rely on a single check: each defense layer reinforces the others.
- Prefer deterministic, auditable behavior over convenience.
- Treat the dependency tree as untrusted until it is verified.

## npm Commands

- For installs in CI, setup, and reproducible environments, use `npm ci`.
- Do not add dependencies with `npm install`. Use `npm run defence:add` instead.
- Lifecycle scripts are disabled by default (`ignore-scripts=true` in `.npmrc`).

## Verification Gates

Every production dependency must pass all four gates:

1. The minimum package age check.
2. Registry signature verification (`npm audit signatures`).
3. The vulnerability audit (`npm audit --audit-level=high`).
4. The license compatibility check (`defence:license-check:fail`).

## Secrets Handling

- Do not log or print registry tokens, API keys, or passwords.
- Before you commit files that may contain secrets, run `tools/check-secrets.js`.
- Do not commit `.env` files.

## Configuration

- Read security thresholds from `tools/lib/config.js` — it loads values from
  `package.json`, `.sca-defence.config.json` (primary), and the reserved
  `.defence.config.json` override.
- When you add a hardcoded threshold, justify in an inline comment why it is
  not configurable.

## External URL Validation

Before you commit a file with a new external URL, verify that the URL is reachable:

- Use `fetch_webpage`, `curl -I --max-time 10`, or `npm run defence:check-external-urls`.
- Do not invent schema URLs (for example, `https://code.visualstudio.com/schemas/hooks`).
- When a URL is intentionally dead (a historical record), add it to `.github/known-dead-urls.md`.
- Mark fictional or example URLs with an explicit blockquote that says they are illustrative.

## Pre-Commit Hook Integrity

The `.husky/pre-commit` hook is protected by a SHA-256 hash stored in
`.sca-defence.config.json` under `defences.huskyPreCommitHash` and by the
adoption manifest in `.defence-manifest.json`.

When you edit `.husky/pre-commit`:

1. Recompute the SHA-256 hash of the updated hook.
2. Write that hash to `defences.huskyPreCommitHash` in `.sca-defence.config.json`.
3. Run `npm run defence:verify-defences:fix` to update `.defence-manifest.json`.
4. Commit `.husky/pre-commit`, `.sca-defence.config.json`, and
   `.defence-manifest.json` in the same change.
5. Run `node ./tools/check-hooks.js` before you commit.
