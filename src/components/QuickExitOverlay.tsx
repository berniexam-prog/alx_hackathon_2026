import { Pressable, StyleSheet } from "react-native";
import { QUICK_EXIT_BACKGROUND } from "@/theme/tokens";

type QuickExitOverlayProps = {
  onReturn: () => void;
};

export function QuickExitOverlay({ onReturn }: QuickExitOverlayProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Return to SafeCircle"
      accessibilityHint="Long-press this screen to return, or use the accessibility action."
      accessibilityActions={[{ name: "activate", label: "Return to SafeCircle" }]}
      accessibilityViewIsModal
      delayLongPress={800}
      onAccessibilityAction={({ nativeEvent }) => {
        if (nativeEvent.actionName === "activate") {
          onReturn();
        }
      }}
      onLongPress={onReturn}
      style={styles.surface}
    />
  );
}

const styles = StyleSheet.create({
  surface: {
    backgroundColor: QUICK_EXIT_BACKGROUND,
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 10,
  },
});
