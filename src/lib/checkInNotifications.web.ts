// Web version: Going out reminders are not available in the browser (web notifications are
// unreliable and barely supported on iPhone). The Going out screen already explains this
// when notification permission is false.
import type { ReminderWording } from "@/lib/goingOut";

export const CHECK_IN_CATEGORY = "safecircle-check-in";
export const CHECK_IN_KIND = "safecircle-check-in";
export const ACTION_SAFE = "safe";
export const ACTION_HELP = "help";

export async function setUpCheckInNotifications(): Promise<void> {}

export async function ensureNotificationPermission(): Promise<boolean> {
  return false;
}

export async function scheduleCheckInReminders(_checkInAt: Date, _wording: ReminderWording): Promise<string[]> {
  return [];
}

export async function cancelCheckInReminders(_ids: readonly string[]): Promise<void> {}
