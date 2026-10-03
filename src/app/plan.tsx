// Study plan: this week at a glance, today's tasks, and a look at the days
// ahead. Saturday is the day for a timed mock and Sunday is a rest day.

import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { BackButton, Screen, TopBar } from '@/components/ui';
import { getTopic, SUBJECTS } from '@/content';
import { extraTask, taskSession } from '@/data/plan';
import { addPlanTask, getState, useAppState, type AppState, type PlanTask, type Session } from '@/data/store';
import { useHasMore, useTodayPlan, useWeekAhead } from '@/data/usePlan';
import { addDays, daysBetween, lagosDay, mondayOf, type Day } from '@/lib/dates';
import { themed, toneOf, useColors, useIsDark } from '@/theme/theme';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const weekdayOf = (day: Day) => WEEKDAYS[daysBetween(mondayOf(day), day)];
const dateOf = (day: Day) => `${Number(day.slice(8))} ${MONTHS[Number(day.slice(5, 7)) - 1]}`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

function taskTitle(t: PlanTask): string {
  if (t.kind === 'review') return `Review ${plural(t.questionCount, 'missed question')}`;
  const topic = t.topicId ? getTopic(t.topicId) : undefined;
  return `${t.subjectId ? SUBJECTS[t.subjectId].short : ''}: ${topic?.name ?? 'Practice'}`;
}

function openTask(t: PlanTask) {
  if (t.kind === 'review') router.push({ pathname: '/practice', params: { kind: 'review' } });
  else router.push({ pathname: '/practice', params: { kind: 'topic_set', topicId: t.topicId! } });
}

// What a finished set or mock is called in a list.
function sessionTitle(state: AppState, s: Session): string {
  if (s.kind === 'mock') return Object.values(state.mocks).find((m) => m.sessionId === s.id)?.title ?? 'Mock exam';
  const topic = s.topicId ? getTopic(s.topicId) : undefined;
  if (s.kind === 'review') return topic ? `Review: ${topic.name}` : 'Review of missed questions';
  const subject = s.subjectId ? `${SUBJECTS[s.subjectId].short}: ` : '';
  return `${subject}${topic?.name ?? 'Practice'}${s.kind === 'past_questions' ? ' (past questions)' : ''}`;
}

function openSession(sessionId: string) {
  const mock = Object.values(getState().mocks).find((m) => m.sessionId === sessionId);
  if (mock) router.push({ pathname: '/results/[attemptId]', params: { attemptId: mock.id } });
  else router.push({ pathname: '/set/[sessionId]', params: { sessionId } });
}

// Back to the tabs, then across to Mocks. (Going straight there from this
// screen would lay a second copy of the tabs on top of it.)
function openMocks() {
  if (router.canDismiss()) router.dismissAll();
  setTimeout(() => router.navigate('/mocks'), 0);
}

// "I have more time today": adds the next most useful topic to today's plan.
function addMore(day: Day) {
  const now = getState();
  const task = extraTask(now, now.plans[day] ?? [], day);
  if (task) addPlanTask(day, task);
}

// The sets and mocks finished on a day, earliest first.
function finishedOn(state: AppState, day: Day): Session[] {
  return Object.values(state.sessions)
    .filter((s) => s.finishedAt && lagosDay(s.finishedAt) === day)
    .sort((a, b) => (a.finishedAt! < b.finishedAt! ? -1 : 1));
}

export default function PlanScreen() {
  const state = useAppState();
  const colors = useColors();
  const styles = useStyles();
  // The mark on the chosen day: lime on the dark pill, dark green on the light one.
  const onMark = useIsDark() ? colors.deepGreen : colors.lime;
  const today = lagosDay();
  const monday = mondayOf(today);
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const [selected, setSelected] = useState<Day>(today);

  const plan = useTodayPlan(state, today);
  const ahead = useWeekAhead(state, plan, today);

  // Days on which a set, a review or a mock was finished.
  const practised = useMemo(() => {
    const days = new Set<Day>();
    for (const s of Object.values(state.sessions)) if (s.finishedAt) days.add(lagosDay(s.finishedAt));
    return days;
  }, [state.sessions]);

  const done = plan.filter((t) => taskSession(state, t, today));
  const next = plan.find((t) => !taskSession(state, t, today));
  const hasMore = useHasMore(state, plan, today);
  const past = selected < today ? finishedOn(state, selected) : [];

  // The days listed under today: the next two, and Saturday's mock if it is
  // further off than that.
  const coming = week.filter((d) => d > today).filter((d, i) => i < 2 || daysBetween(monday, d) === 5);

  return (
    <Screen gap={14}>
      <TopBar
        left={<BackButton label="Back to Today" />}
        title={
          <T size={20} weight="bold" accessibilityRole="header">
            Study plan
          </T>
        }
      />

      <View style={styles.week} accessibilityLabel="This week">
        {week.map((day, i) => {
          const on = day === selected;
          const mock = i === 5;
          const rest = i === 6;
          const counted = practised.has(day);
          const what = day === today ? 'today' : counted ? 'practised' : mock ? 'mock day' : rest ? 'rest day' : day < today ? 'no practice' : 'coming up';
          return (
            <Pressable
              key={day}
              accessibilityRole="button"
              accessibilityLabel={`${WEEKDAYS[i]} ${Number(day.slice(8))}, ${what}`}
              aria-selected={on}
              onPress={() => setSelected(day)}
              style={[styles.day, mock && !on && styles.dayMock, on && styles.dayOn]}
            >
              <T size={11.5} color={on ? colors.onPill : mock ? colors.link : colors.muted} style={on ? { opacity: 0.8 } : undefined}>
                {WEEKDAYS[i].slice(0, 3)}
              </T>
              <T size={16} weight="bold" color={on ? colors.onPill : colors.ink}>
                {Number(day.slice(8))}
              </T>
              {counted ? (
                <View style={[styles.mark, { backgroundColor: on ? onMark : colors.green }]} />
              ) : mock || rest ? (
                <T size={9.5} lh={10} weight="bold" color={on ? colors.onPill : mock ? colors.link : colors.muted}>
                  {mock ? 'MOCK' : 'REST'}
                </T>
              ) : day === today ? (
                <View style={[styles.mark, styles.markRing, { borderColor: on ? onMark : colors.green }]} />
              ) : (
                <View style={[styles.mark, { backgroundColor: colors.dot }]} />
              )}
            </Pressable>
          );
        })}
      </View>

      {selected === today ? (
        <>
          <View style={styles.dayHeader}>
            <T size={17} weight="bold" accessibilityRole="header">
              Today, {weekdayOf(today)}
            </T>
            {plan.length > 0 ? (
              <T size={13} color={colors.muted}>
                {done.length} of {plan.length} done
              </T>
            ) : null}
          </View>

          <View style={styles.list}>
            {plan.length === 0 ? (
              <View style={styles.quiet}>
                <T size={14} lh={20} color={colors.muted}>
                  Nothing left to practise in your subjects. Choose any topic from Subjects to keep going.
                </T>
              </View>
            ) : null}
            {plan.map((t) => {
              const session = taskSession(state, t, today);
              const isNext = t === next;
              return (
                <Pressable
                  key={t.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${taskTitle(t)}. ${session ? 'Done. See your answers' : isNext ? 'Next. Start' : 'To do. Start'}`}
                  onPress={() => (session ? openSession(session.id) : openTask(t))}
                  style={({ pressed }) => [styles.task, isNext && styles.taskNext, pressed && { opacity: 0.8 }]}
                >
                  {session ? (
                    <View style={[styles.ring, { borderWidth: 0, backgroundColor: colors.correctBg }]}>
                      <Icon name="check" size={16} color={colors.correct} strokeWidth={2.4} />
                    </View>
                  ) : (
                    <View style={[styles.ring, isNext ? { borderWidth: 2.5, borderColor: colors.green } : { borderColor: colors.dot }]} />
                  )}
                  <View style={{ flex: 1, gap: 2 }}>
                    <T size={14} weight="semibold">
                      {taskTitle(t)}
                    </T>
                    {session ? (
                      <T size={12} color={colors.muted}>
                        {session.correctCount ?? 0} of {session.questionIds.length} correct
                      </T>
                    ) : isNext ? (
                      <T size={12} weight="semibold" color={colors.link}>
                        Next · about {t.minutes} min
                      </T>
                    ) : (
                      <T size={12} color={colors.muted}>
                        About {t.minutes} min
                      </T>
                    )}
                  </View>
                  <Icon name="chevron" size={15} color={colors.headlineGrey} strokeWidth={2.2} />
                </Pressable>
              );
            })}

            {hasMore ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => addMore(today)}
                style={({ pressed }) => [styles.more, pressed && { opacity: 0.7 }]}
              >
                <Icon name="plus" size={17} color={colors.link} strokeWidth={2} />
                <T size={14} weight="semibold" color={colors.link}>
                  I have more time today
                </T>
              </Pressable>
            ) : null}
            {daysBetween(monday, today) === 5 ? <MockRow /> : null}
            {daysBetween(monday, today) === 6 ? <RestNote /> : null}
          </View>

          {coming.map((day) => (
            <Preview key={day} day={day} monday={monday} tasks={ahead[day] ?? []} />
          ))}
          {coming.length > 0 ? (
            <T size={12} lh={18} color={colors.muted}>
              The days ahead are a guide. Each day’s plan is made that morning from how your practice has gone.
            </T>
          ) : null}
        </>
      ) : selected > today ? (
        <Preview day={selected} monday={monday} tasks={ahead[selected] ?? []} big />
      ) : (
        <>
          <View style={styles.dayHeader}>
            <T size={17} weight="bold" accessibilityRole="header">
              {weekdayOf(selected)}, {dateOf(selected)}
            </T>
            <T size={13} color={colors.muted}>
              {plural(past.length, 'set')} done
            </T>
          </View>
          <View style={styles.list}>
            {past.map((s) => (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                accessibilityLabel={`${sessionTitle(state, s)}. See your answers`}
                onPress={() => openSession(s.id)}
                style={({ pressed }) => [styles.task, pressed && { opacity: 0.8 }]}
              >
                <View style={[styles.ring, { borderWidth: 0, backgroundColor: colors.correctBg }]}>
                  <Icon name="check" size={16} color={colors.correct} strokeWidth={2.4} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T size={14} weight="semibold">
                    {sessionTitle(state, s)}
                  </T>
                  <T size={12} color={colors.muted}>
                    {s.kind === 'mock' ? 'Mock finished' : `${s.correctCount ?? 0} of ${s.questionIds.length} correct`}
                  </T>
                </View>
                <Icon name="chevron" size={15} color={colors.headlineGrey} strokeWidth={2.2} />
              </Pressable>
            ))}
            {past.length === 0 ? (
              <View style={styles.quiet}>
                <T size={14} lh={20} color={colors.muted}>
                  No practice on this day.
                </T>
              </View>
            ) : null}
          </View>
        </>
      )}
    </Screen>
  );
}

// A coming day: what is likely to be on its plan.
function Preview({ day, monday, tasks, big }: { day: Day; monday: Day; tasks: PlanTask[]; big?: boolean }) {
  const colors = useColors();
  const styles = useStyles();
  const position = daysBetween(monday, day);
  return (
    <View style={{ gap: 8, marginTop: big ? 0 : 6 }}>
      <T size={big ? 17 : 15} weight="bold" color={big ? colors.ink : colors.inkMid} accessibilityRole="header">
        {weekdayOf(day)}
        {big ? `, ${dateOf(day)}` : ''}
      </T>
      {position === 6 ? (
        <RestNote />
      ) : (
        <>
          {tasks.map((t) => (
            <View key={t.id} style={styles.soft}>
              <View style={[styles.softDot, { backgroundColor: toneOf(colors, t.subjectId ? SUBJECTS[t.subjectId].tone : undefined).ink }]} />
              <T size={14} weight="medium" style={{ flex: 1 }}>
                {taskTitle(t)}
              </T>
              <T size={12} color={colors.muted}>
                {plural(t.questionCount, 'question')}
              </T>
            </View>
          ))}
          {position === 5 ? <MockRow /> : null}
          {tasks.length === 0 && position !== 5 ? (
            <View style={styles.soft}>
              <T size={14} color={colors.muted} style={{ flex: 1 }}>
                Review of anything you miss before then
              </T>
            </View>
          ) : null}
        </>
      )}
    </View>
  );
}

// Saturday's timed mock. It opens the Mocks tab, where the student picks one.
function MockRow() {
  const colors = useColors();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Timed mock exam. Open Mocks"
      onPress={openMocks}
      style={({ pressed }) => [styles.soft, styles.softMock, pressed && { opacity: 0.8 }]}
    >
      <View style={[styles.softDot, { backgroundColor: colors.green }]} />
      <T size={14} weight="semibold" style={{ flex: 1 }}>
        Timed mock exam
      </T>
      <T size={12} weight="semibold" color={colors.link}>
        Open Mocks
      </T>
    </Pressable>
  );
}

function RestNote() {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View style={styles.soft}>
      <T size={14} lh={20} color={colors.muted} style={{ flex: 1 }}>
        Rest day. Missing one day a week doesn’t break your streak.
      </T>
    </View>
  );
}

const useStyles = themed((colors) => ({
  week: { flexDirection: 'row', gap: 6 },
  day: {
    flex: 1,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.card,
  },
  dayMock: { borderColor: colors.limeBorder, backgroundColor: colors.limeWash },
  dayOn: { borderColor: colors.pill, backgroundColor: colors.pill },
  mark: { width: 6, height: 6, borderRadius: 3 },
  markRing: { borderWidth: 1.5 },
  dayHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginTop: 4 },
  list: { gap: 8, marginTop: -4 },
  task: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingVertical: 8,
    paddingLeft: 12,
    paddingRight: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },
  taskNext: { borderWidth: 2, borderColor: colors.limeBorder, paddingLeft: 11, paddingRight: 13 },
  ring: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.dashed,
    borderRadius: 20,
  },
  quiet: { padding: 16, backgroundColor: colors.cardSoft, borderWidth: 1, borderColor: colors.border, borderRadius: 18 },
  soft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 46,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
  },
  softMock: { backgroundColor: colors.limeWash, borderColor: colors.limeBorder },
  softDot: { width: 8, height: 8, borderRadius: 4 },
}));
