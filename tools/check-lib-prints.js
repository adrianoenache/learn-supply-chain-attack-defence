#!/usr/bin/env node
'use strict'

// Architectural invariant — shared libraries never print.
//
// Why this exists (Fase Q): `tools/lib/` modules are the reusable layer
// consumed by the CLI tools and by adopted projects. A library that writes to
// stdout/stderr bypasses the caller's output policy (the Phase-N
// `--quiet`/formatters contract) and pollutes machine-readable output
// (`--format json`). The rule: **libraries return results; the CLI layer
// decides what to print.** The single sanctioned exception is
// `formatters.js`, whose whole job is printing.
//
// Real catch (2026-12-01): `lib/sync-check.js` printed the `npm ls` stderr
// diagnostic on the failure path instead of returning it; the fix moved the
// diagnostic into the returned object so `check-sync.js` prints it.
//
// This gate ships with a test that makes it fail on purpose (Cowork Lesson 3).
//
// Usage:
//   node ./tools/check-lib-prints.js [--quiet] [--format json]
//
// Exit codes:
//   0 — no library prints outside the sanctioned exception.
//   1 — a `console.*` / `process.stdout|stderr.write` call was found in a
//       library module other than the exception.

const fs = require('node:fs')
const path = require('node:path')
const { formatItem, renderSummary, hasQuietFlag, supportsColor } = require(
  path.resolve(__dirname, './lib/formatters.js'),
)

const REPO_ROOT = path.resolve(__dirname, '..')
const LIB_DIR = path.join(REPO_ROOT, 'tools', 'lib')

// The only library allowed to print — its sole purpose is formatting output.
// Everything else must return values for the caller to render.
const PRINT_ALLOWED = new Set(['formatters.js'])

// What counts as "printing": direct console output or raw stream writes.
// Tests are excluded (they may print fixtures or assert on output).
const PRINT_RE =
  /\bconsole\.(log|error|warn|info|debug)\s*\(|process\.(?:stdout|stderr)\.write\s*\(/

function listLibFiles(libDir = LIB_DIR) {
  if (!fs.existsSync(libDir)) return []
  return fs
    .readdirSync(libDir)
    .filter(
      (f) =>
        f.endsWith('.js') &&
        !/\.(test|spec)\.js$/.test(f) &&
        !PRINT_ALLOWED.has(f),
    )
    .map((f) => path.join(libDir, f))
    .sort()
}

// Returns one finding per printing call: { file, line, text }.
function scan(files = listLibFiles()) {
  const findings = []
  for (const absPath of files) {
    const rel = path.relative(REPO_ROOT, absPath)
    const lines = fs.readFileSync(absPath, 'utf8').split('\n')
    lines.forEach((line, i) => {
      const trimmed = line.trim()
      // Ignore comments — a `// console.log` in a comment is not printing.
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) return
      if (PRINT_RE.test(line)) {
        findings.push({ file: rel, line: i + 1, text: trimmed })
      }
    })
  }
  return findings
}

function parseArgs(argv) {
  return {
    quiet: hasQuietFlag(argv),
    json:
      argv.includes('--format') &&
      argv[argv.indexOf('--format') + 1] === 'json',
  }
}

function main({ argv = process.argv.slice(2), files } = {}) {
  const args = parseArgs(argv)
  const findings = scan(files)
  const checked = (files ?? listLibFiles()).length

  if (args.json) {
    if (!args.quiet) {
      console.log(
        JSON.stringify(
          { ok: findings.length === 0, checked, findings },
          null,
          2,
        ),
      )
    }
    process.exitCode = findings.length > 0 ? 1 : 0
    return { findings }
  }

  if (!args.quiet) {
    const color = supportsColor()
    if (findings.length === 0) {
      console.log(
        formatItem(
          'pass',
          `no library prints outside the exception (${checked} modules)`,
          { color },
        ),
      )
    } else {
      console.log('')
      console.log(`Library modules that print (${findings.length}):`)
      for (const f of findings) {
        console.log(
          formatItem('fail', `${f.file}:${f.line} — ${f.text}`, { color }),
        )
      }
      console.log(
        formatItem(
          'warn',
          'libraries must return results; only lib/formatters.js may print',
          { color },
        ),
      )
    }
    console.log(
      renderSummary({
        passed: findings.length === 0 ? 1 : 0,
        failed: findings.length,
        color,
        next:
          findings.length > 0
            ? 'return the value; let the CLI layer print it'
            : null,
      }),
    )
  }

  process.exitCode = findings.length > 0 ? 1 : 0
  return { findings }
}

if (require.main === module) {
  main()
}

module.exports = { listLibFiles, scan, parseArgs, main }
