// Small app-private text files under Paths.document/safecircle (namespaced device storage).
// Writes are serialized and atomic: temp file, then an overwrite move.
import { Directory, File, Paths } from "expo-file-system";

function storageDirectory() {
  return new Directory(Paths.document, "safecircle");
}

/** Returns null if the file doesn't exist. Read errors propagate to the caller. */
export async function readStoreFile(name: string): Promise<string | null> {
  const file = new File(storageDirectory(), name);
  return file.exists ? file.text() : null;
}

let writeQueue: Promise<void> = Promise.resolve();

function enqueue(task: () => Promise<void> | void): Promise<void> {
  const run = writeQueue.then(task);
  // Keep the queue alive after a failure; the caller still receives the error.
  writeQueue = run.catch(() => undefined);
  return run;
}

export function writeStoreFile(name: string, content: string): Promise<void> {
  return enqueue(async () => {
    const directory = storageDirectory();
    directory.create({ intermediates: true, idempotent: true });
    const temp = new File(directory, `${name}.tmp`);
    if (temp.exists) temp.delete();
    temp.create();
    await temp.write(content);
    temp.moveSync(new File(directory, name), { overwrite: true });
  });
}

export function deleteStoreFile(name: string): Promise<void> {
  return enqueue(() => {
    const file = new File(storageDirectory(), name);
    if (file.exists) file.delete();
  });
}
