#!/usr/bin/env node
'use strict'

const { test, describe } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { spawnSync } = require('node:child_process')

const {
  parseArgs,
  isValidPackageName,
  buildPackageJson,
  main,
} = require('./create-defended-project.js')
const { FILES_TO_COPY } = require('./install-defences.js')
const SCRIPT_PATH = path.resolve(__dirname, './create-defended-project.js')

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'defended-project-'))
}

function cleanup(dir) {
  fs.rmSync(dir, { recursive: true, force: true })
}

describe('create-defended-project', () => {
  test('parseArgs extracts target, name and dry-run', () => {
    assert.deepEqual(parseArgs(['/tmp/x', '--name', 'my-app']), {
      target: '/tmp/x',
      name: 'my-app',
      dryRun: false,
      force: false,
    })
    assert.deepEqual(parseArgs(['--name=scoped/pkg', '/tmp/x', '--dry-run']), {
      target: '/tmp/x',
      name: 'scoped/pkg',
      dryRun: true,
      force: false,
    })
  })

  test('isValidPackageName accepts npm names and rejects unsafe input', () => {
    assert.ok(isValidPackageName('my-app'))
    assert.ok(isValidPackageName('@scope/my-app'))
    assert.ok(!isValidPackageName('My App'))
    assert.ok(!isValidPackageName('../escape'))
    assert.ok(!isValidPackageName(''))
  })

  test('buildPackageJson pins engines exactly and carries defence scripts', () => {
    const pkg = buildPackageJson('my-app')
    assert.equal(pkg.name, 'my-app')
    assert.equal(pkg.private, true)
    // Exact pins ("=" operator) — the scaffolded project's author controls
    // every environment (ADR 2026-12-04).
    assert.match(pkg.engines.node, /^=\d+\.\d+\.\d+$/)
    assert.match(pkg.engines.npm, /^=\d+\.\d+\.\d+$/)
    assert.ok(pkg.scripts['defence:add'])
    assert.ok(pkg.scripts.prepare)
    assert.ok(pkg.devDependencies.husky)
    assert.ok(pkg.devDependencies['@biomejs/biome'])
  })

  test('main returns 1 without target or name', () => {
    assert.equal(main([]), 1)
    assert.equal(main(['/tmp/x']), 1)
  })

  test('parseArgs extracts force', () => {
    assert.equal(parseArgs(['/tmp/x', '--name', 'a', '--force']).force, true)
    assert.equal(parseArgs(['/tmp/x', '--name', 'a']).force, false)
  })

  test('main refuses a non-empty target directory', () => {
    const target = makeTempDir()
    fs.writeFileSync(path.join(target, 'index.js'), '// existing\n')
    try {
      // --force does not rescue real content, only GitHub-template files.
      assert.equal(main([target, '--name', 'my-app']), 1)
      assert.equal(main([target, '--name', 'my-app', '--force']), 1)
    } finally {
      cleanup(target)
    }
  })

  test('--force accepts a GitHub-template directory (LICENSE + .gitignore)', () => {
    // Repositories created from the GitHub web UI arrive exactly like this.
    const target = makeTempDir()
    fs.writeFileSync(path.join(target, 'LICENSE'), 'MIT template\n')
    fs.writeFileSync(path.join(target, '.gitignore'), 'node_modules\n')
    fs.mkdirSync(path.join(target, '.git'))
    try {
      assert.equal(main([target, '--name', 'my-app', '--force']), 0)
      const backups = fs
        .readdirSync(target)
        .filter((f) => f.includes('.backup-'))
      assert.equal(backups.length, 2, 'template files must be backed up')
      const pkg = JSON.parse(
        fs.readFileSync(path.join(target, 'package.json'), 'utf8'),
      )
      assert.equal(pkg.name, 'my-app')
    } finally {
      cleanup(target)
    }
  })

  test('dry-run writes nothing', () => {
    const target = path.join(os.tmpdir(), `dry-${Date.now()}`)
    try {
      assert.equal(main([target, '--name', 'my-app', '--dry-run']), 0)
      assert.ok(!fs.existsSync(target))
    } finally {
      cleanup(target)
    }
  })

  test('scaffolds a project whose gates pass from day one', () => {
    const target = makeTempDir()
    // A bare .git dir simulates an initialized-but-empty repository.
    fs.mkdirSync(path.join(target, '.git'))
    try {
      assert.equal(main([target, '--name', 'my-app']), 0)

      const pkg = JSON.parse(
        fs.readFileSync(path.join(target, 'package.json'), 'utf8'),
      )
      assert.equal(pkg.name, 'my-app')

      // The adopted toolset landed, including the CommonJS scope marker.
      for (const rel of ['tools/package.json', '.npmrc', '.husky/pre-commit']) {
        assert.ok(fs.existsSync(path.join(target, rel)), `${rel} missing`)
      }

      // The manifest hashes match the files on disk — a manifest written
      // before the config migration would be stale from the start (the
      // installer's 2026-12-04 regression class).
      const manifest = JSON.parse(
        fs.readFileSync(path.join(target, '.defence-manifest.json'), 'utf8'),
      )
      assert.equal(manifest.files.length, FILES_TO_COPY.length)
      for (const entry of manifest.files) {
        const actual = crypto
          .createHash('sha256')
          .update(fs.readFileSync(path.join(target, entry.path)))
          .digest('hex')
        assert.equal(
          entry.hash,
          actual,
          `manifest hash stale for ${entry.path}`,
        )
      }

      // The hook hash recorded in the config matches the copied hook.
      const cfg = JSON.parse(
        fs.readFileSync(path.join(target, '.sca-defence.config.json'), 'utf8'),
      )
      const hookHash = crypto
        .createHash('sha256')
        .update(fs.readFileSync(path.join(target, '.husky', 'pre-commit')))
        .digest('hex')
      assert.equal(cfg.defences.huskyPreCommitHash, hookHash)
    } finally {
      cleanup(target)
    }
  })

  test('CLI exits 1 without arguments', () => {
    const res = spawnSync(process.execPath, [SCRIPT_PATH], {
      encoding: 'utf8',
    })
    assert.equal(res.status, 1)
  })
})
