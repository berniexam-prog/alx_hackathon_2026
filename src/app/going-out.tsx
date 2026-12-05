import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { ScreenShell } from "@/components/ScreenShell";
import { useApp } from "@/components/AppProvider";
import { Breadcrumb } from "@/components/Breadcrumb";
import {
  cancelCheckInReminders,
  ensureNotificationPermission,
  scheduleCheckInReminders,
} from "@/lib/checkInNotifications";
import {
  buildGoingOutMessage,
  CHECK_IN_CHOICES_MIN,
  checkInChoiceLabel,
  DEFAULT_CHECK_IN_MIN,
  formatCheckInTime,
  MAX_NOTE_LENGTH,
  validateNote,
  type ActiveTrip,
  type ReminderWording,
} from "@/lib/goingOut";
import { clearTrip, loadTrip, loadWording, saveTrip, saveWording } from "@/lib/goingOutStore";
import { openSms, openUrl, smsHandedOff, type SmsOutcome } from "@/lib/handoff";
import {
  ALL_CLEAR_MESSAGE,
  CONTINUE_WITHOUT_LOCATION,
  LOCATION_FAILURE_NOTICE,
  MAPS_DISCLOSURE,
  type Coordinates,
  type SosContact,
} from "@/lib/sos";
import { loadSosContacts } from "@/lib/sosContactsStore";
import { startLocationFix, type PendingFix } from "@/lib/sosLocation";

type Phase = "loading" | "error" | "form" | "locating" | "locationFailed" | "sending" | "active";

const WHATSAPP_URL = "https://wa.me/";

export default function GoingOutScreen() {
  const { colors } = useApp();
  const { checkin } = useLocalSearchParams<{ checkin?: string }>();
  const [phase, setPhase] = useState<Phase>("loading");
  const [contacts, setContacts] = useState<SosContact[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [minutes, setMinutes] = useState<number>(DEFAULT_CHECK_IN_MIN);
  const [wording, setWording] = useState<ReminderWording>("neutral");
  const [trip, setTrip] = useState<ActiveTrip | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [remindersOff, setRemindersOff] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  // Clock for the "check in by" preview and the overdue note; ticks every 30 s.
  const [now, setNow] = useState(() => Date.now());
  const mounted = useRef(true);
  const busy = useRef(false);
  const fixRef = useRef<PendingFix | null>(null);
  const handledCheckIn = useRef(false);
  // The check-in time is fixed when she taps Send, so the message and reminders agree.
  const pendingCheckInAt = useRef<Date | null>(null);

  useEffect(() => {
    mounted.current = true;
    Promise.all([loadSosContacts(), loadTrip(), loadWording()]).then(
      ([saved, active, savedWording]) => {
        if (!mounted.current) return;
        setContacts(saved);
        setSelected(saved.map((contact) => contact.id));
        setWording(savedWording);
        setTrip(active);
        setPhase(active ? "active" : "form");
      },
      () => mounted.current && setPhase("error"),
    );
    const clock = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      mounted.current = false;
      clearInterval(clock);
      fixRef.current?.cancel();
    };
  }, []);

  const tripContacts = trip ? contacts.filter((contact) => trip.contactIds.includes(contact.id)) : [];

  const guarded = (action: () => Promise<void>) => async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      await action();
    } finally {
      busy.current = false;
    }
  };

  const sendAndStart = async (coords: Coordinates | null) => {
    const checkInAt = pendingCheckInAt.current;
    if (!checkInAt) return;
    const recipients = contacts.filter((contact) => selected.includes(contact.id));
    setPhase("sending");
    const outcome = await openSms(
      recipients.map((contact) => contact.phone),
      buildGoingOutMessage(note, coords, checkInAt),
    );
    if (!mounted.current) return;
    if (!smsHandedOff(outcome)) {
      setFormError(notSentText(outcome));
      setPhase("form");
      return;
    }
    let notificationIds: string[] = [];
    let off = false;
    try {
      if (await ensureNotificationPermission()) {
        notificationIds = await scheduleCheckInReminders(checkInAt, wording);
      } else {
        off = true;
      }
    } catch {
      off = true;
    }
    const next: ActiveTrip = {
      checkInAt: checkInAt.getTime(),
      contactIds: recipients.map((contact) => contact.id),
      notificationIds,
    };
    try {
      await saveTrip(next);
    } catch {
      // The message was sent; the trip still runs for this session even if it can't be saved.
      setStatus("We couldn’t save this trip on your phone. Keep Mishigua open to check in.");
    }
    if (!mounted.current) return;
    setRemindersOff(off);
    setTrip(next);
    setNote("");
    setPhase("active");
  };

  const start = guarded(async () => {
    setFormError(null);
    setStatus(null);
    const noteError = validateNote(note);
    if (noteError) return setFormError(noteError);
    if (selected.length === 0) return setFormError("Choose at least one contact.");
    pendingCheckInAt.current = new Date(Date.now() + minutes * 60_000);
    setPhase("locating");
    const fix = startLocationFix(true);
    fixRef.current = fix;
    const result = await fix.promise;
    fixRef.current = null;
    if (!mounted.current) return;
    if (result.status === "ok") await sendAndStart(result.coords);
    else setPhase("locationFailed");
  });

  const continueWithoutLocation = guarded(() => sendAndStart(null));

  const endTrip = async (current: ActiveTrip) => {
    await cancelCheckInReminders(current.notificationIds);
    await clearTrip().catch(() => undefined);
    if (!mounted.current) return;
    setTrip(null);
    setConfirmEnd(false);
    setRemindersOff(false);
    setPhase("form");
  };

  const imSafe = guarded(async () => {
    if (!trip) return;
    setStatus(null);
    const outcome = await openSms(
      tripContacts.map((contact) => contact.phone),
      ALL_CLEAR_MESSAGE,
    );
    if (!mounted.current) return;
    if (smsHandedOff(outcome)) {
      await endTrip(trip);
      setStatus("Check-in done. Your contacts got your “I'm safe now” message.");
    } else {
      setStatus(`${notSentText(outcome)} Your trip is still running.`);
    }
  });

  // Opened from the notification's "I'm safe" button: prepare the all-clear right away (D34).
  useEffect(() => {
    if (checkin === "safe" && phase === "active" && trip && !handledCheckIn.current) {
      handledCheckIn.current = true;
      imSafe();
    }
  });

  const changeWording = (next: ReminderWording) => {
    setWording(next);
    saveWording(next).catch(() => undefined);
  };

  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const header = (
    <>
      <Breadcrumb>Going out</Breadcrumb>
      <Text style={[styles.title, { color: colors.text }]}>Let someone know</Text>
    </>
  );

  if (phase === "loading") {
    return (
      <ScreenShell>
        {header}
        <ActivityIndicator color={colors.accent} />
      </ScreenShell>
    );
  }

  if (phase === "error") {
    return (
      <ScreenShell>
        {header}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
          <Text accessibilityRole="alert" style={[styles.cardTitle, { color: colors.text }]}>
            We couldn’t read your saved contacts or trip.
          </Text>
          <ActionButton label="Open emergency contacts" onPress={() => router.push("/sos-contacts")} variant="secondary" />
        </View>
      </ScreenShell>
    );
  }

  if (phase === "locating" || phase === "sending" || phase === "locationFailed") {
    return (
      <ScreenShell>
        {header}
        {phase === "locationFailed" ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
            <Text accessibilityRole="alert" style={[styles.cardTitle, { color: colors.text }]}>
              {LOCATION_FAILURE_NOTICE}
            </Text>
            <ActionButton fullWidth label={CONTINUE_WITHOUT_LOCATION} onPress={continueWithoutLocation} />
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.progressRow}>
              <ActivityIndicator color={colors.accent} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {phase === "sending" ? "Opening your messages app…" : "Getting your location…"}
              </Text>
            </View>
          </View>
        )}
        {phase !== "sending" && (
        <View style={styles.gap}>
          <ActionButton
            fullWidth
            label="Cancel"
            onPress={() => {
              fixRef.current?.cancel();
              setPhase("form");
            }}
            variant="secondary"
          />
        </View>
        )}
      </ScreenShell>
    );
  }

  if (phase === "active" && trip) {
    const checkInTime = formatCheckInTime(new Date(trip.checkInAt));
    const overdue = now > trip.checkInAt;
    return (
      <ScreenShell>
        {header}
        <View style={[styles.card, { backgroundColor: colors.tint, borderColor: colors.border }]}>
          <Text style={[styles.big, { color: colors.text }]}>Check in by {checkInTime}</Text>
          <Text style={[styles.small, { color: colors.muted }]}>
            {overdue
              ? "Your check-in time has passed. Let your contacts know you are safe."
              : `${tripContacts.map((contact) => contact.name).join(", ") || "Your contacts"} know where you were going.`}
          </Text>
          {remindersOff && (
            <Text style={[styles.small, { color: colors.danger }]}>
              Notifications are off for Mishigua, so you won’t get a reminder. Open Mishigua to check in.
            </Text>
          )}
        </View>
        {status && (
          <Text accessibilityRole="alert" style={[styles.status, { color: colors.text }]}>
            {status}
          </Text>
        )}
        <View style={styles.stack}>
          <ActionButton fullWidth label="I'm safe" onPress={imSafe} variant="safe" />
          <ActionButton fullWidth label="Get help" onPress={() => router.push("/sos")} variant="danger" />
        </View>

        <Text style={[styles.section, { color: colors.text }]}>Share live location</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.small, { color: colors.muted }]}>
            For a moving map, open a chat in WhatsApp, tap the attachment button, choose Location, then Share
            live location.
          </Text>
          <ActionButton
            label="Open WhatsApp"
            onPress={guarded(async () => {
              if (!(await openUrl(WHATSAPP_URL))) setStatus("We couldn’t open WhatsApp.");
            })}
            variant="secondary"
          />
        </View>

        <View style={styles.gap}>
          {confirmEnd ? (
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.small, { color: colors.text }]}>
                End this trip without telling your contacts? Your reminders will stop.
              </Text>
              <View style={styles.row}>
                <ActionButton label="Keep trip" onPress={() => setConfirmEnd(false)} variant="secondary" />
                <ActionButton label="End trip" onPress={guarded(() => endTrip(trip))} variant="secondary" />
              </View>
            </View>
          ) : (
            <ActionButton fullWidth label="End trip without a message" onPress={() => setConfirmEnd(true)} variant="secondary" />
          )}
        </View>
      </ScreenShell>
    );
  }

  // Form
  return (
    <ScreenShell>
      {header}
      <Text style={[styles.intro, { color: colors.muted }]}>
        Before a late or risky trip, tell your contacts where you are going and when you will check in.
      </Text>
      {status && (
        <Text accessibilityRole="alert" style={[styles.status, { color: colors.text }]}>
          {status}
        </Text>
      )}

      {contacts.length === 0 ? (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Add emergency contacts first</Text>
          <Text style={[styles.small, { color: colors.muted }]}>Going out sends your plan to the people you trust.</Text>
          <ActionButton label="Set up emergency contacts" onPress={() => router.push("/sos-contacts")} />
        </View>
      ) : (
        <View style={styles.stack}>
          <Text style={[styles.label, { color: colors.text }]}>Who should know?</Text>
          <View style={styles.chips}>
            {contacts.map((contact) => {
              const on = selected.includes(contact.id);
              return (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  key={contact.id}
                  onPress={() => toggle(contact.id)}
                  style={[styles.chip, { backgroundColor: on ? colors.tint : colors.surface, borderColor: on ? colors.accent : colors.border }]}
                >
                  <Text style={[styles.chipText, { color: colors.text }]}>{on ? "✓ " : ""}{contact.name}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: colors.text }]}>Where are you going?</Text>
          <TextInput
            accessibilityLabel="Where are you going?"
            maxLength={MAX_NOTE_LENGTH}
            onChangeText={setNote}
            placeholder="e.g. Taxi home from Bole"
            placeholderTextColor={colors.muted}
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            value={note}
          />

          <Text style={[styles.label, { color: colors.text }]}>Check in after</Text>
          <View style={styles.chips}>
            {CHECK_IN_CHOICES_MIN.map((choice) => (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: minutes === choice }}
                key={choice}
                onPress={() => setMinutes(choice)}
                style={[styles.chip, { backgroundColor: minutes === choice ? colors.tint : colors.surface, borderColor: minutes === choice ? colors.accent : colors.border }]}
              >
                <Text style={[styles.chipText, { color: colors.text }]}>{checkInChoiceLabel(choice)}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[styles.small, { color: colors.muted }]}>
            Check in by about {formatCheckInTime(new Date(now + minutes * 60_000))}.
          </Text>

          <Text style={[styles.label, { color: colors.text }]}>Reminder style</Text>
          <View style={styles.chips}>
            {(["neutral", "direct"] as const).map((option) => (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: wording === option }}
                key={option}
                onPress={() => changeWording(option)}
                style={[styles.chip, { backgroundColor: wording === option ? colors.tint : colors.surface, borderColor: wording === option ? colors.accent : colors.border }]}
              >
                <Text style={[styles.chipText, { color: colors.text }]}>
                  {option === "neutral" ? "Neutral: “Reminder”" : "Direct: “Are you safe?”"}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={[styles.small, { color: colors.muted }]}>
            Reminders can appear on your lock screen. Neutral wording doesn’t say what Mishigua is for.
          </Text>

          <Text style={[styles.small, { color: colors.muted }]}>{MAPS_DISCLOSURE}</Text>
          {formError && (
            <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
              {formError}
            </Text>
          )}
          <ActionButton fullWidth label="Send and start" onPress={start} />
        </View>
      )}
    </ScreenShell>
  );
}

function notSentText(outcome: SmsOutcome): string {
  switch (outcome) {
    case "cancelled":
      return "Your message was not sent.";
    case "unavailable":
      return "Text messages aren’t available on this device.";
    default:
      return "We couldn’t open your messages app.";
  }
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
    marginBottom: 6,
  },
  intro: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
    marginTop: 8,
    padding: 14,
  },
  cardTitle: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: "600",
  },
  big: {
    fontSize: 20,
    fontWeight: "600",
  },
  small: {
    fontSize: 12,
    lineHeight: 17,
  },
  status: {
    fontSize: 13,
    fontWeight: "600",
    marginVertical: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
  },
  input: {
    borderRadius: 11,
    borderWidth: 1,
    fontSize: 15,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 40,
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
  progressRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  stack: {
    gap: 9,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  section: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 4,
    marginTop: 20,
  },
  gap: {
    marginTop: 18,
  },
});
