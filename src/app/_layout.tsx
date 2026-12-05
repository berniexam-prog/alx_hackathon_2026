import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider, useApp } from "@/components/AppProvider";
import { CheckInResponder } from "@/components/CheckInResponder";
import { PrintStyles } from "@/components/PrintStyles";
import { QuickExitOverlay } from "@/components/QuickExitOverlay";
import { QUICK_EXIT_BACKGROUND } from "@/theme/tokens";

function RootNavigator() {
  const { colors, colorScheme, isQuickExitVisible, leaveQuickExit } = useApp();

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: isQuickExitVisible ? QUICK_EXIT_BACKGROUND : colors.background },
      ]}
    >
      <StatusBar style={isQuickExitVisible || colorScheme === "light" ? "dark" : "light"} />
      <View
        style={styles.root}
        accessibilityElementsHidden={isQuickExitVisible}
        importantForAccessibility={isQuickExitVisible ? "no-hide-descendants" : "auto"}
      >
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="sos" options={{ gestureEnabled: false }} />
          <Stack.Screen name="sos-contacts" />
          <Stack.Screen name="sos-guide" />
          <Stack.Screen name="going-out" />
        </Stack>
        <CheckInResponder />
        <PrintStyles />
      </View>
      {isQuickExitVisible && <QuickExitOverlay onReturn={leaveQuickExit} />}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
