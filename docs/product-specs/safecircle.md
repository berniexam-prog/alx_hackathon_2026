# SafeCircle — product spec

Source: the team's project plan (`docs/source/safecircle-project-plan.docx`) and Berni's planning chat with Claude. Where the two differ, the later chat decision wins and is noted.

## The challenge

ALX hackathon 2026 prompt: solve online violence against women. Build time: **2 days**.

SafeCircle is a one-stop website where women can protect themselves, get help during an incident, and recover afterward. The team's three ideas map to a **prevent → respond → recover** flow:

| Stage | Feature | From team idea |
|---|---|---|
| Prevent | Image Shield, Evidence Vault, Report Helper | Social media abuse prevention |
| Respond | SOS button with live location and emergency call | Panic button |
| Recover | AI support guide, counselor booking, anonymous community | Opinion-sharing platform |

## Features

### Prevent: Image Shield (must ship)

Hash matching, the technique StopNCII.org uses. We did not invent it; we make it accessible.

- The user picks a photo. The **browser** computes a perceptual hash. **The image never leaves the device**; only the hash is kept.
- A mock "partner platform" upload page hashes a second photo and **blocks** it if the hashes are close, even if the image was resized (and ideally lightly cropped).
- Shows result banners: blocked / allowed.
- Honest limits for the pitch: only works on participating platforms; video matching is far less mature than images; real deployments need human review and transparency.

**Dropped:** tracking users by phone number. Privacy and legal problems, easy to evade, and could be abused against the women we protect. Replaced by Evidence Vault and Report Helper.

### Respond: SOS (must ship)

- One tap opens the SOS dialog: sends live location (browser Geolocation API) to trusted contacts via `sms:` / WhatsApp links.
- Shortcut that opens the dialer for the local emergency number (`tel:` link).
- **Quick exit** on every page hides the site instantly.
- Honest limit: a website cannot silently auto-call police. Build as an installable PWA; direct emergency-service integration is roadmap.

### Recover: Support Space

- **AI support guide (must ship):** empathetic first response, next steps, plain-language rights. Never replaces professionals, never gives legal or medical certainty. When it detects crisis language it shows hotline and SOS options **immediately**.
- **Counselor booking:** mock listings.
- **Community:** anonymous, moderated stories (mock data), so it doesn't become a harassment target.

### Extras (if time allows)

- **Evidence Vault:** upload screenshots, auto-add timestamps and links, export a PDF report for police or platforms. Data in `localStorage`.
- **Report Helper:** generates takedown requests tailored to each platform.
- **Message Shield:** AI flags abusive messages so the user doesn't have to read them all. (Not in the 2-day plan.)
- **Awareness / Learn modules:** digital safety, consent, bystander action. (Not in the 2-day plan.)

### Cut list

If time runs short, cut in this order: Community → Report Helper → counselor booking → PDF export.
**Never cut Image Shield, SOS or the AI chat.**

## Site structure

- **Home:** hero, SOS button, three feature cards
- **Protect:** Image Shield, Evidence Vault, Report Helper
- **Get help:** AI chat, counselors, hotline
- **Community:** anonymous stories
- **Global:** header with navigation and Quick exit; SOS dialog

## Two-day plan

**Day 1: core features**
- Morning: Next.js + Tailwind project, layout, navigation, Quick exit. Deploy to Vercel immediately.
- Late morning: Home page and SOS dialog (real `sms:` / `tel:` links plus Geolocation).
- Afternoon: Image Shield. Hashing in `lib/phash.ts`; test with resized and cropped images.
- Evening: AI chat through `/api/chat` with a carefully written safety system prompt.

**Day 2: finish and pitch**
- Morning: Evidence Vault (`localStorage` + basic PDF export); Help and Community pages with mock data.
- Afternoon: mobile polish, empty states, accessibility, demo script, full run-through on a phone.
- Evening: slides (problem, solution, demo, privacy, roadmap) and two rehearsals.

## What to vibe-code vs. write/review by hand

- **Vibe-code:** page layouts, cards, Tailwind styling, mock data, PDF export, form components, README.
- **Write or review carefully:** hashing and matching logic, the AI system prompt and its safety behavior, the SOS flow. Judges will probe these, and generated code can fail quietly there.

## Pitch angles

- Privacy by design: images never leave the device.
- Full journey: help before, during and after harm.
- Honest limits and roadmap: platform partnerships, legal integration, human moderation.
- Ethics and safety: moderation, anti-abuse safeguards, crisis escalation.

## Design system

Personality: calm, trustworthy, warm. Plum for trust, coral-pink **only** for urgency, teal for safe states.

| Role | Light | Dark |
|---|---|---|
| Background | `#FAF6FB` | `#171120` |
| Surface | `#FFFFFF` | `#221A2E` |
| Text | `#2A1D33` | `#F3ECF8` |
| Muted text | `#6F6279` | `#A99BB8` |
| Accent (plum) | `#6D3FA0` | `#B98CF0` |
| Soft tint | `#EFE5F7` | `#2D2240` |
| SOS / danger | `#D6336C` | `#FF5C93` |
| Safe / success | **`#1B7A62`** | `#4CD3AE` |
| Border | `#E4D8EC` | `#3A2D4D` |

Safe/success light is `#1B7A62`, not the plan doc's `#1F8A70`: the darker teal passes text-contrast checks (decided in the planning chat).

- Typography: system sans-serif stack, 16px body, 20px section titles, fluid hero heading 26–38px.
- Spacing and shape: 8px grid, 14px card radius, 10px button radius, pill tags.
- Components: SOS button, SOS dialog, buttons (primary, soft, ghost), cards, tags, chat bubbles, file upload, result banners (blocked, allowed), story cards, counselor cards, quick exit.

## Mockups

- `docs/mockups/safecircle-ui-mockup.html`: design-system board plus Home and Protect screens. Open it in a browser.
- An earlier plain-HTML mockup (Home, Protect, Get help, Community, with a **working** in-browser pHash demo) is a Claude artifact in Berni's account; it is not in this repo. Ask Berni for its HTML if you need the Get help / Community views or the original hashing code.

## Open questions

- Which country is the demo for? (Decides the emergency number, hotlines and laws shown.)
- Team roles: who owns which page.
- Which AI provider and model the `/api/chat` route uses.
