---
name: code-quality-standards
description: Language-agnostic code-quality standards for AI-generated and human code — a portable rubric distilled from safety-critical and secure-coding practice (Power of Ten, SonarSource, Node best practices, secure-coding guidelines). Use when generating, reviewing, or refactoring code in any language to impose consistent quality gates before merge.
argument-hint: "[optional: file, directory, or diff to assess]"
---

# Code Quality Standards

A **language-agnostic** rubric for judging whether code is ready to merge. It
distills convergent principles from safety-critical and secure-coding
standards (NASA/JPL *Power of Ten*, SonarSource Code Quality reports, Node.js
best practices, OWASP/academic secure-coding guidelines) into checks an agent
or reviewer can apply to **any** language.

Use it when generating new code, reviewing a change, or refactoring. It is the
quality lens; language-specific enforcement lives in each project's gates
(for this repo, `tools/check-complexity.js`, Biome, and the defence gates).

## The rubric

Apply every axis that the language makes meaningful. Each axis names the
failure it prevents.

### 1. Structure and size

- **Small units.** Functions and modules do one thing. If a unit needs a long
  comment to explain its flow, it is too big — decompose. *(Prevents the
  reasoning-load bugs that Power of Ten targets.)*
- **Bounded everything.** Every loop, recursion, and retry has a visible
  bound (iteration cap, timeout, or invariant). No unbounded iteration.
- **Shallow nesting.** Prefer early returns and guard clauses over deep
  `if`/`else` pyramids.

### 2. Clarity

- **Names say intent.** A reader should not need the implementation to know
  what a name holds or does.
- **No dead code.** Unused exports, unreachable branches, and commented-out
  blocks are deleted, not kept "just in case".
- **No duplication.** The same logic written twice is extracted to a shared
  helper on its second occurrence — never copy-pasted a second time.
- **Comments explain *why*, not *what*.** Non-obvious or security-sensitive
  steps get a reason; self-evident lines get none.

### 2b. Layer discipline

- **Libraries return, callers print.** A shared/library module never writes
  to stdout/stderr; it returns results (including diagnostics) and the CLI
  layer renders them. The only printing library is the output formatter
  itself. *(Prevents bypassing the caller's output/quiet/JSON contract.)*
- **Structured reports use the formatter; interactive flows use the console
  directly.** A report (status lines, lists, summaries) goes through the
  output formatter so `--quiet`/color/JSON stay consistent. An interactive
  prompt, a dry-run narrated to the user, or a one-off diagnostic is
  conversational I/O — use the console directly; routing it through a
  status formatter would be semantically wrong.

### 3. Correctness and failure

- **Fail loudly, fail early.** Validate input at the boundary; never swallow
  an error silently. An error message says what failed, on what resource, and
  what to do next.
- **Checks must be able to fail.** A gate that can only pass is not a gate.
  Every check has a path that proves it catches the bad case.
- **No partial state.** An operation either completes or leaves things as
  they were; never half-applied.

### 4. Security (secure-coding invariants)

- **Treat all input as untrusted** — files, network payloads, env vars, LLM
  output. Validate shape before trust.
- **No secrets in code.** Credentials, tokens, and keys are never literals;
  use documented placeholders.
- **Least privilege.** Request the minimum permissions, scope, and lifetime.

### 5. Testability

- **New behavior ships with a test** that fails without it
  (revert-and-retest). A fix without a failing-first regression test is not
  evidence.
- **Deterministic.** No dependence on wall-clock, network, or machine state
  unless injected and mockable.

## How to apply

1. **Generating:** check each axis before presenting code; fix violations
   before the user sees them.
2. **Reviewing:** report violations by axis with file/line and the failure it
   prevents; rank by severity (security > correctness > structure > clarity).
3. **Refactoring:** one axis at a time; keep the public contract and the
   tests green.

## What this is NOT

- It does not replace language-specific linters, formatters, or type systems
  (Biome, tsc, etc.) — it is the portable judgment layer above them.
- It does not mandate a tool. Any project can map these axes to its own gates.

## Source concepts (abstraction, not installation)

- NASA/JPL *Power of Ten* — small functions, bounded loops, minimal scope.
- SonarSource Code Quality research — cognitive load, duplication, hotspots.
- Node.js Best Practices — error handling, structure, security hygiene.
- Secure-coding guidelines (OWASP, Berkeley, IBM) — input distrust, secrets,
  least privilege.
