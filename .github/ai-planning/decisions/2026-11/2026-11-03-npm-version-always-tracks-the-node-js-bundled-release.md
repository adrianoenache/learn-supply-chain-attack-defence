### 2026-11-03 — npm version always tracks the Node.js bundled release

- **Decision:** `engines.npm` is always the npm version bundled with the
  adopted Node.js release (e.g., Node 24.22.2 → npm 11.19.1; Node 26.13.0 →
  npm 11.20.0) — never a standalone `npm@latest` install.
- **Context:** The project uses nvm and treats the Node release as the unit of
  trust; the bundled npm is the combination the Node.js project itself tested
  and shipped. `npm@latest` (12.2.1) is ahead of what any LTS bundles.
- **Rejected alternative:** Track `npm@latest` independently — introduces an
  untested Node/npm combination and breaks reproducibility between local (nvm)
  and CI (`setup-node`), which both install the bundled pair.
- **Consequences:** Engine tooling (Fase L, `update-engines.js`) reads the
  bundled npm from `nodejs.org/dist/index.json`; a single source of truth
  drives both engines entries.
