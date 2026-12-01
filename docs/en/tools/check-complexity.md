# check-complexity

`check-complexity.js` is the project's own code-quality complexity gate (Fase Q, ADR 2026-11-22). It fails when a `tools/*.js` source module grows past a line budget **without an explicit, documented justification** — catching the drift that produced the ~970/939-line modules the maintainer's static-analysis plugin warned about, without coupling to any external service.

## What it does

- Measures **file length** (non-empty lines) and **function length** for every source file under `tools/` (tests excluded — they are executable documentation and may be long).
- A size is only a problem when unjustified. Document an intentional size with `// complexity-ok: <reason>` on the file's first line (file budget) or the function's declaration line (function budget) — the hardcoded-values rule applied to size.
- Defaults to **advisory** (exit 0, prints warnings) while the budget is calibrated against the current codebase; becomes blocking with `--fail` or `complexityCheck.enforce: true`.
- Ships with tests that make it fail on purpose (Cowork Lesson 3).

Implemented in [tools/check-complexity.js](../../../tools/check-complexity.js).

## Usage

```bash
npm run defence:check-complexity              # advisory report (default)
npm run defence:check-complexity:fail         # blocking (exit 1 when over budget)
node ./tools/check-complexity.js --format json  # machine-readable
node ./tools/check-complexity.js --quiet        # exit code only
```

## Configuration

Read from `package.json` `complexityCheck` (or `.sca-defence.config.json` once extracted):

| Key | Default | Meaning |
| --- | --- | --- |
| `maxFileLines` | `400` | Non-empty lines per source file. |
| `maxFunctionLines` | `80` | Lines per function body. |
| `enforce` | `false` | When `true`, exit 1 on over-budget even without `--fail`. |

## Output example (advisory)

```text
  ⚠ WARN tools/update-packages.js — 437 lines (limit 400). Add '// complexity-ok: <reason>' or refactor.
  ⚠ WARN advisory mode — rerun with --fail (or set complexityCheck.enforce) to block

── Summary ───────────────────────────────────────────
  ✓ OK   0 passed
  ⚠ WARN 11 warned
  Next: justify with // complexity-ok or refactor the module
```

(A saída da ferramenta é em inglês.) The current baseline is 11 over-budget items (2026-12-01); the gate stays advisory until Q.2/Q.3 refactoring brings the baseline to zero, then `enforce` turns it into a blocking CI gate.

## Exit codes

- `0` — within budget, or advisory mode.
- `1` — over-budget items exist and the gate is enforcing (`--fail` or `enforce: true`).

## Current baseline (advisory)

| Module / function | Lines | Limit |
| --- | --- | --- |
| `add-package.js` | 881 | 400 |
| `check-updates.js` | 845 | 400 |
| `install-defences.js` | 516 | 400 |
| `lib/trust-engine.js` | 486 | 400 |
| `check-package-age.js` | 451 | 400 |
| `update-packages.js` | 437 | 400 |
| `lib/config.js` `buildDefaults()` | 139 | 80 |
| `check-external-urls.js` `main()` | 118 | 80 |
| `check-dead-code.js` `buildUsage()` | 116 | 80 |
| `monitor-install.js` `main()` | 103 | 80 |
| `update-engines.js` | 427 | 400 |
