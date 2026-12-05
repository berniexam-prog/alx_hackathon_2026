// Pure SOS logic: message text, links, contact validation and the saved-contacts file format.
// No React Native imports, so it can be unit-tested with plain Node (tests/sos.test.cjs).

export const MAX_SOS_CONTACTS = 5; // D26
export const POLICE_NUMBER = "991"; // D38
export const SOS_HOLD_MS = 2000; // D27

// D35 / D13 message text.
export const SOS_MESSAGE_NO_LOCATION = "I need help. Please contact me.";
export const ALL_CLEAR_MESSAGE = "I'm safe now. Thank you.";

// D15 notice and action, exact text.
export const LOCATION_FAILURE_NOTICE = "We couldn’t add your location. You can continue without it.";
export const CONTINUE_WITHOUT_LOCATION = "Continue without location";

// D24 disclosure.
export const MAPS_DISCLOSURE =
  "Your SOS message includes a Google Maps link to where you are. Google receives that location when someone opens the link.";

export const POLICE_NEAR_YOU_URL = "https://www.google.com/maps/search/?api=1&query=police";

export type Coordinates = { latitude: number; longitude: number };

export type SosContact = { id: string; name: string; phone: string };

export function googleMapsUrl({ latitude, longitude }: Coordinates): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
}

export function buildSosMessage(coords: Coordinates | null): string {
  return coords ? `I need help. My current location: ${googleMapsUrl(coords)}` : SOS_MESSAGE_NO_LOCATION;
}

export function policeDialUrl(): string {
  return `tel:${POLICE_NUMBER}`;
}

/** A location fix older than this is treated as stale and never used (D14). */
export const MAX_FIX_AGE_MS = 60_000;

export function isFreshFix(fixTimestampMs: number, nowMs: number, maxAgeMs = MAX_FIX_AGE_MS): boolean {
  return Number.isFinite(fixTimestampMs) && nowMs - fixTimestampMs <= maxAgeMs && fixTimestampMs - nowMs <= maxAgeMs;
}

/** Strips formatting; returns null unless the result is an optional "+" followed by 7–15 digits. */
export function normalizePhone(input: string): string | null {
  const trimmed = input.trim();
  const cleaned = trimmed.replace(/[\s\-().]/g, "");
  return /^\+?\d{7,15}$/.test(cleaned) ? cleaned : null;
}

/**
 * International digits for wa.me links. Ethiopia is the only demo country (D4), so a local
 * 10-digit number starting with 0 becomes 251 + the rest. Returns null if it can't be converted.
 */
export function internationalDigits(phone: string): string | null {
  const normalized = normalizePhone(phone);
  if (!normalized) return null;
  if (normalized.startsWith("+")) return normalized.slice(1);
  if (normalized.startsWith("00")) return normalized.slice(2);
  if (normalized.startsWith("0") && normalized.length === 10) return `251${normalized.slice(1)}`;
  return null;
}

export function whatsappUrl(phone: string, message: string): string | null {
  const digits = internationalDigits(phone);
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}

export type ContactValidation =
  | { ok: true; contact: SosContact }
  | { ok: false; error: string };

export function validateContact(
  name: string,
  phone: string,
  existing: readonly SosContact[],
  id: string,
): ContactValidation {
  const trimmedName = name.trim();
  if (!trimmedName) return { ok: false, error: "Enter a name." };
  if (trimmedName.length > 60) return { ok: false, error: "Use a shorter name." };
  const normalized = normalizePhone(phone);
  if (!normalized) return { ok: false, error: "Enter a valid phone number." };
  const others = existing.filter((contact) => contact.id !== id);
  if (others.length >= MAX_SOS_CONTACTS) {
    return { ok: false, error: `You can save up to ${MAX_SOS_CONTACTS} contacts.` };
  }
  if (others.some((contact) => contact.phone === normalized)) {
    return { ok: false, error: "This number is already saved." };
  }
  return { ok: true, contact: { id, name: trimmedName, phone: normalized } };
}

// Saved-contacts file format (namespaced app-private storage, D26).
export const CONTACTS_FILE_VERSION = 1;

export class ContactsFileError extends Error {}

export function serializeContacts(contacts: readonly SosContact[]): string {
  return JSON.stringify({ version: CONTACTS_FILE_VERSION, contacts });
}

/** Throws ContactsFileError on anything unexpected; callers must never discard the file silently. */
export function parseContactsFile(text: string): SosContact[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ContactsFileError("Saved contacts file is not valid JSON.");
  }
  if (typeof data !== "object" || data === null) throw new ContactsFileError("Unexpected contacts file.");
  const { version, contacts } = data as { version?: unknown; contacts?: unknown };
  if (version !== CONTACTS_FILE_VERSION) throw new ContactsFileError("Unsupported contacts file version.");
  if (!Array.isArray(contacts) || contacts.length > MAX_SOS_CONTACTS) {
    throw new ContactsFileError("Unexpected contacts list.");
  }
  return contacts.map((item) => {
    const { id, name, phone } = (item ?? {}) as Record<string, unknown>;
    if (typeof id !== "string" || typeof name !== "string" || typeof phone !== "string" || !normalizePhone(phone)) {
      throw new ContactsFileError("Unexpected contact entry.");
    }
    return { id, name, phone };
  });
}
