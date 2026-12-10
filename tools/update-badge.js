#!/usr/bin/env node
'use strict'

// Updates the test-count badge in README.md to match the number of test()
// calls found in tools/*.test.js, tools/lib/*.test.js and tools/perf/*.test.js.
// Intended to run before each commit so the badge stays in sync with the test
// suite without relying on CI/CD.
//
// The badge is this repository's own convention: when README.md has no badge
// line the tool skips with exit 0 (adopter projects), unless the layered
// config sets updateBadge.required=true (this repository does).
//
// Usage:
//   npm run defence:update-badge              — update README.md badge
//   npm run defence:update-badge -- --dry-run — print the new badge without writing

const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { globSync } = require('node:fs')

const configModule = require(path.resolve(__dirname, './lib/config.js'))

const { supportsColor, formatItem, renderSummary } = require(
  path.resolve(__dirname, './lib/formatters.js'),
)

const README_PATH = path.resolve(__dirname, '../README.md')
// These globs must cover exactly the same files as the `test` script in
// package.json; otherwise the badge reports a count smaller than the real
// suite (the drift introduced when the .github sanity suites joined npm test
// in Phase AI-1, and caught during the Phase H audit).
const TEST_GLOBS = [
  path.resolve(__dirname, '*.test.js'),
  path.resolve(__dirname, 'lib', '*.test.js'),
  path.resolve(__dirname, 'perf', '*.test.js'),
  path.resolve(__dirname, '..', '.github', 'agents', 'agents.sanity.test.js'),
  path.resolve(__dirname, '..', '.github', 'skills', 'skills.sanity.test.js'),
  path.resolve(__dirname, '..', '.github', 'hooks', 'hooks.sanity.test.js'),
  path.resolve(__dirname, '..', '.github', 'hooks', 'scripts', '*.test.js'),
  path.resolve(__dirname, '..', '.github', 'test-fixtures', '*.test.js'),
]
const BADGE_RE =
  /!\[Tests\]\(https:\/\/img\.shields\.io\/badge\/Tests-\d+%2F\d+%20passing-[a-zA-Z]+\)/

// ---------------------------------------------------------------------------
// Dependency injection hooks — exposed for tests.
// ---------------------------------------------------------------------------

let fsImpl = fs
let globSyncImpl = globSync
let spawnSyncImpl = spawnSync
let exitImpl = process.exit
let readmePathImpl = README_PATH
let loadConfigImpl = configModule.loadConfig

function setImpls(impls) {
  if (impls.fs) fsImpl = impls.fs
  if (impls.globSync) globSyncImpl = impls.globSync
  if (impls.spawnSync) spawnSyncImpl = impls.spawnSync
  if (impls.exit) exitImpl = impls.exit
  if (impls.readmePath) readmePathImpl = impls.readmePath
  if (impls.loadConfig) loadConfigImpl = impls.loadConfig
}

function resetImpls() {
  fsImpl = fs
  globSyncImpl = globSync
  spawnSyncImpl = spawnSync
  exitImpl = process.exit
  readmePathImpl = README_PATH
  loadConfigImpl = configModule.loadConfig
}

// ---------------------------------------------------------------------------
// CLI argument parsing.
// ---------------------------------------------------------------------------

function parseCliArgs(argv = process.argv.slice(2)) {
  return {
    isDryRun: argv.includes('--dry-run'),
  }
}

// ---------------------------------------------------------------------------
// Test counting.
// ---------------------------------------------------------------------------

function countTestsInFile(filePath) {
  const content = fsImpl.readFileSync(filePath, 'utf8')
  const lines = content.split(/\r?\n/)
  let count = 0
  let inBlockComment = false

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line === '') continue

    // Track simple block comments. Nested block comments are not supported
    // because they are extremely rare in this codebase.
    if (inBlockComment) {
      if (line.includes('*/')) inBlockComment = false
      continue
    }
    if (line.startsWith('/*')) {
      if (!line.includes('*/')) inBlockComment = true
      continue
    }
    if (line.startsWith('//')) continue

    // Count top-level test( calls that start a statement (after optional
    // indentation). This matches the way the native node:test runner is used
    // in this project, both inside and outside describe() blocks, while
    // ignoring regex.test(...) method calls and casual references in comments.
    if (/^\s*test\(/.test(line)) {
      count++
    }
  }

  return count
}

function countAllTests(testFiles) {
  return testFiles.reduce((sum, file) => sum + countTestsInFile(file), 0)
}

function countTestsDynamically(testFiles) {
  if (testFiles.length === 0) {
    return 0
  }

  const result = spawnSyncImpl(
    process.execPath,
    ['--test', '--test-reporter=tap', ...testFiles],
    {
      encoding: 'utf8',
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )

  const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`
  const match = output.match(/# tests (\d+)/)

  if (!match) {
    throw new Error(
      'Could not determine test count from node:test output. ' +
        `node --test exited with code ${result.status ?? 'null'} and output:\n${output.slice(0, 800)}`,
    )
  }

  return Number.parseInt(match[1], 10)
}

function isRunningInsideTestRunner() {
  return Boolean(process.env.NODE_TEST_CONTEXT)
}

// ---------------------------------------------------------------------------
// Badge generation and update.
// ---------------------------------------------------------------------------

function buildBadgeLine(count) {
  const encoded = `${count}%2F${count}%20passing`
  return `![Tests](https://img.shields.io/badge/Tests-${encoded}-brightgreen)`
}

function updateBadgeLine(readmeContent, newBadgeLine) {
  if (!BADGE_RE.test(readmeContent)) {
    throw new Error('Could not find the test badge line in README.md.')
  }
  return readmeContent.replace(BADGE_RE, newBadgeLine)
}

function resolveTestFiles() {
  return TEST_GLOBS.flatMap((g) => globSyncImpl(g)).sort()
}

// ---------------------------------------------------------------------------
// Main entry point.
// ---------------------------------------------------------------------------

function main(argv = process.argv.slice(2)) {
  const { isDryRun } = parseCliArgs(argv)

  try {
    const testFiles = resolveTestFiles()
    if (testFiles.length === 0) {
      throw new Error(
        `No test files found for patterns ${TEST_GLOBS.join(', ')}.`,
      )
    }

    const count = isRunningInsideTestRunner()
      ? countAllTests(testFiles)
      : countTestsDynamically(testFiles)
    const badgeLine = buildBadgeLine(count)

    if (isDryRun) {
      console.log(`[dry-run] Test badge would be: ${badgeLine}`)
      return 0
    }

    const readmeContent = fsImpl.readFileSync(readmePathImpl, 'utf8')
    if (!BADGE_RE.test(readmeContent)) {
      // The badge is this repository's own README convention; adopters
      // usually have no badge line. Failing the pre-commit gate on that
      // would punish adoption (Fase M.2 dogfooding, 2026-12-04), so the
      // default is to skip — this project opts back into enforcement with
      // updateBadge.required=true in .sca-defence.config.json.
      if (!loadConfigImpl().updateBadge?.required) {
        const color = supportsColor()
        console.log(
          formatItem(
            'skip',
            'no test badge line in README.md — skipping (set updateBadge.required=true to enforce)',
            { color },
          ),
        )
        console.log(renderSummary({ skipped: 1, color }))
        return 0
      }
    }
    const updatedContent = updateBadgeLine(readmeContent, badgeLine)
    const color = supportsColor()

    if (updatedContent === readmeContent) {
      console.log(
        formatItem(
          'pass',
          `test badge already up to date (${count}/${count} passing)`,
          { color },
        ),
      )
      console.log(renderSummary({ passed: 1, color }))
      return 0
    }

    fsImpl.writeFileSync(readmePathImpl, updatedContent, 'utf8')
    console.log(
      formatItem(
        'pass',
        `README.md test badge updated to ${count}/${count} passing`,
        { color },
      ),
    )
    console.log(renderSummary({ passed: 1, next: 'commit README.md', color }))
    return 0
  } catch (err) {
    console.error(`update-badge failed: ${err.message}`)
    exitImpl(1)
    return 1
  }
}

if (require.main === module) {
  const code = main()
  exitImpl(code)
}

module.exports = {
  main,
  countTestsInFile,
  countAllTests,
  buildBadgeLine,
  updateBadgeLine,
  countTestsDynamically,
  setImpls,
  resetImpls,
  TEST_GLOBS,
}
