# SafeCircle mobile app — technical design

**Status:** Technical design baseline — Phases 3–4 complete; D24 and the Phase 5 mockup are approved; Task 001 shell is implemented, with dependent-feature gates remaining.  
**Sources of truth:** [product spec](../product-specs/safecircle.md), [mobile architecture](../architecture/01-mobile-app.md), and [decision record](./safecircle-mobile-decision-record.md).  
**Code read:** initial Expo scaffold and current Task 001 shell, configuration, package manifest, TypeScript config, and ignore rules.

## 1. Code findings

|#|Finding|Where|Consequence|
|---|---|---|---|
|F1|The project uses Expo SDK `~58.1.1`, React Native `0.88.1`, strict TypeScript, and Expo Router.|`package.json`, `tsconfig.json`|Use SDK 58-compatible packages/APIs; keep strict typing and existing `@/*` aliases.|
|F2|At planning baseline, routes were a root Stack and placeholder home screen; Task 001 now provides Home, Protect, and Help tabs plus global Quick exit.|`src/app/`|Feature-specific behavior remains in its dependent tasks.|
|F3|The initial app config enabled Expo Web output and automatic appearance; Task 001 now restricts platforms to iOS and Android.|`app.json`|The native-only configuration is verified; automatic light/dark appearance remains enabled.|
|F4|The project has no Image Shield, evidence store, SOS, Quick exit, or Report Helper modules, and no existing pHash code.|`src/`|Build these from the approved product rules; do not assume there is legacy hashing code to port.|
|F5|The app has no API/backend implementation; AI work is owned by teammates.|`src/`, D2, D20|Do not create a guessed API or ship a provider key. Mobile AI integration remains blocked on the teammate handoff.|
|F6|The repository has an npm lockfile; existing dependencies include `expo-linking` and `expo-router`, but not the image, location, filesystem, SMS, or clipboard modules below.|`package.json`, `package-lock.json`|Add only SDK-matched packages through `npx expo install` when implementation is approved.|
|F7|The initial contract required `localStorage`; the approved mobile plan now specifies device-local persistence, with no existing persistence helper.|`CLAUDE.md`, `src/`|The permanent rules were reconciled before implementation. No remote database is introduced.|

## 2. Proposed system shape

- **Navigation:** Expo Router root Stack with native tabs for Home, Protect, and Help. Community is not in the initial demo (D19). Keep SOS and Quick exit accessible globally.
- **Quick exit:** a root-level full-screen neutral overlay, not a pushed route, so the active screen is covered without relying on back-stack behavior. A long-press returns; no content is deleted (D5–D7). Provide an accessible screen-reader label while keeping the visual screen blank. It is not a lock and cannot guarantee that the app is hidden from the OS app switcher.
- **SOS (replanned 2026-12-05, D26–D41):** saved contacts (up to 5) in app-private storage; tap + confirmation (D44) or widget countdown; one fresh foreground location fix; SMS composer to all contacts (direct SMS only in the Android demo build); then the 991 dialer; help screen; Going out with local notifications. No background location tasks.
- **Map link:** use a Google Maps URL for an opted-in location preview/message (D24). Tell users that Google receives coordinates when the link is opened.
- **Image Shield:** system image picker → device-local downsample/normalization → in-memory perceptual hash → local comparison. Retain only the reference hash, never the source image. Keep partner-upload simulation entirely local.
- **Evidence Vault:** copy the selected screenshot into app-private storage; persist a small, namespaced metadata index locally. Do not upload screenshots. Delete files only on explicit item deletion or clear-vault action (D16–D18).
- **Report Helper:** generate the TikTok draft in memory, clear it on exit, and write to the OS clipboard only after an explicit Copy action (D21–D23).
- **Counselors:** hardcoded fictional listings; no booking, account, or real personal data.
- **AI companion:** integrate only after teammate handoff; do not decide its API, prompt, or crisis UI here (D20).

## 3. SDK 58 package/API plan

Checked against the matching Expo SDK 58 documentation:

| Need | Proposed package/API | Use / constraint |
|---|---|---|
| Native tabs and routes | Existing `expo-router` / `expo-router/native-tabs` | Native tab support is documented for SDK 58. Keep route files under `src/app/`.|
| Select screenshots/photos | `expo-image-picker` `~58.0.10` | Use the system image picker, images only; do not request camera or microphone access for this flow. Verify exact permission behavior on both devices.|
| Local resize/format conversion | `expo-image-manipulator` `~58.0.16` | Downsample before JS pixel decoding to limit memory. Its output is encoded image data, not a pixel buffer.|
| One-time location | `expo-location` `~58.0.24` | Request foreground access only when the user opts in; call `getCurrentPositionAsync`. Do not request background permissions or register location tasks.|
| Device-local files | `expo-file-system` `~58.0.16` | Copy selected screenshots to app-private storage; read/write/delete files explicitly. The documented API does not provide a simple per-file backup-exclusion switch.|
| SMS composer | `expo-sms` `~58.0.3` | Opens the system composer with a prefilled recipient/message. On Android the result is always `unknown`; never claim delivery.|
| External links / dialer / WhatsApp | Existing `expo-linking` `~58.0.17` | Use supported `openURL` / availability checks; handle unavailable targets without silently changing the selected channel. Verify WhatsApp URL handling and scheme configuration on iOS and Android.|
| Copy draft | `expo-clipboard` `~58.0.4` | Copy only on user action; set Android clipboard content as sensitive where supported.|

Package versions are from the SDK 58 docs and are recommendations, not installed dependencies. Install only after the plan and mockups are approved.

## 4. Data model and persistence

No accounts or server-side user records are introduced.

### Image Shield

- `ImageShieldReference`: `{ id, perceptualHash, createdAt }`.
- Do not persist the image URI, filename, image bytes, EXIF, location, or other image metadata.
- A comparison consumes two in-memory hashes and returns only `blocked` or `allowed`; processing failures return an error state, never a success-shaped result.

### Evidence Vault

- `EvidenceItem`: `{ id, fileName, capturedAt, sourceLink? }`; `fileName` is generated by the app and never preserves the picked file's name.
- Keep image bytes in the app-private evidence directory and a namespaced local index (for example `safecircle/evidence/index.json`).
- Include an index format version; if a future version cannot read it safely, surface an error rather than overwriting evidence metadata.
- Treat `sourceLink` and metadata as sensitive. Do not log them or include them in analytics.
- Serialize index writes. Save the image before publishing its index record; if metadata persistence fails, report failure and clean up only the incomplete newly-created file. Delete an index record and its file only after explicit user confirmation.
- At startup, surface missing referenced files as unavailable; do not silently erase the record. Test recovery from interrupted writes and deletes.
- Keep evidence outside OS/cloud backups where possible (D17). The Expo FileSystem API docs reviewed do not describe file-level backup exclusion. A CNG config plugin or another supported platform setting may be required; verify this before promising backup exclusion. If a platform cannot guarantee it, show the agreed disclosure.

### SOS and Report Helper

- Saved SOS contacts persist on the device until the user edits or deletes them (D26). The location fix and prepared message exist only for the active flow. Clear transient values on cancellation, completion, or leaving the flow.
- Report Helper link and reason exist only while its screen is open (D23). Clipboard contents are controlled by the OS after an explicit Copy action.

## 5. Contracts and error behavior

### SOS

- **Inputs:** saved contacts (D26); trigger source (in-app confirmation, D44, or widget deep link, D27).
- **Location:** always requested (D28); request foreground permission and fetch a fresh one-time location. If denied/unavailable/timed out, show the exact D15 notice and continue with the no-location message (D14–D15). Never fall back to a cached/last-known position.
- **Message:** use the exact D35 templates, allow review/editing in the OS composer; only the Android demo build sends directly (D30).
- **Map URL:** construct a Google Maps URL from the fresh coordinates. The preview should make the D24 provider disclosure visible before the user opens a messaging app.
- **Handoff:** `expo-sms` for SMS to all saved contacts; `expo-linking` for WhatsApp (per contact) and `tel:`. Report only the handoff/cancel/unavailable state the platform exposes. If a selected app is unavailable, explain this and let the user choose another channel explicitly.
- **Emergency call:** after the SMS step, open the dialer with 991 (D31, D38). Do not claim that a call was placed or answered.

### Report Helper

- Generate the exact D22 template locally from the user-entered link and reason.
- Copy only on explicit action; show a success confirmation only after the clipboard operation succeeds.
- No request is sent to TikTok; no data is saved after leaving the screen.

### AI companion

- No request/response contract is defined until the teammate-owned handoff arrives (D20).
- The app must not contain AI provider credentials.

## 6. Algorithms

### Perceptual hash

1. Select one image via the platform picker; ignore picker cancellation without creating a result.
2. Normalize orientation and reduce a local working copy to a small JPEG using ImageManipulator. Never upload, log, or persist the original for Image Shield.
3. Decode the small JPEG to pixels in memory, convert to luminance, compute a 64-bit DCT perceptual hash, and compare with Hamming distance.
4. To support light crops, compare against a small set of deterministic center-crop variants and use the minimum Hamming distance. Do not claim support for heavy crops or video.
5. Calibrate the match threshold using same, resized, lightly cropped, and unrelated fixtures. The threshold is not selected by this document; the test set must demonstrate required matches without blocking the unrelated image.
6. Delete temporary image-manipulation outputs after hashing, including on failure.

**Technical spike:** Expo ImageManipulator returns a JPEG/PNG data URI or file result, not raw pixels. Validate the smallest reliable pure-JS decoder for React Native 0.88 before settling its package. Keep the decoded image small to bound JS memory and avoid native modules unless the spike shows the pure-JS path is not reliable.

### SOS timeout

Wrap the one-time location request in an application timeout. If the timeout wins, ignore any late result and continue with D15's no-location path. Do not store the location for later retries.

## 7. Concurrency and idempotency

- Guard SOS location / OS handoff actions against rapid duplicate taps while one request is active.
- Serialize Evidence Vault index updates; generate a unique item ID before copying a selected file.
- Clear transient SOS and Report Helper form state on explicit exit. Do not auto-retry SMS, WhatsApp, location, or clipboard operations.
- A cancelled OS composer is cancellation, not failure or proof of non-delivery; Android SMS delivery status may remain unknown.

## 8. Proposed code layout

| Area | Proposed files |
|---|---|
| Navigation and global state | `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`, `src/app/(tabs)/index.tsx`, `src/app/(tabs)/protect.tsx`, `src/app/(tabs)/help.tsx`, root-level Quick exit overlay/provider |
| Reusable UI | `src/components/SosDialog.tsx`, `QuickExitOverlay.tsx`, `ImageShield.tsx`, `EvidenceVault.tsx`, `ReportHelper.tsx`, shared card/button/theme components |
| Device logic | `src/lib/phash.ts`, `src/lib/sos.ts`, `src/lib/evidenceStore.ts`, `src/lib/reportHelper.ts` |
| Static mock data | `src/data/counselors.ts` |
| Native config | `app.json` and dependency manifest/lockfile; never hand-edit generated `ios/` or `android/` folders |

Finalize exact route/component grouping after the mockup is approved. Keep non-route code outside `src/app/`.

## 9. Test plan

| Area | Required verification |
|---|---|
| Image Shield | Same image blocks; resized and lightly cropped versions block; unrelated image is allowed; unsupported/corrupt image shows error; cancel does nothing; no image bytes or hashes appear in logs/network requests.|
| SOS | On physical iOS and Android devices, verify saved contacts persist and delete correctly, the SOS confirmation (D44) and widget countdown/cancel work, SMS addresses all contacts with the D35 text, one-time permission works, denied/unavailable/timeout uses exact D15 text, and no stale location is shared. Confirm Android's SMS status is not shown as delivered.|
| Emergency dial | Verify only 991 (D38) opens the dialer; cancel/back does not imply a call occurred.|
| Quick exit | Verify from every tab, plain content-free screen, long-press return, no hidden back route, screen-reader label, app-switcher limitation, and no data deletion.|
| Evidence Vault | Add, persist across app restart, delete one, clear all, handle storage-full/copy/index failures, and test backup exclusion/disclosure on real iOS and Android builds.|
| Report Helper | Exact TikTok template, placeholders, edit/review/copy, transient inputs cleared on exit, clipboard failure surfaced, and no network request.|
| App config and quality | Native iOS/Android builds only; Expo Doctor; lint; `tsc --noEmit`; full tests and production build after implementation.|

## 10. Gap audit

Second pass against the current `CLAUDE.md`, product definition of done, and the Playbook's required audit areas:

| Rule / audit area | Coverage and disposition |
|---|---|
| Scope and must-ship features | Image Shield, SOS, and AI remain in scope; Community and PDF export are excluded/deferred by locked decisions. AI implementation is blocked on the teammate handoff (D20).|
| Authorization and sessions | No account, identity, or app-session system is defined. OS permissions are requested only for the feature that needs them; do not add login or identity data.|
| Platform and routing | Expo Router, iOS/Android only, native-first; generated native folders are not hand-edited. Task 001 has removed web output and set the native platform list.|
| Image Shield privacy | Image bytes stay on device; no API, logs, analytics, crash payloads, or storage of the original in this feature. Only a local hash is retained. Decoder, memory bound, and fixtures must pass before acceptance.|
| SOS privacy and disclosure | Up to 5 contacts are saved on the device only and never uploaded or logged (D26); location is foreground-only, fresh, and not stored. D24 accepts a Google Maps link; disclose that Google receives coordinates when opened.|
| Evidence retention and deletion | Local until explicit user deletion, no expiry, no PDF export. Use generated filenames, version the metadata index, and never silently discard unreadable metadata.|
| Backup privacy | D17 requires exclusion where possible and disclosure otherwise. The per-file method is unverified; investigate/test a supported CNG configuration before claiming exclusion. This remains a pre-build gate.|
| Persistence / database | No remote application database or account history. Use namespaced app-private file persistence. `CLAUDE.md` now reflects the approved mobile plan; Evidence Vault backup behavior remains gated on platform verification.|
| Secrets and AI safety | No AI key in the mobile binary. Crisis behavior and prompt changes remain teammate-owned and human-reviewed; integration and crisis-message testing are blocked on the AI handoff.|
| Quick exit | Global neutral overlay; no data deletion and no claim of hiding the OS app switcher. Long-press return has screen-reader support; device testing must confirm foreground/app-switcher appearance.|
| Concurrency, idempotency, retries | Guard duplicate actions; serialize evidence-index writes; no automatic retries or silent channel changes. Location timeouts discard late results and never use stale coordinates.|
| Errors and offline behavior | Picker, hashing, storage, location, OS handoff, and clipboard failures must be explicit; failures never appear as success. Device-only Image Shield remains offline; AI shows its real unavailable state.|
| History and retention | No server-side history. SOS and Report Helper transient state is cleared on exit; evidence and Image Shield reference hashes follow their separate local-retention rules. Diagnostics exclude sensitive content.|
| Migrations | No remote schema migration. Version the local Evidence Vault index and test upgrades; do not reset user data on an unsupported version.|
| Performance and mobile states | Downsample before decoding, hash a bounded working image, serialize file writes, and provide processing/loading/empty/error states. Verify on physical iOS and Android devices, including large source photos.|
| Design system and accessibility | Preserve the spec palette, especially light safe green `#1B7A62`, system typography, light/dark appearance, readable contrast, touch targets, and accessible Quick exit behavior. The owner-approved mockup is the visual baseline.|
| Test definition of done | Required device tests are in §9. Add crisis-language AI tests after teammate integration. Lint, typecheck, and iOS/Android JS bundle exports pass for Task 001; Expo Doctor is blocked only by an external metadata response, while native builds and physical-device tests remain pending. No web/Next.js build is appropriate for the native target.|
| Rollout and hosting | No deployment or EAS/repository setting changes are authorized. Do not push, open a PR, or change hosting configuration without the required approvals.|
| Process and task readiness | The mockup is approved. Task docs, verified Ethiopia emergency/hotline details, backup behavior, pHash decoder/threshold, and AI handoff remain gates before their dependent code tasks.|

### Remaining risks and gates

- The pHash pixel decoder and threshold must be validated against same, resized, lightly cropped, and unrelated fixtures on both native platforms.
- Expo FileSystem documentation reviewed does not establish per-file OS-backup exclusion; test the supported iOS/Android configuration and disclose any limitation before storage implementation.
- Google receives coordinates when an opted-in SOS map link is opened; this is accepted by D24 and must be disclosed in the preview.
- The police number 991 is recorded (D38). Other Ethiopia hotline numbers, labels and sources are not yet available; keep their display/dial behavior blocked until recorded.
- Teammate AI handoff, crisis behavior validation, and feature task docs are required before the associated implementation.

## 11. Owner decision from technical design

|#|Question|Why the code/research raised it|Recommendation|
|---|---|---|---|
|D24|Use a Google Maps URL for opt-in location preview/message; Google receives coordinates when the link is opened.|The approved D13 copy has a `[map link]`, but no provider was selected. This adds a third-party location-data flow beyond the chosen contact.|Locked by owner on 2026-12-04. Show the provider disclosure before handoff.|

No application code was started during Phases 3–5; task-specific readiness gates remain.
