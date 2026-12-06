---
applyTo: ".github/ai-planning/TODO.md,.github/ai-planning/PLAN.md"
---

# Spec Lifecycle Convention (3 fields + verify + archive)

These instructions apply to P0/P1 items in `TODO.md` and to any phase
description in `PLAN.md` that will drive code changes.

## The spec (write before executing)

Write the minimal spec in the body of every P0/P1 item:

- **Faz:** what the change does.
- **Prova:** how we know it works (the gate/test/evidence that will show it).
- **Não quebra:** what must stay intact.

## Closing the loop (OpenSpec-inspired; see docs/en/references.md)

The 3 fields alone leave the loop open: nothing checked the implementation
against the spec, and completed specs kept accumulating. Two steps close it:

1. **Verify — at delivery.** In the PR body, answer **Prova** with real
   evidence: the exact commands run and their results (e.g. "npm test —
   1078/1078"), not a restatement of intent. When the implementation
   diverged from **Faz**, say so in the PR and update the TODO item in the
   same change. A spec whose Prova cannot be answered is not done.
2. **Archive — at close.** When you check off the item, its spec dies with
   it (hygiene rule: completed items leave TODO.md). Write the durable record
   as a plan-history shard (`record-plan-history` skill) — what was delivered
   and why, not the operational spec.

## Anti-patterns

- **Spec without Prova evidence in the PR** — "it should work" is not proof.
- **Verify without the spec** — checking "the tests pass" without checking
  they answer THIS item's Prova field.
- **Zombie specs** — completed items lingering in TODO.md "for reference";
  reference lives in the plan-history shard, not the work queue.
