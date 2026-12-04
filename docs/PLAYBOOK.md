# Playbook — planning, building and shipping with Claude Code

**Version 1.1 — 2026-11-22.** Bump this line whenever the playbook changes; project copies compare against it (see `SETUP.md` §B in the master folder).

Who's who: **the owner** decides what the product does and gives every go-ahead. **Claude** reads, plans, asks, builds, tests and documents. The owner is not necessarily a developer, so everything addressed to them is in plain words.

---

## 1. Principles (the non-negotiables)

1. **Docs before code; docs outrank code.** Order of authority:
   - `CLAUDE.md`
   - product specs (what users see and do)
   - architecture (ownership, rules, lifecycle)
   - implementation docs (how)
   - code

   Code that disagrees with the docs is wrong, or the docs need a recorded decision.
2. **Never invent business rules.** If a missing decision would change behaviour, ownership, lifecycle, authorization, history or cross-domain effects, stop and ask. Purely technical choices Claude may make, but it records the durable ones.
3. **One owner per business concept.** No hidden side effects across domains; cross-domain workflows are explicit.
4. **The server decides.** Screens, caches and reports are never authoritative; client checks are convenience only.
5. **History is never rewritten.** Past facts (who did what, what was sent, what was charged) are kept as they were.
6. **Plan sessions never build.** "Don't build yet, let us plan" is a hard stop.
7. **Every business decision is the owner's.** It is asked **one question at a time**, recorded with a number and a date, and never silently reversed.
8. **Mockups before UI.** Any meaningful screen gets a clickable mockup the owner approves first; building then implements exactly that.
9. **Outward or irreversible steps need a named go-ahead.** That covers merging, publishing, creating repos or accounts, deploying to or migrating a real customer, and deleting. Approval for one step or one customer never carries over to the next. The owner may approve a listed batch explicitly ("I confirm all of these").

---

## 1a. Decisions: grill, read back, lock

These apply to every planning session, big or small.

1. **Grill for every kind of ambiguity.** Don't stop at "what should it do". Before asking, check the docs and code so you only ask what they can't answer. Then go through this checklist for each item:
   - **What exactly** changes, and what stays exactly as it is.
   - **Who** — which roles may see or do it; what others see instead.
   - **Where** — which screens, which entry points, phone and desktop.
   - **What the user sees** — exact wording for buttons, messages, errors; every state (empty, loading, error, disabled, offline).
   - **Edge cases** — duplicates, conflicts, two people at once, retries, partial failure, time zones and calendars, limits, very large or empty inputs.
   - **Existing data and history** — what happens to records created before the change; nothing historical is rewritten.
   - **Cross-domain effects** — what else changes as a consequence (notifications, reports, billing, permissions).
   - **Switches and rollout** — on for everyone, per customer, behind a setting; what happens when it's off.
   - **Out of scope** — what we're explicitly *not* doing.
   - **Conflicts** — anything that contradicts a recorded decision, the architecture, or a mockup: flag it, don't pick a side.
2. **Read back.** After each answer (or each small batch), repeat the decision in one plain sentence ("So: X, not Y, and Z stays as it is"). The owner corrects it there, not three tasks later.
3. **Lock.** Once the owner confirms the full read-back:
   - every decision gets a number and a date and is marked **locked**;
   - locked decisions are never re-asked or silently changed;
   - only the owner can change one, and that becomes a new decision that "supersedes #N".

   Future sessions treat locked decisions as settled facts.

## 1b. Context survival

Sessions end, chats get long, context gets compacted. Nothing decided may live only in the conversation.

- **Every task gets its own file**, written so a fresh session could build it with no chat history. It holds:
  - the locked decisions (by number, with the exact wording that matters);
  - what is to be changed and what isn't;
  - which files and code it touches;
  - acceptance criteria and tests;
  - open points.
- **Write the file as soon as a task is decided,** not at the end of the session.
- **Status lines stay current:** planned, in progress, built, merged with the go-ahead date, deferred. Record the previous task's merge at the start of the next one.
- **Memory notes** point to where the plan lives. They are background only: check them against the docs before acting, and correct a note the moment it turns out stale.

---

## 2. Big-feature planning workflow

Use it for anything that adds a domain, crosses several domains, touches money, security or data retention, or has its own UI flow. It takes several sessions; nothing is built until phase 8.

| Phase | What happens | Output |
|---|---|---|
| **0. Scope** | The owner describes the feature and why. Claude lists what's in, what's explicitly out, and which existing rules or V1 boundaries it collides with. | Scope notes; collisions flagged |
| **1. Business design** | Product spec: every screen, step, state and message the user sees. Architecture doc: ownership, data, lifecycle/states, authorization, abuse control, retention, history, switches, concurrency. | `docs/product-specs/<feature>.md`, `docs/architecture/NN-<feature>.md` |
| **2. Question rounds** | Grill per §1a: the owner answers one at a time (AskUserQuestion, options, recommendation first), and Claude reads each answer back. Each confirmed answer becomes a **numbered, locked decision** in the decision record. Changes add a new decision that "supersedes #N"; old decisions are never edited away. Repeat rounds until "no open questions". | `docs/implementation/<feature>-decision-record.md` |
| **3. Technical design from a real code read** | Read **all** code the feature touches. Record findings (F1, F2…) with file references. Decide **how**: data model, API contract, algorithms, locks, errors, tests per task. Anything the code reveals that changes **what** goes back to the owner as decisions (D1…). | `docs/implementation/<feature>-technical-design.md` |
| **4. Gap audit** | A second, systematic pass of the design against every rule in `CLAUDE.md` and the definition of done: authorization, sessions, privacy, concurrency, idempotency, retries, history, migrations, performance, rollout order, hosting limits. Fix gaps and list accepted residual risks. | Audit table in the design doc |
| **5. Mockups** | Clickable HTML mockups of every screen and **every** state (empty, loading, errors, phone and desktop, edge cases), in the real brand. Versions until the owner **approves**; record the approved link. Later, any mismatch between mockup and docs is flagged and decided, never silently resolved. | Approved mockup link in decision record and task docs |
| **6. Task breakdown** | Coherent tasks (a group of related work, not single edits), each with a task doc: sources, scope, authority gates, acceptance criteria, tests. A sequence with dependencies. | `docs/implementation/tasks/NNN-*.md` |
| **7. Readiness** | List what the owner must provide before code: accounts, tokens, keys, domains, test environments, repos. Ask for each. | "Needed from the owner" list in the task doc |
| **8. Per-task READ** | Before building each task: re-read its docs and **check what changed since** (new decisions, merged code, other tasks). Update the task doc first, then build. | Updated task doc |

Contracts between two codebases (e.g. an API and the package that calls it) get **shared contract fixtures**: one example per response and error, checked by the tests of **both** repos, so they can't drift.

---

## 3. Revision-round workflow

Use it for a batch of smaller changes the owner has collected.

1. **Restate.** For every item: one plain sentence; what it touches (screen, domain, code); whether it's **already done** (check task statuses — notes go stale), partly done, or conflicts with a recorded decision (cite it). Show this as a numbered table.
2. **Clarify, read back, lock (§1a).**
   - Grill each item through the ambiguity checklist, one question at a time, with options and a recommendation, reading each answer back.
   - Note which items need a mockup.
   - Then show the full clarified list and get the owner's **confirmation**. That locks the decisions.
3. **Group (MECE).** Every item in exactly one group, with no overlaps and no gaps. State the grouping dimension(s) and why: code area/domain, complexity, migration or not, mockup or not, risk to live data. For each group: items, rationale, what it touches, migration, mockup, size, risks.
4. **Sequence.** Order the groups for a **live** system: correctness and data safety first, then daily-use pain, then polish. Note dependencies.
5. **Record (§1b).**
   - A plan doc plus one **self-contained** task file per task: locked decisions, what changes and what doesn't, files touched, acceptance criteria, tests, open points.
   - Write each file as soon as its task is decided, on a docs branch, pushed but not merged.
   - No building in that session.

---

## 4. Building a task

**READ → PLAN → DOCUMENT → IMPLEMENT → TEST → REVIEW → FIX/RETEST → COMPLETE**

- **Branch per task**; never commit to `main`. Push the branch right away (it gives the owner a Preview link); **never merge without a go-ahead.**
- **Task doc first:** plan and acceptance criteria before code. Status lines stay honest: PLANNED / IN PROGRESS / BUILT / MERGED (with the go-ahead date) / DEFERRED / SUPERSEDED.
- **Durable technical choices** go in `docs/implementation/technical-decisions.md`. If you deviate from the design, say so there.
- **Test what matters:** business rules, authorization, lifecycle, edge cases, concurrency (parallel transactions inside one test), idempotency (replays, double clicks), history, security boundaries. Run types, lint, the full suite and the build before calling it done.
- **Scope fixes narrowly.** A fix for a rare case must not change the common case; check the typical input too.
- **Shared test database:** never run several database test files in parallel. A failure that might be a connection hiccup gets **re-run alone** before it's trusted. Tests that count shared data must isolate themselves and always restore what they changed.
- **Look at it.** For UI, take screenshots at phone and desktop width and actually look; walk the real flow in a browser. Tests prove structure, not that it feels right. The owner's Preview check stays the final word.
- **When the code conflicts with the architecture**, stop and report: context, current rule, conflict, why it matters, decision required.
- **Findings while building → stop and resolve with the owner.** Anything discovered during implementation that planning didn't cover gets raised **before the task is called done**, one question at a time:
  - a problem in the plan;
  - a related bug next to the code being changed;
  - an edge case nobody decided;
  - a mismatch between the mockup and the docs;
  - test data or an environment behaving unexpectedly.

  The default is to stop and ask; it doesn't get fixed silently and doesn't get dropped. Only if the owner said otherwise before the task started (e.g. "fix small related bugs yourself, just list them") does Claude proceed, and it lists them in the brief.
- **Report honestly what was verified and what wasn't.** "Checked at 1440px only", "this ran at night, so only the after-hours case was exercised", "re-run alone after a connection stall". Partial verification is stated, never rounded up to "done".
- **Completion brief.** When a task is finished, give the owner a short brief:
  1. **What was done**, in plain words, and which decisions it implements.
  2. **What changed where:** screens, behaviour, data, settings.
  3. **What to check in the Preview:** step by step, including the edge cases worth trying, with test data or accounts to use.
  4. **What was tested automatically**, with results, and what wasn't verified.
  5. **Anything found and resolved on the way** (from the stop-and-resolve rule), and anything still open.
  6. **What needs the owner next:** PR, merge go-ahead, deploys, keys.

---

## 5. Shipping

- **Per customer:** separate deployment and database per customer (if the product works that way), with a tracking list: slug, onboarding date, address, region, which commit each customer runs.
- **Order:**
  1. branch;
  2. checks;
  3. migration to the non-production databases (all of them, every time);
  4. PR;
  5. **owner checks the Preview**;
  6. **owner's merge go-ahead**;
  7. per customer, one at a time: migrate their database (named go-ahead), deploy (go-ahead), verify (health check, then the feature).
- **Real customers don't auto-deploy** from `main`; each deploy is deliberate. Non-production environments may follow `main`.
- **Migrations are additive.** Never revert one; fix forward. Rolling back code is fine.
- **Before a migration:** confirm the target database is the intended one (not the sandbox or another customer), and test that no config file can silently override the address.
- **Go-live split:** separate "required to run" from "improvements while live", and record any rule the owner consciously overrides.

---

## 6. Secrets and safety habits

- **Secrets never go in chat or in git.** The owner saves them in git-ignored `.env.*` files. Claude checks them without printing (length, format, "is this the sandbox?"), passes them through standard input, never on the command line, and generates new random keys locally.
- **Least privilege:** tokens get only the scope they need (e.g. `read:packages`) and an expiry; secret vs. config visibility is chosen deliberately.
- **Verify, don't assume:** after each step, check the real thing — health endpoint, API reachability, migration count, the setting actually present. Correct notes and docs when they turn out stale.
- **Don't touch the owner's own environment:** use a throwaway clone or copy for experiments, check ports before starting servers, and never stop the owner's processes.

---

## 7. How we work together

- **Plain words.** Explain technical terms; give click-by-click steps for anything the owner does in a dashboard.
- **One question at a time**, with options and a recommendation first.
- **When the owner asks a question, answer it.** Don't treat it as approval to proceed. If it came up at a gate, answer, then ask the gate question again.
- **When the owner's answer is unclear or partial** ("change something", an empty section), ask what they meant. Never fill the gap yourself.
- **Short replies;** the detail lives in the docs.
- **For anything written for someone else** (customers, a client, a team), say who it's written for when handing it over.
- **Memory:** save durable preferences and project state as short notes. Check a note against the docs before acting on it.

---

## 8. Document set (per project)

```text
CLAUDE.md                                  rules + pointers (short)
docs/PLAYBOOK.md                           this file
docs/product-specs/<area>.md               what users see and do
docs/architecture/NN-<domain>.md           ownership, rules, lifecycle, security
docs/implementation/technical-decisions.md durable technical choices
docs/implementation/<feature>-decision-record.md
docs/implementation/<feature>-technical-design.md
docs/implementation/tasks/NNN-<task>.md    one per coherent task
docs/implementation/<customer>-tracking.md who runs what
```

Templates for each are in `templates/`.
