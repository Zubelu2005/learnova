// A practice set: pick an answer, check it, and the right answer and
// explanation appear straight away. Mocks are different: answers only show
// at the end.
//
// Params: kind = 'topic_set' (with topicId), 'past_questions' (with
// topicId: licensed past-paper questions, newest year first) or 'review'
// (optionally with topicId, to review only that topic's misses, or with
// ids: the questions to redo, separated by commas).

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Markdown } from '@/components/Markdown';
import { Rich, T } from '@/components/Text';
import { BackButton, Bubble, Button, Card, Screen, Tag, TitlePill, TopBar } from '@/components/ui';
import { EXAM_NAMES, getQuestion, getTopic, SUBJECTS, type PackQuestion } from '@/content';
import { pastQuestionSet, reviewSet, topicSet } from '@/data/practice';
import { streak } from '@/data/stats';
import { finishSession, getState, recordAnswer, startSession, useAppState } from '@/data/store';
import { light, themed, toneOf, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';

type Outcome = 'right' | 'wrong';

export default function PracticeScreen() {
  const colors = useColors();
  const styles = useStyles();
  const optionStyle = useOptionStyle();
  const letterStyle = useLetterStyle();
  const params = useLocalSearchParams<{ kind?: string; topicId?: string; ids?: string }>();
  const kind = params.kind === 'review' ? 'review' : params.kind === 'past_questions' ? 'past_questions' : 'topic_set';
  const topicId = params.topicId || undefined;
  const topic = topicId ? getTopic(topicId) : undefined;

  // The set is fixed when the screen opens.
  const [questionIds] = useState(() =>
    kind === 'review'
      ? params.ids
        ? params.ids.split(',').filter((id) => !!getQuestion(id))
        : reviewSet(getState(), topicId)
      : !topicId
        ? []
        : kind === 'past_questions'
          ? pastQuestionSet(topicId)
          : topicSet(getState(), topicId),
  );
  const questions = useMemo(
    () => questionIds.map((id) => getQuestion(id)).filter((q): q is PackQuestion => !!q),
    [questionIds],
  );

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [finished, setFinished] = useState(false);
  const sessionId = useRef<string | null>(null);
  // The same id, kept for the summary once the set is finished.
  const [finishedId, setFinishedId] = useState<string | null>(null);
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  const subjectId = topic?.subjectId ?? questions[0]?.subjectId;
  const subject = subjectId ? SUBJECTS[subjectId] : undefined;
  const title = kind === 'review' ? 'Review' : kind === 'past_questions' ? 'Past questions' : `${subject?.short ?? ''} practice`;

  if (questions.length === 0) {
    return (
      <Screen>
        <TopBar left={<BackButton />} title={<TitlePill title={title} />} />
        <Card>
          <T size={17} weight="bold">
            {kind === 'review' ? 'Nothing to review right now' : 'No questions here yet'}
          </T>
          <T size={14} lh={21} color={colors.muted}>
            {kind === 'review'
              ? 'Questions you miss come back here the next day, then again after 3 and 7 days.'
              : 'Questions for this topic are still being written.'}
          </T>
          <Button title="Back" onPress={() => router.back()} />
        </Card>
      </Screen>
    );
  }

  if (finished) {
    return <Summary questions={questions} outcomes={outcomes} kind={kind} topicId={topicId} sessionId={finishedId} />;
  }

  const q = questions[index];
  const isLast = index === questions.length - 1;

  function answer(optionId: string | null) {
    if (!sessionId.current) {
      sessionId.current = startSession({
        kind,
        subjectId: topic?.subjectId ?? (kind === 'review' ? undefined : q.subjectId),
        topicId,
        questionIds,
        redo: !!params.ids,
      }).id;
    }
    const a = recordAnswer(sessionId.current, q.id, optionId, Date.now() - shownAt.current);
    // The set counts as soon as the last answer is in, even if the student
    // leaves without opening the summary.
    if (isLast) finishSession(sessionId.current);
    setPicked(optionId);
    setChecked(true);
    setOutcomes((o) => [...o, a.isCorrect ? 'right' : 'wrong']);
  }

  function next() {
    if (isLast) {
      setFinishedId(sessionId.current);
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
    setChecked(false);
    shownAt.current = Date.now();
  }

  return (
    <Screen
      gap={14}
      footer={
        checked ? (
          <Button title={isLast ? 'See how you did' : 'Next'} icon="arrowRight" onPress={next} />
        ) : (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button kind="light" title="I don't know" onPress={() => answer(null)} style={{ flex: 1 }} />
            <Button title="Check answer" onPress={() => answer(picked)} disabled={!picked} style={{ flex: 1.3 }} />
          </View>
        )
      }
    >
      <TopBar left={<BackButton />} title={<TitlePill title={title} dot={subject ? toneOf(colors, subject.tone).ink : undefined} />} />

      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
          {getTopic(q.topicId) ? (
            <Pressable onPress={() => router.push({ pathname: '/topic/[topicId]', params: { topicId: q.topicId } })} hitSlop={6} style={{ flexShrink: 1 }}>
              <T size={13} weight="semibold" color={colors.link} numberOfLines={1}>
                {getTopic(q.topicId)!.name} ›
              </T>
            </Pressable>
          ) : (
            <View />
          )}
          <T size={13} weight="semibold">
            Question {index + 1} of {questions.length}
          </T>
        </View>
        <Segments total={questions.length} outcomes={outcomes} />
      </View>

      <Card style={{ padding: 20 }}>
        <Tag text={q.pastExam ? `${EXAM_NAMES[q.pastExam.examId]} ${q.pastExam.year}` : q.exams.map((e) => EXAM_NAMES[e]).join(' · ')} />
        <Rich text={q.stem} size={19} lh={27} weight="semibold" />
      </Card>

      <View style={{ gap: 8 }} accessibilityRole="radiogroup">
        {q.options.map((o) => {
          const isPicked = picked === o.id;
          const isRight = o.id === q.correctOptionId;
          let state: 'idle' | 'picked' | 'right' | 'wrong' | 'dim' = 'idle';
          if (!checked) state = isPicked ? 'picked' : 'idle';
          else if (isRight) state = 'right';
          else if (isPicked) state = 'wrong';
          else state = 'dim';
          return (
            <Pressable
              key={o.id}
              accessibilityRole="radio"
              aria-checked={isPicked} aria-disabled={checked}
              disabled={checked}
              onPress={() => setPicked(o.id)}
              style={[styles.option, optionStyle[state]]}
            >
              <View style={[styles.letter, letterStyle[state]]}>
                <T size={13} weight="bold" color={state === 'idle' || state === 'dim' ? colors.muted : colors.onPill}>
                  {o.label}
                </T>
              </View>
              <Rich text={o.text} size={16} weight="medium" style={{ flex: 1 }} color={state === 'dim' ? colors.muted : colors.ink} />
              {state === 'right' ? (
                <View style={styles.badge}>
                  <Icon name="check" size={16} color={colors.correctText} strokeWidth={2.2} />
                  <T size={12} weight="semibold" color={colors.correctText}>
                    {isPicked ? 'Your answer' : 'Correct'}
                  </T>
                </View>
              ) : state === 'wrong' ? (
                <View style={styles.badge}>
                  <Icon name="close" size={16} color={colors.wrongText} strokeWidth={2.2} />
                  <T size={12} weight="semibold" color={colors.wrongText}>
                    Your answer
                  </T>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {checked ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Bubble icon="bulb" tint={colors.amber} ink={colors.amberInk} size={36} />
            <T size={17} weight="bold">
              {picked === q.correctOptionId ? 'Correct! Here’s why' : 'Here’s the trick'}
            </T>
          </View>
          <Markdown text={q.explanation.steps} />
          {q.explanation.commonMistake ? (
            <View style={styles.mistake}>
              <Rich text={q.explanation.commonMistake} size={13} lh={19} color={colors.muted} />
            </View>
          ) : null}
        </Card>
      ) : null}
    </Screen>
  );
}

function Segments({ total, outcomes }: { total: number; outcomes: Outcome[] }) {
  const colors = useColors();
  const right = outcomes.filter((o) => o === 'right').length;
  const wrong = outcomes.length - right;
  return (
    <View
      accessibilityLabel={`${right} correct, ${wrong} wrong, ${total - outcomes.length} to go`}
      style={{ flexDirection: 'row', gap: 4 }}
    >
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: 6,
            borderRadius: 3,
            backgroundColor: outcomes[i] === 'right' ? colors.green : outcomes[i] === 'wrong' ? colors.wrong : colors.segmentEmpty,
          }}
        />
      ))}
    </View>
  );
}

function Summary({ questions, outcomes, kind, topicId, sessionId }: {
  questions: PackQuestion[];
  outcomes: Outcome[];
  kind: 'topic_set' | 'review' | 'past_questions';
  topicId?: string;
  sessionId: string | null;
}) {
  const colors = useColors();
  const styles = useStyles();
  const state = useAppState();
  const s = streak(state);
  const right = outcomes.filter((o) => o === 'right').length;
  const missed = questions.filter((_, i) => outcomes[i] === 'wrong');
  const percent = Math.round((right / questions.length) * 100);
  const message =
    percent === 100 ? 'Perfect set.' : percent >= 70 ? 'Strong work.' : percent >= 40 ? 'Getting there.' : 'Good start. These will come back for review.';

  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {kind === 'topic_set' && topicId ? (
            <Button
              kind="light"
              title="Practise again"
              onPress={() => router.replace({ pathname: '/practice', params: { kind: 'topic_set', topicId } })}
              style={{ flex: 1 }}
            />
          ) : null}
          <Button title="Done" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ flex: 1 }} />
        </View>
      }
    >
      <TopBar
        left={<BackButton label="Close" />}
        title={<TitlePill title={kind === 'review' ? 'Review finished' : 'Set finished'} />}
      />
      <Card tone="lime">
        <T size={13} weight="semibold" color={colors.forest}>
          {message}
        </T>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <T size={56} lh={60} weight="bold" color={colors.deepGreen} style={{ letterSpacing: -1.5 }}>
            {right}
          </T>
          <T size={20} weight="semibold" color={colors.forest}>
            / {questions.length} correct
          </T>
        </View>
        <View style={styles.streakChip}>
          <Icon name="flame" size={14} color={colors.deepGreen} />
          <T size={12} weight="semibold" color={colors.deepGreen}>
            {s.current}-day streak · today counts
          </T>
        </View>
      </Card>

      {missed.length > 0 ? (
        <Card>
          <T size={17} weight="bold">
            Coming back for review
          </T>
          <T size={13} lh={19} color={colors.muted}>
            You’ll see {missed.length === 1 ? 'this question' : `these ${missed.length} questions`} again tomorrow, then after 3 and 7 days.
          </T>
          {missed.map((q) => (
            <View key={q.id} style={styles.missedRow}>
              <View style={[styles.dot, { backgroundColor: colors.wrong }]} />
              <Rich text={q.stem.split('\n').pop() ?? q.stem} size={14} lh={20} numberOfLines={2} style={{ flex: 1 }} />
            </View>
          ))}
        </Card>
      ) : null}

      {sessionId ? (
        <Button
          kind="light"
          title="See every answer and explanation"
          icon="arrowRight"
          // Takes this screen's place, so "back" from the answers leaves the set.
          onPress={() => router.replace({ pathname: '/set/[sessionId]', params: { sessionId } })}
        />
      ) : null}
    </Screen>
  );
}

const useOptionStyle = themed((colors) => ({
  idle: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
  picked: { backgroundColor: colors.limeWash, borderColor: colors.green, borderWidth: 2 },
  right: { backgroundColor: colors.correctBg, borderColor: colors.correct, borderWidth: 2 },
  wrong: { backgroundColor: colors.wrongBg, borderColor: colors.wrong, borderWidth: 2 },
  dim: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
}));

const useLetterStyle = themed((colors) => ({
  idle: { backgroundColor: colors.chip },
  picked: { backgroundColor: colors.green },
  right: { backgroundColor: colors.correct },
  wrong: { backgroundColor: colors.wrong },
  dim: { backgroundColor: colors.chip },
}));

const useStyles = themed((colors) => ({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.option,
  },
  letter: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  mistake: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    height: 30,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    // Sits on the lime card, which is the same in both themes, so it stays light.
    backgroundColor: light.limePale,
  },
  missedRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
}));
