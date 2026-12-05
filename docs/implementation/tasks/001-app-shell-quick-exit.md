# 001 — App shell and Quick exit

**Status:** IMPLEMENTED — physical-device acceptance pending.  
**Approved visual baseline:** [mobile mockup](../../mockups/safecircle-mobile-mockup.html).  
**Sources:** [product spec](../../product-specs/safecircle.md), [technical design](../safecircle-mobile-technical-design.md), [decision record](../safecircle-mobile-decision-record.md).

## Goal and scope

Create the native-only Expo Router shell with Home, Protect, and Help tabs, shared light/dark tokens, and the global neutral Quick exit overlay.

**Locked decisions:** D1, D3, D5–D7, D19. The approved mockup is the visual baseline.

**Change:** reconcile app configuration for iOS/Android, implement the route shell, tab navigation, accessible Quick exit long-press return, and reserve the global SOS access point for task 002.

**Do not change:** feature-specific SOS behavior, AI behavior, emergency numbers, evidence storage, or excluded Community/PDF features.

**Expected files:** `app.json`, `src/app/_layout.tsx`, new tab routes under `src/app/`, shared theme tokens/components, and the Expo-compatible project documentation/configuration that the team approves for migration.

## Authority gates

- Before changing `CLAUDE.md` or other permanent project rules, confirm the approved mobile plan is the team's source of truth.
- Do not hand-edit generated `ios/` or `android/` folders.
- Do not claim Quick exit hides the app from the OS switcher or protects stored data.

## Acceptance criteria and tests

- Expo config targets iOS and Android only; no web route/output is exposed.
- Home, Protect, and Help routes match the approved mockup and support light/dark mode using the project tokens.
- Quick exit is reachable from every destination, shows a plain content-free screen, returns by long-press, and does not delete saved data.
- Keep the approved mockup's global SOS placement available for task 002; do not create an inert or misleading SOS action in this shell task.
- Quick exit is accessible to screen readers and tested for app-background/app-switcher appearance on physical iOS and Android devices.
- Verify navigation, color contrast, touch targets, orientation/compact-phone layout, Expo Doctor, lint, typecheck, and native builds.

## Implementation note

- The mockup's Home “Get help now” SOS action is intentionally omitted until task 002 wires the global SOS flow. Home instead offers working Protect and Help navigation; no SOS control is shown in this shell.
- Home feature tiles are informational until their corresponding feature tasks implement those destinations; only working routes are presented as actions.

## Verification

- Expo config resolves to iOS and Android only, with no web output configuration.
- `npx expo lint`: passed.
- `npx tsc --noEmit`: passed.
- `npx expo export --platform ios` and `npx expo export --platform android`: both bundled successfully.
- `git diff --check`: passed.
- `npx expo-doctor --verbose`: 19/20 checks passed; the React Native Directory metadata check failed because its remote endpoint returned an unexpected response.
- Native builds, real-device navigation/appearance checks, screen-reader verification, and app-switcher verification remain pending. No generated native folders or Expo build services were used.

## Dependencies and open points

- Physical iOS and Android acceptance remains pending before this task can be marked complete.
- Feature tasks depend on this shell.
- Record any mismatch with the approved mockup as an owner decision before changing the design.
