import * as ImagePicker from "expo-image-picker";
import { toLuminance, type GrayImage } from "./phash";

/**
 * Web version of the Image Shield device side: the browser's file picker, then an in-memory
 * canvas shrinks the image and reads its pixels. Nothing is uploaded, logged or persisted.
 */

/** Longest side of the working copy. Matches the calibration (TD12/TD13). */
const WORKING_SIZE = 128;

export type PickedImage = { uri: string; width: number; height: number };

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

function loadImage(uri: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image could not be decoded"));
    image.src = uri;
  });
}

export async function workingCopyLuminance(picked: PickedImage): Promise<GrayImage> {
  try {
    const image = await loadImage(picked.uri);
    const sourceWidth = image.naturalWidth;
    const sourceHeight = image.naturalHeight;
    if (!sourceWidth || !sourceHeight) throw new Error("Image could not be decoded");
    const landscape = !(sourceHeight > sourceWidth);
    const width = landscape ? WORKING_SIZE : Math.max(1, Math.round((sourceWidth * WORKING_SIZE) / sourceHeight));
    const height = landscape ? Math.max(1, Math.round((sourceHeight * WORKING_SIZE) / sourceWidth)) : WORKING_SIZE;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image could not be decoded");
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height);
    return toLuminance({ data: pixels.data, width, height });
  } finally {
    if (picked.uri.startsWith("blob:")) URL.revokeObjectURL(picked.uri);
  }
}
