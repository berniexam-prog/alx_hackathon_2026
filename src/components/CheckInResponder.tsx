import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import {
  ACTION_HELP,
  ACTION_SAFE,
  CHECK_IN_KIND,
  setUpCheckInNotifications,
} from "@/lib/checkInNotifications";

/**
 * Routes taps on a Going out reminder (D34): "I'm safe" prepares the all-clear, "Get help"
 * opens SOS, and a plain tap opens the trip. Works when the app was closed, too.
 */
export function CheckInResponder() {
  const lastResponse = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    setUpCheckInNotifications().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!lastResponse) return;
    const { notification, actionIdentifier } = lastResponse;
    if (notification.request.content.data?.kind !== CHECK_IN_KIND) return;
    const key = `${notification.request.identifier}:${actionIdentifier}:${notification.date}`;
    if (handled.current === key) return;
    handled.current = key;
    Notifications.clearLastNotificationResponseAsync().catch(() => undefined);

    if (actionIdentifier === ACTION_HELP) router.push("/sos");
    else if (actionIdentifier === ACTION_SAFE) router.push({ pathname: "/going-out", params: { checkin: "safe" } });
    else router.push("/going-out");
  }, [lastResponse]);

  return null;
}
