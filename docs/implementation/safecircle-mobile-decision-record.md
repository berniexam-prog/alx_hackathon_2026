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
|D26|Image Shield stays the working, photo-fingerprint feature for the demo. The team's larger idea, platform-level protection of the person (verify with live video at signup, then every upload showing that person's face is checked against their permission: allow, block or ask), is shown only as a clearly labelled concept preview and as the pitch's roadmap. The app does not detect or recognise faces or store biometric data; results in the preview are simulated. Whether the preview opens the camera is decided in Task 007. Team agreed (reported by Hamza).|2026-12-05|LOCKED|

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

## Superseding decisions

None.
