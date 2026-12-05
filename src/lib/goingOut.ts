// Pure Going out logic (D34, D35, D39). No React Native imports, so it is unit-tested with Node.
import { googleMapsUrl, type Coordinates } from "./sos";

export type ReminderWording = "neutral" | "direct";

/** Check-in delay choices offered to the user, in minutes. */
export const CHECK_IN_CHOICES_MIN = [30, 60, 120, 180] as const;
export const DEFAULT_CHECK_IN_MIN = 60;

/** First reminder at the check-in time, then again every 10 minutes (D34: remind again, never alert). */
export const REMINDER_OFFSETS_MIN = [0, 10, 20, 30] as const;

export const MAX_NOTE_LENGTH = 80;

export function checkInChoiceLabel(minutes: number): string {
  return minutes < 60 ? `${minutes} min` : minutes === 60 ? "1 hour" : `${minutes / 60} hours`;
}

/** 24-hour "HH:MM", as in D35's example "I'll check in by 22:00". */
export function formatCheckInTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** D35; without location (D15 fallback) the D43 wording says the location isn't available. */
export function buildGoingOutMessage(note: string, coords: Coordinates | null, checkInAt: Date): string {
  const time = formatCheckInTime(checkInAt);
  const place = note.trim();
  return coords
    ? `I'm heading to ${place}. My location: ${googleMapsUrl(coords)}. I'll check in by ${time}.`
    : `I'm heading to ${place}. My location isn't available. I'll check in by ${time}.`;
}

/** D39: neutral by default; the direct wording only when she chooses it. */
export function reminderContent(wording: ReminderWording, checkInAt: Date): { title: string; body: string } {
  return wording === "direct"
    ? { title: "Are you safe?", body: `You planned to check in by ${formatCheckInTime(checkInAt)}.` }
    : { title: "Reminder", body: "Tap to check in." };
}

export function reminderTimes(checkInAt: Date): Date[] {
  return REMINDER_OFFSETS_MIN.map((offset) => new Date(checkInAt.getTime() + offset * 60_000));
}

export function validateNote(note: string): string | null {
  const trimmed = note.trim();
  if (!trimmed) return "Write where you are going.";
  if (trimmed.length > MAX_NOTE_LENGTH) return `Keep it under ${MAX_NOTE_LENGTH} characters.`;
  return null;
}

// Stored trip: only what is needed to remind her and to send the all-clear. The note and the
// location are not stored.
export type ActiveTrip = { checkInAt: number; contactIds: string[]; notificationIds: string[] };

export const TRIP_FILE_VERSION = 1;

export class GoingOutFileError extends Error {}

export function serializeTrip(trip: ActiveTrip): string {
  return JSON.stringify({ version: TRIP_FILE_VERSION, ...trip });
}

export function parseTrip(text: string): ActiveTrip {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new GoingOutFileError("Trip file is not valid JSON.");
  }
  const { version, checkInAt, contactIds, notificationIds } = (data ?? {}) as Record<string, unknown>;
  const isStringArray = (value: unknown): value is string[] =>
    Array.isArray(value) && value.every((item) => typeof item === "string");
  if (
    version !== TRIP_FILE_VERSION ||
    typeof checkInAt !== "number" ||
    !Number.isFinite(checkInAt) ||
    !isStringArray(contactIds) ||
    !isStringArray(notificationIds)
  ) {
    throw new GoingOutFileError("Unexpected trip file.");
  }
  return { checkInAt, contactIds, notificationIds };
}

export const SETTINGS_FILE_VERSION = 1;

export function serializeWording(wording: ReminderWording): string {
  return JSON.stringify({ version: SETTINGS_FILE_VERSION, reminderWording: wording });
}

/** Settings fall back to the neutral default (D39) if unreadable; nothing sensitive is lost. */
export function parseWording(text: string): ReminderWording {
  try {
    const data = JSON.parse(text) as Record<string, unknown>;
    return data.version === SETTINGS_FILE_VERSION && data.reminderWording === "direct" ? "direct" : "neutral";
  } catch {
    return "neutral";
  }
}
