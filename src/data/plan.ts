// Today's plan: up to three short tasks. Missed questions that are due come
// first, then topics the student hasn't tried, then their weakest ones,
// spread across different subjects.

import { questionsForTopic, topicsForExams, type PackTopic } from '@/content';
import { daysBetween, lagosDay, type Day } from '@/lib/dates';
import { newId } from '@/lib/ids';
import { estimateMinutes, reviewSet, SET_SIZE, topicSet } from './practice';
import { latestAnswerByQuestion, topicMastery } from './stats';
import type { AppState, PlanTask, Session } from './store';

const MAX_TASKS = 3;

// Every topic the student could practise, most useful first: untried topics,
// then the weakest; topics that come up often and fuller sets break ties.
// Which subject leads changes each day, so every day starts somewhere different.
function rankedTopics(state: AppState, day: Day) {
  const latest = latestAnswerByQuestion(state.answers);
  const offset = Math.abs(daysBetween('2026-01-05', day)) % Math.max(1, state.subjects.length);
  const subjects = [...state.subjects.slice(offset), ...state.subjects.slice(0, offset)];
  return subjects
    .flatMap((subjectId, subjectRank) =>
      topicsForExams(subjectId, state.exams)
        .filter((t) => questionsForTopic(t.id).length > 0)
        .map((t) => {
          const m = topicMastery(t.id, latest);
          const size = Math.min(SET_SIZE, questionsForTopic(t.id).length);
          const score = (m.attempted === 0 ? 0 : 100 + m.percent) - (t.comesUpOften ? 5 : 0) - size * 0.4 + subjectRank * 0.1;
          return { topic: t, score, mastered: m.total > 0 && m.mastered === m.total };
        }),
    )
    .filter((c) => !c.mastered)
    .sort((a, b) => a.score - b.score);
}

function topicTask(state: AppState, topic: PackTopic): PlanTask {
  const ids = topicSet(state, topic.id, SET_SIZE);
  return { id: newId(), kind: 'topic_set', subjectId: topic.subjectId, topicId: topic.id, questionCount: ids.length, minutes: estimateMinutes(ids) };
}

// Up to `max` topics, one per subject, leaving out any in `skip`.
function pickTopics(state: AppState, day: Day, max: number, skip: Set<string>): PlanTask[] {
  const tasks: PlanTask[] = [];
  const usedSubjects = new Set<string>();
  for (const c of rankedTopics(state, day)) {
    if (tasks.length >= max) break;
    if (usedSubjects.has(c.topic.subjectId) || skip.has(c.topic.id)) continue;
    usedSubjects.add(c.topic.subjectId);
    tasks.push(topicTask(state, c.topic));
  }
  return tasks;
}

export function buildPlan(state: AppState, day: Day = lagosDay()): PlanTask[] {
  const tasks: PlanTask[] = [];
  const due = reviewSet(state);
  if (due.length > 0) {
    tasks.push({ id: newId(), kind: 'review', questionCount: due.length, minutes: estimateMinutes(due) });
  }
  return [...tasks, ...pickTopics(state, day, MAX_TASKS - tasks.length, new Set())];
}

// The most useful topic that isn't in today's plan and hasn't been practised
// today already.
function nextExtra(state: AppState, plan: PlanTask[], day: Day): PackTopic | undefined {
  const taken = new Set(plan.map((t) => t.topicId).filter((id): id is string => !!id));
  for (const s of Object.values(state.sessions)) {
    if (s.kind === 'topic_set' && s.topicId && s.finishedAt && lagosDay(s.finishedAt) === day) taken.add(s.topicId);
  }
  return rankedTopics(state, day).find((c) => !taken.has(c.topic.id))?.topic;
}

// One more task for a student with time to spare. null when there is
// nothing left.
export function extraTask(state: AppState, plan: PlanTask[], day: Day = lagosDay()): PlanTask | null {
  const topic = nextExtra(state, plan, day);
  return topic ? topicTask(state, topic) : null;
}

export function hasExtraTask(state: AppState, plan: PlanTask[], day: Day = lagosDay()): boolean {
  return !!nextExtra(state, plan, day);
}

// A look ahead at a coming day, so the week can be seen at a glance. It is
// only a guess: the real plan is made on the day, from how practice has
// gone by then. `skip` holds topics planned for the days before it.
export function previewPlan(state: AppState, day: Day, skip: Set<string>): PlanTask[] {
  return pickTopics(state, day, 2, skip);
}

// The finished set that did this task on that day, however the student got
// to it.
export function taskSession(state: AppState, task: PlanTask, day: Day = lagosDay()): Session | undefined {
  return Object.values(state.sessions).find(
    (s) =>
      s.finishedAt &&
      lagosDay(s.finishedAt) === day &&
      s.kind === task.kind &&
      // Doing a set's missed questions again is not the day's review.
      (task.kind === 'review' ? !s.topicId && !s.redo : s.topicId === task.topicId),
  );
}

export function isTaskDone(state: AppState, task: PlanTask, day: Day = lagosDay()): boolean {
  return !!taskSession(state, task, day);
}
