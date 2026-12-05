import { Platform, StyleSheet, Text, View } from "react-native";
import { ScreenShell } from "@/components/ScreenShell";
import { useApp } from "@/components/AppProvider";
import { Breadcrumb } from "@/components/Breadcrumb";

// D36: guide to the phone's own Emergency SOS. Mishigua does not control these features.
const IPHONE_STEPS = [
  "Open Settings, then Emergency SOS.",
  "Turn on Call with Hold and Release, or Call with 5 Button Presses.",
  "Open the Health app, tap your picture, then Medical ID, and add your emergency contacts.",
  "After an emergency call, your iPhone texts those contacts with your location.",
];

const ANDROID_STEPS = [
  "Open Settings, then Safety & emergency.",
  "Open Emergency SOS and turn it on. Pressing the power button 5 times starts it.",
  "In Safety & emergency, add your emergency contacts and turn on location sharing with them.",
  "Menu names can differ between phone brands; search Settings for “Emergency SOS” if you can’t find it.",
];

export default function SosGuideScreen() {
  const { colors } = useApp();
  const sections =
    Platform.OS === "ios"
      ? [{ title: "On this iPhone", steps: IPHONE_STEPS }, { title: "On Android phones", steps: ANDROID_STEPS }]
      : [{ title: "On this Android phone", steps: ANDROID_STEPS }, { title: "On iPhone", steps: IPHONE_STEPS }];

  return (
    <ScreenShell>
      <Breadcrumb>Help / Phone settings</Breadcrumb>
      <Text style={[styles.title, { color: colors.text }]}>Your phone’s Emergency SOS</Text>
      <Text style={[styles.intro, { color: colors.muted }]}>
        Your phone has its own emergency feature that works even when Mishigua is closed. Setting it up gives
        you a backup. Mishigua does not control it.
      </Text>
      {sections.map((section) => (
        <View
          key={section.title}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>{section.title}</Text>
          {section.steps.map((step, index) => (
            <View key={step} style={styles.step}>
              <Text style={[styles.stepNumber, { backgroundColor: colors.tint, color: colors.accent }]}>
                {index + 1}
              </Text>
              <Text style={[styles.stepText, { color: colors.text }]}>{step}</Text>
            </View>
          ))}
        </View>
      ))}
      <Text style={[styles.note, { color: colors.muted }]}>
        Test it only with your phone’s demo or practice mode if it has one, so you don’t call emergency services
        by mistake.
      </Text>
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
    marginBottom: 14,
    marginTop: 7,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
    marginBottom: 10,
    padding: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  step: {
    flexDirection: "row",
    gap: 10,
  },
  stepNumber: {
    borderRadius: 11,
    fontSize: 12,
    fontWeight: "600",
    height: 22,
    lineHeight: 22,
    overflow: "hidden",
    textAlign: "center",
    width: 22,
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  note: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
});
