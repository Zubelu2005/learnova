// Everything the app knows about subjects, topics and questions comes
// through here. Today that is the bundled sample packs; later it will also
// read packs downloaded from Supabase Storage.

import type { IconName } from '@/components/Icon';
import { colors } from '@/theme/tokens';
import { samplePacks } from './sample-pack';
import type { ExamId, Pack, PackQuestion, PackTopic, SubjectId } from './types';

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

export function availableSubjects(): SubjectId[] {
  return packs.map((p) => p.subjectId);
}

export function topicsFor(subjectId: SubjectId): PackTopic[] {
  const pack = packBySubject.get(subjectId);
  if (!pack) return [];
  return [...pack.topics].sort((a, b) => a.sectionPosition - b.sectionPosition || a.position - b.position);
}

export type Section = { name: string; topics: PackTopic[] };

export function sectionsFor(subjectId: SubjectId): Section[] {
  const sections: Section[] = [];
  for (const t of topicsFor(subjectId)) {
    const last = sections[sections.length - 1];
    if (last && last.name === t.section) last.topics.push(t);
    else sections.push({ name: t.section, topics: [t] });
  }
  return sections;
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
  return packs.flatMap((p) => topicsFor(p.subjectId));
}
