### 2026-12-11 — Use resolvable references in operational text

- **Date:** 2026-12-11
- **Rule violated:** The current
  [controlled-writing convention](../../instructions/controlled-writing.instructions.md)
  puts clarity ahead of size budgets and gives each term one meaning.
- **Affected files:** [copilot-instructions.md](../../copilot-instructions.md).
- **What happened:** A short alias was introduced to stay within the
  always-on size target. The instruction told a new session to read
  `AIP/PLAN.md` as if it were a repository path. The incoming model could
  not resolve it and found the plan through the context-recovery skill.
- **Correction applied:** Confirmed the alias in commit `fa59ece` and
  identified the canonical root-relative path
  [`.github/ai-planning/PLAN.md`](../../ai-planning/PLAN.md). When an
  instruction tells the reader to find or run an artifact, use a
  resolvable path or the artifact's real identifier. Established acronyms
  remain fine in prose.
- **Instruction/agent updated:** None in this planning change. The
  instruction correction and reference review are queued in AI-6.1 in
  [TODO.md](../../ai-planning/TODO.md).
