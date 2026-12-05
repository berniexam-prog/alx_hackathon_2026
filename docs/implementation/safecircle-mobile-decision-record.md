# SafeCircle mobile app — decision record

**Status:** Mobile plan approved as the team's source of truth; Phase 2 decisions locked, D24 technical decision locked, and Phase 5 mockup approved — 2026-12-04; external handoffs remain pending. SOS replan D26–D41 locked 2026-12-05 (supersedes D8–D10, D12).  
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
|D8|For each SOS action, the user selects a trusted contact; SafeCircle does not save that contact's details.|2026-12-04|SUPERSEDED by D26|
|D9|For each SOS, the user types the trusted contact's phone number; SafeCircle does not request contacts access or save that number. The number is passed to the OS messaging composer for the user to review and send.|2026-12-04|SUPERSEDED by D26|
|D10|SOS offers SMS and WhatsApp; the user chooses the channel each time. SafeCircle prepares only the selected app's composer and does not silently switch channels.|2026-12-04|SUPERSEDED by D29|
|D11|SOS location sharing is limited to a one-time current-location snapshot; SafeCircle does not use ongoing or background location tracking for SOS.|2026-12-04|LOCKED|
|D12|Each SOS has a separate “Include my current location” choice, off by default. If selected, SafeCircle requests OS location permission, takes one snapshot, and previews it before opening the selected messaging app.|2026-12-04|SUPERSEDED by D28|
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

## SOS replan decisions (2026-12-05)

Hamza replanned SOS on 2026-12-05; the team agreed and Hamza locked D26–D41 the same day. They supersede D8–D10 and D12, and `CLAUDE.md` §6 was updated to allow saved SOS contacts.

|#|Decision|Date|Status|
|---|---|---|---|
|D26|The user saves up to 5 emergency contacts (name + phone number) in SOS setup, typed by hand or chosen with the phone's single-contact picker (no full address-book access). They are stored only in namespaced app-private storage, can be edited or deleted, and are never uploaded. Supersedes D8 and D9.|2026-12-05|LOCKED|
|D27|SOS is triggered in the app by pressing and holding the SOS button for 2 seconds, or from the home-screen widget (D33), which opens SafeCircle on a 5-second countdown with a large Cancel button.|2026-12-05|LOCKED|
|D28|Every SOS includes a fresh one-time location; there is no per-SOS opt-in. Location permission is requested during contact setup, and again at SOS time if not granted. D11 (one-time snapshot, no background tracking) and D14/D15 (fallback notice, never a stale location) still apply. Supersedes D12.|2026-12-05|LOCKED|
|D29|SOS opens the SMS composer addressed to all saved contacts with the D13/D24 message; the user taps Send. WhatsApp is offered afterwards, one contact at a time, as an extra option. Supersedes D10.|2026-12-05|LOCKED|
|D30|In an Android demo build only (installed directly, not released through Google Play), SafeCircle sends the SOS SMS directly, without the composer. iOS always uses the composer. Store builds use D29.|2026-12-05|LOCKED|
|D31|After the SMS step, SafeCircle opens the phone dialer with the national police number filled in; the user presses Call. SafeCircle never places a call itself and never calls individual police stations. The number is 991 (D38).|2026-12-05|LOCKED|
|D32|After an SOS, a help screen offers: "Police near you" (opens Google Maps searching for police near her), "Call police" (D31), "Send on WhatsApp" per contact, and "I'm safe now" (prepares the all-clear message to all saved contacts).|2026-12-05|LOCKED|
|D33|SafeCircle provides a home-screen widget on iOS and Android with a neutral icon and label (no "SOS" text, no red). Tapping it opens the SOS countdown (D27).|2026-12-05|LOCKED|
|D34|"Going out": the user picks contacts, a short destination note and a check-in time. SafeCircle prepares one message to them with her current location. At the check-in time a local notification asks if she is safe: "I'm safe" prepares the all-clear message, "Get help" opens SOS. If she doesn't respond, the app reminds her again but never alerts anyone automatically. A button opens WhatsApp so she can start its live location sharing herself.|2026-12-05|LOCKED|
|D35|Message text. SOS: "I need help. My current location: [Google Maps link]" (without location: "I need help. Please contact me."). Going out: "I'm heading to [note]. My location: [Google Maps link]. I'll check in by [time]." All clear: "I'm safe now. Thank you." Approved by Hamza 2026-12-05.|2026-12-05|LOCKED|
|D36|SafeCircle shows a guided setup page for the phone's own Emergency SOS feature (iPhone Emergency SOS / Android Emergency SOS and emergency sharing), so OS-level alerts work even when SafeCircle isn't open. SafeCircle does not claim to control those features.|2026-12-05|LOCKED|
|D37|SafeCircle does not alert or call police stations automatically, and does not look up station phone numbers (unverified data, landlines that can't receive SMS, silent calls carry no information).|2026-12-05|LOCKED|
|D38|The national police number is **991**, labelled "Call police (991)". Confirmed by Hamza on 2026-12-05; published source: [Australia Smartraveller](https://www.smartraveller.gov.au/destinations/ethiopia). (UK travel advice lists 911.) Other emergency/hotline numbers remain unverified and are not shown.|2026-12-05|LOCKED|
|D39|The Going out check-in notification is neutral by default: title "Reminder", text "Tap to check in.", actions "I'm safe" / "Get help". A setting lets her switch to the direct wording: title "Are you safe?", text "You planned to check in by [time]."|2026-12-05|LOCKED|
|D40|The new SOS, Going out and Emergency SOS guide screens are built with the existing design system and approved by Hamza from simulator/device screenshots, instead of extending the clickable mockup first.|2026-12-05|LOCKED|
|D41|No Apple developer account exists yet. The Android widget is built for the demo; the iOS widget waits until an account exists (its code may be prepared, but it can't be signed or tested on an iPhone). Amends D33.|2026-12-05|LOCKED|
|D42|The contact picker is iPhone-only (the system picker shares just the chosen contact, no permission). On Android the user types name and number; the Android app requests no contacts permission, because Expo's Android picker needs full address-book access. Amends D26.|2026-12-05|LOCKED|
|D43|If Going out can't get her location, the message is "I'm heading to [note]. My location isn't available. I'll check in by [time]." Chosen by Hamza; completes D35.|2026-12-05|LOCKED|
|D44|In the app, SOS is a tap followed by a confirmation screen instead of a 2-second hold: "Send SOS?" / "Your emergency contacts will get a message with your location. Then your phone will open 991." with "Send SOS" and "Cancel" (with no saved contacts: "You have no emergency contacts saved. Your phone will open 991."). The location fix starts when the confirmation opens. Supersedes the in-app part of D27; the widget countdown is unchanged. Approved by Hamza.|2026-12-05|LOCKED|
|D45|Image Shield stays the working, photo-fingerprint feature for the demo. The team's larger idea, platform-level protection of the person (verify with live video at signup, then every upload showing that person's face is checked against their permission: allow, block or ask), is shown only as a clearly labelled concept preview and as the pitch's roadmap. The app does not detect or recognise faces or store biometric data; results in the preview are simulated. The preview does not use the camera (Hamza, 2026-12-05). Team agreed (reported by Hamza).|2026-12-05|LOCKED|
|D53|The hackathon organisers prefer a website they can open (and ideally print) over an installed app. The same Expo app is also exported as a website (Expo Web), alongside the native builds. Device-local rules still apply in the browser: storage stays in that browser (localStorage, IndexedDB), Image Shield images never leave it. On the web, Going out reminders are not available, the widget does not exist, the iPhone contact picker is hidden, and SOS hands off through sms:/tel: links (useful on a phone browser, limited on a laptop). Supersedes D3 for the web build (Hamza, 2026-12-05). Team agreed (reported by Hamza).|2026-12-05|LOCKED|
|D54|The website gets a web-only front page at `/` for the judges: hero, one sourced figure (EDHS 2024–25: 24 % of women aged 15–49 in Ethiopia have experienced physical violence since age 15), Prevent / Respond / Recover with real app screenshots, a live Image Shield fingerprint demo that runs in the browser, what stays on the device and its limits, helplines (police 991 and EWLA free legal advice 7711, checked against UNFPA Ethiopia and the US State Department on 2026-12-05), and a footer. The app Home moves to `/home`; native still opens on Home. App screens (native too) drop the tracked-capital eyebrows (sub-screens keep a quiet breadcrumb), the Home letter tiles and the tinted hero panel, cap weights at 600 and cap content at 720 px on wide screens; screen copy unchanged. Deviates from the approved mockup's visual details, not its copy or flows. Direction from the charles-unslop design skill (design log `docs/design/web-landing-2026-12-05/`). Approved by Hamza. **Team agreement on showing 7711 still to be confirmed** (spec: hotlines need owner/team approval).|2026-12-05|LOCKED|
|D55|The product is renamed **Mishigua** (ምሽጓ, Amharic for "her stronghold"). Every name users see changes: app name, header, permission texts, website. Internal identifiers stay: `safecircle` storage keys and file names (renaming them would lose saved contacts and evidence), the `safecircle://` link scheme, bundle IDs and the Expo project. Docs keep the old name in their history. Team decision (reported by Hamza). Logo (2026-12-05, from Hamza): a woman held inside orange lotus petals with a star above, with ምሽጓ beneath in the full version. It replaces the dot fort-gate mark everywhere, and becomes the app icon, Android adaptive icon (white background), splash and favicon. It keeps its own orange; the UI palette stays as specified.|2026-12-05|LOCKED|

## Deferred to later phases

- The approved Phase 5 mockup is the visual baseline; any implementation mismatch must be raised for a decision, not silently resolved.
- Ethiopia-specific emergency numbers and hotlines must be researched from authoritative sources and approved by the owner/team before implementation.

## Mockup review

- Approved: [clickable mobile mockup](../mockups/safecircle-mobile-mockup.html).
- Status: approved by the owner on 2026-12-04. This approves the visual baseline, not implementation readiness.

## Dependencies pending

- Teammates must provide the AI companion API and UX/safety handoff before mobile AI integration design or implementation (**D20**).
- Native persistence and the platform's ability to exclude Evidence Vault files from backups must be verified before implementation (**D16**, **D17**).
- Police number recorded as 991 (D38). Other Ethiopia hotline numbers, labels and sources are not yet available; keep their display/dial behavior blocked until recorded.

- iOS widget (D33, D41) waits for an Apple developer account; get a go-ahead before changing any signing settings.
- Ethiopia hotline details (Help, AI crisis UI) are still unverified; only the police number is recorded (D38).

## Superseding decisions

D53 supersedes D3 (web build added). D26 supersedes D8 and D9; D28 supersedes D12; D29 supersedes D10 (2026-12-05). D41 amends D33. D11, D13, D14, D15 and D24 remain in force.
