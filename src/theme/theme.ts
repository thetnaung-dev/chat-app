export type ThemeMode = "light" | "dark";

export const palette = {
  light: {
    background: "#F4F7FB",
    surface: "#FFFFFF",
    surfaceAlt: "#EEF3FA",
    card: "#FFFFFF",
    cardBorder: "rgba(15, 23, 42, 0.08)",
    primary: "#1F6AF6",
    primarySoft: "#EAF1FF",
    accent: "#8AB4FF",
    text: "#182332",
    textMuted: "#62708A",
    subtext: "#4C5B73",
    divider: "rgba(17, 24, 39, 0.08)",
    shadow: "rgba(15, 23, 42, 0.12)",
    status: "#FFFFFF",
    success: "#1FAE76",
  },
  dark: {
    background: "#06101C",
    surface: "#0D1727",
    surfaceAlt: "#111C2D",
    card: "#0F172A",
    cardBorder: "rgba(138, 180, 255, 0.12)",
    primary: "#1F6AF6",
    primarySoft: "#132A4E",
    accent: "#8AB4FF",
    text: "#F7FAFF",
    textMuted: "#A8B6CC",
    subtext: "#BCC8DB",
    divider: "rgba(138, 180, 255, 0.10)",
    shadow: "rgba(2, 6, 23, 0.35)",
    status: "#07111F",
    success: "#35C47C",
  },
} as const;

export const themeTokens = {
  radius: {
    sm: 12,
    md: 18,
    lg: 24,
  },
  spacing: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 28,
  },
};
