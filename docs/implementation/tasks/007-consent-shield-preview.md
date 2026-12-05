# 007 — Consent Shield concept preview

**Status:** BUILT; passed on Android (2026-12-05), iOS not yet checked — screens and copy approved. Branch `feat/consent-preview` (based on `feat/image-shield`).
**Sources:** [decision record](../safecircle-mobile-decision-record.md) **D42**, [task 003](./003-image-shield.md), [mobile mockup](../../mockups/safecircle-mobile-mockup.html) (visual style only; this screen is not in it).

## Why

The team's real idea is bigger than Image Shield: social platforms protect the *person*, not one photo. At signup you verify with live video; afterwards, every upload that shows your face is checked against your permission (allow, block or ask you). That needs face recognition and platform partnerships, so it is not buildable or appropriate for the demo. D42: show it as a clearly labelled, simulated concept preview, next to the working Image Shield, and as the pitch's roadmap.

> **Self-contained:** a fresh session must be able to build this task from this file and the sources below, with no chat history.

## Locked decisions

|#|Decision|Date|
|---|---|---|
|1|Concept preview only: no face detection or recognition, no biometric data, every result simulated and labelled as such (D42).|2026-12-05|
|2|Lowest priority: first thing to cut if time is short. SOS and the AI chat come first.|2026-12-05|
|3|No camera: Step 1 shows a still illustration and a simulated progress line. No camera permission, no `expo-camera` (Hamza, Question 1 = a).|2026-12-05|

## Proposed screens and copy (for approval)

One screen, `Protect → Consent Shield`, reached from a new card on the Protect tab. State is kept only while the screen is open and resets on leaving. Nothing is stored.

**Protect tab card**
- Title: **Consent Shield** · pill: **Concept preview**
- Text: "Our vision: platforms ask your permission before anyone posts your face."
- Button: "See how it would work"

**Screen header**
- Eyebrow: "Protect / Consent Shield"
- Title: "Your face, your permission"
- Intro: "A preview of how SafeCircle could work with social platforms in the future."
- Notice (always visible, top): "**Concept preview.** Nothing here recognises faces or contacts any platform. Results are simulated."

**Step 1 — "1. Verify it's you"**
- Text: "When you create an account, a short live video proves you are the account owner."
- Button: "Start verification" → for ~2 s shows "Checking it's really you… (simulated)" → then "✓ Verified (simulated)".
- No camera: a still illustration (simple face-outline shape drawn with views, no photo) above the button.

**Step 2 — "2. Choose your permission"** (enabled after Step 1)
- Text: "When someone posts content that shows you, the platform follows your choice."
- Three options, none pre-selected:
  - **Block automatically** — "It is not posted."
  - **Ask me first** — "It waits until you approve or decline."
  - **Allow** — "It is posted as normal."

**Step 3 — "3. Try it"** (enabled after Step 2)
- Text: "Imagine another account uploads a photo of you."
- Button: "Simulate an upload"
- Result banner, by permission:
  - Block: "**Blocked.** The upload showed you, and your setting is Block automatically. The poster is told it can't be published."
  - Ask: "**Waiting for you.** An upload shows you. Do you approve it?" with buttons "Approve" → "**Approved.** It is now posted." and "Decline" → "**Declined.** It is not posted." Under the banner, muted: "For sensitive content, you would confirm with a short live video."
  - Allow: "**Posted.** Your setting is Allow."
- Link: "Start over" (resets all steps).

**"What it would take" (collapsed section, for judges)**
- "Platforms would need to agree to check uploads, as some already do for known abusive images."
- "You enrol your face once. When an upload matches it, the request comes to you, and the poster is never told who you are."
- "Face data is highly sensitive: it must be protected, minimised and deletable on request."
- "Lookalikes, twins and group photos need human review and an appeal route."
- "News and public-interest content need clear exceptions."
- "You can withdraw an approval at any time and the post is taken down."
- "Today, SafeCircle's working Image Shield protects specific photos without storing any face data."

## Out of scope

- Any camera frame processing, face detection/recognition, liveness detection, real platform integration, storing the permission choice.

## Open questions (one at a time)

1. ~~Camera in Step 1~~ — decided: no camera (Locked decision 3).
2. ~~Name~~ — decided: "Consent Shield" (Hamza, 2026-12-05).
3. ~~Copy~~ — approved by Hamza 2026-12-05 with two additions: the sensitive-content live-video note and the withdraw-approval line (coercion safeguard). Claude's calls, flagged to Hamza: softer StopNCII wording ("known abusive images") and the added routing line ("You enrol your face once…").

## Tests

- Each step unlocks in order; each permission gives its result; Ask → Approve/Decline both work; Start over resets; leaving the screen resets.
- The "Concept preview" notice is visible without scrolling on a small phone.
- Light/dark mode; screen reader reads the notice and results; Quick exit works.
- No camera, network or storage calls.

## Acceptance criteria

- [x] Hamza approves screens and copy (this doc).
- [x] Built per the approved copy; types, lint and iOS/Android bundle pass.
- [x] Hamza checked it on an Android phone (2026-12-05): all passed. iOS still to check.

## Found while building (resolved with the owner)

|What was found|Owner's decision|Date|
|---|---|---|

## Verification (2026-12-05)

- Built: `src/components/ConsentShieldPreview.tsx`, route `src/app/(tabs)/protect/consent-shield.tsx`, Consent Shield card (with "Concept preview" pill) on the Protect tab.
- `npx tsc --noEmit` passes; `npx expo lint` passes; `npx expo export --platform android --platform ios` bundles both.
- No camera, network, storage or logging calls in the component (scanned). State resets when the screen loses focus.
- Copy matches this doc; straight apostrophes became typographic (’) to satisfy lint.

**On-device (2026-12-05, Hamza, Android, Expo Go):** all passed: every permission, Approve/Decline, Start over, leaving resets, dark mode, banner visible without scrolling.

**Not yet verified:** iOS; screen reader.

## Completion brief

_Pending._
