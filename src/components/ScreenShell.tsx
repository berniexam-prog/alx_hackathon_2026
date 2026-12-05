import type { PropsWithChildren } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useApp } from "@/components/AppProvider";
import { Logo } from "@/components/Logo";
import { SosButton } from "@/components/SosButton";

type ScreenShellProps = PropsWithChildren<{
  /** Hide the global SOS button (e.g. on the SOS screen itself). */
  showSos?: boolean;
}>;

export function ScreenShell({ children, showSos = true }: ScreenShellProps) {
  const { colorScheme, colors, enterQuickExit, toggleAppearance } = useApp();

  return (
    <SafeAreaView edges={["top"]} style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.brand}>
          <Logo height={28} />
          {/* The emblem is labelled "Mishigua"; the wordmark is not read twice. */}
          <Text
            accessibilityElementsHidden
            importantForAccessibility="no"
            style={[styles.brandName, { color: colors.text }]}
          >
            Mishigua
          </Text>
        </View>
        <View style={styles.actions}>
          {showSos && <SosButton size="compact" />}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Switch to ${colorScheme === "dark" ? "light" : "dark"} appearance`}
            onPress={toggleAppearance}
            style={[styles.headerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.headerButtonText, { color: colors.text }]}>
              {colorScheme === "dark" ? "Light" : "Dark"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quick exit"
            accessibilityHint="Immediately replaces this screen with a plain background."
            onPress={enterQuickExit}
            style={[styles.headerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.headerButtonText, { color: colors.text }]}>Exit</Text>
          </Pressable>
        </View>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        style={{ backgroundColor: colors.background }}
      >
        <View style={styles.column}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  brand: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  brandName: {
    fontSize: 15,
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    gap: 7,
  },
  headerButton: {
    alignItems: "center",
    borderRadius: 11,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 10,
  },
  headerButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  content: {
    alignItems: "center",
    gap: 0,
    paddingBottom: 24,
    paddingHorizontal: 17,
    paddingTop: 20,
  },
  column: {
    maxWidth: 720,
    width: "100%",
  },
});
