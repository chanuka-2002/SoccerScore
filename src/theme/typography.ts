export const fontSizes = {
  caption: 12,
  bodySmall: 14,
  body: 16,
  subtitle: 18,
  title: 22,
  heading: 28,
  display: 34,
} as const;

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const lineHeights = {
  caption: 18,
  bodySmall: 21,
  body: 24,
  title: 28,
  heading: 34,
} as const;

export const typography = {
  fontFamily: 'System',
  fontSizes,
  fontWeights,
  lineHeights,
} as const;
