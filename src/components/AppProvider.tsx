import {
  createContext,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { useColorScheme } from "react-native";
import { themeTokens, type ColorScheme, type ThemeTokens } from "@/theme/tokens";

type AppContextValue = {
  colorScheme: ColorScheme;
  colors: ThemeTokens;
  isQuickExitVisible: boolean;
  enterQuickExit: () => void;
  leaveQuickExit: () => void;
  toggleAppearance: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const systemColorScheme = useColorScheme();
  const [appearanceOverride, setAppearanceOverride] = useState<ColorScheme | null>(null);
  const [isQuickExitVisible, setQuickExitVisible] = useState(false);
  const colorScheme = appearanceOverride ?? systemColorScheme ?? "light";
  const colors = themeTokens[colorScheme];

  const value = useMemo<AppContextValue>(
    () => ({
      colorScheme,
      colors,
      isQuickExitVisible,
      enterQuickExit: () => setQuickExitVisible(true),
      leaveQuickExit: () => setQuickExitVisible(false),
      toggleAppearance: () => {
        setAppearanceOverride((current) => {
          const currentScheme = current ?? colorScheme;
          return currentScheme === "light" ? "dark" : "light";
        });
      },
    }),
    [colorScheme, colors, isQuickExitVisible],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
