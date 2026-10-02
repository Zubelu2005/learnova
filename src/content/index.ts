// Everything the app knows about subjects, topics and questions comes
// through here. Today that is the bundled sample packs; later it will also
// read packs downloaded from Supabase Storage.

import type { IconName } from '@/components/Icon';
import { colors } from '@/theme/tokens';
import { samplePacks } from './sample-pack';
import type { ExamId, Pack, PackQuestion, PackSyllabus, PackTopic, SubjectId } from './types';

export * from './types';

export type SubjectMeta = {
  id: SubjectId;
  name: string;
  short: string;
  tint: string;
  ink: string;
  icon: IconName;
};

export const SUBJECTS: Record<SubjectId, SubjectMeta> = {
  english: { id: 'english', name: 'Use of English', short: 'English', tint: colors.lavender, ink: colors.lavenderInk, icon: 'book' },
  mathematics: { id: 'mathematics', name: 'Mathematics', short: 'Maths', tint: colors.amber, ink: colors.amberInk, icon: 'calculator' },
  physics: { id: 'physics', name: 'Physics', short: 'Physics', tint: colors.peach, ink: colors.peachInk, icon: 'zap' },
  chemistry: { id: 'chemistry', name: 'Chemistry', short: 'Chemistry', tint: colors.teal, ink: colors.tealInk, icon: 'flask' },
  biology: { id: 'biology', name: 'Biology', short: 'Biology', tint: colors.correctBg, ink: colors.correct, icon: 'leaf' },
  economics: { id: 'economics', name: 'Economics', short: 'Economics', tint: colors.amber, ink: colors.amberInk, icon: 'book' },
  government: { id: 'government', name: 'Government', short: 'Government', tint: colors.lavender, ink: colors.lavenderInk, icon: 'book' },
  literature: { id: 'literature', name: 'Literature in English', short: 'Literature', tint: colors.peach, ink: colors.peachInk, icon: 'book' },
};

export const EXAM_NAMES: Record<ExamId, string> = {
  UTME: 'UTME',
  WASSCE: 'WAEC',
  NECO_SSCE: 'NECO',
  POST_UTME: 'Post-UTME',
};

const packs: Pack[] = samplePacks;

const questionById = new Map<string, PackQuestion>();
const topicById = new Map<string, PackTopic>();
const packBySubject = new Map<SubjectId, Pack>();
for (const pack of packs) {
  packBySubject.set(pack.subjectId, pack);
  for (const t of pack.topics) topicById.set(t.id, t);
  for (const q of pack.questions) questionById.set(q.id, q);
}

export function getQuestion(id: string): PackQuestion | undefined {
  return questionById.get(id);
}

export function getTopic(id: string): PackTopic | undefined {
  return topicById.get(id);
}

export function isSampleQuestion(id: string): boolean {
  const q = questionById.get(id);
  return !!q && !!packBySubject.get(q.subjectId)?.sample;
}

// True while a subject still uses the bundled sample content.
export function isSampleSubject(subjectId: SubjectId): boolean {
  return !!packBySubject.get(subjectId)?.sample;
}

export function availableSubjects(): SubjectId[] {
  return packs.map((p) => p.subjectId);
}

// Every topic in a subject, in the pack's own order.
export function topicsFor(subjectId: SubjectId): PackTopic[] {
  return packBySubject.get(subjectId)?.topics ?? [];
}

// ---------------------------------------------------------------------------
// Syllabuses. Each exam body arranges a subject in its own way, so a
// subject has one syllabus per exam. Topics are shared between them.
// ---------------------------------------------------------------------------

// Who sets each syllabus. Post-UTME has none: every university sets its own test.
export const SYLLABUS_BODIES: Partial<Record<ExamId, string>> = {
  UTME: 'JAMB',
  WASSCE: 'WAEC',
  NECO_SSCE: 'NECO',
};

export function syllabusFor(subjectId: SubjectId, examId: ExamId): PackSyllabus | undefined {
  return packBySubject.get(subjectId)?.syllabuses.find((x) => x.examId === examId);
}

// The exams that have a syllabus for this subject, in the pack's order.
export function syllabusExams(subjectId: SubjectId): ExamId[] {
  return (packBySubject.get(subjectId)?.syllabuses ?? []).map((x) => x.examId);
}

export type Section = { name: string; topics: PackTopic[] };

// One exam's syllabus as sections of topics, in that exam body's order.
export function sectionsFor(subjectId: SubjectId, examId: ExamId): Section[] {
  const syllabus = syllabusFor(subjectId, examId);
  if (!syllabus) return [];
  return syllabus.sections.map((section) => ({
    name: section.name,
    topics: section.topics.flatMap((entry) => {
      const topic = topicById.get(entry.topicId);
      return topic ? [topic] : [];
    }),
  }));
}

// The topics a student needs for the exams they are taking: every topic in
// any of those exams' syllabuses, each counted once. If none of the exams
// has a syllabus for this subject (Post-UTME only), it falls back to every topic.
export function topicsForExams(subjectId: SubjectId, exams: ExamId[]): PackTopic[] {
  const wanted = new Set<string>();
  let found = false;
  for (const examId of exams) {
    const syllabus = syllabusFor(subjectId, examId);
    if (!syllabus) continue;
    found = true;
    for (const section of syllabus.sections) {
      for (const entry of section.topics) wanted.add(entry.topicId);
    }
  }
  const all = topicsFor(subjectId);
  return found ? all.filter((t) => wanted.has(t.id)) : all;
}

export type Placement = { examId: ExamId; section: string; objectives: string[] };

// Where a topic sits in each exam's syllabus, one entry per exam that includes it.
export function placementsOf(topicId: string): Placement[] {
  const topic = topicById.get(topicId);
  if (!topic) return [];
  const found: Placement[] = [];
  for (const syllabus of packBySubject.get(topic.subjectId)?.syllabuses ?? []) {
    for (const section of syllabus.sections) {
      const entry = section.topics.find((x) => x.topicId === topicId);
      if (entry) {
        found.push({ examId: syllabus.examId, section: section.name, objectives: entry.objectives });
        break;
      }
    }
  }
  return found;
}

// Which exam's syllabus to show: the first of `preferred` that is in
// `available`, otherwise the first available one.
export function pickExam(available: ExamId[], preferred: (ExamId | null | undefined)[]): ExamId | undefined {
  return preferred.find((e): e is ExamId => !!e && available.includes(e)) ?? available[0];
}

export function questionsForTopic(topicId: string): PackQuestion[] {
  const t = topicById.get(topicId);
  if (!t) return [];
  return (packBySubject.get(t.subjectId)?.questions ?? []).filter((q) => q.topicId === topicId);
}

export function questionsForSubject(subjectId: SubjectId, examId?: ExamId): PackQuestion[] {
  const all = packBySubject.get(subjectId)?.questions ?? [];
  return examId ? all.filter((q) => q.exams.includes(examId)) : all;
}

export function allTopics(): PackTopic[] {
  return packs.flatMap((p) => p.topics);
}
