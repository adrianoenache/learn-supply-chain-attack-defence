#!/usr/bin/env node
'use strict'

// Installer that copies this project's supply-chain defences into another
// Node.js project without publishing a package. It only reads and copies
// files; it never executes code from the target directory.
//
// Usage:
//   node ./tools/install-defences.js <path-to-target-project> [--dry-run]
//
// What it copies:
//   - Hardened npm configuration (.npmrc, .husky/pre-commit, .husky/post-merge,
//     biome.json).
//   - Defence scripts under tools/ and their tests.
//   - Shared libraries under tools/lib/ and their tests.
//   - Performance benchmarks under tools/perf/.
//   - The installer itself and its integrity manifest machinery.
//   See FILES_TO_COPY below for the complete, authoritative list.
//
// What it updates in the target package.json:
//   - Adds defence-prefixed scripts that point to the copied tools.
//   - Adds lint, lint:fix and format scripts using Biome.
//   - Ensures husky and @biomejs/biome are listed in devDependencies.
//   - Preserves existing scripts that do not conflict.
//
// Safety rules:
//   - Refuses to run if the target has no package.json.
//   - Refuses to overwrite existing files unless --force is passed.
//   - Backs up any file it overwrites to <name>.backup-<timestamp>.

const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const { supportsColor, formatItem, renderSummary } = require(
  path.resolve(__dirname, './lib/formatters.js'),
)

const SOURCE_DIR = path.resolve(__dirname, '..')

const FILES_TO_COPY = [
  '.npmrc',
  '.sca-defence.config.json',
  // False-positive list for the intentionally secret-like fixtures inside
  // the adopted test files (AWS/GitHub/npm example tokens). Without it,
  // the adopted secret scan flags our own test fixtures — found in the
  // Fase M.2 dogfooding: the Astro blueprint's CI Secret Scan job went red
  // on tools/check-secrets.test.js (2026-12-04).
  '.check-secrets-ignore',
  // The adopted test files contain intentionally dead fixture URLs
  // (evil.example.com, example.invalid) that the external-URL gate would
  // flag in every adopter; the known-dead list is part of the adopted
  // surface so the gate can tell fixtures from real rot (Fase M.2
  // dogfooding, 2026-12-04: the adopted pre-commit failed on them).
  '.github/known-dead-urls.md',
  '.husky/pre-commit',
  '.husky/post-merge',
  'biome.json',
  // Scope marker: the tools are deliberately CommonJS, and the nearest
  // package.json wins — this shields them from an adopter root package.json
  // with "type": "module" (Astro/Next/Vite defaults), under which plain .js
  // files are parsed as ESM and every `require` crashes (Fase M.2 dogfooding,
  // 2026-12-04: the adopted suite died at the first require() in an Astro
  // 7.4 project).
  'tools/package.json',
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
  'tools/check-dead-code.js',
  'tools/check-dead-code.test.js',
  'tools/check-complexity.js',
  'tools/check-complexity.test.js',
  'tools/check-lib-prints.js',
  'tools/check-lib-prints.test.js',
  'tools/check-npmrc.js',
  'tools/check-npmrc.test.js',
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
  'tools/monitor-install.js',
  'tools/monitor-install.test.js',
  'tools/install-defences.test.js',
  // The zeroed-project scaffolder is adoption surface too: a new project
  // must be able to scaffold ANOTHER one (and the completeness test would
  // flag it as drift otherwise).
  'tools/create-defended-project.js',
  'tools/create-defended-project.test.js',
  // The AI-infra scaffolder is adoption surface too (Fase M.3); its
  // templates stay here — they are sources, not adoptee content (adopters
  // receive the generated .github/ files, not the template tree).
  'tools/scaffold-ai-infra.js',
  'tools/scaffold-ai-infra.test.js',
  // The AI-infra discovery tool (M.3.2) is adoption surface too: a project
  // that adopts the pack must be able to re-run discovery as its stack grows.
  'tools/ai-infra-discovery.js',
  'tools/ai-infra-discovery.test.js',
  'tools/integration.test.js',
  'tools/run-audit-with-retry.js',
  'tools/run-audit-with-retry.test.js',
  'tools/setup-bootstrap.js',
  'tools/setup-bootstrap.test.js',
  'tools/update-badge.js',
  'tools/update-badge.test.js',
  'tools/update-engines.js',
  'tools/update-engines.test.js',
  'tools/update-packages.js',
  'tools/update-packages.test.js',
  'tools/verify-defences.js',
  'tools/verify-defences.test.js',
  'tools/lib/config.js',
  'tools/lib/config.test.js',
  'tools/lib/concurrency.js',
  'tools/lib/concurrency.test.js',
  'tools/lib/formatters.js',
  'tools/lib/formatters.test.js',
  'tools/lib/package-utils.js',
  'tools/lib/profiler.js',
  'tools/lib/profiler.test.js',
  'tools/lib/provenance.js',
  'tools/lib/provenance.test.js',
  'tools/lib/registry-cache.js',
  'tools/lib/semver.js',
  'tools/lib/script-analyzer.js',
  'tools/lib/script-analyzer.test.js',
  'tools/lib/trust-engine.js',
  'tools/lib/trust-engine.test.js',
  'tools/lib/validate-external-content.js',
  'tools/lib/validate-external-content.test.js',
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

// Paths under tools/ that are deliberately NOT copied to adopters. The
// completeness test in install-defences.test.js requires every file on disk
// to be either listed above or excluded here, so adding a tool without
// updating the installer fails loudly instead of drifting silently
// (incident of 2026-11-03: concurrency.js/semver.js/update-engines.js were
// missing, which would have broken the adopted toolset at require time).
//
// - tools/e2e/** exercises this repository's own test harness (fixtures and
//   helpers reference the local registry cache); it is development-time
//   tooling, not part of the adopted defence set.
// - tools/measure-ai-context.js measures the .github/ AI customization
//   layers; adopters receive no .github infrastructure until the AI
//   scaffolding feature (Fase M.3, v1.1.0), so the tool would have nothing
//   to measure there.
const EXCLUDED_FROM_ADOPTION = [
  'tools/e2e/',
  'tools/measure-ai-context',
  // Template sources for the AI-infra scaffolder: adopters receive the
  // GENERATED .github/ files (with their own names/paths), never the
  // template tree.
  'tools/templates/',
]

const MANIFEST_NAME = '.defence-manifest.json'

const SCRIPTS_TO_ADD = {
  setup:
    'npm run defence:check-engines && npm run defence:pkg-age-check && npm ci && npm audit signatures && npm run prepare',
  'defence:add': 'node ./tools/add-package.js',
  'defence:analyze-lifecycle-scripts':
    'node ./tools/analyze-lifecycle-scripts.js',
  'defence:install-monitored': 'node ./tools/monitor-install.js',
  'defence:trust-report': 'node ./tools/generate-trust-report.js',
  'defence:trust-report:json':
    'node ./tools/generate-trust-report.js --format=json',
  'defence:trust-report:fail': 'node ./tools/generate-trust-report.js --fail',
  'defence:audit': 'node ./tools/run-audit-with-retry.js',
  'defence:bootstrap': 'node ./tools/setup-bootstrap.js',
  'defence:check-engines': 'node ./tools/check-engines.js',
  'defence:check-hooks': 'node ./tools/check-hooks.js',
  'defence:check-md-links': 'node ./tools/check-md-links.js',
  'defence:check-dead-code': 'node ./tools/check-dead-code.js',
  'defence:check-complexity': 'node ./tools/check-complexity.js',
  'defence:check-lib-prints': 'node ./tools/check-lib-prints.js',
  'defence:check-npmrc': 'node ./tools/check-npmrc.js',
  'defence:check-external-urls': 'node ./tools/check-external-urls.js',
  'defence:check-external-urls:force':
    'node ./tools/check-external-urls.js --force',
  'defence:check-secrets': 'node ./tools/check-secrets.js',
  'defence:check-lockfile-integrity':
    'node ./tools/check-lockfile-integrity.js',
  'defence:generate-sbom': 'node ./tools/generate-sbom.js',
  'defence:license-check': 'node ./tools/check-licenses.js',
  'defence:license-check:fail': 'node ./tools/check-licenses.js --fail',
  'defence:license-check:json': 'node ./tools/check-licenses.js --format=json',
  'defence:perf': 'node ./tools/perf/benchmark.js',
  'defence:perf:baseline': 'node ./tools/perf/benchmark.js --save-baseline',
  'defence:perf:check-package-age':
    'node ./tools/perf/benchmark.js --tool=check-package-age',
  'defence:perf:check-updates':
    'node ./tools/perf/benchmark.js --tool=check-updates',
  'defence:pkg-age-check': 'node ./tools/check-package-age.js',
  'defence:pre-commit':
    'npm audit signatures && npm run defence:audit && npm run defence:update-check',
  'defence:reinstall':
    'npm run defence:check-engines && npm run defence:pkg-age-check && rm -rf node_modules && npm cache clean --force && npm ci && npm audit signatures && npm run prepare && node ./tools/check-package-age.js --transitive && npm audit fix && node ./tools/check-package-age.js --transitive && npm outdated',
  'defence:sync-check': 'node ./tools/check-sync.js',
  'defence:sync-check:fix': 'node ./tools/check-sync.js --fix',
  'defence:update': 'node ./tools/update-packages.js',
  'defence:update:interactive': 'node ./tools/update-packages.js --interactive',
  'defence:update:interactive:dry-run':
    'node ./tools/update-packages.js --interactive --dry-run',
  'defence:update-badge': 'node ./tools/update-badge.js',
  'defence:update-badge:dry-run': 'node ./tools/update-badge.js --dry-run',
  'defence:update-check': 'node ./tools/check-updates.js',
  'defence:update-check:force': 'node ./tools/check-updates.js --force',
  'defence:update-check:json': 'node ./tools/check-updates.js --format=json',
  'defence:update-check:offline': 'node ./tools/check-updates.js --offline',
  'defence:update-engines': 'node ./tools/update-engines.js',
  'defence:update-engines:update': 'node ./tools/update-engines.js --update',
  'defence:update-engines:upgrade': 'node ./tools/update-engines.js --upgrade',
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

const DEV_DEPENDENCIES_TO_ADD = {
  husky: '9.1.7',
  '@biomejs/biome': '2.5.8',
}

// Fallback pins used only if the source package.json somehow lacks these
// devDependencies. In practice resolveDevDependencies() always reads the
// source project's CURRENT pins — the hardcoded pair above would silently
// age (it shipped biome 2.5.8 to adopters while the project was on 2.6.3;
// found in Fase M.1 dogfooding).
function resolveDevDependencies() {
  const sourcePkg = JSON.parse(
    fs.readFileSync(path.join(SOURCE_DIR, 'package.json'), 'utf8'),
  )
  const devDeps = sourcePkg.devDependencies ?? {}
  return {
    husky: devDeps.husky ?? DEV_DEPENDENCIES_TO_ADD.husky,
    '@biomejs/biome':
      devDeps['@biomejs/biome'] ?? DEV_DEPENDENCIES_TO_ADD['@biomejs/biome'],
  }
}

// Reads this repository's engine pins for scaffolding new projects. They are
// written as exact pins ("=" operator): a freshly scaffolded project is fully
// controlled by its author, so the exact-pin adopter policy applies
// (ADR 2026-12-04), matching .nvmrc and engine-strict.
function resolveEnginesExact() {
  const sourcePkg = JSON.parse(
    fs.readFileSync(path.join(SOURCE_DIR, 'package.json'), 'utf8'),
  )
  const strip = (range) =>
    String(range ?? '').replace(/^(>=|<=|>|<|=|~|\^)\s*/, '')
  return {
    node: `=${strip(sourcePkg.engines?.node ?? '')}`,
    npm: `=${strip(sourcePkg.engines?.npm ?? '')}`,
  }
}

// Configuration blocks the adopted tools expect. Their canonical home since
// 2026-12-02 is `.sca-defence.config.json` (copied wholesale by
// FILES_TO_COPY); blocks the adopter already defined in package.json are
// migrated into that file — the adopter's own blocks always win, policy is
// theirs to tune. Merging blocks into package.json only remains as a
// fallback for source layouts that predate the config file. Without this
// migration, adopted tools fall back to defaults that differ from the
// documented behavior (found in Fase M.1: check-md-links used the wrong
// cache anchoring, making its own suite fail in the target project).
const CONFIG_BLOCKS_TO_MERGE = [
  'pkgAgeCheck',
  'updateCheck',
  'updateEngines',
  'licensesCheck',
  'typosquattingCheck',
  'lifecycleMonitoring',
  'trustReport',
  'checkMdLinks',
  'checkExternalUrls',
  'lifecycleScriptAnalysis',
]

// Local state produced by the adopted tools — the target must never commit
// these. Merged into the target's .gitignore (or created) with a marker.
const GITIGNORE_ENTRIES = [
  '.env.*',
  '!.env.example',
  '.defence-update-check.json',
  '.defence-update-decisions.json',
  '.md-links-cache.json',
  '.external-urls-cache.json',
  '.cache/',
  'lifecycle-monitor-report.md',
  'trust-report.md',
  'sbom.json',
  // Tool-run profiling output (tools/lib/profiler.js); this repository lists
  // it in its own .gitignore but the installer forgot to propagate it —
  // Fase M.2 dogfooding left it untracked in the Astro blueprint.
  '.defence-profile.json',
]

function parseArgs(argv) {
  const target = argv.find((a) => !a.startsWith('-'))
  const dryRun = argv.includes('--dry-run')
  const force = argv.includes('--force')
  return { target, dryRun, force }
}

function showUsage() {
  console.log('Usage:')
  console.log(
    '  node ./tools/install-defences.js <path-to-target-project> [--dry-run] [--force]',
  )
  console.log()
  console.log('Options:')
  console.log(
    '  --dry-run  Show what would be copied without changing any file.',
  )
  console.log(
    '  --force    Overwrite existing files (a backup is created first).',
  )
}

function readTargetPackageJson(targetDir) {
  const pkgPath = path.join(targetDir, 'package.json')
  if (!fs.existsSync(pkgPath)) {
    throw new Error(
      `Target directory does not contain a package.json file: ${targetDir}`,
    )
  }
  return { pkgPath, content: JSON.parse(fs.readFileSync(pkgPath, 'utf8')) }
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256')
  hash.update(fs.readFileSync(filePath))
  return hash.digest('hex')
}

function verifySourceIntegrity(src) {
  const hash = sha256File(src)
  // The manifest is computed at runtime from the current source tree (Opção B).
  // This detects accidental corruption but not malicious modification of the
  // install-defences.js script itself. Opção A (static manifest) is planned for Fase 7.
  return hash
}

function copyFile(src, dest, force, dryRun) {
  if (!fs.existsSync(src)) {
    throw new Error(`Source file does not exist: ${src}`)
  }

  const sourceHash = verifySourceIntegrity(src)

  if (fs.existsSync(dest)) {
    // Byte-identical destinations are already adopted — skipping is the
    // expected path (e.g. a target that copied .npmrc by hand beforehand).
    // Requiring --force + a backup would punish preparation (Fase M.2
    // dogfooding: the Astro blueprint carries this project's .npmrc).
    if (sha256File(dest) === sourceHash) {
      console.log(`  Skipped ${dest} — already identical to source`)
      return
    }
    if (!force) {
      throw new Error(
        `File already exists: ${dest}. Use --force to overwrite (backup will be created).`,
      )
    }
    if (!dryRun) {
      const backup = `${dest}.backup-${Date.now()}`
      fs.copyFileSync(dest, backup)
      console.log(`  Backed up existing file to ${backup}`)
    }
  }

  if (dryRun) {
    console.log(
      `  [dry-run] Would copy ${src} -> ${dest} (SHA-256: ${sourceHash})`,
    )
    return
  }

  const destDir = path.dirname(dest)
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true })
  }
  fs.copyFileSync(src, dest)
  console.log(`  Copied ${src} -> ${dest} (SHA-256: ${sourceHash})`)
}

function buildManifest(targetDir) {
  const files = []
  for (const relativePath of FILES_TO_COPY) {
    const filePath = path.join(targetDir, relativePath)
    if (!fs.existsSync(filePath)) {
      continue
    }
    files.push({ path: relativePath, hash: sha256File(filePath) })
  }
  return {
    version: 1,
    installedAt: new Date().toISOString(),
    files,
  }
}

// Regenerates .defence-manifest.json in the current project without copying
// files. Used by the pre-commit hook and the verify-defences:fix npm script
// to keep the manifest synchronized with legitimate source edits.
function updateLocalManifest(cwd = process.cwd()) {
  const manifest = buildManifest(cwd)
  const manifestPath = path.join(cwd, MANIFEST_NAME)
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(
    formatItem(
      'pass',
      `updated ${MANIFEST_NAME} with ${manifest.files.length} file hash(es)`,
      { color: supportsColor() },
    ),
  )
  console.log(renderSummary({ passed: 1, color: supportsColor() }))
  return manifest
}

function writeManifest(targetDir, dryRun) {
  const manifest = buildManifest(targetDir)
  const manifestPath = path.join(targetDir, MANIFEST_NAME)

  if (dryRun) {
    console.log(
      `  [dry-run] Would write ${MANIFEST_NAME} with ${manifest.files.length} file(s).`,
    )
    return manifest
  }

  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(
    `  Wrote ${MANIFEST_NAME} with ${manifest.files.length} file hash(es).`,
  )
  return manifest
}

// Merges the defence scripts and devDependency pins into the target
// package.json content. The caller writes the file after updateTargetConfig()
// had its say — the legacy fallback path also mutates this object.
function buildUpdatedPackageJson(content) {
  const originalScripts = content.scripts || {}
  const conflicts = Object.keys(SCRIPTS_TO_ADD).filter(
    (key) =>
      originalScripts[key] && originalScripts[key] !== SCRIPTS_TO_ADD[key],
  )

  if (conflicts.length > 0) {
    throw new Error(
      `Target package.json already defines conflicting scripts: ${conflicts.join(', ')}. ` +
        'Resolve manually or use a fresh target project.',
    )
  }

  return {
    ...content,
    scripts: { ...originalScripts, ...SCRIPTS_TO_ADD },
    devDependencies: {
      ...(content.devDependencies || {}),
      ...resolveDevDependencies(),
    },
  }
}

// Finalizes the target's defence configuration after the copy phase.
//
// Canonical path (`.sca-defence.config.json` present — it is in
// FILES_TO_COPY): blocks the adopter already defined in package.json are
// migrated into the copied config file, and the hash of the pre-commit hook
// now present in the target is recorded there. The integrity gate
// (check-hooks) resolves `defences.huskyPreCommitHash` through the layered
// config, where `.sca-defence.config.json` outranks package.json — writing
// the hash to package.json (the pre-2026-12-02 behavior) would leave a
// shadowed, drifting copy behind (found in Fase M.2 recon).
//
// Legacy fallback (source layout without the config file): the source's
// blocks the adopter lacks and the hook hash go into package.json instead.
function updateTargetConfig(targetDir, updated, dryRun) {
  const targetConfigPath = path.join(targetDir, '.sca-defence.config.json')
  const hookPath = path.join(targetDir, '.husky', 'pre-commit')
  const hookHash = fs.existsSync(hookPath) ? sha256File(hookPath) : null

  if (fs.existsSync(targetConfigPath)) {
    const cfg = JSON.parse(fs.readFileSync(targetConfigPath, 'utf8'))
    const migratedBlocks = []
    for (const block of CONFIG_BLOCKS_TO_MERGE) {
      if (updated[block] !== undefined) {
        cfg[block] = updated[block]
        migratedBlocks.push(block)
      }
    }
    if (hookHash) {
      cfg.defences = { ...(cfg.defences ?? {}), huskyPreCommitHash: hookHash }
    }
    if (dryRun) {
      console.log(
        `  [dry-run] Would migrate ${migratedBlocks.length} adopter config block(s) into .sca-defence.config.json and record the hook hash there`,
      )
      return
    }
    fs.writeFileSync(targetConfigPath, `${JSON.stringify(cfg, null, 2)}\n`)
    console.log(
      `  Updated .sca-defence.config.json (${migratedBlocks.length} adopter block(s) migrated, hook hash recorded).`,
    )
    return
  }

  const scaConfigPath = path.join(SOURCE_DIR, '.sca-defence.config.json')
  const sourceCfg = fs.existsSync(scaConfigPath)
    ? JSON.parse(fs.readFileSync(scaConfigPath, 'utf8'))
    : JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, 'package.json'), 'utf8'))
  const mergedBlocks = []
  for (const block of CONFIG_BLOCKS_TO_MERGE) {
    if (sourceCfg[block] !== undefined && updated[block] === undefined) {
      updated[block] = sourceCfg[block]
      mergedBlocks.push(block)
    }
  }
  if (hookHash) {
    updated.defences = {
      ...(updated.defences ?? {}),
      huskyPreCommitHash: hookHash,
    }
  }
  if (dryRun) {
    console.log(
      `  [dry-run] Would merge ${mergedBlocks.length} config block(s) and the hook hash into package.json (legacy layout)`,
    )
  }
}

// Merges the defence state/cache entries into the target's .gitignore so
// adopters never commit local tool state. Creates the file when absent.
function updateGitignore(targetDir, dryRun) {
  const gitignorePath = path.join(targetDir, '.gitignore')
  const existing = fs.existsSync(gitignorePath)
    ? fs.readFileSync(gitignorePath, 'utf8')
    : ''
  const missing = GITIGNORE_ENTRIES.filter(
    (entry) => !existing.split('\n').some((line) => line.trim() === entry),
  )
  if (missing.length === 0) return

  if (dryRun) {
    console.log(
      `  [dry-run] Would add ${missing.length} defence entries to .gitignore`,
    )
    return
  }

  const block = `\n# Defence tooling local state (never commit)\n${missing.join('\n')}\n`
  fs.writeFileSync(
    gitignorePath,
    existing.replace(/\n?$/, '\n') + block.trimStart() + '\n',
  )
  console.log(`  Added ${missing.length} defence entries to .gitignore.`)
}

function main(argv) {
  const { target, dryRun, force } = parseArgs(argv)

  if (!target) {
    console.error('Error: missing target project directory.')
    showUsage()
    return 1
  }

  const targetDir = path.resolve(target)
  if (!fs.existsSync(targetDir)) {
    console.error(`Error: target directory does not exist: ${targetDir}`)
    return 1
  }

  const { pkgPath, content } = readTargetPackageJson(targetDir)

  console.log(
    `${dryRun ? '[dry-run] ' : ''}Installing supply-chain defences into ${targetDir}`,
  )

  for (const relativePath of FILES_TO_COPY) {
    const src = path.join(SOURCE_DIR, relativePath)
    const dest = path.join(targetDir, relativePath)
    copyFile(src, dest, force, dryRun)
  }

  const updated = buildUpdatedPackageJson(content)
  updateTargetConfig(targetDir, updated, dryRun)
  if (dryRun) {
    console.log(
      '  [dry-run] Would update scripts and devDependencies in package.json',
    )
  } else {
    fs.writeFileSync(pkgPath, `${JSON.stringify(updated, null, 2)}\n`)
    console.log(
      '  Updated package.json with defence scripts and devDependencies.',
    )
  }
  // The manifest hashes the copied files, so it is written only after
  // updateTargetConfig() gave .sca-defence.config.json its final content.
  writeManifest(targetDir, dryRun)
  updateGitignore(targetDir, dryRun)

  console.log(
    formatItem(
      'pass',
      `${dryRun ? '[dry-run] ' : ''}defence files installed into ${targetDir}`,
      { color: supportsColor() },
    ),
  )
  if (dryRun) {
    console.log('This was a dry run. Remove --dry-run to apply changes.')
  } else {
    console.log('Next steps in the target project:')
    console.log(
      '  1. Run `npm install` to install husky and generate the lock file, then `npm run prepare` — the adopted .npmrc sets ignore-scripts=true, which also blocks the automatic prepare run that wires the git hooks.',
    )
    console.log('  2. Run bash .husky/pre-commit to verify the hook.')
    console.log(
      '  3. Commit .npmrc, .husky/, tools/, and package.json changes.',
    )
  }
  console.log(
    renderSummary({
      passed: FILES_TO_COPY.length,
      color: supportsColor(),
    }),
  )
  return 0
}

if (require.main === module) {
  const argv = process.argv.slice(2)
  if (argv.includes('--update-local-manifest')) {
    updateLocalManifest()
    process.exit(0)
  }
  const code = main(argv)
  process.exit(code)
}

module.exports = {
  parseArgs,
  main,
  updateLocalManifest,
  FILES_TO_COPY,
  EXCLUDED_FROM_ADOPTION,
  SCRIPTS_TO_ADD,
  resolveDevDependencies,
  resolveEnginesExact,
}
