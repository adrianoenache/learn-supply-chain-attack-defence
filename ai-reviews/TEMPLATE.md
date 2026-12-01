---
# AI Review — rigid template (do not add or remove sections)
model: <model-slug>            # e.g. kimi-k3, mai-code-2, gpt-6-2-astra
model-version: <version>       # e.g. K3, 2, 6.2
review-date: <YYYY-MM-DD>
reviewer-context: <1 line>     # who/what produced this review and its role
target: learn-supply-chain-attack-defence
target-ref: <branch-or-tag>    # what was reviewed (e.g. dev@<sha>, v1.1.1)
---

# AI Review — <model-slug> — <YYYY-MM-DD>

## 1. Executive summary

<3–5 sentences: overall assessment, the single most important strength, and
the single most important gap. No filler.>

## 2. Scores by category

Score each 0–10 with a one-line justification. If a category cannot be
judged from the available material, score it `n/a` and say why.

| Category | Score | One-line justification |
| --- | --- | --- |
| Security (supply-chain defence) | <n> | <line> |
| Code quality | <n> | <line> |
| Performance | <n> | <line> |
| Documentation | <n> | <line> |
| AI-assisted development infra | <n> | <line> |
| Maintainability / evolvability | <n> | <line> |

## 3. Strengths (what should be kept)

- <strength, with file/line or command evidence>
- <strength>

## 4. Findings and suggestions

Group by severity. Every suggestion must be **actionable** and cite
evidence (file/line, command, or doc). One suggestion per bullet.

### 4.1 High (correctness, security, or data-loss risk)

- **S-<n>:** <finding> — <evidence> → **suggestion:** <concrete change>

### 4.2 Medium (quality, robustness, maintainability)

- **S-<n>:** <finding> — <evidence> → **suggestion:** <concrete change>

### 4.3 Low (polish, docs, nice-to-have)

- **S-<n>:** <finding> — <evidence> → **suggestion:** <concrete change>

## 5. What I could not evaluate

<Explicitly list what was out of scope or not verifiable: network calls,
runtime behaviour, areas you did not read. This bounds the review.>

## 6. Reviewer self-assessment

<1–3 sentences: where this review may be wrong, biased, or based on stale
assumptions. Calibration matters more than confidence.>

---

<!--
Guide for the reviewing AI (delete this comment block in the final report):

- Base every claim on something you actually read or ran; cite it.
- Prefer few, high-quality suggestions over many shallow ones.
- Do not propose adding a dependency/tool that the project already covers
  or has explicitly rejected — read DECISIONS.md and TODO.md "Rejeitados".
- Suggestion IDs (S-1, S-2, …) are stable so the official infra can
  reference them in TRACKING.md verdicts.
-->
