// Today: greeting, streak, today's plan, exam countdowns and today's tasks.

import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { takeFirstSetRequest } from '@/components/Setup';
import { Sheet } from '@/components/Sheet';
import { T } from '@/components/Text';
import { Bar, Button, Card, DoneChip, Row, Screen, SectionHeader } from '@/components/ui';
import { EXAM_NAMES, getTopic, SUBJECTS } from '@/content';
import { EXAM_DATES } from '@/content/exam-dates';
import { buildPlan, isTaskDone, taskSession } from '@/data/plan';
import { streak } from '@/data/stats';
import { getState, hasStorageProblem, savePlan, useAppState, type AppState, type PlanTask } from '@/data/store';
import { daysBetween, lagosDay } from '@/lib/dates';
import { light, themed, toneOf, useColors } from '@/theme/theme';
import { radius } from '@/theme/tokens';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

function taskTitle(t: PlanTask): string {
  if (t.kind === 'review') return `Review ${t.questionCount} missed question${t.questionCount === 1 ? '' : 's'}`;
  const topic = t.topicId ? getTopic(t.topicId) : undefined;
  return `${t.subjectId ? SUBJECTS[t.subjectId].short : ''}: ${topic?.name ?? 'Practice'}`;
}

function openTask(t: PlanTask) {
  if (t.kind === 'review') router.push({ pathname: '/practice', params: { kind: 'review' } });
  else router.push({ pathname: '/practice', params: { kind: 'topic_set', topicId: t.topicId! } });
}

function doneResult(state: AppState, t: PlanTask, today: string) {
  const s = taskSession(state, t, today);
  return s ? `${plural(s.questionIds.length, 'question')} · ${s.correctCount ?? 0} correct` : '';
}

export default function TodayScreen() {
  const state = useAppState();
  const colors = useColors();
  const styles = useStyles();
  const today = lagosDay();
  const [streakOpen, setStreakOpen] = useState(false);

  const fresh = useMemo(() => (state.plans[today] ? null : buildPlan(state, today)), [state, today]);
  const plan = state.plans[today] ?? fresh ?? [];
  useEffect(() => {
    if (fresh) savePlan(today, fresh);
  }, [fresh, today]);

  // Coming from "Start my first set" at the end of setup: open today's first
  // set. It waits a moment so the move from setup to Today finishes first;
  // otherwise the web's back button would return to the setup screens.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!takeFirstSetRequest()) return;
      const now = getState();
      const day = lagosDay();
      const tasks = now.plans[day] ?? buildPlan(now, day);
      const first = tasks.find((t) => t.kind === 'topic_set' && !isTaskDone(now, t, day));
      if (first) openTask(first);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const s = useMemo(() => streak(state, today), [state, today]);
  const done = plan.filter((t) => isTaskDone(state, t, today));
  const next = plan.find((t) => !isTaskDone(state, t, today));
  const minutes = plan.reduce((n, t) => n + t.minutes, 0);
  const initials = state.firstName ? state.firstName.slice(0, 1).toUpperCase() : null;
  // Countdowns only for the exams this student chose, in the year they chose.
  // The dates are written for 2027, so another year moves them by that many years.
  const countdowns = EXAM_DATES.filter((e) => state.exams.includes(e.examId)).map((e) => ({
    ...e,
    date: `${Number(e.date.slice(0, 4)) + state.examYear - 2027}${e.date.slice(4)}`,
  }));

  return (
    <Screen tabs gap={18}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Logo size={44} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open your profile"
            onPress={() => router.push('/profile')}
            style={({ pressed }) => [styles.hello, pressed && { opacity: 0.8 }]}
          >
            <View style={styles.avatar}>
              {initials ? (
                <T size={13} weight="bold" color={colors.deepGreen}>
                  {initials}
                </T>
              ) : (
                <Icon name="user" size={18} color={colors.deepGreen} />
              )}
            </View>
            <T size={15} weight="medium" numberOfLines={1} style={{ flexShrink: 1 }}>
              {state.firstName ? `Hello, ${state.firstName}` : 'Hello'}
            </T>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Streak: ${s.current} ${s.current === 1 ? 'day' : 'days'}`}
          onPress={() => setStreakOpen(true)}
          style={styles.streak}
        >
          <Icon name="flame" size={18} color={colors.flame} strokeWidth={1.9} />
          <T size={15} weight="bold">
            {s.current}
          </T>
          <T size={13} color={colors.muted}>
            {s.current === 1 ? 'day' : 'days'}
          </T>
        </Pressable>
      </View>

      {hasStorageProblem() ? (
        <Card>
          <T size={15} weight="bold" color={colors.wrongText}>
            Your saved progress couldn’t be loaded
          </T>
          <T size={13} lh={19} color={colors.muted}>
            Nothing has been deleted. Close the app fully and open it again. Until then, new practice won’t be saved.
          </T>
        </Card>
      ) : null}

      <T size={32} lh={38} weight="semibold" style={{ letterSpacing: -0.6, marginTop: 4 }}>
        Let’s get you{'\n'}
        <T size={32} lh={38} weight="semibold" color={colors.headlineGrey}>
          exam-ready
        </T>{' '}
        today.
      </T>

      <Card tone="lime">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={styles.planIcon}>
            <Icon name="target" size={22} color={light.onPill} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <T size={18} weight="bold" color={colors.deepGreen}>
              Today’s plan
            </T>
            <T size={13} color={colors.forest}>
              {plan.length === 0
                ? 'Nothing left to practise'
                : `${plan.length} ${plan.length === 1 ? 'task' : 'tasks'} · about ${minutes} minutes`}
            </T>
          </View>
          {plan.length > 0 ? (
            <T size={13} weight="semibold" color={colors.deepGreen}>
              {done.length} of {plan.length} done
            </T>
          ) : null}
        </View>
        <Bar percent={plan.length ? (done.length / plan.length) * 100 : 100} color={colors.deepGreen} track={colors.limeTrack} />
        {next ? (
          <Button kind="white" title={`${done.length ? 'Continue' : 'Start'}: ${taskTitle(next)}`} icon="arrowRight" onPress={() => openTask(next)} height={48} />
        ) : (
          <Button kind="white" title={plan.length ? 'All done. Practise more' : 'Choose a topic'} icon="arrowRight" onPress={() => router.navigate('/subjects')} height={48} />
        )}
      </Card>

      {countdowns.length > 0 ? (
        <View style={{ flexDirection: 'row', gap: 8 }} accessibilityLabel="Exam countdown">
          {countdowns.map((e) => {
            const days = daysBetween(today, e.date);
            return (
              <View key={e.examId} style={styles.countdown}>
                <T size={12} weight="semibold" color={colors.muted}>
                  {EXAM_NAMES[e.examId]} {state.examYear}
                </T>
                {days >= 0 ? (
                  <>
                    <T size={24} lh={30} weight="bold" style={{ fontVariant: ['tabular-nums'] }}>
                      {e.expected ? '~' : ''}
                      {days}
                    </T>
                    <T size={12} color={colors.muted}>
                      {days === 1 ? 'day to go' : 'days to go'}
                    </T>
                  </>
                ) : (
                  <T size={13} lh={19} color={colors.muted}>
                    Already started
                  </T>
                )}
              </View>
            );
          })}
        </View>
      ) : null}

      {plan.length > 0 ? (
        <View style={{ gap: 12 }}>
          <SectionHeader title="Today's tasks" action="Full plan" onAction={() => router.push('/plan')} />
          {plan.map((t) => {
            const session = taskSession(state, t, today);
            const isDone = !!session;
            const subject = t.subjectId ? SUBJECTS[t.subjectId] : undefined;
            const tone = toneOf(colors, subject?.tone);
            return (
              <Row
                key={t.id}
                icon={t.kind === 'review' ? 'refresh' : subject?.icon ?? 'book'}
                tint={t.kind === 'review' ? colors.peach : tone.tint}
                ink={t.kind === 'review' ? colors.peachInk : tone.ink}
                title={taskTitle(t)}
                subtitle={isDone ? doneResult(state, t, today) : t.kind === 'review' ? 'From your earlier practice' : `${plural(t.questionCount, 'question')} · about ${t.minutes} min`}
                // A finished task opens its answers; the others start the set.
                onPress={() => (session ? router.push({ pathname: '/set/[sessionId]', params: { sessionId: session.id } }) : openTask(t))}
                right={isDone ? <DoneChip /> : undefined}
              />
            );
          })}
        </View>
      ) : null}

      <Sheet visible={streakOpen} onClose={() => setStreakOpen(false)}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Icon name="flame" size={28} color={colors.flame} />
          <T size={22} weight="bold">
            {s.current}-day streak
          </T>
        </View>
        <T size={14} lh={21} color={colors.inkSoft}>
          {s.countedToday
            ? 'Today already counts. Come back tomorrow to keep it going.'
            : 'Finish a practice set, a review or a mock today to keep your streak going.'}
        </T>
        <T size={14} lh={21} color={colors.inkSoft}>
          You can miss one day each week (Monday to Sunday) without losing it.
        </T>
        <T size={13} color={colors.muted}>
          Best so far: {s.best} {s.best === 1 ? 'day' : 'days'}
        </T>
        <Button title="Got it" onPress={() => setStreakOpen(false)} />
      </Sheet>
    </Screen>
  );
}

const useStyles = themed((colors) => ({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  hello: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    flexShrink: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
  },
  planIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: light.green, // on the lime card: the same in both themes
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdown: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 2,
  },
}));
