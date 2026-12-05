# 004 — Evidence Vault

**Status:** BUILT, awaiting on-device check (2026-12-05) — automated checks pass; team approval of the backup approach and the new copy is pending — branch `feat/evidence-vault` (worktree `alx_hackathon_2026-vault`), based on `feat/image-shield` because that branch has the `protect/` route folder and `expo-file-system`, `expo-image-picker` and `expo-image` already installed. Code may start; ship waits for team approval of the items marked pending below.
**Approved visual baseline:** [mobile mockup](../../mockups/safecircle-mobile-mockup.html) (`evidenceScreen()` and the `evidence-review` modal).
**Sources:** [product spec](../../product-specs/safecircle.md) §Evidence Vault and §Shared states, [technical design](../safecircle-mobile-technical-design.md) §Evidence Vault, [decision record](../safecircle-mobile-decision-record.md) D16–D18, [technical decisions](../technical-decisions.md) TD3.

## Why

Users need one place on their phone to keep screenshots of abuse, with the date and (when they have it) the link, so they can report it later. Nothing leaves the device. Hamza took this task on 2026-12-05.

> **Self-contained:** a fresh session must be able to build this task from this file and the sources below, with no chat history.

## Locked decisions

|#|Decision (exact wording that matters)|Date|
|---|---|---|
|D16|Items remain on the device until the user deletes them. No automatic expiry; the user can delete an item or clear the vault.|2026-12-04|
|D17|Evidence files should be excluded from OS/cloud backups wherever the platforms allow. The user must be told if exclusion cannot be guaranteed; evidence may be lost if the app or device is removed or lost.|2026-12-04|
|D18|PDF export is deferred. Capture, review and deletion stay in scope.|2026-12-04|
|TD3|App-private device files for the images plus a namespaced, versioned JSON index. No remote database.|2026-12-04|
|Spec|Screenshots are the supported input. Each item gets a timestamp and, when available, a link. Evidence images are never sent to a service.|2026-12-04|
|Mockup copy|Eyebrow "Protect / Evidence Vault". Empty: "Your evidence, on this device." / "Items stay here until you delete them. No automatic expiry." / "Your vault is empty" / "Add a screenshot when you are ready." Error: "We could not save this item. Your evidence has not been added." Saved list: title "Evidence Vault", "N item(s) saved on this device.", "Review" / "Delete" per item, "Vault controls" → "Clear vault". Confirmations: "Delete this item from this device? This cannot be undone." ("Keep item" / "Delete item"), "Clear all evidence from this device? This cannot be undone." ("Keep items" / "Clear vault"). Protect card: "Save a screenshot and remove it whenever you choose." / "Open Evidence Vault". Home card: "Evidence Vault" / "Keep screenshots in one place".|2026-12-04|

## What we know about backups (checked 2026-12-05)

- **`expo-file-system` ~58.0.16 has no backup-exclusion option.** Searched the installed package (JS, iOS and Android sources): nothing.
- **Android:** `android.allowBackup: false` in `app.json` is a supported Expo setting. It turns off Auto Backup to Google Drive for the whole app (the app has nothing else worth backing up: Image Shield hashes and the vault). On Android 12+ it does **not** stop device-to-device transfer when a user moves to a new phone; stopping that needs `dataExtractionRules` XML, which means a small config plugin.
- **iOS:** files in `Documents` and `Library/Application Support` go into iCloud/Finder backups. Exclusion needs `isExcludedFromBackup` set on the file or folder, which is native code (a small local Expo module). `Library/Caches` is not backed up, but iOS may delete it when storage is low, which breaks D16, so it is not an option.
- **Expo Go ignores both.** Expo Go uses its own manifest and has no custom native code. Exclusion can only be tested in a development or EAS build.

## Plan / scope

1. **`src/lib/evidenceStore.ts`** (device logic)
   - Folder `Paths.document/safecircle-evidence/`; index `safecircle-evidence/index.v1.json` = `{ version: 1, items: EvidenceItem[] }`.
   - `EvidenceItem = { id, fileName, capturedAt, sourceLink? }`. `id` is random; `fileName` is `<id>.<ext>` and never the picked file's name. `capturedAt` is the time the item was added (ISO).
   - `addEvidence(pickedUri, sourceLink?)`: copy the picked file into the folder first, then write the index. If the index write fails, delete only the new file and throw.
   - `deleteEvidence(id)`: delete the image file first, then the index record (see "Found while building"). `clearVault()`: refuse if the index is unreadable, otherwise delete the whole evidence folder. Only called after the user confirms.
   - `loadVault()`: unknown `version` or unreadable JSON → throw (screen shows an error; nothing is overwritten or deleted). A record whose file is missing is returned as `unavailable`, not dropped. Files with no record are left alone.
   - All index writes go through one promise queue (serialized). Write the index to a temporary file, then move it over the old one, so an interrupted write cannot leave half a file.
   - No `console`, analytics or network. Links and file names are never logged.
2. **Backup handling (Question 1 = A):** set `android.allowBackup: false` in `app.json` (no plugin, no native code). No iOS exclusion for the demo. Show the D17 notice from Question 2 on both platforms. It covers iOS backups, the Android 12+ new-phone transfer that `allowBackup` does not stop, and Expo Go, where `allowBackup` has no effect. Full iOS exclusion is a post-demo item. Expo Go ignores `allowBackup`, so it is checked in a dev/EAS build or by inspecting the prebuilt manifest.
3. **`src/components/EvidenceVault.tsx` + route `src/app/(tabs)/protect/evidence.tsx`**, following the mockup: empty state, adding (busy, button disabled), saved list (newest first), review, delete one / clear all with the mockup confirmations, storage error. Light and dark themes; small-phone layout.
4. **Review:** full-screen preview of the screenshot with `expo-image` from the app-private file, plus date and link (link shown as text; not opened automatically).
5. **Entry points:** "Open Evidence Vault" on the Protect card; Home card's `route` set to `/protect/evidence`.
6. **Picker:** `expo-image-picker`, images only, single selection, no base64, no EXIF requested. Cancelling changes nothing.
7. **Confirm step (Question 3 = B):** after a pick, show the preview, the optional link field and "Save to vault" / "Cancel". Only "Save to vault" calls `addEvidence`. The picked URI and typed link are held in component state only and cleared on Cancel, save, or leaving the screen.

## Out of scope

- PDF export (D18), sharing/exporting items, upload of any kind, editing an item after saving, automatic expiry, a passcode/lock on the vault, video.

## Needed from the owner (asked one at a time)

|#|Question|Answer|
|---|---|---|
|1|How to handle backups on each platform (native module vs disclosure).|**A** (Hamza, 2026-12-05): Android `allowBackup: false` via `app.json`; disclosure on iOS and for Android 12+ device transfer; no native code. Team confirmation requested.|
|2|Exact disclosure copy and where it appears (D17 requires the team to approve it).|**Hamza, 2026-12-05; team approval pending.** One wording on both platforms, because Expo Go ignores `allowBackup` and a platform-specific "not in Google backups" claim would be false there: "SafeCircle never uploads your evidence. Your phone's own backups may still include it, or copy it to a new phone. If you delete the app or lose your phone, your evidence may be lost." Placement: a notice box always shown at the bottom of the vault screen (empty and saved states), replacing the mockup's placeholder notice.|
|3|How the optional link is entered: a field shown when adding, or none for the demo.|**B** (Hamza, 2026-12-05; copy pending team approval): after picking, a confirm step with title "Save this screenshot?", image preview, field "Link (optional)", hint "Paste the link to the post or message, if you have it.", buttons "Save to vault" / "Cancel". Nothing is stored until Save; Cancel leaves nothing. Link: trimmed; if it looks like a web address without `http(s)://`, `https://` is added; anything that is not a link shows "Enter a link like tiktok.com/…, or leave it empty." Shown as plain text only, never opened automatically or logged.|
|4|Item label in the list and the add-button label (the mockup shows "Sample screenshot" and "Add sample screenshot", which were prototype wording).|**Hamza, 2026-12-05; copy pending team approval.** Add button "Add screenshot" in the empty state **and** in the saved state under "N item(s) saved on this device." (the mockup's saved state had no add button). Item title "Screenshot · <date and time saved, device locale>". Subtitle: the link, or "No link added". Badge "Saved just now" only on the item just added, until the user leaves the screen. Review: heading = item title, "Saved on this device.", full image, link. Missing file: badge "Unavailable", line "This screenshot is no longer on this device.", Review disabled, Delete still available.|

## Tests

- Node unit tests for the pure parts (`src/lib/evidenceIndex.ts`: parse/validate the index, version check, add/remove records, link validation) — `npm run test:evidence`.
- Device (iOS and Android): add, restart the app, still there; review; delete one; clear all; cancel picker; add while offline; storage-full (fill the device or simulate a write failure); delete the image file by hand → shown as unavailable, record kept; corrupt the index by hand → error, nothing deleted; Quick exit from the vault and from the review view; nothing about the item in Metro logs.
- Backup: on a dev/EAS build, check the setting that applies (Android `adb shell bmgr` backup run / manifest check; iOS resource value check) per the answer to Question 1.

## Acceptance criteria

- [ ] Add, persist across restart, review, delete one, clear all.
- [ ] Items stay until explicit deletion; opaque file names; versioned index.
- [ ] Storage, copy, read, write and recovery failures show an error, never a fake success; unreadable index never causes deletion.
- [ ] Backup behaviour matches the decision on Question 1, and any limit is disclosed with the approved copy.
- [ ] No upload, logging or analytics of evidence or links.
- [x] Types, lint, unit tests and iOS/Android bundle export pass.
- [ ] Hamza checks the flow on physical iOS and Android devices.

## Found while building

|What was found|Decision|Date|
|---|---|---|
|**Delete order.** The plan said "record, then file". If the file delete then failed, a screenshot the user "deleted" would stay on the phone, invisible. The build deletes the file first; if the index update then fails, the item shows as "Unavailable" and can be deleted again.|Technical choice for privacy; no user-visible change beyond the existing "Unavailable" state.|2026-12-05|
|**Clear vault** deletes the whole evidence folder, so stray files from interrupted saves are removed too, matching "Clear all evidence from this device".|Technical choice.|2026-12-05|
|**Review is a screen, not a pop-up.** A native pop-up (modal) draws above the Quick exit button, so Quick exit would not work while reviewing. Review is a separate route (`protect/evidence-review`) with the normal header.|Required by the Quick exit rule (CLAUDE.md §5).|2026-12-05|
|**New wording not covered by the mockup or Questions 1–4:** "We could not open your vault. Nothing has been deleted." + "Try again" (unreadable index); "We could not delete this item. Try again."; "We could not clear the vault. Try again."; review screen "Link" label and "Back to vault" button; placeholder "tiktok.com/…" in the link field.|Pending — confirm with Hamza/team along with the other new copy.|2026-12-05|
|**Shared button:** added a `danger` variant to `ActionButton` for "Delete item" / "Clear vault" (mockup uses the SOS colour there).|Technical choice.|2026-12-05|
|**Bug caught in self-review:** `File.move` is async in expo-file-system ~58; the first draft did not await it, so a failed index write could have been reported as saved. Fixed before commit.|—|2026-12-05|
|**Thumbnails (first device check, Android).** The mockup list has no image preview; Hamza found items hard to tell apart without one.|**Hamza, 2026-12-05:** add a 72 px thumbnail to each item (tap opens review). Missing files show an empty placeholder. All evidence images use `cachePolicy="memory"` so `expo-image` keeps no disk-cached copies. Visual change beyond the mockup — mention to the team.|2026-12-05|

## Verification

**Automated (2026-12-05):**
- `npm run test:evidence` — 7/7 pass: index round-trip; unreadable / unknown-version / malformed / duplicate / path-like / bad-link records rejected; add/remove without mutation; newest-first sort; 2,000 unique ids that form valid file names; safe extensions; link normalisation (bare domains get `https://`; `javascript:`, `mailto:`, `ftp:`, `localhost`, credentials, spaces and >2,048 chars rejected).
- `npx tsc --noEmit` passes; `npx expo lint` passes.
- `npx expo export --platform android --platform ios` bundles both to Hermes bytecode.
- `npx expo config --type introspect`: generated Android manifest has `android:allowBackup="false"`.
- No `console`, `fetch` or other network call in the Evidence Vault files.
- `npx expo-doctor` not run (needs network, as with task 003).

**Not yet verified (needs Hamza's phones):** everything under Tests → Device; the light/dark and small-phone look; keyboard covering the link field on small phones; iOS HEIC screenshots displaying in review; Android `allowBackup` behaviour in a dev/EAS build (Expo Go ignores it).

## Completion brief (given to the owner)

_Pending._
