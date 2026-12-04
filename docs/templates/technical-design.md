# [Feature] — Technical Design

**Status:** DRAFT / APPROVED (date). Written from a full read of the code every task touches.
**Authority:** business rules come from the architecture doc and the product spec. This document only decides **how**. Where the code forced a question about **what**, it is listed in §[Owner decisions], not decided here.

## 1. What the code read found

|#|Finding|Where|Consequence for the design|
|---|---|---|---|
|F1|[fact about the existing code]|`path/file.ts`|[what the design must do because of it]|

## 2. Data model (additive migration)
[New tables/columns/enums, constraints, indexes. What is computed instead of stored, and why.]

## 3. Contracts (APIs between parts / repos)
[Endpoints, request/response shapes, error codes. Versioning: additive changes only within a version. Contract fixtures for anything another repo consumes.]

## 4. Algorithms
[Precise rules: time/calendar math, matching, limits — each linked to the business rule it implements.]

## 5. Concurrency and idempotency
[Lock order, what's revalidated inside the lock, idempotency keys, replays, retries.]

## 6. Integration with existing code
[Every existing file each task touches, and the exact hook.]

## 7. Test plan (per task)
|Task|Must-have tests|
|---|---|

## 8. Owner decisions raised by the code
|#|Question|Why the code raised it|Recommendation|
|---|---|---|---|

## 9. Definition-of-done audit (gap audit)
|CLAUDE.md area|Covered by|Result (OK / gap found and fixed)|
|---|---|---|

### Accepted residual risks
- …
