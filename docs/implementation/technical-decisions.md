# SafeCircle mobile — technical decisions

**Status:** Active technical decisions for the approved native-app plan. Product behavior remains governed by the [decision record](./safecircle-mobile-decision-record.md).

## Selected mechanisms

|#|Decision|Reason / constraint|
|---|---|---|
|TD1|Use Expo Router with native iOS/Android tabs and a root-level Quick exit overlay.|Matches the approved native-only target and makes global Quick exit available across tabs.|
|TD2|Use SDK 58-compatible Expo modules for image selection/manipulation, foreground location, app-private files, SMS composition, and clipboard access, installed with `npx expo install`.|Avoid hand-managed native code and align package versions with the project's Expo SDK. Proposed versions and API constraints are in the [technical design](./safecircle-mobile-technical-design.md).|
|TD3|Use app-private device files for Evidence Vault images and a namespaced, versioned JSON metadata index; do not introduce a remote database or account history.|Keeps evidence local and follows the product's no-database scope. Backup exclusion must be verified before implementation; do not claim it if unverified.|
|TD4|For opted-in location sharing, use a Google Maps URL and disclose that Google receives the coordinates when the link is opened (**D24**).|Owner-approved provider choice; destination remains user initiated.|
|TD5|Use an 800 ms long-press for sighted Quick exit return, with an explicit screen-reader accessibility action as an equivalent.|Provides a deliberate return gesture while keeping the neutral screen free of visible controls (**D7**). Verify usability on both platforms before acceptance.|

|TD6|Image Shield pixel path: ImageManipulator downsamples to longest side 128 px and saves JPEG base64; pure-JS `jpeg-js` (`useTArray: true`, `tolerantDecoding: false`) decodes it in memory; `src/lib/phash.ts` resamples to 32×32, takes the 8×8 low-frequency DCT and hashes against the AC median. Crop variants of the protected image are cut from the decoded working copy in JS, not by extra native calls.|No Expo module returns raw pixels; a PNG decoder would also need zlib. One native call per image keeps memory and temp files bounded, and the hashing code runs unchanged in Node tests (Task 003).|
|TD7|`MATCH_THRESHOLD = 12` (Hamming distance out of 64), with 19 reference crop variants (full, then 5% and 10% even/one-edge/corner crops); a candidate is blocked when its closest variant is ≤ 12.|Calibrated 2026-12-05: 0 of 1,766 unrelated pairs blocked, closest at 18; all same/resized/≤10%-crop copies of images with content within 12. Data in Task 003 §Verification. Re-run the calibration before changing either value.|
|TD8|The protected image is stored only as `{ id, perceptualHashes: string[], createdAt }` (one hash per crop variant) in the app-private JSON file `safecircle-image-shield.v1.json`.|Deviation from the technical design's single `perceptualHash`: light-crop matching needs one hash per variant. Still hashes only; no image bytes, URI, filename, EXIF or location.|

## Deferred until verification

- ~~Select the pure-JS pixel decoder and numeric pHash threshold only after the native spike passes the same/resized/light-crop/unrelated fixture set.~~ Selected in TD6/TD7 from the Node spike; on-device (Hermes, iOS, Android) confirmation is still pending in Task 003.
- ~~Select the platform-specific Evidence Vault backup-exclusion mechanism only after SDK 58 / iOS / Android verification.~~ Chosen 2026-12-05 (task 004, Q1 = A): `expo-file-system` ~58 has no backup-exclusion API. Android uses `android.allowBackup: false` in `app.json`, which does not stop Android 12+ device-to-device transfer. iOS has no exclusion in the demo (it would need a native module). Both gaps get the D17 disclosure. Revisit with a native module after the demo. Do not edit generated native folders by hand.
- Do not add a mobile AI API client until the teammate-owned API and UX/safety handoff is documented and reviewed.

If implementation evidence requires changing one of these mechanisms, update this file and the task doc before proceeding. Any change to user-visible behavior or privacy must be brought back to the owner as a new decision.
