// Subjects: the student's subjects with how much of each syllabus they've
// practised, plus a search across every topic.

import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { Bar, Bubble, Row, Screen } from '@/components/ui';
import { allTopics, availableSubjects, EXAM_NAMES, pickExam, placementsOf, SUBJECTS, syllabusExams } from '@/content';
import { latestAnswerByQuestion, topicsPractised } from '@/data/stats';
import { useAppState } from '@/data/store';
import { themed, toneOf, useColors, useIsDark } from '@/theme/theme';
import { fonts, radius } from '@/theme/tokens';

export default function SubjectsScreen() {
  const state = useAppState();
  const colors = useColors();
  const dark = useIsDark();
  const styles = useStyles();
  const [query, setQuery] = useState('');
  const latest = useMemo(() => latestAnswerByQuestion(state.answers), [state.answers]);
  const subjects = state.subjects.filter((s) => availableSubjects().includes(s));
  // Subjects the student chose that don't have a question pack yet.
  const waiting = state.subjects.filter((s) => !availableSubjects().includes(s));

  const matches = useMemo(() => {
    const qq = query.trim().toLowerCase();
    if (qq.length < 2) return [];
    // A topic matches on its own name or on the name of a section it sits in, in any exam's syllabus.
    return allTopics()
      .filter((t) => t.name.toLowerCase().includes(qq) || placementsOf(t.id).some((p) => p.section.toLowerCase().includes(qq)))
      .slice(0, 12);
  }, [query]);

  // The section a topic sits in, in the first of the student's exams that includes it.
  const sectionOf = (topicId: string) => {
    const places = placementsOf(topicId);
    const exam = pickExam(places.map((p) => p.examId), state.exams);
    return places.find((p) => p.examId === exam)?.section;
  };

  return (
    <Screen tabs>
      <T size={30} weight="semibold" style={{ letterSpacing: -0.5 }}>
        Subjects
      </T>

      <View style={styles.search}>
        <Icon name="search" size={18} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search any topic, e.g. gas laws"
          placeholderTextColor={colors.headlineGrey}
          keyboardAppearance={dark ? 'dark' : 'light'}
          accessibilityLabel="Search any topic"
          style={styles.searchInput}
          returnKeyType="search"
        />
      </View>

      {query.trim().length >= 2 ? (
        <View style={{ gap: 8 }}>
          {matches.length === 0 ? (
            <T size={14} color={colors.muted}>
              No topics match “{query.trim()}”.
            </T>
          ) : (
            matches.map((t) => (
              <Row
                key={t.id}
                icon={SUBJECTS[t.subjectId].icon}
                tint={toneOf(colors, SUBJECTS[t.subjectId].tone).tint}
                ink={toneOf(colors, SUBJECTS[t.subjectId].tone).ink}
                title={t.name}
                subtitle={[SUBJECTS[t.subjectId].short, sectionOf(t.id)].filter(Boolean).join(' · ')}
                onPress={() => router.push({ pathname: '/topic/[topicId]', params: { topicId: t.id } })}
              />
            ))
          )}
        </View>
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <T size={18} weight="semibold">
              Your subjects
            </T>
            <T size={13} color={colors.muted}>
              Topics practised
            </T>
          </View>
          <View style={{ gap: 10 }}>
            {subjects.map((id) => {
              const meta = SUBJECTS[id];
              const tone = toneOf(colors, meta.tone);
              // The bar counts every topic the student needs across their exams,
              // each topic once. The line under it gives each exam's own share.
              const withSyllabus = syllabusExams(id);
              const mine = withSyllabus.filter((e) => state.exams.includes(e));
              const exams = mine.length ? mine : withSyllabus;
              const p = topicsPractised(id, latest, exams);
              const perExam = exams.map((e) => {
                const x = topicsPractised(id, latest, [e]);
                return `${EXAM_NAMES[e]} ${x.total ? Math.round((x.practised / x.total) * 100) : 0}%`;
              });
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={`${meta.name}, ${p.practised} of ${p.total} topics practised`}
                  onPress={() => router.push({ pathname: '/subject/[subjectId]', params: { subjectId: id } })}
                  style={({ pressed }) => [styles.subject, { opacity: pressed ? 0.85 : 1 }]}
                >
                  <Bubble icon={meta.icon} tint={tone.tint} ink={tone.ink} size={44} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <T size={16} weight="semibold">
                        {meta.name}
                      </T>
                      <T size={13} weight="semibold" color={colors.muted}>
                        {p.practised} of {p.total}
                      </T>
                    </View>
                    <Bar percent={p.total ? (p.practised / p.total) * 100 : 0} height={6} />
                    {perExam.length ? (
                      <T size={12} color={colors.muted}>
                        {perExam.join(' · ')}
                      </T>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
            {waiting.map((id) => {
              const meta = SUBJECTS[id];
              const tone = toneOf(colors, meta.tone);
              return (
                <View key={id} accessibilityLabel={`${meta.name}, questions coming soon`} style={[styles.subject, { opacity: 0.7 }]}>
                  <Bubble icon={meta.icon} tint={tone.tint} ink={tone.ink} size={44} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <T size={16} weight="semibold">
                      {meta.name}
                    </T>
                    <T size={12} color={colors.muted}>
                      Questions coming soon
                    </T>
                  </View>
                </View>
              );
            })}
          </View>
          <T size={13} lh={19} color={colors.muted}>
            These are sample questions for testing. Your question bank replaces them before the beta.
          </T>
        </>
      )}
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
  },
  searchInput: { flex: 1, height: '100%', fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  subject: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.row,
  },
}));
