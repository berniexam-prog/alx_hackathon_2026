import { StyleSheet, View } from "react-native";
import { useApp } from "@/components/AppProvider";

/** An 8 × 8 dot grid: how the front page draws a photo's 64-bit Image Shield fingerprint (D54). */

type DotGridProps = {
  /** Whole mark, in px. Each dot is a third of a cell; the gaps keep it readable when small. */
  size?: number;
  /** Rows of 8 "0"/"1" characters. */
  bits: readonly string[];
  color?: string;
  emptyColor?: string;
};

export function DotGrid({ size = 24, bits, color, emptyColor }: DotGridProps) {
  const { colors } = useApp();
  const cell = size / 8;
  const dot = Math.max(1, Math.round(cell * 0.72 * 2) / 2);
  const on = color ?? colors.accent;
  const off = emptyColor ?? "transparent";

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.grid, { width: size, height: size }]}
    >
      {bits.map((row, y) =>
        row.split("").map((bit, x) => (
          <View
            key={`${x}-${y}`}
            style={{
              position: "absolute",
              left: x * cell + (cell - dot) / 2,
              top: y * cell + (cell - dot) / 2,
              width: dot,
              height: dot,
              borderRadius: dot / 2,
              backgroundColor: bit === "1" ? on : off,
            }}
          />
        )),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    position: "relative",
  },
});
