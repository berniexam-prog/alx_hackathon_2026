# 004 — Evidence Vault

**Status:** PLANNED — backup handling must be verified before evidence storage ships.  
**Approved visual baseline:** [mobile mockup](../../mockups/safecircle-mobile-mockup.html).  
**Sources:** [product spec](../../product-specs/safecircle.md), [technical design](../safecircle-mobile-technical-design.md), [decision record](../safecircle-mobile-decision-record.md).

## Goal and scope

Save, review, and delete screenshot evidence and a small metadata index on the device.

**Locked decisions:** D16–D18. Evidence stays until explicit user deletion, has no automatic expiry, and PDF export is deferred.

**Change:** implement app-private file storage, generated filenames, a namespaced/versioned JSON index, add/review/delete/clear flows, and explicit storage errors.

**Do not change:** no upload, sharing, real personal data in samples, automatic expiry, or silent deletion on an unreadable index.

**Expected files:** `src/components/EvidenceVault.tsx`, `src/lib/evidenceStore.ts`, persistence tests, Expo FileSystem dependencies, and a CNG config plugin only if needed and verified.

## Authority gates

- Verify backup-exclusion behavior on iOS and Android before claiming evidence is excluded.
- If exclusion cannot be guaranteed on a platform, show the D17 disclosure and obtain owner/team approval for its exact placement/copy before shipping.
- Keep evidence bytes and source metadata out of logs and analytics; never delete existing evidence during index recovery.

## Acceptance criteria and tests

- Add, persist across restart, review, delete one item, and clear the vault.
- Preserve items until explicit deletion; generate opaque filenames and version the metadata index.
- Surface storage-full, copy, read, write, and recovery failures without success-shaped fallbacks.
- Test interrupted writes, missing files, app update/index-version behavior, backup settings, and device removal/loss disclosure.
- Verify on physical iOS and Android devices; no generated native folders are hand-edited.

## Dependencies and open points

- Depends on task 001.
- Per-platform backup exclusion and the required disclosure remain a pre-ship gate.
