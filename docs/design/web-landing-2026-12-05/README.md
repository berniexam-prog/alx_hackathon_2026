# Design log: website front page and app polish (2026-12-05)

Task: [010](../../implementation/tasks/010-web-landing-and-polish.md). Decisions: D54, D55, TD16.
Method: the `charles-unslop` design skill (LemonFace0309/charles-skills, CC BY 4.0, adapted from unslop by Damir Sokolovsky). Structure borrowed from the organisers' site (bruhenat.pro.et); their orange, charcoal, glows and gradients were not.

## Audit (live site before the change)

- **What tied it to the product:** only the name and feature names.
- **Layout:** no front page or About; judges landed in the Home tab. On desktop, the phone layout was stretched to the full window: 1,400 px buttons, screens 60–75 % empty. Home was five equal cards with letter tiles (IS, EV, RH, GO, ?). Immediate help stacked six full-width buttons, two of them solid pink. The web tabs sat 14 px below the header's centre line.
- **Copy:** tracked-capital eyebrows over every heading, mostly repeating the tab name.
- **Type and surfaces:** headings at 700–800; a card nested in a tinted panel; a border on every card.
- **Kept:** spec palette, plain tone, the "Concept preview" label, the "not verified, so not shown" hotline notice, the SOS flow.

## Direction

- **Product:** Mishigua helps women in Ethiopia protect their photos, get help fast during an incident and keep evidence afterwards, with everything kept on their own phone.
- **Character:** steady, private, warm.
- **World:** her own phone, held close, and the small circle of up to 5 people she trusts. Spec plum is the accent; pink is SOS only; green means "stays on your device" only.
- **Moment:** a live privacy proof. Pick a photo; Image Shield fingerprints it in the browser and shows the 64-bit hash as an 8 × 8 dot grid; pick a copy and see it match.
- **Signature:** the 8 × 8 dot grid: the fingerprint. It was also the logo mark (a fort gate) until Hamza's logo replaced it the same day (D55); it now appears only in the demo.
- **Concept:** every part of the site shows what stays on your phone. Rules out stock photos, sign-up forms, "trusted by" claims and decoration that isn't the product.

## System

Spec tokens only (`src/theme/tokens.ts`). Hairlines are text at 10 %. In dark mode, filled buttons take dark text (white on `#B98CF0` and `#FF5C93` is under 4.5:1). Platform system font; size carries the hierarchy (hero 38–60 px, the 24 % figure 104–192 px); weights 400–600. Radii: 12 controls, 20 cards, 24 demo card, 40 phone frame (31 inside, concentric). Spacing on a 4 px grid; sections 96 px apart on desktop, 72 on tablet. No entrance or scroll animation; 150 ms colour on hover, 0.97 scale on press.

## Facts on the page and their sources

- 24 %: EDHS 2024–25 summary report (Ethiopian Statistics Service), women aged 15–49, physical violence since age 15. The organisers' 8 % and 58 % were not used: the 8 % is partner sexual violence among ever-partnered women, and the 58 % was not found in a primary source.
- 991: national police (D38). 7711: EWLA toll-free legal-aid line (UNFPA Ethiopia, US State Department). EWLA's landline was not verifiable, so not shown.

## Verification

Captured at 360, 390, 768 and 1440 px, light and dark, with headless Chrome. Demo checked with drawn fixtures: resized + 3 % cropped copy matched (2 of 64 differ), unrelated image did not (30 of 64). No console errors.

## Open

- Team agreement on showing 7711 (D54). The app's Immediate help still says other hotlines are not verified; add 7711 there once agreed.
- Immediate help still has two solid pink buttons; one primary would read better. Not changed: SOS flow decisions (D31, D44) set it.
- The Respond screenshot is mostly empty space below the confirmation.
- Real phone browser and Safari not checked.
