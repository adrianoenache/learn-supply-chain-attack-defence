### 2026-12-01 — Committed directly on dev after a branch-deleting sync

- **Date:** 2026-12-01
- **Rule violated:** Branch protection — never commit on `dev`; always branch.
- **Affected files:** the Q.1 follow-up commits (gate scope + new skill)
- **What happened:** After merging a PR I ran the standard sync
  (`git checkout dev; merge --ff-only; git branch -d <merged>`), which left
  me ON `dev`. I then created commits for the next task without first
  creating a feature branch. Caught only because the push to a
  not-yet-created branch name failed. Recovered with
  `git branch <name>` + `git branch -f dev origin/dev` before any push.
- **Correction applied:** after any sync that lands on `dev`, the VERY next
  command for new work is `git checkout -b <type>/<slug>` — branch creation
  is part of starting the task, not a later step. The delivery-choreography
  instruction already says this; the failure was skipping it after a sync.
- **Instruction/agent updated:** none — reinforces the existing rule; if it
  recurs it graduates to the always-on file.

---
