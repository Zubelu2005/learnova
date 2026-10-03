// Building blocks shared by the screens, following the design canvas.

import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LightOnly, themed, useColors } from '@/theme/theme';
import { MAX_WIDTH, radius, TAB_BAR_SPACE } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { T } from './Text';

export function Screen({ children, tabs = false, scroll = true, bg: givenBg, gap = 16, footer }: {
  children: ReactNode;
  tabs?: boolean; // leave room for the floating nav bar
  scroll?: boolean;
  bg?: string;
  gap?: number;
  footer?: ReactNode; // pinned to the bottom, outside the scroll area
}) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const styles = useStyles();
  const bg = givenBg ?? colors.ground;
  const bottom = (tabs ? TAB_BAR_SPACE : 24) + insets.bottom;
  const inner = (
    <View style={[styles.column, { gap }]}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: bg, paddingTop: insets.top }}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: footer ? 16 : bottom }}
          keyboardShouldPersistTaps="handled"
        >
          {inner}
        </ScrollView>
      ) : (
        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 16 }}>{inner}</View>
      )}
      {footer ? (
        <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 + insets.bottom, backgroundColor: bg }}>
          <View style={styles.column}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

export function Card({ children, style, tone = 'white' }: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'white' | 'lime';
}) {
  const styles = useStyles();
  // Lime is the same bright colour in both themes, so what sits on a lime
  // card (text, buttons) keeps its light-theme colours.
  if (tone === 'lime') {
    return (
      <View style={[styles.limeCard, style]}>
        <LightOnly>{children}</LightOnly>
      </View>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function CircleButton({ icon, label, onPress, size = 44 }: {
  icon: IconName;
  label: string;
  onPress: () => void;
  size?: number;
}) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.circle, { width: size, height: size, opacity: pressed ? 0.7 : 1 }]}
    >
      <Icon name={icon} size={20} strokeWidth={2} />
    </Pressable>
  );
}

export function BackButton({ label = 'Back', fallback = '/' }: { label?: string; fallback?: string }) {
  return (
    <CircleButton
      icon="back"
      label={label}
      onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback as never))}
    />
  );
}

export function TitlePill({ title, dot }: { title: string; dot?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.titlePill}>
      {dot ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot }} /> : null}
      <T size={14} weight="semibold" numberOfLines={1}>
        {title}
      </T>
    </View>
  );
}

export function TopBar({ left, title, right }: { left?: ReactNode; title?: ReactNode; right?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.topBar}>
      <View style={{ width: 44 }}>{left}</View>
      <View style={{ flexShrink: 1, alignItems: 'center' }}>{title}</View>
      <View style={{ width: 44, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

type ButtonKind = 'dark' | 'light' | 'lime' | 'white';

export function Button({ title, onPress, kind = 'dark', icon, disabled, style, height = 52 }: {
  title: string;
  onPress: () => void;
  kind?: ButtonKind;
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  height?: number;
}) {
  const colors = useColors();
  const styles = useStyles();
  // 'white' sits on a lime card, so it keeps its light colours in both themes.
  const bg = { dark: colors.pill, light: colors.card, lime: colors.lime, white: '#FFFFFF' }[kind];
  const fg = { dark: colors.onPill, light: colors.ink, lime: colors.deepGreen, white: '#151914' }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { minHeight: height, backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
        kind === 'light' && { borderWidth: 1, borderColor: colors.borderStrong },
        style,
      ]}
    >
      <T size={15} weight={kind === 'lime' ? 'bold' : 'semibold'} color={fg} center style={{ flexShrink: 1 }}>
        {title}
      </T>
      {icon ? <Icon name={icon} size={18} color={fg} strokeWidth={2} /> : null}
    </Pressable>
  );
}

// A row of pills where one is chosen, like the exam switcher on a subject.
export function Segmented<V extends string>({ options, value, onChange, label, tone = 'white' }: {
  options: { id: V; label: string }[];
  value: V;
  onChange: (id: V) => void;
  label: string; // read out by screen readers
  tone?: 'white' | 'grey'; // grey when it sits on a white card
}) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.segmented, tone === 'grey' && { backgroundColor: colors.chip }]}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="radio"
            aria-checked={on}
            onPress={() => onChange(o.id)}
            style={[styles.segmentedItem, on && { backgroundColor: colors.pill }]}
          >
            <T size={14} weight="semibold" color={on ? colors.onPill : colors.ink} numberOfLines={1}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Bar({ percent, color, track, height = 8 }: {
  percent: number;
  color?: string;
  track?: string;
  height?: number;
}) {
  const colors = useColors();
  const p = Math.max(0, Math.min(100, percent));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track ?? colors.track, overflow: 'hidden' }}>
      <View style={{ width: `${p}%`, height, borderRadius: height, backgroundColor: color ?? colors.green }} />
    </View>
  );
}

export function Bubble({ icon, tint, ink, size = 40 }: { icon: IconName; tint: string; ink: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={Math.round(size / 2)} color={ink} />
    </View>
  );
}

export function Row({ icon, tint, ink, title, subtitle, onPress, right, disabled }: {
  icon: IconName;
  tint: string;
  ink: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  right?: ReactNode;
  disabled?: boolean;
}) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress || disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.8 : 1 }]}
    >
      <Bubble icon={icon} tint={tint} ink={ink} />
      <View style={{ flex: 1, gap: 2 }}>
        <T size={15} weight="semibold">
          {title}
        </T>
        {subtitle ? (
          <T size={12} color={colors.muted}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {right ?? (onPress ? <GoChip /> : null)}
    </Pressable>
  );
}

export function GoChip() {
  const styles = useStyles();
  return (
    <View style={styles.goChip}>
      <Icon name="arrowUpRight" size={16} strokeWidth={2} />
    </View>
  );
}

export function DoneChip() {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View accessibilityLabel="Done" style={[styles.goChip, { borderWidth: 0, backgroundColor: colors.correctBg }]}>
      <Icon name="check" size={18} color={colors.correct} strokeWidth={2.2} />
    </View>
  );
}

export function Tag({ text, bg, color }: { text: string; bg?: string; color?: string }) {
  const colors = useColors();
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: bg ?? colors.teal, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill }}>
      <T size={12} weight="semibold" color={color ?? colors.tealInk}>
        {text}
      </T>
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
      <T size={18} weight="semibold">
        {title}
      </T>
      {action && onAction ? (
        <Pressable accessibilityRole="link" onPress={onAction} hitSlop={8}>
          <T size={13} weight="semibold" color={colors.green}>
            {action}
          </T>
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = themed((colors) => ({
  column: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: 18,
    gap: 12,
  },
  limeCard: {
    backgroundColor: colors.lime,
    borderWidth: 1,
    borderColor: colors.limeBorder,
    borderRadius: radius.bigCard,
    padding: 18,
    gap: 14,
  },
  circle: {
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titlePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
  },
  segmented: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
  },
  segmentedItem: { flex: 1, height: 40, paddingHorizontal: 8, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.row,
  },
  goChip: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.dot,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
