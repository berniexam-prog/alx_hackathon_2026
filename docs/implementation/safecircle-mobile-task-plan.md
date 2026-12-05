# SafeCircle mobile — task sequence and readiness

**Status:** Task 001 is implemented pending physical-device acceptance; Task 005 is in progress. The owner approved the clickable mockup on 2026-12-04.
**Approved visual baseline:** [clickable mobile mockup](../mockups/safecircle-mobile-mockup.html).  
**Sources:** [product spec](../product-specs/safecircle.md), [architecture](../architecture/01-mobile-app.md), [decision record](./safecircle-mobile-decision-record.md), and [technical design](./safecircle-mobile-technical-design.md).

## Task order

|Order|Task|Depends on|Gate|
|---|---|---|---|
|001|[App shell and Quick exit](./tasks/001-app-shell-quick-exit.md)|None|Permanent project rules and scaffold configuration reconciled to the approved Expo plan.|
|002|[SOS, Going out and home-screen widget](./tasks/002-sos-emergency-handoff.md)|001|D26–D41 locked 2026-12-05; police 991 recorded (D38). iOS widget waits for an Apple developer account (D41).|
|003|[Image Shield](./tasks/003-image-shield.md)|001|Native pixel-decoder spike and fixtures must prove the required match behavior without false-blocking the unrelated image.|
|004|[Evidence Vault](./tasks/004-evidence-vault.md)|001|Verify backup-exclusion options on iOS/Android and disclose any limitation before storage ships.|
|005|[Report Helper and support directory](./tasks/005-report-helper-support-directory.md)|001|Use fictional counselor data; verified hotline details are separately gated by 002 readiness.|
|008|[Support directory](./tasks/008-support-directory.md)|005|D46–D52 locked 2026-12-05 (D52 supersedes D50). Hamza approves each entry and the copy before code; build after `main` is up to date.|
|007|[Consent Shield concept preview](./tasks/007-consent-shield-preview.md)|003|Screens and copy approved by Hamza before code; lowest priority, first to cut (**D45**).|
|006|[AI companion integration](./tasks/006-ai-companion-integration.md)|001|Blocked on teammate-owned API and UX/safety handoff (**D20**); AI behavior remains teammate-owned.|

Tasks 002–005 can be scheduled independently after 001, subject to their own gates. Task 006 additionally depends on the Help integration boundary being agreed with the AI teammates.

## Needed from the owner/team before dependent code

|Needed item|Needed for|Status / handling|
|---|---|---|
|Authoritative Ethiopia emergency number and hotline source, exact labels, and team approval|002; hotline display in 005; crisis tests in 006|Owner reports team approval, but the exact public number/label/source is not available in this session. Keep dependent display/dial behavior blocked; do not guess.|
|AI teammate handoff: agreed endpoint/contract, authentication boundary, request/response and error examples, timeout behavior, crisis UX/copy, and shared test fixtures|006|Pending. Do not send API keys or credentials in chat or bundle provider secrets in the app.|
|Physical iOS and Android devices (or an agreed device-test session) for SOS, location, Quick exit, backup, and native integration checks|001–006|Owner confirmed both platforms are available; browser mockup checks do not replace device tests.|

No separate mobile account, backend database, public domain, or client-side AI key is required by this plan. Build/signing accounts and deployment settings are outside this planning scope and require separate approval.

## Global implementation gates

- Create/maintain the feature task doc before each implementation task; re-read decisions and current code before starting it.
- Keep each task on its own feature branch; do not push, open a PR, change deployment settings, or merge without the relevant go-ahead.
- Do not hand-edit generated `ios/` or `android/` folders.
- Before the first app task, reconcile `CLAUDE.md`, README, Expo configuration, and validation commands with the approved native target; this migration is now recorded.
- Run Expo Doctor, lint, typecheck, and native build checks after code exists. Complete the real-device acceptance tests listed in each task before calling it done.
