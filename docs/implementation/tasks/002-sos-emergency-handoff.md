# 002 — SOS and emergency handoff

**Status:** PLANNED — owner reports team approval; blocked until exact Ethiopia emergency information and its source are available.  
**Approved visual baseline:** [mobile mockup](../../mockups/safecircle-mobile-mockup.html).  
**Sources:** [product spec](../../product-specs/safecircle.md), [technical design](../safecircle-mobile-technical-design.md), [decision record](../safecircle-mobile-decision-record.md).

## Goal and scope

Build the global SOS flow: transient contact number, explicit SMS/WhatsApp choice, opt-in one-time location, editable OS composer handoff, and emergency dialer shortcut.

**Locked decisions:** D4, D8–D15, D24. Use the approved D13 templates; disclose that Google receives coordinates when an opted-in Maps link is opened.

**Do not change:** no contacts permission, saved phone number, background tracking, stale location fallback, silent sending/calling, or automatic channel switching.

**Expected files:** global SOS component/route, `src/lib/sos.ts`, location/link integrations, emergency resource data, and focused tests.

## Authority gates

- Owner reports team approval, but the exact number, label, and authoritative source are not available in this session. Record them before any number is shown or dialed.
- Keep the number, message, and location transient; never log them.
- Request foreground location only after the user opts in; do not store or reuse the snapshot.
- Do not claim delivery, a connected call, or a successful handoff beyond what the OS reports.

## Acceptance criteria and tests

- Each SOS starts with location off and no channel selected; the user explicitly chooses a channel.
- The user enters a contact number each time; it is not saved and contacts access is not requested.
- Location permission is requested only after opt-in; show a fresh preview and Google Maps disclosure before handoff.
- Denied/unavailable/timed-out location shows the exact D15 message and continues without location; stale coordinates are never used.
- SMS/WhatsApp and dialer open only after explicit user action; unavailable apps produce an error and never silently switch.
- On physical iOS and Android, verify permission denial, timeout, cancellation, composer editing, Android unknown SMS status, and that no stale contact/location remains.

## Dependencies and open points

- Depends on task 001 and team-approved emergency/hotline details.
- Test each handoff on real iOS and Android devices; browser prototype results are not sufficient.
