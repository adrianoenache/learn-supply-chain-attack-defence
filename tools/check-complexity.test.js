'use strict'

// Tests for check-complexity.js — the code-quality complexity gate.
// node:test + node:assert/strict (native, zero extra dependencies).
//
// The gate ships with tests that make it FAIL on purpose (Cowork Lesson 3,
// ADR 2026-11-12): a gate that can only pass eventually passes while
// checking nothing. Here we feed it over-budget fixtures and assert the
// blocked outcome and the failing exit code under --fail.
//
// Run:
//   npm test
//   node --test tools/check-complexity.test.js

const { test, describe } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const { measureFile, evaluate, main, parseArgs, listSourceFiles } = require(
  path.resolve(__dirname, './check-complexity.js'),
)

// ---------------------------------------------------------------------------
// Helpers: write a synthetic tools/ tree into a temp dir
// ---------------------------------------------------------------------------

// Builds a function body of exactly `bodyLines` non-empty lines.
function bigFunction(name, bodyLines) {
  const body = Array.from(
    { length: bodyLines },
    (_, i) => `  const v${i} = ${i}`,
  ).join('\n')
  return `function ${name}() {\n${body}\n}\n`
}

function writeFixture(root, files) {
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(root, rel)
    fs.mkdirSync(path.dirname(abs), { recursive: true })
    fs.writeFileSync(abs, content)
  }
}

function withTempTools(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'complexity-'))
  writeFixture(dir, files)
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return dir
}

// ---------------------------------------------------------------------------
// measureFile
// ---------------------------------------------------------------------------

describe('measureFile', () => {
  test('counts non-empty lines and measures a function body', (t) => {
    const dir = withTempTools(t, {
      'tools/small.js': `'use strict'\n\n${bigFunction('tiny', 3)}\n`,
    })
    const { nonEmpty, functions } = measureFile(
      path.join(dir, 'tools/small.js'),
    )
    assert.ok(nonEmpty > 0)
    const fn = functions.find((f) => f.name === 'tiny')
    assert.ok(fn, 'expected to find the tiny function')
    assert.equal(fn.lines, 5) // declaration + 3 body + closing brace
  })

  test('detects the file-level complexity-ok justification on line 1', (t) => {
    const dir = withTempTools(t, {
      'tools/ok.js': `// complexity-ok: generated parser table\n${bigFunction('f', 2)}`,
    })
    const { fileJustified } = measureFile(path.join(dir, 'tools/ok.js'))
    assert.equal(fileJustified, true)
  })

  test('a bare "complexity-ok" without a reason does NOT justify', (t) => {
    const dir = withTempTools(t, {
      'tools/bad.js': `// complexity-ok:\n${bigFunction('f', 2)}`,
    })
    const { fileJustified } = measureFile(path.join(dir, 'tools/bad.js'))
    assert.equal(fileJustified, false)
  })
})

// ---------------------------------------------------------------------------
// evaluate — the decision boundary
// ---------------------------------------------------------------------------

describe('evaluate', () => {
  const budgets = { maxFileLines: 10, maxFunctionLines: 5 }

  test('flags a file over the file budget (fails the gate input)', (t) => {
    const dir = withTempTools(t, {
      'tools/blob.js': bigFunction('f', 30), // 32 non-empty lines > 10
    })
    const files = [path.join(dir, 'tools/blob.js')]
    const over = evaluate(budgets, files)
    assert.ok(
      over.some((o) => o.kind === 'file'),
      'expected a file-budget finding',
    )
  })

  test('flags a function over the function budget even in a small file', (t) => {
    // File stays under the file budget but one function exceeds the function
    // budget — proves the two budgets are measured independently.
    const dir = withTempTools(t, {
      'tools/fn.js': bigFunction('longFn', 8), // fn = 10 lines > 5; file = 10 lines = limit
    })
    const files = [path.join(dir, 'tools/fn.js')]
    const over = evaluate(budgets, files)
    assert.ok(
      over.some((o) => o.kind === 'function' && o.name.includes('longFn')),
    )
  })

  test('respects a documented complexity-ok justification', (t) => {
    const dir = withTempTools(t, {
      'tools/justified.js': `// complexity-ok: intentionally dense parser\n${bigFunction('f', 30)}`,
    })
    const files = [path.join(dir, 'tools/justified.js')]
    const over = evaluate(budgets, files)
    assert.ok(
      !over.some((o) => o.kind === 'file'),
      'justified file must not be flagged',
    )
  })

  test('respects a justification placed after a shebang / use-strict header', (t) => {
    // Files with a shebang cannot put the marker on literal line 1 — the gate
    // must look at the first few lines, or every scripted gate file would be
    // unjustifiable (real case: check-updates.js / add-package.js).
    const dir = withTempTools(t, {
      'tools/shebanged.js': `#!/usr/bin/env node\n'use strict'\n\n// complexity-ok: cohesive single-domain module\n${bigFunction('f', 30)}`,
    })
    const files = [path.join(dir, 'tools/shebanged.js')]
    const over = evaluate(budgets, files)
    assert.ok(
      !over.some((o) => o.kind === 'file'),
      'justification after shebang must count',
    )
  })

  test('clean files produce no findings', (t) => {
    const dir = withTempTools(t, {
      'tools/clean.js': `'use strict'\n${bigFunction('ok', 2)}`,
    })
    const files = [path.join(dir, 'tools/clean.js')]
    assert.deepEqual(evaluate(budgets, files), [])
  })

  test('flags deep indentation (cognitive complexity) even in a short function', (t) => {
    // A short but deeply-nested function must be flagged by the indent budget
    // even when the line budget is satisfied — the SonarQube-style signal the
    // plain line count cannot see.
    const nested = [
      'function nested() {',
      '  if (a) {',
      '    if (b) {',
      '      if (c) {',
      '        if (d) {',
      '          if (e) {',
      '            if (f) {',
      '              if (g) {',
      '                doWork()',
      '              }',
      '            }',
      '          }',
      '        }',
      '      }',
      '    }',
      '  }',
      '}',
    ].join('\n')
    const dir = withTempTools(t, {
      'tools/nested.js': `'use strict'\n${nested}\n`,
    })
    const files = [path.join(dir, 'tools/nested.js')]
    const over = evaluate(budgets, files)
    assert.ok(
      over.some((o) => o.kind === 'indent' && o.name.includes('nested')),
      'expected an indent-budget finding for deep nesting',
    )
  })
})

// ---------------------------------------------------------------------------
// main — exit codes (the gate must be able to FAIL)
// ---------------------------------------------------------------------------

describe('main (gate behaviour)', () => {
  const budgetsConfig = {
    complexityCheck: { maxFileLines: 10, maxFunctionLines: 5 },
  }

  test('advisory mode (no --fail) reports over-budget but exits 0', (t) => {
    const dir = withTempTools(t, { 'tools/blob.js': bigFunction('f', 30) })
    const files = [path.join(dir, 'tools/blob.js')]
    const prev = process.exitCode
    process.exitCode = 0
    main({ argv: ['--quiet'], config: budgetsConfig, files })
    assert.equal(process.exitCode, 0, 'advisory mode must not block')
    process.exitCode = prev
  })

  test('--fail on an over-budget file exits 1 (the gate actually blocks)', (t) => {
    // This is the Cowork prove-it-fails test: if this ever stops exiting 1,
    // the gate is a no-op and must be fixed.
    const dir = withTempTools(t, { 'tools/blob.js': bigFunction('f', 30) })
    const files = [path.join(dir, 'tools/blob.js')]
    const prev = process.exitCode
    process.exitCode = 0
    main({ argv: ['--quiet', '--fail'], config: budgetsConfig, files })
    assert.equal(process.exitCode, 1, 'enforce mode must block over-budget')
    process.exitCode = prev
  })

  test('--fail on clean files exits 0', (t) => {
    const dir = withTempTools(t, { 'tools/clean.js': bigFunction('ok', 2) })
    const files = [path.join(dir, 'tools/clean.js')]
    const prev = process.exitCode
    process.exitCode = 0
    main({ argv: ['--quiet', '--fail'], config: budgetsConfig, files })
    assert.equal(process.exitCode, 0)
    process.exitCode = prev
  })

  test('config enforce:true blocks without the --fail flag', (t) => {
    const dir = withTempTools(t, { 'tools/blob.js': bigFunction('f', 30) })
    const files = [path.join(dir, 'tools/blob.js')]
    const prev = process.exitCode
    process.exitCode = 0
    main({
      argv: ['--quiet'],
      config: {
        complexityCheck: { ...budgetsConfig.complexityCheck, enforce: true },
      },
      files,
    })
    assert.equal(
      process.exitCode,
      1,
      'config enforce must block without --fail',
    )
    process.exitCode = prev
  })
})

// ---------------------------------------------------------------------------
// listSourceFiles — scope: tools/ AND .github/ (the project's generated code)
// ---------------------------------------------------------------------------

describe('listSourceFiles', () => {
  test('covers both tools/ and .github/ JS, excluding tests', (t) => {
    const dir = withTempTools(t, {
      'tools/a.js': 'const x = 1\n',
      'tools/a.test.js': '// test, excluded\n',
      'tools/lib/b.js': 'const y = 2\n',
      '.github/hooks/scripts/c.js': 'const z = 3\n',
      '.github/agents/scripts/c.test.js': '// test, excluded\n',
      '.github/hooks/scripts/d.sh': '# shell, not JS — excluded\n',
    })
    const files = listSourceFiles(dir).map((f) => path.relative(dir, f))
    assert.ok(files.includes('tools/a.js'))
    assert.ok(files.includes(path.join('tools/lib/b.js')))
    assert.ok(files.includes(path.join('.github/hooks/scripts/c.js')))
    assert.ok(
      !files.some((f) => f.endsWith('.test.js')),
      'tests must be excluded',
    )
    assert.ok(
      !files.some((f) => f.endsWith('.sh')),
      'shell scripts are not JS-gated here',
    )
  })
})

// ---------------------------------------------------------------------------
// parseArgs
// ---------------------------------------------------------------------------

describe('parseArgs', () => {
  test('parses --fail, --quiet, and --format json', () => {
    assert.deepEqual(parseArgs(['--fail']), {
      fail: true,
      quiet: false,
      json: false,
    })
    assert.deepEqual(parseArgs(['--quiet']), {
      fail: false,
      quiet: true,
      json: false,
    })
    assert.deepEqual(parseArgs(['--format', 'json']).json, true)
  })
})
