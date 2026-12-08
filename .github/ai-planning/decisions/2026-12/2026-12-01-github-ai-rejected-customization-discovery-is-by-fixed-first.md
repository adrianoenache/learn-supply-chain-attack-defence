### 2026-12-01 — .github/ai/ rejected: customization discovery is by fixed first-level path

- **Decision:** Do NOT move `agents/`, `skills/`, `instructions/`, `hooks/`,
  or `copilot-instructions.md` into a `.github/ai/` subfolder. They stay at
  their conventional first-level `.github/<type>/` paths.
- **Context:** AI-5.3 asked whether the AI infra could be grouped under
  `.github/ai/`. The maintainer wanted tidiness, but the change is gated on
  VS Code actually discovering the sub-path. Verified against the official
  VS Code 1.148 customization reference: discovery is by fixed convention —
  `.github/instructions/**` (recursive *within* instructions only),
  `.github/agents/*.agent.md`, `.github/skills/` (the open agentskills.io
  standard), `.github/hooks/`, `.github/copilot-instructions.md`. No
  documented `.github/ai/` discovery exists. The relocation settings
  (`chat.instructionsFilesLocations`, `chat.agentSkillsLocations`) are
  deprecated and the docs say to prefer native folders for portability —
  Copilot CLI and the Copilot app do not inherit editor settings.
- **Rejected alternative:** Migrating and relying on the deprecated
  relocation settings — would silently break the always-on instructions for
  harnesses that do not read editor settings (Copilot CLI/app), defeating
  the project's cross-harness portability pillar.
- **Consequences:** The only AI-knowledge move that is safe is
  `.github/ai-planning/` (PLAN, plan-history, TODO, DECISIONS,
  PROJECT_STATUS_REPORT) — those are read by content, not by VS Code path
  convention. AI-5.3 is closed as "validated: do not migrate". The root
  still gets cleaner because the planning files move out of it.
