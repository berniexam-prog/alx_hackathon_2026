# Prompt — build a planned task (paste into a new session)

```text
Build Task <<NUMBER — NAME>> only.

1. Switch to main and pull. Confirm the previous task's PR is merged (or tell me it isn't), then create the branch task/<<number>>-<<short-name>>.
2. Record on that branch anything I approved since the last task (merge go-ahead dates, status lines).
3. READ, in order: CLAUDE.md, docs/PLAYBOOK.md §4–§6, your memory notes, the task doc, every source it lists (specs, architecture, decision record, technical design, approved mockup), and the code it touches.
4. Check what changed since the task was planned (newer decisions, merged code, other tasks). Update the task doc BEFORE coding, and flag anywhere the plan, the mockup and the docs now disagree.
5. Ask me decisions ONE AT A TIME with options (AskUserQuestion). Stop and ask instead of deciding if anything contradicts the docs or changes business behaviour.
6. Before writing code, list anything this task needs that this machine/session lacks (accounts, keys, environments) and ask me for it.
7. Build per CLAUDE.md §7/§9: tests for rules, authorization, edge cases, concurrency, idempotency and history. Run types, lint, the full suite (database test files never in parallel; re-run a suspicious failure alone) and the build. For UI, screenshot phone and desktop and look at them.
8. Findings while building (docs/PLAYBOOK.md §4): anything the plan didn't cover — a problem in the plan, a related bug next to the code you change, an undecided edge case, a mockup/doc mismatch, odd test data — STOP and resolve it with me, one question at a time, before calling the task done. Don't fix it silently and don't drop it. <<Optional, delete if not wanted: "Small related bugs you may fix yourself; just list them in the brief.">>
9. Push the branch (no need to ask) and record the verification in the task doc, stating honestly what was and wasn't verified. Opening a PR, merging, publishing, creating repos and anything touching a real customer need my explicit go-ahead.
10. Finish with the completion brief (docs/PLAYBOOK.md §4): what you did (and which decisions it implements), what changed where, what I should check in the Preview step by step (edge cases, test data), what was tested automatically and what wasn't, what you found and resolved on the way, and what you need from me next.
```
