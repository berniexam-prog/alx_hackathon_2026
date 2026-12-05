# 010 — Website front page and app screen polish

**Status:** LIVE at https://mishigua.expo.app (EAS Hosting, deployed 2026-12-05 with Hamza's go-ahead). Branch `feat/web-landing` (stacked on `feat/web`). Native device check pending; 7711 shown before team agreement was confirmed (D54).
**Sources:** [decision record](../safecircle-mobile-decision-record.md) **D53**, **D54**; [technical decisions](../technical-decisions.md) **TD16**; design log `docs/design/web-landing-2026-12-05/`.

## Why

The website (task 009) drops judges straight into the app's Home tab. Nothing says who SafeCircle is for, why it works the way it does, or that it targets Ethiopia. On desktop the phone layout is stretched to the full window: 1,400 px buttons and mostly empty screens. Hamza asked for a redesign with a proper structure, using the `charles-unslop` design skill and the organisers' site (bruhenat.pro.et) for structure only.

## Goal

1. A web-only front page at `/`, built around the approved direction (design log), in the spec palette.
2. The app screens (web and native) lose the generic-looking parts without changing their copy or flows.

## Acceptance criteria

1. On the web, `/` shows the front page; "Open the app" goes to the app's Home at `/home`. On native the app still opens on Home (the root redirects).
2. The front page has: hero, the problem (one sourced figure: EDHS 2024–25, 24 % of women aged 15–49 have experienced physical violence since age 15), Prevent / Respond / Recover with real app screenshots, a live privacy demo, privacy rules, helplines and footer. No invented numbers, people or claims.
3. Live privacy demo: picking a photo fingerprints it in the browser with the existing Image Shield code and draws the 64-bit hash as an 8 × 8 grid. Nothing is uploaded; the image is not stored.
4. Quick exit and SOS are reachable from the front page, like every app destination.
5. Light and dark mode both work; the page reads well at 360, 390, 768, 1280 and 1440 px and prints.
6. App screens: content capped to a readable width on wide screens, header items aligned, headings at 600, the Home letter tiles removed, tracked-capital eyebrows removed. Screen copy unchanged.
7. `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor`, unit tests and `npx expo export -p web` pass. No console errors on any route.

## Verification (2026-12-05)

- `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` (20/20) pass. Unit tests: phash 8, sos 14, evidence 7, report-helper 2, all pass. `npx expo export -p web` builds; the screenshots are copied to `dist/landing/`.
- Served `dist/` in headless Chrome: `/` shows the front page; `/home`, `/protect`, `/protect/image-shield`, `/protect/evidence`, `/protect/report`, `/protect/consent-shield`, `/help`, `/help/emergency`, `/sos`, `/sos-contacts`, `/going-out` and `/sos-guide` load directly. "Open the app" goes to `/home`. Quick exit from the front page shows the plain background only. No console or page errors.
- Live demo: drawn original → fingerprint shown with "Nothing uploaded, nothing saved"; a resized, 3 %-cropped copy → match (2 of 64 differ); an unrelated image → no match (30 of 64). The page made no non-GET requests during the demo.
- Front page captured at 360, 390, 768 and 1440 px in light and dark; app screens at 390 and 1440. Amharic (ምሽጓ) renders.
- **Not yet checked:** native iOS/Android after the Home route move and the shell changes (expected unchanged apart from the redirect), a real phone browser, Safari, printing the new front page.
- **Open:** team agreement on showing 7711 (D54); see the design log's Open list.

## Deploy (2026-12-05)

`npx expo export -p web` then `npx eas-cli deploy --prod`. On the live site: all routes above load directly, the front page shows, "Open the app" goes to `/home`, quick exit shows the plain background, and the demo matches the copy (2 of 64), rejects the unrelated image (30 of 64) and makes no non-GET requests. No console errors.

## Logo (2026-12-05)

Hamza's logo replaces the dot fort-gate mark (D55). Source files: `assets/images/brand/` (emblem, emblem-256, logo-full, logo-full-dark; made from Hamza's original.webp). A 128 × 96 copy of the emblem is used for headers (`Logo` component, label "Mishigua"; the wordmark next to it is hidden from screen readers so the name is read once). On the front page: emblem in the nav and footer, the full logo (light or dark text by appearance) above the hero headline, served from `public/brand/`. The dot grid stays only for the demo's fingerprints (`DotGrid`, formerly `FortMark`).

App icon: `assets/images/icon.png`; `ios.icon` (the default `assets/expo.icon`) removed so iOS uses it. Android adaptive icon: new foreground and monochrome, background `#FFFFFF` (the old background image removed). New splash icon and web favicon.

Checked at 360, 390 and 1280 px in light and dark (front page first screen and the app header, at 2×); no console errors or failed requests. In dark mode the logo's black hair and legs are low-contrast on the dark background; the white body and orange petals still carry the shape. The native icons and splash are not checked on a device yet.

## Website address (2026-12-05)

Hamza renamed the EAS Hosting preview subdomain from `alx-womens-hackathon` to `mishigua` in the expo.dev Hosting settings, before the link was submitted. The site is now https://mishigua.expo.app; the same browser test passed there (all routes, Open the app, quick exit, demo with no non-GET requests, no errors). The old address still answered right after the rename, but Expo does not document that it keeps working, and the old name can never be reused. The Expo project and `app.json` slug stay `alx-womens-hackathon` (not shown to users).
