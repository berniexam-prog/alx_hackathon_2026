import { StyleSheet, Text, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { ScreenShell } from "@/components/ScreenShell";
import { useApp } from "@/components/AppProvider";
import { counselors } from "@/data/counselors";
import { router } from "expo-router";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function CounselorsScreen() {
  const { colors } = useApp();

  return (
    <ScreenShell>
      <Breadcrumb>Help / Counselors</Breadcrumb>
      <Text style={[styles.title, { color: colors.text }]}>Support options</Text>
      <Text style={[styles.intro, { color: colors.muted }]}>
        Fictional demo listings. No real contact details are included.
      </Text>
      <View style={styles.stack}>
        {counselors.map((counselor) => (
          <View
            key={counselor.id}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.pill, { backgroundColor: colors.tint, color: colors.accent }]}>
              Demo listing
            </Text>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{counselor.name}</Text>
            <Text style={[styles.cardDescription, { color: colors.muted }]}>
              {counselor.focus} · {counselor.location}
            </Text>
          </View>
        ))}
        <Text style={[styles.notice, { backgroundColor: colors.surface, color: colors.muted }]}>
          These mock listings are not a booking service. Verified hotline information will be
          added after team approval.
        </Text>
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
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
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
  pill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: "600",
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
    marginTop: 8,
  },
  cardDescription: {
    fontSize: 13,
    lineHeight: 19,
  },
  notice: {
    borderRadius: 13,
    fontSize: 12,
    lineHeight: 18,
    padding: 12,
  },
});
