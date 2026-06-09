export const colors = {
  brand: {
    purple: "#6C4EF5",
    deepPurple: "#5B3BF6",
    blue: "#4D8BFF",
    green: "#21C16B",
  },
  semantic: {
    success: "#21C16B",
    warning: "#FFC800",
    streak: "#FF8A00",
    error: "#FF4D4F",
    info: "#4D8BFF",
  },
  neutral: {
    textPrimary: "#0D132B",
    textSecondary: "#6B7280",
    border: "#E5E7EB",
    surface: "#F6F7FB",
    background: "#FFFFFF",
  },
} as const;

export const flatColors = {
  linguaPurple: colors.brand.purple,
  linguaDeepPurple: colors.brand.deepPurple,
  linguaBlue: colors.brand.blue,
  linguaGreen: colors.brand.green,
  success: colors.semantic.success,
  warning: colors.semantic.warning,
  streak: colors.semantic.streak,
  error: colors.semantic.error,
  info: colors.semantic.info,
  textPrimary: colors.neutral.textPrimary,
  textSecondary: colors.neutral.textSecondary,
  border: colors.neutral.border,
  surface: colors.neutral.surface,
  background: colors.neutral.background,
} as const;

export type LinguaColor = keyof typeof flatColors;
