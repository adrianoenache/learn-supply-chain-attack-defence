# Shell Script Instructions

These instructions apply when creating or modifying shell scripts, including
Husky hooks and GitHub Copilot hook implementations.

Applies to: `.github/hooks/scripts/**/*.sh`, `.husky/**`, `tools/**/*.sh`

## Shebang and Safety Options

- Start every shell script with `#!/usr/bin/env bash`.
- Put `set -euo pipefail` near the top of every script. When a script
  intentionally omits one of these options, add a comment that explains why.
  - `-e`: exit immediately when a command fails.
  - `-u`: treat unset variables as an error.
  - `-o pipefail`: propagate the first failing exit code through a pipeline.
- Never let a Husky hook fail silently or mask errors in intermediate
  pipeline stages.

## Header Comments

Every script must begin with a comment block that explains:

- What the script does.
- What input it accepts (stdin, arguments, files).
- What output it produces (stdout, JSON, exit codes).
- Security considerations (secrets, untrusted input, external commands).

## Variable Handling

- Quote every variable: `"$VAR"` or `"${VAR}"` — never bare `$VAR`.
- For safe substring operations, use `printf '%s' "$VAR"`; do not rely on
  word splitting.
- Never `echo` secrets, tokens, API keys, or other sensitive values.

## JSON Parsing and Escaping

- For JSON parsing and escaping, use Node.js helpers — not shell `sed`/`awk`.
- For reading Copilot hook input, use the shared `parse-hook-input.js` helper.
- For producing JSON output, pipe the message through Node.js
  `JSON.stringify()` — do not hand-roll `sed` replacements.

## Error Handling

- Do not rely on bare pipes without `set -o pipefail`.
- For commands that may fail gracefully, use explicit `|| { ... }` handling.
- Do not suppress errors silently; when something goes wrong, tell the caller
  what failed.

## Pre-Commit Hook Integrity

When you edit `.husky/pre-commit`:

1. Recompute its SHA-256 hash.
2. Update `defences.huskyPreCommitHash` in `.sca-defence.config.json`.
3. Run `npm run defence:verify-defences:fix` to update `.defence-manifest.json`.
4. Commit `.husky/pre-commit`, `.sca-defence.config.json`, and
   `.defence-manifest.json` together.
5. Run `node ./tools/check-hooks.js` to verify integrity before committing.

See `.github/skills/pre-commit-hash-sync/SKILL.md` for the detailed procedure.
