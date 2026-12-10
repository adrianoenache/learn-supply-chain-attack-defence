### 2026-12-04 — Engines policy: floor in the toolkit, exact pin is an adopter choice

- **Decision:** This project keeps `engines` as a *floor* (`>=24.23.0` /
  `>=11.21.3`). Exact pins are a legitimate choice for adopters that control
  every environment (e.g. the maintainer's Astro blueprint), using the `=`
  operator (`"node": "=24.23.0"`) so `check-engines` and npm's
  `engine-strict` agree on the semantics.
- **Context:** The maintainer proposed exact engine pins for consistency with
  the project's exact-pinned dependencies. The analogy breaks in one place:
  a pinned dependency is *provisioned* by npm (the lockfile delivers exactly
  those bytes), while `engines` only *gates* — npm never installs Node.
  An exact pin therefore blocks even NEWER runtimes (a learner on Node 26
  LTS could not `npm ci` the project), and every Node patch release would
  turn CI red until an engines-bump PR merged.
- **Rejected alternative:** Exact pin in this repository — the determinism it
  seeks is already delivered by `.nvmrc` (exact), `engine-strict=true`, and
  the dual-line CI (floor + latest LTS), without breaking installs for the
  community the project teaches.
- **Consequences:** No code change needed — `parseVersionRange()` in
  `check-engines.js` already supports `=`. Adopters who pin exact engines
  accept the forcing function: Node patch releases break their installs
  until engines are bumped (`defence:update-engines:update`).
