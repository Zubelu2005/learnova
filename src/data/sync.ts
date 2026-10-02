// Sends practice to Supabase when the student is signed in and online.
// Sessions go first because each answer must point at a saved session.
// Sending the same answer twice is harmless: duplicates are ignored.
// (account.ts calls this after it has saved the student's profile, which
// sessions and answers must point at.)

import type { SupabaseClient } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import { getState, markProfileMissing, markSynced } from './store';

let running = false;

// Errors that will fail the same way every time (a question the server
// doesn't have, a broken row). Retrying them would block everything behind them.
const PERMANENT = new Set(['23502', '23503', '23514', '22P02', 'P0001']);

type Row = { id: string } & Record<string, unknown>;
type ServerError = { code?: string; message?: string; details?: string | null };
type Sent = {
  saved: string[];
  // Rows the server will never take.
  refused: string[];
  // true when sending stopped early (no connection, or the profile is
  // missing). What isn't in saved or refused is tried again next time.
  stopped: boolean;
};

// The row points at a profile the server doesn't have. Nothing can be saved
// until the profile is sent again, so this must not count as a bad row.
// (The server names the broken link: "..._student_id_fkey".)
const profileGone = (e: ServerError) => e.code === '23503' && /student_id_fkey|"profiles"/.test(`${e.message ?? ''} ${e.details ?? ''}`);

// Sends rows in one request. If the server rejects the batch because of a
// bad row, sends them one by one so only the bad ones are left out.
// `rescue` can offer a second, simpler version of a row that was refused.
async function send(client: SupabaseClient, table: string, rows: Row[], ignoreDuplicates: boolean, rescue?: (row: Row) => Row): Promise<Sent> {
  const result: Sent = { saved: [], refused: [], stopped: false };
  if (rows.length === 0) return result;
  const options = { onConflict: 'id', ignoreDuplicates };
  const { error } = await client.from(table).upsert(rows, options);
  if (!error) return { ...result, saved: rows.map((r) => r.id) };
  if (!PERMANENT.has(error.code)) return { ...result, stopped: true };
  for (const row of rows) {
    let { error: e } = await client.from(table).upsert([row], options);
    if (e && profileGone(e)) {
      markProfileMissing();
      return { ...result, stopped: true };
    }
    if (e && PERMANENT.has(e.code) && rescue) ({ error: e } = await client.from(table).upsert([rescue(row)], options));
    if (e && !PERMANENT.has(e.code)) return { ...result, stopped: true };
    (e ? result.refused : result.saved).push(row.id);
  }
  return result;
}

// Rows per request. A student signing up with a long history sends it in
// pieces, and each piece that arrives is ticked off straight away.
const CHUNK = 500;

export async function syncNow(): Promise<'synced' | 'nothing' | 'signed_out' | 'offline' | 'error'> {
  if (!supabase) return 'offline';
  if (running) return 'nothing';
  running = true;
  try {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user.id;
    const state = getState();
    // Only for the account this phone's data belongs to, and only once that
    // account has a profile: sessions and answers must point at one.
    if (!userId || state.accountId !== userId || !state.profileOnServer) return 'signed_out';

    // Oldest finish first: the server ignores a streak day older than the
    // last one it counted. Unfinished sessions go first; they don't count.
    const sessions = state.outbox.sessions
      .map((id) => state.sessions[id])
      .filter(Boolean)
      .sort((a, b) => (a.finishedAt ?? '').localeCompare(b.finishedAt ?? ''));
    const answerIds = new Set(state.outbox.answers);
    const answers = state.answers.filter((a) => answerIds.has(a.id));
    if (sessions.length === 0 && answers.length === 0) return 'nothing';

    for (let i = 0; i < sessions.length; i += CHUNK) {
      const chunk = sessions.slice(i, i + CHUNK);
      const result = await send(
        supabase,
        'practice_sessions',
        chunk.map((s) => ({
          id: s.id,
          student_id: userId,
          kind: s.kind,
          exam_id: s.examId ?? null,
          subject_id: s.subjectId ?? null,
          topic_id: s.topicId ?? null,
          started_at: s.startedAt,
          finished_at: s.finishedAt ?? null,
          correct_count: s.correctCount ?? null,
          question_count: s.questionIds.length,
        })),
        false,
        // A topic the server doesn't have yet: the set is still saved, with
        // its subject, so its answers and the streak day aren't lost.
        (row) => ({ ...row, topic_id: null }),
      );
      // A refused session leaves the outbox too; its answers are then
      // refused below and counted, so the student is told.
      const sent = new Set([...result.saved, ...result.refused]);
      markSynced(
        chunk.filter((s) => sent.has(s.id)).map((s) => ({ id: s.id, finishedAt: s.finishedAt })),
        [],
      );
      if (result.stopped) return 'error';
    }
    for (let i = 0; i < answers.length; i += CHUNK) {
      // The server decides is_correct itself, so it isn't sent.
      const result = await send(
        supabase,
        'answers',
        answers.slice(i, i + CHUNK).map((a) => ({
          id: a.id,
          session_id: a.sessionId,
          student_id: userId,
          question_id: a.questionId,
          option_id: a.optionId,
          time_ms: a.timeMs,
          answered_at: a.answeredAt,
        })),
        true,
      );
      markSynced([], [...result.saved, ...result.refused], result.refused.length);
      if (result.stopped) return 'error';
    }
    return 'synced';
  } catch {
    return 'error'; // kept in the outbox; tried again next time
  } finally {
    running = false;
  }
}
