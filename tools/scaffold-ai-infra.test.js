#!/usr/bin/env node
'use strict'

const { test, describe } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { spawnSync } = require('node:child_process')

const {
  parseArgs,
  main,
  SCAFFOLDED_FILES,
  DEFENCE_LAYER_FILES,
} = require('./scaffold-ai-infra.js')
const SCRIPT_PATH = path.resolve(__dirname, './scaffold-ai-infra.js')
const TEMPLATES_DIR = path.resolve(__dirname, 'templates', 'ai-infra')
const DEFENCE_TEMPLATES_DIR = path.resolve(
  __dirname,
  'templates',
  'ai-infra-defence',
)

function makeTempProject() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-infra-'))
  fs.writeFileSync(
    path.join(dir, 'package.json'),
    JSON.stringify({ name: 'target', version: '0.1.0' }) + '\n',
  )
  return dir
}

function cleanup(dir) {
  fs.rmSync(dir, { recursive: true, force: true })
}

describe('scaffold-ai-infra', () => {
  test('parseArgs extracts target, dry-run, force and with-defences', () => {
    assert.deepEqual(parseArgs(['/x']), {
      target: '/x',
      dryRun: false,
      force: false,
      withDefences: false,
    })
    assert.deepEqual(
      parseArgs(['/x', '--dry-run', '--force', '--with-defences']),
      { target: '/x', dryRun: true, force: true, withDefences: true },
    )
  })

  test('every scaffolded file exists in the template tree', () => {
    // The gates-prove-they-check rule for the pack itself: drift between
    // SCAFFOLDED_FILES and the templates fails loudly here.
    for (const rel of SCAFFOLDED_FILES) {
      assert.ok(
        fs.existsSync(path.join(TEMPLATES_DIR, rel)),
        `missing template: ${rel}`,
      )
    }
  })

  test('the template tree contains nothing outside the scaffolded list', () => {
    // Reverse direction: a template added without listing it would silently
    // never ship (the installer's completeness lesson, 2026-11-03).
    const onDisk = []
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) walk(full)
        else onDisk.push(path.relative(TEMPLATES_DIR, full))
      }
    }
    walk(TEMPLATES_DIR)
    assert.deepEqual([...onDisk].sort(), [...SCAFFOLDED_FILES].sort())
  })

  test('defence-layer templates match the defence list, both directions', () => {
    // Same bidirectional drift rule for the defence layer tree.
    for (const rel of DEFENCE_LAYER_FILES) {
      assert.ok(
        fs.existsSync(path.join(DEFENCE_TEMPLATES_DIR, rel)),
        `missing defence template: ${rel}`,
      )
    }
    const onDisk = []
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) walk(full)
        else onDisk.push(path.relative(DEFENCE_TEMPLATES_DIR, full))
      }
    }
    walk(DEFENCE_TEMPLATES_DIR)
    assert.deepEqual([...onDisk].sort(), [...DEFENCE_LAYER_FILES].sort())
  })

  test('main returns 1 without target, with a missing dir, or without package.json', () => {
    assert.equal(main([]), 1)
    assert.equal(main(['/definitely/not/a/real/path']), 1)
    const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-infra-empty-'))
    try {
      assert.equal(main([empty]), 1)
    } finally {
      cleanup(empty)
    }
  })

  test('dry-run writes nothing', () => {
    const target = makeTempProject()
    try {
      assert.equal(main([target, '--dry-run']), 0)
      assert.ok(!fs.existsSync(path.join(target, '.github')))
    } finally {
      cleanup(target)
    }
  })

  test('scaffolds the full pack and the hooks run standalone', () => {
    const target = makeTempProject()
    try {
      assert.equal(main([target]), 0)
      for (const rel of SCAFFOLDED_FILES) {
        assert.ok(fs.existsSync(path.join(target, rel)), `${rel} missing`)
      }
      // The generic hook must work with zero defence tooling: a direct
      // npm install is denied, a harmless command is allowed.
      const hook = path.join(
        target,
        '.github/hooks/scripts/enforce-security.sh',
      )
      const deny = spawnSync('bash', [hook], {
        input: JSON.stringify({
          toolName: 'bash',
          toolArgs: 'npm install lodash',
        }),
        encoding: 'utf8',
      })
      assert.ok(
        JSON.parse(deny.stdout).permissionDecision === 'deny',
        'direct npm install must be denied',
      )
      const allow = spawnSync('bash', [hook], {
        input: JSON.stringify({ toolName: 'bash', toolArgs: 'git status' }),
        encoding: 'utf8',
      })
      assert.deepEqual(JSON.parse(allow.stdout), {})
    } finally {
      cleanup(target)
    }
  })

  test('skips byte-identical files and refuses divergent ones without --force', () => {
    const target = makeTempProject()
    try {
      assert.equal(main([target]), 0)
      // Second run: everything identical → clean skip, no error.
      assert.equal(main([target]), 0)
      // Diverge one file → must refuse without --force.
      const dest = path.join(target, '.github/copilot-instructions.md')
      fs.appendFileSync(dest, '\nlocal edit\n')
      assert.throws(() => main([target]), /already exists/)
      // --force overwrites with backup.
      assert.equal(main([target, '--force']), 0)
      assert.ok(
        fs
          .readdirSync(path.dirname(dest))
          .some((f) => f.startsWith('copilot-instructions.md.backup-')),
      )
    } finally {
      cleanup(target)
    }
  })

  test('defence layer auto-detected from a target with defence:* scripts', () => {
    // The dogfooding case (2026-12-07): lscad-test-new-project-from-scratch
    // has the defence toolkit, so the defence-coupled skills must arrive
    // without any flag.
    const target = makeTempProject()
    const pkgPath = path.join(target, 'package.json')
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
    pkg.scripts = { 'defence:verify-defences': 'node ./tools/x.js' }
    fs.writeFileSync(pkgPath, JSON.stringify(pkg))
    try {
      assert.equal(main([target]), 0)
      assert.ok(
        fs.existsSync(
          path.join(target, '.github/skills/security-audit/SKILL.md'),
        ),
        'defence-coupled skills must arrive in a defended project',
      )
      assert.ok(
        fs.existsSync(
          path.join(target, '.github/hooks/scripts/sync-pre-commit-hash.sh'),
        ),
        'defence-coupled hooks must arrive in a defended project',
      )
    } finally {
      cleanup(target)
    }
  })

  test('defence layer is NOT scaffolded in a plain Node project', () => {
    const target = makeTempProject()
    try {
      assert.equal(main([target]), 0)
      assert.ok(
        !fs.existsSync(
          path.join(target, '.github/skills/security-audit/SKILL.md'),
        ),
        'defence-coupled skills must not land in an undefended project',
      )
    } finally {
      cleanup(target)
    }
  })

  test('--with-defences forces the layer in an undefended project', () => {
    const target = makeTempProject()
    try {
      assert.equal(main([target, '--with-defences']), 0)
      assert.ok(
        fs.existsSync(
          path.join(target, '.github/skills/security-audit/SKILL.md'),
        ),
      )
    } finally {
      cleanup(target)
    }
  })

  test('CLI exits 1 without arguments', () => {
    const res = spawnSync(process.execPath, [SCRIPT_PATH], { encoding: 'utf8' })
    assert.equal(res.status, 1)
  })
})
