# 002 — SOS, Going out and home-screen widget

**Status:** READY TO BUILD (2026-12-05) — D26–D41 locked by Hamza with team agreement. Branch `feat/sos` (based on `feat/report-helper-support`), PR #1. Slices A, B and C built; D and E waiting for approvals (see Progress).
**Visual baseline:** design system + [mobile mockup](../../mockups/safecircle-mobile-mockup.html) components; the new screens are approved by Hamza from screenshots (D40).
**Sources:** [product spec](../../product-specs/safecircle.md) §SOS and §Going out, [decision record](../safecircle-mobile-decision-record.md) D11, D13–D15, D24, D26–D41, [technical design](../safecircle-mobile-technical-design.md).

> **Self-contained:** a fresh session must be able to build this task from this file and the sources above, with no chat history.

## Why

Hamza replanned SOS on 2026-12-05. When she presses SOS, her location goes to her saved emergency contacts and she can reach police quickly. Before a risky trip she can tell her contacts where she's going and check in. Approach chosen: **device-only** (no server), using the phone's SMS composer and dialer, the OS's own Emergency SOS, and WhatsApp live location. An Android demo build sends the SOS SMS directly for a one-tap demo.

## What was ruled out, and why

- **Automatic SMS on iOS:** iOS never lets an app send SMS without the user tapping Send.
- **Automatically alerting or calling the nearest police station (D37):** no alert system exists for Ethiopian police; station numbers from Google Maps are unverified and often landlines; Android blocks apps from directly calling emergency numbers; a silent call carries no information.
- **Server-based one-tap SMS, live tracking, Telegram bot, Firebase:** need a server or remote database, which the project rules don't allow. These are roadmap/pitch material.

## Slices (build and ship in this order)

|Slice|Scope|Decisions|
|---|---|---|
|A — Core SOS|Contact setup (up to 5, on device), 2 s hold trigger, fresh location, SMS composer to all contacts, D15 fallback, help screen (Police near you, WhatsApp per contact, I'm safe now), dialer step once number is confirmed.|D26, D27 (in-app), D28, D29, D31, D32, D35, D37|
|B — Going out|Contacts + note + check-in time, location message, local check-in notifications (neutral by default, setting for direct wording), I'm safe / Get help, WhatsApp live-location button.|D34, D35, D39|
|C — Emergency SOS setup guide|Static guided page for iPhone and Android Emergency SOS.|D36|
|D — Android direct SMS (demo build)|Direct SMS sending in a separate Android demo build profile only.|D30|
|E — Widgets|Neutral-looking Android widget opening the 5 s countdown via deep link. iOS widget waits for an Apple developer account.|D27 (widget), D33, D41|

## Likely mechanism (record final choices in `technical-decisions.md`)

- `expo-sms` (composer with multiple recipients), `expo-location` (one foreground fix), `expo-contacts` single-contact picker, `expo-notifications` (local, scheduled), `expo-linking` (dialer `tel:`, Google Maps search URL, WhatsApp `wa.me`).
- Contacts stored as a small versioned JSON record in namespaced `safecircle` app-private storage.
- Widgets: a config-plugin library such as `react-native-android-widget` and an iOS widget target (e.g. `@bacons/apple-targets`). Deep link `safecircle://sos?from=widget`.
- Android direct SMS needs a native module and the `SEND_SMS` permission: **native modules beyond SDK-matched Expo modules need Hamza's approval**, and the permission must be absent from store builds.

## Authority gates

- The only number shown or dialed is police **991** (D38). No other emergency or hotline number until verified and recorded.
- iOS widget: no Apple developer account yet (D41); signing / team settings change only with a go-ahead (`CLAUDE.md` §10).
- Each new screen is shown to Hamza as a screenshot for approval before the slice is called done (D40).
- Never log contacts, numbers, messages or coordinates. Location is a one-time fix, never stored or reused.
- Never claim a message was delivered or a call connected beyond what the OS reports.
- Pushing the branch is allowed; opening a PR needs Hamza's go-ahead; merging needs an explicit go-ahead.

## Acceptance criteria

- Up to 5 contacts can be added (typed or picked), edited and deleted; they persist across restart and are never sent anywhere except in the user's own messages. A 6th is refused clearly.
- In-app SOS needs a 2-second hold; a short tap does nothing harmful and explains "Hold to send SOS". The widget opens a 5-second countdown; Cancel stops everything.
- Each SOS uses a fresh fix; on denial/unavailable/timeout the exact D15 text appears and the no-location message is used. No stale location, ever.
- The SMS composer opens addressed to all saved contacts with the exact D35 text; on Android demo builds it is sent directly and the app says "sent from your phone", not "delivered".
- After SMS, the dialer opens with 991. The help screen shows all D32 actions ("Call police (991)"); "Police near you" opens Google Maps.
- With no saved contacts, SOS still reaches the help screen and offers setup.
- Going out sends the exact D35 message, schedules the check-in notification with the D39 wording (neutral by default, direct when she chooses), handles I'm safe / Get help, re-reminds on no answer, and never alerts anyone automatically. Cancelling a trip cancels its notifications.
- The Android widget looks neutral (no "SOS", no red) on light and dark home screens and opens the countdown.
- Light/dark mode, small phones, loading and error states (no SMS app, no WhatsApp, permission denied) match the design system.

## How to verify (physical iOS and Android)

- Permission denied / granted later, location timeout (airplane mode indoors), composer cancel, WhatsApp missing, dialer cancel (no "call made" claim).
- App killed: widget → countdown → SMS works from a cold start.
- Check-in notification fires with the app closed and the phone locked, in both wordings.
- Search logs and crash output for numbers, names, messages and coordinates: none.
- `npx expo-doctor`, `npx expo lint`, `npx tsc --noEmit`, native builds for both platforms.

## Open points

All five planning questions were answered on 2026-12-05 (D26–D41). Remaining:

1. iOS widget is blocked until an Apple developer account exists (D41).
2. Android direct SMS (slice D) needs a native module: get Hamza's approval for the chosen library before adding it.

## Progress (2026-12-05)

|Slice|State|Verified so far|
|---|---|---|
|A — Core SOS|Built: `src/app/sos.tsx`, `src/app/sos-contacts.tsx`, `src/components/SosHoldButton.tsx`, `src/lib/sos*.ts`, `src/lib/handoff.ts`, `src/lib/localStore.ts`.|Lint, typecheck, Expo Doctor, unit tests (`npm run test:sos`). **Not yet run on a phone.**|
|B — Going out|Built: `src/app/going-out.tsx`, `src/lib/goingOut*.ts`, `src/lib/checkInNotifications.ts`, `src/components/CheckInResponder.tsx`. Reminders at check-in time and every 10 min for 30 min.|Same as A. **Not yet run on a phone.** The no-location message needs Hamza's approval (open point 3).|
|C — Emergency SOS guide|Built: `src/app/sos-guide.tsx`, linked from Help → Emergency.|Lint, typecheck. Steps must be checked on a real iPhone and the OnePlus 12R.|
|D — Android direct SMS|Not started: needs a native module (approval) and a native build.|—|
|E — Widgets|Not started: needs a widget library (approval) and a native build; Expo Go can't show widgets.|—|

3. Going out without location (D15 fallback) sends "I'm heading to [note]. I'll check in by [time]." D35 only defines the version with location; Hamza to approve this wording.
4. Device checks for A–C on the OnePlus 12R over USB (Expo Go), then iPhone when available.
