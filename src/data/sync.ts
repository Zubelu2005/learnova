// Sends finished work to Supabase when the student is signed in and online.
// Sessions go first because each answer must point at a saved session.
// Sending the same answer twice is harmless: duplicates are ignored.

import type { SupabaseClient } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import { getState, markSynced } from './store';

let running = false;

// Errors that will fail the same way every time (a question removed from
// the bank, a broken row). Retrying them would block everything behind them.
const PERMANENT = new Set(['23502', '23503', '23514', '22P02', 'P0001']);

type Row = { id: string } & Record<string, unknown>;

// Sends rows in one request. If the server rejects the batch because of a
// bad row, sends them one by one and gives up only on the bad ones.
// Returns the ids that are done with (saved or given up on).
async function send(client: SupabaseClient, table: string, rows: Row[], ignoreDuplicates: boolean): Promise<string[]> {
  if (rows.length === 0) return [];
  const options = { onConflict: 'id', ignoreDuplicates };
  const { error } = await client.from(table).upsert(rows, options);
  if (!error) return rows.map((r) => r.id);
  if (!PERMANENT.has(error.code)) throw error;
  const done: string[] = [];
  for (const row of rows) {
    const { error: e } = await client.from(table).upsert([row], options);
    if (!e || PERMANENT.has(e.code)) done.push(row.id);
    else throw e;
  }
  return done;
}

export async function syncNow(): Promise<'synced' | 'nothing' | 'signed_out' | 'offline' | 'error'> {
  if (!supabase) return 'offline';
  if (running) return 'nothing';
  running = true;
  try {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user.id;
    if (!userId) return 'signed_out';

    const state = getState();
    // Oldest finish first: the server ignores a streak day older than the
    // last one it counted. Unfinished sessions go first; they don't count.
    const sessions = state.outbox.sessions
      .map((id) => state.sessions[id])
      .filter(Boolean)
      .sort((a, b) => (a.finishedAt ?? '').localeCompare(b.finishedAt ?? ''));
    const answerIds = new Set(state.outbox.answers);
    const answers = state.answers.filter((a) => answerIds.has(a.id));
    if (sessions.length === 0 && answers.length === 0) return 'nothing';

    const sentSessions = await send(
      supabase,
      'practice_sessions',
      sessions.map((s) => ({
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
    );
    // The server decides is_correct itself, so it isn't sent.
    const sentAnswers = await send(
      supabase,
      'answers',
      answers.map((a) => ({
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
    const doneSessions = new Set(sentSessions);
    markSynced(
      sessions.filter((s) => doneSessions.has(s.id)).map((s) => ({ id: s.id, finishedAt: s.finishedAt })),
      sentAnswers,
    );
    return 'synced';
  } catch {
    return 'error'; // kept in the outbox; tried again next time
  } finally {
    running = false;
  }
}
