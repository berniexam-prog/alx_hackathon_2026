export type ColorScheme = "light" | "dark";

export const QUICK_EXIT_BACKGROUND = "#F7F5F2";

export const themeTokens = {
  light: {
    background: "#FAF6FB",
    surface: "#FFFFFF",
    text: "#2A1D33",
    muted: "#6F6279",
    accent: "#6D3FA0",
    tint: "#EFE5F7",
    danger: "#D6336C",
    safe: "#1B7A62",
    border: "#E4D8EC",
  },
  dark: {
    background: "#171120",
    surface: "#221A2E",
    text: "#F3ECF8",
    muted: "#A99BB8",
    accent: "#B98CF0",
    tint: "#2D2240",
    danger: "#FF5C93",
    safe: "#4CD3AE",
    border: "#3A2D4D",
  },
} as const;

export type ThemeTokens = (typeof themeTokens)[ColorScheme];
