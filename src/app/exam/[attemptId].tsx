// The CBT mock exam. Plain on purpose, like the screen at a JAMB centre:
// a timer, subject tabs, the question, Previous / Flag / Next and a
// question palette. Nothing is marked until the student submits, or the
// time runs out.
//
// On a computer keyboard: A–E pick an option, N next, P previous, F flag.

import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Calculator } from '@/components/Calculator';
import { Icon } from '@/components/Icon';
import { Dialog } from '@/components/Sheet';
import { Rich, T } from '@/components/Text';
import { getQuestion, SUBJECTS } from '@/content';
import { secondsLeft } from '@/data/mock';
import { submitMock, updateMock, useAppState, type MockAttempt } from '@/data/store';
import { formatClock } from '@/lib/dates';
import { LightOnly } from '@/theme/theme';
import { exam, MAX_WIDTH } from '@/theme/tokens';

// The exam stays light in dark mode, like the real CBT centre screen.
export default function ExamScreenRoute() {
  return (
    <LightOnly>
      {/* The exam screen is white in both themes, so the clock and battery stay dark. */}
      <StatusBar style="dark" />
      <ExamScreen />
    </LightOnly>
  );
}

function ExamScreen() {
  const { attemptId } = useLocalSearchParams<{ attemptId: string }>();
  const state = useAppState();
  const attempt = state.mocks[attemptId];

  useEffect(() => {
    if (!attempt) router.replace('/mocks');
    else if (attempt.submittedAt) router.replace({ pathname: '/results/[attemptId]', params: { attemptId } });
  }, [attempt, attemptId]);

  if (!attempt || attempt.submittedAt) return null;
  return <Exam attempt={attempt} />;
}

function Exam({ attempt }: { attempt: MockAttempt }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [now, setNow] = useState(() => Date.now());
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const { paper: paperIndex, index } = attempt.position;
  const paper = attempt.papers[paperIndex];
  const qid = paper.questionIds[index];
  const question = getQuestion(qid);
  const left = secondsLeft(attempt, now);
  const allIds = attempt.papers.flatMap((p) => p.questionIds);
  const answeredTotal = allIds.filter((id) => attempt.picks[id]).length;
  const flagged = attempt.flags.includes(qid);

  // Time spent on each question, added up as the student moves around.
  const shownAt = useRef(0);
  const shownId = useRef(qid);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);
  const addTime = useCallback(() => {
    const id = shownId.current;
    const spent = Date.now() - shownAt.current;
    shownAt.current = Date.now();
    if (spent > 0) updateMock(attempt.id, (m) => ({ ...m, timeMs: { ...m.timeMs, [id]: (m.timeMs[id] ?? 0) + spent } }));
  }, [attempt.id]);

  // ExamScreen sees the submitted attempt and moves on to the results.
  const finish = useCallback(() => {
    addTime();
    submitMock(attempt.id);
  }, [addTime, attempt.id]);

  // Clock. When it reaches zero the mock is submitted, like the real exam.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (left === 0) finish();
  }, [left, finish]);

  const goTo = useCallback(
    (p: number, i: number) => {
      addTime();
      shownId.current = attempt.papers[p].questionIds[i];
      updateMock(attempt.id, (m) => ({ ...m, position: { paper: p, index: i } }));
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    },
    [addTime, attempt.id, attempt.papers],
  );

  const next = useCallback(() => {
    if (index < paper.questionIds.length - 1) goTo(paperIndex, index + 1);
    else if (paperIndex < attempt.papers.length - 1) goTo(paperIndex + 1, 0);
  }, [index, paper.questionIds.length, paperIndex, attempt.papers.length, goTo]);

  const prev = useCallback(() => {
    if (index > 0) goTo(paperIndex, index - 1);
    else if (paperIndex > 0) goTo(paperIndex - 1, attempt.papers[paperIndex - 1].questionIds.length - 1);
  }, [index, paperIndex, attempt.papers, goTo]);

  const pick = useCallback(
    (optionId: string) => updateMock(attempt.id, (m) => ({ ...m, picks: { ...m.picks, [qid]: optionId } })),
    [attempt.id, qid],
  );

  const toggleFlag = useCallback(
    () =>
      updateMock(attempt.id, (m) => ({
        ...m,
        flags: m.flags.includes(qid) ? m.flags.filter((f) => f !== qid) : [...m.flags, qid],
      })),
    [attempt.id, qid],
  );

  // Android back button: ask before leaving.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setConfirmLeave(true);
      return true;
    });
    return () => sub.remove();
  }, []);

  // Keyboard shortcuts on computers.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || confirmSubmit || confirmLeave || calcOpen) return;
      const key = e.key.toUpperCase();
      const option = question?.options.find((o) => o.label === key);
      if (option) pick(option.id);
      else if (key === 'N' || e.key === 'ArrowRight') next();
      else if (key === 'P' || e.key === 'ArrowLeft') prev();
      else if (key === 'F') toggleFlag();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, pick, next, prev, toggleFlag, confirmSubmit, confirmLeave, calcOpen]);

  const isFirst = paperIndex === 0 && index === 0;
  const isLast = paperIndex === attempt.papers.length - 1 && index === paper.questionIds.length - 1;
  const lowTime = left <= 300;

  return (
    <View style={{ flex: 1, backgroundColor: exam.bg, paddingTop: insets.top }}>
      <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 20, paddingTop: 16, paddingBottom: 24 + insets.bottom }}>
        <View style={styles.column}>
          <View style={styles.header}>
            <View style={[styles.timer, lowTime && { borderColor: '#B83A2B' }]} accessibilityLabel={`${formatClock(left)} left`}>
              <Icon name="clock" size={18} color={lowTime ? '#B83A2B' : exam.ink} strokeWidth={2} />
              <T size={17} weight="bold" color={lowTime ? '#B83A2B' : exam.ink} style={{ fontVariant: ['tabular-nums'] }}>
                {formatClock(left)}
              </T>
              <T size={12} color={exam.muted}>
                left
              </T>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable accessibilityRole="button" accessibilityLabel="Open calculator" onPress={() => setCalcOpen(true)} style={styles.square}>
                <Icon name="calculator" size={20} color={exam.ink} />
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => setConfirmSubmit(true)} style={styles.submit}>
                <T size={15} weight="semibold" color="#FFFFFF">
                  Submit
                </T>
              </Pressable>
            </View>
          </View>

          {attempt.papers.length > 1 ? (
            <View style={styles.tabs} accessibilityRole="tablist">
              {attempt.papers.map((p, i) => {
                const on = i === paperIndex;
                const answered = p.questionIds.filter((id) => attempt.picks[id]).length;
                return (
                  <Pressable
                    key={p.subjectId}
                    accessibilityRole="tab"
                    aria-selected={on}
                    onPress={() => goTo(i, i === paperIndex ? index : 0)}
                    style={[styles.tab, on && styles.tabOn]}
                  >
                    <T size={13} weight="semibold" color={on ? '#FFFFFF' : exam.ink} numberOfLines={1}>
                      {SUBJECTS[p.subjectId].short}
                    </T>
                    <T size={11.5} color={on ? '#D1D5DB' : exam.muted} style={{ fontVariant: ['tabular-nums'] }}>
                      {answered}/{p.questionIds.length}
                    </T>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <View style={{ gap: 8, paddingTop: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <T size={13} weight="bold" color={exam.ink}>
                  Question {index + 1} of {paper.questionIds.length}
                </T>
                {flagged ? (
                  <View style={styles.flagBadge}>
                    <T size={11.5} weight="bold" color={exam.flagText}>
                      Flagged
                    </T>
                  </View>
                ) : null}
              </View>
              <T size={12} color={exam.muted} numberOfLines={1} style={{ flexShrink: 1 }}>
                {attempt.title}
              </T>
            </View>
            {question ? <Rich text={question.stem} size={18} lh={27} weight="semibold" color={exam.ink} /> : null}
          </View>

          <View style={{ gap: 8 }} accessibilityRole="radiogroup">
            {question?.options.map((o) => {
              const sel = attempt.picks[qid] === o.id;
              return (
                <Pressable
                  key={o.id}
                  accessibilityRole="radio"
                  aria-checked={sel}
                  onPress={() => pick(o.id)}
                  style={[styles.option, sel && styles.optionOn]}
                >
                  <View style={[styles.radio, sel && { borderColor: exam.navy }]}>{sel ? <View style={styles.radioDot} /> : null}</View>
                  <T size={15} weight="bold" color={exam.ink} style={{ width: 18 }}>
                    {o.label}
                  </T>
                  <Rich text={o.text} size={16} color={exam.ink} style={{ flex: 1 }} />
                </Pressable>
              );
            })}
          </View>

          <View style={styles.navRow}>
            <Pressable accessibilityRole="button" disabled={isFirst} onPress={prev} style={[styles.navBtn, isFirst && { opacity: 0.4 }]}>
              <Icon name="back" size={16} color={exam.ink} strokeWidth={2} />
              <T size={14} weight="semibold" color={exam.ink}>
                Previous
              </T>
            </Pressable>
            <Pressable accessibilityRole="button" aria-selected={flagged} onPress={toggleFlag} style={[styles.navBtn, { borderColor: exam.flagBorder }]}>
              <Icon name="flag" size={16} color={exam.flagText} strokeWidth={2} />
              <T size={14} weight="semibold" color={exam.flagText}>
                {flagged ? 'Unflag' : 'Flag'}
              </T>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={isLast ? () => setConfirmSubmit(true) : next}
              style={[styles.navBtn, { backgroundColor: exam.navy, borderColor: exam.navy }]}
            >
              <T size={14} weight="semibold" color="#FFFFFF">
                {isLast ? 'Finish' : 'Next'}
              </T>
              {isLast ? null : <Icon name="chevron" size={16} color="#FFFFFF" strokeWidth={2} />}
            </Pressable>
          </View>

          <View style={styles.palette} accessibilityLabel="Question palette">
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <T size={14} weight="bold" color={exam.ink}>
                {SUBJECTS[paper.subjectId].short} questions
              </T>
              <T size={12} color={exam.muted}>
                {paper.questionIds.filter((id) => attempt.picks[id]).length} of {paper.questionIds.length} answered
              </T>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
              {paper.questionIds.map((id, i) => {
                const isCurrent = i === index;
                const isAnswered = !!attempt.picks[id];
                const isFlagged = attempt.flags.includes(id);
                const status = isFlagged ? 'flagged' : isAnswered ? 'answered' : 'not answered';
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="button"
                    accessibilityLabel={`Question ${i + 1}, ${status}${isCurrent ? ', current' : ''}`}
                    onPress={() => goTo(paperIndex, i)}
                    style={[
                      styles.cell,
                      isAnswered && { backgroundColor: exam.navy, borderColor: exam.navy },
                      isFlagged && { backgroundColor: exam.flagBg, borderColor: exam.flagBorder },
                      isCurrent && styles.cellCurrent,
                    ]}
                  >
                    <T size={12} weight="semibold" color={isFlagged ? exam.flagText : isAnswered ? '#FFFFFF' : exam.cellText} style={{ fontVariant: ['tabular-nums'] }}>
                      {i + 1}
                    </T>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.legend}>
              <Legend swatch={{ backgroundColor: exam.navy }} label="Answered" />
              <Legend swatch={{ borderWidth: 2, borderColor: exam.ink }} label="Current" />
              <Legend swatch={{ backgroundColor: exam.flagBg, borderWidth: 1.5, borderColor: exam.flagBorder }} label="Flagged" />
              <Legend swatch={{ backgroundColor: exam.cellEmpty, borderWidth: 1.5, borderColor: exam.cellEmptyBorder }} label="Not answered" />
            </View>
          </View>

          {Platform.OS === 'web' && width >= 768 ? (
            <T size={12} color={exam.muted} center>
              Keyboard: A–D to answer, N next, P previous, F flag
            </T>
          ) : null}
        </View>
      </ScrollView>

      <Calculator visible={calcOpen} onClose={() => setCalcOpen(false)} />

      <Dialog visible={confirmSubmit} onClose={() => setConfirmSubmit(false)}>
        <T size={19} weight="bold" color={exam.ink}>
          Submit your mock?
        </T>
        <T size={14} lh={21} color={exam.muted}>
          You’ve answered {answeredTotal} of {allIds.length} questions
          {attempt.flags.length ? ` and flagged ${attempt.flags.length}` : ''}.
          {answeredTotal < allIds.length ? ' Unanswered questions count as wrong.' : ''} You still have {formatClock(left)}.
        </T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={() => setConfirmSubmit(false)} style={[styles.dialogBtn, { borderWidth: 1.5, borderColor: exam.border }]}>
            <T size={15} weight="semibold" color={exam.ink}>
              Keep going
            </T>
          </Pressable>
          <Pressable
            onPress={() => {
              setConfirmSubmit(false);
              finish();
            }}
            style={[styles.dialogBtn, { backgroundColor: exam.ink }]}
          >
            <T size={15} weight="semibold" color="#FFFFFF">
              Submit
            </T>
          </Pressable>
        </View>
      </Dialog>

      <Dialog visible={confirmLeave} onClose={() => setConfirmLeave(false)}>
        <T size={19} weight="bold" color={exam.ink}>
          Leave the mock?
        </T>
        <T size={14} lh={21} color={exam.muted}>
          Your answers are saved, but the timer keeps running, like the real exam. Continue it from the Mocks tab.
        </T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={() => setConfirmLeave(false)} style={[styles.dialogBtn, { borderWidth: 1.5, borderColor: exam.border }]}>
            <T size={15} weight="semibold" color={exam.ink}>
              Stay
            </T>
          </Pressable>
          <Pressable
            onPress={() => {
              setConfirmLeave(false);
              addTime();
              if (router.canGoBack()) router.back();
              else router.replace('/mocks');
            }}
            style={[styles.dialogBtn, { backgroundColor: exam.ink }]}
          >
            <T size={15} weight="semibold" color="#FFFFFF">
              Leave
            </T>
          </Pressable>
        </View>
      </Dialog>
    </View>
  );
}

function Legend({ swatch, label }: { swatch: object; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={[{ width: 12, height: 12, borderRadius: 3 }, swatch]} />
      <T size={11.5} color={exam.cellText}>
        {label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  column: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: exam.ink,
    borderRadius: 12,
  },
  square: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: exam.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submit: { height: 44, paddingHorizontal: 18, borderRadius: 12, backgroundColor: exam.ink, justifyContent: 'center' },
  tabs: { flexDirection: 'row', gap: 6 },
  tab: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: exam.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 4,
  },
  tabOn: { backgroundColor: exam.ink, borderColor: exam.ink },
  flagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: exam.flagBg,
    borderWidth: 1,
    borderColor: exam.flagBorder,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 50,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: exam.border,
    backgroundColor: '#FFFFFF',
  },
  optionOn: { borderWidth: 2, borderColor: exam.navy, backgroundColor: exam.navyPale },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: exam.ring,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: exam.navy },
  navRow: { flexDirection: 'row', gap: 8 },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: exam.border,
    backgroundColor: '#FFFFFF',
  },
  palette: { borderWidth: 1.5, borderColor: exam.border, borderRadius: 16, padding: 14, gap: 10 },
  cell: {
    width: 30,
    height: 32,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: exam.cellEmptyBorder,
    backgroundColor: exam.cellEmpty,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellCurrent: { borderWidth: 2.5, borderColor: exam.ink },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6 },
  dialogBtn: { flex: 1, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
