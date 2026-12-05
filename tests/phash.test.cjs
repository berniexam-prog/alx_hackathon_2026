// Image Shield pHash unit tests. Fixtures are generated here (no personal or
// third-party images). Run: npm run test:phash
const assert = require("node:assert/strict");
const { test } = require("node:test");
const jpeg = require("jpeg-js");
const ph = require("../.test-build/phash.js");
const { decodeJpegBase64 } = require("../.test-build/imageDecode.js");

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
}

// A deterministic "photo-like" scene: gradient sky, random shapes, light noise.
function scene(seed, width = 480, height = 360) {
  const r = rng(seed);
  const shapes = Array.from({ length: 14 }, () => ({
    circle: r() < 0.5,
    x: r() * width,
    y: r() * height,
    w: 30 + r() * 160,
    h: 30 + r() * 160,
    color: [r() * 255, r() * 255, r() * 255],
  }));
  const tilt = r() * 2 - 1;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const base = 60 + (150 * (y + tilt * x * 0.5)) / height;
      let c = [base, base * 0.9, base * 1.1];
      for (const s of shapes) {
        const inside = s.circle
          ? ((x - s.x) / (s.w / 2)) ** 2 + ((y - s.y) / (s.h / 2)) ** 2 <= 1
          : x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h;
        if (inside) c = s.color;
      }
      const noise = (r() - 0.5) * 12;
      const p = (y * width + x) * 4;
      for (let k = 0; k < 3; k += 1) data[p + k] = Math.max(0, Math.min(255, c[k] + noise));
      data[p + 3] = 255;
    }
  }
  return { data, width, height };
}

function downscale(img, w, h) {
  const out = new Uint8Array(w * h * 4);
  const sx = img.width / w;
  const sy = img.height / h;
  for (let oy = 0; oy < h; oy += 1) {
    for (let ox = 0; ox < w; ox += 1) {
      const acc = [0, 0, 0, 0];
      let n = 0;
      for (let py = Math.floor(oy * sy); py < Math.floor((oy + 1) * sy); py += 1) {
        for (let px = Math.floor(ox * sx); px < Math.floor((ox + 1) * sx); px += 1) {
          const p = (py * img.width + px) * 4;
          for (let c = 0; c < 4; c += 1) acc[c] += img.data[p + c];
          n += 1;
        }
      }
      for (let c = 0; c < 4; c += 1) out[(oy * w + ox) * 4 + c] = Math.round(acc[c] / n);
    }
  }
  return { data: out, width: w, height: h };
}

function crop(img, top, right, bottom, left) {
  const x0 = Math.round(left * img.width);
  const x1 = Math.round(img.width * (1 - right));
  const y0 = Math.round(top * img.height);
  const y1 = Math.round(img.height * (1 - bottom));
  const w = x1 - x0;
  const out = new Uint8Array(w * (y1 - y0) * 4);
  for (let y = y0; y < y1; y += 1) {
    out.set(img.data.subarray((y * img.width + x0) * 4, (y * img.width + x1) * 4), (y - y0) * w * 4);
  }
  return { data: out, width: w, height: y1 - y0 };
}

// What the app does on device: longest side to 128 px, JPEG, base64, decode.
function throughPipeline(img) {
  const scale = 128 / Math.max(img.width, img.height);
  const small = downscale(img, Math.round(img.width * scale), Math.round(img.height * scale));
  const base64 = Buffer.from(jpeg.encode(small, 90).data).toString("base64");
  return ph.toLuminance(decodeJpegBase64(base64));
}

const reference = scene(1);
const references = ph.referenceHashes(throughPipeline(reference));
const check = (img) => ph.compareHashes(references, ph.candidateHash(throughPipeline(img)));

test("hashes are 16 hex characters, one per reference crop", () => {
  assert.equal(references.length, ph.REFERENCE_CROPS.length);
  for (const hash of references) assert.ok(ph.isValidHash(hash));
});

test("the same image is blocked with distance 0", () => {
  assert.deepEqual(check(reference), { result: "blocked", distance: 0 });
});

test("a resized and recompressed copy is blocked", () => {
  const resized = downscale(reference, 240, 180);
  const recompressed = jpeg.decode(jpeg.encode(resized, 60).data, { useTArray: true, formatAsRGBA: true });
  assert.equal(check(recompressed).result, "blocked");
});

test("lightly cropped copies are blocked", () => {
  for (const insets of [
    [0.1, 0, 0, 0],
    [0, 0.1, 0, 0],
    [0, 0, 0.08, 0],
    [0, 0, 0, 0.06],
    [0.05, 0.05, 0.05, 0.05],
    [0.1, 0, 0, 0.1],
    [0.03, 0.07, 0, 0],
  ]) {
    assert.equal(check(crop(reference, ...insets)).result, "blocked", `crop ${insets}`);
  }
});

test("unrelated images are allowed", () => {
  for (let seed = 2; seed <= 25; seed += 1) {
    assert.equal(check(scene(seed)).result, "allowed", `scene ${seed}`);
  }
});

test("hamming distance counts differing bits and rejects bad hashes", () => {
  assert.equal(ph.hammingDistance("0000000000000000", "ffffffffffffffff"), 64);
  assert.equal(ph.hammingDistance("0123456789abcdef", "0123456789abcdee"), 1);
  assert.throws(() => ph.hammingDistance("xyz", "0000000000000000"));
  assert.throws(() => ph.compareHashes([], "0000000000000000"));
});

test("base64 decoding matches Node and rejects garbage", () => {
  const bytes = Uint8Array.from({ length: 257 }, (_, i) => (i * 37) % 256);
  for (const len of [1, 2, 3, 4, 100, 257]) {
    const slice = bytes.subarray(0, len);
    const encoded = Buffer.from(slice).toString("base64");
    assert.deepEqual(ph.base64ToBytes(encoded), slice);
    assert.deepEqual(ph.base64ToBytes(`data:image/jpeg;base64,${encoded}`), slice);
  }
  assert.throws(() => ph.base64ToBytes(""));
  assert.throws(() => ph.base64ToBytes("ab$d"));
});

test("a corrupt or non-JPEG image throws instead of producing a hash", () => {
  assert.throws(() => decodeJpegBase64(Buffer.from("not an image at all").toString("base64")));
  const good = Buffer.from(jpeg.encode(scene(3, 64, 48), 90).data);
  assert.throws(() => decodeJpegBase64(good.subarray(0, 40).toString("base64")));
  assert.throws(() => ph.toLuminance({ data: new Uint8Array(4), width: 2, height: 2 }));
});
