# References

This page collects useful links for the defenses implemented in this project and for related supply-chain security topics. The extra sections below are **reference only** — they are not part of the project's code, but they can help you decide what to implement in your own repositories.

## Project References

- [npm audit](https://docs.npmjs.com/cli/commands/npm-audit)
- [npm audit signatures](https://docs.npmjs.com/cli/commands/npm-audit#audit-signatures)
- [npm ci](https://docs.npmjs.com/cli/commands/npm-ci)
- [npm config](https://docs.npmjs.com/cli/commands/npm-config)
- [Husky](https://typicode.github.io/husky/)
- [Node.js test runner](https://nodejs.org/api/test.html)
- [OpenSSF Scorecard](https://github.com/ossf/scorecard)
- [A successful Git branching model (Vincent Driessen, 2010)](https://nvie.com/posts/a-successful-git-branching-model/) — the Gitflow model this repository follows with plain git commands; see [Git Workflow](git-workflow.md).
- [gitworkflows(7) — official git documentation](https://git-scm.com/docs/gitworkflows) — upstream's own description of topic/release/hotfix branch flows.

## AI Agent Security

Academic and industry references relevant to the project's AI customization layer (`.github/` hooks, skills, and agents).

- [APPA: Recoverable Information-Flow Control for Real-World LLM Agents (arXiv:2607.24625)](https://arxiv.org/abs/2607.24625v2) — dual-phase reference monitor (pre-dispatch + output validation), disposable taint-confined branches, and repair-instead-of-abort recovery. Inspired plan items AI-2.7.5 and AI-3.2.
- [How we built Copilot Cowork: Python-to-Rust migration (Microsoft Command Line, 2026-11-02)](https://commandline.microsoft.com/how-we-built-copilot-cowork-python-to-rust-migration/) — six practices from a team whose agents wrote most of the code: spec before code, narrow agents inside clear boundaries (host decides, model never holds credentials), checks that must prove they checked something, team learnings committed to the repo, codebase shaped for parallel work, and automated loops with targets and limits. Compared against this repository's AI infrastructure in DECISIONS.md (ADR 2026-11-12).
- [Modern Web Guidance (Chrome, cross-browser with Firefox/Edge — v1.0, 2026-11-10)](https://developer.chrome.com/docs/modern-web-guidance) — a skill pack that embeds web-platform expertise (accessibility, UX, performance, safe HTML/CSP security) into coding agents, with a public eval dashboard. **Not installed in this repository** (Node.js CLI tooling, zero front-end); the defended-install note applies to adopters: never `npx modern-web-guidance@latest install` directly — pin the package and add it through `defence:add` so age, signature, vulnerability, and license gates run first. It will be evaluated during the Astro 7.4 adoption dogfooding (see TODO.md).

- [OpenSpec — spec-driven development framework (Fission AI)](https://openspec.dev/) — a lightweight spec framework whose lifecycle (explore → propose → apply → verify → archive) closes the loop our three-field spec leaves open: implementation is verified against the spec and completed specs are archived. Abstracted as a convention candidate (TODO), not installed. [GitHub](https://github.com/Fission-AI/OpenSpec).
- [Technical Guidelines for AI Agent Containment (Canadian AI Safety Institute / U. Toronto / Vector Institute)](https://ised-isde.canada.ca/site/ised/en/technical-guidelines-ai-agent-containment) — 50 years of computer-security lessons applied to containing AI agents: security policies, enforcement mechanisms, containment procedures. Its premise (alignment + sandboxing alone are not enough) independently validates this project's APPA/hooks boundary. **Cited as the authority reference** for our containment model (hooks as enforcement mechanisms, deny-by-default for dangerous operations).
- [ASD-STE100 Simplified Technical English + AI (white paper)](https://www.asd-ste100.org/assets/files/WhitePaper-ASD-STE100_and_AI.pdf) — controlled technical writing (restricted vocabulary, unambiguous rules) applied to AI instructions: less ambiguity means fewer agent errors. Concept behind a controlled-writing convention for our instructions. ([STE downloads](https://www.asd-ste100.org/STE_downloads.html#article02-52).)
- [TokenEconomizer (Microsoft)](https://github.com/microsoft/TokenEconomizer) — black-box cost control for coding agents ([paper](https://arxiv.org/html/2610.22732v1); [VS Code/Copilot plugin](https://github.com/microsoft/TokenEconomizer/blob/main/plugin/README.md#github-copilot-in-vs-code)). Complements this repository's "credit efficiency" practice with an empirical, measured approach. IDE tooling, not a project dependency.
- [Copilot Fusion: #1 among coding agents, at one-third the cost (GitHub Blog, 2026-12-07)](https://blog.github.com/ai-and-ml/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/) — multi-model orchestration GA on all Copilot plans: a router picks a workflow (single, cascade, or critique), a model, and a reasoning effort per turn, with prompt-cache stability as a design constraint and routing policies as versioned data. First place on the Artificial Analysis Coding Agent Index v2.1 (score 60 at $4.13/task) and on Terminal-Bench 4.1 (71.2%). Relevant to this repository's multi-model attribution practice (`AI-Model:` commit trailer) and to the model-router features landing in VS Code 1.149/1.150.

## Extra References

### Secret Management

Tools for storing and retrieving sensitive values (API keys, tokens, database credentials) outside source code.

- [HashiCorp Vault OSS](https://www.vaultproject.io/) — Open-source secret manager. Self-hosted, free to use.
- [AWS Secrets Manager](https://aws.amazon.com/secrets-manager/) — Managed secret store. Paid; approximately **US$ 0.40 per secret/month** plus **US$ 0.05 per 10,000 API calls**. Prices vary by region.
- [Azure Key Vault](https://azure.microsoft.com/en-us/products/key-vault) — Managed secret and key store. Paid; approximately **US$ 0.03 per 10,000 operations** plus storage costs for keys/certificates. Prices vary by region.
- [Google Secret Manager](https://cloud.google.com/secret-manager) — Managed secret store. Paid; approximately **US$ 0.06 per secret/month** plus **US$ 0.03 per 10,000 accesses**. Prices vary by region.

### Artifact Signing and Provenance

Tools and frameworks for verifying that a published artifact was built from a trusted source.

- [Sigstore](https://www.sigstore.dev/) — Free, open-source standard for signing and verifying software artifacts. Includes [Cosign](https://github.com/sigstore/cosign) for container signing.
- [SLSA — Supply-chain Levels for Software Artifacts](https://slsa.dev/) — Free, open framework for improving artifact integrity and supply-chain security.

### SBOM Standards

Standards for describing the components of a software bill of materials.

- [CycloneDX](https://cyclonedx.org/) — Free, open-source SBOM standard maintained by OWASP.
- [SPDX](https://spdx.dev/) — Free, open-source SBOM standard maintained by the Linux Foundation and recognized as an ISO standard.

### Secret Scanning

Tools for detecting secrets accidentally committed to source control.

- [TruffleHog](https://trufflesecurity.com/trufflehog) — Open-source secret scanner. A commercial version with extra features is also available.
- [git-secrets](https://github.com/awslabs/git-secrets) — Free, open-source tool from AWS Labs that prevents committing secrets to Git.
