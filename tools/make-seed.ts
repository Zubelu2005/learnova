// Writes supabase/seed_generated.sql from the content bundled in the app:
// the school list and the sample subjects (topics, syllabuses, notes and
// questions). Run it again whenever those files change:
//
//   npx tsx tools/make-seed.ts
//
// The sample questions go in as drafts, not live: nothing goes live without
// a second teacher's review. They are there so a student's answers to the
// sample content can be saved to their account while the real question
// bank is being written.

import { writeFileSync } from 'fs';
import { join } from 'path';

import { samplePacks } from '../src/content/sample-pack';
import { SCHOOLS } from '../src/content/schools';

const q = (s: string | null | undefined) => (s == null ? 'null' : `'${s.replace(/'/g, "''")}'`);
const textArray = (items: string[]) => (items.length ? `array[${items.map(q).join(', ')}]::text[]` : `'{}'::text[]`);
const pad = (n: number, len: number) => String(n).padStart(len, '0');

const EXAM_NUMBER: Record<string, number> = { UTME: 1, WASSCE: 2, NECO_SSCE: 3 };
// Chemistry's syllabuses are written out by hand in seed.sql, so only its
// topics' lessons and its questions are added here.
const SYLLABUS_IN_SEED = new Set(['chemistry']);

const out: string[] = [];
out.push(`-- =====================================================================
-- Made by tools/make-seed.ts from the app's own content. Do not edit by
-- hand: change the app's files and run the tool again.
-- Run this after 0001_initial_schema.sql and seed.sql. Safe to run twice.
-- =====================================================================
`);

// ---------------------------------------------------------------- schools
out.push(`-- ${SCHOOLS.length} universities and polytechnics (src/content/schools.ts)`);
out.push('insert into public.universities (id, name, short_name, state, kind) values');
out.push(SCHOOLS.map((s) => `  (${q(s.id)}, ${q(s.name)}, ${q(s.short)}, ${q(s.state)}, ${q(s.kind)})`).join(',\n'));
out.push('on conflict (id) do update set name = excluded.name, short_name = excluded.short_name, state = excluded.state, kind = excluded.kind;\n');

// ---------------------------------------------------------- sample content
samplePacks.forEach((pack, packIndex) => {
  out.push(`-- ---------------------------------------------------------------------`);
  out.push(`-- Sample content: ${pack.subjectId}`);
  out.push(`-- ---------------------------------------------------------------------`);

  out.push('insert into public.topics (id, subject_id, name, comes_up_often, quick_rules_md, notes_md, video_url, video_title, video_duration_sec) values');
  out.push(
    pack.topics
      .map((t) => {
        const v = t.lesson?.video;
        const url = v?.youtube ?? (typeof v?.file === 'string' ? v.file : null);
        return `  (${q(t.id)}, ${q(t.subjectId)}, ${q(t.name)}, ${t.comesUpOften}, ${q(t.quickRules)}, ${q(t.lesson?.notes?.body)}, ${q(url)}, ${q(url ? v?.title : null)}, ${url && v?.durationSec ? v.durationSec : 'null'})`;
      })
      .join(',\n'),
  );
  out.push(`on conflict (id) do update set quick_rules_md = excluded.quick_rules_md, notes_md = excluded.notes_md,
  video_url = excluded.video_url, video_title = excluded.video_title, video_duration_sec = excluded.video_duration_sec;\n`);

  if (!SYLLABUS_IN_SEED.has(pack.subjectId)) {
    const versions: string[] = [];
    const sections: string[] = [];
    const placed: string[] = [];
    for (const syllabus of pack.syllabuses) {
      const e = EXAM_NUMBER[syllabus.examId];
      const versionId = `a${e}000000-0000-0000-0000-${pad(packIndex + 1, 12)}`;
      versions.push(`  (${q(versionId)}, ${q(syllabus.examId)}, ${q(pack.subjectId)}, ${syllabus.examYear}, false)`);
      syllabus.sections.forEach((section, i) => {
        const sectionId = `b${e}000000-0000-0000-${pad(packIndex + 1, 4)}-${pad(i + 1, 12)}`;
        sections.push(`  (${q(sectionId)}, ${q(versionId)}, ${i + 1}, ${q(section.name)})`);
        section.topics.forEach((entry, j) => {
          placed.push(`  (${q(sectionId)}, ${q(entry.topicId)}, ${j + 1}, ${textArray(entry.objectives)})`);
        });
      });
    }
    out.push('insert into public.syllabus_versions (id, exam_id, subject_id, exam_year, published) values');
    out.push(versions.join(',\n'));
    out.push('on conflict do nothing;\n');
    out.push('insert into public.syllabus_sections (id, syllabus_version_id, position, name) values');
    out.push(sections.join(',\n'));
    out.push('on conflict do nothing;\n');
    out.push('insert into public.syllabus_topics (section_id, topic_id, position, objectives) values');
    out.push(placed.join(',\n'));
    out.push('on conflict do nothing;\n');
  }

  out.push('insert into public.questions (id, subject_id, topic_id, stem_md, difficulty, expected_seconds, source_type, source_note, status) values');
  out.push(
    pack.questions
      .map((x) => `  (${q(x.id)}, ${q(x.subjectId)}, ${q(x.topicId)}, ${q(x.stem)}, ${x.difficulty}, ${x.expectedSeconds}, 'original', 'Sample question', 'draft')`)
      .join(',\n'),
  );
  out.push('on conflict do nothing;\n');

  out.push('insert into public.question_exams (question_id, exam_id) values');
  out.push(pack.questions.flatMap((x) => x.exams.map((examId) => `  (${q(x.id)}, ${q(examId)})`)).join(',\n'));
  out.push('on conflict do nothing;\n');

  out.push('insert into public.question_options (id, question_id, label, text_md, is_correct) values');
  out.push(
    pack.questions
      .flatMap((x) => x.options.map((o) => `  (${q(o.id)}, ${q(x.id)}, ${q(o.label)}, ${q(o.text)}, ${o.id === x.correctOptionId})`))
      .join(',\n'),
  );
  out.push('on conflict do nothing;\n');

  out.push('insert into public.explanations (question_id, steps_md, common_mistake_md) values');
  out.push(pack.questions.map((x) => `  (${q(x.id)}, ${q(x.explanation.steps)}, ${q(x.explanation.commonMistake)})`).join(',\n'));
  out.push('on conflict do nothing;\n');
});

const file = join(__dirname, '..', 'supabase', 'seed_generated.sql');
writeFileSync(file, out.join('\n'));
const questions = samplePacks.reduce((n, p) => n + p.questions.length, 0);
console.log(`Wrote ${file}: ${SCHOOLS.length} schools, ${samplePacks.length} subjects, ${questions} questions`);
