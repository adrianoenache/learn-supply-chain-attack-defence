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

// The scaffolded surface, relative to the template root. Everything under
// tools/templates/ai-infra/ is copied; keep this list in sync (the test
// walks the tree and fails on drift — the gates-prove-they-check rule).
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

function parseArgs(argv) {
  const target = argv.find((a) => !a.startsWith('-'))
  return {
    target,
    dryRun: argv.includes('--dry-run'),
    force: argv.includes('--force'),
  }
}

function showUsage() {
  console.log('Usage:')
  console.log(
    '  node ./tools/scaffold-ai-infra.js <path-to-target-project> [--dry-run] [--force]',
  )
  console.log()
  console.log('Options:')
  console.log('  --dry-run  Show what would be written without changing files.')
  console.log(
    '  --force    Overwrite existing files (a backup is created first).',
  )
}

function sha256File(filePath) {
  return require('node:crypto')
    .createHash('sha256')
    .update(fs.readFileSync(filePath))
    .digest('hex')
}

function main(argv = process.argv.slice(2)) {
  const { target, dryRun, force } = parseArgs(argv)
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
  for (const relativePath of SCAFFOLDED_FILES) {
    const src = path.join(TEMPLATES_DIR, relativePath)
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

module.exports = { parseArgs, main, SCAFFOLDED_FILES }
