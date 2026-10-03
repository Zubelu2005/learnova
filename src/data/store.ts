// The app's local data: practice sessions, answers, the review queue, mocks
// in progress and today's plan. It lives on the phone (AsyncStorage) so
// everything works offline. Once the student has an account, sync.ts sends
// sessions and answers to Supabase and account.ts brings them back on a
// new phone.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { getQuestion, type ExamId, type SubjectId } from '@/content';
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
  // true when this is a set's missed questions being done again straight
  // away. Kept on this phone only.
  redo?: boolean;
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
  // The account this phone's data belongs to, once the student has saved
  // their progress with an email. null while they use the app without one.
  accountId: string | null;
  accountEmail: string | null;
  // true once the account has a profile on the server. Practice can only be
  // saved to an account that has one.
  profileOnServer: boolean;
  // true when the name or setup answers have changed since they were last sent.
  profileDirty: boolean;
  // false after signing in until the account's saved history has been fetched.
  historyPulled: boolean;
  // Answers the server refused for good (for example, to a question it no
  // longer has). They stay on this phone but will never be in the account,
  // so they are left out when the two are compared.
  refusedAnswers: number;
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
  accountId: null,
  accountEmail: null,
  profileOnServer: false,
  profileDirty: false,
  historyPulled: true,
  refusedAnswers: 0,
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
  redo?: boolean;
}): Session {
  const session: Session = {
    id: newId(),
    kind: input.kind,
    redo: input.redo || undefined,
    subjectId: input.subjectId,
    topicId: input.topicId,
    examId: input.examId,
    questionIds: input.questionIds,
    startedAt: new Date().toISOString(),
  };
  update((s) => ({
    ...s,
    sessions: { ...s.sessions, [session.id]: session },
    outbox: s.accountId ? { ...s.outbox, sessions: [...s.outbox.sessions, session.id] } : s.outbox,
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
  // With an account, the answer waits in the outbox until it is sent. Without
  // one, nothing is queued; everything on the phone is queued at sign-up.
  update((s) => ({
    ...s,
    answers: [...s.answers, answer],
    review: nextReview(s.review, questionId, answer.isCorrect, lagosDay(answer.answeredAt)),
    outbox: s.accountId ? { ...s.outbox, answers: [...s.outbox.answers, answer.id] } : s.outbox,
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
        !s.accountId || s.outbox.sessions.includes(sessionId)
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
      outbox: s.accountId ? { ...s.outbox, answers: [...s.outbox.answers, ...answers.map((a) => a.id)] } : s.outbox,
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

// Adds a task to a day's plan ("I have more time today").
export function addPlanTask(day: Day, task: PlanTask): void {
  update((s) => ({ ...s, plans: { ...s.plans, [day]: [...(s.plans[day] ?? []), task] } }));
}

// ---------------------------------------------------------------------------
// First-time setup (also used from Profile to change an answer later)
// ---------------------------------------------------------------------------

export function setExams(exams: ExamId[], examYear: number): void {
  update((s) => ({ ...s, exams, examYear, profileDirty: true }));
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
    return { ...s, subjects: unique, plans, profileDirty: true };
  });
}

export function setTarget(school: TargetSchool | null, course: string): void {
  update((s) => ({ ...s, targetSchool: school, targetCourse: course.trim().slice(0, 80) || null, profileDirty: true }));
}

// The age band decides which study groups a student can see, so once setup
// is finished it can't be changed from the app (only by an admin).
export function setAbout(classLevel: ClassLevel | null, ageBand: AgeBand | null): void {
  update((s) => ({ ...s, classLevel, ageBand: s.setupDone ? s.ageBand : ageBand, profileDirty: true }));
}

export function finishSetup(): void {
  update((s) => (s.setupDone ? s : { ...s, setupDone: true, profileDirty: true }));
}

export function setFirstName(name: string): void {
  const trimmed = name.trim().slice(0, 40);
  update((s) => ({ ...s, firstName: trimmed || null, profileDirty: true }));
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
export function markSynced(sent: { id: string; finishedAt?: string }[], answerIds: string[], refusedAnswers = 0): void {
  const doneA = new Set(answerIds);
  update((s) => {
    const doneS = new Set(sent.filter((x) => s.sessions[x.id]?.finishedAt === x.finishedAt).map((x) => x.id));
    return {
      ...s,
      refusedAnswers: s.refusedAnswers + refusedAnswers,
      outbox: {
        sessions: s.outbox.sessions.filter((x) => !doneS.has(x)),
        answers: s.outbox.answers.filter((x) => !doneA.has(x)),
      },
    };
  });
}

// ---------------------------------------------------------------------------
// Account: linking this phone's data to a signed-in student
// ---------------------------------------------------------------------------

// Replays answers in the order they were given to rebuild the review queue,
// using the same rules as recordAnswer and the server.
function replayReview(answers: Answer[]): AppState['review'] {
  let review: AppState['review'] = {};
  for (const a of answers) review = nextReview(review, a.questionId, a.isCorrect, lagosDay(a.answeredAt));
  return review;
}

// Links everything on this phone to an account and queues all of it to be
// sent. Called when the student signs up or signs in. Signing in again to
// the account the phone already belongs to keeps what is still waiting.
export function linkAccount(accountId: string, email: string | null, profileOnServer: boolean): void {
  update((s) => {
    const again = s.accountId === accountId;
    return {
      ...s,
      accountId,
      accountEmail: email,
      profileOnServer,
      // With no profile on the server yet, this phone's setup becomes it.
      profileDirty: !profileOnServer || (again && s.profileDirty),
      historyPulled: false,
      refusedAnswers: again ? s.refusedAnswers : 0,
      outbox: again ? s.outbox : everythingQueued(s),
    };
  });
}

// Every session and answer on this phone, except a mock that is still being
// taken (it is sent when it is submitted).
function everythingQueued(s: AppState): AppState['outbox'] {
  const openMocks = new Set(Object.values(s.mocks).filter((m) => !m.submittedAt).map((m) => m.sessionId));
  return {
    sessions: Object.keys(s.sessions).filter((id) => !openMocks.has(id)),
    answers: s.answers.map((a) => a.id),
  };
}

// Tries again to save answers the server refused earlier (they are refused
// when the server doesn't have the question yet). Everything is sent again;
// what the account already holds is skipped by the server.
export function retryRefused(): void {
  update((s) => (s.accountId ? { ...s, refusedAnswers: 0, outbox: everythingQueued(s) } : s));
}

// The server no longer has this student's profile (or never got it), so it
// must be sent again before any practice can be saved.
export function markProfileMissing(): void {
  update((s) => (s.accountId ? { ...s, profileOnServer: false, profileDirty: true } : s));
}

export type ServerProfile = {
  firstName: string;
  classLevel: ClassLevel | null;
  ageBand: AgeBand;
  targetSchool: TargetSchool | null;
  targetCourse: string | null;
  examYear: number | null;
  exams: ExamId[];
  subjects: SubjectId[];
};

const sameList = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

// The account's saved setup replaces what is on this phone. Does nothing
// when they already match, so today's plan isn't rebuilt for no reason.
export function applyServerProfile(p: ServerProfile): void {
  update((s) => {
    const exams = p.exams.length ? p.exams : s.exams;
    const subjects = p.subjects.length ? Array.from(new Set<SubjectId>(['english', ...p.subjects])) : s.subjects;
    const examYear = p.examYear ?? s.examYear;
    const sameStudy = sameList(exams, s.exams) && sameList(subjects, s.subjects);
    const same =
      sameStudy &&
      s.setupDone &&
      !s.profileDirty &&
      s.firstName === p.firstName &&
      s.classLevel === p.classLevel &&
      s.ageBand === p.ageBand &&
      s.targetCourse === p.targetCourse &&
      s.examYear === examYear &&
      (s.targetSchool?.id ?? null) === (p.targetSchool?.id ?? null) &&
      (s.targetSchool?.name ?? null) === (p.targetSchool?.name ?? null);
    if (same) return s;
    return {
      ...s,
      firstName: p.firstName,
      classLevel: p.classLevel,
      ageBand: p.ageBand,
      targetSchool: p.targetSchool,
      targetCourse: p.targetCourse,
      examYear,
      exams: sameList(exams, s.exams) ? s.exams : exams,
      subjects: sameList(subjects, s.subjects) ? s.subjects : subjects,
      setupDone: true,
      profileDirty: false,
      // Different subjects or exams need a new plan for today.
      plans: sameStudy ? s.plans : {},
    };
  });
}

// The profile reached the server. The "changed" flag is only cleared if
// nothing was edited while the request was on its way.
export function markProfileSynced(sent: AppState): void {
  update((s) => {
    if (!s.accountId) return s;
    const unchanged =
      s.firstName === sent.firstName &&
      s.exams === sent.exams &&
      s.subjects === sent.subjects &&
      s.targetSchool === sent.targetSchool &&
      s.targetCourse === sent.targetCourse &&
      s.classLevel === sent.classLevel &&
      s.examYear === sent.examYear;
    return { ...s, profileOnServer: true, profileDirty: unchanged ? false : s.profileDirty };
  });
}

// Adds the account's saved sessions and answers to what is on this phone.
// Anything already here is kept, so practice done before signing in is not
// lost; it is in the outbox and goes up on the next sync.
export function mergeServerHistory(sessions: Session[], answers: Answer[], mocks: MockAttempt[]): void {
  update((s) => {
    const haveAnswers = new Set(s.answers.map((a) => a.id));
    const merged = [...s.answers, ...answers.filter((a) => !haveAnswers.has(a.id))].sort((a, b) =>
      a.answeredAt < b.answeredAt ? -1 : a.answeredAt > b.answeredAt ? 1 : 0,
    );
    const allSessions = { ...s.sessions };
    const waiting = new Set(s.outbox.sessions);
    let changed = merged.length !== s.answers.length;
    for (const x of sessions) {
      const mine = allSessions[x.id];
      if (!mine) {
        allSessions[x.id] = x;
        changed = true;
      } else if (!waiting.has(x.id)) {
        // A set carried on with, or finished, on another device.
        const more = x.questionIds.filter((q) => !mine.questionIds.includes(q));
        const finished = !mine.finishedAt && !!x.finishedAt;
        if (more.length === 0 && !finished) continue;
        allSessions[x.id] = {
          ...mine,
          questionIds: more.length ? [...mine.questionIds, ...more] : mine.questionIds,
          finishedAt: finished ? x.finishedAt : mine.finishedAt,
          correctCount: finished ? x.correctCount : mine.correctCount,
        };
        changed = true;
      }
    }
    const haveMockSessions = new Set(Object.values(s.mocks).map((m) => m.sessionId));
    const allMocks = { ...s.mocks };
    for (const m of mocks) if (!haveMockSessions.has(m.sessionId)) allMocks[m.id] = m;
    if (!changed) return s.historyPulled ? s : { ...s, historyPulled: true };
    return {
      ...s,
      answers: merged,
      sessions: allSessions,
      mocks: allMocks,
      review: replayReview(merged),
      historyPulled: true,
      // New history changes what is worth studying today.
      plans: {},
    };
  });
}

// How many answers this phone expects the account to hold: every answer
// here that has been sent and wasn't refused.
export function answersExpectedOnServer(s: AppState): number {
  return s.answers.length - s.outbox.answers.length - s.refusedAnswers;
}

// The answers and sessions still waiting to be sent, for the Profile screen.
export function waitingToSync(s: AppState): number {
  return s.outbox.sessions.length + s.outbox.answers.length;
}

// true while this phone holds something the account doesn't have yet:
// practice waiting to be sent, or a change to the name or setup.
export function hasUnsaved(s: AppState): boolean {
  return waitingToSync(s) > 0 || (s.profileDirty && s.setupDone);
}
