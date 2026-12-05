// Active Going out trip and the reminder-wording setting (D34, D39), stored on the device only.
import { deleteStoreFile, readStoreFile, writeStoreFile } from "@/lib/localStore";
import {
  parseTrip,
  parseWording,
  serializeTrip,
  serializeWording,
  type ActiveTrip,
  type ReminderWording,
} from "@/lib/goingOut";

const TRIP_FILE = "going-out-trip.json";
const SETTINGS_FILE = "going-out-settings.json";

/** Parse errors propagate so the screen can say so instead of silently dropping a trip. */
export async function loadTrip(): Promise<ActiveTrip | null> {
  const text = await readStoreFile(TRIP_FILE);
  return text === null ? null : parseTrip(text);
}

export function saveTrip(trip: ActiveTrip): Promise<void> {
  return writeStoreFile(TRIP_FILE, serializeTrip(trip));
}

export function clearTrip(): Promise<void> {
  return deleteStoreFile(TRIP_FILE);
}

export async function loadWording(): Promise<ReminderWording> {
  try {
    const text = await readStoreFile(SETTINGS_FILE);
    return text === null ? "neutral" : parseWording(text);
  } catch {
    return "neutral";
  }
}

export function saveWording(wording: ReminderWording): Promise<void> {
  return writeStoreFile(SETTINGS_FILE, serializeWording(wording));
}
