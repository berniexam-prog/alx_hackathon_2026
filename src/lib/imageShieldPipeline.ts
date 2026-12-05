import { File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { decodeJpegBase64 } from "./imageDecode";
import { toLuminance, type GrayImage } from "./phash";

/**
 * Device side of Image Shield: pick a photo, shrink a working copy, decode it
 * in memory. Nothing here uploads, logs or persists image data. Every
 * temporary file it creates (and the picker's cached copy) is deleted.
 */

/** Longest side of the working copy. Matches the calibration (TD12/TD13). */
const WORKING_SIZE = 128;
/** Upper bound for the native decode before resizing (memory guard). */
const LOAD_LIMIT = 1024;

export type PickedImage = { uri: string; width: number; height: number };

/** Opens the system photo picker. Resolves null if the user cancels. */
export async function pickImage(): Promise<PickedImage | null> {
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
  return { uri: asset.uri, width: asset.width, height: asset.height };
}

/** Shrinks the picked image and returns its luminance, then cleans up. */
export async function workingCopyLuminance(image: PickedImage): Promise<GrayImage> {
  const landscape = !(image.height > image.width);
  // Decode large photos at reduced size so a 12 MP+ image is never fully
  // decoded in memory just to be shrunk to 128 px.
  const context = ImageManipulator.manipulate(image.uri, {
    maxWidth: LOAD_LIMIT,
    maxHeight: LOAD_LIMIT,
  });
  let rendered: Awaited<ReturnType<typeof context.renderAsync>> | null = null;
  let workingUri: string | null = null;
  try {
    context.resize(landscape ? { width: WORKING_SIZE } : { height: WORKING_SIZE });
    rendered = await context.renderAsync();
    const saved = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.9, base64: true });
    workingUri = saved.uri;
    if (!saved.base64) throw new Error("No image data");
    return toLuminance(decodeJpegBase64(saved.base64));
  } finally {
    rendered?.release();
    context.release();
    deleteIfInCache(workingUri);
    deleteIfInCache(image.uri);
  }
}

/** Deletes a file only if it lives in this app's cache (never the user's library). */
function deleteIfInCache(uri: string | null) {
  if (!uri) return;
  try {
    if (!uri.startsWith(Paths.cache.uri)) return;
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Best effort: the OS clears the cache directory too. Never log the URI.
  }
}
