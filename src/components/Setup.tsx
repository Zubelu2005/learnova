// Shared pieces of the first-time setup screens: the header with the step
// counter, a choice button with a tick or radio dot, and the wording for
// what the student chose.

import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { EXAM_NAMES, SUBJECTS, type ExamId } from '@/content';
import type { AppState } from '@/data/store';
import { joinWords } from '@/lib/text';
import { themed, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { T } from './Text';
import { BackButton, TitlePill } from './ui';

export const SETUP_STEPS = 4;

// "Start my first set" on the last setup screen. Today opens the set once it
// is on screen, so going back from the set lands on Today, not on setup.
let firstSetWanted = false;
export function askForFirstSet(): void {
  firstSetWanted = true;
}
export function takeFirstSetRequest(): boolean {
  const wanted = firstSetWanted;
  firstSetWanted = false;
  return wanted;
}

// The setup screens are also opened from Profile to change one answer.
// Then they save and go back instead of moving to the next step.
export function useSetupFlow(next: string) {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const editing = edit === '1';
  return {
    editing,
    cta: editing ? 'Save' : 'Continue',
    advance: () => {
      if (editing) router.back();
      else router.push(next as never);
    },
  };
}

export function SetupHeader({ step, editing, canGoBack = true, onSkip }: {
  step: number;
  editing: boolean;
  canGoBack?: boolean;
  onSkip?: () => void;
}) {
  const colors = useColors();
  const styles = useStyles();
  if (editing) {
    return (
      <View style={styles.header}>
        <BackButton fallback="/profile" />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <TitlePill title="Profile" />
        </View>
        <View style={{ width: 44 }} />
      </View>
    );
  }
  return (
    <View style={styles.header}>
      {canGoBack ? <BackButton fallback="/" /> : <Logo size={44} />}
      <View style={{ flex: 1, gap: 6 }}>
        <T size={12} weight="semibold" color={colors.muted}>
          Step {step} of {SETUP_STEPS}
        </T>
        <View style={{ flexDirection: 'row', gap: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {Array.from({ length: SETUP_STEPS }, (_, i) => (
            <View key={i} style={[styles.segment, { backgroundColor: i < step ? colors.green : colors.segmentEmpty }]} />
          ))}
        </View>
      </View>
      {onSkip ? (
        <Pressable accessibilityRole="button" onPress={onSkip} hitSlop={10} style={styles.skip}>
          <T size={14} weight="semibold" color={colors.green}>
            Skip
          </T>
        </Pressable>
      ) : null}
    </View>
  );
}

export function SetupTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  const colors = useColors();
  return (
    <View style={{ gap: 8 }}>
      <T size={30} lh={36} weight="semibold" style={{ letterSpacing: -0.6 }} accessibilityRole="header">
        {title}
      </T>
      {subtitle ? (
        <T size={14} lh={20} color={colors.muted}>
          {subtitle}
        </T>
      ) : null}
    </View>
  );
}

// A selectable row or tile. `mark` is a tick box (pick several) or a radio
// dot (pick one); 'none' shows no mark, for short centred labels. `compact`
// is for half-width tiles, so a long word like "Mathematics" still fits on
// one line on a narrow phone.
export function Choice({ selected, onPress, title, subtitle, mark = 'check', disabled, style, center, compact }: {
  selected: boolean;
  onPress: () => void;
  title: string;
  subtitle?: string;
  mark?: 'check' | 'radio' | 'none';
  disabled?: boolean;
  style?: object;
  center?: boolean;
  compact?: boolean;
}) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole={mark === 'check' ? 'checkbox' : 'radio'}
      aria-checked={selected} aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        selected && styles.choiceOn,
        center && { justifyContent: 'center' },
        compact && { gap: 8, paddingHorizontal: 10 },
        (pressed || disabled) && { opacity: disabled ? 0.6 : 0.85 },
        style,
      ]}
    >
      {mark === 'check' ? (
        <View style={[styles.box, selected && styles.boxOn]}>{selected ? <Icon name="check" size={14} color={colors.onPill} strokeWidth={3} /> : null}</View>
      ) : mark === 'radio' ? (
        <View style={[styles.ring, selected && { borderColor: colors.green }]}>{selected ? <View style={styles.dot} /> : null}</View>
      ) : null}
      <View style={center ? undefined : { flex: 1, gap: 2 }}>
        <T size={compact ? 14 : 15} weight="semibold">
          {title}
        </T>
        {subtitle ? (
          <T size={12} color={colors.muted}>
            {subtitle}
          </T>
        ) : null}
      </View>
    </Pressable>
  );
}

const SHORT_EXAM: Record<ExamId, string> = { ...EXAM_NAMES };

// The student's setup answers as short lines, for the "all set" screen and Profile.
export function setupSummary(state: AppState) {
  return {
    exams: state.exams.length ? `${joinWords(state.exams.map((e) => SHORT_EXAM[e]))} · ${state.examYear}` : 'Not chosen',
    subjects: state.subjects.map((s) => SUBJECTS[s].short).join(', '),
    target:
      [state.targetCourse, state.targetSchool?.name].filter(Boolean).join(' · ') || 'Not chosen yet',
    classLevel: state.classLevel ?? 'Not chosen',
  };
}

const useStyles = themed((colors) => ({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  segment: { flex: 1, height: 6, borderRadius: 3 },
  skip: { height: 44, justifyContent: 'center', paddingHorizontal: 6 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.option,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  choiceOn: { borderColor: colors.green, backgroundColor: colors.limeWash },
  box: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.headlineGrey,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { borderColor: colors.green, backgroundColor: colors.green },
  ring: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.headlineGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.green },
}));
