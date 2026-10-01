import type { Day } from '@/lib/dates';
import type { ExamId } from './types';

// Best guesses for the 2027 exams, based on when they usually start.
// Replace each date (and set expected: false) once JAMB, WAEC and NECO
// announce their timetables.
export const EXAM_DATES: { examId: ExamId; date: Day; expected: boolean }[] = [
  { examId: 'UTME', date: '2027-04-17', expected: true },
  { examId: 'WASSCE', date: '2027-04-26', expected: true },
  { examId: 'NECO_SSCE', date: '2027-06-14', expected: true },
];
