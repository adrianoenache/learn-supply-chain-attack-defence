# Project-Wide Instructions

These instructions apply to every chat request in this workspace.

## Context Before Action

Check the current conversation context before you call search or execution
tools. Do not repeat a tool call whose result you already have.

## Validation Before Done

When you edit or create a code file, run the project's validation commands
before you declare the task complete. Read `package.json` scripts to find
them (typically `npm test` and the lint command).

## Commit Granularity

One commit carries one intent. Do not mix code, documentation, and plan
bookkeeping in one commit. Split multi-domain diffs into per-intent commits.

## No Secrets

Never generate or embed secrets, tokens, or credentials. Use documented fake
placeholders.

## Session Continuity

Session memory can be lost between chat sections. Planning files live in
`.github/ai-planning/`; the authoritative plan is `PLAN.md`. Decisions and
lessons are sharded records (index + shard files).

- Read `.github/ai-planning/PLAN.md` at session start and before any
  plan-related action; on divergence, `PLAN.md` wins.
- At session end, record what must survive: decisions via `record-decision`,
  mistakes via `record-lesson`, plan state in `PLAN.md`/`TODO.md`.
