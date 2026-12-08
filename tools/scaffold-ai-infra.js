#!/usr/bin/env node
'use strict'

// Scaffolds the portable AI infrastructure (.github/) into a project —
// complementary to install-defences.js (defence tools) and
// create-defended-project.js (zeroed projects). The pack is what works
// standalone, with zero dependency on the defence toolkit: generic
// copilot-instructions, the portable skills (context-recovery, self-review),
// the ai-planning skeleton, the lessons index, and the parameterized
// generic hooks (enforce-security, enforce-write-paths).
//
// Usage:
//   node ./tools/scaffold-ai-infra.js <path-to-target-project> [--dry-run] [--force]
//
// Design notes:
//   - Templates live in tools/templates/ai-infra/ (they are NOT the live
//     .github/ files: the toolkit's own skills/hooks reference defence
//     tools; the templates are the portable versions).
//   - Refuses to overwrite existing .github/ files unless --force (backup
//     first), matching the installer's contract; byte-identical files are
//     skipped.
//   - Hooks reference node only (no defence tools), so they work in any
//     Node project out of the box.

const fs = require('node:fs')
const path = require('node:path')

const { supportsColor, formatItem, renderSummary } = require(
  path.resolve(__dirname, './lib/formatters.js'),
)

const TEMPLATES_DIR = path.resolve(__dirname, 'templates', 'ai-infra')
const DEFENCE_TEMPLATES_DIR = path.resolve(
  __dirname,
  'templates',
  'ai-infra-defence',
)

// The scaffolded surface, relative to each template root. Keep both lists in
// sync with their trees (the test walks both and fails on drift — the
// gates-prove-they-check rule).
//
// Core pack: zero coupling to the defence toolkit — works in any Node.js
// project.
const SCAFFOLDED_FILES = [
  '.github/copilot-instructions.md',
  '.github/ai-lessons-learned.md',
  '.github/ai-planning/PLAN.md',
  '.github/ai-planning/TODO.md',
  '.github/ai-planning/DECISIONS.md',
  '.github/skills/context-recovery/SKILL.md',
  '.github/skills/self-review/SKILL.md',
  '.github/hooks/enforce-security.json',
  '.github/hooks/enforce-write-paths.json',
  '.github/hooks/scripts/enforce-security.sh',
  '.github/hooks/scripts/enforce-write-paths.sh',
  '.github/hooks/scripts/parse-hook-input.js',
  '.github/hooks/scripts/log-hook-event.js',
]

// Defence layer: skills and hooks that orchestrate the defence gates —
// they reference `defence:*` scripts and `tools/`, so they only work where
// the defence toolkit is installed. Scaffolded when the target already
// adopted the defences (package.json has a `defence:*` script) or when
// --with-defences is passed explicitly.
const DEFENCE_LAYER_FILES = [
  '.github/skills/security-audit/SKILL.md',
  '.github/skills/dependency-review/SKILL.md',
  '.github/skills/docs-update/SKILL.md',
  '.github/skills/docs-completeness/SKILL.md',
  '.github/skills/validate-urls/SKILL.md',
  '.github/skills/educational-code-review/SKILL.md',
  '.github/skills/project-status-evaluation/SKILL.md',
  '.github/skills/pre-commit-hash-sync/SKILL.md',
  '.github/skills/code-review-pass/SKILL.md',
  '.github/skills/release-checklist/SKILL.md',
  '.github/skills/release-checklist/checklist-template.md',
  '.github/hooks/auto-lint-test.json',
  '.github/hooks/sync-pre-commit-hash.json',
  '.github/hooks/validate-urls.json',
  '.github/hooks/enforce-shell-script-standards.json',
  '.github/hooks/scripts/suggest-validation.sh',
  '.github/hooks/scripts/sync-pre-commit-hash.sh',
  '.github/hooks/scripts/validate-urls.sh',
  '.github/hooks/scripts/enforce-shell-script-standards.sh',
]

function parseArgs(argv) {
  const target = argv.find((a) => !a.startsWith('-'))
  return {
    target,
    dryRun: argv.includes('--dry-run'),
    force: argv.includes('--force'),
    withDefences: argv.includes('--with-defences'),
  }
}

function showUsage() {
  console.log('Usage:')
  console.log(
    '  node ./tools/scaffold-ai-infra.js <path-to-target-project> [--dry-run] [--force] [--with-defences]',
  )
  console.log()
  console.log('Options:')
  console.log('  --dry-run  Show what would be written without changing files.')
  console.log(
    '  --force    Overwrite existing files (a backup is created first).',
  )
  console.log(
    '  --with-defences  Also scaffold the defence-coupled skills/hooks. Auto-detected when the target already has defence:* scripts.',
  )
}

// The defence layer applies when the target adopted the defence toolkit —
// detected by a defence:* script in its package.json, or forced with
// --with-defences (e.g. scaffolding before install-defences ran).
function hasDefenceTooling(targetDir) {
  try {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(targetDir, 'package.json'), 'utf8'),
    )
    return Object.keys(pkg.scripts ?? {}).some((s) => s.startsWith('defence:'))
  } catch {
    return false
  }
}

function sha256File(filePath) {
  return require('node:crypto')
    .createHash('sha256')
    .update(fs.readFileSync(filePath))
    .digest('hex')
}

function main(argv = process.argv.slice(2)) {
  const { target, dryRun, force, withDefences } = parseArgs(argv)
  const color = supportsColor()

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
  if (!fs.existsSync(path.join(targetDir, 'package.json'))) {
    console.error(
      `Error: target directory does not contain a package.json file: ${targetDir}. ` +
        'The AI infra assumes a Node.js project (the hooks run on node).',
    )
    return 1
  }

  console.log(
    `${dryRun ? '[dry-run] ' : ''}Scaffolding AI infra into ${targetDir}`,
  )

  let written = 0
  let skipped = 0
  const layers = [
    { dir: TEMPLATES_DIR, files: SCAFFOLDED_FILES },
    ...(withDefences || hasDefenceTooling(targetDir)
      ? [{ dir: DEFENCE_TEMPLATES_DIR, files: DEFENCE_LAYER_FILES }]
      : []),
  ]
  if (layers.length > 1) {
    console.log('  Defence tooling detected — including the defence layer.')
  }
  for (const layer of layers) {
    for (const relativePath of layer.files) {
      const src = path.join(layer.dir, relativePath)
      const dest = path.join(targetDir, relativePath)
      if (!fs.existsSync(src)) {
        throw new Error(
          `Template missing: ${src} — the scaffolded list and the template tree drifted apart.`,
        )
      }
      if (fs.existsSync(dest)) {
        if (sha256File(src) === sha256File(dest)) {
          console.log(`  Skipped ${relativePath} — already identical`)
          skipped++
          continue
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
        console.log(`  [dry-run] Would write ${relativePath}`)
        continue
      }
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      fs.copyFileSync(src, dest)
      console.log(`  Wrote ${relativePath}`)
      written++
    }
  }

  console.log(
    formatItem(
      'pass',
      `${dryRun ? '[dry-run] ' : ''}AI infra scaffolded (${written} written, ${skipped} identical)`,
      { color },
    ),
  )
  if (dryRun) {
    console.log('This was a dry run. Remove --dry-run to apply changes.')
  } else {
    console.log('Next steps in the target project:')
    console.log('  1. Edit .github/ai-planning/PLAN.md with the project state.')
    console.log(
      '  2. Commit the .github/ changes — the hooks activate on the next Copilot session.',
    )
  }
  console.log(renderSummary({ passed: 1, color }))
  return 0
}

if (require.main === module) {
  process.exit(main())
}

module.exports = { parseArgs, main, SCAFFOLDED_FILES, DEFENCE_LAYER_FILES }
