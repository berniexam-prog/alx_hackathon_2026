# 007 — Consent Shield concept preview

**Status:** PLANNED (2026-12-05) — screens and copy awaiting Hamza's approval. Branch `feat/consent-preview` (based on `feat/image-shield`).
**Sources:** [decision record](../safecircle-mobile-decision-record.md) **D26**, [task 003](./003-image-shield.md), [mobile mockup](../../mockups/safecircle-mobile-mockup.html) (visual style only; this screen is not in it).

## Why

The team's real idea is bigger than Image Shield: social platforms protect the *person*, not one photo. At signup you verify with live video; afterwards, every upload that shows your face is checked against your permission (allow, block or ask you). That needs face recognition and platform partnerships, so it is not buildable or appropriate for the demo. D26: show it as a clearly labelled, simulated concept preview, next to the working Image Shield, and as the pitch's roadmap.

> **Self-contained:** a fresh session must be able to build this task from this file and the sources below, with no chat history.

## Locked decisions

|#|Decision|Date|
|---|---|---|
|1|Concept preview only: no face detection or recognition, no biometric data, every result simulated and labelled as such (D26).|2026-12-05|
|2|Lowest priority: first thing to cut if time is short. SOS and the AI chat come first.|2026-12-05|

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
- *See Open question 1 about the camera.*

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
  - Ask: "**Waiting for you.** An upload shows you. Do you approve it?" with buttons "Approve" → "**Approved.** It is now posted." and "Decline" → "**Declined.** It is not posted."
  - Allow: "**Posted.** Your setting is Allow."
- Link: "Start over" (resets all steps).

**"What it would take" (collapsed section, for judges)**
- "Platforms would need to agree to check uploads, as some already do for StopNCII hashes."
- "Face data is highly sensitive: it must be protected, minimised and deletable on request."
- "Lookalikes, twins and group photos need human review and an appeal route."
- "News and public-interest content need clear exceptions."
- "Today, SafeCircle's working Image Shield protects specific photos without storing any face data."

## Out of scope

- Any camera frame processing, face detection/recognition, liveness detection, real platform integration, storing the permission choice.

## Open questions (one at a time)

1. **Camera in Step 1** — (a) *recommended:* no camera; a still illustration and a simulated progress line. No new permission, consistent with "nothing leaves your device". (b) Open a live camera preview for realism, process nothing, record nothing; adds a camera permission prompt and `expo-camera`.
2. Name "Consent Shield" — keep, or the team's own name?
3. Copy above — approve or edit.

## Tests

- Each step unlocks in order; each permission gives its result; Ask → Approve/Decline both work; Start over resets; leaving the screen resets.
- The "Concept preview" notice is visible without scrolling on a small phone.
- Light/dark mode; screen reader reads the notice and results; Quick exit works.
- No camera/network/storage calls (unless Question 1 = b, then camera only).

## Acceptance criteria

- [ ] Hamza approves screens and copy (this doc).
- [ ] Built per the approved copy; types, lint and iOS/Android bundle pass.
- [ ] Hamza checks it on a phone.

## Found while building (resolved with the owner)

|What was found|Owner's decision|Date|
|---|---|---|

## Verification

_Pending._

## Completion brief

_Pending._
