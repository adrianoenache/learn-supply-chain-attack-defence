### 2026-12-01 — Q.3 closed as a documented convention, not a console→formatters mass migration

- **Decision:** Q.3 ("migrate console.* to formatters.js") is closed by
  DOCUMENTING the output convention, not by migrating the remaining direct
  `console.*` calls. Rule: structured reports (status, lists, summaries) use
  `tools/lib/formatters.js`; interactive prompts, dry-run narration, and
  one-off diagnostics use `console` directly (conversational I/O).
- **Context:** Classification of the 8 heaviest console users showed two
  disjoint groups: (a) the four structured-report tools (check-updates,
  check-package-age, check-licenses, check-external-urls) ALREADY use
  formatItem/renderSummary — Phase N migrated them; (b) the four interactive
  workflows (add-package, update-packages, install-defences, setup-bootstrap)
  whose console output is conversational (prompts, dry-run narration, install
  progress), where routing through a status formatter would be semantically
  wrong (a "✓ OK" inside a prompt is not a report line).
- **Rejected alternative:** Migrating all ~200 remaining console calls in the
  four interactive workflows — a large, high-regression-risk diff on critical
  defence code for a cosmetic gain, worsening interactive UX. Same anti-pattern
  Q.2 taught us to veto.
- **Consequences:** The convention is recorded in the
  `code-quality-standards` rubric (Layer discipline) and the
  `code-quality.javascript.instructions.md`, so future code and future AIs
  apply it without re-deriving it. No production code changed.
