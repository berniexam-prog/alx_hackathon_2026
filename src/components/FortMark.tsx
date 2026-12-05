import { StyleSheet, View } from "react-native";
import { useApp } from "@/components/AppProvider";

/**
 * The Mishigua mark ("her stronghold"): a fort gate drawn on the same 8 × 8 dot grid that
 * Image Shield uses to show a photo's 64-bit fingerprint (D54, D55).
 */
const FORT = [
  "11011011",
  "11111111",
  "11111111",
  "11100111",
  "11000011",
  "11000011",
  "11000011",
  "11000011",
];

type FortMarkProps = {
  /** Whole mark, in px. Each dot is a third of a cell; the gaps keep it readable when small. */
  size?: number;
  /** Rows of 8 "0"/"1" characters. Defaults to the fort. */
  bits?: readonly string[];
  color?: string;
  emptyColor?: string;
};

export function FortMark({ size = 24, bits = FORT, color, emptyColor }: FortMarkProps) {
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
