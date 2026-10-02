// A student's account: signing in with an emailed code, saving their setup
// to the server, and bringing their saved progress back on a new phone.
//
// The app works without an account. Everything is kept on the phone, and
// signing up later sends all of it to the account.

import type { Session as AuthSession, SupabaseClient } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';

import { getQuestion, type ExamId, type SubjectId } from '@/content';
import { SCHOOLS } from '@/content/schools';
import { supabase } from '@/lib/supabase';
import { newId } from '@/lib/ids';
import { mockDetails } from './mock';
import {
  answersExpectedOnServer,
  applyServerProfile,
  getState,
  hasUnsaved,
  linkAccount,
  markProfileMissing,
  markProfileSynced,
  mergeServerHistory,
  resetAll,
  type AgeBand,
  type Answer,
  type ClassLevel,
  type MockAttempt,
  type MockPaper,
  type Session,
  type SessionKind,
} from './store';
import { syncNow } from './sync';

// false until the Supabase keys are in .env: the app then has no accounts.
export const accountsAvailable = !!supabase;

// ---------------------------------------------------------------------------
// Whether someone is signed in on this phone
// ---------------------------------------------------------------------------

let authSession: AuthSession | null = null;
let authReady = false;
// true when the server has ended this phone's sign-in (it does that if the
// account is used again after a long time away, or is removed). Not being
// able to reach the server is different: the student is still signed in.
let signInEnded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

type AccountStatus = { ready: boolean; signedIn: boolean; signInEnded: boolean; email: string | null };
let snapshot: AccountStatus = { ready: !accountsAvailable, signedIn: false, signInEnded: false, email: null };
function refresh() {
  snapshot = { ready: authReady || !accountsAvailable, signedIn: !!authSession, signInEnded, email: authSession?.user.email ?? null };
  emit();
}

// Call once when the app starts.
export async function startAccount(): Promise<void> {
  if (!supabase) return;
  supabase.auth.onAuthStateChange((event, session) => {
    const had = !!authSession;
    authSession = session;
    if (event === 'SIGNED_OUT') signInEnded = true;
    else if (session) signInEnded = false;
    refresh();
    // The sign-in came back (the phone is online again). Supabase must not
    // be called from inside this callback, so the work starts just after it.
    if (session && !had) setTimeout(() => void resume(), 0);
  });
  const { data, error } = await supabase.auth.getSession();
  authSession = data.session;
  // No session and no error: this phone really is signed out. An error
  // means the sign-in couldn't be renewed just now, usually with no data.
  signInEnded = !data.session && !error;
  authReady = true;
  refresh();
  await resume();
}

// Picks up where the app left off: syncs, or finishes joining the phone to
// the account if the app was closed (or lost its connection) straight after
// the emailed code was accepted.
async function resume(): Promise<void> {
  if (!supabase || !authSession) return;
  if (getState().accountId === authSession.user.id) return syncAccount();
  try {
    await join(supabase, authSession);
  } catch {
    // Offline: tried again the next time the app starts or comes online.
  }
}

// Everything that keeps the account up to date, in order: fetch saved
// history if that hasn't happened yet, save the profile if it changed, then
// send any practice that is waiting. Does nothing when signed out.
// Only one runs at a time; a call made while one is running makes it go
// round once more, and both callers wait for the same finish.
let syncing: Promise<void> | null = null;
let again = false;

export function syncAccount(): Promise<void> {
  if (syncing) {
    again = true;
    return syncing;
  }
  syncing = (async () => {
    try {
      do {
        again = false;
        await syncOnce();
      } while (again);
    } catch {
      // Left for the next sync.
    } finally {
      syncing = null;
    }
  })();
  return syncing;
}

async function syncOnce(): Promise<void> {
  if (!supabase || !authSession) return;
  const userId = authSession.user.id;
  if (getState().accountId !== userId) return;
  if (!getState().historyPulled) await pullHistory();
  if (getState().profileDirty) await pushProfile(supabase, userId);
  await syncNow();
  // The server turned out not to have the profile (sync.ts noticed when it
  // sent a session): send the profile, then the practice once more.
  if (!getState().profileOnServer && (await pushProfile(supabase, userId))) await syncNow();
  await checkOtherDevices(supabase, userId);
}

// A student may use two devices (a phone and the family computer). Every
// few minutes this looks for what the other one did:
// - a change to the name or setup, unless this phone has its own change
//   waiting to be sent;
// - new practice. After this phone has sent what it has, the account should
//   hold exactly the answers this phone knows about. If it holds more,
//   another device added them, so they are fetched. The check is one tiny
//   request; the full fetch only happens when there really is something new.
let lastChecked = 0;
const CHECK_EVERY_MS = 5 * 60 * 1000;

async function checkOtherDevices(client: SupabaseClient, userId: string): Promise<void> {
  if (!getState().historyPulled) return;
  if (Date.now() - lastChecked < CHECK_EVERY_MS) return;
  lastChecked = Date.now();
  try {
    if (!getState().profileDirty && getState().profileOnServer) {
      const saved = await fetchProfile(client, userId);
      const now = getState();
      if (now.accountId === userId && !now.profileDirty) {
        if (saved) applyServerProfile(saved);
        else markProfileMissing();
      }
    }
    if (getState().outbox.answers.length > 0) return;
    const { count, error } = await client.from('answers').select('id', { count: 'exact', head: true }).eq('student_id', userId);
    if (error || count === null) return;
    if (count > answersExpectedOnServer(getState())) await pullHistory();
  } catch {
    // Offline: checked again next time.
  }
}

export function useAccount(): AccountStatus {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snapshot,
    () => snapshot,
  );
}

// ---------------------------------------------------------------------------
// The emailed code
// ---------------------------------------------------------------------------

export type CodeProblem = 'offline' | 'too_many' | 'no_account' | 'email_blocked' | 'bad_email' | 'wrong_code' | 'other_student' | 'other';

function problemFrom(error: { message?: string; code?: string; status?: number }): CodeProblem {
  const code = error.code ?? '';
  const message = (error.message ?? '').toLowerCase();
  if (code === 'otp_disabled' || message.includes('signups not allowed')) return 'no_account';
  if (code.includes('rate_limit') || error.status === 429 || message.includes('for security purposes')) return 'too_many';
  if (code === 'email_address_not_authorized' || message.includes('not authorized')) return 'email_blocked';
  if (code === 'email_address_invalid' || code === 'validation_failed') return 'bad_email';
  if (code === 'otp_expired' || message.includes('expired') || message.includes('invalid')) return 'wrong_code';
  if (message.includes('network') || message.includes('fetch') || error.status === 0) return 'offline';
  return 'other';
}

export const PROBLEM_TEXT: Record<CodeProblem, string> = {
  offline: 'You’re offline. Connect to the internet and try again.',
  too_many: 'Too many codes were asked for. Wait a minute, then try again.',
  no_account: 'No account uses that email. Check the spelling, or go back and tap “Get started”.',
  email_blocked: 'This email can’t be sent codes yet. While Learnova is being tested, only the project owner’s email works.',
  bad_email: 'That email address doesn’t look right. Check it and try again.',
  wrong_code: 'That code isn’t right, or it has run out. Check it, or ask for a new one.',
  other_student:
    'This phone has practice from another account that isn’t saved yet. Sign in with that account’s email, or sign out in Profile first.',
  other: 'Something went wrong. Please try again.',
};

const tidy = (email: string) => email.trim().toLowerCase();

// Something that was thrown, not returned: no connection, or the server
// answered with an error of its own.
function thrownProblem(e: unknown): CodeProblem {
  const message = String((e as { message?: string } | null)?.message ?? e).toLowerCase();
  return message.includes('network') || message.includes('fetch') ? 'offline' : 'other';
}

// Emails a code. With create = false it only works for an existing account.
export async function requestCode(email: string, create: boolean): Promise<CodeProblem | null> {
  if (!supabase) return 'other';
  // Signing in as someone else would clear this phone, so it isn't allowed
  // while the phone holds practice its own account hasn't received.
  const s = getState();
  if (s.accountId && s.accountEmail && tidy(s.accountEmail) !== tidy(email) && hasUnsaved(s)) return 'other_student';
  try {
    const { error } = await supabase.auth.signInWithOtp({ email: tidy(email), options: { shouldCreateUser: create } });
    return error ? problemFrom(error) : null;
  } catch (e) {
    return thrownProblem(e);
  }
}

export type SignInResult = { ok: true; needsSetup: boolean } | { ok: false; problem: CodeProblem };

export async function confirmCode(email: string, code: string): Promise<SignInResult> {
  if (!supabase) return { ok: false, problem: 'other' };
  try {
    // A code works once. If it was accepted but the step after it failed
    // (the connection dropped), trying again carries on from that step.
    let session = authSession && tidy(authSession.user.email ?? '') === tidy(email) ? authSession : null;
    if (!session) {
      const { data, error } = await supabase.auth.verifyOtp({ email: tidy(email), token: code.trim(), type: 'email' });
      if (error || !data.session) return { ok: false, problem: error ? problemFrom(error) : 'wrong_code' };
      session = data.session;
      authSession = session;
      signInEnded = false;
      refresh();
    }
    return await join(supabase, session);
  } catch (e) {
    return { ok: false, problem: thrownProblem(e) };
  }
}

// ---------------------------------------------------------------------------
// After signing in: join this phone's data to the account
// ---------------------------------------------------------------------------

// Only one at a time: the code screen and the "signed in" notice from
// Supabase can both ask for this at the same moment.
let joining: { userId: string; done: Promise<SignInResult> } | null = null;

async function join(client: SupabaseClient, session: AuthSession): Promise<SignInResult> {
  const userId = session.user.id;
  // A different student's sign-in is still being finished: let it end first.
  while (joining && joining.userId !== userId) await joining.done.catch(() => undefined);
  if (!joining) {
    const done = afterSignIn(client, session).finally(() => {
      if (joining?.done === done) joining = null;
    });
    joining = { userId, done };
  }
  return joining.done;
}

async function afterSignIn(client: SupabaseClient, session: AuthSession): Promise<SignInResult> {
  const userId = session.user.id;
  const before = getState();
  const sameAccount = before.accountId === userId;
  if (before.accountId && !sameAccount) {
    // This phone belongs to another student. Their unsaved practice is not
    // thrown away: the new sign-in is undone instead.
    if (hasUnsaved(before)) {
      try {
        await client.auth.signOut({ scope: 'local' });
      } catch {
        // The session is forgotten below either way.
      }
      authSession = null;
      refresh();
      return { ok: false, problem: 'other_student' };
    }
    // Otherwise the phone is cleared first, so two people's progress never
    // gets mixed.
    await resetAll();
  }

  const saved = await fetchProfile(client, userId);
  // Signing in again to the same account keeps a change that was made on
  // this phone and hasn't been sent yet.
  if (saved && !(sameAccount && getState().profileDirty)) applyServerProfile(saved);
  // With no saved profile, the setup answers on this phone become the
  // profile (straight away if setup is finished, otherwise when it is).
  linkAccount(userId, session.user.email ?? null, !!saved);
  lastChecked = Date.now(); // the profile was read a moment ago
  await syncAccount();
  return { ok: true, needsSetup: !getState().setupDone };
}

const SCHOOL_BY_ID = new Map(SCHOOLS.map((s) => [s.id, s]));

async function fetchProfile(client: SupabaseClient, userId: string) {
  const { data: profile, error } = await client.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  if (!profile) return null;
  const [exams, subjects] = await Promise.all([
    client.from('student_exams').select('exam_id').eq('student_id', userId),
    client.from('student_subjects').select('subject_id').eq('student_id', userId),
  ]);
  if (exams.error) throw exams.error;
  if (subjects.error) throw subjects.error;
  const school = profile.target_university_id ? SCHOOL_BY_ID.get(profile.target_university_id) : undefined;
  return {
    firstName: profile.first_name as string,
    classLevel: (profile.class_level ?? null) as ClassLevel | null,
    ageBand: profile.age_band as AgeBand,
    targetSchool: school
      ? { id: school.id, name: school.name }
      : profile.target_school_name
        ? { id: null, name: profile.target_school_name as string }
        : null,
    targetCourse: (profile.target_course ?? null) as string | null,
    examYear: (profile.exam_year ?? null) as number | null,
    // In a fixed order, whatever order the server returns them in.
    exams: (['UTME', 'WASSCE', 'NECO_SSCE', 'POST_UTME'] as ExamId[]).filter((e) => (exams.data ?? []).some((r) => r.exam_id === e)),
    subjects: Array.from(new Set((subjects.data ?? []).map((r) => r.subject_id as SubjectId))),
  };
}

// Sends the name and setup answers. Returns true when they are saved.
export async function pushProfile(client: SupabaseClient, userId: string): Promise<boolean> {
  const s = getState();
  if (!s.setupDone || !s.firstName || !s.ageBand) return false;
  const fields = {
    first_name: s.firstName,
    class_level: s.classLevel,
    target_university_id: s.targetSchool?.id ?? null,
    target_school_name: s.targetSchool && !s.targetSchool.id ? s.targetSchool.name : null,
    target_course: s.targetCourse,
    exam_year: s.examYear,
  };
  let error = await writeProfile(client, userId, s, fields);
  if (error?.code === '23503' && s.targetSchool) {
    // The server's school list doesn't have this school yet: keep it by name.
    error = await writeProfile(client, userId, s, { ...fields, target_university_id: null, target_school_name: s.targetSchool.name.slice(0, 80) });
  }
  if (error) return false;

  // Exams and subjects: the chosen ones are added first and the others
  // removed after, so a connection that drops half-way never leaves the
  // account with none. Rows already there are left alone (an exam row also
  // holds that exam's date).
  const exams = s.exams.map((exam_id) => ({ student_id: userId, exam_id }));
  const subjects = s.exams.flatMap((exam_id) => s.subjects.map((subject_id) => ({ student_id: userId, exam_id, subject_id })));
  // Deletes this student's rows whose `column` isn't one of `keep`.
  const removeOthers = (table: string, column: string, keep: string[]) => {
    const mine = client.from(table).delete().eq('student_id', userId);
    return keep.length ? mine.not(column, 'in', `(${keep.join(',')})`) : mine;
  };
  const steps = [
    () => (exams.length ? client.from('student_exams').upsert(exams, { onConflict: 'student_id,exam_id', ignoreDuplicates: true }) : null),
    () =>
      subjects.length
        ? client.from('student_subjects').upsert(subjects, { onConflict: 'student_id,exam_id,subject_id', ignoreDuplicates: true })
        : null,
    () => removeOthers('student_subjects', 'exam_id', s.exams),
    () => removeOthers('student_subjects', 'subject_id', s.subjects),
    () => removeOthers('student_exams', 'exam_id', s.exams),
  ];
  for (const step of steps) {
    const result = await step();
    if (result?.error) return false;
  }
  markProfileSynced(s);
  return true;
}

type ProfileFields = {
  first_name: string;
  class_level: ClassLevel | null;
  target_university_id: string | null;
  target_school_name: string | null;
  target_course: string | null;
  exam_year: number | null;
};

// A profile that is already on the server is updated without its age band,
// which only an admin may change after sign-up. A new one is created with it.
async function writeProfile(client: SupabaseClient, userId: string, s: ReturnType<typeof getState>, fields: ProfileFields) {
  if (s.profileOnServer) {
    const { data, error } = await client.from('profiles').update(fields).eq('id', userId).select('id');
    if (error) return error;
    if (data && data.length > 0) return null;
    // No row was changed: the profile isn't there after all, so create it.
  }
  const { error } = await client.from('profiles').upsert({ id: userId, age_band: s.ageBand, ...fields }, { onConflict: 'id' });
  return error;
}

// ---------------------------------------------------------------------------
// Bringing saved progress back
// ---------------------------------------------------------------------------

const PAGE = 1000;

async function fetchAll<T>(client: SupabaseClient, table: string, columns: string, userId: string, orderBy: string): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(table)
      .select(columns)
      .eq('student_id', userId)
      .order(orderBy, { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) return rows;
  }
}

type SessionRow = {
  id: string;
  kind: SessionKind;
  exam_id: ExamId | null;
  subject_id: SubjectId | null;
  topic_id: string | null;
  started_at: string;
  finished_at: string | null;
  correct_count: number | null;
};
type AnswerRow = {
  id: string;
  session_id: string;
  question_id: string;
  option_id: string | null;
  is_correct: boolean;
  time_ms: number;
  answered_at: string;
};

// The server writes times as "2026-10-02T21:00:00.123456+00:00"; the app
// keeps them as "2026-10-02T21:00:00.123Z", and compares them as text.
// Read by hand because phones don't all read the server's form the same way.
const SERVER_TIME = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d):(\d\d)(?:\.(\d+))?(?:Z|([+-])(\d\d):?(\d\d)?)?$/;
export function iso(t: string): string {
  const m = SERVER_TIME.exec(t);
  if (!m) return new Date(t).toISOString();
  const ms = m[7] ? Number(`${m[7]}00`.slice(0, 3)) : 0; // the first three digits, as phones keep them
  const offsetMin = m[8] ? (m[8] === '-' ? -1 : 1) * (Number(m[9]) * 60 + Number(m[10] ?? 0)) : 0;
  const utc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6]), ms) - offsetMin * 60000;
  return new Date(utc).toISOString();
}

// Fetches the account's sessions and answers and adds them to this phone.
// Safe to run again: anything already here is left alone.
export async function pullHistory(): Promise<boolean> {
  if (!supabase || !authSession) return false;
  const userId = authSession.user.id;
  try {
    const [sessionRows, answerRows] = await Promise.all([
      fetchAll<SessionRow>(supabase, 'practice_sessions', 'id,kind,exam_id,subject_id,topic_id,started_at,finished_at,correct_count', userId, 'started_at'),
      fetchAll<AnswerRow>(supabase, 'answers', 'id,session_id,question_id,option_id,is_correct,time_ms,answered_at', userId, 'answered_at'),
    ]);
    if (getState().accountId !== userId) return false; // signed out while fetching

    const answers: Answer[] = answerRows.map((a) => ({
      id: a.id,
      sessionId: a.session_id,
      questionId: a.question_id,
      optionId: a.option_id,
      isCorrect: a.is_correct,
      timeMs: a.time_ms,
      answeredAt: iso(a.answered_at),
    }));
    const bySession = new Map<string, Answer[]>();
    for (const a of answers) bySession.set(a.sessionId, [...(bySession.get(a.sessionId) ?? []), a]);

    const sessions: Session[] = sessionRows.map((x) => ({
      id: x.id,
      kind: x.kind,
      examId: x.exam_id ?? undefined,
      subjectId: x.subject_id ?? undefined,
      topicId: x.topic_id ?? undefined,
      // The server doesn't keep the list of questions; the answers give it.
      questionIds: Array.from(new Set((bySession.get(x.id) ?? []).map((a) => a.questionId))),
      startedAt: iso(x.started_at),
      finishedAt: x.finished_at ? iso(x.finished_at) : undefined,
      correctCount: x.correct_count ?? undefined,
    }));

    mergeServerHistory(sessions, answers, sessions.flatMap((x) => rebuildMock(x, bySession.get(x.id) ?? [])));
    return true;
  } catch {
    return false; // tried again on the next sync
  }
}

// A finished mock, rebuilt from its saved answers so its results can be
// opened on a new phone.
function rebuildMock(session: Session, answers: Answer[]): MockAttempt[] {
  if (session.kind !== 'mock' || !session.finishedAt || !session.examId) return [];
  const papers: MockPaper[] = [];
  const picks: Record<string, string> = {};
  const timeMs: Record<string, number> = {};
  for (const a of answers) {
    const question = getQuestion(a.questionId);
    if (!question) continue; // a question this version of the app doesn't have
    let paper = papers.find((p) => p.subjectId === question.subjectId);
    if (!paper) papers.push((paper = { subjectId: question.subjectId, questionIds: [] }));
    if (!paper.questionIds.includes(a.questionId)) paper.questionIds.push(a.questionId);
    if (a.optionId) picks[a.questionId] = a.optionId;
    timeMs[a.questionId] = a.timeMs;
  }
  if (papers.length === 0) return [];
  const { title, durationSec } = mockDetails(session.examId, papers);
  const used = Math.round((Date.parse(session.finishedAt) - Date.parse(session.startedAt)) / 1000);
  return [
    {
      id: newId(),
      sessionId: session.id,
      examId: session.examId,
      title,
      papers,
      durationSec,
      startedAt: session.startedAt,
      picks,
      flags: [],
      timeMs,
      position: { paper: 0, index: 0 },
      submittedAt: session.finishedAt,
      timeUsedSec: Math.max(0, Math.min(durationSec, used)),
    },
  ];
}

// ---------------------------------------------------------------------------
// Signing out
// ---------------------------------------------------------------------------

// Signing out clears this phone, so the next person to use it starts
// fresh. Returns 'unsaved' (and does nothing) if some practice hasn't
// reached the account yet, unless `anyway` is true.
export async function signOut(anyway = false): Promise<'done' | 'unsaved'> {
  if (!anyway && getState().accountId) {
    await syncAccount();
    const s = getState();
    if (hasUnsaved(s) || s.refusedAnswers > 0) return 'unsaved';
  }
  if (supabase) {
    try {
      await supabase.auth.signOut({ scope: 'local' });
    } catch {
      // The phone still forgets everything below.
    }
  }
  authSession = null;
  signInEnded = false;
  refresh();
  await resetAll();
  return 'done';
}
