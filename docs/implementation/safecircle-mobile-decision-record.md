# SafeCircle mobile app — decision record

**Status:** Mobile plan approved as the team's source of truth; Phase 2 decisions locked, D24 technical decision locked, and Phase 5 mockup approved — 2026-12-04; external handoffs remain pending.  
**Started:** 2026-12-04.  
**Scope:** Adapt SafeCircle as an Expo mobile app; AI companion work is owned by the other team members.

## Locked decisions

|#|Decision|Date|Status|
|---|---|---|---|
|D1|SafeCircle's primary deliverable is an Expo mobile app, not a mobile companion to a primary website.|2026-12-04|LOCKED|
|D2|The AI companion remains in the overall SafeCircle app scope, but the other team members own its design and implementation; this plan covers only the app integration boundary.|2026-12-04|LOCKED|
|D3|The mobile app targets native iOS and Android only; Expo Web is out of scope.|2026-12-04|LOCKED|
|D4|The demo supports Ethiopia only for emergency numbers, hotlines, and jurisdiction-specific wording.|2026-12-04|LOCKED|
|D5|Quick exit immediately replaces the current view with a neutral, content-free screen inside the app. It does not delete data, and the app may remain visible in the OS app switcher.|2026-12-04|LOCKED|
|D6|The neutral Quick exit screen is a plain background only, with no SafeCircle branding, feature content, or personal data.|2026-12-04|LOCKED|
|D7|The user returns from the Quick exit screen by long-pressing; there is no visible return button. This gesture is not a security lock; its exact duration will be set during prototype/technical design.|2026-12-04|LOCKED|
|D8|For each SOS action, the user selects a trusted contact; SafeCircle does not save that contact's details.|2026-12-04|LOCKED|
|D9|For each SOS, the user types the trusted contact's phone number; SafeCircle does not request contacts access or save that number. The number is passed to the OS messaging composer for the user to review and send.|2026-12-04|LOCKED|
|D10|SOS offers SMS and WhatsApp; the user chooses the channel each time. SafeCircle prepares only the selected app's composer and does not silently switch channels.|2026-12-04|LOCKED|
|D11|SOS location sharing is limited to a one-time current-location snapshot; SafeCircle does not use ongoing or background location tracking for SOS.|2026-12-04|LOCKED|
|D12|Each SOS has a separate “Include my current location” choice, off by default. If selected, SafeCircle requests OS location permission, takes one snapshot, and previews it before opening the selected messaging app.|2026-12-04|LOCKED|
|D13|SOS prepares an editable no-location message, “I need help. Please contact me.” If location is included, it prepares “I need help. My current location: [map link]”. The user reviews the message in the selected messaging app before sending.|2026-12-04|LOCKED|
|D14|If the user opts in but location is denied, unavailable, or times out, SafeCircle shows a notice and allows SOS to continue with the no-location message. It never reuses a stale location or implies that location was shared.|2026-12-04|LOCKED|
|D15|When opted-in location cannot be included, the notice says “We couldn’t add your location. You can continue without it.” The action button says “Continue without location.”|2026-12-04|LOCKED|
|D16|Evidence Vault items remain on the device until the user deletes them. There is no automatic expiry; the user can delete an item or clear the vault.|2026-12-04|LOCKED|
|D17|Evidence Vault files should be excluded from OS/cloud backups wherever the platforms allow. The user must be told if exclusion cannot be guaranteed; evidence may be lost if the app or device is removed or lost.|2026-12-04|LOCKED|
|D18|PDF export is deferred from the initial mobile demo. Evidence Vault capture, review, and deletion remain in scope; export remains a later roadmap item.|2026-12-04|LOCKED|
|D19|The initial mobile demo includes Report Helper and counselor mock listings, but excludes Anonymous Community. Image Shield, SOS, and the teammate-owned AI companion remain must-ship; PDF export remains deferred. The team confirmed this scope.|2026-12-04|LOCKED|
|D20|The AI teammates must provide an agreed API and UX/safety handoff before mobile integration is designed or built. This plan will not invent their prompt, crisis behavior, request/response format, or AI-specific copy.|2026-12-04|LOCKED|
|D21|Report Helper supports TikTok only in the initial demo.|2026-12-04|LOCKED|
|D22|Report Helper prepares the editable text “Hello, I’m reporting this content for review: [content link]. It involves [brief reason]. Please review it under TikTok’s policies. Thank you.” It uses placeholders, includes no personal details by default, makes no legal claims, and is copied by the user; the app does not submit it.|2026-12-04|LOCKED|
|D23|Report Helper keeps the content link and reason only while its screen is open and clears them when the user leaves. Copying is user-initiated and sends the text to the OS clipboard.|2026-12-04|LOCKED|
|D24|When the user opts in to SOS location sharing, use a Google Maps URL in the preview and message. The user accepts that Google receives the coordinates when the link is opened.|2026-12-04|LOCKED|
|D25|The generated Report Helper draft is editable inside SafeCircle before the user explicitly copies it. This follows D22 and supersedes the read-only preview in the original clickable mockup.|2026-12-04|LOCKED|

## Proposed decisions — SOS replan (2026-12-05)

Hamza replanned SOS on 2026-12-05. These decisions are **PROPOSED**: they become LOCKED only after the team agrees, because they reverse locked decisions D8–D10 and D12 and the permanent rule in `CLAUDE.md` §6 that SOS contact details are transient. Do not build against them before then.

|#|Decision|Date|Status|
|---|---|---|---|
|D26|The user saves up to 5 emergency contacts (name + phone number) in SOS setup, typed by hand or chosen with the phone's single-contact picker (no full address-book access). They are stored only in namespaced app-private storage, can be edited or deleted, and are never uploaded. Supersedes D8 and D9.|2026-12-05|PROPOSED|
|D27|SOS is triggered in the app by pressing and holding the SOS button for 2 seconds, or from the home-screen widget (D33), which opens SafeCircle on a 5-second countdown with a large Cancel button.|2026-12-05|PROPOSED|
|D28|Every SOS includes a fresh one-time location; there is no per-SOS opt-in. Location permission is requested during contact setup, and again at SOS time if not granted. D11 (one-time snapshot, no background tracking) and D14/D15 (fallback notice, never a stale location) still apply. Supersedes D12.|2026-12-05|PROPOSED|
|D29|SOS opens the SMS composer addressed to all saved contacts with the D13/D24 message; the user taps Send. WhatsApp is offered afterwards, one contact at a time, as an extra option. Supersedes D10.|2026-12-05|PROPOSED|
|D30|In an Android demo build only (installed directly, not released through Google Play), SafeCircle sends the SOS SMS directly, without the composer. iOS always uses the composer. Store builds use D29.|2026-12-05|PROPOSED|
|D31|After the SMS step, SafeCircle opens the phone dialer with the national police number filled in; the user presses Call. SafeCircle never places a call itself and never calls individual police stations. Until the team confirms the number (991 vs 911) with its source, this step is skipped.|2026-12-05|PROPOSED|
|D32|After an SOS, a help screen offers: "Police near you" (opens Google Maps searching for police near her), "Call police" (D31), "Send on WhatsApp" per contact, and "I'm safe now" (prepares the all-clear message to all saved contacts).|2026-12-05|PROPOSED|
|D33|SafeCircle provides a home-screen widget on iOS and Android with a neutral icon and label (no "SOS" text, no red). Tapping it opens the SOS countdown (D27).|2026-12-05|PROPOSED|
|D34|"Going out": the user picks contacts, a short destination note and a check-in time. SafeCircle prepares one message to them with her current location. At the check-in time a local notification asks if she is safe: "I'm safe" prepares the all-clear message, "Get help" opens SOS. If she doesn't respond, the app reminds her again but never alerts anyone automatically. A button opens WhatsApp so she can start its live location sharing herself.|2026-12-05|PROPOSED|
|D35|Message text. SOS: "I need help. My current location: [Google Maps link]" (without location: "I need help. Please contact me."). Going out: "I'm heading to [note]. My location: [Google Maps link]. I'll check in by [time]." All clear: "I'm safe now. Thank you." Approved by Hamza 2026-12-05.|2026-12-05|PROPOSED|
|D36|SafeCircle shows a guided setup page for the phone's own Emergency SOS feature (iPhone Emergency SOS / Android Emergency SOS and emergency sharing), so OS-level alerts work even when SafeCircle isn't open. SafeCircle does not claim to control those features.|2026-12-05|PROPOSED|
|D37|SafeCircle does not alert or call police stations automatically, and does not look up station phone numbers (unverified data, landlines that can't receive SMS, silent calls carry no information).|2026-12-05|PROPOSED|

## Deferred to later phases

- The approved Phase 5 mockup is the visual baseline; any implementation mismatch must be raised for a decision, not silently resolved.
- Ethiopia-specific emergency numbers and hotlines must be researched from authoritative sources and approved by the owner/team before implementation.

## Mockup review

- Approved: [clickable mobile mockup](../mockups/safecircle-mobile-mockup.html).
- Status: approved by the owner on 2026-12-04. This approves the visual baseline, not implementation readiness.

## Dependencies pending

- Teammates must provide the AI companion API and UX/safety handoff before mobile AI integration design or implementation (**D20**).
- Native persistence and the platform's ability to exclude Evidence Vault files from backups must be verified before implementation (**D16**, **D17**).
- The owner reports team approval of Ethiopia emergency/hotline information, but the exact public numbers, labels, and authoritative source are not available in this session; keep number display/dial behavior blocked until recorded.

- SOS replan (D26–D37) needs team agreement before it is locked or built. It also needs a `CLAUDE.md` §6 update (saved SOS contacts) and an amended "Silent SMS sending" out-of-scope line (D30, Android demo build only).
- National police number: candidates are 991 ([Australia Smartraveller](https://www.smartraveller.gov.au/destinations/ethiopia)) and 911 ([UK travel advice](https://www.gov.uk/foreign-travel-advice/ethiopia/getting-help)); a teammate in Ethiopia must confirm which connects before D31 ships.
- iOS widget (D33) needs Apple developer signing set up; get a go-ahead before changing signing.

## Superseding decisions

Proposed, not yet in effect: D26 supersedes D8 and D9; D28 supersedes D12; D29 supersedes D10. D11, D13, D14, D15 and D24 remain.
