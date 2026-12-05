### 2026-12-01 — OpenSSF Scorecard is release-gated (default-branch-only action)

- **Decision:** The Scorecard workflow runs only on pushes to `main` (its
  original trigger); it is a release-gated check, not a per-dev-push check.
  The README badge resolves only after the first run publishes on main.
- **Context:** After adding `dev` to the trigger, a manual run on dev failed
  with "Only the default branch main is supported" — `scorecard-action`
  (v2.6.0) analyzes only the repository's default branch. The maintainer
  accepted leaving it for the release.
- **Rejected alternative:** Keeping `dev` in the trigger and tolerating the
  failing run — a permanently-red check on dev is noise, not signal.
- **Consequences:** The trigger is back to `branches: [main]` with the reason
  in a comment; the first published run happens on the next dev → main
  release merge (or a manual dispatch on main). Recorded in TODO under
  "Para o próximo release".
