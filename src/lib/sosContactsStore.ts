// Saved SOS contacts (D26): one small versioned JSON file in app-private storage. Never uploaded
// or logged. An unreadable file is never overwritten silently (TD6).
import { Directory, Paths } from "expo-file-system";
import { deleteStoreFile, readStoreFile, writeStoreFile } from "@/lib/localStore";
import { parseContactsFile, serializeContacts, type SosContact } from "@/lib/sos";

const FILE_NAME = "sos-contacts.json";

export async function loadSosContacts(): Promise<SosContact[]> {
  const text = await readStoreFile(FILE_NAME);
  // Parse errors propagate: the caller shows an error and must not overwrite the file.
  return text === null ? [] : parseContactsFile(text);
}

export function saveSosContacts(contacts: readonly SosContact[]): Promise<void> {
  return writeStoreFile(FILE_NAME, serializeContacts(contacts));
}

/** Explicit, user-confirmed reset used only when the saved file can't be read. */
export function deleteSosContactsFile(): Promise<void> {
  return deleteStoreFile(FILE_NAME);
}

export function newContactId(): string {
  return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * The iOS contact picker can copy the chosen contact's photo into the app cache.
 * Remove it straight away so no third-party data stays on the device (TD9).
 */
export function clearPickerCache(): void {
  try {
    const directory = new Directory(Paths.cache, "Contacts");
    if (directory.exists) directory.delete();
  } catch {
    // Best effort; the cache folder is also cleared by the OS.
  }
}
