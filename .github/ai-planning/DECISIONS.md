# Architecture & Process Decisions

Lightweight ADRs (Architecture Decision Records) for this project. Unlike
`CHANGELOG.md` (what changed) and `.github/ai-lessons-learned.md` (mistakes),
this file records **why** a path was chosen and which alternative was rejected.

## Format

```
### YYYY-MM-DD — Short decision title

- **Decision:** What was decided.
- **Context:** What forced the decision.
- **Rejected alternative:** What was not chosen, and why.
- **Consequences:** What becomes easier or harder because of it.
```

Keep entries concise; link to the phase/commit for detail.

---

> **Índice de ADRs.** Cada ADR vive em `decisions/<AAAA-MM>/<data>-<slug>.md`.
> Novo ADR: arquivo próprio (template na skill `record-decision`) + uma linha
> aqui, sempre no topo da lista.

- **2026-12-11** — Complete the AI infrastructure audit before release provenance → [`2026-12/2026-12-11-ai-audit-before-release-provenance.md`](decisions/2026-12/2026-12-11-ai-audit-before-release-provenance.md)

- **2026-12-10** — Signed commits enforced forward-only; one-time ruleset bypass documented → [`2026-12/2026-12-10-signed-commits-forward-only.md`](decisions/2026-12/2026-12-10-signed-commits-forward-only.md)

- **2026-12-10** — OpenSSF Scorecard 5.5: remediation adopted, four checks deferred → [`2026-12/2026-12-10-scorecard-remediation-and-deferrals.md`](decisions/2026-12/2026-12-10-scorecard-remediation-and-deferrals.md)

- **2026-12-08** — VS Code marketplace as a distribution channel is deferred (tied to the ESM review) → [`2026-12/2026-12-08-vscode-marketplace-deferred.md`](decisions/2026-12/2026-12-08-vscode-marketplace-deferred.md)

- **2026-12-06** — Scheduled full reviews cover code and human docs, not only AI infra → [`2026-12/2026-12-06-review-cadence-code-and-docs.md`](decisions/2026-12/2026-12-06-review-cadence-code-and-docs.md)

- **2026-12-05** — Clarity is never sacrificed; when it is, the constraint is wrong → [`2026-12/2026-12-05-clarity-is-never-sacrificed.md`](decisions/2026-12/2026-12-05-clarity-is-never-sacrificed.md)

- **2026-10-05** — One-shot prompts become on-demand skills (VS Code 1.140) → [`2026-10/2026-10-05-one-shot-prompts-become-on-demand-skills-vs-code-1-140.md`](decisions/2026-10/2026-10-05-one-shot-prompts-become-on-demand-skills-vs-code-1-140.md)
- **2026-10-05** — Merge overlapping skill pairs instead of keeping both → [`2026-10/2026-10-05-merge-overlapping-skill-pairs-instead-of-keeping-both.md`](decisions/2026-10/2026-10-05-merge-overlapping-skill-pairs-instead-of-keeping-both.md)
- **2026-10-05** — Safety warnings bypass `--silent` and go to stderr → [`2026-10/2026-10-05-safety-warnings-bypass-silent-and-go-to-stderr.md`](decisions/2026-10/2026-10-05-safety-warnings-bypass-silent-and-go-to-stderr.md)
- **2026-10-05** — Apply age-gated intermediates for quarantined packages (F.4) → [`2026-10/2026-10-05-apply-age-gated-intermediates-for-quarantined-packages-f-4.md`](decisions/2026-10/2026-10-05-apply-age-gated-intermediates-for-quarantined-packages-f-4.md)
- **2026-10-06** — Repair-oriented blocking messages (APPA lite) → [`2026-10/2026-10-06-repair-oriented-blocking-messages-appa-lite.md`](decisions/2026-10/2026-10-06-repair-oriented-blocking-messages-appa-lite.md)
- **2026-10-06** — Phase AI-3 split by dependency instead of a monolithic phase → [`2026-10/2026-10-06-phase-ai-3-split-by-dependency-instead-of-a-monolithic-phase.md`](decisions/2026-10/2026-10-06-phase-ai-3-split-by-dependency-instead-of-a-monolithic-phase.md)
- **2026-10-08** — Document, don't extract, the formatters and CLI patterns → [`2026-10/2026-10-08-document-don-t-extract-the-formatters-and-cli-patterns.md`](decisions/2026-10/2026-10-08-document-don-t-extract-the-formatters-and-cli-patterns.md)
- **2026-10-08** — Zero required approvers while the project has a single maintainer → [`2026-10/2026-10-08-zero-required-approvers-while-the-project-has-a-single-maint.md`](decisions/2026-10/2026-10-08-zero-required-approvers-while-the-project-has-a-single-maint.md)
- **2026-10-08** — Generated files never embed a generation date → [`2026-10/2026-10-08-generated-files-never-embed-a-generation-date.md`](decisions/2026-10/2026-10-08-generated-files-never-embed-a-generation-date.md)
- **2026-11-03** — npm version always tracks the Node.js bundled release → [`2026-11/2026-11-03-npm-version-always-tracks-the-node-js-bundled-release.md`](decisions/2026-11/2026-11-03-npm-version-always-tracks-the-node-js-bundled-release.md)
- **2026-11-03** — Engine management (Fase L) runs before the docs phase (Fase I) → [`2026-11/2026-11-03-engine-management-fase-l-runs-before-the-docs-phase-fase-i.md`](decisions/2026-11/2026-11-03-engine-management-fase-l-runs-before-the-docs-phase-fase-i.md)
- **2026-11-03** — Scaffolding features target v1.1.0; dogfooding stays pre-release → [`2026-11/2026-11-03-scaffolding-features-target-v1-1-0-dogfooding-stays-pre-rele.md`](decisions/2026-11/2026-11-03-scaffolding-features-target-v1-1-0-dogfooding-stays-pre-rele.md)
- **2026-11-03** — Commit granularity is advisory-only, with fixed thresholds → [`2026-11/2026-11-03-commit-granularity-is-advisory-only-with-fixed-thresholds.md`](decisions/2026-11/2026-11-03-commit-granularity-is-advisory-only-with-fixed-thresholds.md)
- **2026-11-03** — min-release-age=7: native npm age gate, formalized retroactively → [`2026-11/2026-11-03-min-release-age-7-native-npm-age-gate-formalized-retroactive.md`](decisions/2026-11/2026-11-03-min-release-age-7-native-npm-age-gate-formalized-retroactive.md)
- **2026-11-03** — Node --permission is not an install-time sandbox → [`2026-11/2026-11-03-node-permission-is-not-an-install-time-sandbox.md`](decisions/2026-11/2026-11-03-node-permission-is-not-an-install-time-sandbox.md)
- **2026-11-03** — Unified hook observability log is local-only and bounded → [`2026-11/2026-11-03-unified-hook-observability-log-is-local-only-and-bounded.md`](decisions/2026-11/2026-11-03-unified-hook-observability-log-is-local-only-and-bounded.md)
- **2026-11-03** — Non-registry dependencies are classified, never failed by registry gates → [`2026-11/2026-11-03-non-registry-dependencies-are-classified-never-failed-by-reg.md`](decisions/2026-11/2026-11-03-non-registry-dependencies-are-classified-never-failed-by-reg.md)
- **2026-11-03** — AI-3.1: inject-context optimization is a documented don't-do → [`2026-11/2026-11-03-ai-3-1-inject-context-optimization-is-a-documented-don-t-do.md`](decisions/2026-11/2026-11-03-ai-3-1-inject-context-optimization-is-a-documented-don-t-do.md)
- **2026-11-03** — The model is not the security boundary; payloads are validated before trust → [`2026-11/2026-11-03-the-model-is-not-the-security-boundary-payloads-are-validate.md`](decisions/2026-11/2026-11-03-the-model-is-not-the-security-boundary-payloads-are-validate.md)
- **2026-11-03** — Dead-code detection is an advisory tool, never a hard gate → [`2026-11/2026-11-03-dead-code-detection-is-an-advisory-tool-never-a-hard-gate.md`](decisions/2026-11/2026-11-03-dead-code-detection-is-an-advisory-tool-never-a-hard-gate.md)
- **2026-11-04** — "Restrict updates" belongs to frozen refs, never to merge targets → [`2026-11/2026-11-04-restrict-updates-belongs-to-frozen-refs-never-to-merge-targe.md`](decisions/2026-11/2026-11-04-restrict-updates-belongs-to-frozen-refs-never-to-merge-targe.md)
- **2026-11-05** — Post-release: archive completed phases out of PLAN/TODO → [`2026-11/2026-11-05-post-release-archive-completed-phases-out-of-plan-todo.md`](decisions/2026-11/2026-11-05-post-release-archive-completed-phases-out-of-plan-todo.md)
- **2026-11-05** — Extract shared output primitives (Phase N), keep domain rendering per tool → [`2026-11/2026-11-05-extract-shared-output-primitives-phase-n-keep-domain-renderi.md`](decisions/2026-11/2026-11-05-extract-shared-output-primitives-phase-n-keep-domain-renderi.md)
- **2026-11-05** — update-engines: skip malformed dist entries; fail-closed only on decision-relevant ones → [`2026-11/2026-11-05-update-engines-skip-malformed-dist-entries-fail-closed-only-.md`](decisions/2026-11/2026-11-05-update-engines-skip-malformed-dist-entries-fail-closed-only-.md)
- **2026-11-05** — Releases run in an isolated git worktree → [`2026-11/2026-11-05-releases-run-in-an-isolated-git-worktree.md`](decisions/2026-11/2026-11-05-releases-run-in-an-isolated-git-worktree.md)
- **2026-11-05** — Merge-back main→dev after every release, via an intermediate branch → [`2026-11/2026-11-05-merge-back-maindev-after-every-release-via-an-intermediate-b.md`](decisions/2026-11/2026-11-05-merge-back-maindev-after-every-release-via-an-intermediate-b.md)
- **2026-11-06** — Full Gitflow with plain git commands (no plugin) → [`2026-11/2026-11-06-full-gitflow-with-plain-git-commands-no-plugin.md`](decisions/2026-11/2026-11-06-full-gitflow-with-plain-git-commands-no-plugin.md)
- **2026-11-12** — Microsoft Copilot Cowork case study: convergences and adopted improvements → [`2026-11/2026-11-12-microsoft-copilot-cowork-case-study-convergences-and-adopted.md`](decisions/2026-11/2026-11-12-microsoft-copilot-cowork-case-study-convergences-and-adopted.md)
- **2026-11-12** — Gates prove they check: audit results and the written convention → [`2026-11/2026-11-12-gates-prove-they-check-audit-results-and-the-written-convent.md`](decisions/2026-11/2026-11-12-gates-prove-they-check-audit-results-and-the-written-convent.md)
- **2026-11-12** — A dated section dies when its last item closes (TODO/PLAN hygiene) → [`2026-11/2026-11-12-a-dated-section-dies-when-its-last-item-closes-todo-plan-hyg.md`](decisions/2026-11/2026-11-12-a-dated-section-dies-when-its-last-item-closes-todo-plan-hyg.md)
- **2026-11-12** — plan-history.md: history as a consultable record, not a working file → [`2026-11/2026-11-12-plan-history-md-history-as-a-consultable-record-not-a-workin.md`](decisions/2026-11/2026-11-12-plan-history-md-history-as-a-consultable-record-not-a-workin.md)
- **2026-11-22** — M365 Copilot "Secure AI Supply Chain Framework" proposal: selective adoption → [`2026-11/2026-11-22-m365-copilot-secure-ai-supply-chain-framework-proposal-selec.md`](decisions/2026-11/2026-11-22-m365-copilot-secure-ai-supply-chain-framework-proposal-selec.md)
- **2026-11-22** — Fase Q gates are scaffold candidates, not just internal hygiene → [`2026-11/2026-11-22-fase-q-gates-are-scaffold-candidates-not-just-internal-hygie.md`](decisions/2026-11/2026-11-22-fase-q-gates-are-scaffold-candidates-not-just-internal-hygie.md)
- **2026-12-01** — Course review: AI-5 reviews, file organization, Node 26 timing, config extraction → [`2026-12/2026-12-01-course-review-ai-5-reviews-file-organization-node-26-timing-.md`](decisions/2026-12/2026-12-01-course-review-ai-5-reviews-file-organization-node-26-timing-.md)
- **2026-12-01** — .github/ai/ rejected: customization discovery is by fixed first-level path → [`2026-12/2026-12-01-github-ai-rejected-customization-discovery-is-by-fixed-first.md`](decisions/2026-12/2026-12-01-github-ai-rejected-customization-discovery-is-by-fixed-first.md)
- **2026-12-01** — Quality instructions are AI-generated per project, not a static bundle → [`2026-12/2026-12-01-quality-instructions-are-ai-generated-per-project-not-a-stat.md`](decisions/2026-12/2026-12-01-quality-instructions-are-ai-generated-per-project-not-a-stat.md)
- **2026-12-01** — Q.2 redefined: justify cohesion and guard semantics, do not decompose → [`2026-12/2026-12-01-q-2-redefined-justify-cohesion-and-guard-semantics-do-not-de.md`](decisions/2026-12/2026-12-01-q-2-redefined-justify-cohesion-and-guard-semantics-do-not-de.md)
- **2026-12-01** — Q.3 closed as a documented convention, not a console→formatters mass migration → [`2026-12/2026-12-01-q-3-closed-as-a-documented-convention-not-a-consoleformatter.md`](decisions/2026-12/2026-12-01-q-3-closed-as-a-documented-convention-not-a-consoleformatter.md)
- **2026-12-01** — OpenSSF Scorecard is release-gated (default-branch-only action) → [`2026-12/2026-12-01-openssf-scorecard-is-release-gated-default-branch-only-actio.md`](decisions/2026-12/2026-12-01-openssf-scorecard-is-release-gated-default-branch-only-actio.md)
- **2026-12-01** — Lesson logging is a moment-of-fix checkpoint, not an end-of-day task → [`2026-12/2026-12-01-lesson-logging-is-a-moment-of-fix-checkpoint-not-an-end-of-d.md`](decisions/2026-12/2026-12-01-lesson-logging-is-a-moment-of-fix-checkpoint-not-an-end-of-d.md)
- **2026-12-02** — Language/runtime evolution: ESM, TypeScript, and a Rust sibling (evaluation, deferred) → [`2026-12/2026-12-02-language-runtime-evolution-esm-typescript-and-a-rust-sibling.md`](decisions/2026-12/2026-12-02-language-runtime-evolution-esm-typescript-and-a-rust-sibling.md)
- **2026-12-02** — Defence config extracted to .sca-defence.config.json → [`2026-12/2026-12-02-defence-config-extracted-to-sca-defence-config-json.md`](decisions/2026-12/2026-12-02-defence-config-extracted-to-sca-defence-config-json.md)
- **2026-12-04** — Engines policy: floor in the toolkit, exact pin is an adopter choice → [`2026-12/2026-12-04-engines-policy-floor-in-the-toolkit-exact-pin-is-an-adopter-.md`](decisions/2026-12/2026-12-04-engines-policy-floor-in-the-toolkit-exact-pin-is-an-adopter-.md)
