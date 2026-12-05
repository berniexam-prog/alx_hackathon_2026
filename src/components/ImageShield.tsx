import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { useApp } from "@/components/AppProvider";
import { candidateHash, compareHashes, referenceHashes } from "@/lib/phash";
import { pickImage, workingCopyLuminance } from "@/lib/imageShieldPipeline";
import { loadReference, saveReference, type ImageShieldReference } from "@/lib/imageShieldStore";
import { Breadcrumb } from "@/components/Breadcrumb";

type Busy = null | "reference" | "candidate";
type Outcome = null | "blocked" | "allowed" | "error";

export function ImageShield() {
  const { colors } = useApp();
  const [reference, setReference] = useState<ImageShieldReference | null>(null);
  const [loadingReference, setLoadingReference] = useState(true);
  const [candidateChosen, setCandidateChosen] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    loadReference()
      .then((saved) => mounted.current && setReference(saved))
      .catch(() => mounted.current && setOutcome("error"))
      .finally(() => mounted.current && setLoadingReference(false));
    return () => {
      mounted.current = false;
    };
  }, []);

  const chooseReference = async () => {
    let picked;
    try {
      picked = await pickImage();
    } catch {
      setOutcome("error");
      return;
    }
    if (!picked || !mounted.current) return; // Cancelled: change nothing.
    setBusy("reference");
    setOutcome(null);
    setCandidateChosen(false);
    try {
      const hashes = referenceHashes(await workingCopyLuminance(picked));
      const saved = await saveReference(hashes);
      if (mounted.current) setReference(saved);
    } catch {
      if (mounted.current) setOutcome("error");
    } finally {
      if (mounted.current) setBusy(null);
    }
  };

  const chooseCandidate = async () => {
    if (!reference) return;
    let picked;
    try {
      picked = await pickImage();
    } catch {
      setOutcome("error");
      return;
    }
    if (!picked || !mounted.current) return; // Cancelled: change nothing.
    setBusy("candidate");
    setOutcome(null);
    setCandidateChosen(true);
    try {
      const hash = candidateHash(await workingCopyLuminance(picked));
      const { result } = compareHashes(reference.perceptualHashes, hash);
      if (mounted.current) setOutcome(result);
    } catch {
      if (mounted.current) setOutcome("error");
    } finally {
      if (mounted.current) setBusy(null);
    }
  };

  const isBusy = busy !== null || loadingReference;
  const cardStyle = [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }];

  return (
    <>
      <Breadcrumb>Protect / Image Shield</Breadcrumb>
      <Text style={[styles.title, { color: colors.text }]}>Check an image</Text>
      <Text style={[styles.intro, { color: colors.muted }]}>
        Images are compared on this device and are never uploaded.
      </Text>

      <View style={styles.stack}>
        <View style={cardStyle}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>1. Your protected image</Text>
          <Text style={[styles.cardText, { color: colors.muted }]}>
            {reference ? "Image selected" : "Choose the image you want to protect."}
          </Text>
          {busy === "reference" || loadingReference ? (
            <ActivityIndicator color={colors.accent} style={styles.spinner} />
          ) : (
            <ActionButton
              disabled={isBusy}
              fullWidth
              label={reference ? "Change image" : "Choose image"}
              onPress={chooseReference}
              variant="secondary"
            />
          )}
        </View>

        <View style={cardStyle}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>2. Image to check</Text>
          <Text style={[styles.cardText, { color: colors.muted }]}>
            {candidateChosen ? "Image selected" : "Choose an image to compare."}
          </Text>
          <ActionButton
            disabled={isBusy || !reference}
            fullWidth
            label={candidateChosen ? "Change image" : "Choose image"}
            onPress={chooseCandidate}
            variant="secondary"
          />
        </View>

        {busy === "candidate" && (
          <Text
            accessibilityLiveRegion="polite"
            accessibilityRole="text"
            style={[styles.banner, { backgroundColor: colors.tint, color: colors.text, borderColor: colors.border }]}
          >
            Checking both images on this device…
          </Text>
        )}
        {busy === null && outcome === "blocked" && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.banner, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.danger }]}
          >
            <Text style={styles.strong}>Match found.</Text> The image looks similar to your protected
            image.
          </Text>
        )}
        {busy === null && outcome === "allowed" && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.banner, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.safe }]}
          >
            <Text style={styles.strong}>No match found.</Text> This image looks different from your
            protected image.
          </Text>
        )}
        {busy === null && outcome === "error" && (
          <Text
            accessibilityLiveRegion="assertive"
            style={[styles.banner, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.danger }]}
          >
            We could not check this image. Try another image.
          </Text>
        )}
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
  card: {
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
    padding: 14,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  cardText: {
    fontSize: 13,
    lineHeight: 19,
  },
  spinner: {
    minHeight: 44,
  },
  banner: {
    borderRadius: 13,
    borderWidth: 1,
    fontSize: 13,
    lineHeight: 19,
    padding: 12,
  },
  strong: {
    fontWeight: "600",
  },
});
