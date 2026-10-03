// Mock results: the score, each subject, where the misses were, and a way
// into reviewing every missed question with its explanation.

import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { Bar, Bubble, Button, Card, CircleButton, Screen, Tag, TitlePill, TopBar } from '@/components/ui';
import { SUBJECTS } from '@/content';
import { markMock } from '@/data/mock';
import { useAppState } from '@/data/store';
import { formatDuration } from '@/lib/dates';
import { light, themed, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';

const close = () => (router.canGoBack() ? router.back() : router.replace('/mocks'));

export default function ResultsScreen() {
  const colors = useColors();
  const styles = useStyles();
  const { attemptId } = useLocalSearchParams<{ attemptId: string }>();
  const state = useAppState();
  const attempt = state.mocks[attemptId];
  const result = useMemo(() => (attempt?.submittedAt ? markMock(attempt) : null), [attempt]);

  const previous = useMemo(() => {
    if (!attempt?.submittedAt) return undefined;
    const key = attempt.papers.map((p) => p.subjectId).join(',');
    return Object.values(state.mocks)
      .filter(
        (m) =>
          m.submittedAt &&
          m.id !== attempt.id &&
          m.examId === attempt.examId &&
          m.submittedAt < attempt.submittedAt! &&
          m.papers.map((p) => p.subjectId).join(',') === key,
      )
      .sort((a, b) => (a.submittedAt! < b.submittedAt! ? 1 : -1))[0];
  }, [attempt, state.mocks]);

  if (!attempt || !result) {
    return (
      <Screen>
        <TopBar left={<CircleButton icon="close" label="Close" onPress={close} />} />
        <T size={16}>These results aren’t available.</T>
      </Screen>
    );
  }

  const delta = previous ? result.score - markMock(previous).score : null;
  const lowest = result.lowest;

  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {result.missedIds.length > 0 ? (
            <Button
              title={`Review ${result.missedIds.length} missed`}
              onPress={() => router.push({ pathname: '/review/[attemptId]', params: { attemptId } })}
              style={{ flex: 1 }}
            />
          ) : null}
          <Button kind="light" title="Done" onPress={close} style={result.missedIds.length ? undefined : { flex: 1 }} />
        </View>
      }
    >
      <TopBar left={<CircleButton icon="close" label="Close results" onPress={close} />} title={<TitlePill title="Mock results" />} />

      <Card tone="lime" style={{ padding: 20, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <T size={13} weight="semibold" color={colors.forest} style={{ flexShrink: 1 }}>
            {attempt.title}
          </T>
          {delta !== null ? (
            <View style={styles.delta}>
              <Icon name="trend" size={14} color={colors.deepGreen} strokeWidth={2.2} />
              <T size={12} weight="bold" color={colors.deepGreen}>
                {delta >= 0 ? `+${delta}` : `−${Math.abs(delta)}`} on last mock
              </T>
            </View>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <T size={56} lh={60} weight="bold" color={colors.deepGreen} style={{ letterSpacing: -1.5, fontVariant: ['tabular-nums'] }}>
            {result.score}
          </T>
          <T size={20} weight="semibold" color={colors.forest}>
            / {result.maxScore}
          </T>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <View style={styles.chip}>
            <Icon name="clock" size={14} color={colors.deepGreen} strokeWidth={2} />
            <T size={12} weight="semibold" color={colors.deepGreen}>
              {formatDuration(attempt.timeUsedSec ?? 0)} of {formatDuration(attempt.durationSec)}
            </T>
          </View>
          <View style={styles.chip}>
            <Icon name="check" size={14} color={colors.deepGreen} strokeWidth={2.2} />
            <T size={12} weight="semibold" color={colors.deepGreen}>
              {result.correct} of {result.total} correct
            </T>
          </View>
        </View>
      </Card>

      {result.papers.length > 1 ? (
        <Card style={{ gap: 14 }}>
          <T size={17} weight="bold">
            By subject
          </T>
          {result.papers.map((p) => {
            const isLowest = lowest?.subjectId === p.subjectId;
            return (
              <View key={p.subjectId} style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <T size={14} weight="semibold">
                      {SUBJECTS[p.subjectId].name}
                    </T>
                    {isLowest ? <Tag text="Lowest" bg={colors.amber} color={colors.amberText} /> : null}
                  </View>
                  <T size={12} color={colors.muted}>
                    <T size={14} weight="bold">
                      {p.score}
                    </T>{' '}
                    · {p.correct} of {p.total}
                  </T>
                </View>
                <Bar percent={p.score} color={isLowest ? colors.amberStrong : colors.green} />
              </View>
            );
          })}
          <T size={12} lh={18} color={colors.muted}>
            Each subject is scored out of 100, as in the UTME.
          </T>
        </Card>
      ) : null}

      {lowest?.weakestTopic ? (
        <Card style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <Bubble icon="target" tint={colors.peach} ink={colors.peachInk} />
            <View style={{ flex: 1, gap: 3 }}>
              <T size={16} weight="bold">
                {result.papers.length > 1 ? `${SUBJECTS[lowest.subjectId].short} needs the most work` : 'Where to focus next'}
              </T>
              <T size={13} lh={19} color={colors.muted}>
                Most misses were in {lowest.weakestTopic.name} ({lowest.missedInWeakest}). Missed questions come back in your reviews.
              </T>
            </View>
          </View>
          <Button
            kind="lime"
            title={`Practise ${lowest.weakestTopic.name} now`}
            icon="arrowRight"
            height={44}
            onPress={() => router.push({ pathname: '/practice', params: { kind: 'topic_set', topicId: lowest.weakestTopic!.id } })}
          />
        </Card>
      ) : null}
    </Screen>
  );
}

const useStyles = themed(() => ({
  // Both chips sit on the lime card, which is the same in both themes, so they stay light.
  delta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: light.card,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: light.limePale,
  },
}));
