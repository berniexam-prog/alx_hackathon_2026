import { NativeTabs } from "expo-router/native-tabs";
import { Platform } from "react-native";
import { useApp } from "@/components/AppProvider";

export default function TabsLayout() {
  const { colors } = useApp();

  return (
    <NativeTabs
      backgroundColor={colors.surface}
      iconColor={{ default: colors.muted, selected: colors.accent }}
      labelStyle={{
        default: { color: colors.muted },
        selected: { color: colors.accent },
      }}
      rippleColor={colors.tint}
      // Web only (D53): the default active-tab pill is dark grey, unreadable with the accent label.
      indicatorColor={Platform.OS === "web" ? colors.tint : undefined}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md="home"
        />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="protect">
        <NativeTabs.Trigger.Icon
          sf={{ default: "shield", selected: "shield.fill" }}
          md="security"
        />
        <NativeTabs.Trigger.Label>Protect</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="help">
        <NativeTabs.Trigger.Icon
          sf={{ default: "questionmark.circle", selected: "questionmark.circle.fill" }}
          md="help"
        />
        <NativeTabs.Trigger.Label>Help</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
