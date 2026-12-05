import type { PropsWithChildren } from "react";
import { StyleSheet, Text } from "react-native";
import { useApp } from "@/components/AppProvider";

/** Where this screen sits, e.g. "Protect / Image Shield". Quiet on purpose: the title leads (D54). */
export function Breadcrumb({ children }: PropsWithChildren) {
  const { colors } = useApp();
  return <Text style={[styles.text, { color: colors.muted }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  text: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
    marginBottom: 4,
  },
});
