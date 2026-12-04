import { StyleSheet, Text, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { ScreenShell } from "@/components/ScreenShell";
import { useApp } from "@/components/AppProvider";
import { router } from "expo-router";

export default function EmergencyInfoScreen() {
  const { colors } = useApp();

  return (
    <ScreenShell>
      <Text style={[styles.eyebrow, { color: colors.accent }]}>Help / Emergency</Text>
      <Text style={[styles.title, { color: colors.text }]}>Immediate help</Text>
      <Text style={[styles.intro, { color: colors.muted }]}>
        The emergency number and hotline have not been verified for this demo yet.
      </Text>
      <View style={[styles.warning, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
        <Text style={[styles.warningTitle, { color: colors.text }]}>
          Number not available in this draft.
        </Text>
        <Text style={[styles.warningDescription, { color: colors.muted }]}>
          SafeCircle will not show an unverified number. Ask the team to confirm an authoritative
          Ethiopia-specific source.
        </Text>
      </View>
      <View style={styles.backButton}>
        <ActionButton
          label="Back to Help"
          onPress={() => router.replace("/help")}
          variant="secondary"
        />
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
  warning: {
    borderRadius: 13,
    borderWidth: 1,
    padding: 14,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  warningDescription: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },
  backButton: {
    marginTop: 12,
  },
});
