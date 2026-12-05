import { router, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ScreenShell } from "@/components/ScreenShell";
import { useApp } from "@/components/AppProvider";
import { SosButton } from "@/components/SosButton";

const tools: readonly { title: string; description: string; route: Href }[] = [
  { title: "Image Shield", description: "Check an image on this device", route: "/protect/image-shield" },
  { title: "Evidence Vault", description: "Keep screenshots in one place", route: "/protect/evidence" },
  { title: "Report Helper", description: "Prepare a TikTok report", route: "/protect/report" },
  { title: "Going out", description: "Tell contacts your plans", route: "/going-out" },
  { title: "Find support", description: "Counselors and hotline", route: "/help" },
];

export default function HomeScreen() {
  const { colors } = useApp();

  return (
    <ScreenShell>
      <Text accessibilityRole="header" style={[styles.heroTitle, { color: colors.text }]}>
        You deserve to feel safer online.
      </Text>
      <Text style={[styles.body, { color: colors.muted }]}>
        Tools for protecting yourself, getting help, and keeping evidence close.
      </Text>
      <View style={styles.actions}>
        <SosButton label="Get help now" />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/protect")}
          style={({ pressed }) => [
            styles.secondary,
            { backgroundColor: pressed ? colors.tint : colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.secondaryText, { color: colors.text }]}>Explore tools</Text>
        </Pressable>
      </View>

      <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
        Your support tools
      </Text>
      <View style={[styles.list, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {tools.map((tool, index) => (
          <Pressable
            accessibilityRole="button"
            accessibilityHint={tool.description}
            key={tool.title}
            onPress={() => router.push(tool.route)}
            style={({ pressed }) => [
              styles.row,
              index > 0 && { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth },
              pressed && { backgroundColor: colors.tint },
            ]}
          >
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>{tool.title}</Text>
              <Text style={[styles.rowDescription, { color: colors.muted }]}>{tool.description}</Text>
            </View>
            <Text style={[styles.chevron, { color: colors.muted }]}>›</Text>
          </Pressable>
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroTitle: {
    fontSize: 28,
    fontWeight: "600",
    lineHeight: 34,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  actions: {
    gap: 8,
    marginTop: 20,
  },
  secondary: {
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: 16,
  },
  secondaryText: {
    fontSize: 15,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 12,
    marginTop: 32,
  },
  list: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  rowDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  chevron: {
    fontSize: 22,
    lineHeight: 22,
  },
});
