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
  detectTechnologies,
  buildInstruction,
  upsertManaged,
  main,
} = require('./ai-infra-discovery.js')
const SCRIPT_PATH = path.resolve(__dirname, './ai-infra-discovery.js')

function makeTempProject(files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-discovery-'))
  for (const [rel, content] of Object.entries(files)) {
    const dest = path.join(dir, rel)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, content)
  }
  return dir
}

function cleanup(dir) {
  fs.rmSync(dir, { recursive: true, force: true })
}

describe('ai-infra-discovery', () => {
  test('parseArgs defaults to cwd and dryRun false', () => {
    assert.deepEqual(parseArgs([]), { target: '.', dryRun: false })
    assert.deepEqual(parseArgs(['/x', '--dry-run']), {
      target: '/x',
      dryRun: true,
    })
  })

  test('detectTechnologies requires evidence, not a bare extension guess', () => {
    // A lone .astro file without astro.config.* is still evidence — but a
    // technology with no config AND no source file must not be detected.
    const dir = makeTempProject({ 'package.json': '{}' })
    try {
      const { detected } = detectTechnologies(dir)
      const ids = detected.map((d) => d.id)
      assert.ok(ids.includes('javascript')) // package.json + no .js yet: config evidence
      assert.ok(!ids.includes('astro'))
      assert.ok(!ids.includes('typescript'))
    } finally {
      cleanup(dir)
    }
  })

  test('detectTechnologies finds TypeScript and Astro from configs', () => {
    const dir = makeTempProject({
      'package.json': '{}',
      'tsconfig.json': '{}',
      'astro.config.mjs': 'export default {}',
      'src/pages/index.astro': '<html></html>',
    })
    try {
      const { detected } = detectTechnologies(dir)
      const ids = detected.map((d) => d.id)
      assert.ok(ids.includes('typescript'))
      assert.ok(ids.includes('astro'))
      assert.ok(ids.includes('javascript'))
    } finally {
      cleanup(dir)
    }
  })

  test('buildInstruction wraps the body in MANAGED markers with the applyTo glob', () => {
    const tech = {
      id: 'javascript',
      title: 'JavaScript (Node)',
      applyTo: '**/*.{js}',
      body: 'the body',
    }
    const out = buildInstruction(tech)
    assert.ok(out.includes('<!-- BEGIN MANAGED: ai-infra-discovery -->'))
    assert.ok(out.includes('<!-- END MANAGED -->'))
    assert.ok(out.includes('Applies to: `**/*.{js}`'))
    assert.ok(out.includes('the body'))
  })

  test('upsertManaged refreshes only the managed block and preserves adopter notes', () => {
    const existing = [
      '# My header',
      '',
      'Adopter note that must survive.',
      '',
      '<!-- BEGIN MANAGED: ai-infra-discovery -->',
      'old generated content',
      '<!-- END MANAGED -->',
      '',
      'Trailing adopter note.',
      '',
    ].join('\n')
    const generated = [
      '# New header (regenerated)',
      '',
      '<!-- BEGIN MANAGED: ai-infra-discovery -->',
      'new generated content',
      '<!-- END MANAGED -->',
      '',
    ].join('\n')
    const { content, action } = upsertManaged(existing, generated)
    assert.equal(action, 'updated (MANAGED block)')
    assert.ok(content.includes('new generated content'))
    assert.ok(content.includes('Adopter note that must survive.'))
    assert.ok(content.includes('Trailing adopter note.'))
  })

  test('upsertManaged preserves a file without MANAGED markers untouched', () => {
    const existing = '# Fully adopter-written file\n'
    const { content, action } = upsertManaged(existing, 'whatever')
    assert.equal(action, 'preserved (no MANAGED block)')
    assert.equal(content, existing)
  })

  test('main generates instructions for the detected stack and reports gaps', () => {
    const dir = makeTempProject({
      'package.json': '{}',
      'src/index.js': 'console.log(1)\n',
    })
    try {
      assert.equal(main([dir]), 0)
      const dest = path.join(
        dir,
        '.github/instructions/code-quality.javascript.instructions.md',
      )
      assert.ok(fs.existsSync(dest))
      const content = fs.readFileSync(dest, 'utf8')
      assert.ok(content.includes('BEGIN MANAGED'))
    } finally {
      cleanup(dir)
    }
  })

  test('main --dry-run writes nothing', () => {
    const dir = makeTempProject({ 'package.json': '{}' })
    try {
      assert.equal(main([dir, '--dry-run']), 0)
      assert.ok(!fs.existsSync(path.join(dir, '.github')))
    } finally {
      cleanup(dir)
    }
  })

  test('main reports a full gap list for a bare project and none for a complete one', () => {
    const bare = makeTempProject({ 'package.json': '{}' })
    const complete = makeTempProject({
      'package.json': '{}',
      'src/index.js': 'console.log(1)\n',
      '.github/copilot-instructions.md': '# x\n',
      '.github/skills/context-recovery/SKILL.md':
        '---\nname: context-recovery\n---\n',
      '.github/skills/self-review/SKILL.md': '---\nname: self-review\n---\n',
      '.github/hooks/scripts/enforce-security.sh': '#!/usr/bin/env bash\n',
      '.github/hooks/scripts/enforce-write-paths.sh': '#!/usr/bin/env bash\n',
    })
    try {
      const bareOut = captureStdout(() => main([bare]))
      assert.ok(bareOut.includes('missing always-on instructions'))
      const completeOut = captureStdout(() => main([complete]))
      assert.ok(completeOut.includes('no gaps'))
    } finally {
      cleanup(bare)
      cleanup(complete)
    }
  })

  test('CLI exits 1 for a missing directory and 0 for --help', () => {
    const res = spawnSync(
      process.execPath,
      [SCRIPT_PATH, '/definitely/not/real'],
      {
        encoding: 'utf8',
      },
    )
    assert.equal(res.status, 1)
    const help = spawnSync(process.execPath, [SCRIPT_PATH, '--help'], {
      encoding: 'utf8',
    })
    assert.equal(help.status, 0)
  })
})

function captureStdout(fn) {
  const out = []
  const original = console.log
  console.log = (...args) => out.push(args.join(' '))
  try {
    fn()
  } finally {
    console.log = original
  }
  return out.join('\n')
}
