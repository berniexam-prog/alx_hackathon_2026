import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ScreenShell } from "@/components/ScreenShell";
import { useApp } from "@/components/AppProvider";

const tools = [
  {
    title: "Image Shield",
    description: "Check an image on this device",
    route: null,
  },
  {
    title: "Evidence Vault",
    description: "Keep screenshots in one place",
    route: "/protect/evidence",
  },
  {
    title: "Report Helper",
    description: "Prepare a TikTok report",
    route: "/protect/report",
  },
  {
    title: "Find support",
    description: "Counselors and hotline",
    route: "/help",
  },
] as const;

export default function HomeScreen() {
  const { colors } = useApp();

  return (
    <ScreenShell>
      <Text style={[styles.eyebrow, { color: colors.accent }]}>A calmer next step</Text>
      <View style={[styles.hero, { borderColor: colors.border, backgroundColor: colors.tint }]}>
        <Text style={[styles.heroTitle, { color: colors.text }]}>
          You deserve to feel safer online.
        </Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          Tools for protecting yourself, getting help, and keeping evidence close.
        </Text>
        <View style={styles.buttonRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.navigate("/protect")}
            style={[styles.button, { backgroundColor: colors.accent, borderColor: colors.accent }]}
          >
            <Text style={styles.primaryButtonText}>Explore tools</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.navigate("/help")}
            style={[styles.button, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.text }]}>Find support</Text>
          </Pressable>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Your support tools</Text>
      <View style={styles.cardGrid}>
        {tools.map((tool) => {
          const destination = tool.route;
          const content = (
            <>
              <View style={[styles.cardSymbol, { backgroundColor: colors.tint }]}>
                <Text style={[styles.cardSymbolText, { color: colors.accent }]}>
                  {tool.title === "Image Shield"
                    ? "IS"
                    : tool.title === "Evidence Vault"
                      ? "EV"
                      : tool.title === "Report Helper"
                        ? "RH"
                        : "?"}
                </Text>
              </View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{tool.title}</Text>
              <Text style={[styles.cardDescription, { color: colors.muted }]}>
                {tool.description}
              </Text>
            </>
          );
          const style = [
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ];

          return destination ? (
            <Pressable
              accessibilityRole="button"
              key={tool.title}
              onPress={() => router.push(destination)}
              style={style}
            >
              {content}
            </Pressable>
          ) : (
            <View key={tool.title} style={style}>
              {content}
            </View>
          );
        })}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  hero: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 30,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginTop: 16,
  },
  button: {
    alignItems: "center",
    borderRadius: 13,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 14,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  secondaryButtonText: {
    fontSize: 13,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
    marginTop: 20,
  },
  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    flexGrow: 1,
    minHeight: 142,
    padding: 14,
    width: "47%",
  },
  cardSymbol: {
    alignItems: "center",
    borderRadius: 10,
    height: 30,
    justifyContent: "center",
    width: 30,
  },
  cardSymbolText: {
    fontSize: 12,
    fontWeight: "800",
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 9,
  },
  cardDescription: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
});
