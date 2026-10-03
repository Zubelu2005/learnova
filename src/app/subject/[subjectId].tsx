// One subject, shown through one exam's syllabus at a time. JAMB, WAEC and
// NECO each arrange a subject in their own sections and order, so the
// student picks the exam and sees that body's list. Topics are shared: one
// practised for UTME is already ticked under WAEC.

import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { BackButton, Bar, Card, Screen, Segmented, Tag, TitlePill, TopBar } from '@/components/ui';
import {
  EXAM_NAMES,
  getQuestion,
  getTopic,
  isSampleSubject,
  pickExam,
  sectionsFor,
  SUBJECTS,
  SYLLABUS_BODIES,
  syllabusExams,
  syllabusFor,
  type ExamId,
  type SubjectId,
} from '@/content';
import { latestAnswerByQuestion, topicMastery, type TopicMastery } from '@/data/stats';
import { useAppState } from '@/data/store';
import { joinWords } from '@/lib/text';
import { light, themed, toneOf, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';

// With a short syllabus every section starts open. A long one opens only
// the section the student is working in: the one with the topic they
// practised last, or else the first with a topic still to master.
const OPEN_ALL_UP_TO = 12;

const isMastered = (m: TopicMastery) => m.total > 0 && m.mastered === m.total;

export default function SubjectScreen() {
  const params = useLocalSearchParams<{ subjectId: string; exam?: string }>();
  const meta = SUBJECTS[params.subjectId as SubjectId];
  const state = useAppState();
  const latest = useMemo(() => latestAnswerByQuestion(state.answers), [state.answers]);
  const [picked, setPicked] = useState<ExamId | null>(null);
  const [toggled, setToggled] = useState<Record<number, boolean>>({});
  const colors = useColors();
  const styles = useStyles();
  const tone = toneOf(colors, meta?.tone);

  // The student's own exams, where this subject has a syllabus for them.
  const available = meta ? syllabusExams(meta.id) : [];
  const mine = available.filter((e) => state.exams.includes(e));
  const tabs = mine.length ? mine : available;
  const exam = pickExam(tabs, [picked, params.exam as ExamId | undefined]);

  if (!meta || !exam) {
    return (
      <Screen>
        <TopBar left={<BackButton fallback="/subjects" />} title={meta ? <TitlePill title={meta.name} dot={tone.ink} /> : undefined} />
        <T size={16}>{meta ? 'The syllabus for this subject is coming soon.' : 'Subject not found.'}</T>
      </Screen>
    );
  }

  const body = SYLLABUS_BODIES[exam] ?? EXAM_NAMES[exam];
  const sections = sectionsFor(meta.id, exam).map((section) => ({
    name: section.name,
    topics: section.topics.map((topic) => ({ topic, mastery: topicMastery(topic.id, latest) })),
  }));
  const rows = sections.flatMap((s) => s.topics);
  const practised = rows.filter((r) => r.mastery.attempted > 0).length;
  const others = tabs.filter((e) => e !== exam).map((e) => EXAM_NAMES[e]);

  // "Pick up where you left off": the topic in this syllabus the student
  // answered a question on most recently. Questions skipped in a mock don't count.
  const inSyllabus = new Set(rows.map((r) => r.topic.id));
  let lastTopicId: string | undefined;
  for (let i = state.answers.length - 1; i >= 0 && !lastTopicId; i--) {
    if (state.answers[i].optionId === null) continue;
    const topicId = getQuestion(state.answers[i].questionId)?.topicId;
    if (topicId && inSyllabus.has(topicId)) lastTopicId = topicId;
  }
  const lastTopic = lastTopicId ? getTopic(lastTopicId) : undefined;
  const lastMastery = lastTopic ? topicMastery(lastTopic.id, latest) : undefined;
  // Nothing to pick up once that topic is mastered.
  const resume = lastTopic && lastMastery && !isMastered(lastMastery) ? { topic: lastTopic, mastery: lastMastery } : undefined;

  const withLast = sections.findIndex((s) => s.topics.some((r) => r.topic.id === lastTopicId));
  const firstUnfinished = sections.findIndex((s) => s.topics.some((r) => r.mastery.total > 0 && !isMastered(r.mastery)));
  const working = withLast >= 0 ? withLast : Math.max(0, firstUnfinished);
  const isOpen = (i: number) => toggled[i] ?? (rows.length <= OPEN_ALL_UP_TO || i === working);
  const openTopic = (topicId: string) => router.push({ pathname: '/topic/[topicId]', params: { topicId, exam } });

  return (
    <Screen gap={12}>
      <TopBar left={<BackButton fallback="/subjects" />} title={<TitlePill title={meta.name} dot={tone.ink} />} />

      {tabs.length > 1 ? (
        <Segmented
          label="Show the syllabus for"
          options={tabs.map((e) => ({ id: e, label: EXAM_NAMES[e] }))}
          value={exam}
          onChange={(e) => {
            setPicked(e);
            setToggled({});
          }}
        />
      ) : null}

      <Card style={{ gap: 8, paddingVertical: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <T size={14} weight="semibold">
            {practised} of {rows.length} topics practised
          </T>
          <T size={12} color={colors.muted}>
            {body} syllabus · {syllabusFor(meta.id, exam)?.examYear}
          </T>
        </View>
        <Bar percent={rows.length ? (practised / rows.length) * 100 : 0} />
        <T size={12} lh={17} color={colors.muted}>
          Set by {body}.{others.length ? ` Topics that are also in the ${joinWords(others)} syllabus are ticked there too.` : ''}
        </T>
        {isSampleSubject(meta.id) ? <Tag text="Sample syllabus for testing" bg={colors.lavender} color={colors.lavenderInk} /> : null}
      </Card>

      {resume ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Pick up where you left off: ${resume.topic.name}`}
          onPress={() => openTopic(resume.topic.id)}
          style={({ pressed }) => [styles.resume, pressed && { opacity: 0.85 }]}
        >
          <View style={styles.resumeIcon}>
            <Icon name="play" size={18} color={light.onPill} strokeWidth={2} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <T size={12} color={colors.forest}>
              Pick up where you left off
            </T>
            <T size={15} weight="bold" color={colors.deepGreen}>
              {resume.topic.name} · {resume.mastery.percent}%
            </T>
          </View>
          <Icon name="chevron" size={16} color={colors.deepGreen} strokeWidth={2.2} />
        </Pressable>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 4 }}>
        <T size={16} weight="semibold">
          {EXAM_NAMES[exam]} syllabus
        </T>
        <T size={12} color={colors.muted}>
          In {body}’s order
        </T>
      </View>

      {rows.length === 0 ? (
        <T size={14} lh={21} color={colors.muted}>
          The topics for this syllabus haven’t been added yet.
        </T>
      ) : null}

      {sections.map((section, i) => {
        const open = isOpen(i);
        const done = section.topics.filter((r) => r.mastery.attempted > 0).length;
        return (
          <View key={section.name} style={styles.section}>
            <Pressable
              accessibilityRole="button"
              aria-expanded={open}
              accessibilityLabel={`${section.name}, ${done} of ${section.topics.length} topics practised`}
              onPress={() => setToggled((t) => ({ ...t, [i]: !open }))}
              style={({ pressed }) => [styles.sectionHeader, pressed && { opacity: 0.8 }]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <T size={15} weight="bold">
                  {section.name}
                </T>
                <T size={12} color={colors.muted}>
                  {done} of {section.topics.length} {section.topics.length === 1 ? 'topic' : 'topics'} practised
                </T>
              </View>
              <Icon name={open ? 'up' : 'down'} size={18} strokeWidth={2} />
            </Pressable>
            {open
              ? section.topics.map(({ topic, mastery }) => {
                  const mastered = isMastered(mastery);
                  const started = mastery.attempted > 0;
                  const status = mastered ? 'Mastered' : started ? `${mastery.percent}%` : 'Not started';
                  return (
                    <Pressable
                      key={topic.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${topic.name}, ${mastered ? 'mastered' : started ? `${mastery.percent}% mastered` : 'not started'}`}
                      onPress={() => openTopic(topic.id)}
                      style={({ pressed }) => [styles.topic, pressed && { backgroundColor: colors.chip }]}
                    >
                      <View style={[styles.ring, mastered ? styles.ringDone : started ? styles.ringStarted : styles.ringEmpty]}>
                        {mastered ? <Icon name="check" size={14} color={colors.onPill} strokeWidth={3} /> : null}
                      </View>
                      <T size={14} weight="medium" style={{ flex: 1 }}>
                        {topic.name}
                      </T>
                      <T
                        size={12}
                        weight={started ? 'semibold' : 'regular'}
                        color={mastered ? colors.correctText : started ? colors.amberText : colors.muted}
                        style={{ fontVariant: ['tabular-nums'] }}
                      >
                        {status}
                      </T>
                    </Pressable>
                  );
                })
              : null}
          </View>
        );
      })}
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  resume: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.lime,
    borderWidth: 1,
    borderColor: colors.limeBorder,
    borderRadius: radius.row,
  },
  resumeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: light.green, // on the lime card: the same in both themes
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    overflow: 'hidden',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.row,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8, paddingHorizontal: 16 },
  topic: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
  ring: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  ringDone: { backgroundColor: colors.correct },
  ringStarted: { borderWidth: 2.5, borderColor: colors.flame },
  ringEmpty: { borderWidth: 2, borderColor: colors.dashed, borderStyle: 'dashed' },
}));
