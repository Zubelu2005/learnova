// Mocks: the full UTME mock, single WAEC and NECO papers, a mock in
// progress, and past attempts.

import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Dialog } from '@/components/Sheet';
import { T } from '@/components/Text';
import { Button, Card, Row, Screen, Tag } from '@/components/ui';
import { availableSubjects, EXAM_NAMES, SUBJECTS, type ExamId, type SubjectId } from '@/content';
import { markMock, planPaper, planUtmeMock, secondsLeft, type MockPlan } from '@/data/mock';
import { discardMock, startMock, submitMock, useAppState } from '@/data/store';
import { formatClock, formatDuration } from '@/lib/dates';
import { themed, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';

export default function MocksScreen() {
  const state = useAppState();
  const colors = useColors();
  const styles = useStyles();
  const [paperExam, setPaperExam] = useState<ExamId>('WASSCE');
  const [pending, setPending] = useState<MockPlan | null>(null);

  const attempts = useMemo(
    () => Object.values(state.mocks).sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1)),
    [state.mocks],
  );
  const open = attempts.find((m) => !m.submittedAt);
  const done = attempts.filter((m) => m.submittedAt);

  // Ticks while a mock is in progress, so the time left stays current and a
  // mock whose time runs out (even while the app was closed) gets marked.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [open]);
  const left = open ? secondsLeft(open, now) : 0;
  useEffect(() => {
    if (open && left === 0) submitMock(open.id);
  }, [open, left]);

  const utme = useMemo(() => planUtmeMock(state.subjects.filter((s) => availableSubjects().includes(s))), [state.subjects]);
  const lastUtme = done.find((m) => m.examId === 'UTME');
  const paperSubjects = availableSubjects();

  function begin(plan: MockPlan) {
    setPending(null);
    const attempt = startMock(plan);
    router.push({ pathname: '/exam/[attemptId]', params: { attemptId: attempt.id } });
  }

  return (
    <Screen tabs>
      <View style={{ gap: 6 }}>
        <T size={30} weight="semibold" style={{ letterSpacing: -0.5 }}>
          Mock exams
        </T>
        <T size={14} lh={21} color={colors.muted}>
          Real exam timing and screens. Answers show at the end, like the real thing.
        </T>
      </View>

      {open && left > 0 ? (
        <Card tone="lime">
          <View style={{ gap: 2 }}>
            <T size={13} weight="semibold" color={colors.forest}>
              In progress · {formatClock(left)} left
            </T>
            <T size={18} weight="bold" color={colors.deepGreen}>
              {open.title}
            </T>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button kind="white" title="Continue" icon="arrowRight" height={46} style={{ flex: 1 }} onPress={() => router.push({ pathname: '/exam/[attemptId]', params: { attemptId: open.id } })} />
            <Button kind="light" title="Discard" height={46} onPress={() => discardMock(open.id)} />
          </View>
        </Card>
      ) : null}

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <View style={{ gap: 4, flex: 1 }}>
            <Tag text={utme.full ? 'Full mock' : 'Short mock'} bg={colors.lavender} color={colors.lavenderInk} />
            <T size={19} weight="bold">
              {utme.title}
            </T>
            <T size={13} color={colors.muted}>
              {utme.papers.length} subjects · {utme.questionCount} questions · {formatDuration(utme.durationSec)}
            </T>
          </View>
          {lastUtme ? (
            <T size={13} weight="semibold" color={colors.muted}>
              Last: {markMock(lastUtme).score}
            </T>
          ) : null}
        </View>
        <View style={styles.chips}>
          {utme.papers.map((p) => (
            <View key={p.subjectId} style={styles.chip}>
              <T size={12} weight="semibold">
                {SUBJECTS[p.subjectId].name}
              </T>
            </View>
          ))}
        </View>
        {!utme.full ? (
          <T size={12} lh={18} color={colors.muted}>
            The full mock has 180 questions in 2 hours. This one keeps the same pace with the questions available.
          </T>
        ) : null}
        <Button title="Start mock" icon="arrowRight" disabled={!!open || utme.questionCount === 0} onPress={() => setPending(utme)} />
      </Card>

      <Card>
        <View style={{ gap: 2 }}>
          <T size={17} weight="bold">
            WAEC and NECO papers
          </T>
          <T size={13} color={colors.muted}>
            One objective paper at a time
          </T>
        </View>
        <View style={styles.segment} accessibilityRole="tablist">
          {(['WASSCE', 'NECO_SSCE'] as ExamId[]).map((e) => (
            <Pressable
              key={e}
              accessibilityRole="tab"
              aria-selected={paperExam === e}
              onPress={() => setPaperExam(e)}
              style={[styles.segmentItem, paperExam === e && styles.segmentOn]}
            >
              <T size={14} weight="semibold" color={paperExam === e ? colors.onPill : colors.ink}>
                {EXAM_NAMES[e]}
              </T>
            </Pressable>
          ))}
        </View>
        <View style={styles.chips}>
          {paperSubjects.map((s: SubjectId) => (
            <Pressable
              key={s}
              accessibilityRole="button"
              disabled={!!open}
              onPress={() => setPending(planPaper(paperExam, s))}
              style={({ pressed }) => [styles.paper, { opacity: open ? 0.45 : pressed ? 0.8 : 1 }]}
            >
              <T size={14} weight="semibold">
                {SUBJECTS[s].short}
              </T>
            </Pressable>
          ))}
        </View>
      </Card>

      {done.length > 0 ? (
        <View style={{ gap: 10 }}>
          <T size={18} weight="semibold">
            Past attempts
          </T>
          {done.slice(0, 10).map((m) => {
            const r = markMock(m);
            return (
              <Row
                key={m.id}
                icon="clipboard"
                tint={colors.lavender}
                ink={colors.lavenderInk}
                title={m.title}
                subtitle={`${new Date(m.submittedAt!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${r.correct} of ${r.total} correct`}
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

      <Dialog visible={!!pending} onClose={() => setPending(null)}>
        {pending ? (
          <>
            <T size={19} weight="bold">
              Start {pending.title}?
            </T>
            <View style={{ gap: 8 }}>
              <InfoLine icon="clock" text={`${formatDuration(pending.durationSec)} for ${pending.questionCount} questions. The timer starts now and keeps running if you leave.`} />
              <InfoLine icon="flag" text="Flag questions to come back to. Unanswered questions count as wrong." />
              <InfoLine icon="check" text="Your score and the answers show when you submit." />
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button kind="light" title="Not now" onPress={() => setPending(null)} style={{ flex: 1 }} height={48} />
              <Button title="Start" onPress={() => begin(pending)} style={{ flex: 1 }} height={48} />
            </View>
          </>
        ) : null}
      </Dialog>
    </Screen>
  );
}

function InfoLine({ icon, text }: { icon: 'clock' | 'flag' | 'check'; text: string }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
      <View style={{ marginTop: 1 }}>
        <Icon name={icon} size={18} color={colors.muted} />
      </View>
      <T size={14} lh={20} color={colors.inkSoft} style={{ flex: 1 }}>
        {text}
      </T>
    </View>
  );
}

const useStyles = themed((colors) => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.chip, borderWidth: 1, borderColor: colors.border },
  segment: { flexDirection: 'row', padding: 4, gap: 4, borderRadius: radius.pill, backgroundColor: colors.chip, alignSelf: 'flex-start' },
  segmentItem: { paddingHorizontal: 18, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.pill },
  paper: {
    paddingHorizontal: 16,
    height: 44,
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
}));
