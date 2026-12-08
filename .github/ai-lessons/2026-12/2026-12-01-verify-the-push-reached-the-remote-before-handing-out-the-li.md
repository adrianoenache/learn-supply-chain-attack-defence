### 2026-12-01 — Verify the push reached the remote before handing out the link

- **Date:** 2026-12-01
- **Rule violated:** Delivery choreography (push is part of the task).
- **Affected files:** the Q.1 cognitive-complexity delivery
- **What happened:** I pushed and reported the PR as ready, but the push had
  failed (wrong branch refspec after a rebase); the maintainer found no PR.
  Same class as the 2026-11-12 silent-push lesson.
- **Correction applied:** after every push, run `git ls-remote origin
  <branch>` and confirm the branch exists on the remote BEFORE reporting the
  PR link. (The delivery-choreography instruction already requires this; the
  failure was skipping the verification step.)
- **Instruction/agent updated:** none — already in
  `.github/instructions/delivery-choreography.instructions.md`; recurrence
  noted for graduation if it happens again.
