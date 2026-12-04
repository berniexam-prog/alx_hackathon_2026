# 005 — Report Helper and support directory

**Status:** PLANNED — no code changes yet.  
**Approved visual baseline:** [mobile mockup](../../mockups/safecircle-mobile-mockup.html).  
**Sources:** [product spec](../../product-specs/safecircle.md), [technical design](../safecircle-mobile-technical-design.md), [decision record](../safecircle-mobile-decision-record.md).

## Goal and scope

Implement the TikTok Report Helper and static counselor/support listings in Help.

**Locked decisions:** D19, D21–D23. TikTok only; the user reviews and copies the approved template; inputs clear on leaving; counselor listings are mock data.

**Change:** create the editable report draft, user-triggered clipboard action, fictional counselor data, and honest pending/empty/error states for unverified support details.

**Do not change:** no submission to TikTok, legal claims, personal details by default, real counselor contact data, booking flow, or unverified hotline numbers.

**Expected files:** `src/components/ReportHelper.tsx`, `src/data/counselors.ts`, Help/Protect routes, and focused tests.

## Authority gates

- Use the exact D22 text; only copy after an explicit user action.
- Do not display hotline or emergency details until authoritative Ethiopia sources and labels are approved.
- Keep mock counselor details fictional and clearly labeled as demo listings.

## Acceptance criteria and tests

- Template matches D22 and updates from the link/reason inputs without sending a network request.
- Inputs are cleared when the user leaves the screen; clipboard errors are surfaced and success is shown only after a successful operation.
- Counselor listings are static, fictional, and do not imply booking or real service availability.
- Empty, loading (where used), error, and mobile layouts match the approved mockup; verify on iOS and Android.

## Dependencies and open points

- Depends on task 001.
- Verified hotline details are shared with task 002 and remain a separate precondition for displaying them.
