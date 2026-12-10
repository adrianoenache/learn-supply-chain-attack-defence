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
  main,
  updateLocalManifest,
} = require('./install-defences.js')
const SCRIPT_PATH = path.resolve(__dirname, 'install-defences.js')

function makeTempTarget(pkg = {}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'defence-install-'))
  fs.writeFileSync(
    path.join(tmpDir, 'package.json'),
    JSON.stringify({ name: 'target', version: '1.0.0', ...pkg }, null, 2) +
      '\n',
  )
  return tmpDir
}

function cleanup(dir) {
  fs.rmSync(dir, { recursive: true, force: true })
}

describe('install-defences', () => {
  test('parseArgs extracts target, dryRun and force', () => {
    assert.deepEqual(parseArgs(['/some/path']), {
      target: '/some/path',
      dryRun: false,
      force: false,
    })
    assert.deepEqual(parseArgs(['/some/path', '--dry-run']), {
      target: '/some/path',
      dryRun: true,
      force: false,
    })
    assert.deepEqual(parseArgs(['--force', '/some/path']), {
      target: '/some/path',
      dryRun: false,
      force: true,
    })
  })

  test('main returns 1 when target is missing', () => {
    const code = main([])
    assert.equal(code, 1)
  })

  test('main returns 1 when target directory does not exist', () => {
    const code = main(['/definitely/not/a/real/path'])
    assert.equal(code, 1)
  })

  test('dry-run does not modify target', () => {
    const target = makeTempTarget()
    try {
      const before = fs.readFileSync(path.join(target, 'package.json'), 'utf8')
      const code = main([target, '--dry-run'])
      assert.equal(code, 0)
      const after = fs.readFileSync(path.join(target, 'package.json'), 'utf8')
      assert.equal(before, after)
      assert.equal(fs.existsSync(path.join(target, '.npmrc')), false)
    } finally {
      cleanup(target)
    }
  })

  test('install copies files and updates package.json', () => {
    const target = makeTempTarget()
    try {
      const code = main([target])
      assert.equal(code, 0)

      const expectedFiles = [
        '.npmrc',
        '.husky/pre-commit',
        '.husky/post-merge',
        'biome.json',
        'tools/add-package.js',
        'tools/add-package.test.js',
        'tools/analyze-lifecycle-scripts.js',
        'tools/analyze-lifecycle-scripts.test.js',
        'tools/check-engines.js',
        'tools/check-engines.test.js',
        'tools/check-external-urls.js',
        'tools/check-external-urls.test.js',
        'tools/check-hooks.js',
        'tools/check-hooks.test.js',
        'tools/check-licenses.js',
        'tools/check-licenses.test.js',
        'tools/check-lockfile-integrity.js',
        'tools/check-lockfile-integrity.test.js',
        'tools/check-md-links.js',
        'tools/check-md-links.test.js',
        'tools/check-package-age.js',
        'tools/check-package-age.test.js',
        'tools/check-secrets.js',
        'tools/check-secrets.test.js',
        'tools/check-sync.js',
        'tools/check-sync.test.js',
        'tools/check-updates.js',
        'tools/check-updates.test.js',
        'tools/generate-sbom.js',
        'tools/generate-sbom.test.js',
        'tools/generate-trust-report.js',
        'tools/generate-trust-report.test.js',
        'tools/install-defences.js',
        'tools/install-defences.test.js',
        'tools/monitor-install.js',
        'tools/monitor-install.test.js',
        'tools/integration.test.js',
        'tools/run-audit-with-retry.js',
        'tools/run-audit-with-retry.test.js',
        'tools/setup-bootstrap.js',
        'tools/setup-bootstrap.test.js',
        'tools/update-badge.js',
        'tools/update-badge.test.js',
        'tools/update-packages.js',
        'tools/update-packages.test.js',
        'tools/verify-defences.js',
        'tools/verify-defences.test.js',
        'tools/lib/config.js',
        'tools/lib/config.test.js',
        'tools/lib/package-utils.js',
        'tools/lib/profiler.js',
        'tools/lib/profiler.test.js',
        'tools/lib/provenance.js',
        'tools/lib/provenance.test.js',
        'tools/lib/registry-cache.js',
        'tools/lib/script-analyzer.js',
        'tools/lib/script-analyzer.test.js',
        'tools/lib/trust-engine.js',
        'tools/lib/trust-engine.test.js',
        'tools/lib/process-monitor.js',
        'tools/lib/process-monitor.test.js',
        'tools/lib/install-monitor-report.js',
        'tools/lib/install-monitor-report.test.js',
        'tools/lib/registry-cache.test.js',
        'tools/lib/retry-fetch.js',
        'tools/lib/retry-fetch.test.js',
        'tools/lib/sync-check.js',
        'tools/lib/typosquatting.js',
        'tools/lib/typosquatting.test.js',
        'tools/perf/benchmark.js',
        'tools/perf/benchmark.test.js',
        'tools/perf/baselines.json',
      ]
      for (const relativePath of expectedFiles) {
        assert.equal(
          fs.existsSync(path.join(target, relativePath)),
          true,
          `expected ${relativePath} to be copied`,
        )
      }

      const pkg = JSON.parse(
        fs.readFileSync(path.join(target, 'package.json'), 'utf8'),
      )
      const expectedScripts = {
        setup:
          'npm run defence:check-engines && npm run defence:pkg-age-check && npm ci && npm audit signatures && npm run prepare',
        'defence:add': 'node ./tools/add-package.js',
        'defence:analyze-lifecycle-scripts':
          'node ./tools/analyze-lifecycle-scripts.js',
        'defence:install-monitored': 'node ./tools/monitor-install.js',
        'defence:trust-report': 'node ./tools/generate-trust-report.js',
        'defence:trust-report:json':
          'node ./tools/generate-trust-report.js --format=json',
        'defence:trust-report:fail':
          'node ./tools/generate-trust-report.js --fail',
        'defence:audit': 'node ./tools/run-audit-with-retry.js',
        'defence:bootstrap': 'node ./tools/setup-bootstrap.js',
        'defence:check-engines': 'node ./tools/check-engines.js',
        'defence:check-hooks': 'node ./tools/check-hooks.js',
        'defence:check-md-links': 'node ./tools/check-md-links.js',
        'defence:check-external-urls': 'node ./tools/check-external-urls.js',
        'defence:check-external-urls:force':
          'node ./tools/check-external-urls.js --force',
        'defence:check-secrets': 'node ./tools/check-secrets.js',
        'defence:check-lockfile-integrity':
          'node ./tools/check-lockfile-integrity.js',
        'defence:generate-sbom': 'node ./tools/generate-sbom.js',
        'defence:license-check': 'node ./tools/check-licenses.js',
        'defence:license-check:fail': 'node ./tools/check-licenses.js --fail',
        'defence:license-check:json':
          'node ./tools/check-licenses.js --format=json',
        'defence:perf': 'node ./tools/perf/benchmark.js',
        'defence:perf:baseline':
          'node ./tools/perf/benchmark.js --save-baseline',
        'defence:pkg-age-check': 'node ./tools/check-package-age.js',
        'defence:pre-commit':
          'npm audit signatures && npm run defence:audit && npm run defence:update-check',
        'defence:sync-check': 'node ./tools/check-sync.js',
        'defence:sync-check:fix': 'node ./tools/check-sync.js --fix',
        'defence:update': 'node ./tools/update-packages.js',
        'defence:update:interactive':
          'node ./tools/update-packages.js --interactive',
        'defence:update:interactive:dry-run':
          'node ./tools/update-packages.js --interactive --dry-run',
        'defence:update-badge': 'node ./tools/update-badge.js',
        'defence:update-badge:dry-run':
          'node ./tools/update-badge.js --dry-run',
        'defence:update-check': 'node ./tools/check-updates.js',
        'defence:update-check:force': 'node ./tools/check-updates.js --force',
        'defence:update-check:json':
          'node ./tools/check-updates.js --format=json',
        'defence:update-check:offline':
          'node ./tools/check-updates.js --offline',
        'defence:verify-defences': 'node ./tools/verify-defences.js',
        'defence:verify-defences:fix':
          'node ./tools/install-defences.js --update-local-manifest',
        format: './node_modules/.bin/biome format --write tools/',
        'format:check': './node_modules/.bin/biome format tools/',
        lint: './node_modules/.bin/biome check tools/',
        'lint:fix': './node_modules/.bin/biome check --write tools/',
        prepare: 'husky',
        test: 'node --test tools/*.test.js tools/lib/*.test.js tools/perf/*.test.js',
      }
      for (const [name, value] of Object.entries(expectedScripts)) {
        assert.equal(pkg.scripts[name], value, `unexpected script ${name}`)
      }
      // Since Fase M.1 the installer tracks the source project's current
      // devDependency pins instead of a hardcoded pair.
      const sourcePkg = require(path.resolve(__dirname, '..', 'package.json'))
      assert.equal(pkg.devDependencies.husky, sourcePkg.devDependencies.husky)
      assert.equal(
        pkg.devDependencies['@biomejs/biome'],
        sourcePkg.devDependencies['@biomejs/biome'],
      )
      // Since 2026-12-02 the canonical config home is the copied
      // .sca-defence.config.json: the hook hash lands there and no config
      // blocks are merged into package.json (avoiding dual-source drift).
      assert.equal(
        pkg.pkgAgeCheck,
        undefined,
        'no config blocks merged into package.json',
      )
      const targetCfg = JSON.parse(
        fs.readFileSync(path.join(target, '.sca-defence.config.json'), 'utf8'),
      )
      assert.ok(
        targetCfg.pkgAgeCheck,
        'default policy present in .sca-defence.config.json',
      )
      assert.equal(
        targetCfg.defences?.huskyPreCommitHash,
        crypto
          .createHash('sha256')
          .update(fs.readFileSync(path.join(target, '.husky', 'pre-commit')))
          .digest('hex'),
      )
      // Local defence state is gitignored in the target.
      const gitignore = fs.readFileSync(path.join(target, '.gitignore'), 'utf8')
      assert.ok(gitignore.includes('.defence-update-check.json'))
      assert.ok(gitignore.includes('.cache/'))
      assert.ok(
        gitignore.includes('.defence-profile.json'),
        'profiler output must be gitignored in the target',
      )
      // The known-dead-URLs list ships with the adopted test fixtures.
      assert.ok(
        fs.existsSync(path.join(target, '.github', 'known-dead-urls.md')),
        'known-dead-urls.md copied for the adopted test fixtures',
      )
      // The secret-scanner ignore list ships with the adopted test fixtures.
      assert.ok(
        fs.existsSync(path.join(target, '.check-secrets-ignore')),
        '.check-secrets-ignore copied for the adopted test fixtures',
      )
    } finally {
      cleanup(target)
    }
  })

  test('adopter config blocks win and migrate into .sca-defence.config.json', () => {
    // The documented invariant "the adopter's own blocks always win" must
    // hold in the canonical config file, not in a shadowed package.json copy.
    const target = makeTempTarget({ pkgAgeCheck: { minAgeDays: 30 } })
    try {
      assert.equal(main([target]), 0)
      const cfg = JSON.parse(
        fs.readFileSync(path.join(target, '.sca-defence.config.json'), 'utf8'),
      )
      assert.equal(cfg.pkgAgeCheck.minAgeDays, 30)
    } finally {
      cleanup(target)
    }
  })

  test('manifest hash matches the final .sca-defence.config.json content', () => {
    // Guards the write order: updateTargetConfig() rewrites the config file,
    // so a manifest written before it would be stale from the start and fail
    // the adopter's first verify-defences run.
    const target = makeTempTarget({ pkgAgeCheck: { minAgeDays: 30 } })
    try {
      assert.equal(main([target]), 0)
      const manifest = JSON.parse(
        fs.readFileSync(path.join(target, '.defence-manifest.json'), 'utf8'),
      )
      const entry = manifest.files.find(
        (f) => f.path === '.sca-defence.config.json',
      )
      const actual = crypto
        .createHash('sha256')
        .update(fs.readFileSync(path.join(target, '.sca-defence.config.json')))
        .digest('hex')
      assert.equal(entry.hash, actual)
    } finally {
      cleanup(target)
    }
  })

  test('adopted tools stay CommonJS under a target with "type": "module"', () => {
    // Regression for the Fase M.2 dogfooding crash (2026-12-04): without the
    // tools/package.json scope marker, an adopter root with "type": "module"
    // (Astro/Next/Vite default) makes Node parse the copied .js tools as ESM
    // and they die on the first require()/module reference.
    const target = makeTempTarget({ type: 'module' })
    try {
      assert.equal(main([target]), 0)
      const res = spawnSync(
        process.execPath,
        [
          '-e',
          `require(${JSON.stringify(path.join(target, 'tools', 'lib', 'semver.js'))})`,
        ],
        { encoding: 'utf8' },
      )
      assert.equal(res.status, 0, res.stderr)
    } finally {
      cleanup(target)
    }
  })

  test('install skips byte-identical existing files without --force', () => {
    // A target that prepared itself (copied .npmrc by hand) must not be
    // punished with a hard abort — Fase M.2 dogfooding: the Astro blueprint
    // carries this project's .npmrc verbatim.
    const target = makeTempTarget()
    const sourceNpmrc = fs.readFileSync(
      path.join(__dirname, '..', '.npmrc'),
      'utf8',
    )
    fs.writeFileSync(path.join(target, '.npmrc'), sourceNpmrc)
    try {
      assert.equal(main([target]), 0)
      assert.equal(
        fs.readdirSync(target).filter((f) => f.startsWith('.npmrc.backup-'))
          .length,
        0,
        'identical files must not produce backups',
      )
    } finally {
      cleanup(target)
    }
  })

  test('install aborts when target files exist and force is not set', () => {
    const target = makeTempTarget()
    fs.writeFileSync(path.join(target, '.npmrc'), 'existing=true\n')
    try {
      let code
      try {
        code = main([target])
      } catch (_err) {
        code = 1
      }
      assert.equal(code, 1)
    } finally {
      cleanup(target)
    }
  })

  test('install backs up and overwrites when force is set', () => {
    const target = makeTempTarget()
    fs.writeFileSync(path.join(target, '.npmrc'), 'existing=true\n')
    try {
      const code = main([target, '--force'])
      assert.equal(code, 0)
      const backups = fs
        .readdirSync(target)
        .filter((f) => f.startsWith('.npmrc.backup-'))
      assert.ok(backups.length >= 1, 'expected a backup file to be created')
      assert.ok(
        fs
          .readFileSync(path.join(target, '.npmrc'), 'utf8')
          .includes('save-exact'),
      )
    } finally {
      cleanup(target)
    }
  })

  test('install aborts on conflicting script values', () => {
    const target = makeTempTarget({
      scripts: { 'defence:add': 'something-else' },
    })
    try {
      let code
      try {
        code = main([target])
      } catch (_err) {
        code = 1
      }
      assert.equal(code, 1)
    } finally {
      cleanup(target)
    }
  })

  test('install preserves non-conflicting existing scripts', () => {
    const target = makeTempTarget({ scripts: { build: 'tsc' } })
    try {
      const code = main([target])
      assert.equal(code, 0)
      const pkg = JSON.parse(
        fs.readFileSync(path.join(target, 'package.json'), 'utf8'),
      )
      assert.equal(pkg.scripts.build, 'tsc')
      assert.equal(pkg.scripts['defence:add'], 'node ./tools/add-package.js')
    } finally {
      cleanup(target)
    }
  })

  test('CLI prints usage when called without arguments', () => {
    const result = spawnSync(process.execPath, [SCRIPT_PATH], {
      encoding: 'utf8',
    })
    assert.equal(result.status, 1)
    assert.ok(result.stdout.includes('Usage'))
  })

  test('updateLocalManifest regenerates manifest from current source tree', () => {
    const target = makeTempTarget()
    try {
      const code = main([target])
      assert.equal(code, 0)
      const originalManifest = JSON.parse(
        fs.readFileSync(path.join(target, '.defence-manifest.json'), 'utf8'),
      )

      // Simulate a legitimate edit to a copied file.
      const filePath = path.join(target, 'tools', 'check-package-age.js')
      fs.appendFileSync(filePath, '\n')

      const manifest = updateLocalManifest(target)
      assert.ok(Array.isArray(manifest.files))
      assert.ok(manifest.files.length > 0)
      const checkPackageAgeEntry = manifest.files.find(
        (f) => f.path === 'tools/check-package-age.js',
      )
      assert.ok(checkPackageAgeEntry)
      assert.notEqual(
        checkPackageAgeEntry.hash,
        originalManifest.files.find(
          (f) => f.path === 'tools/check-package-age.js',
        ).hash,
      )
    } finally {
      cleanup(target)
    }
  })
})

describe('adoption completeness (anti-drift)', () => {
  // Walks the real tools/ tree: every JavaScript/JSON file must be either in
  // FILES_TO_COPY or under an EXCLUDED_FROM_ADOPTION prefix. A file matching
  // neither means someone added a tool without updating the installer — the
  // incident that removed concurrency.js/semver.js/update-engines.js from
  // the adopted toolset until 2026-11-03.
  test('every tools/ file is adopted or explicitly excluded', () => {
    const { FILES_TO_COPY, EXCLUDED_FROM_ADOPTION } = require(SCRIPT_PATH)
    const toolsRoot = path.resolve(__dirname)
    const repoRoot = path.resolve(__dirname, '..')
    const onDisk = []
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) walk(full)
        // Relative to the repo root, never to process.cwd(), so the test
        // behaves identically under npm test and direct node invocation.
        else onDisk.push(path.relative(repoRoot, full))
      }
    }
    walk(toolsRoot)

    const candidates = onDisk.filter(
      (p) => p.endsWith('.js') || p.endsWith('.json'),
    )
    const uncovered = candidates.filter(
      (p) =>
        !FILES_TO_COPY.includes(p) &&
        !EXCLUDED_FROM_ADOPTION.some((prefix) => p.startsWith(prefix)),
    )
    assert.deepEqual(
      uncovered,
      [],
      `Files missing from FILES_TO_COPY (or EXCLUDED_FROM_ADOPTION): ${uncovered.join(', ')}`,
    )
  })

  test('FILES_TO_COPY contains no ghosts', () => {
    const { FILES_TO_COPY } = require(SCRIPT_PATH)
    const ghosts = FILES_TO_COPY.filter((p) => !fs.existsSync(p))
    assert.deepEqual(
      ghosts,
      [],
      `Listed files that do not exist: ${ghosts.join(', ')}`,
    )
  })
})
