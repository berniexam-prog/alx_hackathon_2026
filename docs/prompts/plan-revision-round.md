# Prompt — plan a revision round (paste into a new session)

```text
Plan a revision round. PLAN ONLY — do not write or change any code in this session.

Read first: CLAUDE.md, docs/PLAYBOOK.md (§3 revision-round workflow), your memory notes, the task docs in docs/implementation/tasks/ (check every Status line — notes go stale), and for each item the specs, architecture and code it touches, so you only ask what the docs and code can't answer.

MY REVISION LIST
<<paste the list here>>

Follow docs/PLAYBOOK.md §3:
1. Restate — a numbered table: each item in one plain sentence, what it touches, whether it's already done / partly done / conflicts with a recorded decision (cite it).
2. Clarify, read back, lock (docs/PLAYBOOK.md §1a) — grill me through the ambiguity checklist (what changes / what stays, who, where, exact wording and every state, edge cases, existing data and history, cross-domain effects, switches/rollout, out of scope, conflicts) ONE QUESTION AT A TIME with AskUserQuestion (options, your recommendation first, plain words). After each answer, read it back in one plain sentence. Don't invent business rules; flag conflicts instead of picking a side; note which items need a mockup. When everything is clear, show me the full clarified list; my confirmation LOCKS those decisions (numbered, dated, never re-asked).
3. Group (after I confirm) — MECE: every item in exactly one group. State the grouping dimension(s) and why. Per group: items, rationale, what it touches, migration y/n, mockup y/n, rough size, risks for a live system.
4. Sequence — order the groups by importance/urgency for a live system (correctness and data safety first, then daily-use pain, then polish), with dependencies.
5. Record (docs/PLAYBOOK.md §1b) — a plan doc in docs/implementation/ (clarified list, my locked dated decisions, groups, sequence) and one SELF-CONTAINED task file per task in docs/implementation/tasks/ (locked decisions with exact wording, what changes and what doesn't, files touched, acceptance criteria, tests, open points — enough for a fresh session to build it with no chat history), numbered after the highest existing number. Write each file as soon as its task is decided (don't wait for the end of the session), on a new docs branch, pushed, NOT merged. Update your memory notes with where the plan lives.

Do not start building any group in this session.
```
