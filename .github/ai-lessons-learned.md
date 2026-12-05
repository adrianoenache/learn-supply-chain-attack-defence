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

## Entries

### 2026-12-05 — After a rebase that touches manifest-tracked files, regenerate the manifest LAST

- **Date:** 2026-12-05
- **Rule violated:** delivery choreography — gates must be green on the
  branch as pushed, not as it was before the rebase.
- **Affected files:** `.defence-manifest.json` (PR #102 CI failure).
- **What happened:** A branch was rebased onto a `dev` that had merged
  sibling PRs touching the SAME tools (`add-package.js`,
  `install-defences.js`). During conflict resolution I regenerated the
  manifest mid-rebase — before the last commits replayed — so the pushed
  manifest hashed the pre-merge content of those files. Local tests were
  green (they don't verify the manifest), and `verify-defences` was run
  before, not after, the final rebase step. CI's verify-defences gate
  caught it — the gate working as designed.
- **Correction applied:** post-rebase checklist for any branch whose commits
  touch manifest-tracked files: finish the rebase, run
  `npm run defence:verify-defences:fix`, then `verify-defences`, and only
  then push.
- **Instruction/agent updated:** none yet (single occurrence; the checklist
  above is the rule to follow).

---

### 2026-12-04 — Bash sessions start in the session cwd: every command for a sibling repo needs an explicit `cd`

- **Date:** 2026-12-04
- **Rule violated:** "Context Before Action" — verify WHERE a command runs,
  not just what it runs.
- **Affected files:** `package.json` (engines overwritten to `=` pins by a
  `node -e` meant for the Astro repo — caught by the check-engines tests,
  reverted), plus 6 commands whose output was misread as the Astro
  project's while actually running in this one (test counts, check-engines,
  pre-commit, a failed `npm run build`).
- **What happened:** While working across two repositories, commands without
  an explicit `cd` ran in the session working directory (this repo). Two
  recurrences produced real risk: a defence:add executed here by mistake and
  the package.json engines overwrite. shellId reuse does NOT persist cwd —
  completed sync sessions are discarded.
- **Correction applied:** every cross-repo command must start with
  `cd <absolute-path> &&` and print `pwd` when the target matters; before
  celebrating gate results, confirm the package name in the output header
  (e.g. `> ae-dev-astro-blueprint@` vs `> learn-supply-chain-attack-defence@`).
- **Instruction/agent updated:** none (rule candidate for
  copilot-instructions.md if it recurs once more — the budget is tight).

---

### 2026-12-04 — Config extraction left stale hash-location references behind

- **Date:** 2026-12-04
- **Rule violated:** context-recovery / change-completeness — a structural
  change must sweep every document that describes the moved thing.
- **Affected files:** `.github/skills/pre-commit-hash-sync/SKILL.md`,
  `.github/instructions/security.instructions.md`,
  `.github/instructions/shell-scripts.instructions.md`,
  `tools/check-hooks.js` (messages), `tools/install-defences.js`,
  `tools/setup-bootstrap.js`, 5 doc pairs in `docs/`.
- **What happened:** The 2026-12-02 extraction of the defence config into
  `.sca-defence.config.json` updated `config.js` but not the writers/readers
  documentation: the hash-sync skill, both instruction files, the check-hooks
  failure message, the installer and setup-bootstrap all still pointed at
  `package.json` — a slot the config file shadows. Found only by M.2 recon
  for the Astro adoption, two days later. Bonus stale reference: `.npmrc`
  told adopters to run `npm run add` (script is `defence:add`).
- **Correction applied:** installer and setup-bootstrap now record the hook
  hash in `.sca-defence.config.json` (package.json only as legacy fallback),
  the installer migrates adopter-defined blocks into the copied config file
  instead of merging defaults into package.json, and every
  skill/instruction/doc reference was updated in the same change.
- **Instruction/agent updated:** the files listed above; future structural
  extractions must grep for the old location across `.github/`, `tools/`,
  and `docs/` before closing the task.

---

### 2026-12-01 — Lesson logging deferred to end-of-day loses entries

- **Date:** 2026-12-01
- **Rule violated:** self-review skill step 5 ("log the lesson") — the rule
  existed but had no moment-of-fix enforcement.
- **Affected files:** `.github/ai-lessons-learned.md` itself.
- **What happened:** The day had two recurrences (lint:fix-before-commit,
  push-without-verifying) that were only logged after the maintainer asked
  why today's entries were missing. Logging depended on voluntary
  in-the-moment discipline, which delivery pressure dropped first.
- **Correction applied:** the rule is now log-at-the-moment-of-fix (not
  end-of-day), recurrences update the existing entry, and the end-of-session
  distillation has an explicit required checkpoint.
- **Instruction/agent updated:** `.github/skills/self-review/SKILL.md` and
  `.github/skills/context-recovery/SKILL.md`.

### 2026-12-01 — lint:fix before the first commit of a changed file (recurrence)

- **Date:** 2026-12-01
- **Rule violated:** Required Validation Commands (lint before declaring done).
- **Affected files:** `tools/check-complexity.js`, `tools/check-lib-prints.js`,
  `tools/check-complexity.test.js` (and the move commit)
- **What happened:** The pre-commit failed on formatting three separate times
  today because I committed before running `lint:fix` on freshly written or
  freshly edited files — the exact recurrence the 2026-11-03 lesson warned
  about. Each time the fix was `lint:fix` + recommit — pure friction.
- **Correction applied:** run `npm run lint:fix` (and `lint`) on any file I
  created or edited BEFORE staging it, not after the pre-commit fails.
- **Recurrence 2026-12-05:** P2.4 commit (`check-licenses` SPDX variants)
  attempted before `lint:fix`; pre-commit formatter blocked it again.
  Per the rule above (candidate to graduate on the next recurrence), this
  is now promoted to `.github/copilot-instructions.md`.
- **Instruction/agent updated:** recurring pattern — second recurrence, so it
  is now noted as a candidate to graduate to `.github/copilot-instructions.md`
  if it recurs once more.

### 2026-12-01 — Verify the push reached the remote before handing out the link

- **Date:** 2026-12-01
- **Rule violated:** Delivery choreography (push is part of the task).
- **Affected files:** the Q.1 cognitive-complexity delivery
- **What happened:** I pushed and reported the PR as ready, but the push had
  failed (wrong branch refspec after a rebase); the maintainer found no PR.
  Same class as the 2026-11-12 silent-push lesson.
- **Correction applied:** after every push, run `git ls-remote origin
  <branch>` and confirm the branch exists on the remote BEFORE reporting the
  PR link. (The delivery-choreography instruction already requires this; the
  failure was skipping the verification step.)
- **Instruction/agent updated:** none — already in
  `.github/instructions/delivery-choreography.instructions.md`; recurrence
  noted for graduation if it happens again.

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

### 2026-12-01 — The md-links cache masked broken links that CI catches cold

- **Date:** 2026-12-01
- **Rule violated:** Gates must prove they check (Cowork L3) — locally the
  gate passed on a stale cache, so I trusted green without evidence.
- **Affected files:** docs/{en,pt-BR}/ai-guidelines.md (ai-reviews links)
- **What happened:** During the ai-planning move I updated many references
  but missed the `ai-reviews/README.md` relative links in the two
  ai-guidelines pages. Locally `defence:check-md-links` reported 209 valid —
  because `.md-links-cache.json` held the pre-move results. The CI run (no
  cache) failed the PR with 4 broken links.
- **Correction applied:** fixed the links; **after a file move/rename, run
  `defence:check-md-links -- --force` (bypass the cache)** before pushing.
- **Instruction/agent updated:** added to the move/refactor practice; the
  file-organization instruction gains the rule.

---

### 2026-11-12 — A piped push can fail silently: verify the remote branch before handing out the PR link

- **Date:** 2026-11-12
- **Rule violated:** The Cowork Lesson 3 pattern, one level up — I trusted
  the pipeline instead of the evidence.
- **Affected files:** the PR delivery of `feat/gates-prove-they-check`
- **What happened:** `git push 2>&1 | tail -1` printed only the config hint
  tail of a failed push (missing `-u origin <branch>` on a new branch), the
  error scrolled past the tail window, and the PR compare link was delivered
  for a branch that did not exist on the remote. The maintainer caught it
  by clicking the link. Same failure class as the very convention being
  committed in that branch (`cmd | tail` swallowing the real exit signal).
- **Correction applied:** after every push of a PR branch, run
  `git ls-remote origin <branch>` (or check the push output for the
  `new branch` line) BEFORE producing the compare link.
- **Instruction/agent updated:** the delivery-choreography instruction file
  gains this verification step.

---

### 2026-11-12 — Appending dated sections recreates the accumulation I was asked to remove

- **Date:** 2026-11-12
- **Rule violated:** The post-release archival rule (2026-11-05) — in spirit.
- **Affected files:** `TODO.md`, `.github/PLAN.md`
- **What happened:** After correctly archiving completed *phases* on
  2026-11-05, I kept adding NEW dated sections to both files ("Próximos
  passos de 11-11", "Melhorias Cowork", "Fila de 11-05") and never dissolved
  them when their items closed. Within a week the files were back to
  unreadable (568 / 840 lines, 77-line TL;DR). The maintainer had to ask
  "está difícil de ler — está sincronizado?" to surface it.
- **Correction applied:** the hygiene rule now states explicitly that a
  dated section dies with its last item; both files were rewritten to
  open-work-only (TODO) and lean-TL;DR (PLAN).
- **Instruction/agent updated:** the rule lives in TODO.md's header and the
  PLAN § Regras permanentes; ADR 2026-11-12.

---

### 2026-11-05 — Task execution is not delivery: branch, commit, push, and the PR text are part of the task

- **Date:** 2026-11-05
- **Rule violated:** Commit Granularity + the established PR workflow (branch
  from updated dev → granular commits → push → template-based PR text for
  the maintainer).
- **Affected files:** `.github/dependabot.yml`, `TODO.md`,
  `docs/{en,pt-BR}/ci-cd-overview.md`
- **What happened:** A fresh session executed the dependabot fix (item 2 of
  the queue) with correct technical work, but stopped at "Quer que eu
  commite?" — leaving the edits uncommitted on the *previous item's already
  merged branch*, with no push and no PR text. The maintainer had to return
  to a second session to salvage the work. The trigger message asked for the
  item but did not name the delivery choreography.
- **Correction applied:** the default for any task execution is the full
  choreography unless the user explicitly says "don't commit": sync dev,
  fresh branch, granular commits with gates, push, PR body from the
  repository template. Asking "should I commit?" is reserved for genuinely
  ambiguous situations, not for routine deliverables.
- **Instruction/agent updated:** none — recorded here; if it recurs, it
  graduates to `copilot-instructions.md`.

---

---

### 2026-11-05 — Sample outputs in docs were invented or translated instead of real

- **Date:** 2026-11-05
- **Rule violated:** Documentation quality — pages must reflect real behavior.
- **Affected files:** docs pages of check-sync, check-secrets,
  check-lockfile-integrity, add-package, generate-trust-report,
  setup-bootstrap, monitor-install, analyze-lifecycle-scripts, update-badge
  (mostly pt-BR, one EN).
- **What happened:** Fase N compared documented sample outputs against the
  real Phase N output and found nine pages whose examples were invented or
  translated into Portuguese — formats the tools never printed. Tool output
  is always in English.
- **Correction applied:** all samples replaced with the real output format
  during the Phase N migrations; new "Sample Output Accuracy" section added
  to `.github/instructions/docs.instructions.md` (graduated rule after 3+
  occurrences), requiring real English samples plus the standard pt-BR note.
- **Instruction/agent updated:** `.github/instructions/docs.instructions.md`.

---

### 2026-11-05 — Pushing before fetching: a branch based on stale dev forces a GitHub-side update

- **Date:** 2026-11-05
- **Rule violated:** The delivery choreography (fetch → branch from latest
  dev → commits → push → PR) — the fetch step was skipped.
- **Affected files:** PR #35 (dependabot fix delivery)
- **What happened:** The PR branch was created from a stale local `dev` and
  pushed immediately; the maintainer had to click "Update branch" on GitHub
  because the protection requires branches to be up to date before merging.
  A `git fetch` before branching would have made the PR merge-ready from
  the start.
- **Correction applied:** fetch is non-negotiable and comes FIRST in the
  choreography — never branch or push from an unrefreshed dev.
- **Instruction/agent updated:** none — reinforces the previous entry
  (delivery choreography); if it recurs once more, both graduate to
  `copilot-instructions.md`.

---

### 2026-11-05 — Nested sessions share the working set; delegate with independent sessions

- **Date:** 2026-11-05
- **Rule violated:** (UX/process, not a written rule — now it is one)
- **Affected files:** TODO.md, PLAN.md, CHANGELOG.md, tools/* (PR #37 flow)
- **What happened:** A delegated session created with
  `relationship: currentSession` (nested) edited files that the parent
  session had also touched earlier in the day. VS Code's working set then
  refused both "Keep" and "Undo" ("another chat in this session also
  changed it"), leaving the maintainer with an unresolvable review UI even
  though the work was already committed and merged. Verified safe: the
  working tree was byte-identical to the merge commit, so closing the
  nested chat tab discards only the stale review bookkeeping.
- **Correction applied:** delegate with `relationship: independent` for any
  task with its own deliverable (PR); nested sessions only for read-only or
  single-file consults. Maintainer decision, 2026-11-05.
- **Instruction/agent updated:** none — recorded here; the maintainer-facing
  guidance lives in this entry.

---

### 2026-11-05 — Release PR blocked: merge-back needs an intermediate branch

- **Date:** 2026-11-05
- **Rule violated:** none written — the ruleset interaction was unknown.
- **Affected files:** release flow (PRs #40, #42)
- **What happened:** The v1.1.0 release PR (`dev` → `main`) was blocked as
  "out of date" because `main`'s tip (the v1.0.0 merge commit) never came
  back to `dev`. The "Update branch" button was correctly rejected ("Changes
  must be made through a pull request" — `dev`'s ruleset), and the first
  merge-back attempt as a `main` → `dev` PR was circular (the head can never
  be up to date with the base it is meant to update).
- **Correction applied:** merge-back via an intermediate branch cut from
  `dev`'s tip (`chore/merge-back-v1.0.0`, merged as PR #42), which is up to
  date with the base by construction. The release-checklist skill now has a
  mandatory merge-back step (step 12) with the exact commands.
- **Instruction/agent updated:** yes — `.github/skills/release-checklist/SKILL.md`
  step 12, plus the bilingual release checklist pages.

---

### 2026-11-04 — A gate that exits 0 can still be a no-op: read gate output, not just exit codes

- **Date:** 2026-11-04
- **Rule violated:** Project Evaluation ("every category must have concrete
  evidence") — variant: evidence means reading WHAT the gate verified.
- **Affected files:** `tools/check-package-age.js`
- **What happened:** The M.1 git-dep fix classified any lockfile entry whose
  `resolved` field is a URL as non-registry — but real lockfiles store a
  registry tarball URL for every package, so
  `defence:pkg-age-check --transitive` exited 0 printing "No dependencies to
  check": green while verifying nothing. It surfaced only because the v1.0.0
  release checklist run READ the output instead of trusting the exit code.
  The existing transitive test stayed green because its fixture omitted the
  `resolved` field that real lockfiles always have.
- **Correction applied:** the transitive classifier now compares the
  `resolved` origin against the configured registry host and only bypasses
  entries resolved outside it; regression tests use realistic lockfile
  fixtures with `resolved` URLs in both directions.
- **Instruction/agent updated:** none — fixtures for lockfile-driven tools
  must include the `resolved` field from now on; recorded here.

---

### 2026-11-03 — The security hook scans ALL tool-call fields, including descriptions

- **Date:** 2026-11-03
- **Rule violated:** (variant of the 2026-10-05 commit-message block)
- **Affected files:** `.github/hooks/scripts/enforce-security.sh`
- **What happened:** During the M.1 dogfooding, four bash calls were denied
  even though the *command* was legal — the dangerous literal appeared in the
  tool call's `description` field, which the hook scans as part of the
  combined toolArgs. The unified observability log (AI-3.3) diagnosed it in
  one query — its first real-world payoff, the same day it shipped.
- **Correction applied:** none needed in the hook (conservative scanning is
  intended); the practice rule is: keep dangerous command literals out of
  descriptions and messages, or document the sanctioned path explicitly.
- **Instruction/agent updated:** none — recorded here for future sessions.

---

### 2026-11-03 — New files fail Biome formatting on the first commit attempt

- **Date:** 2026-11-03
- **Rule violated:** Required Validation Commands (lint before declaring done)
- **Affected files:** several new files across the L.1/L.2/AI-4.2/AI-3.3/J
  commits
- **What happened:** Four times today, the first commit of a freshly written
  file failed the pre-commit because the new code had not been through
  `biome check --write` (line wrapping, spacing). Every time the fix was
  `lint:fix` + recommit — pure friction.
- **Correction applied:** run `npm run lint:fix` (or `lint`) on new files
  *before* the first commit attempt, not after the failure.
- **Instruction/agent updated:** none — practice rule recorded here.

---

### 2026-11-03 — Never act on analyzer output before validating pattern coverage

- **Date:** 2026-11-03
- **Rule violated:** Verify changes actually work before declaring done —
  and a linter/analyzer you just wrote is itself unproven code.
- **Affected files:** `tools/check-dead-code.js`, 11 files touched by a
  scripted unexport pass
- **What happened:** The first version of the dead-code scanner missed two
  real consumption patterns (`require(...).member()` inline access and
  alias-indirected test harnesses). Acting on its candidate list with a
  scripted unexport pass broke **35 tests**; recovery required reverting the
  pass and teaching the analyzer both patterns.
- **Correction applied:** The scanner learned inline member access (any
  layout), alias constants with first-declaration-wins, and textual fallback
  for harness indirection. A triage rule was added to the
  `code-review-pass` skill: after acting on any dead-code candidate, the
  full `npm test` suite is the arbiter and must stay green.
- **Instruction/agent updated:** `.github/skills/code-review-pass/SKILL.md`
  (axis 3 triage rules). Rule of thumb: analyzer output is a *candidate
  list*, never a delete list — the test suite arbitrates.

---

### 2026-11-03 — Manual file lists drift; guard them with completeness tests

- **Date:** 2026-11-03
- **Rule violated:** Deterministic, auditable behavior / defence-in-depth (a
  gate that cannot see drift is not a gate).
- **Affected files:** `tools/install-defences.js`,
  `tools/install-defences.test.js`
- **What happened:** `FILES_TO_COPY` — the authoritative list of files the
  installer copies to adopters — is manual. Phases H.1, L.1, and L.2 added
  `concurrency.js`, `semver.js`, `update-engines.js`, and `check-npmrc.js`
  without registering them. The adopted toolset would break at `require`
  time, and the `install-defences-dry-run` CI job could not see it because
  it only hashes files already on the list.
- **Correction applied:** missing files registered; new completeness test
  walks the real `tools/` tree and fails unless every file is either in
  `FILES_TO_COPY` or under an explicitly justified `EXCLUDED_FROM_ADOPTION`
  prefix (`tools/e2e/**`).
- **Instruction/agent updated:** none — the test is self-enforcing. Rule of
  thumb: any hand-maintained list that must mirror the filesystem needs a
  test that walks the filesystem.

---

### 2026-11-03 — Version-coupled test fixtures break on engine bumps

- **Date:** 2026-11-03
- **Rule violated:** Fixtures must be deterministic *and* stable across
  intentional version bumps (educational-code-quality: document hardcoded
  fixture values — these were documented but still coupled to the live pin).
- **Affected files:** `tools/check-engines.test.js`
- **What happened:** The `satisfies` test derived the target version from the
  live `engines` field but hardcoded the neighbor versions (`24.20.0`,
  `11.17.5`, …). Updating engines `24.19.0 → 24.22.2` (Fase L.0) turned a
  `true` expectation into `false` — the first engine bump broke the suite.
- **Correction applied:** Neighbor versions are now computed from the live
  pin (minor/patch ±1), with a comment explaining why; the test survives any
  future engine update/upgrade.
- **Instruction/agent updated:** none — but Fase L.1 (`update-engines.js`)
  must treat "tests with version-coupled fixtures" as a known failure class
  and run the full suite as the final gate after any engine change.

---

### 2026-10-08 — Date-stamped generated files break drift checks

- **Date:** 2026-10-08
- **Rule violated:** Deterministic, auditable behavior (tests must not depend
  on wall-clock).
- **Affected files:** `.github/skills/scripts/generate-skills-index.js`,
  `.github/skills/README.md`
- **What happened:** The generated skills index embedded `Last generated:
  <date>`, so the drift check (`--check` in `npm test`) failed on the next
  day without any content change — a false positive that would train
  contributors to ignore the check.
- **Correction applied:** the generator no longer embeds the generation date;
  the README points to git history for chronology.
- **Instruction/agent updated:** none — the fix is self-documenting in the
  generator comment and README note.

---

### 2026-10-07 — `context: fork` has no observable effect in VS Code 1.141

- **Date:** 2026-10-07
- **Rule violated:** Validate behavioral claims, not just file correctness.
- **Affected files:** `.github/skills/*/SKILL.md` (6 forked skills),
  `docs/{en,pt-BR}/ai-guidelines.md`
- **What happened:** AI-2.1 added `context: fork` to six skills. The
  frontmatter is spec-valid and the sanity suite is green, but invoking
  `/project-status-evaluation` in both the Copilot SDK harness and the Agents
  Window (VS Code 1.141.0, `skillTool.enabled` on) executed the skill
  inline/background with all intermediate steps visible — no subagent
  indication in either environment.
- **Correction applied:** kept the field (harmless when unsupported, may
  activate in future releases) and documented the observed behavior plus the
  re-validation trigger (VS Code updates) in the bilingual ai-guidelines.
- **Update (2026-11-03, VS Code 1.144.1):** re-tested as scheduled — a forked
  skill (`context-recovery`) loaded inline at session start with no fork
  indication; the 1.144 release notes don't mention `context: fork` at all.
  Same conclusion: field kept, re-validate on the next VS Code update.
- **Instruction/agent updated:** `docs/en/ai-guidelines.md`,
  `docs/pt-BR/ai-guidelines.md`.

---

### 2026-10-05 — Diagnostics on stdout corrupt the node:test runner

- **Date:** 2026-10-05
- **Rule violated:** Command contracts — stdout must stay machine-parseable.
- **Affected files:** `tools/check-updates.js`, `tools/check-updates.test.js`
- **What happened:** Making the offline/sync warnings unconditional (Fase F.0)
  printed ℹ️/⚠️ messages to stdout mid-TAP-stream; the parent `node --test`
  runner failed with "Unable to deserialize cloned data due to invalid or
  unsupported version" and the whole `tools/integration.test.js` file died.
- **Correction applied:** Routed all safety diagnostics to stderr
  (`console.error`) — semantically correct, keeps stdout clean for
  `--format=json`, and keeps warnings visible under `--silent`.
- **Instruction/agent updated:** None; the rule is now encoded in the
  `check-updates.js` header comment and covered by tests asserting the
  stderr channel.

---

### 2026-10-05 — Prompt files removed in VS Code 1.140

- **Date:** 2026-10-05
- **Rule violated:** AI customizations must stay compatible with the supported
  VS Code customization surface.
- **Affected files:** `.github/prompts/*.prompt.md` (deleted),
  `.github/skills/*/SKILL.md`, `docs/en/ai-guidelines.md`,
  `docs/pt-BR/ai-guidelines.md`
- **What happened:** VS Code 1.140 removed support for
  `.github/prompts/*.prompt.md`. An uncommitted conversion moved the nine
  prompts into `.github/skills/` but kept redundant `description` fields equal
  to the skill name and prompt-style placeholders, and left 18 broken links in
  the bilingual AI guidelines, which made `npm test` fail. The fourteen
  pre-existing skills also used the legacy experimental format (`name` in Title
  Case, `applyTo`, `tools`), which VS Code silently fails to load because the
  `name` did not match the folder name.
- **Correction applied:** Rewrote all skill frontmatters to the Agent Skills
  specification (kebab-case `name` equal to the folder, descriptive
  `description` with what/when, `argument-hint` where input is expected),
  merged five overlapping prompt/skill pairs into single skills, updated all
  references, and added `.github/skills/skills.sanity.test.js` to `npm test` so
  spec violations fail loudly in CI instead of silently in the IDE.
- **Instruction/agent updated:**
  `.github/instructions/file-organization.instructions.md`,
  `.github/agents/repository-organization.agent.md`,
  `.github/skills/self-review/SKILL.md`,
  `docs/en/ai-guidelines.md`, `docs/pt-BR/ai-guidelines.md`.

---

---

### 2026-09-09 — Invented VS Code hooks schema

- **Date:** 2026-09-09
- **Rule violated:** Context Before Action / do not invent APIs
- **Affected files:** `.github/hooks/*.json`, `docs/en/ai-guidelines.md`, `docs/pt-BR/ai-guidelines.md`
- **What happened:** Hooks were created using a non-existent `$schema` URL
  (`https://code.visualstudio.com/schemas/hooks`) and an invented structure
  with `id`, `enabled`, `rules`, `trigger`, `afterEdit`, `userRequest`, and
  `action` fields. The real schema is defined by the GitHub Copilot hooks
  reference. The invented URL is a known-dead reference and remains in this
  log only as a record of the mistake.
- **Correction applied:** Rewrote all hooks to use `{ "version": 1, "hooks": { ... } }`,
  valid events (`preToolUse`, `postToolUse`, `sessionStart`), `command` entries
  with `bash` scripts, and `matcher` filters. Moved implementation logic to
  `.github/hooks/scripts/*.sh`. Consolidated `detect-docs-drift` and
  `validate-command-contract` into `auto-lint-test.json`. Replaced fragile
  `sed` JSON parsing with a shared Node.js helper (`parse-hook-input.js`) to
  avoid malformed payloads bypassing security checks. Updated docs and plans.
- **Instruction/agent updated:** `.github/hooks/*.json`,
  `.github/hooks/scripts/*.sh`, `.github/hooks/scripts/parse-hook-input.js`,
  `docs/en/ai-guidelines.md`, `docs/pt-BR/ai-guidelines.md`, `.github/PLAN.md`,
  `TODO.md`

---

---

### 2026-09-08 — Subagent lacked file-creation tools

- **Date:** 2026-09-08
- **Rule violated:** Agent customization / tool declarations
- **Affected files:** `.github/agents/*.agent.md`, `.github/skills/subagent-invocation/SKILL.md`, `.github/ai-lessons-learned.md`
- **What happened:** During Phase E, the `docs` agent was invoked via `runSubagent`
  to create 23 new documentation files. The agent declined because its YAML
  frontmatter only declared `read_file`, `replace_string_in_file`,
  `multi_replace_string_in_file`, `grep_search`, and `run_in_terminal`, but not
  `create_file`, `create_directory`, `file_search`, or `list_dir`.
- **Correction applied:** Added `create_file`, `create_directory`, `file_search`,
  and `list_dir` to all agents in `.github/agents/`. Added `fetch_webpage` to
  `security` and `compliance` agents for external reference verification.
  Created `.github/skills/subagent-invocation/SKILL.md` to enforce a pre-flight
  tool check before delegation.
- **Instruction/agent updated:** `.github/agents/*.agent.md`,
  `.github/skills/subagent-invocation/SKILL.md`,
  `.github/ai-lessons-learned.md`

---

### 2026-09-08 — Subagent governance expanded

- **Date:** 2026-09-08
- **Rule violated:** Subagent Invocation / continuous improvement
- **Affected files:** `.github/skills/subagent-invocation/SKILL.md`,
  `.github/agents/README.md`, `.github/agents/scripts/generate-capability-matrix.js`,
  `.github/agents/agents.sanity.test.js`, `.github/ISSUE_TEMPLATE/ai-tool-gap.yml`,
  `.github/hooks/subagent-invocation.json`,
  `.github/hooks/scripts/subagent-invocation.sh`,
  `.github/hooks/scripts/subagent-invocation.test.js`,
  `docs/en/ai-guidelines.md`, `docs/pt-BR/ai-guidelines.md`
- **What happened:** After fixing the immediate tool-access problem, the same
  class of failure could recur because there was no automated way to detect
  when an agent lacked the tools required for a delegated task.
- **Correction applied:** Expanded `subagent-invocation` into a governance layer:
  added a decision tree, pre/post-delegation checklists, prompt templates,
  anti-patterns, and recovery steps in the skill; created an auto-generated
  agent capability matrix in `.github/agents/README.md` with a generator script;
  added `agents.sanity.test.js` to enforce minimum tool rules per agent domain;
  created an issue template for AI tool gaps; added a lifecycle hook that
  validates `runSubagent` calls and emits educational, warning, or blocking
  context; updated bilingual docs.
- **Instruction/agent updated:** All files listed above plus
  `.github/ai-lessons-learned.md`.

---

### 2026-09-04 — Plan persisted only to session memory

- **Date:** 2026-09-04
- **Rule violated:** Session Continuity and Plan Recovery
- **Affected files:** `/memories/session/plan.md`, `.github/PLAN.md`,
  `.github/copilot-instructions.md`
- **What happened:** After planning the trust score dashboard, the detailed
  plan was saved only to `/memories/session/plan.md`. The authoritative
  `.github/PLAN.md` still contained the older, high-level plan, creating a
  divergence risk if session memory were lost before implementation.
- **Correction applied:** Synced the trust score dashboard plan into
  `.github/PLAN.md`; updated `.github/copilot-instructions.md` to require
  dual persistence (authoritative + session copy) and to state that
  `.github/PLAN.md` always takes precedence when the two diverge.
- **Instruction/agent updated:** `.github/PLAN.md`,
  `.github/copilot-instructions.md`

---

### 2026-09-03 — Session memory loss

- **Date:** 2026-09-03
- **Rule violated:** Context Before Action / continuity
- **Affected files:** `/memories/session/plan.md`, `.github/PLAN.md`
- **What happened:** A VS Code chat section failure cleared session memory,
  making the current plan inaccessible and forcing reconstruction from scratch.
- **Correction applied:** Created `.github/PLAN.md` as authoritative,
  versioned plan; added `/memories/` to `.gitignore`; updated
  `.github/copilot-instructions.md`; and created the
  `.github/skills/context-recovery/SKILL.md` skill.
- **Instruction/agent updated:** `.github/copilot-instructions.md`,
  `.github/skills/context-recovery/SKILL.md`

---

## Review Cadence

Review this log at the end of each phase or before tagging a release. If the same mistake appears more than once, update the top-level `.github/copilot-instructions.md` or the relevant domain-specific instruction/agent file.
