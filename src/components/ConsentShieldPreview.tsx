import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { useApp } from "@/components/AppProvider";
import { Breadcrumb } from "@/components/Breadcrumb";

/**
 * Consent Shield concept preview (task 007, D45). Everything here is
 * simulated: no camera, no face detection, no network, nothing stored.
 */

type Verify = "idle" | "checking" | "done";
type Permission = "block" | "ask" | "allow";
type Upload = "none" | "pending" | "approved" | "declined";

const PERMISSIONS: { id: Permission; label: string; description: string }[] = [
  { id: "block", label: "Block automatically", description: "It is not posted." },
  { id: "ask", label: "Ask me first", description: "It waits until you approve or decline." },
  { id: "allow", label: "Allow", description: "It is posted as normal." },
];

const WHAT_IT_WOULD_TAKE = [
  "Platforms would need to agree to check uploads, as some already do for known abusive images.",
  "You enrol your face once. When an upload matches it, the request comes to you, and the poster is never told who you are.",
  "Face data is highly sensitive: it must be protected, minimised and deletable on request.",
  "Lookalikes, twins and group photos need human review and an appeal route.",
  "News and public-interest content need clear exceptions.",
  "You can withdraw an approval at any time and the post is taken down.",
  "Today, Mishigua’s working Image Shield protects specific photos without storing any face data.",
];

const SIMULATED_CHECK_MS = 2000;

export function ConsentShieldPreview() {
  const { colors } = useApp();
  const [verify, setVerify] = useState<Verify>("idle");
  const [permission, setPermission] = useState<Permission | null>(null);
  const [upload, setUpload] = useState<Upload>("none");
  const [showDetails, setShowDetails] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setVerify("idle");
    setPermission(null);
    setUpload("none");
    setShowDetails(false);
  }, []);

  // Nothing is kept: leaving the screen starts the preview over.
  useFocusEffect(useCallback(() => reset, [reset]));
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const startVerification = () => {
    setVerify("checking");
    timer.current = setTimeout(() => setVerify("done"), SIMULATED_CHECK_MS);
  };

  const choosePermission = (id: Permission) => {
    setPermission(id);
    setUpload("none");
  };

  const card = [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }];
  const muted = { color: colors.muted };
  const strong = { color: colors.text };
  const step2Enabled = verify === "done";
  const step3Enabled = step2Enabled && permission !== null;

  return (
    <>
      <Breadcrumb>Protect / Consent Shield</Breadcrumb>
      <Text style={[styles.title, strong]}>Your face, your permission</Text>
      <Text style={[styles.intro, muted]}>
        A preview of how Mishigua could work with social platforms in the future.
      </Text>

      <View style={styles.stack}>
        <Text
          accessibilityRole="text"
          style={[styles.banner, { backgroundColor: colors.tint, borderColor: colors.accent, color: colors.text }]}
        >
          <Text style={styles.bold}>Concept preview.</Text> Nothing here recognises faces or
          contacts any platform. Results are simulated.
        </Text>

        {/* Step 1 */}
        <View style={card}>
          <Text style={[styles.cardTitle, strong]}>1. Verify it’s you</Text>
          <Text style={[styles.cardText, muted]}>
            When you create an account, a short live video proves you are the account owner.
          </Text>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={styles.faceWrap}
          >
            <View style={[styles.face, { borderColor: verify === "done" ? colors.safe : colors.accent }]}>
              <View style={styles.eyes}>
                <View style={[styles.eye, { backgroundColor: colors.muted }]} />
                <View style={[styles.eye, { backgroundColor: colors.muted }]} />
              </View>
              <View style={[styles.mouth, { borderColor: colors.muted }]} />
            </View>
          </View>
          {verify === "idle" && (
            <ActionButton fullWidth label="Start verification" onPress={startVerification} />
          )}
          {verify === "checking" && (
            <Text accessibilityLiveRegion="polite" style={[styles.status, muted]}>
              Checking it’s really you… (simulated)
            </Text>
          )}
          {verify === "done" && (
            <Text accessibilityLiveRegion="polite" style={[styles.status, styles.bold, { color: colors.safe }]}>
              ✓ Verified (simulated)
            </Text>
          )}
        </View>

        {/* Step 2 */}
        <View style={[card, !step2Enabled && styles.locked]}>
          <Text style={[styles.cardTitle, strong]}>2. Choose your permission</Text>
          <Text style={[styles.cardText, muted]}>
            When someone posts content that shows you, the platform follows your choice.
          </Text>
          <View accessibilityRole="radiogroup" style={styles.options}>
            {PERMISSIONS.map((option) => {
              const selected = permission === option.id;
              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled: !step2Enabled }}
                  disabled={!step2Enabled}
                  onPress={() => choosePermission(option.id)}
                  style={[
                    styles.option,
                    {
                      backgroundColor: selected ? colors.tint : colors.surface,
                      borderColor: selected ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <View style={[styles.radio, { borderColor: selected ? colors.accent : colors.border }]}>
                    {selected && <View style={[styles.radioDot, { backgroundColor: colors.accent }]} />}
                  </View>
                  <View style={styles.optionText}>
                    <Text style={[styles.optionLabel, strong]}>{option.label}</Text>
                    <Text style={[styles.cardText, muted]}>{option.description}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Step 3 */}
        <View style={[card, !step3Enabled && styles.locked]}>
          <Text style={[styles.cardTitle, strong]}>3. Try it</Text>
          <Text style={[styles.cardText, muted]}>Imagine another account uploads a photo of you.</Text>
          <ActionButton
            disabled={!step3Enabled}
            fullWidth
            label="Simulate an upload"
            onPress={() => setUpload("pending")}
            variant="secondary"
          />

          {upload !== "none" && permission === "block" && (
            <Text accessibilityLiveRegion="polite" style={[styles.banner, { borderColor: colors.danger, color: colors.text }]}>
              <Text style={styles.bold}>Blocked.</Text> The upload showed you, and your setting is
              Block automatically. The poster is told it can’t be published.
            </Text>
          )}
          {upload !== "none" && permission === "allow" && (
            <Text accessibilityLiveRegion="polite" style={[styles.banner, { borderColor: colors.safe, color: colors.text }]}>
              <Text style={styles.bold}>Posted.</Text> Your setting is Allow.
            </Text>
          )}
          {permission === "ask" && upload === "pending" && (
            <>
              <Text accessibilityLiveRegion="polite" style={[styles.banner, { borderColor: colors.accent, color: colors.text }]}>
                <Text style={styles.bold}>Waiting for you.</Text> An upload shows you. Do you approve
                it?
              </Text>
              <Text style={[styles.note, muted]}>
                For sensitive content, you would confirm with a short live video.
              </Text>
              <View style={styles.row}>
                <View style={styles.rowItem}>
                  <ActionButton fullWidth label="Approve" onPress={() => setUpload("approved")} variant="secondary" />
                </View>
                <View style={styles.rowItem}>
                  <ActionButton fullWidth label="Decline" onPress={() => setUpload("declined")} variant="secondary" />
                </View>
              </View>
            </>
          )}
          {permission === "ask" && upload === "approved" && (
            <Text accessibilityLiveRegion="polite" style={[styles.banner, { borderColor: colors.safe, color: colors.text }]}>
              <Text style={styles.bold}>Approved.</Text> It is now posted.
            </Text>
          )}
          {permission === "ask" && upload === "declined" && (
            <Text accessibilityLiveRegion="polite" style={[styles.banner, { borderColor: colors.danger, color: colors.text }]}>
              <Text style={styles.bold}>Declined.</Text> It is not posted.
            </Text>
          )}

          {verify !== "idle" && (
            <Pressable accessibilityRole="button" onPress={reset} style={styles.link}>
              <Text style={[styles.linkText, { color: colors.accent }]}>Start over</Text>
            </Pressable>
          )}
        </View>

        {/* What it would take */}
        <View style={card}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showDetails }}
            onPress={() => setShowDetails((open) => !open)}
            style={styles.disclosure}
          >
            <Text style={[styles.cardTitle, strong]}>What it would take</Text>
            <Text style={[styles.linkText, { color: colors.accent }]}>{showDetails ? "Hide" : "Show"}</Text>
          </Pressable>
          {showDetails &&
            WHAT_IT_WOULD_TAKE.map((line) => (
              <View key={line} style={styles.bulletRow}>
                <Text style={[styles.cardText, muted]}>•</Text>
                <Text style={[styles.cardText, styles.bulletText, muted]}>{line}</Text>
              </View>
            ))}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontSize: 11, fontWeight: "600", letterSpacing: 1, marginBottom: 8, textTransform: "uppercase" },
  title: { fontSize: 24, fontWeight: "600", lineHeight: 30 },
  intro: { fontSize: 14, lineHeight: 20, marginBottom: 18, marginTop: 7 },
  stack: { gap: 12 },
  banner: { borderRadius: 13, borderWidth: 1, fontSize: 13, lineHeight: 19, padding: 12 },
  bold: { fontWeight: "600" },
  card: { borderRadius: 14, borderWidth: 1, gap: 8, padding: 14 },
  locked: { opacity: 0.55 },
  cardTitle: { fontSize: 14, fontWeight: "600" },
  cardText: { fontSize: 13, lineHeight: 19 },
  faceWrap: { alignItems: "center", paddingVertical: 6 },
  face: {
    alignItems: "center",
    borderRadius: 40,
    borderStyle: "dashed",
    borderWidth: 2,
    height: 88,
    justifyContent: "center",
    width: 72,
  },
  eyes: { flexDirection: "row", gap: 16, marginBottom: 12 },
  eye: { borderRadius: 3, height: 6, width: 6 },
  mouth: { borderBottomWidth: 2, borderRadius: 10, height: 10, width: 22 },
  status: { fontSize: 13, lineHeight: 19, minHeight: 44, textAlignVertical: "center" },
  options: { gap: 8 },
  option: { alignItems: "center", borderRadius: 12, borderWidth: 1, flexDirection: "row", gap: 10, minHeight: 56, padding: 12 },
  radio: { alignItems: "center", borderRadius: 10, borderWidth: 2, height: 20, justifyContent: "center", width: 20 },
  radioDot: { borderRadius: 5, height: 10, width: 10 },
  optionText: { flex: 1 },
  optionLabel: { fontSize: 14, fontWeight: "600" },
  note: { fontSize: 12, lineHeight: 18 },
  row: { flexDirection: "row", gap: 8 },
  rowItem: { flex: 1 },
  link: { alignSelf: "flex-start", justifyContent: "center", minHeight: 44 },
  linkText: { fontSize: 13, fontWeight: "600" },
  disclosure: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", minHeight: 44 },
  bulletRow: { flexDirection: "row", gap: 8 },
  bulletText: { flex: 1 },
});
