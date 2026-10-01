// Colours, type and shapes taken from the design canvas.

export const colors = {
  ground: '#EFF3EC',
  card: '#FFFFFF',
  border: '#E3E8DF',
  borderStrong: '#C9D4C1',
  chip: '#F3F6F1',
  track: '#E6ECE1',
  segmentEmpty: '#D8E0D2',
  ink: '#151914',
  inkSoft: '#2A3027',
  muted: '#5C6459',
  headlineGrey: '#7C8479',

  lime: '#C5EF82',
  limeBorder: '#A8DC5E',
  limeButton: '#B6E86A',
  limeTrack: '#A9D96A',
  limePale: '#E4F7C6',
  deepGreen: '#1F3D0E',
  forest: '#2F4F1D',
  green: '#3C7A1A',
  link: '#2A5A10',
  pill: '#1A1D18',

  lavender: '#EEE9FB',
  lavenderInk: '#6A4FC4',
  teal: '#DDF0EE',
  tealInk: '#2B6F69',
  peach: '#FDEBDF',
  peachInk: '#B1532A',
  amber: '#FEF1DA',
  amberInk: '#A8650F',
  amberStrong: '#D98E1C',
  amberText: '#8A5200',
  flame: '#C27A12',

  wrong: '#B83A2B',
  wrongText: '#9E2F22',
  wrongBg: '#FBE9E6',
  correct: '#2E7417',
  correctText: '#245C12',
  correctBg: '#E7F5DA',
} as const;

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
