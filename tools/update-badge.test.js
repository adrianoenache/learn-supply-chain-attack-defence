#!/usr/bin/env node
'use strict'

// Tests for update-badge.js.
// Uses node:test + node:assert/strict + native modules only.

const { test, describe } = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const SCRIPT_PATH = path.resolve(__dirname, 'update-badge.js')
const README_PATH = path.resolve(__dirname, '../README.md')

function readScriptExports() {
  delete require.cache[require.resolve(SCRIPT_PATH)]
  return require(SCRIPT_PATH)
}

function makeMockFs(files) {
  return {
    readFileSync: (filePath, encoding) => {
      if (!(filePath in files)) {
        const err = new Error(`ENOENT: ${filePath}`)
        err.code = 'ENOENT'
        throw err
      }
      return Buffer.isBuffer(files[filePath])
        ? files[filePath].toString(encoding ?? 'utf8')
        : files[filePath]
    },
    writeFileSync: (filePath, data) => {
      files[filePath] = data
    },
  }
}

function makeMockGlob(filePaths) {
  return (pattern) => {
    const isLib =
      pattern.includes(`${path.sep}lib${path.sep}`) || pattern.includes('/lib/')
    const isPerf =
      pattern.includes(`${path.sep}perf${path.sep}`) ||
      pattern.includes('/perf/')
    const isGithub = pattern.includes('.github')
    return filePaths.filter((p) => {
      const hasLib =
        p.includes(`${path.sep}lib${path.sep}`) || p.includes('/lib/')
      const hasPerf =
        p.includes(`${path.sep}perf${path.sep}`) || p.includes('/perf/')
      const hasGithub = p.includes('.github')
      if (isGithub) return hasGithub
      if (isLib) return hasLib && !hasGithub
      if (isPerf) return hasPerf && !hasGithub
      return !hasLib && !hasPerf && !hasGithub
    })
  }
}

function makeMockSpawnSync(expectedCount) {
  return () => ({
    status: 0,
    stdout: '',
    stderr: `# tests ${expectedCount}\n# pass ${expectedCount}\n`,
    signal: null,
  })
}

describe('update-badge', () => {
  test('counts test() calls in a single file', () => {
    const mod = readScriptExports()
    const fs = makeMockFs({
      '/tools/foo.test.js': [
        "const { test } = require('node:test')",
        "test('one', () => {})",
        "test('two', () => {})",
        '// test() in comment',
      ].join('\n'),
    })
    mod.setImpls({ fs })
    try {
      assert.equal(mod.countTestsInFile('/tools/foo.test.js'), 2)
    } finally {
      mod.resetImpls()
    }
  })

  test('counts test() calls across multiple files', () => {
    const mod = readScriptExports()
    const fs = makeMockFs({
      '/tools/a.test.js': "test('a1', () => {})\ntest('a2', () => {})",
      '/tools/b.test.js': "test('b1', () => {})\n// test() ignored",
    })
    mod.setImpls({ fs })
    try {
      assert.equal(
        mod.countAllTests(['/tools/a.test.js', '/tools/b.test.js']),
        3,
      )
    } finally {
      mod.resetImpls()
    }
  })

  test('ignores test() inside block comments', () => {
    const mod = readScriptExports()
    const fs = makeMockFs({
      '/tools/block.test.js': [
        '/*',
        "test('inside block', () => {})",
        '*/',
        "test('outside', () => {})",
      ].join('\n'),
    })
    mod.setImpls({ fs })
    try {
      assert.equal(mod.countTestsInFile('/tools/block.test.js'), 1)
    } finally {
      mod.resetImpls()
    }
  })

  test('builds the expected badge line', () => {
    const mod = readScriptExports()
    assert.equal(
      mod.buildBadgeLine(42),
      '![Tests](https://img.shields.io/badge/Tests-42%2F42%20passing-brightgreen)',
    )
  })

  test('updates the badge line in README content', () => {
    const mod = readScriptExports()
    const content = [
      '# Title',
      '',
      '![Tests](https://img.shields.io/badge/Tests-1%2F1%20passing-brightgreen)',
      '',
      'Body',
    ].join('\n')
    const updated = mod.updateBadgeLine(content, mod.buildBadgeLine(42))
    assert.ok(updated.includes(mod.buildBadgeLine(42)))
    assert.ok(!updated.includes('1%2F1'))
  })

  test('throws when README has no badge line', () => {
    const mod = readScriptExports()
    assert.throws(
      () => mod.updateBadgeLine('# Title\n\nBody', mod.buildBadgeLine(42)),
      /Could not find the test badge line/,
    )
  })

  test('main skips when README has no badge and required is unset', () => {
    // Adopter path (Fase M.2): no badge convention, no failure.
    const mod = readScriptExports()
    const files = {
      [README_PATH]: '# Title\n\nBody\n',
      '/tools/a.test.js': "test('a1', () => {})\n",
    }
    const fs = makeMockFs(files)
    const logs = []
    const originalLog = console.log
    console.log = (...args) => logs.push(args.join(' '))

    mod.setImpls({
      fs,
      globSync: makeMockGlob(['/tools/a.test.js']),
      spawnSync: makeMockSpawnSync(1),
      exit: () => {},
      readmePath: README_PATH,
      loadConfig: () => ({ updateBadge: { required: false } }),
    })

    try {
      const code = mod.main([])
      assert.equal(code, 0)
      assert.ok(logs.some((line) => line.includes('skipping')))
      assert.equal(
        files[README_PATH],
        '# Title\n\nBody\n',
        'README must stay untouched',
      )
    } finally {
      console.log = originalLog
      mod.resetImpls()
    }
  })

  test('main fails when README has no badge and required is true', () => {
    // This repository's own enforcement path (updateBadge.required=true).
    const mod = readScriptExports()
    const files = {
      [README_PATH]: '# Title\n\nBody\n',
      '/tools/a.test.js': "test('a1', () => {})\n",
    }
    const fs = makeMockFs(files)
    const errors = []
    const originalError = console.error
    console.error = (...args) => errors.push(args.join(' '))
    let exitCode = null

    mod.setImpls({
      fs,
      globSync: makeMockGlob(['/tools/a.test.js']),
      spawnSync: makeMockSpawnSync(1),
      exit: (code) => {
        exitCode = code
      },
      readmePath: README_PATH,
      loadConfig: () => ({ updateBadge: { required: true } }),
    })

    try {
      mod.main([])
      assert.equal(exitCode, 1)
      assert.ok(
        errors.some((line) => line.includes('Could not find the test badge')),
      )
    } finally {
      console.error = originalError
      mod.resetImpls()
    }
  })

  test('main updates README and reports new count', () => {
    const mod = readScriptExports()
    const files = {
      [README_PATH]: [
        '# Title',
        '',
        '![Tests](https://img.shields.io/badge/Tests-1%2F1%20passing-brightgreen)',
        '',
        'Body',
      ].join('\n'),
      '/tools/a.test.js': "test('a1', () => {})\ntest('a2', () => {})",
      '/tools/lib/b.test.js': "test('b1', () => {})",
      '/tools/perf/c.test.js': "test('c1', () => {})\ntest('c2', () => {})",
    }
    const fs = makeMockFs(files)
    const logs = []
    const originalLog = console.log
    console.log = (...args) => logs.push(args.join(' '))

    mod.setImpls({
      fs,
      globSync: makeMockGlob([
        '/tools/a.test.js',
        '/tools/lib/b.test.js',
        '/tools/perf/c.test.js',
      ]),
      spawnSync: makeMockSpawnSync(5),
      exit: () => {},
      readmePath: README_PATH,
    })

    try {
      const code = mod.main([])
      assert.equal(code, 0)
      assert.ok(files[README_PATH].includes(mod.buildBadgeLine(5)))
      assert.ok(logs.some((line) => line.includes('5/5')))
    } finally {
      console.log = originalLog
      mod.resetImpls()
    }
  })

  test('dry-run does not write README', () => {
    const mod = readScriptExports()
    const files = {
      [README_PATH]: [
        '# Title',
        '',
        '![Tests](https://img.shields.io/badge/Tests-1%2F1%20passing-brightgreen)',
        '',
        'Body',
      ].join('\n'),
      '/tools/a.test.js': "test('a1', () => {})",
    }
    const fs = makeMockFs(files)
    const logs = []
    const originalLog = console.log
    console.log = (...args) => logs.push(args.join(' '))

    mod.setImpls({
      fs,
      globSync: makeMockGlob(['/tools/a.test.js']),
      spawnSync: makeMockSpawnSync(1),
      exit: () => {},
      readmePath: README_PATH,
    })

    try {
      const code = mod.main(['--dry-run'])
      assert.equal(code, 0)
      assert.ok(files[README_PATH].includes('1%2F1'))
      assert.ok(logs.some((line) => line.includes('[dry-run]')))
    } finally {
      console.log = originalLog
      mod.resetImpls()
    }
  })

  test('main exits 1 when badge line is missing', () => {
    const mod = readScriptExports()
    const files = {
      [README_PATH]: '# Title\n\nBody',
      '/tools/a.test.js': "test('a1', () => {})",
    }
    const fs = makeMockFs(files)
    mod.setImpls({
      fs,
      globSync: makeMockGlob(['/tools/a.test.js']),
      exit: (code) => {
        throw new Error(`exit ${code}`)
      },
      readmePath: README_PATH,
      // Pin the policy explicitly: without loadConfig the test reads the
      // HOST's .sca-defence.config.json, so it failed in adopters (where
      // updateBadge.required defaults to false) while passing here — the
      // host-coupled-test class from the Fase M.1 lessons, found again in
      // the Fase M.2 Astro dogfooding.
      loadConfig: () => ({ updateBadge: { required: true } }),
    })

    try {
      assert.throws(() => mod.main([]), /exit 1/)
    } finally {
      mod.resetImpls()
    }
  })

  test('CLI exits 0 and updates badge', () => {
    const result = spawnSync(process.execPath, [SCRIPT_PATH, '--dry-run'], {
      encoding: 'utf8',
      cwd: path.resolve(__dirname, '..'),
    })
    assert.equal(result.status, 0)
    assert.ok(result.stdout.includes('Test badge would be'))
  })

  test('badge globs cover the same files as the package.json test script', () => {
    // Regression guard for the H.4 drift: the badge counted 469 tests while
    // npm test ran 738 because TEST_GLOBS never saw the .github suites. The
    // badge must derive from the same file set as the `test` script.
    const mod = readScriptExports()
    const pkg = require(path.resolve(__dirname, '..', 'package.json'))
    const testScript = pkg.scripts.test
    // Every .test.js path/group in the script must have a corresponding glob.
    const scriptRefs =
      testScript.match(/[\w./-]*\.test\.js|[\w./-]+\*\.test\.js/g) ?? []
    const globDirs = mod.TEST_GLOBS.join(' ')
    for (const ref of scriptRefs) {
      // Both script refs and globs are repo-root relative; the glob list uses
      // absolute paths, so we check by suffix containment of the directory.
      const dir = ref.replace(/[^/]*\.test\.js$/, '').replace(/\*$/, '')
      assert.ok(
        dir === '' ||
          globDirs.includes(dir.replace(/\/$/, '')) ||
          globDirs.includes(dir),
        `test script covers "${ref}" but TEST_GLOBS has no matching entry`,
      )
    }
  })

  test('countTestsDynamically parses the TAP test count', () => {
    // Covers the spawnSync path used when the script runs outside node:test.
    const mod = readScriptExports()
    mod.setImpls({ spawnSync: makeMockSpawnSync(123) })
    try {
      const count = mod.countTestsDynamically(['/tools/a.test.js'])
      assert.equal(count, 123)
    } finally {
      mod.resetImpls()
    }
  })

  test('countTestsDynamically throws an actionable error when the count is missing', () => {
    const mod = readScriptExports()
    mod.setImpls({
      spawnSync: () => ({
        status: 1,
        stdout: '',
        stderr: 'boom',
        signal: null,
      }),
    })
    try {
      assert.throws(
        () => mod.countTestsDynamically(['/tools/a.test.js']),
        /Could not determine test count/,
      )
    } finally {
      mod.resetImpls()
    }
  })

  test('countTestsDynamically returns 0 when there are no test files', () => {
    const mod = readScriptExports()
    try {
      assert.equal(mod.countTestsDynamically([]), 0)
    } finally {
      mod.resetImpls()
    }
  })

  test('main reports when the badge is already up to date', () => {
    const mod = readScriptExports()
    const files = {
      [README_PATH]:
        '![Tests](https://img.shields.io/badge/Tests-2%2F2%20passing-brightgreen)',
      '/tools/a.test.js': "test('a1', () => {})\ntest('a2', () => {})",
    }
    const logs = []
    const originalLog = console.log
    console.log = (...args) => logs.push(args.join(' '))
    mod.setImpls({
      fs: makeMockFs(files),
      globSync: makeMockGlob(['/tools/a.test.js']),
      spawnSync: makeMockSpawnSync(2),
      exit: () => {},
      readmePath: README_PATH,
    })

    try {
      const code = mod.main([])
      assert.equal(code, 0)
      assert.ok(logs.some((line) => line.includes('already up to date')))
    } finally {
      console.log = originalLog
      mod.resetImpls()
    }
  })
})
