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

// A topic is one thing to learn (e.g. "Oxidation numbers"). It belongs to a
// subject, not to an exam: each exam's syllabus points at the topics it
// covers, so a topic's lesson, questions and progress are shared by every
// exam that includes it.
export type PackTopic = {
  id: string;
  subjectId: SubjectId;
  name: string;
  comesUpOften: boolean;
  quickRules?: string; // bullet lines
  lesson?: PackLesson;
};

// What a student can study before practising.
export type PackLesson = {
  notes?: PackNotes;
  video?: PackVideo;
};

export type PackNotes = {
  // Markdown-lite: "## Heading" lines, bullets, numbered lines, **bold**,
  // ~sub~ and ^sup^. Shown in the app, and turned into a PDF on the phone.
  body: string;
  // A ready-made PDF hosted online, if the team has made one.
  pdfUrl?: string;
};

// A video lesson is either a YouTube video or a video file. Give one of
// `youtube` and `file`.
export type PackVideo = {
  title: string;
  // A YouTube link (or just the video's 11-character code). It plays inside
  // the app, needs data every time, and can't be saved for offline.
  youtube?: string;
  // A video file bundled with the app (an imported asset, like the sample)
  // or a direct link to an MP4.
  file?: number | string;
  durationSec?: number; // leave out if not known
  sizeBytes?: number; // for linked files, so the student sees the data cost
  silent?: boolean; // no sound track: played muted, so it never interrupts the student's music
  chapters?: { atSec: number; name: string }[]; // video files only, for now
};

// One exam body's syllabus for a subject: its own sections, in its own
// order, each listing the topics it covers and what that body expects. A
// pack holds one syllabus per exam (the current year's), and a topic
// appears at most once in it.
// Same shape as syllabus_versions / syllabus_sections / syllabus_topics on
// the server.
export type PackSyllabus = {
  examId: ExamId;
  examYear: number;
  sections: PackSyllabusSection[];
};

export type PackSyllabusSection = {
  name: string;
  topics: { topicId: string; objectives: string[] }[];
};

export type Pack = {
  subjectId: SubjectId;
  version: number;
  // true for the bundled practice content. Answers to sample questions stay
  // on the phone because those questions are not in the database.
  sample: boolean;
  topics: PackTopic[];
  syllabuses: PackSyllabus[];
  questions: PackQuestion[];
};
