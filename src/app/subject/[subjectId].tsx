// One subject: its syllabus sections and topics, with mastery for each.

import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { T } from '@/components/Text';
import { BackButton, Bar, Card, Screen, Tag, TitlePill, TopBar } from '@/components/ui';
import { sectionsFor, SUBJECTS, type SubjectId } from '@/content';
import { latestAnswerByQuestion, topicMastery, topicsPractised } from '@/data/stats';
import { useAppState } from '@/data/store';
import { colors, radius } from '@/theme/tokens';

export default function SubjectScreen() {
  const { subjectId } = useLocalSearchParams<{ subjectId: string }>();
  const meta = SUBJECTS[subjectId as SubjectId];
  const state = useAppState();
  const latest = useMemo(() => latestAnswerByQuestion(state.answers), [state.answers]);

  if (!meta) {
    return (
      <Screen>
        <TopBar left={<BackButton fallback="/subjects" />} />
        <T size={16}>Subject not found.</T>
      </Screen>
    );
  }

  const sections = sectionsFor(meta.id);
  const p = topicsPractised(meta.id, latest);

  return (
    <Screen>
      <TopBar left={<BackButton fallback="/subjects" />} title={<TitlePill title={meta.name} dot={meta.ink} />} />
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <T size={17} weight="bold">
            Syllabus covered
          </T>
          <T size={13} weight="semibold" color={colors.muted}>
            {p.practised} of {p.total} topics
          </T>
        </View>
        <Bar percent={p.total ? (p.practised / p.total) * 100 : 0} />
      </Card>

      {sections.map((section) => (
        <View key={section.name} style={{ gap: 8 }}>
          <T size={13} weight="bold" color={colors.muted} style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
            {section.name}
          </T>
          {section.topics.map((t) => {
            const m = topicMastery(t.id, latest);
            return (
              <Pressable
                key={t.id}
                accessibilityRole="button"
                accessibilityLabel={`${t.name}, ${m.percent}% mastered`}
                onPress={() => router.push({ pathname: '/topic/[topicId]', params: { topicId: t.id } })}
                style={({ pressed }) => [styles.topic, { opacity: pressed ? 0.85 : 1 }]}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <T size={15} weight="semibold" style={{ flex: 1 }}>
                    {t.name}
                  </T>
                  {t.comesUpOften ? <Tag text="Comes up often" bg={colors.amber} color={colors.amberText} /> : null}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Bar percent={m.percent} height={6} />
                  </View>
                  <T size={12} weight="semibold" color={colors.muted}>
                    {m.attempted === 0 ? 'Not started' : `${m.percent}%`}
                  </T>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topic: {
    gap: 10,
    padding: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.row,
  },
});
