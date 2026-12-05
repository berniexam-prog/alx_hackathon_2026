import { Image } from "react-native";

/**
 * The Mishigua emblem (Hamza's logo; D55): a woman held inside lotus petals. Original files are in
 * assets/images/brand/; this is a 128 × 96 copy, sharp up to 32 px tall at 3×.
 */
const EMBLEM = require("../../assets/images/brand/emblem-header.png");
const RATIO = 855 / 640;

export function Logo({ height = 28 }: { height?: number }) {
  return (
    <Image
      source={EMBLEM}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Mishigua"
      style={{ height, width: Math.round(height * RATIO) }}
      resizeMode="contain"
    />
  );
}
