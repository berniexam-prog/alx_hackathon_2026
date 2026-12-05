# SafeCircle — mobile product spec (draft)

**Status:** APPROVED MOBILE PLAN; task-specific implementation readiness gates remain.
**Planning scope:** Expo mobile app is the primary deliverable (**D1**). It targets native iOS and Android only; Expo Web is out of scope (**D3**). The demo targets Ethiopia for emergency numbers, hotlines, and jurisdiction-specific wording (**D4**). The AI companion remains in the overall app scope and is owned by the other team members (**D2**).
**Source:** `docs/source/safecircle-project-plan.docx`, the previous website product spec, and the owner's decisions in the planning session on 2026-12-04.

## Purpose and users

SafeCircle helps women protect themselves from online violence, get help during an incident, and recover afterward. This draft adapts the existing website concept for an Expo mobile app; it does not add new product domains.

The expected user is a person seeking prevention, incident-response, or recovery support. The demo uses mock listings and community content; it must not contain real personal data. Supported platforms are native iOS and Android; browser support is out of scope. Country-specific emergency and support information targets Ethiopia and must be verified before appearing in the app.

## Product journey and scope

| Stage | Feature | Priority / ownership |
|---|---|---|
| Prevent | Image Shield | Must ship; image processing stays on-device |
| Prevent | Evidence Vault | Initial demo feature; on-device until user deletion (**D16**), backups excluded where possible (**D17**); PDF export deferred (**D18**) |
| Prevent | Report Helper | Initial demo supports TikTok only (**D21**) and prepares a reviewed/copied draft (**D22**) |
| Respond | SOS and emergency-call shortcut | Must ship; requires country-specific emergency information |
| Respond | Quick exit | Required; immediately replaces the current view with a neutral, content-free screen (**D5**) |
| Recover | AI support companion | Must ship in the overall product; owned by the other team members. This plan covers only the app integration boundary, not the companion's content, behavior, or implementation |
| Recover | Counselors and hotline | Counselor mock listings and verified Ethiopia-specific hotline information |
| Recover | Anonymous Community | Excluded from the initial mobile demo (**D19**) |

The initial demo includes Report Helper and counselor mock listings, but not Anonymous Community (**D19**). If time forces further cuts, the remaining order is Report Helper → counselor booking; PDF export is already deferred (**D18**). Image Shield, SOS, and the AI companion remain must-ship product features. Any change to that priority is a team decision.

Message Shield and Awareness / Learn modules remain out of the two-day plan, as in the source spec.

## Proposed mobile navigation

Approved information architecture from the Phase 5 clickable mockup; not a new business decision:

- **Home:** SafeCircle introduction, shortcuts to Protect and Help, persistent access to SOS.
- **Protect:** Image Shield, Evidence Vault, and Report Helper.
- **Help:** AI companion entry point (teammate-owned), counselor mock listings, and hotline information.
- **Global:** SOS access and Quick exit, available from every app destination.

The approved mockup uses three primary destinations because Anonymous Community is excluded from the initial demo (**D19**). The precise navigation control, labels, and Quick exit placement are set by the approved mockup.

## User flows and screen requirements

### Home

1. The user opens the app and sees the SafeCircle purpose and the three journey stages.
2. The user can open Protect or Help.
3. SOS and Quick exit remain reachable from the screen.

**States:** initial content; loading only if any content is fetched; empty/error behavior depends on the final content source. No account or sign-in flow is specified.

### SOS — proposed replan (2026-12-05, pending team agreement)

> This replaces the SOS flow below once the team agrees to **D26–D37** in the decision record. Until then, the flow below remains the approved one.

**Setup.** In SOS setup the user saves up to 5 emergency contacts (name + phone number), typed or chosen with the phone's contact picker. They stay on the device only (**D26**). Location permission is requested here (**D28**). A guided page explains how to turn on the phone's own Emergency SOS (**D36**).

**Triggering SOS.**
1. In the app: press and hold the global SOS button for 2 seconds. From the home screen: tap the neutral-looking SafeCircle widget, which opens a 5-second countdown with a large **Cancel** button (**D27**, **D33**).
2. While the hold or countdown runs, SafeCircle takes one fresh location fix (**D28**, **D11**).
3. SafeCircle opens the SMS composer addressed to all saved contacts with **"I need help. My current location: [Google Maps link]"**; the user taps Send (**D29**, **D35**). In the Android demo build, the SMS is sent directly (**D30**). If location fails, the D15 notice appears and the no-location message **"I need help. Please contact me."** is used (**D14**, **D15**).
4. SafeCircle then opens the phone dialer with the national police number filled in; the user presses Call (**D31**). This step is skipped until the number is confirmed.
5. A help screen offers **Police near you** (Google Maps search for police near her), **Call police**, **Send on WhatsApp** per contact, and **I'm safe now**, which prepares **"I'm safe now. Thank you."** for all saved contacts (**D32**, **D35**).

SafeCircle never places a call itself, never alerts or calls police stations automatically (**D37**), and never claims a message was delivered. With no saved contacts, SOS goes straight to step 4/5 and offers setup.

### Going out — proposed (2026-12-05, pending team agreement)

1. Before a risky trip or a late journey, the user opens **Going out**, picks contacts, writes a short destination note, and sets a check-in time.
2. SafeCircle takes one location fix and prepares **"I'm heading to [note]. My location: [Google Maps link]. I'll check in by [time]."** for those contacts; she sends it (**D34**, **D35**).
3. At the check-in time a local notification asks whether she is safe. **I'm safe** prepares the all-clear message; **Get help** opens SOS. If she doesn't respond, she is reminded again; nobody is alerted automatically.
4. A button opens WhatsApp so she can start its live location sharing herself.

### SOS (approved 2026-12-04; superseded once D26–D37 are agreed)

1. The user opens the SOS dialog from any destination.
2. The user types the trusted contact's phone number for this SOS. SafeCircle does not request contacts access or save the number (**D8**, **D9**).
3. The dialog offers location sharing with that contact and a direct emergency-call shortcut.
4. The user chooses SMS or WhatsApp; SafeCircle prepares only the selected app's composer and does not silently switch channels (**D10**).
5. Each SOS has a separate **Include my current location** choice, off by default. If selected, SafeCircle requests OS location permission, takes one snapshot, and previews it before opening the selected messaging app (**D11**, **D12**). The preview discloses that the Google Maps link shares coordinates with Google when opened (**D24**).
6. SafeCircle prepares an editable message: **“I need help. Please contact me.”** without location, or **“I need help. My current location: [Google Maps link]”** with location (**D13**, **D24**).
7. A user action opens the selected messaging composer or phone dialer; the user reviews and sends the message there. SafeCircle does not silently send a message or place a call.
8. The user can dismiss the dialog without taking either action.

If opted-in location is denied, unavailable, or times out, SafeCircle will show **“We couldn’t add your location. You can continue without it.”** with a **“Continue without location”** button, then continue with the no-location message. It will never reuse a stale location or imply that location was shared (**D14**, **D15**). The emergency number and OS permission-denied guidance are open decisions. A website cannot silently auto-call emergency services; native app behavior and platform support must be verified before promising more.

### Quick exit

From any app destination, tapping Quick exit immediately replaces the current view with a plain background only, with no SafeCircle branding, feature content, or personal data (**D5**, **D6**). It does not delete data. The app may remain visible in the OS app switcher, so SafeCircle must not claim that Quick exit fully hides or closes the app.

The user returns from this screen by long-pressing; there is no visible return button. This is not a security lock, and the exact hold duration will be set during prototype/technical design (**D7**).

### Image Shield

1. The user selects a photo from the device.
2. The app computes a perceptual hash locally. The original image never leaves the device; only the hash may be retained or used for matching.
3. In the demo's mock partner-upload flow, the user selects a second photo and the app compares hashes locally.
4. The app shows a **blocked** or **allowed** result. Matching should handle resized images and ideally lightly cropped images.

**States:** no image selected; image selected / processing; blocked; allowed; unsupported or unreadable image; permission denied; processing failure. Exact copy and image-format / size limits need decisions.

The pitch must state the existing limitations: only participating platforms can use matching, video matching is less mature, and real deployments need human review and transparency. SafeCircle does not claim to block uploads on real social platforms.

### Evidence Vault

1. The user adds an evidence screenshot; screenshots are the supported input in this draft, following the original plan.
2. SafeCircle associates a timestamp and, when available, a link.
3. The user can review saved evidence and delete individual items or clear the vault.

Evidence and metadata stay on the device until the user deletes an item or clears the vault; there is no automatic expiry (**D16**). Evidence files should be excluded from OS/cloud backups wherever possible; users must be told if this cannot be guaranteed, and evidence may be lost if the app or device is removed or lost (**D17**). Evidence images must not be sent to a service unless the owner explicitly changes the privacy rule. PDF export is deferred from the initial mobile demo (**D18**).

**States:** empty vault; adding; saved; storage failure; deleting; clear-vault confirmation. Exact copy needs decisions. PDF export is deferred (**D18**).

### Report Helper

The user enters a content link and brief reason for TikTok. SafeCircle prepares this editable draft: **“Hello, I’m reporting this content for review: [content link]. It involves [brief reason]. Please review it under TikTok’s policies. Thank you.”** It uses placeholders, includes no personal details by default, and makes no legal claims (**D21**, **D22**). The user reviews and copies the draft; the app does not submit it. The link and reason remain only while this screen is open and are cleared when the user leaves (**D23**).

### Help

The screen provides access to the teammate-owned AI companion, mock counselor listings, and hotline information.

The AI teammates must provide an agreed API and UX/safety handoff before mobile AI integration is designed (**D20**). This plan does not invent the companion's prompt, crisis behavior, request/response format, or AI-specific copy. Existing safety requirements still apply: crisis language must surface hotline and SOS options immediately, and the AI must not claim legal or medical certainty. Prompt changes remain subject to human review by the companion owners.

### Community

Anonymous Community is excluded from the initial mobile demo (**D19**). A later community screen, real publishing, and moderation operations are not specified.

## Shared states and safety requirements

| Situation | Required behavior |
|---|---|
| User opts in but location is denied, unavailable, or times out | Show “We couldn’t add your location. You can continue without it.” and the “Continue without location” action; continue with the no-location message and never reuse stale location or imply that location was shared (**D14**, **D15**). |
| SMS / WhatsApp / dialer is unavailable | Show an understandable failure state and retain the user's ability to dismiss the SOS flow. Exact fallback is open. |
| No network | Keep device-only Image Shield usable. Network-dependent AI behavior must show its actual unavailable state; do not fabricate a response. |
| Image processing fails | Explain that matching did not complete; do not display a blocked / allowed result. |
| No evidence items | Show an explicit empty state; exact copy is open. |
| Crisis language in AI chat | The companion must show hotline and SOS options immediately; the AI must not claim legal or medical certainty. Companion implementation is teammate-owned. |
| User invokes Quick exit | Replace the current view with a plain background only; do not claim the app is hidden from the OS app switcher (**D5**, **D6**). |

## Design system

Keep the established calm, trustworthy, warm personality and mobile-adapt the visual reference. Preserve the existing palette unless an approved design decision changes it:

| Role | Light | Dark |
|---|---|---|
| Background | `#FAF6FB` | `#171120` |
| Surface | `#FFFFFF` | `#221A2E` |
| Text | `#2A1D33` | `#F3ECF8` |
| Muted text | `#6F6279` | `#A99BB8` |
| Accent | `#6D3FA0` | `#B98CF0` |
| Soft tint | `#EFE5F7` | `#2D2240` |
| SOS / danger | `#D6336C` | `#FF5C93` |
| Safe / success | `#1B7A62` | `#4CD3AE` |
| Border | `#E4D8EC` | `#3A2D4D` |

Use the platform system font, support light and dark appearance, preserve clear touch targets and readable contrast, and design for small phone screens first. The website HTML mockup is a visual reference, not a mobile layout. The approved clickable mobile mockup is the implementation baseline.

## Out of scope

- Website as the primary user-facing deliverable.
- Expo Web / browser as a supported product platform.
- Tracking people by phone number or surveillance of third parties.
- Real social-platform upload blocking or moderation integration.
- Silent SMS sending or silent emergency calls. _Proposed exception (D30, pending team agreement): direct SOS SMS in the Android demo build only._
- Automatically alerting or calling police stations (**D37**, proposed).
- AI companion design / implementation in this plan; teammates own that work.
- Anonymous Community in the initial mobile demo (**D19**).
- Message Shield and Awareness / Learn modules for this build.
- Real community publishing or counselor booking unless separately approved.

## Pre-build safety dependency

The app must not show unverified emergency or hotline details. Research authoritative Ethiopia-specific sources and obtain owner/team approval for the exact numbers and labels before implementation.

## Mockup review

Navigation controls, labels, screen copy, and mobile layouts are set by the owner-approved Phase 5 [clickable mobile mockup](../mockups/safecircle-mobile-mockup.html). It is a prototype only, not the native app. Any implementation mismatch must be raised for a decision.
