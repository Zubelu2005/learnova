// Today's plan: up to three short tasks. Missed questions that are due come
// first, then topics the student hasn't tried, then their weakest ones,
// spread across different subjects.

import { questionsForTopic, topicsForExams } from '@/content';
import { daysBetween, lagosDay, type Day } from '@/lib/dates';
import { newId } from '@/lib/ids';
import { estimateMinutes, reviewSet, SET_SIZE, topicSet } from './practice';
import { latestAnswerByQuestion, topicMastery } from './stats';
import type { AppState, PlanTask } from './store';

const MAX_TASKS = 3;

export function buildPlan(state: AppState, day: Day = lagosDay()): PlanTask[] {
  const tasks: PlanTask[] = [];

  const due = reviewSet(state);
  if (due.length > 0) {
    tasks.push({ id: newId(), kind: 'review', questionCount: due.length, minutes: estimateMinutes(due) });
  }

  const latest = latestAnswerByQuestion(state.answers);
  // Rotate which subject goes first so each day starts somewhere different.
  const offset = Math.abs(daysBetween('2026-01-05', day)) % Math.max(1, state.subjects.length);
  const subjects = [...state.subjects.slice(offset), ...state.subjects.slice(0, offset)];

  const candidates = subjects.flatMap((subjectId, subjectRank) =>
    topicsForExams(subjectId, state.exams)
      .filter((t) => questionsForTopic(t.id).length > 0)
      .map((t) => {
        const m = topicMastery(t.id, latest);
        // Lower score = more useful today: untried topics first, then the
        // weakest; topics that come up often and fuller sets break ties.
        const size = Math.min(SET_SIZE, questionsForTopic(t.id).length);
        const score = (m.attempted === 0 ? 0 : 100 + m.percent) - (t.comesUpOften ? 5 : 0) - size * 0.4 + subjectRank * 0.1;
        return { topic: t, score, mastered: m.total > 0 && m.mastered === m.total };
      }),
  );
  candidates.sort((a, b) => a.score - b.score);

  const usedSubjects = new Set<string>();
  for (const c of candidates) {
    if (tasks.length >= MAX_TASKS) break;
    if (usedSubjects.has(c.topic.subjectId) || c.mastered) continue;
    usedSubjects.add(c.topic.subjectId);
    const ids = topicSet(state, c.topic.id, SET_SIZE);
    tasks.push({
      id: newId(),
      kind: 'topic_set',
      subjectId: c.topic.subjectId,
      topicId: c.topic.id,
      questionCount: ids.length,
      minutes: estimateMinutes(ids),
    });
  }
  return tasks;
}

// A task is done once a matching set is finished today, however the student
// got to it.
export function isTaskDone(state: AppState, task: PlanTask, day: Day = lagosDay()): boolean {
  return Object.values(state.sessions).some(
    (s) =>
      s.finishedAt &&
      lagosDay(s.finishedAt) === day &&
      s.kind === task.kind &&
      (task.kind === 'review' ? !s.topicId : s.topicId === task.topicId),
  );
}
