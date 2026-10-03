// Light and dark colours, and the hooks screens use to read them.
//
// A component gets its colours with `const colors = useColors()` and its
// styles with `const styles = useStyles()`, where `useStyles` is made once
// per file with `themed((colors) => ({ ... }))`. Both update by themselves
// when the theme changes.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, createElement, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { Appearance, StyleSheet } from 'react-native';

export const light = {
  ground: '#EFF3EC',
  card: '#FFFFFF',
  // A quieter card, for rows that are only information (a coming day's plan).
  cardSoft: '#F7F9F5',
  border: '#E3E8DF',
  borderStrong: '#C9D4C1',
  // The thin line between rows inside one card.
  hairline: '#EEF2EA',
  chip: '#F3F6F1',
  track: '#E6ECE1',
  segmentEmpty: '#D8E0D2',
  // An empty dot or ring ("not done yet").
  dot: '#D6DDD1',
  dashed: '#B9C6AF',
  ink: '#151914',
  inkSoft: '#2A3027',
  inkMid: '#3A4137',
  muted: '#5C6459',
  headlineGrey: '#7C8479',

  lime: '#C5EF82',
  limeBorder: '#A8DC5E',
  limeButton: '#B6E86A',
  limeTrack: '#A9D96A',
  limePale: '#E4F7C6',
  // A faint lime background, for a highlighted card or day.
  limeWash: '#F3FBE6',
  // Text and icons that sit ON lime. The same in both themes.
  deepGreen: '#1F3D0E',
  forest: '#2F4F1D',
  // Green on the page background or a card: bars, dots, rings.
  green: '#3C7A1A',
  // Green text and links on the page background or a card.
  link: '#2A5A10',
  // The solid pill: main buttons, the chosen tab, a chosen segment.
  pill: '#1A1D18',
  // Text and icons on the pill, and on any other solid colour (green, wrong, correct).
  onPill: '#FFFFFF',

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

  backdrop: 'rgba(15, 20, 15, 0.45)',
  shadow: '#151914',
};

export type Palette = typeof light;

export const dark: Palette = {
  ground: '#0E120D',
  card: '#181D16',
  cardSoft: '#141812',
  border: '#2A3127',
  borderStrong: '#3F4A3A',
  hairline: '#222920',
  chip: '#20261E',
  track: '#2A3127',
  segmentEmpty: '#353E31',
  dot: '#3F4A3A',
  dashed: '#4B5746',
  ink: '#EEF3EA',
  inkSoft: '#D5DCD0',
  inkMid: '#C0C9BA',
  muted: '#9AA495',
  headlineGrey: '#7F8A7A',

  lime: '#C5EF82',
  limeBorder: '#A8DC5E',
  limeButton: '#B6E86A',
  limeTrack: '#A9D96A',
  limePale: '#25351A',
  limeWash: '#1A2612',
  deepGreen: '#1F3D0E',
  forest: '#2F4F1D',
  green: '#8CCB52',
  link: '#B4E472',
  pill: '#EEF3EA',
  onPill: '#151914',

  lavender: '#2B2643',
  lavenderInk: '#B9A8F5',
  teal: '#17322F',
  tealInk: '#7FD1C8',
  peach: '#3B2418',
  peachInk: '#F2A27A',
  amber: '#3A2C12',
  amberInk: '#EDB85C',
  amberStrong: '#E3A548',
  amberText: '#F2C679',
  flame: '#F2AC40',

  wrong: '#E5705F',
  wrongText: '#F5A295',
  wrongBg: '#3A1C18',
  correct: '#7DC65A',
  correctText: '#A9E38A',
  correctBg: '#1D3314',

  backdrop: 'rgba(0, 0, 0, 0.6)',
  shadow: '#000000',
};

// Each subject has a tone: a pale background and a matching ink.
export type Tone = 'lavender' | 'amber' | 'peach' | 'teal' | 'leaf';

export function toneOf(colors: Palette, tone: Tone | undefined): { tint: string; ink: string } {
  switch (tone) {
    case 'lavender':
      return { tint: colors.lavender, ink: colors.lavenderInk };
    case 'amber':
      return { tint: colors.amber, ink: colors.amberInk };
    case 'peach':
      return { tint: colors.peach, ink: colors.peachInk };
    case 'leaf':
      return { tint: colors.correctBg, ink: colors.correct };
    default:
      return { tint: colors.teal, ink: colors.tealInk };
  }
}

// ---------------------------------------------------------------------------
// Which theme is showing
// ---------------------------------------------------------------------------

// 'auto' follows the phone's own light or dark setting.
export type ThemeChoice = 'auto' | 'light' | 'dark';

const KEY = 'learnova/theme';
let choice: ThemeChoice = 'auto';
let system: 'light' | 'dark' = Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

Appearance.addChangeListener(({ colorScheme }) => {
  const next = colorScheme === 'dark' ? 'dark' : 'light';
  if (next === system) return;
  system = next;
  emit();
});

const isDark = () => (choice === 'auto' ? system === 'dark' : choice === 'dark');
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

// Reads the saved choice. Called once when the app starts.
export async function loadTheme(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'auto') {
      choice = saved;
      emit();
    }
  } catch {
    // Stays on automatic.
  }
}

export function setThemeChoice(next: ThemeChoice): void {
  if (next === choice) return;
  choice = next;
  emit();
  AsyncStorage.setItem(KEY, next).catch(() => {});
}

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, () => choice, () => choice);
}

// Screens inside <LightOnly> stay light whatever the theme is. The mock
// exam uses it: it copies the real CBT centre screen, which is white.
const Forced = createContext<Palette | null>(null);

export function LightOnly({ children }: { children: ReactNode }) {
  return createElement(Forced.Provider, { value: light }, children);
}

export function useIsDark(): boolean {
  const forced = useContext(Forced);
  const darkNow = useSyncExternalStore(subscribe, isDark, () => false);
  return forced ? forced === dark : darkNow;
}

export function useColors(): Palette {
  const forced = useContext(Forced);
  const darkNow = useSyncExternalStore(subscribe, isDark, () => false);
  return forced ?? (darkNow ? dark : light);
}

// Makes a `useStyles` hook from a function of the colours:
//   const useStyles = themed((colors) => ({ card: { backgroundColor: colors.card } }));
// The styles are built once for each theme.
export function themed<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(make: (colors: Palette) => T): () => T {
  const built = new Map<Palette, T>();
  return function useThemedStyles() {
    const colors = useColors();
    let styles = built.get(colors);
    if (!styles) {
      styles = StyleSheet.create(make(colors) as T & StyleSheet.NamedStyles<any>) as T;
      built.set(colors, styles);
    }
    return styles;
  };
}
