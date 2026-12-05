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
