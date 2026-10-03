// Type, shapes and sizes taken from the design canvas. Colours live in theme.ts.

// Exam mode is deliberately plain, like the real CBT centre screen.
export const exam = {
  bg: '#FFFFFF',
  navy: '#1F3A93',
  navyDark: '#162C70',
  navyPale: '#EEF2FC',
  ink: '#0F1419',
  muted: '#4B5563',
  border: '#D0D5DB',
  cellEmpty: '#F1F3F5',
  cellEmptyBorder: '#E5E7EB',
  cellText: '#374151',
  ring: '#9CA3AF',
  flagBg: '#FFF4E0',
  flagBorder: '#D98E1C',
  flagText: '#8A5200',
} as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export type Weight = keyof typeof fonts;

export const radius = {
  pill: 999,
  card: 24,
  bigCard: 28,
  row: 20,
  option: 18,
  exam: 12,
} as const;

// Space kept free at the bottom of tab screens for the floating nav bar.
export const TAB_BAR_SPACE = 104;
// Content width on wide screens (family computers, tablets).
export const MAX_WIDTH = 560;
