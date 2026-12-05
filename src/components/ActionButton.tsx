import { Pressable, StyleSheet, Text } from "react-native";
import { useApp } from "@/components/AppProvider";

type ActionButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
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
  const isPrimary = variant === "primary";
  const isDanger = variant === "danger";
  const fill = isDanger ? colors.danger : isPrimary ? colors.accent : null;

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
        {
          backgroundColor: isPrimary ? colors.accent : colors.surface,
          borderColor: isPrimary ? colors.accent : colors.border,
        },
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, { color: fill ? "#FFFFFF" : colors.text }]}>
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
