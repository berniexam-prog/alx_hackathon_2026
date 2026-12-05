import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { ScreenShell } from "@/components/ScreenShell";
import { useApp } from "@/components/AppProvider";

const tools: { title: string; description: string; pill?: string }[] = [
  {
    title: "Image Shield",
    description:
      "Compare images on-device. Sample demo only; it does not block real social platforms.",
  },
  {
    title: "Consent Shield",
    pill: "Concept preview",
    description: "Our vision: platforms ask your permission before anyone posts your face.",
  },
  {
    title: "Evidence Vault",
    description: "Save a screenshot and remove it whenever you choose.",
  },
  {
    title: "Report Helper",
    description: "Prepare, review, and copy a TikTok report draft.",
  },
];

export default function ProtectScreen() {
  const { colors } = useApp();

  return (
    <ScreenShell>
      <Text style={[styles.eyebrow, { color: colors.accent }]}>Protect</Text>
      <Text style={[styles.title, { color: colors.text }]}>Your tools, in one place.</Text>
      <Text style={[styles.intro, { color: colors.muted }]}>
        Choose what would help right now. Your images and evidence stay on this device.
      </Text>
      <View style={styles.stack}>
        {tools.map((tool) => (
          <View
            key={tool.title}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            {tool.pill && (
              <Text style={[styles.pill, { backgroundColor: colors.tint, color: colors.accent }]}>
                {tool.pill}
              </Text>
            )}
            <Text style={[styles.cardTitle, { color: colors.text }]}>{tool.title}</Text>
            <Text style={[styles.cardDescription, { color: colors.muted }]}>
              {tool.description}
            </Text>
            {tool.title === "Image Shield" && (
              <ActionButton
                fullWidth
                label="Open Image Shield"
                onPress={() => router.push("/protect/image-shield")}
              />
            )}
            {tool.title === "Evidence Vault" && (
              <ActionButton
                fullWidth
                label="Open Evidence Vault"
                onPress={() => router.push("/protect/evidence")}
                variant="secondary"
              />
            )}
            {tool.title === "Consent Shield" && (
              <ActionButton
                fullWidth
                label="See how it would work"
                onPress={() => router.push("/protect/consent-shield")}
                variant="secondary"
              />
            )}
            {tool.title === "Report Helper" && (
              <ActionButton
                fullWidth
                label="Open Report Helper"
                onPress={() => router.push("/protect/report")}
                variant="secondary"
              />
            )}
          </View>
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 30,
  },
  intro: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 18,
    marginTop: 7,
  },
  stack: {
    gap: 10,
  },
  card: {
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  pill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    lineHeight: 19,
  },
});
