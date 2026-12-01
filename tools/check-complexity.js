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
// `.github/` is included (Fase Q follow-up, 2026-12-01): the project also
// generates JS and shell code in hooks/agents/skills scripts — currently all
// within budget (max 209 lines), gated here so it cannot drift unchecked.
const GATED_DIRS = ['tools', '.github']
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
  // The justification may follow a shebang or 'use strict', so check the
  // first few lines, not only line 1 (files with a shebang cannot put the
  // marker literally on line 1).
  const fileJustified = lines.slice(0, 5).some((l) => JUSTIFY_RE.test(l))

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
        maxIndent: 0,
      }
      depth = 0
    }
    if (current !== null) {
      // Cognitive complexity proxy: deepest control-flow indentation inside
      // the function body (tabs or 2-space indents). Deep nesting is what
      // third-party analyzers (and the maintainer's plugin) flag most; a line
      // count alone cannot see it. Justified the same way as length.
      const indentMatch = line.match(/^(\s*)\S/)
      if (indentMatch) {
        const width = indentMatch[1].replace(/\t/g, '  ').length
        const indentLevel = Math.floor(width / 2)
        if (indentLevel > current.maxIndent) current.maxIndent = indentLevel
      }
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
// Lists the gated source files (tools/ and .github/, minus tests). Recurses
// because gated code lives at varying depths (tools/lib/, .github/hooks/scripts/).
function listSourceFiles(root = REPO_ROOT) {
  const out = []
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return
    for (const entry of fs.readdirSync(dir)) {
      const p = path.join(dir, entry)
      const st = fs.statSync(p)
      if (st.isDirectory()) {
        walk(p)
      } else if (
        st.isFile() &&
        entry.endsWith('.js') &&
        !SOURCE_GLOB_EXCLUDE.test(entry)
      ) {
        out.push(p)
      }
    }
  }
  for (const dir of GATED_DIRS) walk(path.join(root, dir))
  return out.sort()
}

// Evaluates every gated file against the budgets. Returns over-budget items.
function evaluate(
  { maxFileLines, maxFunctionLines, maxFunctionIndent = 6 },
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
      if (
        maxFunctionIndent != null &&
        fn.maxIndent > maxFunctionIndent &&
        !fn.justified
      ) {
        over.push({
          kind: 'indent',
          name: `${rel}:${fn.startLine} ${fn.name}()`,
          lines: fn.maxIndent,
          limit: maxFunctionIndent,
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
    // Cognitive-complexity proxy: max indentation depth (2-space levels) per
    // function body. 6 keeps guard-clause style comfortable; deep pyramids
    // (like add-package.js main's 5+ levels) exceed it.
    maxFunctionIndent: cfg.maxFunctionIndent ?? 6,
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
            `${item.name} — ${item.lines} ${item.kind === 'indent' ? 'indent levels' : 'lines'} (limit ${item.limit}). Add '// complexity-ok: <reason>' or refactor.`,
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
