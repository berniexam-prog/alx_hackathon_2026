# 008 — Support directory (real Ethiopian support services)

**Status:** PLANNED — decisions D46–D52 locked (D52 supersedes D50) by Hamza on 2026-12-05; team notice pending. Proposed copy and the entry list below need Hamza's approval before code. Build only after `main` is up to date. Branch `feat/support-directory`.
**Sources:** [decision record](../safecircle-mobile-decision-record.md) **D19**, **D38**, **D46**–**D52**; [product spec](../../product-specs/safecircle.md) (Help, Pre-build safety dependency); [task 005](./005-report-helper-support-directory.md) (built the mock listings this replaces); [mobile mockup](../../mockups/safecircle-mobile-mockup.html) (visual style only; this screen differs from it).

> **Self-contained:** a fresh session must be able to build this task from this file and the sources above, with no chat history.

## Start here (new session)

1. `git fetch` and confirm local `main` matches `origin/main` and no feature PR is still open. If not, stop and tell Hamza; building waits for an up-to-date `main`.
2. Check out `feat/support-directory` (it holds only this plan) and merge `origin/main` into it.
3. Read `CLAUDE.md`, this file, and D19, D38, D44, D46–D52 in the decision record. Read the current `src/app/(tabs)/help/`, `src/app/(tabs)/index.tsx`, `src/data/counselors.ts` and `src/lib/handoff.ts`.
4. Re-open every source in "Candidate entries" and note today's date as the checked date. Drop any entry whose source no longer supports it.
5. **Stop for approval:** show Hamza the final entry list and the copy under "Proposed screens and copy", and record the approval here. No code before this.
6. Build per "Technical plan", verify per "How to verify", fill in "Verification log", then commit and push the branch. Opening a PR needs Hamza's go-ahead (CLAUDE.md §10).

Team notice: tell the team about D46–D52 (they amend the team-agreed D19) before the PR.

## Why

Help → "Speak with a counselor" shows two fictional listings with no contact details. A woman who needs help after online violence gets nothing she can act on. D46 turns it into a directory of real Ethiopian services she can call or visit. Every number must come from an official source (D47), because a wrong or dead number in a crisis does harm. The closed Setaweet Alegnta line (6388), still listed in older articles, is the example.

## Locked decisions

|#|Decision|Date|
|---|---|---|
|D46|The Help counsellor listings become a **Support directory** of real Ethiopian organisations. Organisations only; no booking, no accounts. Contact goes through the phone's own dialer, browser or maps app; SafeCircle never places a call.|2026-12-05|
|D47|An entry is verified when its contact detail appears on the organisation's own website or in an official UN or government publication. Each entry records the source link and the date it was checked. Hamza approves every entry before it ships. Services a source says have closed are excluded.|2026-12-05|
|D48|The directory shows the honest privacy note below. The app makes no anonymity claim. It keeps no record of which entries were viewed or tapped (no history, analytics or logs).|2026-12-05|
|D49|The fictional listings stay, in a separate section labelled "Demo examples" at the bottom, never mixed with real entries.|2026-12-05|
|D50|_Superseded by D52._|2026-12-05|
|D51|Layout: "In danger right now?" strip (Call police 991, SOS) at the top; real entries grouped by what they offer, each card showing its source and checked date; an honest empty state for a group with no verified entry; the privacy note; then Demo examples.|2026-12-05|
|D52|Free and volunteer counselling (clinics offering free sessions, women volunteer counsellors and psychiatrists) is shown in the demo only as clearly labelled fictional examples in the Demo examples section: no real names, no working contact actions. Listing real ones, and how they would be checked, is a roadmap item for the pitch. Supersedes D50.|2026-12-05|

## Candidate entries (for approval)

Research 2026-12-05. Re-open each source on the day of build, record the date it was checked, and get Hamza's approval of the final list.

|Entry|Group|Action|Official source|Status|
|---|---|---|---|---|
|Ethiopian Women Lawyers Association (EWLA) national hotline **7711**, free; Amharic, Afaan Oromo, Tigrigna; legal advice for violence survivors, refers to shelters and counselling|Legal aid|Call 7711|[UNFPA Ethiopia, 27 Feb 2023](https://ethiopia.unfpa.org/en/news/hotline-service-helping-gbv-survivors-seek-legal-aid-protection); [EWLA 2023 annual report](https://ewla-et.org/wp-content/uploads/2024/06/EWLA-2023-Annual-Report%E1%8D%9F_-.pdf)|Qualifies|
|One-stop centre, Gandhi Memorial Hospital, Addis Ababa: medical care, counselling and support|Care in person|Directions (Google Maps search)|[UNHCR Ethiopia help page](https://help.unhcr.org/ethiopia/services/violence/)|Qualifies, no phone. Confirm the page wording on build day|
|One-stop centre, Menelik II Hospital, Addis Ababa: same services|Care in person|Directions|Same UNHCR page|Same|
|Ethiopian Network of Women Shelters (ENWS)|Shelter & safety|Call / website|[enwsethiopia.org/contact](https://enwsethiopia.org/contact/)|**Not yet:** the page lists conflicting numbers (0998 687 040 vs 0998 657 040) and does not say what services it offers|
|Association for Women's Sanctuary and Development (AWSAD), shelters|Shelter & safety|Call / website|awsadethiopia.org (not yet opened)|**Not yet:** check the site for a number and current services|
|Setaweet Alegnta hotline 6388|—|—|[setaweet.com](https://www.setaweet.com/projects/alegnta): "Operating from 2019 to 2025"|**Excluded:** closed|

No current Ethiopian counselling hotline was confirmed. The Counselling group shows the empty state unless one is found and approved. Free and volunteer counselling is shown only as fictional examples (D52).

## Proposed screens and copy (for approval)

**Route:** `src/app/(tabs)/help/support.tsx` replaces `help/counselors.tsx`. Update links from Help (`help/index.tsx`) and Home (`(tabs)/index.tsx`).

**Help tab card** (replaces "Speak with a counselor")
- Title: "Find support"
- Text: "Real Ethiopian services for legal help and care, with where each number comes from."
- Button: "Open support directory"

**Help tab "Ethiopia support information" card:** keep as is, but replace "Other hotline details are not yet verified, so they are not shown." with "Free legal-aid line: 7711 (EWLA). More in the support directory." Only if the EWLA entry is approved.

**Home card description:** "Counselors and hotline" → "Support services and hotline".

**Support directory screen**
- Eyebrow "Help / Support directory" · Title "Support you can reach" · Intro "Services in Ethiopia that help women after violence, online or offline."
- **Danger strip** (danger colour border): "In danger right now?" · buttons `Call police (991)` (opens the dialer, as on the Emergency screen) and `SOS` (the existing `SosButton`, so the D44 confirmation applies).
- **Groups**, in this order: "Legal aid", "Care in person", "Shelter & safety", "Counselling". A group with no approved entry shows: "No verified [group] service yet. We only list services with an official source." The Counselling group adds: "See the examples below for what's coming."
- **Card:** name · "Free" pill where the source says so · one-line description · languages if known · action buttons (`Call 7711`, `Directions`, `Website`) · muted line "Source: [label] · checked [d Mmm yyyy]". The source label opens the source link in the browser.
- **Privacy note:** "SafeCircle doesn't save or share which service you look at. If you call, the organisation will see your phone number, and the call will appear in your phone's call history. You can ask them how they keep your information private."
- **Demo examples** heading, with the pill "Planned feature": "Coming next: free and volunteer counsellors, checked by SafeCircle before they're listed. These examples are fictional, not real people." Then three fictional cards, each with an "Example" pill and no actions (D52):
  - "Example clinic" · "Free sessions · women counsellors available · Addis Ababa"
  - "Example volunteer psychiatrist" · "Woman · Amharic, Afaan Oromo"
  - "Example volunteer counsellor" · "Recovery after online abuse · Woman"
- **Error:** if the dialer, browser or maps can't open: "We couldn't open [the phone dialer / your browser / maps]. [Dial 7711 yourself / The address is: …]". Shown inline under the card.
- "Back to Help" button stays.

## Technical plan

- `src/data/supportDirectory.ts`: typed, static entries `{ id, name, group, description, free?, languages?, actions: ({ kind: "call"; number } | { kind: "directions"; query } | { kind: "website"; url })[], source: { label, url }, checkedOn: "YYYY-MM-DD" }`. Real entries only.
- `src/data/counselors.ts` keeps only fictional entries: rename the export to `demoCounselors` and replace the two listings with the three examples above. No real names, no contact fields.
- Actions use `openUrl` from `src/lib/handoff.ts`: `tel:<number>`, `https://www.google.com/maps/search/?api=1&query=<encoded>` (the same Google Maps form as TD8/D24), and `https://` website links. No new packages and no new permissions.
- Pure helper `src/lib/supportDirectory.ts`: `entriesByGroup()`, `dialUrl()`, `directionsUrl()`, `formatChecked()`. Test with `node --test` like the other helpers (`test:support` script).
- No storage, no network calls, no logging of taps. Quick exit already covers the route through the root overlay.

## Acceptance criteria

1. Help and Home open the directory; no route still points to `/help/counselors`.
2. Only approved entries appear, each with a working source link and a checked date. Alegnta does not appear anywhere.
3. `Call 7711` opens the dialer with 7711 filled in and doesn't place the call. `Directions` opens Maps; `Website` opens the browser.
4. If a handoff fails, the inline error appears and the screen stays usable.
5. The danger strip's police button opens the 991 dialer; its SOS button opens the D44 "Send SOS?" confirmation.
6. Empty groups show the empty-state text, not a blank space.
7. The privacy note and the "Demo examples" section match the approved copy; every example card has the "Example" pill and no actions.
8. Nothing is written to storage and nothing is logged when browsing or tapping.
9. Light and dark mode, a small phone (iPhone SE size), large text, and screen-reader labels on every button all work.
10. Quick exit works from the directory.

## How to verify

- `npm run test:support`: helper tests. Every real entry has an `https` source, a valid checked date and at least one action; group order; URL building; no entry with id or number `alegnta`/`6388`.
- `npx expo lint`, `npx tsc --noEmit`, `npx expo-doctor`.
- By hand on the Android phone (and iOS when available): criteria 1–10, with screenshots of light and dark mode for Hamza's approval (as D40).

## Verification log

_Not started._
