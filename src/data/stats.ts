// Numbers the screens show, worked out from local data. The server keeps its
// own copies (daily_activity, streaks); these let the app work offline.

import {
  getQuestion,
  getTopic,
  questionsForTopic,
  topicsForExams,
  type ExamId,
  type PackTopic,
  type SubjectId,
} from '@/content';
import { addDays, daysBetween, lagosDay, mondayOf, type Day } from '@/lib/dates';
import type { Answer, AppState } from './store';

export function latestAnswerByQuestion(answers: Answer[]): Map<string, Answer> {
  const latest = new Map<string, Answer>();
  for (const a of answers) {
    const prev = latest.get(a.questionId);
    if (!prev || prev.answeredAt <= a.answeredAt) latest.set(a.questionId, a);
  }
  return latest;
}

export type TopicMastery = { mastered: number; total: number; attempted: number; percent: number };

// A question counts as mastered when the student's last answer to it was right.
export function topicMastery(topicId: string, latest: Map<string, Answer>): TopicMastery {
  const qs = questionsForTopic(topicId);
  let mastered = 0;
  let attempted = 0;
  for (const q of qs) {
    const a = latest.get(q.id);
    if (a) attempted++;
    if (a?.isCorrect) mastered++;
  }
  return { mastered, total: qs.length, attempted, percent: qs.length ? Math.round((mastered / qs.length) * 100) : 0 };
}

// How many of the topics in these exams' syllabuses the student has tried.
// A topic that several exams share is counted once.
export function topicsPractised(subjectId: SubjectId, latest: Map<string, Answer>, exams: ExamId[]) {
  const topics = topicsForExams(subjectId, exams);
  const practised = topics.filter((t) => questionsForTopic(t.id).some((q) => latest.has(q.id))).length;
  return { practised, total: topics.length };
}

export function missedInTopic(topicId: string, latest: Map<string, Answer>): string[] {
  return questionsForTopic(topicId)
    .filter((q) => {
      const a = latest.get(q.id);
      return a && !a.isCorrect;
    })
    .map((q) => q.id);
}

export function reviewDue(state: AppState, today: Day = lagosDay()): string[] {
  return Object.entries(state.review)
    .filter(([qid, item]) => item.dueOn <= today && getQuestion(qid))
    .sort((a, b) => (a[1].dueOn < b[1].dueOn ? -1 : 1))
    .map(([qid]) => qid);
}

// A day counts once a set, a review or a mock is finished. One rest day per
// week (Monday to Sunday) keeps the streak going. Same rules as the server.
export function streak(state: AppState, today: Day = lagosDay()): { current: number; best: number; countedToday: boolean } {
  const days = Array.from(
    new Set(
      Object.values(state.sessions)
        .filter((s) => s.finishedAt)
        .map((s) => lagosDay(s.finishedAt!)),
    ),
  ).sort();

  let current = 0;
  let best = 0;
  let last: Day | null = null;
  let restWeek: Day | null = null;
  for (const d of days) {
    if (last && daysBetween(last, d) === 1) current += 1;
    else if (last && daysBetween(last, d) === 2 && restWeek !== mondayOf(addDays(d, -1))) {
      current += 1;
      restWeek = mondayOf(addDays(d, -1));
    } else current = 1;
    best = Math.max(best, current);
    last = d;
  }

  let live = 0;
  if (last) {
    const gap = daysBetween(last, today);
    if (gap <= 1) live = current;
    else if (gap === 2 && restWeek !== mondayOf(addDays(today, -1))) live = current;
  }
  return { current: live, best, countedToday: last === today };
}

export function answersOn(state: AppState, day: Day): Answer[] {
  return state.answers.filter((a) => lagosDay(a.answeredAt) === day);
}

export function totalsSince(state: AppState, fromDay: Day) {
  const answers = state.answers.filter((a) => lagosDay(a.answeredAt) >= fromDay);
  const correct = answers.filter((a) => a.isCorrect).length;
  const timeMs = answers.reduce((sum, a) => sum + a.timeMs, 0);
  return {
    questions: answers.length,
    correct,
    accuracy: answers.length ? Math.round((correct / answers.length) * 100) : 0,
    minutes: Math.round(timeMs / 60000),
  };
}

export type WeakTopic = { topic: PackTopic; accuracy: number; answered: number };

// Lowest accuracy over the last 30 days, among topics with at least 3 answers.
export function weakestTopics(state: AppState, limit = 3, today: Day = lagosDay()): WeakTopic[] {
  const from = addDays(today, -30);
  const byTopic = new Map<string, { right: number; total: number }>();
  for (const a of state.answers) {
    if (lagosDay(a.answeredAt) < from) continue;
    const q = getQuestion(a.questionId);
    if (!q) continue;
    const t = byTopic.get(q.topicId) ?? { right: 0, total: 0 };
    t.total++;
    if (a.isCorrect) t.right++;
    byTopic.set(q.topicId, t);
  }
  return Array.from(byTopic.entries())
    .filter(([, t]) => t.total >= 3)
    .map(([topicId, t]) => ({ topic: getTopic(topicId)!, accuracy: Math.round((t.right / t.total) * 100), answered: t.total }))
    .filter((w) => w.topic && w.accuracy < 100)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, limit);
}
