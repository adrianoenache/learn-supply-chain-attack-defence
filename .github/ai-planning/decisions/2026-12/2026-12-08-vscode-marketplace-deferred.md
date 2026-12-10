### 2026-12-08 — VS Code marketplace as a distribution channel is deferred (tied to the ESM review)

- **Decision:** Do not distribute the toolkit as a VS Code agent plugin /
  marketplace package now. The project's distribution channel remains the
  repository + `install-defences.js` / `scaffold-ai-infra.js` /
  `ai-infra-discovery.js`. The marketplace is revisited only when BOTH hold:
  the Agent Plugins format supports hooks/agents as standard (not
  client-specific), AND the project's CommonJS→ESM evaluation (ADR
  2026-12-02) is resolved — the maintainer's point: it does not make sense
  to enter a public marketplace offering a product in a technology the
  project itself considers legacy.
- **Context:** Fase M.3 included "evaluate the VS Code marketplace as a
  channel" (the 1.145 signal: managed `enabledPlugins` prevents
  uninstallation, so an org could enforce a defences-carrying plugin).
  Verified on 2026-12-08 against the official docs: Agent Plugins 1.0 is
  real and packages skills/MCP portably, but hooks and agents are
  client-specific (`com.github.copilot` namespace), and — decisively — a
  plugin packages AGENT customizations, while this project's differentiator
  is the verifiable supply-chain gate system (`tools/`, `.husky/`, `.npmrc`,
  CI), which no plugin can install. A marketplace presence would be a second
  channel to maintain for the subset (portable skills) that matters least.
- **Rejected alternative:** Packaging only the portable skills as a plugin —
  it covers the least valuable subset, duplicates the layout/versioning/
  testing effort, and (per the ESM conditioning) would publish a CommonJS
  product to the community while the project itself flags CommonJS for
  review.
- **Consequences:** The M.3 marketplace item closes as evaluated-and-deferred.
  The revisit triggers are documented here and in the TODO references.
  Nothing changes in the distribution path (repo + installer + scaffolder +
  discovery).
