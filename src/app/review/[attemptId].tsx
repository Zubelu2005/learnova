// Going through a submitted mock: each question with the student's answer,
// the right answer and the explanation.

import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Markdown } from '@/components/Markdown';
import { Rich, T } from '@/components/Text';
import { BackButton, Card, Screen, TitlePill, TopBar } from '@/components/ui';
import { getQuestion, SUBJECTS } from '@/content';
import { useAppState } from '@/data/store';
import { themed, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';

export default function ReviewScreen() {
  const colors = useColors();
  const styles = useStyles();
  const { attemptId } = useLocalSearchParams<{ attemptId: string }>();
  const state = useAppState();
  const attempt = state.mocks[attemptId];
  const [filter, setFilter] = useState<'missed' | 'all'>('missed');
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const items = useMemo(() => {
    if (!attempt) return [];
    return attempt.papers.flatMap((p) =>
      p.questionIds.map((id, i) => {
        const q = getQuestion(id);
        const pick = attempt.picks[id];
        return { id, number: i + 1, subjectId: p.subjectId, q, pick, right: !!q && pick === q.correctOptionId };
      }),
    );
  }, [attempt]);

  if (!attempt) {
    return (
      <Screen>
        <TopBar left={<BackButton fallback="/mocks" />} />
        <T size={16}>This mock isn’t available.</T>
      </Screen>
    );
  }

  const shown = items.filter((x) => filter === 'all' || !x.right);

  return (
    <Screen>
      <TopBar left={<BackButton fallback="/mocks" />} title={<TitlePill title="Review answers" />} />

      <View style={styles.segment} accessibilityRole="tablist">
        {(['missed', 'all'] as const).map((f) => (
          <Pressable
            key={f}
            accessibilityRole="tab"
            aria-selected={filter === f}
            onPress={() => setFilter(f)}
            style={[styles.segmentItem, filter === f && styles.segmentOn]}
          >
            <T size={14} weight="semibold" color={filter === f ? colors.onPill : colors.ink}>
              {f === 'missed' ? `Missed (${items.filter((x) => !x.right).length})` : `All (${items.length})`}
            </T>
          </Pressable>
        ))}
      </View>

      {shown.length === 0 ? (
        <Card>
          <T size={16} weight="bold">
            Nothing missed. Well done!
          </T>
        </Card>
      ) : null}

      {shown.map(({ id, number, subjectId, q, pick, right }) =>
        q ? (
          <Card key={id}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <T size={12} weight="semibold" color={colors.muted}>
                {SUBJECTS[subjectId].short} · Question {number}
              </T>
              <T size={12} weight="bold" color={right ? colors.correctText : pick ? colors.wrongText : colors.amberText}>
                {right ? 'Correct' : pick ? 'Wrong' : 'Not answered'}
              </T>
            </View>
            <Rich text={q.stem} size={16} lh={23} weight="semibold" />
            <View style={{ gap: 6 }}>
              {q.options.map((o) => {
                const isRight = o.id === q.correctOptionId;
                const isPick = o.id === pick;
                if (!isRight && !isPick) return null;
                return (
                  <View key={o.id} style={[styles.answer, isRight ? styles.right : styles.wrong]}>
                    <Icon name={isRight ? 'check' : 'close'} size={16} color={isRight ? colors.correctText : colors.wrongText} strokeWidth={2.2} />
                    <T size={14} weight="bold">
                      {o.label}
                    </T>
                    <Rich text={o.text} size={14} style={{ flex: 1 }} />
                    <T size={12} weight="semibold" color={isRight ? colors.correctText : colors.wrongText}>
                      {isRight && isPick ? 'Your answer' : isRight ? 'Correct' : 'Your answer'}
                    </T>
                  </View>
                );
              })}
            </View>
            <Pressable onPress={() => setOpen((s) => ({ ...s, [id]: !s[id] }))} accessibilityRole="button" hitSlop={6}>
              <T size={13} weight="semibold" color={colors.green}>
                {open[id] ? 'Hide explanation' : 'Show explanation'}
              </T>
            </Pressable>
            {open[id] ? (
              <View style={{ gap: 10 }}>
                <Markdown text={q.explanation.steps} />
                {q.explanation.commonMistake ? (
                  <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 }}>
                    <Rich text={q.explanation.commonMistake} size={13} lh={19} color={colors.muted} />
                  </View>
                ) : null}
              </View>
            ) : null}
          </Card>
        ) : null,
      )}
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  segment: { flexDirection: 'row', padding: 4, gap: 4, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignSelf: 'flex-start' },
  segmentItem: { paddingHorizontal: 16, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.pill },
  answer: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14, borderWidth: 1.5 },
  right: { backgroundColor: colors.correctBg, borderColor: colors.correct },
  wrong: { backgroundColor: colors.wrongBg, borderColor: colors.wrong },
}));
