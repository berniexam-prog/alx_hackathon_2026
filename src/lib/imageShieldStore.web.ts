// Web version: the protected image's hashes only, in this browser's storage. Never the image.
import { readStoreFile, writeStoreFile } from "./localStore";
import { isValidHash, REFERENCE_CROPS } from "./phash";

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
const ALGORITHM = `phash-dct32-8x8-crops${REFERENCE_CROPS.length}`;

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

export async function loadReference(): Promise<ImageShieldReference | null> {
  const text = await readStoreFile(FILE_NAME);
  if (text === null) return null;
  const data = JSON.parse(text) as Partial<StoredData>;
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
  await writeStoreFile(FILE_NAME, JSON.stringify(data));
  return reference;
}
