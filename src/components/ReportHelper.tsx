import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { buildReportDraft } from "@/lib/reportHelper";
import { ActionButton } from "@/components/ActionButton";
import { useApp } from "@/components/AppProvider";
import { Breadcrumb } from "@/components/Breadcrumb";

type CopyState = "idle" | "copying" | "success" | "error";

export function ReportHelper() {
  const { colors } = useApp();
  const [contentLink, setContentLink] = useState("");
  const [reason, setReason] = useState("");
  const [draftOverride, setDraftOverride] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const draft = draftOverride ?? buildReportDraft(contentLink, reason);
  const isCopying = copyState === "copying";

  useFocusEffect(
    useCallback(
      () => () => {
        setContentLink("");
        setReason("");
        setDraftOverride(null);
        setCopyState("idle");
      },
      [],
    ),
  );

  const updateContentLink = (value: string) => {
    setContentLink(value);
    setDraftOverride(null);
    setCopyState("idle");
  };

  const updateReason = (value: string) => {
    setReason(value);
    setDraftOverride(null);
    setCopyState("idle");
  };

  const copyDraft = async () => {
    setCopyState("copying");
    try {
      await Clipboard.setStringAsync(draft, { android: { isSensitive: true } });
      setCopyState("success");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <>
      <Breadcrumb>Protect / Report Helper</Breadcrumb>
      <Text style={[styles.title, { color: colors.text }]}>Prepare a TikTok report</Text>
      <Text style={[styles.intro, { color: colors.muted }]}>
        This draft is for you to review and copy. Mishigua does not submit it.
      </Text>

      <View style={styles.stack}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Content link</Text>
          <TextInput
            accessibilityLabel="Content link"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isCopying}
            keyboardType="url"
            onChangeText={updateContentLink}
            placeholder="Paste a TikTok link"
            placeholderTextColor={colors.muted}
            style={[
              styles.input,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
            value={contentLink}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Brief reason</Text>
          <TextInput
            accessibilityLabel="Brief reason"
            editable={!isCopying}
            multiline
            onChangeText={updateReason}
            placeholder="Describe the concern briefly"
            placeholderTextColor={colors.muted}
            style={[
              styles.input,
              styles.multiline,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
            textAlignVertical="top"
            value={reason}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Review your draft</Text>
          <TextInput
            accessibilityLabel="Editable report draft"
            editable={!isCopying}
            multiline
            onChangeText={(value) => {
              setDraftOverride(value);
              setCopyState("idle");
            }}
            style={[
              styles.input,
              styles.draft,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
            textAlignVertical="top"
            value={draft}
          />
        </View>

        <ActionButton
          accessibilityHint="Copies the draft to your clipboard. Mishigua does not submit the report."
          disabled={isCopying}
          fullWidth
          label={isCopying ? "Copying…" : "Copy draft"}
          onPress={copyDraft}
        />

        {copyState === "success" && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.status, styles.success, { color: colors.safe }]}
          >
            Draft copied to clipboard.
          </Text>
        )}
        {copyState === "error" && (
          <Text
            accessibilityLiveRegion="assertive"
            style={[styles.status, styles.error, { color: colors.text }]}
          >
            Copy did not complete. Try again or select and copy the draft yourself.
          </Text>
        )}

        <Text style={[styles.notice, { color: colors.muted, backgroundColor: colors.surface }]}>
          Your link and reason clear when you leave this screen. Copy only if you choose.
        </Text>
      </View>
    </>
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
    gap: 12,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 14,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  multiline: {
    minHeight: 96,
  },
  draft: {
    minHeight: 140,
  },
  status: {
    borderRadius: 13,
    borderWidth: 1,
    fontSize: 13,
    lineHeight: 19,
    padding: 12,
  },
  success: {
    borderColor: "#4CD3AE",
  },
  error: {
    borderColor: "#D6336C",
  },
  notice: {
    borderRadius: 13,
    fontSize: 12,
    lineHeight: 18,
    padding: 12,
  },
});
