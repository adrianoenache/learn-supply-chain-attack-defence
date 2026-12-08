# Project-Wide Instructions

These instructions apply to every chat request in this workspace.

## Security-First Mindset

This repository teaches defense-in-depth against npm supply-chain attacks. Preserve or strengthen the security gates in every change. Never bypass age checks, signature audits, vulnerability audits, license checks, or pre-commit hooks.

## Required Validation Commands

When you edit or create a code file, run these commands before you declare the task complete:

- `npm run lint`
- `npm test`
- `npm run defence:check-md-links` (when markdown files changed)

Fix failures at the root cause. Do not stage a created or edited file before `npm run lint:fix` passes on it — the pre-commit formatter blocks the commit otherwise (lesson 2026-12-05).

## Dependency Policy

Do not add a dependency with `npm install <pkg>`. Use `npm run defence:add -- pkg@x.y.z` — it enforces the age, signature, vulnerability, and license gates.

## Version Policy

Read `engines.node`/`engines.npm` from [`package.json`](../package.json) before proposing a version change. When a version in code or tests differs, justify it in an inline comment.

## Hardcoded Values

When a hardcoded value is intentional, justify it in an inline comment (see the educational-code-quality instructions).

## Prevent Infinite Loops

Every repeating execution path needs a safeguard: explicit timeout, iteration cap, or early return on repeated state.

## Context Before Action

Check the current conversation context before calling search or execution tools. Do not repeat a tool call whose result you already have.

## Bilingual Documentation

When a change is user-facing, update both `docs/en/` and `docs/pt-BR/` in the same commit. Use the [glossary](../docs/en/glossary.md) for terminology.

## Review Requests

When the user asks for a review, read every file in scope, line by line. Report a per-file verdict: reviewed-clean, or changed with the reason. A pattern-based pass (grep) may precede a review; never present it as a completed review (lesson 2026-12-06).

## Clarity First

Never sacrifice clarity to fit a budget or a template. When a constraint forces unclear text, recalibrate the constraint — not the text (ADR 2026-12-05).

## No Secrets

Never generate or embed secrets, tokens, or credentials; use documented fake placeholders.

## Commit Granularity

One commit carries one intent. Do not mix code, documentation, and plan bookkeeping (PLAN/TODO/DECISIONS); split multi-domain diffs into per-intent commits (`warn-oversized-commit` advises; thresholds in `AIP/DECISIONS.md`).

## Release Isolation

Run releases (bump, release PR, tag) in an isolated git worktree, never the shared main checkout. Run `git fetch --all --prune` before branching from `origin/dev`. Details: `docs/en/release-checklist.md` (ADR 2026-11-05).

## Session Continuity and Plan Recovery

Session memory can be lost between chat sections. Planning files live in `AIP/`; the authoritative plan is `AIP/PLAN.md`; session copies are disposable. ADRs/lessons are sharded (index + shards; see `.github/instructions/sharded-records.instructions.md`).

- Read `AIP/PLAN.md` at session start and before any plan-related action; on divergence, `AIP/PLAN.md` wins.
- After updating `AIP/PLAN.md`, refresh the session copy and run the gates (`lint`, `test`, md-links when markdown changed).
- At session end, distill what must survive: decisions via `record-decision`, mistakes via `record-lesson`, plan state to `AIP/PLAN.md`/`AIP/TODO.md`.
