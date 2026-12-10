#!/usr/bin/env node
'use strict'

// Scaffolds a NEW, zeroed project with the full defence stack wired in —
// the complement of install-defences.js (which adopts into EXISTING
// projects). One command takes an empty directory to a state where
// `npm run defence:bootstrap` completes the install.
//
// Usage:
//   node ./tools/create-defended-project.js <path> --name <pkg-name> [--dry-run]
//
// What it creates in the target directory:
//   - package.json (name, private, exact engine pins from this repo, the
//     defence scripts, and husky/biome devDependency pins at their current
//     versions — read from this repo, never hardcoded).
//   - The adopted toolset via the same FILES_TO_COPY the installer uses
//     (no duplication of the list), with the hook hash recorded in
//     .sca-defence.config.json and the adoption manifest written.
//   - README.md, LICENSE (MIT, year + author from git), .nvmrc, and the
//     defence-state .gitignore entries.
//
// Next steps printed at the end: `npm run defence:bootstrap` (creates the
// first lockfile through the age/signature/audit gates) and `npm run prepare`
// (wires the git hooks — the adopted .npmrc sets ignore-scripts=true).
//
// Design notes:
//   - Refuses to run in a non-empty directory: scaffolding is for zeroed
//     projects; existing projects use install-defences.js.
//   - Deterministic: no network calls; everything derives from this repo's
//     files or from flags.

const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const {
  FILES_TO_COPY,
  SCRIPTS_TO_ADD,
  resolveDevDependencies,
  resolveEnginesExact,
} = require(path.resolve(__dirname, './install-defences.js'))
const { supportsColor, formatItem, renderSummary } = require(
  path.resolve(__dirname, './lib/formatters.js'),
)

const SOURCE_DIR = path.resolve(__dirname, '..')

function parseArgs(argv) {
  const positional = []
  let name
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--name') {
      name = argv[++i]
    } else if (argv[i].startsWith('--name=')) {
      name = argv[i].slice('--name='.length)
    } else if (!argv[i].startsWith('-')) {
      positional.push(argv[i])
    }
  }
  return {
    target: positional[0],
    name,
    dryRun: argv.includes('--dry-run'),
    force: argv.includes('--force'),
  }
}

function showUsage() {
  console.log('Usage:')
  console.log(
    '  node ./tools/create-defended-project.js <path> --name <pkg-name> [--dry-run]',
  )
  console.log()
  console.log('Options:')
  console.log('  --name     Package name for the new project (required).')
  console.log('  --dry-run  Show what would be created without writing files.')
  console.log(
    '  --force    Allow a directory containing only GitHub-template files',
  )
  console.log(
    '             (LICENSE, .gitignore, README.md) — they are regenerated.',
  )
}

// The project name is embedded in package.json and README.md — validate it
// instead of trusting the flag (input boundary: CLI args are untrusted).
function isValidPackageName(name) {
  return (
    typeof name === 'string' &&
    /^(?:@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/.test(name) &&
    name.length <= 214 // npm's documented package-name length limit
  )
}

function sha256Content(content) {
  return crypto.createHash('sha256').update(content).digest('hex')
}

function gitAuthorName() {
  const { spawnSync } = require('node:child_process')
  const res = spawnSync('git', ['config', 'user.name'], { encoding: 'utf8' })
  const name = (res.stdout ?? '').trim()
  // Fallback is a placeholder, not the machine's user: the README/LICENSE
  // author must be a deliberate edit, never silently wrong.
  return name || 'YOUR NAME'
}

function buildPackageJson(name) {
  return {
    name,
    version: '0.1.0',
    private: true,
    description:
      'Project scaffolded with supply-chain defences (learn-supply-chain-attack-defence)',
    engines: resolveEnginesExact(),
    scripts: { ...SCRIPTS_TO_ADD },
    devDependencies: resolveDevDependencies(),
  }
}

function buildReadme(name) {
  return `# ${name}

Project scaffolded with the
[learn-supply-chain-attack-defence](https://github.com/adrianoenache/learn-supply-chain-attack-defence)
toolkit.

## Setup

\`\`\`bash
npm run defence:bootstrap   # first install through the defence gates
npm run prepare             # wire the git hooks
\`\`\`

## Defence commands

- \`npm run defence:add -- <pkg>@<version>\` — add a dependency through the
  age, signature, vulnerability, and license gates.
- \`npm test\` / \`npm run lint\` — adopted suite and Biome checks.
- \`npm run defence:trust-report\` — dependency trust overview.
`
}

function buildLicense(author) {
  const year = new Date().getFullYear()
  return `MIT License

Copyright (c) ${year} ${author}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`
}

// Gitignore entries mirror the installer's GITIGNORE_ENTRIES plus the
// universal Node build outputs — the installer's list exists for merging
// into an adopter's existing file; a fresh project needs the full baseline.
const GITIGNORE_CONTENT = `node_modules/
dist/
.env.*
!.env.example
.defence-update-check.json
.defence-update-decisions.json
.defence-profile.json
.md-links-cache.json
.external-urls-cache.json
.cache/
lifecycle-monitor-report.md
trust-report.md
sbom.json
`

function writeFile(dest, content, dryRun) {
  if (dryRun) {
    console.log(`  [dry-run] Would write ${dest}`)
    return
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  if (fs.existsSync(dest)) {
    const backup = `${dest}.backup-${Date.now()}`
    fs.copyFileSync(dest, backup)
    console.log(`  Backed up existing file to ${backup}`)
  }
  fs.writeFileSync(dest, content)
  console.log(`  Wrote ${dest}`)
}

function main(argv = process.argv.slice(2)) {
  const { target, name, dryRun, force } = parseArgs(argv)
  const color = supportsColor()

  if (!target || !name) {
    console.error('Error: both <path> and --name are required.')
    showUsage()
    return 1
  }
  if (!isValidPackageName(name)) {
    console.error(
      `Error: invalid package name "${name}" — expected an npm-compatible name (lowercase, no spaces).`,
    )
    return 1
  }

  const targetDir = path.resolve(target)
  if (fs.existsSync(targetDir)) {
    const entries = fs
      .readdirSync(targetDir)
      .filter((e) => !e.startsWith('.git'))
    // Repositories created from the GitHub web UI arrive with template files
    // (LICENSE, .gitignore, README.md) that the scaffolder regenerates
    // anyway — --force acknowledges they will be replaced (with backup).
    const TEMPLATE_FILES = new Set(['LICENSE', '.gitignore', 'README.md'])
    const blockers = force
      ? entries.filter((e) => !TEMPLATE_FILES.has(e))
      : entries
    if (blockers.length > 0) {
      console.error(
        `Error: target directory is not empty: ${targetDir} (${blockers.join(', ')}). ` +
          'This scaffolder is for zeroed projects — to adopt the defences into an existing project, use tools/install-defences.js instead.',
      )
      return 1
    }
  }

  console.log(
    `${dryRun ? '[dry-run] ' : ''}Scaffolding defended project "${name}" into ${targetDir}`,
  )

  // 1. The project's own files.
  writeFile(
    path.join(targetDir, 'package.json'),
    `${JSON.stringify(buildPackageJson(name), null, 2)}\n`,
    dryRun,
  )
  writeFile(path.join(targetDir, 'README.md'), buildReadme(name), dryRun)
  writeFile(
    path.join(targetDir, 'LICENSE'),
    buildLicense(gitAuthorName()),
    dryRun,
  )
  writeFile(path.join(targetDir, '.gitignore'), GITIGNORE_CONTENT, dryRun)
  const sourcePkg = JSON.parse(
    fs.readFileSync(path.join(SOURCE_DIR, 'package.json'), 'utf8'),
  )
  writeFile(
    path.join(targetDir, '.nvmrc'),
    `${String(sourcePkg.engines?.node ?? '').replace(/^(>=|<=|>|<|=|~|\^)\s*/, '')}\n`,
    dryRun,
  )

  // 2. The adopted toolset — the same list the installer copies, so the two
  // paths can never drift apart.
  for (const relativePath of FILES_TO_COPY) {
    const src = path.join(SOURCE_DIR, relativePath)
    const dest = path.join(targetDir, relativePath)
    if (relativePath === '.sca-defence.config.json') {
      // The new project's hook will be byte-identical to this repo's hook,
      // so the source hash is already correct — but record it from the copy
      // anyway so the invariant never depends on that coincidence.
      const content = fs.readFileSync(src)
      const cfg = JSON.parse(content.toString('utf8'))
      cfg.defences = cfg.defences ?? {}
      cfg.defences.huskyPreCommitHash = sha256Content(
        fs.readFileSync(path.join(SOURCE_DIR, '.husky', 'pre-commit')),
      )
      writeFile(dest, `${JSON.stringify(cfg, null, 2)}\n`, dryRun)
      continue
    }
    if (dryRun) {
      console.log(`  [dry-run] Would copy ${relativePath}`)
      continue
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(src, dest)
  }
  if (!dryRun) {
    console.log(`  Copied ${FILES_TO_COPY.length} defence file(s)`)
  }

  // 3. The adoption manifest — hashes of what is actually on disk.
  if (!dryRun) {
    const files = FILES_TO_COPY.map((relativePath) => ({
      path: relativePath,
      hash: sha256Content(fs.readFileSync(path.join(targetDir, relativePath))),
    }))
    const manifest = {
      version: 1,
      installedAt: new Date().toISOString(),
      scaffolded: true,
      files,
    }
    writeFile(
      path.join(targetDir, '.defence-manifest.json'),
      `${JSON.stringify(manifest, null, 2)}\n`,
      false,
    )
  } else {
    console.log(
      `  [dry-run] Would write .defence-manifest.json (${FILES_TO_COPY.length} entries)`,
    )
  }

  console.log(
    formatItem('pass', `${dryRun ? '[dry-run] ' : ''}project scaffolded`, {
      color,
    }),
  )
  if (dryRun) {
    console.log('This was a dry run. Remove --dry-run to create the project.')
  } else {
    console.log('Next steps:')
    console.log(`  cd ${targetDir}`)
    console.log(
      '  npm run defence:bootstrap   # first install through the gates',
    )
    console.log('  npm run prepare             # wire the git hooks')
    console.log('  npm test                    # adopted suite should pass')
  }
  console.log(renderSummary({ passed: 1, color }))
  return 0
}

if (require.main === module) {
  process.exit(main())
}

module.exports = { parseArgs, isValidPackageName, buildPackageJson, main }
