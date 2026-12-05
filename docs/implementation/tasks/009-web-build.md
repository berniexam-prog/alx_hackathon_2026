# 009 — Website build for the judges

**Status:** LIVE at https://alx-womens-hackathon.expo.app (EAS Hosting, project `billubillalus-team/alx-womens-hackathon`, 2026-12-05). Checked in desktop Chrome and at phone width; real phone and Safari pending. Branch `feat/web`.
**Sources:** [decision record](../safecircle-mobile-decision-record.md) **D53**, [technical decisions](../technical-decisions.md) **TD15**.

## Why

The hackathon organisers prefer a website they can open (and ideally print) over an app to install. Deadline: 2026-12-05.

## Goal

Export the existing Expo app as a website with the same screens, keeping the privacy rules.

## Acceptance criteria

1. `npx expo export -p web` builds `dist/` with no errors; every route renders with no console errors.
2. Image Shield works in the browser: same, resized and lightly cropped images match; an unrelated image does not. Images are never uploaded.
3. Evidence Vault saves a screenshot in this browser, keeps it after a reload, and deletes on request.
4. SOS contacts save in the browser; SOS hands off through `sms:`/`tel:` links; location uses the browser's geolocation with no cached position.
5. Going out shows its existing "notifications are off" message instead of scheduling reminders.
6. Native builds unchanged: native modules are only replaced by `*.web.ts` files.
7. `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` and the unit tests pass.

## Verification (2026-12-05)

- Export built. Headless Chrome (puppeteer) at 1280×900 against the served `dist/`: Image Shield same/resized/4 % crop → match, unrelated → no match. Vault save → "Saved just now", still listed after reload. Routes `/`, `/protect`, `/help`, `/sos`, `/sos-contacts`, `/going-out`, `/help/emergency`, `/help/counselors`, `/protect/report`, `/protect/consent-shield`, `/sos-guide` render; no console or page errors.
- tsc, lint, expo-doctor (20/20) and unit tests (phash 8, sos 14, evidence 7, report-helper 2) pass.
- **Not yet checked:** a phone browser (sms:/tel: handoff, geolocation prompt over HTTPS), Safari, AI chat from the site (needs CORS on the teammate's server), printing.

## Hosting and print (2026-12-05)

- EAS Hosting, approved by Hamza. `app.json` now has the EAS `projectId`, `owner: billubillalus-team`, and `slug: alx-womens-hackathon` (renamed from `safecircle` to match the Expo project; not user-visible). Deploy: `npx expo export -p web` then `npx eas-cli deploy --prod`.
- Live site checked with the same browser test: Image Shield match results and Vault save/reload as above, all routes load, no errors; opening deep links directly works.
- `WebStyles` (web only): print styles (full-height pages, colours kept), and on screens narrower than 640 px the tab bar moves to the bottom so it no longer covers the header.
- A 14-page PDF of every screen with the live link on the cover was generated for printing (kept outside the repo).

## Notes

- `node_modules/fbjs` was incompletely installed locally; deleting it and running `npm install` fixed the web bundle. No package changes.
- If `tsc` reports unknown `/protect/evidence` routes, the git-ignored `.expo/types/router.d.ts` is stale; run `npx expo start` once to regenerate it.
