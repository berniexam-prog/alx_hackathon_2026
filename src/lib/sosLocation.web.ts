// Web version: one fresh browser geolocation fix for SOS (D11, D28). maximumAge 0 means no
// cached position (D14); the result is never stored; late results after a timeout are ignored.
import { isFreshFix, type Coordinates } from "@/lib/sos";

export const LOCATION_TIMEOUT_MS = 15_000;

export type LocationFix =
  | { status: "ok"; coords: Coordinates }
  | { status: "failed"; reason: "denied" | "unavailable" | "timeout" };

export type PendingFix = { promise: Promise<LocationFix>; cancel: () => void };

export type LocationAccess = "granted" | "can-ask" | "blocked";

export async function getLocationAccess(): Promise<LocationAccess> {
  if (!("geolocation" in navigator)) return "blocked";
  try {
    const status = await navigator.permissions.query({ name: "geolocation" });
    if (status.state === "granted") return "granted";
    return status.state === "denied" ? "blocked" : "can-ask";
  } catch {
    return "can-ask"; // Permissions API missing (older Safari): the browser asks on first use.
  }
}

function currentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: LOCATION_TIMEOUT_MS,
    }),
  );
}

export async function requestLocationAccess(): Promise<LocationAccess> {
  if (!("geolocation" in navigator)) return "blocked";
  try {
    await currentPosition(); // Triggers the browser's prompt; the position is discarded.
    return "granted";
  } catch (error) {
    const denied = (error as GeolocationPositionError)?.code === 1;
    return denied ? "blocked" : getLocationAccess();
  }
}

/** allowPrompt: false while the SOS button is still being held (no dialog mid-press). */
export function startLocationFix(allowPrompt: boolean): PendingFix {
  let settled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let resolveOuter: (fix: LocationFix) => void = () => undefined;

  const finish = (fix: LocationFix) => {
    if (settled) return;
    settled = true;
    if (timer) clearTimeout(timer);
    resolveOuter(fix);
  };

  const promise = new Promise<LocationFix>((resolve) => {
    resolveOuter = resolve;
  });

  (async () => {
    try {
      const access = await getLocationAccess();
      if (access === "blocked" || (access === "can-ask" && !allowPrompt)) {
        return finish({ status: "failed", reason: "denied" });
      }
      if (settled) return;
      timer = setTimeout(() => finish({ status: "failed", reason: "timeout" }), LOCATION_TIMEOUT_MS);
      const position = await currentPosition();
      if (!isFreshFix(position.timestamp, Date.now())) {
        return finish({ status: "failed", reason: "unavailable" });
      }
      finish({
        status: "ok",
        coords: { latitude: position.coords.latitude, longitude: position.coords.longitude },
      });
    } catch (error) {
      const denied = (error as GeolocationPositionError)?.code === 1;
      finish({ status: "failed", reason: denied ? "denied" : "unavailable" });
    }
  })();

  return { promise, cancel: () => finish({ status: "failed", reason: "unavailable" }) };
}
