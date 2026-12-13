export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSubtle: string;
  surfaceMuted: string;
  surfaceHover: string;
  border: string;
  borderSubtle: string;
  borderLight: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textDisabled: string;
  accent: string;
  accentSoft: string;
  accentMuted: string;
  accentForeground: string;
  accentGradient: readonly [string, string];
  cardSheenGradient: readonly [string, string, string];
  cardGlowGradient: readonly [string, string, string];
  ambientBackdropGradient: readonly [string, string, string];
  danger: string;
  dangerSoft: string;
  warning: string;
  warningSoft: string;
  white: string;
  black: string;
}

export const lightColors: ThemeColors = {
  // Soft, warm minimalist light palette — easy on the eyes (matches web theme)
  background: "#F6F5F2",
  surface: "#FDFCFB",
  surfaceSubtle: "#F5F3ED",
  surfaceMuted: "#F0EEE9",
  surfaceHover: "#EAE7DF",

  border: "#E6E4DD",
  borderSubtle: "#EDECE6",
  borderLight: "#D9D6CC",

  textPrimary: "#1C1B18",
  textSecondary: "#6E6A63",
  textMuted: "#8E8A82",
  textDisabled: "#A8A59E",

  accent: "#0F8A6C",
  accentSoft: "#E6F7F2",
  accentMuted: "#E6F7F2",
  accentForeground: "#FFFFFF",
  accentGradient: ["#14A882", "#0D7A6B"],
  cardSheenGradient: [
    "rgba(16, 185, 129, 0.16)",
    "rgba(20, 184, 166, 0.07)",
    "rgba(253, 252, 251, 0)",
  ],
  cardGlowGradient: [
    "rgba(45, 212, 191, 0.11)",
    "rgba(16, 185, 129, 0.03)",
    "rgba(253, 252, 251, 0)",
  ],
  ambientBackdropGradient: [
    "rgba(16, 185, 129, 0.15)",
    "rgba(13, 148, 136, 0.05)",
    "rgba(246, 245, 242, 0)",
  ],

  danger: "#B43C3C",
  dangerSoft: "#FBECEC",

  warning: "#B4690E",
  warningSoft: "#FBF3E6",

  white: "#FFFFFF",
  black: "#000000",
};

export const darkColors: ThemeColors = {
  // Deep dark graphite & radiant emerald palette (matches web theme)
  background: "#121417",
  surface: "#181B1F",
  surfaceSubtle: "#1B1F24",
  surfaceMuted: "#1F2328",
  surfaceHover: "#272B31",

  border: "#272B31",
  borderSubtle: "#202429",
  borderLight: "#333942",

  textPrimary: "#ECEBE6",
  textSecondary: "#96938C",
  textMuted: "#6E6A63",
  textDisabled: "#4E545E",

  accent: "#34D399",
  accentSoft: "#112E27",
  accentMuted: "#112E27",
  accentForeground: "#06211A",
  accentGradient: ["#34D399", "#14B8A6"],
  cardSheenGradient: [
    "rgba(16, 185, 129, 0.26)",
    "rgba(13, 148, 136, 0.12)",
    "rgba(24, 27, 31, 0)",
  ],
  cardGlowGradient: [
    "rgba(45, 212, 191, 0.14)",
    "rgba(16, 185, 129, 0.04)",
    "rgba(24, 27, 31, 0)",
  ],
  ambientBackdropGradient: [
    "rgba(16, 185, 129, 0.22)",
    "rgba(13, 148, 136, 0.08)",
    "rgba(18, 20, 23, 0)",
  ],

  danger: "#E06C6C",
  dangerSoft: "#2B1919",

  warning: "#D99B43",
  warningSoft: "#292116",

  white: "#FFFFFF",
  black: "#000000",
};

// Default fallback export
export const colors: ThemeColors = darkColors;
export type Colors = ThemeColors;
