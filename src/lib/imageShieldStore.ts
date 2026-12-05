import { File, Paths } from "expo-file-system";
import { isValidHash, REFERENCE_CROPS } from "./phash";

/**
 * The protected image, as kept on the device: hashes only (one per reference
 * crop variant). Never the image bytes, URI, filename, EXIF or location.
 */
export type ImageShieldReference = {
  id: string;
  perceptualHashes: string[];
  createdAt: string;
};

type StoredData = {
  version: 1;
  algorithm: typeof ALGORITHM;
  reference: ImageShieldReference | null;
};

const FILE_NAME = "safecircle-image-shield.v1.json";
/** Bump when the hash or crop variants change, so old hashes are not compared. */
const ALGORITHM = `phash-dct32-8x8-crops${REFERENCE_CROPS.length}`;

function storeFile() {
  return new File(Paths.document, FILE_NAME);
}

function isReference(value: unknown): value is ImageShieldReference {
  if (!value || typeof value !== "object") return false;
  const ref = value as Partial<ImageShieldReference>;
  return (
    typeof ref.id === "string" &&
    typeof ref.createdAt === "string" &&
    Array.isArray(ref.perceptualHashes) &&
    ref.perceptualHashes.length === REFERENCE_CROPS.length &&
    ref.perceptualHashes.every(isValidHash)
  );
}

/**
 * Returns the saved protected-image hashes, or null if none are saved or they
 * were made by an older algorithm. Throws if the file exists but is unreadable,
 * so the caller can show an error instead of silently forgetting it.
 */
export async function loadReference(): Promise<ImageShieldReference | null> {
  const file = storeFile();
  if (!file.exists) return null;
  const data = JSON.parse(await file.text()) as Partial<StoredData>;
  if (data.version !== 1) throw new Error("Unsupported Image Shield data");
  if (data.algorithm !== ALGORITHM || data.reference == null) return null;
  if (!isReference(data.reference)) throw new Error("Unreadable Image Shield data");
  return data.reference;
}

export async function saveReference(perceptualHashes: string[]): Promise<ImageShieldReference> {
  const reference: ImageShieldReference = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    perceptualHashes,
    createdAt: new Date().toISOString(),
  };
  if (!isReference(reference)) throw new Error("Invalid hashes");
  const data: StoredData = { version: 1, algorithm: ALGORITHM, reference };
  const file = storeFile();
  if (!file.exists) file.create();
  await file.write(JSON.stringify(data));
  return reference;
}
