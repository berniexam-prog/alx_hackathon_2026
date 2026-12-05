import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { ScreenShell } from "@/components/ScreenShell";
import { useApp } from "@/components/AppProvider";
import { MAX_SOS_CONTACTS, POLICE_NUMBER } from "@/lib/sos";

export default function HelpScreen() {
  const { colors } = useApp();

  return (
    <ScreenShell>
      <Text style={[styles.eyebrow, { color: colors.accent }]}>Help</Text>
      <Text style={[styles.title, { color: colors.text }]}>
        You do not have to figure it out alone.
      </Text>
      <Text style={[styles.intro, { color: colors.muted }]}>
        Choose an immediate next step or explore support options.
      </Text>
      <View style={styles.stack}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.pill, { backgroundColor: colors.tint, color: colors.accent }]}>
            Team integration pending
          </Text>
          <Text style={[styles.cardTitle, styles.aiTitle, { color: colors.text }]}>
            AI support companion
          </Text>
          <Text style={[styles.cardDescription, { color: colors.muted }]}>
            The companion is being built by your team. Its conversation and safety behavior are
            not part of this app shell.
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Speak with a counselor</Text>
          <Text style={[styles.cardDescription, { color: colors.muted }]}>
            Demo listings only; contact details will be added after team review.
          </Text>
          <ActionButton
            fullWidth
            label="View counselor listings"
            onPress={() => router.push("/help/counselors")}
            variant="secondary"
          />
        </View>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Ethiopia support information
          </Text>
          <Text style={[styles.cardDescription, { color: colors.muted }]}>
            Police: {POLICE_NUMBER}. Other hotline details are not yet verified, so they are not shown.
          </Text>
          <ActionButton
            fullWidth
            label="Emergency call options"
            onPress={() => router.push("/help/emergency")}
            variant="secondary"
          />
        </View>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>SOS emergency contacts</Text>
          <Text style={[styles.cardDescription, { color: colors.muted }]}>
            Choose up to {MAX_SOS_CONTACTS} people who get your SOS message. Saved only on this phone.
          </Text>
          <ActionButton
            fullWidth
            label="Set up emergency contacts"
            onPress={() => router.push("/sos-contacts")}
            variant="secondary"
          />
        </View>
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
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  aiTitle: {
    marginTop: 8,
  },
  cardDescription: {
    fontSize: 13,
    lineHeight: 19,
  },
  pill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
});
