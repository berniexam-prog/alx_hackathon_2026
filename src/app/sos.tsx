import * as SMS from "expo-sms";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Linking, StyleSheet, Text, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { ScreenShell } from "@/components/ScreenShell";
import { useApp } from "@/components/AppProvider";
import {
  ALL_CLEAR_MESSAGE,
  buildSosMessage,
  CONTINUE_WITHOUT_LOCATION,
  LOCATION_FAILURE_NOTICE,
  MAPS_DISCLOSURE,
  POLICE_NEAR_YOU_URL,
  POLICE_NUMBER,
  policeDialUrl,
  SOS_MESSAGE_NO_LOCATION,
  whatsappUrl,
  type SosContact,
} from "@/lib/sos";
import { loadSosContacts } from "@/lib/sosContactsStore";
import type { PendingFix } from "@/lib/sosLocation";
import { takeFixForSos } from "@/lib/sosSession";

type Phase = "starting" | "locationFailed" | "messaging" | "help";
type SmsOutcome = "sent" | "cancelled" | "unknown" | "unavailable" | "failed";
type ContactsState = "loaded" | "none" | "error";

// Everything here is transient: contacts list copy, location-derived message and outcomes live
// only in this screen's state and are dropped when it closes. Nothing is logged.
async function openSms(phones: string[], text: string): Promise<SmsOutcome> {
  try {
    if (!(await SMS.isAvailableAsync())) return "unavailable";
    const { result } = await SMS.sendSMSAsync(phones, text);
    return result;
  } catch {
    return "failed";
  }
}

async function openUrl(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

export default function SosScreen() {
  const { colors } = useApp();
  const [phase, setPhase] = useState<Phase>("starting");
  const [contacts, setContacts] = useState<SosContact[]>([]);
  const [contactsState, setContactsState] = useState<ContactsState>("loaded");
  const [message, setMessage] = useState(SOS_MESSAGE_NO_LOCATION);
  const [locationIncluded, setLocationIncluded] = useState(false);
  const [smsOutcome, setSmsOutcome] = useState<SmsOutcome | null>(null);
  const [allClearOutcome, setAllClearOutcome] = useState<SmsOutcome | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const mounted = useRef(true);
  const busy = useRef(false);
  const fixRef = useRef<PendingFix | null>(null);

  const dialPolice = async () => {
    const opened = await openUrl(policeDialUrl());
    if (!opened && mounted.current) {
      setActionError(`We couldn’t open the phone dialer. Dial ${POLICE_NUMBER} yourself.`);
    }
  };

  // D29 then D31: SMS composer to all saved contacts, then the dialer with 991, then help.
  const sendThenDial = async (recipients: SosContact[], text: string) => {
    setPhase("messaging");
    const outcome = await openSms(
      recipients.map((contact) => contact.phone),
      text,
    );
    if (!mounted.current) return;
    setSmsOutcome(outcome);
    await dialPolice();
    if (mounted.current) setPhase("help");
  };

  useEffect(() => {
    mounted.current = true;
    const fix = takeFixForSos();
    fixRef.current = fix;

    (async () => {
      let saved: SosContact[] = [];
      let state: ContactsState = "loaded";
      try {
        saved = await loadSosContacts();
        if (saved.length === 0) state = "none";
      } catch {
        state = "error";
      }
      if (!mounted.current) return;
      setContacts(saved);
      setContactsState(state);

      if (state !== "loaded") {
        // No one to message: go straight to the dialer and help screen.
        fix.cancel();
        await dialPolice();
        if (mounted.current) setPhase("help");
        return;
      }

      const result = await fix.promise;
      if (!mounted.current) return;
      if (result.status === "ok") {
        const text = buildSosMessage(result.coords);
        setMessage(text);
        setLocationIncluded(true);
        await sendThenDial(saved, text);
      } else {
        setPhase("locationFailed");
      }
    })();

    return () => {
      mounted.current = false;
      fix.cancel();
      fixRef.current = null;
    };
    // Runs once per SOS screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const guarded = (action: () => Promise<void>) => async () => {
    if (busy.current) return;
    busy.current = true;
    setActionError(null);
    try {
      await action();
    } finally {
      busy.current = false;
    }
  };

  const close = () => {
    fixRef.current?.cancel();
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const continueWithoutLocation = guarded(async () => {
    setMessage(SOS_MESSAGE_NO_LOCATION);
    setLocationIncluded(false);
    await sendThenDial(contacts, SOS_MESSAGE_NO_LOCATION);
  });

  const resendSms = guarded(async () => {
    const outcome = await openSms(
      contacts.map((contact) => contact.phone),
      message,
    );
    if (mounted.current) setSmsOutcome(outcome);
  });

  const sendAllClear = guarded(async () => {
    const outcome = await openSms(
      contacts.map((contact) => contact.phone),
      ALL_CLEAR_MESSAGE,
    );
    if (mounted.current) setAllClearOutcome(outcome);
  });

  const openPoliceNearYou = guarded(async () => {
    if (!(await openUrl(POLICE_NEAR_YOU_URL))) setActionError("We couldn’t open Google Maps.");
  });

  const openWhatsapp = (contact: SosContact) =>
    guarded(async () => {
      const url = whatsappUrl(contact.phone, message);
      if (!url || !(await openUrl(url))) setActionError("We couldn’t open WhatsApp.");
    });

  if (phase !== "help") {
    return (
      <ScreenShell showSos={false}>
        <Text style={[styles.eyebrow, { color: colors.danger }]}>SOS</Text>
        <Text style={[styles.title, { color: colors.text }]}>Sending SOS</Text>
        {phase === "locationFailed" ? (
          <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
            <Text accessibilityRole="alert" style={[styles.boxTitle, { color: colors.text }]}>
              {LOCATION_FAILURE_NOTICE}
            </Text>
            <View style={styles.boxAction}>
              <ActionButton fullWidth label={CONTINUE_WITHOUT_LOCATION} onPress={continueWithoutLocation} variant="danger" />
            </View>
          </View>
        ) : (
          <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.progressRow}>
              <ActivityIndicator color={colors.danger} />
              <Text style={[styles.boxTitle, { color: colors.text }]}>
                {phase === "messaging" ? "Opening your messages app…" : "Getting your location…"}
              </Text>
            </View>
            <Text style={[styles.small, { color: colors.muted }]}>{MAPS_DISCLOSURE}</Text>
          </View>
        )}
        <View style={styles.gap}>
          <ActionButton fullWidth label="Cancel SOS" onPress={close} variant="secondary" />
        </View>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell showSos={false}>
      <Text style={[styles.eyebrow, { color: colors.danger }]}>SOS</Text>
      <Text style={[styles.title, { color: colors.text }]}>Get help</Text>

      <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <SmsStatus
          contactsState={contactsState}
          outcome={smsOutcome}
          locationIncluded={locationIncluded}
          onResend={resendSms}
        />
        {actionError && (
          <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
            {actionError}
          </Text>
        )}
      </View>

      <View style={styles.stack}>
        <ActionButton fullWidth label={`Call police (${POLICE_NUMBER})`} onPress={guarded(dialPolice)} variant="danger" />
        <ActionButton
          fullWidth
          label="Police near you"
          accessibilityHint="Opens Google Maps to show police stations near you."
          onPress={openPoliceNearYou}
          variant="secondary"
        />
      </View>

      {contacts.length > 0 && (
        <>
          <Text style={[styles.section, { color: colors.text }]}>Send on WhatsApp</Text>
          <View style={styles.stack}>
            {contacts.map((contact) => {
              const available = whatsappUrl(contact.phone, message) !== null;
              return (
                <View key={contact.id}>
                  <ActionButton
                    fullWidth
                    disabled={!available}
                    label={`WhatsApp ${contact.name}`}
                    onPress={openWhatsapp(contact)}
                    variant="secondary"
                  />
                  {!available && (
                    <Text style={[styles.small, { color: colors.muted }]}>
                      Add the country code to this number to use WhatsApp.
                    </Text>
                  )}
                </View>
              );
            })}
          </View>

          <Text style={[styles.section, { color: colors.text }]}>When you are safe</Text>
          <ActionButton fullWidth label="I'm safe now" onPress={sendAllClear} variant="safe" />
          {allClearOutcome && (
            <Text style={[styles.small, { color: colors.muted }]}>{outcomeText(allClearOutcome, "all-clear")}</Text>
          )}
        </>
      )}

      {contactsState !== "loaded" && (
        <View style={styles.gap}>
          <ActionButton
            fullWidth
            label="Set up emergency contacts"
            onPress={() => router.replace("/sos-contacts")}
            variant="primary"
          />
        </View>
      )}

      <View style={styles.gap}>
        <ActionButton fullWidth label="Done" onPress={close} variant="secondary" />
      </View>
    </ScreenShell>
  );
}

function outcomeText(outcome: SmsOutcome, kind: "sos" | "all-clear"): string {
  const what = kind === "sos" ? "SOS message" : "“I'm safe now” message";
  switch (outcome) {
    case "sent":
      return `Your ${what} was sent from your messages app. SafeCircle can’t confirm it was delivered.`;
    case "unknown":
      return `Your messages app opened with your ${what}. Check there that it was sent.`;
    case "cancelled":
      return `Your ${what} was not sent.`;
    case "unavailable":
      return "Text messages aren’t available on this device. Use WhatsApp or call instead.";
    case "failed":
      return "We couldn’t open your messages app.";
  }
}

function SmsStatus({
  contactsState,
  outcome,
  locationIncluded,
  onResend,
}: {
  contactsState: ContactsState;
  outcome: SmsOutcome | null;
  locationIncluded: boolean;
  onResend: () => void;
}) {
  const { colors } = useApp();

  if (contactsState === "none") {
    return (
      <Text style={[styles.boxTitle, { color: colors.text }]}>
        You have no emergency contacts saved yet, so no message was prepared.
      </Text>
    );
  }
  if (contactsState === "error") {
    return (
      <Text style={[styles.boxTitle, { color: colors.text }]}>
        We couldn’t read your saved emergency contacts, so no message was prepared.
      </Text>
    );
  }

  return (
    <>
      {outcome && <Text style={[styles.boxTitle, { color: colors.text }]}>{outcomeText(outcome, "sos")}</Text>}
      <Text style={[styles.small, { color: colors.muted }]}>
        {locationIncluded
          ? "Your location was included as a Google Maps link."
          : "Your location was not included."}
      </Text>
      {(outcome === "cancelled" || outcome === "failed") && (
        <View style={styles.boxAction}>
          <ActionButton fullWidth label="Open SOS message again" onPress={onResend} variant="danger" />
        </View>
      )}
    </>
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
    marginBottom: 14,
  },
  box: {
    borderRadius: 13,
    borderWidth: 1,
    gap: 6,
    marginBottom: 14,
    padding: 14,
  },
  boxTitle: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
  },
  boxAction: {
    marginTop: 8,
  },
  progressRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  small: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
  error: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
  },
  section: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 18,
  },
  stack: {
    gap: 9,
  },
  gap: {
    marginTop: 16,
  },
});
