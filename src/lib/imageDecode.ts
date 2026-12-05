import { decode } from "jpeg-js";
import { base64ToBytes, type RgbaImage } from "./phash";

/**
 * Decode a small base64 JPEG (the downsampled working copy) to RGBA pixels in
 * memory. Pure JS, so it works in Hermes without a native module. The limits
 * guard against being handed a full-size photo by mistake. Throws on any
 * corrupt or truncated data: callers must show an error, never a result.
 */
export function decodeJpegBase64(base64: string): RgbaImage {
  const image = decode(base64ToBytes(base64), {
    useTArray: true,
    formatAsRGBA: true,
    tolerantDecoding: false,
    maxResolutionInMP: 1,
    maxMemoryUsageInMB: 32,
  });
  if (!image.width || !image.height || image.data.length < image.width * image.height * 4) {
    throw new Error("Image could not be decoded");
  }
  return { data: image.data, width: image.width, height: image.height };
}
