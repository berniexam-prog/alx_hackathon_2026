import { router } from "expo-router";
import { useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { ScreenShell } from "@/components/ScreenShell";
import { SosButton } from "@/components/SosButton";
import { useApp } from "@/components/AppProvider";
import { POLICE_NEAR_YOU_URL, POLICE_NUMBER, policeDialUrl } from "@/lib/sos";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function EmergencyInfoScreen() {
  const { colors } = useApp();
  const [error, setError] = useState<string | null>(null);

  const open = (url: string, failure: string) => async () => {
    setError(null);
    try {
      await Linking.openURL(url);
    } catch {
      setError(failure);
    }
  };

  return (
    <ScreenShell>
      <Breadcrumb>Help / Emergency</Breadcrumb>
      <Text style={[styles.title, { color: colors.text }]}>Immediate help</Text>
      <Text style={[styles.intro, { color: colors.muted }]}>
        Tap the button to alert your emergency contacts, or call the police.
      </Text>
      <View style={styles.stack}>
        <SosButton label="Get help now" />
        <ActionButton
          fullWidth
          label={`Call police (${POLICE_NUMBER})`}
          onPress={open(policeDialUrl(), `We couldn’t open the phone dialer. Dial ${POLICE_NUMBER} yourself.`)}
          variant="danger"
        />
        <ActionButton
          fullWidth
          label="Police near you"
          accessibilityHint="Opens Google Maps to show police stations near you."
          onPress={open(POLICE_NEAR_YOU_URL, "We couldn’t open Google Maps.")}
          variant="secondary"
        />
        <ActionButton
          fullWidth
          label="Emergency contacts"
          onPress={() => router.push("/sos-contacts")}
          variant="secondary"
        />
        <ActionButton
          fullWidth
          label="Going out: tell contacts your plans"
          onPress={() => router.push("/going-out")}
          variant="secondary"
        />
        <ActionButton
          fullWidth
          label="Set up your phone’s Emergency SOS"
          onPress={() => router.push("/sos-guide")}
          variant="secondary"
        />
      </View>
      {error && (
        <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
          {error}
        </Text>
      )}
      <View style={[styles.note, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.noteText, { color: colors.muted }]}>
          Other hotline numbers have not been verified for this demo yet, so they are not shown.
        </Text>
      </View>
      <View style={styles.backButton}>
        <ActionButton label="Back to Help" onPress={() => router.replace("/help")} variant="secondary" />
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
    gap: 9,
  },
  error: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 10,
  },
  note: {
    borderRadius: 13,
    borderWidth: 1,
    marginTop: 16,
    padding: 14,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 19,
  },
  backButton: {
    marginTop: 12,
  },
});
