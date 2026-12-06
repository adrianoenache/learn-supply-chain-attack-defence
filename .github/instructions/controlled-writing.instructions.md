---
applyTo: ".github/instructions/**,.github/skills/**/SKILL.md,.github/agents/**,.github/copilot-instructions.md"
---

# Controlled Writing for AI-Facing Text (STE100-inspired)

These instructions apply when writing or editing text that an AI agent will
parse to act: instructions, skills, agents, hooks messages, and the always-on
`copilot-instructions.md`.

Inspired by ASD-STE100 (Simplified Technical English) applied to AI
instructions — see `docs/en/references.md`. The goal is not full STE
compliance; it is to remove the ambiguity classes that make agents
misinterpret rules.

## Calibration levels (maintainer decision, 2026-12-06)

Not every audience needs the same strictness. Apply the level by layer:

| Layer | Calibration | Rationale |
| --- | --- | --- |
| AI-facing text (this file's `applyTo` scope) | **100% STE** — all rules, no exceptions | The reader is a parser: ambiguity becomes execution errors. |
| Reference docs for humans (`docs/**/tools/`, security layers, troubleshooting, quick-reference) | **~80%** — all rules, plus minimal connective prose | The reader is a human executing a procedure: precision first, but transitions aid scanning. |
| Narrative docs (README, getting-started, learning-path, project-overview, dogfooding reports) | **~75%** — the 7 rules hold, plus: first-person plural ("we recommend"), rhetorical transitions, and teaching contrasts ("X, not Y") are allowed | The reader is learning: controlled terms and commands, but motivational "why" needs a human voice. |

At 80%/75%, terms and commands stay controlled; only tone flexes. When in
doubt about a sentence, prefer the stricter level.

## Rules

0. **Clarity is never sacrificed.** When a budget, template, or format forces
   a rule to become unclear, the constraint is wrong — recalibrate it (ADR
   2026-12-05). A shorter rule that an agent misparses costs more than the
   bytes it saved.
1. **One meaning per term.** Pick one word per concept and use it everywhere
   (we say "gate", never alternating with "check/portão" in the same file).
   The [glossary](../../docs/en/glossary.md) is the controlled vocabulary.
2. **Imperative verbs for required behavior.** Write "Run `npm test`", not
   "You should probably run the tests". "Should/may/can" are reserved for
   genuinely optional behavior — and then say it is optional.
3. **Short sentences.** One instruction per sentence; split conditions into
   separate sentences or a list. If a sentence needs two clauses joined by
   "and/or", it is two rules.
4. **No unqualified pronouns in rules.** "It" / "this" / "that" refer to the
   last named noun — rewrite with the noun when there is any chance of
   ambiguity.
5. **Conditions before actions.** Write "When X, do Y", not "Do Y when X" —
   the agent reads the guard before the command.
6. **Negatives are explicit.** Write "Do not edit inside the MANAGED block",
   never imply it by only describing what is allowed.
7. **Numbers over words for quantities.** "3 KB", not "a few kilobytes".

## Scope note

This convention targets AI-facing operational text. Prose documentation for
humans (`docs/**`) follows the same spirit loosely; a full STE-style review
of the bilingual docs is tracked in TODO.md (Fase de revisão editorial).
