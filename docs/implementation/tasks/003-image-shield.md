# 003 — Image Shield

**Status:** PLANNED — decoder and match threshold require a technical spike.  
**Approved visual baseline:** [mobile mockup](../../mockups/safecircle-mobile-mockup.html).  
**Sources:** [product spec](../../product-specs/safecircle.md), [technical design](../safecircle-mobile-technical-design.md), [decision record](../safecircle-mobile-decision-record.md).

## Goal and scope

Build device-only image selection, perceptual hashing, matching, and the demo blocked/allowed result.

**Locked decisions:** Image Shield remains must-ship; D19 keeps Community out of the initial demo.

**Change:** implement the SDK 58 image-picker/manipulation flow, in-memory pixel decode and pHash, local reference-hash persistence, matching, and visible processing/error states.

**Do not change:** no image upload, analytics/crash payload, cloud processing, real-platform upload blocking, or claim to support video/heavy crops.

**Expected files:** `src/components/ImageShield.tsx`, `src/lib/phash.ts`, focused tests/fixtures, and the SDK-matched image dependencies.

## Authority gates

- First validate a pure-JS pixel decoder on React Native 0.88; avoid adding a native module unless the spike shows it is necessary and approved.
- Calibrate the threshold with non-personal same, resized, lightly cropped, and unrelated fixtures. Do not select a threshold by guesswork.
- Keep source images device-local and out of logs, telemetry, APIs, and persistent Image Shield storage.

## Acceptance criteria and tests

- Same, resized, and lightly cropped fixtures match; an unrelated fixture remains allowed.
- A corrupt/unsupported image or decoder failure shows an explicit error and never a false `allowed` result.
- Picker cancellation has no side effect; temporary outputs are cleaned on success and failure.
- Only the reference hash (not image bytes, URI, filename, EXIF, or location) is retained locally.
- Verify unit fixtures, large-photo memory/performance, offline operation, and on-device behavior on iOS and Android.

## Dependencies and open points

- Depends on task 001.
- Decoder package and numeric threshold remain open until the spike passes on both native platforms.
