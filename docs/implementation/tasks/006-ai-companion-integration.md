# 006 — AI companion integration

**Status:** PLANNED — blocked on teammate-owned handoff (**D20**).  
**Approved visual baseline:** [mobile mockup](../../mockups/safecircle-mobile-mockup.html).  
**Sources:** [product spec](../../product-specs/safecircle.md), [architecture](../../architecture/01-mobile-app.md), [technical design](../safecircle-mobile-technical-design.md), [decision record](../safecircle-mobile-decision-record.md).

## Goal and scope

Connect the native app to the AI companion owned by teammates, only after their integration and safety contract is agreed.

**Locked decisions:** D2 and D20. Teammates own the AI's prompt, UX, crisis behavior, API, and implementation. This task covers the mobile boundary only.

**Change:** implement the agreed request/response client, loading/error/offline states, and approved crisis presentation.

**Do not change:** no prompt authoring, legal/medical certainty, guessed endpoint or payload, client-bundled provider key, or altered crisis copy without human review by the AI owners.

**Expected files:** to be decided from the handoff; likely the Help route and a typed mobile client. Do not create the client before the contract exists.

## Authority gates

- AI teammates provide the endpoint/contract, auth boundary, success/error examples, timeout behavior, crisis UX/copy, and shared contract fixtures.
- Provider credentials remain server-side; never request or paste secrets in chat or commit them to the app.
- Hotline details must be verified before crisis UI displays them; the team reviews any prompt/copy change.

## Acceptance criteria and tests

- Mobile client matches the agreed contract fixtures for success and each error response.
- Loading, offline, timeout, unavailable, and crisis-language states are honest and actionable.
- Crisis language immediately surfaces approved hotline and SOS options; the AI makes no legal/medical certainty claims.
- Verify that no provider secret is present in app code, build output, or runtime requests from the device.
- Test the integration with the AI owners' fixtures and on both native platforms.

## Dependencies and open points

- Depends on task 001 and the team's D20 handoff.
- API contract, crisis copy, and hotline numbers remain external prerequisites.
