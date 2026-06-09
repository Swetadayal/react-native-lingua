export const spacing = {
  screenX: 24,
  sectionGap: 18,
  cardPadding: 24,
  swatch: 78,
  compactSwatch: 58,
} as const;

export type LinguaSpacing = keyof typeof spacing;
