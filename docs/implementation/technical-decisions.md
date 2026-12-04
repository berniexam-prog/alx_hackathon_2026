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

## Deferred until verification

- Select the pure-JS pixel decoder and numeric pHash threshold only after the native spike passes the same/resized/light-crop/unrelated fixture set.
- Select the platform-specific Evidence Vault backup-exclusion mechanism only after SDK 58 / iOS / Android verification. Do not edit generated native folders by hand.
- Do not add a mobile AI API client until the teammate-owned API and UX/safety handoff is documented and reviewed.

If implementation evidence requires changing one of these mechanisms, update this file and the task doc before proceeding. Any change to user-visible behavior or privacy must be brought back to the owner as a new decision.
