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
 * Web version of the Evidence Vault (D16, D17): screenshots and the versioned index live in
 * this browser's IndexedDB, on this device only. Nothing is uploaded, shared or logged.
 * Clearing the browser's site data deletes them.
 */

const DB_NAME = "safecircle-evidence";
const STORE = "files";
const INDEX_KEY = "index.v1.json";

export type VaultEntry = EvidenceItem & {
  /** data: URI of the saved screenshot. */
  uri: string;
  /** False when the record exists but its image is missing. */
  available: boolean;
};

export type PickedScreenshot = { uri: string; mimeType?: string | null };

let dbPromise: Promise<IDBDatabase> | null = null;
function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

const getValue = (key: string) => run<string | undefined>("readonly", (store) => store.get(key));
const putValue = (key: string, value: string) => run("readwrite", (store) => store.put(value, key));
const deleteValue = (key: string) => run("readwrite", (store) => store.delete(key));

let queue: Promise<unknown> = Promise.resolve();
function serialize<T>(task: () => Promise<T>): Promise<T> {
  const next = queue.then(task, task);
  queue = next.catch(() => undefined);
  return next;
}

async function readIndex(): Promise<EvidenceIndex> {
  const text = await getValue(INDEX_KEY);
  return text === undefined ? EMPTY_INDEX : parseIndex(text);
}

async function toEntry(item: EvidenceItem): Promise<VaultEntry> {
  const data = await getValue(item.fileName);
  return { ...item, uri: data ?? "", available: data !== undefined };
}

export async function loadVault(): Promise<VaultEntry[]> {
  const index = await serialize(readIndex);
  return sortNewestFirst(await Promise.all(index.items.map(toEntry)));
}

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

export function discardPicked(picked: PickedScreenshot | null) {
  if (picked?.uri.startsWith("blob:")) URL.revokeObjectURL(picked.uri);
}

async function toDataUri(uri: string): Promise<string> {
  if (uri.startsWith("data:")) return uri;
  const blob = await (await fetch(uri)).blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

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
    const data = await toDataUri(picked.uri);
    await putValue(item.fileName, data);
    try {
      await putValue(INDEX_KEY, serializeIndex(next));
    } catch (error) {
      await deleteValue(item.fileName).catch(() => undefined);
      throw error;
    }
    return { ...item, uri: data, available: true };
  });
}

export function deleteEvidence(id: string): Promise<void> {
  return serialize(async () => {
    const index = await readIndex();
    const item = index.items.find((candidate) => candidate.id === id);
    if (!item) return;
    await deleteValue(item.fileName);
    await putValue(INDEX_KEY, serializeIndex(removeItem(index, id)));
  });
}

export function clearVault(): Promise<void> {
  return serialize(async () => {
    await readIndex(); // Refuse to clear what we cannot read.
    await run("readwrite", (store) => store.clear());
  });
}

export async function findEvidence(id: string): Promise<VaultEntry | null> {
  const entries = await loadVault();
  return entries.find((entry) => entry.id === id) ?? null;
}
