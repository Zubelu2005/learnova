// The shape of an offline subject pack. The server job that builds packs
// (still to write) must produce exactly this, as JSON.

export type ExamId = 'UTME' | 'WASSCE' | 'NECO_SSCE' | 'POST_UTME';

export type SubjectId =
  | 'english'
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'economics'
  | 'government'
  | 'literature';

export type OptionLabel = 'A' | 'B' | 'C' | 'D' | 'E';

export type PackOption = {
  id: string;
  label: OptionLabel;
  text: string; // Markdown-lite: **bold**, ~sub~, ^sup^
};

export type PackQuestion = {
  id: string;
  subjectId: SubjectId;
  topicId: string;
  stem: string;
  options: PackOption[];
  correctOptionId: string;
  explanation: {
    steps: string; // numbered lines "1. ..." or bullets "- ..."
    commonMistake?: string;
  };
  exams: ExamId[];
  difficulty: 1 | 2 | 3;
  expectedSeconds: number;
  // Only for licensed past-paper questions.
  pastExam?: { examId: ExamId; year: number };
};

export type PackTopic = {
  id: string;
  subjectId: SubjectId;
  name: string;
  section: string; // syllabus section, e.g. "Oxidation and reduction"
  sectionPosition: number;
  position: number;
  comesUpOften: boolean;
  quickRules?: string; // bullet lines
  objectives: string[];
};

export type Pack = {
  subjectId: SubjectId;
  version: number;
  // true for the bundled practice content. Answers to sample questions stay
  // on the phone because those questions are not in the database.
  sample: boolean;
  topics: PackTopic[];
  questions: PackQuestion[];
};
