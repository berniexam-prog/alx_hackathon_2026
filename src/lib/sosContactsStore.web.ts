// Web version: saved SOS contacts live in this browser's storage only (D26). Never uploaded.
import { deleteStoreFile, readStoreFile, writeStoreFile } from "@/lib/localStore";
import { parseContactsFile, serializeContacts, type SosContact } from "@/lib/sos";

const FILE_NAME = "sos-contacts.json";

export async function loadSosContacts(): Promise<SosContact[]> {
  const text = await readStoreFile(FILE_NAME);
  return text === null ? [] : parseContactsFile(text);
}

export function saveSosContacts(contacts: readonly SosContact[]): Promise<void> {
  return writeStoreFile(FILE_NAME, serializeContacts(contacts));
}

export function deleteSosContactsFile(): Promise<void> {
  return deleteStoreFile(FILE_NAME);
}

export function newContactId(): string {
  return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** No contact picker on the web, so there is no picker cache to clear. */
export function clearPickerCache(): void {}
