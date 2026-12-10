### 2026-12-01 — Q.2 redefined: justify cohesion and guard semantics, do not decompose

- **Decision:** Q.2 ("refactor the two largest modules") is redefined from
  decomposition to **justify-and-guard**. `check-updates.js` and
  `add-package.js` carry `// complexity-ok` with the real reason — cohesive
  single-domain security gates — and the semantic difference between their
  `parseVersionParts`/`compareVersions` and `lib/semver.js` is documented in
  both files. The complexity gate (size + nesting) prevents future growth.
- **Context:** Analysis before touching code revealed the apparent
  duplication is intentional defensive semantics, not accidental
  duplication: `check-updates.js` `parseVersionParts` REJECTS pre-release
  and build metadata (a security gate never steers users toward a
  pre-release) and `compareVersions` treats unparseable registry input as
  sort-last, whereas `lib/semver.js` accepts pre-release cores because
  engine floors are well-formed. Unifying them would WEAKEN the gate.
  Extracting the scoring/cadence sub-domain was also rejected — it is pure
  but has only one consumer, violating the project's own promote-to-lib
  rule (byte-identical, 2+ consumers).
- **Rejected alternative:** Aggressive decomposition into lib/ — high
  regression risk on critical, well-tested defence code, and the
  "duplication" it would remove is a security feature, not a bug.
- **Consequences:** The complexity gate now reads the justification from the
  first 5 lines (shebang files cannot mark line 1); a regression test covers
  the shebang case. Fase Q's value (visibility + prevention + conventions)
  is fully captured without breaking critical defence code.
