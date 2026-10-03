// One topic, in two parts. Learn: the video lesson, the study notes and the
// quick rules. Practise: the question set, missed questions, past exam
// questions (once licensed) and what each exam body expects for this topic.
//
// The topic itself is shared by every exam that includes it; only its place
// in the syllabus and the objectives change from exam to exam.

import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Markdown } from '@/components/Markdown';
import { T } from '@/components/Text';
import { BackButton, Bar, Bubble, Button, Card, Row, Screen, Segmented, Tag, TitlePill, TopBar } from '@/components/ui';
import { EXAM_NAMES, getTopic, pickExam, placementsOf, questionsForTopic, SUBJECTS, SYLLABUS_BODIES, type ExamId } from '@/content';
import { SET_SIZE } from '@/data/practice';
import { latestAnswerByQuestion, missedInTopic, topicMastery } from '@/data/stats';
import { useAppState } from '@/data/store';
import { clock, howLong, videoSummary } from '@/lib/lesson';
import { joinWords } from '@/lib/text';
import { light, themed, toneOf, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';

type Part = 'learn' | 'practise';

export default function TopicScreen() {
  const params = useLocalSearchParams<{ topicId: string; exam?: string }>();
  const topic = getTopic(params.topicId);
  const state = useAppState();
  const latest = useMemo(() => latestAnswerByQuestion(state.answers), [state.answers]);
  const [chosenPart, setChosenPart] = useState<Part | null>(null);
  const [objectivesExam, setObjectivesExam] = useState<ExamId | null>(null);
  const colors = useColors();
  const styles = useStyles();

  if (!topic) {
    return (
      <Screen>
        <TopBar left={<BackButton fallback="/subjects" />} />
        <T size={16}>Topic not found.</T>
      </Screen>
    );
  }

  const subject = SUBJECTS[topic.subjectId];
  const questions = questionsForTopic(topic.id);
  const m = topicMastery(topic.id, latest);
  const missed = missedInTopic(topic.id, latest);
  const past = questions.filter((q) => q.pastExam);
  const setSize = Math.min(SET_SIZE, questions.length);
  const years = past.map((q) => q.pastExam!.year);

  // The exam this topic is being looked at through: the one the student came
  // from, otherwise the first of their exams that includes the topic.
  const places = placementsOf(topic.id);
  const inExams = places.map((p) => p.examId);
  const mine = inExams.filter((e) => state.exams.includes(e));
  const shown = mine.length ? mine : inExams;
  const exam = pickExam(shown, [params.exam as ExamId | undefined, ...state.exams]);
  const place = places.find((p) => p.examId === exam);
  const alsoIn = shown.filter((e) => e !== exam).map((e) => EXAM_NAMES[e]);

  const withObjectives = places.filter((p) => shown.includes(p.examId) && p.objectives.length > 0);
  const objectives = withObjectives.find((p) => p.examId === (objectivesExam ?? exam)) ?? withObjectives[0];

  const video = topic.lesson?.video;
  const notes = topic.lesson?.notes;
  const hasLesson = !!video || !!notes || !!topic.quickRules;
  // A topic the student hasn't tried opens on Learn; one in progress opens on Practise.
  const part: Part = !hasLesson ? 'practise' : chosenPart ?? (m.attempted === 0 ? 'learn' : 'practise');

  return (
    <Screen gap={14}>
      <TopBar
        left={<BackButton label={`Back to ${subject.name}`} fallback="/subjects" />}
        title={<TitlePill title={exam ? `${subject.name} · ${EXAM_NAMES[exam]}` : subject.name} dot={toneOf(colors, subject.tone).ink} />}
      />

      <View style={{ gap: 6 }}>
        {exam && place ? (
          <T size={13} color={colors.muted}>
            {EXAM_NAMES[exam]} syllabus · {place.section}
          </T>
        ) : null}
        <T size={28} lh={34} weight="bold" style={{ letterSpacing: -0.5 }} accessibilityRole="header">
          {topic.name}
        </T>
        {alsoIn.length || topic.comesUpOften ? (
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
            {alsoIn.length ? <Tag text={`Also in ${joinWords(alsoIn)}`} /> : null}
            {topic.comesUpOften ? <Tag text="Comes up often" bg={colors.amber} color={colors.amberText} /> : null}
          </View>
        ) : null}
      </View>

      {hasLesson ? (
        <Segmented
          label="Part of this topic"
          options={[
            { id: 'learn', label: 'Learn' },
            { id: 'practise', label: 'Practise' },
          ]}
          value={part}
          onChange={setChosenPart}
        />
      ) : null}

      {part === 'learn' ? (
        <>
          {video ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Video lesson: ${video.title}${video.durationSec ? `, ${howLong(video.durationSec)}` : ''}`}
              onPress={() => router.push({ pathname: '/video/[topicId]', params: { topicId: topic.id } })}
              style={({ pressed }) => [styles.video, pressed && { opacity: 0.9 }]}
            >
              <View style={styles.thumb}>
                <T size={12} weight="semibold" color={colors.lime} style={styles.thumbLabel}>
                  Video lesson
                </T>
                <View style={styles.play}>
                  <Icon name="play" size={22} color={colors.deepGreen} strokeWidth={2.4} />
                </View>
                {video.durationSec ? (
                  <View style={styles.duration}>
                    <T size={12} weight="semibold" color="#FFFFFF" style={{ fontVariant: ['tabular-nums'] }}>
                      {clock(video.durationSec)}
                    </T>
                  </View>
                ) : null}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingBottom: 4 }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <T size={15} weight="semibold">
                    {video.title}
                  </T>
                  <T size={12} color={colors.muted}>
                    {videoSummary(video)}
                  </T>
                </View>
                <Icon name="chevron" size={16} strokeWidth={2.2} />
              </View>
            </Pressable>
          ) : (
            <Row icon="play" tint={colors.chip} ink={colors.muted} title="Video lesson" subtitle="Coming soon for this topic" />
          )}

          {notes ? (
            <Row
              icon="file"
              tint={colors.lavender}
              ink={colors.lavenderInk}
              title="Study notes"
              subtitle="Works offline · save as a PDF"
              onPress={() => router.push({ pathname: '/notes/[topicId]', params: { topicId: topic.id } })}
            />
          ) : (
            <Row icon="file" tint={colors.chip} ink={colors.muted} title="Study notes" subtitle="Coming soon for this topic" />
          )}

          {topic.quickRules ? (
            <Card style={{ gap: 10, paddingVertical: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Bubble icon="bulb" tint={colors.amber} ink={colors.amberInk} size={32} />
                <T size={16} weight="bold">
                  Quick rules
                </T>
              </View>
              <Markdown text={topic.quickRules} />
            </Card>
          ) : null}
        </>
      ) : (
        <>
          <Card tone="lime">
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <T size={28} weight="bold" color={colors.deepGreen} style={{ fontVariant: ['tabular-nums'] }}>
                  {m.percent}%
                </T>
                <T size={14} weight="semibold" color={colors.forest}>
                  mastered
                </T>
              </View>
              <T size={12} color={colors.forest}>
                {m.mastered} of {m.total} questions right
              </T>
            </View>
            <Bar percent={m.percent} color={colors.deepGreen} track={colors.limeTrack} />
            <Button
              title={questions.length ? `Practise ${setSize} question${setSize === 1 ? '' : 's'}` : 'Questions coming soon'}
              icon={questions.length ? 'arrowRight' : undefined}
              disabled={!questions.length}
              height={48}
              onPress={() => router.push({ pathname: '/practice', params: { kind: 'topic_set', topicId: topic.id } })}
            />
          </Card>

          {missed.length ? (
            <Row
              icon="refresh"
              tint={colors.peach}
              ink={colors.peachInk}
              title={`Review ${missed.length} missed question${missed.length === 1 ? '' : 's'}`}
              subtitle="From this topic only"
              onPress={() => router.push({ pathname: '/practice', params: { kind: 'review', topicId: topic.id } })}
            />
          ) : null}

          <Row
            icon="clock"
            tint={colors.lavender}
            ink={colors.lavenderInk}
            title="Past exam questions"
            subtitle={
              past.length
                ? `${past.length} from ${Array.from(new Set(past.map((q) => EXAM_NAMES[q.pastExam!.examId]))).join(', ')} · ${Math.min(...years)} to ${Math.max(...years)}`
                : 'Coming once past papers are licensed'
            }
            onPress={past.length ? () => router.push({ pathname: '/practice', params: { kind: 'past_questions', topicId: topic.id } }) : undefined}
          />

          {objectives ? (
            <Card style={{ gap: 10, paddingVertical: 16 }}>
              <T size={16} weight="bold">
                What {SYLLABUS_BODIES[objectives.examId] ?? EXAM_NAMES[objectives.examId]} expects you to know
              </T>
              {withObjectives.length > 1 ? (
                <Segmented
                  tone="grey"
                  label="Show the objectives for"
                  options={withObjectives.map((p) => ({ id: p.examId, label: EXAM_NAMES[p.examId] }))}
                  value={objectives.examId}
                  onChange={setObjectivesExam}
                />
              ) : null}
              <Markdown text={objectives.objectives.map((o) => `- ${o}.`).join('\n')} />
            </Card>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  video: {
    gap: 10,
    padding: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
  },
  // The thumbnail is a dark box in both themes, like the video it stands for.
  thumb: { height: 140, borderRadius: 16, backgroundColor: light.pill, alignItems: 'center', justifyContent: 'center' },
  thumbLabel: { position: 'absolute', left: 12, top: 12 },
  play: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' },
  duration: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
}));
