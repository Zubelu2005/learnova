// The app's local data: practice sessions, answers, the review queue, mocks
// in progress and today's plan. It lives on the phone (AsyncStorage) so
// everything works offline; sync.ts sends sessions and answers to Supabase.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { getQuestion, isSampleQuestion, type ExamId, type SubjectId } from '@/content';
import { addDays, lagosDay, type Day } from '@/lib/dates';
import { newId } from '@/lib/ids';

export type SessionKind = 'topic_set' | 'review' | 'diagnostic' | 'mock' | 'past_questions';

export type Session = {
  id: string;
  kind: SessionKind;
  examId?: ExamId;
  subjectId?: SubjectId;
  topicId?: string;
  questionIds: string[];
  startedAt: string;
  finishedAt?: string;
  correctCount?: number;
  sample: boolean;
};

export type Answer = {
  id: string;
  sessionId: string;
  questionId: string;
  optionId: string | null; // null = skipped
  isCorrect: boolean;
  timeMs: number;
  answeredAt: string;
};

export type ReviewItem = { dueOn: Day; step: 0 | 1 | 2 };

export type PlanTask = {
  id: string;
  kind: 'topic_set' | 'review';
  subjectId?: SubjectId;
  topicId?: string;
  questionCount: number;
  minutes: number;
};

export type MockPaper = { subjectId: SubjectId; questionIds: string[] };

export type MockAttempt = {
  id: string;
  sessionId: string;
  examId: ExamId;
  title: string;
  papers: MockPaper[];
  durationSec: number;
  startedAt: string;
  picks: Record<string, string>; // questionId -> optionId
  flags: string[];
  timeMs: Record<string, number>; // time spent on each question
  position: { paper: number; index: number };
  submittedAt?: string;
  timeUsedSec?: number;
};

export type ClassLevel = 'SS1' | 'SS2' | 'SS3' | 'Finished school';
export type AgeBand = 'under_18' | '18_plus';
// id is the school's id in content/schools.ts, or null for one the student typed.
export type TargetSchool = { id: string | null; name: string };

export type AppState = {
  v: 1;
  firstName: string | null;
  // First-time setup. setupDone is false until the student finishes it.
  setupDone: boolean;
  exams: ExamId[];
  examYear: number;
  targetSchool: TargetSchool | null;
  targetCourse: string | null;
  classLevel: ClassLevel | null;
  ageBand: AgeBand | null;
  subjects: SubjectId[];
  sessions: Record<string, Session>;
  answers: Answer[];
  review: Record<string, ReviewItem>;
  plans: Record<Day, PlanTask[]>;
  mocks: Record<string, MockAttempt>;
  outbox: { sessions: string[]; answers: string[] };
};

// Saved in several AsyncStorage entries: one for settings and the review
// queue, and one per month for answers, sessions and mocks. Android can't
// read back a single entry over about 2 MB, so one big entry would
// eventually lose a heavy user's history.
const PREFIX = 'learnova/v1/';
const MAIN_KEY = `${PREFIX}main`;
const BUCKETS = ['answers', 'sessions', 'mocks'] as const;
type BucketName = (typeof BUCKETS)[number];
const monthOf = (iso: string) => iso.slice(0, 7);
const PLAN_DAYS_KEPT = 30;

// The exams run from about April to July, so from July onwards the next
// sitting is the following year's.
export function defaultExamYear(now: Date = new Date()): number {
  return now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
}

export const initialState: AppState = {
  v: 1,
  firstName: null,
  setupDone: false,
  exams: ['UTME'],
  examYear: defaultExamYear(),
  targetSchool: null,
  targetCourse: null,
  classLevel: null,
  ageBand: null,
  // A common UTME science combination until onboarding lets students choose.
  subjects: ['english', 'mathematics', 'physics', 'chemistry'],
  sessions: {},
  answers: [],
  review: {},
  plans: {},
  mocks: {},
  outbox: { sessions: [], answers: [] },
};

let state: AppState = initialState;
let hydrated = false;
// Set when saved progress couldn't be read. Saving stays off so the old
// data isn't overwritten with an empty state.
let storageProblem = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState(): AppState {
  return state;
}

export function hasStorageProblem(): boolean {
  return storageProblem;
}

// Returns the whole state. It only changes identity when something changes,
// so screens can derive what they need with useMemo.
export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getState);
}

let persistTimer: ReturnType<typeof setTimeout> | null = null;

function update(fn: (s: AppState) => AppState) {
  state = fn(state);
  emit();
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(persistNow, 250);
}

function serialise(s: AppState): Map<string, string> {
  const entries = new Map<string, string>();
  const { answers, sessions, mocks, ...main } = s;
  entries.set(MAIN_KEY, JSON.stringify(main));
  const buckets: Record<BucketName, Map<string, unknown[]>> = { answers: new Map(), sessions: new Map(), mocks: new Map() };
  const add = (name: BucketName, month: string, item: unknown) => {
    const list = buckets[name].get(month) ?? [];
    list.push(item);
    buckets[name].set(month, list);
  };
  for (const a of answers) add('answers', monthOf(a.answeredAt), a);
  for (const x of Object.values(sessions)) add('sessions', monthOf(x.startedAt), x);
  for (const m of Object.values(mocks)) add('mocks', monthOf(m.startedAt), m);
  for (const name of BUCKETS) {
    for (const [month, list] of buckets[name]) entries.set(`${PREFIX}${name}/${month}`, JSON.stringify(list));
  }
  return entries;
}

// What was last written, so only changed entries are saved again.
const written = new Map<string, string>();

export async function persistNow(): Promise<void> {
  if (persistTimer) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
  if (!hydrated || storageProblem) return;
  const entries = serialise(state);
  const changed = [...entries].filter(([k, v]) => written.get(k) !== v);
  const gone = [...written.keys()].filter((k) => !entries.has(k));
  try {
    if (changed.length) await AsyncStorage.multiSet(changed);
    if (gone.length) await AsyncStorage.multiRemove(gone);
    for (const [k, v] of changed) written.set(k, v);
    for (const k of gone) written.delete(k);
  } catch {
    // Storage full or unavailable: keep going with what's in memory and
    // try again on the next change.
  }
}

export async function hydrate(): Promise<void> {
  if (hydrated) return;
  let rows: readonly (readonly [string, string | null])[] = [];
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
    rows = await AsyncStorage.multiGet(keys);
  } catch {
    storageProblem = true;
  }
  const next: AppState = { ...initialState, sessions: {}, answers: [], mocks: {} };
  for (const [key, raw] of rows) {
    if (!raw) continue;
    try {
      const value = JSON.parse(raw);
      written.set(key, raw);
      if (key === MAIN_KEY) {
        Object.assign(next, value, { answers: next.answers, sessions: next.sessions, mocks: next.mocks });
      } else if (key.startsWith(`${PREFIX}answers/`)) {
        next.answers.push(...(value as Answer[]));
      } else if (key.startsWith(`${PREFIX}sessions/`)) {
        for (const x of value as Session[]) next.sessions[x.id] = x;
      } else if (key.startsWith(`${PREFIX}mocks/`)) {
        for (const m of value as MockAttempt[]) next.mocks[m.id] = m;
      }
    } catch {
      // One damaged entry: skip it and keep the rest.
    }
  }
  next.answers.sort((a, b) => (a.answeredAt < b.answeredAt ? -1 : 1));
  next.outbox = next.outbox ?? initialState.outbox;
  state = next;
  hydrated = true;
  emit();
}

// ---------------------------------------------------------------------------
// Practice
// ---------------------------------------------------------------------------

export function startSession(input: {
  kind: SessionKind;
  questionIds: string[];
  subjectId?: SubjectId;
  topicId?: string;
  examId?: ExamId;
}): Session {
  const session: Session = {
    id: newId(),
    kind: input.kind,
    subjectId: input.subjectId,
    topicId: input.topicId,
    examId: input.examId,
    questionIds: input.questionIds,
    startedAt: new Date().toISOString(),
    sample: input.questionIds.every(isSampleQuestion),
  };
  update((s) => ({
    ...s,
    sessions: { ...s.sessions, [session.id]: session },
    outbox: session.sample ? s.outbox : { ...s.outbox, sessions: [...s.outbox.sessions, session.id] },
  }));
  return session;
}

// Mirrors the server: wrong or skipped -> due tomorrow; right -> a queued
// question moves on 1 -> 3 -> 7 days, then leaves the queue.
function nextReview(review: AppState['review'], questionId: string, correct: boolean, day: Day) {
  const next = { ...review };
  const item = review[questionId];
  if (!correct) {
    next[questionId] = { dueOn: addDays(day, 1), step: 0 };
  } else if (item) {
    if (item.step >= 2) delete next[questionId];
    else next[questionId] = { dueOn: addDays(day, item.step === 0 ? 3 : 7), step: (item.step + 1) as 1 | 2 };
  }
  return next;
}

function makeAnswer(sessionId: string, questionId: string, optionId: string | null, timeMs: number, at: Date): Answer {
  const q = getQuestion(questionId);
  return {
    id: newId(),
    sessionId,
    questionId,
    optionId,
    isCorrect: !!q && optionId === q.correctOptionId,
    timeMs: Math.max(0, Math.round(timeMs)),
    answeredAt: at.toISOString(),
  };
}

export function recordAnswer(sessionId: string, questionId: string, optionId: string | null, timeMs: number): Answer {
  const answer = makeAnswer(sessionId, questionId, optionId, timeMs, new Date());
  // Sample questions aren't in the database, so their answers stay here.
  const send = !isSampleQuestion(questionId);
  update((s) => ({
    ...s,
    answers: [...s.answers, answer],
    review: nextReview(s.review, questionId, answer.isCorrect, lagosDay(answer.answeredAt)),
    outbox: send ? { ...s.outbox, answers: [...s.outbox.answers, answer.id] } : s.outbox,
  }));
  return answer;
}

export function finishSession(sessionId: string, at: Date = new Date()): void {
  update((s) => {
    const session = s.sessions[sessionId];
    if (!session || session.finishedAt) return s;
    const answers = s.answers.filter((a) => a.sessionId === sessionId);
    const finished: Session = {
      ...session,
      finishedAt: at.toISOString(),
      correctCount: answers.filter((a) => a.isCorrect).length,
    };
    return {
      ...s,
      sessions: { ...s.sessions, [sessionId]: finished },
      outbox:
        session.sample || s.outbox.sessions.includes(sessionId)
          ? s.outbox
          : { ...s.outbox, sessions: [...s.outbox.sessions, sessionId] },
    };
  });
}

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

export function startMock(input: { examId: ExamId; title: string; papers: MockPaper[]; durationSec: number }): MockAttempt {
  const questionIds = input.papers.flatMap((p) => p.questionIds);
  const session = startSession({
    kind: 'mock',
    examId: input.examId,
    subjectId: input.papers.length === 1 ? input.papers[0].subjectId : undefined,
    questionIds,
  });
  const attempt: MockAttempt = {
    id: newId(),
    sessionId: session.id,
    examId: input.examId,
    title: input.title,
    papers: input.papers,
    durationSec: input.durationSec,
    startedAt: session.startedAt,
    picks: {},
    flags: [],
    timeMs: {},
    position: { paper: 0, index: 0 },
  };
  update((s) => ({ ...s, mocks: { ...s.mocks, [attempt.id]: attempt } }));
  return attempt;
}

export function updateMock(id: string, fn: (m: MockAttempt) => MockAttempt): void {
  update((s) => {
    const m = s.mocks[id];
    if (!m || m.submittedAt) return s;
    return { ...s, mocks: { ...s.mocks, [id]: fn(m) } };
  });
}

// Marks every question (unanswered ones count as skipped), then finishes
// the session, which is what counts the day towards the streak.
export function submitMock(id: string): void {
  const m = state.mocks[id];
  if (!m || m.submittedAt) return;
  // A mock left to run out while the app was closed counts on the day the
  // time ran out, not the day it was opened again.
  const deadline = Date.parse(m.startedAt) + m.durationSec * 1000;
  const now = new Date(Math.min(Date.now(), deadline));
  const timeUsedSec = Math.min(m.durationSec, Math.round((now.getTime() - Date.parse(m.startedAt)) / 1000));
  const answers = m.papers
    .flatMap((p) => p.questionIds)
    .map((qid) => makeAnswer(m.sessionId, qid, m.picks[qid] ?? null, m.timeMs[qid] ?? 0, now));
  update((s) => {
    let review = s.review;
    const day = lagosDay(now);
    for (const a of answers) review = nextReview(review, a.questionId, a.isCorrect, day);
    return {
      ...s,
      answers: [...s.answers, ...answers],
      review,
      mocks: { ...s.mocks, [id]: { ...m, submittedAt: now.toISOString(), timeUsedSec } },
      outbox: {
        ...s.outbox,
        answers: [...s.outbox.answers, ...answers.filter((a) => !isSampleQuestion(a.questionId)).map((a) => a.id)],
      },
    };
  });
  finishSession(m.sessionId, now);
}

export function discardMock(id: string): void {
  update((s) => {
    const m = s.mocks[id];
    if (!m || m.submittedAt) return s;
    const mocks = { ...s.mocks };
    delete mocks[id];
    const sessions = { ...s.sessions };
    delete sessions[m.sessionId];
    return {
      ...s,
      mocks,
      sessions,
      outbox: { ...s.outbox, sessions: s.outbox.sessions.filter((x) => x !== m.sessionId) },
    };
  });
}

// ---------------------------------------------------------------------------
// Plan, profile, sync bookkeeping
// ---------------------------------------------------------------------------

export function savePlan(day: Day, tasks: PlanTask[]): void {
  update((s) => {
    if (s.plans[day]) return s;
    const oldest = addDays(day, -PLAN_DAYS_KEPT);
    const plans = Object.fromEntries(Object.entries(s.plans).filter(([d]) => d >= oldest));
    return { ...s, plans: { ...plans, [day]: tasks } };
  });
}

// ---------------------------------------------------------------------------
// First-time setup (also used from Profile to change an answer later)
// ---------------------------------------------------------------------------

export function setExams(exams: ExamId[], examYear: number): void {
  update((s) => ({ ...s, exams, examYear }));
}

// Use of English is compulsory for the UTME, so it is always kept. When the
// subjects change, today's saved plan is dropped so Today builds a new one
// from the new subjects.
export function setSubjects(subjects: SubjectId[]): void {
  const unique = Array.from(new Set<SubjectId>(['english', ...subjects]));
  update((s) => {
    if (unique.length === s.subjects.length && unique.every((id, i) => id === s.subjects[i])) return s;
    const plans = { ...s.plans };
    delete plans[lagosDay()];
    return { ...s, subjects: unique, plans };
  });
}

export function setTarget(school: TargetSchool | null, course: string): void {
  update((s) => ({ ...s, targetSchool: school, targetCourse: course.trim().slice(0, 80) || null }));
}

// The age band decides which study groups a student can see, so once setup
// is finished it can't be changed from the app (only by an admin).
export function setAbout(classLevel: ClassLevel | null, ageBand: AgeBand | null): void {
  update((s) => ({ ...s, classLevel, ageBand: s.setupDone ? s.ageBand : ageBand }));
}

export function finishSetup(): void {
  update((s) => (s.setupDone ? s : { ...s, setupDone: true }));
}

export function setFirstName(name: string): void {
  const trimmed = name.trim().slice(0, 40);
  update((s) => ({ ...s, firstName: trimmed || null }));
}

// Erases everything saved on this phone and goes back to a fresh start.
export async function resetAll(): Promise<void> {
  if (persistTimer) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
  state = { ...initialState, sessions: {}, answers: [], review: {}, plans: {}, mocks: {}, outbox: { sessions: [], answers: [] } };
  emit();
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
    if (keys.length) await AsyncStorage.multiRemove(keys);
    written.clear();
    storageProblem = false;
  } catch {
    // Couldn't clear storage: the next save overwrites it anyway.
  }
}

// A session stays in the outbox if it was finished after it was sent, so the
// finish time still reaches the server.
export function markSynced(sent: { id: string; finishedAt?: string }[], answerIds: string[]): void {
  const doneA = new Set(answerIds);
  update((s) => {
    const doneS = new Set(sent.filter((x) => s.sessions[x.id]?.finishedAt === x.finishedAt).map((x) => x.id));
    return {
      ...s,
      outbox: {
        sessions: s.outbox.sessions.filter((x) => !doneS.has(x)),
        answers: s.outbox.answers.filter((x) => !doneA.has(x)),
      },
    };
  });
}
