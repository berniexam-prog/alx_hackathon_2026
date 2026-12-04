# Prompt — plan a big feature (paste into a new session)

```text
Plan a new feature: <<FEATURE NAME>>. PLAN ONLY — no code in this session.

What I want and why:
<<describe the feature, who uses it, the business reason, anything already decided>>

Read first: CLAUDE.md, docs/PLAYBOOK.md (§2 big-feature workflow), your memory notes, the product specs and architecture docs this touches, and the code it touches.

Follow docs/PLAYBOOK.md §2, phase by phase, and tell me which phase we're in:
0. Scope — what's in, what's explicitly out, and which existing rules or boundaries it collides with.
1. Business design — draft the product spec (every screen, state and message) and the architecture doc (ownership, data, lifecycle, authorization, abuse, retention, history, concurrency).
2. Question rounds — grill me through the ambiguity checklist in docs/PLAYBOOK.md §1a, ONE QUESTION AT A TIME (options + your recommendation first, plain words), and read each answer back in one sentence. Record each confirmed answer as a numbered, dated, LOCKED decision in a decision record (never re-asked; changes "supersede #N"). Write it to the file as we go, not at the end — nothing decided may live only in the chat.
3. Technical design — from a full read of the code it touches: findings with file references, then data model, API contracts, algorithms, locks, tests per task. Anything that changes WHAT goes back to me as a decision.
4. Gap audit — check the design against every CLAUDE.md rule and the definition of done; fix gaps, list residual risks.
5. Mockups — clickable HTML mockups of every screen and state (phone + desktop) for my approval; record the approved link.
6. Task breakdown — coherent task docs with sources, scope, authority gates, acceptance criteria, tests, and a sequence.
7. Readiness — list what I must provide before building (accounts, keys, environments) and ask for each.

Put all docs on a new docs branch and push it; do not merge. Stop at the end of each phase and wait for my go-ahead to continue. Do not start building.
```
