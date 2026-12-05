# 003 — Image Shield

**Status:** BUILT; passed on Android (2026-12-05), iOS not yet checked — branch `feat/image-shield` (based on `feat/report-helper-support`, because that branch introduces the `protect/` route folder).
**Approved visual baseline:** [mobile mockup](../../mockups/safecircle-mobile-mockup.html) (`imageScreen()`).
**Sources:** [product spec](../../product-specs/safecircle.md) §Image Shield, [technical design](../safecircle-mobile-technical-design.md) §Image Shield and §Perceptual hash, [decision record](../safecircle-mobile-decision-record.md), [technical decisions](../technical-decisions.md).

## Why

Image Shield is a must-ship feature: the user protects a photo by keeping only its perceptual hash on the device, and a mock "partner upload" check blocks a second photo that matches it. Hamza took this task on 2026-12-05.

> **Self-contained:** a fresh session must be able to build this task from this file and the sources below, with no chat history.

## Locked decisions

|#|Decision (exact wording that matters)|Date|
|---|---|---|
|1|Image Shield remains must-ship; D19 keeps Community out of the initial demo.|2026-12-04|
|2|Only the reference hash is retained; never image bytes, URI, filename, EXIF or location.|2026-12-04|
|3|Processing failures show an error, never a `blocked`/`allowed` result.|2026-12-04|
|4|Copy comes from the approved mockup: "Check an image", "Images are compared on this device and are never uploaded.", "1. Your protected image" / "Choose the image you want to protect.", "2. Image to check" / "Choose an image to compare.", "Checking both images on this device…", "**Match found.** The image looks similar to your protected image.", "**No match found.** This image looks different from your protected image.", "We could not check this image. Try another image." Protect card: "Compare images on-device. Sample demo only; it does not block real social platforms."|2026-12-04|

## Sources

- Mockup `imageScreen()` and the Protect card ("Open Image Shield").
- Code: `src/app/(tabs)/protect/index.tsx`, new `src/app/(tabs)/protect/image-shield.tsx`, `src/components/ImageShield.tsx`, `src/lib/phash.ts`, `src/lib/imageShieldPipeline.ts`, `src/lib/imageShieldStore.ts`, `tests/phash.test.cjs`.

## Authority gates

- Pushing the branch is allowed; opening a PR needs Hamza's go-ahead; merging needs an explicit go-ahead.
- Native module (beyond SDK-matched Expo modules) only with approval — the plan uses pure JS `jpeg-js`.
- Any change to copy or behaviour beyond this doc goes back to Hamza/team.

## Plan / scope

1. Install SDK-matched `expo-image-picker`, `expo-image-manipulator`, `expo-file-system` (`npx expo install`) and pure-JS `jpeg-js`.
2. `src/lib/phash.ts` (pure, platform-free, unit-tested in Node): base64 → bytes, RGBA → luminance, crop + area-average resample to 32×32, 2-D DCT, 64-bit pHash (8×8 low frequencies vs. median), Hamming distance, reference crop variants, and the calibrated threshold.
3. `src/lib/imageShieldPipeline.ts` (native): picker (images only, no base64 of the original) → ImageManipulator downsample so the longest side is 128 px → JPEG base64 → `jpeg-js` decode in memory → hash. Delete the manipulator's temporary file in `finally`. Never log image data or hashes.
4. `src/lib/imageShieldStore.ts`: persist `ImageShieldReference { id, perceptualHashes, createdAt }` as a namespaced JSON file (`safecircle-image-shield.v1.json`) in app-private documents. Nothing else is stored.
5. `ImageShield` component + `protect/image-shield` route following the mockup; "Open Image Shield" button on the Protect card.
6. States: idle / choosing / processing / blocked / allowed / error. Picker cancellation changes nothing. Changing the protected image clears the previous result.

## Out of scope

- Real platform blocking, video, heavy crops, rotations/mirroring, multiple protected images, exporting or sending hashes anywhere.
- The mockup's fictional sample buttons ("Same image", "Resized", …) and its "This prototype uses fictional sample outcomes" notice: those were prototype-only and are replaced by real comparison.

## Tests

- Node unit tests (`npm run test:phash`): identical image matches (distance 0); downscaled + JPEG-recompressed version matches; lightly cropped (≤10% from one or more edges) matches; several unrelated synthetic images are allowed; invalid base64 / corrupt JPEG throws (→ error state).
- Local calibration script (not committed fixtures): ~40 non-personal Windows wallpapers for same / resized / cropped / unrelated pairs. The chosen threshold and the observed distance distributions are recorded under Verification.
- Device: same, resized, lightly cropped and unrelated photos on physical iOS and Android; a large (12 MP+) photo; airplane mode; cancel picker; no image data in Metro logs.

## Needed from the owner

- Physical iOS and Android devices with Expo Go for the on-device check.

## Acceptance criteria

- [ ] Same, resized and lightly cropped fixtures match; unrelated fixtures stay allowed.
- [ ] Corrupt/unsupported image or decoder failure shows the error copy, never a result.
- [ ] Picker cancellation has no side effect; temporary outputs are deleted on success and failure.
- [ ] Only the reference hashes are retained locally.
- [ ] Types, lint, unit tests and iOS/Android JS bundle export pass.
- [x] Hamza checked the flow on a physical Android phone (2026-12-05): all passed. iOS still to check.

## Found while building (resolved with the owner)

|What was found|Owner's decision|Date|
|---|---|---|
|Mockup text "Sample image selected" / "Change sample" was prototype wording; the app shows "Image selected" / "Change image".|Pending — confirm with Hamza/team|2026-12-05|
|The mockup does not say when the comparison runs. The app compares as soon as the image to check is picked, and "2. Image to check" stays disabled until a protected image exists.|Pending — confirm with Hamza/team|2026-12-05|
|The protected image's hashes stay on the device until another image replaces them; there is no "remove" button. Neither the spec nor the decisions cover removal.|Open — ask Hamza/team whether a remove action is wanted|2026-12-05|
|Interrupted `npm install` runs (flaky network) left `node_modules/source-map` half-extracted, which broke `expo export`. Fixed by reinstalling that package; not a project change.|No decision needed|2026-12-05|

## Verification (2026-12-05, in progress)

**Decoder spike (Node):** `jpeg-js` 0.4.4 decodes the 128 px working copy with `useTArray: true`; with that option it never touches Node's `Buffer`, so it is safe in Hermes. Corrupt and truncated JPEGs throw (`tolerantDecoding: false`). Hermes itself is not yet verified (needs a device run).

**Unit tests (`tests/phash.test.cjs`, 8/8 pass):** same image distance 0; half-size + JPEG q60 copy blocked; seven light crops (up to 10% per edge, one/two/four edges) blocked; 24 unrelated generated scenes allowed; Hamming/base64 edge cases; corrupt input throws.

**Threshold calibration — `MATCH_THRESHOLD = 12`.** 44 non-personal Windows wallpapers (`C:\Windows\Web`, not committed), simulated app pipeline (longest side 128 px, JPEG q90):

|Set|Count|Distance (min / median / p95 / max)|
|---|---|---|
|Same image|44|0 / 0 / 0 / 0|
|Resized 50% and 25% + JPEG q70|88|0 / 0 / 2 / 17\*|
|5% crops (one, two, four edges)|352|0 / 0 / 4 / 12\*|
|10% crops|352|0 / 0 / 6 / 20\*|
|Random crops ≤10% per edge + JPEG q75|352|0 / 4 / 8 / 22\*|
|Unrelated pairs|1,766|18 / 26 / 32 / 36|
|Recolour families (same picture, different colours)|126|0 / 8 / 26 / 28|

\* Every positive above 12 comes from one image, a plain solid-blue lock screen with no detail: its hash is noise. Excluding it, every positive is ≤ 12.

At 12: no missed matches on images with content, **0 of 1,766 unrelated pairs blocked**, and a 6-bit margin to the closest unrelated pair (18). At 14 there are still no false blocks, but the margin is only 4.

**Known limits (for the pitch and for testers):**
- Featureless images (a plain colour, a blank screenshot) cannot be matched reliably.
- Recolours of the same picture usually match, because the hash uses brightness only. This is intended behaviour for a recoloured copy, but two different photos that happen to share a layout may score close.
- Rotation, mirroring and crops beyond ~10% per edge are not supported.
- The wallpaper set is abstract art; on-device tests with ordinary photos are still required.

**Automated checks (2026-12-05):** `npx tsc --noEmit` passes; `npx expo lint` passes; `npm run test:phash` 8/8; `npx expo export --platform android --platform ios` bundles both and compiles to Hermes bytecode. No `console`, `fetch` or other network call in the Image Shield files. Large photos are decoded natively at ≤ 1024 px (`maxWidth`/`maxHeight`) before the 128 px resize. `npx expo-doctor` not run (needs network; the plan notes it was blocked before too).

**On-device (2026-12-05, Hamza, Android, Expo Go):** all checks passed: same photo, screenshot (resized) and lightly cropped copy matched; unrelated photo allowed; picker cancel, app restart (reference kept), airplane mode and dark mode as expected.

**Not yet verified:** iOS; large-photo memory measured (only "not slow" observed); cleanup of cached copies inspected on disk.

## Completion brief (given to the owner)

_Pending._
