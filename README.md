# Mishigua (ምሽጓ)

Mishigua (Amharic for "her stronghold"; formerly SafeCircle) helps women protect themselves from online violence, get help during an incident, and recover afterward. It is an Expo app for iOS and Android that also runs as a website.

**Try it live:** https://alx-womens-hackathon.expo.app (the front page explains the app; "Open the app" goes to it)

Everything stays on the device or in the browser: there are no accounts and no server for app data. Image Shield images are never uploaded.

## What it does

- **Image Shield:** checks whether an image matches your protected photo, on your device.
- **SOS:** texts your location to up to 5 contacts, then opens the dialer.
- **Evidence Vault:** keeps abuse screenshots private on your device.
- **Report Helper:** drafts a TikTok report to copy.
- **Going out:** tells your contacts your plans, with check-in reminders (phone app only).
- **Quick exit:** on every screen, swaps to a plain page.

## Run it

```bash
npm install
npx expo start
```

Open it in an iOS or Android development build/device, or press `w` to open it in the browser.

## Website

```bash
npx expo export -p web      # builds the site into dist/
npx eas-cli deploy --prod   # publishes it to EAS Hosting
```

On the website, Going out reminders and the home-screen widget are not available, and SOS opens your messages app or dialer through links (best on a phone browser). Data is kept in that browser and is deleted if you clear its site data.

## Checks

```bash
npx expo-doctor
npx expo lint
npx tsc --noEmit
```

Before shipping, also run the native build and real-device checks in the relevant task document.

## Project plan

- [Product spec](docs/product-specs/safecircle.md)
- [Approved clickable mobile mockup](docs/mockups/safecircle-mobile-mockup.html)
- [Mobile architecture](docs/architecture/01-mobile-app.md)
- [Decision record](docs/implementation/safecircle-mobile-decision-record.md)
- [Technical design](docs/implementation/safecircle-mobile-technical-design.md)
- [Task sequence and readiness](docs/implementation/safecircle-mobile-task-plan.md)
- [Website build (task 009)](docs/implementation/tasks/009-web-build.md)
