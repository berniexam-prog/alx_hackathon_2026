// Web version of localStore: namespaced keys in this browser's localStorage (no server).
// Cleared if the person clears site data for SafeCircle in their browser.
const PREFIX = "safecircle/";

/** Returns null if nothing is saved. */
export async function readStoreFile(name: string): Promise<string | null> {
  return window.localStorage.getItem(PREFIX + name);
}

export async function writeStoreFile(name: string, content: string): Promise<void> {
  window.localStorage.setItem(PREFIX + name, content);
}

export async function deleteStoreFile(name: string): Promise<void> {
  window.localStorage.removeItem(PREFIX + name);
}
