#!/usr/bin/env node
'use strict'

// complexity-ok: cohesive single-domain module (update analysis). Large
// because it is the security gate for dependency updates, not because it is
// disorganized — every function shares the one domain. The apparent
// "duplication" with lib/semver.js is intentional defensive semantics, not
// accidental duplication: this file's parseVersionParts REJECTS pre-release
// and build metadata (a security gate never steers users toward a
// pre-release) and its compareVersions treats unparseable registry data as
// sort-last, whereas lib/semver.js targets well-formed engine floors and
// accepts pre-release cores. Do NOT deduplicate them (ADR 2026-12-01, Q.2).

// Defense Layer 8 — Update availability check.
// Read-only pre-commit helper that warns developers when dependency updates
// are available, classifies them by safety (eligible vs quarantine), and never
// installs anything automatically.
//
// Usage:
//   npm run defence:update-check            — run the check
//   npm run defence:update-check -- --force — ignore cache and rescan
//   npm run defence:update-check -- --quiet — suppress reports (safety
//     warnings about unsynced node_modules and offline fallback are still
//     shown, because silently skipping them would hide real risk);
//     --silent is a kept alias
//   npm run defence:update-check -- --offline — rely only on local cache, no network calls
//
// Each package entry lists `intermediateEligible`: versions newer than
// `wanted` and at most `latest` that already satisfy the minimum-age gate,
// sorted ascending. defence:update (Fase F.1) uses the last element as the
// preferred target instead of blindly jumping to `latest`.
//
// Before scanning the registry, the script verifies that node_modules is in
// sync with package-lock.json. If it is not, it recommends `npm ci` first.
// This prevents a developer from acting on update alerts while still running
// stale packages (e.g. after pulling another collaborator's changes).

const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

// Hardcoded time-unit conversion: 1000 ms/s * 60 s/min * 60 min/h * 24 h/day.
// This is a mathematical constant, not a project-specific threshold, so it
// intentionally stays inline rather than moving to configuration.
const MS_PER_DAY = 1000 * 60 * 60 * 24

const {
  isNodeModulesInSync,
  readLockfileHash,
  setImpls: setSyncImpls,
  resetImpls: resetSyncImpls,
} = require(path.resolve(__dirname, './lib/sync-check.js'))
const { loadConfig } = require(path.resolve(__dirname, './lib/config.js'))
const { fetchRegistryJson } = require(
  path.resolve(__dirname, './lib/registry-cache.js'),
)
const { fetchJson } = require(path.resolve(__dirname, './lib/retry-fetch.js'))
const { runWithConcurrencyLimit } = require(
  path.resolve(__dirname, './lib/concurrency.js'),
)
const { withProfile } = require(path.resolve(__dirname, './lib/profiler.js'))
const { hasQuietFlag, supportsColor, formatItem, renderSummary } = require(
  path.resolve(__dirname, './lib/formatters.js'),
)
const { validatePackument } = require(
  path.resolve(__dirname, './lib/validate-external-content.js'),
)

const config = loadConfig()
const updateConfig = config.updateCheck

// Minimum age for a new release to be considered safe to update to.
// Falls back to pkgAgeCheck.minAgeDays, then to the .npmrc min-release-age
// value (7 days in this project). Keeps all age-based defenses aligned.
const MIN_AGE_DAYS = updateConfig.minAgeDays

// How often (in days) the reminder should be shown when alwaysRemind is false.
const REMIND_EVERY_DAYS = updateConfig.remindEveryDays

// If true, the alert is shown on every run when updates exist.
const ALWAYS_REMIND = updateConfig.alwaysRemind

// Whether to include transitive dependencies in the outdated check.
const INCLUDE_TRANSITIVE = updateConfig.includeTransitive

// Network timeout for registry calls, to keep pre-commit fast.
const REGISTRY_TIMEOUT_MS = updateConfig.registryTimeoutMs

// How long cached results remain valid before a rescan is needed.
const CACHE_TTL_HOURS = updateConfig.cacheTtlHours

// Maximum response size per registry call (20 MB), mirroring check-package-age.js.
// 1024 * 1024 is the fixed bytes-per-MB conversion factor; kept inline as a
// mathematical constant, not a configurable project value.
const MAX_RESPONSE_BYTES = updateConfig.maxResponseMB * 1024 * 1024

// Maximum concurrent registry queries, mirroring check-package-age.js.
const CONCURRENCY = updateConfig.concurrency

// Historical scan tracking settings.
const HISTORY_MAX_ENTRIES = updateConfig.historyMaxEntries
const STUCK_IN_QUARANTINE_THRESHOLD = updateConfig.stuckInQuarantineThreshold
const HIGH_RELEASE_CADENCE_DAYS = updateConfig.highReleaseCadenceDays

// Maximum number of intermediate eligible versions reported per package.
// Configurable via updateCheck.maxIntermediateEligible; the default keeps
// reports readable for packages with very long release histories.
const MAX_INTERMEDIATE_ELIGIBLE = updateConfig.maxIntermediateEligible

// Local state file; never committed (see .gitignore).
const STATE_FILE = config.paths.updateCheckState

// ---------------------------------------------------------------------------
// Dependency injection hooks — exposed for tests.
// ---------------------------------------------------------------------------

let fsImpl = fs
let fetchRegistryJsonImpl = fetchRegistryJson
let fetchJsonImpl = fetchJson
let spawnSyncImpl = spawnSync
let nowImpl = () => Date.now()
let exitImpl = process.exit

function setImpls(impls) {
  if (impls.fs) fsImpl = impls.fs
  if (impls.fetchRegistryJson) fetchRegistryJsonImpl = impls.fetchRegistryJson
  if (impls.fetchJson) fetchJsonImpl = impls.fetchJson
  if (impls.spawnSync) spawnSyncImpl = impls.spawnSync
  if (impls.now) nowImpl = impls.now
  if (impls.exit) exitImpl = impls.exit
  setSyncImpls({
    fs: impls.fs,
    spawnSync: impls.spawnSync,
  })
}

function resetImpls() {
  fsImpl = fs
  fetchRegistryJsonImpl = fetchRegistryJson
  fetchJsonImpl = fetchJson
  spawnSyncImpl = spawnSync
  nowImpl = () => Date.now()
  exitImpl = process.exit
  resetSyncImpls()
}

// ---------------------------------------------------------------------------
// CLI argument parsing.
// ---------------------------------------------------------------------------

function parseCliArgs(argv = process.argv.slice(2)) {
  const isForce = argv.includes('--force')
  const isSilent = hasQuietFlag(argv)
  const isOffline = argv.includes('--offline')

  const formatArg = argv.find((arg) => arg.startsWith('--format='))
  const format = formatArg?.slice('--format='.length) ?? 'table'
  const validFormats = ['table', 'json', 'markdown']
  if (!validFormats.includes(format)) {
    throw new Error(
      `Invalid format "${format}". Use one of: ${validFormats.join(', ')}.`,
    )
  }

  return { isForce, isSilent, isOffline, format }
}

// ---------------------------------------------------------------------------
// Utility helpers.
// ---------------------------------------------------------------------------

function daysBetween(a, b) {
  return (b - a) / MS_PER_DAY
}

function readJsonSafe(filePath) {
  try {
    const content = fsImpl.readFileSync(filePath, 'utf8')
    return JSON.parse(content)
  } catch {
    return null
  }
}

function writeJson(filePath, data) {
  fsImpl.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
}

// ---------------------------------------------------------------------------
// Outdated dependency discovery.
// ---------------------------------------------------------------------------

function runNpmOutdated() {
  // Override min-release-age so the script itself decides whether an update
  // is old enough (eligible) or too recent (quarantine). Without this flag,
  // the .npmrc min-release-age setting would hide fresh updates from the
  // report before the quarantine logic could classify them.
  const args = INCLUDE_TRANSITIVE
    ? ['outdated', '--json', '--all', '--min-release-age=0']
    : ['outdated', '--json', '--min-release-age=0']
  const result = spawnSyncImpl('npm', args, {
    encoding: 'utf8',
    shell: false,
  })

  if (result.status !== 0 && result.stderr?.includes('ERR_OUTDATED')) {
    return {}
  }

  const stdout = result.stdout?.trim()
  if (!stdout) return {}

  try {
    return JSON.parse(stdout)
  } catch {
    return {}
  }
}

function determineSeverity(current, latest) {
  const currentParts = current.split('.').map(Number)
  const latestParts = latest.split('.').map(Number)

  if (latestParts[0] !== currentParts[0]) return 'major'
  if (latestParts[1] !== currentParts[1]) return 'minor'
  return 'patch'
}

// ---------------------------------------------------------------------------
// Semver helpers (native only — the project forbids new runtime dependencies).
// ---------------------------------------------------------------------------

function parseVersionParts(version) {
  // Pre-release and build metadata (e.g. "1.0.0-rc.1", "1.0.0+build") are
  // rejected on purpose: a security gate should never steer users toward a
  // pre-release, and build metadata has no semver ordering semantics.
  if (!/^\d+\.\d+\.\d+$/.test(version)) return null
  return version.split('.').map(Number)
}

function compareVersions(a, b) {
  const partsA = parseVersionParts(a)
  const partsB = parseVersionParts(b)
  // Unparseable versions sort last; this path is defensive because npm
  // registry data is external input that cannot be trusted to be well-formed.
  if (!partsA && !partsB) return 0
  if (!partsA) return 1
  if (!partsB) return -1
  for (let i = 0; i < 3; i++) {
    if (partsA[i] !== partsB[i]) return partsA[i] - partsB[i]
  }
  return 0
}

// Versions strictly newer than `wanted` and at most `latest` whose publish
// age already satisfies the minimum-age gate. `latest` itself is included when
// eligible so callers (and defence:update in Fase F.1) can treat the last
// element as the recommended target version.
function findIntermediateEligibleVersions(info, wanted, latest, referenceMs) {
  const times = info?.time ?? {}
  const candidates = []

  for (const [version, published] of Object.entries(times)) {
    // The packument time map mixes release metadata with version timestamps.
    if (version === 'created' || version === 'modified') continue
    if (parseVersionParts(version) === null) continue
    if (compareVersions(version, wanted) <= 0) continue
    if (compareVersions(version, latest) > 0) continue

    // Deprecated versions are never recommended targets, regardless of age
    // (Fase F.4.1) — the deprecation flag lives per version in the packument.
    const deprecated = info?.versions?.[version]?.deprecated
    if (typeof deprecated === 'string' && deprecated.length > 0) continue

    const publishedMs = new Date(published).getTime()
    if (Number.isNaN(publishedMs)) continue
    if (daysBetween(publishedMs, referenceMs) < MIN_AGE_DAYS) continue

    candidates.push(version)
  }

  candidates.sort(compareVersions)
  // Keep only the newest few: the cap bounds report size for packages with
  // long release histories and prevents unbounded output from external data.
  return candidates.slice(-MAX_INTERMEDIATE_ELIGIBLE)
}

// ---------------------------------------------------------------------------
// Registry interaction.
// ---------------------------------------------------------------------------

async function fetchRegistryInfo(name, inMemoryCache, metrics) {
  const cacheKey = name
  if (inMemoryCache?.has(cacheKey)) {
    metrics.registryCacheHits++
    return inMemoryCache.get(cacheKey)
  }

  const url = `https://registry.npmjs.org/${encodeURIComponent(name)}`
  const fetchOptions = {
    url,
    cacheTtlHours: CACHE_TTL_HOURS,
    maxResponseBytes: MAX_RESPONSE_BYTES,
    timeoutMs: REGISTRY_TIMEOUT_MS,
    retryMaxAttempts: updateConfig.retryMaxAttempts,
    retryInitialDelayMs: updateConfig.retryInitialDelayMs,
    retryBackoffMultiplier: updateConfig.retryBackoffMultiplier,
    retryMaxDelayMs: updateConfig.retryMaxDelayMs,
    acceptGzip: true,
  }
  let info = await fetchRegistryJsonImpl(name, null, fetchOptions)

  // Output validation (Fase AI-3.2): verify the packument shape before
  // trusting or caching it — a malformed/manipulated response must never
  // drive update classification. A validation failure may come from a
  // poisoned/stale cache entry, so the first failure triggers one forced
  // re-fetch (cache bypass) before giving up.
  try {
    validatePackument(info, name)
  } catch {
    metrics.registryCacheMisses++
    info = await fetchRegistryJsonImpl(name, null, {
      ...fetchOptions,
      force: true,
    })
    validatePackument(info, name)
  }

  metrics.registryCacheMisses++
  if (inMemoryCache) {
    inMemoryCache.set(cacheKey, info)
  }
  return info
}

function buildReleaseLinks(name, version, repositoryUrl) {
  const npmLink = `https://www.npmjs.com/package/${encodeURIComponent(name)}/v/${encodeURIComponent(version)}`
  const links = { npm: npmLink }

  if (!repositoryUrl) return links

  const match = repositoryUrl.match(/github\.com[/:]([^/]+)\/([^/\s.]+)/)
  if (!match) return links

  const [, owner, repo] = match
  const encodedVersion = encodeURIComponent(version)
  const encodedName = encodeURIComponent(name)

  // Common tag patterns in the npm ecosystem. We cannot know the exact tag
  // name used for the GitHub release, so we return the most common candidate
  // and mark the link as external / potentially-broken in the UI.
  const candidates = [
    `v${encodedVersion}`,
    encodedVersion,
    `${encodedName}@${encodedVersion}`,
    `${encodedName}@v${encodedVersion}`,
  ]

  links.release = `https://github.com/${owner}/${repo}/releases/tag/${candidates[0]}`
  links.releaseCandidates = candidates.map(
    (c) => `https://github.com/${owner}/${repo}/releases/tag/${c}`,
  )

  return links
}

async function fetchWeeklyDownloads(name) {
  try {
    const url = `https://api.npmjs.org/downloads/point/last-week/${encodeURIComponent(name)}`
    const data = await fetchJsonImpl(url, {
      timeoutMs: REGISTRY_TIMEOUT_MS,
      retryMaxAttempts: 1,
      acceptGzip: true,
    })
    return typeof data.downloads === 'number' ? data.downloads : null
  } catch {
    return null
  }
}

function extractVersionMetadata(info, version) {
  const versionInfo = info.versions?.[version]
  const isDeprecated =
    typeof versionInfo?.deprecated === 'string' &&
    versionInfo.deprecated.length > 0
  const maintainers = versionInfo?.maintainers ?? info.maintainers ?? []
  return {
    isDeprecated,
    maintainerCount: Array.isArray(maintainers) ? maintainers.length : null,
  }
}

async function classifyUpdate(name, data, inMemoryCache, metrics) {
  const current = data.current
  const wanted = data.wanted
  const latest = data.latest

  try {
    const info = await fetchRegistryInfo(name, inMemoryCache, metrics)
    const published = info.time?.[latest]
    if (!published) {
      throw new Error('no publish date in registry')
    }

    const publishedDate = new Date(published)
    if (Number.isNaN(publishedDate.getTime())) {
      throw new Error('unparseable publish date')
    }

    const daysOld = daysBetween(publishedDate.getTime(), nowImpl())
    const metadata = extractVersionMetadata(info, latest)
    const weeklyDownloads = await fetchWeeklyDownloads(name)
    const intermediateEligible = findIntermediateEligibleVersions(
      info,
      wanted,
      latest,
      nowImpl(),
    )

    const entry = {
      name,
      current,
      wanted,
      latest,
      daysOld,
      severity: determineSeverity(current, latest),
      intermediateEligible,
      links: buildReleaseLinks(name, latest, info.repository?.url),
      metadata: {
        isDeprecated: metadata.isDeprecated,
        maintainerCount: metadata.maintainerCount,
        weeklyDownloads,
      },
    }

    if (daysOld >= MIN_AGE_DAYS) {
      return { eligible: entry, quarantine: null }
    }

    return {
      eligible: null,
      quarantine: { ...entry, reason: 'too recent' },
    }
  } catch (err) {
    return {
      eligible: null,
      quarantine: {
        name,
        current,
        wanted,
        latest,
        daysOld: null,
        severity: determineSeverity(current, latest),
        // Without packument data there is no way to discover intermediates.
        intermediateEligible: [],
        reason: `registry lookup failed: ${err.message}`,
        links: buildReleaseLinks(name, latest, null),
      },
    }
  }
}

// ---------------------------------------------------------------------------
// Cache / reminder logic.
// ---------------------------------------------------------------------------

function loadState() {
  return readJsonSafe(STATE_FILE)
}

// State-file schema version (Fase AI-2.7.4). Bump when the shape changes in a
// way readers must not silently misinterpret; readers warn when the file is
// newer than what they understand.
const STATE_SCHEMA_VERSION = 1

function saveState(state) {
  writeJson(STATE_FILE, { schemaVersion: STATE_SCHEMA_VERSION, ...state })
}

// ---------------------------------------------------------------------------
// Historical scan tracking.
// ---------------------------------------------------------------------------

function buildHistoryEntry(state) {
  return {
    scannedAt: state.lastScan,
    lockfileHash: state.installedLockfileHash,
    eligible: state.eligible.map((item) => ({
      name: item.name,
      current: item.current,
      latest: item.latest,
      severity: item.severity,
      daysOld: item.daysOld,
    })),
    quarantine: state.quarantine.map((item) => ({
      name: item.name,
      current: item.current,
      latest: item.latest,
      severity: item.severity,
      reason: item.reason,
    })),
  }
}

function appendHistory(state) {
  const entry = buildHistoryEntry(state)
  const history = state.history ?? []
  history.push(entry)
  while (history.length > HISTORY_MAX_ENTRIES) {
    history.shift()
  }
  state.history = history
  return state
}

function isStuckInQuarantine(history, name) {
  let consecutive = 0
  for (const entry of history.slice().reverse()) {
    const inQuarantine = entry.quarantine?.some((item) => item.name === name)
    const anywhere =
      inQuarantine || entry.eligible?.some((item) => item.name === name)
    if (inQuarantine) {
      consecutive++
    } else if (anywhere) {
      break
    }
  }
  return consecutive >= STUCK_IN_QUARANTINE_THRESHOLD
}

function calculateReleaseCadence(history, name) {
  const appearances = []
  for (const entry of history) {
    const found =
      entry.eligible?.find((item) => item.name === name) ??
      entry.quarantine?.find((item) => item.name === name)
    if (found) {
      appearances.push(new Date(entry.scannedAt).getTime())
    }
  }
  if (appearances.length < 2) return null
  let totalDays = 0
  for (let i = 1; i < appearances.length; i++) {
    totalDays += daysBetween(appearances[i - 1], appearances[i])
  }
  return totalDays / (appearances.length - 1)
}

// ---------------------------------------------------------------------------
// Confidence score.
// ---------------------------------------------------------------------------

function calculateConfidence(entry, history) {
  const { daysOld, severity } = entry

  const scoring = updateConfig.scoringRules

  // Age contributes up to a configurable number of points. Older releases are safer.
  const agePoints = Math.min(
    scoring.agePointsMax,
    Math.floor((daysOld ?? 0) / scoring.agePointsStepDays) *
      scoring.agePointsStep,
  )

  // Semver severity contributes a configurable number of points.
  const severityPoints =
    severity === 'patch'
      ? scoring.severityPointsPatch
      : severity === 'minor'
        ? scoring.severityPointsMinor
        : scoring.severityPointsMajor

  // Release cadence can reduce the score by a configurable number of points.
  const cadence = calculateReleaseCadence(history, entry.name)
  let cadencePenalty = 0
  if (cadence !== null && cadence < HIGH_RELEASE_CADENCE_DAYS) {
    cadencePenalty = Math.min(
      scoring.cadencePenaltyMax,
      Math.floor(
        (HIGH_RELEASE_CADENCE_DAYS - cadence) / scoring.cadencePenaltyUnitDays,
      ) * scoring.cadencePenaltyUnit,
    )
  }

  // Package metadata risk signals.
  const metadata = entry.metadata ?? {}
  let metadataPenalty = 0
  if (metadata.isDeprecated) {
    metadataPenalty += scoring.deprecatedPenalty
  }
  if (
    metadata.maintainerCount !== null &&
    metadata.maintainerCount < scoring.maintainerPenaltyThreshold
  ) {
    metadataPenalty += scoring.maintainerPenalty
  }
  if (
    metadata.weeklyDownloads !== null &&
    metadata.weeklyDownloads < scoring.downloadsPenaltyThreshold
  ) {
    metadataPenalty += scoring.downloadsPenalty
  }

  const score = Math.max(
    0,
    agePoints + severityPoints - cadencePenalty - metadataPenalty,
  )

  let label
  if (score >= scoring.scoreRecommendedMin) {
    label = 'recommended'
  } else if (score >= scoring.scoreReviewRequiredMin) {
    label = 'review required'
  } else {
    label = 'high risk'
  }

  return { score, label }
}

function enrichEligibleWithConfidence(eligible, history) {
  return eligible.map((item) => {
    const { score, label } = calculateConfidence(item, history ?? [])
    return { ...item, confidence: score, confidenceLabel: label }
  })
}

function findStuckInQuarantine(state) {
  const history = state.history ?? []
  const stuck = new Set()
  for (const item of state.quarantine) {
    if (isStuckInQuarantine(history, item.name)) {
      stuck.add(item.name)
    }
  }
  return Array.from(stuck).sort()
}

function isCacheValid(state) {
  if (!state?.lastScan) return false
  if (state.installedLockfileHash !== readLockfileHash()) return false
  const ttlMs = CACHE_TTL_HOURS * 60 * 60 * 1000
  return nowImpl() - new Date(state.lastScan).getTime() < ttlMs
}

function shouldRemind(state) {
  if (ALWAYS_REMIND) return true
  if (!state?.lastReminder) return true
  const daysSinceReminder = daysBetween(
    new Date(state.lastReminder).getTime(),
    nowImpl(),
  )
  return daysSinceReminder >= REMIND_EVERY_DAYS
}

// ---------------------------------------------------------------------------
// Output formatting.
// ---------------------------------------------------------------------------

function formatDays(daysOld) {
  if (daysOld === null || daysOld === undefined) return ''
  return `(released ${Math.floor(daysOld)} days ago)`
}

// Renders the eligible intermediate versions of an entry, or null when the
// entry predates the field or no intermediate passed the age gate.
function formatIntermediateEligible(item) {
  const versions = item.intermediateEligible ?? []
  if (versions.length === 0) return null
  return versions.join(', ')
}

// Safety diagnostics go to stderr on purpose: stdout carries the report
// (which may be machine-parsed with --format=json), so warnings must never
// pollute it. This also keeps them visible when --silent suppresses reports.
function printSyncWarning(reason) {
  console.error(
    '\n⚠️  Installed dependencies are out of sync with package-lock.json.',
  )
  if (reason) console.error(`   Reason: ${reason}`)
  console.error('   Run the following command before checking for new updates:')
  console.error('     npm ci')
  console.error()
}

function formatJsonReport(state) {
  return JSON.stringify(state, null, 2)
}

function formatMarkdownReport(state) {
  const lines = ['# Dependency Update Report\n']
  lines.push(`*Generated at ${state.lastScan}*\n`)

  if (state.eligible.length > 0) {
    lines.push('## Eligible for update\n')
    lines.push(
      '| Package | Current | Latest | Severity | Age | Confidence | Eligible versions |',
    )
    lines.push('|---|---|---|---|---|---|---|')
    for (const item of state.eligible) {
      const age =
        item.daysOld !== null ? `${Math.floor(item.daysOld)} days` : '—'
      const confidence = `${item.confidenceLabel} (${item.confidence})`
      const intermediates = formatIntermediateEligible(item) ?? '—'
      lines.push(
        `| ${item.name} | ${item.current} | ${item.latest} | ${item.severity} | ${age} | ${confidence} | ${intermediates} |`,
      )
    }
    lines.push('')
  }

  if (state.quarantine.length > 0) {
    lines.push('## Quarantine\n')
    lines.push(
      '| Package | Current | Latest | Severity | Reason | Eligible versions |',
    )
    lines.push('|---|---|---|---|---|---|')
    for (const item of state.quarantine) {
      const reason = item.reason ?? formatDays(item.daysOld) ?? '—'
      const intermediates = formatIntermediateEligible(item) ?? '—'
      lines.push(
        `| ${item.name} | ${item.current} | ${item.latest} | ${item.severity} | ${reason} | ${intermediates} |`,
      )
    }
    lines.push('')
  }

  const stuck = findStuckInQuarantine(state)
  if (stuck.length > 0) {
    lines.push('## Stuck in quarantine\n')
    lines.push(
      `These packages have been in quarantine for at least ${STUCK_IN_QUARANTINE_THRESHOLD} consecutive scans:`,
    )
    for (const name of stuck) {
      lines.push(`- ${name}`)
    }
    lines.push('')
  }

  if (state.eligible.length === 0 && state.quarantine.length === 0) {
    lines.push('No dependency updates available.\n')
  }

  lines.push('Run the command below to review and apply updates safely:')
  lines.push('```bash')
  lines.push('npm run defence:update')
  lines.push('```')
  lines.push('')

  return lines.join('\n')
}

function printReport(state, format) {
  if (format === 'json') {
    console.log(formatJsonReport(state))
    return
  }

  if (format === 'markdown') {
    console.log(formatMarkdownReport(state))
    return
  }

  // Default table format.
  const { eligible, quarantine } = state
  const hasItems = eligible.length > 0 || quarantine.length > 0
  const color = supportsColor()

  if (!hasItems) {
    console.log(formatItem('pass', 'no dependency updates found', { color }))
    console.log(renderSummary({ passed: 1, color }))
    return
  }

  console.log('\n⚠️  Dependency updates available:')
  console.log('   (This script never modifies dependencies automatically.)')

  if (eligible.length > 0) {
    console.log(`\n   Eligible for update (age >= ${MIN_AGE_DAYS} days):`)
    for (const item of eligible) {
      console.log(
        `     ${item.name}  ${item.current} → ${item.latest} [${item.severity}] ${formatDays(item.daysOld)} — ${item.confidenceLabel} (${item.confidence})`,
      )
      const intermediates = formatIntermediateEligible(item)
      if (intermediates) {
        console.log(`       eligible versions: ${intermediates}`)
      }
      if (item.links?.npm) console.log(`       npm:     ${item.links.npm}`)
      if (item.links?.release) {
        console.log(`       release: ${item.links.release}`)
      }
    }
  }

  if (quarantine.length > 0) {
    console.log(`\n   In quarantine (too recent or unsafe to update):`)
    for (const item of quarantine) {
      const suffix =
        item.daysOld !== null ? formatDays(item.daysOld) : `(${item.reason})`
      console.log(
        `     ${item.name}  ${item.current} → ${item.latest} [${item.severity}] ${suffix}`,
      )
      // Intermediates matter most in quarantine: they are the safe stepping
      // stones while latest is still too recent.
      const intermediates = formatIntermediateEligible(item)
      if (intermediates) {
        console.log(`       eligible versions: ${intermediates}`)
      }
      if (item.links?.npm) console.log(`       npm:     ${item.links.npm}`)
      if (item.links?.release) {
        console.log(`       release: ${item.links.release}`)
      }
    }
  }

  const stuck = findStuckInQuarantine(state)
  if (stuck.length > 0) {
    console.log('\n   Stuck in quarantine (review recommended):')
    for (const name of stuck) {
      console.log(`     ${name}`)
    }
  }

  console.log(
    renderSummary({
      warned: eligible.length,
      skipped: quarantine.length,
      next: 'npm run defence:update — review and apply updates safely',
      color,
    }),
  )
}

// ---------------------------------------------------------------------------
// Main entry point.
// ---------------------------------------------------------------------------

async function main(argv = process.argv.slice(2)) {
  const { isForce, isSilent, isOffline, format } = parseCliArgs(argv)
  const currentLockfileHash = readLockfileHash()

  return withProfile(
    'check-updates',
    async (profileMetrics) => {
      // Step 1: local sync check.
      const sync = isNodeModulesInSync()
      if (!sync.inSync) {
        // Maintainer decision (Fase F.0): sync warnings are safety-critical
        // information, not progress noise, so they are shown even when
        // --silent is active. --silent suppresses reports, never warnings.
        printSyncWarning(sync.reason)
        const state = loadState() ?? {}
        state.lastScan = new Date(nowImpl()).toISOString()
        state.installedLockfileHash = currentLockfileHash
        state.eligible = []
        state.quarantine = []
        saveState(state)
        return 0
      }

      // Step 2: load cache or rescan.
      let state = loadState()

      if (isForce || !state || !isCacheValid(state)) {
        if (isOffline) {
          if (!state) {
            // Maintainer decision (Fase F.0): offline fallback messages are
            // always shown, even with --silent, because silently producing no
            // output would look like "no updates found" — a false negative.
            // They go to stderr so machine-readable stdout stays clean.
            console.error(
              '\nℹ️  Update check is offline and no cached scan was found.',
            )
            console.error('   Connect to the network or run without --offline.')
            console.error()
            return 0
          }
          // In offline mode, use the existing cache even if TTL expired.
          console.error(
            '\nℹ️  Update check is offline; using the last cached scan.',
          )
          console.error()
        } else {
          const outdated = runNpmOutdated()
          const entries = Object.entries(outdated)

          // In-memory packument cache shared across all dependency lookups in this
          // run. This prevents duplicate registry fetches when the same package is
          // referenced multiple times (e.g. direct + transitive) and complements the
          // disk-backed cache in registry-cache.js.
          const inMemoryCache = new Map()
          const metrics = { registryCacheHits: 0, registryCacheMisses: 0 }

          const results = await runWithConcurrencyLimit(
            entries.map(
              ([name, data]) =>
                () =>
                  classifyUpdate(name, data, inMemoryCache, metrics),
            ),
            CONCURRENCY,
          )

          const eligible = []
          const quarantine = []

          for (const result of results) {
            if (result.status === 'rejected') continue
            if (result.value.eligible) eligible.push(result.value.eligible)
            if (result.value.quarantine)
              quarantine.push(result.value.quarantine)
          }

          const stats = require(
            path.resolve(__dirname, './lib/registry-cache.js'),
          ).getStats()
          profileMetrics.networkCalls = stats.cacheMisses
          profileMetrics.cacheHits = stats.cacheHits

          state = {
            lastScan: new Date(nowImpl()).toISOString(),
            lastReminder: null,
            installedLockfileHash: currentLockfileHash,
            eligible: enrichEligibleWithConfidence(eligible, state?.history),
            quarantine,
            history: state?.history ?? [],
            metrics,
          }
          appendHistory(state)
          saveState(state)
        }
      }

      // Ensure cached state carries the new fields even if it predates them.
      state.history = state.history ?? []
      state.eligible = enrichEligibleWithConfidence(
        state.eligible,
        state.history,
      )

      // Step 3: show reminder if needed.
      const hasItems = state.eligible.length > 0 || state.quarantine.length > 0
      if (hasItems || format !== 'table') {
        // JSON/Markdown formatters always produce output (unless silent).
        // Table output respects the reminder interval.
        const shouldShow =
          format !== 'table' ||
          shouldRemind(state) ||
          state.eligible.length + state.quarantine.length === 0
        if (!isSilent && shouldShow) {
          printReport(state, format)
          state.lastReminder = new Date(nowImpl()).toISOString()
          saveState(state)
        }
      }

      return 0
    },
    { profilePath: path.resolve(__dirname, '..', '.defence-profile.json') },
  )
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`\nUpdate check failed: ${err.message}`)
    exitImpl(1)
  })
}

module.exports = {
  main,
  setImpls,
  resetImpls,
  appendHistory,
  isStuckInQuarantine,
  calculateReleaseCadence,
  calculateConfidence,
  fetchRegistryInfo,
  classifyUpdate,
  findIntermediateEligibleVersions,
}
