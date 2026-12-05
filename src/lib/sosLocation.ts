// One fresh foreground location fix for SOS (D11, D28). Never uses a last-known or stale
// position (D14), never stores the result, and ignores late results after a timeout.
import * as Location from "expo-location";
import { isFreshFix, type Coordinates } from "@/lib/sos";

export const LOCATION_TIMEOUT_MS = 15_000;

export type LocationFix =
  | { status: "ok"; coords: Coordinates }
  | { status: "failed"; reason: "denied" | "unavailable" | "timeout" };

export type PendingFix = { promise: Promise<LocationFix>; cancel: () => void };

export type LocationAccess = "granted" | "can-ask" | "blocked";

export async function getLocationAccess(): Promise<LocationAccess> {
  const permission = await Location.getForegroundPermissionsAsync();
  if (permission.granted) return "granted";
  return permission.canAskAgain ? "can-ask" : "blocked";
}

export async function requestLocationAccess(): Promise<LocationAccess> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.granted) return "granted";
  return permission.canAskAgain ? "can-ask" : "blocked";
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
      let access = await getLocationAccess();
      if (access === "can-ask" && allowPrompt) access = await requestLocationAccess();
      if (access !== "granted") return finish({ status: "failed", reason: "denied" });
      if (settled) return;
      timer = setTimeout(() => finish({ status: "failed", reason: "timeout" }), LOCATION_TIMEOUT_MS);
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      if (!isFreshFix(position.timestamp, Date.now())) {
        return finish({ status: "failed", reason: "unavailable" });
      }
      finish({
        status: "ok",
        coords: { latitude: position.coords.latitude, longitude: position.coords.longitude },
      });
    } catch {
      finish({ status: "failed", reason: "unavailable" });
    }
  })();

  return { promise, cancel: () => finish({ status: "failed", reason: "unavailable" }) };
}
