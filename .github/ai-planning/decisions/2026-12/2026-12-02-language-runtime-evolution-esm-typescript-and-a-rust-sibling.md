### 2026-12-02 — Language/runtime evolution: ESM, TypeScript, and a Rust sibling (evaluation, deferred)

- **Decision:** Three future-evaluation items registered, none started now.
  (1) **CommonJS → ESM:** revisit as its own decision, NOT tied to the Node 26
  floor change (may happen before or after, independently). (2) **TypeScript:**
  not adopted now — the zero-dependency, no-build-step, fully-auditable nature
  of the JS codebase is a project pillar; TS would add a toolchain that the
  supply-chain gates would themselves have to audit, and the AI+human team
  reads JS as well as TS. Documented so it is a conscious choice, not an
  accident; the trigger to revisit is if the project becomes a distributed
  library (where typed public APIs pay off). (3) **Rust sibling project:** the
  two separable products are the npm-defence *tools* (would be rewritten for
  cargo/crates.io) and the *methodology* (layers, gates-that-prove-they-check,
  AI governance) — the latter, including the entire AI infra, ports 100%.
  cargo audit / cargo deny / Cargo.lock / cargo sbom are the mature native
  equivalents for vulnerabilities, licenses, lockfile, and SBOM; provenance/
  signing is less mature in the Rust ecosystem than npm's.
- **Context:** The maintainer asked whether we use the most modern JS/Node
  features and whether TypeScript's typing would improve safety, and how a
  Rust-ecosystem sibling would look. Current state: the codebase already uses
  modern JS (optional chaining/nullish, node:fs, node:test, structuredClone
  where it helps) and is deliberately CommonJS.
- **Rejected alternative:** Migrating to ESM or TypeScript now — churn on
  critical, well-tested defence code with no immediate security/performance
  gain; both are bigger decisions than a chat answer and deserve their own
  timing.
- **Consequences:** Three evaluation items recorded in TODO.md (ESM, TS, Rust
  sibling) with trade-offs, so future sessions revisit them deliberately. The
  ESM item is explicitly decoupled from the Node 26 floor date (2027-10).
