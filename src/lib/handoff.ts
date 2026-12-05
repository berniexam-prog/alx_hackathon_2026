// Hands off to the phone's own apps. Reports only what the OS tells us; never claims delivery.
import * as SMS from "expo-sms";
import { Linking } from "react-native";

export type SmsOutcome = "sent" | "cancelled" | "unknown" | "unavailable" | "failed";

/** Opens the SMS composer; on Android it resolves when the user comes back to SafeCircle. */
export async function openSms(phones: string[], text: string): Promise<SmsOutcome> {
  try {
    if (!(await SMS.isAvailableAsync())) return "unavailable";
    const { result } = await SMS.sendSMSAsync(phones, text);
    return result;
  } catch {
    return "failed";
  }
}

export async function openUrl(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

/** sent (iOS) or unknown (Android) mean the message reached the composer and wasn't cancelled. */
export function smsHandedOff(outcome: SmsOutcome): boolean {
  return outcome === "sent" || outcome === "unknown";
}
