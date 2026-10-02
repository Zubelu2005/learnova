// Mock exam set-up and marking.

import {
  EXAM_NAMES,
  getQuestion,
  getTopic,
  questionsForSubject,
  SUBJECTS,
  type ExamId,
  type PackTopic,
  type SubjectId,
} from '@/content';
import { shuffle } from '@/lib/shuffle';
import type { MockAttempt, MockPaper } from './store';

// The real UTME: Use of English has 60 questions, each other subject 40,
// 180 in 2 hours. Smaller question banks give a shorter mock at the same pace.
const UTME_COUNTS: Partial<Record<SubjectId, number>> = { english: 60 };
const UTME_DEFAULT_COUNT = 40;
const UTME_SECONDS = 2 * 60 * 60;
const UTME_TOTAL = 180;

// WAEC and NECO objective papers: about a minute per question.
const PAPER_COUNT = 50;
const PAPER_SECONDS_PER_QUESTION = 60;

export type MockPlan = {
  examId: ExamId;
  title: string;
  papers: MockPaper[];
  durationSec: number;
  questionCount: number;
  full: boolean; // true when every paper has the real number of questions
};

export function planUtmeMock(subjects: SubjectId[]): MockPlan {
  const ordered: SubjectId[] = (['english', ...subjects.filter((s) => s !== 'english')] as SubjectId[]).slice(0, 4);
  let full = true;
  const papers = ordered.map((subjectId) => {
    const target = UTME_COUNTS[subjectId] ?? UTME_DEFAULT_COUNT;
    const pool = questionsForSubject(subjectId, 'UTME');
    if (pool.length < target) full = false;
    return { subjectId, questionIds: shuffle(pool).slice(0, target).map((q) => q.id) };
  });
  const questionCount = papers.reduce((n, p) => n + p.questionIds.length, 0);
  return {
    examId: 'UTME',
    title: full ? 'UTME practice mock' : 'UTME short mock',
    papers,
    durationSec: Math.max(300, Math.round((UTME_SECONDS * questionCount) / UTME_TOTAL)),
    questionCount,
    full,
  };
}

export function planPaper(examId: ExamId, subjectId: SubjectId): MockPlan {
  const pool = questionsForSubject(subjectId, examId);
  const questionIds = shuffle(pool).slice(0, PAPER_COUNT).map((q) => q.id);
  return {
    examId,
    title: `${EXAM_NAMES[examId]} ${SUBJECTS[subjectId].short} paper`,
    papers: [{ subjectId, questionIds }],
    durationSec: Math.max(300, questionIds.length * PAPER_SECONDS_PER_QUESTION),
    questionCount: questionIds.length,
    full: pool.length >= PAPER_COUNT,
  };
}

// The title and time limit of a mock, worked out from its papers. Used to
// rebuild a finished mock from an account's saved answers, which hold the
// questions but not these details.
export function mockDetails(examId: ExamId, papers: MockPaper[]): { title: string; durationSec: number } {
  const questionCount = papers.reduce((n, p) => n + p.questionIds.length, 0);
  if (papers.length === 1) {
    return {
      title: `${EXAM_NAMES[examId]} ${SUBJECTS[papers[0].subjectId].short} paper`,
      durationSec: Math.max(300, questionCount * PAPER_SECONDS_PER_QUESTION),
    };
  }
  const full = papers.every((p) => p.questionIds.length >= (UTME_COUNTS[p.subjectId] ?? UTME_DEFAULT_COUNT));
  return {
    title: full ? 'UTME practice mock' : 'UTME short mock',
    durationSec: Math.max(300, Math.round((UTME_SECONDS * questionCount) / UTME_TOTAL)),
  };
}

export type PaperResult = {
  subjectId: SubjectId;
  correct: number;
  total: number;
  score: number; // out of 100
  weakestTopic?: PackTopic;
  missedInWeakest: number;
};

export type MockResult = {
  papers: PaperResult[];
  correct: number;
  total: number;
  score: number;
  maxScore: number; // 400 for the UTME (100 per subject), 100 for one paper
  missedIds: string[];
  lowest?: PaperResult;
};

export function markMock(m: MockAttempt): MockResult {
  const missedIds: string[] = [];
  const papers: PaperResult[] = m.papers.map((p) => {
    let correct = 0;
    const missesByTopic = new Map<string, number>();
    for (const qid of p.questionIds) {
      const q = getQuestion(qid);
      if (q && m.picks[qid] === q.correctOptionId) correct++;
      else {
        missedIds.push(qid);
        if (q) missesByTopic.set(q.topicId, (missesByTopic.get(q.topicId) ?? 0) + 1);
      }
    }
    const worst = Array.from(missesByTopic.entries()).sort((a, b) => b[1] - a[1])[0];
    const total = p.questionIds.length;
    return {
      subjectId: p.subjectId,
      correct,
      total,
      score: total ? Math.round((correct / total) * 100) : 0,
      weakestTopic: worst ? getTopic(worst[0]) : undefined,
      missedInWeakest: worst ? worst[1] : 0,
    };
  });
  const correct = papers.reduce((n, p) => n + p.correct, 0);
  const total = papers.reduce((n, p) => n + p.total, 0);
  const score = papers.reduce((n, p) => n + p.score, 0);
  const lowest = papers.length > 1 ? [...papers].sort((a, b) => a.score - b.score)[0] : papers[0];
  return {
    papers,
    correct,
    total,
    score,
    maxScore: papers.length * 100,
    missedIds,
    lowest: lowest && lowest.score < 100 ? lowest : undefined,
  };
}

export function secondsLeft(m: MockAttempt, now = Date.now()): number {
  return Math.max(0, m.durationSec - Math.floor((now - Date.parse(m.startedAt)) / 1000));
}
