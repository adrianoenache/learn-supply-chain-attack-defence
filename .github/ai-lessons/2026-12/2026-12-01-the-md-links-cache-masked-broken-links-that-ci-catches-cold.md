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
