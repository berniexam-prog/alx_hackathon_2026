# SafeCircle mobile app — architecture (draft)

**Status:** APPROVED mobile architecture.  
**Scope:** Expo-based mobile primary app, adapting the existing SafeCircle product (**D1**). The app targets native iOS and Android only; Expo Web is out of scope (**D3**). Ethiopia is the demo country for emergency information and jurisdiction-specific wording (**D4**). Companion AI behavior and implementation are owned by other team members (**D2**).

## 1. Purpose and scope change

This approved architecture replaces the website-oriented system shape as the primary deliverable with an Expo mobile app. Existing product behaviors remain the starting point; platform-specific behavior is not silently assumed.

This approved mobile architecture supersedes the earlier website system shape. The permanent implementation contract now reflects Expo, native-only routing, and device-local persistence.

## 2. System shape

Draft boundary:

- Expo Router app for the user-facing experience, targeting native iOS and Android only.
- Device-side Image Shield hashing and local matching. Image bytes must never be uploaded or logged.
- Device OS integrations for media selection, location permission, SMS / WhatsApp composition, and the phone dialer, subject to owner-approved behavior and current Expo SDK support.
- Teammate-owned AI companion behind a server-side integration boundary. Secrets remain on the server; no provider key is bundled in the app.
- Mock counselor listings are included; Anonymous Community is excluded from the initial demo (**D19**).
- No general application database is established in the current product plan.

Server hosting for the AI companion and any shared service boundary remain unresolved.

## 3. Ownership

| Concept | Proposed owner | Boundary |
|---|---|---|
| Screen navigation and presentation | Mobile app | Presents state; is not authoritative for remote AI behavior |
| Image selection, perceptual hash, and comparison | Mobile app / device | Image bytes and hash stay on device unless a new owner-approved rule says otherwise |
| Evidence Vault files and metadata | Mobile app / device; app-private files and a versioned local index proposed | No upload or external sharing by default; backup behavior still requires device verification |
| SOS action initiation | Mobile app | Collects a phone number transiently for each SOS, requests permissions as needed, and hands off to the user-selected SMS / WhatsApp composer or dialer; does not request address-book access, switch channels silently, or claim delivery (**D8**, **D9**, **D10**) |
| Report Helper | Mobile app | TikTok-only editable draft, reviewed and copied by the user; not submitted by SafeCircle (**D21**, **D22**) |
| AI companion content, crisis logic, and service | Teammate owners | Mobile app consumes an agreed contract; never owns or embeds provider secrets |
| Counselor demo data | Mobile app mock data | Not a real booking service |
| Anonymous Community | Out of initial mobile demo (**D19**) | No community UI or user-generated publishing in this scope |

## 4. Data and privacy boundaries

Known source rules:

- Image Shield images never leave the device; only hashes may be stored or sent.
- Do not track users or third parties by phone number.
- No real personal data in mock content.
- Local keys remain namespaced under `safecircle`. The permanent project contract now specifies app-private device persistence; the Evidence Vault's versioned index and backup behavior still require feature-level verification.
- The AI guide must not claim legal or medical certainty; crisis language must surface hotline and SOS options immediately.
- Secrets are server-side only.
- If SOS location is included, the approved destination is a Google Maps URL; the preview must disclose that Google receives coordinates when the link is opened (**D24**).

Potential local data includes image hashes, evidence files and metadata, and user settings. Evidence is retained until user deletion and excluded from OS/cloud backups where possible (**D16**, **D17**). Emergency-contact details are transient and are not saved (**D8**, **D9**). Exact storage protection and platform backup behavior require technical verification. Do not store a selected image in an analytics or crash-report payload.

## 5. Lifecycle and states

### Image Shield

`idle → selecting → hashing → comparison → blocked | allowed`

Selection, hash, and comparison errors return to an actionable state without producing a false result. The image remains device-local throughout. Matching thresholds and supported transformations require technical design and tests; no threshold is defined by this draft.

### SOS

`idle → dialog → permission request (if needed) → OS handoff | cancelled | unavailable`

An OS handoff is not proof that a message was sent or a call connected. The app must report only what it can observe. Permission denial or unavailable OS handlers must not be represented as success.

### Quick exit

`any app destination → plain neutral background`

The screen has no SafeCircle branding, feature content, or personal data (**D6**). The transition does not delete data. The app may remain visible in the OS app switcher; the feature must not claim to fully hide or close the app (**D5**). The user returns by long-pressing, with no visible return button (**D7**). This is not a security lock; exact hold duration is deferred to prototype/technical design.

### Evidence

`empty → adding → saved | failed`

Evidence items stay on the device until user deletion; there is no automatic expiry, and the user may delete an item or clear the vault (**D16**). Exclude evidence from OS/cloud backups where possible and disclose if exclusion cannot be guaranteed (**D17**); data may be lost if the app/device is removed or lost. PDF export is deferred from the initial demo (**D18**).

### AI companion

Owned by the other team. Their agreed API and UX/safety handoff is a prerequisite before mobile integration is designed or built (**D20**). No prompt, crisis behavior, request/response format, or AI-specific copy is invented here.

## 6. Cross-domain workflows

1. **SOS location share:** the user types a trusted contact's phone number for each SOS; SafeCircle does not request contacts access or save the number (**D8**, **D9**). The user chooses SMS or WhatsApp; SafeCircle prepares only that composer's message and does not switch channels silently (**D10**). A separate per-SOS location choice is off by default; if selected, the app obtains one location snapshot and previews it before handoff (**D11**, **D12**). The preview and message use a Google Maps URL and disclose that Google receives coordinates when the link is opened (**D24**). The user reviews the approved editable text in the chosen composer before sending (**D13**). If opted-in location fails, it shows the approved notice and continues with the no-location message without using stale coordinates (**D14**, **D15**).
2. **Emergency call:** mobile app opens a dialer using the country-approved number. The user initiates the call; SafeCircle does not claim that a call was placed or answered.
3. **Image Shield:** selected device image → local hash → local comparison → result banner. No image bytes leave the device.
4. **AI companion:** mobile app → teammate-owned server boundary → companion response. The teammate handoff is required before integration design; no endpoint, payload, prompt, or crisis behavior is assumed (**D20**).
5. **Quick exit:** from any destination, switch to a plain neutral background without deleting data; the OS app switcher may still expose the app (**D5**, **D6**). Long-press returns to the app with no visible button (**D7**).
6. **Report Helper:** user enters a TikTok content link and brief reason; app prepares the approved editable text for review/copy only and clears inputs when the user leaves (**D21**, **D22**, **D23**).

## 7. Authorization and roles

The current demo defines no accounts, roles, or remote user authorization. Device permissions are controlled by the operating system and require user consent. Do not create an account or identity system without a new product decision.

## 8. Abuse control and safety

- No phone-number tracking or surveillance.
- Never send image bytes to APIs, analytics, logs, or crash reporting.
- Do not imply that a message, location, or emergency call was delivered unless the app can verify it.
- AI companion changes remain subject to human review by its owners.
- Anonymous Community is out of the initial scope (**D19**); real publishing and moderation controls are not designed.
- Quick exit's behavior, plain-background content, and long-press return are locked (**D5**, **D6**, **D7**); this must not imply that the OS app switcher is hidden or that the gesture is a security lock.

## 9. Switches, environments, and secrets

No product or operational switches are defined. No production service, AI provider, deployment, or environment configuration is authorized by this draft.

AI credentials must remain server-side. The mobile binary must contain no provider secret. Team owners must agree on environment separation and the AI app contract before integration.

## 10. History, observability, retention, deletion

No server-side user history or audit store is defined. Local data and file retention rules are open. Diagnostics must avoid image content, hashes, contact details, exact location, and chat content unless the owner explicitly approves a privacy-reviewed change.

## 11. Technical findings and constraints

| Finding | Source | Consequence |
|---|---|---|
| The repository has Expo SDK `~58.1.1`, Expo Router, and React Native `0.88.1`. | `package.json` | Build and API details must be checked against the matching Expo SDK 58 documentation when implementation is planned. |
| At planning baseline, the app had only a root Stack and a placeholder index screen. | `src/app/_layout.tsx`, `src/app/index.tsx` at baseline | Task 001 has since implemented the Home, Protect, and Help tabs and global Quick exit; feature behavior remains separately scoped. |
| The initial app config enabled Expo Web output and automatic appearance. | `app.json` at baseline | Task 001 now limits the app to iOS and Android and retains automatic appearance. |
| The initial project contract and product spec described a Next.js website and browser `localStorage`. | `CLAUDE.md`, `docs/product-specs/safecircle.md` at baseline | The owner confirmed the approved mobile plan as the team's source of truth; permanent rules and scaffold configuration are reconciled. |
| The repository has no feature task docs or existing architecture decisions. | `docs/implementation/tasks/`, `docs/architecture/` | New tasks must be sequenced after decisions, technical design, gap audit, and approved mockups. |

## 12. Dependencies and implementation checks

- Research authoritative Ethiopia-specific emergency numbers and hotlines, then obtain owner/team approval before showing them in the app.
- Teammates must provide the AI companion API and UX/safety handoff before mobile AI integration is designed or built (**D20**).
- Choose and verify native persistence and OS-backup configuration against the locked Evidence Vault rules (**D16**, **D17**); disclose any platform limitation.
- If an SOS channel or the dialer is unavailable, show an error and let the user choose another channel explicitly; do not silently switch.
- Approve the clickable mobile mockups before implementing meaningful screens.
- Reconcile `CLAUDE.md`, README, Expo configuration, and validation commands after the plan is approved.
