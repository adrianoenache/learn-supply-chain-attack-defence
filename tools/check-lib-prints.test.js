'use strict'

// Tests for check-lib-prints.js — the "libraries never print" invariant.
// Ships with tests that make it fail on purpose (Cowork Lesson 3).
//
// Run:
//   npm test
//   node --test tools/check-lib-prints.test.js

const { test, describe } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const { scan, main } = require(path.resolve(__dirname, './check-lib-prints.js'))

function withFiles(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'libprints-'))
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(dir, rel)
    fs.mkdirSync(path.dirname(abs), { recursive: true })
    fs.writeFileSync(abs, content)
  }
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return dir
}

describe('scan', () => {
  test('flags a console call in a library module', (t) => {
    const dir = withFiles(t, {
      'tools/lib/helper.js':
        "function f(){ console.log('x') }\nmodule.exports={f}\n",
    })
    const files = [path.join(dir, 'tools/lib/helper.js')]
    const findings = scan(files)
    assert.equal(findings.length, 1)
    assert.ok(findings[0].file.includes('helper.js'))
  })

  test('flags process.stdout/stderr writes too', (t) => {
    const dir = withFiles(t, {
      'tools/lib/w.js': "process.stderr.write('x')\n",
    })
    const findings = scan([path.join(dir, 'tools/lib/w.js')])
    assert.equal(findings.length, 1)
  })

  test('ignores console calls inside comments', (t) => {
    const dir = withFiles(t, {
      'tools/lib/c.js':
        '// use console.log to debug\n// process.stdout.write\n',
    })
    assert.deepEqual(scan([path.join(dir, 'tools/lib/c.js')]), [])
  })

  test('clean library module produces no findings', (t) => {
    const dir = withFiles(t, {
      'tools/lib/ok.js': 'function f(){ return 1 }\nmodule.exports={f}\n',
    })
    assert.deepEqual(scan([path.join(dir, 'tools/lib/ok.js')]), [])
  })
})

describe('main (gate behaviour — it must be able to fail)', () => {
  test('exits 1 when a library prints', (t) => {
    const dir = withFiles(t, {
      'tools/lib/bad.js': "console.error('boom')\n",
    })
    const prev = process.exitCode
    process.exitCode = 0
    main({ argv: ['--quiet'], files: [path.join(dir, 'tools/lib/bad.js')] })
    assert.equal(process.exitCode, 1, 'a printing library must fail the gate')
    process.exitCode = prev
  })

  test('exits 0 when all libraries are clean', (t) => {
    const dir = withFiles(t, {
      'tools/lib/ok.js': 'module.exports = { f: () => 1 }\n',
    })
    const prev = process.exitCode
    process.exitCode = 0
    main({ argv: ['--quiet'], files: [path.join(dir, 'tools/lib/ok.js')] })
    assert.equal(process.exitCode, 0)
    process.exitCode = prev
  })
})
