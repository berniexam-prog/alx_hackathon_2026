import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useApp } from "@/components/AppProvider";

type SosButtonProps = {
  /** compact: header button. large: full-width button on Home / Help. */
  size?: "compact" | "large";
  label?: string;
};

// D44: a tap opens the SOS confirmation ("Send SOS?"); nothing is sent until she confirms.
export function SosButton({ size = "large", label = "Get help now" }: SosButtonProps) {
  const { colors } = useApp();
  const isCompact = size === "compact";

  return (
    <View style={isCompact ? undefined : styles.largeWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isCompact ? "SOS" : label}
        accessibilityHint="Opens the SOS confirmation. Nothing is sent until you confirm."
        onPress={() => router.push("/sos")}
        style={[
          isCompact ? styles.compact : styles.large,
          { backgroundColor: colors.danger, borderColor: colors.danger },
        ]}
      >
        <Text style={isCompact ? styles.compactLabel : styles.largeLabel}>{isCompact ? "SOS" : label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  compact: {
    alignItems: "center",
    borderRadius: 11,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 52,
    paddingHorizontal: 10,
  },
  compactLabel: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  largeWrap: {
    alignSelf: "stretch",
  },
  large: {
    alignItems: "center",
    borderRadius: 13,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 56,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  largeLabel: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
