import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { useApp } from "@/components/AppProvider";
import { SOS_HOLD_MS } from "@/lib/sos";
import { beginHoldFix, discardHoldFix } from "@/lib/sosSession";

type SosHoldButtonProps = {
  /** compact: header button. large: full-width button on Home / Help. */
  size?: "compact" | "large";
  label?: string;
};

const HINT = "Hold for 2 seconds to send SOS";

// D27: SOS starts only after a 2-second press-and-hold; a short tap just explains how.
export function SosHoldButton({ size = "large", label = "Get help now" }: SosHoldButtonProps) {
  const { colors } = useApp();
  const [progress] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggered = useRef(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (hintTimer.current) clearTimeout(hintTimer.current);
    },
    [],
  );

  const trigger = () => {
    triggered.current = true;
    timer.current = null;
    progress.setValue(0);
    setShowHint(false);
    router.push("/sos");
  };

  const onPressIn = () => {
    triggered.current = false;
    beginHoldFix();
    Animated.timing(progress, {
      toValue: 1,
      duration: SOS_HOLD_MS,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
    timer.current = setTimeout(trigger, SOS_HOLD_MS);
  };

  const onPressOut = () => {
    if (triggered.current) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    progress.stopAnimation();
    progress.setValue(0);
    discardHoldFix();
    setShowHint(true);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setShowHint(false), 3000);
  };

  const fillWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
  const isCompact = size === "compact";

  return (
    <View style={isCompact ? undefined : styles.largeWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isCompact ? "SOS" : label}
        accessibilityHint="Press and hold for 2 seconds to alert your emergency contacts."
        accessibilityActions={[{ name: "longpress", label: "Send SOS" }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === "longpress") trigger();
        }}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[
          isCompact ? styles.compact : styles.large,
          { backgroundColor: colors.danger, borderColor: colors.danger },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[styles.fill, { width: fillWidth, backgroundColor: "rgba(0,0,0,0.22)" }]}
        />
        <Text style={isCompact ? styles.compactLabel : styles.largeLabel}>
          {isCompact ? (showHint ? "Hold" : "SOS") : label}
        </Text>
        {!isCompact && <Text style={styles.subLabel}>Hold 2 seconds</Text>}
      </Pressable>
      {showHint && !isCompact && (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.largeHint, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          {HINT}
        </Text>
      )}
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
    overflow: "hidden",
    paddingHorizontal: 10,
  },
  compactLabel: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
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
    overflow: "hidden",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  largeLabel: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  subLabel: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
    opacity: 0.9,
  },
  largeHint: {
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 7,
    textAlign: "center",
  },
  fill: {
    bottom: 0,
    left: 0,
    position: "absolute",
    top: 0,
  },
});
