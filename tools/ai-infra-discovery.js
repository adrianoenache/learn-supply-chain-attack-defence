#!/usr/bin/env node
'use strict'

// Discovers a project's technologies and generates (or updates) the
// per-technology code-quality instructions, plus a consultive report of the
// AI-infra gaps for that stack. This is the Fase M.3.2 deliverable: the AI
// layer learns from the project instead of shipping a static bundle.
//
// The discovery logic is the one proven by the generate-quality-instructions
// skill (evidence required — config + source file — never a bare extension).
// The generation reuses the MANAGED-block convention: re-runs refresh only
// the generated block and never touch adopter-written content.
//
// Usage:
//   node ./tools/ai-infra-discovery.js [path-to-project] [--dry-run]
//
// The tool never installs anything and never suggests it silently — the gap
// report is consultive: each suggestion names why it fits the detected stack.

const fs = require('node:fs')
const path = require('node:path')

const { supportsColor, formatItem, formatSection, renderSummary } = require(
  path.resolve(__dirname, './lib/formatters.js'),
)

const MANAGED_BEGIN = '<!-- BEGIN MANAGED: ai-infra-discovery -->'
const MANAGED_END = '<!-- END MANAGED -->'

// The detection table (proven by generate-quality-instructions). Every entry
// requires evidence: a config file AND/OR a source extension present in the
// tree. `instructionBody` is the calibrated, technology-specific guidance in
// the controlled style (imperative, one rule per sentence).
const TECHNOLOGIES = [
  {
    id: 'javascript',
    title: 'JavaScript (Node)',
    applyTo: '**/*.{js,mjs,cjs,jsx}',
    detect: { configs: ['package.json'], extensions: ['.js', '.mjs', '.cjs'] },
    body: `The rubric's five axes, specialized for Node.js:

- **Structure/size** — one responsibility per module. Bound every function
  and file; when a second consumer exists, extract shared logic to a shared
  module.
- **Clarity** — names state intent. No dead exports. Comments explain *why*,
  never restate the line.
- **Correctness/failure** — handle async errors explicitly: no unhandled
  promise rejections, no empty \`catch\`. Bound every repeating path (timeout,
  iteration cap, or early return). Error messages say what failed, on which
  resource, and which command to run next.
- **Output** — structured reports go through the project's formatter;
  interactive prompts and dry-run narration use the console directly.
  Libraries return, never print.
- **Security** — treat all input as untrusted (files, network payloads, env,
  LLM output): validate the shape before you trust it. No secrets as
  literals — documented fake placeholders only.
- **Testability** — ship new behavior with a test that fails without it
  (revert-and-retest). Prefer dependency injection over monkey-patching.
  Keep fixtures deterministic, with hardcoded values justified inline.`,
  },
  {
    id: 'typescript',
    title: 'TypeScript',
    applyTo: '**/*.{ts,tsx}',
    detect: { configs: ['tsconfig.json'], extensions: ['.ts', '.tsx'] },
    body: `The rubric's five axes, specialized for TypeScript:

- **Structure/size** — one responsibility per module. Prefer discriminated
  unions over boolean flags. Keep functions and types within the project's
  complexity budget.
- **Clarity** — names state intent. No \`any\` without an inline justification
  comment. Use type imports (\`import type\`) for type-only references.
- **Correctness/failure** — no unhandled promise rejections. Bound every
  repeating path. Validate external data at the boundary before you trust it.
- **Output** — structured reports go through the project's formatter;
  libraries return, never print.
- **Security** — treat all input as untrusted; validate the shape with the
  type system plus runtime checks at the boundary. No secrets as literals.
- **Testability** — ship new behavior with a test that fails without it.
  Keep fixtures deterministic.`,
  },
  {
    id: 'shell',
    title: 'Shell (hooks and scripts)',
    applyTo: '**/*.sh',
    detect: { configs: [], extensions: ['.sh'], dirs: ['.husky'] },
    body: `The rubric's five axes, specialized for shell:

- **Structure/size** — one clear purpose per script; move reusable helpers
  to a shared script and \`source\` it. Keep functions readable on one screen.
- **Clarity** — quote every variable (\`"$VAR"\`, never bare \`$VAR\`); use
  \`printf '%s'\`, not word-splitting \`echo\`; no dead code paths.
- **Correctness/failure** — start with \`#!/usr/bin/env bash\` and
  \`set -euo pipefail\` (or document why one flag is omitted). Give every loop
  and retry a visible bound. Never swallow errors silently; use explicit
  \`|| { … }\` handling and tell the caller what failed.
- **Security** — never \`echo\` secrets, tokens, or keys. Parse JSON with a
  real parser, not \`sed\`/\`awk\`. Treat hook input and file contents as
  untrusted.
- **Testability** — hook scripts have a sibling test that runs the script
  with fixtures, including a case that makes it deny/fail on purpose
  (gates-prove-they-check). Deterministic output: no dependence on machine
  state unless injected.`,
  },
  {
    id: 'astro',
    title: 'Astro',
    applyTo: '**/*.astro',
    detect: {
      configs: ['astro.config.mjs', 'astro.config.ts'],
      extensions: ['.astro'],
    },
    body: `The rubric's five axes, specialized for Astro:

- **Structure/size** — respect island boundaries: keep client-side JS minimal
  and scoped to the component that needs it. Keep frontmatter (the server
  block) free of side effects beyond data fetching.
- **Clarity** — name components for their role (atom/molecule/organism when
  the project uses atomic design). Keep frontmatter hygiene: imports at the
  top, logic before markup.
- **Correctness/failure** — validate content-collection schemas with Zod at
  build time; never trust frontmatter shape without a schema.
- **Output** — render accessibly: semantic HTML, alt text, focus order.
- **Security** — treat all input as untrusted; never inject unsanitized
  content into the page.
- **Testability** — keep components testable in isolation; deterministic
  fixtures.`,
  },
]

// The known AI-infra pieces a stack may want, for the consultive gap report.
// `relevantFor` lists technology ids; an empty list means always relevant.
const INFRA_PIECES = [
  {
    path: '.github/copilot-instructions.md',
    kind: 'always-on instructions',
    relevantFor: [],
    why: 'every chat request reads it',
  },
  {
    path: '.github/skills/context-recovery/SKILL.md',
    kind: 'skill',
    relevantFor: [],
    why: 'session continuity across breaks',
  },
  {
    path: '.github/skills/self-review/SKILL.md',
    kind: 'skill',
    relevantFor: [],
    why: 'mistakes become recorded lessons',
  },
  {
    path: '.github/hooks/scripts/enforce-security.sh',
    kind: 'hook',
    relevantFor: [],
    why: 'blocks dangerous commands at dispatch',
  },
  {
    path: '.github/hooks/scripts/enforce-write-paths.sh',
    kind: 'hook',
    relevantFor: [],
    why: 'blocks writes to secrets/.git/out-of-scope paths',
  },
]

function parseArgs(argv) {
  const target = argv.find((a) => !a.startsWith('-'))
  return { target: target ?? '.', dryRun: argv.includes('--dry-run') }
}

function showUsage() {
  console.log('Usage:')
  console.log(
    '  node ./tools/ai-infra-discovery.js [path-to-project] [--dry-run]',
  )
  console.log()
  console.log('Discovers the project technologies, generates the calibrated')
  console.log('code-quality instructions (MANAGED-block), and reports the')
  console.log('AI-infra gaps for the detected stack. Consultive: it never')
  console.log('installs anything.')
}

// A technology is detected only with evidence: a config file, a source
// extension in the tree, or a directory marker — never a guess.
function fileExists(root, rel) {
  return fs.existsSync(path.join(root, rel))
}

function hasExtension(root, extensions) {
  let found = false
  const walk = (dir, depth) => {
    if (found || depth > 3) return
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (found) return
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name.startsWith('.git'))
          continue
        walk(path.join(dir, entry.name), depth + 1)
      } else if (extensions.includes(path.extname(entry.name))) {
        found = true
        return
      }
    }
  }
  walk(root, 0)
  return found
}

function detectTechnologies(root) {
  const detected = []
  const gaps = []
  for (const tech of TECHNOLOGIES) {
    const configHit = (tech.detect.configs ?? []).some((c) =>
      fileExists(root, c),
    )
    const extHit = hasExtension(root, tech.detect.extensions ?? [])
    const dirHit = (tech.detect.dirs ?? []).some((d) => fileExists(root, d))
    if (configHit || extHit || dirHit) {
      detected.push(tech)
    }
  }
  return { detected, gaps }
}

function buildInstruction(tech) {
  return `# ${tech.title} Code Quality Instructions

These instructions apply when writing or modifying ${tech.title} in this project.

Applies to: \`${tech.applyTo}\`

${MANAGED_BEGIN}
Generated by \`ai-infra-discovery\` from the \`code-quality-standards\`
rubric — re-run the tool to refresh this block. Do not edit inside the
markers; add project-specific notes outside them.

## Calibrated for ${tech.title}

${tech.body}
${MANAGED_END}
`
}

// Refresh the MANAGED block in an existing file, or write a new one. Content
// outside the markers is the adopter's and is preserved.
function upsertManaged(existing, generated) {
  if (existing === null) return { content: generated, action: 'created' }
  const begin = existing.indexOf(MANAGED_BEGIN)
  const end = existing.indexOf(MANAGED_END)
  if (begin === -1 || end === -1) {
    return { content: existing, action: 'preserved (no MANAGED block)' }
  }
  const genBegin = generated.indexOf(MANAGED_BEGIN)
  const genEnd = generated.indexOf(MANAGED_END)
  const newBlock = generated.slice(genBegin, genEnd + MANAGED_END.length)
  const updated =
    existing.slice(0, begin) +
    newBlock +
    existing.slice(end + MANAGED_END.length)
  return {
    content: updated,
    action: updated === existing ? 'up to date' : 'updated (MANAGED block)',
  }
}

function main(argv = process.argv.slice(2)) {
  const { target, dryRun } = parseArgs(argv)
  const color = supportsColor()

  if (argv.includes('--help') || argv.includes('-h')) {
    showUsage()
    return 0
  }

  const root = path.resolve(target)
  if (!fs.existsSync(root)) {
    console.error(`Error: project directory does not exist: ${root}`)
    return 1
  }

  console.log(`${dryRun ? '[dry-run] ' : ''}AI infra discovery in ${root}\n`)

  // Step 1 — technology discovery.
  console.log(formatSection('Technologies detected'))
  const { detected } = detectTechnologies(root)
  if (detected.length === 0) {
    console.log(
      formatItem(
        'skip',
        'no recognized technology found (nothing to calibrate)',
        { color },
      ),
    )
  }
  for (const tech of detected) {
    console.log(
      formatItem('pass', `${tech.title} — applies to ${tech.applyTo}`, {
        color,
      }),
    )
  }

  // Step 2 — generate/refresh the calibrated instructions.
  console.log(formatSection('Code-quality instructions'))
  const instructionsDir = path.join(root, '.github', 'instructions')
  const actions = []
  for (const tech of detected) {
    const rel = `.github/instructions/code-quality.${tech.id}.instructions.md`
    const dest = path.join(
      instructionsDir,
      `code-quality.${tech.id}.instructions.md`,
    )
    const existing = fs.existsSync(dest) ? fs.readFileSync(dest, 'utf8') : null
    const { content, action } = upsertManaged(existing, buildInstruction(tech))
    actions.push(`  ${action}: ${rel}`)
    if (
      !dryRun &&
      action !== 'preserved (no MANAGED block)' &&
      action !== 'up to date'
    ) {
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      fs.writeFileSync(dest, content)
    }
  }
  for (const a of actions) console.log(a)

  // Step 3 — consultive gap report (never installs).
  console.log(formatSection('AI-infra gaps for this stack'))
  let gapCount = 0
  for (const piece of INFRA_PIECES) {
    if (
      piece.relevantFor.length > 0 &&
      !piece.relevantFor.some((t) => detected.some((d) => d.id === t))
    ) {
      continue
    }
    if (!fileExists(root, piece.path)) {
      console.log(
        formatItem(
          'fail',
          `missing ${piece.kind}: ${piece.path} — ${piece.why}`,
          { color },
        ),
      )
      gapCount++
    }
  }
  if (gapCount === 0) {
    console.log(
      formatItem('pass', 'no gaps — the AI infra covers the detected stack', {
        color,
      }),
    )
  } else {
    console.log(
      `\n  Consultive report — nothing was installed. To close the gaps, run:` +
        `\n  node ./tools/scaffold-ai-infra.js ${root}`,
    )
  }

  console.log(
    renderSummary({
      passed: detected.length,
      failed: gapCount,
      color,
    }),
  )
  if (dryRun) {
    console.log(
      'This was a dry run. Remove --dry-run to write the instructions.',
    )
  }
  return 0
}

if (require.main === module) {
  process.exit(main())
}

module.exports = {
  parseArgs,
  detectTechnologies,
  buildInstruction,
  upsertManaged,
  main,
}
