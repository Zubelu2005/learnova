// One topic: mastery, quick rules, what the syllabus expects, past exam
// questions (once licensed) and the student's missed questions.

import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Markdown } from '@/components/Markdown';
import { T } from '@/components/Text';
import { BackButton, Bar, Bubble, Button, Card, Row, Screen, Tag, TitlePill, TopBar } from '@/components/ui';
import { EXAM_NAMES, getTopic, questionsForTopic, SUBJECTS } from '@/content';
import { SET_SIZE } from '@/data/practice';
import { latestAnswerByQuestion, missedInTopic, topicMastery } from '@/data/stats';
import { useAppState } from '@/data/store';
import { colors } from '@/theme/tokens';

export default function TopicScreen() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const topic = getTopic(topicId);
  const state = useAppState();
  const latest = useMemo(() => latestAnswerByQuestion(state.answers), [state.answers]);
  const [showObjectives, setShowObjectives] = useState(false);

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
  const exams = Array.from(new Set(questions.flatMap((q) => q.exams)));
  const setSize = Math.min(SET_SIZE, questions.length);
  const years = past.map((q) => q.pastExam!.year);

  return (
    <Screen>
      <TopBar
        left={<BackButton label={`Back to ${subject.name}`} fallback="/subjects" />}
        title={<TitlePill title={subject.name} dot={subject.ink} />}
      />

      <View style={{ gap: 6 }}>
        <T size={13} weight="semibold" color={colors.muted}>
          {topic.section}
        </T>
        <T size={28} lh={34} weight="semibold" style={{ letterSpacing: -0.4 }}>
          {topic.name}
        </T>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {exams.length ? <Tag text={exams.map((e) => EXAM_NAMES[e]).join(' · ')} /> : null}
          {topic.comesUpOften ? <Tag text="Comes up often" bg={colors.amber} color={colors.amberText} /> : null}
        </View>
      </View>

      <Card tone="lime">
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <T size={32} weight="bold" color={colors.deepGreen}>
              {m.percent}%
            </T>
            <T size={14} weight="semibold" color={colors.forest}>
              mastered
            </T>
          </View>
          <T size={13} color={colors.forest}>
            {m.mastered} of {m.total} questions right
          </T>
        </View>
        <Bar percent={m.percent} color={colors.deepGreen} track={colors.limeTrack} />
        <Button
          kind="white"
          title={questions.length ? `Practise ${setSize} question${setSize === 1 ? '' : 's'}` : 'Questions coming soon'}
          icon={questions.length ? 'arrowRight' : undefined}
          disabled={!questions.length}
          height={48}
          onPress={() => router.push({ pathname: '/practice', params: { kind: 'topic_set', topicId: topic.id } })}
        />
      </Card>

      {topic.quickRules ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Bubble icon="bulb" tint={colors.amber} ink={colors.amberInk} size={36} />
            <T size={17} weight="bold">
              Quick rules
            </T>
          </View>
          <Markdown text={topic.quickRules} />
        </Card>
      ) : null}

      <View style={{ gap: 10 }}>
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
        {topic.objectives.length ? (
          <Row
            icon="list"
            tint={colors.teal}
            ink={colors.tealInk}
            title="What the syllabus expects"
            subtitle={`${topic.objectives.length} objective${topic.objectives.length === 1 ? '' : 's'} · from the official syllabus`}
            onPress={() => setShowObjectives((v) => !v)}
          />
        ) : null}
        {showObjectives ? (
          <Card>
            <Markdown text={topic.objectives.map((o) => `- ${o}`).join('\n')} />
          </Card>
        ) : null}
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
      </View>
    </Screen>
  );
}
