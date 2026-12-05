# SafeCircle — Implementation Contract

This repository implements SafeCircle, a native iOS and Android Expo app that helps women protect themselves from online violence, get help during an incident, and recover afterward. It is a team entry for the ALX hackathon 2026.

**Implement the plan. Do not reinvent it.** The full working method is `docs/PLAYBOOK.md`; this file holds the rules. The product spec is `docs/product-specs/safecircle.md`.

**Playbook version:** 1.1 — 2026-11-22. At the start of a session, compare it with the version line at the top of the master `PLAYBOOK.md` at `C:\Users\Hamza\Documents\programming-projects\project-playbook` (a clone of https://github.com/billu-billalu/project-playbook). Pull the local clone first. If the master is newer, tell the owner and offer to sync per the master's `SETUP.md` §B; never sync without a go-ahead.

**Who "the owner" is:** not settled. This is a team project in `berniexam-prog/alx_hackathon_2026`. Wherever the playbook says "ask the owner", ask Hamza in this session. For product decisions that affect the whole team (scope, cuts, AI behavior, release/deployment), confirm team agreement as well.

## 1. Source of truth

1. `CLAUDE.md` — permanent rules
2. `docs/product-specs/safecircle.md` — features, mobile flows, scope, design system
3. `docs/mockups/safecircle-mobile-mockup.html` — owner-approved visual baseline
4. `docs/architecture/` — ownership and boundaries
5. `docs/implementation/` — decisions, technical design, task plan, and task docs
6. Existing code — reality, never authority over the above

Read the relevant part of the spec before implementing anything.

## 2. Do not invent business rules

If only the technical mechanism is unspecified, choose a reasonable one and record durable choices in `docs/implementation/technical-decisions.md`.

If a missing decision would change behaviour, what users see, what the AI says, or privacy, **stop and ask**, one question at a time, with options and a recommendation.

## 3. Architecture

- Expo SDK 58 + React Native + Expo Router. Native iOS and Android, plus a website exported from the same app for the judges (**D53**): web versions of native-only modules live in `*.web.ts` files.
- Route screens live in `src/app/`; shared UI and device logic live outside it. See the approved mobile architecture and task plan.
- No remote application database or account system. Device-only features use namespaced app-private storage as approved in the technical decisions.
- Don't add features outside the spec, and don't cut a must-ship feature (Image Shield, SOS, AI chat) without asking.

## 4. Server owns secrets

AI provider credentials live only on the teammate-owned server and its environment. Never bundle them in the mobile app or expose them through a public client variable. Do not design AI integration before the teammate handoff (**D20**).

## 5. Security, privacy and safety

- **Image Shield images never leave the device.** Hash on-device; only hashes may be stored or sent. Never upload the image to an API, analytics, crash reports, or logs.
- No phone-number tracking or any surveillance of third parties (explicitly dropped).
- The AI guide never claims legal or medical certainty, and shows hotline + SOS options immediately on crisis language. Changes to its system prompt are reviewed by a human.
- Quick exit must work from every app destination; it is not a security lock and does not hide the app from the OS switcher.
- Secrets never in the repo or in chat: git-ignored `.env*` files, read without printing. No real personal data in mock content.

## 6. Persistence

Device-local persistence only for local features. Use app-private files and namespaced `safecircle` storage; do not add a remote application database. Evidence remains until explicit deletion and must be excluded from OS/cloud backups where possible, with limitations disclosed (**D16**, **D17**). Up to 5 SOS emergency contacts are saved on the device only (**D26**); SOS location fixes and Report Helper inputs are transient. Image Shield images remain on-device.

## 7. Tasks

**READ → PLAN → IMPLEMENT → TEST → REVIEW → COMPLETE.** Lightweight for the hackathon: one short task doc per feature in `docs/implementation/tasks/` (goal, acceptance criteria, how it was verified), written before the code.

## 8. UI

Follow the design system in the spec and approved mobile mockup (colors, type, spacing, components). Use `#1B7A62` for the light-mode safe color. Support light and dark mode. Handle loading, empty, error, and small-phone states, and look at the result.

## 9. Testing and definition of done

- **Test by hand, at minimum:** Image Shield with same, resized, lightly cropped, and unrelated images; SOS SMS/WhatsApp/dialer handoff, geolocation, widget and Going out notifications on real iOS and Android devices; AI crisis-language behavior with the teammate-owned fixtures.
- **Run:** `npx expo-doctor`, `npx expo lint`, `npx tsc --noEmit`, and native build checks before shipping.
- **Done means:** approved spec and mockup met, privacy rules kept, real-device checks passed, native checks pass, and the task doc is updated.

## 10. Shipping

Native iOS and Android builds, and the web export (`npx expo export -p web`, **D53**). Use Expo/EAS build and submit services only after owner/team approval; do not change accounts, signing, environment variables, or release settings without a go-ahead.

1. **Branch** per feature (`feat/sos`, `feat/image-shield`, …); never commit to `main`. _(Claude may.)_
2. **Implement and check** per §7 and §9. _(Claude may.)_
3. **Push the branch.** _(Claude may.)_ **Open a PR.** _(Ask first.)_
4. **A teammate glances at the PR**, then merge. _(Merging needs an explicit go-ahead each time.)_
5. A teammate reviews the native build and release. Submission and release require explicit owner/team approval.

## Adaptations to the playbook

- **Lightweight process** for a 2-day hackathon: short task docs per feature instead of the full planning and revision rounds; no architecture docs unless needed.
- **No per-customer shipping or remote application database:** one native app for the demo.
- **Expo mobile adaptation:** device-local files replace browser `localStorage`; no server storage is added for local features.
