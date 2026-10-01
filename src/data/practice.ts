// Chooses the questions for a practice set.

import { getQuestion, questionsForTopic, type PackQuestion } from '@/content';
import { lagosDay } from '@/lib/dates';
import { shuffle } from '@/lib/shuffle';
import { latestAnswerByQuestion, missedInTopic, reviewDue } from './stats';
import type { AppState } from './store';

export const SET_SIZE = 10;

// New questions first, then ones last answered wrong, then the rest.
export function topicSet(state: AppState, topicId: string, size = SET_SIZE): string[] {
  const latest = latestAnswerByQuestion(state.answers);
  const qs = questionsForTopic(topicId);
  const fresh = qs.filter((q) => !latest.has(q.id));
  const wrong = qs.filter((q) => latest.get(q.id)?.isCorrect === false);
  const right = qs.filter((q) => latest.get(q.id)?.isCorrect === true);
  return [...shuffle(fresh), ...shuffle(wrong), ...shuffle(right)].slice(0, size).map((q) => q.id);
}

// Missed questions that are due, oldest first; or, for one topic, every
// question in it the student last got wrong.
export function reviewSet(state: AppState, topicId?: string, size = SET_SIZE): string[] {
  if (topicId) return missedInTopic(topicId, latestAnswerByQuestion(state.answers)).slice(0, size);
  return reviewDue(state, lagosDay()).slice(0, size);
}

// Licensed past-paper questions for a topic, newest year first.
export function pastQuestionSet(topicId: string): string[] {
  return questionsForTopic(topicId)
    .filter((q) => q.pastExam)
    .sort((a, b) => b.pastExam!.year - a.pastExam!.year)
    .map((q) => q.id);
}

export function estimateMinutes(questionIds: string[]): number {
  const secs = questionIds
    .map((id) => getQuestion(id))
    .filter((q): q is PackQuestion => !!q)
    .reduce((sum, q) => sum + q.expectedSeconds + 15, 0); // + time to read the explanation
  return Math.max(1, Math.round(secs / 60));
}
