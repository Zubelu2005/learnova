// Progress: this month's streak, study time and questions, accuracy, the
// weakest topics to fix next, and recent mock scores.

import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { T } from '@/components/Text';
import { Bar, Card, Row, Screen } from '@/components/ui';
import { SUBJECTS } from '@/content';
import { markMock } from '@/data/mock';
import { streak, totalsSince, weakestTopics } from '@/data/stats';
import { useAppState } from '@/data/store';
import { lagosDay } from '@/lib/dates';
import { themed, toneOf, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';

export default function ProgressScreen() {
  const state = useAppState();
  const colors = useColors();
  const styles = useStyles();
  const today = lagosDay();
  const monthStart = `${today.slice(0, 8)}01`;
  const s = useMemo(() => streak(state, today), [state, today]);
  const month = useMemo(() => totalsSince(state, monthStart), [state, monthStart]);
  const weak = useMemo(() => weakestTopics(state, 3, today), [state, today]);
  const mocks = useMemo(
    () =>
      Object.values(state.mocks)
        .filter((m) => m.submittedAt)
        .sort((a, b) => (a.submittedAt! < b.submittedAt! ? 1 : -1))
        .slice(0, 5),
    [state.mocks],
  );
  const studied = month.minutes >= 60 ? `${Math.floor(month.minutes / 60)}h ${month.minutes % 60}m` : `${month.minutes}m`;

  return (
    <Screen tabs>
      <T size={30} weight="semibold" style={{ letterSpacing: -0.5 }}>
        Your progress
      </T>

      <View style={{ flexDirection: 'row', gap: 8 }} accessibilityLabel="This month">
        <Stat icon="flame" ink={colors.flame} value={`${s.current} ${s.current === 1 ? 'day' : 'days'}`} label="Streak" />
        <Stat icon="clock" ink={colors.tealInk} value={studied} label="Studied" />
        <Stat icon="check" ink={colors.green} value={`${month.questions}`} label="Questions" />
      </View>
      <T size={12} color={colors.muted} style={{ marginTop: -8 }}>
        Study time and questions are for this month.
      </T>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <T size={17} weight="bold">
            Accuracy this month
          </T>
          <T size={22} weight="bold">
            {month.questions ? `${month.accuracy}%` : '–'}
          </T>
        </View>
        <Bar percent={month.accuracy} />
        <T size={13} color={colors.muted}>
          {month.questions ? `${month.correct} of ${month.questions} answers right` : 'Answer some questions to see this.'}
        </T>
      </Card>

      <View style={{ gap: 10 }}>
        <View style={{ gap: 2 }}>
          <T size={18} weight="semibold">
            Fix these next
          </T>
          <T size={13} color={colors.muted}>
            Your lowest accuracy over the last 30 days
          </T>
        </View>
        {weak.length === 0 ? (
          <Card>
            <T size={14} lh={21} color={colors.muted}>
              Once you’ve answered a few questions in a topic, your weakest ones show up here.
            </T>
          </Card>
        ) : (
          weak.map((w) => {
            const subject = SUBJECTS[w.topic.subjectId];
            const tone = toneOf(colors, subject.tone);
            return (
              <Row
                key={w.topic.id}
                icon={subject.icon}
                tint={tone.tint}
                ink={tone.ink}
                title={`${subject.short}: ${w.topic.name}`}
                subtitle={`${w.accuracy}% correct · ${w.answered} answers`}
                right={
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: '/practice', params: { kind: 'topic_set', topicId: w.topic.id } })}
                    style={styles.fix}
                  >
                    <T size={13} weight="bold" color={colors.deepGreen}>
                      Fix this
                    </T>
                  </Pressable>
                }
              />
            );
          })
        )}
      </View>

      {mocks.length > 0 ? (
        <View style={{ gap: 10 }}>
          <T size={18} weight="semibold">
            Recent mocks
          </T>
          {mocks.map((m) => {
            const r = markMock(m);
            return (
              <Row
                key={m.id}
                icon="clipboard"
                tint={colors.lavender}
                ink={colors.lavenderInk}
                title={m.title}
                subtitle={new Date(m.submittedAt!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                onPress={() => router.push({ pathname: '/results/[attemptId]', params: { attemptId: m.id } })}
                right={
                  <T size={16} weight="bold">
                    {r.score}
                    <T size={12} color={colors.muted}>
                      /{r.maxScore}
                    </T>
                  </T>
                }
              />
            );
          })}
        </View>
      ) : null}
    </Screen>
  );
}

function Stat({ icon, ink, value, label }: { icon: IconName; ink: string; value: string; label: string }) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={18} color={ink} />
      <T size={22} weight="bold" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </T>
      <T size={12} color={colors.muted}>
        {label}
      </T>
    </View>
  );
}

const useStyles = themed((colors) => ({
  stat: {
    flex: 1,
    gap: 4,
    padding: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },
  fix: { paddingHorizontal: 14, height: 36, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.lime },
}));
