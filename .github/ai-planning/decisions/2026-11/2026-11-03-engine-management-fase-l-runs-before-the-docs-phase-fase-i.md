### 2026-11-03 — Engine management (Fase L) runs before the docs phase (Fase I)

- **Decision:** The new Fase L executes first in the remaining sequence: an
  immediate manual update `24.19.0 → 24.22.2` (L.0), then the
  `update-engines.js` tooling (L.1). The v26 major upgrade waits for the tool.
- **Context:** The Node.js security release of 2026-10-21 fixed 8 CVEs (4
  High, including a Brotli OOB write with RCE potential); the pinned 24.19.0
  predates every fix. A supply-chain defense project cannot teach currency
  while running an unpatched runtime.
- **Rejected alternative:** Fold engine bumps into routine phase work — a
  security release would wait for unrelated documentation phases.
- **Consequences:** Node security releases become a forcing function for an
  immediate patch-bump PR; CI compatibility is proxied by presence in
  `nodejs.org/dist/index.json` (the same source `actions/setup-node` uses).
