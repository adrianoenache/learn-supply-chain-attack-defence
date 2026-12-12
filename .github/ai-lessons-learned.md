# AI Lessons Learned

This file tracks recurring mistakes made by AI assistants in this project and the corresponding corrections or instruction updates. It feeds the continuous improvement of `.github/copilot-instructions.md`, `.github/instructions/*.md`, and `.github/agents/*.agent.md`.

## Format

Each entry must be concise and actionable:

- **Date:** YYYY-MM-DD
- **Rule violated:** Reference to the rule in `.github/copilot-instructions.md` or agent/instruction file.
- **Affected files:** Files where the mistake appeared.
- **What happened:** Short description of the incorrect output.
- **Correction applied:** How the output or code was fixed.
- **Instruction/agent updated:** File(s) changed to prevent recurrence.

---

---

> **Índice de lições.** Cada lição vive em `.github/ai-lessons/<AAAA-MM>/<data>-<slug>.md`.
> Nova lição: arquivo próprio (template na skill `record-lesson`) + uma linha
> aqui, sempre no topo da lista (mais recente primeiro). Recorrências editam
> o arquivo existente da lição, não criam nova.

- **2026-12-11** — Preserve complete index instructions when inserting entries → [`2026-12/2026-12-11-preserve-index-instructions.md`](ai-lessons/2026-12/2026-12-11-preserve-index-instructions.md)
- **2026-12-11** — Use resolvable references in operational text → [`2026-12/2026-12-11-use-resolvable-operational-references.md`](ai-lessons/2026-12/2026-12-11-use-resolvable-operational-references.md)
- **2026-12-09** — Removing the old Node version from nvm kills live session hooks → [`2026-12/2026-12-09-removing-old-node-from-nvm-kills-live-session-hooks.md`](ai-lessons/2026-12/2026-12-09-removing-old-node-from-nvm-kills-live-session-hooks.md)
- **2026-12-07** — The enforce-security hook pattern-matches prose that mentions the pattern → [`2026-12/2026-12-07-hook-pattern-matches-prose-that-mentions-it.md`](ai-lessons/2026-12/2026-12-07-hook-pattern-matches-prose-that-mentions-it.md)
- **2026-12-06** — A pattern sweep is not a review; a review request means every file, every line → [`2026-12/2026-12-06-pattern-sweep-presented-as-full-review.md`](ai-lessons/2026-12/2026-12-06-pattern-sweep-presented-as-full-review.md)
- **2026-12-05** — node:test default reporter hides child-process stdout/stderr → [`2026-12/2026-12-05-test-runner-pipes-away-child-output.md`](ai-lessons/2026-12/2026-12-05-test-runner-pipes-away-child-output.md)
- **2026-12-05** — After a rebase that touches manifest-tracked files, regenerate the manifest LAST → [`2026-12/2026-12-05-after-a-rebase-that-touches-manifest-tracked-files-regenerat.md`](ai-lessons/2026-12/2026-12-05-after-a-rebase-that-touches-manifest-tracked-files-regenerat.md)
- **2026-12-04** — Bash sessions start in the session cwd: every command for a sibling repo needs an explicit `cd` → [`2026-12/2026-12-04-bash-sessions-start-in-the-session-cwd-every-command-for-a-s.md`](ai-lessons/2026-12/2026-12-04-bash-sessions-start-in-the-session-cwd-every-command-for-a-s.md)
- **2026-12-04** — Config extraction left stale hash-location references behind → [`2026-12/2026-12-04-config-extraction-left-stale-hash-location-references-behind.md`](ai-lessons/2026-12/2026-12-04-config-extraction-left-stale-hash-location-references-behind.md)
- **2026-12-01** — Lesson logging deferred to end-of-day loses entries → [`2026-12/2026-12-01-lesson-logging-deferred-to-end-of-day-loses-entries.md`](ai-lessons/2026-12/2026-12-01-lesson-logging-deferred-to-end-of-day-loses-entries.md)
- **2026-12-01** — lint:fix before the first commit of a changed file (recurrence) → [`2026-12/2026-12-01-lint-fix-before-the-first-commit-of-a-changed-file-recurrenc.md`](ai-lessons/2026-12/2026-12-01-lint-fix-before-the-first-commit-of-a-changed-file-recurrenc.md)
- **2026-12-01** — Verify the push reached the remote before handing out the link → [`2026-12/2026-12-01-verify-the-push-reached-the-remote-before-handing-out-the-li.md`](ai-lessons/2026-12/2026-12-01-verify-the-push-reached-the-remote-before-handing-out-the-li.md)
- **2026-12-01** — Committed directly on dev after a branch-deleting sync → [`2026-12/2026-12-01-committed-directly-on-dev-after-a-branch-deleting-sync.md`](ai-lessons/2026-12/2026-12-01-committed-directly-on-dev-after-a-branch-deleting-sync.md)
- **2026-12-01** — The md-links cache masked broken links that CI catches cold → [`2026-12/2026-12-01-the-md-links-cache-masked-broken-links-that-ci-catches-cold.md`](ai-lessons/2026-12/2026-12-01-the-md-links-cache-masked-broken-links-that-ci-catches-cold.md)
- **2026-11-12** — A piped push can fail silently: verify the remote branch before handing out the PR link → [`2026-11/2026-11-12-a-piped-push-can-fail-silently-verify-the-remote-branch-befo.md`](ai-lessons/2026-11/2026-11-12-a-piped-push-can-fail-silently-verify-the-remote-branch-befo.md)
- **2026-11-12** — Appending dated sections recreates the accumulation I was asked to remove → [`2026-11/2026-11-12-appending-dated-sections-recreates-the-accumulation-i-was-as.md`](ai-lessons/2026-11/2026-11-12-appending-dated-sections-recreates-the-accumulation-i-was-as.md)
- **2026-11-05** — Task execution is not delivery: branch, commit, push, and the PR text are part of the task → [`2026-11/2026-11-05-task-execution-is-not-delivery-branch-commit-push-and-the-pr.md`](ai-lessons/2026-11/2026-11-05-task-execution-is-not-delivery-branch-commit-push-and-the-pr.md)
- **2026-11-05** — Sample outputs in docs were invented or translated instead of real → [`2026-11/2026-11-05-sample-outputs-in-docs-were-invented-or-translated-instead-o.md`](ai-lessons/2026-11/2026-11-05-sample-outputs-in-docs-were-invented-or-translated-instead-o.md)
- **2026-11-05** — Pushing before fetching: a branch based on stale dev forces a GitHub-side update → [`2026-11/2026-11-05-pushing-before-fetching-a-branch-based-on-stale-dev-forces-a.md`](ai-lessons/2026-11/2026-11-05-pushing-before-fetching-a-branch-based-on-stale-dev-forces-a.md)
- **2026-11-05** — Nested sessions share the working set; delegate with independent sessions → [`2026-11/2026-11-05-nested-sessions-share-the-working-set-delegate-with-independ.md`](ai-lessons/2026-11/2026-11-05-nested-sessions-share-the-working-set-delegate-with-independ.md)
- **2026-11-05** — Release PR blocked: merge-back needs an intermediate branch → [`2026-11/2026-11-05-release-pr-blocked-merge-back-needs-an-intermediate-branch.md`](ai-lessons/2026-11/2026-11-05-release-pr-blocked-merge-back-needs-an-intermediate-branch.md)
- **2026-11-04** — A gate that exits 0 can still be a no-op: read gate output, not just exit codes → [`2026-11/2026-11-04-a-gate-that-exits-0-can-still-be-a-no-op-read-gate-output-no.md`](ai-lessons/2026-11/2026-11-04-a-gate-that-exits-0-can-still-be-a-no-op-read-gate-output-no.md)
- **2026-11-03** — The security hook scans ALL tool-call fields, including descriptions → [`2026-11/2026-11-03-the-security-hook-scans-all-tool-call-fields-including-descr.md`](ai-lessons/2026-11/2026-11-03-the-security-hook-scans-all-tool-call-fields-including-descr.md)
- **2026-11-03** — New files fail Biome formatting on the first commit attempt → [`2026-11/2026-11-03-new-files-fail-biome-formatting-on-the-first-commit-attempt.md`](ai-lessons/2026-11/2026-11-03-new-files-fail-biome-formatting-on-the-first-commit-attempt.md)
- **2026-11-03** — Never act on analyzer output before validating pattern coverage → [`2026-11/2026-11-03-never-act-on-analyzer-output-before-validating-pattern-cover.md`](ai-lessons/2026-11/2026-11-03-never-act-on-analyzer-output-before-validating-pattern-cover.md)
- **2026-11-03** — Manual file lists drift; guard them with completeness tests → [`2026-11/2026-11-03-manual-file-lists-drift-guard-them-with-completeness-tests.md`](ai-lessons/2026-11/2026-11-03-manual-file-lists-drift-guard-them-with-completeness-tests.md)
- **2026-11-03** — Version-coupled test fixtures break on engine bumps → [`2026-11/2026-11-03-version-coupled-test-fixtures-break-on-engine-bumps.md`](ai-lessons/2026-11/2026-11-03-version-coupled-test-fixtures-break-on-engine-bumps.md)
- **2026-10-08** — Date-stamped generated files break drift checks → [`2026-10/2026-10-08-date-stamped-generated-files-break-drift-checks.md`](ai-lessons/2026-10/2026-10-08-date-stamped-generated-files-break-drift-checks.md)
- **2026-10-07** — `context: fork` has no observable effect in VS Code 1.141 → [`2026-10/2026-10-07-context-fork-has-no-observable-effect-in-vs-code-1-141.md`](ai-lessons/2026-10/2026-10-07-context-fork-has-no-observable-effect-in-vs-code-1-141.md)
- **2026-10-05** — Diagnostics on stdout corrupt the node:test runner → [`2026-10/2026-10-05-diagnostics-on-stdout-corrupt-the-node-test-runner.md`](ai-lessons/2026-10/2026-10-05-diagnostics-on-stdout-corrupt-the-node-test-runner.md)
- **2026-10-05** — Prompt files removed in VS Code 1.140 → [`2026-10/2026-10-05-prompt-files-removed-in-vs-code-1-140.md`](ai-lessons/2026-10/2026-10-05-prompt-files-removed-in-vs-code-1-140.md)
- **2026-09-09** — Invented VS Code hooks schema → [`2026-09/2026-09-09-invented-vs-code-hooks-schema.md`](ai-lessons/2026-09/2026-09-09-invented-vs-code-hooks-schema.md)
- **2026-09-08** — Subagent lacked file-creation tools → [`2026-09/2026-09-08-subagent-lacked-file-creation-tools.md`](ai-lessons/2026-09/2026-09-08-subagent-lacked-file-creation-tools.md)
- **2026-09-08** — Subagent governance expanded → [`2026-09/2026-09-08-subagent-governance-expanded.md`](ai-lessons/2026-09/2026-09-08-subagent-governance-expanded.md)
- **2026-09-04** — Plan persisted only to session memory → [`2026-09/2026-09-04-plan-persisted-only-to-session-memory.md`](ai-lessons/2026-09/2026-09-04-plan-persisted-only-to-session-memory.md)
- **2026-09-03** — Session memory loss → [`2026-09/2026-09-03-session-memory-loss.md`](ai-lessons/2026-09/2026-09-03-session-memory-loss.md)
