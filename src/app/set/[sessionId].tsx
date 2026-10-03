// Set review: every question in a finished practice set, with the answer
// the student gave, the right answer and the explanation. Missed questions
// start open, and can be done again from here.

import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Markdown } from '@/components/Markdown';
import { plain, Rich, T } from '@/components/Text';
import { BackButton, Bubble, Button, Screen, TopBar } from '@/components/ui';
import { getQuestion, getTopic, SUBJECTS, type PackQuestion } from '@/content';
import { useAppState } from '@/data/store';
import { daysBetween, formatDuration, lagosDay } from '@/lib/dates';
import { themed, toneOf, useColors } from '@/theme/theme';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function when(finishedAt: string): string {
  const day = lagosDay(finishedAt);
  const ago = daysBetween(day, lagosDay());
  if (ago === 0) return 'Finished today';
  if (ago === 1) return 'Finished yesterday';
  return `Finished ${Number(day.slice(8))} ${MONTHS[Number(day.slice(5, 7)) - 1]}`;
}

export default function SetReviewScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const state = useAppState();
  const colors = useColors();
  const styles = useStyles();
  const session = state.sessions[sessionId];
  const [filter, setFilter] = useState<'all' | 'missed'>('all');
  // Which questions are open. undefined = not touched yet (missed ones start open).
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const items = useMemo(() => {
    if (!session) return [];
    // The last answer given to each question in this set.
    const given = new Map(state.answers.filter((a) => a.sessionId === session.id).map((a) => [a.questionId, a]));
    return session.questionIds
      .map((id, i) => ({ number: i + 1, q: getQuestion(id), answer: given.get(id) }))
      .filter((x): x is { number: number; q: PackQuestion; answer: NonNullable<typeof x.answer> } => !!x.q && !!x.answer);
  }, [session, state.answers]);

  if (!session || session.kind === 'mock' || items.length === 0) {
    return (
      <Screen>
        <TopBar left={<BackButton />} />
        <T size={16} lh={23}>
          This set isn’t on this phone any more.
        </T>
      </Screen>
    );
  }

  const topic = session.topicId ? getTopic(session.topicId) : undefined;
  const subject = session.subjectId ? SUBJECTS[session.subjectId] : topic ? SUBJECTS[topic.subjectId] : undefined;
  const tone = session.kind === 'review' && !subject ? { tint: colors.peach, ink: colors.peachInk } : toneOf(colors, subject?.tone);
  const title =
    session.kind === 'review'
      ? topic
        ? `Review: ${topic.name}`
        : 'Review of missed questions'
      : `${subject ? `${subject.short}: ` : ''}${topic?.name ?? 'Practice'}`;
  const right = items.filter((x) => x.answer.isCorrect).length;
  const missed = items.filter((x) => !x.answer.isCorrect);
  const seconds = Math.round(items.reduce((sum, x) => sum + x.answer.timeMs, 0) / 1000);
  const shown = filter === 'all' ? items : missed;
  const isOpen = (x: (typeof items)[number]) => open[x.q.id] ?? !x.answer.isCorrect;

  return (
    <Screen
      gap={14}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {missed.length > 0 ? (
            <Button
              title={`Redo the ${missed.length} I missed`}
              onPress={() => router.replace({ pathname: '/practice', params: { kind: 'review', ids: missed.map((x) => x.q.id).join(',') } })}
              style={{ flex: 1 }}
            />
          ) : null}
          <Button
            kind={missed.length > 0 ? 'light' : 'dark'}
            title="Done"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={missed.length > 0 ? { paddingHorizontal: 24 } : { flex: 1 }}
          />
        </View>
      }
    >
      <TopBar
        left={<BackButton />}
        title={
          <T size={20} weight="bold" accessibilityRole="header">
            Set review
          </T>
        }
      />

      <View style={styles.head}>
        <Bubble icon={session.kind === 'review' ? 'refresh' : subject?.icon ?? 'book'} tint={tone.tint} ink={tone.ink} size={48} />
        <View style={{ flex: 1, gap: 2 }}>
          <T size={15} weight="bold">
            {title}
          </T>
          <T size={12} color={colors.muted}>
            {session.finishedAt ? when(session.finishedAt) : 'Not finished'} · {formatDuration(seconds)}
          </T>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 2 }} accessibilityLabel={`${right} of ${items.length} correct`}>
          <T size={26} weight="bold" color={colors.correctText} style={{ fontVariant: ['tabular-nums'] }}>
            {right}
          </T>
          <T size={14} weight="semibold" color={colors.muted}>
            /{items.length}
          </T>
        </View>
      </View>

      {missed.length > 0 ? (
        <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel="Show">
          {(['all', 'missed'] as const).map((f) => {
            const on = filter === f;
            return (
              <Pressable
                key={f}
                accessibilityRole="radio"
                aria-checked={on}
                onPress={() => setFilter(f)}
                style={[styles.chip, on && styles.chipOn]}
              >
                <T size={13} weight="semibold" color={on ? colors.onPill : colors.ink}>
                  {f === 'all' ? `All ${items.length}` : `Missed ${missed.length}`}
                </T>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={{ gap: 8 }}>
        {shown.map((x) => {
          const expanded = isOpen(x);
          const ok = x.answer.isCorrect;
          const picked = x.q.options.find((o) => o.id === x.answer.optionId);
          const correct = x.q.options.find((o) => o.id === x.q.correctOptionId);
          // The last line of a question is the question itself; anything before it is the passage.
          const short = x.q.stem.split('\n').pop() ?? x.q.stem;
          return (
            <View key={x.q.id} style={[styles.item, expanded && !ok && styles.itemWrong]}>
              <Pressable
                accessibilityRole="button"
                aria-expanded={expanded}
                accessibilityLabel={`Question ${x.number}, ${ok ? 'correct' : 'missed'}. ${plain(short)}`}
                onPress={() => setOpen((o) => ({ ...o, [x.q.id]: !expanded }))}
                style={styles.itemHead}
              >
                <T size={12} weight="bold" color={colors.muted} style={{ width: 26 }}>
                  Q{x.number}
                </T>
                <Rich text={expanded ? x.q.stem : short} size={14} lh={20} weight={expanded ? 'semibold' : 'regular'} numberOfLines={expanded ? undefined : 2} style={{ flex: 1 }} />
                <Icon name={ok ? 'check' : 'close'} size={18} color={ok ? colors.correct : colors.wrong} strokeWidth={2.4} />
              </Pressable>
              {expanded ? (
                <View style={styles.itemBody}>
                  {ok ? null : (
                    <View style={[styles.answer, { backgroundColor: colors.wrongBg }]}>
                      <Icon name="close" size={16} color={colors.wrongText} strokeWidth={2.4} />
                      <Rich text={picked ? `Your answer: ${picked.text}` : 'You didn’t answer this one'} size={13} lh={19} style={{ flex: 1 }} />
                    </View>
                  )}
                  <View style={[styles.answer, { backgroundColor: colors.correctBg }]}>
                    <Icon name="check" size={16} color={colors.correctText} strokeWidth={2.4} />
                    <Rich text={`${ok ? 'Your answer' : 'Correct answer'}: ${correct?.text ?? ''}`} size={13} lh={19} weight="semibold" boldWeight="bold" style={{ flex: 1 }} />
                  </View>
                  <Markdown text={x.q.explanation.steps} size={13} color={colors.inkMid} />
                  {x.q.explanation.commonMistake ? <Rich text={x.q.explanation.commonMistake} size={13} lh={19} color={colors.muted} /> : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
  },
  chip: {
    height: 38,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipOn: { borderColor: colors.pill, backgroundColor: colors.pill },
  item: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 18, overflow: 'hidden' },
  itemWrong: { borderWidth: 2, borderColor: colors.wrong },
  itemHead: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, paddingVertical: 10, paddingHorizontal: 14 },
  itemBody: { gap: 10, paddingHorizontal: 14, paddingBottom: 14 },
  answer: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 12 },
}));
