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
|TD6|SOS contacts are stored as `{version: 1, contacts}` JSON at `Paths.document/safecircle/sos-contacts.json` (`expo-file-system`), written through a temp file and an overwrite move, with writes serialized. An unreadable file is never overwritten silently; the user can retry or explicitly remove it.|D26: on-device only. Atomic writes avoid a half-written file. The file is in normal app storage, so it is included in OS backups like other app data.|
|TD7|SOS location: `expo-location` foreground permission only (iOS "Always" strings removed), one `getCurrentPositionAsync` at high accuracy, 15 s app timeout, and any fix older than 60 s is rejected. The fix starts when the "Send SOS?" confirmation opens (D44), without a permission prompt; it is asked for on Send SOS if still missing. An early fix older than 30 s at confirmation is replaced.|D11, D14, D28. Late results after the timeout are ignored.|
|TD8|SMS via `expo-sms` `sendSMSAsync` with all saved numbers. On Android it resolves when the user returns to SafeCircle, so the 991 dialer opens only after that. WhatsApp uses `https://wa.me/<digits>?text=`; a local Ethiopian number `0XXXXXXXXX` becomes `251XXXXXXXXX` (D4). "Police near you" opens `https://www.google.com/maps/search/?api=1&query=police`.|D29, D31, D32. No WhatsApp URL scheme queries needed.|
|TD9|iPhone contact picker: `presentContactPickerAsync` from `expo-contacts/legacy` (the root export throws). The `expo-contacts` config plugin is **not** used, so Android gets no contacts permissions; iOS gets an `NSContactsUsageDescription` string via `ios.infoPlist`. The picker's `Paths.cache/Contacts` photo folder is deleted after every pick.|D26, D42. Avoids keeping third-party photos on the device.|
|TD10|Going out reminders are local `expo-notifications` (no push), scheduled at the check-in time and every 10 min after, 4 in total, on an Android "Reminders" channel with "I'm safe" / "Get help" action buttons. A root `CheckInResponder` routes taps, also from a cold start. The stored trip keeps only the check-in time, contact ids and notification ids; the note and location are never stored.|D34, D39. Works in Expo Go (local notifications are supported there on Android).|
|TD11|Contacts, the active trip and the reminder-wording setting share one helper (`src/lib/localStore.ts`) that writes small files under `Paths.document/safecircle` atomically and in order.|One implementation of TD6's write rules.|

## Deferred until verification

- Select the pure-JS pixel decoder and numeric pHash threshold only after the native spike passes the same/resized/light-crop/unrelated fixture set.
- Select the platform-specific Evidence Vault backup-exclusion mechanism only after SDK 58 / iOS / Android verification. Do not edit generated native folders by hand.
- Do not add a mobile AI API client until the teammate-owned API and UX/safety handoff is documented and reviewed.

If implementation evidence requires changing one of these mechanisms, update this file and the task doc before proceeding. Any change to user-visible behavior or privacy must be brought back to the owner as a new decision.
