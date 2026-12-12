### 2026-12-11 — Complete the AI infrastructure audit before release provenance

- **Decision:** Start the January 2027 Copilot Fusion work with AI-6, a
  one-time, line-by-line review of the AI infrastructure. Include all
  versioned files in `.github/` and every file that implements, tests, or
  documents the AI infrastructure elsewhere, including all AI-related
  human documentation and both language versions. Complete AI-6 before
  S.1 or any other structural roadmap work. Keep the
  [pre-release review cadence](./2026-12-06-review-cadence-code-and-docs.md).
- **Context:** The Kimi-to-Fusion handover exposed an undocumented path
  alias in operational instructions. The [public Scorecard report](https://api.securityscorecards.dev/projects/github.com/adrianoenache/learn-supply-chain-attack-defence)
  dated 2026-12-11 also showed that all four historical releases count as
  unsigned: each has an uploaded `sbom.json`. With those four releases
  unchanged, a new release worth 10 points would bring Signed-Releases
  to 2 under the [v5.7.0 evaluation](https://github.com/ossf/scorecard/blob/v5.7.0/checks/evaluation/signed_releases.go).
  Even a 10 in Signed-Releases would bring the unrounded aggregate only
  from 6.9 to 7.65 if all other scores stayed fixed, using the
  [published weights](https://github.com/ossf/scorecard/blob/v5.7.0/openspec/specs/aggregate-scoring/spec.md).
- **Rejected alternative:** Start provenance before validating the context
  and controls that will guide the work. Do not require an aggregate
  Scorecard of 8.0 to accept Phase S, alter solo-maintainer approvals for
  points, or label a reconstruction as the original build.
- **Consequences:** Keep one per-file evidence matrix and demonstrate
  context recovery in a fresh session before closing AI-6. Close S.1
  with a verifiable rehearsal that publishes no release, so the open
  P1 does not block its own proof. Verify the published assets and measure
  the result in S.2. Decide whether to attest historical reconstructions
  in S.3 only after S.2. Follow the execution order in [PLAN.md](../../PLAN.md).
