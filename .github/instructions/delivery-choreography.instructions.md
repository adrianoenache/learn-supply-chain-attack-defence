# Delivery Choreography Instructions

These instructions apply when a task produces changes that must leave the
machine — commits, branches, pushes, and pull requests.

Applies to: `PLAN.md`, `.github/ai-planning/TODO.md`, `.github/ai-planning/DECISIONS.md`, `CHANGELOG.md`, `tools/**`, `docs/**`, `.github/**`

## The rule

Task execution **includes delivery**. Unless the user explicitly says "don't
commit", every finished task ends with:

1. **Fetch first** — before you create any branch, run
   `git fetch origin --no-tags --prune` and ff-sync `dev` (stale-base PRs get
   blocked by the up-to-date rule; incident 2026-11-05).
2. **Typed branch** — Gitflow prefixes: `feat|fix|docs|chore|ci` from `dev`,
   `release/X.Y.Z` from `dev`, `hotfix/*` from `main`. Full model with
   commands and diagrams: `docs/en/git-workflow.md`.
3. **Granular commits** — 1 commit = 1 intent, gates green on each. Every
   AI-produced commit carries the trailer `AI-Model: <model-slug>`
   (e.g. `AI-Model: kimi-k3`) alongside `Co-authored-by`, so the log records
   which model did the work (Copilot Fusion multi-model attribution).
4. **Push + PR text** — push the branch and write the PR body from the
   repository template, with real gate evidence (command + result). After the
   push, **verify the branch exists on the remote**
   (`git ls-remote origin <branch>`) before you hand out the compare link —
   a failed push piped through `tail` looks like success (2026-11-12
   incident: a PR link was delivered for a branch that was never pushed).
   **Rebase and re-validate before every merge when the queue moved** — after
   any sibling PR merges, rebase open PRs onto the new `dev`, regenerate
   `.defence-manifest.json` LAST (lesson 2026-12-05), and re-run the gates.
   This project hashes its own files, so the conflict risk is structural,
   not incidental.

For routine deliverables, do not stop at "should I commit?" — commit.

## Exceptions

- Exploratory/analysis-only tasks (no file changes intended).
- The user asked for a plan or diff preview first.
