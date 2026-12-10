### 2026-12-01 — Course review: AI-5 reviews, file organization, Node 26 timing, config extraction

- **Decision:** Five maintainer points resolved. (1) VS Code 1.148: doc
  review only (zero breaking). (2) Node.js: the `engines` floor moves to
  26.x on an explicit date — **2027-10**, when 24.x enters Maintenance LTS —
  not tied to a release version; CI already validates 26.x continuously.
  (3) References abstracted without new dependencies: OpenSpec (spec
  lifecycle propose→apply→verify→archive closes the loop our 3-field spec
  leaves open), CAISI agent containment (validates the APPA/hooks
  boundary), STE100 (controlled writing reduces instruction ambiguity).
  (4) package.json: the 10 custom config keys move to
  `.sca-defence.config.json` (project-prefixed to avoid collision in
  adopter projects); the 45 `defence:*` npm scripts STAY in package.json
  (a dispatcher would break docs/CI/tab-completion for an aesthetic gain).
  (5) **Fase AI-5** created for Copilot Fusion readiness: `ai-reviews/`
  versioned with a rigid template so external AIs (Kimi K3, MAI Code 2,
  GPT-6.2 Astra/Sol…) review the project without modifying it, each saving
  an individual report the official infra reads critically; plus
  `AI-Model:` commit trailer attribution (convention + inside AI-5).
- **Context:** File organization: a `.github/ai/` for agents/skills/hooks/
  instructions is **validation-gated** — VS Code discovers customization by
  fixed path (`.github/<type>/`), so moving may break always-on loading;
  it migrates only if a 1.148 test proves resolution works. The safe, high-
  value move is `.github/ai-planning/` (maintainer's better name over
  "planning") for PLAN.md, plan-history.md, TODO.md, DECISIONS.md,
  PROJECT_STATUS_REPORT.md — read by content, not by VS Code path
  convention. Root then keeps only GitHub/tool-required files.
- **Rejected alternative:** Moving `.github/ai/*` without validating —
  silent loss of the always-on instructions layer (the project's core AI
  feature) would follow if VS Code does not resolve the sub-path.
- **Consequences:** Roadmap updated (TODO + PLAN); AI-5.3 is the
  validation gate for the `.github/ai/` question; the config-file name
  `.sca-defence.config.json` is recorded so M.2/M.3 scaffolding adopts it.
