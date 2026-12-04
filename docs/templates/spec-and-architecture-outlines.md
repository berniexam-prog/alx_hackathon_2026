# Outlines — product spec and architecture doc

## Product spec (`docs/product-specs/<area>.md`) — what users see and do

1. Purpose
2. Who uses it (roles, devices)
3. Flows, step by step: every screen, field, button and message, with exact wording where it matters
4. Every state: empty, loading, error, disabled, offline, edge cases; a table of "situation → what the user sees"
5. Rules the experience must respect (from the architecture)
6. Approved mockup link
7. Out of scope

## Architecture doc (`docs/architecture/NN-<domain>.md`) — rules and ownership

1. Purpose and scope change (what it adds or removes vs. earlier boundaries)
2. System shape (parts and how they talk; what must never connect to what)
3. Ownership (which domain owns which concept)
4. Data (conceptual fields; immutable snapshots vs. editable facts)
5. Lifecycle and states (transitions, who triggers them, terminal states)
6. Rules (limits, windows, matching, calculations)
7. Concurrency and holds
8. "Never unhandled" design (escalation, missed, needs-attention)
9. Cross-domain workflows (explicit, step by step)
10. Staff/user experience (architecture-relevant parts)
11. Authorization (permission × role matrix; what each role may see)
12. Communication (messages, when, to whom)
13. Abuse control
14. Switches (license / operational toggles; what happens when off)
15. Secrets and environments
16. Concurrency and idempotency
17. History, audit, observability
18. Retention and deletion
19. Questions — resolved (with decision numbers) and open
