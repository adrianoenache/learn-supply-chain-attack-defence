---
name: context-recovery
description: Reconstruct the current project state from versioned files when a chat session starts or when resuming work after a break, crash, or loss of session memory. Reads .github/ai-planning/PLAN.md, TODO.md, and PROJECT_STATUS_REPORT.md before any action is proposed.
user-invocable: false
context: fork
---

# Context Recovery Skill

Use this skill when a chat session starts, or when the user asks to resume work
after a break, a crash, or a loss of session memory.

## Goal

Reconstruct the current project state from versioned files before you propose
any action.

## Procedure

1. Read `.github/ai-planning/PLAN.md`. When the file does not exist, ask the user
   where the plan is stored, or offer to create it.
2. Read `.github/ai-planning/TODO.md` and confirm which items are open.
3. Read `.github/ai-planning/PROJECT_STATUS_REPORT.md` and check the latest
   assessment.
4. Read `.github/ai-planning/DECISIONS.md` — the ADR index (newest first) — and open
   only the shard files under `decisions/` relevant to the current work, to recover
   *why* past choices were made (not just what was done).
5. **After a model transition** (the handover of 2026-12-11 is the first), read
   `.github/ai-planning/HANDOVER.md` — it maps the terrain, the traps, and the
   collaboration rules, written by the outgoing model for the incoming one.
6. Summarize for the user: the current phase, the open blockers, and the next
   steps.
7. Only then proceed with implementation.

## End-of-session distillation

When a work session ends (or the user asks to wrap up), review what happened
and persist what must survive the session:

1. **Decisions** — any "we chose X over Y because Z" goes to a new shard under
   `.github/ai-planning/decisions/<AAAA-MM>/` plus one index line in
   `DECISIONS.md`, using the `record-decision` skill (template + ADR format).
2. **Mistakes and corrections** — recurring errors or rule violations go to a new
   shard under `.github/ai-lessons/<AAAA-MM>/` plus one index line in
   `.github/ai-lessons-learned.md`, using the `record-lesson` skill (see also
   `self-review`). **This step
   is a required checkpoint, not a recommendation:** state explicitly
   "lessons recorded: yes / none this session" when wrapping up. If a mistake
   happened and was not yet logged at the moment it was fixed (the 2026-12-01
   failure), log it now before anything else.
3. **Plan state** — make `.github/ai-planning/PLAN.md` and `.github/ai-planning/TODO.md` reflect reality
   (phases completed, items checked off); refresh the session working copy.
4. **What stays in the session** — do not record exploratory dead ends or
   superseded drafts; record only decisions, lessons, and state.

The test of a good distillation: a future session can resume using only
`PLAN.md`, `.github/ai-planning/TODO.md`, `.github/ai-planning/DECISIONS.md`, and `ai-lessons-learned.md`, without
asking "why did we do it this way?"
