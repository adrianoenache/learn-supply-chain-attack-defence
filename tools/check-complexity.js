#!/usr/bin/env node
'use strict'

// Defense Layer (code quality) — complexity gate for the project's own tools.
//
// Why this exists (Fase Q, ADR 2026-11-22): the maintainer installed a
// third-party static-analysis plugin and saw many warnings. The sharper
// question was "how do we keep generated-code quality WITHOUT coupling to an
// external service?" The answer is a gate we own: it fails when a
// `tools/*.js` module grows past a line budget without an explicit,
// documented justification. It catches the exact drift that produced
// `check-updates.js` (~970 lines) and `add-package.js` (~939) — logic
// concentrated faster than it was decomposed.
//
// What it measures (intentionally simple, zero dependencies):
//   - File length: total non-empty lines per `tools/*.js` and
//     `tools/lib/*.js` source file (tests are excluded — they are
//     documentation and are allowed to be long).
//   - Function length: lines between a top-level `function name(` /
//     `const name = (...) =>` declaration and its closing brace.
//
// A value is only a problem when it is NOT justified. Add an inline comment
// `// complexity-ok: <reason>` on the file's first line (file budget) or on
// the function's declaration line (function budget) to document why the size
// is intentional (the project's hardcoded-values rule, applied to size).
//
// The gate defaults to **advisory** (exit 0, warnings printed) while the
// budget is being calibrated against the current codebase; it becomes a
// blocking gate with `--fail` once the baseline is clean. Like every gate
// here, it ships with a test that makes it fail on purpose (Cowork Lesson 3,
// ADR 2026-11-12).
//
// Usage:
//   node ./tools/check-complexity.js [--fail] [--quiet] [--format json]
//
// Exit codes:
//   0 — within budget, or advisory mode with over-budget items reported.
//   1 — over-budget items exist AND `--fail` was passed (or config set
//       `complexityCheck.enforce: true`).
//
// Config (package.json `complexityCheck` or `.sca-defence.config.json`):
//   maxFileLines      (default 400)  — non-empty lines per source file.
//   maxFunctionLines  (default 80)   — lines per function body.
//   enforce           (default false)— when true, exit 1 on over-budget even
//                                      without `--fail`.

const fs = require('node:fs')
const path = require('node:path')
const { loadConfig } = require(path.resolve(__dirname, './lib/config.js'))
const { formatItem, renderSummary, hasQuietFlag, supportsColor } = require(
  path.resolve(__dirname, './lib/formatters.js'),
)

const REPO_ROOT = path.resolve(__dirname, '..')

// Directories whose source files are gated. Tests (`*.test.js`) are excluded
// by design: they are executable documentation and may be long.
const GATED_DIRS = ['tools']
const SOURCE_GLOB_EXCLUDE = /\.(test|spec)\.js$/

// Comment marker that documents an intentional over-budget size. The reason
// is required so a bare opt-out cannot hide an unjustified blob.
const JUSTIFY_RE = /complexity-ok:\s*\S/

// ---------------------------------------------------------------------------
// Measurement
// ---------------------------------------------------------------------------

// Reads a file and returns its non-empty line count plus per-function lengths.
// Kept dependency-free: a lightweight line scanner, not a full parser. The
// function-length heuristic targets top-level declarations only — nested
// callbacks are part of the enclosing function's body by design.
function measureFile(absPath) {
  const content = fs.readFileSync(absPath, 'utf8')
  const lines = content.split('\n')
  const nonEmpty = lines.filter((l) => l.trim().length > 0).length
  const fileJustified = JUSTIFY_RE.test(lines[0] ?? '')

  const functions = []
  let current = null
  let depth = 0
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const decl = line.match(
      /^(?:function\s+([A-Za-z_$][\w$]*)|const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\([^)]*\)|[\w$]+)\s*=>)/,
    )
    if (current === null && decl && line.includes('{')) {
      current = {
        name: decl[1] ?? decl[2],
        startLine: i + 1,
        justified: JUSTIFY_RE.test(line),
      }
      depth = 0
    }
    if (current !== null) {
      for (const ch of line) {
        if (ch === '{') depth++
        else if (ch === '}') depth--
      }
      if (depth === 0) {
        current.endLine = i + 1
        current.lines = current.endLine - current.startLine + 1
        functions.push(current)
        current = null
      }
    }
  }
  return { nonEmpty, fileJustified, functions }
}

// Lists the gated source files (tools/*.js + tools/lib/*.js, minus tests).
function listSourceFiles(root = REPO_ROOT) {
  const out = []
  for (const dir of GATED_DIRS) {
    const abs = path.join(root, dir)
    if (!fs.existsSync(abs)) continue
    for (const entry of fs.readdirSync(abs)) {
      const p = path.join(abs, entry)
      if (
        fs.statSync(p).isFile() &&
        entry.endsWith('.js') &&
        !SOURCE_GLOB_EXCLUDE.test(entry)
      ) {
        out.push(p)
      }
    }
    // one level of subdirectories (tools/lib/)
    for (const entry of fs.readdirSync(abs)) {
      const sub = path.join(abs, entry)
      if (fs.statSync(sub).isDirectory()) {
        for (const e2 of fs.readdirSync(sub)) {
          const p2 = path.join(sub, e2)
          if (
            fs.statSync(p2).isFile() &&
            e2.endsWith('.js') &&
            !SOURCE_GLOB_EXCLUDE.test(e2)
          ) {
            out.push(p2)
          }
        }
      }
    }
  }
  return out.sort()
}

// Evaluates every gated file against the budgets. Returns over-budget items.
function evaluate(
  { maxFileLines, maxFunctionLines },
  files = listSourceFiles(),
) {
  const over = []
  for (const absPath of files) {
    const rel = path.relative(REPO_ROOT, absPath)
    const { nonEmpty, fileJustified, functions } = measureFile(absPath)
    if (nonEmpty > maxFileLines && !fileJustified) {
      over.push({
        kind: 'file',
        name: rel,
        lines: nonEmpty,
        limit: maxFileLines,
      })
    }
    for (const fn of functions) {
      if (fn.lines > maxFunctionLines && !fn.justified) {
        over.push({
          kind: 'function',
          name: `${rel}:${fn.startLine} ${fn.name}()`,
          lines: fn.lines,
          limit: maxFunctionLines,
        })
      }
    }
  }
  return over
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function parseArgs(argv) {
  return {
    fail: argv.includes('--fail'),
    quiet: hasQuietFlag(argv),
    json:
      argv.includes('--format') &&
      argv[argv.indexOf('--format') + 1] === 'json',
  }
}

function main({
  argv = process.argv.slice(2),
  config = loadConfig(),
  files,
} = {}) {
  const args = parseArgs(argv)
  const cfg = config.complexityCheck ?? {}
  const budgets = {
    maxFileLines: cfg.maxFileLines ?? 400,
    maxFunctionLines: cfg.maxFunctionLines ?? 80,
  }
  const enforce = cfg.enforce === true || args.fail
  const over = evaluate(budgets, files)

  const payload = {
    ok: over.length === 0,
    enforce,
    budgets,
    overBudget: over,
    filesChecked: (files ?? listSourceFiles()).length,
  }

  if (args.json) {
    if (!args.quiet) console.log(JSON.stringify(payload, null, 2))
    process.exitCode = over.length > 0 && enforce ? 1 : 0
    return payload
  }

  if (!args.quiet) {
    const color = supportsColor()
    if (over.length === 0) {
      console.log(
        formatItem(
          'pass',
          `complexity within budget (${payload.filesChecked} source files)`,
          { color },
        ),
      )
    } else {
      console.log('')
      console.log(`Complexity over budget (${over.length}):`)
      for (const item of over) {
        console.log(
          formatItem(
            'warn',
            `${item.name} — ${item.lines} lines (limit ${item.limit}). Add '// complexity-ok: <reason>' or refactor.`,
            { color },
          ),
        )
      }
      if (!enforce) {
        console.log(
          formatItem(
            'warn',
            'advisory mode — rerun with --fail (or set complexityCheck.enforce) to block',
            { color },
          ),
        )
      }
    }
    console.log(
      renderSummary({
        passed: over.length === 0 ? 1 : 0,
        warned: over.length,
        color,
        next:
          over.length > 0
            ? 'justify with // complexity-ok or refactor the module'
            : null,
      }),
    )
  }

  process.exitCode = over.length > 0 && enforce ? 1 : 0
  return payload
}

if (require.main === module) {
  main()
}

module.exports = { measureFile, listSourceFiles, evaluate, parseArgs, main }
