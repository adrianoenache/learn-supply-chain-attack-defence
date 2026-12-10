#!/usr/bin/env node
'use strict'

// Dependency license checker.
// Scans installed packages (direct + transitive) from package-lock.json v3
// and warns when a license is incompatible with the project's MIT license.
// The script is read-only and never modifies dependencies.
//
// Usage:
//   npm run defence:license-check              — table report, exits 0
//   npm run defence:license-check -- --fail    — exits 1 on prohibited/missing
//     (unknown licenses only fail when licensesCheck.failOnUnknown=true)
//   npm run defence:license-check -- --format=json
//   npm run defence:license-check -- --format=markdown
//   npm run defence:license-check -- --quiet     — exit only, no report (--silent is a kept alias)

const fs = require('node:fs')
const path = require('node:path')

const { loadConfig } = require(path.resolve(__dirname, './lib/config.js'))
const { withProfile } = require(path.resolve(__dirname, './lib/profiler.js'))
const {
  hasQuietFlag,
  supportsColor,
  formatItem,
  formatSection,
  renderSummary,
} = require(path.resolve(__dirname, './lib/formatters.js'))

const config = loadConfig()
const licenseConfig = config.licensesCheck

const ALLOWED = new Set(licenseConfig.allowed.map(normalizeLicense))
const PROHIBITED = new Set(licenseConfig.prohibited.map(normalizeLicense))

// ---------------------------------------------------------------------------
// Dependency injection hooks — exposed for tests.
// ---------------------------------------------------------------------------

let fsImpl = fs
let exitImpl = process.exit
// Read at call time through this indirection so tests can vary the policy;
// previously the module-level constant made failOnUnknown dead config —
// --fail failed on unknown licenses even with failOnUnknown=false (Fase M.2
// dogfooding: the Astro blueprint's pre-commit went red on BlueOak/CC0
// warnings that policy explicitly chose to tolerate).
let failOnUnknownImpl = licenseConfig.failOnUnknown
// The policy lists are loaded once at module scope; tests can re-pin them so
// assertions about policy behavior do not depend on the host's config (the
// host-coupled-test class from the Fase M.1 lessons — the Astro blueprint,
// which allows LGPL-3.0 by local exception, turned a toolkit test red in its
// CI on 2026-12-05).
let allowedImpl = ALLOWED
let prohibitedImpl = PROHIBITED

function setImpls(impls) {
  if (impls.fs) fsImpl = impls.fs
  if (impls.exit) exitImpl = impls.exit
  if (impls.failOnUnknown !== undefined) failOnUnknownImpl = impls.failOnUnknown
  if (impls.allowed) allowedImpl = new Set(impls.allowed.map(normalizeLicense))
  if (impls.prohibited)
    prohibitedImpl = new Set(impls.prohibited.map(normalizeLicense))
}

function resetImpls() {
  fsImpl = fs
  exitImpl = process.exit
  failOnUnknownImpl = licenseConfig.failOnUnknown
  allowedImpl = ALLOWED
  prohibitedImpl = PROHIBITED
}

// ---------------------------------------------------------------------------
// CLI argument parsing.
// ---------------------------------------------------------------------------

function parseCliArgs(argv = process.argv.slice(2)) {
  const isFail = argv.includes('--fail')
  const isSilent = hasQuietFlag(argv)
  const isTransitive = argv.includes('--transitive')

  const formatArg = argv.find((arg) => arg.startsWith('--format='))
  const format = formatArg?.slice('--format='.length) ?? 'table'
  const validFormats = ['table', 'json', 'markdown']
  if (!validFormats.includes(format)) {
    throw new Error(
      `Invalid format "${format}". Use one of: ${validFormats.join(', ')}.`,
    )
  }

  const pkgArg = argv.find((arg) => arg.startsWith('--pkg='))
  const singlePackage = pkgArg?.slice('--pkg='.length) ?? null

  return { isFail, isSilent, isTransitive, format, singlePackage }
}

// ---------------------------------------------------------------------------
// License normalization and classification.
// ---------------------------------------------------------------------------

function normalizeLicense(expression) {
  return (
    expression
      .toString()
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase()
      // SPDX suffix normalization: "LGPL-3.0-or-later" and "LGPL-3.0-only" are
      // variants of the LGPL-3.0 family the policy lists refer to. Keeping
      // them distinct made every sharp/libvips binary land in "unknown"
      // (Fase M.2 dogfooding in the Astro blueprint), drowning real findings
      // in noise. The policy decision stays in the config lists — this only
      // aligns the identifier family.
      .replace(/-(or-later|only)\b/g, '')
  )
}

function classifyLicense(expression) {
  if (expression === null || expression === undefined || expression === '') {
    return {
      status: failOnUnknownImpl ? 'prohibited' : 'flagged',
      reason: 'missing license',
    }
  }

  const normalized = normalizeLicense(expression)

  // Handle SPDX OR expressions: allowed if any branch is allowed.
  if (normalized.includes(' or ')) {
    const branches = normalized.split(/\s+or\s+/).map((s) => s.trim())
    const statuses = branches.map((branch) => classifySingleLicense(branch))
    if (statuses.some((s) => s.status === 'prohibited')) {
      const reason = statuses.find((s) => s.reason)?.reason ?? 'prohibited'
      return { status: 'prohibited', reason }
    }
    if (statuses.some((s) => s.status === 'allowed')) {
      return { status: 'allowed', reason: normalized }
    }
    return { status: 'flagged', reason: 'unknown compound license' }
  }

  // Handle SPDX AND expressions: all branches must be allowed.
  if (normalized.includes(' and ')) {
    const branches = normalized.split(/\s+and\s+/).map((s) => s.trim())
    const statuses = branches.map((branch) => classifySingleLicense(branch))
    if (statuses.some((s) => s.status === 'prohibited')) {
      const reason = statuses.find((s) => s.reason)?.reason ?? 'prohibited'
      return { status: 'prohibited', reason }
    }
    if (statuses.every((s) => s.status === 'allowed')) {
      return { status: 'allowed', reason: normalized }
    }
    return { status: 'flagged', reason: 'unknown compound license' }
  }

  return classifySingleLicense(normalized)
}

function classifySingleLicense(expression) {
  const normalized = normalizeLicense(expression)

  if (prohibitedImpl.has(normalized)) {
    return { status: 'prohibited', reason: normalized }
  }

  if (allowedImpl.has(normalized)) {
    return { status: 'allowed', reason: normalized }
  }

  return {
    status: failOnUnknownImpl ? 'prohibited' : 'flagged',
    reason: 'unknown license',
  }
}

// ---------------------------------------------------------------------------
// Lockfile parsing.
// ---------------------------------------------------------------------------

function readJsonSafe(filePath) {
  try {
    const content = fsImpl.readFileSync(filePath, 'utf8')
    return JSON.parse(content)
  } catch {
    return null
  }
}

function resolveLockfilePath() {
  return path.resolve(process.cwd(), 'package-lock.json')
}

function readLockfilePackages(lockfilePath = resolveLockfilePath()) {
  const lockfile = readJsonSafe(lockfilePath)
  if (!lockfile?.packages) return []

  const entries = []
  for (const [key, value] of Object.entries(lockfile.packages)) {
    if (!key.startsWith('node_modules/')) continue
    // Nested dependencies appear as "node_modules/<parent>/node_modules/<name>";
    // the package name is the segment after the last "node_modules/".
    const name = key.slice(
      key.lastIndexOf('node_modules/') + 'node_modules/'.length,
    )
    entries.push({
      name,
      version: value.version ?? null,
      license: value.license ?? null,
    })
  }

  return entries.sort((a, b) => a.name.localeCompare(b.name))
}

function findPackageInLockfile(name, version) {
  const packages = readLockfilePackages()
  const match = packages.find(
    (pkg) => pkg.name === name && (version === null || pkg.version === version),
  )
  return match ?? null
}

// ---------------------------------------------------------------------------
// Report formatting.
// ---------------------------------------------------------------------------

function buildReport(packages) {
  const allowed = []
  const flagged = []
  const prohibited = []

  for (const pkg of packages) {
    const classification = classifyLicense(pkg.license)
    const entry = { ...pkg, ...classification }
    if (classification.status === 'allowed') allowed.push(entry)
    if (classification.status === 'flagged') flagged.push(entry)
    if (classification.status === 'prohibited') prohibited.push(entry)
  }

  return { allowed, flagged, prohibited }
}

const JSON_INDENT = 2

function formatJsonReport(report) {
  return JSON.stringify(report, null, JSON_INDENT)
}

function formatMarkdownReport(report) {
  const lines = ['# Dependency License Report\n']

  const total =
    report.allowed.length + report.flagged.length + report.prohibited.length
  lines.push(`*Scanned ${total} package(s)*\n`)

  if (report.prohibited.length > 0) {
    lines.push('## Prohibited')
    lines.push('| Package | Version | License | Reason |')
    lines.push('|---|---|---|---|')
    for (const item of report.prohibited) {
      lines.push(
        `| ${item.name} | ${item.version ?? '—'} | ${item.license ?? '—'} | ${item.reason} |`,
      )
    }
    lines.push('')
  }

  if (report.flagged.length > 0) {
    lines.push('## Flagged for review')
    lines.push('| Package | Version | License | Reason |')
    lines.push('|---|---|---|---|')
    for (const item of report.flagged) {
      lines.push(
        `| ${item.name} | ${item.version ?? '—'} | ${item.license ?? '—'} | ${item.reason} |`,
      )
    }
    lines.push('')
  }

  if (report.allowed.length > 0) {
    lines.push('## Allowed')
    lines.push('| Package | Version | License |')
    lines.push('|---|---|---|')
    for (const item of report.allowed) {
      lines.push(
        `| ${item.name} | ${item.version ?? '—'} | ${item.license ?? '—'} |`,
      )
    }
    lines.push('')
  }

  return lines.join('\n')
}

function printReport(report, format) {
  if (format === 'json') {
    console.log(formatJsonReport(report))
    return
  }

  if (format === 'markdown') {
    console.log(formatMarkdownReport(report))
    return
  }

  const total =
    report.allowed.length + report.flagged.length + report.prohibited.length
  const color = supportsColor()
  console.log(`\n📋 Dependency license check — ${total} package(s) scanned:`)

  if (report.prohibited.length > 0) {
    console.log(formatSection('Prohibited', report.prohibited.length))
    for (const item of report.prohibited) {
      console.log(
        formatItem(
          'fail',
          `${item.name}@${item.version ?? '?'} — ${item.license ?? 'no license'} (${item.reason})`,
          { indent: 4, color },
        ),
      )
    }
  }

  if (report.flagged.length > 0) {
    console.log(formatSection('Flagged for review', report.flagged.length))
    for (const item of report.flagged) {
      console.log(
        formatItem(
          'warn',
          `${item.name}@${item.version ?? '?'} — ${item.license ?? 'no license'} (${item.reason})`,
          { indent: 4, color },
        ),
      )
    }
  }

  if (report.allowed.length > 0) {
    console.log(formatSection('Allowed', report.allowed.length))
    for (const item of report.allowed) {
      console.log(
        formatItem(
          'pass',
          `${item.name}@${item.version ?? '?'} — ${item.license}`,
          {
            indent: 4,
            color,
          },
        ),
      )
    }
  }

  console.log(
    renderSummary({
      passed: report.allowed.length,
      failed: report.prohibited.length,
      warned: report.flagged.length,
      next:
        report.prohibited.length > 0
          ? 'remove or replace prohibited packages — see docs/en/security/defense-layer-9-license-check.md'
          : null,
      color,
    }),
  )
}

// ---------------------------------------------------------------------------
// Main entry point.
// ---------------------------------------------------------------------------

function main(argv = process.argv.slice(2)) {
  return withProfile(
    'check-licenses',
    (profileMetrics) => {
      const {
        isFail,
        isSilent,
        isTransitive: _isTransitive,
        format,
        singlePackage,
      } = parseCliArgs(argv)

      let packages
      if (singlePackage) {
        const atIndex = singlePackage.indexOf('@')
        const hasScope = singlePackage.startsWith('@')
        let name
        let version = null
        if (hasScope) {
          const withoutAt = singlePackage.slice(1)
          const innerAt = withoutAt.indexOf('@')
          if (innerAt === -1) {
            name = singlePackage
          } else {
            name = `@${withoutAt.slice(0, innerAt)}`
            version = withoutAt.slice(innerAt + 1)
          }
        } else {
          name =
            atIndex === -1 ? singlePackage : singlePackage.slice(0, atIndex)
          version = atIndex === -1 ? null : singlePackage.slice(atIndex + 1)
        }
        const match = findPackageInLockfile(name, version)
        if (!match) {
          if (!isSilent)
            console.error(`Package not found in lockfile: ${singlePackage}`)
          return exitImpl ? (exitImpl(1) ?? 1) : 1
        }
        packages = [match]
      } else {
        packages = readLockfilePackages()
      }

      if (packages.length === 0) {
        if (!isSilent) console.log('No packages found to scan.')
        return 0
      }

      const report = buildReport(packages)

      if (!isSilent) {
        printReport(report, format)
      }

      profileMetrics.networkCalls = 0
      profileMetrics.cacheHits = packages.length

      const hasProhibited = report.prohibited.length > 0
      // Unknown licenses classified as 'prohibited' (failOnUnknown=true)
      // are already covered by hasProhibited; flagged-unknown entries are
      // warnings by policy and must not fail the gate. Missing licenses
      // (no legal grant at all) keep failing under --fail.
      const hasMissing = report.flagged.some((item) =>
        item.reason?.startsWith('missing'),
      )

      if (isFail && (hasProhibited || hasMissing)) {
        return 1
      }

      return 0
    },
    { profilePath: path.resolve(process.cwd(), '.defence-profile.json') },
  )
}

if (require.main === module) {
  main().then(
    (code) => {
      if (exitImpl) {
        exitImpl(code)
      } else {
        process.exit(code)
      }
    },
    (err) => {
      console.error(`\nLicense check failed: ${err.message}`)
      if (exitImpl) {
        exitImpl(1)
      } else {
        process.exit(1)
      }
    },
  )
}

module.exports = {
  main,
  parseCliArgs,
  classifyLicense,
  classifySingleLicense,
  normalizeLicense,
  readLockfilePackages,
  buildReport,
  setImpls,
  resetImpls,
}
