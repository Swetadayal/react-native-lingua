export const fontFamilies = {
  regular: "Poppins-Regular",
  medium: "Poppins-Medium",
  semiBold: "Poppins-SemiBold",
  bold: "Poppins-Bold",
} as const;

export const fontConfig = {
  family: "Poppins",
  description:
    "Poppins is a modern, geometric sans-serif typeface that provides excellent readability and a friendly personality.",
} as const;

export const fontAssets = {
  [fontFamilies.regular]: require("../../assets/assets/fonts/Poppins-Regular.ttf"),
  [fontFamilies.medium]: require("../../assets/assets/fonts/Poppins-Medium.ttf"),
  [fontFamilies.semiBold]: require("../../assets/assets/fonts/Poppins-SemiBold.ttf"),
  [fontFamilies.bold]: require("../../assets/assets/fonts/Poppins-Bold.ttf"),
};
