### 2026-12-11 — Preserve complete index instructions when inserting entries

- **Date:** 2026-12-11
- **Rule violated:** The [sharded records convention](../../instructions/sharded-records.instructions.md)
  requires a header explaining the index and one separate line per entry.
- **Affected files:** [ai-lessons-learned.md](../../ai-lessons-learned.md).
- **What happened:** A new entry split the explanatory blockquote before
  its final line and duplicated part of that explanation in the entry.
  Link validation passed but did not detect the structural error.
- **Correction applied:** Restored the complete blockquote and placed
  both new entries after it. Read the surrounding block after editing;
  valid links alone do not prove correct insertion.
- **Instruction/agent updated:** None. The existing convention is clear;
  the failure was in applying and checking the edit.
