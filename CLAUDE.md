# SafeCircle — Implementation Contract

This repository implements SafeCircle, a website that helps women protect themselves from online violence, get help during an incident and recover afterward. It is a team entry for the ALX hackathon 2026, built in two days.

**Implement the plan. Do not reinvent it.** The full working method is `docs/PLAYBOOK.md`; this file holds the rules. The product spec is `docs/product-specs/safecircle.md`.

**Playbook version:** 1.1 — 2026-11-22. At the start of a session, compare it with the version line at the top of the master `PLAYBOOK.md` at `C:\Users\Hamza\Documents\programming-projects\project-playbook` (a clone of https://github.com/billu-billalu/project-playbook). Pull the local clone first. If the master is newer, tell the owner and offer to sync per the master's `SETUP.md` §B; never sync without a go-ahead.

**Who "the owner" is:** not settled. This is a team project in `berniexam-prog/alx_hackathon_2026`. Wherever the playbook says "ask the owner", ask the person in this session (Hamza). For product decisions that affect the whole team (scope, cuts, what the AI says, what gets deployed), remind them to check with the team.

## 1. Source of truth

1. `CLAUDE.md` — permanent rules
2. `docs/product-specs/safecircle.md` — features, site structure, plan, design system
3. `docs/mockups/` — visual reference
4. `docs/architecture/` — ownership and boundaries (add when needed)
5. `docs/implementation/` — technical decisions, tasks
6. Existing code — reality, never authority over the above

Read the relevant part of the spec before implementing anything.

## 2. Do not invent business rules

If only the technical mechanism is unspecified, choose a reasonable one and record durable choices in `docs/implementation/technical-decisions.md`.

If a missing decision would change behaviour, what users see, what the AI says, or privacy, **stop and ask**, one question at a time, with options and a recommendation.

## 3. Architecture

- Next.js (App Router) + Tailwind, deployed on Vercel. No database: hardcoded JSON and `localStorage`.
- Layout as in the spec: `app/` (home, `protect/`, `help/`, `community/`, `api/chat/route.ts`), `components/` (SosButton, SosDialog, ImageShield, ChatBox, StoryCard, QuickExit), `lib/phash.ts`.
- Don't add features outside the spec, and don't cut a must-ship feature (Image Shield, SOS, AI chat) without asking.

## 4. Server owns secrets

The AI API key lives only in server-side code (`app/api/chat/route.ts`) and environment variables. Never ship it to the browser or prefix it `NEXT_PUBLIC_`.

## 5. Security, privacy and safety

- **Image Shield images never leave the device.** Hash in the browser; only hashes may be stored or sent. Never upload the image to an API, not even for debugging.
- No phone-number tracking or any surveillance of third parties (explicitly dropped).
- The AI guide never claims legal or medical certainty, and shows hotline + SOS options immediately on crisis language. Changes to its system prompt are reviewed by a human.
- Quick exit must work from every page.
- Secrets never in the repo or in chat: git-ignored `.env*` files, read without printing. No real personal data in mock content.

## 6. Persistence

`localStorage` only. Keep keys namespaced (`safecircle:*`) so features don't clobber each other.

## 7. Tasks

**READ → PLAN → IMPLEMENT → TEST → REVIEW → COMPLETE.** Lightweight for the hackathon: one short task doc per feature in `docs/implementation/tasks/` (goal, acceptance criteria, how it was verified), written before the code.

## 8. UI

Follow the design system in the spec (colors, type, spacing, components) and the mockup at `docs/mockups/safecircle-ui-mockup.html`. Use `#1B7A62` for the light-mode safe color. Support light and dark mode. Handle loading, empty, error and mobile states, and look at the result.

## 9. Testing and definition of done

- **Test by hand, at minimum:** Image Shield with the same, resized and cropped images and an unrelated image; SOS links and geolocation on a real phone; the AI chat with crisis-language messages.
- **Run:** lint and `next build` before pushing. _(Exact commands to be added once the project is scaffolded.)_
- **Done means:** spec met, privacy rules kept, works on mobile, build passes, task doc updated.

## 10. Shipping

Single deployment: one Vercel project, with preview deploys per PR.

1. **Branch** per feature (`feat/sos`, `feat/image-shield`, …); never commit to `main`. _(Claude may.)_
2. **Implement and check** per §7 and §9. _(Claude may.)_
3. **Push the branch.** _(Claude may.)_ **Open a PR.** _(Ask first.)_
4. **A teammate glances at the PR**, then merge. _(Merging needs an explicit go-ahead each time.)_
5. Vercel deploys `main`. Changing Vercel settings, environment variables or the repo itself needs a go-ahead.

## Adaptations to the playbook

- **Lightweight process** for a 2-day hackathon: short task docs per feature instead of the full planning and revision rounds; no architecture docs unless needed.
- **No per-customer shipping or migrations** (§10 of the template): one Vercel deployment, no database.
- **Owner is undecided** (see top); team-wide decisions are checked with the team.
