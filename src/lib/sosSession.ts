// The SOS screen starts a location fix as soon as it opens on the "Send SOS?" confirmation
// (D44), without a permission prompt, so no time is lost while she reads. It lives only in
// memory and is discarded if she cancels.
import { startLocationFix, type PendingFix } from "@/lib/sosLocation";

/** An early fix older than this when she confirms is replaced by a new one. */
const MAX_EARLY_FIX_AGE_MS = 30_000;

let pending: { fix: PendingFix; startedAt: number } | null = null;

export function beginEarlyFix(): void {
  discardEarlyFix();
  pending = { fix: startLocationFix(false), startedAt: Date.now() };
}

export function discardEarlyFix(): void {
  pending?.fix.cancel();
  pending = null;
}

/** Returns the early fix, or a new one (which may prompt for permission, D28). */
export function takeFixForSos(): PendingFix {
  const current = pending;
  pending = null;
  if (current && Date.now() - current.startedAt <= MAX_EARLY_FIX_AGE_MS) {
    // An early fix that failed only because permission wasn't granted yet gets a second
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
