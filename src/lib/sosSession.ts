// Hands the location fix started during the 2-second hold to the SOS screen (spec: the fix is
// taken while the hold runs). Only lives in memory; discarded if the hold is released early.
import { startLocationFix, type PendingFix } from "@/lib/sosLocation";

const MAX_HANDOFF_AGE_MS = 5_000;

let pending: { fix: PendingFix; startedAt: number } | null = null;

export function beginHoldFix(): void {
  discardHoldFix();
  pending = { fix: startLocationFix(false), startedAt: Date.now() };
}

export function discardHoldFix(): void {
  pending?.fix.cancel();
  pending = null;
}

/** Returns the fix started during the hold, or a new one (which may prompt for permission). */
export function takeFixForSos(): PendingFix {
  const current = pending;
  pending = null;
  if (current && Date.now() - current.startedAt <= MAX_HANDOFF_AGE_MS) {
    // A hold-time fix that failed only because permission wasn't granted yet gets a second
    // chance with a prompt (D28: ask again at SOS time).
    let cancelled = false;
    let retry: PendingFix | null = null;
    const promise = current.fix.promise.then((fix) => {
      if (!cancelled && fix.status === "failed" && fix.reason === "denied") {
        retry = startLocationFix(true);
        return retry.promise;
      }
      return fix;
    });
    return {
      promise,
      cancel: () => {
        cancelled = true;
        current.fix.cancel();
        retry?.cancel();
      },
    };
  }
  current?.fix.cancel();
  return startLocationFix(true);
}
