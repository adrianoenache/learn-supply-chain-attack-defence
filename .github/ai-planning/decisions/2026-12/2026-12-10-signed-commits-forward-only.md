### 2026-12-10 — Signed commits enforced forward-only; one-time ruleset bypass documented

- **Decision:** Commit signing (SSH, ed25519) is required on `main` and `dev`
  **from 2026-12-10 forward**. The pre-existing unsigned history stays as-is
  (no rewrite). The merge of PR #152 (dev → main, scorecard remediation) was
  executed under a **one-time, time-boxed bypass** of the dev-targeting
  rulesets: the maintainer added "Repository admin" as a bypass actor,
  merged, and removed the bypass immediately after (~2 minutes, visible in
  the repository audit log). The bypass covered both blocking rules
  (signatures and Restrict updates); the latter was then removed permanently
  as a rule (see Context).
- **Context:** The hardening session of 2026-12-10 enabled "Require signed
  commits" on both protected branches while local git had no signing
  configured. PR #152 was then blocked by **two** rules: the ruleset requires
  verified signatures on all commits entering the branch (dev carried
  unsigned local commits made before the configuration) — and, discovered one
  merge later (PR #153), **"Restrict updates"** had also been enabled on both
  rulesets with an empty bypass list, which blocks *anyone* from updating the
  ref, including via web-UI PR merges. Local SSH signing was set up the same
  evening (`gpg.format=ssh`, `commit.gpgsign=true`, `tag.gpgsign=true`,
  allowed-signers file), so every commit and tag created after 2026-12-10 is
  signed — including future release tags, which will improve the
  Signed-Releases scorecard check. "Restrict updates" was **removed from both
  rulesets**: it is designed for immutable refs (release tags, bot-owned
  branches), and over a require-PR + checks + signatures flow it adds no
  protection — only friction. Lesson: restriction without a threat target is
  not security; every ruleset rule needs a stated purpose.
- **Rejected alternative:** Rewriting dev's history with
  `git rebase --rebase-merges --gpg-sign` + force-push. Rejected because it
  (1) still requires a ruleset exception window — on dev, for the force-push;
  (2) re-creates GitHub-signed merge commits (PR merges, dependabot updates)
  with a local key, degrading provenance evidence; (3) orphans the SHAs
  referenced by PR pages and green CI runs, breaking the audit trail; and
  (4) repaints the past — contrary to this project's immutable-evidence
  philosophy (manifest hashes, SBOM, audit logs).
- **Consequences:** Main and dev histories contain unsigned commits up to
  2026-12-10 and signed commits after — the boundary is explicit and
  documented here. Scorecard note: the Branch-Protection check stayed at
  4/10 after the ruleset hardening; the residual is structural (required
  approvals = 0 by the solo-maintainer decision in the 2026-12-10 scorecard
  ADR, plus the check's partial support for modern rulesets vs. classic
  branch protection rules). Overall score moved 5.5 → 6.9 with the
  Token-Permissions, Security-Policy, and SAST remediations.
