// Saved SOS contacts (D26): one small versioned JSON file in app-private storage, namespaced
// under "safecircle". Never uploaded or logged. Writes are serialized and atomic (temp + move).
import { Directory, File, Paths } from "expo-file-system";
import { parseContactsFile, serializeContacts, type SosContact } from "@/lib/sos";

const FILE_NAME = "sos-contacts.json";

function storageDirectory() {
  return new Directory(Paths.document, "safecircle");
}

export async function loadSosContacts(): Promise<SosContact[]> {
  const file = new File(storageDirectory(), FILE_NAME);
  if (!file.exists) return [];
  // Parse errors propagate: the caller shows an error and must not overwrite the file silently.
  return parseContactsFile(await file.text());
}

let writeQueue: Promise<void> = Promise.resolve();

export function saveSosContacts(contacts: readonly SosContact[]): Promise<void> {
  const run = writeQueue.then(async () => {
    const directory = storageDirectory();
    directory.create({ intermediates: true, idempotent: true });
    const temp = new File(directory, `${FILE_NAME}.tmp`);
    if (temp.exists) temp.delete();
    temp.create();
    await temp.write(serializeContacts(contacts));
    temp.moveSync(new File(directory, FILE_NAME), { overwrite: true });
  });
  // Keep the queue alive after a failure; the caller still receives the error.
  writeQueue = run.catch(() => undefined);
  return run;
}

/** Explicit, user-confirmed reset used only when the saved file can't be read. */
export function deleteSosContactsFile(): Promise<void> {
  const run = writeQueue.then(() => {
    const file = new File(storageDirectory(), FILE_NAME);
    if (file.exists) file.delete();
  });
  writeQueue = run.catch(() => undefined);
  return run;
}

export function newContactId(): string {
  return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * The iOS contact picker can copy the chosen contact's photo into the app cache.
 * Remove it straight away so no third-party data stays on the device.
 */
export function clearPickerCache(): void {
  try {
    const directory = new Directory(Paths.cache, "Contacts");
    if (directory.exists) directory.delete();
  } catch {
    // Best effort; the cache folder is also cleared by the OS.
  }
}
