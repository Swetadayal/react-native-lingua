export const typography = {
  h1: {
    label: "Page / Screen Title",
    fontFamily: "Poppins-Bold",
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
  },
  h2: {
    label: "Section Title",
    fontFamily: "Poppins-SemiBold",
    fontSize: 24,
    lineHeight: 31,
    fontWeight: "600",
  },
  h3: {
    label: "Card / Module Title",
    fontFamily: "Poppins-SemiBold",
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
  },
  h4: {
    label: "Subheading",
    fontFamily: "Poppins-Medium",
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "500",
  },
  bodyLarge: {
    label: "Important content",
    fontFamily: "Poppins-Regular",
    fontSize: 16,
    lineHeight: 26,
    fontWeight: "400",
  },
  bodyMedium: {
    label: "Body text",
    fontFamily: "Poppins-Regular",
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
  },
  bodySmall: {
    label: "Supporting text",
    fontFamily: "Poppins-Regular",
    fontSize: 13,
    lineHeight: 21,
    fontWeight: "400",
  },
  caption: {
    label: "Labels, meta text",
    fontFamily: "Poppins-Regular",
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "400",
  },
} as const;

export type LinguaTextStyle = keyof typeof typography;
