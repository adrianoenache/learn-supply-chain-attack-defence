### 2026-12-06 — Scheduled full reviews cover code and human docs, not only AI infra

- **Decision:** The pre-release full review (TODO, recurring) covers three
  surfaces, each with per-file verdicts: `.github/` (AI infra),
  `tools/check-*.js` + `tools/lib/` (the defence gates — the code that must
  be most correct), and `docs/{en,pt-BR}/` (human documentation, which has
  the same drift classes: stale references, frozen numbers, broken samples).
- **Context:** The 2026-12-06 complete review of the AI infra caught 10
  findings invisible to pattern sweeps: semantic drift (files anchored to a
  shipped milestone), a broken embedded snippet (release-checklist), stale
  references after the config move, and a frozen test count. The maintainer
  asked what this says about code reviews — the same classes apply to code
  (compilable ≠ current) and to human docs (we already had the fictional
  sample-outputs incident, Fase N).
- **Rejected alternative:** Trusting pattern gates alone — they prove the
  presence of a pattern, never the freshness of meaning.
- **Consequences:** Every pre-release runs the full review over the three
  surfaces; the reviewer reports per-file verdicts (reviewed-clean or
  changed-with-reason); for multi-model coverage, at least one surface per
  cycle is reviewed by a different model family (AI-5/Cowork principle:
  the reviewer's blind spot is the author's).
