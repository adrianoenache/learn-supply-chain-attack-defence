### 2026-12-05 — Clarity is never sacrificed; when it is, the constraint is wrong

- **Decision:** "Clareza nunca deve ser sacrificada" (maintainer, 2026-12-05)
  becomes a first-class project principle, recorded in the always-on
  instructions and enforced by the controlled-writing convention. When a
  constraint (a byte budget, a line limit, a template) forces a text to lose
  clarity, **the constraint gets recalibrated — not the text**.
- **Context:** The 3 KB always-on budget forced clarity-cutting edits for
  days ("documented fake placeholders" lost "documented"; imperative voice
  compressed into noun phrases). The STE100 pilot (#109) made the damage
  visible: clearer writing cost bytes the file didn't have, so the budget —
  not the writing — was recalibrated (#110: ≤3 KB preferred, 4 KB ceiling).
  The same day, the plan-history sharding (#107) removed the other pressure
  that used to justify dense writing.
- **Rejected alternative:** Keeping hard compression as the norm — it
  produces rules the agent parses wrong, and every misparsed rule costs more
  (in failed runs and rework) than the bytes saved.
- **Consequences:** Budgets and templates ship with an advisory band (target
  vs. hard ceiling) instead of a single hard number; reviews flag clarity
  loss as a defect, not a style choice; the principle is in
  `copilot-instructions.md` so every session sees it.
