import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import {
  addItem,
  EMPTY_INDEX,
  evidenceExtension,
  newEvidenceId,
  parseIndex,
  removeItem,
  serializeIndex,
  sortNewestFirst,
  type EvidenceIndex,
  type EvidenceItem,
} from "./evidenceIndex";

/**
 * Device side of the Evidence Vault (TD3, D16, D17). Screenshots are copied
 * into an app-private folder with generated names; a versioned JSON index
 * lists them. Nothing here uploads, shares or logs evidence or links.
 */

const FOLDER = "safecircle-evidence";
const INDEX_FILE = "index.v1.json";
const INDEX_TEMP = "index.v1.json.tmp";

export type VaultEntry = EvidenceItem & {
  /** file:// URI of the saved screenshot. */
  uri: string;
  /** False when the record exists but its image file is missing. */
  available: boolean;
};

export type PickedScreenshot = { uri: string; mimeType?: string | null };

function vaultDir() {
  return new Directory(Paths.document, FOLDER);
}

function ensureVaultDir() {
  vaultDir().create({ intermediates: true, idempotent: true });
}

// All index reads-for-write and writes go through one queue (serialized).
let queue: Promise<unknown> = Promise.resolve();
function serialize<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

/**
 * Reads the index. A missing index means an empty vault. If only the temp
 * file exists (a write was interrupted between steps), it is used. Throws on
 * anything unreadable so nothing is overwritten.
 */
async function readIndex(): Promise<EvidenceIndex> {
  const dir = vaultDir();
  if (!dir.exists) return EMPTY_INDEX;
  const index = new File(dir, INDEX_FILE);
  if (index.exists) return parseIndex(await index.text());
  const temp = new File(dir, INDEX_TEMP);
  if (temp.exists) return parseIndex(await temp.text());
  return EMPTY_INDEX;
}

/** Writes to a temp file first, then moves it over the index. */
async function writeIndex(next: EvidenceIndex) {
  ensureVaultDir();
  const dir = vaultDir();
  const temp = new File(dir, INDEX_TEMP);
  if (temp.exists) temp.delete();
  temp.create();
  await temp.write(serializeIndex(next));
  await temp.move(new File(dir, INDEX_FILE), { overwrite: true });
}

function toEntry(item: EvidenceItem): VaultEntry {
  const file = new File(vaultDir(), item.fileName);
  return { ...item, uri: file.uri, available: file.exists };
}

/** Saved items, newest first. Throws if the index cannot be read. */
export async function loadVault(): Promise<VaultEntry[]> {
  const index = await serialize(readIndex);
  return sortNewestFirst(index.items.map(toEntry));
}

/** Opens the system photo picker for one image. Resolves null if cancelled. */
export async function pickScreenshot(): Promise<PickedScreenshot | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: false,
    allowsMultipleSelection: false,
    base64: false,
    exif: false,
    quality: 1,
  });
  if (result.canceled || result.assets.length === 0) return null;
  const asset = result.assets[0];
  return { uri: asset.uri, mimeType: asset.mimeType };
}

/** Deletes the picker's temporary copy, only if it is in this app's cache. */
export function discardPicked(picked: PickedScreenshot | null) {
  if (!picked) return;
  try {
    if (!picked.uri.startsWith(Paths.cache.uri)) return;
    const file = new File(picked.uri);
    if (file.exists) file.delete();
  } catch {
    // Best effort; the OS also clears the cache. Never log the URI.
  }
}

/**
 * Copies the picked screenshot into the vault, then records it. If recording
 * fails, only the newly copied file is removed and the error is rethrown.
 */
export function addEvidence(picked: PickedScreenshot, sourceLink?: string): Promise<VaultEntry> {
  return serialize(async () => {
    const index = await readIndex(); // Throws if unreadable: never overwrite it.
    const id = newEvidenceId();
    const item: EvidenceItem = {
      id,
      fileName: `${id}.${evidenceExtension(picked.uri, picked.mimeType)}`,
      capturedAt: new Date().toISOString(),
      ...(sourceLink ? { sourceLink } : {}),
    };
    const next = addItem(index, item);
    ensureVaultDir();
    const destination = new File(vaultDir(), item.fileName);
    await new File(picked.uri).copy(destination);
    try {
      await writeIndex(next);
    } catch (error) {
      try {
        if (destination.exists) destination.delete();
      } catch {
        // The orphan file stays private to the app; the save is still reported as failed.
      }
      throw error;
    }
    return toEntry(item);
  });
}

/**
 * Deletes one item after the user confirmed. The image file goes first, so a
 * failure can never leave a "deleted" screenshot behind; if the index update
 * then fails, the record shows as unavailable and can be deleted again.
 */
export function deleteEvidence(id: string): Promise<void> {
  return serialize(async () => {
    const index = await readIndex();
    const item = index.items.find((candidate) => candidate.id === id);
    if (!item) return;
    const file = new File(vaultDir(), item.fileName);
    if (file.exists) file.delete();
    await writeIndex(removeItem(index, id));
  });
}

/** Removes every saved screenshot and the index, after the user confirmed. */
export function clearVault(): Promise<void> {
  return serialize(async () => {
    await readIndex(); // Refuse to clear what we cannot read.
    const dir = vaultDir();
    if (dir.exists) dir.delete();
  });
}

/** One entry by id, for the review screen. Null if it no longer exists. */
export async function findEvidence(id: string): Promise<VaultEntry | null> {
  const entries = await loadVault();
  return entries.find((entry) => entry.id === id) ?? null;
}
