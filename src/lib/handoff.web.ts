// Web version: hands off through sms:/tel:/https links. A browser can't tell whether a
// message was sent, so the outcome is "unknown" (handed off), never "sent".
export type SmsOutcome = "sent" | "cancelled" | "unknown" | "unavailable" | "failed";

function isIos(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

export async function openSms(phones: string[], text: string): Promise<SmsOutcome> {
  try {
    const recipients = phones.map((phone) => phone.replace(/[^\d+]/g, "")).join(",");
    const separator = isIos() ? "&" : "?";
    window.location.href = `sms:${recipients}${separator}body=${encodeURIComponent(text)}`;
    return "unknown";
  } catch {
    return "failed";
  }
}

export async function openUrl(url: string): Promise<boolean> {
  try {
    if (/^https?:/i.test(url)) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = url;
    }
    return true;
  } catch {
    return false;
  }
}

export function smsHandedOff(outcome: SmsOutcome): boolean {
  return outcome === "sent" || outcome === "unknown";
}
