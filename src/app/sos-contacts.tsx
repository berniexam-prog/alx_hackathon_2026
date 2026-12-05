import { presentContactPickerAsync } from "expo-contacts/legacy";
import { useCallback, useEffect, useState } from "react";
import { AppState, Linking, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { ScreenShell } from "@/components/ScreenShell";
import { useApp } from "@/components/AppProvider";
import { Breadcrumb } from "@/components/Breadcrumb";
import { MAPS_DISCLOSURE, MAX_SOS_CONTACTS, validateContact, type SosContact } from "@/lib/sos";
import {
  clearPickerCache,
  deleteSosContactsFile,
  loadSosContacts,
  newContactId,
  saveSosContacts,
} from "@/lib/sosContactsStore";
import { getLocationAccess, requestLocationAccess, type LocationAccess } from "@/lib/sosLocation";

type LoadState = "loading" | "ready" | "error";
type Form = { id: string; name: string; phone: string; isNew: boolean };

export default function SosContactsScreen() {
  const { colors } = useApp();
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [contacts, setContacts] = useState<SosContact[]>([]);
  const [form, setForm] = useState<Form | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pickedNumbers, setPickedNumbers] = useState<string[]>([]);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saving, setSaving] = useState(false);
  const [locationAccess, setLocationAccess] = useState<LocationAccess | null>(null);

  const fetchContacts = useCallback(
    () =>
      loadSosContacts().then(
        (saved) => {
          setContacts(saved);
          setLoadState("ready");
        },
        () => setLoadState("error"),
      ),
    [],
  );

  const retryLoad = () => {
    setLoadState("loading");
    fetchContacts();
  };

  const refreshLocation = useCallback(
    () =>
      getLocationAccess().then(
        (access) => setLocationAccess(access),
        () => setLocationAccess(null),
      ),
    [],
  );

  useEffect(() => {
    fetchContacts();
    refreshLocation();
    // Returning from the Settings app may have changed the permission.
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refreshLocation();
    });
    return () => subscription.remove();
  }, [fetchContacts, refreshLocation]);

  const persist = async (next: SosContact[]) => {
    setSaving(true);
    try {
      await saveSosContacts(next);
      setContacts(next);
      return true;
    } catch {
      setFormError("We couldn’t save your contacts. Try again.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const startAdd = () => {
    setForm({ id: newContactId(), name: "", phone: "", isNew: true });
    setFormError(null);
    setPickedNumbers([]);
  };

  const startEdit = (contact: SosContact) => {
    setForm({ ...contact, isNew: false });
    setFormError(null);
    setPickedNumbers([]);
    setConfirmRemoveId(null);
  };

  const cancelForm = () => {
    setForm(null);
    setFormError(null);
    setPickedNumbers([]);
  };

  const saveForm = async () => {
    if (!form || saving) return;
    const result = validateContact(form.name, form.phone, contacts, form.id);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    const next = form.isNew
      ? [...contacts, result.contact]
      : contacts.map((contact) => (contact.id === form.id ? result.contact : contact));
    if (await persist(next)) cancelForm();
  };

  const remove = async (id: string) => {
    if (saving) return;
    if (await persist(contacts.filter((contact) => contact.id !== id))) setConfirmRemoveId(null);
  };

  const resetFile = async () => {
    try {
      await deleteSosContactsFile();
      setConfirmReset(false);
      retryLoad();
    } catch {
      setFormError("We couldn’t remove the saved contacts. Try again.");
    }
  };

  // iPhone only: the system picker shares just the chosen contact, with no permission (D26, D42).
  const pickContact = async () => {
    if (!form) return;
    try {
      const picked = await presentContactPickerAsync();
      clearPickerCache();
      if (!picked) return;
      const numbers = (picked.phoneNumbers ?? [])
        .map((entry) => entry.number ?? "")
        .filter((number) => number.trim().length > 0);
      if (numbers.length === 0) {
        setFormError("That contact has no phone number.");
        return;
      }
      setForm({ ...form, name: picked.name ?? form.name, phone: numbers[0] });
      setPickedNumbers(numbers.length > 1 ? numbers : []);
      setFormError(null);
    } catch {
      clearPickerCache();
      setFormError("We couldn’t open your contacts.");
    }
  };

  const allowLocation = async () => {
    try {
      setLocationAccess(await requestLocationAccess());
    } catch {
      setLocationAccess(null);
    }
  };

  const inputStyle = [styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }];

  return (
    <ScreenShell>
      <Breadcrumb>SOS setup</Breadcrumb>
      <Text style={[styles.title, { color: colors.text }]}>Emergency contacts</Text>
      <Text style={[styles.intro, { color: colors.muted }]}>
        Up to {MAX_SOS_CONTACTS} people who get your SOS message. They are saved only on this phone.
      </Text>

      {loadState === "loading" && <Text style={[styles.small, { color: colors.muted }]}>Loading your contacts…</Text>}

      {loadState === "error" && (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
          <Text accessibilityRole="alert" style={[styles.cardTitle, { color: colors.text }]}>
            We couldn’t read your saved contacts.
          </Text>
          <View style={styles.row}>
            <ActionButton label="Try again" onPress={retryLoad} variant="secondary" />
            <ActionButton label="Remove saved contacts" onPress={() => setConfirmReset(true)} variant="secondary" />
          </View>
          {confirmReset && (
            <View style={styles.confirm}>
              <Text style={[styles.small, { color: colors.text }]}>
                Remove the saved contacts file from this phone? You can add contacts again afterwards.
              </Text>
              <View style={styles.row}>
                <ActionButton label="Keep" onPress={() => setConfirmReset(false)} variant="secondary" />
                <ActionButton label="Remove" onPress={resetFile} variant="danger" />
              </View>
            </View>
          )}
        </View>
      )}

      {loadState === "ready" && (
        <View style={styles.stack}>
          {contacts.length === 0 && !form && (
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>No emergency contacts yet</Text>
              <Text style={[styles.small, { color: colors.muted }]}>
                Add someone you trust. When you send an SOS, your messages app opens with a message to them.
              </Text>
            </View>
          )}

          {contacts.map((contact) => (
            <View key={contact.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{contact.name}</Text>
              <Text style={[styles.small, { color: colors.muted }]}>{contact.phone}</Text>
              {confirmRemoveId === contact.id ? (
                <View style={styles.confirm}>
                  <Text style={[styles.small, { color: colors.text }]}>Remove {contact.name}?</Text>
                  <View style={styles.row}>
                    <ActionButton label="Keep" onPress={() => setConfirmRemoveId(null)} variant="secondary" />
                    <ActionButton label="Remove" onPress={() => remove(contact.id)} variant="danger" disabled={saving} />
                  </View>
                </View>
              ) : (
                <View style={styles.row}>
                  <ActionButton label="Edit" onPress={() => startEdit(contact)} variant="secondary" />
                  <ActionButton label="Remove" onPress={() => setConfirmRemoveId(contact.id)} variant="secondary" />
                </View>
              )}
            </View>
          ))}

          {form ? (
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.accent }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {form.isNew ? "Add a contact" : "Edit contact"}
              </Text>
              {Platform.OS === "ios" && (
                <ActionButton label="Choose from contacts" onPress={pickContact} variant="secondary" />
              )}
              <Text style={[styles.label, { color: colors.text }]}>Name</Text>
              <TextInput
                accessibilityLabel="Name"
                autoComplete="off"
                onChangeText={(name) => setForm({ ...form, name })}
                placeholder="Name"
                placeholderTextColor={colors.muted}
                style={inputStyle}
                value={form.name}
              />
              <Text style={[styles.label, { color: colors.text }]}>Phone number</Text>
              <TextInput
                accessibilityLabel="Phone number"
                autoComplete="off"
                keyboardType="phone-pad"
                onChangeText={(phone) => setForm({ ...form, phone })}
                placeholder="09… or +251…"
                placeholderTextColor={colors.muted}
                style={inputStyle}
                value={form.phone}
              />
              {pickedNumbers.length > 0 && (
                <View style={styles.chips}>
                  {pickedNumbers.map((number) => (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: number === form.phone }}
                      key={number}
                      onPress={() => setForm({ ...form, phone: number })}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: number === form.phone ? colors.tint : colors.surface,
                          borderColor: number === form.phone ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: colors.text }]}>{number}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
              {formError && (
                <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
                  {formError}
                </Text>
              )}
              <View style={styles.row}>
                <ActionButton label="Cancel" onPress={cancelForm} variant="secondary" />
                <ActionButton label={saving ? "Saving…" : "Save contact"} onPress={saveForm} disabled={saving} />
              </View>
            </View>
          ) : contacts.length < MAX_SOS_CONTACTS ? (
            <ActionButton fullWidth label="Add a contact" onPress={startAdd} />
          ) : (
            <Text style={[styles.small, { color: colors.muted }]}>
              You have saved {MAX_SOS_CONTACTS} contacts, the most Mishigua allows.
            </Text>
          )}
          {!form && formError && (
            <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
              {formError}
            </Text>
          )}
        </View>
      )}

      <Text style={[styles.section, { color: colors.text }]}>Location for SOS</Text>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.small, { color: colors.muted }]}>{MAPS_DISCLOSURE}</Text>
        {locationAccess === "granted" && (
          <Text style={[styles.cardTitle, { color: colors.safe }]}>Location is allowed for SOS.</Text>
        )}
        {locationAccess === "can-ask" && <ActionButton label="Allow location" onPress={allowLocation} />}
        {locationAccess === "blocked" && (
          <>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Location is turned off for Mishigua. SOS will be sent without it.
            </Text>
            <ActionButton label="Open settings" onPress={() => Linking.openSettings()} variant="secondary" />
          </>
        )}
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
    gap: 8,
    padding: 14,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  small: {
    fontSize: 13,
    lineHeight: 19,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },
  input: {
    borderRadius: 11,
    borderWidth: 1,
    fontSize: 15,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  confirm: {
    gap: 6,
    marginTop: 4,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  error: {
    fontSize: 13,
    fontWeight: "600",
  },
  section: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 22,
  },
});
