import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { ActionButton } from "@/components/ActionButton";
import { useApp } from "@/components/AppProvider";
import { Breadcrumb } from "@/components/Breadcrumb";
import { normalizeLink } from "@/lib/evidenceIndex";
import {
  addEvidence,
  clearVault,
  deleteEvidence,
  discardPicked,
  loadVault,
  pickScreenshot,
  type PickedScreenshot,
  type VaultEntry,
} from "@/lib/evidenceStore";

export const BACKUP_NOTICE =
  "Mishigua never uploads your evidence. Your phone's own backups may still include it, or copy it to a new phone. If you delete the app or lose your phone, your evidence may be lost.";

export function formatSavedAt(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function evidenceTitle(entry: Pick<VaultEntry, "capturedAt">) {
  return `Screenshot · ${formatSavedAt(entry.capturedAt)}`;
}

type Confirm = null | { kind: "delete"; id: string } | { kind: "clear" };
type Busy = null | "picking" | "saving" | "deleting" | "clearing";

export function EvidenceVault() {
  const { colors } = useApp();
  const [entries, setEntries] = useState<VaultEntry[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [pending, setPending] = useState<PickedScreenshot | null>(null);
  const [linkText, setLinkText] = useState("");
  const [linkInvalid, setLinkInvalid] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const mounted = useRef(true);
  const pendingRef = useRef<PickedScreenshot | null>(null);

  const refresh = useCallback(async () => {
    try {
      const loaded = await loadVault();
      if (!mounted.current) return;
      setEntries(loaded);
      setLoadFailed(false);
    } catch {
      if (mounted.current) setLoadFailed(true);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // Leaving the screen drops an unsaved pick and its temporary copy.
      discardPicked(pendingRef.current);
      pendingRef.current = null;
    };
  }, []);

  // Reload on focus (e.g. after returning from the review screen).
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const setPendingPick = (next: PickedScreenshot | null) => {
    pendingRef.current = next;
    setPending(next);
  };

  const startAdd = async () => {
    setSaveFailed(false);
    setActionError(null);
    setConfirm(null);
    setBusy("picking");
    try {
      const picked = await pickScreenshot();
      if (!mounted.current) {
        discardPicked(picked);
        return;
      }
      if (!picked) return; // Cancelled: change nothing.
      setLinkText("");
      setLinkInvalid(false);
      setPendingPick(picked);
    } catch {
      if (mounted.current) setSaveFailed(true);
    } finally {
      if (mounted.current) setBusy(null);
    }
  };

  const cancelAdd = () => {
    discardPicked(pending);
    setPendingPick(null);
    setLinkText("");
    setLinkInvalid(false);
  };

  const saveAdd = async () => {
    if (!pending || busy) return;
    const link = normalizeLink(linkText);
    if (!link.ok) {
      setLinkInvalid(true);
      return;
    }
    setBusy("saving");
    setSaveFailed(false);
    try {
      const saved = await addEvidence(pending, link.link);
      discardPicked(pending);
      if (!mounted.current) return;
      setPendingPick(null);
      setLinkText("");
      setJustAddedId(saved.id);
      await refresh();
    } catch {
      discardPicked(pending);
      if (!mounted.current) return;
      setPendingPick(null);
      setSaveFailed(true);
    } finally {
      if (mounted.current) setBusy(null);
    }
  };

  const confirmDelete = async (id: string) => {
    setBusy("deleting");
    setActionError(null);
    try {
      await deleteEvidence(id);
      if (mounted.current) setConfirm(null);
    } catch {
      if (mounted.current) setActionError("We could not delete this item. Try again.");
    } finally {
      if (mounted.current) {
        setBusy(null);
        await refresh();
      }
    }
  };

  const confirmClear = async () => {
    setBusy("clearing");
    setActionError(null);
    try {
      await clearVault();
      if (mounted.current) {
        setConfirm(null);
        setJustAddedId(null);
      }
    } catch {
      if (mounted.current) setActionError("We could not clear the vault. Try again.");
    } finally {
      if (mounted.current) {
        setBusy(null);
        await refresh();
      }
    }
  };

  const openReview = (id: string) =>
    router.push({ pathname: "/protect/evidence-review", params: { id } });

  const card = [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }];
  const isBusy = busy !== null;

  const eyebrow = (
    <Breadcrumb>Protect / Evidence Vault</Breadcrumb>
  );
  const notice = (
    <Text style={[styles.notice, { backgroundColor: colors.tint, borderColor: colors.border, color: colors.text }]}>
      {BACKUP_NOTICE}
    </Text>
  );
  const saveError = saveFailed && (
    <Text
      accessibilityLiveRegion="assertive"
      accessibilityRole="alert"
      style={[styles.warning, { backgroundColor: colors.surface, borderColor: colors.danger, color: colors.text }]}
    >
      We could not save this item. Your evidence has not been added.
    </Text>
  );

  // Confirm step after picking (Question 3 = B).
  if (pending) {
    return (
      <>
        {eyebrow}
        <Text style={[styles.title, { color: colors.text }]}>Save this screenshot?</Text>
        <View style={[card, styles.stackGap]}>
          <Image
            accessibilityIgnoresInvertColors
            accessibilityLabel="Selected screenshot"
            contentFit="contain"
            cachePolicy="memory"
            source={{ uri: pending.uri }}
            style={[styles.preview, { backgroundColor: colors.tint }]}
          />
          <Text style={[styles.label, { color: colors.text }]} nativeID="evidenceLinkLabel">
            Link (optional)
          </Text>
          <Text style={[styles.cardText, { color: colors.muted }]}>
            Paste the link to the post or message, if you have it.
          </Text>
          <TextInput
            accessibilityLabelledBy="evidenceLinkLabel"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect={false}
            editable={!isBusy}
            inputMode="url"
            keyboardType="url"
            onChangeText={(value) => {
              setLinkText(value);
              setLinkInvalid(false);
            }}
            placeholder="tiktok.com/…"
            placeholderTextColor={colors.muted}
            returnKeyType="done"
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: linkInvalid ? colors.danger : colors.border,
                color: colors.text,
              },
            ]}
            textContentType="URL"
            value={linkText}
          />
          {linkInvalid && (
            <Text accessibilityLiveRegion="polite" style={[styles.cardText, { color: colors.danger }]}>
              Enter a link like tiktok.com/…, or leave it empty.
            </Text>
          )}
          {busy === "saving" ? (
            <ActivityIndicator accessibilityLabel="Saving" color={colors.accent} style={styles.spinner} />
          ) : (
            <View style={styles.buttonRow}>
              <View style={styles.flex}>
                <ActionButton fullWidth label="Save to vault" onPress={saveAdd} />
              </View>
              <View style={styles.flex}>
                <ActionButton fullWidth label="Cancel" onPress={cancelAdd} variant="secondary" />
              </View>
            </View>
          )}
        </View>
        {notice}
      </>
    );
  }

  if (loadFailed) {
    return (
      <>
        {eyebrow}
        <Text style={[styles.title, { color: colors.text }]}>Evidence Vault</Text>
        <Text
          accessibilityRole="alert"
          style={[styles.warning, styles.topGap, { backgroundColor: colors.surface, borderColor: colors.danger, color: colors.text }]}
        >
          We could not open your vault. Nothing has been deleted.
        </Text>
        <View style={styles.topGap}>
          <ActionButton label="Try again" onPress={() => void refresh()} variant="secondary" />
        </View>
      </>
    );
  }

  if (entries === null) {
    return (
      <>
        {eyebrow}
        <ActivityIndicator accessibilityLabel="Loading" color={colors.accent} style={styles.spinner} />
      </>
    );
  }

  const addButton =
    busy === "picking" ? (
      <ActivityIndicator accessibilityLabel="Opening photos" color={colors.accent} style={styles.spinner} />
    ) : (
      <ActionButton disabled={isBusy} fullWidth label="Add screenshot" onPress={startAdd} />
    );

  if (entries.length === 0) {
    return (
      <>
        {eyebrow}
        <Text style={[styles.title, { color: colors.text }]}>Your evidence, on this device.</Text>
        <Text style={[styles.intro, { color: colors.muted }]}>
          Items stay here until you delete them. No automatic expiry.
        </Text>
        <View style={[card, styles.empty]}>
          <View style={[styles.symbol, { backgroundColor: colors.tint }]}>
            <Text style={[styles.symbolText, { color: colors.accent }]}>EV</Text>
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Your vault is empty</Text>
          <Text style={[styles.cardText, styles.centered, { color: colors.muted }]}>
            Add a screenshot when you are ready.
          </Text>
          {addButton}
        </View>
        {saveError}
        {notice}
      </>
    );
  }

  const count = entries.length;
  return (
    <>
      {eyebrow}
      <Text style={[styles.title, { color: colors.text }]}>Evidence Vault</Text>
      <Text style={[styles.intro, { color: colors.muted }]}>
        {count === 1 ? "1 item saved on this device." : `${count} items saved on this device.`}
      </Text>
      {addButton}
      {saveError}

      <View style={[styles.stack, styles.topGap]}>
        {entries.map((entry) => (
          <View key={entry.id} style={card}>
            <View style={styles.itemRow}>
              {entry.available ? (
                <Pressable
                  accessibilityHint="Opens the screenshot full size."
                  accessibilityLabel={`Review ${evidenceTitle(entry)}`}
                  accessibilityRole="button"
                  disabled={isBusy}
                  onPress={() => openReview(entry.id)}
                >
                  <Image
                    accessibilityIgnoresInvertColors
                    cachePolicy="memory"
                    contentFit="cover"
                    recyclingKey={entry.id}
                    source={{ uri: entry.uri }}
                    style={[styles.thumb, { backgroundColor: colors.tint, borderColor: colors.border }]}
                  />
                </Pressable>
              ) : (
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={[styles.thumb, styles.thumbMissing, { backgroundColor: colors.tint, borderColor: colors.border }]}
                >
                  <Text style={[styles.symbolText, { color: colors.muted }]}>—</Text>
                </View>
              )}
              <View style={[styles.flex, styles.itemText]}>
                {!entry.available ? (
                  <Badge color={colors.danger} label="Unavailable" />
                ) : entry.id === justAddedId ? (
                  <Badge color={colors.safe} label="Saved just now" />
                ) : null}
                <Text style={[styles.cardTitle, { color: colors.text }]}>{evidenceTitle(entry)}</Text>
                <Text numberOfLines={2} selectable style={[styles.cardText, { color: colors.muted }]}>
                  {entry.available
                    ? (entry.sourceLink ?? "No link added")
                    : "This screenshot is no longer on this device."}
                </Text>
              </View>
            </View>
            <View style={styles.buttonRow}>
              <View style={styles.flex}>
                <ActionButton
                  disabled={isBusy || !entry.available}
                  fullWidth
                  label="Review"
                  onPress={() => openReview(entry.id)}
                  variant="secondary"
                />
              </View>
              <View style={styles.flex}>
                <ActionButton
                  disabled={isBusy}
                  fullWidth
                  label="Delete"
                  onPress={() => {
                    setActionError(null);
                    setConfirm({ kind: "delete", id: entry.id });
                  }}
                  variant="secondary"
                />
              </View>
            </View>
            {confirm?.kind === "delete" && confirm.id === entry.id && (
              <ConfirmBox
                busy={busy === "deleting"}
                confirmLabel="Delete item"
                keepLabel="Keep item"
                message="Delete this item from this device? This cannot be undone."
                onConfirm={() => void confirmDelete(entry.id)}
                onKeep={() => setConfirm(null)}
              />
            )}
          </View>
        ))}
      </View>

      {actionError && (
        <Text
          accessibilityRole="alert"
          style={[styles.warning, styles.topGap, { backgroundColor: colors.surface, borderColor: colors.danger, color: colors.text }]}
        >
          {actionError}
        </Text>
      )}

      <Text style={[styles.sectionTitle, styles.sectionGap, { color: colors.text }]}>Vault controls</Text>
      <ActionButton
        disabled={isBusy}
        label="Clear vault"
        onPress={() => {
          setActionError(null);
          setConfirm({ kind: "clear" });
        }}
        variant="secondary"
      />
      {confirm?.kind === "clear" && (
        <View style={styles.topGap}>
          <ConfirmBox
            busy={busy === "clearing"}
            confirmLabel="Clear vault"
            keepLabel="Keep items"
            message="Clear all evidence from this device? This cannot be undone."
            onConfirm={() => void confirmClear()}
            onKeep={() => setConfirm(null)}
          />
        </View>
      )}
      {notice}
    </>
  );
}

function Badge({ color, label }: { color: string; label: string }) {
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

function ConfirmBox({
  busy,
  confirmLabel,
  keepLabel,
  message,
  onConfirm,
  onKeep,
}: {
  busy: boolean;
  confirmLabel: string;
  keepLabel: string;
  message: string;
  onConfirm: () => void;
  onKeep: () => void;
}) {
  const { colors } = useApp();
  return (
    <View
      accessibilityRole="alert"
      style={[styles.confirm, { backgroundColor: colors.surface, borderColor: colors.danger }]}
    >
      <Text style={[styles.cardText, { color: colors.text }]}>{message}</Text>
      {busy ? (
        <ActivityIndicator color={colors.danger} style={styles.spinner} />
      ) : (
        <View style={styles.buttonRow}>
          <View style={styles.flex}>
            <ActionButton fullWidth label={keepLabel} onPress={onKeep} variant="secondary" />
          </View>
          <View style={styles.flex}>
            <ActionButton fullWidth label={confirmLabel} onPress={onConfirm} variant="danger" />
          </View>
        </View>
      )}
    </View>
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
    marginBottom: 14,
  },
  intro: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 18,
    marginTop: -7,
  },
  stack: {
    gap: 12,
  },
  stackGap: {
    gap: 10,
  },
  topGap: {
    marginTop: 12,
  },
  sectionGap: {
    marginBottom: 10,
    marginTop: 24,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
    padding: 14,
  },
  empty: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 22,
  },
  symbol: {
    alignItems: "center",
    borderRadius: 12,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  symbolText: {
    fontSize: 13,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  centered: {
    marginBottom: 4,
    textAlign: "center",
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  cardText: {
    fontSize: 13,
    lineHeight: 19,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
  },
  input: {
    borderRadius: 11,
    borderWidth: 1,
    fontSize: 14,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  itemRow: {
    flexDirection: "row",
    gap: 12,
  },
  itemText: {
    gap: 6,
  },
  thumb: {
    borderRadius: 10,
    borderWidth: 1,
    height: 72,
    width: 72,
  },
  thumbMissing: {
    alignItems: "center",
    justifyContent: "center",
  },
  preview: {
    borderRadius: 10,
    height: 220,
    width: "100%",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 8,
  },
  flex: {
    flex: 1,
  },
  spinner: {
    minHeight: 44,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  warning: {
    borderRadius: 13,
    borderWidth: 1,
    fontSize: 13,
    lineHeight: 19,
    padding: 12,
  },
  confirm: {
    borderRadius: 13,
    borderWidth: 1,
    gap: 10,
    padding: 12,
  },
  notice: {
    borderRadius: 13,
    borderWidth: 1,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 20,
    padding: 12,
  },
});
