import { Stack } from "expo-router";

export default function ProtectLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
