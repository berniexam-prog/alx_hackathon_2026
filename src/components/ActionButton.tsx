import { Pressable, StyleSheet, Text } from "react-native";
import { useApp } from "@/components/AppProvider";

type ActionButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "safe";
  fullWidth?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
};

export function ActionButton({
  label,
  onPress,
  variant = "primary",
  fullWidth = false,
  disabled = false,
  accessibilityHint,
}: ActionButtonProps) {
  const { colors } = useApp();
  const palette = {
    primary: { background: colors.accent, border: colors.accent, text: "#FFFFFF" },
    secondary: { background: colors.surface, border: colors.border, text: colors.text },
    danger: { background: colors.danger, border: colors.danger, text: "#FFFFFF" },
    safe: { background: colors.surface, border: colors.safe, text: colors.safe },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        fullWidth && styles.fullWidth,
        { backgroundColor: palette.background, borderColor: palette.border },
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, { color: palette.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: 13,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 14,
  },
  fullWidth: {
    alignSelf: "stretch",
  },
  disabled: {
    opacity: 0.6,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
  },
});
