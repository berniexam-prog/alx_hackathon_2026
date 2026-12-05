// Local check-in reminders for Going out (D34, D39). Local only: no push service, no server.
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { reminderContent, reminderTimes, type ReminderWording } from "@/lib/goingOut";

export const CHECK_IN_CATEGORY = "safecircle-check-in";
export const CHECK_IN_KIND = "safecircle-check-in";
export const ACTION_SAFE = "safe";
export const ACTION_HELP = "help";
const CHANNEL_ID = "check-in";

let setupDone: Promise<void> | null = null;

/** Shows reminders while the app is open too, and registers the I'm safe / Get help buttons. */
export function setUpCheckInNotifications(): Promise<void> {
  if (!setupDone) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    setupDone = (async () => {
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
          name: "Reminders",
          // Re-exported by expo-notifications; the lint resolver cannot follow it.
          // eslint-disable-next-line import/namespace
          importance: Notifications.AndroidImportance.HIGH,
        });
      }
      await Notifications.setNotificationCategoryAsync(CHECK_IN_CATEGORY, [
        { identifier: ACTION_SAFE, buttonTitle: "I'm safe", options: { opensAppToForeground: true } },
        { identifier: ACTION_HELP, buttonTitle: "Get help", options: { opensAppToForeground: true } },
      ]);
    })().catch((error) => {
      setupDone = null;
      throw error;
    });
  }
  return setupDone;
}

export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function scheduleCheckInReminders(checkInAt: Date, wording: ReminderWording): Promise<string[]> {
  await setUpCheckInNotifications();
  const content = reminderContent(wording, checkInAt);
  const ids: string[] = [];
  for (const date of reminderTimes(checkInAt)) {
    ids.push(
      await Notifications.scheduleNotificationAsync({
        content: { ...content, categoryIdentifier: CHECK_IN_CATEGORY, data: { kind: CHECK_IN_KIND } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL_ID },
      }),
    );
  }
  return ids;
}

export async function cancelCheckInReminders(ids: readonly string[]): Promise<void> {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
  await Notifications.dismissAllNotificationsAsync().catch(() => undefined);
}
