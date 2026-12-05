import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ActionButton } from "@/components/ActionButton";
import { useApp } from "@/components/AppProvider";
import { evidenceTitle } from "@/components/EvidenceVault";
import { ScreenShell } from "@/components/ScreenShell";
import { findEvidence, type VaultEntry } from "@/lib/evidenceStore";
import { Breadcrumb } from "@/components/Breadcrumb";

/**
 * Full-size review of one saved screenshot. A route (not a native modal) so
 * the Quick exit button in the header keeps working here.
 */
export default function EvidenceReviewRoute() {
  const { colors } = useApp();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { height } = useWindowDimensions();
  const [entry, setEntry] = useState<VaultEntry | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">(id ? "loading" : "error");

  useEffect(() => {
    let active = true;
    if (!id) return;
    findEvidence(id)
      .then((found) => {
        if (!active) return;
        setEntry(found);
        setState(found?.available ? "ready" : "error");
      })
      .catch(() => active && setState("error"));
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <ScreenShell>
      <Breadcrumb>Protect / Evidence Vault</Breadcrumb>
      {state === "loading" && <ActivityIndicator color={colors.accent} style={styles.spinner} />}
      {state === "error" && (
        <Text
          accessibilityRole="alert"
          style={[styles.warning, { backgroundColor: colors.surface, borderColor: colors.danger, color: colors.text }]}
        >
          This screenshot is no longer on this device.
        </Text>
      )}
      {state === "ready" && entry && (
        <>
          <Text style={[styles.title, { color: colors.text }]}>{evidenceTitle(entry)}</Text>
          <Text style={[styles.intro, { color: colors.muted }]}>Saved on this device.</Text>
          <View style={[styles.frame, { backgroundColor: colors.tint, borderColor: colors.border }]}>
            <Image
              accessibilityIgnoresInvertColors
              accessibilityLabel="Saved screenshot"
              cachePolicy="memory"
              contentFit="contain"
              onError={() => setState("error")}
              source={{ uri: entry.uri }}
              style={{ height: Math.max(320, height * 0.62), width: "100%" }}
            />
          </View>
          <Text style={[styles.label, { color: colors.text }]}>Link</Text>
          <Text selectable style={[styles.body, { color: colors.muted }]}>
            {entry.sourceLink ?? "No link added"}
          </Text>
        </>
      )}
      <View style={styles.back}>
        <ActionButton label="Back to vault" onPress={() => router.back()} variant="secondary" />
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
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 26,
  },
  intro: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
    marginTop: 4,
  },
  frame: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 14,
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  spinner: {
    minHeight: 44,
  },
  warning: {
    borderRadius: 13,
    borderWidth: 1,
    fontSize: 13,
    lineHeight: 19,
    padding: 12,
  },
  back: {
    marginTop: 20,
  },
});
