# Project-Wide Instructions

These instructions apply to every chat request in this workspace.

## Security-First Mindset

This repository teaches and applies defense-in-depth against npm supply-chain attacks. Every change must preserve or strengthen the existing security gates. Never bypass age checks, signature audits, vulnerability audits, license checks, or pre-commit hooks.

## Required Validation Commands

After editing or creating any code file, run before declaring the task complete (fix failures at the root cause):

- `npm run lint`
- `npm test`
- `npm run defence:check-md-links` (if markdown files changed)

Run `npm run lint:fix` on created/edited files BEFORE staging them — the pre-commit formatter blocks otherwise (recurred 3×; lessons 2026-12-01/2026-12-05).

## Dependency Policy

Never add a dependency with `npm install <pkg>` directly; always use `npm run defence:add -- pkg@x.y.z`, which enforces the age, signature, vulnerability, and license gates.

## Version Policy

Read `engines.node`/`engines.npm` from [`package.json`](../package.json) before proposing version changes; justify in a comment any version in code/tests that differs.

## Hardcoded Values

Intentional hardcoded values need an inline comment explaining why they are not configurable (see the educational-code-quality instructions).

## Prevent Infinite Loops

Every repeating execution path needs a safeguard: explicit timeouts, iteration caps, or early return on repeated state.

## Context Before Action

Check the current conversation context before calling search/execution tools; avoid redundant tool calls.

## Bilingual Documentation

User-facing changes update both `docs/en/` and `docs/pt-BR/`, with terminology from the [glossary](../docs/en/glossary.md).

## No Secrets

Never generate or embed secrets, tokens, or credentials; use documented fake placeholders.

## Commit Granularity

One commit = one intent: never mix code, documentation, and plan bookkeeping (PLAN/TODO/DECISIONS); split multi-domain diffs into per-intent commits (`warn-oversized-commit` advises; thresholds in `AIP/DECISIONS.md`).

## Release Isolation

Releases (bump, release PR, tag) MUST run in an isolated git worktree, never
the shared main checkout; `git fetch --all --prune` before branching from
`origin/dev`. Details: `docs/en/release-checklist.md` (ADR 2026-11-05).

## Session Continuity and Plan Recovery

Session memory can be lost between chat sections. Planning files live in `AIP/`; the authoritative plan is `AIP/PLAN.md`; session copies are disposable. Decisions and rationale live in `AIP/DECISIONS.md`; recurring AI mistakes live in `.github/ai-lessons-learned.md`.

- Read `AIP/PLAN.md` at session start and before any plan-related action; on divergence, `AIP/PLAN.md` wins.
- After updating `AIP/PLAN.md`, refresh the session copy and run the gates (`lint`, `test`, md-links if markdown changed).
- At session end, distill what must survive: decisions to `AIP/DECISIONS.md`, mistakes to `.github/ai-lessons-learned.md`, plan state to `AIP/PLAN.md`/`AIP/TODO.md`.
