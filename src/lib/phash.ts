/**
 * Image Shield perceptual hash (pHash). Pure, platform-free maths: it runs the
 * same in React Native (Hermes) and in Node unit tests.
 *
 * Pipeline: RGBA pixels → luminance → (optional crop) → area-average resample
 * to 32×32 → 2-D DCT-II → 8×8 lowest frequencies → bit = coefficient > median
 * → 64-bit hash as 16 hex characters. Two images match when the Hamming
 * distance between their hashes is at most MATCH_THRESHOLD.
 *
 * Privacy: this module never stores, logs or transmits pixels or hashes.
 * Callers keep pixel buffers in memory only and retain hashes alone.
 */

export type RgbaImage = {
  /** Interleaved RGBA bytes, 4 per pixel, row-major. */
  data: Uint8Array | Uint8ClampedArray;
  width: number;
  height: number;
};

export type GrayImage = {
  data: Float64Array;
  width: number;
  height: number;
};

/** Fractions of the width/height removed from each edge (0 = none). */
export type CropInsets = { top: number; right: number; bottom: number; left: number };

const SAMPLE_SIZE = 32;
const HASH_SIZE = 8;

/**
 * Highest Hamming distance (out of 64 bits) still treated as "the same image".
 * Calibrated on 2026-12-05 against same / resized+recompressed / lightly
 * cropped / unrelated images; see docs/implementation/tasks/003-image-shield.md
 * §Verification before changing it.
 */
export const MATCH_THRESHOLD = 12;

/**
 * Crop variants hashed for the protected (reference) image, so that a lightly
 * cropped copy of it still lands close to one of them. Index 0 is the full image.
 * Heavy crops are deliberately not supported.
 */
export const REFERENCE_CROPS: readonly CropInsets[] = buildReferenceCrops();

function buildReferenceCrops(): CropInsets[] {
  const none = { top: 0, right: 0, bottom: 0, left: 0 };
  const crops: CropInsets[] = [none];
  for (const amount of [0.05, 0.1]) {
    // Even crop on all sides.
    crops.push({ top: amount, right: amount, bottom: amount, left: amount });
    // One edge only.
    crops.push({ ...none, top: amount }, { ...none, right: amount });
    crops.push({ ...none, bottom: amount }, { ...none, left: amount });
    // Two adjacent edges (a corner kept).
    crops.push({ ...none, top: amount, left: amount }, { ...none, top: amount, right: amount });
    crops.push({ ...none, bottom: amount, left: amount }, { ...none, bottom: amount, right: amount });
  }
  return crops;
}

export function toLuminance(image: RgbaImage): GrayImage {
  const { data, width, height } = image;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new Error("Invalid image size");
  }
  if (data.length < width * height * 4) {
    throw new Error("Pixel buffer is too short");
  }
  const gray = new Float64Array(width * height);
  for (let i = 0, p = 0; i < gray.length; i += 1, p += 4) {
    gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }
  return { data: gray, width, height };
}

/**
 * Area-average the cropped region down to size×size. Each output cell is the
 * exact coverage-weighted mean of the source pixels under it, which behaves
 * like a high-quality downscale and is stable across resizes.
 */
export function resampleRegion(gray: GrayImage, crop: CropInsets, size = SAMPLE_SIZE): Float64Array {
  const x0 = crop.left * gray.width;
  const x1 = gray.width - crop.right * gray.width;
  const y0 = crop.top * gray.height;
  const y1 = gray.height - crop.bottom * gray.height;
  if (!(x1 > x0) || !(y1 > y0)) {
    throw new Error("Crop leaves no pixels");
  }
  const cellW = (x1 - x0) / size;
  const cellH = (y1 - y0) / size;
  const out = new Float64Array(size * size);

  for (let oy = 0; oy < size; oy += 1) {
    const sy0 = y0 + oy * cellH;
    const sy1 = sy0 + cellH;
    for (let ox = 0; ox < size; ox += 1) {
      const sx0 = x0 + ox * cellW;
      const sx1 = sx0 + cellW;
      let sum = 0;
      let weight = 0;
      for (let py = Math.floor(sy0); py < Math.ceil(sy1); py += 1) {
        const wy = Math.min(sy1, py + 1) - Math.max(sy0, py);
        if (wy <= 0) continue;
        const row = Math.min(py, gray.height - 1) * gray.width;
        for (let px = Math.floor(sx0); px < Math.ceil(sx1); px += 1) {
          const wx = Math.min(sx1, px + 1) - Math.max(sx0, px);
          if (wx <= 0) continue;
          const w = wx * wy;
          sum += gray.data[row + Math.min(px, gray.width - 1)] * w;
          weight += w;
        }
      }
      out[oy * size + ox] = weight > 0 ? sum / weight : 0;
    }
  }
  return out;
}

// cos((2x + 1) · u · π / (2N)) for u < HASH_SIZE, x < SAMPLE_SIZE, with the
// orthonormal DCT-II scale factor folded in.
const DCT_TABLE: Float64Array = (() => {
  const table = new Float64Array(HASH_SIZE * SAMPLE_SIZE);
  for (let u = 0; u < HASH_SIZE; u += 1) {
    const scale = u === 0 ? Math.sqrt(1 / SAMPLE_SIZE) : Math.sqrt(2 / SAMPLE_SIZE);
    for (let x = 0; x < SAMPLE_SIZE; x += 1) {
      table[u * SAMPLE_SIZE + x] = scale * Math.cos(((2 * x + 1) * u * Math.PI) / (2 * SAMPLE_SIZE));
    }
  }
  return table;
})();

/** The HASH_SIZE×HASH_SIZE lowest-frequency DCT-II coefficients of a SAMPLE_SIZE² block. */
export function lowFrequencyDct(block: Float64Array): Float64Array {
  const n = SAMPLE_SIZE;
  const k = HASH_SIZE;
  // Rows first: rowCoef[y][u] = Σx block[y][x] · C[u][x]
  const rowCoef = new Float64Array(n * k);
  for (let y = 0; y < n; y += 1) {
    for (let u = 0; u < k; u += 1) {
      let sum = 0;
      for (let x = 0; x < n; x += 1) sum += block[y * n + x] * DCT_TABLE[u * n + x];
      rowCoef[y * k + u] = sum;
    }
  }
  // Then columns: coef[v][u] = Σy C[v][y] · rowCoef[y][u]
  const coef = new Float64Array(k * k);
  for (let v = 0; v < k; v += 1) {
    for (let u = 0; u < k; u += 1) {
      let sum = 0;
      for (let y = 0; y < n; y += 1) sum += DCT_TABLE[v * n + y] * rowCoef[y * k + u];
      coef[v * k + u] = sum;
    }
  }
  return coef;
}

/** 64-bit pHash of one region, as 16 lowercase hex characters. */
export function hashRegion(gray: GrayImage, crop: CropInsets = REFERENCE_CROPS[0]): string {
  const coef = lowFrequencyDct(resampleRegion(gray, crop));
  // Median of the 63 AC coefficients; the DC term (overall brightness) is left out.
  const ac = Array.from(coef.subarray(1)).sort((a, b) => a - b);
  const median = ac[Math.floor(ac.length / 2)];
  let hex = "";
  for (let nibble = 0; nibble < 16; nibble += 1) {
    let value = 0;
    for (let bit = 0; bit < 4; bit += 1) {
      value = (value << 1) | (coef[nibble * 4 + bit] > median ? 1 : 0);
    }
    hex += value.toString(16);
  }
  return hex;
}

/** Hashes stored for the protected image: one per REFERENCE_CROPS entry. */
export function referenceHashes(gray: GrayImage): string[] {
  return REFERENCE_CROPS.map((crop) => hashRegion(gray, crop));
}

/** Hash of an image being checked against the protected one. */
export function candidateHash(gray: GrayImage): string {
  return hashRegion(gray);
}

const POPCOUNT_4 = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4];
const HASH_PATTERN = /^[0-9a-f]{16}$/;

export function isValidHash(hash: unknown): hash is string {
  return typeof hash === "string" && HASH_PATTERN.test(hash);
}

export function hammingDistance(a: string, b: string): number {
  if (!isValidHash(a) || !isValidHash(b)) {
    throw new Error("Invalid hash");
  }
  let distance = 0;
  for (let i = 0; i < 16; i += 1) {
    distance += POPCOUNT_4[parseInt(a[i], 16) ^ parseInt(b[i], 16)];
  }
  return distance;
}

export type Comparison = { result: "blocked" | "allowed"; distance: number };

/** Compare a candidate hash with every stored reference variant; closest wins. */
export function compareHashes(references: readonly string[], candidate: string): Comparison {
  if (references.length === 0) {
    throw new Error("No reference hashes");
  }
  let distance = Infinity;
  for (const reference of references) {
    distance = Math.min(distance, hammingDistance(reference, candidate));
  }
  return { result: distance <= MATCH_THRESHOLD ? "blocked" : "allowed", distance };
}

const BASE64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const BASE64_LOOKUP: Int16Array = (() => {
  const lookup = new Int16Array(128).fill(-1);
  for (let i = 0; i < BASE64_ALPHABET.length; i += 1) lookup[BASE64_ALPHABET.charCodeAt(i)] = i;
  return lookup;
})();

/** Decode standard base64 (an optional data-URI prefix is accepted). Throws on bad input. */
export function base64ToBytes(input: string): Uint8Array {
  const comma = input.startsWith("data:") ? input.indexOf(",") : -1;
  const clean = input.slice(comma + 1).replace(/\s+/g, "");
  const body = clean.replace(/=+$/, "");
  if (body.length === 0 || body.length % 4 === 1 || clean.length - body.length > 2) {
    throw new Error("Invalid base64");
  }
  const bytes = new Uint8Array(Math.floor((body.length * 3) / 4));
  let buffer = 0;
  let bits = 0;
  let index = 0;
  for (let i = 0; i < body.length; i += 1) {
    const code = body.charCodeAt(i);
    const value = code < 128 ? BASE64_LOOKUP[code] : -1;
    if (value < 0) throw new Error("Invalid base64");
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[index] = (buffer >> bits) & 0xff;
      index += 1;
    }
  }
  return bytes;
}
