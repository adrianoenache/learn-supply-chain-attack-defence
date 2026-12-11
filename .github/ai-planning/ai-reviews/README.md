# AI Reviews — external multi-model evaluations

This directory holds **external AI reviews** of the project: independent
evaluations written by AI models *other than* the project's official
assistant, each in its own file, each following the rigid
[`TEMPLATE.md`](./TEMPLATE.md).

## Purpose

Prepare for **Copilot Fusion** and multi-model workflows: get honest,
structured second opinions on the project's quality, security, and
maintainability — with the evidence **persisted and reviewable** — so the
official infra can adopt good suggestions and reject bad ones *critically*.

This is the "critic on a different model family" idea (Microsoft Copilot
Cowork, ADR 2026-11-12) turned into a durable, auditable artifact instead of
a one-off chat answer.

## Rules

1. **Read-only for reviewers.** A review never edits the project. It only
   *proposes*; the official infra decides what lands.
2. **One file per review.** Name: `YYYY-MM-DD-<model-slug>.md`
   (e.g. `2026-12-01-kimi-k3.md`). Never overwrite a previous review —
   re-reviews are new files.
3. **Follow `TEMPLATE.md` exactly.** The rigid structure is what lets the
   official infra compare reviews across models and across time.
4. **Fill the frontmatter.** `model`, `model-version`, and
   `reviewer-context` are mandatory — they are the attribution.
5. **Verdicts are honest, not flattering.** A review that only praises is
   not evidence. Cite file/line for every finding.

## How the official infra consumes a review

For each suggestion in a review, the official infra (the project's
maintainer assistant) records a verdict in the tracking file
[`TRACKING.md`](./TRACKING.md):

- **accept** → becomes a TODO/PLAN item (with the suggestion referenced);
- **reject** → recorded with a one-line justification (prevents
  re-litigating);
- **defer** → recorded with the trigger that would make it actionable.

A suggestion is never adopted silently. The review is evidence; the verdict
is a decision; both stay versioned.

## Current reviewers (Copilot Fusion enabled models)

Fusion pool as of 2026-12-11 (handover from Kimi K3 — the Kimi family is not
in the Fusion pool):

- `mai-code-2` — MAI Code 2 (Microsoft)
- `mai-code-2-flash` — MAI Code 2 Flash (Microsoft)
- `gemini-4-carbon` — Gemini 4 Carbon (Google)
- `gpt-6-2-astra` — GPT-6.2 Astra (OpenAI)
- `gpt-6-2-sol` — GPT-6.2 Sol (OpenAI)

Historical reviewer (pre-Fusion, 2026-12-04 → 2026-12-11): `kimi-k3` —
Kimi K3 (Moonshot AI). Its reviews and commits remain in the record with
the `kimi-k3` slug.
